/* Studio's small questions are the desk's blue bubble, each hung from the control it comes from (board 1001).
 *
 *     node tests/studio-bubbles-origin.mjs
 *
 * Headless Chrome on ui/index.html, served over a local port so the page can import the pinned engine's bubble.js as
 * the packaged program does, with a stand-in window.STUDIO answering only what each case needs. The measure is the
 * desk's (engine tests/desk-bubbles-origin.mjs): the pointer's point, read from the laid-out box of #dlg's .bub-tip, lies
 * within the control's span along the edge it faces and no further than the bubble's gap and a pixel from that edge,
 * with the whole bubble inside the window; #dlg wears .bub and the scrim dims nothing.
 *   sb1  Clear local memory?, from Clear local memory in Settings, Data and defaults
 *   sb2  retired with Join a team as a teammate (was: that cover hung from its button in Settings, Teams)
 *   sb3  Reset Studio?, from Reset Studio in Maintenance
 *   sb4  the reset left unfinished, met at the start, from Reset Studio, Maintenance having come forward; once the
 *        opening has gone, the point at the bubble's centre is the bubble's own, so nothing covers it
 *   sb5  saved data from a newer Studio, met at the start, from the Menu, on screen as sb4, over no row of the side list
 *   sb6  a larger cover (the Licence) stays a cover: no .bub, the scrim dims
 *   sb7  the Undo after Local memory cleared is the desk's toast, not a bubble: a green pill fixed at the foot of the window (white
 *        on --ok, 26 px up, centred, no pointer, hung from no control), clear of the status bar and above whatever lies under it,
 *        and standing it up leaves the work area's box where it was
 *   sb8  a company proxy's question is the blue bubble, from the account button where it shows, else the Menu
 *   sb9  the desk's order, light and dark: in Clear local memory? and the reset left unfinished the acting choice is
 *        first on the fill's dark and the way out (Cancel, Stop the reset) filled (white; the pale tint of the fill in the dark) and last
 *   sb10 one kind of field in the bubble's own line, light and dark (white; the dark theme's own field in the dark): in Reset Studio? every
 *        field is the desk's white field and every label is said as written (no capitals put on, no tracking)
 *   sb11 a bubble that states something opens with its statement in bold, as the desk's notices: the reset left
 *        unfinished (its first paragraph, as the desk's) and saved data from a newer Studio (its first sentence), English
 *        and Polish; what follows is not bold
 *   sb12 the account button's panel is the blue bubble hung from the button, its pointer within the button's span; Escape shuts it
 *        and the hand is back on the button (was: a box under the button with no pointer)
 *   sbp12 the account's check has teeth: the bubble hung from the Menu in a copy of the page served for this one case turns sb12 red
 *   sb13  bubbles fit their text: #dlg.bub shrinks to fit narrow text (`width:fit-content`, capped at `min(480px, calc(100vw - 24px))`),
 *         paragraphs use `text-wrap:balance`, offline Sign out carries no <b>, and at 900x560 every bubble fits inside the window without
 *         button wrapping or horizontal overflow
 *   sb14 the dark theme's bubbles wear one treatment: in every family that holds a main button or a field (the cover, the tour
 *        card, the account panel, the proxy's question) the main button is the pale tint #e2d6ff with the ink #2c1466,
 *        the field is the dark theme's own with its hairline and dim placeholder, the second button is as built; the light
 *        theme is white on the fill's violet, white fields, as built
 * Node only, puppeteer-core, no Electron window.
 */
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";
import { textHolder } from "./ui-code.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const PLANTS_OFF = process.env.ETIUDA_PLANTS === "off";
const EXPECTED = 12 + (PLANTS_OFF ? 0 : 1);
const executablePath = [process.env.ETIUDA_CHROME, "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe", "/usr/bin/google-chrome", "/usr/bin/chromium"]
  .filter(Boolean).find((p) => fs.existsSync(p));
if (!executablePath) { process.stderr.write("No Chrome browser found to drive\n"); process.exit(1); }
if (!fs.existsSync(path.join(ROOT, "engine", "pinned", "src", "modules", "bubble.js"))) {
  process.stderr.write("engine/pinned is missing: run tools/engine-fetch.mjs first\n"); process.exit(78);
}

let checks = 0, fails = 0;
function check(ok, line, detail) {
  checks++;
  if (!ok) fails++;
  process.stdout.write((ok ? "  ok   " : "  FAIL ") + line + (ok || detail === undefined ? "" : ": " + JSON.stringify(detail)) + "\n");
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/* The tree served read-only from its root: ui/ and engine/pinned/ as the asar lays them out. */
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css",
  ".svg": "image/svg+xml", ".json": "application/json", ".png": "image/png", ".woff2": "font/woff2" };
/* One case's plant: a text swapped in one served file, for as long as it is set. */
let plant = null;
const server = http.createServer((req, res) => {
  const rel = decodeURIComponent(String(req.url || "/").split("?")[0]).replace(/^\/+/, "");
  const file = path.resolve(ROOT, rel);
  if (!file.startsWith(ROOT + path.sep) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.statusCode = 404; res.end(); return; }
  res.setHeader("content-type", TYPES[path.extname(file)] || "application/octet-stream");
  let body = fs.readFileSync(file);
  if (plant && file.split(path.sep).join("/").endsWith(plant.file)) body = Buffer.from(body.toString("utf8").replace(plant.from, () => plant.to), "utf8");
  res.end(body);
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const URL_PAGE = "http://127.0.0.1:" + server.address().port + "/ui/index.html";

/* The measure, in the page, as the desk's leg reads it. */
const MEASURE = String.raw`window.__bubAt = function(bub, ctl){
  if(!bub) return {why:"no bubble"};
  if(!bub.classList.contains("bub")) return {why:"not the bubble", cls:bub.className};
  const side=bub.getAttribute("data-side");
  const tip=bub.querySelector(":scope > .bub-tip");
  if(!tip || !tip.getClientRects().length) return {why:"no pointer", side:side};
  if(!ctl || !ctl.getClientRects().length) return {why:"no control on screen", side:side};
  const t=tip.getBoundingClientRect(), c=ctl.getBoundingClientRect(), b=bub.getBoundingClientRect();
  let perp, along, lo, hi;
  if(side==="below"){ perp=t.top-c.bottom; along=t.left+t.width/2; lo=c.left; hi=c.right; }
  else if(side==="above"){ perp=c.top-t.bottom; along=t.left+t.width/2; lo=c.left; hi=c.right; }
  else if(side==="right"){ perp=t.left-c.right; along=t.top+t.height/2; lo=c.top; hi=c.bottom; }
  else if(side==="left"){ perp=c.left-t.right; along=t.top+t.height/2; lo=c.top; hi=c.bottom; }
  else return {why:"side "+side};
  const shown=b.top>=-1 && b.left>=-1 && b.bottom<=innerHeight+1 && b.right<=innerWidth+1;
  const dim=bub.id==="dlg" ? getComputedStyle(document.getElementById("scrim")).backgroundColor : "rgba(0, 0, 0, 0)";
  const ok=shown && perp>=-2 && perp<=12 && along>=lo-0.5 && along<=hi+0.5 && /rgba\(0, 0, 0, 0\)|transparent/.test(dim);
  return {ok:ok, shown:shown, side:side, perp:Math.round(perp*10)/10, along:Math.round(along), span:[Math.round(lo),Math.round(hi)], dim:dim};
};`;

async function open(browser, host, theme) {
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 860, deviceScaleFactor: 1 });
  await page.evaluateOnNewDocument((host) => {
    try { localStorage.setItem("studio.tourDone", "1"); } catch (e) {}
    const known = {
      host: async () => Object.assign({ version: "0.1.0" }, host || {}),
      projects: async () => [],
      maintenance: async () => ({}),
      resetDefaults: async () => ({ reset: true }),
      proxyAsks: async () => (host && host.proxyAsk ? [{ id: 1, host: "proxy.example", port: 8080 }] : []),
      proxyAnswer: async () => null,
      licence: async () => (host && host.lic) || null,
      licenceSignOut: async () => (host && host.signOutReply) || { signOut: true },
    };
    window.STUDIO = new Proxy(known, {
      get: (t, k) => (k in t ? t[k] : (typeof k === "string" && /^on[A-Z]/.test(k) ? () => {} : async () => null)),
    });
  }, Object.assign({}, host || {}, theme ? { theme } : {}));
  await page.goto(URL_PAGE, { waitUntil: "load" });
  await page.waitForSelector("#band", { timeout: 15000 });
  await sleep(600);
  await page.evaluate(MEASURE);
  return page;
}
/* Presses a control the way the page's own handlers receive it, and waits for the bubble to stand. */
async function press(page, sel) {
  const ok = await page.evaluate((sel) => {
    const el = Array.from(document.querySelectorAll(sel)).find((e) => e.getClientRects().length);
    if (!el) return false;
    el.scrollIntoView({ block: "center" });
    el.focus();
    el.click();
    return true;
  }, sel);
  await sleep(500);
  return ok;
}
/* Once the opening's veil has gone (up to 10 s), the point at #dlg's centre belongs to #dlg. */
async function onTop(page) {
  await page.waitForFunction(() => !document.querySelector(".e-launch-veil"), { timeout: 10000 }).catch(() => {});
  await sleep(200);
  return page.evaluate(() => {
    const d = document.getElementById("dlg"), b = d && d.getBoundingClientRect();
    if (!b || !b.width) return { onTop: false, why: "no box" };
    const hit = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2);
    return { onTop: !!(hit && d.contains(hit)), veil: !!document.querySelector(".e-launch-veil"), hit: hit ? hit.tagName + "." + hit.className : null };
  });
}
/* The foot's visible buttons, in order, and which of them wear the bubble's main-button ground: white in the light theme, the
   pale tint of the fill in the dark. */
const foot = (page, theme) => page.evaluate((theme) => {
  const btns = Array.from(document.querySelectorAll("#dlg .foot .btn")).filter((b) => b.getClientRects().length);
  const main = (b) => { const m = getComputedStyle(b).backgroundColor.match(/[\d.]+/g) || [];
    return theme === "dark" ? +m[0] === 226 && +m[1] === 214 && +m[2] === 255 : +m[0] > 240 && +m[1] > 240 && +m[2] > 240 && (m[3] === undefined || +m[3] > 0.9); };
  return { acts: btns.map((b) => b.getAttribute("data-act")), filled: btns.filter(main).map((b) => b.getAttribute("data-act")) };
}, theme);
/* Every field in #dlg the desk's white field in the light theme and the dark theme's own field in the dark, every label as written. */
const fields = (page, theme) => page.evaluate((theme) => {
  const bad = [];
  const want = theme === "dark" ? "rgb(35, 38, 44)" : "rgb(255, 255, 255)";
  document.querySelectorAll("#dlg input:not([type=checkbox]):not([type=radio]), #dlg textarea").forEach((e) => {
    if (!e.getClientRects().length) return;
    const bg = getComputedStyle(e).backgroundColor;
    if (bg !== want) bad.push({ field: e.id || e.tagName, bg });
  });
  const labels = Array.from(document.querySelectorAll("#dlg .kv .k")).filter((e) => e.getClientRects().length);
  labels.forEach((e) => {
    const cs = getComputedStyle(e);
    if (cs.textTransform !== "none" || (cs.letterSpacing !== "normal" && parseFloat(cs.letterSpacing) !== 0)) bad.push({ label: e.textContent, tt: cs.textTransform, ls: cs.letterSpacing });
  });
  return { bad, labels: labels.length };
}, theme);
const at = (page, ctl, bub) => page.evaluate((ctl, bub) => {
  const c = Array.from(document.querySelectorAll(ctl)).find((e) => e.getClientRects().length && !e.closest("#dlg"));
  return window.__bubAt(document.getElementById(bub || "dlg"), c);
}, ctl, bub || "dlg");
async function toSettings(page, sec) {
  await press(page, '[data-act="settings"]');
  await press(page, '.sx-nav [data-sx="' + sec + '"], .sx-nav a[data-v="' + sec + '"]');
}

let browser = null;
try {
  browser = await puppeteer.launch({ executablePath, headless: true, args: ["--hide-scrollbars", "--no-sandbox"] });

  let p = await open(browser);
  await toSettings(p, "data");
  const work0 = await p.evaluate(() => { const r = document.querySelector(".work").getBoundingClientRect(); return [Math.round(r.top), Math.round(r.height)]; });
  await press(p, '[data-act="reset-defaults"]');
  const sb7 = await p.evaluate(() => {
    const u = document.getElementById("undo"), cs = getComputedStyle(u), r = u.getBoundingClientRect();
    const sb = document.getElementById("sbar").getBoundingClientRect(), w = document.querySelector(".work").getBoundingClientRect();
    const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    return {
      up: !u.hidden && r.width > 0, fixed: cs.position === "fixed", up26: Math.round((innerHeight - r.bottom) * 10) / 10,
      mid: Math.round((r.left + r.width / 2 - innerWidth / 2) * 10) / 10, width: Math.round(r.width),
      fill: cs.backgroundColor, dark: document.documentElement.getAttribute("data-theme") === "dark", ink: cs.color, round: parseFloat(cs.borderTopLeftRadius) >= r.height / 2,
      bubble: u.classList.contains("bub") || u.hasAttribute("data-side") || !!u.querySelector(".bub-tip"),
      clearOfStatus: r.bottom <= sb.top + 1, onTop: !!(hit && u.contains(hit)), work: [Math.round(w.top), Math.round(w.height)],
      /* Each theme in turn: one green with white on it, Undo white with the green's ink in light, mint with a deep green ink in dark. */
      themes: ["light", "dark"].map((t) => {
        const was = document.documentElement.getAttribute("data-theme");
        document.documentElement.setAttribute("data-theme", t);
        const b = getComputedStyle(u.querySelector(".btn:not(.undo-x)")), f = getComputedStyle(u);
        const got = [t, f.backgroundColor, f.color, b.backgroundColor, b.color];
        if (was === null) document.documentElement.removeAttribute("data-theme"); else document.documentElement.setAttribute("data-theme", was);
        return got;
      }),
    };
  });
  const sb7Want = [["light", "rgb(10, 125, 74)", "rgb(255, 255, 255)", "rgb(255, 255, 255)", "rgb(10, 125, 74)"],
    ["dark", "rgb(10, 125, 74)", "rgb(255, 255, 255)", "rgb(209, 250, 229)", "rgb(6, 95, 70)"]];
  check(sb7.up && sb7.fixed && Math.abs(sb7.up26 - 26) <= 1 && Math.abs(sb7.mid) <= 1 && sb7.width <= 560 && sb7.fill === "rgb(10, 125, 74)"
    && JSON.stringify(sb7.themes) === JSON.stringify(sb7Want)
    && sb7.ink === "rgb(255, 255, 255)" && sb7.round && !sb7.bubble && sb7.clearOfStatus && sb7.onTop && sb7.work[0] === work0[0] && sb7.work[1] === work0[1],
    "sb7 the Undo after Defaults restored is the toast's green pill fixed 26 px up at the foot, hung from no control, with the work area unmoved; one green in both themes, Undo white in light and mint in dark", Object.assign({ work0 }, sb7));

  await toSettings(p, "teams");

  await press(p, '[data-act="to-screen"][data-v="maintenance"]');
  const resetOk = await press(p, '[data-act="reset-studio-ask"]');
  const sb3 = resetOk ? await at(p, '[data-act="reset-studio-ask"]') : { why: "no Reset Studio on screen" };
  check(!!sb3.ok, "sb3 Reset Studio? hangs from Reset Studio", sb3);
  await press(p, '#dlg [data-act="cover-close"]');

  await p.close();
  p = await open(browser);
  /* MOVED (About in Settings): the larger cover is the Licence's (was the About's, now a page of Settings' About section). */
  await toSettings(p, "teams");
  await press(p, '[data-act="licence"]');
  const sb6 = await p.evaluate(() => {
    const d = document.getElementById("dlg"), s = document.getElementById("scrim");
    return { open: !s.hidden, bub: d.classList.contains("bub"), dim: getComputedStyle(s).backgroundColor };
  });
  check(sb6.open && !sb6.bub && !/rgba\(0, 0, 0, 0\)/.test(sb6.dim), "sb6 a larger cover (the Licence) stays a cover over a dimming scrim", sb6);
  await p.close();

  p = await open(browser, { resetUnfinished: { blocked: ["a folder"] } });
  await sleep(500);
  const sb4 = Object.assign(await at(p, '[data-act="reset-studio-ask"]'), await onTop(p));
  check(!!sb4.ok && sb4.onTop, "sb4 the reset left unfinished hangs from Reset Studio, Maintenance come forward, on screen once the opening has gone", sb4);
  await p.close();

  p = await open(browser, { savedNewer: { version: "9.9.9" } });
  const sb5 = Object.assign(await at(p, "#btnMenu"), await onTop(p), await p.evaluate(() => {
    const b = document.getElementById("dlg").getBoundingClientRect();
    const rows = Array.from(document.querySelectorAll("#rail [data-act], #rail a, #rail button"))
      .filter((e) => e.getClientRects().length && !e.closest("#dlg") && !e.closest("#band"));
    const over = rows.filter((e) => { const c = e.getBoundingClientRect(); return c.right > b.left && c.left < b.right && c.bottom > b.top && c.top < b.bottom; });
    return { sideRows: rows.length, overSide: over.map((e) => e.textContent.trim().slice(0, 20)) };
  }));
  check(!!sb5.ok && sb5.onTop && sb5.sideRows > 0 && !sb5.overSide.length,
    "sb5 saved data from a newer Studio hangs from the Menu, on screen once the opening has gone, over no row of the side list", sb5);
  await p.close();

  p = await open(browser, { proxyAsk: true });
  await sleep(400);
  const sb8 = await p.evaluate(() => {
    const a = document.getElementById("btnAcct"), ctl = a && a.getClientRects().length ? a : document.getElementById("btnMenu");
    const q = document.getElementById("sProxyAsk");
    return Object.assign({ paper: !!(q && q.classList.contains("paper")) }, window.__bubAt(q, ctl));
  });
  check(!!sb8.ok && !sb8.paper, "sb8 a company proxy's question is the blue bubble, from the account button, else the Menu", sb8);
  await p.close();

  const SIGNED = { host: { signIn: ["microsoft", "google"] }, lic: { error: null, licence: { status: "active" }, by: "signin", provider: "microsoft", signIn: ["microsoft", "google"] } };
  const acct = async (extra) => {
    const q = await open(browser, Object.assign({}, SIGNED.host, { lic: SIGNED.lic }, extra || {}));
    await sleep(500);
    const pressed = await press(q, '[data-act="acct-pop"]');
    const r = pressed ? await at(q, '[data-act="acct-pop"]', "acctPop") : { why: "no account button on screen" };
    return { q, r };
  };
  const a = await acct();
  const shut = { esc: false, back: false };
  await a.q.keyboard.press("Escape");
  await sleep(300);
  Object.assign(shut, await a.q.evaluate(() => ({ esc: document.getElementById("acctPop").hidden, back: document.activeElement && document.activeElement.id === "btnAcct" })));
  check(!!a.r.ok && shut.esc && shut.back, "sb12 the account button's panel is the blue bubble, hung from the button; Escape shuts it and the hand is back on the button", Object.assign({}, a.r, shut));
  await a.q.close();
  if (!PLANTS_OFF) {
    const from = 'm.hangBubble(box, () => $("#btnAcct"), { width: 320 })';
    plant = { file: textHolder(ROOT, "ui/app.js", from), from, to: 'm.hangBubble(box, () => $("#btnMenu"), { width: 320 })' };
    const b = await acct();
    plant = null;
    check(!b.r.ok, "sbp12 the panel hung from the Menu in a copy of the page reads red for sb12", b.r);
    await b.q.close();
  }

  const sb9 = [], sb10 = [];
  for (const theme of ["light", "dark"]) {
    p = await open(browser, null, theme);
    await toSettings(p, "teams");
    await press(p, '[data-act="to-screen"][data-v="maintenance"]');
    await press(p, '[data-act="reset-studio-ask"]');
    const r = await fields(p, theme);
    if (r.bad.length || r.labels < 1) sb10.push(Object.assign({ theme, cover: "reset-studio" }, r));
    await p.close();
    p = await open(browser, { resetUnfinished: { blocked: ["a folder"] } }, theme);
    await sleep(500);
    const u = await foot(p, theme);
    if (u.acts.join() !== "reset-unfinished-again,reset-unfinished-stop" || u.filled.join() !== "reset-unfinished-stop") sb9.push(Object.assign({ theme, cover: "reset-unfinished" }, u));
    await p.close();
  }
  check(!sb9.length, "sb9 the reset left unfinished is in the desk's order, the way out filled (white, the pale tint in the dark) and last, light and dark", sb9);
  check(!sb10.length, "sb10 Reset Studio? holds the desk's white field (the dark theme's own in the dark) and labels as written, light and dark", sb10);

  const sb11 = [];
  const STATES = [
    ["reset-unfinished", { resetUnfinished: { blocked: ["a folder"] } }, { en: "The reset of Etiuda Studio did not finish.", pl: "Reset Etiudy Studio nie został dokończony." }],
    ["saved-newer", { savedNewer: { version: "9.9.9" } }, { en: "This Studio's saved data were written by", pl: "Dane tego Studia zapisało" }],
  ];
  for (const lang of ["en", "pl"]) for (const [name, host, lead] of STATES) {
    p = await open(browser, Object.assign({ uiLang: lang, lang }, host));
    await sleep(500);
    const r = await p.evaluate(() => {
      const d = document.getElementById("dlg");
      const parts = Array.from(d.querySelectorAll("h2, p")).filter((e) => e.getClientRects().length && e.textContent.trim());
      return parts.map((e) => ({ text: e.textContent.trim().slice(0, 60), weight: +getComputedStyle(e).fontWeight }));
    });
    const ok = r.length >= 2 && r[0].weight >= 600 && r[0].text.startsWith(lead[lang]) && r.slice(1).every((x) => x.weight < 600);
    if (!ok) sb11.push({ lang, name, parts: r });
    await p.close();
  }
  check(!sb11.length, "sb11 the reset left unfinished and saved data from a newer Studio open with their statement in bold and the rest plain, English and Polish", sb11);

  /* sb13: bubbles fit their text cleanly at both 1280x860 and 900x560 without button wrapping, overflow, or <b> in signOutCoverHtml. */
  const sb13 = [];
  const signOutHost = Object.assign({}, SIGNED.host, {
    lic: Object.assign({}, SIGNED.lic, { checkedAt: Date.now() }),
    signOutReply: Object.assign({}, SIGNED.lic, { signOut: { owed: 1, reach: "offline" } }),
  });
  for (const vp of [{ width: 1280, height: 860 }, { width: 900, height: 560 }]) {
    p = await open(browser, signOutHost);
    await p.setViewport(Object.assign({ deviceScaleFactor: 1 }, vp));
    await sleep(300);
    await toSettings(p, "account");
    const clickedSo = await press(p, '[data-act="acct-signout"]');
    const so = await p.evaluate((clicked) => {
      const d = document.getElementById("dlg"), r = d && d.getBoundingClientRect();
      const ps = Array.from(d.querySelectorAll(".lede, p")).filter((x) => x.textContent.trim());
      const btns = Array.from(d.querySelectorAll(".foot .btn")).filter((x) => x.getClientRects().length);
      const btnWrapped = btns.some((b) => {
        const range = document.createRange();
        range.selectNodeContents(b);
        return range.getClientRects().length > 1 || b.getBoundingClientRect().height > 36;
      });
      return {
        clicked,
        open: !!(r && r.width > 0 && ps.length > 0 && btns.length >= 2),
        w: r ? Math.round(r.width) : 0,
        inside: !!(r && r.left >= 0 && r.right <= window.innerWidth && r.top >= 0 && r.bottom <= window.innerHeight),
        overflow: d ? d.scrollWidth > d.clientWidth + 1 : true,
        bold: !!d.querySelector("p b"),
        balance: ps.length > 0 && ps.every((x) => getComputedStyle(x).textWrap === "balance"),
        btnWrapped,
        cssWidth: d ? getComputedStyle(d).width : "",
      };
    }, clickedSo);
    if (!so.open || !so.inside || so.overflow || so.bold || !so.balance || so.btnWrapped) sb13.push(Object.assign({ case: "signout", vp }, so));
    await press(p, '#dlg [data-act="cover-close"]');
    await press(p, '[data-act="to-screen"][data-v="maintenance"]');
    const clickedReset = await press(p, '[data-act="reset-studio-ask"]');
    const rs = await p.evaluate((clicked) => {
      const d = document.getElementById("dlg"), r = d && d.getBoundingClientRect();
      const ps = Array.from(d.querySelectorAll(".lede, p")).filter((x) => x.textContent.trim());
      const btns = Array.from(d.querySelectorAll(".foot .btn")).filter((x) => x.getClientRects().length);
      return {
        clicked,
        open: !!(r && r.width > 0 && ps.length > 0 && btns.length >= 2),
        w: r ? Math.round(r.width) : 0,
        inside: !!(r && r.left >= 0 && r.right <= window.innerWidth && r.top >= 0 && r.bottom <= window.innerHeight),
        overflow: d ? d.scrollWidth > d.clientWidth + 1 : true,
        balance: ps.length > 0 && ps.every((x) => getComputedStyle(x).textWrap === "balance"),
        btnWrapped: btns.some((b) => b.getBoundingClientRect().height > 36),
      };
    }, clickedReset);
    if (!rs.open || !rs.inside || rs.overflow || !rs.balance || rs.btnWrapped) sb13.push(Object.assign({ case: "reset-studio", vp }, rs));
    await p.close();
  }
  check(!sb13.length, "sb13 bubbles fit their text cleanly at 1280 and 900x560 with balanced wrap, no <b> in offline Sign out, and no button wrapping or overflow", sb13);

  /* sb14: one treatment in every family, read from computed style on a copy of each family's markup laid into the page. */
  const sb14 = [];
  for (const theme of ["light", "dark"]) {
    p = await open(browser, null, theme);
    const got = await p.evaluate(() => {
      const FAMILIES = {
        cover: '<div class="dlg bub"><input class="mono" type="text" placeholder="p"><textarea placeholder="p"></textarea><div class="foot"><button class="btn">A</button><button class="btn solid">B</button></div></div>',
        tour: '<div class="bub tour-card"><div class="tour-actions"><button class="btn">A</button><button class="btn primary">B</button></div></div>',
        acct: '<div class="si-pop bub"><div class="foot"><button class="btn">A</button><button class="btn solid">B</button></div></div>',
        proxy: '<div class="bub s-proxy-ask hung"><input class="field" type="text" placeholder="p"><div class="s-proxy-acts"><button class="btn">A</button><button class="btn solid">B</button></div></div>',
      };
      const host = document.createElement("div");
      host.id = "sb14host";
      host.innerHTML = Object.keys(FAMILIES).map((k) => '<div data-fam="' + k + '">' + FAMILIES[k] + "</div>").join("");
      document.body.appendChild(host);
      const probe = document.createElement("span");
      probe.style.color = "color-mix(in srgb,#fff 16%,#23262c)";
      host.appendChild(probe);
      const hair = getComputedStyle(probe).color;
      const out = { hair };
      for (const k of Object.keys(FAMILIES)) {
        const root = host.querySelector('[data-fam="' + k + '"]');
        const btns = Array.from(root.querySelectorAll(".btn"));
        const main = btns[btns.length - 1], second = btns.length > 1 ? btns[0] : null;
        const c = (e) => getComputedStyle(e);
        const f = root.querySelector("input,textarea");
        out[k] = {
          main: [c(main).backgroundColor, c(main).borderTopColor, c(main).color],
          second: second ? [c(second).backgroundColor, c(second).color] : null,
          field: f ? [c(f).backgroundColor, c(f).color, c(f).borderTopColor, getComputedStyle(f, "::placeholder").color] : null,
        };
      }
      return out;
    });
    const D = theme === "dark";
    const mainWant = D ? ["rgb(226, 214, 255)", "rgb(226, 214, 255)", "rgb(44, 20, 102)"] : ["rgb(255, 255, 255)", "rgb(255, 255, 255)", "rgb(87, 41, 166)"];
    const secWant = ["rgba(0, 0, 0, 0.14)", "rgb(255, 255, 255)"];
    const same = (a, b) => a && b && a.length === b.length && a.every((x, i) => x === b[i]);
    for (const k of ["cover", "tour", "acct", "proxy"]) {
      const g = got[k];
      if (!same(g.main, mainWant)) sb14.push({ theme, fam: k, part: "main", got: g.main, want: mainWant });
      if (g.second && !same(g.second, secWant)) sb14.push({ theme, fam: k, part: "second", got: g.second, want: secWant });
    }
    const fieldWant = D ? ["rgb(35, 38, 44)", "rgb(227, 230, 234)", got.hair, "rgb(143, 152, 166)"] : null;
    for (const k of ["cover", "proxy"]) {
      const g = got[k].field;
      if (D) { if (!same(g, fieldWant)) sb14.push({ theme, fam: k, part: "field", got: g, want: fieldWant }); }
      else if (!g || g[0] !== "rgb(255, 255, 255)" || g[1] !== "rgb(15, 23, 42)") sb14.push({ theme, fam: k, part: "field", got: g });
    }
    await p.close();
  }
  check(!sb14.length, "sb14 the dark theme's bubbles wear the pale main button and the dark field in every family, the second button as built, and the light theme is unchanged", sb14);
} catch (e) {
  check(false, "run crashed: " + String(e && e.stack || e).split("\n").slice(0, 3).join(" | "));
} finally {
  if (browser) await browser.close();
  server.close();
}
console.log("RESULT checks=" + checks + " failed=" + fails);
console.log("#counts checks=" + checks + " skipped=0 failed=" + fails + " expected=" + EXPECTED);
process.exit(fails || checks !== EXPECTED ? 1 : 0);
