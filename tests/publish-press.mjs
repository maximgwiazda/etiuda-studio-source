/* THE PUBLISHING WINDOW, THE PRESS (the designer's press with the designer's map).
 *
 *     node tests/publish-press.mjs [--keep]
 *
 * A real project published through src/studio.mjs, read by publishPlan's strip, and the press painted on
 * tests/page-stand-in.mjs. What it holds: the strip reads every card against the last edition (new, changed, retired,
 * as it was), and before a first edition every card is new; the press says the revision, the edition, the strip's
 * counts, its gates and where the file goes, and turns Polish whole; Publish writes the file and the one note, to the
 * desks by language and to the archive, and the window lands on the new rev with the bubble under its tab, a press
 * finishing the drawing; a refusal leaves the press where it was, ready to press again; warnings, an empty note and desks
 * below the edition ask nothing, and the first publish names the file from the title. Markup, state and files only: the motion and the look are the vendor's.
 */
import "./licensed-env.mjs";
import { licensedOpts } from "./licensed.mjs";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import * as S from "../src/studio.mjs";
import { clearScratch, dropScratch } from "./scratch.mjs";
import { loadPage } from "./page-stand-in.mjs";
import { textHolder } from "./ui-code.mjs";
import { markHolder } from "./plant-copy.mjs";
import { dayWords } from "./date-words.mjs";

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
  if (k.length !== 1) throw new Error("tests/publish-press.mjs: " + k.length + " keys of the table open with " + JSON.stringify(start));
  const fill = (t) => Object.keys(vars || {}).reduce((a, n) => a.split("{" + n + "}").join(vars[n]), t);
  return { en: fill(k[0]), pl: fill(TABLE.get(k[0])) };
};
const SCRATCH = path.join(ROOT, "scratch", "publish-press");
/* The window stays after a publish until Close; Close asked while the press is out closes it as soon as the answer is in. */
const pressClosed = (page, a) => { const g = page.ACTS["do-publish"](a); if (page.__get("prBusy")) page.ACTS["cover-close"](); return g; };
const EXPECTED = 67; /* pr3l and pr3n with the window that stays after the press and the one computer's words; 32 before, less p5d with the desks' versions no longer said, and pr3t, pr3u, pw1, pn1, pn2 and pf1 with the simpler publish window, pr3v, pr3w, pr2e2 and pr2e3, and pr3e in each language, pr3x and pr3y, and pr3z in each language */

/* ETIUDA_PLANTS=off (a merge's area run) skips the plant legs pr3i, pr3l and pr3n and counts them toward EXPECTED;
   the release profile runs with plants on, so they still run there. */
const PLANTS_OFF = process.env.ETIUDA_PLANTS === "off";
let asserted = 0, failed = 0, skipped = 0;
function check(cond, line) {
  asserted++;
  if (cond) process.stdout.write("  ok   " + line + "\n");
  else { failed++; process.stderr.write("  FAIL " + line + "\n"); }
}
function skip(line) {
  skipped++;
  process.stdout.write("  SKIP  " + line + "\n");
}
const NB = String.fromCharCode(160);
const wire = (p) => Promise.resolve(p)
  .then(v => JSON.parse(JSON.stringify(Object.assign({ error: null }, v))))
  .catch(e => ({ error: e && e.message ? e.message : String(e), said: (e && e.said) || null }));
/** What a reader reads of some markup: the tags out, the entities and the no-break spaces as plain characters. */
const said = (h) => String(h).replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&#39;/g, "'").replace(/&quot;/g, '"')
  .replace(/&amp;/g, "&").split(NB).join(" ").replace(/\s+/g, " ").trim();
const kinds = (st) => st.groups.map(g => g.cards.join(""));

async function main(argv) {
  clearScratch(SCRATCH);
  const root = path.join(SCRATCH, "projects"), share = path.join(SCRATCH, "share");
  fs.mkdirSync(root, { recursive: true });
  fs.mkdirSync(share, { recursive: true });
  const made = await S.newProject(root, "Press", [{ code: "en", name: "English" }, { code: "pl", name: "Polish" }]);
  const dir = made.dir;
  const open = (await S.addTag(dir, "shelf", { en: "Opening", pl: "Powitanie" })).tag.id;
  const close = (await S.addTag(dir, "shelf", { en: "Closing", pl: "Pożegnanie" })).tag.id;
  const id = {};
  for (const [k, t] of [["a", open], ["b", open], ["c", close], ["d", close]])
    id[k] = (await S.addCard(dir, t, "Card " + k.toUpperCase(), "Thank you for writing.")).card.id;

  try {
    /* ---- 1. THE STRIP, read against the last edition -------------------------------------------------------------- */
    const before = (await S.publishPlan(dir)).strip;
    check(before && before.first === true && kinds(before).join("|") === "nn|nn"
          && before.groups.map(g => g.label.en).join(",") === "Opening,Closing",
      "pr1a before a first edition every card is new, by its category in the draft's order: " + JSON.stringify(before));
    await S.setPublishFolder(dir, share);
    await S.publishProject(dir, { now: "2026-09-01T09:00:00.000Z" });
    const same = (await S.publishPlan(dir)).strip;
    await S.saveCard(dir, id.b, { title: { en: "Card B, changed", pl: "Karta B" } });
    await S.retireCard(dir, id.c, true);
    id.e = (await S.addCard(dir, close, "Card E", "Good morning.")).card.id;
    /* A published card cannot be removed via deleteCard; the draft file is written directly to simulate a card gone from the draft as if edited on another computer or before the rule. */
    const draftPath = path.join(dir, "draft.json");
    const draft = JSON.parse(fs.readFileSync(draftPath, "utf8"));
    draft.cards = (draft.cards || []).filter((c) => c.id !== id.d);
    fs.writeFileSync(draftPath, JSON.stringify(draft, null, 2) + "\n", "utf8");
    const moved = (await S.publishPlan(dir)).strip;
    check(same.first === false && kinds(same).join("|") === "uu|uu" && kinds(moved).join("|") === "uc|rnr",
      "pr1b after a publish every card is as it was; then a changed, a retired, a new and a deleted card read c, r, n and r;"
      + " CONTROL: the same edition untouched reads u throughout: " + JSON.stringify([kinds(same), kinds(moved)]));

    /* NOTHING WOULD CHANGE FOR ANYONE: the team holds the last revision and the draft would publish as that one. Any change, the order of
       two replies included, another team, or a file gone from the team's place, and there is something to send. */
    {
      const still = (await S.newProject(root, "Still", [{ code: "en", name: "English" }])).dir, place = path.join(SCRATCH, "still-share");
      fs.mkdirSync(place, { recursive: true });
      const shelf = (await S.addTag(still, "shelf", { en: "General" })).tag.id;
      const x = (await S.addCard(still, shelf, "One", "Hello.")).card.id;
      await S.addCard(still, shelf, "Two", "Good day.");
      await S.setPublishFolder(still, place);
      const unchanged = async () => (await S.publishPlan(still)).unchanged;
      const never = await unchanged();
      await S.publishProject(still, { now: "2026-09-01T09:00:00.000Z" });
      const TEAM = "t-0123456789abcdef", record = path.join(still, "project.json");
      const report = path.join(still, "archive", fs.readdirSync(path.join(still, "archive")).filter((n) => !n.startsWith("."))[0], "report.json");
      const onTeam = (f, v) => fs.writeFileSync(f, JSON.stringify(Object.assign(JSON.parse(fs.readFileSync(f, "utf8")), v)));
      const last = path.basename(path.dirname(report)), row = (team, more) => onTeam(record, { teams: [Object.assign({ team, folder: place }, more)] });
      row(TEAM, { sent: { rev: 1, edition: last } });
      onTeam(report, { sealed: [{ team: TEAM, epoch: 1 }] });
      const same = await unchanged();
      row(TEAM, { owed: [last] });
      const owedPlan = await S.publishPlan(still);
      row(TEAM, { sent: { rev: 1, edition: last } });
      await S.saveCard(still, x, { title: { en: "One, again" } });
      const edited = await unchanged();
      await S.saveCard(still, x, { title: { en: "One" } });
      const back = await unchanged();
      const at = path.join(still, "draft.json"), draft = JSON.parse(fs.readFileSync(at, "utf8"));
      fs.writeFileSync(at, JSON.stringify(Object.assign({}, draft, { cards: draft.cards.slice().reverse() })));
      const reordered = await unchanged();
      fs.writeFileSync(at, JSON.stringify(draft));
      row("t-fedcba9876543210", {});
      const moved = await unchanged();
      row(TEAM, { sent: { rev: 1, edition: last } });
      const file = path.join(place, fs.readdirSync(place).find((n) => n.endsWith(".ec")));
      fs.renameSync(file, file + ".away");
      const gone = await unchanged();
      check([never, same, edited, back, reordered, moved, gone].join() === "false,true,false,true,false,false,false",
        "pr1c nothing would change only where the team's file is the last revision, on the same team, and the draft is as it was: "
        + JSON.stringify({ never, same, edited, back, reordered, moved, gone }));
      check(owedPlan.unchanged === false && owedPlan.owed === true,
        "pr1d a last revision still owed to the team is something to send, though the draft has not moved since: "
        + JSON.stringify([owedPlan.unchanged, owedPlan.owed]));
    }

    /* ---- 2. THE PRESS, painted ----------------------------------------------------------------------------------- */
    const desks = { value: null };
    const calls = [];
    const licence = await licensedOpts();
    const api = {
      publishPlan: (d) => wire(S.publishPlan(d, licence)),
      desks: () => Promise.resolve(desks.value),
      publish: (d, o) => { calls.push(["publish", o]); return wire(S.publishProject(d, o)); },
      open: (d) => wire(S.openProject(d)),
      projects: () => wire(S.listProjects(root)),
      tabs: () => Promise.resolve({ error: null }),
      proposals: (d) => wire(S.listProposals(d)),
    };
    const home = loadPage({ api, uiLang: "en" });
    const P = home.page;
    const opened = await wire(S.openProject(dir));
    /* A team is the only way to publish: the press opens for a catalog the project's record puts on one. */
    opened.project.teams = [{ team: "t-0123456789abcdef" }];
    Object.assign(P.S, { open: opened, screen: "project", section: "cards", lang: "en", sel: null,
      tabs: [{ dir, name: "Press", rev: 1 }], host: { tour: { offered: true }, langs: S.builtLangs() } });
    await P.ACTS.publish();
    const h = home.node("#dlg").innerHTML;
    const legend = said((/id="pwcLegend">([\s\S]*?)<\/div>/.exec(h) || [])[1]);
    const line = said((/<p class="pwc-line">([\s\S]*?)<\/p>/.exec(h) || [])[1]);
    check(P.S.cover === "publish" && /<h2>Publish Press<\/h2>/.test(h) && said((/aria-label="(rev[^"]*)"/.exec(h) || [])[1]) === "rev 1 becomes rev 2"
          && /^1 new reply 1 reply changed 2 replies retired 1 reply as in rev 1 3 replies go out in rev 2$/.test(legend)
          && line === "Every desk that reads the folder is offered this revision, and nothing changes for anyone until they accept it.",
      "pr2a the press names the project, the revision it makes, the strip's counts and the line under the title: "
      + JSON.stringify([legend, line]));
    /* A SLOW DOUBLE CLICK ON PUBLISH LANDS ON CONFIRM: for the window's first second no press reaches it, by pointer or key (run) or by
       Enter from the empty note (confirmKey), and the same holds for the other two confirmations that cannot be taken back. */
    {
      const clock = home.sandbox.performance, held = [], kept = {};
      let now = 1000;
      home.sandbox.performance = { now: () => now };
      const acts = ["do-publish", "do-member-remove", "keys-replace-go", "cover-close"];
      acts.forEach((a) => { kept[a] = P.ACTS[a]; P.ACTS[a] = () => { held.push(a); }; });
      const button = (a) => ({ getAttribute: (k) => (k === "data-act" ? a : null), closest: () => null, disabled: false });
      P.S.cover = null; P.paintCoverOnly(); P.S.cover = "publish"; P.paintCoverOnly();
      const note = { tagName: "TEXTAREA", value: "", getAttribute: (k) => (k === "data-lead" ? "en" : null), closest: (s) => (s === "#dlg" ? { querySelector: () => button("do-publish") } : null) };
      const press = () => { acts.forEach((a) => P.run(button(a))); P.confirmKey({ key: "Enter", target: note, preventDefault() {} }); };
      now = 1999; press();
      const early = held.splice(0).join();
      now = 2000; press();
      const late = held.splice(0).join();
      acts.forEach((a) => { P.ACTS[a] = kept[a]; });
      home.sandbox.performance = clock;
      check(early === "cover-close" && late === "do-publish,do-member-remove,keys-replace-go,cover-close,do-publish",
        "pr2w for a second after the window opens its Confirm takes no press, by pointer, key or Enter from the empty note; Cancel does: "
        + JSON.stringify([early, late]));
    }
    /* A HELD KEY REPEATS, so past the second it would confirm by itself: a repeat presses none of the three, from the empty note or on the
       button in hand, where the browser would click it unless the key is refused. */
    {
      const clock = home.sandbox.performance, held = [], kept = {}, acts = ["do-publish", "do-member-remove", "keys-replace-go", "cover-close"];
      home.sandbox.performance = { now: () => 1e9 };
      acts.forEach((a) => { kept[a] = P.ACTS[a]; P.ACTS[a] = () => { held.push(a); }; });
      const button = (a) => { const el = { tagName: "BUTTON", disabled: false, getAttribute: (k) => (k === "data-act" ? a : null), closest: (s) => (s === "[data-act]" ? el : null) }; return el; };
      const note = { tagName: "TEXTAREA", value: "", getAttribute: (k) => (k === "data-lead" ? "en" : null), closest: (s) => (s === "#dlg" ? { querySelector: () => button("do-publish") } : null) };
      let refused = [];
      const key = (target, repeat, name) => ({ key: "Enter", repeat, target, preventDefault() { refused.push(name); } });
      P.S.cover = "publish";
      P.confirmKey(key(note, true, "note"));
      acts.forEach((a) => P.confirmKey(key(button(a), true, a)));
      const repeated = [held.splice(0).join(), refused.join()];
      refused = [];
      P.confirmKey(key(note, false, "note"));
      const once = [held.splice(0).join(), refused.join()];
      acts.forEach((a) => { P.ACTS[a] = kept[a]; });
      home.sandbox.performance = clock;
      check(repeated.join("|") === "|note,do-publish,do-member-remove,keys-replace-go" && once.join("|") === "do-publish|note",
        "pr2z a repeated Enter confirms nothing, from the empty note or on the button, and Cancel is left to the key; CONTROL: one press publishes: "
        + JSON.stringify([repeated, once]));
    }
    {
      const was = P.S.plan, confirm = /data-act="do-publish"/;
      const painted = (more) => { P.S.plan = Object.assign({}, was, more); return P.coverHtml(); };
      const off = painted({ unchanged: true, lastKeyId: "k1" });
      const foot = off.slice(off.indexOf("pwc-foot"));
      const newKey = painted({ unchanged: true, lastKeyId: "k1", signing: { opens: true, keyId: "k2" } });
      const owed = painted({ owed: true });
      P.S.plan = was;
      check(/<h2>Revision 1 is saved, not yet sent\.<\/h2>/.test(owed.replace(/\u00a0/g, " ")) && confirm.test(owed),
        "pr2y over a revision still owed the window's title says it has not been sent, and Confirm is offered: "
        + JSON.stringify((/<h2>[^<]*<\/h2>/.exec(owed) || [])[0]));
      check(!confirm.test(off) && /id="prCancel"[\s\S]*<button class="btn solid pwc-none" disabled/.test(foot)
            && said(off).indexOf("Since rev 1 (") >= 0 && /pwc-pane write pwc-gone/.test(off) && said(off).indexOf("Enter publishes") < 0
            && said(off).indexOf("go out") < 0 && confirm.test(newKey),
        "pr2x where nothing would change the window says so, Confirm keeps its place unseen and Cancel stays; CONTROL: a revision another key would sign is offered: "
        + JSON.stringify([said((/<p class="pwc-line">([\s\S]*?)<\/p>/.exec(off) || [])[1]), foot.slice(-260)]));
    }
    /* A REFUSED PRESS OVER A CHANGED DRAFT repaints the window with counts nobody has read, so the second starts again. */
    {
      const clock = home.sandbox.performance, held = [], kept = P.ACTS["do-publish"], plan = P.S.plan;
      let now = 1e9;
      home.sandbox.performance = { now: () => now };
      P.ACTS["do-publish"] = () => { held.push(now - 1e9); };
      const button = { getAttribute: (k) => (k === "data-act" ? "do-publish" : null), closest: () => null, disabled: false };
      P.S.plan = Object.assign({}, plan, { dir });
      await P.__get("prAgain")();
      now += 999; P.run(button);
      now += 1; P.run(button);
      P.ACTS["do-publish"] = kept; P.S.plan = plan;
      home.sandbox.performance = clock;
      check(held.join() === "1000", "pr2aa after the catalog changed under the window, its Confirm takes no press for a second again: " + JSON.stringify(held));
    }
    const gates = [...h.matchAll(/<div class="pwc-gate" data-gate="[a-z]+"><span class="g ([a-z]+)"/g)].map(m => m[1]);
    const gateNames = [...h.matchAll(/data-gate="([a-z]+)"/g)].map(m => m[1]).join(",");
    check(gates.length === 5 && gates.every(g => g === "ok") && /5 of 5/.test(said(h)) && !/id="notes"/.test(h)
          && /id="leadNote-en"/.test(h) && /id="leadNote-pl"[^>]* hidden/.test(h) && /data-act="pr-lead" data-v="pl"/.test(h)
          && gateNames === "lint,langs,file,sign,licence",
      "pr2b five gates pass, the signature's among them, and none for the seal or the archive copy; one note box in each language, one shown at a time, and no second box: "
      + gateNames);
    check(!/Plain|Sealed/.test(said(h)) && !/class="kdisc/.test(h) && !/data-stamp/.test(h)
          && !/<span class="k">Revision<\/span>/.test(h),
      "pr2c the press says neither Plain nor Sealed and prints no key; it says the rev and no date beside it");
    desks.value = { team: { sealed: true, epoch: 3, leadPrint: "87ad0879ac3e9ff6", roster: [
      { name: "Ola", admitted: true }, { name: "Jan", admitted: true }, { name: "Ewa", admitted: false }] } };
    await P.ACTS.publish();
    const hs = home.node("#dlg").innerHTML;
    check(!/class="kdisc"|87ad 0879/.test(hs) && /Where it goes/.test(said(hs)) && said(hs).indexOf("2 people, on 2 computers") >= 0
          && !/epoch/i.test(said(hs))
          && said(hs).indexOf("Sealed for the team, epoch 3: only an admitted desk opens it.") < 0,
      "pr2d sealed, it hides the key print and counts the admitted computers and their people");
    /* THE WORDS FOR A FIRST PUBLISH AND FOR A LATER ONE: a computer loads a team's next revision by itself, and asks first about a catalog
       new to it. So the window says each desk asks for a first publish, and that the computers load it for one that follows a revision
       which reached this team; a catalog sent before only as a file, or to another team, is a first one for the team's computers. */
    const later = path.join(SCRATCH, "later-copy");
    fs.cpSync(dir, later, { recursive: true });
    const lastEd = fs.readdirSync(path.join(later, "archive")).filter((n) => !n.startsWith(".")).sort().pop();
    const reportAt = path.join(later, "archive", lastEd, "report.json"), projectAtLater = path.join(later, "project.json");
    const aim = async (sealed, keyId) => {
      const r = JSON.parse(fs.readFileSync(reportAt, "utf8"));
      fs.writeFileSync(reportAt, JSON.stringify(Object.assign(r, { sealed: sealed ? [sealed] : [], sig: keyId ? { alg: "ed25519", keyId } : null })));
      const pr = JSON.parse(fs.readFileSync(projectAtLater, "utf8"));
      fs.writeFileSync(projectAtLater, JSON.stringify(Object.assign(pr, { teams: [{ team: "t-0123456789abcdef", folder: pr.folder }] })));
      return wire(S.publishPlan(later, licence));
    };
    const THIS = { team: "t-0123456789abcdef", epoch: 1 }, K1 = "k-1111111111111111", K2 = "k-2222222222222222";
    const asFile = await aim(null, K1), toOther = await aim({ team: "t-ffffffffffffffff", epoch: 1 }, K1);
    const unsignedBefore = await aim(THIS, null), toThis = await aim(THIS, K1);
    const signedBy = (plan2, signing) => Object.assign({}, plan2, { signing });
    const withK1 = signedBy(toThis, { opens: true, keyId: K1 });
    const headOf = (pg, plan2, folder) => { pg.S.plan = Object.assign({}, plan2, { folder }); return said((/<p class="pwc-line">([\s\S]*?)<\/p>/.exec(pg.coverHtml()) || [])[1]); };
    const relayAt = path.join(SCRATCH, "relay", "0123456789abcdef0123456789abcdef");
    const firstEn = "Every computer on the team is offered this revision, and nothing changes for anyone until they accept it.";
    const laterEn = "Every computer on the team loads this revision by itself, between conversations. One that is not using this catalog yet asks first.";
    const folderLaterEn = "Every desk on the team loads this revision by itself, between conversations. Any other desk that reads the folder asks first.";
    const savedPlan = P.S.plan;
    check(asFile.toTeamBefore === false && toOther.toTeamBefore === false && toThis.toTeamBefore === true
          && headOf(P, asFile, relayAt) === firstEn && headOf(P, toOther, relayAt) === firstEn
          && headOf(P, withK1, relayAt) === laterEn && headOf(P, withK1, share) === folderLaterEn
          && headOf(P, asFile, share) === "Every desk that reads the folder is offered this revision, and nothing changes for anyone until they accept it."
          && (headOf(P, withK1, relayAt), !/pwd-how/.test(P.coverHtml()) && (P.coverHtml().match(/by itself, between conversations/g) || []).length === 1),
      "pr2f a revision after one that reached this team says once that the computers load it by itself; a first one, a catalog sent before only as a file and one going to another team than last time keep the sentence that each asks: "
      + JSON.stringify([asFile.toTeamBefore, toOther.toTeamBefore, toThis.toTeamBefore]));
    /* THE DESK LOADS BY ITSELF ONLY A REVISION SIGNED UNDER THE KEY IT ALREADY HOLDS: an unsigned one, one signed with another key than the last
       edition's, and one after an edition that was itself unsigned are asked about, so they keep the first publish's sentences. */
    check(headOf(P, signedBy(toThis, { opens: false, keyId: K1 }), relayAt) === firstEn && headOf(P, signedBy(toThis, { opens: false }), relayAt) === firstEn
          && headOf(P, signedBy(toThis, { opens: true, keyId: K2 }), relayAt) === firstEn && headOf(P, toThis, relayAt) === firstEn
          && headOf(P, signedBy(unsignedBefore, { opens: true, keyId: K1 }), relayAt) === firstEn && headOf(P, withK1, relayAt) === laterEn,
      "pr2g an unsigned revision, one signed with another key than the last edition's, one after an unsigned edition, and one whose signing is not known keep the sentences that each asks; the same key says the computers load it");
    /* THE LEADER'S OTHER COMPUTER: what this computer knows of the team's newest revision counts, kept from another computer or not. A computer that
       knows of none says the first's sentences. */
    const away = path.join(SCRATCH, "away-copy");
    fs.cpSync(dir, away, { recursive: true });
    const awayEd = fs.readdirSync(path.join(away, "archive")).filter((n) => !n.startsWith(".")).sort().pop();
    const awayAt = path.join(away, "elsewhere", "from-the-other-computer");
    fs.mkdirSync(path.dirname(awayAt), { recursive: true });
    fs.renameSync(path.join(away, "archive", awayEd), awayAt);
    for (const n of fs.readdirSync(path.join(away, "archive"))) fs.rmSync(path.join(away, "archive", n), { recursive: true, force: true });
    const awayReport = JSON.parse(fs.readFileSync(path.join(awayAt, "report.json"), "utf8"));
    const awayPlan = async (sealed, keyId) => {
      fs.writeFileSync(path.join(awayAt, "report.json"), JSON.stringify(Object.assign(awayReport, { sealed: [sealed], sig: keyId ? { alg: "ed25519", keyId } : null })));
      fs.writeFileSync(path.join(away, "project.json"), JSON.stringify(Object.assign(JSON.parse(fs.readFileSync(path.join(away, "project.json"), "utf8")), { teams: [{ team: THIS.team, folder: relayAt }] })));
      return wire(S.publishPlan(away, licence));
    };
    const kept = await awayPlan(THIS, K1), keptOther = await awayPlan({ team: "t-ffffffffffffffff", epoch: 1 }, K1);
    fs.rmSync(awayAt, { recursive: true, force: true });
    const none = await wire(S.publishPlan(away, licence));
    check(headOf(P, signedBy(kept, { opens: true, keyId: K1 }), relayAt) === laterEn && headOf(P, signedBy(keptOther, { opens: true, keyId: K1 }), relayAt) === firstEn
          && headOf(P, signedBy(none, { opens: true, keyId: K1 }), relayAt) === firstEn,
      "pr2h an edition another computer of the leader published to this team, kept here, counts: the computers load the next by themselves; one kept for another team, or none known, keeps the first's sentences: "
      + JSON.stringify([kept.toTeamBefore, keptOther.toTeamBefore, none.toTeamBefore]));
    /* A REVISION NOT YET SENT DOES NOT COUNT: one this computer owes the team, after one that reached it under another key, leaves the team's
       computers meeting a revision under a key they do not hold yet. */
    const owedDir = path.join(SCRATCH, "owed-copy");
    fs.cpSync(dir, owedDir, { recursive: true });
    const sentEd = fs.readdirSync(path.join(owedDir, "archive")).filter((n) => !n.startsWith(".")).sort().pop();
    const owedEd = toThis.edition;
    fs.cpSync(path.join(owedDir, "archive", sentEd), path.join(owedDir, "archive", owedEd), { recursive: true });
    const owedReport = path.join(owedDir, "archive", owedEd, "report.json"), sentReport = path.join(owedDir, "archive", sentEd, "report.json");
    const sentDoc = JSON.parse(fs.readFileSync(sentReport, "utf8"));
    fs.writeFileSync(sentReport, JSON.stringify(Object.assign(sentDoc, { sealed: [THIS], sig: { alg: "ed25519", keyId: K1 } })));
    fs.writeFileSync(owedReport, JSON.stringify(Object.assign({}, sentDoc, { rev: (+sentDoc.rev || 1) + 1, edition: owedEd, sealed: [THIS], sig: { alg: "ed25519", keyId: K2 } })));
    const owedProject = path.join(owedDir, "project.json");
    const owedWith = async (owed) => {
      fs.writeFileSync(owedProject, JSON.stringify(Object.assign(JSON.parse(fs.readFileSync(owedProject, "utf8")), { teams: [Object.assign({ team: THIS.team, folder: relayAt }, owed ? { owed: [owedEd] } : {})] })));
      return wire(S.publishPlan(owedDir, licence));
    };
    const oweing = await owedWith(true), sent2 = await owedWith(false);
    check(oweing.lastKeyId === K1 && headOf(P, signedBy(oweing, { opens: true, keyId: K2 }), relayAt) === firstEn
          && sent2.lastKeyId === K2 && headOf(P, signedBy(sent2, { opens: true, keyId: K2 }), relayAt) === laterEn,
      "pr2i a revision this computer still owes the team does not count as one the team has: after a sent revision under one key and an owed one under another, signing with the second keeps the sentences that each asks, and once it is sent they say the computers load it: "
      + JSON.stringify([oweing.lastKeyId, sent2.lastKeyId]));
    P.S.plan = savedPlan;
    const plan = P.S.plan;
    P.S.plan = Object.assign({}, plan, { lint: Object.assign({}, plan.lint, { errors: 1, rows: [{ severity: "error", why: "Two cards"
      + " carry one title." }] }) });
    const he = P.coverHtml();
    check(/<span class="g stop"/.test(he) && /id="override"/.test(he) && /4 of 5/.test(said(he)) && /Two cards carry one title\./.test(he),
      "pr2e CONTROL: an error stops the lint gate, shows the engine's sentence and asks for the note; four of five pass");
    P.S.plan = Object.assign({}, plan, { lint: Object.assign({}, plan.lint, { errors: 2, rows: [{ severity: "error", why: "Two cards"
      + " carry one title." }, { severity: "error", why: "card c-one (en): {INTENT} is no longer a token. Write {SCENARIO_INSTRUMENTAL} in its place." }] }) });
    const hh = P.coverHtml();
    const footSay = (h) => said((/<div class="foot pwc-foot"><span class="say">([^]*?)<\/span>/.exec(h) || [])[1] || "").trim();
    const OLD_EN = "An old variable cannot be published: Etiuda no longer fills it, so the customer would see it as typed. Mend it in its reply first.";
    const OLD_PL = "Starej zmiennej nie można opublikować: Etiuda już jej nie wypełnia, więc klient zobaczyłby ją dosłownie. Należy ją najpierw poprawić w odpowiedzi.";
    const plHome = loadPage({ api, uiLang: "pl" });
    Object.assign(plHome.page.S, { open: opened, screen: "project", section: "cards", lang: "pl", sel: null, plan: P.S.plan,
      tabs: [{ dir, name: "Press", rev: 1 }], host: { tour: { offered: true }, langs: S.builtLangs() } });
    let hp = "";
    try { hp = plHome.page.coverHtml(); } catch (e) { hp = String(e && e.message); }
    check(/<span class="g stop"/.test(hh) && !/id="override"/.test(hh) && !/needs a note/.test(hh) && !/data-act="do-publish"/.test(hh)
          && /data-act="cover-close"/.test(hh) && said(hh).indexOf(OLD_EN) >= 0 && said(hp).indexOf(OLD_PL) >= 0 && !/data-act="do-publish"/.test(hp)
          && /\{INTENT\} is no longer a token\./.test(hh) && /Two cards carry one title\./.test(hh)
          && footSay(hh) === "Esc goes back to the replies." && footSay(hp) === "Esc wraca do odpowiedzi.",
      "pr2e2 a former scenario token among the errors stops the lint gate with no note offered and no Confirm, the designer's sentence saying why"
      + " in English and Polish, and the foot says only how to go back: " + JSON.stringify({ en: said(hh).indexOf(OLD_EN), pl: said(hp).indexOf(OLD_PL),
        foot: [footSay(hh), footSay(hp)] }));
    P.S.plan = Object.assign({}, plan, { lint: Object.assign({}, plan.lint, { errors: 1, rows: [{ severity: "error",
      why: "tag t-late topic (en): {INTENT} is no longer a token. Write {SCENARIO_INSTRUMENTAL} in its place." }] }) });
    const ht = P.coverHtml();
    const SC_EN = "An old variable cannot be published: Etiuda no longer fills it, so the customer would see it as typed. Mend it in the scenario's nominative or instrumental first.";
    const SC_PL = "Starej zmiennej nie można opublikować: Etiuda już jej nie wypełnia, więc klient zobaczyłby ją dosłownie. Należy ją najpierw poprawić w mianowniku lub narzędniku sytuacji.";
    plHome.page.S.plan = P.S.plan;
    let htp = "";
    try { htp = plHome.page.coverHtml(); } catch (e) { htp = String(e && e.message); }
    check(/<span class="g stop"/.test(ht) && !/id="override"/.test(ht) && !/data-act="do-publish"/.test(ht) && said(ht).indexOf(SC_EN) >= 0
          && said(ht).indexOf(OLD_EN) < 0 && said(htp).indexOf(SC_PL) >= 0 && said(htp).indexOf(OLD_PL) < 0,
      "pr2e3 a former scenario token in a scenario's name stops the lint gate the same way, with no note offered and no Confirm, the designer's"
      + " sentence sending it to the scenario's forms in English and Polish, where a reply's says its reply: " + JSON.stringify({ en: said(ht).indexOf(SC_EN), pl: said(htp).indexOf(SC_PL) }));
    /* THE SIGNATURE'S GATE (key out of sight): hidden when this computer can sign; otherwise one plain line without prints. */
    const signGateHtml = (sg) => { P.S.plan = Object.assign({}, plan, { signing: sg });
      return (/data-gate="sign">([^]*?)<\/div><\/div>/.exec(P.coverHtml()) || [])[1] || ""; };
    const signSaid = (sg) => said(signGateHtml(sg));
    const hOpen = signGateHtml({ keyId: "studio-87ad0879ac3e9ff6", print: "87ad0879ac3e9ff6", opens: true });
    const sShut = signSaid({ keyId: "studio-87ad0879ac3e9ff6", print: "87ad0879ac3e9ff6", opens: false });
    const sNone = signSaid({ keyId: "", print: "", opens: false });
    const sBroken = signSaid({ keyId: "", print: "", opens: false, unreadable: true });
    const unsignedLine = tableSaid("This computer could not sign, so the revision").en;
    check(hOpen === "" && !/Signing unavailable|Unsigned/.test(sShut) === false
          && /Signing unavailable/.test(sShut) && sShut.indexOf(unsignedLine) >= 0 && !/87ad 0879|Unsigned/.test(sShut)
          && /Signing unavailable/.test(sNone) && sNone.indexOf(unsignedLine) >= 0
          && /Signing unavailable/.test(sBroken) && !/There is no signing key yet/.test(sBroken),
      "pr2g the signature's gate hides when signing works, and states failure plainly without prints or Unsigned: "
      + JSON.stringify([hOpen === "", sShut.slice(0, 40), sNone.slice(0, 40)]));
    /* AFTER SIGNED EDITIONS AN UNSIGNED ONE DOES NOT GO: where an earlier edition was signed and signing fails, the gate stops plainly. */
    const signStop = (sg, before) => { P.S.plan = Object.assign({}, plan, { signing: sg, signedBefore: before });
      const h = P.coverHtml();
      return { hasRow: /data-gate="sign"/.test(h),
        said: said((/data-gate="sign">([^]*?)<\/div><\/div>/.exec(h) || [])[1] || ""),
        stop: /data-gate="sign"><span class="g stop"/.test(h), count: (/(\d) of \d/.exec(said(h)) || [])[1] }; };
    const shutKey = { keyId: "studio-87ad0879ac3e9ff6", print: "87ad0879ac3e9ff6", opens: false };
    const stShut = signStop(shutKey, true), stNone = signStop({ keyId: "", print: "", opens: false }, true);
    const stOpen = signStop({ keyId: "studio-87ad0879ac3e9ff6", print: "87ad0879ac3e9ff6", opens: true }, true);
    const stFirst = signStop(shutKey, false);
    const refusedLine = tableSaid("Earlier revisions of this catalog were signed.").en;
    check(stShut.stop && stShut.said.indexOf(refusedLine) >= 0 && !/Restore the key/.test(stShut.said) && stShut.count === "4"
          && stNone.stop && stNone.said.indexOf(refusedLine) >= 0
          && !stOpen.hasRow && !stOpen.stop
          && !stFirst.stop && /could not sign/.test(stFirst.said),
      "pr2s after signed editions, failure stops the signature's gate plainly without restore wording; working signing hides the gate: "
      + JSON.stringify([stShut, stOpen.hasRow, stFirst.stop]));
    P.S.plan = plan;

    const pl = loadPage({ api, uiLang: "pl" });
    pl.sandbox.STUDIO_T.set("pl");
    Object.assign(pl.page.S, { open: opened, screen: "project", section: "cards", lang: "en", uiLang: "pl", plan, planDesks: desks.value,
      cover: "publish" });
    const ph = said(pl.page.coverHtml());
    const english = ["Publish", "Before publishing", "Note for this revision", "What it passes", "What you write", "Where it goes",
      "Rev", "Revision", "Last published", "reply", "go out", "Sealed", "admitted", "Change folder",
      "Enter publishes", "of 5", "Every desk that reads the folder is offered this revision",
      "rev "].filter(w => ph.indexOf(w) >= 0);
    check(pl.sandbox.STUDIO_T.ready("publish") && english.length === 0 && /Przed publikacją/.test(ph) && !/Przez co przechodzi/.test(ph)
          && !/Opis wydania/.test(ph) && /5 z 5/.test(ph)
          && /3 odpowiedzi wycofane|2 odpowiedzi wycofane/.test(ph) && /2 osoby, komputery: 2/.test(ph)
          && ph.indexOf("Notatka do tego wydania") >= 0
          && ph.indexOf("Każde stanowisko, które czyta ten folder, dostanie propozycję tego wydania, a u nikogo nic się nie zmieni, dopóki jej nie przyjmie.") >= 0
          && !/epok/i.test(ph),
      "pr2f the press turns Polish whole, its counted words in their few forms: " + JSON.stringify(english));

    /* ---- 3. PUBLISH: the file, the drawing, the landing ---------------------------------------------------------- */
    home.doc.absent = new Set(["#override"]);
    home.node("#leadNote-en").value = "The courier hours.";
    home.node("#leadNote-pl").value = "Kurier o 15:00.";
    const going = P.ACTS["do-publish"]();
    await new Promise(f => setTimeout(f, 300));
    const busyMid = P.__get("prBusy");
    P.ACTS["cover-close"]();                      /* Escape while it draws finishes the drawing and does not close under it */
    const coverMid = P.S.cover;
    await going;
    const pub = calls.find(c => c[0] === "publish");
    const proj = JSON.parse(fs.readFileSync(path.join(dir, "project.json"), "utf8"));
    /* ONE NOTE, BOTH PLACES: the boxes' words go into the edition by language, and the publish makes the archive's notes of them. */
    const archNote = (() => { try { return fs.readFileSync(path.join(dir, "archive", proj.edition, "notes.md"), "utf8"); } catch { return ""; } })();
    check(busyMid === true && coverMid === "publish" && pub && pub[1].leadNotes && pub[1].leadNotes.en === "The courier hours." && pub[1].leadNotes.pl === "Kurier o 15:00."
          && pub[1].notes === undefined && archNote === "EN: The courier hours.\n\nPL: Kurier o 15:00.\n"
          && proj.rev === 2 && P.S.cover === null && P.S.tabs[0].rev === 2 && P.__get("prBusy") === false,
      "pr3a Publish writes rev 2 with the one note typed, in each language for the desks and the same words in the archive's notes, and the window lands once the drawing is finished: "
      + JSON.stringify([busyMid, coverMid, proj.rev, P.S.cover, P.S.tabs[0].rev, archNote.trim()]));
    check(home.node("#pressed").hidden === false && said(home.node("#pressedTitle").textContent) === "Written to share."
          && /^Revision [^.]+\. Computers on the team:\s2\. 1 more is named/.test(said(home.node("#pressedBody").textContent))
          && said(home.node("#said").textContent) === "Written to share.",
      "pr3b the bubble under the tab says the revision is written to the folder and where, and a reader is told: "
      + JSON.stringify([home.node("#pressedTitle").textContent, home.node("#pressedBody").textContent, home.node("#said").textContent, home.node("#pressed").hidden]));

    /* (a) the pane's one line after the press where it shows no count, in English and in Polish (the designer's): sending, still on its
       way, could not connect, and a folder whose computers report nothing back */
    const relayFolder = path.join(SCRATCH, "relay", "0123456789abcdef0123456789abcdef");
    const words = (page, o) => page.__get("pdWords")(Object.assign({ dots: true, rev: 2 }, o));
    const wantEn = { sending: "Sending to Etiuda's servers…", way: "Sending to Etiuda's servers…",
      offline: "Saved on this computer. Studio sends it when it next connects, unless another computer publishes a revision before then.",
      folder: "Revision 2 is in the folder. Each computer offers it, and its user decides.",
      folderLater: "Revision 2 is in the folder. Each computer loads it from there by itself, between conversations." };
    const wantPl = { sending: "Wysyłanie na serwery Etiudy…", way: "Wysyłanie na serwery Etiudy…",
      offline: "Zapisano na tym komputerze. Studio wyśle wydanie przy najbliższym połączeniu, chyba że wcześniej nowe wydanie opublikuje inny komputer.",
      folder: "Wersja 2 jest już w folderze. Każdy komputer zaproponuje jej wczytanie, a decyzja należy do użytkownika.",
      folderLater: "Wydanie 2 jest już w folderze. Każdy komputer sam wczytuje je stamtąd, między rozmowami." };
    const cases = { sending: { state: "sending" }, way: { state: "way" }, offline: { state: "offline" }, folder: { dots: false, state: "written" },
      folderLater: { dots: false, state: "written", later: true } };
    const gotEn = {}, gotPl = {};
    Object.keys(cases).forEach((k) => { gotEn[k] = words(P, cases[k]).replace(/\u00a0/g, " "); gotPl[k] = words(pl.page, cases[k]).replace(/\u00a0/g, " "); });
    check(Object.keys(cases).every((k) => gotEn[k] === wantEn[k] && gotPl[k] === wantPl[k]),
      "pr3f the pane's words after the press where it shows no count are the designer's, in English and in Polish, for sending, still on its way, could not connect and a folder that reports nothing: "
      + JSON.stringify(Object.keys(cases).filter((k) => gotEn[k] !== wantEn[k] || gotPl[k] !== wantPl[k])));

    const nbsp = (x) => String(x).replace(/\u00a0/g, " ");
    /* THE TITLE FOLLOWS THE REVISION: published only once the servers hold it, which a later sync may say while the bubble stands. */
    const TITLE = { en: { held: "Revision 2 is published.", way: "Revision 2 is being sent.", offline: "Revision 2 is saved, not yet sent." },
      pl: { held: "Wersja 2 została opublikowana.", way: "Wersja 2 jest wysyłana.", offline: "Wersja 2 jest zapisana, jeszcze niewysłana." } };
    const bubble = (box) => ({ title: said(box.node("#pressedTitle").textContent), told: said(box.node("#said").textContent), body: said(box.node("#pressedBody").textContent), status: statusOf(box) });
    /* The status text over the page, by the same state: its words and the colour of its dot. */
    const D22 = { en: dayWords("2026-10-22", false), pl: dayWords("2026-10-22", true) };
    const STATUS = { en: { held: "published rev 2 (" + D22.en + ")", way: "rev 2 (" + D22.en + ") being sent", offline: "rev 2 (" + D22.en + ") saved, not yet sent" },
      pl: { held: "wersja 2 (" + D22.pl + ") opublikowana", way: "wersja 2 (" + D22.pl + ") w trakcie wysyłania", offline: "wersja 2 (" + D22.pl + ") zapisana, jeszcze niewysłana" } };
    const statusOf = (box) => { const h = String(box.page.__get("stxSavedHtml")(true)); return [said((/class="sb-st"[^>]*>([^<]*)</.exec(h) || [])[1] || ""), (/class="dot ([a-z]+)"/.exec(h) || [])[1]]; };
    const titled = (box, flags) => { const r = Object.assign({ rev: 2, edition: "2026-10-22", ec: "press.ec", folder: relayFolder }, flags); box.page.S.published = { dir: box.page.S.open.dir, rev: 2, edition: "2026-10-22", r }; box.page.__get("prLanded")(r, {}, ""); return bubble(box); };
    for (const [lang, box] of [["en", home], ["pl", pl]]) {
      const W = TITLE[lang], dir = box.page.S.open.dir, sentNow = (v) => { box.page.__get("pressSent")(v); return bubble(box); };
      const heldAt = titled(box, { held: true }), asked = titled(box, {}), lateHeld = titled(box, { syncPending: true, held: true }), way = titled(box, { syncPending: true });
      const other = sentNow({ dir, edition: "2026-10-21" }), wayThen = sentNow({ dir, edition: "2026-10-22" });
      box.page.__set("prTold", []);
      const off = titled(box, { syncFailed: true }), offThen = sentNow({ dir, edition: "2026-10-22" });
      box.page.__set("prTold", []);
      const told = (b, w) => b.title === w && b.told.replace(" (" + D22[lang] + ")", "") === w;
      check([heldAt, lateHeld, wayThen, offThen].every((b) => told(b, W.held)) && [asked, way, other].every((b) => told(b, W.way)) && told(off, W.offline)
            && /computer|komputer/i.test(off.body) && !/computer|komputer/i.test(offThen.body) && [way, off].every((b) => !/published|opublikowan/i.test(b.title + " " + b.body)),
        "pr3e " + lang + " the title after a publish is by where the revision is, says published only once the servers hold it, and follows a later sync while it stands: "
        + JSON.stringify([heldAt.title, asked.title, lateHeld.title, way.title, other.title, wayThen.title, off.title, offThen.title, off.body]));
      const at = (b, k, dot) => nbsp(b.status[0]) === STATUS[lang][k] && b.status[1] === dot;
      check([heldAt, lateHeld, wayThen, offThen].every((b) => at(b, "held", "saved")) && [asked, way, other].every((b) => at(b, "way", "wait")) && at(off, "offline", "wait"),
        "pr3z " + lang + " the status text says the same of the revision, its dot green only for a published one: " + JSON.stringify([heldAt, asked, way, wayThen, off, offThen].map((b) => b.status)));
    }
    {
      const dir = home.page.S.open.dir, sentNow = (v) => { home.page.__get("pressSent")(v); return bubble(home); };
      home.page.__set("prTold", []);
      titled(home, { syncPending: true });
      const lost = sentNow({ dir, edition: "2026-10-22", sent: false }), found = sentNow({ dir, edition: "2026-10-22" });
      /* the same in the window, still open on its pane */
      const box = loadPage({ api, uiLang: "en" }), Z = box.page;
      Z.S.plan = { dir, folder: relayFolder, rev: 1, next: 2, edition: "2026-10-22", langs: ["en"] };
      Z.S.planDesks = { team: { id: "t-0123456789abcdef", roster: [{ id: "k-1", name: "Ola", admitted: true }] } };
      const live = Z.__get("pdStart")();
      Z.__get("pdAnswer")(live, { rev: 2, edition: "2026-10-22", syncPending: true });
      Z.__get("pressSent")({ dir, edition: "2026-10-22", sent: false });
      const inWindow = [live.state, said(box.node("#dlg .pwc-title h2").textContent), said(live.frame.innerHTML.replace(/<[^>]+>/g, " "))];
      check(lost.title === TITLE.en.offline && /computer/i.test(lost.body) && found.title === TITLE.en.held && inWindow[0] === "offline"
            && inWindow[1] === TITLE.en.offline && inWindow[2].indexOf("Saved on this computer") >= 0 && inWindow[2].indexOf("Sending") < 0,
        "pr3ae a sending that fails after the press was answered is said as saved and not yet sent, in the window and in the bubble, never as"
        + " still sending; a later sync that sends it says published: " + JSON.stringify([lost.title, found.title, inWindow.slice(0, 2)]));
    }

    {
      /* A SLOW SEND THAT ENDS UNDER A REOPENED WINDOW: nothing is owed any more, so the window reads its plan again, or its Confirm would
         send the same revision twice. */
      let read = null, reads = 0;
      const re = loadPage({ api: Object.assign({}, api, { publishPlan: (d) => { reads++; read = wire(S.publishPlan(d, licence)); return read; } }), uiLang: "en" }), Z = re.page;
      const reopened = await wire(S.openProject(home.page.S.open.dir));
      reopened.project.teams = [{ team: "t-0123456789abcdef" }];
      Object.assign(Z.S, { open: reopened, screen: "project", section: "cards", lang: "en", cover: "publish",
        plan: Object.assign(await wire(S.publishPlan(reopened.dir, licence)), { owed: true }) });
      const end = async (v) => { read = null; Z.__get("pressSent")(Object.assign({ dir: reopened.dir, edition: "2026-10-22" }, v)); await read; await new Promise((r) => setImmediate(r)); };
      await end({ sent: false });
      const lost = [reads, Z.S.plan.owed];
      await end({});
      const title = said((/<h2>([\s\S]*?)<\/h2>/.exec(re.node("#dlg").innerHTML) || [])[1]);
      check(lost.join() === "0,true" && reads === 1 && Z.S.plan.owed === false && title === "Publish Press",
        "pr3aj a send that ends while the reopened window stands takes the not-yet-sent title and its offer away; one that fails leaves them: "
        + JSON.stringify([lost, reads, Z.S.plan.owed, title]));
    }

    const w2FolderEn = "The edition is in the team's folder.", w2FolderPl = "Wydanie jest już w folderze zespołu.";
    /* (b) a publish reply with syncFailed shows the W2 failure sentence in English and Polish, and a sync that outlasts the wait still says today's sentence */
    P.__get("prLanded")({ rev: 2, edition: "2026-10-22", ec: "press.ec", folder: relayFolder, syncFailed: true }, {}, P.__get("prDeskLine")());
    const bodyFailedEn = said(home.node("#pressedBody").textContent);
    pl.page.__get("prLanded")({ rev: 2, edition: "2026-10-22", ec: "press.ec", folder: relayFolder, syncFailed: true }, {}, pl.page.__get("prDeskLine")());
    const bodyFailedPl = said(pl.node("#pressedBody").textContent);
    const { en: failLineEn, pl: failLinePl } = tableSaid("Saved on this computer. Studio sends it when it next connects");
    check(bodyFailedEn.includes(failLineEn) && !bodyFailedEn.includes("shortly")
          && !bodyFailedEn.includes(w2FolderEn)
          && bodyFailedPl.includes(failLinePl) && !bodyFailedPl.includes("za chwilę")
          && !bodyFailedPl.includes(w2FolderPl),
      "pr3g a publish reply with syncFailed shows the W2 failure sentence in English and Polish: "
      + JSON.stringify([bodyFailedEn.includes("could not be reached"), bodyFailedPl.includes("Nie udało się teraz połączyć")]));

    /* (c) pr3o: a reply is said by what the page knows, so a field it does not know adds no sentence. */
    const w4LaterEn = "The edition is in the team's folder. The team's own records could not be brought up to date this time, so they follow with the next publish; nothing needs doing now.";
    const w4LaterPl = "Wydanie jest już w folderze zespołu. Zapisów zespołu nie udało się tym razem zaktualizować, więc zostaną uzupełnione przy następnej publikacji; teraz nic nie trzeba robić.";
    P.__get("prLanded")({ rev: 2, edition: "2026-10-22", ec: "press.ec", folder: share, ringHeadLater: true }, {}, P.__get("prDeskLine")());
    const bodyLaterEn = said(home.node("#pressedBody").textContent);
    pl.page.__get("prLanded")({ rev: 2, edition: "2026-10-22", ec: "press.ec", folder: share, ringHeadLater: true }, {}, pl.page.__get("prDeskLine")());
    const bodyLaterPl = said(pl.node("#pressedBody").textContent);
    P.__get("prLanded")({ rev: 2, edition: "2026-10-22", ec: "press.ec", folder: share }, {}, P.__get("prDeskLine")());
    const bodyOrdEn = said(home.node("#pressedBody").textContent);
    pl.page.__get("prLanded")({ rev: 2, edition: "2026-10-22", ec: "press.ec", folder: share }, {}, pl.page.__get("prDeskLine")());
    const bodyOrdPl = said(pl.node("#pressedBody").textContent);
    check(!bodyLaterEn.includes(w4LaterEn) && !bodyLaterEn.includes("records could not") && !bodyLaterEn.includes(w2FolderEn)
          && !bodyLaterPl.includes(w4LaterPl) && !bodyLaterPl.includes("Zapisów zespołu nie udało się") && !bodyLaterPl.includes(w2FolderPl),
      "pr3o a reply that carries ringHeadLater says nothing of it, in English and Polish, and no folder sentence follows (was: the ordinary folder sentence stood, and before that a rolled-forward publish showed her line): "
      + JSON.stringify([bodyLaterEn.includes("records could not"), bodyLaterPl.includes("Zapisów zespołu nie udało się")]));

    /* (d) review 29, finding 2: a publish that went above a newer edition the folder already held says so, with that rev, in
       English and Polish (the copywriter's words), and an ordinary publish does not. */
    const r2En = "The folder already held revision 5 of this catalog, newer than this project's, so this one went out above it.";
    const r2Pl = "W folderze była już wersja 5 tego katalogu, nowsza niż w tym projekcie, więc to wydanie wyszło z wyższym numerem.";
    P.__get("prLanded")({ rev: 6, edition: "2026-10-22", ec: "press.ec", folder: share, folderNewer: 5 }, {}, P.__get("prDeskLine")());
    const bodyAboveEn = said(home.node("#pressedBody").textContent);
    pl.page.__get("prLanded")({ rev: 6, edition: "2026-10-22", ec: "press.ec", folder: share, folderNewer: 5 }, {}, pl.page.__get("prDeskLine")());
    const bodyAbovePl = said(pl.node("#pressedBody").textContent);
    check(bodyAboveEn.includes(r2En) && bodyAbovePl.includes(r2Pl) && !bodyOrdEn.includes("already held revision") && !bodyOrdPl.includes("była już wersja"),
      "pr3q a publish that went above a newer edition in the folder says the folder held rev 5, in English and Polish, and an ordinary publish"
      + " does not: " + JSON.stringify([bodyAboveEn.includes(r2En), bodyAbovePl.includes(r2Pl)]));

    /* (e) a publish whose edition went out while the catalog's own record could not take it (recordFault) says so in the bubble,
       in English and Polish (the designer's words), and an ordinary publish does not. */
    const recEn = tableSaid("The catalog's own record could not be updated").en, recPl = tableSaid("The catalog's own record could not be updated").pl;
    P.__get("prLanded")({ rev: 2, edition: "2026-10-22", ec: "press.ec", folder: share, recordFault: "EIO" }, {}, P.__get("prDeskLine")());
    const bodyRecEn = said(home.node("#pressedBody").textContent);
    pl.page.__get("prLanded")({ rev: 2, edition: "2026-10-22", ec: "press.ec", folder: share, recordFault: "EIO" }, {}, pl.page.__get("prDeskLine")());
    const bodyRecPl = said(pl.node("#pressedBody").textContent);
    check(!!recEn && !!recPl && bodyRecEn.includes(recEn) && bodyRecPl.includes(recPl) && !bodyOrdEn.includes(recEn) && !bodyOrdPl.includes(recPl),
      "pr3v a publish whose record could not be written says the record lags in the bubble, in English and Polish, and an ordinary publish"
      + " does not: " + JSON.stringify([bodyRecEn.includes(recEn), bodyRecPl.includes(recPl)]));

    /* The field is one dot a computer at the largest pitch at which all fit in 224 by 56 px, and one bar past that. */
    const fieldOf = (n, have) => P.__get("fieldHtml")(n, have, true, "words", false);
    const pitches = [[3, 14], [12, 14], [26, 14], [80, 10], [200, 6], [400, 5], [700, 4], [784, 4], [785, 0], [2400, 0]].map(([n, q]) => P.__get("fieldPitch")(n) === q);
    const f26 = fieldOf(26, 9), f2400 = fieldOf(2400, 900), f0 = fieldOf(0, 0);
    const dotsOf = (h) => (h.match(/<u/g) || []).length, onOf = (h) => (h.match(/<u class="on"/g) || []).length;
    check(pitches.every(Boolean) && dotsOf(f26) === 26 && onOf(f26) === 9 && /role="img" aria-label="words"/.test(f26) && /class="pd-fld rd"/.test(f26)
          && dotsOf(f2400) === 0 && /class="br"><b style="width:37\.5%"/.test(f2400) && dotsOf(f0) === 0,
      "pr3h the field is one dot a computer at the largest pitch at which all fit, filled from the first, one bar past 784, and one picture for a reader with the words as its label: "
      + JSON.stringify([pitches, dotsOf(f26), onOf(f26), dotsOf(f2400)]));

    const appPath = path.join(ROOT, "ui", "app.js");
    const goodApp = fs.readFileSync(appPath);
    const goodHash = crypto.createHash("sha256").update(goodApp).digest("hex");
    const plantOne = (needle, repl, run) => {
      let rel;
      try { rel = textHolder(ROOT, "ui/app.js", needle); } catch { return { red: false, why: "plant missed" }; }
      const text = fs.readFileSync(path.join(ROOT, rel), "utf8");
      const page = loadPage({ api, uiLang: "en", source: { [rel]: text.replace(needle, repl) } });
      let red = false, why = "";
      try { red = run(page.page, page) !== true; }
      catch (e) { red = true; why = e && e.message ? e.message : String(e); }
      const back = crypto.createHash("sha256").update(fs.readFileSync(appPath)).digest("hex");
      if (back !== goodHash) throw new Error("sha256 restore failed");
      return { red, why };
    };
    /* The plant of pr3q: the press's sentence for a newer edition in the folder taken out turns it red. */
    if (PLANTS_OFF) {
      skip("pr3r the sentence for a newer edition in the folder planted out turns pr3q red, and the file is unchanged (ETIUDA_PLANTS=off)");
    } else {
      const above = plantOne(
        'const above = r && r.folderNewer ? " " + T("The folder already held revision {N} of this catalog, newer than this project\'s, so this one went out above it.", { N: r.folderNewer }) : ""; /* plant:r2-press */',
        'const above = ""; /* plant:r2-press */',
        (page, box) => {
          page.__get("prLanded")({ rev: 6, edition: "2026-10-22", ec: "press.ec", folder: share, folderNewer: 5 }, {}, "2 teammates admitted read this folder.");
          return said(box.node("#pressedBody").textContent).includes(r2En);
        });
      check(above.red && crypto.createHash("sha256").update(fs.readFileSync(appPath)).digest("hex") === goodHash,
        "pr3r the sentence for a newer edition in the folder planted out turns pr3q red, and the file is unchanged: " + JSON.stringify(above));
    }

    /* The plant of pr3v (pl2-bubble): the bubble's sentence for a record that lags taken out turns it red. */
    if (PLANTS_OFF) {
      skip("pr3w the sentence for a record that lags planted out turns pr3v red, and the file is unchanged (ETIUDA_PLANTS=off)");
    } else {
      const lag = plantOne(
        '+ (r && r.recordFault ? " " + T("The catalog\'s own record could not be updated, so Studio still shows the previous revision and date."',
        '+ (false ? " " + T("The catalog\'s own record could not be updated, so Studio still shows the previous revision and date."',
        (page, box) => {
          page.__get("prLanded")({ rev: 2, edition: "2026-10-22", ec: "press.ec", folder: share, recordFault: "EIO" }, {}, "2 teammates admitted read this folder.");
          return said(box.node("#pressedBody").textContent).includes(recEn);
        });
      check(lag.red && crypto.createHash("sha256").update(fs.readFileSync(appPath)).digest("hex") === goodHash,
        "pr3w the sentence for a record that lags planted out turns pr3v red, and the file is unchanged: " + JSON.stringify(lag));
    }

    /* The plant of pr2s: the cover's reading of an earlier signed edition lifted turns it red. */
    if (PLANTS_OFF) {
      skip("pr2t the cover's reading of an earlier signed edition planted out turns pr2s red, and the file is unchanged (ETIUDA_PLANTS=off)");
    } else {
      const stopped = plantOne(
        "const unsignedRefused = !sg.opens && p.signedBefore === true; /* plant:s1-cover */",
        "const unsignedRefused = false; /* plant:s1-cover */",
        (page) => {
          Object.assign(page.S, { open: opened, screen: "project", section: "cards", lang: "en", uiLang: "en", planDesks: null, cover: "publish",
            plan: Object.assign({}, plan, { signing: shutKey, signedBefore: true }) });
          const h = page.coverHtml();
          return /data-gate="sign"><span class="g stop"/.test(h) && said(h).indexOf(restoreLine) >= 0;
        });
      check(stopped.red && crypto.createHash("sha256").update(fs.readFileSync(appPath)).digest("hex") === goodHash,
        "pr2t the cover's reading of an earlier signed edition planted out turns pr2s red, and the file is unchanged: " + JSON.stringify(stopped));
    }

    /* WHERE IT GOES, AFTER THE PRESS. The pane says the revision is on its way from Confirm, before the press answers, and counts nothing
       until the answer; a pending or failed sync never counts a computer as having it; a good one counts, by each computer's id, only a
       computer whose own report is of this revision or a later one, never an older one, one not admitted or one only of the same name.
       A folder whose computers report nothing shows no count, and one where a computer has reported is counted as the servers are. */
    const press = async (reply, folder, teams) => {
      const box = loadPage({ api, uiLang: "en" });
      const page = box.page;
      page.S.plan = { folder, rev: 1, next: 2, edition: "2026-10-30", fileName: "press.ec", langs: ["en"] };
      page.S.planDesks = { team: { id: "t-0123456789abcdef", sealed: true, roster: [{ id: "k-1", name: "Ola", admitted: true }, { id: "k-2", name: "Jan", admitted: true },
        { id: "k-3", name: "Ewa", admitted: false }] } };
      page.S.teams = teams || [];
      box.node("#prCancel").hidden = false; box.node("#prGo").setAttribute("data-act", "do-publish");
      const live = page.__get("pdStart")(), button = () => [box.node("#prGo").getAttribute("data-act"), said(box.node("#prGo").innerHTML.replace(/<[^>]+>/g, "")), box.node("#prCancel").hidden], before = button();
      const plain = (h) => nbsp(h).replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&");
      const first = live ? { state: live.state, have: live.have, html: plain(live.frame.innerHTML) } : null;
      const gone = [], node = (s) => box.node("#dlg " + s);
      box.node("#prCols").classList = { add: (c) => gone.push(c), remove() {}, toggle: (c, on) => { if (on) gone.push(c); }, contains: () => false };
      let last = null;
      const realDrop = page.__get("pdDrop");
      page.__set("pdDrop", () => { const l = page.__get("pdLive"); if (l && !last) last = { state: l.state, have: l.have, html: plain(l.frame.innerHTML), button: button() }; realDrop(); });
      const run = page.__get("prGo")(reply);
      page.__get("prSkip")();
      try { page.__get("prShut")(); } catch (_) { /* a tree before the window stayed has no Close to wait for */ }
      await run;
      const top = { title: said(node(".pwc-title h2").textContent), line: node(".pwc-title .pwc-line").style.visibility || "", gone,
        facts: said(node(".pwc-top .facts").innerHTML.replace(/<[^>]+>/g, " ")), strip: said(node(".pwc-strip").innerHTML.replace(/<[^>]+>/g, " ")) };
      return { first, last, before, after: page.__get("pdLive"), top };
    };
    /* Ola has rev 2; Jan reports rev 1; Ewa, not admitted, rev 2; a teammate with no id, and one of Jan's name on another id, rev 2 */
    const reported = [{ id: "t-0123456789abcdef", teammates: [{ id: "k-1", admitted: true, catalog: { rev: 2 } }, { id: "k-2", admitted: true, catalog: { rev: 1 } },
      { id: "k-3", admitted: false, catalog: { rev: 2 } }, { admitted: true, catalog: { rev: 2 } }, { id: "k-9", name: "Jan", admitted: true, catalog: { rev: 2 } }] }];
    const rGood = await press({ rev: 2, edition: "2026-10-30", ec: "press.ec", held: true }, relayFolder, reported);
    const rPending = await press({ rev: 2, edition: "2026-10-30", ec: "press.ec", syncPending: true }, relayFolder, reported);
    const rFailed = await press({ rev: 2, edition: "2026-10-30", ec: "press.ec", syncFailed: true }, relayFolder, reported);
    const rFolder = await press({ rev: 2, edition: "2026-10-30", ec: "press.ec" }, share);
    const rFolderHeard = await press({ rev: 2, edition: "2026-10-30", ec: "press.ec" }, share, reported);
    const counted = (h) => /pwd-bar|class="pwd-big"/.test(h);
    check([rGood, rPending, rFailed].every((x) => x.first && x.first.state === "sending" && !counted(x.first.html) && x.first.html.indexOf(wantEn.sending) >= 0)
          && rPending.last.state === "way" && !counted(rPending.last.html) && rPending.last.html.indexOf(wantEn.way) >= 0
          && rFailed.last.state === "offline" && !counted(rFailed.last.html) && rFailed.last.html.indexOf(wantEn.offline) >= 0
          && rGood.last.state === "held" && rGood.last.have === 1 && /<p class="pwd-big"[^>]*><b>1<\/b><span>of 2 computers has revision 2<\/span>/.test(rGood.last.html)
          && /<i style="width:50\.0%">/.test(rGood.last.html) && /<b>Not yet loaded<\/b> on 1 computer/.test(rGood.last.html)
          && /<li><span>Jan<\/span><\/li>/.test(rGood.last.html) && !/<li><span>Ola/.test(rGood.last.html) && rGood.after === null,
      "pr3j the pane says the revision is on its way from Confirm and counts nothing until the answer; still on its way and could not connect count no computer;"
      + " a good answer counts one of two, Ola's own report of this revision, not Jan's older one, the one not admitted, one with no id or another of Jan's name, and lists Jan: "
      + JSON.stringify([rGood.first, rPending.last && rPending.last.state, rFailed.last && rFailed.last.state, rGood.last && [rGood.last.state, rGood.last.have, rGood.last.html.slice(0, 400)], rGood.after]));
    check([rGood, rPending, rFailed, rFolder].every((x) => x.before[0] === "do-publish" && x.before[2] === false && x.last.button.join() === "cover-close,Close,true")
          && [rGood, rPending, rFailed, rFolder].every((x) => /^<p class="pwd-team">/.test(x.last.html) && !/pd-title|pd-row|pd-fld/.test(x.last.html)),
      "pr3x after the press the pane keeps the team's line and draws no overlay, and once the answer is in the press's button closes the window and Cancel is gone: "
      + JSON.stringify([rGood, rPending, rFailed, rFolder].map((x) => [x.before, x.last.button, x.last.html.slice(0, 90)])));
    check(rFolder.last.state === "written" && !counted(rFolder.last.html) && rFolder.last.html.indexOf(wantEn.folder) >= 0
          && /<p class="pwd-via" data-path="[^"]*" data-leaf="share"/.test(rFolder.last.html)
          && rFolderHeard.last.state === "written" && /<b>1<\/b><span>of 2 computers has revision 2<\/span>/.test(rFolderHeard.last.html)
          && rFolderHeard.last.html.indexOf(wantEn.folder) < 0,
      "pr3k a team on a shared folder: the pane names the folder under the team's line; where its computers report nothing it shows no count and no bar, only that the"
      + " revision is in the folder; where a computer has reported, it is counted as on the servers: " + JSON.stringify([rFolder.last && rFolder.last.html.slice(0, 300), rFolderHeard.last && rFolderHeard.last.html.slice(0, 300)]));
    const tops = [rGood, rFolder, rPending, rFailed].map((x) => x.top);
    check(tops.map((t) => t.title).join("|") === "Revision 2 is published|Revision 2 is published|Revision 2 is being sent.|Revision 2 is saved, not yet sent."
          && tops.every((t, i) => t.line === (i < 2 ? "" : "hidden") && ["ct-after", "ct-quiet"].every((c) => t.gone.includes(c)) && /^Rev rev.2$/.test(t.facts)
            && /went out in rev.2/.test(t.strip) && !/\bgo(es)? out/.test(t.strip)),
      "pr3z after the press the window says what happened: its title, how each computer takes it once it is out, one rev, the strip as the new revision's, and neither the checks nor the note: "
      + JSON.stringify(tops.map((t) => [t.title, t.line, t.gone.join(), t.facts, t.strip.slice(0, 60)])));

    /* THE WINDOW STAYS AFTER THE PRESS until Close: four and a half seconds on, past any hold it ever had, it is still open on its pane,
       and Close, pressed then, closes it. */
    {
      const box = loadPage({ api, uiLang: "en" }), page = box.page;
      page.S.plan = { folder: relayFolder, rev: 1, next: 2, edition: "2026-10-30", fileName: "press.ec", langs: ["en"] };
      page.S.planDesks = { team: { id: "t-0123456789abcdef", sealed: true, roster: [{ id: "k-1", name: "Ola", admitted: true }, { id: "k-2", name: "Jan", admitted: true }] } };
      page.S.teams = reported;
      page.__get("pdStart")();
      let done = false;
      const run = page.__get("prGo")({ rev: 2, edition: "2026-10-30", ec: "press.ec", held: true }).then(() => { done = true; });
      await new Promise((f) => setTimeout(f, 4500));
      const open = !done && page.__get("pdLive") !== null;
      page.__set("prBusy", true);
      page.ACTS["cover-close"]();
      await Promise.race([run, new Promise((f) => setTimeout(f, 2000))]);
      page.__set("prBusy", false);
      check(open && done && page.__get("pdLive") === null,
        "pr3l after the press the window stays open on its pane with no time limit, and Close closes it: " + JSON.stringify({ open, done }));
    }

    /* ONE COMPUTER: "of 1" is singular wherever a count says it, and all of one is the designer's own sentence, with a plain tick; the count of
       those yet to load is bound to the word before it, in each language. */
    {
      const one = (lang, rev) => {
        const box = loadPage({ api, uiLang: lang }), page = box.page;
        if (lang === "pl") box.sandbox.STUDIO_T.set("pl");
        page.S.plan = { folder: relayFolder, rev: 1, next: 2, edition: "2026-10-30", fileName: "press.ec", langs: ["en"] };
        page.S.planDesks = { team: { id: "t-0123456789abcdef", sealed: true, roster: [{ id: "k-1", name: "Ola", admitted: true }] } };
        page.S.teams = [{ id: "t-0123456789abcdef", teammates: [{ id: "k-1", admitted: true, catalog: { rev } }] }];
        return { html: page.__get("pdHtml")({ state: "held", rev: 2 }), field: page.__get("fieldCount")(1, 0) };
      };
      const enYet = one("en", 1), enAll = one("en", 2), plYet = one("pl", 1), plAll = one("pl", 2);
      const sp = (x) => String(x).replace(/\u00a0/g, " ");
      const f = {
        enYet: /<b>0<\/b><span>of 1 computer has revision 2<\/span>/.test(sp(enYet.html)) && /aria-label="0 of 1 computer has it"/.test(sp(enYet.html))
          && /<b>Not yet loaded<\/b> on 1 computer/.test(sp(enYet.html)) && /on\u00a01/.test(enYet.html) && sp(enYet.field) === "0 of 1 computer has it",
        enAll: sp(said(enAll.html)).indexOf("Revision 2 is on the team's only computer.") >= 0,
        tick: /class="pwd-done"/.test(enAll.html) && enAll.html.indexOf(P.__get("I")("accept")) >= 0 && enAll.html.indexOf(P.__get("I")("verified")) < 0,
        plYet: /<b>0<\/b><span>z 1 komputera ma już wydanie 2<\/span>/.test(sp(plYet.html)) && /komputery:\u00a01/.test(plYet.html)
          && sp(plYet.field) === "Komputer z tym wydaniem: 0 z 1",
        plAll: sp(said(plAll.html)).indexOf("Wydanie 2 jest już na jedynym komputerze zespołu.") >= 0,
      };
      check(Object.values(f).every(Boolean), "pr3n a team of one computer: of 1 is singular in the count, the bar's words and the Overview's, all of one is said as the"
        + " designer wrote it with a plain tick, and the count yet to load stays with the word before it, in English and Polish: "
        + JSON.stringify([f, enYet.html.slice(0, 500), plAll.html.slice(0, 300)]));
    }

    /* WHERE IT GOES: the people counted once each, however many computers they have, on the admitted computers; one named and not
       admitted is not counted. Ola on two computers and Jan on one are two people on three computers, in English and in Polish. */
    const WHERE = { en: "2 people, on 3 computers", pl: "2 osoby, komputery: 3" };
    const whereOf = ["en", "pl"].map((lang) => {
      const page = loadPage({ api, uiLang: lang }).page;
      Object.assign(page.S, { open: P.S.open, screen: "project", section: "cards", lang: "en", cover: "publish", plan: Object.assign({}, plan, { folder: relayFolder }),
        planDesks: { team: { id: "t-0123456789abcdef", sealed: true, roster: [{ id: "k-1", name: "Ola", admitted: true }, { id: "k-2", name: "Ola", admitted: true },
          { id: "k-3", name: "Jan", admitted: true }, { id: "k-4", name: "Ewa", admitted: false }] },
          seats: { desks: { "k-1": { person: "p-ola" }, "k-2": { person: "p-ola" }, "k-3": {} } } } });
      const h = page.coverHtml(), big = /<p class="pwd-big"><b>(\d+)<\/b><span>([^<]*)<\/span>/.exec(h) || [];
      return { line: nbsp(big[1] + " " + big[2]), faces: (h.match(/<i class="pf" title="[^"]*">[^<]*<\/i>/g) || []).map((x) => x.replace(/<[^>]+>/g, "")), want: WHERE[lang],
        old: /pwc-dline|pwcCon|class="dm"|Computers on the team: |Komputery w zespole: /.test(h) };
    });
    check(whereOf.every((w) => w.line === w.want && w.faces.join() === "O,J" && !w.old),
      "pr3y Where it goes counts each person once on the admitted computers, a face each, and holds no map and no count of computers in its heading, in English and Polish: " + JSON.stringify(whereOf));

    const bare = (await S.newProject(root, "Bare", [{ code: "en", name: "English" }])).dir;
    const bareOpen = await S.openProject(bare), barePlan = await S.publishPlan(bare);
    check(bareOpen.lint.rows.length === 0 && barePlan.lint.rows.some((r) => r.why === "no cards"),
      "pr3aa a new catalog's emptiness is no finding; CONTROL: the publish plan still says it cannot go out with no replies: "
      + JSON.stringify([bareOpen.lint.rows.map((r) => r.why), barePlan.lint.rows.map((r) => r.why)]));

    const mvDir = (await S.newProject(root, "Moved", [{ code: "en", name: "English" }])).dir;
    const cat = (await S.addTag(mvDir, "shelf", { en: "Moorings" })).tag.id;
    const scOne = (await S.addTag(mvDir, "request", { en: "A late boat" })).tag.id;
    await S.addTag(mvDir, "request", { en: "A lost rope" });
    await S.addCard(mvDir, cat, "First", "Hello.");
    const second = (await S.addCard(mvDir, cat, "Second", "Goodbye.")).card.id;
    await S.moveTag(mvDir, scOne, 1);
    await S.moveCards(mvDir, [second], cat, (await S.openProject(mvDir)).draft.cards[0].id);
    const changed = await S.changesSince(mvDir), mvOpen = await wire(S.openProject(mvDir));
    const Q = loadPage({ api, uiLang: "en" }).page;
    Object.assign(Q.S, { open: mvOpen, chg: Object.assign(JSON.parse(JSON.stringify(changed)), { dir: mvOpen.dir }) });
    const orderRows = Q.__get("prRows")().o.map((r) => [r.t, said(r.run.replace(/<[^>]+>/g, "")), r.e.n]).filter((r) => /order/i.test(r[1]));
    check(orderRows.map((r) => r[0] + ": " + r[1]).sort().join("|") === "Moorings: Order of replies changed|Scenarios: Scenario order changed"
          && orderRows.every((r) => r[2] > 0),
      "pr3ab a moved scenario and a reply moved within its category each have a row of their own, under what they belong to, with its Undo: "
      + JSON.stringify(orderRows));

    /* AN ORDER ROW'S UNDO BESIDE A REPLY'S EDIT puts the order back and leaves the edit. The one entry holding both is made here from two. */
    {
      const two = (await S.newProject(root, "Both", [{ code: "en", name: "English" }])).dir;
      const bCat = (await S.addTag(two, "shelf", { en: "Moorings" })).tag.id;
      const one = (await S.addCard(two, bCat, "First", "Hello.")).card.id;
      const other = (await S.addCard(two, bCat, "Second", "Goodbye.")).card.id;
      await S.saveCard(two, one, { body: { en: "Hello there." } });
      await S.moveCards(two, [other], bCat, one);
      const at = path.join(two, "changes.json"), j = JSON.parse(fs.readFileSync(at, "utf8"));
      const moving = j.list.pop(), edit = j.list.pop();
      j.list.push(Object.assign({}, moving, { cards: edit.cards }));
      fs.writeFileSync(at, JSON.stringify(j));
      const open = await wire(S.openProject(two)), chg = await S.changesSince(two);
      const R = loadPage({ api, uiLang: "en" }).page;
      Object.assign(R.S, { open, chg: Object.assign(JSON.parse(JSON.stringify(chg)), { dir: open.dir }), prList: "o", plan: { dir: two, strip: { groups: [] } } });
      const button = (/<button[^>]*data-act="pr-undo" data-n="\d+"[^>]*>/.exec(R.__get("prListHtml")("")) || [""])[0];
      const undone = await S.undoChange(two, moving.n, "order").catch((e) => ({ error: e.message }));
      const after = (await S.openProject(two)).draft.cards.map((c) => c.body.en), left = (await S.changesSince(two)).list.find((x) => x.n === moving.n);
      check(/data-part="order"/.test(button) && !undone.error && after.join("|") === "Hello there.|Goodbye." && !!left && !left.order && left.cards.length === 1,
        "pr3ai an order row's Undo, where its change also rewrote a reply, puts the order back and keeps the words: "
        + JSON.stringify([button.slice(0, 120), undone.error || null, after, left && [!!left.order, left.cards.length]]));
    }

    const wdDir = (await S.newProject(root, "Words", [{ code: "en", name: "English" }])).dir;
    const wCat = (await S.addTag(wdDir, "shelf", { en: "Moorings" })).tag.id;
    const wSc = (await S.addTag(wdDir, "request", { en: "A late boat" })).tag.id;
    const signOff = (said) => ({ list: [{ name: "SIGN_OFF", about: "closing words", rules: [{ when: [], write: { en: said } }] }] });
    await S.saveVariables(wdDir, signOff("Kind regards"));
    await S.saveVariables(wdDir, signOff("Best wishes"));
    await S.saveTag(wdDir, wSc, { action: { en: "Check the berth" } });
    await S.saveTag(wdDir, wCat, { hue: 2 });
    const wOpen = await wire(S.openProject(wdDir));
    const W = loadPage({ api, uiLang: "en" }).page;
    Object.assign(W.S, { open: wOpen, chg: Object.assign(JSON.parse(JSON.stringify(await S.changesSince(wdDir))), { dir: wOpen.dir }) });
    const all = W.__get("prRows")().o.map((r) => [r.t, r.what, said(r.run.replace(/<\/?(del|ins)>/g, "|").replace(/<[^>]+>/g, ""))]);
    const has = (t, what, text) => all.some((r) => r[0] === t && r[1] === what && r[2].indexOf(text) >= 0);
    check(has("Variables", "{SIGN_OFF}", "|Kind regards||Best wishes|") && !all.some((r) => /list:|\{"/.test(r[2]))
          && has("Scenarios", "comment action", "|Check the berth|") && has("Category", "colour", "|Green|"),
      "pr3ac a changed variable has a row with its name and its words before and after, and a scenario's comment action and a category's"
      + " colour are named and marked: " + JSON.stringify(all));

    const why = loadPage({ api, uiLang: "en" }), Y = why.page;
    Object.assign(Y.S, { open: opened, screen: "project", section: "archive", lang: "en", pair: [],
      arch: { editions: [{ edition: "2026-10-01", rev: 1, counts: { cards: 1 }, notes: "", noNote: true, override: "The tide table follows on Monday." }] } });
    Y.__get("paintArchive")();
    const archived = said(why.node("#main").innerHTML.replace(/<[^>]+>/g, " "));
    Y.S.section = "audit";
    Y.S.audit = { edition: "2026-10-01", rev: 1, all: ["2026-10-01"], revs: { "2026-10-01": 1 }, cards: [], counts: {}, person: { statement: "" },
      catalog: { hash: "h", ok: false }, signature: { present: false }, limits: [], report: { override: "The tide table follows on Monday." } };
    Y.__get("paintAudit")();
    const audited = said(why.node("#main").innerHTML.replace(/<[^>]+>/g, " "));
    check([archived, audited].every((t) => t.indexOf("Published with errors: The tide table follows on Monday.") >= 0),
      "pr3ad the reason written for publishing with errors is read again in Archive and on the Audit page: "
      + JSON.stringify([archived.slice(0, 200), audited.slice(0, 200)]));

    const rtDir = (await S.newProject(root, "Retired", [{ code: "en", name: "English" }])).dir;
    const rtCat = (await S.addTag(rtDir, "shelf", { en: "General" })).tag.id;
    const rtIds = [];
    for (const t of ["One", "Two", "Three"]) rtIds.push((await S.addCard(rtDir, rtCat, t, "Hello " + t + ".")).card.id);
    await S.setPublishFolder(rtDir, path.join(SCRATCH, "rt-share"));
    await S.publishProject(rtDir, { now: "2026-09-01T09:00:00.000Z" });
    await S.retireCards(rtDir, [rtIds[0]]);
    await S.publishProject(rtDir, { now: "2026-09-02T09:00:00.000Z" });
    const rtOpen = await wire(S.openProject(rtDir)), rtArch = await wire(S.archiveTimeline(rtDir));
    const last = rtArch.editions[rtArch.editions.length - 1];
    const rtPage = loadPage({ api, uiLang: "en" }), Rt = rtPage.page;
    Object.assign(Rt.S, { open: rtOpen, screen: "project", section: "archive", lang: "en", pair: [], arch: { editions: [last] } });
    Rt.__get("paintArchive")();
    const rtRow = said(rtPage.node("#main").innerHTML.replace(/<[^>]+>/g, " "));
    Rt.S.section = "audit";
    Rt.S.audit = JSON.parse(JSON.stringify(await S.auditEdition(rtDir, last.edition, null)));
    Rt.__get("paintAudit")();
    const rtAudit = said(rtPage.node("#main").innerHTML.replace(/<[^>]+>/g, " "));
    check(rtOpen.counts.cards === 2 && rtOpen.counts.retired === 1 && last.counts.cards === 2 && last.counts.retired === 1
          && / 2 1 retired /.test(" " + rtRow + " ") && /2 Replies in this revision 1 retired/.test(rtAudit),
      "pr3af a retired reply is not counted among the replies, in the catalog, the Archive or the Audit page, which say it retired: "
      + JSON.stringify([rtOpen.counts, last.counts, rtRow.slice(0, 120), rtAudit.slice(0, 260)]));

    const plain = (h) => said(h.replace(/<[^>]+>/g, " "));
    const oneRev = loadPage({ api, uiLang: "en" }).page;
    Object.assign(oneRev.S, { open: opened, screen: "project", section: "cards", lang: "en", planDesks: null, cover: "publish",
      plan: Object.assign({}, plan, { rev: 0, next: 1, published: null }) });
    const firstHead = oneRev.coverHtml().split('class="pwc-strip')[0];
    const rowText = plain(oneRev.__get("rvRow")({ key: "card:c-0123456789:body.pl", op: "change", scope: "card", lang: "pl", was: "Old", becomes: "New" }));
    why.page.S.section = "audit";
    why.page.__get("paintAudit")();
    const auditText = plain(why.node("#main").innerHTML);
    check(plain(firstHead).indexOf("rev 1") >= 0 && plain(firstHead).indexOf("rev 0") < 0 && !/becomes/.test(firstHead)
          && rowText.indexOf("c-0123456789") < 0 && auditText.indexOf("This file has changed since it was published.") >= 0 && !/recompute/.test(auditText),
      "pr3ag a first publish says rev 1 alone, a row of a file in Review shows no key, and an altered file is said as changed: "
      + JSON.stringify([plain(firstHead), rowText, auditText.slice(0, 80)]));

    /* a refusal: the folder holds another catalog's file under the name this one would take */
    const other = await S.newProject(root, "Other", [{ code: "en", name: "English" }]);
    await S.setPublishFolder(other.dir, share);
    await S.addCard(other.dir, (await S.addTag(other.dir, "shelf", { en: "General", pl: "Ogólne" })).tag.id, "One", "Hello.");
    const oOpen = await wire(S.openProject(other.dir));
    oOpen.project.teams = [{ team: "t-0123456789abcdef" }];
    Object.assign(P.S, { open: oOpen, tabs: [{ dir: other.dir, name: "Other", rev: 0 }] });
    home.doc.absent = new Set(["#override"]);
    ["en", "pl"].forEach((code) => { home.node("#leadNote-" + code).value = ""; });
    await P.ACTS.publish();
    const firstCover = home.node("#dlg").innerHTML;
    /* The refusal is the shell's, stood in: the file name is no longer typed, so a name taken in the folder cannot be asked for. */
    const realPublish = api.publish;
    api.publish = (d, o) => { calls.push(["publish", o]); return Promise.resolve({ error: "the folder refused the file" }); };
    calls.length = 0;
    await P.ACTS["do-publish"]();
    api.publish = realPublish;
    const refused = home.node("#dlg").innerHTML;
    check(calls.length === 1 && P.S.cover === "publish" && /data-err/.test(refused) && P.__get("prBusy") === false
          && JSON.parse(fs.readFileSync(path.join(other.dir, "project.json"), "utf8")).rev !== 1,
      "pr3c CONTROL: a refused publish leaves the press up with the refusal said in it, nothing written, and the button free: "
      + said((/<div class="pw-refuse" data-err>([\s\S]*?)<\/div>/.exec(refused) || [])[1] || ""));
    /* A REFUSED PUBLISH SHOWS NONE OF THE ANIMATION'S SUCCESS: the window has started at Confirm, saying it is sending, and nothing answers it; it is taken
       away whole, the panes are as they were and the refusal's own sentence is said. */
    const savedFolder = P.S.plan.folder, savedDesks = P.S.planDesks;
    const spy = { answered: 0, during: [], after: [] };
    const realAnswer = P.__get("pdAnswer");
    P.__set("pdAnswer", (l, r) => { spy.answered++; return realAnswer(l, r); });
    P.S.plan.folder = relayFolder;
    P.S.planDesks = { team: { id: "t-0123456789abcdef", roster: [{ name: "Ola", admitted: true }] } };
    for (const reply of [{ error: "the folder refused the file" }, { refused: "no", message: "The folder refused the file." }]) {
      api.publish = () => { const l = P.__get("pdLive"); spy.during.push(l ? [l.state, l.have, l.dots] : null); return Promise.resolve(reply); };
      await P.ACTS["do-publish"]();
      spy.after.push([P.__get("pdLive"), P.S.cover, P.__get("prBusy"), /data-err/.test(home.node("#dlg").innerHTML)]);
    }
    api.publish = realPublish; P.__set("pdAnswer", realAnswer); P.S.plan.folder = savedFolder; P.S.planDesks = savedDesks;
    check(spy.answered === 0 && spy.during.length === 2 && spy.during.every((d) => d && d[0] === "sending" && d[1] === 0 && d[2] === true)
          && spy.after.every((a) => a[0] === null && a[1] === "publish" && a[2] === false && a[3] === true),
      "pr3m a refused publish shows none of the animation's success: the window had only started and said it was sending, the press's answer never reached it, and it is gone, with the refusal said in the press: "
      + JSON.stringify([spy.answered, spy.during, spy.after]));
    const ec = fs.readdirSync(share).filter(n => /\.ec$/.test(n));
    check(ec.length === 1,
      "pr3d the share holds the one catalog published, and the refused one wrote nothing beside it: " + ec.join(","));
    /* THE FIRST PUBLISH NAMES THE FILE FROM THE TITLE, and an empty note publishes: no box for the name, none sent, and the
       file in the share under the title's slug; the archive's notes say none was given. */
    calls.length = 0;
    await pressClosed(P);
    const oProj = JSON.parse(fs.readFileSync(path.join(other.dir, "project.json"), "utf8"));
    const oPub = calls.find(c => c[0] === "publish");
    const oNote = (() => { try { return fs.readFileSync(path.join(other.dir, "archive", oProj.edition, "notes.md"), "utf8"); } catch { return ""; } })();
    check(!/id="fileName"/.test(firstCover) && /data-gate="file">[\s\S]*?<span class="mono">other\.ec<\/span>/.test(firstCover)
          && oPub && oPub[1].fileName === undefined && oProj.fileName === "other.ec" && fs.existsSync(path.join(share, "other.ec")),
      "pr3t the first publish names the file from the catalog's title: the press shows other.ec with no box to type in, sends no name, and the share holds other.ec: "
      + JSON.stringify([oProj.fileName, oPub && oPub[1].fileName]));
    check(oPub && oPub[1].notes === undefined && oPub[1].leadNotes === undefined && oProj.rev === 1 && P.S.cover === null
          && /No notes were given/.test(oNote),
      "pr3u with every note box empty the first press publishes rev 1, sending no note, and the archive's notes say none was given: "
      + JSON.stringify([oPub && oPub[1].notes, oProj.rev, P.S.cover, oNote.trim()]));

    /* ---- 4. ASKED NOTHING: the first press publishes, and the foot says nothing of the desks' versions ------------------
       No production desk is older than the first release, so the press neither warns of nor counts desks by version.
       The press is painted from a plan of its own; the shell's publish is a stand-in that records the call and refuses, so
       nothing is written. */
    const pressOf = (src, lang, licence, roster, lint) => {
      const pressed = [];
      const h = loadPage({ api: { publish: (d, o) => { pressed.push(o); return Promise.resolve({ error: "the stand-in publishes nothing" }); } },
        uiLang: lang, source: src });
      if (lang === "pl") h.sandbox.STUDIO_T.set("pl");
      const Q = h.page;
      Object.assign(Q.S, { open: opened, screen: "project", section: "cards", lang: "en", uiLang: lang, cover: "publish",
        plan: Object.assign({}, plan, { licence: licence, lint: Object.assign({}, plan.lint, lint || { errors: 0, rows: [] }) }),
        planDesks: { team: { sealed: true, epoch: 1, leadPrint: "87ad0879ac3e9ff6", roster } } });
      return { h, Q, pressed };
    };
    const ENDED = { status: "active", canPublish: true, org: "Harbour Ltd", seats: 2, devicesEach: 2, updatesUntil: "2026-06-30" };
    const ACTIVE = { status: "active", canPublish: true, org: "Harbour Ltd", seats: 2, devicesEach: 2, updatesUntil: "2027-06-30" };
    const UP = [{ name: "Ola", admitted: true, version: "2.0.0" }];
    /* The foot of the press: from its own div to the press itself, where a line beside the press stands. */
    const footOf = (h) => ((/<div class="foot pwc-foot">([\s\S]*?)<button class="btn solid" data-act="do-publish"/.exec(h) || [])[1] || "");
    const u6a = async (src) => {
      const { h, Q, pressed } = pressOf(src, "en", ENDED, UP);
      await Q.ACTS["do-publish"]();
      return pressed.length === 1 && !/data-older|data-sure/.test(h.node("#dlg").innerHTML);
    };
    const u6b = async (src) => {
      const { Q, pressed } = pressOf(src, "en", ACTIVE, UP);
      const before = Q.coverHtml();
      await Q.ACTS["do-publish"]();
      return pressed.length === 1 && !/data-older/.test(before);
    };
    /* p5c: a member reporting a version before the first release, and two that report none: the press's foot names no
       version, no desk and no count, in English and in Polish, and the first press publishes. The row and the plan carry the
       marks an earlier reader gave such a desk (`below`, the plan's minEngine), so the leg is red where the page still reads them. */
    const p5c = async (src) => {
      const roster = UP.concat([{ name: "Older lamp", admitted: true, version: "1.9.0", below: true },
        { name: "Quiet lamp", admitted: true, version: "" }, { name: "Second quiet", admitted: true, version: "" }]);
      const feet = [];
      let pressed = [];
      for (const lang of ["en", "pl"]) {
        const r = pressOf(src, lang, ACTIVE, roster);
        r.Q.S.planDesks.minEngine = "2.0.0";
        feet.push(said(footOf(r.Q.coverHtml())));
        if (lang === "en") { await r.Q.ACTS["do-publish"](); pressed = r.pressed; }
      }
      return !feet.some((f) => /data-older|Etiuda Desk|Etiudy Desk|1\.9\.0|Older lamp|Quiet lamp|reported|wersji/.test(f)) && pressed.length === 1;
    };
    /* pw1: warnings ask for nothing: no tick on the press, and the first press publishes over them. */
    const pw1 = async (src) => {
      const { Q, pressed } = pressOf(src, "en", ACTIVE, UP, { errors: 0, warnings: 3, rows: [] });
      const h = Q.coverHtml();
      await Q.ACTS["do-publish"]();
      return /3 findings/.test(said(h)) && !/class="cbx|data-act="warn"|role="checkbox"/.test(h) && pressed.length === 1;
    };
    /* pn1: the one note: typed in two languages, it is sent by language and only so; the archive's words are the publish's. */
    const pn1 = async (src) => {
      const { h, Q, pressed } = pressOf(src, "en", ACTIVE, UP);
      h.node("#leadNote-en").value = " The courier hours. ";
      h.node("#leadNote-pl").value = "Kurier o 15:00.";
      await Q.ACTS["do-publish"]();
      const o = pressed[0] || {};
      return pressed.length === 1 && JSON.stringify(o.leadNotes) === JSON.stringify({ en: "The courier hours.", pl: "Kurier o 15:00." })
        && o.notes === undefined && !("fileName" in o && o.fileName !== undefined);
    };
    /* pn2: with every note box empty the first press publishes, and Enter in the empty note box is that press. */
    const pn2 = async (src) => {
      const { Q, pressed } = pressOf(src, "en", ACTIVE, UP);
      await Q.ACTS["do-publish"]();
      return pressed.length === 1 && pressed[0].notes === undefined && pressed[0].leadNotes === undefined;
    };
    /* pf1: the first publish names the file from the title: the plan's suggestion shown as text, no box, no name sent. */
    const pf1 = async (src) => {
      const { Q, pressed } = pressOf(src, "en", ACTIVE, UP);
      Q.S.plan = Object.assign({}, Q.S.plan, { fileName: "press-room.ec", fileFixed: false });
      const h = Q.coverHtml();
      await Q.ACTS["do-publish"]();
      return /data-gate="file">[\s\S]*?<span class="mono">press-room\.ec<\/span>/.test(h) && !/id="fileName"|<input/.test(h)
        && pressed.length === 1 && pressed[0].fileName === undefined;
    };
    check(await u6a(undefined), "u6a a build released after the licence's updates ended publishes at the first press, as any other does,"
      + " and nothing is said: no mark is stamped any more");
    check(await u6b(undefined), "u6b CONTROL: under a licence whose updates cover the build, and no desk below the edition, no line"
      + " stands beside the press and the first press publishes");
    check(await p5c(undefined), "p5c a member on a version before the first release, and members that report none, are not said beside"
      + " the press in English or in Polish, and the first press publishes");
    check(await pw1(undefined), "pw1 warnings ask for nothing: the press counts them, offers no tick, and the first press publishes");
    check(await pn1(undefined), "pn1 one note: typed in English and Polish it goes to the desks by language and, the same words led by"
      + " their codes, to the archive's note");
    check(await pn2(undefined), "pn2 with every note box empty the first press publishes, sending no note");
    check(await pf1(undefined), "pf1 the first publish shows the file name from the title as text, with no box, and sends no name");
    /* u6p: each guard removed from the page's source, or the old ask put back, in a scratch copy, turns its leg red. */
    if (PLANTS_OFF) {
      skip("u6p the plants of pw1, pn1, pn2 and pf1 (plants off)");
    } else {
      const { plantsTree, treeSha, dropPlantsTree } = await import("./plants-tree.mjs");
      const before = treeSha(ROOT), copy = plantsTree(ROOT, "publish-press-u6");
      const reds = [];
      try {
        const cut = async (tag, edit, leg) => {
          const rel = markHolder(copy, "ui/app.js", tag);
          const at = path.join(copy, rel), buf = fs.readFileSync(at), want = crypto.createHash("sha256").update(buf).digest("hex");
          const lines = buf.toString("utf8").split("\n"), mark = "plant:" + tag + " ", n = lines.filter((l) => l.indexOf(mark) >= 0).length;
          fs.writeFileSync(at, lines.map((l) => (l.indexOf(mark) >= 0 ? edit(l) : l)).join("\n"));
          const red = n === 1 && !(await leg({ [rel]: fs.readFileSync(at, "utf8") }));
          fs.writeFileSync(at, buf);
          return red && crypto.createHash("sha256").update(fs.readFileSync(at)).digest("hex") === want;
        };
        /* the warnings' tick put back on the lint gate */
        reds.push(await cut("pw-no-tick", (l) => l.replace(': ""));', ': f.warnings > 0 ? \'<span class="cbx" role="checkbox" data-act="warn"></span>\' : ""));'), pw1));
        /* the note not sent, then an empty note refused */
        reds.push(await cut("pn-one-note", () => '      const sent = undefined;', pn1));
        reds.push(await cut("pn-one-note", (l) => l + " if (!sent) return;", pn2));
        /* the typed name put back */
        reds.push(await cut("pf-title-name", (l) => l.replace("'<span class=\"mono\">' + esc(p.fileName) + \"</span>\"", "'<input class=\"field mono\" id=\"fileName\">'"), pf1));
      } finally { dropPlantsTree(copy, ROOT); }
      reds.push(treeSha(ROOT) === before);
      check(reds.every(Boolean), "u6p the tick put back, the note not sent, an empty note refused and the typed name put back, each in a"
        + " scratch copy put back by its sha256, turn pw1, pn1, pn2 and pf1 red, and this checkout is unchanged: " + JSON.stringify(reds));
    }
  } catch (e) {
    check(false, "the legs stopped after " + asserted + " checks: " + (e && e.stack || e));
  }

  if (!argv.includes("--keep")) dropScratch(SCRATCH, "publish-press");
  const ok = failed === 0 && asserted + skipped === EXPECTED;
  console.log("#counts checks=" + asserted + " skipped=" + skipped + " failed=" + failed + " expected=" + EXPECTED);
  console.log("RESULT: " + (ok ? "ok" : "FAIL") + " checks=" + asserted + " skipped=" + skipped + " failed=" + failed + " expected=" + EXPECTED);
  process.exit(ok ? 0 : 1);
}

main(process.argv.slice(2)).catch((e) => { console.error(e && e.stack || e); process.exit(2); });
