/* WHAT AN AI JOB'S LINE SHOWS IS WHAT GOES, ON THE PAGE ITSELF: node tests/ai-line.mjs
 *
 * gate-kind: node
 *
 * tests/ai-surfaces.mjs holds the shell's half and the page's on a stand-in. Here a person's hand is in the boxes: headless Chrome on
 * ui/index.html, its bridge answered by the real module over a scratch catalog and by shell/main.js's AI section as it stands
 * (tests/ai-shell-section.mjs), whose door records the bytes and reaches no network. Every word is invented.
 *
 *   al1  a reply from a situation: the text drawn in the line is, character for character, the message in the bytes the door was handed,
 *        and the instruction drawn is the one in them
 *   al2  the same of a translation
 *   al3  a pasted import's message is the text in its box, which the line does not draw again, in one part and in several, the parts together being all of it but the blank lines between them
 *   al4  in the situation's box a key typed, a cut, a paste, text dropped, an undo, and a value set by a program, and another category
 *        picked, each take Send away, and no request is made until Ask is pressed again; the next line shows the new text
 *   al5  the same in the import's box
 *   al6  a long text is drawn whole in a place that scrolls to its last line, and Send stands after it, in reach
 *   al7  a reply saved elsewhere that the line shows as an example takes Send away
 *   alE  no page error
 *
 * AI_LINE_SHOTS=<folder> keeps pictures of the line, light and dark, with a short and a long text. AI_LINE_ONLY=<claim> stops after it.
 */
import "./licensed-env.mjs";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";
import { clearScratch, dropScratch } from "./scratch.mjs";
import { copyPlants } from "./plant-copy.mjs";
import { aiShellSection } from "./ai-shell-section.mjs";

const SELF = fileURLToPath(import.meta.url), ROOT = path.resolve(path.dirname(SELF), "..");
const SCRATCH = path.join(ROOT, "scratch", "ai-line"), SHOTS = process.env.AI_LINE_SHOTS || "";
const executablePath = [process.env.ETIUDA_CHROME, "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe", "/usr/bin/google-chrome", "/usr/bin/chromium",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].filter(Boolean).find((p) => fs.existsSync(p));
if (!executablePath) { process.stderr.write("No Chrome browser found to drive\n"); process.exit(1); }
let checks = 0, fails = 0, skipped = 0;
const ONLY = process.env.AI_LINE_ONLY || "";
let past = false;
function reach(...ids) { const run = !past; if (ONLY && ids.indexOf(ONLY) >= 0) past = true; return run; }
function check(id, ok, line, detail) {
  checks++; if (!ok) fails++;
  process.stdout.write((ok ? "  ok   " : "  FAIL ") + id + " " + line + (detail === undefined ? "" : ": " + JSON.stringify(detail).slice(0, 900)) + "\n");
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css", ".svg": "image/svg+xml", ".json": "application/json", ".png": "image/png", ".woff2": "font/woff2" };
const server = http.createServer((req, res) => {
  const file = path.resolve(ROOT, decodeURIComponent(String(req.url || "/").split("?")[0]).replace(/^\/+/, ""));
  if (!file.startsWith(ROOT + path.sep) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.statusCode = 404; res.end(); return; }
  res.setHeader("content-type", TYPES[path.extname(file)] || "application/octet-stream"); res.setHeader("cache-control", "no-store");
  res.end(fs.readFileSync(file));
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));

clearScratch(SCRATCH);
const S = await import("../src/studio.mjs");
const root = path.join(SCRATCH, "projects");
fs.mkdirSync(root, { recursive: true });
const dir = (await S.newProject(root, "Harbour", [{ code: "en", name: "English" }, { code: "pl", name: "Polish" }])).dir;
const moorings = (await S.addTag(dir, "shelf", { en: "Moorings", pl: "Cumowanie" })).tag.id;
const fuel = (await S.addTag(dir, "shelf", { en: "Fuel", pl: "Paliwo" })).tag.id;
await S.addTag(dir, "request", { en: "with a berth", pl: "z miejscem" }, { en: "a berth", pl: "miejsce" });
const odd = (await S.addCard(dir, moorings, "Berth <ready>", "Your berth is \"ready\" & lit.\n\n  Ask at the office.")).card.id;
const ex = (await S.addCard(dir, moorings, "Hours", "Open at eight.")).card.id;
await S.saveCard(dir, ex, { title: { pl: "Godziny" }, body: { pl: "Otwarte od ósmej." } });
await S.addCard(dir, fuel, "Fuel dock", "Fuel at the north quay.");
const storms = (await S.addTag(dir, "shelf", { en: "Storms", pl: "Sztormy" })).tag.id;
await S.addCard(dir, storms, "Storm warning", Array.from({ length: 60 }, (_, i) => "Line " + i + ": the boats at berth " + i + " are doubled up before the wind.").join("\n"));

const sh = aiShellSection({ root, scratch: SCRATCH, chosen: { file: "" }, Studio: S });
const ask = (channel, ...a) => sh.handlers[channel]({}, ...a.map((x) => (x === null ? undefined : x)));
const SAVED = await ask("studio:ai-save", "compatible", "https://gateway.example.test/v1/", "harbour-1", "k-1", false);
if (SAVED && SAVED.error) throw new Error("the lab could not save its service: " + JSON.stringify(SAVED));
sh.answer(() => ({ status: 500, bytes: Buffer.from("{}") }));   /* every send fails after the door has its bytes, so the page stays where it is */
const wire = (p) => Promise.resolve(p).then((v) => JSON.parse(JSON.stringify(Object.assign({ error: null }, v)))).catch((e) => ({ error: String((e && e.message) || e), said: (e && e.said) || null }));
let THEME = "light";
const handlers = {
  prefs: async () => ({ theme: THEME, lang: "en", tourSeen: true }),
  projects: async () => ({ root, made: true, projects: [{ dir, name: "Harbour" }] }),
  open: async (d) => { const o = await wire(S.openProject(d)); return Object.assign({}, o, { lint: Object.assign({ errors: 0, warnings: 0, rows: [] }, o.lint || {}), awaiting: o.awaiting || [] }); },
  tabs: async () => [],
  host: async () => ({ version: "0.1.0", theme: THEME, lang: "en", signIn: [], providers: [], tour: { offered: true, taken: true },
    langs: { builtIn: ["en", "pl"], endonyms: { en: "English", pl: "Polski" } }, tabs: { open: [{ dir, name: "Harbour" }], on: dir } }),
  licence: async () => ({ ok: true, by: "signin", provider: "google", email: "alex@example.invalid", name: "Alex" }),
  teams: async () => ({ ok: true, teams: [] }), proposals: async () => [], tour: async () => ({ offered: true, taken: true }), seatNames: async () => [],
  lintProject: async () => [], shortcuts: async () => ({}), cardHistory: (d, i) => wire(S.cardHistory(d, i)),
  saveCard: (d, id, patch) => wire(S.saveCard(d, id, patch)),
  aiSettings: () => ask("studio:ai-settings"), aiDrafts: (d) => ask("studio:ai-drafts", d),
  aiJobLine: (...a) => ask("studio:ai-job-line", ...a), aiJobSend: (...a) => ask("studio:ai-job-send", ...a), aiJobCancel: (...a) => ask("studio:ai-job-cancel", ...a),
};
async function boot(browser) {
  const page = await browser.newPage();
  page.__errs = [];
  page.on("pageerror", (e) => page.__errs.push(e.message));
  await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
  await page.exposeFunction("__studio", async (k, args) => { const fn = handlers[k]; if (!fn) return { ok: true }; try { return await fn(...(args || [])); } catch (e) { return { error: String((e && e.message) || e) }; } });
  await page.evaluateOnNewDocument(() => {
    try { localStorage.setItem("studio.tourDone", "1"); } catch (e) { /* no storage */ }
    window.STUDIO = new Proxy({}, { get(_t, k) {
      if (typeof k !== "string") return undefined;
      if (/^on[A-Z]/.test(k)) return () => {};
      return (...a) => window.__studio(k, JSON.parse(JSON.stringify(a.map((x) => (x === undefined ? null : x)))));
    } });
  });
  await page.goto("http://127.0.0.1:" + server.address().port + "/ui/index.html", { waitUntil: "load" });
  await page.waitForFunction(() => document.querySelectorAll("#main tr.pick").length >= 2, { timeout: 20000 });
  await page.waitForFunction(() => !document.querySelector(".e-launch-veil") && !document.body.classList.contains("e-launch") && !document.body.classList.contains("e-launch-out"), { timeout: 20000 });
  return page;
}
const frame = (page) => page.evaluate(() => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok))));
const act = (page, name) => page.evaluate((a) => { const b = document.createElement("button"); b.setAttribute("data-act", a); b.hidden = true; document.body.appendChild(b); b.click(); b.remove(); }, name);
const JOB = (job) => '.ai-job[data-ai-job^="' + job + '|"]';
const press = async (page, job, a) => { await page.evaluate((q) => document.querySelector(q).click(), JOB(job) + ' [data-act="' + a + '"]'); };
const sendThere = (page, job) => page.evaluate((q) => !!document.querySelector(q), JOB(job) + " [data-ai-send]");
async function askLine(page, job) {
  /* A pasted import offers the model once its text has been read. */
  await page.waitForSelector(JOB(job) + ' [data-act="ai-ask"]', { timeout: 8000 });
  await press(page, job, "ai-ask");
  await page.waitForFunction((q) => !!document.querySelector(q), { timeout: 8000 }, JOB(job) + " [data-ai-send]").catch(async (e) => {
    /* where it stopped, said: the leg's step, and what stands in the job's place and in its box */
    throw new Error(String(page.__step || job) + ", no line came: " + JSON.stringify(await page.evaluate((q) => { const j = document.querySelector(q), b = document.querySelector("#imText, #newCardSituation");
      return { place: j ? j.textContent.slice(0, 160) : "no job", off: j ? Array.from(j.querySelectorAll("[disabled]")).map((x) => x.textContent) : [], box: b ? b.value.slice(0, 60) : "no box" }; }, JOB(job))) + " " + e.message);
  });
  /* the message and the instruction as the person reads them: a pasted import's message is the box's own text, which the line does not draw again */
  return page.evaluate((q, boxed) => { const box = document.querySelector("#imText"), drawn = Array.from(document.querySelectorAll(q)).map((e) => e.textContent);
    return boxed && box && drawn.length === 1 ? [box.value].concat(drawn) : drawn; }, JOB(job) + " .ai-shown", job === "import");
}
async function sendLine(page, job) {
  const n = sh.sent.length;
  await press(page, job, "ai-send");
  await page.waitForFunction((q) => { const e = document.querySelector(q); return !!e && !e.querySelector("[data-ai-send]") && !e.querySelector('[role="status"]'); }, { timeout: 15000 }, JOB(job));
  return sh.sent.slice(n).map((r) => { const m = JSON.parse(r.body).messages; return { system: m[0].content, user: m[1].content, turns: m.length }; });
}
/** The new reply's category, chosen in its section as a press does. */
const pickCat = (page, id) => page.evaluate((x) => document.querySelector('.edw [data-act="nc-cat"][data-id="' + x + '"]').click(), id);
const fill = async (page, sel, words) => { await page.evaluate((q) => { const f = document.querySelector(q); f.focus(); f.select(); }, sel); await page.keyboard.press("Delete"); await page.evaluate((w) => document.execCommand("insertText", false, w), words); };
async function situation(page) { await act(page, "card-new"); await page.waitForSelector("#newCardSituation", { visible: true, timeout: 8000 }); }
async function importDoor(page) { await act(page, "import"); await page.waitForSelector("#imText", { visible: true, timeout: 8000 }); }
async function shot(page, name) { if (SHOTS) { await frame(page); await page.screenshot({ path: path.join(SHOTS, name + ".png") }); } }
const SHORT = "The berth was taken when the boat came in. \"We\" move it & say <sorry>.";
const LONG = Array.from({ length: 90 }, (_, i) => "Reply " + i + "\nThe boat at berth " + i + " is moved to the north quay before noon, and the office tells its owner.").join("\n\n") + "\n\nLAST LINE";
/** Ways a hand, or a program, changes a box; each leaves it holding something else. */
const EDITS = [
  ["a key typed", async (page, q) => { await page.focus(q); await page.keyboard.press("End"); await page.keyboard.type("x"); }],
  ["a cut", async (page, q) => { await page.evaluate((s) => { const f = document.querySelector(s); f.focus(); f.setSelectionRange(0, 3); document.execCommand("cut") || document.execCommand("delete"); }, q); }],
  ["a paste", async (page, q) => { await page.evaluate((s) => { const f = document.querySelector(s); f.focus(); f.setSelectionRange(0, 0); const dt = new DataTransfer(); dt.setData("text/plain", "Pasted. ");
    if (f.dispatchEvent(new ClipboardEvent("paste", { clipboardData: dt, bubbles: true, cancelable: true }))) document.execCommand("insertText", false, "Pasted. "); }, q); }],
  ["text dropped", async (page, q) => { await page.evaluate((s) => { const f = document.querySelector(s); f.setRangeText("Dropped. ", 0, 0); f.dispatchEvent(new InputEvent("input", { inputType: "insertFromDrop", bubbles: true })); }, q); }],
  ["an undo", async (page, q) => { await page.evaluate((s) => { document.querySelector(s).focus(); document.execCommand("undo"); }, q); }],
  ["a value set by a program", async (page, q) => { await page.evaluate((s) => { document.querySelector(s).value = "Put there by a program."; }, q); }],
];
async function edits(page, job, box) {
  const off = [];
  for (const [name, change] of EDITS) {
    page.__step = name;
    await fill(page, box, SHORT + " " + name);
    /* the caret moved first, so the browser keeps the added word as an undo step of its own and never takes the whole text back with it */
    if (name === "an undo") { await page.keyboard.press("Home"); await page.keyboard.type("more "); }
    await askLine(page, job);
    const n = sh.sent.length, was = await page.evaluate((q) => document.querySelector(q).value, box);
    await change(page, box);
    const now = await page.evaluate((q) => document.querySelector(q).value, box);
    if (name === "a value set by a program") await press(page, job, "ai-send");   /* no event tells the page, so the press finds it */
    await frame(page);
    if (now === was) off.push(name + ": the box did not change");
    if (await sendThere(page, job)) off.push(name + ": Send still stands");
    if (sh.sent.length !== n) off.push(name + ": sent");
    const held = await page.evaluate((q) => document.querySelector(q).value, box);
    if (held !== now) off.push(name + ": the box lost what was put in it");
    page.__step = name + ", asked again";
    const next = await askLine(page, job);
    if (next[0].indexOf(now.trim()) < 0) off.push(name + ": the next line does not show the new text");
    await press(page, job, "ai-cancel");
  }
  return off;
}

const browser = await puppeteer.launch({ executablePath, headless: true, args: ["--no-first-run", "--no-default-browser-check", "--disable-gpu"] });
const errs = [];
const block = async (id, fn) => { const page = await boot(browser); try { await fn(page); } catch (e) { check(id, false, "threw before its check", String((e && e.message) || e).slice(0, 700)); } errs.push(...page.__errs); await page.close(); };
try {
  if (reach("al1")) await block("al1", async (page) => {
    await situation(page); await fill(page, "#newCardSituation", SHORT);
    const drawn = await askLine(page, "situation"); await shot(page, "situation-short-light");
    const went = await sendLine(page, "situation");
    check("al1", went.length === 1 && went[0].turns === 2 && went[0].user === drawn[0] && went[0].system === drawn[1] && drawn[0].indexOf(SHORT) >= 0 && /Open at eight/.test(drawn[0]) && /with a berth/.test(drawn[0]),
      "a situation's line draws the message and the instruction the door is handed, character for character", { requests: went.length, message: drawn[0] && drawn[0].length, instruction: drawn[1] && drawn[1].length });
  });
  if (reach("al2")) await block("al2", async (page) => {
    await page.evaluate((x) => document.querySelector('#main tr.pick[data-id="' + x + '"] [data-act="card-edit"]').click(), odd);
    await page.waitForFunction((x) => !!document.querySelector('.edw[data-card="' + x + '"]'), { timeout: 8000 }, odd);
    await page.evaluate((x) => { const t = Array.from(document.querySelectorAll('.edw[data-card="' + x + '"] [data-act]')).find((b) => /^(PL|Polski|Polish)$/i.test(b.textContent.trim())); if (t) t.click(); }, odd);
    await page.waitForSelector(JOB("language") + ' [data-act="ai-ask"]', { timeout: 8000 });
    const drawn = await askLine(page, "language"); await shot(page, "translation-light");
    const went = await sendLine(page, "language");
    check("al2", went.length === 1 && went[0].user === drawn[0] && went[0].system === drawn[1] && /Berth <ready>\n\nYour berth is "ready" & lit\.\n\n {2}Ask at the office\./.test(drawn[0]) && /Otwarte od ósmej/.test(drawn[0]),
      "a translation's line draws the message and the instruction the door is handed, character for character", { requests: went.length, drawn: drawn[0] });
  });
  if (reach("al6")) await block("al6", async (page) => {
    await situation(page); await fill(page, "#newCardSituation", SHORT); await pickCat(page, storms);
    const drawn = await askLine(page, "situation");
    const at = await page.evaluate((q) => { const e = document.querySelector(q + " .ai-shown"), s = document.querySelector(q + " [data-ai-send]"); e.scrollTop = e.scrollHeight; s.scrollIntoView({ block: "nearest" });
      const r = document.createRange(), t = e.firstChild; r.setStart(t, t.length - 9); r.setEnd(t, t.length); const l = r.getBoundingClientRect(), b = e.getBoundingClientRect(), x = s.getBoundingClientRect();
      return { last: r.toString(), seen: l.bottom <= b.bottom + 1 && l.top >= b.top - 1, scrolls: e.scrollHeight > e.clientHeight, after: x.top >= b.bottom - 1, hit: document.elementFromPoint(x.left + x.width / 2, x.top + x.height / 2) === s }; }, JOB("situation"));
    check("al6", /Line 59/.test(drawn[0]) && /with a berth$/.test(drawn[0]) && at.last === drawn[0].slice(-9) && at.seen && at.scrolls && at.after && at.hit,
      "a long text is drawn whole in a place that scrolls to its last line, Send after it and in reach", at);
  });
  if (reach("al3")) await block("al3", async (page) => {
    await importDoor(page);
    for (const [name, words, many] of [["one part", SHORT, false], ["several parts", LONG + "\n\n" + LONG.replace(/berth/g, "mooring") + "\n\n" + LONG.replace(/boat/g, "ship"), true]]) {
      await fill(page, "#imText", words);
      const drawn = await askLine(page, "import");
      if (many) await shot(page, "import-long-" + THEME);
      const went = await sendLine(page, "import");
      let upTo = 0; const stretch = went.every((r) => { const i = drawn[0].indexOf(r.user); const ok = i >= 0 && !drawn[0].slice(upTo, Math.max(upTo, i)).trim(); upTo = Math.max(upTo, i + r.user.length); return ok && r.system === drawn[1]; });
      check("al3", drawn[0] === words && went.length >= (many ? 2 : 1) && stretch && (many || went[0].user === words) && upTo === words.length && /Moorings/.test(drawn[1]) && /with a berth/.test(drawn[1]),
        "an import's message is its box's own text, drawn once, and its instruction, the names in it, is drawn; the door is handed stretches of that text, " + name, { characters: words.length, requests: went.length, upTo, same: drawn[0] === words, at: went.map((r) => [drawn[0].indexOf(r.user), r.user.length, r.system === drawn[1]]) });
    }
  });
  if (reach("al4")) await block("al4", async (page) => {
    await situation(page);
    const off = await edits(page, "situation", "#newCardSituation");
    await fill(page, "#newCardSituation", SHORT); await askLine(page, "situation");
    await pickCat(page, fuel); await frame(page);
    if (await sendThere(page, "situation")) off.push("another category: Send still stands");
    const next = await askLine(page, "situation");
    if (!/north quay/.test(next[0]) || /Open at eight/.test(next[0])) off.push("another category: the next line shows the category before's replies");
    check("al4", off.length === 0, "every change to the situation's box or its category takes Send away until Ask is pressed again, and the next line shows what stands then", off);
  });
  if (reach("al5")) await block("al5", async (page) => {
    await importDoor(page);
    const off = await edits(page, "import", "#imText");
    check("al5", off.length === 0, "every change to the import's box takes Send away until Ask is pressed again, and the next line shows what stands then", off);
  });
  if (reach("al7")) await block("al7", async (page) => {
    await page.evaluate((x) => document.querySelector('#main tr.pick[data-id="' + x + '"] [data-act="card-edit"]').click(), ex);
    await page.waitForFunction((x) => !!document.querySelector('.edw[data-card="' + x + '"]'), { timeout: 8000 }, ex);
    const w = '.edw[data-card="' + ex + '"]';
    await situation(page); await fill(page, "#newCardSituation", SHORT); await askLine(page, "situation");
    /* the two editors stand one over the other: a press brings the reply's to the front, as a person's would */
    await page.evaluate((q) => document.querySelector(q + " .edw-head").dispatchEvent(new PointerEvent("pointerdown", { bubbles: true })), w);
    await page.waitForFunction((q) => !document.querySelector(q).classList.contains("ed-back"), { timeout: 8000 }, w);
    await page.evaluate((q) => { const f = document.querySelector(q + ' textarea[data-f="body"]'); f.focus(); f.select(); }, w);
    await page.keyboard.type("Open at nine.");
    await page.evaluate((q) => document.querySelector(q + ' [data-act="ce-save"]').click(), w);
    const gone = await page.waitForFunction((q) => !document.querySelector(q), { timeout: 8000 }, JOB("situation") + " [data-ai-send]").then(() => true, () => false);
    const next = gone ? await askLine(page, "situation") : [""];
    check("al7", gone && /Open at nine/.test(next[0]), "a reply the line shows as an example, saved in its own window, takes Send away, and the next line shows it as saved",
      { gone, disk: (await S.openProject(dir)).draft.cards.find((c) => c.id === ex).body.en });
  });
  if (SHOTS && !ONLY) {
    THEME = "dark";
    await block("shots", async (page) => { await situation(page); await fill(page, "#newCardSituation", SHORT); await askLine(page, "situation"); await shot(page, "situation-short-dark");
      await page.evaluate((q) => { document.querySelector(q + " details").open = true; }, JOB("situation")); await shot(page, "situation-instruction-dark"); });
    await block("shots", async (page) => { await importDoor(page); await fill(page, "#imText", LONG); await askLine(page, "import"); await shot(page, "import-long-dark");
      await page.evaluate((q) => { document.querySelector(q + " details").open = true; }, JOB("import")); await shot(page, "import-instruction-dark"); });
    THEME = "light";
    await block("shots", async (page) => { await situation(page); await fill(page, "#newCardSituation", SHORT); await askLine(page, "situation");
      await page.evaluate((q) => { document.querySelector(q + " details").open = true; }, JOB("situation")); await shot(page, "situation-instruction-light"); });
  }
} finally { await browser.close(); server.close(); }
check("alE", errs.length === 0, "no page error", errs.slice(0, 3));
if (!ONLY) copyPlants({ root: ROOT, self: SELF, label: "ai-line", onlyVar: "AI_LINE_ONLY", timeout: 240000,
  check: (ok, line) => check("plant", ok, line), skip: (line) => { skipped++; process.stdout.write("  skip " + line + "\n"); },
  plants: [
    { mark: "ai-line-stands", leg: "al4", rel: "ui/app.js", line: "    return true;" },
{ mark: "ai-line-shown", leg: "al6", rel: "ui/app.js", line: '    return (boxed ? "" : \'<div class="ai-shown" tabindex="0">\' + esc(message.slice(0, 400)) + "</div>")' },
  ] });
dropScratch(SCRATCH, "tests/ai-line.mjs");
process.stdout.write("ai-line: " + checks + " check(s), " + fails + " failure(s), " + skipped + " skipped\n");
process.exit(fails ? 1 : 0);
