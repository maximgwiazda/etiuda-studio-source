/* THE SIZE OF EVERYTHING IN STUDIO: fixed steps kept by the shell, moved by Ctrl with the wheel and by the zoom keys (the page asks),
 * and by Settings' Appearance, each move but a Settings press showing a note with the size and, away from 100, Reset.
 *
 * gate-kind: node
 *
 *     node tests/studio-size.mjs
 *
 *   zs1  the shell's steps: one place along 75, 80, 90, 100, 110, 125, 150, stopping at either end; 0 is 100; anything else snaps
 *   zs2  a size set is kept in the store only when it changed and put on the window; the zoom channel hears in, out and reset only
 *   zs3  the channels are wired: studio:size open while Studio does not work, the host answer carrying size and steps, the preload's verb
 *   zs4  Appearance's first row is Size, its line one sentence, a list of seven steps named in percent with the current one chosen,
 *        no reset button
 *   zs5  choosing a step asks the shell for that size and moves the choice, and shows no note
 *   zs6  Ctrl with the wheel turned away asks for one step up and towards one down; a wheel without Ctrl asks nothing; each move shows
 *        the note with the size and, away from 100, Reset, which is gone after about two seconds; small deltas add up to a notch
 *   zs7  the zoom keys still reach the shell and show the note
 *   zs18 the note holds the size and, away from 100, Reset, and nothing else
 *   each plant lifts one marked line and the check it belongs to goes red alone (ETIUDA_PLANTS=off skips).
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";
import { markHolder } from "./plant-copy.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const PLANTS_OFF = process.env.ETIUDA_PLANTS === "off";
const EXPECTED = 19;
const say = (x) => JSON.stringify(x);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let asserted = 0, failed = 0, skipped = 0;
function check(ok, line, detail) {
  asserted++;
  if (ok) process.stdout.write("  ok   " + line + "\n");
  else { failed++; process.stdout.write("  FAIL " + line + (detail !== undefined ? " :: " + say(detail) : "") + "\n"); }
}
function notRun(line) { skipped++; process.stdout.write("  NOT RUN " + line + "\n"); }

const CHROME = [process.env.ETIUDA_CHROME, "C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  "/usr/bin/google-chrome", "/usr/bin/chromium", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].filter(Boolean).find((p) => fs.existsSync(p));
if (!CHROME) { process.stderr.write("No Chrome browser found to drive\n"); process.exit(1); }

/* ---- the shell's half, read as text and run with stand-ins ---- */
const mainText = fs.readFileSync(path.join(ROOT, "shell", "main.js"), "utf8");
const preloadText = fs.readFileSync(path.join(ROOT, "shell", "preload.js"), "utf8");
const fnOf = (src, name) => {
  const at = src.search(new RegExp("^function " + name + "\\(", "m"));
  const end = at < 0 ? -1 : src.indexOf("\n}", at);
  return end < 0 ? "" : src.slice(at, end + 2);
};
const cutOf = (tag) => mainText.split("\n").filter((l) => l.indexOf("plant:" + tag) < 0).join("\n");
const STEPS = (/const SIZE_STEPS = (\[[^\]]*\]);/.exec(mainText) || [0, "[]"])[1];
const shellOf = (src, store) => {
  const log = { writes: [], zoom: [] };
  const wc = { isDestroyed: () => false, setZoomFactor: (f) => log.zoom.push(f) };
  const other = { isDestroyed: () => false, setZoomFactor: (f) => log.zoom.push("other " + f) };
  const heard = {};
  const body = ["const SIZE_STEPS = " + STEPS + ";", "const SIZE_HOW = { in: 1, out: -1, reset: 0 };",
    ...["sizeSnap", "sizeMove", "sizeNow", "sizeApply", "sizeApplyAll", "sizePx", "sizeSet"].map((n) => fnOf(src, n)),
    "hear(\"studio:zoom\", (e, how) => {" + ((/hear\("studio:zoom", \(e, how\) => \{([\s\S]*?)\n\}\);/.exec(src) || [0, ""])[1]) + "\n});",
    "return { snap: sizeSnap, move: sizeMove, now: sizeNow, set: sizeSet };"].join("\n");
  const made = new Function("readStore", "writeStore", "BrowserWindow", "hear", "theWindow", "windowFit", body)(
    () => store, (s) => { log.writes.push(s.size); Object.assign(store, s); return true; },
    { getAllWindows: () => [{ webContents: other }] }, (ch, fn) => { heard[ch] = fn; }, null, () => {});
  return { made, log, wc, heard, store };
};
const shellReads = (src) => {
  const { made, log, wc, heard } = shellOf(src, {});
  const moves = [[100, 1], [100, -1], [150, 1], [75, -1], [80, -1], [125, 0], [105, 1], [null, 1]].map(([f, d]) => made.move(f, d));
  const snap = [made.snap(null), made.snap("150"), made.snap(112)];
  const got = made.set(125, wc), again = made.set(126, wc), junk = made.set(NaN, wc);
  const kept = log.writes.join();
  const z = shellOf(src, { size: 100 });
  for (const how of [{}, [], 7, null, "in\0", "in", "in", "reset", "out"]) z.heard["studio:zoom"]({ sender: z.wc }, how);
  const st = shellOf(src, { size: 90 });
  st.made.set(90, st.wc);
  return { moves, snap, got, again, junk, kept, zoom: log.zoom, heardSizes: z.log.zoom, heardWrites: z.log.writes, same: st.log.writes };
};

/* ---- the page ---- */
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
async function openAppearance(browser, cfg) {
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 900 });
  await page.evaluateOnNewDocument((c) => {
    const noOp = () => {};
    const steps = [75, 80, 90, 100, 110, 125, 150];
    window.__size = c.at; window.__asked = []; window.__zoomed = [];
    const snap = (p) => steps.reduce((b, s) => (Math.abs(s - p) < Math.abs(b - p) ? s : b), 100);
    const move = (d) => { if (!d) return 100; const i = steps.indexOf(window.__size) + (d > 0 ? 1 : -1); return steps[Math.max(0, Math.min(steps.length - 1, i))]; };
    const how = { in: 1, out: -1, reset: 0 };
    window.STUDIO = new Proxy({
      host: async () => ({
        version: "0.1.0", platform: "win32", loginItem: { openAtLogin: false }, tour: { offered: true, taken: true, at: 0 },
        signIn: ["microsoft", "google"], signinDoor: true, size: window.__size, sizeSteps: steps,
      }),
      size: async (h) => {
        window.__asked.push(h);
        if (typeof h === "number") window.__size = snap(h);
        else if (typeof h === "string" && h in how) window.__size = move(how[h]);
        return { error: null, steps, percent: window.__size };
      },
      zoom: (h) => { window.__zoomed.push(h); if (h in how) window.__size = move(how[h]); },
      projects: async () => ({ root: "C:/studio", projects: [], sample: "" }),
      teams: async () => ({ teams: [] }),
      licence: async () => ({ licence: { status: "active" }, works: true, by: "signin", provider: "microsoft", signIn: ["microsoft", "google"] }),
      aiSettings: async () => ({ provider: "", endpoint: "", address: "", model: "", hasKey: false, managed: {}, providers: [{ id: "openai", endpoint: "https://api.openai.com/v1/" }], said: [] }),
    }, {
      get: (t, k) => (k in t ? t[k] : typeof k !== "string" || k === "then" ? undefined : /^on[A-Z]/.test(k) ? noOp : async () => ({ error: null })),
    });
  }, cfg);
  await page.goto("file:///" + path.join(cfg.ui, "index.html").replace(/\\/g, "/"), { waitUntil: "load" });
  await page.waitForSelector('#rail [data-act="settings"]', { timeout: 15000 });
  await page.evaluate(() => { document.body.classList.remove("e-launch", "e-launch-out"); document.querySelectorAll(".e-launch-veil").forEach((v) => v.remove()); });
  await page.click('#rail [data-act="settings"]');
  await page.waitForSelector(".sx-nav a", { timeout: 5000 });
  await page.click('.sx-nav a[data-act="sx-sec"][data-v="appearance"]');
  await page.mouse.move(2, 2);
  await settle(page);
  return page;
}
const wheel = (page, dy, ctrl) => page.evaluate((dy, ctrl) => {
  const e = new WheelEvent("wheel", { deltaY: dy, ctrlKey: ctrl, bubbles: true, cancelable: true });
  document.body.dispatchEvent(e);
  return e.defaultPrevented;
}, dy, ctrl);
const noteOf = (page) => page.evaluate(() => {
  const n = document.getElementById("szNote");
  if (!n) return null;
  const b = n.querySelector("#szNoteReset");
  return { text: n.textContent, reset: !!b, rest: n.textContent.replace(b ? b.textContent : "", "") };
});
const rowOf = (page) => page.evaluate(() => {
  const r = document.querySelector('#sxPage .sx-row[data-row="size"]');
  const list = r ? r.querySelector('select[data-act="set-size"]') : null;
  const opts = list ? [...list.options] : [];
  const rows = [...document.querySelectorAll("#sxPage .sx-row")];
  const hint = r && r.querySelector("small") ? r.querySelector("small").textContent : "";
  return { hint, inTable: window.STUDIO_T.table().plain.indexOf(hint) >= 0, row: !!r, first: !!r && rows[0] === r, list: !!list, segs: r ? r.querySelectorAll(".seg").length : -1,
    values: opts.map((o) => o.value).join(), labels: opts.map((o) => o.textContent).join(), on: list ? list.value : "",
    resetButton: !!(r && r.querySelector('[data-act="size-reset"], #setSizeReset')), size: window.__size };
});
const choose = (page, v) => page.evaluate((v) => {
  const list = document.querySelector('#sxPage .sx-row[data-row="size"] select[data-act="set-size"]');
  if (!list) return false;
  list.value = v;
  list.dispatchEvent(new Event("change", { bubbles: true }));
  return true;
}, v);

/* The ui folder with one marked line lifted out of the script that holds it (tests/ui-code.mjs), in a scratch folder of its own. */
function liftedUi(lab, tag) {
  const to = path.join(lab, "ui-" + tag);
  fs.mkdirSync(to, { recursive: true });
  for (const f of fs.readdirSync(path.join(ROOT, "ui"))) fs.copyFileSync(path.join(ROOT, "ui", f), path.join(to, f));
  let name;
  try { name = path.posix.basename(markHolder(ROOT, "ui/app.js", tag)); } catch { return null; }
  const lines = fs.readFileSync(path.join(to, name), "utf8").split("\n");
  const at = lines.findIndex((l) => l.indexOf("plant:" + tag) > -1);
  if (at < 0) return null;
  lines.splice(at, 1);
  fs.writeFileSync(path.join(to, name), lines.join("\n"));
  return to;
}

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ["--hide-scrollbars", "--no-sandbox", "--allow-file-access-from-files"] });
const lab = PLANTS_OFF ? "" : fs.mkdtempSync(path.join(os.tmpdir(), "studio-size-plant-"));
try {
  /* zs1 to zs3: the shell */
  const r = shellReads(mainText);
  const movesOk = (x) => say(x.moves) === say([110, 90, 150, 75, 75, 100, 110, 110]) && say(x.snap) === say([100, 100, 110]);
  const keepOk = (x) => x.got === 125 && x.again === 125 && x.junk === 100 && x.kept === "125,100" && x.zoom.includes(1.25) && x.zoom.includes("other 1.25");
  check(movesOk(r), "zs1 a step moves one place along 75, 80, 90, 100, 110, 125, 150 and stops at either end; 0 is 100; anything else snaps to the nearest step and a non-number to 100", r.moves);
  check(keepOk(r), "zs2a a size set is snapped, kept in the store only when it changed, and put on the window asking and on every other window", r);
  check(say(r.heardWrites) === say([110, 125, 100, 90]) && r.same.length === 0,
    "zs2b the zoom channel hears in, out and reset and nothing else, each from the size kept, and asking the size it already has writes nothing", { writes: r.heardWrites, same: r.same });
  check(/OPEN_STOPPED = new Set\(\[[\s\S]{0,1500}"studio:size"/.test(mainText) && /answer\("studio:size"/.test(mainText) && /size: sizeNow\(\),\s*sizeSteps: SIZE_STEPS/.test(mainText)
    && /size: \(how\) => ipcRenderer\.invoke\("studio:size", how\)/.test(preloadText) && /"dom-ready", \(\) => \{ sizeApply\(win\.webContents\)/.test(mainText),
    "zs3 studio:size is open while Studio does not work, the host answer carries the size and its steps, the preload has the verb, and the window takes its stored size at load");

  /* The main window's own load lines, read inside createWindow; the bubble's are other lines. */
  const deskLoad = (t) => { const cw = fnOf(t, "createWindow"); return cw.includes('win.webContents.on("dom-ready", () => { sizeApply(win.webContents); })') && cw.includes('win.webContents.on("did-finish-load", () => { sizeApply(win.webContents); })'); };
  /* zs12: Reset defaults takes the size out of the store and puts 100 on the open windows at once; Undo puts the old one back on them */
  const resetRead = (src) => {
    const log = { applied: [], store: null };
    const afn = (name) => { const at = src.search(new RegExp("^async function " + name + "\\(", "m")), end = at < 0 ? -1 : src.indexOf("\n}", at); return end < 0 ? "" : src.slice(at, end + 2); };
    const list = (name) => { const m = new RegExp("const " + name + " = (\\[[^\\]]*\\]);").exec(src); return m ? m[1] : "[]"; };
    const store = { size: 150, theme: "dark" };
    const body = ["const SIZE_STEPS = " + STEPS + ";", "const RESET_WHITELIST = " + list("RESET_WHITELIST") + ";",
      "let lastResetStore = null;", fnOf(src, "sizeSnap"), fnOf(src, "sizeNow"), "const holdTabs = () => {};", afn("resetDefaults"), afn("undoResetDefaults"),
      "return { reset: resetDefaults, undo: undoResetDefaults };"].join("\n");
    const made = new Function("readStore", "writeStore", "sizeApplyAll", "refusal", "nativeTheme", "setQuitOnClose", "loginItemTo", "rebuildTrayMenu", "updateJumpList", "recoveryLang", "prefsNow",
      "loginItemStateNow", "notificationStateNow", body)(
      () => store, (n) => { const c = Object.assign({}, n); Object.keys(store).forEach((k) => delete store[k]); Object.assign(store, c); return true; }, () => { log.applied.push(store.size === undefined ? "none" : store.size); },
      async () => ({ refuse: (m) => new Error(m) }), { themeSource: "" }, () => {}, () => {}, () => {}, () => {}, () => "en", () => ({}), () => ({}), () => ({}));
    return { made, log, store };
  };
  const resetReads = async (src) => {
    const b = resetRead(src), c = await b.made.reset(), clearedSize = b.store.size, undone = await b.made.undo();
    return { reset: { size: c.size, stored: clearedSize, applied: b.log.applied.slice(), back: b.store.size, undone: !!(undone && undone.undone) } };
  };
  const resetOk = (x) => x.reset.size === 100 && x.reset.stored === undefined && say(x.reset.applied) === '["none",150]' && x.reset.back === 150 && x.reset.undone;
  const rd = await resetReads(mainText);
  check(resetOk(rd), "zs12 Reset defaults takes the size out of the store and puts 100 on the open windows at once, and Undo puts the old size back on them", rd);
  /* zs13: the tray bubble takes the size at its load and its dimensions follow it */
  const bubbleOk = (t) => {
    const at = t.indexOf("function showTrayBubble("), body = at < 0 ? "" : t.slice(at, at + 4200);
    return body.includes("bw.webContents.on(\"dom-ready\", () => { sizeApply(bw.webContents); })") && body.includes("sizePx(BUBBLE_W)") && body.includes("sizePx(BUBBLE_PAD)")
      && body.includes("size: { width: bwid, height: sizePx(h) }") && body.includes("height: sizePx(hh) + 2 * pad") && body.includes("first.tip * 100 / sizeNow()");
  };
  check(bubbleOk(mainText), "zs13 the tray bubble takes the kept size at its load, and its width, padding, height and the tip's place are the scaled ones");
  check(deskLoad(mainText), "zs14 the main window puts the kept size on itself at dom-ready and at load, read inside createWindow");

  /* zs4 to zs7: the page */
  const pageRun = async (ui) => {
    const out = {};
    let page = await openAppearance(browser, { at: 110, ui });
    out.row = await rowOf(page);
    await choose(page, "150");
    await settle(page);
    out.pressed = await rowOf(page);
    out.pressedNote = await noteOf(page);
    out.pressedAsked = await page.evaluate(() => window.__asked.slice());
    await page.close();

    page = await openAppearance(browser, { at: 100, ui });
    out.up = { prevented: await wheel(page, -100, true), asked: await page.evaluate(() => window.__asked.slice()), note: await noteOf(page) };
    await sleep(120);
    out.down = { prevented: await wheel(page, 100, true), note: await noteOf(page) };
    await sleep(350);
    const before = await page.evaluate(() => window.__asked.length);
    out.plain = { prevented: await wheel(page, -100, false), asked: (await page.evaluate(() => window.__asked.length)) - before };
    await sleep(350);
    for (let i = 0; i < 5; i++) await wheel(page, -4, true);
    out.small = (await page.evaluate(() => window.__asked.length)) - before;
    await sleep(350);
    for (let i = 0; i < 20; i++) await wheel(page, -4, true);
    out.pinch = (await page.evaluate(() => window.__asked.length)) - before;
    out.mark = await rowOf(page);
    await sleep(2400);
    out.gone = await noteOf(page);
    await page.close();

    page = await openAppearance(browser, { at: 100, ui });
    await page.keyboard.down("Control"); await page.keyboard.press("Equal"); await page.keyboard.up("Control");
    await sleep(200);
    out.key = { zoomed: await page.evaluate(() => window.__zoomed.slice()), note: await noteOf(page) };
    await page.close();
    return out;
  };
  const rowOk = (o) => o.row.row && o.row.first && o.row.list && o.row.segs === 0 && o.row.values === "75,80,90,100,110,125,150"
    && o.row.labels === "75%,80%,90%,100%,110%,125%,150%" && o.row.on === "110" && !o.row.resetButton
    && o.row.inTable && /^[^.;]+\.$/.test(o.row.hint) && !/Ctrl/.test(o.row.hint);
  const pressOk = (o) => say(o.pressedAsked) === "[150]" && o.pressed.on === "150" && o.pressedNote === null;
  const wheelOk = (o) => o.up.prevented && say(o.up.asked) === '["in"]' && o.up.note && o.up.note.text.startsWith("110%") && o.up.note.reset
    && o.down.prevented && o.down.note && o.down.note.text === "100%" && !o.down.note.reset && !o.plain.prevented && o.plain.asked === 0
    && o.small === 0 && o.pinch === 1 && o.gone === null && o.mark.row;
  const keyOk2 = (o) => say(o.key.zoomed) === '["in"]' && o.key.note && o.key.note.text.startsWith("110%") && o.key.note.reset;
  const o = await pageRun(path.join(ROOT, "ui"));
  const rowLine = "zs4 Appearance's first row is Size, its line one sentence of the string table naming no key, a list (no segment) of 75, 80, 90, 100, 110, 125 and 150 per cent with the current one chosen, and no reset button";
  check(rowOk(o), rowLine, o.row);
  check(pressOk(o), "zs5 choosing a step asks the shell for that size, moves the choice to it and shows no note", { asked: o.pressedAsked, on: o.pressed.on, note: o.pressedNote });
  check(wheelOk(o), "zs6 Ctrl with the wheel turned away is one step up and towards one down, a wheel without Ctrl asks nothing, each move shows the note (Reset away from 100) and it is gone in about two seconds; small deltas add up to a notch", o);
  check(keyOk2(o), "zs7 Ctrl with plus reaches the shell as before and the page shows the note", o.key);
  check(!!(o.up.note && o.up.note.reset && o.up.note.rest === "110%" && o.key.note && o.key.note.rest === "110%"),
    "zs18 the note away from 100 holds the size and Reset, and no line beside them", { wheel: o.up.note, key: o.key.note });

  /* the plants */
  if (PLANTS_OFF) {
    for (const t of ["zs8 lifting plant:size-key turns zs2b red", "zs9 lifting plant:size-keep turns zs2a red", "zs10 lifting plant:size-wheel turns zs6 red",
      "zs11 lifting plant:size-seg turns zs5 red", "zs15 lifting plant:size-reset turns zs12 red", "zs16 lifting plant:size-bubble turns zs13 red",
      "zs17 lifting plant:size-desk turns zs14 red"]) notRun(t + " (ETIUDA_PLANTS=off)");
  } else {
    const pk = shellReads(cutOf("size-key")), pp = shellReads(cutOf("size-keep"));
    check(mainText.includes("plant:size-key") && say(pk.heardWrites) !== say([110, 125, 100, 90]) && movesOk(pk) && keepOk(pk), "zs8 lifting plant:size-key turns zs2b red alone: " + say(pk.heardWrites));
    check(mainText.includes("plant:size-keep") && !keepOk(pp) && movesOk(pp), "zs9 lifting plant:size-keep turns zs2a red alone: " + say(pp.kept));
    check(mainText.includes("plant:size-reset") && !resetOk(await resetReads(cutOf("size-reset"))), "zs15 lifting plant:size-reset turns zs12 red");
    check(mainText.includes("plant:size-bubble") && !bubbleOk(cutOf("size-bubble")), "zs16 lifting plant:size-bubble turns zs13 red");
    check(mainText.includes("plant:size-desk") && !deskLoad(cutOf("size-desk")), "zs17 lifting plant:size-desk turns zs14 red");
    const w = liftedUi(lab, "size-wheel"), s = liftedUi(lab, "size-seg");
    const ow = w ? await pageRun(w) : null, os_ = s ? await pageRun(s) : null;
    check(!!ow && !wheelOk(ow) && pressOk(ow), "zs10 lifting plant:size-wheel turns zs6 red alone", ow && { up: ow.up });
    check(!!os_ && !pressOk(os_) && wheelOk(os_), "zs11 lifting plant:size-seg turns zs5 red alone", os_ && { asked: os_.pressedAsked });
  }
} finally {
  if (lab) try { fs.rmSync(lab, { recursive: true, force: true }); } catch (_) { /* scratch */ }
  await browser.close();
}

process.stdout.write("#counts checks=" + asserted + " skipped=" + skipped + " failed=" + failed + " expected=" + EXPECTED + "\n");
if (asserted + skipped < EXPECTED) {
  process.stdout.write("SUITE DID NOT COMPLETE: " + (asserted + skipped) + " of " + EXPECTED + " checks ran\n");
  process.exit(78);
}
process.stdout.write("\n" + asserted + " checks, " + failed + " failed\n");
process.exit(Math.min(63, failed));
