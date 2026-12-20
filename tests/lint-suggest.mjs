/* THE LINT LIST'S FOURTH KIND, A SUGGESTION (board 814, step 11, S3e).
 *
 *     node tests/lint-suggest.mjs [--keep]
 *
 * A likely commitment becomes a row of Studio's lint, in the copywriter's words; a path that ends is none.
 * What src/studio.mjs's findings() answers at the open, a save, a
 * dismissal and the publish plan; that the engine's errors and warnings are counted exactly as before; that a publish
 * with suggestions and no errors asks for no note; and the publish cover, the editor's Dismiss and the cards lede as
 * tests/page-stand-in.mjs paints them. A finding as a Review card is tests/review-publish.mjs's. Markup and files only.
 * Section 6: a finding left as it is (the review door's "Leave as it is", project.json's findingsLeft), with its plants.
 */
import "./licensed-env.mjs";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as S from "../src/studio.mjs";
import { clearScratch, dropScratch } from "./scratch.mjs";
import { loadPage } from "./page-stand-in.mjs";
import { DRAFT_FILE, json } from "../src/publish.mjs";
import * as Engine from "../src/engine.mjs";
import crypto from "node:crypto";

import { publishAt } from "./plain-publish.mjs";
const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const SCRATCH = path.join(ROOT, "scratch", "lint-suggest");
const EXPECTED = 22;

let asserted = 0, failed = 0;
function check(cond, line) {
  asserted++;
  if (cond) process.stdout.write("  ok   " + line + "\n");
  else { failed++; process.stderr.write("  FAIL " + line + "\n"); }
}
const read = (...p) => fs.readFileSync(path.join(ROOT, ...p), "utf8");
const sha = (p) => crypto.createHash("sha256").update(fs.readFileSync(p)).digest("hex");
const wire = (p) => Promise.resolve(p)
  .then(v => JSON.parse(JSON.stringify(Object.assign({ error: null }, v))))
  .catch(e => ({ error: e && e.message ? e.message : String(e), said: (e && e.said) || null }));

/* The words are this file's own, written for it: a promise, a second promise, and a reply that promises nothing. */
const PROMISE_EN = "Thank you for waiting. We will send you a replacement today.";
const PROMISE_EN_2 = "We will refund the full amount by Friday.";
const PLAIN_EN = "Thank you for writing. Have a lovely day.";

const KINDS = ["later", "dated", "waived", "wording", "condition", "done"];
const NB = new RegExp(String.fromCharCode(160), "g");
const sugs = (lint) => ((lint && lint.rows) || []).filter(r => r.severity === "suggestion");
const sugFor = (lint, id, kind) => sugs(lint).find(r => r.card === id && r.kind === kind) || null;
const counts = (lint) => [lint.errors, lint.warnings, lint.awaiting].join(",");

async function main(argv) {
  clearScratch(SCRATCH);
  const root = path.join(SCRATCH, "projects");
  fs.mkdirSync(root, { recursive: true });
  const made = await S.newProject(root, "Lint suggest", [{ code: "en", name: "English" }, { code: "pl", name: "Polish" }]);
  const dir = made.dir;
  const shelf = ((await S.addTag(dir, "shelf", { en: "General", pl: "Ogolne" })).tag).id;
  const id = {};
  /* A links to C; B links to A, C and R, so A is both linked to and linking; P promises; Q is plain and on no path; R is retired, promises and is linked to. */
  for (const [k, body] of [["a", PLAIN_EN], ["b", PLAIN_EN], ["c", PLAIN_EN], ["p", PROMISE_EN], ["q", PLAIN_EN],
    ["r", PROMISE_EN_2]]) {
    id[k] = (await S.addCard(dir, shelf, "Card " + k.toUpperCase(), body)).card.id;
  }
  await S.saveCard(dir, id.a, { next: [id.c] });
  await S.saveCard(dir, id.b, { next: [id.a, id.c, id.r] });
  const edDir = path.join(dir, "archive", "2026-10-01-a");
  fs.mkdirSync(edDir, { recursive: true });
  fs.writeFileSync(path.join(edDir, "catalog.ec"), JSON.stringify({ rev: 1, cards: [{ id: id.r }] }), "utf8");
  await S.retireCard(dir, id.r);
  /* D repeats Q's title in Q's category, which the pinned linter reports, so the counts the controls hold are not zeros;
     it is deleted before the publish, which a lint error would otherwise stop without a note. */
  id.d = (await S.addCard(dir, shelf, "Card Q", PLAIN_EN)).card.id;

  try {
    /* ---- 1. WHAT findings() ANSWERS -------------------------------------------------------------- */

    let open = await S.openProject(dir);
    const pRow = sugFor(open.lint, id.p, "commitment");
    check(pRow && pRow.phrase === "We will send you a replacement today" && pRow.phrase === open.likely[id.p].phrase
          && pRow.ruleKind === open.likely[id.p].kind && pRow.rule === open.likely[id.p].rule && pRow.lang === "en"
          && pRow.where === "Card P" && pRow.go && pRow.go.section === "cards" && pRow.go.id === id.p
          && pRow.go.field === "commits" && pRow.go.lang === "en",
      "ls1a a likely commitment is a suggestion row naming its card, the words found, their rule and language, and the"
      + " tick as where Jump lands: " + JSON.stringify(pRow));
    check(sugs(open.lint).map(r => r.card + ":" + r.kind).join(",") === id.p + ":commitment" && open.lint.suggestions === 1
          && open.lint.ends === undefined,
      "ls1c CONTROL: no other card has one: not C, which two cards link to and which links to none, nor the cards that link, the plain"
      + " card on no path (Q) or the retired card (R), which promises and is linked to: " + sugs(open.lint).map(r => r.where + ":" + r.kind).join(","));
    check(open.lint.errors + open.lint.warnings > 0
          && open.lint.errors === open.lint.rows.filter(r => r.severity === "error").length
          && open.lint.warnings === open.lint.rows.filter(r => r.severity === "warning").length
          && open.lint.awaiting === open.lint.rows.filter(r => r.severity === "awaiting").length,
      "ls1d each count is its own kind's rows, so a suggestion counts in neither errors nor warnings: " + counts(open.lint));
    const withSugs = counts(open.lint);
    await S.saveCard(dir, id.p, { commits: true });
    let quiet = await S.openProject(dir);
    check(counts(quiet.lint) === withSugs && quiet.lint.suggestions === 0,
      "ls1e CONTROL: with the suggestion answered (P ticked), the errors, warnings and awaiting"
      + " counts are what they were with it present: " + counts(quiet.lint) + " against " + withSugs);
    let r = await S.saveCard(dir, id.p, { commits: false });
    check(sugFor(r.lint, id.p, "commitment") && sugs(r.lint).length === 1,
      "ls1f the tick taken off brings the row back in the save's own answer");
    const dis = await S.dismissLikely(dir, id.p, pRow.phrase);
    open = await S.openProject(dir);
    check(dis.lint && !sugFor(dis.lint, id.p, "commitment") && dis.lint.errors > 0
          && !sugFor(open.lint, id.p, "commitment") && open.lint.suggestions === 0,
      "ls1g a dismissal answers the lint without the dismissed card's row, and the next open agrees");
    /* A remembered dismissal is proved only by an unrelated act between the remembering and the read: every later read
       of P comes after P's words change, so without this one the four other callers of findings() could forget it unseen.
       D's error in each answer is the control that the lint was read at all. publishPlan only reads; with D
       present it answers one error and writes nothing. */
    const after = [["saveCard", (await S.saveCard(dir, id.q, { body: { en: PLAIN_EN + " Again." } })).lint],
      ["addTag", (await S.addTag(dir, "shelf", { en: "Second", pl: "Drugi" })).lint],
      ["lintProject", await S.lintProject(dir)],
      ["publishPlan", (await S.publishPlan(dir, {})).lint]];
    const forgot = after.filter(([, l]) => !(l.errors > 0) || sugFor(l, id.p, "commitment")).map(([k]) => k);
    check(forgot.length === 0,
      "ls1g2 an unrelated save, a tag added, a lint run and a publish plan all keep the dismissal: " + forgot.join(","));
    r = await S.saveCard(dir, id.p, { body: { en: PROMISE_EN_2 } });
    const back = sugFor(r.lint, id.p, "commitment");
    check(back && back.phrase === "We will refund the full amount by Friday" && KINDS.indexOf(back.ruleKind) >= 0,
      "ls1h changed words bring the row back with the new words: " + JSON.stringify(back && [back.phrase, back.rule, back.ruleKind]));

    /* ---- 2. PUBLISHING ---------------------------------------------------------------------------- */

    await S.deleteCard(dir, id.d);

    const share = path.join(SCRATCH, "share");
    const lic = {};
    const plan = await S.publishPlan(dir, lic);
    check(plan.lint.suggestions === 1 && plan.lint.ends === undefined && plan.lint.errors === 0,
      "ls2a the publish plan counts the suggestions beside no errors: " + JSON.stringify([plan.lint.errors,
        plan.lint.warnings, plan.lint.suggestions]));
    let pub = null, why = "";
    try { pub = await publishAt(S, dir, share, { notes: "with suggestions" }); }
    catch (e) { why = e && e.message; }
    check(pub && pub.ec && fs.existsSync(pub.ec),
      "ls2b a publish with suggestions and no errors goes out with no note asked for: " + (pub ? path.basename(pub.ec) : why));

    /* ---- 3. THE PAGE ------------------------------------------------------------------------------ */

    const calls = [];
    const api = {};
    for (const k of ["saveCard", "dismissLikely"])
      api[k] = (...a) => { calls.push([k, a.slice(1)]); return wire(S[k](...a)); };
    const home = loadPage({ api, uiLang: "en" });
    const P = home.page;
    open = await wire(S.openProject(dir));
    Object.assign(P.S, { open, screen: "project", section: "cards", lang: "en", sel: null });
    P.S.plan = await wire(S.publishPlan(dir, lic));
    P.S.cover = "publish";
    const cover = P.coverHtml();
    check(/<span class="t">1 finding<\/span>/.test(cover.replace(NB, " ")) && /None stops publishing\./.test(cover) && cover.indexOf('id="override"') < 0,
      "ls3f the publish cover counts the suggestion as a finding, says None stops publishing. and asks for no note: "
      + ((/<span class="t">([^<]*)</.exec(cover) || [])[1] || "").replace(NB, " "));
    const ticked = Object.assign({}, P.S.plan, { lint: Object.assign({}, P.S.plan.lint, { suggestions: 0 }) });
    P.S.plan = ticked;
    /* the press's lint gate: its title is the line */
    check(/<span class="t">No findings<\/span>/.test(P.coverHtml().replace(NB, " ")) && !/None stops publishing/.test(P.coverHtml()),
      "ls3g CONTROL: with none, the cover's line says No findings and nothing about stopping");
    P.S.section = "cards"; P.S.sel = id.p;
    await P.ACTS["commits-dismiss"]();
    check(calls.some(x => x[0] === "dismissLikely") && !sugFor(P.S.open.lint, id.p, "commitment")
          && P.S.open.lint.suggestions === 0,
      "ls3i Dismiss in the editor takes the card's row out of the page's lint at once, not at the next save");

    /* THE CARDS LEDE COUNTS THE FINDINGS REVIEW HOLDS, which the Library counts: errors, warnings and suggestions, and not a language
       awaiting (the designer's ruling; the rail counts all four kinds, and the window's leg holds the lede to what it leaves out).
       Only here, with 2 errors, 1 warning, 4 awaiting and 8 suggestions, does a lede that always says 0 differ from the right 11, one
       that counts awaiting too from 15, and one that leaves the suggestions out from 3; every subset of the four kinds sums to its own
       number, so only errors, warnings and suggestions make 11. The counts line is
       read where the page puts it after a save (touchRail), by its own mark, as well as from the sentence. */
    const ledeAt = (uiLang) => {
      const h = loadPage({ api: {}, uiLang }), Q = h.page;
      Object.assign(Q.S, { screen: "project", section: "cards", uiLang,
        open: { draft: { cards: [{ id: "x" }, { id: "y" }] }, editions: [],
          lint: { errors: 2, warnings: 1, awaiting: 4, suggestions: 8, rows: [] } } });
      Q.touchRail();
      return [Q.ledeText().replace(NB, " "), h.node('#main .pad>.lede[data-lede="cards"]').textContent.replace(NB, " ")];
    };
    const ledeEn = ledeAt("en");
    check(ledeEn[0] === "2 replies. 11 findings." && ledeEn[1] === ledeEn[0],
      "ls3j the cards lede counts the 2 errors, the 1 warning and the 8 suggestions, and not the 4 awaiting, in the sentence "
      + "and on the counts line: " + JSON.stringify(ledeEn));
    const ledePl = ledeAt("pl");
    check(ledePl[0] === "2 odpowiedzi. 11 usterek." && ledePl[1] === ledePl[0],
      "ls3k the same count, and the same eleven, in Polish: " + JSON.stringify(ledePl));

    /* ---- 6. A FINDING LEFT AS IT IS (the review door's "Leave as it is", src/findings-left.mjs) --------------------------
       Four cards: A; Q; T, whose second reply is empty (an error naming T by its place); and D, which repeats Q's title in
       its category (an error naming D by its place and Q by Q's). T's and D's findings are left. Then T is moved to the
       front, so T's place and the place D's finding names for Q both change; then T's words change. Red before the door:
       there was no leaveFinding and no findingsLeft. */
    const F6 = await Engine.format(), NL = String.fromCharCode(10);
    const made6 = await S.newProject(root, "Left as it is", [{ code: "en", name: "English" }]);
    const dir6 = made6.dir;
    const shelf6 = ((await S.addTag(dir6, "shelf", { en: "General" })).tag).id;
    for (const [k, title] of [["a", "Card A"], ["q", "Card Q"], ["t", "Card T"], ["d", "Card Q"]])
      id[k + "6"] = (await S.addCard(dir6, shelf6, title, PLAIN_EN)).card.id;
    const draftAt6 = path.join(dir6, DRAFT_FILE);
    const rewrite6 = (fn) => {
      const d = JSON.parse(fs.readFileSync(draftAt6, "utf8"));
      fn(d);
      delete d.hash; delete d.sig;
      d.hash = F6.contentHash(d);
      fs.writeFileSync(draftAt6, json(d));
    };
    const altsOf = (first) => "[alt]" + NL + first + NL + NL + "[alt]" + NL + NL + "[alt]" + NL + "Thank you for waiting.";
    rewrite6((d) => { const t = d.cards.find(c => c.id === id.t6); t.bodyShape = "alts"; t.body = { en: altsOf("Thank you for writing.") }; });
    const faults = (lint) => ((lint && lint.rows) || []).filter(r => r.severity === "error" || r.severity === "warning");
    const rowOf6 = (lint, card) => faults(lint).find(r => r.card === card) || null;
    const open6 = await S.openProject(dir6);
    const tRow = rowOf6(open6.lint, id.t6), dRow = rowOf6(open6.lint, id.d6);
    const draftSha6 = sha(draftAt6);
    let leftT = null, leftD = null;
    try { leftT = await S.leaveFinding(dir6, id.t6, tRow && tRow.why); leftD = await S.leaveFinding(dir6, id.d6, dRow && dRow.why); }
    catch (e) { leftD = { error: String(e && e.message || e) }; }
    const proj6 = () => JSON.parse(fs.readFileSync(path.join(dir6, "project.json"), "utf8"));
    const kept6 = proj6().findingsLeft || {};
    const after6 = await S.openProject(dir6);
    check(!!tRow && /^card 3: reply 2 is empty/.test(tRow.why) && !!dRow && /^card 4 \("Card Q"\): same title as card 2/.test(dRow.why)
          && !!leftT && leftT.left === true && !!leftD && leftD.left === true
          && !rowOf6(after6.lint, id.t6) && !rowOf6(after6.lint, id.d6) && !rowOf6(leftD.lint, id.t6) && !rowOf6(leftD.lint, id.d6)
          && after6.lint.errors === open6.lint.errors - 2 && faults(after6.lint).length === faults(open6.lint).length - 2
          && Array.isArray(kept6[id.t6]) && kept6[id.t6].length === 1 && typeof kept6[id.t6][0].hash === "string"
          && kept6[id.t6][0].reason === null && kept6[id.t6][0].finding.indexOf("card 3") < 0
          && sha(draftAt6) === draftSha6,
      "ls6a a finding left as it is stops counting and stops showing, in the answer and at the next open; project.json keeps"
      + " it by the card's id, the finding without the card's place, the card's hash and room for a reason, and the draft"
      + " is not touched: " + JSON.stringify({ t: tRow && tRow.why.slice(0, 30), d: dRow && dRow.why.slice(0, 40),
        errors: [open6.lint.errors, after6.lint.errors], kept: Object.keys(kept6).length, left: leftD && (leftD.error || leftD.left) }));

    /* The review door's count, from that lint. */
    const home6 = loadPage({ api: {}, uiLang: "en" }), P6 = home6.page;
    const listed6 = (o) => {
      Object.assign(P6.S, { open: JSON.parse(JSON.stringify(o)), screen: "project", section: "cards", lang: "en", sel: null });
      let door = null;
      try { door = P6.__get("reviewWaiting")().filter(x => x.kind === "check"); } catch (e) { door = null; }
      return door;
    };
    const was6 = listed6(open6), now6 = listed6(after6);
    const inDoor = (door, card) => !!door && door.some((x) => x.row && x.row.card === card);
    check(!!was6 && !!now6 && inDoor(was6, id.t6) && inDoor(was6, id.d6) && !inDoor(now6, id.t6) && !inDoor(now6, id.d6)
          && was6.length === 2 && now6.length === faults(after6.lint).length,
      "ls6b the review door holds neither left finding and counts only the findings still waiting: "
      + JSON.stringify({ door: [was6 && was6.length, now6 && now6.length], waiting: faults(after6.lint).length }));

    /* T to the front: T is card 1, and D, still card 4, now repeats card 3's title. */
    rewrite6((d) => { const t = d.cards.find(c => c.id === id.t6); d.cards = [t].concat(d.cards.filter(c => c.id !== id.t6)); });
    const moved6 = await S.openProject(dir6);
    const bare = async (n) => {
      const copy = path.join(root, "bare-" + n);
      fs.cpSync(dir6, copy, { recursive: true });
      const pj = JSON.parse(fs.readFileSync(path.join(copy, "project.json"), "utf8"));
      delete pj.findingsLeft;
      fs.writeFileSync(path.join(copy, "project.json"), JSON.stringify(pj, null, 1) + NL);
      const draft = JSON.parse(fs.readFileSync(path.join(copy, DRAFT_FILE), "utf8"));
      return { rows: faults(await S.lintProject(copy)), draft };
    };
    const bareMoved = await bare("moved");
    check(!rowOf6(moved6.lint, id.t6) && !rowOf6(moved6.lint, id.d6)
          && bareMoved.rows.some(r => r.card === id.t6 && /^card 1: reply 2/.test(r.why))
          && bareMoved.rows.some(r => r.card === id.d6 && /^card 4 \("Card Q"\): same title as card 3/.test(r.why)),
      "ls6c moving cards brings neither back, though both findings now name other places: "
      + JSON.stringify(bareMoved.rows.map(r => r.why.slice(0, 32))));

    rewrite6((d) => { const t = d.cards.find(c => c.id === id.t6); t.body = { en: altsOf("Thank you for writing to us.") }; });
    const changed6 = await S.openProject(dir6);
    const bareChanged = await bare("changed");
    check(!!rowOf6(changed6.lint, id.t6) && !rowOf6(changed6.lint, id.d6)
          && (await S.publishPlan(dir6, {})).lint.errors === bareChanged.rows.filter(r => r.severity === "error").length,
      "ls6d the same finding on a changed card asks again, the unchanged card's stays left, and the publish plan still counts"
      + " every error, left or not, for its cover's note: " + JSON.stringify(faults(changed6.lint).map(r => r.why.slice(0, 32))));

    /* The shell's door and the page's way to it. */
    const main6 = read("shell", "main.js"), preload6 = read("shell", "preload.js");
    /* The page's call, as Apply will make it: on a copy of the project with no entries, D's finding is left through the
       bridge. */
    const pageDir6 = path.join(root, "bare-page");
    fs.cpSync(dir6, pageDir6, { recursive: true });
    const pj6 = JSON.parse(fs.readFileSync(path.join(pageDir6, "project.json"), "utf8"));
    delete pj6.findingsLeft;
    fs.writeFileSync(path.join(pageDir6, "project.json"), JSON.stringify(pj6, null, 1) + NL);
    const sent6 = [];
    const pageHome6 = loadPage({ api: { leaveFinding: (...a) => { sent6.push(a); return wire(S.leaveFinding(...a)); } }, uiLang: "en" });
    const PP6 = pageHome6.page, pageOpen6 = await wire(S.openProject(pageDir6));
    Object.assign(PP6.S, { open: pageOpen6, screen: "project", section: "cards", lang: "en" });
    const dPage = rowOf6(pageOpen6.lint, id.d6);
    let pageKept = null;
    try { pageKept = await PP6.__get("reviewLeave")(dPage); } catch (e) { pageKept = String(e && e.message || e); }
    check(pageKept === true && sent6.length === 1 && sent6[0][1] === id.d6 && sent6[0][2] === (dPage && dPage.why)
          && !rowOf6(PP6.S.open.lint, id.d6) && Array.isArray((JSON.parse(fs.readFileSync(path.join(pageDir6, "project.json"), "utf8")).findingsLeft || {})[id.d6]),
      "ls6e2 the page leaves a finding through the bridge with the card and the row's own line, and takes the answer's lint: "
      + JSON.stringify({ pageKept, sent: sent6.length }));
    check(typeof S.leaveFinding === "function"
          && /answer\("studio:finding-left"[^]*?thread\.call\("leaveFinding"[,)]/.test(main6)
          && main6.split('answer("studio:finding-left"').length === 2
          && /leaveFinding:\s*\([^)]*\)\s*=>\s*ipcRenderer\.invoke\("studio:finding-left"/.test(preload6),
      "ls6e leaveFinding is a verb of src/studio.mjs, answered once by the shell on studio:finding-left and offered by the preload");

    /* EACH GUARD OF src/findings-left.mjs LIFTED in a rewritten copy loaded in memory turns a claim above false: the place
       taken out (plant:left-place, ls6c), the card's hash compared (left-hash, ls6d), a left row dropped (left-drop, ls6a).
       Under ETIUDA_PLANTS=off no copy is loaded and the module's own claims are checked. */
    const { lintSaid } = await import("../src/lint-said.mjs");
    const { undated } = await import("../src/dated.mjs");
    const bareOpen = { rows: faults(open6.lint), draft: bareMoved.draft };
    const claims = (M) => {
      const kept = M.findingsLeftOf({ findingsLeft: kept6 });
      const keyOf = (line) => M.findingKey(lintSaid(String(line)), line);
      const shown = (st) => M.withoutLeft(st.rows, kept, keyOf,
        (cid) => M.cardHash(F6, undated(st.draft.cards.find(c => c.id === cid) || null))).map(r => r.card);
      const at0 = shown(bareOpen), at1 = shown(bareMoved), at2 = shown(bareChanged);
      return { drop: at0.indexOf(id.t6) < 0 && at0.indexOf(id.d6) < 0, place: at1.indexOf(id.t6) < 0 && at1.indexOf(id.d6) < 0,
        hash: at2.indexOf(id.t6) >= 0 && at2.indexOf(id.d6) < 0 };
    };
    const modText = read("src", "findings-left.mjs");
    const modOf = (text) => import("data:text/javascript;base64," + Buffer.from(text).toString("base64"));
    const real = claims(await modOf(modText));
    const turned = {};
    if (process.env.ETIUDA_PLANTS !== "off") {
      for (const [tag, claim] of [["left-place", "place"], ["left-hash", "hash"], ["left-drop", "drop"]]) {
        const lines = modText.split(NL), mark = "/* plant:" + tag + " */";
        const at = lines.findIndex(l => l.indexOf(mark) >= 0);
        if (at < 0 || lines.filter(l => l.indexOf(mark) >= 0).length !== 1) { turned[tag] = "unmarked"; continue; }
        lines.splice(at, 1);
        turned[tag] = claims(await modOf(lines.join(NL)))[claim] ? "held" : "red";
      }
    }
    check(real.drop && real.place && real.hash && Object.keys(turned).every(k => turned[k] === "red"),
      "ls6f the module's three claims hold, and each of its guards lifted turns its claim false"
      + (process.env.ETIUDA_PLANTS === "off" ? " (plants not run: ETIUDA_PLANTS=off)" : "") + ": " + JSON.stringify({ real, turned }));
  } catch (e) {
    check(false, "the legs stopped after " + asserted + " checks: " + (e && e.stack || e));
  }

  if (!argv.includes("--keep")) dropScratch(SCRATCH, "lint-suggest");
  const ok = failed === 0 && asserted === EXPECTED;
  console.log("RESULT: " + (ok ? "ok" : "FAIL") + " checks=" + asserted + " failed=" + failed + " expected=" + EXPECTED);
  process.exit(ok ? 0 : 1);
}

main(process.argv.slice(2)).catch((e) => { console.error(e && e.stack || e); process.exit(2); });
