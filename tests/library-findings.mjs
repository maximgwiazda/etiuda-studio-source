/* The Library's findings column: one word for a catalog's lint findings, in the column's head, its three cell states and the Review
 * category a count leads to.
 *
 *     node tests/library-findings.mjs
 *
 * Headless Chrome on ui/index.html with a stub window.STUDIO and two real drafts, so that a press opens a catalog the program reads.
 *   lf1  the head says "Findings", in Polish "Usterki", and nowhere "Checks" or "Kontrola"
 *   lf2  a cell with none says "none" ("brak") in the dim ink and is no link; a count says "{N} findings" ("Usterki: {N}"), "1 finding"
 *        at one, in the warning colour; a damaged file says "file damaged" ("plik uszkodzony")
 *   lf3  a count is a button, reached by Tab, and a cell with none holds nothing to press
 *   lf4  a click on a count opens that catalog's Review with its Findings category chosen, and the row's own Open is not what ran
 *   lf5  the same by Enter on the focused count
 *   lf6  Review's category is called Findings
 *   lf7  the table's Polish: Findings is Usterki in the column and the category, the card's tag Usterka, the publish window's heading
 *        (what must hold before a publish) "Przed publikacją", and the counted noun in the replies' line usterka, usterki, usterek;
 *        the old pairs (Checks, Checks ##door, all clear, to look at) are gone, and ui/app.js heads the publish window's gates
 *        "Before publishing"
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";
import * as Studio from "../src/studio.mjs";
import { clearScratch, dropScratch } from "./scratch.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const URL_ = "file:///" + path.join(ROOT, "ui", "index.html").replace(/\\/g, "/");
const SCRATCH = path.join(ROOT, "scratch", "library-findings");
const executablePath = [process.env.ETIUDA_CHROME, "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe", "/usr/bin/google-chrome", "/usr/bin/chromium",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].filter(Boolean).find((p) => fs.existsSync(p));
if (!executablePath) { process.stderr.write("No Chrome browser found to drive\n"); process.exit(1); }

let checks = 0, fails = 0;
function check(ok, line, detail) {
  checks++;
  if (ok) process.stdout.write("  ok   " + line + "\n");
  else { fails++; process.stdout.write("  FAIL " + line + (detail !== undefined ? ": " + JSON.stringify(detail).slice(0, 1600) : "") + "\n"); }
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const wire = (p) => Promise.resolve(p).then((v) => JSON.parse(JSON.stringify(Object.assign({ error: null }, v))));
const EDITED = new Date(Date.now() - 2.5 * 86400000).toISOString();

/** A page on the Library: `catalogs` listed (each with its checks), `opens` by folder, `lang` the desk's language. */
async function boot(browser, lang, o) {
  const page = await browser.newPage();
  await page.setViewport({ width: 1500, height: 900 });
  await page.emulateMediaFeatures([{ name: "prefers-color-scheme", value: "light" }]);
  await page.evaluateOnNewDocument((o, lang) => {
    const base = {
      host: async () => ({ version: "0.1.0", tour: { offered: true, taken: true, at: 0 }, uiLang: lang || undefined }),
      projects: async () => ({ root: "C:/studio", projects: o.catalogs, sample: "" }),
      teams: async () => ({ teams: [] }),
      rowFacts: async (dir) => ({ error: null, changes: 0, checks: 0 }),
      open: async (dir) => o.opens[dir] || { error: "no such catalog" },
    };
    window.STUDIO = new Proxy(base, { get(t, k) {
      if (k in t) return t[k];
      if (typeof k !== "string" || k === "then") return undefined;
      return /^on[A-Z]/.test(k) ? () => {} : async () => ({ error: null });
    } });
  }, o, lang || "");
  page.on("pageerror", (e) => process.stderr.write("pageerror " + e.message + "\n"));
  await page.goto(URL_, { waitUntil: "load" });
  await page.waitForSelector("#rail a", { timeout: 10000 });
  await page.waitForFunction(() => !document.querySelector(".e-launch-veil"), { timeout: 12000 }).catch(() => {});
  await page.addStyleTag({ content: "*,*::before,*::after{transition:none !important;animation:none !important}" });
  await page.evaluate(() => { const a = document.querySelector('#rail [data-act="home"][data-v="library"]'); if (a) a.click(); });
  await page.waitForSelector("#main .lib-pane table", { timeout: 8000 });
  await sleep(400);
  return page;
}

/** What each row's Findings cell holds: its words, whether it has anything to press, and its words' colour. */
const cellsOf = (page) => page.evaluate(() => {
  const heads = Array.from(document.querySelectorAll("#main .lib-pane th")).map((th) => th.textContent.trim());
  const at = heads.findIndex((h) => /^(Findings|Usterki|Checks|Kontrola)$/.test(h));
  const rows = {};
  Array.from(document.querySelectorAll("#main .lib-pane tr[data-dir]")).forEach((tr) => {
    const td = tr.children[at], w = td.querySelector(".w"), b = td.querySelector("button, a, [tabindex], [data-act]");
    rows[(tr.querySelector(".pn") || {}).textContent] = { words: (w ? w.textContent : "").replace(/\u00a0/g, " ").trim(), press: b ? b.tagName : "",
      colour: w ? getComputedStyle(w).color : "" };
  });
  const dim = (() => { const s = document.createElement("span"); s.style.color = "var(--dim)"; document.body.appendChild(s); const c = getComputedStyle(s).color; s.remove(); return c; })();
  const ink = getComputedStyle(document.querySelector("#main")).color;
  return { heads, head: heads[at], rows, dim, ink };
});

async function main() {
  clearScratch(SCRATCH);
  const root = path.join(SCRATCH, "projects");
  fs.mkdirSync(root, { recursive: true });
  const browser = await puppeteer.launch({ executablePath, headless: true, args: ["--hide-scrollbars", "--no-sandbox", "--allow-file-access-from-files"] });
  try {
    const A = await Studio.newProject(root, "Harbour lamps", [{ code: "en", name: "English" }]);
    const B = await Studio.newProject(root, "Quay ropes", [{ code: "en", name: "English" }]);
    const opens = { [A.dir]: await wire(Studio.openProject(A.dir)), [B.dir]: await wire(Studio.openProject(B.dir)) };
    const mk = (i, name, dir, checks, extra) => Object.assign({ id: "c" + i, name, dir, rev: 1, editions: 1, counts: { cards: 10 }, langs: ["en"], changes: 0, checks,
      opened: "2026-11-1" + i + "T10:00:00.000Z", edited: EDITED, edition: "2026-11-1" + i }, extra || {});
    const catalogs = [mk(0, "Harbour lamps", A.dir, 2), mk(1, "Quay ropes", B.dir, 0), mk(2, "Pier signs", "C:/studio/pier", 1),
      mk(3, "Fenders", "C:/studio/fenders", 0, { damaged: true })];
    const o = { catalogs, opens };

    /* lf1, lf2, lf3 in both languages */
    const seen = {};
    for (const lang of ["", "pl"]) {
      const page = await boot(browser, lang, o);
      seen[lang || "en"] = await cellsOf(page);
      await page.close();
    }
    const en = seen.en, pl = seen.pl;
    check(en.head === "Findings" && pl.head === "Usterki" && !en.heads.includes("Checks") && !pl.heads.includes("Kontrola"),
      "lf1 the column's head says Findings in English and Usterki in Polish, and Checks and Kontrola are gone", { en: en.heads, pl: pl.heads });
    const state = (s, none, one, many, damaged) => s.rows["Quay ropes"].words === none && s.rows["Pier signs"].words === one
      && s.rows["Harbour lamps"].words === many && s.rows["Fenders"].words === damaged;
    check(state(en, "none", "1 finding", "2 findings", "file damaged") && state(pl, "brak", "Usterki: 1", "Usterki: 2", "plik uszkodzony"),
      "lf2 a cell says none, 1 finding, 2 findings or file damaged in English, and brak, Usterki: 1, Usterki: 2 or plik uszkodzony in Polish",
      { en: en.rows, pl: pl.rows });
    const colours = (s) => s.rows["Quay ropes"].colour === s.dim && s.rows["Harbour lamps"].colour !== s.dim && s.rows["Harbour lamps"].colour !== s.ink
      && s.rows["Pier signs"].colour === s.rows["Harbour lamps"].colour;
    check(colours(en) && colours(pl), "lf2 none stands in the dim ink and a count in a colour of its own, the same at one and at two",
      { en: [en.rows, en.dim, en.ink] });
    check(["en", "pl"].every((l) => seen[l].rows["Quay ropes"].press === "" && seen[l].rows["Fenders"].press === ""
      && seen[l].rows["Harbour lamps"].press === "BUTTON" && seen[l].rows["Pier signs"].press === "BUTTON"),
      "lf3 a count is a button, and none and a damaged file hold nothing to press", { en: en.rows, pl: pl.rows });

    /* lf4, lf5: where a count leads, by the mouse and by Enter */
    const where = (page) => page.evaluate(() => ({
      screen: window.STUDIO_READY && window.STUDIO_READY.screen,
      tab: (document.querySelector("#tabs .tab.on[data-dir]") || { getAttribute: () => "" }).getAttribute("data-dir"),
      kinds: Array.from(document.querySelectorAll("#stkKinds button")).map((b) => (b.classList.contains("on") ? "*" : "") + b.textContent.replace(/\s+/g, " ").trim()),
      on: Array.from(document.querySelectorAll("#stkKinds button.on")).map((b) => b.getAttribute("data-k")),
    }));
    for (const how of ["mouse", "Enter"]) {
      const page = await boot(browser, "", o);
      const sel = 'tr[data-dir="' + A.dir.replace(/\\/g, "\\\\") + '"] [data-col="checks"] button';
      if (how === "mouse") await page.click("#main .lib-pane " + sel);
      else { await page.focus("#main .lib-pane " + sel); await page.keyboard.press("Enter"); }
      await page.waitForFunction(() => window.STUDIO_READY && window.STUDIO_READY.screen === "proposals", { timeout: 8000 }).catch(() => {});
      await sleep(600);
      const w = await where(page);
      check(w.screen === "proposals" && w.tab === A.dir && w.on.length === 1 && w.on[0] === "check",
        "lf" + (how === "mouse" ? "4" : "5") + " " + (how === "mouse" ? "a click" : "Enter") + " on the count opens that catalog's Review with the Findings category chosen", w);
      if (how === "mouse") {
        check(w.kinds.some((k) => /^\*Findings\s+\d+$/.test(k)) && !w.kinds.some((k) => /Checks/.test(k)),
          "lf6 Review's category is called Findings", w.kinds);
      }
      await page.close();
    }
    /* lf7 the table and the source, read as text */
    const lang = fs.readFileSync(path.join(ROOT, "ui", "lang.js"), "utf8");
    const pairs = new Map([...lang.slice(lang.indexOf("const PL = {"), lang.indexOf("const PL_FEW = {")).matchAll(/^ {4}("(?:[^"\\\n]|\\.)*"):\s*\n?\s*("(?:[^"\\]|\\.)*")/gm)]
      .map((m) => [JSON.parse(m[1]), JSON.parse(m[2])]));
    const few = lang.slice(lang.indexOf("const PL_FEW = {"));
    const app = fs.readFileSync(path.join(ROOT, "ui", "app.js"), "utf8");
    const home = fs.readFileSync(path.join(ROOT, "ui", "repertoire-home.js"), "utf8");
    const got = ["Findings", "Finding ##card", "Before publishing", "{N} finding", "{N} findings", "{N} findings ##cell", "{N} finding ##cell", "none"]
      .map((k) => pairs.get(k));
    check(got.join("|") === "Usterki|Usterka|Przed publikacją|{N} usterka|{N} usterek|Usterki: {N}|Usterki: {N}|brak"
      && /"\{N\} findings": "\{N\} usterki"/.test(few)
      && ["Checks", "Checks ##door", "all clear", "to look at: {N}"].every((k) => !pairs.has(k))
      && /esc\(T\("Before publishing"\)\)/.test(app) && !/T\("Checks/.test(app.replace(/T\("Checks: /g, ""))
      && /T\("Findings"\)/.test(home) && /T\("Findings ##door"\)|T\("Findings"\)/.test(app),
      "lf7 the table and the source carry Findings, Finding and Before publishing with their Polish, and the old Checks pairs are gone", got);
  } finally {
    await browser.close();
    dropScratch(SCRATCH, "library-findings");
  }
  process.stdout.write("#counts checks=" + checks + " failures=" + fails + "\n");
}
main().then(() => {
  process.stdout.write(fails ? "library-findings: " + fails + " of " + checks + " FAILED\n" : "library-findings: all " + checks + " checks hold\n");
  process.exit(fails ? 1 : 0);
}).catch((e) => { process.stderr.write(String(e && e.stack || e) + "\n"); process.exit(2); });
