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
 *   lf4  a click on a count opens that catalog's Review with what Studio finds chosen, and the row's own Open is not what ran
 *   lf5  the same by Enter on the focused count
 *   lf6  Review's part of the sentence for them says found by Studio
 *   lf8  on a catalog with real findings (the engine's own rows), Review's finding cards say them whole in the desk's language: no
 *        card id in the words, and no second line that restates the sentence
 *   lf9  the publish window's first row counts in the same word: "{N} findings" ("Usterki: {N}") as many as Review holds, or "No
 *        findings" ("Brak usterek"), and "None stops publishing." ("Żadna nie wstrzymuje publikacji.") only where no finding is an error
 *   lf11 every finding is a sentence with a capital and a full stop, the reply named by its title and the language by its name: on the
 *        card, and in the publish window's list of errors ("Same title, English: ...", "Same title, angielski: ...")
 *   lf10 the Library's count is the findings Review holds: the row facts do not add a language still awaiting
 *   lf7  the table's Polish: Findings is Usterki in the column, the publish window's heading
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
import { licensedOpts } from "./licensed.mjs";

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
      publishPlan: async (dir) => (o.plans || {})[dir] || { error: "no plan" },
      proposals: async () => ({ error: null, inbox: "S:\\inbox", proposals: [] }),
      desks: async () => ({ error: null, folder: "S:\\Team", requests: [] }),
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
    /* a count's press is followed into this one, so it holds a finding: an empty catalog has none */
    await Studio.addCard(A.dir, (await Studio.addTag(A.dir, "shelf", { en: "Harbour" })).tag.id, "Moorings", "");
    const opens = { [A.dir]: await wire(Studio.openProject(A.dir)), [B.dir]: await wire(Studio.openProject(B.dir)) };
    const mk = (i, name, dir, checks, extra) => Object.assign({ id: "c" + i, name, dir, rev: 1, editions: 1, counts: { cards: 10 }, langs: ["en"], changes: 0, checks,
      opened: "2026-11-1" + i + "T10:00:00.000Z", edited: EDITED, edition: "2026-11-1" + i }, extra || {});
    const catalogs = [mk(0, "Harbour lamps", A.dir, 2), mk(1, "Quay ropes", B.dir, 0), mk(2, "Pier signs", "C:/studio/pier", 1),
      mk(3, "Fenders", "C:/studio/fenders", 0, { damaged: true })];
    /* two catalogs with the engine's own findings: errors (a title twice, a variable the desk does not fill, a reply with no text),
       and a commitment, which is a suggestion and stops nothing */
    const D = await Studio.newProject(root, "Dockside rules", [{ code: "en", name: "English" }, { code: "pl", name: "Polish" }]);
    const dt = (await Studio.addTag(D.dir, "shelf", { en: "Delivery", pl: "Dostawa" })).tag.id;
    await Studio.addCard(D.dir, dt, "Same title", "Body one {NOPE}.");
    await Studio.addCard(D.dir, dt, "Same title", "Body one {NOPE}.");
    await Studio.addCard(D.dir, dt, "Empty", "");
    const E = await Studio.newProject(root, "Ferry notes", [{ code: "en", name: "English" }]);
    const et = (await Studio.addTag(E.dir, "shelf", { en: "Delivery" })).tag.id;
    await Studio.addCard(E.dir, et, "Refunds", "We will refund the delivery cost if it does not arrive by Friday.");
    const F = await Studio.newProject(root, "Clean notes", [{ code: "en", name: "English" }]);
    const ft = (await Studio.addTag(F.dir, "shelf", { en: "Opening" })).tag.id;
    await Studio.addCard(F.dir, ft, "Hours", "We open at nine.");
    const licence = await licensedOpts();
    const plans = {};
    for (const x of [F, D, E]) {
      opens[x.dir] = opens[x.dir] || await wire(Studio.openProject(x.dir));
      opens[x.dir].project.teams = [{ team: "t-0123456789abcdef" }];
      plans[x.dir] = await wire(Studio.publishPlan(x.dir, licence));
    }
    const lintOf = (x) => opens[x.dir].lint;
    const heldBy = (x) => { const l = lintOf(x); return (l.errors | 0) + (l.warnings | 0) + (l.suggestions | 0); };
    catalogs.push(mk(4, "Dockside rules", D.dir, heldBy(D), { langs: ["en", "pl"] }), mk(5, "Ferry notes", E.dir, heldBy(E)), mk(6, "Clean notes", F.dir, 0));
    const o = { catalogs, opens, plans };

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
      kinds: Array.from(document.querySelectorAll("#stkLede .rvw-part")).map((b) => (b.classList.contains("on") ? "*" : "") + b.textContent.replace(/\s+/g, " ").trim()),
      on: Array.from(document.querySelectorAll("#stkLede .rvw-part.on")).map((b) => b.getAttribute("data-k")),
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
        "lf" + (how === "mouse" ? "4" : "5") + " " + (how === "mouse" ? "a click" : "Enter") + " on the count opens that catalog's Review with what Studio finds chosen", w);
      if (how === "mouse") {
        check(w.kinds.some((k) => /^\*\d+\s+found by Studio$/.test(k)) && !w.kinds.some((k) => /Checks/.test(k)),
          "lf6 Review's part of the sentence for them says found by Studio", w.kinds);
      }
      await page.close();
    }
    /* lf8: the finding cards of a catalog with the engine's own rows, in each language */
    const cardsRead = async (lang) => {
      const page = await boot(browser, lang, o);
      await page.click('#main .lib-pane tr[data-dir="' + D.dir.replace(/\\/g, "\\\\") + '"] [data-col="checks"] button');
      await page.waitForFunction(() => document.querySelector("#stk .rvw-row.hand"), { timeout: 10000 });
      await sleep(700);
      await page.evaluate(() => document.querySelector("#stkStage").focus());
      const seen = new Map();
      for (let i = 0; i < 6; i++) {
        const c = await page.evaluate(() => {
          const el = document.querySelector("#stk .rvw-row.hand");
          const p = el && el.querySelector(".ba-words p");
          return el ? { key: el.getAttribute("data-key"), text: el.innerText.replace(/\s+/g, " ").trim(), was: el.querySelectorAll(".stk-was").length,
            body: p ? p.textContent.replace(/\u00a0/g, " ").trim() : "" } : null;
        });
        if (c) seen.set(c.key, c);
        await page.keyboard.press("j"); await sleep(350);
      }
      await page.close();
      return Array.from(seen.values());
    };
    for (const lang of ["", "pl"]) {
      const list = await cardsRead(lang);
      const bad = list.filter((c) => /\bc-[0-9a-f]{12,}/.test(c.text) || c.was > 0);
      const english = lang === "pl" ? list.filter((c) => /no text in|same title|is not a variable|the primary language/.test(c.text)) : [];
      const sentences = list.filter((c) => /^[\p{Lu}{“"]/u.test(c.body) && /\.$/.test(c.body) && !/\(en\)|\ben,/.test(c.body));
      const noText = lang ? "Brak treści w języku głównym (angielski)." : "No text in English, the primary language.";
      const sameT = lang ? "Ten sam tytuł ma odpowiedź „Same title”" : "Same title as reply “Same title” in this category";
      const varS = lang ? "Angielski: {NOPE} nie jest zmienną" : "English: {NOPE} is not a variable the desk fills";
      check(sentences.length === list.length && list.some((c) => c.body === noText) && list.some((c) => c.body.indexOf(sameT) === 0)
        && list.some((c) => c.body.indexOf(varS) === 0),
        "lf11 " + (lang ? "in Polish" : "in English") + " each finding on its card is a sentence: a capital, a full stop, the language by its name and the reply by its title",
        { bodies: list.map((c) => c.body) });
      check(list.length >= 3 && !bad.length && !english.length,
        "lf8 " + (lang ? "in Polish" : "in English") + " the finding cards say each finding whole: no card id, no second line restating it" + (lang ? ", and no English left" : ""),
        { n: list.length, bad, english, first: list.slice(0, 3) });
    }

    /* lf9: the publish window's first row, from the engine's own plan */
    const paneOf = async (lang, x) => {
      const page = await boot(browser, lang, o);
      await page.click('#main .lib-pane tr[data-dir="' + x.dir.replace(/\\/g, "\\\\") + '"] [data-act="open"]');
      await page.waitForSelector('#rail a[data-v="cards"]', { timeout: 10000 });
      await sleep(600);
      await page.evaluate(() => { const b = document.querySelector('[data-act="publish"]'); if (b) b.click(); });
      await page.waitForSelector("#press", { timeout: 10000 });
      await sleep(600);
      const r = await page.evaluate(() => {
        const g = document.querySelector('#press [data-gate="lint"]'), flat = (e) => (e ? e.textContent : "").replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim();
        return { head: flat(document.querySelector("#press .pwc-pane.gates h3")), title: flat(g && g.querySelector(".t")), desc: flat(g && g.querySelector(".d")),
          errors: Array.from(document.querySelectorAll("#press .pw-refuse span")).map((e) => flat(e)) };
      });
      await page.close();
      return r;
    };
    const W = { en: { none: "No findings", stops: "None stops publishing.", head: "Before publishing" },
      pl: { none: "Brak usterek", stops: "Żadna nie wstrzymuje publikacji.", head: "Przed publikacją" } };
    const many = (lang, n) => (lang === "en" ? n + (n === 1 ? " finding" : " findings") : "Usterki: " + n);
    for (const lang of ["en", "pl"]) {
      const a = await paneOf(lang === "en" ? "" : "pl", F), d = await paneOf(lang === "en" ? "" : "pl", D), e = await paneOf(lang === "en" ? "" : "pl", E);
      const nD = heldBy(D), nE = heldBy(E), w = W[lang];
      check(a.title === w.none && !a.desc.includes(w.stops) && d.title === many(lang, nD) && !d.desc.includes(w.stops) && nD > 1
        && e.title === many(lang, nE) && e.desc.includes(w.stops) && nE === 1 && d.head.indexOf(w.head) === 0,
        "lf9 " + lang + " the publish window's first row counts findings as Review does: none, " + nD + " with errors (stopping nothing is not claimed), 1 with none that stops",
        { a, d, e, nD, nE });
      const want = lang === "en"
        ? ["Empty: no text in English, the primary language.", "Same title, English: {NOPE} is not a variable the desk fills; the desk fills {NAME}."]
        : ["Empty: brak treści w języku głównym (angielski).", "Same title, angielski: {NOPE} nie jest zmienną, którą stanowisko wypełnia; wypełnia {NAME}."];
      check(d.errors.length === 4 && d.errors.every((x) => /^[\p{Lu}]/u.test(x) && /\.$/.test(x) && !/\bc-[0-9a-f]{12,}|\(en\)/.test(x))
        && want.every((w) => d.errors.indexOf(w) >= 0) && d.errors.some((x) => x.indexOf("Same title: ") === 0 && /“Same title”|„Same title”/.test(x)),
        "lf11 " + lang + " the publish window's list of errors names the reply by its title and the language by its name, each a sentence with a capital and a full stop",
        d.errors);
    }

    /* lf10: the row facts count what Review holds, never a language still awaited */
    const main = fs.readFileSync(path.join(ROOT, "src", "studio.mjs"), "utf8"), at = main.indexOf("function rowFacts(");
    const facts = at < 0 ? "" : main.slice(at, main.indexOf("\n}", at));
    check(/const findings = inReview\(lint\);/.test(facts) && /const inReview = \(lint\) => \(lint\.errors \| 0\) \+ \(lint\.warnings \| 0\) \+ \(lint\.suggestions \| 0\);/.test(main)
      && !/awaiting/.test(facts.replace(/\/\*[\s\S]*?\*\//g, "")),
      "lf10 the Library's count is errors, warnings and suggestions, the findings Review holds, with no language awaited added", facts.slice(0, 600));

    /* lf7 the table and the source, read as text */
    const lang = fs.readFileSync(path.join(ROOT, "ui", "lang.js"), "utf8");
    const pairs = new Map([...lang.slice(lang.indexOf("const PL = {"), lang.indexOf("const PL_FEW = {")).matchAll(/^ {4}("(?:[^"\\\n]|\\.)*"):\s*\n?\s*("(?:[^"\\]|\\.)*")/gm)]
      .map((m) => [JSON.parse(m[1]), JSON.parse(m[2])]));
    const few = lang.slice(lang.indexOf("const PL_FEW = {"));
    const app = fs.readFileSync(path.join(ROOT, "ui", "app.js"), "utf8");
    const home = fs.readFileSync(path.join(ROOT, "ui", "repertoire-home.js"), "utf8");
    const got = ["Findings", "Before publishing", "{N} finding", "{N} findings", "{COUNT} findings ##cell", "{COUNT} finding ##cell", "none"]
      .map((k) => pairs.get(k));
    check(got.join("|") === "Usterki|Przed publikacją|{N} usterka|{N} usterek|Usterki: {COUNT}|Usterki: {COUNT}|brak"
      && /"\{N\} findings": "\{N\} usterki"/.test(few)
      && ["Checks", "Checks ##door", "all clear", "to look at: {N}"].every((k) => !pairs.has(k))
      && /esc\(T\("Before publishing"\)\)/.test(app) && !/T\("Checks/.test(app.replace(/T\("Checks: /g, ""))
      && /T\("Findings"\)/.test(home),
      "lf7 the table and the source carry Findings and Before publishing with their Polish, and the old Checks pairs are gone", got);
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
