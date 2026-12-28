/* STUDIO'S HALF OF "THIS LOOKS WRONG": desks' flags read, grouped per card, kept or answered, and dropped after 12 editions.
 *
 *     node tests/flags.mjs [--keep]
 *
 * Node only, no Electron window. Runs on scratch projects and reads the pinned engine's vector file directly.
 */
import { ON_RELAY, EMPTY_RING } from "./relay-team.mjs";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import * as Engine from "../src/engine.mjs";
import * as Flags from "../src/flags.mjs";
import * as S from "../src/studio.mjs";
import { reviewProposal, readLog, unknownHeadKeys, REVIEW_LOG } from "../src/review.mjs";
import { publishFull, ARCHIVE, CATALOG_IN_ARCHIVE, DRAFT_FILE, editionsIn } from "../src/publish.mjs";
import { makeKeyFile, verifySignature } from "../src/sign.mjs";
import { newTeam, withChannel, admit, writeTeam } from "../src/team.mjs";
import { countWaiting } from "../src/waiting.mjs";
import { clearScratch, dropScratch } from "./scratch.mjs";
import { loadPage, publishAnswered } from "./page-stand-in.mjs";
import { copyPlants } from "./plant-copy.mjs";
import { createRequire } from "node:module";

import { publishAt, setFolder } from "./plain-publish.mjs";
const SELF = fileURLToPath(import.meta.url);
const HERE = path.dirname(SELF);
const ROOT = path.resolve(HERE, "..");
const SCRATCH = path.join(ROOT, "scratch", "flags");
const ONLY = process.env.FLAGS_ONLY || "";
/* The plant proofs are tests/plant-copy.mjs's, which skips each and counts the skip when plants are off; this file reads the
   switch too and says so in its own line (tests/plant-hold.mjs pk-off). */
const PLANTS_OFF = process.env.ETIUDA_PLANTS === "off";
const NL = String.fromCharCode(10);
const PREFIX = "etiuda-desk-branch" + NL;
const PASS = "passphrase for flags test key";

const PLANTS = [
  { mark: "ct-stale-first", leg: "fl9u", rel: "src/catalog-travel.cjs",
    line: "  if (seen && plain(seen.project) && JSON.stringify(travellingOf(cur)) !== JSON.stringify(seen.project)) { if (b.edition) answersLanded(home, b.edition.files[CATALOG_IN_ARCHIVE], answers, o); throw stale(projectAt); }" },
  { mark: "ct-answers-landed", leg: "fl9t", rel: "src/catalog-travel.cjs", line: "  void 0;" },
  { mark: "flag-header-known", leg: "fl2", rel: "src/format-fields.mjs",
    line: "const DESK_FILE_HEADER = [\"grew\", \"desk\"]; /* plant:flag-header-known */" },
  { mark: "flag-validate-note-cap", leg: "fl3", rel: "src/flags.mjs",
    line: "const NOTE_CAP = 5000; /* plant:flag-validate-note-cap */" },
  { mark: "flag-validate-control", leg: "fl3", rel: "src/flags.mjs",
    line: "const CONTROL_RE = /$^/; /* plant:flag-validate-control */" },
  { mark: "flag-drop-removed", leg: "fl4", rel: "src/flags.mjs",
    line: "    const dropped = false; /* plant:flag-drop-removed */" },
  { mark: "flag-group-card", leg: "fl5", rel: "src/flags.mjs",
    line: "      const key = rec.card + \":\" + entry.deskId; /* plant:flag-group-card */" },
  { mark: "flag-keep-store", leg: "fl6", rel: "src/flags.mjs",
    line: "    const settled = new Set(); /* plant:flag-keep-store */" },
  { mark: "flag-changed-lang", leg: "fl8", rel: "src/flags.mjs",
    line: "      if (false && currentSeen !== rec.seen) { /* plant:flag-changed-lang */" },
  { mark: "flag-edition-bound", leg: "fl9", rel: "src/flags.mjs",
    line: "const ANSWER_EDITIONS_AFTER = 99; /* plant:flag-edition-bound */" },
  { mark: "flag-review-count", leg: "fl5", rel: "ui/app.js",
    line: "    return rows; /* plant:flag-review-count */" },
  { mark: "flag-answered-never", leg: "fl11", rel: "src/review.mjs",
    line: "const NEVER = new Set([\"id\", \"rev\", \"date\", \"hash\", \"sig\", \"modified\", \"evaluation\"].concat(DESK_FILE_HEADER)); /* plant:flag-answered-never */" },
  /* studio:review-count's parts: a file's rows counted with its flags in them, and the flags left out */
  { mark: "rc-files", leg: "fl2", rel: "src/studio.mjs",
    line: "    .reduce((n, p) => n + Math.max(0, (p.pending | 0)), 0); /* plant:rc-files */" },
  { mark: "rc-flags", leg: "fl2", rel: "src/studio.mjs",
    line: "  const flags = 0; /* plant:rc-flags */" },
  { mark: "flag-count-switch-off", leg: "fl2", rel: "src/flags.mjs",
    line: "let FLAGS_IN_REVIEW_COUNT = false; /* plant:flag-count-switch-off */" },
  /* Apply naming the card alone, and a keep that settles a flag the lead was not shown */
  { mark: "stk-flag-shown", leg: "fl12", rel: "ui/app.js",
    line: "      const r = await call(() => API.flagKeep(dir, x.cardId)); /* plant:stk-flag-shown */" },
  { mark: "flag-keep-shown", leg: "fl12", rel: "src/flags.mjs",
    line: "      if (false) { /* plant:flag-keep-shown */" },
  /* the draft keeping its own answers past a publish, and Changes blind to the key */
  { mark: "fl13-draft-answered", leg: "fl13", rel: "src/publish.mjs",
    line: "        if (false) { /* plant:fl13-draft-answered */" },
  { mark: "not-other-notes", leg: "fl14", rel: "src/studio.mjs",
    line: "const NOT_OTHER = new Set([\"cards\", \"facts\", \"hash\", \"sig\", \"rev\", \"date\", \"evaluation\", \"notes\", \"answered\"]); /* plant:not-other-notes */" },
  /* a settlement store that does not read taken as empty, so the next Keep writes over it */
  { mark: "flag-store-read", leg: "fl15", rel: "src/flags.mjs",
    line: "  catch { return empty; } /* plant:flag-store-read */" },
  { mark: "flag-commit-read", leg: "fl15", rel: "src/flags.mjs",
    line: "  store = readFlagStore(home); /* plant:flag-commit-read */" },
  { mark: "flag-store-aside", leg: "fl16", rel: "src/flags.mjs",
    line: "    void name; /* plant:flag-store-aside */" },
  /* a store holding an entry this Studio does not understand, read as a store and written over */
  { mark: "flag-store-entries", leg: "vx2", rel: "src/flags.mjs",
    line: "  void 0; /* plant:flag-store-entries */" },
  /* the write after an edition has landed, refused at its own read, left as it was without a throw */
  { mark: "flag-commit-write", leg: "vx1", rel: "src/flags.mjs",
    line: "  writeFlagStore(home, { answered: Array.from(byF.values()) }); /* plant:flag-commit-write */" },
  /* a store the disk will not read: the pile still lists, a Keep says why, a publish carries no answers */
  { mark: "flag-store-pile", leg: "vx3", rel: "src/flags.mjs",
    line: "  store = readFlagStore(home); /* plant:flag-store-pile */" },
  { mark: "flag-keep-refused", leg: "vx3", rel: "src/flags.mjs",
    line: "  void keepRefused; /* plant:flag-keep-refused */" },
  { mark: "publish-answers-unread", leg: "vx3p", rel: "src/studio.mjs",
    line: "    ...({}), /* plant:publish-answers-unread */" },
  { mark: "flag-unknown-card", leg: "fl3u", rel: "src/flags.mjs", line: "" },
  { mark: "stk-flag-changed", leg: "fl5c", rel: "ui/app.js", line: '    const edited = "";' },
  { mark: "in-stamp-first", leg: "fl17", rel: "src/studio.mjs", line: "  const elsewhere = answeredElsewhere(home); await null; const homeStamp = [REVIEW_LOG, FLAGS_FILE, ANSWERS_FILE, PASSED_FILE, PASSED_IN, ARCHIVE, DECIDED].map((n) => stampOf(path.join(home, n))).join(\"|\"); /* plant:in-stamp-first */" },
  { mark: "in-unread-store", leg: "fl18", rel: "src/studio.mjs", line: "  const keys = stamps.map(s => headStamp && s.concat([headStamp]).join(\"|\")); /* plant:in-unread-store */" },
  { mark: "in-unread-file", leg: "fl18", rel: "src/studio.mjs", line: "      : fs.promises.readFile(f).then(b => b.toString(\"utf8\")))).catch(() => null); /* plant:in-unread-file */" },
  { mark: "flag-publish-none", leg: "vx3", rel: "src/flags.mjs",
    line: "  if (false) return { home, answered: [], newlyChanged: [] }; /* plant:flag-publish-none */" },
];
const EXPECTED = 27 + PLANTS.length + 1;

let asserted = 0, failed = 0, skipped = 0;
function check(cond, line) {
  asserted++;
  if (cond) process.stdout.write("  ok   " + line + "\n");
  else { failed++; process.stderr.write("  FAIL " + line + "\n"); }
}
function skip(line) {
  skipped++;
  process.stdout.write("  NOT RUN " + line + "\n");
}
async function leg(line, fn) {
  const id = String(line).split(" ")[0];
  if (ONLY && ONLY !== id) return;
  try {
    const ok = await fn();
    check(!!ok, line);
  } catch (e) {
    check(false, line + " (threw: " + String((e && e.stack) || e).split(NL).slice(0, 4).join(" | ").slice(0, 260) + ")");
  }
}

const clone = (v) => JSON.parse(JSON.stringify(v));
const readJson = (p) => JSON.parse(fs.readFileSync(p, "utf8"));
const sha256 = (b) => crypto.createHash("sha256").update(b).digest("hex");

async function engineFrom(src, tag) {
  return import("data:text/javascript;base64," + Buffer.from(src).toString("base64") + "#" + tag);
}

function newDesk(name) {
  const pair = crypto.generateKeyPairSync("ed25519");
  const raw = pair.publicKey.export({ type: "spki", format: "der" }).subarray(-32);
  const boxPair = crypto.generateKeyPairSync("x25519");
  const box = boxPair.publicKey.export({ type: "spki", format: "der" }).subarray(-32).toString("hex");
  const id = "k-" + sha256(raw).slice(0, 16);
  const block = { id, key: raw.toString("hex"), box };
  if (name) block.name = name;
  return { id, block, pair };
}

function deskFile(F, V, E, desk, from, o) {
  const opts = o || {};
  const doc = clone(E.catalogToV2(E.catalogFromV2(clone(from))));
  if (opts.edit) opts.edit(doc);
  doc.id = opts.id || (desk.id + "-" + sha256(Buffer.from(String(from.id))).slice(0, 8));
  doc.rev = opts.rev || 1;
  doc.date = "2026-11-16";
  doc.modified = true;
  doc.grew = opts.grew !== undefined ? opts.grew : { id: String(from.id), rev: Number(from.rev), sha: "sha256:" + sha256(Buffer.from(V.v2SignedBytes(from))) };
  if (opts.desk !== null) doc.desk = opts.desk || clone(desk.block);
  else delete doc.desk;
  if (opts.flags !== undefined) doc.flags = opts.flags;
  delete doc.hash;
  delete doc.sig;
  doc.hash = F.contentHash(doc);
  if (!opts.unsigned) {
    doc.sig = { alg: "Ed25519", keyId: desk.id };
    const msg = opts.badSig
      ? Buffer.from("wrong-bytes")
      : Buffer.concat([Buffer.from(PREFIX, "utf8"), Buffer.from(V.v2SignedBytes(doc))]);
    doc.sig.value = crypto.sign(null, msg, desk.pair.privateKey).toString("hex");
  }
  return doc;
}

function writeDeskFile(shareDir, desk, doc, name) {
  const at = path.join(shareDir, "desks", desk.id, name || ("cat-" + desk.id.slice(2, 8) + ".ec"));
  fs.mkdirSync(path.dirname(at), { recursive: true });
  fs.writeFileSync(at, JSON.stringify(doc, null, 1) + "\n", "utf8");
  return at;
}

function captureStderr(fn) {
  const orig = process.stderr.write.bind(process.stderr);
  const lines = [];
  process.stderr.write = (chunk, enc, cb) => {
    lines.push(typeof chunk === "string" ? chunk : Buffer.from(chunk, enc).toString("utf8"));
    if (typeof enc === "function") enc();
    else if (typeof cb === "function") cb();
    return true;
  };
  return Promise.resolve().then(fn).finally(() => { process.stderr.write = orig; }).then((res) => ({ res, lines: lines.join("") }));
}

function runPinnedSettleFlags(editionDoc, deskFlags) {
  const v2Src = fs.readFileSync(path.join(ROOT, "engine", "pinned", "src", "modules", "catalog-v2.js"), "utf8")
    .replace(/\nexport \{[\s\S]*$/, "\n");
  const cfSrc = fs.readFileSync(path.join(ROOT, "engine", "pinned", "src", "modules", "card-flag.js"), "utf8")
    .replace(/^import .*$/gm, "")
    .replace(/\nexport \{[\s\S]*$/, "\n");
  const layer = { Flags: JSON.stringify(deskFlags), FlagEnds: "{}" };
  const body = v2Src + "\n" + cfSrc + "\nreturn { catalogFromV2, settleFlags, readEnds };";
  /* the module reads and writes the layer in view through storage.js (lsGet, lsSet, lsDel under eLayer()); the layer here is "" */
  const fn = new Function("lsGet", "lsSet", "lsDel", "eLayer", "cardFieldKey", "cardLang", "findCard", "eHasBranch", "eBranchReach", "hooks", "eTeamSaid", "eLayers", "layerNsOf",
    body);
  const mod = fn(
    (k) => (Object.prototype.hasOwnProperty.call(layer, k) ? layer[k] : null),
    (k, v) => { layer[k] = v; return true; },
    (k) => { delete layer[k]; },
    () => "",
    (field, code) => {
      const m = { t: { en: "t", pl: "tPl" }, body: { en: "en", pl: "pl" }, note: { en: "note", pl: "notePl" } }[field];
      return m && m[code] ? m[code] : field + ":" + code;
    },
    () => "en",
    () => null,
    () => true,
    () => true,
    { scheduleDeskBranch: () => {}, rebuildCards: () => {} },
    () => ({ leads: [], catalogs: null, answers: [] }), () => [], () => ""
  );
  const runtimeCat = mod.catalogFromV2(editionDoc);
  const moved = mod.settleFlags(runtimeCat, editionDoc);
  return { moved, ends: mod.readEnds(), remainingFlags: JSON.parse(layer.Flags || "[]") };
}

async function main(argv) {
  clearScratch(SCRATCH);
  fs.mkdirSync(SCRATCH, { recursive: true });
  const F = await Engine.format();
  const V = Engine.sigRules();
  const pinSrc = fs.readFileSync(path.join(ROOT, "engine", "pinned", "src", "modules", "catalog-v2.js"), "utf8");
  const E = await engineFrom(pinSrc, "pinned");
  const vectors = readJson(path.join(ROOT, "engine", "pinned", "tests", "card-flag-vectors.json"));

  const projects = path.join(SCRATCH, "projects");
  fs.mkdirSync(projects, { recursive: true });
  const keyAt = path.join(SCRATCH, "lead.key");
  const keyObj = await makeKeyFile({ passphrase: PASS });
  fs.writeFileSync(keyAt, JSON.stringify(keyObj, null, 1) + "\n", "utf8");

  const makeCatalog = async (name) => {
    const share = path.join(SCRATCH, "share-" + name);
    fs.mkdirSync(share, { recursive: true });
    const made = await S.newProject(projects, "Flags-" + name, [{ code: "en", name: "English" }, { code: "pl", name: "Polish" }]);
    const dir = made.dir;
    const shelf = (await S.addTag(dir, "shelf", { en: "General", pl: "Ogolne" })).tag.id;
    const c1 = (await S.addCard(dir, shelf, "Hello", "Good day.")).card.id;
    await S.saveCard(dir, c1, { title: { pl: "Czesc" }, body: { pl: "Dzien dobry." } });
    const c2 = (await S.addCard(dir, shelf, "Refund", "Ask.")).card.id;
    await S.saveCard(dir, c2, {
      replies: { shape: "steps", blocks: [{ text: { en: "Ask.", pl: "Zapytaj." } }, { text: { en: "Raise.", pl: "Przekaz." } }] },
      note: { en: "Say it once." },
      title: { pl: "Zwrot" },
    });
    const pub = await publishAt(S, dir, share, { notes: "Ed 1", now: "2026-11-16T01:00:00.000Z", key: keyAt, passphrase: PASS });
    if (pub.refused) throw new Error("makeCatalog publish refused: " + JSON.stringify(pub));
    const eds = editionsIn(dir);
    const ed1 = readJson(path.join(dir, ARCHIVE, eds[eds.length - 1], CATALOG_IN_ARCHIVE));
    return { dir, share, shelf, c1, c2, ed1, pub };
  };

  /* ---- 1. VECTORS & WORKED EXAMPLES ---------------------------------------------------------- */
  await leg("fl1 seen and f match every case in the pinned engine's card-flag-vectors.json and both worked examples", async () => {
    if (!Flags) return false;
    for (const c of vectors.seen.cases) {
      const got = Flags.flagSeenOfCard(c.card, c.lang);
      if (got !== c.seen) {
        process.stderr.write("       vector seen mismatch for " + c.name + ": got " + got + " want " + c.seen + "\n");
        return false;
      }
    }
    for (const c of vectors.f.cases) {
      const got = Flags.flagDigest(c.r);
      if (got !== c.f) {
        process.stderr.write("       vector f mismatch for " + c.r + ": got " + got + " want " + c.f + "\n");
        return false;
      }
    }
    const exPlain = Flags.flagSeenOfCard({ id: "c-ex1", bodyShape: "plain", title: { en: "Hello" }, body: { en: "Good day." } }, "en");
    const exSteps = Flags.flagSeenOfCard({ id: "c-ex2", bodyShape: "steps", title: { en: "Refund" }, body: { en: "[step]\nAsk.\n\n[step]\nRaise." }, note: { en: "Say it once." } }, "en");
    return exPlain === "9601b12f2c479b768aec85ca903764303f4d9021f95fe26f77e4441b76cc769e"
      && exSteps === "b6ab3b2f9eb0e6c487f3db46ba56e5449199c3b2c666226dba294dbcdf1229d0";
  });

  /* ---- 2. ONE FLAG, NO EDIT, NO WARNING, REVIEW COUNT ON TOGETHER WITH STACK ITEM ------------- */
  await leg("fl2 genuine rostered desk with one flag and no edit waits, raises Review count by 1 by default, and gathers a flag item in the stack", async () => {
    if (!Flags) return false;
    const defaultOn = Flags.flagsInReviewCount() === true;
    const p = await makeCatalog("fl2");
    const ala = newDesk("Ala");
    const draftBefore = fs.readFileSync(path.join(p.dir, DRAFT_FILE), "utf8");
    const card1 = readJson(path.join(p.dir, DRAFT_FILE)).cards.find((c) => c.id === p.c1);
    const seen1 = Flags.flagSeenOfCard(card1, "en");
    const r1 = "00112233445566778899aabbccddeeff";
    const doc = deskFile(F, V, E, ala, p.ed1, { flags: [{ card: p.c1, lang: "en", seen: seen1, r: r1, note: "Looks odd" }] });
    const at = writeDeskFile(p.share, ala, doc);

    const waiting = Flags.flagsWaiting(p.dir);
    const listedOn = await S.listProposals(p.dir);
    const rowOn = listedOn.proposals.find((x) => x.file === at);
    const waitOn = await countWaiting({ projects: [{ dir: p.dir, name: "Flags-fl2" }], listProposals: (d) => S.listProposals(d) });
    const opened = await S.openProposal(p.dir, at);
    const rev = await reviewProposal({ project: p.dir, file: at, rules: [], write: false });

    const { page, node } = loadPage({ api: { proposals: async () => clone(listedOn), open: async () => clone(await S.openProject(p.dir)) } });
    page.S.open = await S.openProject(p.dir);
    page.S.open.lint = { errors: 0, warnings: 0, rows: [] };
    page.S.screen = "project";
    page.S.section = "proposals";
    page.S.rv = page.rvState(clone(listedOn));
    page.S.stack = { dir: p.dir, files: {}, fresh: new Set(), passing: new Set(), answers: {}, refused: {}, back: {}, acts: [], changed: {}, seen: {}, later: {} };
    page.paintRail();
    page.paintDiscs();
    page.paintProposalList();
    const listHtmlOn = node("#main").innerHTML;
    const rcOn = page.__get("reviewCount")();
    /* studio:review-count's parts (the Overview's "Review: N" for a catalog nobody opened) add up to the Review's own number for what the inbox holds */
    const verbOn = await S.reviewCounts(p.dir);
    const gatheredOn = page.__get("stkGather")();
    const discTitleOn = node("#discReview").title;
    const railHtmlOn = node("#rail").innerHTML;

    /* Also with 1 real edit + 1 flag on Bob while Ala already flagged c1: Bob pending is 2, Review count is 2 (1 edit + 1 grouped card) */
    const bob = newDesk("Bob");
    const bobDoc = deskFile(F, V, E, bob, p.ed1, {
      edit: (d) => { d.cards.find((c) => c.id === p.c1).body.en = "Edited once."; },
      flags: [{ card: p.c1, lang: "en", seen: seen1, r: "00112233445566778899aabbccddeefa" }],
    });
    const bobAt = writeDeskFile(p.share, bob, bobDoc, "cat-bob.ec");
    const listedEditOn = await S.listProposals(p.dir);
    const bobRowOn = listedEditOn.proposals.find((x) => x.file === bobAt);
    page.S.rv = page.rvState(clone(listedEditOn));
    const rcEditOn = page.__get("reviewCount")();
    const waitEditOn = await countWaiting({ projects: [{ dir: p.dir, name: "Flags-fl2" }], listProposals: (d) => S.listProposals(d) });
    const verbEdit = await S.reviewCounts(p.dir);
    fs.rmSync(bobAt);

    /* When switch is toggled off, count drops back to 0 */
    let rcOff = -1, verbOff = null;
    Flags.setFlagsInReviewCount(false);
    try {
      const listedOff = await S.listProposals(p.dir);
      page.S.rv = page.rvState(clone(listedOff));
      rcOff = page.__get("reviewCount")();
      verbOff = await S.reviewCounts(p.dir);
    } finally {
      Flags.setFlagsInReviewCount(true);
    }

    const checks = {
      defaultOn,
      waitingKept: waiting.length === 1 && waiting[0].card === p.c1 && waiting[0].count === 1 && !waiting[0].changed,
      rowOn: !!(rowOn && rowOn.ok && rowOn.pending === 1 && rowOn.flags === 1 && listedOn.flagsCounted === true && listedOn.flags.length === 1),
      waitOn: waitOn.proposalsWaiting === 1 && waitOn.totalWaiting === 1,
      rcOn: rcOn === 1,
      stackItem: gatheredOn.length === 1 && gatheredOn[0].kind === "flag" && gatheredOn[0].cardId === p.c1,
      decidedOn: listHtmlOn.indexOf("Decided") < 0,
      discOn: /^Review:\s*1$/.test(discTitleOn),
      railOn: /data-v="proposals"[\s\S]*?<span class="num">1<\/span>/.test(railHtmlOn),
      editOn: !!(bobRowOn && bobRowOn.pending === 2 && rcEditOn === 2 && waitEditOn.proposalsWaiting === 2),
      rcOff: rcOff === 0,
      verbOn: verbOn.files + verbOn.flags === rcOn && verbOn.flags === 1 && verbOn.files === 0 && verbOn.drafts === 0,
      verbEdit: verbEdit.files + verbEdit.flags === rcEditOn && verbEdit.flags === 1 && verbEdit.files === 1,
      verbOff: !!verbOff && verbOff.files + verbOff.flags === rcOff && verbOff.files === 0 && verbOff.flags === 0,
      opened: !!(opened.ok && !opened.unknownHead && unknownHeadKeys(doc, []).length === 0),
      rev: !!(rev.ok && rev.changes.length === 0),
      draftUntouched: fs.readFileSync(path.join(p.dir, DRAFT_FILE), "utf8") === draftBefore,
    };
    const bad = Object.keys(checks).filter((k) => !checks[k]);
    if (bad.length) process.stderr.write("       fl2 failed: " + bad.join(", ") + "\n");
    return bad.length === 0;
  });

  /* ---- 3. MALFORMED LISTS -------------------------------------------------------------------- */
  await leg("fl3 each malformed flags list is ignored whole, logs one line with desk id and rule without note, and keeps edits", async () => {
    if (!Flags) return false;
    const p = await makeCatalog("fl3");
    const card1 = readJson(path.join(p.dir, DRAFT_FILE)).cards.find((c) => c.id === p.c1);
    const seen1 = Flags.flagSeenOfCard(card1, "en");
    const valid = { card: p.c1, lang: "en", seen: seen1, r: "11112222333344445555666677778888" };
    const CANARY = "SECRET-NOTE-NEVER-LOG";
    const cases = [
      ["too-long", Array.from({ length: 101 }, (_, i) => ({ card: p.c1, lang: "en", seen: seen1, r: String(i).padStart(32, "0") }))],
      ["extra-key", [Object.assign({}, valid, { extra: 1, note: CANARY })]],
      ["bad-r", [Object.assign({}, valid, { r: "XYZ", note: CANARY })]],
      ["bad-seen", [Object.assign({}, valid, { seen: "1234", note: CANARY })]],
      ["note-501", [Object.assign({}, valid, { note: CANARY + "x".repeat(501 - CANARY.length) })]],
      ["control-char", [Object.assign({}, valid, { note: CANARY + "\u0007" })]],
      /* A card that is no id breaks the list; a well-formed id the draft does not hold is fl3u's. */
      ["unknown-card", [Object.assign({}, valid, { card: 7, note: CANARY })]],
    ];
    for (let i = 0; i < cases.length; i++) {
      const [tag, badFlags] = cases[i];
      const desk = newDesk("Desk-" + tag);
      const editedBody = "Edited by " + tag;
      const doc = deskFile(F, V, E, desk, p.ed1, {
        edit: (d) => { d.cards.find((c) => c.id === p.c2).body.en = editedBody; },
        flags: badFlags.concat([valid]),
      });
      const at = writeDeskFile(p.share, desk, doc, "mal-" + tag + ".ec");
      const got = await captureStderr(() => S.listProposals(p.dir));
      const waiting = Flags.flagsWaiting(p.dir);
      const row = got.res.proposals.find((x) => x.file === at);
      const rev = await reviewProposal({ project: p.dir, file: at, rules: [], write: false });
      fs.rmSync(at);
      if (waiting.length !== 0) { process.stderr.write("       case " + tag + " let flag wait\n"); return false; }
      const logLines = got.lines.split(/\r?\n/).filter((l) => l.includes(desk.id));
      if (logLines.length !== 1 || got.lines.includes(CANARY)) {
        process.stderr.write("       case " + tag + " bad log: " + JSON.stringify(got.lines) + "\n");
        return false;
      }
      if (!row || !row.ok || row.pending !== 1 || !rev.ok || !rev.changes.some((c) => c.id === p.c2)) {
        process.stderr.write("       case " + tag + " dropped edit\n");
        return false;
      }
    }
    return true;
  });

  /* ---- 4. UNTRUSTED OR REMOVED DESK ---------------------------------------------------------- */
  await leg("fl4 non-genuine file or desk dropped from roster never has waiting flags", async () => {
    if (!Flags) return false;
    const p = await makeCatalog("fl4");
    const card1 = readJson(path.join(p.dir, DRAFT_FILE)).cards.find((c) => c.id === p.c1);
    const seen1 = Flags.flagSeenOfCard(card1, "en");
    const r = "22223333444455556666777788889999";

    /* Bad signature */
    const badDesk = newDesk("Bad");
    const badDoc = deskFile(F, V, E, badDesk, p.ed1, { badSig: true, flags: [{ card: p.c1, lang: "en", seen: seen1, r }] });
    const badAt = writeDeskFile(p.share, badDesk, badDoc);
    if (Flags.flagsWaiting(p.dir).length !== 0) return false;
    fs.rmSync(badAt);

    /* Roster drops desk: team file holds Ala, not Bob */
    const ala = newDesk("Ala");
    const bob = newDesk("Bob");
    const alaDoc = deskFile(F, V, E, ala, p.ed1, { flags: [{ card: p.c1, lang: "en", seen: seen1, r: "33334444555566667777888899990000" }] });
    const teamKey = crypto.randomBytes(32);
    let team = withChannel(newTeam({ catalogs: [p.ed1.id], lead: { keyId: keyObj.keyId, public: keyObj.public }, sealed: false }), ON_RELAY, EMPTY_RING);
    team = admit(team, alaDoc, ala.id, teamKey);
    await writeTeam(p.share, team, { key: keyAt, passphrase: PASS });
    const bobDoc = deskFile(F, V, E, bob, p.ed1, { flags: [{ card: p.c1, lang: "en", seen: seen1, r }] });
    writeDeskFile(p.share, bob, bobDoc);
    if (Flags.flagsWaiting(p.dir).length !== 0) return false;
    if ((await S.listProposals(p.dir)).flags.length !== 0) return false;

    /* Also when passed via `removed` (historical record of removed desk) */
    const alaAt = writeDeskFile(p.share, ala, alaDoc);
    const relAla = "desks/" + ala.id + "/" + path.basename(alaAt);
    const removed = { [ala.id]: { at: Date.now(), files: { [relAla]: sha256(fs.readFileSync(alaAt)) } } };
    const listedRemoved = await S.listProposals(p.dir, { removed });
    return Flags.flagsWaiting(p.dir, { removed }).length === 0 && listedRemoved.flags.length === 0;
  });

  /* ---- 5. THREE DESKS ON ONE CARD & CHANGED SINCE -------------------------------------------- */
  await leg("fl5 three desks on one card produce one waiting thing, count 3, both notes with desk labels, Review count +1, and changed-since mark", async () => {
    if (!Flags) return false;
    const p = await makeCatalog("fl5");
    const card1 = readJson(path.join(p.dir, DRAFT_FILE)).cards.find((c) => c.id === p.c1);
    const seen1 = Flags.flagSeenOfCard(card1, "en");
    const ala = newDesk("Ala");
    const ola = newDesk("Ola");
    const nameless = newDesk("");

    writeDeskFile(p.share, ala, deskFile(F, V, E, ala, p.ed1, { flags: [{ card: p.c1, lang: "en", seen: seen1, r: "aaaa0000000000000000000000000001", note: "Note A" }] }));
    writeDeskFile(p.share, ola, deskFile(F, V, E, ola, p.ed1, { flags: [{ card: p.c1, lang: "en", seen: seen1, r: "bbbb0000000000000000000000000002", note: "Note O" }] }));
    writeDeskFile(p.share, nameless, deskFile(F, V, E, nameless, p.ed1, { flags: [{ card: p.c1, lang: "pl", seen: Flags.flagSeenOfCard(card1, "pl"), r: "cccc0000000000000000000000000003" }] }));

    const w = Flags.flagsWaiting(p.dir);
    const listedOn = await S.listProposals(p.dir);
    const { page } = loadPage({ api: {} });
    page.S.open = await S.openProject(p.dir);
    page.S.open.lint = { errors: 0, warnings: 0, rows: [] };
    page.S.rv = page.rvState(clone(listedOn));
    page.S.stack = { dir: p.dir, files: {}, fresh: new Set(), passing: new Set(), answers: {}, refused: {}, back: {}, acts: [], changed: {}, seen: {}, later: {} };
    const rcOn = page.__get("reviewCount")();
    const gathered = page.__get("stkGather")();

    /* Edit card in en before publish -> marked changed, not dropped */
    await S.saveCard(p.dir, p.c1, { body: { en: "Updated text." } });
    const wChanged = Flags.flagsWaiting(p.dir);

    return w.length === 1 && w[0].card === p.c1 && w[0].count === 3 && !w[0].changed
      && w[0].langs.slice().sort().join(",") === "en,pl"
      && w[0].notes.length === 2
      && w[0].notes.some((n) => n.label === "Ala" && n.note === "Note A")
      && w[0].notes.some((n) => n.label === "Ola" && n.note === "Note O")
      && rcOn === 1
      && gathered.length === 1 && gathered[0].kind === "flag" && gathered[0].cardId === p.c1
      && wChanged.length === 1 && wChanged[0].changed === true;
  });

  /* ---- 6. KEPT ANSWER ------------------------------------------------------------------------ */
  await leg("fl6 flagKeep stops waiting, writes decision to review log, ignores repeat read, and lets a new flag on same card wait", async () => {
    if (!Flags) return false;
    const p = await makeCatalog("fl6");
    const card1 = readJson(path.join(p.dir, DRAFT_FILE)).cards.find((c) => c.id === p.c1);
    const seen1 = Flags.flagSeenOfCard(card1, "en");
    const ala = newDesk("Ala");
    const rOld = "dddd1111222233334444555566667777";
    const rNew = "eeee1111222233334444555566667777";
    const at = writeDeskFile(p.share, ala, deskFile(F, V, E, ala, p.ed1, { flags: [{ card: p.c1, lang: "en", seen: seen1, r: rOld, note: "First flag note" }] }));

    const kept = Flags.flagKeep(p.dir, p.c1);
    const afterKeep = Flags.flagsWaiting(p.dir);
    const log = readLog(p.dir);
    const hasLog = log.reviews.some((e) => e.flagKept && e.flagKept.card === p.c1 && e.flagKept.f.includes(Flags.flagDigest(rOld)));
    /* Re-reading same file does not bring it back */
    const listedAgain = await S.listProposals(p.dir);
    /* New flag (new r) on same card DOES wait */
    writeDeskFile(p.share, ala, deskFile(F, V, E, ala, p.ed1, { rev: 2, flags: [{ card: p.c1, lang: "en", seen: seen1, r: rNew }] }), path.basename(at));
    const afterNew = Flags.flagsWaiting(p.dir);

    return kept && kept.settled === 1
      && afterKeep.length === 0
      && hasLog
      && listedAgain.flags.length === 0
      && afterNew.length === 1 && afterNew[0].card === p.c1;
  });

  /* ---- 17. AN ANSWER THAT ARRIVES WHILE REVIEW IS READ ---------------------------------------- */
  await leg("fl17 an answer from the leader's other computer that is written, or taken back, at any moment while Review is being read is right at the next look, with nothing else changed", async () => {
    if (!Flags) return false;
    const p = await makeCatalog("fl17"), ala = newDesk("Ala"), r = "abab1111222233334444555566667777", f = Flags.flagDigest(r), id = "c".repeat(32);
    const card1 = readJson(path.join(p.dir, DRAFT_FILE)).cards.find((c) => c.id === p.c1);
    writeDeskFile(p.share, ala, deskFile(F, V, E, ala, p.ed1, { flags: [{ card: p.c1, lang: "en", seen: Flags.flagSeenOfCard(card1, "en"), r }] }));
    fs.writeFileSync(path.join(p.dir, "passed.json"), JSON.stringify({ items: [], list: [{ id, offer: "d".repeat(32), sha: "e".repeat(64), lead: "a".repeat(64), author: "b".repeat(64), at: 1, until: Date.now() + 1e9 }] }));
    const lay = (there) => fs.writeFileSync(path.join(p.dir, "answers.json"), JSON.stringify({ key: "f".repeat(64), there }));
    const passed = ["f:" + f + ":passed:" + id], wrong = [];
    const told = (l) => l.flags.length + "/" + (l.passedFlags || []).map((x) => x.state).join();
    for (const [name, from, to, want] of [["passed", [], passed, "0/with"], ["taken back", passed, [], "1/"]]) for (let k = 0; k < 24; k++) {
      lay(from); await S.listProposals(p.dir);
      const look = S.listProposals(p.dir, { teamKeys: [String(k)] });
      for (let i = 0; i < k; i++) await (i < 16 ? null : new Promise((go) => setImmediate(go)));
      lay(to); await look;
      const next = told(await S.listProposals(p.dir, { teamKeys: [String(k)] }));
      if (next !== want) wrong.push(name + " at " + k + ": " + next);
    }
    if (wrong.length) process.stderr.write("       fl17 failed: " + wrong.join("; ") + "\n");
    return !wrong.length;
  });

  await leg("fl18 a look that could not read the flags' answers, or a desk's file, keeps nothing of it: once they can be read, the next look is right with nothing else changed", async () => {
    if (!Flags) return false;
    const p = await makeCatalog("fl18"), ala = newDesk("Ala"), r = "cdcd1111222233334444555566667777", store = path.join(p.dir, Flags.FLAGS_FILE);
    const card1 = readJson(path.join(p.dir, DRAFT_FILE)).cards.find((c) => c.id === p.c1);
    const at = writeDeskFile(p.share, ala, deskFile(F, V, E, ala, p.ed1, { flags: [{ card: p.c1, lang: "en", seen: Flags.flagSeenOfCard(card1, "en"), r }] }));
    Flags.flagKeep(p.dir, p.c1);
    const said = async () => (await S.listProposals(p.dir)).flags.length, names = async () => (await S.listProposals(p.dir)).proposals.length;
    /* Held as another program holds a file: it is there, its size and time are told, and the reading is refused. */
    const realSync = fs.readFileSync, realOpen = fs.openSync, real = fs.promises.readFile, held = (x) => Object.assign(new Error("EBUSY: " + x), { code: "EBUSY" });
    let keptWhile = -1, filesWhile = -1;
    try {
      fs.readFileSync = function (x, ...a) { if (path.resolve(String(x)) === store) throw held(x); return realSync.call(this, x, ...a); };
      fs.openSync = function (x, ...a) { if (path.resolve(String(x)) === store) throw held(x); return realOpen.call(this, x, ...a); };
      keptWhile = await said();
    } finally { fs.readFileSync = realSync; fs.openSync = realOpen; }
    const keptAfter = await said(), before = await names();
    const text = realSync(at); fs.writeFileSync(at, Buffer.concat([text, Buffer.from("\n")]));
    try { fs.promises.readFile = (x, ...a) => (path.resolve(String(x)) === path.resolve(at) ? Promise.reject(held(x)) : real.call(fs.promises, x, ...a)); filesWhile = await names(); }
    finally { fs.promises.readFile = real; }
    const filesAfter = await names(), got = [keptWhile, keptAfter, before, filesWhile, filesAfter];
    const ok = got.join() === [1, 0, 1, 0, 1].join();
    if (!ok) process.stderr.write("       fl18 failed: " + JSON.stringify(got) + "\n");
    return ok;
  });

  /* ---- 7. PUBLISH AFTER KEPT + PINNED ENGINE CHECK ------------------------------------------- */
  await leg("fl7 publish after kept puts {f, o:'kept'} inside signed bytes and pinned engine accepts and settles it", async () => {
    if (!Flags) return false;
    const p = await makeCatalog("fl7");
    const card1 = readJson(path.join(p.dir, DRAFT_FILE)).cards.find((c) => c.id === p.c1);
    const seen1 = Flags.flagSeenOfCard(card1, "en");
    const ala = newDesk("Ala");
    const r1 = "1234567890abcdef1234567890abcdef";
    const f1 = Flags.flagDigest(r1);
    writeDeskFile(p.share, ala, deskFile(F, V, E, ala, p.ed1, { flags: [{ card: p.c1, lang: "en", seen: seen1, r: r1 }] }));
    Flags.flagKeep(p.dir, p.c1);

    const preview = Flags.flagsAnswered(p.dir);
    const pub2 = await publishFull({ project: p.dir, folder: p.share, notes: "Ed 2", now: "2026-11-16T02:00:00.000Z", key: keyAt, passphrase: PASS });
    const ed2 = readJson(pub2.ec);
    const sigOk = await verifySignature(ed2, keyObj.public);
    const eng = runPinnedSettleFlags(ed2, [{ card: p.c1, lang: "en", seen: seen1, r: r1 }]);

    return preview.length === 1 && preview[0].f === f1 && preview[0].o === "kept"
      && Array.isArray(ed2.answered) && ed2.answered.length === 1
      && ed2.answered[0].f === f1 && ed2.answered[0].o === "kept"
      && sigOk
      && eng.moved && eng.ends[p.c1] && eng.ends[p.c1].outcome === "kept" && eng.remainingFlags.length === 0;
  });

  /* ---- 8. PUBLISH AFTER WORD CHANGE ---------------------------------------------------------- */
  await leg("fl8 publish after editing card words in flagged language emits changed; editing another language keeps flag waiting", async () => {
    if (!Flags) return false;
    const p = await makeCatalog("fl8");
    const card1 = readJson(path.join(p.dir, DRAFT_FILE)).cards.find((c) => c.id === p.c1);
    const seenEn = Flags.flagSeenOfCard(card1, "en");
    const ala = newDesk("Ala");
    const rEn = "abcdef0123456789abcdef0123456789";
    const fEn = Flags.flagDigest(rEn);
    writeDeskFile(p.share, ala, deskFile(F, V, E, ala, p.ed1, { flags: [{ card: p.c1, lang: "en", seen: seenEn, r: rEn }] }));

    /* Change PL only -> not answered, still waiting */
    await S.saveCard(p.dir, p.c1, { body: { pl: "Nowy polski tekst." } });
    if (Flags.flagsAnswered(p.dir).length !== 0) return false;
    const pub2 = await publishFull({ project: p.dir, folder: p.share, notes: "Ed 2", now: "2026-11-16T02:00:00.000Z", key: keyAt, passphrase: PASS });
    const ed2 = readJson(pub2.ec);
    if (ed2.answered != null || Flags.flagsWaiting(p.dir).length !== 1) return false;

    /* Now change EN -> answered has changed, and after publish flag stops waiting */
    await S.saveCard(p.dir, p.c1, { body: { en: "Updated English words." } });
    if (Flags.flagsAnswered(p.dir).length !== 1) return false;
    const pub3 = await publishFull({ project: p.dir, folder: p.share, notes: "Ed 3", now: "2026-11-16T03:00:00.000Z", key: keyAt, passphrase: PASS });
    const ed3 = readJson(pub3.ec);
    return Array.isArray(ed3.answered) && ed3.answered.length === 1
      && ed3.answered[0].f === fEn && ed3.answered[0].o === "changed"
      && Flags.flagsWaiting(p.dir).length === 0;
  });

  /* ---- 9. TWELFTH EDITION CARRIES, THIRTEENTH DROPS ------------------------------------------ */
  await leg("fl9 12 editions published after first carry keep the answer; the 13th after drops it", async () => {
    if (!Flags) return false;
    const p = await makeCatalog("fl9");
    const card1 = readJson(path.join(p.dir, DRAFT_FILE)).cards.find((c) => c.id === p.c1);
    const seen1 = Flags.flagSeenOfCard(card1, "en");
    const ala = newDesk("Ala");
    const r1 = "99998888777766665555444433332222";
    const f1 = Flags.flagDigest(r1);
    writeDeskFile(p.share, ala, deskFile(F, V, E, ala, p.ed1, { flags: [{ card: p.c1, lang: "en", seen: seen1, r: r1 }] }));
    Flags.flagKeep(p.dir, p.c1);

    /* Edition 1 of answer (first carried), then 1..12 after first carried -> all carry it; 13th after drops it */
    const carried = [];
    for (let i = 0; i <= 13; i++) {
      const hh = String(2 + i).padStart(2, "0");
      const pub = await publishFull({ project: p.dir, folder: p.share, notes: "Run " + i, now: "2026-11-16T" + hh + ":00:00.000Z", key: keyAt, passphrase: PASS });
      const doc = readJson(pub.ec);
      carried.push(Array.isArray(doc.answered) && doc.answered.some((x) => x.f === f1));
    }
    const afterAll = Flags.flagsWaiting(p.dir);
    return carried.slice(0, 13).every(Boolean) && carried[13] === false && afterAll.length === 0;
  });

  /* ---- 9t. ANSWERS TRAVEL WITH THE LAST EDITION (flags-stats 12) ------------------------------ */
  /* A catalog with one flag kept and published, then landed on a second computer from its bundle, pointed at the same share. */
  const CT = createRequire(import.meta.url)("../src/catalog-travel.cjs");
  const landWrite = { write: (at, text) => fs.writeFileSync(at, text, "utf8"), stem: (n) => n };
  const landAnswered = async (tag) => {
    const p = await makeCatalog(tag);
    const card1 = readJson(path.join(p.dir, DRAFT_FILE)).cards.find((c) => c.id === p.c1);
    const ala = newDesk("Ala");
    const r1 = "77776666555544443333222211110000";
    writeDeskFile(p.share, ala, deskFile(F, V, E, ala, p.ed1, { flags: [{ card: p.c1, lang: "en", seen: Flags.flagSeenOfCard(card1, "en"), r: r1 }] }));
    Flags.flagKeep(p.dir, p.c1);
    await publishFull({ project: p.dir, folder: p.share, notes: "Ed 2", now: "2026-11-16T02:00:00.000Z", key: keyAt, passphrase: PASS });
    const made = CT.bundleOf(p.dir, { older: Engine.editionRules().catalogEditionOlder });
    const b = CT.bundleRead(made.text, made.id);
    const root2 = path.join(path.dirname(p.dir), "second-computer");
    const landed = CT.landBundle(root2, "", b, landWrite);
    await setFolder(landed, p.share);
    return { p, f1: Flags.flagDigest(r1), b, root2, landed };
  };
  await leg("fl9t a catalog landed on a second computer takes its answers from the travelled last edition: an answered proposal is not waiting"
    + " there, its next edition carries the answer, and the count starts again at a fresh Keep's (the over-carry, as intended)", async () => {
    if (!Flags) return false;
    const { p, f1, b, root2, landed } = await landAnswered("fl9t");
    const here = Flags.readFlagStore(p.dir).answered.find((e) => e.f === f1);
    const there = Flags.readFlagStore(landed).answered.find((e) => e.f === f1);
    const waiting = Flags.flagsWaiting(landed).length;
    const pub = await publishFull({ project: landed, folder: p.share, notes: "Ed 3", now: "2026-11-16T03:00:00.000Z", key: keyAt, passphrase: PASS });
    const ed3 = readJson(pub.ec);
    /* A store already holding answers is left as it is. */
    const kept = { kind: "etiuda-studio-flags", schema: 1, answered: [{ f: "ab".repeat(32), o: "changed", left: 3 }] };
    fs.writeFileSync(path.join(landed, Flags.FLAGS_FILE), JSON.stringify(kept));
    CT.landBundle(root2, landed, b, landWrite);
    const left = Flags.readFlagStore(landed).answered;
    return !!here && here.left === 12 && !!there && there.o === "kept" && there.left === 13 && waiting === 0
      && Array.isArray(ed3.answered) && ed3.answered.some((x) => x.f === f1 && x.o === "kept")
      && left.length === 1 && left[0].f === "ab".repeat(32);
  });
  await leg("fl9u a landing refused as stale, project.json having moved since it was read, writes no answers store", async () => {
    if (!Flags) return false;
    const { b, root2, landed } = await landAnswered("fl9u");
    const empty = JSON.stringify({ kind: "etiuda-studio-flags", schema: 1, answered: [] });
    fs.writeFileSync(path.join(landed, Flags.FLAGS_FILE), empty);
    let thrown = "";
    try {
      CT.landBundle(root2, landed, b, landWrite, { draft: fs.readFileSync(path.join(landed, DRAFT_FILE), "utf8"), project: { id: "moved-since" } });
    } catch (e) { thrown = String((e && (e.code || e.message)) || e); }
    return thrown !== "" && fs.readFileSync(path.join(landed, Flags.FLAGS_FILE), "utf8") === empty;
  });

  /* ---- 10. NO NOTE OR TIME IN ANSWERED, LOG, OR STORE ---------------------------------------- */
  await leg("fl10 no desk note and no time ever appear in answered, log line, review log, or project flag store", async () => {
    if (!Flags) return false;
    const p = await makeCatalog("fl10");
    const card1 = readJson(path.join(p.dir, DRAFT_FILE)).cards.find((c) => c.id === p.c1);
    const seen1 = Flags.flagSeenOfCard(card1, "en");
    const ala = newDesk("Ala");
    const NOTE_SECRET = "CANARY-DESK-FLAG-NOTE-12345";
    const r1 = "fedcba9876543210fedcba9876543210";
    writeDeskFile(p.share, ala, deskFile(F, V, E, ala, p.ed1, {
      flags: [{ card: p.c1, lang: "en", seen: seen1, r: r1, note: NOTE_SECRET }],
    }));
    Flags.flagKeep(p.dir, p.c1);
    const pub = await publishFull({ project: p.dir, folder: p.share, notes: "Ed 2", now: "2026-11-16T02:00:00.000Z", key: keyAt, passphrase: PASS });
    const ed2 = readJson(pub.ec);
    const ansJson = JSON.stringify(ed2.answered);
    const logJson = fs.readFileSync(path.join(p.dir, REVIEW_LOG), "utf8");
    const storePath = path.join(p.dir, "flags.json");
    const storeJson = fs.existsSync(storePath) ? fs.readFileSync(storePath, "utf8") : "";
    const hasTimeInStore = /\b(at|time|date|timestamp)\b|\d{4}-\d{2}-\d{2}/i.test(storeJson);
    const exactKeys = Array.isArray(ed2.answered) && ed2.answered.every((e) => Object.keys(e).sort().join(",") === "f,o");
    return exactKeys
      && !ansJson.includes(NOTE_SECRET)
      && !ansJson.includes(ala.id)
      && !ansJson.includes("Ala")
      && !/\d{4}-\d{2}-\d{2}/.test(ansJson)
      && !logJson.includes(NOTE_SECRET)
      && !storeJson.includes(NOTE_SECRET)
      && storeJson.length > 0 && !hasTimeInStore;
  });

  /* ---- 11. HEADER `answered` FROM DESK NEVER OFFERED, COPIED, OR WARNED ---------------------- */
  await leg("fl11 genuine desk file carrying answered leaves draft unchanged, offers no change, raises no warning, and next edition keeps project answers", async () => {
    if (!Flags) return false;
    const p = await makeCatalog("fl11");
    const card1 = readJson(path.join(p.dir, DRAFT_FILE)).cards.find((c) => c.id === p.c1);
    const seen1 = Flags.flagSeenOfCard(card1, "en");
    const ala = newDesk("Ala");
    const bob = newDesk("Bob");
    const rAla = "a1a1a1a1a1a1a1a1a1a1a1a1a1a1a1a1";
    const fAla = Flags.flagDigest(rAla);
    writeDeskFile(p.share, ala, deskFile(F, V, E, ala, p.ed1, {
      flags: [{ card: p.c1, lang: "en", seen: seen1, r: rAla }],
    }));
    Flags.flagKeep(p.dir, p.c1);

    const draftBefore = fs.readFileSync(path.join(p.dir, DRAFT_FILE), "utf8");
    const foreignAnswered = [{ f: "0".repeat(64), o: "kept" }, { f: "f".repeat(64), o: "changed" }];
    const bobDoc = deskFile(F, V, E, bob, p.ed1, {
      edit: (d) => { d.answered = foreignAnswered; },
    });
    const bobAt = writeDeskFile(p.share, bob, bobDoc);
    const opened = await S.openProposal(p.dir, bobAt);
    const rev = await reviewProposal({
      project: p.dir,
      file: bobAt,
      rules: [{ verb: "accept", pattern: "*" }],
      from: "Bob",
      write: true,
    });
    const draftAfterNoEdit = fs.readFileSync(path.join(p.dir, DRAFT_FILE), "utf8");

    /* Also verify accepting a real card edit from a desk file carrying answered never copies answered into draft */
    const bobDoc2 = deskFile(F, V, E, bob, p.ed1, {
      rev: 2,
      edit: (d) => {
        d.answered = foreignAnswered;
        d.cards.find((c) => c.id === p.c1).body.en = "Edited beside answered.";
      },
    });
    const bobAt2 = writeDeskFile(p.share, bob, bobDoc2, "cat-" + bob.id.slice(2, 8) + "-2.ec");
    const rev2 = await reviewProposal({
      project: p.dir,
      file: bobAt2,
      rules: [{ verb: "accept", pattern: "*" }],
      from: "Bob",
      write: true,
    });
    const draftAfterEdit = readJson(path.join(p.dir, DRAFT_FILE));

    const pub2 = await publishFull({ project: p.dir, folder: p.share, notes: "Ed 2", now: "2026-11-16T02:00:00.000Z", key: keyAt, passphrase: PASS });
    const ed2 = readJson(pub2.ec);

    return unknownHeadKeys(bobDoc, []).length === 0
      && opened.ok && !opened.unknownHead
      && rev.ok && rev.changes.length === 0
      && draftAfterNoEdit === draftBefore
      && rev2.ok && rev2.applied.length === 1 && !rev2.changes.some((c) => c.path === "answered")
      && draftAfterEdit.answered === undefined
      && Array.isArray(ed2.answered) && ed2.answered.length === 1
      && ed2.answered[0].f === fAla && ed2.answered[0].o === "kept";
  });

  /* ---- 12. A FLAG REPLACED BETWEEN THE ANSWER AND APPLY --------------------------------------- */
  /* The lead keeps what the pile showed. A desk that replaces its flag on that card before Apply has raised a flag the lead has
     not read, so Apply settles only the flags the lead saw; the untouched flag on the other card is the leg's proof Apply ran. */
  await leg("fl12 a flag replaced on its card after it was shown is not settled by the answer and waits for a fresh review", async () => {
    if (!Flags) return false;
    const p = await makeCatalog("fl12");
    const draft = readJson(path.join(p.dir, DRAFT_FILE));
    const seen1 = Flags.flagSeenOfCard(draft.cards.find((c) => c.id === p.c1), "en");
    const seen2 = Flags.flagSeenOfCard(draft.cards.find((c) => c.id === p.c2), "en");
    const ala = newDesk("Ala");
    const rSeen = "a1a1a1a1a1a1a1a1a1a1a1a1a1a1a1a1";
    const rNew = "b2b2b2b2b2b2b2b2b2b2b2b2b2b2b2b2";
    const rOther = "c3c3c3c3c3c3c3c3c3c3c3c3c3c3c3c3";
    const at = writeDeskFile(p.share, ala, deskFile(F, V, E, ala, p.ed1, { flags: [
      { card: p.c1, lang: "en", seen: seen1, r: rSeen, note: "The wording reads oddly" },
      { card: p.c2, lang: "en", seen: seen2, r: rOther, note: "Second step unclear" },
    ] }));

    const listed = await S.listProposals(p.dir);
    const asked = [];
    const { page } = loadPage({ api: { flagKeep: async (dir, id) => { asked.push(id); return clone(Flags.flagKeep(dir, id)); } } });
    page.S.open = await S.openProject(p.dir);
    page.S.open.lint = { errors: 0, warnings: 0, rows: [] };
    page.S.screen = "project";
    page.S.section = "cards";
    page.S.rv = page.rvState(clone(listed));
    page.S.stack = { dir: p.dir, files: {}, fresh: new Set(), passing: new Set(), answers: {}, refused: {}, back: {}, acts: [], changed: {}, seen: {}, later: {}, from: {}, seq: 0 };
    const items = page.__get("stkGather")();
    page.S.stack.items = items;
    const record = page.__get("stkRecord");
    const one = items.find((x) => x.kind === "flag" && x.cardId === p.c1);
    const two = items.find((x) => x.kind === "flag" && x.cardId === p.c2);
    if (!one || !two) { process.stderr.write("       fl12 the pile gathered no flag item for each card\n"); return false; }
    const act = { dir: p.dir, seq: 1, ids: [], recs: [record(page.S.stack, one, "no"), record(page.S.stack, two, "no")] };
    act.recs.forEach((r) => { page.S.stack.answers[r.key] = r; });

    writeDeskFile(p.share, ala, deskFile(F, V, E, ala, p.ed1, { rev: 2, flags: [
      { card: p.c1, lang: "en", seen: seen1, r: rNew, note: "A different problem altogether" },
      { card: p.c2, lang: "en", seen: seen2, r: rOther, note: "Second step unclear" },
    ] }), path.basename(at));
    await page.__get("stkWrite")(page.S.stack, act);

    const settled = new Set(Flags.readFlagStore(p.dir).answered.map((e) => e.f));
    const waiting = Flags.flagsWaiting(p.dir);
    const checks = {
      applyRan: settled.has(Flags.flagDigest(rOther)),
      replacementUnsettled: !settled.has(Flags.flagDigest(rNew)),
      replacementWaits: waiting.length === 1 && waiting[0].card === p.c1 && waiting[0].notes.some((n) => n.note === "A different problem altogether"),
    };
    const bad = Object.keys(checks).filter((k) => !checks[k]);
    if (bad.length) process.stderr.write("       fl12 failed: " + bad.join(", ") + " (the write asked flagKeep for " + JSON.stringify(asked) + ")\n");
    return bad.length === 0;
  });

  /* ---- 13. CHANGES AFTER PUBLISHING A KEEP ---------------------------------------------------- */
  /* The answers an edition carries are the publish's own, never the lead's edit, so the draft against the edition it just made is
     no change; the first edition, published with no answer, is the leg's control. */
  await leg("fl13 Changes is empty straight after publishing an edition that carries a kept flag", async () => {
    if (!Flags) return false;
    const p = await makeCatalog("fl13");
    const before = await S.changesSince(p.dir);
    const card1 = readJson(path.join(p.dir, DRAFT_FILE)).cards.find((c) => c.id === p.c1);
    const ala = newDesk("Ala");
    writeDeskFile(p.share, ala, deskFile(F, V, E, ala, p.ed1, { flags: [{ card: p.c1, lang: "en", seen: Flags.flagSeenOfCard(card1, "en"), r: "d4d4d4d4d4d4d4d4d4d4d4d4d4d4d4d4" }] }));
    const kept = Flags.flagKeep(p.dir, p.c1);
    const pub2 = await publishFull({ project: p.dir, folder: p.share, notes: "Ed 2", now: "2026-11-16T02:00:00.000Z", key: keyAt, passphrase: PASS });
    const ed2 = readJson(pub2.ec);
    const after = await S.changesSince(p.dir);
    const checks = {
      control: before.list.length === 0,
      kept: kept.settled === 1 && Array.isArray(ed2.answered) && ed2.answered.length === 1,
      empty: after.list.length === 0,
    };
    const bad = Object.keys(checks).filter((k) => !checks[k]);
    if (bad.length) process.stderr.write("       fl13 failed: " + bad.join(", ") + " (Changes after: "
      + JSON.stringify(after.list.map((e) => ({ cards: e.cards.length, other: e.other ? e.other.keys : null }))) + ")\n");
    return bad.length === 0;
  });

  /* ---- 14. AN EDIT TO THE DRAFT'S ANSWERED AFTER THE PUBLISH ------------------------------------ */
  /* The draft takes the edition's answers at a publish, so the publish's own answers are no change; an edit made to them in the
     draft afterwards is one, and Changes lists it. */
  await leg("fl14 an edit to the draft's answered after publishing a kept flag is listed in Changes", async () => {
    if (!Flags) return false;
    const p = await makeCatalog("fl14");
    const card1 = readJson(path.join(p.dir, DRAFT_FILE)).cards.find((c) => c.id === p.c1);
    const ala = newDesk("Ala");
    writeDeskFile(p.share, ala, deskFile(F, V, E, ala, p.ed1, { flags: [{ card: p.c1, lang: "en", seen: Flags.flagSeenOfCard(card1, "en"), r: "e5e5e5e5e5e5e5e5e5e5e5e5e5e5e5e5" }] }));
    Flags.flagKeep(p.dir, p.c1);
    await publishFull({ project: p.dir, folder: p.share, notes: "Ed 2", now: "2026-11-16T02:00:00.000Z", key: keyAt, passphrase: PASS });
    const draftAt = path.join(p.dir, DRAFT_FILE);
    const draft = readJson(draftAt);
    const carried = Array.isArray(draft.answered) && draft.answered.length === 1;
    const quiet = (await S.changesSince(p.dir)).list.length === 0;
    if (carried) draft.answered = [{ f: draft.answered[0].f, o: "changed" }];
    fs.writeFileSync(draftAt, JSON.stringify(draft, null, 1) + "\n", "utf8");
    const after = await S.changesSince(p.dir);
    const checks = {
      carried, quiet,
      listed: after.list.some((e) => e.other && e.other.keys.includes("answered")),
    };
    const bad = Object.keys(checks).filter((k) => !checks[k]);
    if (bad.length) process.stderr.write("       fl14 failed: " + bad.join(", ") + " (Changes after the edit: "
      + JSON.stringify(after.list.map((e) => ({ cards: e.cards.length, other: e.other ? e.other.keys : null }))) + ")\n");
    return bad.length === 0;
  });

  await leg("fl15 a settlement store held by another program refuses the next Keep and leaves the store as it was", async () => {
    if (!Flags) return false;
    const p = await makeCatalog("fl15");
    const draft = readJson(path.join(p.dir, DRAFT_FILE));
    const seenOf = (id) => Flags.flagSeenOfCard(draft.cards.find((c) => c.id === id), "en");
    const ala = newDesk("Ala");
    const rA = "aaaa1111222233334444555566667777", rB = "bbbb1111222233334444555566667777";
    writeDeskFile(p.share, ala, deskFile(F, V, E, ala, p.ed1, { flags: [
      { card: p.c1, lang: "en", seen: seenOf(p.c1), r: rA }, { card: p.c2, lang: "en", seen: seenOf(p.c2), r: rB }] }));
    const keptA = Flags.flagKeep(p.dir, p.c1);
    const storeAt = path.join(p.dir, Flags.FLAGS_FILE);
    const before = fs.readFileSync(storeAt, "utf8");
    /* Held as a scanner holds it, for as many reads as a reader makes before it gives up; every read after that is the disk's own,
       so a reader that took the refusal for an empty store would go on to write over what was kept. */
    const realRead = fs.readFileSync;
    const held = (act) => {
      let refused = 0, threw = null, got = null;
      fs.readFileSync = function (at, ...rest) {
        if (refused < 10 && path.resolve(String(at)) === path.resolve(storeAt)) {
          refused++;
          throw Object.assign(new Error("EBUSY: resource busy or locked, open '" + at + "'"), { code: "EBUSY" });
        }
        return realRead.call(this, at, ...rest);
      };
      try { got = act(); } catch (e) { threw = e; } finally { fs.readFileSync = realRead; }
      return { refused, threw, got };
    };
    const keep = held(() => Flags.flagKeep(p.dir, p.c2));
    const after = fs.readFileSync(storeAt, "utf8");
    /* The same after an edition has landed: the commit leaves the store as it was and does not throw. */
    const commit = held(() => Flags.commitPublishedFlags(p.dir, [Flags.flagDigest(rB)]));
    const afterCommit = fs.readFileSync(storeAt, "utf8");
    const bad = [];
    if (!(keptA && keptA.settled === 1)) bad.push("A was not kept first");
    if (!keep.refused) bad.push("the store was never read");
    if (after !== before) bad.push("the store changed");
    if (!keep.threw && !(keep.got && keep.got.ok === false)) bad.push("the Keep was not refused");
    if (!commit.refused || commit.threw || afterCommit !== before) bad.push("the commit after an edition " + (commit.threw ? "threw" : "changed the store"));
    if (bad.length) process.stderr.write("       fl15 failed: " + bad.join(", ") + " (store after: " + after.replace(/\s+/g, " ") + ")\n");
    return bad.length === 0;
  });

  await leg("fl16 a settlement store whose bytes are no store is set aside beside itself at the next Keep, which starts from empty", async () => {
    if (!Flags) return false;
    const p = await makeCatalog("fl16");
    const draft = readJson(path.join(p.dir, DRAFT_FILE));
    const card1 = draft.cards.find((c) => c.id === p.c1);
    const ala = newDesk("Ala");
    const rA = "cccc1111222233334444555566667777";
    writeDeskFile(p.share, ala, deskFile(F, V, E, ala, p.ed1, { flags: [{ card: p.c1, lang: "en", seen: Flags.flagSeenOfCard(card1, "en"), r: rA }] }));
    const storeAt = path.join(p.dir, Flags.FLAGS_FILE);
    const DAMAGED = "{ \"kind\": \"etiuda-studio-flags\", \"answered\": [ { \"f\": ";
    fs.writeFileSync(storeAt, DAMAGED, "utf8");
    let kept = null, threw = null;
    try { kept = Flags.flagKeep(p.dir, p.c1); } catch (e) { threw = e; }
    const aside = fs.readdirSync(p.dir).filter((n) => /^flags\.unreadable-.+\.json$/.test(n));
    const store = Flags.readFlagStore(p.dir);
    const bad = [];
    if (threw || !(kept && kept.settled === 1)) bad.push("the Keep did not settle the flag" + (threw ? " (threw " + threw.message + ")" : ""));
    if (aside.length !== 1 || fs.readFileSync(path.join(p.dir, aside[0]), "utf8") !== DAMAGED) bad.push("the damaged bytes were not set aside whole: " + JSON.stringify(aside));
    if (store.answered.length !== 1 || store.answered[0].f !== Flags.flagDigest(rA)) bad.push("the new store does not hold the Keep alone");
    if (bad.length) process.stderr.write("       fl16 failed: " + bad.join(", ") + "\n");
    return bad.length === 0;
  });

  await leg("vx1 a store held from the write's own read, after an edition has landed, does not throw and leaves the store as it was", async () => {
    if (!Flags) return false;
    const p = await makeCatalog("vx1");
    const draft = readJson(path.join(p.dir, DRAFT_FILE));
    const ala = newDesk("Ala");
    const rA = "dddd1111222233334444555566667777";
    writeDeskFile(p.share, ala, deskFile(F, V, E, ala, p.ed1, { flags: [{ card: p.c1, lang: "en", seen: Flags.flagSeenOfCard(draft.cards.find((c) => c.id === p.c1), "en"), r: rA }] }));
    Flags.flagKeep(p.dir, p.c1);
    const storeAt = path.join(p.dir, Flags.FLAGS_FILE);
    const before = fs.readFileSync(storeAt, "utf8");
    const realRead = fs.readFileSync;
    let n = 0, threw = null;
    fs.readFileSync = function (at, ...rest) {
      if (path.resolve(String(at)) === path.resolve(storeAt) && ++n >= 2) throw Object.assign(new Error("EBUSY: resource busy or locked"), { code: "EBUSY" });
      return realRead.call(this, at, ...rest);
    };
    try { Flags.commitPublishedFlags(p.dir, []); } catch (e) { threw = e; } finally { fs.readFileSync = realRead; }
    const after = fs.readFileSync(storeAt, "utf8");
    if (threw || n < 2 || after !== before) process.stderr.write("       vx1 failed: reads=" + n + " threw=" + (threw ? threw.code : "no") + " changed=" + (after !== before) + "\n");
    return !threw && n >= 2 && after === before;
  });

  await leg("vx2 a store of the right shape whose entries are not understood is set aside before a Keep writes over it", async () => {
    if (!Flags) return false;
    const p = await makeCatalog("vx2");
    const draft = readJson(path.join(p.dir, DRAFT_FILE));
    const ala = newDesk("Ala");
    const rA = "eeee1111222233334444555566667777";
    writeDeskFile(p.share, ala, deskFile(F, V, E, ala, p.ed1, { flags: [{ card: p.c1, lang: "en", seen: Flags.flagSeenOfCard(draft.cards.find((c) => c.id === p.c1), "en"), r: rA }] }));
    const storeAt = path.join(p.dir, Flags.FLAGS_FILE);
    /* A newer Studio's store: the outer shape this one knows, an entry it does not. */
    const NEWER = JSON.stringify({ kind: "etiuda-studio-flags", schema: 2, answered: [{ f: Flags.flagDigest("ffff1111222233334444555566667777"), o: "kept", left: "3" }] });
    fs.writeFileSync(storeAt, NEWER, "utf8");
    const kept = Flags.flagKeep(p.dir, p.c1);
    const aside = fs.readdirSync(p.dir).filter((n) => /^flags\.unreadable-.+\.json$/.test(n));
    const store = Flags.readFlagStore(p.dir);
    const ok = !!kept && kept.settled === 1 && aside.length === 1 && fs.readFileSync(path.join(p.dir, aside[0]), "utf8") === NEWER
      && store.answered.length === 1 && store.answered[0].f === Flags.flagDigest(rA);
    if (!ok) process.stderr.write("       vx2 failed: kept=" + (kept && kept.settled) + " aside=" + JSON.stringify(aside) + " store=" + JSON.stringify(store.answered) + "\n");
    return ok;
  });

  await leg("vx3 a store the disk will never read leaves the pile listable, refuses Keep naming the file, and lets a publish go ahead with no answers", async () => {
    if (!Flags) return false;
    const p = await makeCatalog("vx3");
    const draft = readJson(path.join(p.dir, DRAFT_FILE));
    const ala = newDesk("Ala");
    writeDeskFile(p.share, ala, deskFile(F, V, E, ala, p.ed1, { flags: [{ card: p.c1, lang: "en", seen: Flags.flagSeenOfCard(draft.cards.find((c) => c.id === p.c1), "en"), r: "abab1111222233334444555566667777" }] }));
    const storeAt = path.join(p.dir, Flags.FLAGS_FILE);
    fs.mkdirSync(storeAt);
    let w = null, threw = null, kthrew = null, kept = null, pub = null, pthrew = null;
    try { w = Flags.flagsWaiting(p.dir); } catch (e) { threw = e; }
    try { kept = Flags.flagKeep(p.dir, p.c1); } catch (e) { kthrew = e; }
    /* The flagged card edited, so a readable store would carry its flag as changed: an unreadable one carries nothing. */
    await S.saveCard(p.dir, p.c1, { body: { en: "Good day, edited." } });
    try { pub = await publishAt(S, p.dir, p.share, { notes: "Ed 2", now: "2026-11-16T02:00:00.000Z", key: keyAt, passphrase: PASS }); } catch (e) { pthrew = e; }
    const ed2 = pub && pub.ec && fs.existsSync(pub.ec) ? readJson(pub.ec) : null;
    const said = kthrew && kthrew.said;
    const bad = [];
    if (threw || !Array.isArray(w) || w.length !== 1) bad.push("the pile did not list the flag" + (threw ? " (threw " + (threw.code || threw.message) + ")" : ""));
    if (kept || !said || said.vars.FILE !== storeAt || !said.vars.KEEP || said.vars.KEEP.frame !== "Leave as it is") bad.push("the Keep was not refused naming the file and the press: " + JSON.stringify(kthrew ? (said || kthrew.message) : kept));
    if (pthrew || !ed2 || (Array.isArray(ed2.answered) && ed2.answered.length)) bad.push("the publish did not go ahead with no answers" + (pthrew ? " (threw " + (pthrew.code || pthrew.message) + ")" : ""));
    if (!fs.statSync(storeAt).isDirectory()) bad.push("the store was touched");
    if (bad.length) process.stderr.write("       vx3 failed: " + bad.join(", ") + "\n");
    return bad.length === 0;
  });

  await leg("fl3u a desk's flag on a card the draft no longer holds is left out alone, and its other flags still wait to be answered", async () => {
    if (!Flags) return false;
    const p = await makeCatalog("fl3u");
    const draft = readJson(path.join(p.dir, DRAFT_FILE));
    const ala = newDesk("Ala");
    writeDeskFile(p.share, ala, deskFile(F, V, E, ala, p.ed1, { flags: [
      { card: "c-0123456789abcdef0123456789abcdef", lang: "en", seen: Flags.flagSeenOfCard(draft.cards.find((c) => c.id === p.c1), "en"), r: "f6f6f6f6f6f6f6f6f6f6f6f6f6f6f6f6" },
      { card: p.c2, lang: "en", seen: Flags.flagSeenOfCard(draft.cards.find((c) => c.id === p.c2), "en"), r: "a7a7a7a7a7a7a7a7a7a7a7a7a7a7a7a7", note: "Still here" },
    ] }));
    const waiting = Flags.flagsWaiting(p.dir);
    const ok = waiting.length === 1 && waiting[0].card === p.c2 && waiting[0].notes.some((n) => n.note === "Still here");
    if (!ok) process.stderr.write("       fl3u failed: " + JSON.stringify(waiting) + "\n");
    return ok;
  });

  await leg("fl5c a flagged reply edited in the flagged language since the desk saw it says so on its card in the pile", async () => {
    if (!Flags) return false;
    const p = await makeCatalog("fl5c");
    const draft = readJson(path.join(p.dir, DRAFT_FILE));
    const ala = newDesk("Ala");
    writeDeskFile(p.share, ala, deskFile(F, V, E, ala, p.ed1, { flags: [
      { card: p.c1, lang: "en", seen: Flags.flagSeenOfCard(draft.cards.find((c) => c.id === p.c1), "en"), r: "b8b8b8b8b8b8b8b8b8b8b8b8b8b8b8b8" },
      { card: p.c2, lang: "en", seen: Flags.flagSeenOfCard(draft.cards.find((c) => c.id === p.c2), "en"), r: "c9c9c9c9c9c9c9c9c9c9c9c9c9c9c9c9" },
    ] }));
    await S.saveCard(p.dir, p.c1, { title: { en: "Renamed after the flag" } });
    const listed = await S.listProposals(p.dir);
    const { page } = loadPage({ api: {} });
    page.S.open = await S.openProject(p.dir);
    page.S.open.lint = { errors: 0, warnings: 0, rows: [] };
    page.S.screen = "project";
    page.S.rv = page.rvState(clone(listed));
    page.S.stack = { dir: p.dir, files: {}, fresh: new Set(), passing: new Set(), answers: {}, refused: {}, back: {}, acts: [], changed: {}, seen: {}, later: {}, from: {}, seq: 0 };
    const items = page.__get("stkGather")();
    const SAID = "This reply has changed since it was reported.";
    const one = items.find((x) => x.kind === "flag" && x.cardId === p.c1), two = items.find((x) => x.kind === "flag" && x.cardId === p.c2);
    /* The designer's Polish for it. */
    const plSaid = loadPage({ api: {}, uiLang: "pl" }).page.__get("T")(SAID);
    /* read on the card the page draws for each, in hand */
    page.S.stack.items = items;
    const card = (x) => (x ? String(page.__get("stkCardHtml")(x)).replace(/\u00a0/g, " ") : "");
    const c1 = card(one), c2 = card(two);
    const ok = !!one && !!two && c1.indexOf(SAID) >= 0 && c2.indexOf(SAID) < 0 && plSaid === "Odpowiedź zmieniono po zgłoszeniu."
      && !/\bdesks?\b/i.test(c1.replace(/<[^>]+>/g, " "));
    if (!ok) process.stderr.write("       fl5c failed: " + JSON.stringify({ flags: listed.flags, one: c1, two: c2 }) + "\n");
    return ok;
  });

  await leg("vx3k a Keep refused for an unreadable store says why on the card and names the press that keeps", async () => {
    if (!Flags) return false;
    const p = await makeCatalog("vx3k");
    const draft = readJson(path.join(p.dir, DRAFT_FILE));
    const seen = (c) => Flags.flagSeenOfCard(draft.cards.find((x) => x.id === c), "en");
    const ala = newDesk("Ala");
    writeDeskFile(p.share, ala, deskFile(F, V, E, ala, p.ed1, { flags: [
      { card: p.c1, lang: "en", seen: seen(p.c1), r: "d4d4d4d4d4d4d4d4d4d4d4d4d4d4d4d4", note: "One" },
      { card: p.c2, lang: "en", seen: seen(p.c2), r: "e5e5e5e5e5e5e5e5e5e5e5e5e5e5e5e5", note: "Two" },
    ] }));
    const listed = await S.listProposals(p.dir);
    fs.mkdirSync(path.join(p.dir, Flags.FLAGS_FILE));
    /* The shell's guard hands a refusal over the wire as {error, said}. */
    const flagKeep = async (dir, pick) => { try { return clone(Flags.flagKeep(dir, pick)); } catch (e) { return clone({ error: e.message, said: e.said || null }); } };
    const { page } = loadPage({ api: { flagKeep } });
    page.S.open = await S.openProject(p.dir);
    page.S.open.lint = { errors: 0, warnings: 0, rows: [] };
    page.S.screen = "project";
    page.S.section = "cards";
    page.S.rv = page.rvState(clone(listed));
    page.S.stack = { dir: p.dir, files: {}, fresh: new Set(), passing: new Set(), answers: {}, refused: {}, back: {}, acts: [], changed: {}, seen: {}, later: {}, from: {}, seq: 0 };
    const items = page.__get("stkGather")();
    page.S.stack.items = items;
    const record = page.__get("stkRecord");
    const flags = items.filter((x) => x.kind === "flag");
    const act = { dir: p.dir, seq: 1, ids: [], recs: flags.map((x) => record(page.S.stack, x, "no")) };
    act.recs.forEach((r) => { page.S.stack.answers[r.key] = r; });
    await page.__get("stkWrite")(page.S.stack, act);
    const words = flags.map((x) => String(page.__get("stkRefusedLine")(page.S.stack.refused[x.key])).replace(/\u00a0/g, " "));
    const ok = flags.length === 2 && words.every((w) => /^(?!Not saved).+, so this answer was not saved\..+ then press Leave as it is again\.$/.test(w) && !/\{\w+\}/.test(w));
    if (!ok) process.stderr.write("       vx3k failed: " + JSON.stringify({ flags: flags.length, words, err: page.S.err }) + "\n");
    return ok;
  });

  await leg("vx3p a publish that could not read the store says the revision went out without the answers, naming the file, in English and Polish", async () => {
    if (!Flags) return false;
    const p = await makeCatalog("vx3p");
    const storeAt = path.join(p.dir, Flags.FLAGS_FILE);
    fs.mkdirSync(storeAt);
    let pub = null, threw = null;
    try { pub = await publishAt(S, p.dir, p.share, { notes: "Ed 2", now: "2026-11-16T02:00:00.000Z", key: keyAt, passphrase: PASS }); } catch (e) { threw = e; }
    const bodyIn = async (lang) => {
      const L = loadPage({ api: {}, uiLang: lang });
      if (lang === "pl") L.sandbox.STUDIO_T.set("pl");
      Object.assign(L.page.S, { open: JSON.parse(JSON.stringify(opened)), screen: "project", section: "cards", lang: "en" });
      const win = await publishAnswered(L.page, { rev: pub.rev - 1, next: pub.rev }, Object.assign({}, pub, { ec: "x.ec", folder: p.share }));
      return win.sec("team").replace(/<[^>]*>/g, " ").replace(/&#39;/g, "'").replace(/\u00a0/g, " ").replace(/\s+/g, " ");
    };
    const opened = await S.openProject(p.dir);
    const en = pub ? await bodyIn("en") : "", pl = pub ? await bodyIn("pl") : "";
    const ok = !threw && !!pub && pub.answersUnread === storeAt
      && en.indexOf("The team leaders' answers could not be read, so this revision went out without them. They return with the next publish once " + storeAt + " can be read again.") >= 0
      && pl.indexOf("Wrócą przy następnej publikacji, gdy plik " + storeAt + " znów da się odczytać.") >= 0;
    if (!ok) process.stderr.write("       vx3p failed: " + JSON.stringify({ threw: threw && threw.message, unread: pub && pub.answersUnread, en, pl }) + "\n");
    return ok;
  });

  if (!ONLY) {
    /* ---- 11. PLANTS -------------------------------------------------------------------------- */
    if (PLANTS_OFF) process.stdout.write("  plants off (ETIUDA_PLANTS=off): each of the " + PLANTS.length + " is counted NOT RUN\n");
    copyPlants({ root: ROOT, self: SELF, label: "flags", onlyVar: "FLAGS_ONLY", plants: PLANTS, check, skip });
  }

  if (argv.indexOf("--keep") < 0) dropScratch(SCRATCH, "flags");
  process.stdout.write("#counts checks=" + asserted + " failed=" + failed + " skipped=" + skipped + " expected=" + EXPECTED + "\n");
  if (!ONLY && asserted + skipped !== EXPECTED) {
    process.stderr.write("SUITE DID NOT COMPLETE: " + asserted + " ran, " + skipped + " skipped of " + EXPECTED + "\n");
    return 78;
  }
  process.stdout.write("\nflags  " + asserted + " assertion(s), " + failed + " failure(s)" + (skipped ? ", " + skipped + " NOT RUN" : "") + "\n");
  return failed ? 1 : 0;
}

main(process.argv.slice(2)).then((c) => process.exit(c), (e) => {
  process.stderr.write(String((e && e.stack) || e) + "\n");
  process.exit(2);
});
