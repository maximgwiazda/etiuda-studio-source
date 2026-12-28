/* NEXT REPLIES AS A DIAGRAM EDITED WHERE IT STANDS (ui/next-replies.js), and the one write behind every act of it (src/studio.mjs
 * saveLinks), over a scratch catalog of invented words: node tests/paths-map.mjs [--keep]
 *
 * gate-kind: node
 *
 *   nr1  all or none: a list that is no longer the one read, a reply gone and a write that fails each leave the draft byte for byte;
 *        the act that lands writes every list once, one line on the list of changes, with keys it does not know and links that have
 *        no reply kept
 *   nr2  the same verb backwards gives back the very links and leaves no line; over a later change it is refused whole
 *   nr3  a loop, a shared end, a retired reply, one of a removed category, one that is gone and one that leads to itself are drawn, and stay
 *        in the lists whatever is carried past them or changed beside them
 *   nr4  an act refused, by a write that fails or by another's change, leaves the diagram and the view as before the press and says so
 *   nr5  Undo gives back lists, order, places and view; over a later change it is refused whole and says so
 *   nr6  an open editor keeps its unsaved words; its Next replies show what the diagram did, joined with what is unsaved there, and say so
 *   nr8  a tree closed into a loop stays one tree under the reply that headed it, and opened anew it is one tree still, headed from the loop
 *   nr9  Save, or Duplicate, pressed while the diagram's write is on its way sends the list the window holds once it has landed
 *   nr7  every act by the keys, the search's Enter and Shift+Enter, the empty page, and Show on the diagram from Replies
 *   nr12 leaving the diagram opens no editor for the reply pressed there, and leaves every editor already open as it was
 *
 * NR_ONLY=<leg> runs one leg.
 */
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";
import { clearScratch, dropScratch } from "./scratch.mjs";

const SELF = fileURLToPath(import.meta.url);
const ROOT = path.resolve(path.dirname(SELF), "..");
const SCRATCH = path.join(ROOT, "scratch", "paths-map");
const ONLY = process.env.NR_ONLY || "", KEEP = process.argv.includes("--keep");
let checks = 0, fails = 0;
function check(id, ok, line, detail) {
  checks++;
  if (!ok) fails++;
  process.stdout.write((ok ? "  ok   " : "  FAIL ") + id + " " + line + (ok || detail === undefined ? "" : ": " + JSON.stringify(detail).slice(0, 3000)) + "\n");
}
const held = (f) => Object.keys(f).length > 0 && Object.values(f).every((v) => v === true);
const wrong = (f) => Object.fromEntries(Object.entries(f).filter(([, v]) => v !== true));
async function leg(id, line, fn) {
  if (ONLY && ONLY !== id) return;
  const f = {};
  try { await fn(f); } catch (e) { f.threw = String((e && e.stack) || e).slice(0, 900); }
  check(id, held(f), line, wrong(f));
}

/* ---- the catalog ------------------------------------------------------------------------------------------------------------------ */
clearScratch(SCRATCH);
const S = await import("../src/studio.mjs");
const wire = (p) => Promise.resolve(p).then((v) => JSON.parse(JSON.stringify(Object.assign({ error: null }, v))))
  .catch((e) => ({ error: e && e.message ? e.message : String(e), said: (e && e.said) || null, disk: !!(e && e.disk) }));
let made = 0;
/** A catalog of its own: replies named by letter, `links` between them, in one category and one other. */
async function catalog(names, links) {
  const root = path.join(SCRATCH, "p" + (++made));
  const dir = (await S.newProject(root, "Harbour", [{ code: "en", name: "English" }, { code: "pl", name: "Polish" }])).dir;
  const shelf = (await S.addTag(dir, "shelf", { en: "Deliveries", pl: "Dostawy" })).tag.id, other = (await S.addTag(dir, "shelf", { en: "Payments", pl: "Platnosci" })).tag.id;
  const id = {}, name = {};
  for (const k of names) { id[k] = (await S.addCard(dir, names.indexOf(k) % 3 === 2 ? other : shelf, "Reply " + k.toUpperCase(), "The words of " + k + ", as they are sent.")).card.id; name[id[k]] = k; }
  for (const k of Object.keys(links || {})) await S.saveCard(dir, id[k], { next: links[k].split("").map((x) => id[x]) });
  const file = path.join(dir, "draft.json"), C = { root, dir, file, id, name };
  C.bytes = () => fs.readFileSync(file);
  C.doc = () => JSON.parse(fs.readFileSync(file, "utf8"));
  C.list = (k) => (C.doc().cards.find((c) => c.id === id[k]) || {}).next || [];
  C.next = (k) => C.list(k).map((e) => name[e.to] || e.to).join("");
  C.all = () => names.map((k) => k + ":" + C.next(k)).join(" ");
  /** What the page sends: each list as the draft has it now and as it is to stand. */
  C.ask = (to) => Object.keys(to).map((k) => ({ id: id[k], was: C.list(k), next: to[k].split("").map((x) => C.list(k).find((e) => e.to === id[x]) || { to: id[x] }) }));
  C.write = (change) => { const d = C.doc(); change(d); fs.writeFileSync(file, JSON.stringify(d, null, 2) + "\n"); };
  C.lines = async () => (await S.changesSince(dir)).list;
  return C;
}
const same = (a, b) => Buffer.compare(a, b) === 0;

await leg("nr1", "an act over several replies is written whole or not at all", async (f) => {
  const C = await catalog(["a", "b", "c", "d", "e"], { a: "bc", b: "d", c: "e" });
  /* a key a later engine adds, and a link whose reply is gone */
  C.write((d) => { const a = d.cards.find((c) => c.id === C.id.a); a.next[0].later = 7; a.next.push({ to: "r-gone" }); });
  const move = (o) => { const l = C.ask({ b: "", c: "ed" }); l.push({ id: C.id.a, was: C.list("a"), next: [C.list("a")[1], C.list("a")[0], C.list("a")[2]] }); return Object.assign(l, o); };
  const was = C.bytes(), lines = (await C.lines()).length;
  /* the last of the three was read before somebody else changed it */
  const stale = move(); stale[2].was = stale[2].was.slice(0, 2);
  const r1 = await wire(S.saveLinks(C.dir, stale));
  f.staleRefused = r1.refused === "changed" && !!r1.draft && Array.isArray(r1.draft.cards) || r1;
  f.staleBytes = same(was, C.bytes());
  const r2 = await wire(S.saveLinks(C.dir, move().concat([{ id: "r-none", was: [], next: [{ to: C.id.a }] }])));
  f.goneRefused = r2.refused === "changed" || r2;
  const r3 = await wire(S.saveLinks(C.dir, C.ask({ b: "" }).concat([{ id: C.id.d, was: [], next: [{ to: "r-never" }] }])));
  f.newGoneRefused = r3.refused === "changed" || r3;
  f.goneBytes = same(was, C.bytes());
  /* the disk fails while the draft is being put in place */
  const real = fs.renameSync, swap = (from, to) => { if (path.basename(String(to)) === "draft.json") throw Object.assign(new Error("EIO: i/o error"), { code: "EIO" }); return real(from, to); };
  fs.renameSync = swap;
  let r4 = null;
  try { r4 = await wire(S.saveLinks(C.dir, move())); } finally { fs.renameSync = real; }
  f.failSaid = !!r4.error || r4;
  f.failBytes = same(was, C.bytes());
  f.failLines = (await C.lines()).length === lines || await C.lines();
  const r5 = await wire(S.saveLinks(C.dir, move()));
  f.landed = !r5.error && !r5.refused && r5.cards.length === 3 || r5;
  f.lists = C.all() === "a:cbr-gone b: c:ed d: e:" || C.all();
  f.whole = JSON.stringify(C.list("a")) === JSON.stringify([{ to: C.id.c }, { to: C.id.b, later: 7 }, { to: "r-gone" }]) || C.list("a");
  const now = await C.lines();
  f.oneLine = now.length === lines + 1 && now[0].did.kind === "links" && now[0].cards.length === 3 || now.slice(0, 2);
  /* an ordinary save of the reply neither loses the link that has no reply nor is stopped by it */
  const r6 = await wire(S.saveCard(C.dir, C.id.a, { next: [C.id.b, "r-gone", C.id.c] }));
  f.savedBeside = !r6.error && C.next("a") === "br-gonec" || [r6.error, C.next("a")];
});

await leg("nr2", "the Undo gives back the very links and leaves no line, and is refused whole over a later change", async (f) => {
  const C = await catalog(["a", "b", "c", "d"], { a: "bcd", b: "d" });
  const hash = C.doc().hash, was = C.all(), lines = (await C.lines()).length, ask = C.ask({ a: "db", b: "cd" });
  await S.saveLinks(C.dir, ask);
  f.done = C.all() === "a:db b:cd c: d:" || C.all();
  const undo = ask.map((x) => ({ id: x.id, was: x.next, next: x.was }));
  const r = await wire(S.saveLinks(C.dir, undo));
  f.back = !r.error && !r.refused && C.all() === was && C.doc().hash === hash || [r.error, r.refused, C.all()];
  f.noLine = (await C.lines()).length === lines && r.changes === lines || [r.changes, (await C.lines()).length, lines];
  await S.saveLinks(C.dir, ask);
  await S.saveCard(C.dir, C.id.b, { next: [C.id.d] });
  const then = C.bytes(), r2 = await wire(S.saveLinks(C.dir, undo));
  f.later = r2.refused === "changed" && same(then, C.bytes()) || [r2.error, r2.refused, C.all()];
  /* a link that had no reply comes back where the act took it off, and one whose reply went since does not */
  C.write((d) => { d.cards.find((c) => c.id === C.id.c).next = [{ to: "r-gone" }]; });
  await S.saveLinks(C.dir, [{ id: C.id.c, was: [{ to: "r-gone" }], next: [] }]);
  const r3 = await wire(S.saveLinks(C.dir, [{ id: C.id.c, was: [], next: [{ to: "r-gone" }] }]));
  const r4 = await wire(S.saveLinks(C.dir, [{ id: C.id.c, was: [], next: [{ to: "r-gone" }], gone: ["r-gone"] }]));
  f.dangling = r3.refused === "changed" && !r4.refused && !r4.error && C.next("c") === "r-gone" || [r3, r4.refused, r4.error];
  /* the same from the list of changes: the change's own Undo puts back no link to a reply deleted since, and any other it does */
  const E = await catalog(["a", "b", "c"], { a: "bc" }), top = async () => (await E.lines())[0].n;
  await S.saveLinks(E.dir, E.ask({ a: "c" })); const off = await top();
  await S.deleteCards(E.dir, [E.id.b]);
  const kept = E.bytes(), r6 = await wire(S.undoChange(E.dir, off));
  f.goneSince = /next reply taken off/.test(r6.error || "") && same(kept, E.bytes()) || [r6.error, r6.undone, E.all()];
  E.write((d) => { d.cards.find((c) => c.id === E.id.a).next.push({ to: "r-gone" }); });
  await S.saveLinks(E.dir, [{ id: E.id.a, was: E.list("a"), next: E.list("a").slice().reverse() }]);
  const r7 = await wire(S.undoChange(E.dir, await top()));
  f.goneHeld = !r7.error && E.next("a") === "cr-gone" || [r7.error, E.next("a")];
  await S.dismissPair(C.dir, C.id.a, C.id.b); await S.dismissPair(C.dir, C.id.a, C.id.c);
  const r5 = await wire(S.returnPair(C.dir, C.id.a, C.id.b));
  f.suggested = !r5.error && JSON.stringify(r5.notPaths) === JSON.stringify([{ from: C.id.a, to: C.id.c }]) || r5;
});

/* ---- the page, in Chrome, over the program's own verbs ---------------------------------------------------------------------------- */
const executablePath = [process.env.ETIUDA_CHROME, "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe", "/usr/bin/google-chrome", "/usr/bin/chromium",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].filter(Boolean).find((p) => fs.existsSync(p));
if (!executablePath) { process.stderr.write("No Chrome browser found to drive\n"); process.exit(1); }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css", ".svg": "image/svg+xml",
  ".json": "application/json", ".png": "image/png", ".woff2": "font/woff2" };
const server = http.createServer((req, res) => {
  const file = path.resolve(ROOT, decodeURIComponent(String(req.url || "/").split("?")[0]).replace(/^\/+/, ""));
  if (!file.startsWith(ROOT + path.sep) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.statusCode = 404; res.end(); return; }
  res.setHeader("content-type", TYPES[path.extname(file)] || "application/octet-stream");
  res.end(fs.readFileSync(file));
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const browser = await puppeteer.launch({ executablePath, headless: true, args: ["--no-first-run"] });

/** The page over a catalog, on the diagram: `sent` is every write it asked for, `fail` the answer the next saveLinks gets instead. */
async function open(C, pairs) {
  const page = await browser.newPage(), ON = { dir: C.dir, name: "Harbour" };
  page.errs = []; page.sent = []; page.fail = null; page.slow = 0;
  page.on("pageerror", (e) => page.errs.push(e.message));
  const H = {
    prefs: async () => ({ theme: "light", lang: "en", tourSeen: true }), projects: async () => ({ root: C.root, made: true, projects: [ON] }),
    open: async (d) => { const o = await wire(S.openProject(d)); return Object.assign({}, o, { lint: Object.assign({ errors: 0, warnings: 0, rows: [] }, o.lint || {}), awaiting: o.awaiting || [] }); },
    tabs: async () => [], host: async () => ({ version: "0.1.0", theme: "light", lang: "en", prefs: {}, signIn: [], providers: [], tour: { offered: true, taken: true },
      langs: { builtIn: ["en", "pl"], endonyms: { en: "English", pl: "Polski" } }, tabs: { open: [ON], on: C.dir } }),
    licence: async () => ({ ok: true, by: "signin", provider: "google", email: "alex@example.invalid", name: "Alex" }), teams: async () => ({ ok: true, teams: [] }),
    proposals: async () => [], aiDrafts: async () => [], aiSettings: async () => ({}), tour: async () => ({ offered: true, taken: true }), seatNames: async () => [],
    lintProject: async () => [], shortcuts: async () => ({}),
    stats: async () => ({ error: null, notPaths: [], views: { team: { pairs: (pairs || []).map(([a, b, n]) => ({ from: C.id[a], to: C.id[b], n })), uses: 0 } } }),
  };
  ["archiveStory", "changesSince", "changedSince", "cardHistory", "saveCard", "duplicateCard", "saveLinks", "dismissPair", "returnPair", "undoBulk", "undoChange"].forEach((k) => {
    H[k] = async (...a) => { page.sent.push(k); if (k === "saveLinks" && page.slow) await sleep(page.slow); if (k === "saveLinks" && page.fail) { const r = page.fail; page.fail = null; return r; } return wire(S[k](...a)); };
  });
  await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
  await page.exposeFunction("__studio", async (k, args) => (H[k] ? H[k](...(args || [])).catch((e) => ({ error: String((e && e.message) || e) })) : { ok: true }));
  await page.evaluateOnNewDocument(() => {
    window.STUDIO = new Proxy({}, { get(_t, k) {
      if (typeof k !== "string") return undefined;
      if (/^on[A-Z]/.test(k)) return () => {};
      return (...a) => window.__studio(k, JSON.parse(JSON.stringify(a.map((x) => (x === undefined ? null : x)))));
    } });
  });
  await page.goto("http://127.0.0.1:" + server.address().port + "/ui/index.html", { waitUntil: "load" });
  await page.waitForFunction(() => document.querySelectorAll("#main tr.pick").length >= 1, { timeout: 20000 });
  await page.waitForFunction(() => !document.querySelector(".e-launch-veil") && !document.body.classList.contains("e-launch") && !document.body.classList.contains("e-launch-out"), { timeout: 20000 }).catch(() => {});
  await sleep(300);
  page.rest = () => sleep(450);
  page.go = async (v) => { await page.evaluate((v) => document.querySelector('#rail [data-act="section"][data-v="' + v + '"]').click(), v); await sleep(700); };
  /** The ground as it is drawn: each reply with the one it stands after, its place, and the view. */
  page.map = () => page.evaluate((name) => ({ view: document.querySelector("#nrWorld").style.transform, hand: name[(document.querySelector("#nrWorld .hand") || { dataset: {} }).dataset.id] || "",
    at: [...document.querySelectorAll("#nrWorld .nrn[data-id]")].map((e) => (name[e.dataset.id] || e.dataset.id) + e.style.transform.replace("translate", "")).join(" "), lines: document.querySelectorAll("#nrLines .nrl").length }), C.name);
  page.said = () => page.evaluate(() => { const u = document.querySelector("#undo"), t = (e) => (e ? e.textContent.replace(/\s+/g, " ").trim() : ""); return { undo: u && !u.hidden ? t(u.querySelector("span")) : "", err: t(document.querySelector(".nr-err")) }; });
  page.box = async (k, more) => {
    const r = await page.evaluate((id, more) => { const e = document.querySelector('#nrWorld .nrn[data-id="' + id + '"]' + (more || "")); if (!e) return null; const b = e.getBoundingClientRect(); return [b.left, b.top, b.width, b.height]; }, C.id[k] || k, more || "");
    if (!r) throw new Error("no " + k + (more || "") + " on the ground");
    return r;
  };
  page.press = async (k, more, o) => { const b = await page.box(k, more); await page.mouse.click(b[0] + b[2] / 2, b[1] + b[3] / 2, o || {}); await page.rest(); };
  page.carry = async (k, x, y, hold) => { const b = await page.box(k); await page.mouse.move(b[0] + 60, b[1] + 44); await page.mouse.down(); await page.mouse.move(b[0] + 80, b[1] + 50, { steps: 3 }); await page.mouse.move(x, y, { steps: 6 }); await sleep(120);
    const tag = await page.evaluate(() => { const t = document.querySelector(".nrg-t"); return t && !t.hidden ? t.textContent.replace(/\s+/g, " ") : ""; }); if (!hold) { await page.mouse.up(); await page.rest(); } return tag; };
  page.keys = async (...ks) => { for (const k of ks) { const p = k.split("+"); for (const m of p.slice(0, -1)) await page.keyboard.down(m); await page.keyboard.press(p[p.length - 1]); for (const m of p.slice(0, -1).reverse()) await page.keyboard.up(m); await page.rest(); } };
  await page.go("paths");
  return page;
}
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b) || { is: a, was: b };

await leg("nr3", "a loop, a shared end, a retired reply, one of a removed category, one that is gone and one that leads to itself are drawn, and no act beside them drops one", async (f) => {
  const C = await catalog(["a", "b", "c", "d", "e", "f", "g"], { a: "bc", b: "da", c: "de", e: "f" });
  C.write((d) => { const a = (k) => d.cards.find((c) => c.id === C.id[k]); a("e").retired = true; a("d").shelf = "removed"; a("a").next.push({ to: "r-gone", later: 1 }); a("f").next = [{ to: C.id.f }]; });
  const was = C.all(), p = await open(C), m = await p.map();
  f.drawn = ["a", "b", "c", "d", "e", "f", "r-gone"].every((k) => m.at.indexOf(k + "(") >= 0) && m.lines === 9 || m;
  f.quiet = await p.evaluate((id) => /Retired, so agents/.test(document.querySelector('.nrn[data-id="' + id + '"]').textContent) && /A deleted reply/.test(document.querySelector('.nrn[data-id="r-gone"]').textContent), C.id.e);
  /* carried past everything and let go where it came from, then given up with Escape: nothing is written */
  const v = (await p.map()).view, d = await p.box("d"), e = await p.box("e");
  await p.carry("d", e[0] + 100, e[1] + 40, true); await p.mouse.move(d[0] + 62, d[1] + 46, { steps: 4 }); await p.mouse.up(); await p.rest();
  await p.carry("d", e[0] + 100, e[1] + 40, true); await p.keys("Escape"); await p.mouse.up(); await p.rest();
  f.past = p.sent.indexOf("saveLinks") < 0 && C.all() === was && (await p.map()).view === v || [p.sent, C.all(), was, v, (await p.map()).view];
  /* c is put first after a: b, the reply that is gone and every other list stay */
  const b = await p.box("b"); f.tag = eq(await p.carry("c", b[0] + 100, b[1] - 8), "Place 1 of 3 after “Reply A”");
  f.kept = eq(C.all(), was.replace("a:bcr-gone", "a:cbr-gone")); f.key = C.list("a")[2].later === 1;
  f.quietly = eq(p.errs, []);
  await p.close();
});

await leg("nr4", "a refused act leaves the diagram, its places and the view as they were before the press, and says so", async (f) => {
  const C = await catalog(["a", "b", "c", "d", "e"], { a: "bc", d: "e" }), p = await open(C), m = await p.map(), was = C.bytes();
  /* the write fails: e, carried between a and b, goes back */
  const line = await p.evaluate(() => { const r = document.querySelectorAll("#nrLines .nrl .mid")[0].getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
  p.fail = { error: "the disk is full" };
  f.between = eq(await p.carry("e", line[0], line[1]), "Between “Reply A” and “Reply B”");
  await p.rest();
  f.failed = eq(await p.map(), Object.assign({}, m, { hand: "" })); f.failedSaid = /disk is full/.test((await p.said()).err) && (await p.said()).undo === "" || await p.said(); f.failedDraft = same(was, C.bytes());
  /* another computer changes one of the replies meanwhile: refused, and the ground shows what the draft holds */
  C.write((d) => { d.cards.find((c) => c.id === C.id.a).next.reverse(); });
  const theirs = C.bytes(), l2 = await p.box("b");
  await p.carry("e", l2[0] + 120, l2[1] + 40);   /* e after b */
  f.passes = C.next("b") === "e" && C.next("d") === "" && C.next("a") === "cb" || C.all();
  await p.keys("Control+z");
  f.back = eq(C.all(), "a:cb b: c: d:e e:"); void theirs;
  C.write((d) => { d.cards.find((c) => c.id === C.id.d).title.en = "Reply D, told anew"; d.cards.find((c) => c.id === C.id.a).next = [{ to: C.id.b }]; });
  const now = C.bytes(), v = (await p.map()).view, c = await p.box("c");
  await p.carry("c", c[0] + 60, c[1] + 300);
  f.changed = same(now, C.bytes()); f.changedSaid = /has changed in the meantime/.test((await p.said()).err) || await p.said(); f.view = eq((await p.map()).view, v);
  f.theirs = await p.evaluate((id) => /told anew/.test(document.querySelector('.nrn[data-id="' + id + '"]').textContent), C.id.d);
  f.quietly = eq(p.errs, []);
  await p.close();
});

await leg("nr5", "Undo gives back the lists, their order, the places and the view; over a later change nothing is given back", async (f) => {
  const C = await catalog(["a", "b", "c", "d", "e", "f"], { a: "bcd", d: "e" }), p = await open(C), was = C.all(), lists = ["a", "b", "c", "d", "e"].map((k) => C.list(k));
  await p.press("a"); await p.mouse.move(700, 780); await p.mouse.wheel({ deltaY: 60 }); await p.rest();
  const m = await p.map(), c = await p.box("c");
  await p.carry("d", c[0] + 100, c[1] + 44);
  f.act = eq(C.all(), "a:bc b: c:d d:e e: f:"); f.said = eq((await p.said()).undo, "“Reply D” now follows “Reply C”, with the 1 reply after it.");
  await p.carry("b", 700, 700); f.second = eq(C.all(), "a:c b: c:d d:e e: f:");
  await p.keys("Control+z", "Control+z");
  f.lists = eq(["a", "b", "c", "d", "e"].map((k) => C.list(k)), lists); f.map = eq(await p.map(), m); f.all = eq(C.all(), was);
  /* the Undo of an act over a list changed since, on another computer, and then in this page's own editor */
  await p.press("c"); await p.keys("Alt+ArrowUp"); f.up = eq(C.next("a"), "cbd");
  C.write((d) => { d.cards.find((x) => x.id === C.id.a).next.pop(); });
  const now = C.bytes();
  await p.keys("Control+z"); await p.rest();
  f.over = same(now, C.bytes()); f.overSaid = /could not be undone/.test((await p.said()).err) || await p.said();
  await p.keys("Alt+ArrowDown"); f.down = eq(C.next("a"), "bc");
  await S.saveCard(C.dir, C.id.a, { next: [C.id.c] }); const then = C.bytes();
  await p.evaluate(() => document.querySelector('#undo [data-act="card-undo"]').click()); await p.rest(); await p.rest();
  f.later = same(then, C.bytes()) && /could not be undone/.test((await p.said()).err) || await p.said();
  f.quietly = eq(p.errs, []);
  await p.close();
});

await leg("nr6", "a reply open in its editor keeps its unsaved words, and its Next replies show what the diagram did beside what is unsaved there", async (f) => {
  const C = await catalog(["a", "b", "c", "d", "e"], { a: "bc" }), p = await open(C);
  const next = () => p.evaluate((name) => [...document.querySelectorAll("#eds #cardNext .cn-row")].map((e) => name[e.dataset.id]).join(""), C.name), title = () => p.evaluate(() => (document.querySelector("#edw-card input.field") || {}).value);
  await p.press("a"); await p.keys("Enter"); await p.rest();
  f.over = await p.evaluate(() => !!document.querySelector("#edw-card input.field") && !!document.querySelector("#nrWorld")); f.shown = eq(await next(), "bc");
  await p.evaluate(() => { const t = document.querySelector("#edw-card input.field"); t.focus(); t.value = "Reply A, half told"; t.dispatchEvent(new InputEvent("input", { bubbles: true })); }); await p.rest();
  /* the act comes from the diagram while the window stands: the reply's own list is put in another order */
  const set = (min) => p.evaluate((min) => document.querySelector(min ? '#eds [data-act="ed-min"]' : "#discEds").click(), min).then(() => p.rest());
  const act = (k, chord) => p.evaluate((id, chord) => { const e = document.querySelector('#nrWorld .nrn[data-id="' + id + '"]'); e.focus(); e.dispatchEvent(new KeyboardEvent("keydown", Object.assign({ bubbles: true, cancelable: true }, chord))); }, C.id[k], chord).then(() => p.rest()).then(() => p.rest());
  await set(true); await act("c", { key: "ArrowUp", code: "ArrowUp", altKey: true });
  await set(false); f.draft = eq(C.next("a"), "cb"); f.next = eq(await next(), "cb"); f.words = eq(await title(), "Reply A, half told");
  f.unsaved = C.doc().cards.find((x) => x.id === C.id.a).title.en === "Reply A";
  /* now the window's own Next replies hold an unsaved addition, d, and the diagram takes b off */
  await p.evaluate(() => [...document.querySelectorAll("#edw-card .edp-s")].find((x) => /^\s*Next replies/.test(x.textContent)).click()); await p.rest();
  await p.evaluate(() => { const b = document.querySelector('#eds [data-act="next-pick"]'); if (b) b.click(); }); await p.rest();
  await p.evaluate((id) => { const f = document.querySelector("#eds #nextFind"); f.focus(); f.value = "Reply D"; f.dispatchEvent(new InputEvent("input", { bubbles: true })); }, C.id.d); await p.rest();
  await p.keys("Enter"); f.added = eq(await next(), "cbd"); f.held = eq(C.next("a"), "cb");
  await set(true); await act("b", { key: "Delete", code: "Delete" });
  await set(false); f.off = eq(C.next("a"), "c"); f.both = eq(await next(), "cd"); f.still = eq(await title(), "Reply A, half told");
  f.note = await p.evaluate(() => /changed elsewhere while it was open/.test(document.querySelector("#eds").textContent));
  await p.evaluate(() => [...document.querySelectorAll("#eds button")].find((b) => b.textContent.trim() === "Save").click()); await p.rest(); await p.rest();
  f.saved = eq([C.next("a"), C.doc().cards.find((x) => x.id === C.id.a).title.en], ["cd", "Reply A, half told"]);
  f.quietly = eq(p.errs, []);
  await p.close();
});

await leg("nr9", "an editor's Save and Duplicate, pressed while the diagram still writes, take what it wrote", async (f) => {
  for (const [how, act] of [["save", "ce-save"], ["dup", "card-dup"]]) {
    const C = await catalog(["a", "b", "c", "d"], { a: "bc" }), p = await open(C);
    await p.press("a"); await p.keys("Enter"); await p.rest();
    await p.evaluate(() => [...document.querySelectorAll("#edw-card .edp-s")].find((x) => /^\s*Next replies/.test(x.textContent)).click()); await p.rest();
    await p.evaluate(() => { const b = document.querySelector('#eds [data-act="next-pick"]'); if (b) b.click(); }); await p.rest();
    await p.evaluate(() => { const f = document.querySelector("#eds #nextFind"); f.focus(); f.value = "Reply D"; f.dispatchEvent(new InputEvent("input", { bubbles: true })); }); await p.rest();
    await p.keys("Enter"); f[how + "Held"] = eq(C.next("a"), "bc");
    p.slow = 600;
    const there = await p.evaluate((id, act) => {
      const e = document.querySelector('#nrWorld .nrn[data-id="' + id + '"]'), b = document.querySelector('#eds [data-act="' + act + '"]');
      e.dispatchEvent(new KeyboardEvent("keydown", { key: "Delete", code: "Delete", bubbles: true, cancelable: true }));
      if (b) b.click(); else window.__none = 1;
      return !!b;
    }, C.id.b, act);
    f[how + "There"] = there; await sleep(1900);
    const copy = C.doc().cards.find((c) => !C.name[c.id]), list = act === "ce-save" ? C.next("a") : copy ? copy.next.map((e) => C.name[e.to]).join("") : "no copy";
    f[how] = eq(list, "cd");
    if (act === "ce-save") f.clean = await p.evaluate(() => !/Not saved yet/.test(document.querySelector("#edw-card .edp-foot, #edw-card").textContent)) || await p.evaluate(() => document.querySelector("#edw-card").textContent.slice(-200));
    f[how + "Quiet"] = eq(p.errs, []);
    await p.close();
  }
});

await leg("nr8", "a tree closed into a loop stays one tree, headed by the reply that headed it", async (f) => {
  /* in the file the replies further down stand first, so the file's order alone would head the tree with one of them */
  const C = await catalog(["a", "b", "c", "d", "e"], { d: "c", c: "ab", a: "e", b: "e" });
  const heads = (p) => p.evaluate((name) => [...document.querySelectorAll('#nrWorld .nrn[aria-level="1"]')].map((e) => name[e.dataset.id]).join(""), C.name);
  const p = await open(C); f.before = eq(await heads(p), "d");
  await p.press("c"); await p.keys("Insert"); await p.keyboard.type("Reply D"); await p.rest(); await p.keys("Enter"); await p.rest();
  f.linked = eq(C.next("c"), "abd"); f.one = eq(await heads(p), "d");
  await p.keys("Control+z"); await p.rest(); f.back = eq([C.next("c"), await heads(p)], ["ab", "d"]);
  await p.close();
  await S.saveCard(C.dir, C.id.c, { next: ["a", "b", "d"].map((k) => C.id[k]) });
  const q = await open(C); f.anew = eq(await heads(q), "c"); f.quietly = eq(q.errs, []);
  await q.close();
});

await leg("nr7", "every act has its key, the search adds and goes on, and a reply's Show on the diagram takes the view to it", async (f) => {
  const C = await catalog(["a", "b", "c", "d", "e", "f"], {}), p = await open(C);
  f.empty = await p.evaluate(() => /No next replies yet/.test(document.querySelector("#nrNone").textContent) && document.querySelectorAll("#nrWorld .slot").length === 1);
  await p.evaluate(() => document.querySelector("#nrWorld .slot").focus()); await p.keys("Enter");
  await p.keyboard.type("Reply A"); await p.keys("Enter"); await p.keyboard.type("Reply B"); await p.keys("Shift+Enter"); await p.keyboard.type("Reply C"); await p.keys("Enter");
  f.chain = eq(C.all(), "a:b b:c c: d: e: f:");
  await p.keys("ArrowLeft", "Insert"); await p.keyboard.type("Reply D"); await p.keys("Enter"); f.branch = eq(C.next("b"), "cd");
  await p.keys("Alt+ArrowUp"); f.up = eq(C.next("b"), "dc");
  await p.keys("Shift+Insert"); await p.keyboard.type("Reply E"); await p.keys("Enter"); f.before = eq(C.next("b") + C.next("e"), "ecd");
  await p.keys("Control+x", "Home", "Control+v"); f.moved = eq(C.all(), "a:be b:c c: d: e:d f:");
  await p.keys("Delete"); f.off = eq(C.all(), "a:b b:c c: d: e:d f:");
  await p.keys("Control+z"); f.undone = eq(C.all(), "a:be b:c c: d: e:d f:");
  await p.keys("0"); const far = (await p.map()).view; await p.keys("0"); f.size = /scale\(1\)/.test((await p.map()).view) && !!far;
  await p.go("cards");
  f.left = await p.evaluate(() => !document.querySelector("#main").classList.contains("nr-on") && !document.querySelector(".nr-bub"));
  await p.evaluate((id) => { const r = document.querySelector('#main .reg tr[data-id="' + id + '"]'), b = r.getBoundingClientRect(); r.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true, clientX: b.left + 60, clientY: b.top + 8 })); }, C.id.d); await p.rest();
  await p.evaluate(() => [...document.querySelectorAll("#ctxMenu .mi")].find((x) => /Show on the diagram/.test(x.textContent)).click()); await p.rest();
  const b = await p.box("d"); f.way = (await p.map()).hand === "d" && b[0] > 232 && b[0] + b[2] < 1440 && b[1] > 96 && b[1] + b[3] < 900 || [b, await p.map()];
  f.quietly = eq(p.errs, []);
  await p.close();
});
await leg("nr10", "a first reply taken off says what followed it stays only where all of it does", async (f) => {
  /* d follows only a and leads nowhere, so it goes with a; in the second catalog the one follower leads on and stays */
  for (const [key, links, said] of [["goes", { a: "bd", b: "c" }, "“Reply A” is off the diagram."], ["stays", { a: "b", b: "c" }, "“Reply A” is off the diagram. What followed it stays."]]) {
    const C = await catalog(["a", "b", "c", "d"], links), p = await open(C);
    await p.go("paths");
    await p.evaluate((id) => { const e = document.querySelector('#nrWorld .nrn[data-id="' + id + '"]'); e.focus(); e.dispatchEvent(new KeyboardEvent("keydown", { key: "Delete", code: "Delete", bubbles: true, cancelable: true })); }, C.id.a);
    await p.rest(); await p.rest();
    f[key] = eq((await p.said()).undo, said);
    f[key + "Quietly"] = eq(p.errs, []);
    await p.close();
  }
});
await leg("nr11", "a closed editor's offer takes the diagram's Ctrl+Z only while it is newer than the last move", async (f) => {
  const C = await catalog(["a", "b", "c", "d"], { a: "b", c: "d" }), p = await open(C), was = C.all();
  /* the reply's own window: the diagram's reply in hand can have one open beside it */
  const WIN = (k) => '.edw[data-card="' + C.id[k] + '"]:not([hidden])', BOX = (k) => WIN(k) + ' textarea[data-f="body"][data-l="en"]';
  const closeTyped = async (k) => {
    await p.go("cards");
    await p.evaluate((id) => document.querySelector('#main tr.pick[data-id="' + id + '"] [data-act="card-edit"]').click(), C.id[k]); await p.rest();
    await p.focus(BOX(k)); await p.keyboard.type(" More."); await p.rest();
    await p.evaluate((q) => document.querySelector(q).click(), WIN(k) + ' [data-act="ce-cancel"]'); await p.rest();
    await p.go("paths");
  };
  const takeOff = async (k) => {
    await p.evaluate((id) => { const e = document.querySelector('#nrWorld .nrn[data-id="' + id + '"]'); e.focus(); e.dispatchEvent(new KeyboardEvent("keydown", { key: "Delete", code: "Delete", bubbles: true, cancelable: true })); }, C.id[k]);
    await p.rest(); await p.rest();
  };
  await closeTyped("b");
  await takeOff("a"); await takeOff("c");
  f.moved = eq(C.all(), "a: b: c: d:");
  const bar = () => p.evaluate(() => { const u = document.querySelector("#undo"); return !u || u.hidden ? "" : u.querySelector("span").textContent + (u.querySelector(".key") ? " [key]" : ""); });
  await p.keys("Control+z"); await p.rest(); await p.rest();
  /* the bar says the move the chord takes next; put away, the older offer shows no chord of its own */
  f.says = eq(await bar(), "“Reply A” is off the diagram. [key]");
  await p.evaluate(() => document.querySelector('#undo [data-act="undo-close"]').click()); await p.rest();
  f.away = eq(await bar(), "Editor closed");
  await p.keys("Control+z"); await p.rest(); await p.rest();
  f.both = eq(C.all(), was);
  f.after = eq(await bar(), "Editor closed [key]");
  f.shut = eq(await p.evaluate((q) => !!document.querySelector(q), WIN("b")), false);
  /* a closing after the move is the newer of the two: the chord takes it, and the move stays */
  await takeOff("a"); await closeTyped("d");
  await p.evaluate(() => document.activeElement && document.activeElement.blur());   /* in a field the chord is the field's */
  await p.keys("Control+z"); await p.rest(); await p.rest();
  f.editor = eq(await p.evaluate((q) => (document.querySelector(q) || { value: "" }).value.indexOf("More.") >= 0, BOX("d")), true);
  f.stays = eq(C.next("a"), "");
  f.quietly = eq(p.errs, []);
  await p.close();
});
await leg("nr12", "leaving the diagram opens no editor for the reply pressed there, and leaves every editor already open as it was", async (f) => {
  const C = await catalog(["a", "b", "c"], { a: "b" }), p = await open(C);
  const eds = () => p.evaluate(() => [...document.querySelectorAll(".edw[data-card]")].map((e) => e.getAttribute("data-card")));
  const box = '.edw[data-card="' + C.id.a + '"] textarea[data-f="body"][data-l="en"]';
  await p.press("b"); await p.go("cards");
  f.none = eq(await eds(), []);
  /* a reply's window, typed in and minimised, stands through the diagram: pressed there itself, then with another pressed */
  await p.evaluate((id) => document.querySelector('#main tr.pick[data-id="' + id + '"] [data-act="card-edit"]').click(), C.id.a); await p.rest();
  await p.focus(box); await p.keyboard.type(" Typed."); await p.rest();
  await p.evaluate(() => document.querySelector('.edw [data-act="ed-min"]').click()); await p.rest();
  await p.go("paths"); await p.press("a"); await p.go("cards");
  f.kept = eq(await eds(), [C.id.a]);
  await p.go("paths"); await p.press("b"); await p.go("cards");
  f.other = eq(await eds(), [C.id.a]);
  f.typed = eq(await p.evaluate((q) => (document.querySelector(q) || { value: "" }).value.indexOf("Typed.") >= 0, box), true);
  f.quietly = eq(p.errs, []);
  await p.close();
});
await browser.close();
server.close();

if (!KEEP) dropScratch(SCRATCH);
process.stdout.write(fails ? "FAIL " + fails + " of " + checks + "\n" : checks + " checks, all held\n");
process.exit(fails ? 1 : 0);
