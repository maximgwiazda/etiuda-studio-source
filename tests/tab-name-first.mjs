/* A CATALOG'S TAB GIVES UP ITS REVISION BEFORE IT CUTS ITS NAME: node tests/tab-name-first.mjs
 *
 * The finding (Studio's band at 900 x 560 in Polish): where tabs run out of room a catalog's tab kept its
 * revision and cut the name to one letter, "H wer. 14". A lead tells tabs apart by their names and not by their revisions,
 * so when the tabs run out of room the revision gives way first and the name last; the revision stays in the tab's hover.
 *
 * Headless Chrome on ui/index.html with window.STUDIO stubbed, no Electron window: the real layout of the real band.
 *   tnf1  at 900 px with five catalogs open, in English and in Polish, every catalog tab either shows no revision or shows
 *         a name wider than its revision (was: a name of one letter beside a whole revision)
 *   tnf2  every catalog tab's hover carries its revision whether the revision is drawn or not, and the name's own hover
 *         (the fade's peek) carries it too, so no hover of the tab leaves it out
 *   tnf3  with room to spare, at 1600 px and three short names, every tab keeps its revision beside its whole name: the
 *         revision gives way only where the room does not stretch
 *   tnf5  narrowing the window over five catalogs from one that holds them all: at the widest width where the revisions are
 *         shed every name is whole, found from the strip as drawn (MOVED; was: widening from 900 px, the first width at which
 *         every name is whole has no revision drawn, which a wider band made true without any shedding), and a revision is
 *         never drawn beside a cut name
 *   tnf4  where the open catalog's own name is whole, its tab keeps its revision at 900 px while the others give theirs up
 *
 * WHAT IT CANNOT SEE: whether the band reads well, which is the headless shots' and the owner's eye.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";
import { copyPlants } from "./plant-copy.mjs";

const SELF = fileURLToPath(import.meta.url);
const ROOT = path.resolve(path.dirname(SELF), "..");
const URL_ = "file:///" + path.join(ROOT, "ui", "index.html").split(path.sep).join("/");
const ONLY = process.env.TAB_NAME_FIRST_ONLY || "";
const PLANTS_OFF = process.env.ETIUDA_PLANTS === "off";
const SHOTS = process.env.TAB_NAME_FIRST_SHOTS || "";
const executablePath = [process.env.ETIUDA_CHROME, "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe", "/usr/bin/google-chrome", "/usr/bin/chromium",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].filter(Boolean).find((p) => fs.existsSync(p));
if (!executablePath) { process.stderr.write("No Chrome browser found to drive\n"); process.exit(1); }

let checks = 0, fails = 0, skipped = 0;
const want = (id) => !ONLY || ONLY === id;
function check(id, ok, line, detail) {
  if (!want(id)) return;
  checks++;
  if (!ok) { fails++; process.stdout.write("  FAIL " + id + " " + line + (detail !== undefined ? ": " + JSON.stringify(detail) : "") + "\n"); }
  else process.stdout.write("  ok   " + id + " " + line + "\n");
}
function skip(line) { skipped++; process.stdout.write("  NOT RUN " + line + "\n"); }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/* Invented catalogs: no real name, a spread of lengths, revisions of one and two digits. */
const FIVE = [["Harbour lamps", 14], ["Quay ropes", 2], ["Pier notices", 0], ["Ferry timetable and delays", 7], ["Chandlery", 11]];
const MIXED = [["Lamps", 3], ["Ropes", 12], ["Harbour lamps", 14], ["Chandlery", 11], ["Pier notices", 5]];
const THREE = [["Lamps", 3], ["Ropes", 12], ["Piers", 5]];

const bridge = (lang, cats, theme) => `(() => {
  const L = ["en", "pl"];
  const CATS = ${JSON.stringify(cats)}.map(([name, rev], i) => ({ dir: "C:/synth/cat-" + i, name, rev, counts: { cards: 5, intents: 2, cats: 1, trash: 0 } }));
  const CAT = (c) => ({ dir: c.dir, name: c.name, fileName: "cat",
    project: { id: "cat", rev: c.rev, langs: L, name: c.name, endsMeant: [] },
    draft: { id: "cat", name: c.name, lang: "en", langs: L.map((k) => ({ code: k, name: k.toUpperCase() })), tags: [], cards: [], facts: "", variables: { list: [] } },
    langs: { rows: L.map((k) => ({ code: k, name: k.toUpperCase(), active: true })), primary: "en" },
    counts: c.counts, editions: [], lint: { errors: 0, warnings: 0, awaiting: 0, suggestions: 0, list: [] }, awaiting: [], tokens: [], likely: [],
    looks: {}, changes: 0, linked: null });
  const handlers = {
    prefs: async () => ({ theme: ${JSON.stringify(theme)}, lang: ${JSON.stringify(lang)}, tourSeen: true }),
    projects: async () => ({ root: "C:/synth", made: true, projects: CATS }),
    open: async (dir) => CAT(CATS.find((c) => c.dir === dir) || CATS[0]),
    tabs: async () => [],
    host: async () => ({ version: "0.1.0", theme: ${JSON.stringify(theme)}, lang: ${JSON.stringify(lang)}, signIn: [], providers: [], tour: { offered: true, taken: true },
      tabs: { open: CATS.map((c) => ({ dir: c.dir, name: c.name, rev: c.rev })), on: "" } }),
    licence: async () => ({ ok: true, by: "signin", provider: "google", email: "alex@example.invalid", name: "Alex" }),
    teams: async () => ({ ok: true, teams: [] }),
    proposals: async () => [], aiDrafts: async () => [], aiSettings: async () => ({}),
    tour: async () => ({ offered: true, taken: true }), maker: async () => ({ ok: true }), signing: async () => ({ ok: true }),
    seatNames: async () => [], lintProject: async () => [], shortcuts: async () => ({}),
  };
  window.STUDIO = new Proxy({}, { get(_t, k) { if (k in handlers) return handlers[k]; if (typeof k === "string" && k.startsWith("on")) return () => {}; return async () => ({ ok: true }); } });
})();`;

async function boot(browser, lang, cats, w, h, theme) {
  const page = await browser.newPage();
  const errs = [];
  page.on("pageerror", (e) => errs.push(e.message));
  await page.setViewport({ width: w, height: h });
  await page.evaluateOnNewDocument(bridge(lang, cats, theme || "light"));
  await page.goto(URL_, { waitUntil: "load" });
  await page.waitForFunction(() => document.documentElement.dataset.theme && document.querySelector("#tabsBar .tab[data-act=\"to-project\"]"), { timeout: 15000 });
  /* The launch veil lifts before the band is seen (a shot taken under it is the opening mark). */
  await page.waitForFunction(() => !document.querySelector(".e-launch-veil") && !document.body.classList.contains("e-launch") && !document.body.classList.contains("e-launch-out"), { timeout: 20000 }).catch(() => {});
  await sleep(600);
  page.__errs = errs;
  return page;
}

/* Each catalog tab as drawn: its name's width, its revision's width (0 where it is not drawn), and every hover that reaches it. */
const READ = () => Array.from(document.querySelectorAll('#tabsBar .tab[data-act="to-project"]')).map((t) => {
  const nm = t.querySelector(".nm"), rev = t.querySelector(".rev");
  const w = (e) => (e ? Math.round(e.getBoundingClientRect().width * 10) / 10 : 0);
  return { name: nm ? nm.textContent : "", nameW: w(nm), nameWhole: nm ? nm.scrollWidth <= nm.clientWidth + 1 : false,
    rev: rev ? rev.textContent : "", revW: w(rev), revShown: !!rev && w(rev) > 0 && getComputedStyle(rev).visibility !== "hidden",
    tabTitle: t.title || "", nmTitle: nm ? nm.title : "", on: t.getAttribute("aria-current") === "page", tabW: w(t) };
});

async function main() {
  const browser = await puppeteer.launch({ executablePath, headless: true, args: ["--hide-scrollbars", "--no-sandbox", "--allow-file-access-from-files"] });
  try {
    const seen = {};
    for (const lang of ["en", "pl"]) {
      const page = await boot(browser, lang, FIVE, 900, 560);
      seen[lang] = await page.evaluate(READ);
      if (SHOTS) await page.screenshot({ path: path.join(SHOTS, "tabs-" + lang + "-900x560.png") });
      if (page.__errs.length) process.stdout.write("  page errors: " + page.__errs.join(" | ") + "\n");
      await page.close();
    }
    for (const lang of ["en", "pl"]) {
      const tabs = seen[lang];
      check("tnf1", tabs.length === 5 && tabs.every((t) => !t.revShown || t.nameW > t.revW),
        "at 900 px, five catalogs, in " + lang + ": every tab shows no revision or a name wider than it", tabs.map((t) => [t.name, t.nameW, t.revShown ? t.revW : "hidden"]));
      check("tnf2", tabs.length === 5 && tabs.every((t) => /\b\d+\b/.test(t.tabTitle) && t.tabTitle.indexOf(t.rev.replace(/\D+/g, "")) >= 0
          && t.nmTitle.indexOf(t.rev.replace(/\D+/g, "")) >= 0 && t.tabTitle.indexOf(t.name) === 0),
        "in " + lang + " each tab's hover, and its name's, carries the name and the revision, drawn or not", tabs.map((t) => [t.tabTitle, t.nmTitle]));
    }
    {
      const page = await boot(browser, "en", THREE, 1600, 900);
      const tabs = await page.evaluate(READ);
      if (SHOTS) await page.screenshot({ path: path.join(SHOTS, "tabs-en-1600x900-three.png") });
      await page.close();
      check("tnf3", tabs.length === 3 && tabs.every((t) => t.revShown && t.nameWhole),
        "with room to spare every tab keeps its revision beside its whole name", tabs.map((t) => [t.name, t.nameWhole, t.revShown]));
    }
    {
      /* The open catalog: a short name, so whole at 900 px with its revision while the others, cut, have given theirs up. */
      const page = await boot(browser, "en", FIVE.map(([n, r], i) => (i === 4 ? ["Chandlery", r] : [n, r])), 900, 560);
      await page.evaluate(() => { const t = Array.from(document.querySelectorAll('#tabsBar .tab[data-act="to-project"]')).pop(); t.click(); });
      await sleep(700);
      const tabs = await page.evaluate(READ);
      if (SHOTS) await page.screenshot({ path: path.join(SHOTS, "tabs-en-900x560-open.png") });
      await page.close();
      const open = tabs.find((t) => t.on), others = tabs.filter((t) => !t.on);
      check("tnf4", !!open && open.revShown && open.nameWhole && others.some((t) => !t.nameWhole) && others.every((t) => !t.revShown || t.nameWhole),
        "the open catalog's whole name keeps its revision while the tabs short of room have given theirs up", tabs.map((t) => [t.name, t.on, t.nameWhole, t.revShown]));
    }
    {
      /* One page, the window drawn narrower by 20 px at a time from one wide enough to hold every name with its revision. The
         width that matters is found from the strip as drawn and not fixed: the widest one at which the revisions are shed. There
         every name is whole (they fit once the revisions have gone), where a plan that kept the revisions would cut names; and at
         no width is a revision drawn beside a cut name. (A fixed width holds to one band and one set of fonts: when the band's
         furniture changed it stopped being short of room, and the plant that skips the second plan stayed green.) */
      const page = await boot(browser, "en", MIXED, 1800, 560);
      const seenAt = [];
      for (let w = 1800; w >= 700; w -= 20) {
        await page.setViewport({ width: w, height: 560 });
        await sleep(120);
        const tabs = await page.evaluate(READ);
        seenAt.push({ w, whole: tabs.every((t) => t.nameWhole), revs: tabs.filter((t) => t.revShown).length });
        if (SHOTS && w === 1100) await page.screenshot({ path: path.join(SHOTS, "tabs-en-1100x560.png") });
      }
      await page.close();
      const shed = seenAt.find((r) => r.revs === 0);
      check("tnf5", seenAt[0].revs === 5 && !!shed && shed.whole && seenAt.every((r) => !r.revs || r.whole),
        "narrowing the window, at the widest width where the revisions are shed every name is whole, and no revision is drawn beside a cut name (the revisions give way before any name is cut); MOVED, was: widening the window, the first width at which every name is whole has no revision drawn", seenAt.map((r) => r.w + (r.whole ? "W" : "c") + r.revs).join(" "));
    }
    if (SHOTS) {
      for (const [lang, theme] of [["pl", "light"], ["pl", "dark"], ["en", "light"], ["en", "dark"]]) {
        const page = await boot(browser, lang, FIVE, 900, 560, theme);
        await page.screenshot({ path: path.join(SHOTS, "std-" + theme + "-900x560-" + lang + ".png") });
        await page.close();
      }
    }
    if (PLANTS_OFF) skip("the plants of tnf1, tnf2, tnf3 and tnf5 (ETIUDA_PLANTS=off)");
    else if (!ONLY) {
      copyPlants({
        root: ROOT, self: SELF, label: "tab-name-first", onlyVar: "TAB_NAME_FIRST_ONLY", check: (ok, line) => check("plant", ok, line), skip, timeout: 240000,
        plants: [
          { mark: "tnf-title", leg: "tnf2", rel: "ui/app.js", line: '      const tip = "";' },
          { mark: "tnf-first", leg: "tnf5", rel: "ui/app.js", line: "      plan = plan;" },
          { mark: "tnf-keep", leg: "tnf3", rel: "ui/app.js", line: "    return { plan, noRev: m.raw.map((w, i) => bare[i] < w) };" },
          { mark: "tnf-hide", leg: "tnf1", rel: "ui/index.html", line: ".tab.no-rev .rev{display:inline}" },
        ],
      });
    }
  } finally { await browser.close().catch(() => {}); }
  process.stdout.write("#counts checks=" + checks + " skipped=" + skipped + " failures=" + fails + "\n");
  process.exitCode = fails ? 1 : 0;
}
main().catch((e) => { process.stderr.write(String(e && e.stack || e) + "\n"); process.exitCode = 1; });
