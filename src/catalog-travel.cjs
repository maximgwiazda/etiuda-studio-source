"use strict";
/* A TEAM LEADER'S CATALOGS IN THEIR OWN STORE. Beside the leader's key and teams (src/lead-store.cjs), every catalog of this Studio's
   catalogs folder travels in this Studio's own place in the person's store, one file a catalog: its project.json, its draft as last
   saved and its latest published edition, sealed under K as every file of the place is. Older editions stay on the computer that
   holds them. A Studio signed in on another computer lands each catalog in its own catalogs folder, nothing typed and nothing chosen.

   THE MERGE IS THE DESK'S OWN (the pinned shell/sync/sync.cjs mergeOnce), each catalog one item, by its id: a catalog changed on one
   computer since it last took the other's is taken by the other; changed on both before they met, the later write stands in place on
   every computer, and the version that gave way is kept as a catalog of its own beside it, a new id, no edition, its name followed by
   the name of the computer that wrote it, so neither side is lost. A catalog removed by Studio's own Remove (removed) goes to the
   recycle bin on the others, as Remove sends it; a catalog missing from the folder for any other reason (another catalogs folder
   chosen, a share not reached, a folder moved by hand) is left as it stood, in the store and on every other computer. A catalog
   over the store's size for one item (the desk's CATALOG_MAX) stays on its own computer.

   WHOSE A CATALOG IS: project.json's `account` names the account signed in when it was first opened here or landed here (accountMark
   of the hash the sign-in keeps for that account), on this computer alone. Only this account's catalogs travel, and those that name
   none where this computer has seen no other account, or that appeared while this account was signed in; a catalog of another
   account's stays as it is, untouched, and Studio lists it only for that account (shell/main.js catalogMark).

   The place: desks/<id>/catalogs.json, the ledger in the desk's own sync file form under a name no desk reads, and
   desks/<id>/catalogs/<hash of the item>.json, one bundle a catalog. Driven through what its caller passes in, so legs run it over
   stand-ins. */
const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");

const LEDGER_NAME = "catalogs.json", PLACE_DIR = "catalogs";
const BUNDLE_KIND = "etiuda-studio-catalog", BUNDLE_FORMAT = 1;
const PROJECT_FILE = "project.json", DRAFT_FILE = "draft.json", ARCHIVE = "archive";
/* The fields of project.json that are this computer's own (the open's stamp, the account, the folder it publishes to, that folder's
   place, and the editions it has still to send), so they neither travel nor are taken. */
const LOCAL_FIELDS = ["opened", "account", "folder", "place", "owed"]; /* plant:ct-local-fields */
const ACCOUNT_FIELD = "account";
const ID_OK = /^[a-z0-9][a-z0-9-]{2,63}$/;
const EDITION_FILES_MAX = 16, WROTE_KEPT = 8;
/* A Windows device name is no folder (src/publish.mjs DEVICE_NAME, the same list): the folder takes a suffix, as a new catalog's does. */
const DEVICE = /^(con|prn|aux|nul|com[0-9]|lpt[0-9])$/i, DEVICE_FILE = /^(con|prn|aux|nul|com[0-9]|lpt[0-9])(\..*)?$/i;
/* A folder a landing is built in before it takes its name, so a landing cut short leaves no half catalog under a catalog's name. */
const STAGE = ".landing-";
const HOSTILE = /"(?:__proto__|constructor|prototype)"\s*:/;

const sha = (text) => crypto.createHash("sha256").update(Buffer.from(String(text), "utf8")).digest("hex");
const plain = (v) => !!v && typeof v === "object" && !Array.isArray(v);
const has = (o, k) => !!o && Object.prototype.hasOwnProperty.call(o, k);
const plainName = (n) => typeof n === "string" && n !== "" && n !== "." && n !== ".." && !/[\\/:\u0000-\u001f]/.test(n);
/* A name from the store that Windows can hold as a file or a folder (no device name, no trailing dot or space, none of its reserved signs). */
const safeName = (n) => plainName(n) && !DEVICE_FILE.test(n) && !/[. ]$/.test(n) && !/[<>"|?*]/.test(n);
const jsonText = (v) => JSON.stringify(v, null, 1) + "\n"; /* src/plain-json.mjs jsonText, the one form Studio writes JSON in */
const itemOf = (id) => "f:" + id + ".ec";
const idOfItem = (item) => { const m = /^f:([a-z0-9][a-z0-9-]{2,63})\.ec$/.exec(String(item)); return m ? m[1] : ""; };
/** The ids of the catalogs a merge's kept state holds, a removed one left out. */
const idsHeld = (state) => { const l = plain(state) && plain(state.ledger) ? state.ledger : {}; return Object.keys(l).filter((i) => l[i] && l[i].h !== null).map(idOfItem).filter(Boolean); };
const ledgerRel = (id) => "desks/" + id + "/" + LEDGER_NAME;
/* The mark of the account `person` (the hash the sign-in keeps for it) a catalog carries: derived again, so even that hash is never
   written beside the catalog, and the same for every store the account holds. */
const accountMark = (person) => "a-" + sha("etiuda-studio-account\n" + String(person)).slice(0, 32);
const fileRel = (id, item) => "desks/" + id + "/" + PLACE_DIR + "/" + sha(item).slice(0, 32) + ".json";
function parsePlain(text) {
  if (typeof text !== "string" || HOSTILE.test(text)) return null;
  try { return JSON.parse(text.replace(/^\uFEFF/, "")); } catch { return null; }
}
/* A file read as text, or null where it is not there or its bytes are not UTF-8 text that reads back to the same bytes. */
function textAt(at) {
  let b = null;
  try { b = fs.readFileSync(at); } catch { return null; }
  const t = b.toString("utf8");
  return Buffer.from(t, "utf8").equals(b) ? t : null;
}
function editionsAt(home, older) {
  let names = [];
  try { names = fs.readdirSync(path.join(home, ARCHIVE), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name); } catch { return []; }
  return names.filter(plainName).sort((x, y) => (older(x, y) ? -1 : older(y, x) ? 1 : x < y ? -1 : x > y ? 1 : 0));
}

/* ONE CATALOG AS IT TRAVELS: {id, text, big, pristine}, or null where the folder holds no catalog that reads. `o`: older(a, b) the
   engine's order of two editions (catalogEditionOlder), name the name it travels under where the caller keeps one for it, max the
   size of one item, sampleId the pinned engine's sample catalog's id. */
function bundleOf(dir, o) {
  const home = path.resolve(dir);
  const projectText = textAt(path.join(home, PROJECT_FILE)), project = parsePlain(projectText);
  if (!plain(project) || !ID_OK.test(String(project.id))) return null;
  const draftName = project.draft || DRAFT_FILE;
  if (!plainName(draftName)) return null;
  const draftText = textAt(path.join(home, draftName));
  if (draftText === null) return null;
  const eds = editionsAt(home, o.older);
  const last = eds.length ? eds[eds.length - 1] : ""; /* plant:ct-latest */
  let edition = null, whole = true;
  if (last) {
    const at = path.join(home, ARCHIVE, last), files = {};
    let names = [];
    try { names = fs.readdirSync(at, { withFileTypes: true }).filter((d) => d.isFile()).map((d) => d.name).filter(plainName).sort(); } catch { names = []; }
    if (names.length > EDITION_FILES_MAX) whole = false;
    for (const n of names.slice(0, EDITION_FILES_MAX)) { const t = textAt(path.join(at, n)); if (t === null) whole = false; else files[n] = t; }
    edition = { name: last, files };
  }
  const travelling = Object.assign({}, project);
  for (const k of LOCAL_FIELDS) delete travelling[k];
  const shown = typeof project.displayName === "string" && project.displayName.trim() ? project.displayName.trim() : path.basename(home);
  const name = typeof o.name === "string" && o.name ? o.name : shown;
  const text = JSON.stringify({ kind: BUNDLE_KIND, format: BUNDLE_FORMAT, id: project.id, name, project: travelling, draft: { name: draftName, text: draftText }, edition });
  const big = !whole || Buffer.byteLength(text, "utf8") > (o.max || Infinity);
  return { id: String(project.id), text, big, pristine: !!o.sampleId && project.id === o.sampleId && !project.edited && !eds.length };
}
/* A bundle as read from the store, held to the shape bundleOf writes, for the catalog `id`; null where it is not one. */
function bundleRead(text, id) {
  const b = parsePlain(text);
  if (!plain(b) || b.kind !== BUNDLE_KIND || b.format !== BUNDLE_FORMAT || b.id !== id || !ID_OK.test(String(id))) return null;
  if (typeof b.name !== "string" || !b.name.trim() || !plain(b.project) || b.project.id !== id) return null;
  if (!plain(b.draft) || !safeName(b.draft.name) || !/\.json$/i.test(b.draft.name) || (b.project.draft || DRAFT_FILE) !== b.draft.name || typeof b.draft.text !== "string") return null;
  if (b.edition !== null) {
    if (!plain(b.edition) || !safeName(b.edition.name) || !plain(b.edition.files) || Object.keys(b.edition.files).length > EDITION_FILES_MAX) return null;
    for (const n of Object.keys(b.edition.files)) if (!safeName(n) || typeof b.edition.files[n] !== "string") return null; /* plant:ct-device */
  }
  return b;
}

/* The staged folder `stage` moved to a folder of the catalogs folder for `name` that is not there yet: the name as the engine names a
   catalog's file (stem), then "<name> 2" and on, as a new catalog's "+" takes the next free name; the catalog's id where the name gives
   no folder. */
function claimDir(root, stage, name, stem, id) {
  for (let n = 1; n < 100; n++) {
    let s = "";
    try { s = String(stem(n === 1 ? name : name + " " + n) || ""); } catch { s = ""; }
    if (!safeName(s)) s = n === 1 ? id : id + " " + n;
    const dir = path.join(root, DEVICE.test(s) ? s + "-project" : s);
    if (fs.existsSync(dir)) continue;
    try { fs.renameSync(stage, dir); return dir; } catch (e) { if (!e || ["EEXIST", "ENOTEMPTY", "EPERM"].indexOf(e.code) < 0) throw e; }
  }
  throw new Error("no free folder for a catalog in " + root);
}
/* A BUNDLE PUT IN PLACE: in `dir`, the catalog's own folder here, or a new folder of the catalogs folder where there is none, built
   whole beside it (STAGE) and then given its name. The draft and the edition first, project.json last, which keeps this computer's
   own fields (LOCAL_FIELDS); an edition already in the archive is never written over. `write(at, text, was)` writes a file whole, and
   only while it still holds `was` where that is given. `seen` {draft, project} is the catalog here as the merge read it: a draft or a
   project.json changed since (a save on its way) throws `stale`, and the landing is made again at the next merge. Answers the folder. */
function landBundle(root, dir, b, o, seen) {
  if (!dir) {
    fs.mkdirSync(root, { recursive: true });
    const stage = path.join(root, STAGE + process.pid + "-" + crypto.randomBytes(4).toString("hex"));
    fs.mkdirSync(stage);
    try {
      landIn(stage, b, o, null);
      return claimDir(root, stage, b.name, o.stem, b.id);
    } catch (e) { try { fs.rmSync(stage, { recursive: true, force: true }); } catch { /* left; never read as a catalog */ } throw e; }
  }
  return landIn(path.resolve(dir), b, o, seen || null);
}
function landIn(home, b, o, seen) {
  const stale = (at) => { const e = new Error("changed since the merge read it: " + at); e.stale = true; return e; };
  const draftAt = path.join(home, b.draft.name);
  const was = seen && typeof seen.draft === "string" ? Buffer.from(seen.draft, "utf8") : null;
  o.write(draftAt, b.draft.text, was || undefined); /* plant:ct-land-was */
  if (b.edition) {
    const at = path.join(home, ARCHIVE, b.edition.name);
    if (!fs.existsSync(at)) {
      const stage = path.join(home, ARCHIVE + "." + b.edition.name + "." + process.pid + ".tmp");
      fs.rmSync(stage, { recursive: true, force: true });
      fs.mkdirSync(stage, { recursive: true });
      for (const n of Object.keys(b.edition.files)) fs.writeFileSync(path.join(stage, n), b.edition.files[n], "utf8");
      fs.mkdirSync(path.join(home, ARCHIVE), { recursive: true });
      fs.renameSync(stage, at);
    }
  }
  const projectAt = path.join(home, PROJECT_FILE), curText = textAt(projectAt), cur = parsePlain(curText);
  if (seen && plain(seen.project) && JSON.stringify(travellingOf(cur)) !== JSON.stringify(seen.project)) throw stale(projectAt); /* plant:ct-stale-first */
  /* After the stale check, so a refused landing writes no answers store. */
  if (b.edition) answersLanded(home, b.edition.files[CATALOG_IN_ARCHIVE], o); /* plant:ct-answers-landed */
  const next = Object.assign({}, b.project);
  for (const k of LOCAL_FIELDS) { delete next[k]; if (plain(cur) && has(cur, k)) next[k] = cur[k]; }
  if (!has(next, "folder")) next.folder = null;
  if (typeof o.mark === "string" && o.mark) next[ACCOUNT_FIELD] = o.mark;
  o.write(projectAt, jsonText(next), seen && curText !== null ? Buffer.from(curText, "utf8") : undefined);
  return home;
}
/* A CATALOG LANDED WITH NO ANSWERS KEPT HERE (no flags.json, or one holding none) takes them from the travelled last edition's `answered`,
   so a proposal answered on the other computer does not wait again (flags-stats 12). Each is written at the count a fresh one gets
   (src/flags.mjs: a Keep's ANSWER_EDITIONS_AFTER + 1, a change's ANSWER_EDITIONS_AFTER), so the count starts again: carried longer, never
   lost. A store holding answers, or one whose bytes are no store, is left as it is; no bundle field and no merge rule. */
const FLAGS_FILE = "flags.json", FLAGS_KIND = "etiuda-studio-flags", CATALOG_IN_ARCHIVE = "catalog.ec", ANSWER_LEFT = { kept: 13, changed: 12 };
function answersLanded(home, catalogText, o) {
  const at = path.join(home, FLAGS_FILE), curText = textAt(at);
  if (curText !== null) { const cur = parsePlain(curText); if (!plain(cur) || !Array.isArray(cur.answered) || cur.answered.length) return; }
  const cat = typeof catalogText === "string" ? parsePlain(catalogText) : null;
  const list = (plain(cat) && Array.isArray(cat.answered) ? cat.answered : [])
    .filter((e) => plain(e) && /^[0-9a-f]{64}$/.test(String(e.f)) && has(ANSWER_LEFT, e.o));
  if (!list.length) return;
  const answered = list.map((e) => ({ f: e.f, o: e.o, left: ANSWER_LEFT[e.o] })).sort((a, b) => (a.f < b.f ? -1 : a.f > b.f ? 1 : 0));
  o.write(at, jsonText({ kind: FLAGS_KIND, schema: 1, answered }), curText !== null ? Buffer.from(curText, "utf8") : undefined);
}
/* project.json without this computer's own fields, as it travels. */
function travellingOf(project) {
  if (!plain(project)) return null;
  const t = Object.assign({}, project);
  for (const k of LOCAL_FIELDS) delete t[k];
  return t;
}
/* WHETHER A FOLDER HOLDS A TEAM'S FILE, at any depth a team's folder kept inside a catalog's sits (Remove refuses such a catalog,
   shell/main.js teamInside): a removal from another computer leaves it. A walk cut short, by the count of
   entries or by a folder deeper than it reads, answers true. */
const TEAM_FILE = "etiuda-team.json", TEAM_DEPTH = 4, TEAM_LOOKS = 4000;
function holdsTeam(dir) {
  let looks = 0;
  const walk = (at, depth) => {
    let list = [];
    try { list = fs.readdirSync(at, { withFileTypes: true }); } catch { return false; }
    for (const d of list) {
      if (++looks > TEAM_LOOKS) return true;
      if (d.isFile() && d.name.toLowerCase() === TEAM_FILE) return true; /* plant:ct-team-file */
      if (d.isDirectory() && depth >= TEAM_DEPTH) return true; /* plant:ct-team-deep */
      if (d.isDirectory() && walk(path.join(at, d.name), depth + 1)) return true;
    }
    return false;
  };
  return walk(path.resolve(dir), 0);
}
/* THE VERSION THAT GAVE WAY, as a catalog of its own: an id made from the conflict itself (the item, its writer and when), so every
   computer that keeps the same version makes the same catalog and a second keeping lands nothing new; its name followed by the
   writer's computer; no edition and no published file name, so its first publish names its own file. */
function keptBundle(b, by, t, host) {
  const h = sha("kept\n" + b.id + "\n" + by + "\n" + t);
  const id = h.slice(0, 8) + "-" + h.slice(8, 12) + "-" + h.slice(12, 16) + "-" + h.slice(16, 20) + "-" + h.slice(20, 32);
  const name = b.name + " (" + (String(host || "").trim() || by) + ")";
  const project = Object.assign({}, b.project, { id });
  if (typeof project.displayName === "string" && project.displayName.trim()) project.displayName = name;
  for (const k of ["fileName", "published", "born"]) delete project[k];
  let draftText = b.draft.text;
  const draft = parsePlain(draftText);
  if (plain(draft)) { draft.id = id; draftText = jsonText(draft); }
  return { kind: BUNDLE_KIND, format: BUNDLE_FORMAT, id, name, project, draft: { name: b.draft.name, text: draftText }, edition: null };
}

/* ---- the catalogs on this computer ----------------------------------------------------------------------------------------
   Every catalog directly under the catalogs folder, then each folder of `placed`, the first folder of an id standing for it
   (a second folder holding the same id stays as it is, on this computer alone). {items, dirs, held, big, pristine}: the bundle by
   item, its folder, the items too large to travel (the merge leaves them as they stood), and the sample catalog untouched.
   `who` {mark, pre, others, theirs}, where given, keeps out each catalog that is not this account's (see the head of this file): `pre` the
   catalogs that named no account when this account's first merge here ran, `others` whether this computer has seen another account,
   `theirs` the ids another account's own record here names (shell/main.js othersCatalogs).
   {foreign} then lists the folders kept out. */
function catalogsHere(root, placed, o, names, who) {
  const out = { items: {}, dirs: {}, held: [], big: [], pristine: [], foreign: [] };
  const dirs = [];
  let list = [];
  try { list = fs.readdirSync(root, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort(); } catch { list = []; }
  for (const n of list) if (!n.startsWith(STAGE)) dirs.push(path.join(root, n));
  for (const d of Array.isArray(placed) ? placed : []) if (typeof d === "string" && path.isAbsolute(d)) dirs.push(path.resolve(d));
  const peeks = [];
  for (const dir of dirs) {
    let link = true;
    try { link = fs.lstatSync(dir).isSymbolicLink(); } catch { link = true; }
    if (link) continue;
    const peek = parsePlain(textAt(path.join(dir, PROJECT_FILE)));
    const item = plain(peek) && ID_OK.test(String(peek.id)) ? itemOf(peek.id) : "";
    if (item) peeks.push({ dir, item, acct: typeof peek[ACCOUNT_FIELD] === "string" ? peek[ACCOUNT_FIELD] : "" });
  }
  const mark = who && who.mark ? who.mark : "";
  /* Another account seen: by this computer's own record, or by a catalog here that names one. */
  const others = !!mark && (who.others === true || peeks.some((p) => p.acct && p.acct !== mark));
  const pre = mark && Array.isArray(who.pre) ? who.pre : [];
  for (const { dir, item, acct } of peeks) {
    if (mark && acct && acct !== mark) { out.foreign.push(dir); continue; } /* plant:ct-foreign */
    if (mark && !acct && others && pre.indexOf(item) >= 0) { out.foreign.push(dir); continue; } /* plant:ct-unmarked-seen */
    if (mark && !acct && who.theirs && who.theirs.has(idOfItem(item))) { out.foreign.push(dir); continue; }
    if (has(out.dirs, item)) continue;
    const kept = plain(names) && plain(names[item]) && names[item].base === path.basename(dir) ? String(names[item].name || "") : "";
    const b = cached(dir, () => bundleOf(dir, Object.assign({}, o, { name: kept })), o.cache, kept);
    if (!b) continue;
    out.dirs[item] = path.resolve(dir);
    if (b.big) { out.held.push(item); out.big.push(item); continue; }
    out.items[item] = b.text;
    if (b.pristine) out.pristine.push(item);
  }
  return out;
}
/* A folder's bundle is read again only where a file it is made from changed (by size and time) or its name did. */
function cached(dir, make, cache, name) {
  if (!(cache instanceof Map)) return make();
  const stamp = stampOf(dir) + "\n" + name;
  const was = cache.get(dir);
  if (was && was.stamp === stamp) return was.b;
  const b = make();
  cache.set(dir, { stamp, b });
  return b;
}
function stampOf(dir) {
  const parts = [];
  const st = (at) => { try { const s = fs.statSync(at); parts.push(at + ":" + s.size + ":" + s.mtimeMs); } catch { parts.push(at + ":-"); } };
  st(path.join(dir, PROJECT_FILE));
  let p = null;
  try { p = JSON.parse(fs.readFileSync(path.join(dir, PROJECT_FILE), "utf8")); } catch { p = null; }
  st(path.join(dir, plain(p) && plainName(p.draft) ? p.draft : DRAFT_FILE));
  let eds = [];
  try { eds = fs.readdirSync(path.join(dir, ARCHIVE)).sort(); } catch { eds = []; }
  parts.push(eds.join("|"));
  for (const e of eds) { try { for (const n of fs.readdirSync(path.join(dir, ARCHIVE, e)).sort()) st(path.join(dir, ARCHIVE, e, n)); } catch { /* not a folder */ } }
  return parts.join("\n"); /* plant:ct-stamp */
}

/* ---- the travel ------------------------------------------------------------------------------------------------------------
   `o`: SY the pinned sync.cjs; me() this Studio's id at the store; host() this computer's name and hostOf(id) another Studio's, as its
   place carries it; roots() {root, placed} the catalogs folder and the catalogs pointed at outside it (which do not travel); older, stem (the engine's catalogFileStem), sampleId; write(at, text, was) a
   file written whole, only while it holds `was` where that is given; trash(dir) the recycle bin, answering true once the folder is
   gone; mayLand() whether this Studio may write into its catalogs folder now; account() the mark of the account signed in (accountMark),
   "" where none is, and then nothing travels; busy(dir), where given, whether a verb that may write
   that catalog (a review's decision, a publish) runs now, so the merge neither lands into it nor removes it until the next; now(); load() and save(state) the state
   {rt, ledger, kept, names, pre, removing}, kept beside the store's own, `names` the name each catalog travels under where its folder here is named
   otherwise (a folder this Studio made for it, a free name), `pre` the catalogs naming no account at this account's first merge here;
   seen() the account marks this computer has seen, and see(mark) adds one (kept past a sign-out). */
function createCatalogTravel(o) {
  const cache = new Map();
  const max = o.SY.CATALOG_MAX;
  /* Whose catalogs travel for the store `rt` (catalogsHere's `who`), or none where no store or no account is known. */
  const whoOf = (rt, state) => {
    const mark = typeof o.account === "function" ? String(o.account() || "") : "";
    if (!rt || !mark) return null;
    const seen = typeof o.seen === "function" ? o.seen() : [];
    return { mark, pre: plain(state) && Array.isArray(state.pre) ? state.pre : [], others: Array.isArray(seen) && seen.some((m) => m !== mark),
      theirs: typeof o.theirs === "function" ? o.theirs() : null };
  };
  /* Only the catalogs folder travels: a catalog pointed at outside it (often a share) is already where its people share it, so it is
     never marked, never uploaded and never written into by a landing. */
  const here = (names, who) => catalogsHere(o.roots().root, [], { older: o.older, max, sampleId: o.sampleId, cache }, names, who); /* plant:ct-placed */
  function stateFor(rt) {
    const s = o.load();
    return plain(s) && s.rt === rt && plain(s.ledger) && Array.isArray(s.kept) ? s : { rt, ledger: {}, kept: [], names: {} };
  }
  /* The catalogs naming no account as this account's first merge here finds them, written once into the state. */
  function preOf(state) {
    if (Array.isArray(state.pre)) return state;
    const r = here(state.names || {}, null), pre = [];
    for (const item of Object.keys(r.dirs)) {
      const p = parsePlain(textAt(path.join(r.dirs[item], PROJECT_FILE)));
      if (plain(p) && typeof p[ACCOUNT_FIELD] !== "string") pre.push(item);
    }
    const next = Object.assign({}, state, { pre });
    o.save(next);
    return next;
  }
  /* The other computers' ledgers (the desk's syncRead), and a bundle's text by its hash from whichever place holds it. */
  function theirsOf(io, keys, me) {
    const list = [];
    const ids = (keys.devices || []).map((d) => d.id);
    for (const id of ids) {
      if (id === me) continue;
      const b = io.read(ledgerRel(id)), doc = b ? o.SY.syncRead(b.toString("utf8"), id) : null;
      if (doc) list.push(doc);
    }
    const fileOf = (by, item, h) => {
      for (const id of new Set([by].concat(ids, [me]))) {
        const b = io.read(fileRel(id, item)), text = b ? b.toString("utf8") : null;
        if (text !== null && (h === undefined || sha(text) === h)) return text;
      }
      return null;
    };
    return { list, fileOf };
  }
  /* What the merge asks to be put in place: removals to the recycle bin, versions taken landed, and each version that gave way kept
     as a catalog of its own first, so a version is never written over before the one it replaces is kept. Answers the items that
     could not be (unapplied); `names` takes the name each landed catalog travels under. */
  async function apply(patch, copies, local, names, who) {
    const failed = [], root = o.roots().root, may = o.mayLand(), lo = Object.assign({}, o, { mark: who ? who.mark : "" });
    const items = new Set(Object.keys(patch).concat(copies.map((c) => c.item))), landed = {};
    for (const item of items) {
      if (!may) { failed.push(item); continue; }
      if (local.dirs[item] && typeof o.busy === "function" && o.busy(local.dirs[item])) { failed.push(item); continue; } /* plant:ct-busy */
      try {
        let kept = true;
        for (const c of copies.filter((x) => x.item === item)) {
          if (c.value === null) continue;
          const b = bundleRead(c.value, idOfItem(item));
          if (!b) { kept = false; break; }
          /* The writer named as the store's place names it, on every computer alike, so each keeps the same catalog. */
          const k = keptBundle(b, c.by, c.t, o.hostOf(c.by)); /* plant:ct-kept-name */
          const at = local.dirs[itemOf(k.id)] || landed[itemOf(k.id)];
          const home = at || landBundle(root, "", k, lo); /* plant:ct-keep-both */
          landed[itemOf(k.id)] = home;
          names[itemOf(k.id)] = { base: path.basename(home), name: k.name };
        }
        if (!kept) { failed.push(item); continue; }
        if (!has(patch, item)) continue;
        const dir = local.dirs[item] || "";
        if (patch[item] === null) {
          if (dir && !(await o.trash(dir))) { failed.push(item); continue; }
          delete names[item];
          continue;
        }
        const b = bundleRead(patch[item], idOfItem(item));
        if (!b) { failed.push(item); continue; }
        const mine = dir && has(local.items, item) ? bundleRead(local.items[item], idOfItem(item)) : null;
        const home = landBundle(root, dir, b, lo, mine ? { draft: mine.draft.text, project: mine.project } : null); /* plant:ct-land */
        names[item] = { base: path.basename(home), name: b.name };
      } catch { failed.push(item); }
    }
    return failed;
  }
  /* ONE MERGE into the store's mirror (`io`, the channel's diskIO): the catalogs here and the other computers' places, then this
     Studio's own place written where it changed. A Studio that has taken nothing yet merges only once a cycle has reached the store
     (`reached`), so its first merge sees what the store holds. Answers whether its place changed. */
  async function tend(io, keys, reached) {
    const me = o.me();
    if (!me || !keys) return false;
    let state = preOf(stateFor(keys.rt));
    const names = plain(state.names) ? Object.assign({}, state.names) : {};
    const fresh = !Object.keys(state.ledger).length;
    if (fresh && !reached) return false;
    const who = whoOf(keys.rt, state);
    if (!who) return false;
    if (typeof o.see === "function") o.see(who.mark);
    const local = here(names, who);
    /* Missing here and not removed by Remove: left as it stood, neither a removal sent nor another computer's version landed. A
       removal asked for a catalog the folder holds again is dropped, so it never stands for a later disappearance. */
    const removing = (Array.isArray(state.removing) ? state.removing : []).filter((i) => !has(local.items, i)); /* plant:ct-removing-drop */
    for (const item of Object.keys(state.ledger)) {
      if (state.ledger[item].h !== null && !has(local.items, item) && local.held.indexOf(item) < 0 && removing.indexOf(item) < 0) local.held.push(item); /* plant:ct-missing-held */
    }
    const t = theirsOf(io, keys, me);
    const ownB = fresh ? io.read(ledgerRel(me)) : null, own = ownB ? o.SY.syncRead(ownB.toString("utf8"), me) : null;
    let r = o.SY.mergeOnce({ me, now: o.now(), state, local: local.items, held: local.held, pristine: local.pristine, theirs: t.list, fileOf: t.fileOf, own });
    if (Object.keys(r.patch).length || r.copies.length) r = o.SY.unapplied(state, r, await apply(r.patch, r.copies, local, names, who), local.items, me);
    const left = removing.filter((i) => r.state.ledger[i] && r.state.ledger[i].h !== null);
    state = Object.assign({ rt: keys.rt }, r.state, { names, pre: state.pre, wrote: Array.isArray(state.wrote) ? state.wrote : [] }, left.length ? { removing: left } : {});
    const changed = place(io, me, state, Object.assign(heldPlaced(io, me, state, local.held), r.after));
    o.save(state);
    return changed;
  }
  /* A catalog too large to travel keeps what this Studio last placed for it, while its entry still names those bytes. */
  function heldPlaced(io, me, state, held) {
    const out = {};
    for (const item of held) {
      const e = state.ledger[item];
      if (!e || e.h === null) continue;
      const b = io.read(fileRel(me, item)), text = b ? b.toString("utf8") : null;
      if (text !== null && sha(text) === e.h) out[item] = text;
    }
    return out;
  }
  /* This Studio's place written where it changed. Each ledger written is remembered by its hash with the bytes it names
     (state.wrote, the latest WROTE_KEPT), so what the relay acknowledged can be read back from the hash alone (holding). */
  function place(io, me, state, after) {
    const own = { [ledgerRel(me)]: o.SY.syncText(me, state.ledger, after) };
    const named = {};
    for (const item of Object.keys(state.ledger)) if (state.ledger[item].h !== null && has(after, item)) named[item] = state.ledger[item].h;
    const lh = sha(own[ledgerRel(me)]);
    if (!state.wrote.some((w) => w.sha === lh)) state.wrote = state.wrote.concat([{ sha: lh, items: named }]).slice(-WROTE_KEPT);
    for (const item of Object.keys(state.ledger)) if (has(after, item) && state.ledger[item].h !== null) own[fileRel(me, item)] = after[item];
    let changed = false;
    for (const rel of Object.keys(own)) {
      const was = io.read(rel);
      if (!was || was.toString("utf8") !== own[rel]) { io.write(rel, own[rel]); changed = true; }
    }
    const mine = "desks/" + me + "/" + PLACE_DIR + "/";
    for (const rel of io.list()) if (rel.startsWith(mine) && !has(own, rel)) { io.remove(rel); changed = true; }
    return changed;
  }
  /* WHAT THE STORE HOLDS OF THE CATALOGS HERE: each catalog whose bytes as they stand are this Studio's own entry or one it took, in
     its place, and acknowledged by the relay as exactly those bytes (`sentOf(rel)`, the channel's own record), with the ledger that
     names them. {held: [{item, id, dir}], owed: how many are not, big: how many never travel}; the sample catalog untouched
     is neither (it is the shipped one, on every computer). */
  function holding(io, keys, sentOf) {
    const me = o.me(), state = keys ? stateFor(keys.rt) : null;
    const local = here(state ? state.names : {}, keys ? whoOf(keys.rt, state) : null);
    const out = { held: [], owed: 0, big: local.big.length };
    const acked = (rel, text) => { const s = sentOf(rel); return !!s && !s.del && s.owe !== true && s.sha === sha(text); };
    /* The ledger the relay holds of this place: the one written whose hash it acknowledged. */
    const s = me ? sentOf(ledgerRel(me)) : null;
    const there = s && !s.del && s.owe !== true && state && Array.isArray(state.wrote) ? state.wrote.find((w) => w.sha === s.sha) : null;
    for (const item of Object.keys(local.items)) {
      if (local.pristine.indexOf(item) >= 0) continue; /* plant:ct-untouched */
      const text = local.items[item], h = sha(text);
      const ok = !!there && plain(there.items) && there.items[item] === h && acked(fileRel(me, item), text); /* plant:ct-held */
      if (ok) out.held.push({ item, id: idOfItem(item), dir: local.dirs[item] });
      else out.owed++;
    }
    return out;
  }
  /* The person removed the catalog `id` with Remove: its removal travels at the next merge. */
  function removed(id) {
    const s = o.load();
    if (!plain(s) || !ID_OK.test(String(id))) return;
    const item = itemOf(id);
    o.save(Object.assign({}, s, { removing: (Array.isArray(s.removing) ? s.removing : []).filter((i) => i !== item).concat([item]) }));
  }
  const hereNow = () => { const s = o.load() || {}; return here(s.names, plain(s) && s.rt ? whoOf(s.rt, s) : null); };
  /* The id of the catalog whose folder here is `dir` and travels for this account, or "" (a second folder of one id, another
     account's catalog, a folder outside the catalogs folder): only its removal is the catalog's removal. */
  function counted(dir) {
    const at = path.resolve(String(dir || "")), fold = (x) => (process.platform === "win32" ? x.toLowerCase() : x);
    const r = hereNow();
    for (const item of Object.keys(r.dirs)) if (fold(r.dirs[item]) === fold(at)) return idOfItem(item);
    return "";
  }
  /* The names of the catalogs here too large to travel, as the person knows them. */
  function bigNames() {
    const r = hereNow();
    return r.big.map((item) => { const p = parsePlain(textAt(path.join(r.dirs[item], PROJECT_FILE))); return plain(p) && typeof p.displayName === "string" && p.displayName.trim() ? p.displayName.trim() : path.basename(r.dirs[item]); });
  }
  return { tend, holding, removed, counted, bigNames, here: hereNow };
}

module.exports = { LEDGER_NAME, PLACE_DIR, BUNDLE_KIND, LOCAL_FIELDS, ACCOUNT_FIELD, STAGE, accountMark, itemOf, idOfItem, idsHeld, ledgerRel, fileRel, bundleOf, bundleRead,
  landBundle, keptBundle, holdsTeam, catalogsHere, createCatalogTravel };
