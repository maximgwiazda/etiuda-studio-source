/* WHITE ON THE BAND CLEARS 4.5:1 WITHOUT THE MATERIAL (the design rule: "with
 * no material, the LIGHT theme's band is a deeper mix that clears 4.5 to 1 with room: the band's colour at 78 per cent over the
 * page colour [...] Studio follows, the same rule: #7a57b8 (white 5.41 to 1) [...] WITH the material nothing changes: 62 per cent").
 *
 *     node tests/band-contrast.mjs            BAND_UI=<a copy of ui/> reads that copy instead
 *
 * Headless Chrome on ui/index.html with window.STUDIO stubbed, no Electron window. The painted colour is the band's computed
 * background laid over the page's own (section.screen) as the browser composites it; the ratio is WCAG's, against white.
 *   bc1 light, no material: the band is the violet at 78 per cent over the page (#7a57b8), white on it at 4.5:1 or more
 *   bc2 dark, no material: white on the band at 4.5:1 or more, the 62 per cent mix as built
 *   bc3 with the material (body.s-backdrop), both themes: the band is the violet at 62 per cent over the material, unchanged
 *   bc4 the band is exactly as tall as the desk's, measured in the same browser from the pinned engine's page as the desktop shell
 *       shows it at work (body.e-host, its header's band row, past the launch and the first sign-in door), and so are its tabs,
 *       whose foot is the band's
 *   bc5 the main search box is the desk's main search box, measured the same way: as tall over its edge, its words the same size,
 *       face and inset from the box's left edge
 *   bc6 the name's second word stands at 72 per cent of the ink and its first at the whole of it, on the band and at About's
 *       size, both themes, and the name is as wide as the same words set as one run, to the 1/64 px the browser lays a run out in (the tab strip measures it);
 *       the ratios are printed, not judged: a name is a logotype
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const UI = process.env.BAND_UI ? path.resolve(process.env.BAND_UI) : path.join(ROOT, "ui");
const URL_ = "file:///" + path.join(UI, "index.html").replace(/\\/g, "/");
const DESK_AT = path.join(ROOT, "engine", "pinned", "engine", "etiuda.html");
if (!fs.existsSync(DESK_AT)) { process.stderr.write("band-contrast: no pinned engine page; run node tools/engine-fetch.mjs\n"); process.exit(1); }
const executablePath = [process.env.ETIUDA_CHROME, "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe", "/usr/bin/google-chrome", "/usr/bin/chromium",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].filter(Boolean).find((p) => fs.existsSync(p));
if (!executablePath) { process.stderr.write("No Chrome browser found to drive\n"); process.exit(1); }

let checks = 0, fails = 0;
function check(ok, line, detail) {
  checks++;
  if (!ok) fails++;
  process.stdout.write((ok ? "  ok   " : "  FAIL ") + line + (!ok && detail !== undefined ? ": " + JSON.stringify(detail) : "") + "\n");
}
const lum = (c) => c.slice(0, 3).map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; })
  .reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0);
const whiteOn = (c) => 1.05 / (lum(c) + 0.05);
const near = (a, b) => a && b.every((v, i) => Math.abs(a[i] - v) <= 1);

async function main() {
  const browser = await puppeteer.launch({ executablePath, headless: true, args: ["--hide-scrollbars", "--no-sandbox"] });
  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1280, height: 860 });
    await page.evaluateOnNewDocument(() => {
      window.STUDIO = { host: async () => ({ version: "0.1.0", tour: { offered: true, taken: false, at: 0 } }),
        projects: async () => ({ root: "C:/studio", projects: [], sample: "" }),
        onMaximized: () => {}, onTrayGo: () => {}, onOpenDir: () => {}, onTask: () => {}, onTeamMoved: () => {},
        onRelayLapse: () => {}, onRelaySyncNote: () => {} };
    });
    await page.goto(URL_, { waitUntil: "load" });
    await page.waitForSelector(".band", { timeout: 5000 });
    const read = (theme, backdrop) => page.evaluate((theme, backdrop) => {
      document.documentElement.setAttribute("data-theme", theme);
      document.body.classList.toggle("s-backdrop", backdrop);
      const cx = Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d", { willReadFrequently: true });
      const px = (c) => { cx.clearRect(0, 0, 1, 1); cx.fillStyle = "#000"; cx.fillStyle = c; cx.fillRect(0, 0, 1, 1); const d = cx.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], Math.round(d[3] / 255 * 100) / 100]; };
      const band = document.querySelector(".band"), screen = band.closest("section.screen") || document.body;
      const bg = px(getComputedStyle(band).backgroundColor), under = px(getComputedStyle(screen).backgroundColor);
      /* The band as painted over the page's own ground (the material, under s-backdrop, is not the page's). */
      const painted = bg.slice(0, 3).map((v, i) => Math.round(v * bg[3] + under[i] * (1 - bg[3])));
      return { bg, under, painted };
    }, theme, backdrop);
    const light = await read("light", false), dark = await read("dark", false);
    const lightM = await read("light", true), darkM = await read("dark", true);
    check(near(light.painted, [122, 87, 184]) && whiteOn(light.painted) >= 4.5,
      "bc1 light, no material: the band is the violet at 78 per cent over the page, white on it at " + whiteOn(light.painted).toFixed(2) + ":1", light);
    check(whiteOn(dark.painted) >= 4.5, "bc2 dark, no material: white on the band at " + whiteOn(dark.painted).toFixed(2) + ":1", dark);
    check(near(lightM.bg, [87, 41, 166]) && lightM.bg[3] === 0.62 && near(darkM.bg, [87, 41, 166]) && darkM.bg[3] === 0.62,
      "bc3 with the material, both themes: the band is the violet at 62 per cent, unchanged", { lightM, darkM });

    /* THE DESK'S OWN MEASURES, from its page in the same browser and the same fonts; the desktop shell sets body.e-host. */
    const desk = await browser.newPage();
    await desk.setViewport({ width: 1280, height: 860 });
    /* Reduced motion, as a hosted runner reports it, skips the launch and opens the first sign-in door at once, which hides the
       tabs and the search; set here so every machine sees the same desk, and both overlays lifted so the band is the working one. */
    await desk.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
    await desk.goto("file:///" + DESK_AT.replace(/\\/g, "/"), { waitUntil: "load" });
    await desk.waitForSelector("header .row", { timeout: 8000 });
    const deskM = await desk.evaluate(() => {
      document.body.classList.remove("e-launch", "e-launch-out", "e-first-signin");
      document.body.classList.add("e-host");
      const tall = (el) => (el ? Math.round(el.getBoundingClientRect().height * 100) / 100 : null);
      /* The desk's search is #intent inside its box, the box wearing the edge: the inset is the box's edge and the input's padding. */
      const box = document.querySelector("#intentComboWrap"), q = document.querySelector("#intent");
      const bs = box && getComputedStyle(box), qs = q && getComputedStyle(q);
      const search = box && q ? { tall: tall(box), size: qs.fontSize, face: qs.fontFamily.split(",")[0], inset: parseFloat(bs.borderLeftWidth) + parseFloat(qs.paddingLeft) } : null;
      return { band: tall(document.querySelector("header .row")), tab: tall(document.querySelector("#tabsBar .tab")), search };
    });
    await desk.close();
    const ours = await page.evaluate(() => {
      const tall = (el) => (el ? Math.round(el.getBoundingClientRect().height * 100) / 100 : null);
      const band = document.querySelector("#band"), tab = document.querySelector("#band .tab.on") || document.querySelector("#band .tab");
      return { band: tall(band), tab: tall(tab), foot: tab && band ? Math.round(band.getBoundingClientRect().bottom - tab.getBoundingClientRect().bottom) : null };
    });
    check(deskM.band > 0 && ours.band === deskM.band && deskM.tab > 0 && ours.tab === deskM.tab && ours.foot === 0,
      "bc4 the band is as tall as the desk's (" + ours.band + " against " + deskM.band + "), its tabs as tall as the desk's, standing on its foot", { desk: deskM, ours });
    const ourQ = await page.evaluate(() => {
      const q = document.querySelector("#chrome #q"), qs = q && getComputedStyle(q);
      return q ? { tall: Math.round(q.getBoundingClientRect().height * 100) / 100, size: qs.fontSize, face: qs.fontFamily.split(",")[0],
        inset: parseFloat(qs.borderLeftWidth) + parseFloat(qs.paddingLeft) } : null;
    });
    const dq = deskM.search;
    check(!!dq && !!ourQ && dq.tall > 0 && ourQ.tall === dq.tall && ourQ.size === dq.size && ourQ.face === dq.face && ourQ.inset === dq.inset,
      "bc5 the main search box is the desk's: " + (ourQ && ourQ.tall) + " px tall against " + (dq && dq.tall) + ", its words " + (ourQ && ourQ.size)
      + " against " + (dq && dq.size) + ", the same face and inset", { desk: dq, ours: ourQ });
    const names = {};
    for (const theme of ["light", "dark"]) names[theme] = await page.evaluate((theme) => {
      document.documentElement.setAttribute("data-theme", theme);
      document.body.classList.remove("s-backdrop");
      const cx = Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d", { willReadFrequently: true });
      const px = (c) => { cx.clearRect(0, 0, 1, 1); cx.fillStyle = c; cx.fillRect(0, 0, 1, 1); const d = cx.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], Math.round(d[3] / 2.55) / 100]; };
      const word = document.querySelector("#band .brand .word");
      /* About is a page of Settings: its name is the same markup under its own class, set here to be measured. */
      const about = Object.assign(document.createElement("span"), { className: "ab-name", innerHTML: word.innerHTML });
      about.style.position = "absolute";
      document.body.appendChild(about);
      const one = (name) => {
        const part = name.querySelector(".name-quiet"), twin = name.cloneNode(false);
        twin.textContent = name.textContent;
        twin.style.cssText = "position:absolute;visibility:hidden;width:max-content";
        name.parentNode.appendChild(twin);
        const out = { text: name.textContent, quiet: part ? part.textContent : "", ink: px(getComputedStyle(name).color),
          tone: part ? px(getComputedStyle(part).color) : [], w: name.getBoundingClientRect().width, twin: twin.getBoundingClientRect().width };
        twin.remove();
        return out;
      };
      const out = { band: one(word), about: one(about) };
      about.remove();
      return out;
    }, theme);
    const said = [];
    const quietOk = Object.entries(names).every(([theme, n]) => {
      const bg = (theme === "light" ? light : dark).painted, over = n.band.tone.slice(0, 3).map((v, i) => v * n.band.tone[3] + bg[i] * (1 - n.band.tone[3]));
      said.push(theme + " " + whiteOn(bg).toFixed(2) + " and " + ((lum(over) + 0.05) / (lum(bg) + 0.05)).toFixed(2) + " to 1, " + n.band.w.toFixed(3) + " px");
      return [n.band, n.about].every((w) => w.text === "Etiuda Studio" && w.quiet === "Studio" && w.ink[3] === 1 && Math.abs(w.tone[3] - 0.72) <= 0.01
        && w.tone.slice(0, 3).every((v, i) => Math.abs(v - w.ink[i]) <= 2) && w.w > 0 && Math.abs(w.w - w.twin) <= 1 / 64);
    });
    check(quietOk, "bc6 the name's second word stands at 72 per cent of the ink, at no cost in width (" + said.join("; ") + ")", names);
  } finally {
    await Promise.race([browser.close(), new Promise((r) => setTimeout(r, 10000))]);
  }
  process.stdout.write("#counts checks=" + checks + " failures=" + fails + "\n");
  process.exit(fails ? 1 : 0);
}

main().catch((err) => { process.stderr.write(String((err && err.stack) || err) + "\n"); process.exit(2); });
