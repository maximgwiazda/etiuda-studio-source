/* STUDIO'S SIGNING KEY WITHOUT A PASSPHRASE, ITS BACKUP DISC AND REVIEW'S RING: node tests/studio-key.mjs.
 *
 * The rulings: the key kept by the operating system under the lead's own
 * sign-in, a passphrase only on an optional backup copy, Make a signing key in Settings and on the Desks screen (K1 with
 * K2); 20:45, G1, a small disc before a key's four groups that says whose; 21:10 and 21:38 to 22:18, the backup disc; 21:12,
 * Review rings once when its count rises, the designer's three findings (restore first on a new computer, one backup copy
 * brings the team key back too, the passphrase fields leave the covers).
 *
 * Node only, no window. What it holds:
 *   1  the library: a key file the operating system keeps opens only with the secret its vault opened, never with another
 *      key's, and says so; a backup copy is a passphrase file of the same key; the team's recovery copy opens with the
 *      signing key (P2), and a new epoch wraps it again under the key with nothing asked; a new team over another key's.
 *   2  the page, on tests/page-stand-in.mjs: the Settings row in its states, the key's two covers, the corner's backup disc
 *      and its ring, Review's single ring, and the G1 disc.
 *   3  the sheet: the disc's look as decided (L3, glyph C at 20 px), the ring ported from the desk, and the corner's room.
 *   4  the first key (the sense pass of 2026-10-14, finding 9): the cover says a publish with no key makes one and signs, or
 *      names the key a team at the folder trusts with Restore first; the landing after the key is made nudges towards a
 *      backup copy once; the Desks screen offers Sealed with no key where Sealed makes it. The shell's half is
 *      tests/shell-guards.mjs 19.
 * The shell's half (the vault, the secret handed to the thread, the backup and the restore) is tests/shell-guards.mjs 2q to
 * 2t; the Desks screen's is tests/team-desks.mjs 4. Window legs that read this: tests/settings-screen.mjs, tests/polish.mjs.
 */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { clearScratch, dropScratch } from "./scratch.mjs";
import { uiCode } from "./ui-code.mjs";
import { markHolder } from "./plant-copy.mjs";
import { olderFolderTeam } from "./older-folder-team.mjs"; /* the folder team is made by the fixture, not by Studio (the folder team's removal) */

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
/* The string table's pairs (ui/lang.js, its PL block): a settled sentence is found by its key, whole or by its opening words,
   and its Polish read beside it, so a change of wording needs no second copy here. */
const TABLE = (() => {
  const t = fs.readFileSync(path.join(ROOT, "ui", "lang.js"), "utf8"), a = t.indexOf("const PL = {"), b = t.indexOf("const PL_FEW = {");
  return new Map([...t.slice(a, b).matchAll(/^ {4}("(?:[^"\\\n]|\\.)*"):\s*\n?\s*("(?:[^"\\]|\\.)*")/gm)].map((m) => [JSON.parse(m[1]), JSON.parse(m[2])]));
})();
const tableSaid = (start, vars) => {
  const k = TABLE.has(start) ? [start] : [...TABLE.keys()].filter((x) => x.startsWith(start));
  if (k.length !== 1) throw new Error("tests/studio-key.mjs: " + k.length + " keys of the table open with " + JSON.stringify(start));
  const fill = (t) => Object.keys(vars || {}).reduce((a, n) => a.split("{" + n + "}").join(vars[n]), t);
  return { en: fill(k[0]), pl: fill(TABLE.get(k[0])) };
};
const SCRATCH = path.join(ROOT, "scratch", "studio-key");
const EXPECTED = 16; /* 29, less sk4b and sk4c, sk1b/sk2e/sk2f/sk2g/sk2h/sk3a (B1b), and sk2a-d/sk2j (key out of sight) */
const NL = String.fromCharCode(10);
const NB = new RegExp(String.fromCharCode(160), "g");
const PASS = "a passphrase for this gate's backup copy";

let asserted = 0, failed = 0;
function check(cond, line) {
  asserted++;
  if (cond) process.stdout.write("  ok   " + line + NL);
  else { failed++; process.stderr.write("  FAIL " + line + NL); }
}
async function leg(line, fn) {
  try { check(!!(await fn()), line); }
  catch (e) { check(false, line + " (threw: " + String(e && e.message || e).split(NL)[0].slice(0, 200) + ")"); }
}
const throwsOn = async (fn) => { try { await fn(); return ""; } catch (e) { return String(e && e.message || e); } };
/* 2q's four spellings of a secret: the text handed in, its upper case, and the bytes as base64 and base64url. A hex secret's
   bytes are the key; any other secret's bytes are its own utf8. An empty spelling is not a hit. */
const spellingsOf = (secret) => {
  const s = String(secret == null ? "" : secret);
  const asHex = /^[0-9a-fA-F]+$/.test(s) && s.length % 2 === 0;
  const bytes = Buffer.from(s, asHex ? "hex" : "utf8");
  return [s, s.toUpperCase(), bytes.toString("base64"), bytes.toString("base64url")];
};
const carries = (secret, text) => spellingsOf(secret).filter((x) => x && String(text).indexOf(x) >= 0).length;
/* The vault stood in, as the shell's safeStorage: a seal that is no spelling of what it sealed. */
const vault = { seal: (t) => Buffer.from("sealed:" + Buffer.from(String(t)).reverse().toString("hex")),
  open: (b) => Buffer.from(String(Buffer.from(b)).slice(7), "hex").reverse().toString() };
const ENT = { "&#39;": "'", "&quot;": '"', "&lt;": "<", "&gt;": ">", "&amp;": "&" };
const text = (html) => String(html).replace(/<[^>]*>/g, " ").replace(/&#39;|&quot;|&lt;|&gt;|&amp;/g, (m) => ENT[m])
  .replace(/\s+/g, " ").trim();

async function main(argv) {
  clearScratch(SCRATCH);
  fs.mkdirSync(SCRATCH, { recursive: true });
  const Sg = await import("../src/sign.mjs");
  const T = await import("../src/team.mjs");
  const S = await import("../src/studio.mjs");

  /* ---- 1. the library ------------------------------------------------------------------------------------------- */
  /* Made here, outside any leg, so a tree without these functions fails each leg below rather than the file. */
  let pair = {}, other = {}, secret = "";
  const keyAt = path.join(SCRATCH, "signing-key.json");
  try {
    pair = await Sg.makePair(); other = await Sg.makePair();
    fs.writeFileSync(keyAt, JSON.stringify(Sg.osFile(pair, vault.seal(pair.der)), null, 1) + NL);
    secret = vault.open(Buffer.from(Sg.readKeyFile(keyAt).doc.private, "base64"));
  } catch (e) { process.stderr.write("  setup: " + String(e && e.message || e).slice(0, 160) + NL); }
  await leg("sk1a a key the operating system keeps is read as such, opens with the secret its vault opened and with no other"
    + " key's, and that refusal carries none of the other key's four spellings; it refuses an empty one, a secret that is not"
    + " a key, and one that is not hex, each in the sentence that says the sign-in does not hold it, with none of that"
    + " secret's four spellings in it", async () => {
    const read = Sg.readKeyFile(keyAt), open = Sg.unlockKey(read, secret);
    const notKey = "ab".repeat(48), plainSecret = "not a key!";
    const otherKey = await throwsOn(() => Sg.unlockKey(read, other.der)), none = await throwsOn(() => Sg.unlockKey(read, ""));
    const refused = await throwsOn(() => Sg.unlockKey(read, notKey));
    const plainRefusal = await throwsOn(() => Sg.unlockKey(read, plainSecret));
    const text0 = fs.readFileSync(keyAt, "utf8");
    return read.kept === "os" && open.public === pair.public && open.keyId === pair.keyId && /public half is not/.test(otherKey)
      && carries(other.der, otherKey) === 0
      && /sign-in on this computer does not hold it/.test(none)
      && /sign-in on this computer does not hold it/.test(refused) && carries(notKey, refused) === 0
      && /sign-in on this computer does not hold it/.test(plainRefusal) && carries(plainSecret, plainRefusal) === 0
      && text0.indexOf(pair.der) < 0
      && text0.indexOf(Buffer.from(pair.der, "hex").toString("base64")) < 0;
  });
  const copyAt = path.join(SCRATCH, "backup", "key-copy.json");
  fs.mkdirSync(path.dirname(copyAt), { recursive: true });
  /* A passphrase-wrapped file of the same key, as the command line writes one (Studio makes no backup copy since B1b). */
  fs.writeFileSync(copyAt, JSON.stringify(await Sg.passphraseFile(pair, PASS)) + NL);
  /* RETIRED (B1b, the key screens go: the key and the teams travel with the person's account, tests/lead-store.mjs): sk1b, "a backup copy is the key's own passphrase file: read for its key with no passphrase, opened by it to the same
     key, refused by another; a copy asked with no passphrase writes nothing, and a key file is no backup copy". No copy is made now. */
  /* MOVED (B1b): was "the key's print is the 16 hex every desk compares, the same from the key file and from its backup copy"; no copy now. */
  await leg("sk1c the key's print is the 16 hex every desk compares, read from the key file", async () => {
    const sign = S.signingKey(keyAt);
    return /^[0-9a-f]{16}$/.test(sign.print) && sign.kept === "os" && ("studio-" + sign.print) === Sg.keyIdFor(pair.public);
  });

  /* P2: the recovery copy under the signing key, and a new epoch asking nothing. */
  const SHARE = path.join(SCRATCH, "share"), HOME = path.join(SCRATCH, "projects");
  fs.mkdirSync(SHARE, { recursive: true });
  const proj = (await S.newProject(HOME, "Key gate", ["en"])).dir;
  S.setPublishFolder(proj, SHARE);
  const TID = "t-" + crypto.randomBytes(8).toString("hex"), K1 = crypto.randomBytes(32);
  await leg("sk1d P2: the switch writes the team's recovery copy under the signing key, which opens it to the team key; a"
    + " passphrase-wrapped copy of the same key opens it too, and another key does not", async () => {
    await olderFolderTeam(proj, { key: keyAt, passphrase: secret, teamId: TID, teamKeys: { [TID]: { 1: K1 } } });
    const team = (await T.heldTeam(SHARE, { key: keyAt })).team;
    const viaKey = T.openRecovery(team, T.recoveryOf(keyAt, secret)), viaCopy = T.openRecovery(team, T.recoveryOf(copyAt, PASS));
    const otherAt = path.join(SCRATCH, "other-key.json");
    fs.writeFileSync(otherAt, JSON.stringify(Sg.osFile(other, vault.seal(other.der))) + NL);
    const viaOther = T.openRecovery(team, T.recoveryOf(otherAt, other.der));
    return !!team && team.recovery !== undefined && !!viaKey && viaKey.equals(K1) && !!viaCopy && viaCopy.equals(K1) && viaOther === null;
  });
  await leg("sk1e removing a desk asks for nothing: a new epoch takes the signing key's secret, wraps the recovery copy again"
    + " under it, and that copy opens to the new epoch's key (red without the secret)", async () => {
    const team = (await T.heldTeam(SHARE, { key: keyAt })).team;
    const without = await throwsOn(() => T.newEpoch(team, { key: keyAt }));
    const next = await T.newEpoch(team, { key: keyAt, secret });
    const back = T.openRecovery(next.team, T.recoveryOf(keyAt, secret));
    return /wraps again under the signing key/.test(without) && next.team.epoch === 2 && !!back && back.equals(next.teamKey);
  });
  await leg("sk1f a Studio holding the signing key but not the team key gets it back from the recovery copy, and nothing where"
    + " it holds it already", async () => {
    const back = await S.teamKeyBack(proj, keyAt, secret, {}), held = await S.teamKeyBack(proj, keyAt, secret, { teamKeys: { [TID]: { 1: K1 } } });
    return !!back && back.id === TID && Buffer.from(back.key).equals(K1) && back.sealed === true && held === null;
  });
  await leg("sk1g K8's cost at a folder: with Fresh the switch is refused and writes nothing, over a whole team another key leads as over this"
    + " Studio's own; the folder's facts name the key its team trusts (was: with Fresh it wrote a new team over the other key's; a team at a folder is no longer written)", async () => {
    const otherShare = path.join(SCRATCH, "share-other"), otherAt = path.join(SCRATCH, "other-key.json");
    fs.mkdirSync(otherShare, { recursive: true });
    const p2 = (await S.newProject(HOME, "Key gate two", ["en"])).dir;
    S.setPublishFolder(p2, otherShare);
    const OT = "t-" + crypto.randomBytes(8).toString("hex");
    await olderFolderTeam(p2, { key: otherAt, passphrase: other.der, teamId: OT });
    const facts = await S.teamFacts(p2, { key: keyAt });
    const plain = await throwsOn(() => S.setTeamSealed(p2, true, { key: keyAt, passphrase: secret, teamId: "t-" + crypto.randomBytes(8).toString("hex") }));
    const NT = "t-" + crypto.randomBytes(8).toString("hex");
    const fresh = await throwsOn(() => S.setTeamSealed(p2, true, { key: keyAt, passphrase: secret, teamId: NT, fresh: true }));
    const now = (await T.heldTeam(otherShare, { key: otherAt })).team;
    const overOwn = await throwsOn(() => S.setTeamSealed(p2, true, { key: keyAt, passphrase: secret, teamId: "t-" + crypto.randomBytes(8).toString("hex"), fresh: true }));
    return facts.file === "theirs" && facts.lead === Sg.keyIdFor(other.public).slice(7) && /is not this Studio's own/.test(plain)
      && /makes a team on the Etiuda relay, not in a shared folder/.test(fresh) && !!now && now.id === OT && now.lead.public !== pair.public
      /* No team of this Studio's is at the folder to fresh over (was: the one Fresh had just written, refused with "is this Studio's own"), so the same sentence. */
      && /makes a team on the Etiuda relay, not in a shared folder/.test(overOwn);
  });

  /* ---- 2. the page (RETIRED sk2a-sk2d and sk2j with Settings key row & prints, Item 1 key out of sight) ----------------- */
  const { loadPage } = await import("./page-stand-in.mjs");
  const api = {};
  const home = loadPage({ api, uiLang: "en" }), P = home.page;
  Object.assign(P.S, { open: JSON.parse(JSON.stringify(await S.openProject(proj))), screen: "project", section: "cards", lang: "en" });
  const classes = (el) => { const set = new Set(["#discBackup", "#discReview"].indexOf(el.__sel) >= 0 ? ["q"] : []); el.classList = { add: (...c) => c.forEach((x) => set.add(x)),
    remove: (...c) => c.forEach((x) => set.delete(x)), toggle: (c, on) => { if (on === undefined ? !set.has(c) : on) set.add(c); else set.delete(c); },
    contains: (c) => set.has(c) }; el.ringed = 0; const add = el.classList.add; el.classList.add = (...c) => { if (c.indexOf("nudge") >= 0) el.ringed++; add(...c); };
    return set; };
  const rv = home.node("#discReview"), body = home.doc.body;
  const rvSet = classes(rv), bodySet = classes(body);
  classes(home.node("#discNew"));
  const made = (o) => Object.assign({ file: "C:\\ud\\signing-key.json", name: "signing-key.json", keyId: "studio-9a3a782d7f8ff25b",
    public: "", print: "9a3a782d7f8ff25b", kept: "os", backup: null, admitted: 0, problem: null }, o || {});
  const corner = (sign, waiting, dir) => {
    P.S.host = { signing: sign };
    Object.assign(P.S, { screen: "project", wiz: null, open: { dir: dir || "D1" }, rv: { list: waiting == null ? [] : [{ ok: true, pending: waiting }] } });
    P.paintDiscs();
  };
  /* RETIRED (B1b, the key screens go: the key and the teams travel with the person's account, tests/lead-store.mjs): sk2g, "the backup disc is there only while the key kept here has no backup copy and a desk is admitted, and the corner
     widens with it". The disc went with the copy. */
  /* BOARD 994 (the product designer's choice): the round + covered "Invite a teammate…" on the Team screen at
     some scroll positions. The screen's right padding is now as wide as the discs standing, counted to the leftmost one shown;
     red on 5016b500 (no count on body, no gutter in the sheet). */
  /* MOVED (B1b): was "... New card with Publish and Import, Review with them, the backup disc beyond, and none outside a project"; the
     backup disc went, so an admitted desk counts no fifth disc. */
  await leg("sk2g2 the Team screen's right padding clears the corner's discs as they stand: New card with Publish and Import, Review with them,"
    + " no backup disc for an admitted desk, and none outside a project", async () => {
    const at = () => body.getAttribute("data-discs");
    corner(made({ admitted: 0 }));
    const one = at() === "3";
    corner(made({ admitted: 0 }), 2);
    const two = at() === "4";
    corner(made({ admitted: 1 }));
    const three = at() === "3";
    Object.assign(P.S, { screen: "projects" });
    P.paintDiscs();
    const none = at() == null;
    const sheet = fs.readFileSync(path.join(ROOT, "ui", "index.html"), "utf8");
    const room = (n) => { const m = new RegExp('body\\[data-discs="' + n + '"\\]\\{--disc-room:([0-9]+)px\\}').exec(sheet); return m ? Number(m[1]) : null; };
    /* 22 px from the window's edge, 44 px a disc with 10 px between, and a 12 px gap before the screen's words. */
    const sized = [3, 4, 5].every((n) => room(n) === 22 + 44 * n + 10 * (n - 1) + 12);
    const gutter = /#main > \.pad\.desks-screen\{padding-right:max\(var\(--app-pad\),var\(--disc-room,0px\)\)\}/.test(sheet);
    const app = uiCode(ROOT);
    /* MOVED 2026-12-02 (the Team page's heading is the team's name): the screen's padding class stands at the start of its markup. */
    const screen = app.indexOf("'<div class=\"pad desks-screen\">' + (page ? \"\" : \"<h1>\" + esc(T(\"Team\")) + \"</h1>\")") >= 0;
    const f = { one, two, three, none, sized, gutter, screen };
    if (!Object.keys(f).every((k) => f[k])) process.stderr.write("sk2g2 " + JSON.stringify(f) + "\n");
    return Object.keys(f).every((k) => f[k]);
  });
  /* RETIRED (B1b, the key screens go: the key and the teams travel with the person's account, tests/lead-store.mjs): sk2h, "it rings three times when it arrives with the first admission and again at each later one while it stands, and not
     when the corner is first painted". */
  await leg("sk2i Review rings once when its count rises on the same tab, never at the tab's first read, on a fall or on a move"
    + " to another tab; New card never rings", async () => {
    const fresh = loadPage({ api, uiLang: "en" }), Q = fresh.page, r2 = fresh.node("#discReview"), set2 = classes(r2);
    const nw = fresh.node("#discNew");
    classes(fresh.doc.body); classes(fresh.node("#discBackup")); classes(nw);
    const p = (n, dir) => { Q.S.host = { signing: { keyId: "" } }; Object.assign(Q.S, { screen: "project", wiz: null, open: { dir }, rv: { list: [{ ok: true, pending: n }] } }); Q.paintDiscs(); };
    p(1, "A"); const first = r2.ringed;
    p(3, "A"); const rose = r2.ringed;
    p(2, "A"); const fell = r2.ringed;
    p(5, "B"); const moved = r2.ringed;
    return first === 0 && rose === 1 && set2.has("once") && fell === 1 && moved === 1 && nw.ringed === 0;
  });
  /* ---- the review door's one count (the rail's Review row and the Review disc) ----------------------------------------
     What waits on the lead, by kind: two rows of a teammate's file and one of another catalog's (a decided file counts
     nothing), a model's draft, the two findings that wait (an error and a warning; a suggestion, a path's end and an
     awaiting language do not), and the request ready for its code (one still to open and one its invitation lets in do
     not): seven. Red before the door, where the disc counted the inbox's three rows and the rail said "2 files".
     P2: the request ready for its code is no card of the Review stack now (a desk is let in by its invitation or by the lead's own adding, and
     no code is typed), so six wait, and the requests the Desks screen lists are still read on the way in.
     A likely commitment is a Review card of its own since the checks' findings became cards, so seven wait; a path's end, the
     other suggestion here, is still nothing. A finding naming a reply no longer in the draft is no card (findingGone, board 1080),
     so the two replies the rows name are in the draft the page holds. */
  const doorOpen = JSON.parse(JSON.stringify(await S.openProject(proj)));
  doorOpen.draft.cards = (doorOpen.draft.cards || []).concat(["c-one", "c-two"].map((id) => ({ id, shelf: "", title: { en: id }, body: { en: id } })));
  doorOpen.lint = { errors: 1, warnings: 1, awaiting: 1, suggestions: 1, ends: 1, rows: [
    { severity: "error", what: "e", where: "", card: "c-one", go: null, why: "card 1 (\"One\"): e" },
    { severity: "warning", what: "w", where: "", card: "c-two", go: null, why: "card 2 (\"Two\"): w" },
    { severity: "awaiting", lang: "pl", cards: 2, what: "a", where: "", card: null, go: null, why: "" },
    { severity: "suggestion", kind: "commitment", what: "s", where: "", card: "c-one", go: null, why: "s" },
    { severity: "suggestion", kind: "ends", what: "t", where: "", card: "c-two", go: null, why: "t" }] };
  const doorList = { inbox: "D:\\inbox", proposals: [
    { name: "desk-four.ec", file: "D:\\inbox\\desk-four.ec", ok: true, pending: 2, desk: { id: "k-4", name: "Desk four" } },
    { name: "other.ec", file: "D:\\inbox\\other.ec", ok: true, pending: 1, foreign: true },
    { name: "done.ec", file: "D:\\inbox\\done.ec", ok: true, pending: 0 },
    { name: "broken.ec", file: "D:\\inbox\\broken.ec", ok: false, pending: 0 }] };
  const doorDesks = { error: null, folder: "S:\\Team", requests: [
    { id: "k-3f9a0c71b2e4d856", name: "Ready", state: "ready", kind: "desk", asked: "2026-11-15T09:00:00Z" },
    { id: "k-81d0e6a4c95b7f13", name: "Asks", state: "asks", kind: "desk", asked: "2026-11-15T09:00:00Z" },
    { id: "k-1111222233334444", name: "Invited", state: "ready", invite: "valid", kind: "desk", asked: "2026-11-15T09:00:00Z" }] };
  const doorDrafts = { error: null, drafts: [{ id: "d-1", job: "new", fields: { title: { en: "A drafted card" } } }] };
  const doorApi = Object.assign({}, api, {
    proposals: async () => JSON.parse(JSON.stringify(doorList)),
    desks: async () => JSON.parse(JSON.stringify(doorDesks)),
    aiDrafts: async () => JSON.parse(JSON.stringify(doorDrafts)),
  });
  /* The corner and the rail as a project open with everything read, on a page built from `source`. */
  const doorRead = (source) => {
    const pg = loadPage({ api: doorApi, uiLang: "en", source }), Q = pg.page;
    ["#discBackup", "#discReview", "#discNew"].forEach((s) => classes(pg.node(s)));
    classes(pg.doc.body);
    Object.assign(Q.S, { open: JSON.parse(JSON.stringify(doorOpen)), screen: "project", section: "cards", lang: "en", wiz: null,
      host: { signing: { keyId: "" } }, ai: { provider: "stand-in" }, aiDrafts: { dir: doorOpen.dir, drafts: doorDrafts.drafts },
      desks: JSON.parse(JSON.stringify(doorDesks)), rv: Q.rvState(JSON.parse(JSON.stringify(doorList))) });
    Q.paintRail(); Q.paintDiscs();
    const rv = pg.node("#discReview"), rail = pg.node("#rail").innerHTML;
    const row = (/<a[^>]*data-v="proposals"[^>]*><span class="rl">([^]*?)<\/span><span class="num">([^<]*)</.exec(rail) || []);
    let gather = null;
    try { gather = Q.__get("reviewWaiting")(); } catch (e) { gather = null; }
    return { n: (/<b class="dn">([^<]*)<\/b>/.exec(rv.innerHTML) || [])[1], title: String(rv.title).replace(NB, " "), on: rv.classList.contains("on"),
      label: String(row[1] || "").replace(/<[^>]*>/g, ""), num: row[2], gather };
  };
  const doorHolds = (d) => d.n === "7" && d.title === "Review: 7" && d.on && d.label === "Review" && d.num === "7";
  await leg("sk2k the Review disc and the rail's Review row say one number, everything that waits: a teammate's two rows, another"
    + " catalog's one, a model's draft, an error, a warning and a likely commitment (P2: and no longer a request ready for its code); not a"
    + " path's end, an awaiting language, a decided or unreadable file, or any request", async () => {
    const d = doorRead();
    const kinds = (d.gather || []).map((x) => x.kind + ":" + (Array.isArray(x.rows) ? x.rows.length : x.n)).sort().join(",");
    const ok = doorHolds(d) && kinds === "check:1,check:1,check:1,import:1,model:1,team:2";
    if (!ok) process.stderr.write("       sk2k " + JSON.stringify({ n: d.n, title: d.title, on: d.on, label: d.label, num: d.num, kinds }) + NL);
    return ok;
  });
  await leg("sk2l the count is there when a project opens, before the Team screen is visited: the inbox, the drafts and the"
    + " requests are each read on the way in and the corner and the rail follow each, with no ring for a first read (seven, the requests count nothing)", async () => {
    const pg = loadPage({ api: doorApi, uiLang: "en" }), Q = pg.page, rv = pg.node("#discReview");
    classes(rv);
    ["#discBackup", "#discNew"].forEach((s) => classes(pg.node(s)));
    classes(pg.doc.body);
    Object.assign(Q.S, { host: { signing: { keyId: "" }, tour: { offered: true } }, ai: { provider: "stand-in" }, lang: "en" });
    Q.landOn(JSON.parse(JSON.stringify(doorOpen)));
    for (let i = 0; i < 20; i++) await new Promise((r) => setImmediate(r));
    const num = pg.node('#rail a[data-v="proposals"] .num').textContent;
    const ok = /<b class="dn">7<\/b>/.test(rv.innerHTML) && String(rv.title).replace(NB, " ") === "Review: 7" && num === "7" && rv.ringed === 0
      && Q.S.section === "cards";
    if (!ok) process.stderr.write("       sk2l " + JSON.stringify({ dn: rv.innerHTML.slice(-30), title: rv.title, num, ringed: rv.ringed }) + NL);
    return ok;
  });
  /* EACH KIND IS ONE LINE OF THE GATHERING, and the rail's row one line of the rail: each lifted in a page built from a
     rewritten copy turns sk2k's claim false. Under ETIUDA_PLANTS=off the copies are not built and the claim is checked. */
  await leg("sk2m the door's guards are proved on their failure: without the drafts, the findings or the rail's"
    + " Review row (door-model, door-check, door-rail; P2: door-join, the requests', went with the code door) the count no longer holds", async () => {
    if (process.env.ETIUDA_PLANTS === "off") return doorHolds(doorRead());
    const left = ["door-model", "door-check", "door-rail"].map((tag) => {
      let rel;
      try { rel = markHolder(ROOT, "ui/app.js", tag); } catch { return tag + " unmarked"; }
      const src = fs.readFileSync(path.join(ROOT, rel), "utf8");
      const mark = "/* plant:" + tag + " */", lines = src.split(NL), at = lines.findIndex((l) => l.indexOf(mark) >= 0);
      if (at < 0 || lines.filter((l) => l.indexOf(mark) >= 0).length !== 1) return tag + " unmarked";
      lines.splice(at, 1);
      return doorHolds(doorRead({ [rel]: lines.join(NL) })) ? tag + " held" : "";
    }).filter(Boolean);
    if (left.length) process.stderr.write("       sk2m " + left.join(", ") + NL);
    return !left.length;
  });

  /* ---- 3. the sheet ---------------------------------------------------------------------------------------------- */
  const sheet = fs.readFileSync(path.join(ROOT, "ui", "index.html"), "utf8"), glyphAt = path.join(ROOT, "tools", "icons", "backup.svg");
  const glyph = fs.existsSync(glyphAt) ? fs.readFileSync(glyphAt, "utf8") : "";
  /* RETIRED (B1b, the key screens go: the key and the teams travel with the person's account, tests/lead-store.mjs): sk3a, "the backup disc as decided: L3's tint and edge in the key's violet, glyph C at 20 px with its line at 1.4, and the
     disc first in the corner's row, where a press opens the backup cover; the bulk accept disc is gone". */
  /* MOVED (B1b): was "...; and the card acts and the bulk bar keep 282 px clear while the disc shows"; the backup disc and its room went. */
  await leg("sk3b the ring is the desk's nudge ported: three rings of --m-nudge, Review's once, off under reduced motion; and"
    + " no room is kept for a backup disc", async () => {
    return /\.disc\.nudge::after\{[^}]*animation:fabNudge var\(--m-nudge\) ease-out 3 both/.test(sheet)
      && /\.disc\.nudge\.once::after\{animation-iteration-count:1\}/.test(sheet)
      && /@media \(prefers-reduced-motion:reduce\)\{ \.disc\.nudge::after\{animation:none;display:none\} \}/.test(sheet)
      && !/bd-on|discBackup/.test(sheet);
  });

  /* ---- 4. the first key on the page (the sense pass of 2026-10-14, finding 9) ------------------------------------- */
  /* Etiuda is meant to empower and enhance, not limit and cage. The lead should not have to find
     Settings for the desks to see their own lead's editions as updates. The shell's half is tests/shell-guards.mjs 19. */
  const plan0 = JSON.parse(JSON.stringify(await S.publishPlan(proj)));
  const planWith = (signing) => Object.assign({}, plan0, { lint: Object.assign({}, plan0.lint, { errors: 0, warnings: 0, rows: [] }), signing });
  const signGate = (Q, signing) => { Q.S.plan = planWith(signing); Q.S.planDesks = null;
    return (/data-gate="sign">([^]*?)<\/div><\/div>/.exec(Q.coverHtml()) || [])[1] || ""; };
  /* MOVED 2026-11-26 (the pass over the retired folder mechanics: the press no longer makes a key of its own accord, since a team is made on the relay
     over a key and a catalog on no team publishes nowhere). Was: with no key and nothing at the folder trusting another, Signed and that publishing makes the
     key; where the folder's team trusts another, Unsigned, that key in fours and Restore first. Now the first line is gone: a plan that still said `makes`
     reads as the residual no-key case, Unsigned, with the line that Settings makes the key. */
  await leg("sk4a the cover's signature: where the folder's team trusts another key, Sign in again to bring the team's key here with no print or Settings button; with no key and no team, Signing unavailable", async () => {
    P.S.host = { signing: { keyId: "", problem: null } };
    const stale = signGate(P, { keyId: "", print: "", opens: false, unreadable: false, makes: true });
    const theirs = signGate(P, { keyId: "", print: "", opens: false, unreadable: false, restore: "9a3a782d7f8ff25b" });
    const none = signGate(P, { keyId: "", print: "", opens: false, unreadable: false });
    return /Signing unavailable/.test(text(stale)) && !/Publishing makes this Studio's signing key/.test(text(stale)) && text(stale) === text(none)
      && text(theirs).includes(tableSaid("Sign in again to restore signing").en) && !/Unsigned|9a3a 782d/.test(text(theirs))
      && !/data-act="key-restore"|data-act="key-make"|data-act="key-settings"/.test(theirs)
      && /Signing unavailable/.test(text(none)) && !/There is no signing key yet/.test(text(none));
  });
  /* RETIRED 2026-11-26 with the key the first publish made (the pass over the retired folder mechanics): sk4b, the landing after the publish that made the
     key says "Studio made its signing key, and signs every edition with it from now on. A backup copy brings it to another computer." in the bubble and offers
     a backup copy, once, and sk4c, the bubble's backup press closes the bubble and opens the backup copy's cover. The publish makes no key now, the bubble
     has no such line and no button, and the backup copy is offered from Settings alone (sk3a). */
  /* The Desks screen with no key: the switch where Sealed would make the key, the old row where something else is in the way. */
  let deskAnswer = null;
  const dk = loadPage({ api: Object.assign({}, api, { desks: async () => JSON.parse(JSON.stringify(deskAnswer)) }), uiLang: "en" }), D = dk.page;
  const noKey = (o) => Object.assign({ error: null, folder: "S:\\Support", id: "c", mark: null, signing: "", file: "none", reason: "",
    inside: false, keyHeld: false, canKeep: true, restorable: null, requests: [], team: null }, o || {});
  /* MOVED 2026-11-26 (findings 29, 31 and 32: a team is made on its own, and the Publishing switch is retired). Was: with no key and nothing at the
     folder trusting another the Desks screen offered Sealed, whose press made the key and took the one the shell answered, and a team kept for the
     folder kept the old row. Now the screen of a catalog with no team file offers Make a team and makes no key itself: the shell refuses the press, in
     the key's sentence, until Settings has made one. */
  await leg("sk4d the Desks screen with no key and no team file offers Make a team on its own and makes no key itself; CONTROL: a team file this Studio does not lead keeps its own row", async () => {
    Object.assign(D.S, { open: JSON.parse(JSON.stringify(await S.openProject(proj))), screen: "projects", home: "team", teamDir: proj, lang: "en",
      host: { signing: { keyId: "", problem: null } } });
    deskAnswer = noKey();
    await D.desksLoad();
    const open = dk.node("#main").innerHTML;
    deskAnswer = noKey({ file: "theirs", lead: "9a3a782d7f8ff25b" });
    await D.desksLoad();
    const theirs = dk.node("#main").innerHTML;
    deskAnswer = noKey();
    await D.desksLoad();
    return /data-act="team-new"/.test(open) && /data-no-team/.test(open) && !/data-act="key-make"/.test(open) && !/data-act="team-seal"/.test(open)
      && !/data-no-team/.test(theirs) && text(theirs).includes(tableSaid("Sign in again to restore signing").en) && !/9a3a 782d|key-settings/.test(text(theirs));
  });

  await leg("sk4e leg d: Desks screen with file theirs: when no old key held, team-handover is not offered; when old key held, it is offered; confirmation shows exact copywriter words (folder without paid time, relay with)", async () => {
    D.S.host = { signing: made() };
    deskAnswer = { error: null, folder: "S:\\Support", id: "c", mark: null, signing: "studio-9a3a782d7f8ff25b", file: "theirs", lead: "1122 3344 5566 7788", canHandover: false, team: null };
    await D.desksLoad();
    const withoutOld = dk.node("#main").innerHTML;
    const noOffer = !/data-act="team-handover"/.test(withoutOld) && !/data-act="team-fresh"/.test(withoutOld);

    deskAnswer = { error: null, folder: "S:\\Support", id: "c", mark: null, signing: "studio-9a3a782d7f8ff25b", file: "theirs", lead: "1122 3344 5566 7788", canHandover: true, team: null };
    await D.desksLoad();
    const withOld = dk.node("#main").innerHTML;
    const hasOffer = /data-act="team-handover"/.test(withOld) && /Hand the team to the new signing key/.test(text(withOld));

    /* Test confirmation modal for folder team (no paid time clause) */
    D.ACTS["team-handover"]();
    const folderDlg = dk.node("#dlg").innerHTML;
    const folderText = text(folderDlg);
    /* the question, the two bodies (with and without the paid time) and Confirm, read from the table */
    const handTitle = tableSaid("Move the team to this Studio?"), bodyFolder = tableSaid("The team moves to this Studio. Team members"),
      bodyRelay = tableSaid("The team moves to this Studio and keeps its paid time.");
    const folderHasTitle = folderText.includes(handTitle.en);
    const folderNoPaid = folderText.indexOf(bodyRelay.en) < 0;
    const folderHasBody = folderText.includes(bodyFolder.en);
    const folderHasButtons = /data-act="do-team-handover"/.test(folderDlg) && folderText.includes(tableSaid("Confirm").en) && /data-act="cancel"/.test(folderDlg);

    /* Test confirmation modal for relay team (keeps its paid time clause) */
    deskAnswer = { error: null, folder: "S:\\Support", id: "c", mark: null, signing: "studio-9a3a782d7f8ff25b", file: "theirs", lead: "1122 3344 5566 7788", canHandover: true, relay: true, team: null };
    await D.desksLoad();
    D.ACTS["team-handover"]();
    const relayDlg = dk.node("#dlg").innerHTML;
    const relayText = text(relayDlg);
    const relayHasPaid = relayText.includes(bodyRelay.en);

    /* Test Polish translations */
    const dkPl = loadPage({ api: Object.assign({}, api, { desks: async () => JSON.parse(JSON.stringify(deskAnswer)) }), uiLang: "pl" });
    const Dpl = dkPl.page;
    Object.assign(Dpl.S, { open: JSON.parse(JSON.stringify(await S.openProject(proj))), screen: "projects", home: "team", teamDir: proj, lang: "pl", host: { signing: made() } });
    deskAnswer = { error: null, folder: "S:\\Support", id: "c", mark: null, signing: "studio-9a3a782d7f8ff25b", file: "theirs", lead: "1122 3344 5566 7788", canHandover: true, team: null };
    await Dpl.desksLoad();
    const plMain = dkPl.node("#main").innerHTML;
    const plOffer = /data-act="team-handover"/.test(plMain) && /Przekaż zespół nowemu kluczowi podpisu/.test(text(plMain));
    Dpl.ACTS["team-handover"]();
    const plFolderDlg = text(dkPl.node("#dlg").innerHTML);
    const plFolderOk = plFolderDlg.includes(handTitle.pl) && plFolderDlg.includes(bodyFolder.pl) && plFolderDlg.indexOf(bodyRelay.pl) < 0;

    deskAnswer = { error: null, folder: "S:\\Support", id: "c", mark: null, signing: "studio-9a3a782d7f8ff25b", file: "theirs", lead: "1122 3344 5566 7788", canHandover: true, relay: true, team: null };
    await Dpl.desksLoad();
    Dpl.ACTS["team-handover"]();
    const plRelayDlg = text(dkPl.node("#dlg").innerHTML);
    const plRelayOk = plRelayDlg.includes(bodyRelay.pl);

    return noOffer && hasOffer && folderHasTitle && folderNoPaid && folderHasBody && folderHasButtons && relayHasPaid && plOffer && plFolderOk && plRelayOk;
  });

  /* THE HANDOVER ASKS WHY (the ruling), in the copywriter's words. A copy of the page with
     the press's own refusal of no reason lifted (plant:lb-page-why) hands over with none, so the leg turns; under
     ETIUDA_PLANTS=off that half is not run and the claim is still checked. */
  await leg("sk4l the handover cover asks why the team is moving, in English and in Polish: Hand over waits for a choice, each choice"
    + " shows its own line, and the press hands the choice to the shell", async () => {
    const theirs = { error: null, folder: "S:\\Support", id: "c", mark: null, signing: "studio-9a3a782d7f8ff25b", file: "theirs", lead: "1122 3344 5566 7788", canHandover: true, team: null };
    const run = async (lang, source) => {
      const calls = [];
      const pg = loadPage({ api: Object.assign({}, api, { desks: async () => JSON.parse(JSON.stringify(theirs)),
        teamHandover: async (...a) => { calls.push(a); return { ok: true }; } }), uiLang: lang, source });
      const Pg = pg.page;
      Object.assign(Pg.S, { open: JSON.parse(JSON.stringify(await S.openProject(proj))), screen: "projects", home: "team", teamDir: proj, lang, host: { signing: made() } });
      await Pg.desksLoad();
      Pg.ACTS["team-handover"]();
      const first = pg.node("#dlg").innerHTML;
      await Pg.ACTS["do-team-handover"]();
      const early = calls.length;
      Pg.ACTS["handover-why"]({ getAttribute: (k) => (k === "data-v" ? "new-computer" : null) });
      const one = pg.node("#dlg").innerHTML;
      Pg.ACTS["handover-why"]({ getAttribute: (k) => (k === "data-v" ? "other-hands" : null) });
      const two = pg.node("#dlg").innerHTML;
      await Pg.ACTS["do-team-handover"]();
      return { first, one, two, early, calls };
    };
    const en = await run("en");
    const pl = await run("pl");
    const has = (html, words) => text(html).indexOf(words) >= 0;
    /* each answer's line, read from the table */
    const why1 = tableSaid("The team now uses this Studio."), why2 = tableSaid("Studio guards the team's keys anew");
    const L1 = why1.en, L2 = why2.en, L1P = why1.pl, L2P = why2.pl;
    const ok = {
      enAsk: has(en.first, "Why is the team moving to the new key?") && has(en.first, "A new computer") && has(en.first, "The old key may be in other hands"),
      enWaits: /data-act="do-team-handover" disabled/.test(en.first) && en.early === 0 && !has(en.first, L1) && !has(en.first, L2),
      enLines: has(en.one, L1) && !has(en.one, L2) && has(en.two, L2) && !has(en.two, L1) && !/data-act="do-team-handover" disabled/.test(en.two),
      enPress: en.calls.length === 1 && en.calls[0][1] === "other-hands",
      plAsk: has(pl.first, "Dlaczego zespół przechodzi pod nowy klucz?") && has(pl.first, "Nowy komputer") && has(pl.first, "Stary klucz mógł trafić w cudze ręce"),
      plLines: has(pl.one, L1P) && has(pl.two, L2P) && pl.early === 0 && pl.calls.length === 1 && pl.calls[0][1] === "other-hands",
      noLeadBox: !/lead box|lead's box/i.test(text(en.two)),
    };
    let turned = true;
    if (process.env.ETIUDA_PLANTS !== "off") {
      const rel = markHolder(ROOT, "ui/app.js", "lb-page-why");
      const src = fs.readFileSync(path.join(ROOT, rel), "utf8"), mark = "      if (!why) return; /* plant:lb-page-why */\n";
      turned = src.split(mark).length === 2 && (await run("en", { [rel]: src.replace(mark, "") })).early === 1;
    }
    if (!Object.keys(ok).every((k) => ok[k]) || !turned) process.stderr.write("       sk4l " + JSON.stringify(ok) + " turned " + turned + NL);
    return Object.keys(ok).every((k) => ok[k]) && turned;
  });

  if (argv.indexOf("--keep") < 0) dropScratch(SCRATCH, "studio-key");
  process.stdout.write("#counts checks=" + asserted + " failed=" + failed + " expected=" + EXPECTED + NL);
  if (asserted !== EXPECTED) { process.stderr.write("SUITE DID NOT COMPLETE: " + asserted + " of " + EXPECTED + " checks ran" + NL); return 78; }
  process.stdout.write("studio-key  " + asserted + " assertion(s), " + failed + " failure(s)" + NL);
  return failed ? 1 : 0;
}

main(process.argv.slice(2)).then((c) => process.exit(c), (e) => {
  process.stderr.write(String(e && e.stack || e) + NL); process.exit(2);
});
