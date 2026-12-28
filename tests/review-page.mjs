/* REVIEW, THE ONE PAGE: what the eye and the hand meet, measured in a real layout.
 *
 *     node tests/review-page.mjs
 *
 * The product designer's drawing and the copywriter's words are the oracle; nothing here asks the page whether it agrees with
 * itself. Headless Chrome on ui/index.html and ui/app.js, a stub window.STUDIO, and one catalog made and opened by the real
 * verbs (src/studio.mjs newProject and openProject) into scratch. The inbox, the files' rows and the drafts are the stub's,
 * invented here.
 *   rp1   the Review disc and the rail's row open the page: its heading, its one sentence of how many wait and whose, a heading
 *         a sender
 *   rp2   every waiting file is read whole when the door opens, so each of its rows is a row of the page
 *   rp3   a part of the sentence shows its kind alone, pressed again or Show all everything
 *   rp4   the words of a row stay in view under the pointer, on the dotted ground, light and dark, and so do the sentence's parts
 *   rp5   a row's two answers never stand on its words, at any width
 *   rp6   the page ends above the round buttons at every width, so its last row can be scrolled clear of them
 *   rp7   only the reply in hand is a card: no other row has a border, a ground or a shadow; its paragraphs stand apart
 *   rp8   J, K and the arrows move the hand and are silent in a field; Esc leaves for the section the door was opened from
 *   rp9   A and R write at once: the row says so with Undo, no line stands at the foot, the live line says it, the hand moves on
 *         and the focus stays with it
 *   rp10  a row's Undo takes back that answer alone, of several given in one press too; a heading's takes back its last
 *   rp11  S, Later: the card goes to the page's foot under Left for later, still waiting
 *   rp12  Shift A and Accept all take the group's rows, never one held for checking first
 *   rp13  Ctrl Z takes back the last answer, then the one before
 *   rp14  a key held down moves on and answers once
 *   rp15  each answer calls its own verb in the order pressed, and every press answers while the first write is held
 *   rp16  a refused save brings its row back, saying why in words, said once to the live line
 *   rp49  a change to another part than the text names the part, before the words on a row and over them on the opened card
 *   rp17  a row whose words changed comes first, with who sent it again
 *   rp18  a sender's name opens the file's own table, and its Back returns to the page
 *   rp19  nothing waits, and everything decided with Publish, in the designer's words
 *   rp20  Mend leads to the reply's editor, and closing it leads back to the page
 *   rp21  whose proposal it is, asked on the card only where the file does not say
 *   rp22  the archive question stands over the page at the first Accept that needs it
 *   rp23  refusals of a finding and of a draft, and a numbers warning
 *   rp24  two keepers' copies of one shared card are one row; an answer is to the row as it was shown
 *   rp25  six hundred proposals from five people: a few rows of each drawn, every one counted, a key answered at once
 *   rp26  the page says itself in Polish
 *   rp27  the hand is a row, not a place: rows that come in above it leave it where it was chosen
 *   rp28  Shift A answers nothing among the rows left for later
 *   rp29  a held Enter on an answer's button answers once
 *   rp30  a double click on an answer answers that row alone
 *   rp31  under a resting pointer a row's quick answers move no other row and keep the hand; the fold comes when the pointer leaves
 *   rp32  Undo under the pointer gives the row back where it stands; a key, or the window losing the pointer, lets the page fold
 *   rp33  a proposal that arrives, and a refused answer, move nothing while the pointer is over the list
 *   rp34  a reply brings its new category and scenario: both are answered in one press and taken back by one Undo
 *   rp35  where the category was rejected the reply comes in without it, said in the bubble at its row
 * THE PLANTS (tests/plant-copy.mjs), each in a scratch copy, named below.
 * REVIEW_PAGE_SHOTS=<folder> writes the states light, dark, narrow and in both languages, and adds no check.
 * Not here: whether it reads well, which is the designer's eye; a window leg.
 *
 * Node only, headless Chrome via puppeteer-core, no Electron window.
 */
import "./scrypt-once.mjs";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";
import * as Engine from "../src/engine.mjs";
import * as Flags from "../src/flags.mjs";
import * as Studio from "../src/studio.mjs";
import { ARCHIVE, CATALOG_IN_ARCHIVE, editionsIn } from "../src/publish.mjs";
import { makeKeyFile } from "../src/sign.mjs";
import { clearScratch, dropScratch } from "./scratch.mjs";
import { copyPlants } from "./plant-copy.mjs";

import { publishAt } from "./plain-publish.mjs";
const SELF = fileURLToPath(import.meta.url);
const NL = String.fromCharCode(10);
const HERE = path.dirname(SELF);
const ROOT = path.resolve(HERE, "..");
/* REVIEW_PAGE_HTML=<a copy of ui/index.html beside its scripts> runs the legs on another page, without the plants. */
const HTML_FILE = process.env.REVIEW_PAGE_HTML ? path.resolve(process.env.REVIEW_PAGE_HTML) : path.join(ROOT, "ui", "index.html");
const SCRATCH = path.join(ROOT, "scratch", "review-page");
const ONLY = process.env.REVIEW_PAGE_ONLY || "";
const SHOTS = process.env.REVIEW_PAGE_SHOTS ? path.resolve(process.env.REVIEW_PAGE_SHOTS) : "";
/* Each plant: the leg it turns red, and the marked line's stand-in. */
const PLANTS = [
  { mark: "stk-tint", leg: "rp4", rel: "ui/index.html", line: ".rvw-row[data-act]:not(.hand):hover{background:color-mix(in srgb,var(--mark) 7%,var(--bg));isolation:auto}" },
  { mark: "stk-quick", leg: "rp5", rel: "ui/index.html", line: ".rvw-quick{position:absolute;left:0;top:8px;display:flex;gap:6px;visibility:hidden}" },
  { mark: "stk-foot", leg: "rp6", rel: "ui/index.html", line: ".pad.stk{container:stk / inline-size;padding-bottom:0}" },
  { mark: "stk-one-card", leg: "rp7", rel: "ui/index.html", line: ".rvw-row{background:var(--panel)}.rvw-row.hand{display:block;margin:14px -18px;padding:16px 18px 14px;border:1px solid var(--mark);border-radius:12px;box-shadow:0 14px 34px -18px rgba(15,23,42,.35)}" },
  { mark: "stk-field", leg: "rp8", rel: "ui/app.js", line: "" },
  { mark: "stk-no-line", leg: "rp9", rel: "ui/app.js", line: "    if (S.undo && S.undo.dir === here && (here !== \"\" || S.undo.im)) return S.undo;" },
  { mark: "stk-in-use", leg: "rp48", rel: "ui/app.js", line: "" },
  { mark: "stk-part", leg: "rp49", rel: "ui/app.js", line: "    const part = \"\";" },
  { mark: "stk-held", leg: "rp12", rel: "ui/app.js", line: "    && (y.kind === \"team\" || y.kind === \"import\") && !y.members);" },
  { mark: "stk-guard", leg: "rp14", rel: "ui/app.js", line: "" },
  { mark: "stk-refused", leg: "rp16", rel: "ui/app.js", line: "        + \"\"," },
  { mark: "stk-sent", leg: "rp17", rel: "ui/app.js", line: "    const sent = \"\";" },
  { mark: "stk-back-after-mend", leg: "rp20", rel: "ui/app.js", line: "" },
];
const LEGS = ["rp1", "rp2", "rp3", "rp4", "rp5", "rp6", "rp7", "rp8", "rp9", "rp10", "rp11", "rp12", "rp13", "rp14", "rp15", "rp16", "rp17", "rp18", "rp19", "rp20", "rp21", "rp22", "rp23", "rp24", "rp25", "rp26", "rp27", "rp28", "rp29", "rp30", "rp31", "rp32", "rp33", "rp34", "rp35", "rp36", "rp37", "rp38", "rp39", "rp40", "rp41", "rp42", "rp43", "rp44", "rp45", "rp46", "rp47", "rp48", "rp49"];
/* one a leg, one a plant, the checkout unchanged and rp0 */
const EXPECTED = LEGS.length + PLANTS.length + 1 + 1;

const CHROME_PATHS = [
  process.env.ETIUDA_CHROME,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
].filter(Boolean);
const executablePath = CHROME_PATHS.find((p) => fs.existsSync(p));
if (!executablePath) { process.stderr.write("No Chrome browser found to drive\n"); process.exit(1); }

let checks = 0, fails = 0, skipped = 0;
function skip(line) { skipped++; process.stdout.write("  SKIP  " + line + "\n"); }
function check(ok, line, detail) {
  checks++;
  const id = /^(rp[0-9]+)/.exec(line);
  if (id && typeof said !== "undefined") said.add(id[1]);
  if (ok) process.stdout.write("  ok   " + line + "\n");
  else { fails++; process.stdout.write("  FAIL " + line + (detail ? ": " + JSON.stringify(detail) : "") + "\n"); }
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
/* A WAIT IS FOR A STATE, NEVER FOR A LENGTH OF TIME: each returns the moment its state holds, and past the ceiling throws naming
   what never came, which guard() turns into a FAIL for each leg of its part not yet said. */
const WAIT_MS = 8000;
async function until(page, fn, what, arg) {
  try { await page.waitForFunction(fn, { timeout: WAIT_MS, polling: "raf" }, arg); }
  catch (e) { throw new Error("waited " + WAIT_MS + " ms for " + what); }
}
/** Every host call the page has made has answered (window.__inflight, counted by countCalls) and two frames have been drawn
 *  since, so the paint after the last answer and anything it put off to the next frame have run. */
async function idle(page, what) {
  const ok = await page.evaluate((ms) => new Promise((res) => {
    const end = performance.now() + ms;
    let quiet = 0;
    const f = () => {
      quiet = window.__inflight ? 0 : quiet + 1;
      if (quiet >= 2) res(true); else if (performance.now() > end) res(false); else requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
  }), WAIT_MS);
  if (!ok) throw new Error("waited " + WAIT_MS + " ms for " + (what || "the host calls to answer and the page to paint"));
}
/** Two frames drawn: for an act answered on the page itself while a host call is held on purpose. */
const frames = (page) => page.evaluate(() => new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res))));
/** idle, and the stack at rest besides: no motion of its own running, and no card in flight, let go or leaving. */
async function rest(page, what) {
  await until(page, () => !document.querySelector("#stk .stk-fly, #stk .stk-leave, #stk > .stk-d.stk-out")
    && !document.getAnimations().some((a) => { const t = a.effect && a.effect.target;
      return a.playState === "running" && t && t.closest && t.closest("#stk") && isFinite(a.effect.getComputedTiming().endTime); }),
  what || "the stack to come to rest");
  await idle(page, what);
}
/** Before the page's own scripts: window.STUDIO's calls counted while they are unanswered, in window.__inflight. */
const countCalls = (page) => page.evaluateOnNewDocument(() => {
  const inner = window.STUDIO;
  window.__inflight = 0;
  window.STUDIO = new Proxy(inner, {
    get(t, k) {
      const v = t[k];
      if (typeof v !== "function" || typeof k !== "string" || /^on[A-Z]/.test(k)) return v;
      return function (...a) {
        const r = v.apply(t, a);
        if (!r || typeof r.then !== "function") return r;
        window.__inflight++;
        const done = () => { window.__inflight--; };
        r.then(done, done);
        return r;
      };
    },
  });
});
const wire = (p) => Promise.resolve(p).then((v) => JSON.parse(JSON.stringify(Object.assign({ error: null }, v))));
const wants = (id) => !ONLY || ONLY.split(",").includes(id);
const said = new Set();
/** A part of the run whose page could not be driven fails each of its legs not yet said, rather than ending the run. */
async function guard(ids, fn) {
  try { await fn(); } catch (e) {
    ids.filter((id) => wants(id) && !said.has(id)).forEach((id) => check(false, id + " (threw: " + String(e && e.message || e).split(String.fromCharCode(10))[0].slice(0, 160) + ")"));
  }
}

/* ---- the invented inbox ------------------------------------------------------------------------------------------- */
const LONG = "A lamp bought in December comes back until the end of January, in its box, with the shade wrapped as it"
  + " arrived and the order number inside. ";
function row(i, o) {
  return Object.assign({ key: "r" + i, op: "edit", scope: "card", kind: null, id: "c-" + i, path: "body.en", title: "Row " + i,
    was: "Delivery takes " + i + " days.", becomes: "Delivery takes " + (i + 1) + " days.", decided: false, conflict: false,
    also: [{ field: "shelf", lang: null, text: "Delivery" }] }, o || {});
}
function inbox(nTeam, nImport) {
  const team = Array.from({ length: nTeam }, (_, i) => row(i, i === 0 ? { conflict: true, op: "remove", title: "Changing the bulb" } : {}));
  const imp = Array.from({ length: nImport }, (_, i) => row(100 + i, i === 1 ? { op: "add", title: "Returns after Christmas",
    was: null, becomes: LONG.repeat(14) } : { title: "Imported " + i }));
  /* Each file's rows, and its own one row in the inbox's list. */
  return {
    list: { inbox: "S:\\inbox", proposals: [
      { name: "desk-four.ec", file: "S:\\inbox\\desk-four.ec", ok: true, pending: nTeam, desk: { id: "k-4", name: "Desk four" } },
      { name: "winter.ec", file: "S:\\inbox\\winter.ec", ok: true, pending: nImport, imported: true },
      { name: "done.ec", file: "S:\\inbox\\done.ec", ok: true, pending: 0 }] },
    files: {
      "S:\\inbox\\desk-four.ec": { ok: true, file: "S:\\inbox\\desk-four.ec", name: "desk-four.ec", deskName: "Desk four",
        desk: { id: "k-4", name: "Desk four" }, edition: "2026-11-15T11:42:00.000Z", changes: team, notes: [], proposes: {},
        waiting: {}, pending: nTeam, decidedBefore: 0 },
      "S:\\inbox\\winter.ec": { ok: true, file: "S:\\inbox\\winter.ec", name: "winter.ec", importedFrom: "winter-prices.csv",
        edition: null, changes: imp, notes: [], proposes: {}, waiting: {}, pending: nImport, decidedBefore: 0 },
    },
  };
}

async function boot(browser, data, opened, catalogs, width, lang) {
  const page = await browser.newPage();
  await page.setViewport({ width: width || 1280, height: 800 });
  await page.evaluateOnNewDocument((data, opened, catalogs, lang) => {
    window.__door = data;
    window.__opens = [];
    window.__calls = [];
    window.__answers = {};
    window.__answer = (back) => { const id = "a" + (Object.keys(window.__answers).length + 1); window.__answers[id] = back; return id; };
    const copy = (v) => JSON.parse(JSON.stringify(v));
    const base = {
      host: async () => ({ version: "0.1.0", uiLang: lang || "en", tour: { offered: true, taken: true, at: 0 }, lang: data.lang || "" }),
      projects: async () => ({ root: "C:/studio", projects: catalogs, sample: "" }),
      open: async () => Object.assign(copy(opened), { lint: copy(window.__door.lint) }),
      teams: async () => ({ teams: [{ id: "North quay", projects: [{ id: "harbour", dir: opened.dir, name: "North quay" }], catalogs: ["harbour"], teammates: [] }] }),
      proposals: async (dir) => (window.__realProposals ? window.__realProposals(dir) : copy(window.__door.list)),
      proposalOpen: async (dir, file, l) => {
        window.__opens.push(file);
        if (window.__holdOpen) await window.__holdOpen;
        if (window.__realProposalOpen) return window.__realProposalOpen(dir, file, l);
        const f = window.__door.files[file];
        if (f) return copy(f);
        return { error: null, ok: false, refusal: "Could not reach " + file + ", perhaps because the file or folder was moved, deleted, or on a drive that is not connected.",
          said: { frame: "Could not reach {P}, perhaps because the file or folder was moved, deleted, or on a drive that is not connected.", vars: { P: file } }, file };
      },
      desks: async () => ({ error: null, folder: "S:\\Team", requests: copy(window.__door.requests) }),
      aiDrafts: async () => ({ error: null, drafts: copy(window.__door.drafts) }),
      aiSettings: async () => ({ provider: window.__door.drafts.length ? "stand-in" : "" }),
      /* The answers' calls, each recorded and answered as the real verb would; window.__hold delays a landing, __failDecide
         refuses the call as a whole. Each write names itself (`answer`) and answerUndo puts it back. */
      answerUndo: async (dir, id) => {
        window.__calls.push(["answerUndo", id]);
        if (window.__failUndoAt && (window.__undos = (window.__undos || 0) + 1) === window.__failUndoAt) return { error: "refused here" };
        const back = window.__answers && window.__answers[id];
        if (back) back();
        return { error: null, undone: true, file: null };
      },
      proposalDecide: async (dir, file, decisions, from, note, seen) => {
        const d = {};
        Object.keys(decisions).sort().forEach((k) => { d[k] = decisions[k]; });
        window.__calls.push(["proposalDecide", file, d, from, note]);
        /* each row's fingerprint as the screen showed it; where a leg asks, a row that has moved since waits, as src/review.mjs has it */
        (window.__seen = window.__seen || []).push([file, seen || null]);
        if (window.__hold) await window.__hold;
        if (window.__failDecide || window.__failRow && window.__failRow in d) return { error: null, ok: false, refusal: "refused here", said: null };
        const f = window.__door.files[file];
        if (!f) return { error: null, ok: false, refusal: "Could not reach " + file, said: { frame: "Could not reach {P}, perhaps because the drive or share it is on is not connected. Once it is, try again.", vars: { P: file } } };
        /* a reply accepted takes its new category and scenario with it, as src/review.mjs does */
        const all = Object.assign({}, d);
        Object.keys(d).forEach((k) => { const c = f.changes.find((x) => x.key === k), to = c && c.op === "add" && c.scope === "card" && c.to;
          if (d[k] === "accept" && to) [to.shelf].concat(to.requests || []).forEach((t) => {
            if (f.changes.some((x) => x.key === "tag+:" + t && !x.decided)) all["tag+:" + t] = "accept"; }); });
        const acc = [], rej = [], kept = window.__held && window.__held.key in all ? window.__held : null;
        Object.keys(all).forEach((k) => { const c = f.changes.find((x) => x.key === k);
          if (kept && k === kept.key || window.__leaveRow === k) return;
          if (window.__seenStrict && c && seen && seen[k] !== c.fingerprint) return;
          if (c && !c.decided) { c.decided = true; (all[k] === "accept" ? acc : rej).push(k); } });
        const p = window.__door.list.proposals.find((x) => x.file === file);
        const count = () => { const pending = f.changes.filter((c) => !c.decided).map((c) => c.key); f.pending = pending.length; if (p) p.pending = pending.length; return pending; };
        const pending = count();
        const took = acc.concat(rej);
        /* an answer a row asked, each taking back that row and what it alone brought */
        const answers = {}, brought = took.filter((k) => !(k in d));
        took.filter((k) => k in d).forEach((k, i) => { const mine = [k].concat(i ? [] : brought);
          answers[k] = window.__answer(() => { f.changes.forEach((c) => { if (mine.indexOf(c.key) >= 0) c.decided = false; }); count(); }); });
        return { error: null, ok: true, accepted: acc, rejected: rej, pending, decidedTo: pending.length ? null : "S:\\archive\\x.ec",
          answers, ...(Object.keys(answers).length === 1 ? { answer: Object.values(answers)[0] } : {}), ...(kept ? { held: [kept] } : {}) };
      },
      deskAdmit: async (dir, typed) => {
        window.__calls.push(["deskAdmit", copy(typed)]);
        if (window.__failAdmit) return { error: "The licence is paused, so teammates cannot be admitted for now." };
        if (window.__admitResult) return copy(window.__admitResult);
        const ids = Object.keys(typed), refIds = new Set(Object.keys(window.__deskRefused || {}));
        const ok = ids.filter((id) => !refIds.has(id));
        const refused = ids.filter((id) => refIds.has(id)).map((id) => ({ id, why: window.__deskRefused[id] }));
        window.__door.requests = window.__door.requests.filter((r) => ok.indexOf(r.id) < 0);
        return { error: null, folder: "S:\\Team", requests: copy(window.__door.requests), admitted: ok, refused };
      },
      deskRefuse: async (dir, id) => {
        window.__calls.push(["deskRefuse", id]);
        if (window.__failDeskRefuse) return copy(window.__failDeskRefuse);
        window.__door.requests = window.__door.requests.filter((r) => r.id !== id);
        return { error: null, folder: "S:\\Team", requests: copy(window.__door.requests) };
      },
      leaveFinding: async (dir, id, why, reason) => {
        window.__calls.push(["leaveFinding", id, why, reason]);
        if (window.__leaveResult) return copy(window.__leaveResult);
        const L = window.__door.lint, was = L.rows.slice();
        L.rows = L.rows.filter((r) => !(r.card === id && r.why === why));
        return { error: null, left: true, lint: copy(L), answer: window.__answer(() => { L.rows = was; }) };
      },
      flagKeep: async (dir, id) => {
        window.__calls.push(["flagKeep", id]);
        if (window.__realFlagKeep) return window.__realFlagKeep(dir, id);
        if (window.__flagKeepResult) return copy(window.__flagKeepResult);
        const flags = (window.__door.list && window.__door.list.flags) || [];
        window.__door.list.flags = flags.filter((f) => f.card !== id);
        return { error: null, ok: true, card: id, settled: 1, f: [], answer: window.__answer(() => { window.__door.list.flags = flags; }) };
      },
      aiDraftAccept: async (dir, id, ls, titles, bodies, shelf, requests) => {
        window.__calls.push(["aiDraftAccept", id, ls, titles, bodies, shelf, requests]);
        if (window.__draftAcceptResult) return copy(window.__draftAcceptResult);
        const was = window.__door.drafts;
        window.__door.drafts = was.filter((d) => d.id !== id);
        return { error: null, drafts: copy(window.__door.drafts), made: null, answer: window.__answer(() => { window.__door.drafts = was; }) };
      },
      aiDraftDiscard: async (dir, id) => {
        window.__calls.push(["aiDraftDiscard", id]);
        if (window.__draftDiscardResult) return copy(window.__draftDiscardResult);
        const was = window.__door.drafts;
        window.__door.drafts = was.filter((d) => d.id !== id);
        return { error: null, drafts: copy(window.__door.drafts), discarded: true, answer: window.__answer(() => { window.__door.drafts = was; }) };
      },
      onMaximized: () => {}, onTrayGo: () => {}, onOpenDir: () => {}, onTask: () => {},
      onTeamMoved: () => {}, onRelayLapse: () => {}, onRelaySyncNote: () => {},
    };
    window.STUDIO = new Proxy(base, {
      get(t, k) {
        if (k in t) return t[k];
        if (typeof k !== "string" || k === "then") return undefined;
        return /^on[A-Z]/.test(k) ? () => {} : async () => ({ error: null });
      },
    });
  }, data, opened, catalogs, lang);
  await countCalls(page);
  page.on("pageerror", (e) => { if (process.env.REVIEW_PAGE_DEBUG) process.stderr.write("pageerror " + e.message + "\n"); });
  await page.goto("file:///" + HTML_FILE.replace(/\\/g, "/"), { waitUntil: "load" });
  await page.waitForSelector("#rail a", { timeout: 8000 });
  await page.waitForFunction(() => !document.querySelector(".e-launch-veil"), { timeout: 10000 });
  await page.evaluate(() => document.querySelector('#rail [data-act="home"][data-v="library"]').click());
  await page.waitForSelector('#main [data-act="open"]', { timeout: 8000 });
  await page.evaluate(() => document.querySelector('#main [data-act="open"]').click());
  await page.waitForFunction(() => !!document.querySelector('#rail a[data-v="proposals"]'), { timeout: 8000 });
  await idle(page, "the inbox, the drafts and the requests to land after the open");
  return page;
}
/** The states as they are seen, written only where REVIEW_PAGE_SHOTS names a folder; no check. */
async function shots(browser, d) {
  fs.mkdirSync(SHOTS, { recursive: true });
  let n = 0;
  const little = d.seven;
  const refused = async (pg) => { await pg.evaluate(() => { window.__failDecide = true; }); await pg.keyboard.press("a"); await idle(pg); };
  const answered = async (pg) => { await pg.keyboard.press("a"); await idle(pg); await pg.keyboard.press("r"); await idle(pg); };
  const hovered = async (pg) => { const b = await pg.evaluate(() => document.querySelectorAll("#stkList .rvw-row:not(.hand):not(.done) .rvw-t")[1].getBoundingClientRect().toJSON()); await pg.mouse.move(b.x + 6, b.y + 6); };
  const cases = [["little", little], ["little-answered", little, answered], ["little-hover", little, hovered], ["much", d.many], ["much-answered", d.many, answered],
    ["nothing", d.none], ["refused", little, refused]];
  for (const [name, data, act] of cases) {
    for (const [tag, lang, theme, width] of [["", "en", "light", 1280], ["-dark", "en", "dark", 1280], ["-pl", "pl", "light", 1280], ["-narrow", "en", "light", 620], ["-pl-dark-narrow", "pl", "dark", 620]]) {
      if (tag && !["little", "little-answered", "much", "nothing", "refused"].includes(name)) continue;
      const pg = await boot(browser, data, d.opened, d.catalogs, width, lang);
      await pg.evaluate((t) => document.documentElement.setAttribute("data-theme", t), theme);
      await enter(pg);
      await pg.evaluate(() => document.querySelector("#stkStage").focus());
      if (act) await act(pg);
      await idle(pg);
      await pg.screenshot({ path: path.join(SHOTS, name + tag + ".png") });
      n++;
      await pg.close();
    }
  }
  process.stdout.write("#stills " + n + " files in " + SHOTS + "\n");
}
/** Into Review by the disc (or the rail's row), waiting until the page is drawn. */
async function enter(page, by) {
  await page.evaluate((by) => {
    const el = by === "rail" ? document.querySelector('#rail a[data-v="proposals"]') : document.querySelector("#discReview");
    el.click();
  }, by || "disc");
  await page.waitForFunction(() => !!document.querySelector("#stk") && !!(document.querySelector("#stkLede") || {}).textContent, { timeout: 8000 }).catch(() => {});
  await idle(page, "the page's reads to answer");
}
/** The page as the eye reads it: its rows in order, the one in hand, the sentence and its parts, the headings. */
const look = (page) => page.evaluate(() => {
  /* the copy binds a number to its word with a no-break space; the eye reads a space */
  const flat = (s) => String(s || "").split(String.fromCharCode(160)).join(" ").replace(/\s+/g, " ").trim();
  const bare = (el) => { if (!el) return ""; const c = el.cloneNode(true); c.querySelectorAll(".chip").forEach((x) => x.remove()); return flat(c.textContent); };
  const rows = Array.from(document.querySelectorAll("#stkList .rvw-row")).map((el) => ({
    key: el.getAttribute("data-key"), hand: el.classList.contains("hand"), done: el.classList.contains("done"),
    title: bare(el.querySelector(".ba-t, .rvw-t")), said: flat((el.querySelector(".rvw-said") || {}).textContent),
    undo: !!el.querySelector('[data-act="stk-unanswer"]'), changed: !!el.querySelector('[data-changed="1"]'),
    words: flat((el.querySelector(".ba-words, .rvw-w") || {}).textContent) }));
  const cards = rows.filter((r) => !r.done);
  return { rows, cards, hand: rows.find((r) => r.hand) || null,
    lede: flat((document.querySelector("#stkLede") || {}).textContent), h1: flat((document.querySelector("#stk h1") || {}).textContent),
    parts: Array.from(document.querySelectorAll("#stkLede .rvw-part")).map((b) => ({ k: b.getAttribute("data-k"), text: flat(b.textContent), on: b.classList.contains("on") })),
    heads: Array.from(document.querySelectorAll("#stkList h2")).map((h) => flat(h.textContent)),
    gone: Array.from(document.querySelectorAll("#stkList .rvw-gone")).map((h) => flat(h.textContent)),
    num: (document.querySelector('#rail a[data-v="proposals"] .num') || {}).textContent,
    section: document.querySelector("#rail a.on") ? document.querySelector("#rail a.on").getAttribute("data-v") : "" };
});
const key = (page, k) => page.keyboard.press(k);
/** What the page says of the answers: the line at the foot, the hand's refusal and its "whose" field, the live line, the focus. */
const tray = (page) => page.evaluate(() => {
  const flat = (s) => String(s || "").split(String.fromCharCode(160)).join(" ").replace(/\s+/g, " ").trim();
  const u = document.querySelector("#undo"), hand = document.querySelector("#stkList .rvw-row.hand"), at = document.activeElement;
  return { line: u && !u.hidden ? flat((u.querySelector("span") || {}).textContent) : "",
    ref: flat(((hand && hand.querySelector(".ba-refused")) || {}).textContent),
    froms: hand ? Array.from(hand.querySelectorAll(".stk-from-row")).map((el) => ({ file: flat((el.querySelector(".stk-from-file") || {}).textContent),
      dataFile: el.querySelector(".stk-from").getAttribute("data-file"), val: el.querySelector(".stk-from").value })) : [],
    said: flat((document.querySelector("#said") || {}).textContent),
    inHand: !!(at && at.closest && at.closest("#stkList .rvw-row.hand")), onPage: !!(at && at.closest && at.closest("#stk")) };
});
/** The answers' writes made so far, by verb, in order. */
const callsOf = (page) => page.evaluate(() => window.__calls.filter((c) => c[0] !== "answerUndo"));
const undone = (page) => page.evaluate(() => window.__calls.filter((c) => c[0] === "answerUndo").map((c) => c[1]));
const answer = async (page, k) => { await key(page, k); await idle(page); };
const chord = async (page, mod, k) => { await page.keyboard.down(mod); await page.keyboard.press(k); await page.keyboard.up(mod); };
const click = async (page, sel) => { await page.evaluate((sel) => document.querySelector(sel).click(), sel); await idle(page); };

/** Every row and group heading as it lies: [key, top, height]. */
const lies = (page) => page.evaluate(() => Array.from(document.querySelectorAll("#stkList .rvw-g")).flatMap((g) =>
  Array.from(g.querySelectorAll(":scope > header, :scope > .rvw-row")).map((el) => {
    const b = el.getBoundingClientRect();
    return [el.getAttribute("data-key") || "head:" + g.querySelector("h2").textContent.slice(0, 12), b.top, b.height];
  })));
/** The rows of `was` that no longer lie where they did, and the rows that have come in. */
const movedSince = (was, now) => ({
  moved: was.filter((w) => { const n = now.find((x) => x[0] === w[0]); return !n || Math.abs(n[1] - w[1]) >= 1; }).map((w) => w[0] + " " + w[1] + " > " + ((now.find((x) => x[0] === w[0]) || [])[1])),
  came: now.filter((n) => !was.some((w) => w[0] === n[0])).map((n) => n[0]) });
const still = (m) => !m.moved.length && !m.came.length;
/** The pointer over a row, then on the button `sel` of it, pressed with the mouse as a hand presses it. */
async function press(page, rowKey, sel) {
  const at = async (q) => page.evaluate((k, q) => {
    const row = Array.from(document.querySelectorAll("#stkList .rvw-row")).find((r) => r.getAttribute("data-key") === k);
    const el = row && row.querySelector(q || ".rvw-t, .ba-t");
    return el ? el.getBoundingClientRect().toJSON() : null; }, rowKey, q || "");
  const t = await at("");
  if (t) await page.mouse.move(t.x + 8, t.y + 8);
  const b = await at(sel);
  if (!b) return; /* no such button: the check that follows says what is wrong */
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
  await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
  await idle(page);
}
const leaves = async (page) => { await page.mouse.move(4, 4); await idle(page); };
/** The waiting rows that are not in hand, by key, in the page's order. */
const lower = (page) => page.evaluate(() => Array.from(document.querySelectorAll("#stkList .rvw-row:not(.hand):not(.done)")).map((r) => r.getAttribute("data-key")));
const handKey = (page) => page.evaluate(() => (document.querySelector("#stkList .rvw-row.hand") || { getAttribute: () => null }).getAttribute("data-key"));
const rowOf = (page, k) => page.evaluate((k) => {
  const r = Array.from(document.querySelectorAll("#stkList .rvw-row")).find((x) => x.getAttribute("data-key") === k);
  return r ? { done: r.classList.contains("done"), hand: r.classList.contains("hand"), undo: !!r.querySelector('[data-act="stk-unanswer"]'),
    text: r.textContent.split(String.fromCharCode(160)).join(" ") } : null; }, k);
/** A teammate's file whose new reply needs a category and a scenario the catalog has not. */
function bringing() {
  const tag = (id, kind, title) => ({ key: "tag+:" + id, op: "add", scope: "tag", kind, id, path: null, title, was: null, becomes: title,
    decided: false, conflict: false, also: null, to: { id, kind } });
  const reply = (id, title, to) => ({ key: "card+:" + id, op: "add", scope: "card", kind: "card", id, path: null, title, was: null,
    becomes: title + " words.", decided: false, conflict: false, also: null, to: Object.assign({ id }, to) });
  const changes = [reply("c-x", "Bulb", { shelf: "t-lamps", requests: ["t-bulb"] }), reply("c-y", "Shade", { shelf: "t-lamps" }),
    tag("t-bulb", "request", "a bulb"), tag("t-lamps", "shelf", "Lamps")];
  const file = "S:\\inbox\\desk-four.ec";
  return { list: { inbox: "S:\\inbox", proposals: [{ name: "desk-four.ec", file, ok: true, pending: changes.length, desk: { id: "k-4", name: "Desk four" } }] },
    files: { [file]: { ok: true, file, name: "desk-four.ec", deskName: "Desk four", desk: { id: "k-4", name: "Desk four" },
      edition: "2026-11-15T11:42:00.000Z", changes, notes: [], proposes: {}, waiting: {}, pending: changes.length, decidedBefore: 0 } },
    lint: { errors: 0, warnings: 0, rows: [] }, requests: [], drafts: [] };
}
const rowNamed = (page, title) => page.evaluate((t) => Array.from(document.querySelectorAll("#stkList .rvw-row"))
  .find((r) => (r.querySelector(".rvw-t, .ba-t") || {}).textContent.indexOf(t) === 0).getAttribute("data-key"), title);

/** How much dark or light ink stands in a box of the page: the pixels that differ from the box's own ground. */
async function inkIn(page, clip) {
  const shot = await page.screenshot({ clip, encoding: "base64" });
  return page.evaluate((b64) => new Promise((res) => {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement("canvas"); c.width = img.width; c.height = img.height;
      const g = c.getContext("2d"); g.drawImage(img, 0, 0);
      const d = g.getImageData(0, 0, c.width, c.height).data;
      const dark = getComputedStyle(document.documentElement).colorScheme === "dark" || document.documentElement.getAttribute("data-theme") === "dark";
      let n = 0;
      for (let i = 0; i < d.length; i += 4) {
        const y = 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];
        if (dark ? y > 110 : y < 150) n++;
      }
      res(n);
    };
    img.src = "data:image/png;base64," + b64;
  }), shot);
}
/** The box of an element's own letters, as the eye sees them. */
const lettersOf = (page, sel) => page.evaluate((sel) => {
  const el = document.querySelector(sel), r = document.createRange();
  r.selectNodeContents(el);
  const b = r.getBoundingClientRect();
  return { x: Math.floor(b.left), y: Math.floor(b.top), width: Math.ceil(b.width), height: Math.ceil(Math.min(b.height, el.getBoundingClientRect().height)) };
}, sel);

/* ---- a long inbox -------------------------------------------------------------------------------------------------- */
const FIVE = ["Desk one", "Desk two", "Desk three", "Desk four", "Desk five"];
function longInbox(each) {
  const files = {}, list = [];
  FIVE.forEach((name, f) => {
    const file = "S:\\inbox\\long-" + f + ".ec";
    const changes = Array.from({ length: each }, (_, i) => row(1000 * (f + 1) + i, { title: name + " row " + i, id: "c-" + f + "-" + i }));
    files[file] = { ok: true, file, name: "long-" + f + ".ec", deskName: name, desk: { id: "k-" + f, name }, edition: "2026-11-15T11:42:00.000Z",
      changes, notes: [], proposes: {}, waiting: {}, pending: each, decidedBefore: 0 };
    list.push({ name: "long-" + f + ".ec", file, ok: true, pending: each, desk: { id: "k-" + f, name } });
  });
  return { list: { inbox: "S:\\inbox", proposals: list }, files, lint: { errors: 0, warnings: 0, rows: [] }, requests: [], drafts: [] };
}

async function main() {
  clearScratch(SCRATCH);
  const root = path.join(SCRATCH, "projects");
  fs.mkdirSync(root, { recursive: true });
  const made = await Studio.newProject(root, "Harbour lamps", [{ code: "en", name: "English" }, { code: "pl", name: "Polish" }]);
  const dir = made.dir;
  const shelf = (await Studio.addTag(dir, "shelf", { en: "Delivery", pl: "Dostawa" })).tag.id;
  for (const t of ["Courier costs", "Parcel lockers", "Returns window", "Brass arm", "Opal shade"]) await Studio.addCard(dir, shelf, t, t + " in Poland.");
  const opened = await wire(Studio.openProject(dir));
  const cardIds = (opened.draft && opened.draft.cards ? opened.draft.cards : []).map((c) => c.id);
  const finding = (i) => ({ severity: i % 2 ? "warning" : "error", what: "The Polish text is empty.", where: "", card: cardIds[i % cardIds.length],
    go: null, why: "card " + (i + 1) + ": the Polish text is empty " + i });
  const catalogs = [{ id: "harbour", name: "Harbour lamps", dir, rev: 0, counts: { cards: 5 }, langs: ["en", "pl"],
    changes: 0, checks: 0, opened: "2026-11-15T10:00:00.000Z", edited: "2026-11-15T10:00:00.000Z" }];
  const draft = [{ id: "d-1", job: "new", fields: { title: { en: "A drafted card" }, body: { en: "Gift wrap is free in December." } } }];
  /* Seven things: a teammate's three rows (one held), two imported rows (one long), a draft, a finding. */
  const seven = Object.assign(inbox(3, 2), { lint: { errors: 1, warnings: 0, rows: [finding(0)] }, requests: [], drafts: draft });
  const many = Object.assign(inbox(17, 16), { lint: { errors: 3, warnings: 2, rows: [0, 1, 2, 3, 4].map(finding) }, requests: [], drafts: draft });
  const none = { list: { inbox: "S:\\inbox", proposals: [] }, files: {}, lint: { errors: 0, warnings: 0, rows: [] }, requests: [], drafts: [] };
  const HELD = "Changing the bulb";

  const browser = await puppeteer.launch({ executablePath, headless: true, args: ["--hide-scrollbars", "--no-sandbox", "--allow-file-access-from-files"] });
  let page = null;
  /** A fresh page in Review, the stage focused. */
  const fresh = async (data, lang, width, height) => {
    const pg = await boot(browser, data || seven, opened, catalogs, width, lang);
    if (height) await pg.setViewport({ width: width || 1280, height });
    await enter(pg);
    await pg.evaluate(() => document.querySelector("#stkStage").focus());
    return pg;
  };
  const handTitle = async (pg) => ((await look(pg)).hand || {}).title || "";
  /** One leg on its own page, closed after it. */
  const leg = async (id, fn) => {
    if (!wants(id)) return;
    await guard([id], fn);
    if (page && !page.isClosed()) await page.close();
  };
  try {
    await leg("rp1", async () => {
      page = await boot(browser, seven, opened, catalogs);
      await enter(page, "disc");
      const a = await look(page);
      await click(page, '#rail a[data-v="cards"]');
      const gone = !(await page.$("#stk"));
      await enter(page, "rail");
      const b = await look(page);
      check(a.h1 === "Review" && a.lede === "7 decisions wait: 3 from Desk four, 2 imported from winter-prices.csv, 1 drafted by AI, 1 found by Studio."
        && a.heads.join("|") === "Desk four suggests 3 changes|winter-prices.csv brings a new reply and changes 1|AI drafted a text|Studio found a place to check"
        && gone && b.hand && b.hand.title === HELD && b.section === "proposals",
        "rp1 the Review disc and the rail's row open the page: its heading, one sentence of how many wait and whose, and a heading a sender",
        { h1: a.h1, lede: a.lede, heads: a.heads, gone, hand: b.hand && b.hand.title });
    });
    await leg("rp2", async () => {
      page = await fresh();
      const opens = await page.evaluate(() => window.__opens.slice()), a = await look(page);
      check(opens.indexOf("S:\\inbox\\desk-four.ec") >= 0 && opens.indexOf("S:\\inbox\\winter.ec") >= 0 && opens.indexOf("S:\\inbox\\done.ec") < 0
        && a.cards.length === 7 && a.num === "7", "rp2 every waiting file is read whole when the door opens, a decided one not: 7 rows, 7 on the rail",
        { opens, rows: a.cards.length, num: a.num });
    });
    await leg("rp3", async () => {
      page = await fresh();
      await click(page, '#stkLede [data-k="import"]');
      const on = await look(page);
      await click(page, '#stkLede [data-k="import"]');
      const off = await look(page);
      await click(page, '#stkLede [data-k="check"]');
      await click(page, '#stkLede [data-act="stk-all"]');
      const all = await look(page);
      check(on.cards.length === 2 && on.heads.length === 1 && on.parts.find((p) => p.k === "import").on && off.cards.length === 7
        && !off.parts.some((p) => p.on) && all.cards.length === 7,
        "rp3 a part of the sentence shows its kind alone; pressed again, or Show all, everything", { on: on.heads, off: off.cards.length, all: all.cards.length });
    });
    await leg("rp4", async () => {
      const seen = [];
      for (const theme of ["light", "dark"]) {
        page = await fresh();
        await page.evaluate((t) => document.documentElement.setAttribute("data-theme", t), theme);
        await idle(page);
        /* the second row is out of the hand; its words first at rest, then under the pointer */
        const SEL = "#stkList .rvw-row:not(.hand):not(.done)";
        for (const what of [SEL + " .rvw-t", SEL + " .rvw-w", '#stkLede .rvw-part']) {
          await page.mouse.move(2, 2);
          await idle(page);
          const box = await lettersOf(page, what), was = await inkIn(page, box);
          await page.mouse.move(box.x + 3, box.y + box.height / 2);
          await idle(page);
          const now = await inkIn(page, box);
          seen.push({ theme, what: what.split(" ").pop(), was, now });
        }
        /* the commas between the parts and the full stop after them stand beside buttons, whose ground must not lie on them */
        await page.mouse.move(2, 2);
        await idle(page);
        const marks = await page.evaluate(() => Array.from(document.querySelectorAll("#stkLede .rvw-parts > .dg-hug")).map((el) => {
          const b = el.getBoundingClientRect();
          return { x: Math.floor(b.left), y: Math.floor(b.top), width: Math.ceil(b.width), height: Math.ceil(b.height) };
        }));
        for (const box of marks) seen.push({ theme, what: "mark", ink: await inkIn(page, box) });
        await page.close();
      }
      const words = seen.filter((s) => s.what !== "mark"), marks = seen.filter((s) => s.what === "mark");
      check(words.every((s) => s.was > 20 && s.now > s.was * 0.6) && marks.length === 8 && marks.every((s) => s.ink > 0), /* a full stop in a thin face is a pixel; a covered one none */
        "rp4 the words of a row, and of the sentence's parts with the marks between them, stay in view, under the pointer too, light and dark", seen);
    });
    await leg("rp5", async () => {
      const bad = [];
      let read = 0;
      for (const [width, lang] of [[1400, "en"], [1100, "pl"], [900, "en"], [700, "pl"], [520, "en"]]) {
        page = await fresh(many, lang, width);
        const n = await page.evaluate(() => document.querySelectorAll("#stkList .rvw-row:not(.hand):not(.done)").length);
        for (let i = 0; i < n; i++) {
          const at = await page.evaluate((i) => {
            const r = document.querySelectorAll("#stkList .rvw-row:not(.hand):not(.done)")[i];
            r.scrollIntoView({ block: "center" });
            const b = r.querySelector(".rvw-t").getBoundingClientRect();
            return { x: b.left + 4, y: b.top + 4 };
          }, i);
          await page.mouse.move(at.x, at.y);
          const got = await page.evaluate((i) => {
            const r = document.querySelectorAll("#stkList .rvw-row:not(.hand):not(.done)")[i];
            const q = r.querySelector(".rvw-quick"), shown = getComputedStyle(q).visibility === "visible";
            const keys = Array.from(q.querySelectorAll("button")).map((b) => b.getBoundingClientRect());
            const texts = [];
            [r.querySelector(".rvw-t"), r.querySelector(".rvw-w")].forEach((el) => {
              const g = document.createRange(); g.selectNodeContents(el);
              const box = el.getBoundingClientRect();
              Array.from(g.getClientRects()).forEach((c) => { if (c.top < box.bottom - 1) texts.push(c); });
            });
            const over = keys.some((k) => texts.some((c) => k.left < c.right - 1 && k.right > c.left + 1 && k.top < c.bottom - 1 && k.bottom > c.top + 1));
            const out = keys.some((k) => k.right > r.getBoundingClientRect().right + 1);
            return { shown, keys: keys.length, over, out };
          }, i);
          read++;
          if (!got.shown || !got.keys || got.over || got.out) bad.push(Object.assign({ width, lang, i }, got));
        }
        await page.close();
      }
      check(read > 30 && !bad.length, "rp5 a row's two answers, shown under the pointer, never stand on its words or leave the row, at 1400, 1100, 900, 700 and 520 px in both languages",
        { read, bad: bad.slice(0, 4) });
    });
    await leg("rp6", async () => {
      const got = [];
      for (const [width, height] of [[1600, 900], [1280, 800], [1000, 700], [900, 700], [560, 640]]) {
        page = await fresh(many, "en", width, height);
        got.push(await page.evaluate(() => {
          [document.querySelector("#main"), document.querySelector("#stk")].forEach((el) => { el.scrollTop = el.scrollHeight; });
          const kids = document.querySelectorAll("#stkList .rvw-g");
          const last = kids[kids.length - 1].getBoundingClientRect().bottom;
          const discs = Array.from(document.querySelectorAll(".disc")).map((d) => d.getBoundingClientRect())
            .filter((r) => r.width && r.bottom > innerHeight / 2);
          /* a press for many is never under a round button: it is beside them, or its scroller ends above them */
          const end = Math.min(document.querySelector("#main").getBoundingClientRect().bottom, document.querySelector("#stk").getBoundingClientRect().bottom);
          const many = Array.from(document.querySelectorAll("#stkList .rvw-many"));
          const under = many.filter((b) => { const x = b.getBoundingClientRect(); return discs.some((r) => x.left < r.right && x.right > r.left && end > r.top); }).length;
          const after = many.every((b) => { const x = b.getBoundingClientRect(), h = b.parentNode.querySelector("h2").getBoundingClientRect();
            return x.top >= h.bottom - 4 || (x.left - h.right >= 0 && x.left - h.right <= 20); });
          return { w: innerWidth, last: Math.round(last), top: Math.round(Math.min(...discs.map((r) => r.top))), discs: discs.length, many: many.length, under, after };
        }));
        await page.close();
      }
      check(got.every((g) => g.discs > 0 && g.last <= g.top && g.many > 0 && !g.under && g.after),
        "rp6 the page ends above the round buttons at every width, its last group scrolled clear of them, and a heading's press for many stands after its words, never under them", got);
    });
    await leg("rp7", async () => {
      page = await fresh();
      await answer(page, "a");
      const got = await page.evaluate(() => Array.from(document.querySelectorAll("#stkList .rvw-row")).map((r) => {
        const s = getComputedStyle(r);
        return { hand: r.classList.contains("hand"), edge: s.borderTopWidth !== "0px" || s.borderLeftWidth !== "0px", shadow: s.boxShadow !== "none",
          ground: s.backgroundColor !== "rgba(0, 0, 0, 0)" };
      }));
      const inHand = got.filter((g) => g.hand), rest = got.filter((g) => !g.hand);
      /* A reply's own paragraphs, in its words and beside them. */
      const paras = await page.evaluate(() => {
        const body = document.querySelector("#stkList .rvw-row.hand .ba-body");
        if (!body.querySelector(".ba-side p")) body.insertAdjacentHTML("beforeend", '<div class="ba-side"><p></p></div>');
        return [".ba-words>p", ".ba-side p"].map((q) => { const p = body.querySelector(q), tall = (t) => { p.textContent = t; return p.offsetHeight; };
          return tall("One.\n\nTwo.\n\nThree.") > 2 * tall("One. Two. Three."); });
      });
      check(inHand.length === 1 && inHand[0].edge && inHand[0].ground && inHand[0].shadow && rest.length >= 6 && !rest.some((g) => g.edge || g.ground || g.shadow)
        && paras.every(Boolean),
        "rp7 only the reply in hand is a card: no other row has a border, a ground or a shadow; and its paragraphs stand apart", { inHand, rest: rest.filter((g) => g.edge || g.ground || g.shadow).length, paras });
    });
    await leg("rp8", async () => {
      page = await boot(browser, seven, opened, catalogs);
      await click(page, '#rail a[data-v="cards"]');
      await enter(page);
      const h0 = await handTitle(page);
      const inField = await page.evaluate(() => { const q = document.querySelector("#chrome #q"); if (q) q.focus(); return document.activeElement && document.activeElement.id; });
      /* the keys as the page hears them, dispatched at the bar: typed for real, a letter would be the bar's search */
      await page.evaluate(() => ["ArrowDown", "j", "a"].forEach((k) => document.activeElement.dispatchEvent(new KeyboardEvent("keydown",
        { key: k, bubbles: true, cancelable: true }))));
      await idle(page);
      const h1 = await handTitle(page), wrote = (await callsOf(page)).length;
      await page.evaluate(() => { document.activeElement.blur(); document.querySelector("#stkStage").focus(); });
      await key(page, "j");
      const h2 = await handTitle(page), t = await tray(page);
      await key(page, "ArrowDown"); await key(page, "k");
      const h3 = await handTitle(page);
      await key(page, "Escape");
      await idle(page);
      const l = await look(page);
      check(inField === "q" && h1 === h0 && !wrote && h2 !== h0 && h3 === h2 && t.onPage && l.section === "cards" && !(await page.$("#stk")),
        "rp8 J, K and the arrows move the hand and are silent while focus is in a field; Esc leaves for the section the door was opened from",
        { inField, h0, h1, wrote, h2, h3, section: l.section });
    });
    await leg("rp9", async () => {
      page = await fresh();
      const h0 = await handTitle(page);
      await page.evaluate(() => document.querySelector("#stkList .rvw-row.hand").focus());
      await answer(page, "a");
      const a = await tray(page), la = await look(page);
      await answer(page, "r");
      const b = await tray(page), lb = await look(page);
      const calls = (await callsOf(page)).map((c) => c[0] + ":" + JSON.stringify(c[2]));
      const r0 = la.rows.find((r) => r.title === HELD), r1 = lb.rows.find((r) => r.title === "Row 1");
      /* a click on a row's own button answers that row, and the focus stays on the page */
      await page.evaluate(() => Array.from(document.querySelectorAll("#stkList .rvw-row:not(.hand):not(.done)"))
        .find((r) => /Imported 0/.test(r.textContent)).querySelector('.rvw-quick [data-a="yes"]').click());
      await idle(page);
      const c = await look(page), tc = await tray(page);
      check(h0 === HELD && r0 && r0.done && r0.said === "In the draft" && r0.undo && !a.line && a.said === "Saved to the draft: " + HELD && a.inHand
        && la.hand.title === "Row 1" && /^6 decisions wait: /.test(la.lede) && la.lede.indexOf("In the draft: 1.") > 0
        && r1.done && r1.said === "Rejected" && b.said === "Rejected: Row 1" && !b.line && lb.hand.title === "Row 2" && lb.rows.map((r) => r.title).indexOf(HELD) === 0
        && JSON.stringify(calls) === JSON.stringify(['proposalDecide:{"r0":"accept"}', 'proposalDecide:{"r1":"reject"}'])
        && c.rows.find((r) => r.title === "Imported 0").done && tc.onPage,
        "rp9 A and R write at once: the row stays where it was and says so with Undo, no line at the foot, the live line says it, the hand moves on and the focus with it",
        { h0, a, lede: la.lede, r0, r1, b, calls, focus: tc.onPage });
    });
    await leg("rp10", async () => {
      page = await fresh();
      await answer(page, "a");
      await answer(page, "r");
      await click(page, '#stkList .rvw-row.done [data-act="stk-unanswer"]');
      const one = await look(page), u1 = await undone(page);
      /* several in one press: the import's two rows, then one of them alone */
      await click(page, '#stkList .rvw-many[data-g$="winter.ec"]');
      const all = await look(page);
      await page.evaluate(() => Array.from(document.querySelectorAll("#stkList .rvw-row.done")).find((r) => /Imported 0/.test(r.textContent))
        .querySelector('[data-act="stk-unanswer"]').click());
      await idle(page);
      const two = await look(page), u2 = await undone(page);
      const of = (l, t) => l.rows.find((r) => r.title === t) || {};
      check(!of(one, HELD).done && of(one, "Row 1").done && u1.join() === "a1"
        && of(all, "Imported 0").done && of(all, "Returns after Christmas").done && !of(all, HELD).done
        && !of(two, "Imported 0").done && of(two, "Returns after Christmas").done && of(two, "Row 1").done && u2.length === 2,
        "rp10 a row's Undo takes back that answer alone, and of several given in one press that one only",
        { one: one.rows.filter((r) => r.done).map((r) => r.title), all: all.rows.filter((r) => r.done).map((r) => r.title),
          two: two.rows.filter((r) => r.done).map((r) => r.title), u1, u2 });
      await page.close();
    });
    await leg("rp11", async () => {
      page = await fresh();
      await answer(page, "s");
      const l = await look(page), t = await tray(page), calls = await callsOf(page);
      check(l.hand.title === "Row 1" && /^7 decisions wait: /.test(l.lede) && !calls.length && l.heads[l.heads.length - 1] === "Left for later"
        && l.cards[l.cards.length - 1].title === HELD && t.said === "Moved to the end: " + HELD + ". Waiting: 7.",
        "rp11 S puts the card in hand at the page's foot under Left for later, still waiting; nothing is written",
        { hand: l.hand.title, lede: l.lede, heads: l.heads, last: l.cards[l.cards.length - 1].title, said: t.said });
    });
    await leg("rp12", async () => {
      page = await fresh(many);
      const before = await page.evaluate(() => ((document.querySelector("#stkList .rvw-many") || {}).textContent || "").split(String.fromCharCode(160)).join(" "));
      await chord(page, "Shift", "A");
      await idle(page);
      const c = await callsOf(page), l = await look(page), one = c.length;
      const keys = Object.assign({}, ...c.map((x) => x[2]));
      /* and the button of the next group */
      await click(page, "#stkList .rvw-many");
      const c2 = await callsOf(page);
      check(before.indexOf("Accept 16, leave 1 to check") >= 0 && Object.keys(keys).length === 16 && !keys.r0 && one === 1 && c2.length > one
        && !c2.some((x) => x[2] && x[2].r0) && l.hand && l.rows.some((r) => r.title === HELD && !r.done),
        "rp12 Shift A and Accept all take the group's rows in one write, never one held for checking first", { before, took: Object.keys(keys).length, held: !!keys.r0, calls: c2.length, hand: l.hand && l.hand.title, rows: l.rows.slice(0, 3) });
    });
    await leg("rp13", async () => {
      page = await fresh();
      await answer(page, "a");
      await answer(page, "r");
      await chord(page, "Control", "z");
      await idle(page);
      const one = await tray(page), h1 = await handTitle(page);
      await chord(page, "Control", "z");
      await idle(page);
      const two = await tray(page), l = await look(page), u = await undone(page);
      check(one.said === "Undone: Row 1" && h1 === "Row 1" && two.said === "Undone: " + HELD && l.hand.title === HELD
        && /^7 decisions wait: /.test(l.lede) && u.join() === "a2,a1" && two.onPage,
        "rp13 Ctrl Z takes back the last answer, then the one before, each write undone and its row back in hand", { one: one.said, h1, two: two.said, u });
    });
    await leg("rp14", async () => {
      page = await fresh(many);
      await page.evaluate(() => {
        const send = (repeat) => document.querySelector("#stkStage").dispatchEvent(new KeyboardEvent("keydown", { key: "a", repeat, bubbles: true, cancelable: true }));
        send(false); send(true); send(true);
      });
      await idle(page);
      const one = (await callsOf(page)).length;
      await answer(page, "a");
      const two = (await callsOf(page)).length;
      check(one === 1 && two === 2, "rp14 a key held down answers once; pressed again, it answers again", { one, two });
    });
    await leg("rp15", async () => {
      page = await fresh();
      await key(page, "j");
      await page.evaluate(() => { window.__hold = new Promise((r) => { window.__release = r; }); });
      for (const k of ["a", "r", "a", "r", "a", "r"]) await key(page, k);
      await frames(page);
      const held = await look(page);
      await page.evaluate(() => { window.__hold = null; window.__release(); });
      await sleep(100); await idle(page);
      const calls = (await callsOf(page)).map((c) => JSON.stringify(c));
      const want = [
        ["proposalDecide", "S:\\inbox\\desk-four.ec", { r1: "accept" }, "Desk four", null],
        ["proposalDecide", "S:\\inbox\\desk-four.ec", { r2: "reject" }, "Desk four", null],
        ["proposalDecide", "S:\\inbox\\winter.ec", { r100: "accept" }, "winter-prices.csv", null],
        ["proposalDecide", "S:\\inbox\\winter.ec", { r101: "reject" }, "winter-prices.csv", null],
        ["aiDraftAccept", "d-1", ["en", "pl"], ["A drafted card", ""], ["Gift wrap is free in December.", ""], "", []],
        ["leaveFinding", cardIds[0], "card 1: the Polish text is empty 0", null],
      ].map((c) => JSON.stringify(c));
      check(held.cards.length === 1 && JSON.stringify(calls) === JSON.stringify(want),
        "rp15 each answer calls its own verb in the order pressed, and while the first write is held every press still answers",
        { left: held.cards.length, calls });
    });
    await leg("rp16", async () => {
      page = await fresh();
      await page.evaluate(() => { window.__failDecide = true; });
      await key(page, "j");
      await answer(page, "a");
      const t = await tray(page), l = await look(page);
      await click(page, '#stkLede [data-k="check"]');
      await answer(page, "r");
      const after = await tray(page);
      check(l.hand.title === "Row 1" && !l.hand.done && t.ref === "Not saved. Refused here. The decision can be made again." && !t.line
        && t.said === "Row 1: Not saved. Refused here. The decision can be made again." && /^7 decisions wait: /.test(l.lede) && /^Left as it is: /.test(after.said),
        "rp16 a refused save brings its row back into the hand, saying why in words, and the live line says it", { ref: t.ref, said: t.said, lede: l.lede, after: after.said });
    });
    await leg("rp17", async () => {
      const two = Object.assign(inbox(2, 0), { lint: { errors: 0, warnings: 0, rows: [] }, requests: [], drafts: [] });
      const run = async (lang) => {
        page = await fresh(two, lang);
        await page.evaluate(() => {
          const f = window.__door.files["S:\\inbox\\desk-four.ec"];
          f.changes[1].becomes = "Delivery takes nine days.";
        });
        await key(page, "Escape");
        await idle(page);
        await enter(page);
        const l = await look(page);
        await page.close();
        return l;
      };
      const en = await run("en"), pl = await run("pl");
      check(en.hand && en.hand.title === "Row 1" && en.hand.changed && en.cards[0].title === "Row 1" && /Desk four sent this again\./.test(en.hand.words)
        && pl.hand.changed && /Przesłano ponownie: Desk four\./.test(pl.hand.words),
        "rp17 a row whose words changed since it was seen comes first, with who sent it again", { en: en.hand, pl: pl.hand });
    });
    await leg("rp18", async () => {
      page = await fresh();
      await click(page, '#stkList .rvw-who[data-file="S:\\\\inbox\\\\winter.ec"]');
      await page.waitForFunction(() => !!document.querySelector("#main table.rvq"), { timeout: 8000 }).catch(() => {});
      const table = !!(await page.$("#main table.rvq"));
      await click(page, '#main [data-act="rv-back"]');
      await page.waitForFunction(() => !!document.querySelector("#stk .rvw-row.hand"), { timeout: 8000 }).catch(() => {});
      check(table && !!(await page.$("#stk .rvw-row.hand")), "rp18 a sender's name opens that file's own table, and its Back returns to the page", { table });
    });
    await leg("rp19", async () => {
      const said = {};
      for (const lang of ["en", "pl"]) {
        page = await fresh(none, lang);
        said[lang] = (await look(page)).lede;
        await page.close();
        page = await fresh(Object.assign(inbox(1, 0), { lint: { errors: 0, warnings: 0, rows: [] }, requests: [], drafts: [] }), lang);
        /* the one row is held for checking first, taken all the same by its own key */
        await answer(page, "a");
        said[lang + "Done"] = (await look(page)).lede;
        said[lang + "Publish"] = await page.evaluate(() => (document.querySelector("#stkLede .rvw-pub") || {}).textContent || "");
        await page.close();
      }
      const ok = said.en === "Nothing waits for you.Changes the team suggests, replies it says are wrong, imported replies and what Studio finds are shown here."
        && said.enDone === "Everything is decided. In the draft: 1. Publish" && said.enPublish === "Publish"
        && said.pl === "Nic nie czeka na decyzję.Tu pojawiają się zmiany proponowane przez zespół, zgłoszone odpowiedzi, odpowiedzi z importu i to, co znajdzie Studio."
        && said.plDone === "Wszystko rozstrzygnięte. W szkicu: 1. Publikuj" && said.plPublish === "Publikuj";
      check(ok, "rp19 nothing waits, and everything decided with Publish, in the designer's words, English and Polish", said);
    });
    await leg("rp20", async () => {
      const promise = JSON.parse(JSON.stringify(none));
      promise.lint = { errors: 0, warnings: 1, rows: [{ severity: "warning", kind: "commitment", what: "A likely commitment.", where: "", card: cardIds[0],
        go: { lang: "en" }, lang: "en", phrase: "Courier costs", why: "promise", rule: "promise" }] };
      page = await fresh(promise);
      const before = await look(page);
      await key(page, "e");
      await page.waitForFunction(() => !document.querySelector("#stk"), { timeout: 8000 }).catch(() => {});
      await idle(page);
      const away = await page.evaluate(() => ({ stk: !!document.querySelector("#stk"), ed: !!document.querySelector(".edw") }));
      await page.evaluate(() => { const x = document.querySelector('.edw [data-act="ed-x"]'); if (x) x.click(); });
      await page.waitForFunction(() => !!document.querySelector("#stk .rvw-row.hand"), { timeout: 8000 }).catch(() => {});
      const back = await look(page);
      check(before.heads.join() === "Studio found a promise that is not marked" && !away.stk && away.ed && back.section === "proposals"
        && back.hand && back.hand.title === before.hand.title,
        "rp20 Mend leads to the reply's editor, and closing it leads back to the page with the finding still in hand", { heads: before.heads, away, back: back.section });
    });
    await leg("rp21", async () => {
      const nameless = JSON.parse(JSON.stringify(seven));
      const fk = "S:\\inbox\\desk-four.ec";
      nameless.files[fk].deskName = "";
      nameless.files[fk].desk = { id: "k-4", name: "" };
      nameless.list.proposals.find((p) => p.file === fk).desk = { id: "k-4", name: "" };
      page = await fresh(nameless);
      const t0 = await tray(page);
      await page.focus("#stkList .rvw-row.hand .stk-from");
      await page.keyboard.type("arsjk");
      await key(page, "Escape");
      await chord(page, "Control", "z");
      await idle(page);
      const kept = await callsOf(page), stays = !!(await page.$("#stk"));
      await page.evaluate(() => {
        const f = document.querySelector("#stkList .rvw-row.hand .stk-from");
        f.value = "Courier agency"; f.dispatchEvent(new Event("input", { bubbles: true }));
        document.querySelector("#stkStage").focus();
      });
      await key(page, "j");
      const t1 = await tray(page);
      await answer(page, "a");
      const calls = await callsOf(page);
      check(t0.froms.length === 1 && t0.froms[0].dataFile === fk && t0.froms[0].file === "Whose proposal this is" && !kept.length && stays
        && t1.froms.length === 1 && t1.froms[0].val === "Courier agency" && calls.length === 1 && calls[0][3] === "Courier agency",
        "rp21 \"Whose proposal this is\" stands on the card only where the file does not say; the page's keys do nothing in it; what is typed holds for the file's other rows",
        { t0: t0.froms, kept: kept.length, stays, t1: t1.froms, calls });
    });
    await leg("rp22", async () => {
      const above = JSON.parse(JSON.stringify(seven));
      above.files["S:\\inbox\\desk-four.ec"].aboveEngine = true;
      above.files["S:\\inbox\\desk-four.ec"].minEngine = "99.0";
      above.files["S:\\inbox\\desk-four.ec"].engine = "1.0";
      page = await fresh(above);
      const asked = () => page.evaluate(() => { const d = document.querySelector('#stkAsk .rv-above[data-above][role="alertdialog"]'); return d ? d.querySelector("p").textContent : ""; });
      await answer(page, "a");
      await answer(page, "a");
      const early = await asked();
      await answer(page, "a");
      const q1 = await asked(), before = (await callsOf(page)).length;
      await answer(page, "a");
      const silent = (await callsOf(page)).length === before && !!(await asked());
      await click(page, '[data-act="stk-above-no"]');
      const t1 = await tray(page);
      await answer(page, "a");
      await click(page, '[data-act="stk-above-yes"]');
      const calls = await callsOf(page), t2 = await tray(page);
      check(!early && /Etiuda Desk 99\.0 or newer/.test(q1) && silent && /^Not saved\. This proposal asks for Etiuda Desk 99\.0 or newer/.test(t1.ref)
        && calls.length === 3 && JSON.stringify(calls[2][2]) === '{"r2":"accept"}' && !t2.ref,
        "rp22 the archive question stands over the page at the Accept that would archive the file, the keys silent while it stands; Cancel leaves its row saying why, Confirm writes it",
        { early, q1, silent, t1: t1.ref, calls: calls.length });
    });
    await leg("rp23", async () => {
      page = await fresh();
      await click(page, '#stkLede [data-k="check"]');
      await page.evaluate((cid) => {
        window.__leaveResult = { error: "no card", said: { frame: "no reply {ID} in this catalog", vars: { ID: JSON.stringify(cid) } } };
      }, cardIds[0]);
      await answer(page, "r");
      const t1 = await tray(page);
      await page.evaluate(() => { window.__leaveResult = null; });
      await answer(page, "r");
      const t2 = await tray(page);
      await page.close();
      page = await fresh();
      await click(page, '#stkLede [data-k="model"]');
      await page.evaluate(() => { window.__draftDiscardResult = { error: null, discarded: false, drafts: [] }; });
      await answer(page, "r");
      const t3 = await tray(page);
      await page.close();
      const numbers = Object.assign(JSON.parse(JSON.stringify(none)), { lint: { errors: 0, warnings: 1, rows: [{ severity: "warning", kind: "numbers",
        what: "The English and Polish numbers differ.", where: "", card: cardIds[0], go: null, why: "numbers", nums: { en: ["2"], pl: ["3"] } }] } });
      page = await fresh(numbers);
      const n = await look(page);
      check(t1.ref === "Not saved. No reply " + JSON.stringify(cardIds[0]) + " in this catalog. The decision can be made again." && !t2.ref
        && /^Left as it is: /.test(t2.said) && t3.ref === "Not saved. It changed after it was opened. The decision can be made again."
        && n.heads.join() === "Studio found a place to check" && n.cards.length === 1,
        "rp23 a finding refused for no card and a draft gone at discard come back with why; a numbers warning is a finding of the page", { t1: t1.ref, t3: t3.ref, n: n.heads });
    });
    await leg("rp24", async () => {
      const SHARED = { desk: "k-s", card: "c-shared" };
      const addRow = (key, id, title, from) => ({ key, op: "add", scope: "card", kind: "card", id, path: null, title, was: null, becomes: "A lamp for the porch.",
        decided: false, conflict: false, also: [], fingerprint: "shown-" + key, to: Object.assign({ id, title: { en: title } }, from ? { from } : {}) });
      const mk = (n, name, rows) => ({ ok: true, file: "S:\\inbox\\m" + n + ".ec", name: "m" + n + ".ec", deskName: name, desk: { id: "k-" + n, name },
        edition: "2026-11-15T11:42:00.000Z", changes: rows, notes: [], proposes: {}, waiting: {}, pending: rows.length, decidedBefore: 0 });
      const files = [mk(4, "Desk four", [addRow("m1", "c-a", "Porch lamp")]), mk(5, "Desk five", [addRow("k1", "c-b", "Brass lamp", SHARED)]),
        mk(6, "Desk six", [addRow("k2", "c-c", "Brass lamp", SHARED)])];
      const door = { list: { inbox: "S:\\inbox", proposals: files.map((f) => ({ name: f.name, file: f.file, ok: true, pending: 1, desk: f.desk })) },
        files: {}, lint: { errors: 0, warnings: 0, rows: [] }, requests: [], drafts: [] };
      files.forEach((f) => { door.files[f.file] = f; });
      page = await fresh(door);
      const l = await look(page);
      await page.evaluate(() => { window.__seenStrict = true; Object.keys(window.__door.files).forEach((k) => window.__door.files[k].changes.forEach((c) => {
        c.title += " for the garden"; c.to.title.en = c.title; c.fingerprint = "moved-" + c.key; })); });
      /* both pressed before anything is read again, so each is to the row as it was shown */
      await page.evaluate(() => { window.__hold = new Promise((r) => { window.__release = r; }); });
      await key(page, "a"); await key(page, "a");
      await page.evaluate(() => { window.__hold = null; window.__release(); });
      await sleep(100); await idle(page);
      const seen = await page.evaluate(() => window.__seen.map((s) => s[0].slice(-5) + ":" + JSON.stringify(s[1])).sort());
      check(l.cards.map((c) => c.title).join("|") === "Porch lamp|Brass lamp" && l.heads.some((h) => h === "From Desk five, Desk six")
        && seen.join("|") === ['m4.ec:{"m1":"shown-m1"}', 'm5.ec:{"k1":"shown-k1"}', 'm6.ec:{"k2":"shown-k2"}'].join("|"),
        "rp24 two keepers' copies of one shared card are one row naming both, and an answer sends each row's fingerprint as it was shown",
        { titles: l.cards.map((c) => c.title), heads: l.heads, seen });
    });
    await leg("rp25", async () => {
      page = await boot(browser, longInbox(120), opened, catalogs);
      const t0 = Date.now();
      await enter(page);
      const opened600 = Date.now() - t0;
      await page.evaluate(() => document.querySelector("#stkStage").focus());
      const l = await look(page);
      const drawn = await page.evaluate(() => document.querySelectorAll("#stkList .rvw-row").length);
      /* a key to the page drawn and laid out, the median of thirty */
      const ms = await page.evaluate(() => {
        const out = { move: [], answer: [] };
        const press = (k) => {
          const t = performance.now();
          document.querySelector("#stkStage").dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true }));
          void document.querySelector("#stkList").offsetHeight;
          return performance.now() - t;
        };
        for (let i = 0; i < 30; i++) out.move.push(press(i % 2 ? "k" : "j"));
        for (let i = 0; i < 30; i++) out.answer.push(press("a"));
        const mid = (a) => a.sort((x, y) => x - y)[15];
        return { move: mid(out.move), answer: mid(out.answer), worst: Math.max(...out.answer) };
      });
      await idle(page);
      const after = await look(page);
      process.stdout.write("#timing 600 proposals from five people: " + drawn + " rows drawn; opened in " + opened600 + " ms; a move " + ms.move.toFixed(1)
        + " ms, an answer " + ms.answer.toFixed(1) + " ms (worst " + ms.worst.toFixed(1) + "), median of 30, keydown to layout\n");
      check(drawn <= 40 && l.lede === "600 decisions wait." && l.heads[0] === "Desk one suggests 120 changes" && after.lede.indexOf("570 decisions wait.") === 0
        && ms.move < 250 && ms.answer < 400,
        "rp25 six hundred from five people: at most eight rows a sender drawn, every one counted, a key answered at once", { drawn, lede: l.lede, heads: l.heads, after: after.lede, ms });
    });
    await leg("rp26", async () => {
      page = await fresh(seven, "pl");
      const l = await look(page);
      await answer(page, "a");
      const t = await tray(page), a = await look(page);
      check(l.lede === "Decyzje do podjęcia: 7: Desk four: 3, odpowiedzi z importu winter-prices.csv: 2, szkice AI: 1, znalezione przez Studio: 1."
        && l.heads.join("|") === "Desk four proponuje zmiany: 3|winter-prices.csv wnosi nową odpowiedź i zmienia istniejące: 1|Szkice AI: 1|Studio znalazło miejsce do sprawdzenia"
        && a.rows[0].said === "W szkicu" && t.said === "Zapisano w szkicu: " + HELD,
        "rp26 the page says itself in Polish: the sentence, the headings, a decided row and the live line", { lede: l.lede, heads: l.heads, said: t.said });
    });
    await leg("rp27", async () => {
      const inHand = (pg, title) => pg.evaluate((t) => Array.from(document.querySelectorAll("#stkList .rvw-row[data-act]"))
        .find((r) => (r.querySelector(".rvw-t, .ba-t") || {}).textContent === t).click(), title);
      /* every row of a group above the hand shown: the hand stays on the row chosen */
      page = await fresh(many);
      await inHand(page, "Imported 0");
      await idle(page);
      await click(page, '#stkList [data-act="stk-more"]');
      const shown = await handTitle(page);
      await page.close();
      /* an earlier answer refused comes back above the hand: the hand stays too */
      page = await fresh();
      await page.evaluate(() => {
        let n = 0;
        Object.defineProperty(window, "__failDecide", { get: () => ++n === 1, configurable: true });
        window.__hold = new Promise((r) => { window.__release = r; });
      });
      await key(page, "a"); await key(page, "a"); await key(page, "j");
      await sleep(100);
      const before = await handTitle(page);
      await page.evaluate(() => { window.__hold = null; window.__release(); });
      await sleep(200); await idle(page);
      const l = await look(page), back = l.rows.find((r) => r.title === HELD);
      await page.close();
      /* the latest answer refused after the person has moved on: the same */
      page = await fresh();
      await page.evaluate(() => { window.__failDecide = true; window.__hold = new Promise((r) => { window.__release = r; }); });
      await key(page, "a"); await key(page, "j");
      await sleep(100);
      const on = await handTitle(page);
      await page.evaluate(() => { window.__hold = null; window.__release(); });
      await sleep(200); await idle(page);
      const last = await handTitle(page);
      check(on !== HELD && last === on && shown === "Imported 0" && before === "Imported 0" && !!back && !back.done && l.hand && l.hand.title === before,
        "rp27 the hand stays on the row chosen when rows come in above it: a group shown whole, and an earlier answer or the last refused",
        { on, last, shown, before, after: l.hand && l.hand.title });
    });
    await leg("rp28", async () => {
      page = await fresh();
      await answer(page, "s"); await answer(page, "s"); await answer(page, "j"); await answer(page, "s");
      await page.evaluate(() => Array.from(document.querySelectorAll("#stkList .rvw-row[data-act]"))
        .find((r) => (r.querySelector(".rvw-t, .ba-t") || {}).textContent === "Row 1").click());
      await idle(page);
      const was = await look(page);
      await chord(page, "Shift", "A");
      await idle(page);
      const calls = await callsOf(page), l = await look(page);
      check(was.hand.title === "Row 1" && was.heads[was.heads.length - 1] === "Left for later" && !calls.length && l.cards.length === was.cards.length,
        "rp28 Shift A on a row left for later answers nothing: that group is no one sender's",
        { hand: was.hand.title, heads: was.heads, calls: calls.map((c) => c[2]) });
    });
    await leg("rp29", async () => {
      page = await fresh();
      await page.evaluate(() => document.querySelector('#stkList .rvw-row.hand [data-a="yes"]').focus());
      for (let i = 0; i < 3; i++) { await page.keyboard.down("Enter"); await idle(page); }
      await page.keyboard.up("Enter");
      const held = (await callsOf(page)).length;
      await page.keyboard.press("Enter");
      await idle(page);
      const again = (await callsOf(page)).length;
      check(held === 1 && again === 2, "rp29 Enter held on an answer's button answers once; pressed again, it answers again", { held, again });
    });
    await leg("rp30", async () => {
      page = await fresh();
      /* the second click of a double click, on a row's answer, on the card's and on a group's */
      const found = await page.evaluate(() => ['#stkList .rvw-row:not(.hand):not(.done) .rvw-quick [data-a="yes"]',
        '#stkList .rvw-row.hand [data-a="yes"]', "#stkList .rvw-many"].map((sel) => {
        const b = document.querySelector(sel);
        if (b) b.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, detail: 2 }));
        return !!b;
      }));
      await idle(page);
      const second = (await callsOf(page)).length;
      const at = await page.evaluate(() => document.querySelector('#stkList .rvw-row.hand [data-a="yes"]').getBoundingClientRect().toJSON());
      await page.mouse.click(at.x + at.width / 2, at.y + at.height / 2, { count: 2 });
      await idle(page);
      const twice = (await callsOf(page)).length;
      check(found.every(Boolean) && second === 0 && twice === 1, "rp30 a double click on an answer answers that row alone", { found, second, twice });
    });
    await leg("rp31", async () => {
      page = await fresh(many);
      const [, , a, b] = await lower(page);
      const hand = await handKey(page), was = await lies(page);
      await press(page, a, '.rvw-quick [data-a="yes"]');
      const one = movedSince(was, await lies(page)), h1 = await handKey(page);
      await press(page, b, '.rvw-quick [data-a="no"]');
      const two = movedSince(was, await lies(page)), h2 = await handKey(page);
      const ra = await rowOf(page, a), rb = await rowOf(page, b), l = await look(page), calls = await callsOf(page);
      await leaves(page);
      const after = await lies(page), folded = movedSince(was, after);
      check(ra.done && rb.done && ra.undo && still(one) && still(two) && h1 === hand && h2 === hand && calls.length === 2
        && /In the draft: 1, rejected: 1\./.test(l.lede) && folded.came.length > 0 && !still(folded)
        && after.find((r) => r[0] === a) === undefined,
        "rp31 two quick answers under a resting pointer move no row and keep the hand, the sentence counts them at once, and the fold comes when the pointer leaves",
        { one, two, hand, h1, h2, lede: l.lede, folded, ra, rb });
    });
    await leg("rp32", async () => {
      page = await fresh(many);
      const [, , a, b, c] = await lower(page);
      const hand = await handKey(page), was = await lies(page);
      await press(page, a, '.rvw-quick [data-a="yes"]');
      await press(page, a, '[data-act="stk-unanswer"]');
      const back = movedSince(was, await lies(page)), h1 = await handKey(page), ra = await rowOf(page, a);
      /* a key lets the page fold, and answers the card in hand as before */
      await press(page, b, '.rvw-quick [data-a="yes"]');
      await answer(page, "j");
      const byKey = movedSince(was, await lies(page));
      /* and so does the window losing the pointer */
      await press(page, c, '.rvw-quick [data-a="yes"]');
      const held = (await lies(page)).map((r) => r[0]);
      await page.evaluate(() => document.dispatchEvent(new PointerEvent("pointerout", { bubbles: true, relatedTarget: null })));
      await idle(page);
      const lost = (await lies(page)).map((r) => r[0]);
      check(!ra.done && still(back) && h1 === hand && !still(byKey) && held.indexOf(c) >= 0 && lost.indexOf(c) < 0,
        "rp32 Undo under the pointer gives the row back where it stands; a key, or the window losing the pointer, lets the page fold",
        { ra, back, h1, hand, byKey, held, lost });
    });
    await leg("rp33", async () => {
      page = await fresh();
      const quick = await lower(page), was = await lies(page), hand = await handKey(page);
      await page.evaluate(() => {
        const file = "S:\\inbox\\late.ec";
        window.__door.list.proposals.push({ name: "late.ec", file, ok: true, pending: 1, desk: { id: "k-9", name: "Desk nine" } });
        window.__door.files[file] = { ok: true, file, name: "late.ec", deskName: "Desk nine", desk: { id: "k-9", name: "Desk nine" },
          edition: "2026-11-16T09:00:00.000Z", notes: [], proposes: {}, waiting: {}, pending: 1, decidedBefore: 0,
          changes: [{ key: "r900", op: "edit", scope: "card", kind: null, id: "c-900", path: "body.en", title: "Late row", was: "Old.",
            becomes: "New.", decided: false, conflict: false, also: null }] };
      });
      await press(page, quick[0], '.rvw-quick [data-a="yes"]');
      const come = movedSince(was, await lies(page)), l = await look(page);
      await leaves(page);
      const later = (await look(page)).rows.some((r) => r.title === "Late row");
      const lies2 = await lies(page), hand2 = await handKey(page);
      await page.evaluate(() => { window.__failDecide = true; });
      const next = (await lower(page))[0];
      await press(page, next, '.rvw-quick [data-a="yes"]');
      const refused = movedSince(lies2, await lies(page)), h3 = await handKey(page), rn = await rowOf(page, next);
      await leaves(page);
      const h4 = await handKey(page), t = await tray(page);
      check(still(come) && /^7 decisions wait: /.test(l.lede) && later && still(refused) && h3 === hand2 && !rn.done && /Not saved\./.test(rn.text)
        && h4 === next && /Not saved\./.test(t.ref),
        "rp33 a proposal that arrives and a refused answer move nothing while the pointer is over the list, and both show once it leaves",
        { come, lede: l.lede, later, refused, h3, hand2, hand, rn, h4, ref: t.ref });
    });
    await leg("rp34", async () => {
      page = await fresh(bringing());
      const bulb = await rowNamed(page, "Bulb"), lamps = await rowNamed(page, "Lamps"), scen = await rowNamed(page, "a bulb");
      await answer(page, "j");
      await press(page, bulb, '.rvw-quick [data-a="yes"]');
      const r = [await rowOf(page, bulb), await rowOf(page, lamps), await rowOf(page, scen)], calls = await callsOf(page);
      const note = await page.evaluate(() => !!document.querySelector(".stk-note"));
      await press(page, bulb, '[data-act="stk-unanswer"]');
      const back = [await rowOf(page, bulb), await rowOf(page, lamps), await rowOf(page, scen)], u = await undone(page);
      check(r.every((x) => x.done) && r[0].undo && !r[1].undo && !r[2].undo && !note && calls.length === 1
        && JSON.stringify(calls[0][2]) === JSON.stringify({ "card+:c-x": "accept" }) && back.every((x) => !x.done) && u.length === 1,
        "rp34 a reply brings its new category and scenario: one press answers the three, one Undo takes the three back",
        { r: r.map((x) => [x.done, x.undo]), calls: calls.map((c) => c[2]), back: back.map((x) => x.done), u, note });
    });
    await leg("rp35", async () => {
      const data = bringing(), theirs = data.files["S:\\inbox\\desk-four.ec"];
      /* and one of its new replies names a next reply that is neither in the draft nor offered */
      theirs.changes.find((c) => c.key === "card+:c-y").to.next = [{ to: "c-none" }];
      theirs.changes.push({ key: "card:c-z:shelf", op: "change", scope: "card", kind: "card", id: "c-z", path: "shelf", title: "Courier",
        was: JSON.stringify("t-old"), becomes: "Lamps", decided: false, conflict: false, also: null, to: "t-lamps" });
      theirs.pending = data.list.proposals[0].pending = theirs.changes.length;
      page = await fresh(data);
      const note = () => page.evaluate(() => { const n = document.querySelector(".stk-note"); if (!n) return null;
        const b = n.getBoundingClientRect(); return { text: n.textContent.split(String.fromCharCode(160)).join(" "), top: b.top, shown: b.width > 0 }; });
      const bulb = await rowNamed(page, "Bulb"), lamps = await rowNamed(page, "Lamps"), scen = await rowNamed(page, "a bulb"), shade = await rowNamed(page, "Shade");
      await press(page, lamps, '.rvw-quick [data-a="no"]');
      await press(page, scen, '.rvw-quick [data-a="no"]');
      await press(page, shade, '.rvw-quick [data-a="yes"]');
      const one = await note();
      const at = await page.evaluate((k) => document.querySelector('#stkList .rvw-row[data-key="' + CSS.escape(k) + '"]').getBoundingClientRect().toJSON(), shade);
      await answer(page, "a");
      const both = await note();
      const moved = await rowNamed(page, "Courier");
      await press(page, moved, '[data-a="yes"]');
      const stayed = await rowOf(page, moved), lede = (await look(page)).lede;
      await press(page, moved, '[data-act="stk-unanswer"]');
      const open = await rowOf(page, moved);
      check(one && one.shown && one.text === "Its category is not in the catalog, so this reply is in \u201cNo category\u201d. Its next reply is not in the catalog, so this reply is saved without it."
        && Math.abs(one.top - at.bottom) < 40 && both && /Its scenario is not in the catalog, so this reply is saved without it\./.test(both.text)
        && stayed.done && stayed.undo && /Stayed where it was/.test(stayed.text) && !/In the draft/.test(stayed.text)
        && /In the draft: 2, rejected: 2, left as they are: 1\./.test(lede) && !open.done,
        "rp35 where the category or scenario was rejected the reply comes in without it, said in the bubble; a move into it says in its row that the reply stayed, and Undo reopens it",
        { one, both, at, stayed, lede, open: open.done });
    });
    await leg("rp36", async () => {
      const got = [];
      for (const [width, height] of [[1440, 900], [1000, 700]]) {
        page = await fresh(many, "en", width, height);
        const at = await page.evaluate(() => { const rows = Array.from(document.querySelectorAll("#stkList .rvw-row"));
          return rows.findIndex((r) => r.getBoundingClientRect().bottom > innerHeight - 130); });
        for (let i = 0; i < at; i++) await answer(page, "j");
        await click(page, '#rail a[data-v="cards"]');
        await enter(page, "rail");
        const where = () => page.evaluate(() => {
          const h = document.querySelector("#stkList .rvw-row.hand").getBoundingClientRect(), line = document.querySelector("#undo");
          const tops = Array.from(document.querySelectorAll(".disc")).map((d) => d.getBoundingClientRect()).filter((r) => r.width && r.bottom > innerHeight / 2).map((r) => r.top);
          if (!line.hidden) tops.push(line.getBoundingClientRect().top);
          return { w: innerWidth, top: Math.round(h.top), bottom: Math.round(h.bottom), foot: Math.round(Math.min(...tops)), line: !line.hidden };
        });
        got.push(await where());
        /* a line at the foot, as one stands after an import */
        await page.evaluate(() => { const u = document.querySelector("#undo"); u.innerHTML = '<span>Sent to review: 7</span><button class="btn sm">Undo</button>'; u.hidden = false; });
        await answer(page, "j");
        await answer(page, "k");
        got.push(await where());
        got.push(await page.evaluate(() => {
          [document.querySelector("#main"), document.querySelector("#stk")].forEach((el) => { el.scrollTop = el.scrollHeight; });
          const rows = document.querySelectorAll("#stkList .rvw-row"), line = document.querySelector("#undo");
          return { w: innerWidth, top: 0, bottom: Math.round(rows[rows.length - 1].getBoundingClientRect().bottom), foot: Math.round(line.getBoundingClientRect().top), line: !line.hidden };
        }));
        await page.close();
      }
      check(got.every((g) => g.top >= 0 && g.bottom <= g.foot) && got.filter((g) => g.line).length === 4,
        "rp36 the card in hand stands clear of the round buttons and the line at the foot, on coming back and on moving, and the last row scrolls clear of the line", got);
    });
    /* One teammate's file, and only it, with `changes`. */
    const onlyTheirs = (changes) => {
      const data = Object.assign(inbox(0, 0), { lint: { errors: 0, warnings: 0, rows: [] }, requests: [], drafts: [] });
      data.files["S:\\inbox\\desk-four.ec"].changes = changes;
      data.list.proposals = [Object.assign(data.list.proposals[0], { pending: changes.length })];
      return data;
    };
    await leg("rp37", async () => {
      const lang = (l, was, becomes) => row(0, { key: "card:c-two:body." + l, id: "c-two", title: "Order status", op: "change", path: "body." + l, was, becomes });
      page = await fresh(onlyTheirs([lang("en", "Good day.", "Good news and good day."), lang("pl", "Dzie\u0144 dobry.", "Dobra wiadomo\u015b\u0107."),
        row(1, { key: "card:c-one:body.en", id: "c-one", title: "Closing", op: "change" })]));
      const a = await look(page), shown = a.hand || { words: "" };
      const beside = await page.evaluate(() => (document.querySelector("#stkList .rvw-row.hand .ba-side") || {}).textContent || "");
      /* what moved is marked beside as it is in the words, so it is never read as a variable's underline */
      const marked = await page.evaluate(() => { const look = (q) => { const e = document.querySelector("#stkList .rvw-row.hand " + q + " ins"); if (!e) return "";
        const s = getComputedStyle(e); return s.backgroundColor + " " + s.textDecorationLine; }; return [look(".ba-words"), look(".ba-side")]; });
      await answer(page, "a");
      const calls = await callsOf(page), b = await look(page);
      await page.keyboard.down("Control"); await page.keyboard.press("z"); await page.keyboard.up("Control"); await idle(page);
      const back = await undone(page), c = await look(page);
      check(/^2 decisions wait/.test(a.lede) && a.heads.join() === "Desk four suggests 2 changes" && a.cards.length === 2
        && /Good news/.test(shown.words) && /Polish, changed too/.test(beside) && /Dobra/.test(beside) && marked[0] !== "" && marked[0] === marked[1]
        && JSON.stringify(calls.map((x) => x[2])) === '[{"card:c-two:body.en":"accept","card:c-two:body.pl":"accept"}]'
        && /^1 decision waits/.test(b.lede) && b.rows.filter((r) => r.done).length === 1
        && back.length === 2 && /^2 decisions wait/.test(c.lede) && c.cards.length === 2,
        "rp37 a reply a teammate changed in both languages is one card with the other beside it, one press writes both and one Undo takes both back", { a, beside, marked, calls, lede: b.lede, back, after: c.lede });
    });
    await leg("rp38", async () => {
      const data = bringing(), theirs = data.files["S:\\inbox\\desk-four.ec"];
      theirs.importedFrom = "harbour.csv";
      theirs.changes = theirs.changes.filter((c) => c.scope === "card" || c.id === "t-lamps");
      theirs.pending = data.list.proposals[0].pending = theirs.changes.length;
      data.list.proposals[0].imported = true;
      delete data.list.proposals[0].desk;
      delete theirs.desk;
      page = await fresh(data);
      const a = await look(page), many = await page.evaluate(() => (document.querySelector("#stkList .rvw-many") || {}).textContent || "");
      check(/^3 decisions wait/.test(a.lede) && a.heads.join() === "harbour.csv brings 2 new replies, and adds a new category" && /Accept all\s3/.test(many),
        "rp38 an import's heading says what it brings beside replies, so the heading, the sentence and Accept all count the same", { lede: a.lede, heads: a.heads, many });
    });
    await leg("rp39", async () => {
      page = await fresh(seven, "en", 1440, 900);
      await click(page, '#stkList [data-act="stk-src"]');
      await page.waitForSelector(".rv-in", { timeout: 8000 }).catch(() => {});
      const got = await page.evaluate(() => {
        const main = document.querySelector("#main").getBoundingClientRect(), box = document.querySelector(".rv-main"), path = document.querySelector(".rv-note.mono"),
          go = document.querySelector('[data-act="rv-stack"]');
        if (!box || !path || !go) return { open: false };
        return { open: true, wide: box.getBoundingClientRect().width / main.width, lines: (() => { const r = document.createRange(); r.selectNodeContents(path); return new Set(Array.from(r.getClientRects()).map((x) => Math.round(x.top))).size; })(),
          button: go.className, over: document.querySelector("#main").scrollWidth - document.querySelector("#main").clientWidth };
      });
      check(got.open && got.wide > 0.9 && got.lines === 1 && !/\bsolid\b/.test(got.button) && /stk-k/.test(got.button) && got.over <= 0,
        "rp39 the whole file behind a name takes the page's width, its folder stands on one line, and its way to Review is the page's own press", got);
    });
    /* A teammate's reply changed in both languages, one card: what each write and each Undo leaves in the file. */
    const both = () => ["en", "pl"].map((l, i) => row(0, { key: "card:c-two:body." + l, id: "c-two", title: "Order status", op: "change", path: "body." + l,
      was: ["Good day.", "Dzie\u0144 dobry."][i], becomes: ["Good news and good day.", "Dobra wiadomo\u015b\u0107."][i] }))
      .concat([row(1, { key: "card:c-one:body.en", id: "c-one", title: "Closing", op: "change" })]);
    const decided = (pg) => pg.evaluate(() => window.__door.files["S:\\inbox\\desk-four.ec"].changes.slice(0, 2).map((c) => !!c.decided));
    const wrote = async (pg) => (await callsOf(pg)).filter((c) => c[0] === "proposalDecide").map((c) => Object.keys(c[2])[0].slice(-2));
    const said = async (pg) => ((await look(pg)).hand || {}).words || "";
    await leg("rp40", async () => {
      const got = {};
      const press1 = async (name, set) => {
        page = await fresh(onlyTheirs(both()));
        await page.evaluate(set);
        await answer(page, "a");
        got[name] = { wrote: await wrote(page), undos: (await undone(page)).length, decided: await decided(page), said: await said(page) };
        if (name !== "half") await page.close();
      };
      await press1("moved", () => { window.__door.files["S:\\inbox\\desk-four.ec"].changes[1].becomes = "Inna."; });
      await press1("refused", () => { window.__failRow = "card:c-two:body.pl"; });
      await press1("part", () => { window.__leaveRow = "card:c-two:body.pl"; });
      await press1("half", () => { window.__leaveRow = "card:c-two:body.pl"; window.__failUndoAt = 1; });
      const m = got.moved, r = got.refused, q = got.part, h = got.half;
      check(!m.wrote.length && /Not saved\./.test(m.said) && !m.decided[0]
        && r.wrote.join() === "en" && !r.undos && !r.decided[0] && /Not saved\./.test(r.said)
        && q.wrote.join() === "en" && q.undos === 1 && !q.decided[0] && /Not saved\./.test(q.said)
        && h.decided[0] && !h.decided[1] && /Only part was saved, and that part could not be undone: [^.]*English/.test(h.said),
        "rp40 a card of both languages is saved whole or not at all, and where the first cannot be taken back the card says which part is saved", got);
    });
    await leg("rp41", async () => {
      const got = {};
      page = await fresh(onlyTheirs(both()));
      await answer(page, "a");
      await page.evaluate(() => { window.__failUndoAt = 2; });
      await page.keyboard.down("Control"); await page.keyboard.press("z"); await page.keyboard.up("Control"); await idle(page);
      got.kept = { wrote: await wrote(page), decided: await decided(page), lede: (await look(page)).lede };
      await page.keyboard.down("Control"); await page.keyboard.press("z"); await page.keyboard.up("Control"); await idle(page);
      got.again = { decided: await decided(page), lede: (await look(page)).lede };
      check(got.kept.wrote.join() === "en,pl" && got.kept.decided.join() === "true,true" && /^1 decision waits/.test(got.kept.lede)
        && got.again.decided.join() === "false,false" && /^2 decisions wait/.test(got.again.lede),
        "rp41 an Undo of that card takes back both or neither, and can be pressed again", got);
    });
    await leg("rp42", async () => {
      const long = (w) => w + " " + LONG;
      page = await fresh(onlyTheirs([row(1, { key: "card:c-one:body.en", id: "c-one", title: "Closing", op: "change" })].concat(
        ["en", "pl"].map((l, i) => row(0, { key: "card:c-two:body." + l, id: "c-two", title: "Order status", op: "change", path: "body." + l,
          was: long(["Good day.", "Dzie\u0144 dobry."][i]), becomes: long(["Good news and good day.", "Kurier przyjedzie."][i]) })))));
      const seen = () => page.evaluate(() => {
        const r = Array.from(document.querySelectorAll("#stkList .rvw-row:not(.hand)")).find((x) => /Order status/.test(x.textContent)), box = r && r.querySelector(".rvw-w");
        if (!box) return null;
        const b = box.getBoundingClientRect();
        return Array.from(box.querySelectorAll("ins")).map((e) => { const q = e.getClientRects()[0];
          return { text: e.textContent, in: !!q && q.top >= b.top - 1 && q.bottom <= b.bottom + 1 && q.left >= b.left && q.right <= b.right,
            lang: (e.closest(".rvw-pc") || box).querySelector(".lt") ? (e.closest(".rvw-pc") || box).querySelector(".lt").textContent : "" }; });
      });
      const row_ = await seen();
      await page.type("#q", "kurier");
      await sleep(700);
      await idle(page);
      const found = await page.evaluate(() => Array.from(document.querySelectorAll("#stkList .rvw-row")).map((r) => (r.querySelector(".rvw-t, .ba-t") || {}).textContent || ""));
      check(!!row_ && row_.length === 2 && row_.every((x) => x.in) && row_.map((x) => x.lang).join() === "EN,PL" && /news and good/.test(row_[0].text) && /Kurier/.test(row_[1].text)
        && found.join() === "Order status",
        "rp42 a collapsed card of both languages shows a piece of each under its code, and the bar finds words in either", { row: row_, found });
    });
    await leg("rp43", async () => {
      const got = {};
      for (const lang of ["en", "pl"]) {
        const data = onlyTheirs([row(1, { key: "card:c-one:body.en", id: "c-one", title: "Closing", op: "change" }), row(2, { key: "card:c-two:body.en", id: "c-two", title: "Order status", op: "change" })]);
        data.files["S:\\inbox\\desk-four.ec"].unshown = true;
        page = await fresh(data, lang);
        got[lang] = await page.evaluate(() => Array.from(document.querySelectorAll("#stkList .rvw-g > header")).map((h) => (h.querySelector(".rvw-unshown") || {}).textContent || ""));
        await page.close();
      }
      page = await fresh(onlyTheirs([row(1, { key: "card:c-one:body.en", id: "c-one", title: "Closing", op: "change" })]));
      got.none = await page.evaluate(() => document.querySelectorAll("#stkList .rvw-unshown").length);
      check(got.en.join("|") === "This file was made from a revision that is not on this computer, so anything it leaves out is not shown."
        && got.pl.join("|") === "Plik powstał na podstawie wersji, której nie ma na tym komputerze, więc nie widać, co w nim pominięto." && got.none === 0,
        "rp43 a proposal that hides what its file lacks says so once under its heading, and no other does", got);
    });
    await leg("rp44", async () => {
      const part = (id, title, path) => row(0, { key: "card:" + id + ":" + path, id, title, op: "change", path, was: "Good day.", becomes: "Good news." });
      const changes = [row(1, { key: "card:c-one:body.en", id: "c-one", title: "Closing", op: "change" }),
        part("c-two", "Both languages", "body.en"), part("c-two", "Both languages", "body.pl"),
        part("c-three", "Also the title", "body.en"), part("c-three", "Also the title", "body.pl"), part("c-three", "Also the title", "title.en")];
      const quick = (pg) => pg.evaluate(() => Array.from(document.querySelectorAll("#stkList .rvw-row:not(.hand)"))
        .map((r) => r.querySelector(".rvw-t").textContent + " " + r.querySelectorAll(".rvw-quick [data-a]").length));
      page = await fresh(onlyTheirs(changes));
      const team = await quick(page);
      await page.close();
      const imported = onlyTheirs(changes.slice(0, 1).concat([part("c-four", "Text and title", "body.en"), part("c-four", "Text and title", "title.en")]));
      const f = imported.files["S:\\inbox\\desk-four.ec"];
      f.importedFrom = "harbour.csv"; delete f.desk; imported.list.proposals[0].imported = true; delete imported.list.proposals[0].desk;
      page = await fresh(imported);
      const file = await quick(page);
      check(team.join("|") === "Both languages 2|Also the title 0" && file.join("|") === "Text and title 0",
        "rp44 a collapsed card holding more than its row shows has no quick presses, and is opened first", { team, file });
    });
    await leg("rp45", async () => {
      /* an import's card keeps its key with one row left, so a line left on it would still be read */
      const data = onlyTheirs(["en", "pl"].map((l) => row(0, { key: "card:c-two:body." + l, id: "c-two", title: "Order status", op: "change", path: "body." + l, was: "Good day.", becomes: "Good news." })));
      const f = data.files["S:\\inbox\\desk-four.ec"];
      f.importedFrom = "harbour.csv"; delete f.desk; data.list.proposals[0].imported = true; delete data.list.proposals[0].desk;
      page = await fresh(data);
      await page.evaluate(() => { window.__leaveRow = "card:c-two:body.pl"; window.__failUndoAt = 1; });
      await answer(page, "a");
      const half = ((await look(page)).hand || {}).words || "";
      await page.evaluate(() => { window.__leaveRow = ""; });
      await page.keyboard.down("Control"); await page.keyboard.press("z"); await page.keyboard.up("Control"); await idle(page);
      const after = await page.evaluate(() => document.querySelector("#stkList").textContent);
      const decided = await page.evaluate(() => window.__door.files["S:\\inbox\\desk-four.ec"].changes.map((c) => !!c.decided));
      check(/Only part was saved/.test(half) && !/Only part was saved|Not saved/.test(after) && decided.join() === "false,false",
        "rp45 once the part that stood is taken back, the card no longer says that part is saved", { half, after: after.slice(0, 300), decided });
    });
    await leg("rp46", async () => {
      const got = {};
      for (const lang of ["en", "pl"]) {
        const data = onlyTheirs([row(1, { key: "card:c-one:body.en", id: "c-one", title: "Closing", op: "change" })]);
        const quiet = (name, who, o) => Object.assign({ name, file: "S:\\inbox\\" + name, ok: true, pending: 0, decided: false, desk: { id: "k-" + name, name: who } }, o);
        data.list.proposals.push(quiet("ola.ec", "Ola", { dropped: 2, unshown: true }), quiet("jan.ec", "Jan", {}), quiet("ewa.ec", "Ewa", { decided: true }));
        page = await fresh(data, lang);
        const heads = () => page.evaluate(() => Array.from(document.querySelectorAll("#stkList .rvw-g")).map((g) => Array.from(g.children).map((k) => k.textContent).join("|"))
          .filter((t) => /Ola|Jan|Ewa/.test(t)));
        got[lang] = await heads();
        if (lang === "en") {
          await answer(page, "a");
          got.after = await heads();
        }
        await page.close();
      }
      const one = (l) => got[l].join("//");
      check(got.en.length === 1 && got.after.length === 1 && got.pl.length === 1 && /^Ola[\s\S]*not shown\.\|Nothing to accept\.$/.test(one("en"))
        && /^Ola[\s\S]*nie wida\u0107, co w nim pomini\u0119to\.\|Nie ma nic do przyj\u0119cia\.$/.test(one("pl")),
        "rp46 a file whose rows are all left out keeps its heading and says there is nothing to accept", got);
    });
    await leg("rp47", async () => {
      const line = async () => (await tray(page)).line;
      /* on Review the rows say the answer; the line at the foot is read on another page */
      const to = async (v) => { await page.evaluate((x) => document.querySelector('#rail a[data-v="' + x + '"]').click(), v); await idle(page); };
      /* the interface's own change of language, pressed from where the page stands */
      const speak = async (l) => {
        await page.evaluate((v) => { const b = document.createElement("button"); b.setAttribute("data-act", "set-lang"); b.setAttribute("data-v", v); document.querySelector("#main").appendChild(b); b.click(); }, l);
        await idle(page);
      };
      page = await fresh(onlyTheirs([row(1, { key: "card:c-one:body.en", id: "c-one", title: "Closing", op: "change" }), row(2, { key: "card:c-two:body.en", id: "c-two", title: "Order status", op: "change" })]));
      await answer(page, "a");
      await to("cards");
      const saved = [await line()];
      await speak("pl"); saved.push(await line());
      await speak("en");
      await to("proposals");
      await page.keyboard.down("Control"); await page.keyboard.press("z"); await page.keyboard.up("Control"); await idle(page);
      await to("cards");
      const undone = [await line()];
      await speak("pl"); undone.push(await line());
      check(saved.join("|") === "Saved to the draft: Closing|Zapisano w szkicu: Closing" && undone.join("|") === "Undone: Closing|Cofni\u0119to: Closing",
        "rp47 Review's line at the foot speaks the language chosen after it was written", { saved, undone });
    });
    await leg("rp48", async () => {
      page = await fresh();
      await page.evaluate(() => { window.__held = { key: "r0", said: { frame: "The category \u201c{TAG}\u201d holds {CARDS}. Move or delete them first.",
        vars: { TAG: "General", CARDS: { n: 1, one: "{N} reply", many: "{N} replies" }, N: 1 } } }; });
      await answer(page, "a");
      const hand = (await look(page)).hand || {}, said = await page.evaluate(() => ((document.querySelector("#stkList .ba-refused") || {}).textContent || "").split(String.fromCharCode(160)).join(" "));
      check(hand.title === HELD && said === "Not saved. The category \u201cGeneral\u201d holds 1 reply. Move or delete them first. The decision can be made again.",
        "rp48 a removal the catalog still holds to comes back into the hand, saying why", { hand: hand.title, said });
    });
    await leg("rp49", async () => {
      page = await fresh(onlyTheirs([
        row(1, { key: "card:c-one:title.en", id: "c-one", title: "Closing", op: "change", path: "title.en", was: "Closing", becomes: "Goodbye" }),
        row(2, { key: "card:c-two:shelf", id: "c-two", title: "Order status", op: "change", path: "shelf", was: "Delivery", becomes: "Returns" }),
        row(3, { key: "card:c-three:body.en", id: "c-three", title: "Delivery", op: "change" })]));
      const got = await page.evaluate(() => Array.from(document.querySelectorAll("#stkList .rvw-row")).map((r) => ({
        hand: r.classList.contains("hand"), over: Array.from(r.querySelectorAll(".ba-words h4")).map((h) => h.textContent),
        before: r.querySelector(".rvw-w") ? ((w, p) => (p && w.textContent.indexOf(p.textContent) === 0 ? p.textContent : ""))(r.querySelector(".rvw-w"), r.querySelector(".rvw-w .stk-part")) : null })));
      check(got.length === 3 && got[0].hand && got[0].over.join() === "Title (English)" && got[1].before === "Category" && got[2].before === "",
        "rp49 a change to another part than the text names the part, before the words on a row and over them on the opened card", got);
    });
    if (SHOTS) await shots(browser, { seven, many, none, opened, catalogs, cardIds });
  } finally {
    await browser.close();
    dropScratch(SCRATCH, "tests/review-page.mjs");
  }
  const ran = ONLY ? ONLY.split(",").length : LEGS.length;
  if (!ONLY) {
    copyPlants({
      root: ROOT, self: SELF, label: "review-page", onlyVar: "REVIEW_PAGE_ONLY", check, skip, timeout: 240000,
      plants: PLANTS,
    });
  }
  const want = ONLY ? ran + 1 : EXPECTED;
  check(checks + skipped + 1 === want, "rp0 every leg ran: " + (checks + skipped + 1) + " of " + want);
  process.stdout.write("#counts checks=" + checks + " skipped=" + skipped + " failed=" + fails + " expected=" + want + "\n");
  process.stdout.write(fails ? "review-page: " + fails + " of " + checks + " FAILED\n" : "review-page: all " + checks + " checks hold\n");
  process.exit(fails ? 1 : 0);
}

main().catch((e) => { process.stderr.write(String(e && e.stack || e) + "\n"); process.exit(2); });
