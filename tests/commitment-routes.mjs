/* A LIKELY COMMITMENT IS ANSWERED THREE WAYS: the stamp on its card, the margin's bubble that F8 walks, and its kind on the Checks
 * page (By kind), where a kind is answered in one press. There is no other list of them and no switch between layouts.
 *
 *     node tests/commitment-routes.mjs
 *
 * The page's own code runs on tests/page-stand-in.mjs against the real verbs and a real project in scratch, as
 * tests/vision-gamma.mjs does: markup, state and files, never layout or motion.
 *   cr1  the Checks table lists no likely commitment, whatever the filter, and offers no per-row Dismiss for one, no
 *        arrangement switch and no promise line; the page has no act for any of them; the code and the word table carry
 *        none of their words or state
 *   cr2  at the open and after each answer (Not from the bubble, Mark from the bubble and its window's Save, a kind's ticked marked, the rest
 *        turned down), the walk's commitments, the kinds' count and lede, and a fresh open of the project name the same
 *        number, and the rail's number is the table's rows plus the kinds' count and equals a fresh open's rail
 *   cr3  every likely commitment stands both on the walk and under its kind
 *   cr4  Not a commitment and Mark as a commitment from the bubble are held by the card window: nothing written before its Save
 * THE PLANTS (tests/plant-copy.mjs pageLine, in memory): each marked line of ui/app.js replaced turns its leg red. Off
 * under ETIUDA_PLANTS=off, each then counted as skipped.
 *
 * Node only, no window.
 */
import "./licensed-env.mjs";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as S from "../src/studio.mjs";
import { clearScratch, dropScratch } from "./scratch.mjs";
import { loadPage } from "./page-stand-in.mjs";
import { pageLine } from "./plant-copy.mjs";
import { uiCode, UI_TABLE } from "./ui-code.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const SCRATCH = path.join(ROOT, "scratch", "commitment-routes");
const EXPECTED = 1 + 5 + 1 + 1 + 8;

let asserted = 0, failed = 0, skipped = 0;
function check(cond, line) {
  asserted++;
  if (cond) process.stdout.write("  ok   " + line + "\n");
  else { failed++; process.stderr.write("  FAIL " + line + "\n"); }
}
function skip(line) { skipped++; process.stdout.write("  SKIP " + line + "\n"); }

const wire = (p) => Promise.resolve(p)
  .then(v => JSON.parse(JSON.stringify(Object.assign({ error: null }, v))))
  .catch(e => ({ error: e && e.message ? e.message : String(e), said: (e && e.said) || null }));
const VERBS = ["moveCards", "undoBulk", "saveCard", "cardHistory", "dismissLikely", "commitCards", "dismissMany", "changesSince", "undoChange"];
const isCommit = (r) => r.severity === "suggestion" && r.kind === "commitment";
const num = (s) => +String(s).replace(/[\s ]/g, "");

/* The words are this file's own: five cards the detector reads as commitments, in three kinds, and one that promises nothing. */
const CARDS = [["d1", "Refund, three days", "The refund leaves us within three days."],
  ["d2", "Refund, reaching the card", "The refund reaches your card within three days of the parcel."],
  ["l1", "Postage back", "I'll refund the postage today."],
  ["d3", "Refund, back the way you paid", "The parcel travels by courier. A refund goes back the way you paid, and the money shows in a few days."],
  ["n1", "Refund, sent", "I've refunded the full amount."],
  ["x1", "Opening hours", "The studio is open from nine to five."]];

let made = 0;
async function project() {
  const root = path.join(SCRATCH, "projects");
  fs.mkdirSync(root, { recursive: true });
  const dir = (await S.newProject(root, "Routes " + (++made), [{ code: "en", name: "English" }, { code: "pl", name: "Polish" }])).dir;
  const shelf = (await S.addTag(dir, "shelf", { en: "Returns", pl: "Zwroty" })).tag.id;
  const id = {};
  for (const [k, title, body] of CARDS) id[k] = (await S.addCard(dir, shelf, title, body)).card.id;
  return { dir, id };
}

/** The Checks page as the person meets it: a fresh page on the project, with `source` standing in for ui/app.js. */
async function pageOn(dir, source) {
  const api = {};
  for (const k of VERBS) api[k] = (...a) => wire(S[k](...a));
  const R = loadPage({ api, uiLang: "en", source });
  R.doc.absent = new Set(["#main .after, #dlg .after"]);
  const P = R.page;
  Object.assign(P.S, { open: await wire(S.openProject(dir)), screen: "project", section: "lint", lfilter: "all", lang: "en", sel: null });
  return { R, P };
}

/* ---- cr1: nothing but the kinds lists them ---- */
const WORDS = ["One list", "Arrange", "By kind", "Show them", "Hide them", "Promise suggestions: {N}", "Replies that read like a promise, to look over."];
async function cr1run(source) {
  const { dir } = await project();
  const { R, P } = await pageOn(dir, source);
  const out = [];
  for (const lf of ["all", "suggestions"]) {
    P.S.lfilter = lf;
    P.paint();
    const h = R.node("#main").innerHTML;
    const table = (/<div class="pane"><table>[\s\S]*<\/table><\/div>/.exec(h) || [""])[0];
    const bad = ["reads like a commitment", 'data-act="lint-dismiss"', 'data-act="lint-as"', 'data-act="lint-sug"', "bk-arrange"]
      .filter((w) => (w === "reads like a commitment" ? table : h).indexOf(w) >= 0);
    if (!/<section class="bk-g/.test(h)) bad.push("no kinds");
    P.S.lintAs = "list";
    P.paint();
    if (R.node("#main").innerHTML !== h) bad.push("a stored lintAs moves the page");
    delete P.S.lintAs;
    out.push(lf + ":" + (bad.join("|") || "clean"));
  }
  const acts = ["lint-as", "lint-sug", "lint-dismiss"].filter((a) => typeof P.ACTS[a] === "function");
  const code = uiCode(ROOT, { except: [UI_TABLE] }), table = fs.readFileSync(path.join(ROOT, UI_TABLE), "utf8");
  const words = WORDS.filter((w) => code.indexOf('T("' + w + '"') >= 0 || table.indexOf('"' + w + '":') >= 0);
  const state = ["lintAs", "lsugOpen"].filter((n) => new RegExp("\\b" + n + "\\b").test(code));
  const ok = out.every((s) => /:clean$/.test(s)) && !acts.length && !words.length && !state.length;
  return { ok, said: JSON.stringify({ out, acts, words, state }) };
}

/* ---- cr2 and cr3: the walk, the kinds and the rail name the same findings ---- */
async function counts(P, R, dir) {
  const walk = P.__get("mgWalk")();
  const walkR = walk.filter((x) => x.r).length;
  P.paintRail();
  const rail = +((/data-v="lint"[^>]*>[^]*?<span class="num">(\d+)<\/span>/.exec(R.node("#rail").innerHTML) || [])[1] || -1);
  const was = { section: P.S.section, sel: P.S.sel };
  Object.assign(P.S, { section: "lint", lfilter: "all", sel: null });
  P.paintMain();
  const h = R.node("#main").innerHTML;
  Object.assign(P.S, was);
  const kinds = [...h.matchAll(/<span class="bk-c">(\d+)<\/span>/g)].reduce((n, m) => n + +m[1], 0);
  const lede = num((/id="bkLede">([\d\s ]+)finding/.exec(h) || [])[1] ?? "-1");
  const table = [...h.matchAll(/<tr data-ctx="finding"[^>]*>([\s\S]*?)<\/tr>/g)].filter((m) => m[1].indexOf("terminus") < 0).length;
  const fresh = await S.openProject(dir), f = fresh.lint;
  const freshR = f.rows.filter(isCommit).length, freshRail = f.errors + f.warnings + (f.awaiting || 0) + (f.suggestions || 0);
  const n = { walk: walkR, kinds, lede, rail, table, freshR, freshRail };
  n.ok = walkR === freshR && kinds === freshR && lede === freshR && rail === freshRail && rail === table + kinds;
  return n;
}
const said = (n) => JSON.stringify(n);

/** A press in the window that shows card `id`, as its own foot's button is pressed. */
async function pressIn(P, act, id) {
  const w = P.__get("edsHere")().win, k = Object.keys(w).find((v) => w[v].id === id);
  await P.ACTS[act]({ getAttribute: () => null, closest: (sel) => (sel === ".edw" && k ? { getAttribute: (a) => (a === "data-wk" ? k : null) } : null) });
}
async function cr2run(source) {
  const { dir, id } = await project();
  const { R, P } = await pageOn(dir, source);
  P.paint();
  const steps = [];
  steps.push(["at the open", await counts(P, R, dir)]);
  /* one by one, from the bubble the walk reaches: Not a commitment, then Mark as a commitment (the card's own stamp) */
  Object.assign(P.S, { section: "cards", sel: id.l1 });
  P.paint();
  await P.ACTS["mg-not"]();
  /* moved: Not a commitment is held by the card window until its Save, as Mark is */
  const heldNot = await counts(P, R, dir);
  await pressIn(P, "ce-save", id.l1);
  steps.push(["after Not from the bubble", await counts(P, R, dir)]);
  Object.assign(P.S, { section: "cards", sel: id.n1 });
  P.paint();
  P.ACTS["mg-mark"]();
  /* moved: the mark from the margin is the card window's, held until that window's Save, as the desk's editor holds its flags */
  await P.flush();
  const heldMark = !!((await S.openProject(dir)).draft.cards.find((c) => c.id === id.n1) || {}).commits;
  await pressIn(P, "ce-save", id.n1);
  await P.flush();
  steps.push(["after Mark from the bubble", await counts(P, R, dir)]);
  /* in bulk, under a kind: the ticked marked, then the rest turned down */
  Object.assign(P.S, { section: "lint", sel: null });
  P.paint();
  const el = (attrs) => ({ getAttribute: (k) => (attrs[k] == null ? null : attrs[k]), setAttribute() {}, classList: { toggle() {}, add() {}, remove() {} } });
  P.ACTS["bk-open"](el({ "data-k": "dated" }));
  P.paintMain();
  P.ACTS["bk-tick"](el({ "data-id": id.d2 }));
  await P.ACTS["bk-mark"]();
  steps.push(["after a kind's ticked are marked", await counts(P, R, dir)]);
  await P.ACTS["bk-none"]();
  steps.push(["after the rest are turned down", await counts(P, R, dir)]);
  const last = steps[steps.length - 1][1];
  return { steps, held: { notWritten: heldNot.freshR === steps[0][1].freshR, markWritten: heldMark,
    notSaved: steps[1][1].freshR === steps[0][1].freshR - 1 },
    ok: steps.every((s) => s[1].ok) && last.freshR === 0 && steps[0][1].freshR === 5 };
}

const heldRight = (r) => r.held.notWritten && !r.held.markWritten && r.held.notSaved;
/* cr2's run read as cr4: held until the window's Save, then written */
async function cr4run(source) {
  const r = await cr2run(source);
  return { ok: heldRight(r), said: said(r.held) };
}

async function cr3run(source) {
  const { dir, id } = await project();
  const { P } = await pageOn(dir, source);
  Object.assign(P.S, { section: "cards", sel: id.x1 });
  P.paint();
  const rows = P.S.open.lint.rows.filter(isCommit);
  const walk = P.__get("mgWalk")(), groups = P.__get("bkGroups")();
  const lost = rows.filter((r) => !walk.some((x) => x.r && x.card === r.card)).map((r) => "walk:" + r.card)
    .concat(rows.filter((r) => !groups.some((g) => g.left.some((x) => x.card === r.card))).map((r) => "kind:" + r.card));
  return { ok: rows.length === 5 && !lost.length, said: JSON.stringify({ rows: rows.length, lost }) };
}

async function main() {
  clearScratch(SCRATCH);
  try {
    const r1 = await cr1run();
    check(r1.ok, "cr1 the Checks table lists no likely commitment under All or Suggestions, with no Dismiss of its own, no arrangement switch"
      + " and no promise line; no act, word or state of theirs is left: " + r1.said);
    const r2 = await cr2run();
    r2.steps.forEach(([what, n], i) => check(n.ok && (i ? true : n.freshR === 5) && (i < r2.steps.length - 1 || n.freshR === 0),
      "cr2" + "abcde"[i] + " " + what + ", the walk, the kinds and the project name the same commitments, and the rail is the table plus"
      + " the kinds: " + said(n)));
    check(heldRight(r2),
      "cr4 Not a commitment and Mark as a commitment from the bubble write nothing until the window's Save, and Save writes the Not: "
      + said(r2.held));
    const r3 = await cr3run();
    check(r3.ok, "cr3 every likely commitment stands on the walk and under its kind: " + r3.said);

    const PLANTS = [
      { mark: "cmr-table", leg: "cr1", run: cr1run, line: "    void 0;" },
      { mark: "cmr-head", leg: "cr1", run: cr1run, line: "      + esc(bkLede(gs)) + \"</p></div>\" + '<button data-act=\"lint-as\" data-v=\"list\">x</button>'" },
      { mark: "cmr-acts", leg: "cr1", run: cr1run, line: "    \"bk-mark\": () => bkAnswer(true), \"lint-dismiss\": () => null," },
      { mark: "cmr-rail", leg: "cr2", run: cr2run, line: "      + railRow(\"lint\", T(\"Checks\"), f.errors + f.warnings + (f.awaiting || 0)," },
      { mark: "cmr-bulk", leg: "cr2", run: cr2run, line: "    } else { if (r.likely) S.open.likely = r.likely; }" },
      { mark: "cmr-walk", leg: "cr3", run: cr3run, line: "    void rows;" },
      { mark: "es-not-held", leg: "cr4", run: cr4run, line: "      void hw;" },
      { mark: "es-not-save", leg: "cr4", run: cr4run, line: "      const ok = true;" },
    ];
    for (const p of PLANTS) {
      if (process.env.ETIUDA_PLANTS === "off") { skip("plant:" + p.mark + " turns " + p.leg + " red (ETIUDA_PLANTS=off)"); continue; }
      const src = pageLine(ROOT, p.mark, p.line);
      let r = null;
      try { r = src ? await p.run(src) : null; } catch (e) { r = { ok: false, said: "threw " + (e && e.message) }; }
      check(!!src && r && !r.ok, "plant:" + p.mark + " turns " + p.leg + " red" + (src ? "" : " (the mark is not on one line)")
        + (r && r.ok ? ": it stayed green" : r ? ": " + String(r.said || said(r.steps.find((x) => !x[1].ok))).slice(0, 240) : ""));
    }
  } finally { dropScratch(SCRATCH, "commitment-routes"); }
  process.stdout.write("#counts checks=" + asserted + " skipped=" + skipped + " failed=" + failed + " expected=" + EXPECTED + "\n");
  process.stdout.write("commitment-routes: " + asserted + " asserted, " + skipped + " skipped, " + failed + " failed\n");
  if (failed || asserted + skipped !== EXPECTED) { process.stderr.write("EXPECTED " + EXPECTED + "\n"); process.exit(1); }
}
main().catch((e) => { process.stderr.write(String((e && e.stack) || e) + "\n"); process.exit(2); });
