"use strict";
/* A TEAM LEADER'S CATALOGS IN THEIR OWN STORE. Beside the leader's key and teams (src/lead-store.cjs), every catalog of this Studio's
   catalogs folder travels in this Studio's own place in the person's store, one file a catalog: its project.json, its draft as last
   saved and its latest published edition, sealed under K as every file of the place is. Older editions stay on the computer that
   holds them. A Studio signed in on another computer lands each catalog in its own catalogs folder, nothing typed and nothing chosen.

   THE MERGE IS THE DESK'S OWN (the pinned shell/sync/sync.cjs mergeOnce), each catalog one item, by its id: a catalog changed on one
   computer since it last took the other's is taken by the other; changed on both before they met, the later write stands in place on
   every computer, by when each was made and not when it was merged (savedAt), and the version that gave way is kept as a catalog of its
   own beside it, a new id, no edition, its name followed by the name of the computer that wrote it, so neither side is lost. A catalog
   removed by Studio's own Remove (removed) goes to the recycle bin on the others, as Remove sends it, unless it was worked on there
   since; a catalog missing from the folder for any other reason (another catalogs folder chosen, a share not reached, a folder moved
   by hand) is left as it stood, in the store and on every other computer. A catalog over the store's size for one item (the desk's
   CATALOG_MAX) stays on its own computer.

   WHOSE A CATALOG IS: project.json's `account` names the account signed in when it was first opened here or landed here (accountMark
   of the hash the sign-in keeps for that account), on this computer alone. Only this account's catalogs travel, and those that name
   none where this computer has seen no other account, or that appeared while this account was signed in; a catalog of another
   account's stays as it is, untouched, and Studio lists it only for that account (shell/main.js catalogMark).

   A DRAFT THAT DOES NOT READ AS A CATALOG (draftReads) is never sent and never landed. Its catalog is judged as this computer last
   agreed it (judged), so the store's copy, or a newer one, is put in its place, and the bytes that did not read are kept beside it
   first (keepUnread). Where edits made since that version are not in what comes back, project.json is kept beside it too and names the
   damaged draft's kept file for Studio to say once (lost). The catalog is instead held, nothing landed or sent, where the agreed bytes
   cannot be read or a revision published here is not in the version to be landed: the Archive restores that revision. A catalog with
   no draft file, or one the disk will not give, is left as it stood.

   The place: desks/<id>/catalogs.json, the ledger in the desk's own sync file form under a name no desk reads, and
   desks/<id>/catalogs/<hash of the item>.json, one bundle a catalog. Driven through what its caller passes in, so legs run it over
   stand-ins. */
const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const { readSound, setAside } = require("./whole-write.cjs");

const LEDGER_NAME = "catalogs.json", PLACE_DIR = "catalogs";
const BUNDLE_KIND = "etiuda-studio-catalog", BUNDLE_FORMAT = 1;
const PROJECT_FILE = "project.json", DRAFT_FILE = "draft.json", ARCHIVE = "archive";
/* What a revision changed, kept beside it (src/revision-story.mjs): each computer makes its own, so it never travels. */
const SUMMARY_FILE = "summary.json";
/* The fields of project.json that are this computer's own (the open's stamp, the account, the folder it publishes to, that folder's
   place, `publishing`, the publish it has not finished, `dated`, when the catalog was changed before that publish and by it, `lost`, the kept file a mend has still to say, and `others`, which each computer is told by the
   licence service), so they neither travel nor are taken. */
const LOCAL_FIELDS = ["opened", "account", "folder", "place", "lost", "publishing", "dated", "others"]; /* plant:ct-local-fields */
/* A catalog's teams travel by which they are and where they stand on the server; what this computer wrote and sent to each stays here
   (src/on-teams.cjs). */
const TEAM_FIELDS = ["team", "relay", "plain"]; /* plant:ct-team-fields */
const teamsTravel = (rows) => (Array.isArray(rows) ? rows : []).filter(plain).map((r) => Object.fromEntries(TEAM_FIELDS.filter((k) => has(r, k)).map((k) => [k, r[k]])));
const rowIn = (rows, team) => (Array.isArray(rows) ? rows : []).find((x) => plain(x) && x.team === team) || {};
/* A TEAM'S LEAD KEY IS THE ONE IT WAS HANDED TO LAST, whichever version of the catalog stands: `rows` with the lead, and when it was handed
   (`handed`), of the same team at the same place on the server in `other`, where that is later. A computer new to the team trusts the key named here. */
const leadsKept = (rows, other) => rows.map((r) => {
  const a = plain(r.relay) ? r.relay : {}, b = rowIn(other, r.team).relay;
  return plain(b) && b.rt === a.rt && (Number(b.handed) || 0) > (Number(a.handed) || 0) ? Object.assign({}, r, { relay: Object.assign({}, a, { lead: b.lead, handed: b.handed }) }) : r; /* plant:ct-lead-kept */
});
/* The teams `rows` of a landed record with what this computer's own record `cur` holds of each. */
const teamsLanded = (rows, cur) => leadsKept(teamsTravel(rows), plain(cur) ? cur.teams : null).map((r) => Object.assign({}, rowIn(plain(cur) ? cur.teams : null, r.team), r));
const ACCOUNT_FIELD = "account";
/* WHEN A PERSON LAST CHANGED WHAT TRAVELS OF A CATALOG, in its project.json. The two functions that write that file set it (dateChange), it travels,
   and a landing keeps the writer's: an act of Studio's own never makes one, and a file's time never stands for it. `o.changed` dates a change
   of the draft that leaves this record as it was, an accept in Review. `o.at` is when an act finished later was pressed: it dates the change, and
   never puts a later date back. */
const CHANGE_FIELD = "lastChange";
function dateChange(was, next, o) {
  const held = (p) => {
    const t = Object.assign({}, travellingOf(p), { [CHANGE_FIELD]: "" }); /* plant:ct-dated-publish */
    return inOrder(Object.assign(t, { draft: t.draft || DRAFT_FILE }));
  };
  if ((o && o.still) || (!(o && o.changed) && held(was) === held(next))) return next;
  const own = next[CHANGE_FIELD], at = !o || !o.at ? new Date().toISOString() : own > o.at ? own : o.at;
  return Object.assign({}, next, { [CHANGE_FIELD]: at }); /* plant:ct-dated */
}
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
/* A file's bytes, or null where it is not there or the disk will not give them. */
function bytesAt(at) {
  try { return fs.readFileSync(at); } catch { return null; }
}
/* Bytes as text, or null where they are none or not UTF-8 text that reads back to the same bytes. */
function textOf(b) {
  if (b === null) return null;
  const t = b.toString("utf8");
  return Buffer.from(t, "utf8").equals(b) ? t : null;
}
const textAt = (at) => textOf(bytesAt(at));
/* The text of a store about to be written from it: null where there is none, false where it is damaged; a held one throws. */
function storeText(at) {
  const got = readSound(at, null, false);
  return got === false ? false : textOf(got);
}
/* The reader Studio opens a draft with (src/studio.mjs draftReads), loaded at its first ask. */
const draftReads = (raw) => require("./studio.mjs").draftReads(raw);
/* `raw` kept beside `at` as <name>.earlier-<time>.<ext>, once for the same bytes; the kept file's name. */
function keepCopy(at, raw) {
  const dir = path.dirname(at), ext = path.extname(at), stem = path.basename(at, ext) + ".earlier-";
  const same = (n) => { const b = n.startsWith(stem) ? bytesAt(path.join(dir, n)) : null; return b !== null && raw.equals(b); };
  const had = fs.readdirSync(dir).find(same);
  if (had) return had;
  const name = stem + new Date().toISOString().replace(/[:.]/g, "-") + ext;
  fs.writeFileSync(path.join(dir, name), raw, { flag: "wx" });
  return name;
}
/* NOTHING IS WRITTEN OVER A DRAFT THAT DOES NOT READ UNTIL ITS BYTES ARE KEPT BESIDE IT: they may hold something a person can rescue.
   Where they cannot be read or kept, it throws and nothing is written. The kept file's name, or "" where there was nothing to keep. */
function keepUnread(at) {
  let raw = null;
  try { raw = fs.readFileSync(at); } catch (e) { if (e && e.code === "ENOENT") return ""; throw e; }
  return draftReads(raw) ? "" : keepCopy(at, raw);
}
const inOrder = (v) => JSON.stringify(v, (k, x) => (plain(x) ? Object.fromEntries(Object.keys(x).sort().map((n) => [n, x[n]])) : x));
/* Whether project.json here differs from `agreed` in what travels, which every save makes it do; where it does, it is kept beside. */
function keptProject(home, agreed) {
  const at = path.join(home, PROJECT_FILE), raw = bytesAt(at), cur = raw === null ? null : parsePlain(raw.toString("utf8"));
  if (!plain(cur) || inOrder(travellingOf(cur)) === inOrder(agreed)) return false;
  keepCopy(at, raw);
  return true;
}
/* project.json's `lost`: the damaged draft's kept file, which Studio's next open of the catalog says and clears (src/studio.mjs). */
function noteLost(home, kept, o) {
  const at = path.join(home, PROJECT_FILE);
  for (let n = 0; ; n++) {
    const text = textAt(at), cur = parsePlain(text);
    if (!plain(cur)) return;
    try { o.write(at, jsonText(Object.assign({}, cur, { lost: kept })), Buffer.from(text, "utf8")); return; }
    catch (e) { if (n >= 2 || !(e && e.stale)) throw e; }
  }
}
function editionsAt(home, older) {
  let names = [];
  try { names = fs.readdirSync(path.join(home, ARCHIVE), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name); } catch { return []; }
  return names.filter(plainName).sort((x, y) => (older(x, y) ? -1 : older(y, x) ? 1 : x < y ? -1 : x > y ? 1 : 0));
}
const newestEdition = (home, older) => { const eds = editionsAt(home, older); return eds.length ? eds[eds.length - 1] : ""; };
/* A published revision's catalog.ec: unsound where it is there and does not parse, and then that revision never travels. */
const soundText = (text) => parsePlain(text) !== null;
function soundEdition(home, name) {
  const raw = bytesAt(path.join(home, ARCHIVE, name, CATALOG_IN_ARCHIVE));
  return raw === null || soundText(textOf(raw));
}

/* ONE CATALOG AS IT TRAVELS: {id, text, big, pristine, broken}, `broken` naming a newest revision that does not parse, the one
   before it travelling instead; or null where the folder holds no catalog that reads; {id, damaged: {name,
   raw}, project} where its draft is there and does not read, which never travels. `o`: older(a, b) the
   engine's order of two editions (catalogEditionOlder), name the name it travels under where the caller keeps one for it, max the
   size of one item, sampleId the pinned engine's sample catalog's id. */
function bundleOf(dir, o) {
  const home = path.resolve(dir);
  const projectText = textAt(path.join(home, PROJECT_FILE)), project = parsePlain(projectText);
  if (!plain(project) || !ID_OK.test(String(project.id))) return null;
  const draftName = project.draft || DRAFT_FILE;
  if (!plainName(draftName)) return null;
  const draftRaw = bytesAt(path.join(home, draftName));
  if (draftRaw === null) return null;
  if (!draftReads(draftRaw)) return { id: String(project.id), damaged: { name: draftName, raw: draftRaw }, project: travellingOf(project) }; /* plant:ct-unread */
  const draftText = textOf(draftRaw);
  if (draftText === null) return null;
  const eds = editionsAt(home, o.older);
  const newest = eds.length ? eds[eds.length - 1] : "";
  let n = eds.length - 1;
  while (n >= 0 && !soundEdition(home, eds[n])) n--;
  const last = n >= 0 ? eds[n] : ""; /* plant:ct-latest */
  let edition = null, whole = true;
  if (last) {
    const at = path.join(home, ARCHIVE, last), files = {};
    let names = [];
    try { names = fs.readdirSync(at, { withFileTypes: true }).filter((d) => d.isFile() && d.name !== SUMMARY_FILE).map((d) => d.name).filter(plainName).sort(); } catch { names = []; } /* plant:ct-summary */
    if (names.length > EDITION_FILES_MAX) whole = false;
    for (const n of names.slice(0, EDITION_FILES_MAX)) { const t = textAt(path.join(at, n)); if (t === null) whole = false; else files[n] = t; }
    edition = { name: last, files };
  }
  const travelling = travellingOf(project);
  const shown = typeof project.displayName === "string" && project.displayName.trim() ? project.displayName.trim() : path.basename(home);
  const name = typeof o.name === "string" && o.name ? o.name : shown;
  const text = JSON.stringify({ kind: BUNDLE_KIND, format: BUNDLE_FORMAT, id: project.id, name, project: travelling, draft: { name: draftName, text: draftText }, edition });
  const big = !whole || Buffer.byteLength(text, "utf8") > (o.max || Infinity);
  const pristine = !!o.sampleId && project.id === o.sampleId && !project.edited && !eds.length;
  return { id: String(project.id), text, big, pristine, broken: newest === last ? "" : newest };
}
/* A bundle as read from the store, held to the shape bundleOf writes, for the catalog `id`; null where it is not one. */
function bundleRead(text, id) {
  const b = parsePlain(text);
  if (!plain(b) || b.kind !== BUNDLE_KIND || b.format !== BUNDLE_FORMAT || b.id !== id || !ID_OK.test(String(id))) return null;
  if (typeof b.name !== "string" || !b.name.trim() || !plain(b.project) || b.project.id !== id) return null;
  if (!plain(b.draft) || !safeName(b.draft.name) || !/\.json$/i.test(b.draft.name) || (b.project.draft || DRAFT_FILE) !== b.draft.name || typeof b.draft.text !== "string") return null;
  if (!draftReads(b.draft.text)) return null;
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
  const was = seen && (typeof seen.draft === "string" || Buffer.isBuffer(seen.draft)) ? Buffer.from(seen.draft) : null;
  /* The answers kept here are read before anything is written, so a landing they stop leaves the catalog as it was. */
  const answers = b.edition ? storeText(path.join(home, FLAGS_FILE)) : null;
  keepUnread(draftAt);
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
  const projectAt = path.join(home, PROJECT_FILE), read = storeText(projectAt), curText = read === false ? null : read, cur = parsePlain(curText);
  if (seen && plain(seen.project) && JSON.stringify(travellingOf(cur)) !== JSON.stringify(seen.project)) throw stale(projectAt); /* plant:ct-stale-first */
  /* After the stale check, so a refused landing writes no answers store. */
  if (b.edition) answersLanded(home, b.edition.files[CATALOG_IN_ARCHIVE], answers, o); /* plant:ct-answers-landed */
  const next = Object.assign({}, b.project);
  for (const k of LOCAL_FIELDS) { delete next[k]; if (plain(cur) && has(cur, k)) next[k] = cur[k]; }
  if (Array.isArray(next.teams)) next.teams = teamsLanded(next.teams, cur); /* plant:ct-teams-landed */
  if (!has(next, "folder")) next.folder = null;
  if (typeof o.mark === "string" && o.mark) next[ACCOUNT_FIELD] = o.mark;
  if (read === false) setAside(projectAt); /* a damaged one is kept beside, never written over */
  o.write(projectAt, jsonText(next), seen && curText !== null ? Buffer.from(curText, "utf8") : undefined);
  return home;
}
/* A CATALOG LANDED WITH NO ANSWERS KEPT HERE (no flags.json, or one holding none) takes them from the travelled last edition's `answered`,
   so a proposal answered on the other computer does not wait again (flags-stats 12). Each is written at the count a fresh one gets
   (src/flags.mjs: a Keep's ANSWER_EDITIONS_AFTER + 1, a change's ANSWER_EDITIONS_AFTER), so the count starts again: carried longer, never
   lost. A store holding answers, or one whose bytes are no store, is left as it is; no bundle field and no merge rule. */
const FLAGS_FILE = "flags.json", FLAGS_KIND = "etiuda-studio-flags", CATALOG_IN_ARCHIVE = "catalog.ec", ANSWER_LEFT = { kept: 13, changed: 12 };
function answersLanded(home, catalogText, curText, o) {
  const at = path.join(home, FLAGS_FILE);
  if (curText === false) return; /* a damaged store is left as it is, as one that is no store */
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
  if (Array.isArray(t.teams)) t.teams = teamsTravel(t.teams);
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
   {foreign} then lists the folders kept out. {damaged} {name, raw, project} by item: the catalogs whose draft does not read, which
   have a folder in {dirs} and no bundle. {broken} the newest revision's name by item where its catalog.ec does not parse. */
function catalogsHere(root, placed, o, names, who) {
  const out = { items: {}, dirs: {}, held: [], big: [], pristine: [], foreign: [], damaged: {}, broken: {} };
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
    if (b.damaged) { out.damaged[item] = { name: b.damaged.name, raw: b.damaged.raw, project: b.project }; continue; }
    if (b.broken) out.broken[item] = b.broken;
    if (b.big) { out.held.push(item); out.big.push(item); continue; }
    out.items[item] = b.text;
    if (b.pristine) out.pristine.push(item);
  }
  return out;
}
/* When a person last changed the catalog in `dir`, in ms, so a change merged late never stands over one made after it; undefined where
   its record does not say (CHANGE_FIELD), and the merge then takes its own time. */
function savedAt(dir) {
  const p = parsePlain(textAt(path.join(dir, PROJECT_FILE))), at = Date.parse(plain(p) ? p[CHANGE_FIELD] : "");
  return Number.isSafeInteger(at) ? at : undefined; /* plant:ct-dated-by */
}
/* Whether the catalog in `dir` still holds what the merge read of it, `seen` {draft, project} as landBundle takes it, its draft named `name`. */
function asSeen(dir, name, seen) {
  const raw = seen ? bytesAt(path.join(dir, name)) : null;
  return !seen || (raw !== null && raw.equals(Buffer.from(seen.draft))
    && inOrder(travellingOf(parsePlain(textAt(path.join(dir, PROJECT_FILE))))) === inOrder(seen.project));
}
/* A folder's bundle is read again only where a file it is made from changed (by size and time) or its name did. */
function cached(dir, make, cache, name) {
  if (!(cache instanceof Map)) return make();
  const stamp = stampOf(dir) + "\n" + name;
  const was = cache.get(dir);
  if (was && was.stamp === stamp) return was.b;
  const b = make();
  if (b && b.damaged) cache.delete(dir); else cache.set(dir, { stamp, b });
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
   file written whole, only while it holds `was` where that is given; trash(dir, still) the recycle bin, answering true once the folder is
   gone, which asks `still()` last and leaves the folder where it answers false (written since the merge read it, or being written); mayLand() whether this Studio may write into its catalogs folder now; account() the mark of the account signed in (accountMark),
   "" where none is, and then nothing travels; busy(dir), where given, whether a verb that may write
   that catalog (a review's decision, a publish) runs now, so the merge neither lands into it nor removes it until the next;
   landed(dir), where given, told of each catalog another computer's work was written into, made or removed here, so it is read again; now(); load() and save(state) the state
   {rt, ledger, kept, names, pre, removing, removedAt, big}, `removedAt` when each of `removing` was removed, `big` the catalogs last found too large to travel, kept beside the store's own, `names` the name each catalog travels under where its folder here is named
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
    /* Where a record of who else has been here cannot be read, another account is taken to have been, and nothing travels (`unsure`). */
    let theirs = null, unsure = seen === null;
    try { theirs = typeof o.theirs === "function" ? o.theirs() : null; } catch { unsure = true; }
    return { mark, pre: plain(state) && Array.isArray(state.pre) ? state.pre : [], others: unsure || seen.some((m) => m !== mark), theirs, unsure };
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
    const tell = (dir) => { if (typeof o.landed === "function") o.landed(dir); }; /* plant:ct-told */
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
          const stands = bundleRead(has(patch, item) ? patch[item] : local.items[item], idOfItem(item));
          if (stands && Array.isArray(k.project.teams)) k.project.teams = leadsKept(k.project.teams, stands.project.teams); /* plant:ct-copy-lead */
          const at = local.dirs[itemOf(k.id)] || landed[itemOf(k.id)];
          const home = at || landBundle(root, "", k, lo); /* plant:ct-keep-both */
          landed[itemOf(k.id)] = home;
          if (!at) tell(home);
          names[itemOf(k.id)] = { base: path.basename(home), name: k.name };
        }
        if (!kept) { failed.push(item); continue; }
        if (!has(patch, item)) continue;
        const dir = local.dirs[item] || "";
        const bad = has(local.damaged, item) ? local.damaged[item] : null;
        const mine = dir && has(local.items, item) ? bundleRead(local.items[item], idOfItem(item)) : null;
        const seen = bad ? { draft: bad.raw, project: bad.project } : mine ? { draft: mine.draft.text, project: mine.project } : null;
        if (patch[item] === null) {
          const still = () => !(typeof o.busy === "function" && o.busy(dir)) && asSeen(dir, bad ? bad.name : mine ? mine.draft.name : "", seen); /* plant:ct-bin-still */
          if (dir && !(await o.trash(dir, still))) { failed.push(item); continue; }
          delete names[item];
          if (dir) tell(dir); /* plant:tc-gone */
          continue;
        }
        const b = bundleRead(patch[item], idOfItem(item));
        if (!b) { failed.push(item); continue; }
        let aside = "", lost = false, home = dir;
        if (bad) {
          /* A revision published here that the version to land has not, with no memory of what was agreed to tell it by (judged). */
          const here = newestEdition(dir, o.older), theirs = b.edition ? b.edition.name : "";
          if (here && here !== theirs && !(theirs && o.older(here, theirs))) { failed.push(item); continue; }
          aside = keepUnread(path.join(dir, bad.name));
          lost = !!aside && keptProject(dir, (mine || b).project);
        }
        /* Nothing newer than what was agreed: the draft alone is put back, so this computer's project.json and editions stand. */
        if (bad && patch[item] === local.items[item]) o.write(path.join(dir, bad.name), b.draft.text, bad.raw);
        else {
          home = landBundle(root, dir, b, lo, seen); /* plant:ct-land */
          names[item] = { base: path.basename(home), name: b.name };
        }
        if (lost) noteLost(dir, aside, o);
        tell(home);
      } catch { failed.push(item); }
    }
    return failed;
  }
  /* A DRAFT THAT DOES NOT READ is judged as the version this computer last agreed, its bytes from the store: unchanged here, so a newer
     one is taken and, with none, `back` puts that version's draft back. It is held for this merge where those bytes cannot be read, where
     the newest edition here is not the agreed one's, or where it had outgrown what travels, so what was agreed is older than what it was.
     What was agreed is never taken from the damaged file. */
  function judged(state, local, fileOf) {
    const back = {};
    for (const item of Object.keys(local.damaged)) {
      if (Array.isArray(state.big) && state.big.indexOf(item) >= 0) { local.held.push(item); continue; }
      const was = state.ledger[item];
      if (!was || was.h === null) continue;
      const text = fileOf(was.by, item, was.h), b = text === null ? null : bundleRead(text, idOfItem(item));
      if (!b) { local.held.push(item); continue; }
      if ((b.edition ? b.edition.name : "") !== newestEdition(local.dirs[item], o.older)) { local.held.push(item); continue; }
      local.items[item] = back[item] = text;
    }
    const untouched = (Array.isArray(state.untouched) ? state.untouched : []).filter((i) => !has(local.damaged, i));
    return { state: Object.assign({}, state, { untouched }), back };
  }
  /* A DAMAGED PUBLISHED REVISION is written over with the same revision from any place of the store, its bytes kept beside the catalog
     (outside the revision's folder, whose every file travels). Where the store has one that cannot be written now, the catalog is held,
     so the computers do not trade it back and forth. Answers whether anything was written. */
  function mendEditions(io, keys, me, local) {
    let wrote = false;
    const ids = [me].concat((keys.devices || []).map((d) => d.id));
    for (const item of Object.keys(local.broken)) {
      const dir = local.dirs[item], name = local.broken[item];
      let good = null;
      for (let i = 0; good === null && i < ids.length; i++) {
        const raw = io.read(fileRel(ids[i], item)), b = raw ? bundleRead(raw.toString("utf8"), idOfItem(item)) : null;
        const ec = b && b.edition && b.edition.name === name ? b.edition.files[CATALOG_IN_ARCHIVE] : undefined;
        if (typeof ec === "string" && soundText(ec)) good = ec;
      }
      if (good === null) continue;
      try {
        if (o.mayLand() !== true || (typeof o.busy === "function" && o.busy(dir))) throw new Error("not now");
        const at = path.join(dir, ARCHIVE, name, CATALOG_IN_ARCHIVE), raw = fs.readFileSync(at);
        keepCopy(path.join(dir, name + "." + CATALOG_IN_ARCHIVE), raw);
        o.write(at, good, raw);
        wrote = true;
      } catch { local.held.push(item); delete local.items[item]; }
    }
    return wrote;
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
    if (!who || who.unsure) return false;
    if (typeof o.see === "function") o.see(who.mark);
    let local = here(names, who);
    const t = theirsOf(io, keys, me);
    if (mendEditions(io, keys, me, local)) local = here(names, who);
    const as = judged(state, local, t.fileOf);
    /* Missing here and not removed by Remove: left as it stood, neither a removal sent nor another computer's version landed. A
       removal asked for a catalog the folder holds again is dropped, so it never stands for a later disappearance. */
    const removing = (Array.isArray(state.removing) ? state.removing : []).filter((i) => !has(local.items, i) && !has(local.damaged, i)); /* plant:ct-removing-drop */
    for (const item of Object.keys(as.state.ledger)) {
      if (as.state.ledger[item].h !== null && !has(local.items, item) && local.held.indexOf(item) < 0 && removing.indexOf(item) < 0) local.held.push(item); /* plant:ct-missing-held */
    }
    const ownB = fresh ? io.read(ledgerRel(me)) : null, own = ownB ? o.SY.syncRead(ownB.toString("utf8"), me) : null;
    const gone = plain(state.removedAt) ? state.removedAt : {}, goneAt = (item) => gone[item]; /* plant:ct-gone-at */
    const saved = (item) => (local.dirs[item] ? savedAt(local.dirs[item]) : goneAt(item)); /* plant:ct-saved */
    let r = o.SY.mergeOnce({ me, now: o.now(), state: as.state, local: local.items, held: local.held, pristine: local.pristine, theirs: t.list, fileOf: t.fileOf, own, saved });
    for (const item of Object.keys(as.back)) {
      const e = r.state.ledger[item];
      if (!has(r.patch, item) && e && e.h === sha(as.back[item])) r.patch[item] = as.back[item];
    }
    if (Object.keys(r.patch).length || r.copies.length) r = o.SY.unapplied(state, r, await apply(r.patch, r.copies, local, names, who), local.items, me);
    const left = removing.filter((i) => r.state.ledger[i] && r.state.ledger[i].h !== null);
    const big = local.big.concat((Array.isArray(state.big) ? state.big : []).filter((i) => has(local.damaged, i)));
    state = Object.assign({ rt: keys.rt }, r.state, { names, pre: state.pre, wrote: Array.isArray(state.wrote) ? state.wrote : [] }, left.length ? { removing: left, removedAt: Object.fromEntries(left.filter((i) => has(gone, i)).map((i) => [i, gone[i]])) } : {}, big.length ? { big } : {});
    const changed = place(io, me, state, Object.assign(heldPlaced(io, me, state, local.held.concat(Object.keys(local.damaged))), r.after));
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
    /* A file the ledger still names stays where it is, one not read this time included. */
    const still = new Set(Object.keys(state.ledger).filter((i) => state.ledger[i].h !== null).map((i) => fileRel(me, i)));
    for (const rel of io.list()) if (rel.startsWith(mine) && !has(own, rel) && !still.has(rel)) { io.remove(rel); changed = true; }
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
    o.save(Object.assign({}, s, { removing: (Array.isArray(s.removing) ? s.removing : []).filter((i) => i !== item).concat([item]), removedAt: Object.assign({}, s.removedAt, { [item]: o.now() }) }));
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

module.exports = { SUMMARY_FILE, teamsLanded, travellingOf, LEDGER_NAME, PLACE_DIR, BUNDLE_KIND, LOCAL_FIELDS, ACCOUNT_FIELD, CHANGE_FIELD, dateChange, STAGE, accountMark, itemOf, idOfItem, idsHeld, ledgerRel, fileRel, bundleOf, bundleRead,
  landBundle, keptBundle, holdsTeam, catalogsHere, createCatalogTravel };
