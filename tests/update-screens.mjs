/* THE UPDATE ON STUDIO'S PAGE: node tests/update-screens.mjs
 *
 * gate-kind: node
 *
 * What the shell judges is tests/update-studio.mjs's; what ui/update-offer.js shows of it is held here, on ui/index.html in headless
 * Chrome served over a local port, its bridge a stand-in whose state this file pushes and whose acts it records. The words are the
 * designer's, copied here by hand. About in the signed-out Menu is tests/signed-out.mjs's so4.
 *
 *   us1  at the gap an offer comes by itself, 344 px wide, taking no focus, under the Menu's button, which wears the dot
 *   us2  with the Menu open it stands beside the About row, which wears the mark; a press inside it keeps the Menu
 *   us3  downloading: Cancel stays the same node while the numbers move, and the ring fills; ready says Restart installs it
 *   us4  no bubble while About is in front, and About's row holds the same words and act
 *   us5  closed for this step it stays away, and a new step brings it
 *   us6  not while something is typed: a key in the last 20 seconds, or a field holding the keyboard with words
 *   us7  a key folds it, it comes again ten minutes later, not before, and no window of Studio's is under it
 *   us8  Restart asks first where an AI job is still being prepared, and the shell's "asks" the same
 *   us9  Restart is refused while something is being sent, by the four titles, Close alone; "busy" from the shell the same
 *   us10 an import still being drafted is asked about from About
 *   us11 the cover: everything beneath inert, no key reaching the page, the minimise button answering
 *   us12 a Restart pressed here that changed nothing is answered at once
 *   us13 the first start of the new version says it once; an administrator's and a by-hand computer show no mark and no bubble
 *   us14 the Polish of the bubble, the question, the held Restart and About
 *   us15 amber on the Menu's button wins over the mark, and the About row keeps its violet
 *   us16 the second press of a double click does nothing on the button the first put there, in the bubble and in About's row, signed in
 *        or not; a key's press counts
 *   usE  no page error
 *   us0  every leg ran
 *
 * PROVED BY MAKING IT FAIL, in a scratch copy of the tree (tests/plant-copy.mjs); UPDATE_SCREENS_ONLY=<leg> runs that leg alone.
 */
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";
import { copyPlants } from "./plant-copy.mjs";

const SELF = fileURLToPath(import.meta.url);
const ROOT = path.resolve(path.dirname(SELF), "..");
const executablePath = [process.env.ETIUDA_CHROME, "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe", "/usr/bin/google-chrome", "/usr/bin/chromium",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].filter(Boolean).find((p) => fs.existsSync(p));
if (!executablePath) { process.stderr.write("No Chrome browser found to drive\n"); process.exit(1); }

let checks = 0, fails = 0, skipped = 0;
const skip = (line) => { skipped++; process.stdout.write("  skip " + line + "\n"); };
const ONLY = process.env.UPDATE_SCREENS_ONLY || "";
function check(id, ok, line, detail) {
  if (typeof ok === "string" || line === undefined) { detail = undefined; line = ok; ok = id; id = "~"; }
  checks++;
  if (!ok) fails++;
  process.stdout.write((ok ? "  ok   " : "  FAIL ") + id + " " + line + (ok || detail === undefined ? "" : ": " + JSON.stringify(detail)) + "\n");
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;
const flat = (s) => String(s || "").replace(/[\s\u00a0\u2060]+/g, " ").trim();

const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css",
  ".svg": "image/svg+xml", ".json": "application/json", ".png": "image/png", ".woff2": "font/woff2" };
const server = http.createServer((req, res) => {
  const file = path.resolve(ROOT, decodeURIComponent(String(req.url || "/").split("?")[0]).replace(/^\/+/, ""));
  if (!file.startsWith(ROOT + path.sep) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.statusCode = 404; res.end(); return; }
  res.setHeader("content-type", TYPES[path.extname(file)] || "application/octet-stream");
  res.setHeader("cache-control", "no-store");
  res.end(fs.readFileSync(file));
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const URL_PAGE = "http://127.0.0.1:" + server.address().port + "/ui/index.html";

/* ---- the bridge: one catalog, the update state this file pushes, and every act recorded ----------------------------------------- */
const bridge = (o) => `(() => {
  const O = ${J(o)};
  const CARDS = [{ id: "c1", intents: ["greeting"], shelf: "intro", title: { en: "First card" }, body: { en: "Hello.", pl: "Witaj." } }];
  const CATALOG = { dir: "C:/synth/sample-cat", name: "Sample Catalog", fileName: "sample-cat",
    project: { id: "sample", rev: 1, langs: ["en", "pl"], name: "Sample Catalog", endsMeant: [] },
    draft: { id: "sample", name: "Sample Catalog", lang: "en", langs: [{ code: "en", name: "EN" }, { code: "pl", name: "PL" }],
      tags: [{ id: "greeting", kind: "intent", label: { en: "Greeting" } }, { id: "intro", kind: "shelf", label: { en: "Intro" } }],
      cards: CARDS, facts: "", variables: { list: [] } },
    langs: { rows: [{ code: "en", name: "EN", active: true }, { code: "pl", name: "PL", active: true }], primary: "en" },
    counts: { cards: 1, intents: 1, cats: 1, trash: 0 }, editions: [],
    lint: { errors: 0, warnings: 0, awaiting: 0, suggestions: 0, list: [] }, awaiting: [], tokens: [], likely: [],
    looks: { intro: { hue: "blue", icon: "cards" } }, changes: 0, linked: null };
  const U = window.__u = { state: O.state, acts: [], pages: 0, windows: [], reply: "done", cb: null, skew: 0,
    push(s) { U.state = s; if (U.cb) U.cb(s); } };
  const realNow = Date.now.bind(Date);
  Date.now = () => realNow() + U.skew;
  const handlers = {
    prefs: async () => ({ theme: O.theme, lang: O.lang, tourSeen: true }),
    host: async () => ({ platform: "win32", version: "2.0.0", released: "2026-11-02", minEngine: "2.0.0", theme: O.theme, lang: O.lang, signIn: ["google"], providers: ["google"], tour: { offered: true, taken: true },
      tabs: { open: [{ dir: CATALOG.dir, name: CATALOG.name, rev: 1, id: "sample" }], on: CATALOG.dir } }),
    projects: async () => ({ root: "C:/synth", made: true, projects: [{ dir: CATALOG.dir, name: CATALOG.name, counts: CATALOG.counts }] }),
    open: async () => JSON.parse(JSON.stringify(CATALOG)),
    tabs: async () => [], licence: async () => (O.out ? { ok: true, by: null, works: false, signIn: ["google"], licence: { status: "none", trial: null } }
      : { ok: true, by: "signin", provider: "google", email: "alex@example.invalid", name: "Alex", works: true }),
    teams: async () => ({ ok: true, teams: [] }), proposals: async () => [], aiDrafts: async () => [],
    aiSettings: async () => ({ provider: "own", address: "https://model.invalid", model: "m" }),
    aiJobLine: async (dir, job, card, lang, words) => ({ line: { chars: String(words || "").length, parts: 1, host: "model.invalid", model: "m", stamp: "s" } }),
    aiJobSend: () => new Promise(() => {}),
    aiJobCancel: async () => ({}),
    tour: async () => ({ offered: true, taken: true }), maker: async () => ({ ok: true }), signing: async () => ({ ok: true }),
    seatNames: async () => [], lintProject: async () => [], shortcuts: async () => ({}), agreement: async () => ({ text: "Agreement" }),
    minimize: () => { U.windows.push("min"); },
    updateState: async () => U.state,
    onUpdate: (fn) => { U.cb = fn; },
    updateAct: async (name, arg) => { U.acts.push(arg === undefined ? name : name + ":" + arg); return name === "restart" ? U.reply : "done"; },
    updateOpen: () => { U.pages++; },
  };
  window.STUDIO = new Proxy({}, { get(_t, k) { if (k in handlers) return handlers[k]; if (typeof k === "string" && k.startsWith("on")) return () => {}; return async () => ({ ok: true }); } });
})();`;

const MB = 1048576;
const ST = (o) => Object.assign({ is: "out", version: "2.1.0", old: "2.0.0", released: "2026-12-16", size: 256 * MB, got: 0, need: 0,
  cause: "", act: "restart", allUsers: false, closed: "", loses: false }, o);
const DAY = (lang) => (lang === "pl" ? "16 gru" : "16 Dec") + (new Date().getFullYear() === 2026 ? "" : " 2026");
const errs = [];
let browser = null;

async function boot(o) {
  const cfg = Object.assign({ lang: "en", theme: "light", w: 1280, h: 860, state: ST({ is: "newest", version: "" }) }, o);
  const page = await browser.newPage();
  page.on("pageerror", (e) => errs.push(e.message));
  await page.setViewport({ width: cfg.w, height: cfg.h });
  await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "no-preference" }]);
  await page.evaluateOnNewDocument(bridge(cfg));
  await page.goto(URL_PAGE, { waitUntil: "load" });
  await page.waitForFunction((out) => !document.querySelector(".e-launch-veil") && !!document.querySelector("#btnMenu svg")
    && !!document.querySelector(out ? ".si-door" : "#main tr.pick"), { timeout: 30000 }, !!cfg.out);
  await sleep(300);
  return page;
}
const push = (page, s) => page.evaluate((x) => window.__u.push(x), s);
const later = (page, ms) => page.evaluate((x) => { window.__u.skew += x; }, ms);
const acts = (page) => page.evaluate(() => window.__u.acts.slice());
/* The bubble as the eye reads it, or null. */
const bubble = (page) => page.evaluate(() => {
  const b = document.querySelector("#eUpdBub");
  if (!b || b.style.visibility === "hidden") return null;
  const r = b.getBoundingClientRect(), last = b.querySelector(".upq-a>button:last-child").getBoundingClientRect();
  return { title: b.querySelector("h3").textContent, line: b.querySelector(".upb-p").textContent, acts: [...b.querySelectorAll("[data-up]")].map((x) => x.textContent),
    role: b.getAttribute("role"), width: Math.round(r.width), inside: r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight,
    last: [Math.round(last.right), Math.round(last.top)], side: b.getAttribute("data-side"), bar: !b.querySelector(".upb-bar").hasAttribute("data-off"),
    focusIn: b.contains(document.activeElement) };
});
async function until(page, test, ms) {
  const end = Date.now() + (ms || 4000);
  for (;;) {
    const b = await bubble(page);
    if (test(b) || Date.now() > end) return b;
    await sleep(100);
  }
}
const shown = (page) => until(page, (x) => !!x);
const gone = (page) => until(page, (x) => !x);
/* The bubble waited for and found not to come: longer than the tick. */
const stays = async (page) => { await sleep(1500); return bubble(page); };
const press = (page, what) => page.click('#eUpdBub [data-up="' + what + '"]');
const act = (page, name) => page.evaluate((a) => { const b = document.createElement("button"); b.setAttribute("data-act", a); b.hidden = true; document.body.appendChild(b); b.click(); b.remove(); }, name);
const about = (page) => page.evaluate(() => {
  const r = document.querySelector(".ab-ver");
  if (!r || !r.getClientRects().length) return null;
  const cap = r.querySelector(".ab-cap");
  return { num: r.querySelector(".ab-num").textContent, cap: cap ? cap.innerText.split("\n") : [], acts: [...r.querySelectorAll(".up-ab button")].map((x) => x.textContent) };
});
const marks = (page) => page.evaluate(() => ["#updDot", "#updRow"].map((q) => {
  const d = document.querySelector(q);
  if (!d || d.hidden || !d.getClientRects().length) return "";
  return d.classList.contains("ring") ? "ring:" + d.style.getPropertyValue("--got") : "dot";
}).join(","));
const menu = async (page) => { await page.click("#btnMenu"); await sleep(250); };
const openAbout = async (page) => { await act(page, "about"); await page.waitForSelector(".ab-ver", { visible: true, timeout: 8000 }); await sleep(250); };
/* The tip's centre against the control it should point at. */
const points = (page, sel) => page.evaluate((s) => {
  const b = document.querySelector("#eUpdBub"), tip = b.querySelector(":scope > .bub-tip").getBoundingClientRect(), r = document.querySelector(s).getBoundingClientRect();
  const side = b.getAttribute("data-side"), along = side === "below" ? tip.left + tip.width / 2 : tip.top + tip.height / 2;
  return { side, on: along >= (side === "below" ? r.left : r.top) - 1 && along <= (side === "below" ? r.right : r.bottom) + 1 };
}, sel);
const READY = () => ST({ is: "ready", got: 256 * MB });

const LEGS = [];
const leg = (id, fn) => LEGS.push([id, fn]);

leg("us1", async (id) => {
  const page = await boot();
  await push(page, ST({}));
  const b = await shown(page), at = b && await points(page, "#btnMenu"), m = await marks(page);
  const violet = await page.evaluate(() => { const d = document.querySelector("#updDot"), p = document.createElement("i"); p.style.color = "var(--mark)"; document.body.appendChild(p);
    const same = getComputedStyle(d).backgroundColor === getComputedStyle(p).color; p.remove(); return same && document.querySelector("#btnMenu").getAttribute("aria-describedby") === "updDot"; });
  check(id, !!b && b.title === "Version 2.1.0 is available" && flat(b.line) === DAY("en") + ", 256 MB" && J(b.acts) === J(["See what's new", "Close", "Download"])
    && b.role === "status" && b.width === 344 && b.inside && !b.focusIn && !b.bar && at.side === "below" && at.on && m === "dot," && violet,
    "an offer comes by itself under the Menu's button, which wears a violet dot, and takes no focus", { b, at, m, violet });
  await page.close();
});
leg("us2", async (id) => {
  const page = await boot();
  await push(page, ST({}));
  await shown(page);
  await menu(page);
  const at = await points(page, '#menuList [data-act="about"]'), m = await marks(page);
  await page.click("#eUpdBub h3");
  await sleep(200);
  const open = await page.evaluate(() => !document.querySelector("#menuList").hidden);
  await press(page, "see");
  await sleep(200);
  const stillOpen = await page.evaluate(() => !document.querySelector("#menuList").hidden && window.__u.pages === 1);
  await menu(page);
  const back = await points(page, "#btnMenu");
  check(id, at.side === "left" && at.on && m === "dot,dot" && open && stillOpen && back.side === "below" && back.on,
    "with the Menu open it stands beside the About row, which wears the dot; a press inside keeps the Menu; See what's new opens the page", { at, m, open, stillOpen, back });
  await page.close();
});
leg("us3", async (id) => {
  const page = await boot();
  await push(page, ST({}));
  const a = await shown(page);
  await press(page, "download");
  await push(page, ST({ is: "downloading", got: 94 * MB }));
  const b = await until(page, (x) => !!x && x.bar);
  const node = await page.$('#eUpdBub [data-up="cancel"]');
  await push(page, ST({ is: "downloading", got: 128 * MB }));
  const c = await until(page, (x) => !!x && flat(x.line) === "128 of 256 MB");
  const kept = await node.evaluate((n) => n.isConnected), m = await marks(page);
  await push(page, READY());
  const d = await until(page, (x) => !!x && !x.bar && x.acts.indexOf("Restart") >= 0);
  await push(page, ST({ is: "ready", got: 256 * MB, allUsers: true }));
  const e = await until(page, (x) => !!x && x.line.indexOf("Windows") > 0);
  const same = [b, d].every((x) => x && x.last[0] === a.last[0] && x.last[1] === a.last[1]);
  check(id, !!b && b.title === "Downloading version 2.1.0" && flat(b.line) === "94 of 256 MB" && J(b.acts) === J(["See what's new", "Close", "Cancel"]) && !!c && kept
    && m === "ring:0.500," && !!d && d.title === "Version 2.1.0 is ready" && d.line === "Restart installs it." && !!e
    && flat(e.line) === "Restart installs it. Windows may ask for permission." && same && J(await acts(page)) === J(["download"]),
    "Cancel is the same node while the numbers move, the ring fills, and the last button stands in one place", { b, c, d, e, m, a, same });
  await page.close();
});
leg("us4", async (id) => {
  const page = await boot();
  await push(page, ST({}));
  const first = await shown(page);
  await menu(page);
  await page.click('#menuList [data-act="about"]');
  await page.waitForSelector(".ab-ver", { visible: true, timeout: 8000 });
  const under = await gone(page), a = await about(page);
  await push(page, ST({ is: "downloading", got: 94 * MB }));
  await sleep(300);
  const b = await about(page), none = await bubble(page);
  await push(page, ST({ is: "out", got: 94 * MB }));
  await sleep(200);
  const c = await about(page);
  await page.click('.ab-ver [data-up="download"]');
  await sleep(200);
  check(id, !!first && under === null && !!a && a.num === "2.0.0" && a.cap.length === 2 && /^the version on this computer, built on \d{1,2} [A-Z][a-z]{2}( \d{4})?$/.test(flat(a.cap[0]))
    && flat(a.cap[1]) === "Version 2.1.0 is available. " + DAY("en") + ", 256 MB." && J(a.acts) === J(["Download", "See what's new"])
    && flat(b.cap[1]) === "Downloading version 2.1.0. 94 of 256 MB." && J(b.acts) === J(["Cancel", "See what's new"]) && none === null
    && flat(c.cap[1]) === "Version 2.1.0 is available. 94 of 256 MB downloaded." && J(await acts(page)) === J(["download"]),
    "no bubble while About is in front, and its row holds the same words and act", { first: !!first, under, a, b, c });
  await page.close();
});
leg("us5", async (id) => {
  const page = await boot();
  await push(page, READY());
  await shown(page);
  await press(page, "close");
  const a = await gone(page), sent = await acts(page), m = await marks(page);
  await push(page, ST({ is: "ready", got: 256 * MB, closed: "ready" }));
  const b = await stays(page);
  const other = await boot({ state: ST({ is: "ready", got: 256 * MB, closed: "ready" }) });
  const d = await stays(other);
  await push(other, ST({ is: "ready", got: 256 * MB, closed: "out" }));
  const c = await shown(other);
  check(id, a === null && J(sent) === J(["closed:ready"]) && m === "dot," && b === null && !!c && c.title === "Version 2.1.0 is ready" && d === null,
    "closed for this step it stays away and the dot stays, and a start after the close shows none; closed at the offer, it comes back at ready", { a, sent, m, b, c: !!c, d });
  await page.close();
  await other.close();
});
leg("us6", async (id) => {
  const page = await boot();
  await page.keyboard.press("Shift");
  await push(page, ST({}));
  const a = await stays(page);
  await later(page, 21000);
  const b = await shown(page);
  const field = await boot();
  await field.evaluate(() => { const i = document.createElement("textarea"); i.id = "probeText"; document.body.appendChild(i); i.focus(); });
  await field.keyboard.type("half a sentence");
  await later(field, 21000);
  await push(field, ST({}));
  const c = await stays(field);
  await field.evaluate(() => document.activeElement.blur());
  const d = await shown(field);
  const found = await boot();
  await found.evaluate(() => { const i = document.createElement("input"); i.id = "probeFind"; document.body.appendChild(i); i.focus(); });
  await found.keyboard.type("berth");
  await later(found, 21000);
  await push(found, ST({}));
  const e = await shown(found);
  check(id, a === null && !!b && c === null && !!d && !!e, "not within 20 seconds of a key, nor while a field holds the keyboard with words; a search field holds none",
    { a, b: !!b, c, d: !!d, e: !!e });
  await page.close();
  await field.close();
  await found.close();
});
leg("us7", async (id) => {
  const page = await boot();
  await push(page, ST({}));
  await shown(page);
  await page.keyboard.press("x");
  const a = await gone(page);
  await later(page, 9 * 60000);
  const b = await stays(page);
  await later(page, 2 * 60000);
  const c = await shown(page);
  await act(page, "card-new");
  await page.waitForSelector(".edw:not([hidden])", { timeout: 8000 });
  const d = await gone(page);
  check(id, a === null && b === null && !!c && d === null && !(await acts(page)).length, "a key folds it without telling the shell, ten minutes bring it again, and a window over the page takes it",
    { a, b, c: !!c, d, acts: await acts(page) });
  await page.close();
});
leg("us8", async (id) => {
  const page = await boot();
  await push(page, ST({ is: "ready", got: 256 * MB, loses: true }));
  await shown(page);
  await press(page, "restart");
  const q = await until(page, (x) => !!x && x.title === "Restart Etiuda Studio?"), sent = await acts(page);
  await press(page, "unask");
  await until(page, (x) => !!x && x.title === "Version 2.1.0 is ready");
  await press(page, "restart");
  await until(page, (x) => !!x && x.title === "Restart Etiuda Studio?");
  await press(page, "sure");
  await sleep(300);
  const yes = await acts(page);
  const asks = await boot();
  await push(asks, READY());
  await shown(asks);
  await asks.evaluate(() => { window.__u.reply = "asks"; });
  await press(asks, "restart");
  const q2 = await until(asks, (x) => !!x && x.title === "Restart Etiuda Studio?");
  check(id, !!q && q.line === "The AI answer still being prepared will be lost." && q.role === "alertdialog" && q.focusIn && J(q.acts) === J(["Restart", "Cancel"])
    && !sent.length && J(yes) === J(["restart:true"]) && !!q2 && q2.title === "Restart Etiuda Studio?" && J(await acts(asks)) === J(["restart"]),
    "Restart asks before the AI answer is lost, with the keyboard in the question, and goes on with the yes", { q, sent, yes, q2 });
  await page.close();
  await asks.close();
});
leg("us9", async (id) => {
  const TITLES = { publish: "Publishing is still under way", import: "An import is still under way",
    answers: "Answers in Review are still being saved", invitations: "Invitations are still being sent" };
  const page = await boot();
  await push(page, READY());
  await shown(page);
  const got = {};
  for (const why of Object.keys(TITLES)) {
    await page.evaluate((w) => { window.STUDIO_HOLD.busy = () => w; }, why);
    await press(page, "restart");
    const q = await until(page, (x) => !!x && x.title === TITLES[why]);
    got[why] = !!q && q.title === TITLES[why] && q.line === "Nothing was interrupted. Restart works once it has finished." && J(q.acts) === J(["Close"]) && q.role === "alertdialog";
    await press(page, "unask");
    await until(page, (x) => !!x && x.title === "Version 2.1.0 is ready");
  }
  const sent = await acts(page);
  /* the shell's answer, where the sending began after the page was asked */
  await page.evaluate(() => { let n = 0; window.STUDIO_HOLD.busy = () => (n++ ? "publish" : ""); window.__u.reply = "busy"; });
  await press(page, "restart");
  const q = await until(page, (x) => !!x && x.title === "Publishing is still under way");
  check(id, Object.keys(got).length === 4 && Object.values(got).every(Boolean) && !sent.length && !!q && q.title === "Publishing is still under way" && J(await acts(page)) === J(["restart"]),
    "Restart is refused with the title of what is being sent, Close alone, and the shell's busy says the same", { got, sent, q });
  await page.close();
});
leg("us10", async (id) => {
  const page = await boot();
  await act(page, "import");
  await page.waitForSelector("#imText", { visible: true, timeout: 8000 });
  await page.focus("#imText");
  await page.evaluate(() => document.execCommand("insertText", false, "A line about the berth."));
  const line = '.ai-job[data-ai-job^="import|"]';
  await page.waitForSelector(line + ' [data-act="ai-ask"]', { timeout: 8000 });
  await page.evaluate((s) => document.querySelector(s + ' [data-act="ai-ask"]').click(), line);
  await page.waitForSelector(line + " [data-ai-send]", { timeout: 8000 });
  await page.evaluate((s) => document.querySelector(s + " [data-ai-send]").click(), line);
  await page.waitForSelector(line + ' [role="status"]', { timeout: 8000 });
  await push(page, READY());
  await openAbout(page);
  await page.click('.ab-ver [data-up="restart"]');
  const q = await until(page, (x) => !!x && x.title === "Restart Etiuda Studio?");
  const at = q && await points(page, '.ab-ver [data-up="restart"]');
  check(id, !!q && q.line === "The AI answer still being prepared will be lost." && at.on && !(await acts(page)).length,
    "an import still being drafted is asked about from About, at its Restart", { q, at });
  await page.close();
});
leg("us11", async (id) => {
  const page = await boot();
  await menu(page);
  await push(page, ST({ is: "preparing", got: 256 * MB }));
  await page.waitForSelector("#eUpdCover", { timeout: 8000 });
  await sleep(300);
  await page.evaluate(() => { window.__keys = []; window.addEventListener("keydown", (e) => window.__keys.push(e.key), true); });
  await page.keyboard.press("Escape");
  await page.keyboard.down("Control"); await page.keyboard.press("w"); await page.keyboard.up("Control");
  await page.keyboard.press("Tab");
  const r = await page.evaluate(() => {
    const out = (q) => { const e = document.querySelector(q); return !!e && !!e.closest("[inert]"); };
    const c = document.querySelector("#eUpdCover");
    return { main: out("#main"), rail: out("#rail"), tabs: out("#tabs"), menu: out("#btnMenu"), close: out("#winClose"), max: out("#winMax"), min: out("#winMin"), menuShut: document.querySelector("#menuList").hidden,
      said: c.textContent, top: Math.round(c.getBoundingClientRect().top), band: Math.round(document.querySelector("#band").getBoundingClientRect().bottom),
      focus: document.activeElement && document.activeElement.id, keys: window.__keys };
  });
  await page.click("#winMin");
  await sleep(200);
  const mini = await page.evaluate(() => window.__u.windows.slice());
  check(id, r.main && r.rail && r.tabs && r.menu && r.close && r.max && !r.min && r.menuShut && flat(r.said) === "Preparing version 2.1.0Etiuda Studio then closes and opens again."
    && r.top === r.band && r.focus === "winMin" && !r.keys.length && mini.length === 1,
    "everything beneath is inert and no key reaches the page; the minimise button answers", { r, mini });
  await page.close();
});
leg("us12", async (id) => {
  const page = await boot();
  await push(page, READY());
  await shown(page);
  await press(page, "restart");
  await push(page, ST({ is: "preparing", got: 256 * MB }));
  await sleep(200);
  await push(page, ST({ is: "refused", cause: "permission", got: 256 * MB }));
  const b = await until(page, (x) => !!x && x.title === "Version 2.1.0 was not installed", 2000);
  check(id, !!b && flat(b.line) === "Windows did not give permission. Nothing was changed, and the new version is still ready." && J(b.acts) === J(["See what's new", "Close", "Try again"]),
    "a Restart that changed nothing is answered at once, though a key was pressed", b);
  await page.close();
});
leg("us13", async (id) => {
  const page = await boot({ state: ST({ is: "installed" }) });
  await page.waitForSelector(".up-toast", { timeout: 8000 });
  const said = await page.evaluate(() => [...document.querySelectorAll(".up-toast")].map((x) => x.textContent));
  await push(page, ST({ is: "installed" }));
  const again = await page.evaluate(() => document.querySelectorAll(".up-toast").length);
  const sent = await acts(page);
  await push(page, ST({ is: "admin", act: "" }));
  await openAbout(page);
  const admin = { b: await stays(page), m: await marks(page), a: await about(page) };
  await push(page, ST({ is: "out", act: "folder" }));
  await sleep(300);
  const hand = { m: await marks(page), a: await about(page) };
  check(id, J(said) === J(["Version 2.1.0 is installed"]) && again === 1 && J(sent) === J(["closed:installed"])
    && admin.b === null && admin.m === "," && flat(admin.a.cap[1]) === "Newest available: 2.1.0. An administrator installs it on this computer." && J(admin.a.acts) === J(["See what's new"])
    && hand.m === "," && flat(hand.a.cap[1]) === "Newest available: 2.1.0. On this computer it is installed by running its installer." && J(hand.a.acts) === J(["Download", "See what's new"]),
    "the new version is said once; where someone else or the installer installs it, About alone says it", { said, again, sent, admin, hand });
  await page.close();
});
leg("us14", async (id) => {
  const page = await boot({ lang: "pl" });
  await push(page, ST({}));
  const a = await shown(page);
  await push(page, ST({ is: "ready", got: 256 * MB, loses: true }));
  await until(page, (x) => !!x && x.title === "Wersja 2.1.0 jest gotowa");
  await press(page, "restart");
  const q = await until(page, (x) => !!x && x.role === "alertdialog");
  await press(page, "unask");
  await page.evaluate(() => { window.STUDIO_HOLD.busy = () => "invitations"; });
  await until(page, (x) => !!x && x.role === "status");
  await press(page, "restart");
  const h = await until(page, (x) => !!x && x.role === "alertdialog");
  await openAbout(page);
  const ab = await about(page);
  check(id, !!a && a.title === "Dostępna jest wersja 2.1.0" && flat(a.line) === DAY("pl") + ", 256 MB" && J(a.acts) === J(["Co nowego", "Zamknij", "Pobierz"])
    && !!q && q.title === "Uruchomić ponownie Etiudę Studio?" && flat(q.line) === "Przygotowywana odpowiedź AI zostanie utracona." && J(q.acts) === J(["Uruchom ponownie", "Anuluj"])
    && !!h && h.title === "Zaproszenia są jeszcze wysyłane" && flat(h.line) === "Niczego nie przerwano. Ponowne uruchomienie będzie możliwe po zakończeniu." && J(h.acts) === J(["Zamknij"])
    && /^wersja na tym komputerze, z \d{1,2} \S+( \d{4})?$/.test(flat(ab.cap[0])),
    "the Polish of the offer, the question, the held Restart and About", { a, q, h, ab });
  await page.close();
});
leg("us15", async (id) => {
  const page = await boot();
  await push(page, ST({}));
  await shown(page);
  await page.evaluate(() => document.querySelector("#btnMenu").classList.add("adm-ask-dot"));
  const on = await page.evaluate(() => ({ dot: getComputedStyle(document.querySelector("#updDot")).display, amber: getComputedStyle(document.querySelector("#btnMenu"), "::after").content }));
  await menu(page);
  const row = await page.evaluate(() => getComputedStyle(document.querySelector("#updRow")).display);
  check(id, on.dot === "none" && on.amber !== "none" && row !== "none", "amber wins on the Menu's button, and the About row keeps its violet", { on, row });
  await page.close();
});

/* Two presses on one spot as a double click sends them, the page's next step arriving between; answers what stood under the second. */
async function twicePressed(page, sel, next) {
  const box = await (await page.$(sel)).boundingBox(), x = box.x + box.width / 2, y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down({ clickCount: 1 });
  await page.mouse.up({ clickCount: 1 });
  if (next) await push(page, next);
  await sleep(150);
  const under = await page.evaluate((a, b) => { const e = document.elementFromPoint(a, b), t = e && e.closest("[data-up]"); return t ? t.getAttribute("data-up") : ""; }, x, y);
  await page.mouse.down({ clickCount: 2 });
  await page.mouse.up({ clickCount: 2 });
  await sleep(250);
  return under;
}
leg("us16", async (id) => {
  const DOWN = () => ST({ is: "downloading", got: 41 * MB });
  const page = await boot();
  await push(page, ST({}));
  await shown(page);
  const bubbleUnder = await twicePressed(page, '#eUpdBub [data-up="download"]', DOWN());
  const bubbleSent = await acts(page);
  await page.focus('#eUpdBub [data-up="cancel"]');
  await page.keyboard.press("Enter");
  await sleep(200);
  const keyed = await acts(page);
  const asked = await boot();
  await push(asked, ST({ is: "ready", got: 256 * MB, loses: true }));
  await shown(asked);
  const askUnder = await twicePressed(asked, '#eUpdBub [data-up="restart"]');
  const q = await bubble(asked);
  const rows = {};
  for (const [name, o] of [["in", {}], ["out", { out: true }]]) {
    const p = await boot(o);
    await push(p, ST({}));
    await openAbout(p);
    const under = await twicePressed(p, '.ab-ver [data-up="download"]', DOWN());
    rows[name] = { under, sent: await acts(p) };
    await p.close();
  }
  check(id, bubbleUnder === "cancel" && J(bubbleSent) === J(["download"]) && J(keyed) === J(["download", "cancel"]) && askUnder === "unask" && !!q && q.title === "Restart Etiuda Studio?"
    && Object.values(rows).every((r) => r.under === "cancel" && J(r.sent) === J(["download"])),
    "a double press starts a download and leaves it going, and leaves the question standing; a key's press on the new button counts", { bubbleUnder, bubbleSent, keyed, askUnder, q: q && q.title, rows });
  await page.close();
  await asked.close();
});

let ran = 0;
browser = await puppeteer.launch({ executablePath, headless: true, protocolTimeout: 60000, args: ["--hide-scrollbars", "--no-sandbox"] });
try {
  for (const [id, fn] of LEGS) {
    if (ONLY && ONLY !== id) continue;
    ran++;
    try { await fn(id); } catch (e) { check(id, false, "could not run: " + String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ")); }
  }
  if (!ONLY) check("usE", !errs.length, "no page error", errs);
} finally {
  await browser.close().catch(() => {});
  server.close();
}
const PLANTS = [
  { mark: "up-closed-step", leg: "us5", line: "    return false;" },
  { mark: "up-not-under-about", leg: "us4", line: "    const behind = false;" },
  { mark: "up-typing", leg: "us6", line: "  const quietHands = () => true;" },
  { mark: "up-question", leg: "us8", line: "    void 0;" },
  { mark: "up-held", leg: "us9", line: "    void 0;" },
  { mark: "up-inert", leg: "us11", line: "    void 0;" },
  { mark: "up-twice", leg: "us16", line: "  const twice = () => false;" },
].map((p) => Object.assign({ rel: "ui/update-offer.js" }, p));
if (!ONLY) copyPlants({ root: ROOT, self: SELF, label: "update-screens", onlyVar: "UPDATE_SCREENS_ONLY", check, skip, timeout: 120000, plants: PLANTS });
const EXPECTED = ONLY ? ran : LEGS.length + 1 + PLANTS.length + 1;
check("us0", checks + skipped === EXPECTED && ran === (ONLY ? 1 : LEGS.length), "every leg ran: " + (checks + skipped) + " of " + EXPECTED + (skipped ? ", " + skipped + " skipped" : ""));
process.stdout.write("#counts checks=" + checks + " skipped=" + skipped + " failed=" + fails + " expected=" + (EXPECTED + 1) + "\n");
process.exitCode = fails ? 1 : 0;
