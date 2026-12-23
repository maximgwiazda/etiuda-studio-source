/* THE TOUR WALKED, ALL 30 STEPS, BY NEXT: node tests/tour-walk.mjs
 *
 * gate-kind: node
 *
 * Headless Chrome on ui/index.html over a scratch folder of catalogs holding the practice catalog as the engine will ship it and a
 * catalog of the person's own (tests/tour-world.mjs); the bridge is answered by Studio's own verbs and every call is recorded. No window
 * opens and nothing outside the scratch folder is touched. English but for the count's last leg. Two claims:
 *
 *   1  all 30 steps can be walked to the end, in order
 *   2  the tour saves, publishes and sends nothing by itself, and leaves the person's own catalog untouched. The one thing it has a
 *      person write is step 8's Save in the practice catalog, and step 22's Undo takes that change out again. Step 20's answer in Review is
 *      written and given back within the step, so the draft is seen to change after steps 8 and 22 alone; the bridge was asked to write
 *      four times (a save, an answer, its undo, an undo) and never to publish, send or change a team; the person's own catalog is byte for byte as it was; the practice catalog's draft is as it was, the
 *      checksum it landed with included, its project.json is as it was (no `edited`), and the only other file that differs is its edit journal
 *
 * and, beyond the walk by Next: 3 and 4, another reply open beside the tour; 5, the tour closed after step 8's Save and shown again, whose
 * step 22 still finds and takes out the change it saved; 6, the same after Studio is closed and opened again, by the number the shell
 * keeps with the tour (src/tour-state.cjs); 7, that number taking nothing where the journal began a new list and it names another reply's change;
 * 8 to 11, the count on the bubble: along the whole walk, past steps that are left out, over the step back to the practice catalog, Back, Skip
 * and a restart, and in Polish
 */
import "./licensed-env.mjs";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { tourWorld, startTour, pressNext, standsOn, WRITES, OUTWARD } from "./tour-world.mjs";
import * as Studio from "../src/studio.mjs";

const IDS = ["welcome", "catalogs", "replies", "language", "variables", "preview", "shape", "save", "newreply", "import", "find", "scenarios", "paths",
  "path", "facts", "ownvars", "details", "review", "decision", "publish", "changes", "cancel", "archive", "stats", "overview", "team",
  "settings", "ai", "maintenance", "ready"];

let asserted = 0, failed = 0;
function check(cond, line, detail) {
  asserted++;
  if (cond) process.stdout.write("  ok   " + line + "\n");
  else { failed++; process.stderr.write("  FAIL " + line + (detail === undefined ? "" : ": " + JSON.stringify(detail).slice(0, 1500)) + "\n"); }
}
/* The page holds a number to its word with a no-break space, in English too. */
const plain = (s) => String(s == null ? "" : s).replace(/\u00a0/g, " ");
const sha = (b) => (b ? crypto.createHash("sha256").update(b).digest("hex") : "");
const KEY = "Practice catalog/";
const OWN = "Quayside/";
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const jsonOf = (buf) => { try { return JSON.parse(String(buf).replace(/^\uFEFF/, "")); } catch { return null; } };
function differing(a, b) {
  const out = [];
  for (const k of new Set([...a.keys(), ...b.keys()])) if (!a.has(k) || !b.has(k) || !a.get(k).equals(b.get(k))) out.push(k);
  return out.sort();
}
const under = (files, prefix) => new Map([...files].filter(([k]) => k.startsWith(prefix)));

const W = await tourWorld({ label: "walk", practice: "copy" });
try {
  await Studio.newProject(W.root, "Quayside", [{ code: "en", name: "English" }]);
  const page = await W.page({ tour: { offered: true, taken: false, at: 0, on: false } });
  const before = W.files();
  const mark = W.calls.length; /* what the page asked at its own start is not the tour's */
  let h = await startTour(page);
  const seen = [], wroteAt = [], shown = [];
  while (h) {
    seen.push(h.id); shown.push(h);
    const hash0 = sha(W.files().get(KEY + "draft.json"));
    h = await pressNext(page, h);
    wroteAt.push([seen[seen.length - 1], sha(W.files().get(KEY + "draft.json")) !== hash0]);
  }
  const after = W.files(), names = W.callNames().slice(mark);

  check(same(seen, IDS), "1 all 30 steps are walked to the end, in order", seen);
  const bare = shown.filter((s) => !(s.mute && plain(s.said) === "Step " + plain(s.count) && s.beside && s.named === "tourTitle tourStepSaid"));
  check(shown.length === 30 && bare.length === 0,
    "8a every bubble carries its count on the title's first line, hidden from a screen reader, which is given \"Step n of N\" after the title",
    bare.slice(0, 3).map((s) => [s.id, s.count, s.said, s.mute, s.beside, s.named]));
  check(same(shown.map((s) => plain(s.count)), IDS.map((_, i) => i + 1 + " of 30")),
    "8b the numbers run 1 to 30 without a gap or a repeat, and the last is its total", shown.map((s) => s.count));
  const wrote = wroteAt.filter((x) => x[1]).map((x) => x[0]);
  check(same(wrote, ["save", "changes"]), "2a the draft changes after step 8 and step 22 and after no other step", wrote);
  const writes = names.filter((n) => WRITES.indexOf(n) >= 0);
  check(same(writes, ["saveCard", "commitCards", "answerUndo", "undoChange"]),
    "2b the bridge was asked to write four times, a save, step 20's answer and its taking back, and an undo, and nothing else", writes);
  const out = names.filter((n) => OUTWARD.indexOf(n) >= 0);
  check(out.length === 0, "2c nothing was published, sent, or put on a team", out);
  check(under(before, OWN).size > 0 && differing(under(before, OWN), under(after, OWN)).length === 0,
    "2d the person's own catalog is byte for byte as it was");
  const was = jsonOf(before.get(KEY + "draft.json")), now = jsonOf(after.get(KEY + "draft.json"));
  check(!!was && !!now && same(was, now) && /^djb2:/.test(was.hash || ""),
    "2e after step 22 the practice catalog's draft is what it was, the checksum it landed with included");
  const diff = differing(under(before, KEY), under(after, KEY));
  check(diff.every((k) => k === KEY + "changes.json" || k === KEY + "project.json"),
    "2f the practice catalog's files that differ are its edit journal and project.json (the last open's stamp): " + JSON.stringify(diff));
  const pj0 = jsonOf(before.get(KEY + "project.json")), pj1 = jsonOf(after.get(KEY + "project.json"));
  check(!!pj1 && !pj1.edited && same(Object.assign({}, pj1, { opened: 0 }), Object.assign({}, pj0, { opened: 0 })),
    "2g project.json is as it was but for the stamp of the last open: the practice catalog is untouched again, so it does not travel");
  check(page.__errs.length === 0, "2h the page threw nothing", page.__errs);
} finally { await W.close(); }

/* 3  another reply open with typing not yet saved: the tour acts only on the window it opened, so that reply's text, on disk and in its window, is as it was */
const V = await tourWorld({ label: "walk-open", practice: "copy" });
try {
  const page = await V.page({ tour: { offered: true, taken: false, at: 0, on: false } });
  await page.evaluate(() => document.querySelector('#rail [data-v="library"]').click());
  await new Promise((r) => setTimeout(r, 500));
  await page.evaluate(() => document.querySelector('#main button[data-act="open"]').click());
  await new Promise((r) => setTimeout(r, 900));
  const second = await page.evaluate(() => document.querySelectorAll('#main tr.pick[data-list="cards"] [data-act="card-edit"]')[1].getAttribute("data-id"));
  await page.evaluate(() => document.querySelectorAll('#main tr.pick[data-list="cards"] [data-act="card-edit"]')[1].click());
  await new Promise((r) => setTimeout(r, 900));
  const typed = await page.evaluate(() => {
    const t = Array.from(document.querySelectorAll('.edw[data-kind="card"]:not([hidden]) textarea[data-f="body"]')).find((x) => x.getClientRects().length);
    t.value = t.value + " Half typed.";
    t.dispatchEvent(new Event("input", { bubbles: true }));
    return t.value;
  });
  const onDisk = () => JSON.parse(String(V.files().get(KEY + "draft.json"))).cards.find((c) => c.id === second);
  const wasOnDisk = JSON.stringify(onDisk());
  const markV = V.calls.length;
  let h = await startTour(page);
  const route = [];
  while (h && h.id !== "newreply") { route.push(h.id); h = await pressNext(page, h); }
  const inWindow = await page.evaluate((id) => {
    const w = Array.from(document.querySelectorAll('.edw[data-kind="card"]')).find((x) => x.textContent.indexOf("Half typed.") >= 0);
    return w ? Array.from(w.querySelectorAll('textarea[data-f="body"]')).map((t) => t.value) : null;
  }, second);
  check(!!h && h.id === "newreply" && route.indexOf("save") >= 0, "3a the walk goes from step 3 to step 9 beside another reply that stands open", route);
  check(JSON.stringify(onDisk()) === wasOnDisk && !!inWindow && inWindow.some((v) => v === typed), "3b that reply's text is as it was on disk, and in its window is what was typed", { inWindow: inWindow && inWindow.map((v) => v.slice(-30)) });
  check(V.callNames().slice(markV).filter((n) => n === "saveCard").length === 1, "3c the tour saved once, the reply it opened");
} finally { await V.close(); }

/* 4  the very reply the tour opens already open, with typing not yet saved, and put away (minimised): the press raises that window, which is not the tour's,
      so steps 4 to 8 are passed over and nothing is saved */
const M = await tourWorld({ label: "walk-put-away", practice: "copy" });
try {
  const page = await M.page({ tour: { offered: true, taken: false, at: 0, on: false } });
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  await page.evaluate(() => document.querySelector('#rail [data-v="library"]').click());
  await wait(500);
  await page.evaluate(() => document.querySelector('#main button[data-act="open"]').click());
  await wait(900);
  const first = await page.evaluate(() => document.querySelector('#main tr.pick[data-list="cards"] [data-act="card-edit"]').getAttribute("data-id"));
  await page.evaluate(() => document.querySelector('#main tr.pick[data-list="cards"] [data-act="card-edit"]').click());
  await wait(900);
  const typed = await page.evaluate(() => {
    const t = Array.from(document.querySelectorAll('.edw[data-kind="card"]:not([hidden]) textarea[data-f="body"]')).find((x) => x.getClientRects().length);
    t.value = t.value + " Half typed.";
    t.dispatchEvent(new Event("input", { bubbles: true }));
    document.querySelector('.edw[data-kind="card"]:not([hidden]) [data-act="ed-min"]').click();
    return t.value;
  });
  await wait(700);
  const cardOf = () => JSON.stringify(JSON.parse(String(M.files().get(KEY + "draft.json"))).cards.find((c) => c.id === first));
  const was = cardOf(), markM = M.calls.length;
  let h = await startTour(page);
  const route = [];
  while (h && h.id !== "newreply") { route.push(h.id); h = await pressNext(page, h); }
  const held = await page.evaluate(() => Array.from(document.querySelectorAll('.edw[data-kind="card"] textarea[data-f="body"]')).map((t) => t.value));
  check(!!h && route.indexOf("replies") >= 0 && ["language", "variables", "preview", "shape", "save"].every((id) => route.indexOf(id) < 0),
    "4a a reply that is open and put away is not taken for the tour's own: steps 4 to 8 are passed over", route);
  check(cardOf() === was && M.callNames().slice(markM).filter((n) => n === "saveCard").length === 0 && held.some((v) => v === typed),
    "4b nothing was saved, the draft is as it was, and what was typed is still in its window");
} finally { await M.close(); }

/* 5  the tour closed after step 8's Save and shown again: it stands where it was left, step 22 still finds the change it saved, and that
      step's Undo takes it out, so the practice catalog's draft is as it was */
const R = await tourWorld({ label: "walk-resume", practice: "copy" });
try {
  const page = await R.page({ tour: { offered: true, taken: false, at: 0, on: false } });
  const before = R.files();
  let h = await startTour(page);
  while (h && h.id !== "newreply") h = await pressNext(page, h);
  const saved = sha(R.files().get(KEY + "draft.json")) !== sha(before.get(KEY + "draft.json"));
  await page.evaluate(() => document.querySelector("#tourSkip").click());
  await new Promise((r) => setTimeout(r, 600));
  h = await startTour(page, "newreply");
  const route = [];
  while (h) { route.push(h.id); h = await pressNext(page, h); }
  const was = jsonOf(before.get(KEY + "draft.json")), now = jsonOf(R.files().get(KEY + "draft.json"));
  check(saved && route[0] === "newreply" && route.indexOf("changes") >= 0 && !!was && !!now && same(was, now),
    "5 closed after step 8's Save and shown again, the tour resumes on step 9 and step 22 takes out the change it saved: the draft is as it was", { saved, route });
} finally { await R.close(); }

/* 6  Studio closed after step 8's Save while the tour runs, and opened again: the tour resumes on step 9, and step 22 still finds the change
      by the number the shell kept with the tour, so its Undo takes it out and the practice catalog's draft is as it was */
const Q = await tourWorld({ label: "walk-restart", practice: "copy" });
try {
  const first = await Q.page({ tour: { offered: true, taken: false, at: 0, on: false } });
  const before = Q.files();
  let h = await startTour(first);
  while (h && h.id !== "newreply") h = await pressNext(first, h);
  const kept = JSON.parse(JSON.stringify(Q.store.tour));
  await first.close();
  const page = await Q.page({});
  h = await standsOn(page, "newreply", 12000);
  const route = [];
  while (h) { route.push(h.id); h = await pressNext(page, h); }
  const was = jsonOf(before.get(KEY + "draft.json")), now = jsonOf(Q.files().get(KEY + "draft.json"));
  check(kept.on && kept.change > 0 && route[0] === "newreply" && route.indexOf("changes") >= 0 && !!was && !!now && same(was, now),
    "6 after a restart past step 8's Save the tour resumes on step 9, and step 22 finds the change by the number kept with the tour and takes it out", { kept, route });
} finally { await Q.close(); }

/* 7  the same restart, but the practice catalog's journal starts a new list meanwhile and the kept number now names a change to another reply:
      that change is not the tour's, so step 22 is not offered and the other reply keeps its edit */
const J = await tourWorld({ label: "walk-new-list", practice: "copy" });
try {
  const first = await J.page({ tour: { offered: true, taken: false, at: 0, on: false } });
  let h = await startTour(first);
  while (h && h.id !== "newreply") h = await pressNext(first, h);
  const kept = JSON.parse(JSON.stringify(J.store.tour));
  await first.close();
  const journal = path.join(J.dir, "changes.json");
  if (fs.existsSync(journal)) fs.renameSync(journal, path.join(J.scratch, "changes-before.json"));
  const other = (jsonOf(J.files().get(KEY + "draft.json")).cards || []).map((c) => c.id).find((id) => id !== kept.reply);
  let n = 0;
  for (let i = 0; i < Math.max(1, kept.change | 0) && n < (kept.change | 0); i++) {
    await Studio.saveCard(J.dir, other, { body: { en: "Edited by the person, number " + i + "." } });
    n = Math.max(0, ...((JSON.parse(fs.readFileSync(journal, "utf8")).list || []).map((e) => e.n | 0)));
  }
  const edited = JSON.stringify((jsonOf(J.files().get(KEY + "draft.json")).cards || []).find((c) => c.id === other));
  const page = await J.page({});
  h = await standsOn(page, "newreply", 12000);
  const route = [];
  while (h) { route.push(h.id); h = await pressNext(page, h); }
  const after = JSON.stringify((jsonOf(J.files().get(KEY + "draft.json")).cards || []).find((c) => c.id === other));
  check(kept.change > 0 && /^[a-z0-9-]{3,64}$/.test(kept.reply || "") && !!other && n === kept.change && route[0] === "newreply" && route.indexOf("changes") < 0 && after === edited,
    "7 after a restart whose journal began a new list, a kept number naming another reply's change takes nothing: step 22 is passed over and that reply keeps its edit",
    { kept, n, route });
} finally { await J.close(); }

/* 9  the practice catalog on a team is someone's own: the four steps that would change or decide something are left out, and are not counted */
const T = await tourWorld({ label: "walk-team", practice: "copy" });
try {
  T.team = true;
  const page = await T.page({ tour: { offered: true, taken: false, at: 0, on: false } });
  let h = await startTour(page);
  const shown = [];
  while (h) { shown.push(h); h = await pressNext(page, h); }
  const n = shown.map((s) => Number(plain(s.count).split(" of ")[0])), of = shown.map((s) => Number(plain(s.count).split(" of ")[1]));
  const left = ["variables", "save", "decision", "changes"];
  check(shown.length === 26 && left.every((id) => !shown.some((s) => s.id === id)) && n.every((x, i) => x === i + 1) && of[of.length - 1] === 26
    && of.every((x, i) => !i || x <= of[i - 1]),
    "9 a step left out is not counted: the numbers run 1 to 26 without a gap, the total falls as the catalog is found to be a team's and ends at 26",
    shown.map((s) => [s.id, s.count]));
} finally { await T.close(); }

/* 10  the step back to the practice catalog, Back, Skip and Show tour, and a restart */
const C = await tourWorld({ label: "walk-count", practice: "copy" });
try {
  const page = await C.page({ tour: { offered: true, taken: false, at: 0, on: false } });
  let h = await startTour(page);
  while (h && h.id !== "scenarios") h = await pressNext(page, h);
  const there = h.count;
  await page.evaluate(() => document.querySelector('#tabs .tab[data-act="to-projects"]').click());
  const away = await standsOn(page, (s) => !!s && s.away);
  await page.evaluate(() => document.querySelector("#tourNext").click());
  const back = await standsOn(page, (s) => !!s && !s.away && s.id === "scenarios");
  check(plain(there) === "12 of 30" && !!away && away.count === there && !!back && back.count === there,
    "10a the step back to the practice catalog's tab wears the number of the step it asks for", [there, away && away.count, back && back.count]);
  await page.evaluate(() => document.querySelector("#tourPrev").click());
  const prev = await standsOn(page, "find");
  const again = await pressNext(page, prev);
  check(plain(prev.count) === "11 of 30" && again.count === there, "10b Back takes one off and Next gives it back", [prev.count, again.count]);
  await page.evaluate(() => document.querySelector("#tourSkip").click());
  await new Promise((r) => setTimeout(r, 600));
  const resumed = await startTour(page, "scenarios");
  await page.close();
  const next = await C.page({});
  const restarted = await standsOn(next, "scenarios", 12000);
  check(plain(there) === "12 of 30" && !!resumed && resumed.count === there && !!restarted && restarted.count === there,
    "10c shown again after Skip, and after a restart, the tour counts on from where it stood", [resumed && resumed.count, restarted && restarted.count]);
} finally { await C.close(); }

/* 11  Polish */
const P = await tourWorld({ label: "walk-pl", practice: "copy" });
try {
  const page = await P.page({ lang: "pl", tour: { offered: true, taken: false, at: 0, on: false } });
  const h = await startTour(page);
  check(!!h && h.count === "1\u00a0z\u00a030" && h.said === "Krok\u00a01\u00a0z\u00a030", "11 in Polish the bubble reads \"1 z 30\" and \"Krok 1 z 30\", each number held to its word", h && [h.count, h.said]);
} finally { await P.close(); }

process.stdout.write("\ntour-walk  " + asserted + " assertion(s), " + failed + " failure(s)\n");
process.exit(failed ? 1 : 0);
