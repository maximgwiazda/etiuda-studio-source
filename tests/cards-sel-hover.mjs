/* A SELECTED CARD ROW UNDER THE CURSOR KEEPS ITS THEME'S SELECTED LOOK (board 1019, in dark mode a selected card
 * under the cursor turned high-contrast white and unreadable).
 *
 *     node tests/cards-sel-hover.mjs
 *
 * Headless Chrome on ui/index.html with window.STUDIO stubbed; a table of the Cards rows' own classes is put in the page and the
 * computed background read with the pointer on the selected row.
 *   cdh1 dark: a selected row under the pointer is dark (luminance under 0.1), the same as the selected row at rest
 *   cdh2 light: a selected row under the pointer is the accent tint, as at rest: more violet than the panel, and light
 *   cdh3 a selected card on the shelves under the pointer has the same tint, in both themes
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const UI = path.join(path.resolve(HERE, ".."), "ui");
const URL_ = "file:///" + path.join(UI, "index.html").split(path.sep).join("/");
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
const lum = (c) => c.map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; })
  .reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0);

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
    /* the opening's veil takes the pointer until it has gone */
    await page.waitForFunction(() => !document.querySelector(".e-launch-veil") && !document.body.classList.contains("e-launch"), { timeout: 20000 });
    await page.evaluate(() => {
      const t = document.createElement("table");
      t.id = "cdhT"; t.style.cssText = "position:fixed;left:40px;top:120px;z-index:99999;background:inherit";
      t.innerHTML = '<tbody><tr class="pick"><td>One</td></tr><tr class="pick sel" id="cdhSel"><td>Two</td></tr></tbody>';
      document.body.appendChild(t);
      const s = document.createElement("div");
      s.setAttribute("data-rows", ""); s.style.cssText = "position:fixed;left:400px;top:420px;width:200px;z-index:99999";
      s.innerHTML = '<article class="tile sel" data-rw id="cdhTile">Three</article>';
      document.querySelector("#main").appendChild(s);
    });
    const read = async (theme, hover, at = "#cdhSel td") => {
      await page.evaluate((th) => document.documentElement.setAttribute("data-theme", th), theme);
      if (hover) await page.hover(at); else await page.mouse.move(900, 700);
      if (hover && !(await page.evaluate((at) => document.querySelector(at).matches(":hover"), at))) return [at + " is not under the pointer"];
      return page.evaluate((at) => {
        const cx = Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d", { willReadFrequently: true });
        cx.fillStyle = getComputedStyle(document.querySelector(at)).backgroundColor; cx.fillRect(0, 0, 1, 1);
        return Array.from(cx.getImageData(0, 0, 1, 1).data.slice(0, 3));
      }, at);
    };
    const dRest = await read("dark", false), dHover = await read("dark", true);
    check(lum(dHover) < 0.1 && dHover.join() === dRest.join(), "cdh1 dark: a selected row under the pointer is dark and as at rest", { dRest, dHover });
    const lRest = await read("light", false), lHover = await read("light", true);
    check(lHover.join() === lRest.join() && lum(lHover) > 0.6 && lHover[2] - lHover[1] > 15, "cdh2 light: a selected row under the pointer is the accent tint, as at rest", { lRest, lHover });
    const tiles = { light: await read("light", true, "#cdhTile"), dark: await read("dark", true, "#cdhTile") };
    check(tiles.light.join() === lRest.join() && tiles.dark.join() === dRest.join(), "cdh3 a selected card on the shelves under the pointer has the rows' tint, in both themes", { tiles, lRest, dRest });
  } finally {
    await Promise.race([browser.close(), new Promise((r) => setTimeout(r, 10000))]);
  }
  process.stdout.write("#counts checks=" + checks + " failures=" + fails + "\n");
  process.exit(fails ? 1 : 0);
}
main().catch((err) => { process.stderr.write(String((err && err.stack) || err) + "\n"); process.exit(2); });
