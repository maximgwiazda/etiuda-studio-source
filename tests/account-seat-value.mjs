/* THE SEAT CELL ON ACCOUNT AND THE ACCOUNT BUBBLE SHOW ONE VALUE, in headless Chrome on ui/index.html with window.STUDIO stubbed (no
 * Electron window). The licence is invented.
 *
 *     node tests/account-seat-value.mjs
 *
 * gate-kind: node
 *
 *   sv1 the value for an account that owns the licence, one the organisation's IT department assigns, one that is neither, a trial,
 *       a trial that ended, no seat, and one the service has not said whether it owns; the cell and the bubble read the same, in
 *       English and Polish, and the cell carries no owner's line
 *
 * WHAT IT CANNOT SEE: the shell's own answer (tests/sign-in.mjs holds the licence view's signinOwner).
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const HTML_FILE = path.join(ROOT, "ui", "index.html");
const CHROME = [process.env.ETIUDA_CHROME, "C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  "/usr/bin/google-chrome", "/usr/bin/chromium", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].filter(Boolean).find((p) => fs.existsSync(p));
if (!CHROME) { process.stdout.write("  FAIL no Chrome found\n"); process.exit(1); }

let checks = 0, fails = 0;
function check(ok, line, detail) {
  checks++;
  if (ok) process.stdout.write("  ok   " + line + "\n");
  else { fails++; process.stdout.write("  FAIL " + line + (detail ? ": " + JSON.stringify(detail).slice(0, 1200) : "") + "\n"); }
}
const W = (ms) => new Promise((r) => setTimeout(r, ms));

const ACTIVE = { status: "active", org: "Harbour Ltd" };
const CASES = [
  { id: "owner", lic: { licence: ACTIVE, signinOwner: true },
    en: "This account's licence", pl: "Licencja tego konta" },
  { id: "assigned", lic: { licence: ACTIVE, signinOwner: false, signinCause: "assigned" },
    en: "Seat on the organisation's licence", pl: "Miejsce w licencji organizacji" },
  { id: "managed", lic: { licence: ACTIVE, signinOwner: false, policy: { any: true, managed: true, personal: false } },
    en: "Seat on the organisation's licence", pl: "Miejsce w licencji organizacji" },
  { id: "neither", lic: { licence: ACTIVE, signinOwner: false },
    en: "Seat on a licence this account does not own", pl: "Miejsce w licencji, której to konto nie jest właścicielem" },
  { id: "unsaid", lic: { licence: ACTIVE, signinOwner: null },
    en: "Seat on this licence", pl: "Miejsce na tej licencji" },
  { id: "trial", lic: { licence: { status: "trial", trial: { until: "2027-01-10" } }, trials: { studio: "2027-01-10", day: 3 }, signinOwner: false },
    en: "Trial, day 3 of 14", pl: "Okres próbny, dzień 3 z 14" },
  { id: "ended", lic: { licence: { status: "trial-ended" }, works: false, signinOwner: false },
    en: "Trial ended", pl: "Okres próbny skończony" },
  { id: "noseat", lic: { licence: { status: "none" }, works: false, signinOwner: false },
    en: "No seat", pl: "Bez miejsca w licencji" },
];

async function read(browser, c, pl) {
  const page = await browser.newPage();
  await page.setViewport({ width: 1400, height: 900 });
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e).slice(0, 300)));
  const lic = Object.assign({ error: null, by: "signin", provider: "microsoft", signIn: ["microsoft", "google"], signinKept: true,
    checkedAt: Date.now(), accountName: "Ada Lark" }, c.lic);
  await page.evaluateOnNewDocument((lic, pl) => {
    const no = () => {};
    const api = {
      host: async () => Object.assign({ version: "0.1.0", tour: { offered: true, taken: true, at: 0 }, signIn: ["microsoft", "google"] }, pl ? { lang: "pl" } : {}),
      projects: async () => ({ root: "C:/studio", projects: [], sample: "" }), teams: async () => ({ teams: [] }),
      licence: async () => lic, licenceCheck: async () => lic, licenceKeys: async () => ({ keys: [] }), licenceSeats: async () => ({ ok: true, seats: [] }),
      licenceTeam: async () => ({ error: "no" }), onLicenceChanged: no,
    };
    window.STUDIO = new Proxy(api, { get: (t, k) => (k in t ? t[k] : typeof k !== "string" || k === "then" ? undefined : /^on[A-Z]/.test(k) ? no : async () => ({ error: null })) });
  }, lic, !!pl);
  await page.goto("file:///" + HTML_FILE.replace(/\\/g, "/"), { waitUntil: "load" });
  await page.waitForFunction(() => !document.querySelector(".e-launch-veil"), { timeout: 10000 }).catch(() => {});
  await page.evaluate(() => { document.body.classList.remove("e-launch", "e-launch-out"); });
  await page.waitForFunction(() => { const b = document.querySelector("#btnAcct"); return !!b && !b.hidden; }, { timeout: 8000 }).catch(() => {});
  await W(200);
  await page.evaluate(() => document.querySelector("#btnAcct").click());
  await page.waitForFunction(() => !!document.querySelector('[data-act="acct-open"]'), { timeout: 5000 }).catch(() => {});
  const bubble = await page.evaluate(() => { const p = document.querySelector('[data-act="acct-open"]'); const box = p && p.closest("#acctPop"); const t = box && box.querySelector(".body p"); return t ? t.textContent : null; });
  await page.evaluate(() => document.querySelector('[data-act="acct-open"]').click());
  await page.waitForFunction(() => !!document.querySelector("#sxPage [data-acct-cells]"), { timeout: 5000 }).catch(() => {});
  await W(150);
  const cell = await page.evaluate(() => { const s = document.querySelector("#sxPage [data-seat-val]"); return s ? s.textContent : null; });
  const cells = await page.evaluate(() => { const k = document.querySelector("#sxPage [data-acct-cells]"); return k ? k.textContent : ""; });
  await page.close();
  const flat = (s) => (s == null ? s : s.replace(/\u00a0/g, " "));
  return { bubble: flat(bubble), cell: flat(cell), cells: flat(cells), errors };
}

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ["--no-sandbox"] });
try {
  for (const pl of [false, true]) {
    for (const c of CASES) {
      const r = await read(browser, c, pl), want = pl ? c.pl : c.en;
      check(r.cell === want && r.bubble === want && r.cells.indexOf("· owner") < 0 && r.cells.indexOf("· właściciel") < 0 && !r.errors.length,
        "sv1 " + (pl ? "pl " : "en ") + c.id + ": the cell and the bubble both read \"" + want + "\"", r);
    }
  }
} finally {
  await browser.close();
}
process.stdout.write("#counts checks=" + checks + " failed=" + fails + "\n");
process.exit(fails ? 1 : 0);
