/* Studio's Overview without its table, and a Library screen for every catalog (board 982, findings 13 and 14, section E).
 *
 *     node tests/library-screen.mjs
 *
 * Headless Chrome on ui/index.html and ui/app.js, with a stub window.STUDIO holding six invented catalogs.
 * What the eye sees, and what the hand does:
 *   l1 the rail's head shows two rows, Overview and Library with the count of catalogs, and no filter rows; clicking each shows its screen
 *   l2 Overview's head counts the catalogs, the canvas draws a card for each open catalog and each on a team, and there is no table. A
 *      card's name opens that catalog.
 *      (Moved when the canvas took the Overview. Was: "Overview shows the four counts, the Connections map, at most four Opened
 *      recently cards and the dashed card with the count; no table. A card's click opens that catalog; the dashed card's click
 *      shows the Library"; the map and the four recents are gone with the feature)
 *   l3 the Library shows the filters with their counts and no Put away; each filter leaves exactly the rows it names; the search field finds a catalog by name on both screens
 *   l4 at window widths 900, 1280, 1500, 1700, 2000 and 2560: the Library's table is exactly as wide as its box, every row's two buttons (Open, or Close, then Remove) end inside the box, Languages shows from 1280 up, the catalog's name keeping 160 px beside it, and Last edited only where Languages does; the Overview shows no horizontal scrollbar either
 *       (Moved with the Library changes: was "every row's Open, the only button in its row, ends inside the box, and Languages and Last edited are shown only where the table's box is 1500 px or wider")
 *   l14 a catalog open in a tab offers Close where the others offer Open, each with its glyph, and every row offers Remove with its glyph; Close closes that
 *       catalog's tab and the row offers Open again, and Remove takes the row out of the list with the Undo the menu's Remove gives
 *   l15 the pane narrowed with no window resize sheds columns until the table fits, and widened gives them back
 *   l16 from 1700 down to 1000 the table drops Last edited, then Languages, then the buttons' words, each only when it does not fit, and fits its box at every width
 *   l17 at 900 px in English and Polish, with a twelve-team row and a damaged one: the name keeps 160 px and nothing runs past the box, each Open stays in
 *       its row, Draft and Findings show the dot and the number, Published and Reaches are one line under the name in each of its three
 *       states, a damaged row's message is that line in its name cell, whole and wrapped, never faded, with the cells between empty,
 *       and the longest name fades at its end
 *   l17b the same at 900 px reached by narrowing a wider window, in English and Polish: the longest name fades at its end, with the
 *        whole name its tooltip (the sheds are classes, which the cut pass does not hear by itself)
 *   l18 at 2000 px Reaches names up to three teams, and from four the first two and a count, the whole list in the tooltip; a damaged
 *       row's message runs on one line across the cells between name and buttons where it fits, whole and never faded
 *   l5 a row's click and its Open each open that catalog; Shift+F10 on the row opens the menu the row's right-click opens, with the same items, and no put-away item
 *   l6 each cell says what its catalog holds
 *   l8 at 1280 and 2000 each filter is one line with no glyph, no cell wraps, and Open ends at the pane's right edge (previously: "Open and the dots end at the pane's right edge")
 *   l9 at 2000 the rail's three home rows carry a glyph, and at 2000, 1500, 1280 and 1000 the canvas stands at the widths of its
 *      breakpoint, the gap the wires cross and the teams' column fixed and the catalogs' column taking the rest (Moved with the canvas. Was: "at 2000 the rail's three home rows carry a glyph, and the Opened recently
 *      cards are equal columns across the row")
 *   l11 in Polish the Published cell and a catalog's card on the Overview say "wersja 4" (Moved with the canvas. Was: "in Polish
 *       the Published cell and a recent card say "wersja 4"")
 *   l12 in Polish, light and dark, Draft and Findings carry the state dot before their words; Reaches and Published none
 *   l13 the Menu key and Shift+F10, on the focused row and on its Open button, open its menu with the hand on its first item
 * l7 is tests/connections-field.mjs, run beside this file.
 *
 * Node only, headless Chrome via puppeteer-core, no Electron window.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const HTML_FILE = path.join(ROOT, "ui", "index.html");

const CHROME_PATHS = [
  process.env.ETIUDA_CHROME,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
].filter(Boolean);

const executablePath = CHROME_PATHS.find((p) => fs.existsSync(p));
if (!executablePath) {
  process.stderr.write("No Chrome browser found to drive\n");
  process.exit(1);
}

let checks = 0, fails = 0;
function check(ok, line, detail) {
  checks++;
  if (ok) process.stdout.write("  ok   " + line + "\n");
  else {
    fails++;
    process.stdout.write("  FAIL " + line + (detail ? ": " + JSON.stringify(detail) : "") + "\n");
  }
}

const EDITED = new Date(Date.now() - 2.5 * 86400000).toISOString();
const CATALOGS = [
  { id: "harbour", name: "Harbour lamps", dir: "C:/studio/harbour", rev: 4, counts: { cards: 14 }, langs: ["en", "pl"], changes: 0, checks: 0, opened: "2026-11-11T10:00:00.000Z", edited: EDITED },
  { id: "quay", name: "Quay ropes", dir: "C:/studio/quay", rev: 2, counts: { cards: 38 }, langs: ["en"], changes: 3, checks: 2, opened: "2026-11-10T10:00:00.000Z", edited: EDITED },
  { id: "pier", name: "Pier signs", dir: "C:/studio/pier", rev: 0, counts: { cards: 7 }, langs: ["pl"], changes: 0, checks: 0, opened: "2026-11-09T10:00:00.000Z", edited: EDITED },
  { id: "bollards", name: "Bollards", dir: "C:/studio/bollards", rev: 1, counts: { cards: 9 }, langs: ["en", "pl"], changes: 0, checks: 5, opened: "2026-11-08T10:00:00.000Z", edited: EDITED },
  { id: "fenders", name: "Fenders", dir: "C:/studio/fenders", rev: 6, counts: { cards: 4 }, langs: ["en"], changes: 1, checks: 0, opened: "2026-11-01T10:00:00.000Z", edited: EDITED },
  { id: "lanterns", name: "Lanterns", dir: "C:/studio/lanterns", rev: 0, counts: { cards: 2 }, langs: ["pl"], changes: 0, checks: 0, opened: null, edited: null },
];
const TEAMS = [{
  id: "North quay",
  projects: [{ id: "harbour", dir: "C:/studio/harbour", name: "" }],
  catalogs: ["harbour"],
  teammates: [{ id: "ada", name: "Ada", admitted: true }],
}];

async function boot(browser, width, lang, catalogs, teams, tabs) {
  const page = await browser.newPage();
  await page.setViewport({ width, height: 900 });
  await page.evaluateOnNewDocument((catalogs, teams, lang, tabs) => {
    window.__opened = [];
    window.__removed = [];
    window.STUDIO = {
      /* `tabs`, the folders kept open as tabs, none of them in front, so none is opened at the start */
      host: async () => ({ version: "0.1.0", tour: { offered: true, taken: false, at: 0 }, uiLang: lang || undefined,
        tabs: tabs.length ? { open: tabs.map((d) => ({ dir: d, name: "", rev: 0 })), on: "" } : undefined }),
      removeProject: async (dir) => { window.__removed.push(dir); return { error: null, removed: true }; },
      discardUntouched: async () => ({ error: null, removed: false }),
      projects: async () => ({ root: "C:/studio", projects: catalogs, sample: "" }),
      teams: async () => ({ teams }),
      open: async (dir) => { window.__opened.push(dir); return { error: "held" }; },
      onMaximized: () => {},
      onTrayGo: () => {},
      onOpenDir: () => {},
      onTask: () => {},
      onTeamMoved: () => {},
      onRelayLapse: () => {},
      onRelaySyncNote: () => {},
    };
  }, catalogs || CATALOGS, teams || TEAMS, lang || "", tabs || []);
  const url = "file:///" + HTML_FILE.replace(/\\/g, "/");
  await page.goto(url, { waitUntil: "load" });
  await page.waitForSelector("#main .projects", { timeout: 5000 });
  /* The opening covers the window for a few seconds. A hand reaches the rail once it has gone. */
  await page.waitForFunction(() => !document.querySelector(".e-launch-veil"), { timeout: 8000 });
  return page;
}

async function main() {
  const browser = await puppeteer.launch({
    executablePath,
    headless: true,
    args: ["--hide-scrollbars", "--no-sandbox"],
  });
  try {
    const page = await boot(browser, 1400);

    const head = await page.evaluate(() => {
      const rows = Array.from(document.querySelectorAll("#rail a")).map((a) => a.innerText.replace(/\s+/g, " ").trim());
      const text = document.querySelector("#rail") ? document.querySelector("#rail").innerText : "";
      return { rows, text };
    });
    const overviewRow = head.rows.find((r) => r === "Overview" || r.startsWith("Overview "));
    const libraryRow = head.rows.find((r) => /^Catalogs\b/.test(r));
    const filterGone = !/Opened recently|Drafts|Read by a team|Put away|Odłóż/.test(head.text)
      && !head.rows.some((r) => /^(All|Published|Drafts)\b/.test(r));
    check(!!overviewRow && !!libraryRow && /Catalogs\s+6\b/.test(libraryRow) && filterGone,
      "l1 the rail's head shows Overview and Library with the count of catalogs, and no filter rows",
      head);

    /* The opening veil and the first-run tour sit over the rail once the window changes size, so a
       coordinate click lands on them. The row is pressed through the control, as the cards and the filters are. */
    async function pressHome(which) {
      await page.evaluate((which) => {
        const a = document.querySelector('#rail [data-act="home"][data-v="' + which + '"]');
        if (a) a.click();
      }, which);
    }
    await pressHome("library");
    await page.waitForFunction(() => /Catalogs/.test((document.querySelector("#main h1") || {}).textContent || ""));
    const onLibrary = await page.evaluate(() => (document.querySelector("#main h1") || {}).textContent);
    await pressHome("overview");
    await page.waitForFunction(() => /Overview/.test((document.querySelector("#main h1") || {}).textContent || ""));
    const onOverview = await page.evaluate(() => (document.querySelector("#main h1") || {}).textContent);
    check(onLibrary === "Catalogs" && onOverview === "Overview",
      "l1 clicking each row shows its screen", { onLibrary, onOverview });

    /* l2, moved with the canvas: the head's number, read where the launch gate reads it, and a card for every catalog. The
       Connections map and the four Opened recently cards are gone with the feature, so their halves of the old claim are not read. */
    const ov = await page.evaluate(() => {
      const main = document.querySelector("#main");
      const total = main.querySelector('.projects [data-total="catalogs"]');
      const cards = Array.from(main.querySelectorAll("[data-catalog]")).map((c) => c.innerText.replace(/\s+/g, " ").trim());
      return {
        h1: (main.querySelector("h1") || {}).textContent || "",
        total: total ? total.textContent.trim() : null,
        table: !!main.querySelector("table"),
        cards,
      };
    });
    const named = (name) => ov.cards.some((t) => t.indexOf(name) >= 0);
    check(ov.h1 === "Overview" && ov.total === "6" && !ov.table && ov.cards.length === 1
      && ["Harbour lamps"].every(named),
      "l2 Overview's head counts 6 catalogs, the canvas draws a card for the one that is open or on a team, and there is no table (MOVED. Was: \"Overview shows the four counts, the Connections map, at most four Opened recently cards and the dashed card, and no table\")",
      ov);

    const openedBefore = await page.evaluate(() => window.__opened.slice());
    await page.evaluate(() => {
      const card = Array.from(document.querySelectorAll("#main [data-catalog]")).find((x) => /Harbour lamps/.test(x.innerText));
      const name = card && card.querySelector('[data-act="open"]');
      if (name) name.click();
    });
    await page.waitForFunction(() => window.__opened.length > 0, { timeout: 3000 }).catch(() => {});
    const openedCard = await page.evaluate(() => window.__opened.slice());
    check(openedCard.length === openedBefore.length + 1 && openedCard[openedCard.length - 1] === "C:/studio/harbour",
      "l2 a card's name opens that catalog (the shelf and its last card left the Overview)",
      { openedBefore, openedCard });
    /* the next claims start on the Library, where the dashed card used to leave the hand */
    await pressHome("library");
    await page.waitForFunction(() => /Catalogs/.test((document.querySelector("#main h1") || {}).textContent || ""));

    const filters = await page.evaluate(() => {
      const bar = document.querySelector("#main");
      const text = bar ? bar.innerText : "";
      const links = Array.from(document.querySelectorAll("#main a, #main button")).map((a) => a.innerText.replace(/\s+/g, " ").trim());
      return { text, links, put: /Put away|Odłóż/.test(text) };
    });
    const wantFilters = [
      ["All", "6"],
      ["With changes to publish", "2"],
      ["Published", "4"],
      ["Read by a team", "1"],
    ];
    const filtersOk = wantFilters.every(([name, n]) => filters.links.some((t) => t.indexOf(name) >= 0 && t.indexOf(n) >= 0));
    check(filtersOk && !filters.put,
      "l3 the Library shows the filters with their counts and no Put away",
      filters.links.filter((t) => /All|Changes|Published|Read by|Put away|Odłóż/.test(t)));

    async function rowNames() {
      return page.evaluate(() => Array.from(document.querySelectorAll("#main tr")).slice(1)
        .map((tr) => ((tr.querySelector(".pn") || {}).textContent || "").trim()).filter(Boolean));
    }
    async function pressFilter(name) {
      await page.evaluate((name) => {
        const a = Array.from(document.querySelectorAll("#main a")).find((x) => x.innerText.replace(/\s+/g, " ").indexOf(name) === 0);
        if (a) a.click();
      }, name);
      await page.waitForFunction((name) => {
        const a = Array.from(document.querySelectorAll("#main a")).find((x) => x.innerText.replace(/\s+/g, " ").indexOf(name) === 0);
        return a && (a.getAttribute("aria-current") === "page" || a.classList.contains("on"));
      }, {}, name);
    }
    await pressFilter("All");
    const allRows = await rowNames();
    await pressFilter("With changes to publish");
    const changeRows = await rowNames();
    await pressFilter("Published");
    const pubRows = await rowNames();
    await pressFilter("Read by a team");
    const teamRows = await rowNames();
    const same = (a, b) => JSON.stringify(a.slice().sort()) === JSON.stringify(b.slice().sort());
    check(same(allRows, ["Harbour lamps", "Quay ropes", "Pier signs", "Bollards", "Fenders", "Lanterns"])
      && same(changeRows, ["Quay ropes", "Fenders"])
      && same(pubRows, ["Harbour lamps", "Quay ropes", "Bollards", "Fenders"])
      && same(teamRows, ["Harbour lamps"]),
      "l3 each filter leaves exactly the rows it names",
      { allRows, changeRows, pubRows, teamRows });

    await pressFilter("All");
    await page.click("#q");
    await page.keyboard.type("Fenders");
    await page.waitForFunction(() => {
      const names = Array.from(document.querySelectorAll("#main tr")).slice(1)
        .map((tr) => ((tr.querySelector(".pn") || {}).textContent || "").trim()).filter(Boolean);
      return names.length === 1 && names[0] === "Fenders";
    });
    const foundLib = await rowNames();
    await pressHome("overview");
    await page.waitForFunction(() => /Overview/.test((document.querySelector("#main h1") || {}).textContent || ""));
    /* MOVED (the designer's notes of 15 December): a place chosen on the left clears the words, so the Overview is searched on its own. */
    const cleared = await page.evaluate(() => (document.querySelector("#q") || {}).value);
    await page.click("#q");
    await page.keyboard.type("Fenders");
    await new Promise((r) => setTimeout(r, 400));
    /* the Overview's catalog cards since the canvas (they were buttons before) */
    const foundOv = await page.evaluate(() => Array.from(document.querySelectorAll("#main [data-catalog]"))
      .map((b) => b.innerText.replace(/\s+/g, " ").trim()).filter((t) => /Fenders|Harbour lamps|Quay ropes/.test(t)));
    check(foundLib.length === 1 && foundLib[0] === "Fenders" && cleared === "" && foundOv.length === 0,
      "l3 the search field finds a catalog by name in Catalogs, a place chosen on the left clears it, and the Overview draws no card for one that is closed and on no team", { foundLib, cleared, foundOv });

    await page.evaluate(() => {
      const q = document.querySelector("#q");
      if (q) { q.value = ""; q.dispatchEvent(new Event("input", { bubbles: true })); }
    });
    await page.waitForFunction(() => {
      const onLibrary = /Catalogs/.test((document.querySelector("#main h1") || {}).textContent || "");
      const rows = document.querySelectorAll("#main tr").length;
      const cards = Array.from(document.querySelectorAll("#main [data-catalog]")).filter((b) => /Harbour lamps|Quay ropes|Pier signs|Bollards/.test(b.innerText)).length;
      return onLibrary ? rows >= 5 : cards >= 1;
    });

    const widths = [900, 1280, 1500, 1700, 2000, 2560];
    const widthReport = [];
    let widthOk = true;
    for (const w of widths) {
      await page.setViewport({ width: w, height: 900 });
      await new Promise((r) => setTimeout(r, 80));
      await pressHome("overview");
      await page.waitForFunction(() => /Overview/.test((document.querySelector("#main h1") || {}).textContent || ""));
      const ovScroll = await page.evaluate(() => {
        const main = document.querySelector("#main");
        return { scroll: main.scrollWidth, client: main.clientWidth };
      });
      await pressHome("library");
      await page.waitForFunction(() => /Catalogs/.test((document.querySelector("#main h1") || {}).textContent || ""));
      const box = await page.evaluate(() => {
        const table = document.querySelector("#main table");
        const pane = table ? table.parentElement : null;
        const head = (name) => Array.from(document.querySelectorAll("#main th")).find((th) => th.textContent.trim() === name);
        const shown = (th) => {
          if (!th) return false;
          const cs = getComputedStyle(th);
          return cs.display !== "none" && th.getClientRects().length > 0;
        };
        const opens = Array.from(document.querySelectorAll("#main tr")).slice(1).map((tr) => {
          const buttons = Array.from(tr.querySelectorAll("td.lib-acts button"));
          const right = pane.getBoundingClientRect().right;
          return {
            open: buttons.length > 0 && buttons.every((b) => b.getClientRects().length > 0 && b.getBoundingClientRect().right <= right + 1),
            two: buttons.length === 2 && /^(open|close-tab)$/.test(buttons[0].getAttribute("data-act")) && buttons[1].getAttribute("data-act") === "project-remove",
          };
        });
        const nameTh = document.querySelector("#main th.col-name");
        return {
          box: pane ? pane.clientWidth : 0,
          scroll: pane ? pane.scrollWidth : 0,
          client: pane ? pane.clientWidth : 0,
          lang: shown(head("Languages")),
          edited: shown(head("Last edited")),
          name: nameTh ? Math.round(nameTh.getBoundingClientRect().width) : 0,
          opens,
        };
      });
      const fit = box.scroll <= box.client + 1 && box.opens.length === 6 && box.opens.every((r) => r.open && r.two);
      const cols = (w >= 1280 ? box.lang : true) && (!box.lang || box.name >= 160) && (!box.edited || box.lang);
      const ovFit = ovScroll.scroll <= ovScroll.client + 1;
      if (!fit || !cols || !ovFit) widthOk = false;
      widthReport.push({ w, box: box.box, scroll: box.scroll, client: box.client, lang: box.lang, edited: box.edited, name: box.name, ov: ovScroll, fit, cols, ovFit });
    }
    check(widthOk,
      "l4 at 900, 1280, 1500, 1700, 2000 and 2560 the Library table is as wide as its box, each row's Open or Close and Remove end inside it, Languages shows from 1280 up with the name keeping 160 px, Last edited only beside it, and the Overview does not scroll sideways",
      widthReport);

    await page.setViewport({ width: 1400, height: 900 });
    await pressHome("library");
    await page.evaluate(() => {
      const q = document.querySelector("#q");
      if (q) { q.value = ""; q.dispatchEvent(new Event("input", { bubbles: true })); }
    });
    await page.evaluate(() => {
      const a = Array.from(document.querySelectorAll("#main a")).find((x) => x.innerText.replace(/\s+/g, " ").indexOf("All") === 0);
      if (a) a.click();
    });
    await page.waitForFunction(() => document.querySelectorAll("#main tr").length >= 7);

    const beforeOpen = await page.evaluate(() => window.__opened.length);
    await page.evaluate(() => {
      const tr = Array.from(document.querySelectorAll("#main tr")).find((r) => /Quay ropes/.test(r.innerText));
      if (tr) { tr.click(); window.__pressedOnly = tr.classList.contains("sel") && window.__opened.length; tr.focus(); }
    });
    const pressed = await page.evaluate(() => window.__pressedOnly);
    await page.keyboard.press("Enter");
    await page.waitForFunction((n) => window.__opened.length > n, {}, beforeOpen);
    const byRow = await page.evaluate(() => window.__opened[window.__opened.length - 1]);
    await page.evaluate(() => {
      const tr = Array.from(document.querySelectorAll("#main tr")).find((r) => /Quay ropes/.test(r.innerText));
      const b = tr && Array.from(tr.querySelectorAll("button")).find((x) => x.textContent.trim() === "Open");
      if (b) b.click();
    });
    await page.waitForFunction((n) => window.__opened.length > n, {}, beforeOpen + 1);
    const byButton = await page.evaluate(() => window.__opened[window.__opened.length - 1]);

    await page.evaluate(() => {
      const tr = Array.from(document.querySelectorAll("#main tr")).find((r) => /Quay ropes/.test(r.innerText));
      const name = tr && tr.querySelector(".pn");
      if (name) name.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true, clientX: 30, clientY: 30 }));
    });
    await page.waitForSelector("#ctxMenu[hidden=false], #ctxMenu:not([hidden])", { timeout: 2000 }).catch(() => {});
    const rightItems = await page.evaluate(() => Array.from(document.querySelectorAll("#ctxMenu [role='menuitem']")).map((b) => b.innerText.replace(/\s+/g, " ").trim()));
    await page.keyboard.press("Escape");
    await page.evaluate(() => {
      const tr = Array.from(document.querySelectorAll("#main tr")).find((r) => /Quay ropes/.test(r.innerText));
      if (tr) tr.focus();
    });
    await page.keyboard.down("Shift");
    await page.keyboard.press("F10");
    await page.keyboard.up("Shift");
    await page.waitForFunction(() => document.querySelectorAll("#ctxMenu [role='menuitem']").length > 0);
    const moreItems = await page.evaluate(() => Array.from(document.querySelectorAll("#ctxMenu [role='menuitem']")).map((b) => b.innerText.replace(/\s+/g, " ").trim()));
    const noAway = !rightItems.concat(moreItems).some((t) => /Put away|Odłóż/.test(t));
    check(pressed === beforeOpen && byRow === "C:/studio/quay" && byButton === "C:/studio/quay"
      && rightItems.length > 0 && JSON.stringify(rightItems) === JSON.stringify(moreItems) && noAway,
      "l5 a press on a row selects it and opens nothing, Enter on the row and its Open each open that catalog, and Shift+F10 on the row opens the same menu as the right-click, with no put-away item (before 2026-11-29: \"the three dots open the same menu as the right-click\")",
      { pressed, beforeOpen, byRow, byButton, rightItems, moreItems });

    const cells = await page.evaluate(() => {
      const heads = Array.from(document.querySelectorAll("#main th")).map((th) => th.textContent.trim());
      const row = (name) => {
        const tr = Array.from(document.querySelectorAll("#main tr")).find((r) => ((r.querySelector(".pn") || {}).textContent || "") === name);
        if (!tr) return null;
        const tds = Array.from(tr.children);
        const out = {};
        heads.forEach((h, i) => { out[h] = (tds[i] ? tds[i].innerText : "").replace(/\s+/g, " ").trim(); });
        return out;
      };
      return { heads, harbour: row("Harbour lamps"), quay: row("Quay ropes"), pier: row("Pier signs"), bollards: row("Bollards") };
    });
    check(cells.harbour && cells.harbour.Draft === "as published" && cells.harbour.Findings === "none"
      && cells.harbour.Published === "rev 4" && cells.harbour.Reaches === "North quay"
      && cells.harbour.Languages === "EN, PL" && /^\d{1,2}\s[^\s\d]{3}(\s\d{4})?$/.test(cells.harbour["Last edited"] || "")
      && cells.quay && cells.quay.Draft === "Changes to publish: 3" && cells.quay.Findings === "2 findings"
      && cells.pier && cells.pier.Published === "not yet" && cells.pier.Draft === "" && cells.pier.Reaches === "nobody yet"
      && cells.bollards && cells.bollards.Findings === "5 findings",
      "l6 each cell says what its catalog holds", cells);

    /* l8 and l9. l8, the Library at 1280 and 2000: each filter is one
       line, its label then its count, with no glyph; no cell of the table wraps; Open ends within 16 px of
       the pane's right edge. l9, the Overview at 2000: the rail's three home rows carry a glyph, and the Opened recently cards
       and the Library's card are equal columns across the row's whole width. */
    const l8 = [];
    for (const w of [1280, 2000]) {
      await page.setViewport({ width: w, height: 900 });
      await pressHome("library");
      await page.waitForFunction(() => /Catalogs/.test((document.querySelector("#main h1") || {}).textContent || ""));
      await new Promise((r) => setTimeout(r, 120));
      l8.push(await page.evaluate((w) => {
        const lines = (el) => { const r = document.createRange(); r.selectNodeContents(el); const rs = Array.from(r.getClientRects()).filter((b) => b.width > 0 && b.height > 0); if (!rs.length) return 0; const top = Math.min(...rs.map((b) => b.top)), bottom = Math.max(...rs.map((b) => b.bottom)), h = Math.max(...rs.map((b) => b.height)); return Math.round((bottom - top) / h); };
        const pills = Array.from(document.querySelectorAll("#main .lib-filters a"));
        const pillsBad = pills.filter((a) => a.querySelector("svg") || lines(a) > 1).map((a) => a.innerText.replace(/\s+/g, " ").trim());
        const wrapped = Array.from(document.querySelectorAll("#main .lib-pane td")).filter((td) => td.offsetParent && td.innerText.trim() && lines(td) > 1).map((td) => td.innerText.trim()).slice(0, 4);
        const pane = document.querySelector("#main .lib-pane").getBoundingClientRect();
        const gaps = Array.from(document.querySelectorAll("#main .lib-pane td.lib-acts")).map((td) => { const b = td.lastElementChild.getBoundingClientRect(); return Math.round(pane.right - b.right); });
        return { w, pills: pills.length, pillsBad, wrapped, maxGap: Math.max(...gaps) };
      }, w));
    }
    check(l8.every((x) => x.pills === 4 && !x.pillsBad.length && !x.wrapped.length && x.maxGap <= 16),
      "l8 at 1280 and 2000 each filter is one line with no glyph, no cell wraps, and Open ends at the pane's right edge", l8);
    /* l9, moved with the canvas (section 7): the rail's glyphs as before, then the canvas's grid at each breakpoint, read
       from its laid-out columns. A second team that carries nothing makes the canvas the many-catalogs kind; with one catalog and
       one team it is the few kind, whose grid section 3 sets apart. Was: "the five Opened recently cards are equal columns". */
    const GRID = { 2000: [160, 460], 1500: [120, 380], 1280: [84, 340], 1000: [56, 264] };
    const wide = await boot(browser, 2000, "", CATALOGS, TEAMS.concat([{ id: "South quay", projects: [], catalogs: [], teammates: [] }]));
    const l9rows = await wide.evaluate(() => Array.from(document.querySelectorAll('#rail [data-act="home"]')).map((a) => !!a.querySelector("svg")));
    const l9 = [];
    for (const w of Object.keys(GRID).map(Number).sort((x, y) => y - x)) {
      await wide.setViewport({ width: w, height: 900 });
      await new Promise((r) => setTimeout(r, 150));
      l9.push(await wide.evaluate((w, want) => {
        const cv = document.querySelector("#main .canvas");
        if (!cv) return { w, ok: false, why: "no canvas" };
        const cols = getComputedStyle(cv).gridTemplateColumns.split(" ").map((x) => Math.round(parseFloat(x)));
        const rest = cols.length === 3 ? Math.abs(cols[0] + cols[1] + cols[2] - cv.clientWidth) <= 2 : false;
        return { w, few: cv.classList.contains("few"), cols, want, rest,
          ok: !cv.classList.contains("few") && cols.length === 3 && cols[1] === want[0] && cols[2] === want[1] && rest && cols[0] > 0 };
      }, w, GRID[w]));
    }
    await wide.close();
    check(l9rows.length === 3 && l9rows.every(Boolean) && l9.every((x) => x.ok),
      "l9 at 2000 the home rail's Team, Overview and Library rows carry a glyph, and at 2000, 1500, 1280 and 1000 the canvas's wire gap and teams' column are 160 and 460, 120 and 380, 84 and 340, 56 and 264, the catalogs' column taking the rest, and the shelf's cards are equal columns (MOVED. Was: \"... and the five Opened recently cards are equal columns across the row\")",
      { rows: l9rows, l9 });

    /* l13 (the keyboard pass, then: "the three dots pressed by Enter put the hand on the
       menu's first item"; the three dots are gone since): the Menu key and Shift+F10, on the focused row and on
       its Open button, open the row's menu with the hand on its first item, and Escape gives the hand back to where it was. */
    /* THE KEY IS PRESSED ON A SETTLED PAGE. A resize closes an open menu and a paint replaces the rows, and either one
       arriving after the key (a slow machine delivers the resize a frame or two late) leaves no menu and the hand on
       the page: so the window is at its width and two frames old before the row is found, and the hand is put on the
       target again until it holds across two frames. The wait after the key is for the state the claim names. */
    await page.setViewport({ width: 1400, height: 900 });
    await page.waitForFunction(() => innerWidth === 1400);
    await pressHome("library");
    await page.waitForFunction(() => document.querySelectorAll("#main tr").length >= 7);
    const frames = (n) => page.evaluate((n) => new Promise((done) => {
      const step = (k) => (k ? requestAnimationFrame(() => step(k - 1)) : done(true));
      step(n);
    }), n);
    await frames(2);
    const l13 = [];
    for (const key of ["ContextMenu", "Shift+F10"]) {
      for (const where of ["row", "open"]) {
        let held = false;
        for (let tries = 0; tries < 20 && !held; tries++) {
          await page.evaluate((where) => {
            const tr = Array.from(document.querySelectorAll("#main tr")).find((r) => /Quay ropes/.test(r.innerText));
            const t = where === "row" ? tr : tr && Array.from(tr.querySelectorAll("button")).find((x) => x.textContent.trim() === "Open");
            if (t) { t.focus(); window.__keyedFrom = t; }
          }, where);
          await frames(2);
          held = await page.evaluate(() => !!window.__keyedFrom && window.__keyedFrom.isConnected && document.activeElement === window.__keyedFrom);
        }
        if (key === "Shift+F10") { await page.keyboard.down("Shift"); await page.keyboard.press("F10"); await page.keyboard.up("Shift"); }
        else await page.keyboard.press(key);
        await page.waitForFunction(() => {
          const first = document.querySelector("#ctxMenu [role='menuitem']");
          return !!first && document.activeElement === first;
        }, { timeout: 3000 }).catch(() => {});
        const r = await page.evaluate(() => {
          const a = document.activeElement, first = document.querySelector("#ctxMenu [role='menuitem']");
          return { items: document.querySelectorAll("#ctxMenu [role='menuitem']").length, first: !!first && a === first, held: !!window.__keyedFrom };
        });
        r.held = held;
        await page.keyboard.press("Escape");
        await page.waitForFunction(() => document.activeElement === window.__keyedFrom, { timeout: 3000 }).catch(() => {});
        r.back = await page.evaluate(() => document.activeElement === window.__keyedFrom);
        l13.push(Object.assign({ key, where }, r));
      }
    }
    check(l13.length === 4 && l13.every((r) => r.held && r.items > 0 && r.first && r.back),
      "l13 the Menu key and Shift+F10, on the focused row and on its Open button, open the row's menu with the hand on its first item, and Escape gives the hand back (MOVED. Was: \"the three dots pressed by Enter put the hand on the menu's first item\")", l13);

    /* l14: Close where a catalog is open in a tab, Open elsewhere, Remove on every row, each with its glyph; then each pressed. */
    const tabbed = await boot(browser, 1700, "", CATALOGS, TEAMS, ["C:/studio/quay"]);
    const l14err = [];
    tabbed.on("pageerror", (e) => l14err.push(String(e.message).slice(0, 200)));
    await tabbed.evaluate(() => { const a = document.querySelector('#rail [data-act="home"][data-v="library"]'); if (a) a.click(); });
    await tabbed.waitForFunction(() => /Catalogs/.test((document.querySelector("#main h1") || {}).textContent || ""));
    const acts = () => tabbed.evaluate(() => Array.from(document.querySelectorAll("#main tr[data-dir]")).map((tr) => ({
      dir: tr.getAttribute("data-dir"),
      buttons: Array.from(tr.querySelectorAll("td.lib-acts button")).map((b) => ({ act: b.getAttribute("data-act"), glyph: !!b.querySelector("svg.ic"), name: b.getAttribute("aria-label") })),
    })));
    const word = (en) => tabbed.evaluate((en) => window.STUDIO_T.T(en), en);
    const words = { open: await word("Open"), close: await word("Close"), remove: await word("Remove") };
    const first = await acts();
    const rowOk = (r, open) => r.buttons.length === 2 && r.buttons.every((b) => b.glyph)
      && r.buttons[0].act === (open ? "close-tab" : "open") && r.buttons[0].name === (open ? words.close : words.open)
      && r.buttons[1].act === "project-remove" && r.buttons[1].name === words.remove;
    const shownRows = first.length === 6 && first.every((r) => rowOk(r, r.dir === "C:/studio/quay"));
    await tabbed.evaluate(() => { const b = document.querySelector('#main tr[data-dir="C:/studio/quay"] [data-act="close-tab"]'); if (b) b.click(); });
    await tabbed.waitForFunction(() => !!document.querySelector('#main tr[data-dir="C:/studio/quay"] [data-act="open"]'), { timeout: 3000 }).catch(() => {});
    const closed = await acts();
    const tabGone = await tabbed.evaluate(() => !document.querySelector('#band [data-dir="C:/studio/quay"]'));
    await tabbed.evaluate(() => { const b = document.querySelector('#main tr[data-dir="C:/studio/pier"] [data-act="project-remove"]'); if (b) b.click(); });
    await tabbed.waitForFunction(() => !document.querySelector('#main tr[data-dir="C:/studio/pier"]'), { timeout: 3000 }).catch(() => {});
    const removed = await tabbed.evaluate(() => ({ rows: document.querySelectorAll("#main tr[data-dir]").length, pier: !!document.querySelector('#main tr[data-dir="C:/studio/pier"]'),
      undo: !!document.querySelector('[data-act="project-undo"]') }));
    await tabbed.close();
    check(shownRows && closed.length === 6 && closed.every((r) => rowOk(r, false)) && tabGone && !removed.pier && removed.rows === 5 && removed.undo,
      "l14 a catalog open in a tab offers Close, the others Open, each with its glyph, every row Remove with its glyph; Close closes the tab and the row offers Open, and Remove takes the row out with its Undo",
      { first, closed, tabGone, removed, l14err });

    /* l15: the pane narrows and widens again with no window resize (here its page's own padding; the rail, a scrollbar or a late
       font do the same), and the columns shed and come back. */
    const narrow = await boot(browser, 1700);
    await narrow.evaluate(() => { const a = document.querySelector('#rail [data-act="home"][data-v="library"]'); if (a) a.click(); });
    await narrow.waitForFunction(() => /Catalogs/.test((document.querySelector("#main h1") || {}).textContent || ""));
    const paneNow = () => narrow.evaluate(() => {
      const pane = document.querySelector("#main .lib-pane");
      return { box: pane.clientWidth, scroll: pane.scrollWidth, sheds: ["lib-no-edited", "lib-no-lang", "lib-bare"].filter((c) => pane.classList.contains(c)) };
    });
    const roomy = await paneNow();
    await narrow.evaluate(() => { document.querySelector("#main .pad.projects").style.paddingRight = "520px"; });
    await new Promise((r) => setTimeout(r, 200));
    const squeezed = await paneNow();
    await narrow.evaluate(() => { document.querySelector("#main .pad.projects").style.paddingRight = ""; });
    await new Promise((r) => setTimeout(r, 200));
    const back = await paneNow();
    await narrow.close();
    check(roomy.sheds.length === 0 && squeezed.box < roomy.box && squeezed.sheds.length > 0 && squeezed.scroll <= squeezed.box + 1 && back.sheds.length === 0,
      "l15 with no window resize, the pane narrowed sheds columns until the table fits it again, and widened gives them back", { roomy, squeezed, back });

    /* l16: what the table drops, and in which order, from the widest window to the narrowest: at each width the hidden parts are the
       first of Last edited, Languages and the buttons' words, more of them as the window narrows, and the last one hidden is hidden
       because it does not fit: shown again, the table runs past its box or the name falls under 160 px. */
    const shedPage = await boot(browser, 1700);
    await shedPage.evaluate(() => { const a = document.querySelector('#rail [data-act="home"][data-v="library"]'); if (a) a.click(); });
    await shedPage.waitForFunction(() => /Catalogs/.test((document.querySelector("#main h1") || {}).textContent || ""));
    /* the whole order of ui/repertoire-home.js LIB_SHEDS, so a later step left on is not read as the last one undone */
    const ORDER = ["lib-no-edited", "lib-no-lang", "lib-bare", "lib-no-date", "lib-tight", "lib-two"];
    const l16 = [];
    for (const w of [1700, 1400, 1280, 1100, 1000]) {
      await shedPage.setViewport({ width: w, height: 900 });
      await new Promise((r) => setTimeout(r, 200));
      l16.push(await shedPage.evaluate((w, ORDER) => {
        const pane = document.querySelector("#main .lib-pane"), name = pane.querySelector("th.col-name");
        const fits = () => pane.scrollWidth <= pane.clientWidth && name.getBoundingClientRect().width >= 160;
        const sheds = ORDER.filter((c) => pane.classList.contains(c));
        const prefix = sheds.every((c, i) => c === ORDER[i]);
        const fitsNow = pane.scrollWidth <= pane.clientWidth;
        let needed = true;
        if (sheds.length) {
          const last = sheds[sheds.length - 1];
          pane.classList.remove(last);
          needed = !fits();
          pane.classList.add(last);
        }
        return { w, sheds: sheds.length, prefix, fitsNow, needed };
      }, w, ORDER));
    }
    await shedPage.close();
    const growing = l16.every((x, i) => i === 0 || x.sheds >= l16[i - 1].sheds);
    check(l16.every((x) => x.prefix && x.fitsNow && x.needed) && growing && l16[0].sheds === 0 && l16[l16.length - 1].sheds >= 3,
      "l16 from 1700 down to 1000 the table drops Last edited, then Languages, then the buttons' words, each only when it does not fit, and fits its box at every width", l16);

    /* l17 and l18 share one set of rows: a long name, the three states of the second line (published and on teams, published on
       none, never published), a catalog on three teams, one on four and one on twelve, and a damaged catalog whose message is long. */
    const TEAM12 = ["Orders", "Returns", "Warranty", "Shipping", "Invoices", "Wholesale", "Marketplace", "Loyalty", "Evenings", "Weekends", "Chat", "Phone"];
    const LONGEST = "Harbour lamps for the northern breakwater, the outer piers and the winter moorings";
    const RICH = [
      ["harbour", LONGEST, 12, "2026-12-09", 17, 3],
      ["quay", "Quay ropes", 4, "2026-11-30", 0, 0],
      ["pier", "Pier signs, working draft for the new season", 0, "", 5, 0],
      ["bollards", "Bollards", 2, "2026-10-21", 0, 1],
      ["lanterns", "Lanterns", 3, "2026-10-02", 0, 0],
      ["fenders", "Fenders and mooring lines", 7, "2026-12-11", 2, 0],
    ].map(([id, name, rev, edition, changes, checks]) => ({ id, name, dir: "C:/studio/" + id, rev, edition, counts: { cards: 214 },
      langs: ["en", "pl"], changes, checks, opened: "2026-11-11T10:00:00.000Z", edited: EDITED }))
      .concat([{ id: "wreck", name: "Wreck of the harbour lamps, copied half way from the old shared folder", dir: "C:/studio/wreck", unreadable: "C:/studio/wreck/project.json", counts: {}, langs: [] }]);
    const ON = { harbour: 2, bollards: 3, lanterns: 4, fenders: 12 };
    const RICH_TEAMS = TEAM12.map((name, i) => {
      const ids = Object.keys(ON).filter((id) => i < ON[id]);
      return { id: name, projects: ids.map((id) => ({ id, dir: "C:/studio/" + id, name: "" })), catalogs: ids, teammates: [] };
    });
    const libRead = (lp) => lp.evaluate(() => {
      const pane = document.querySelector("#main .lib-pane"), right = pane.getBoundingClientRect().right;
      const shown = (e) => !!e && getComputedStyle(e).display !== "none" && e.getClientRects().length > 0 && e.getBoundingClientRect().width > 1;
      const heads = Array.from(pane.querySelectorAll("th:not(.tk)")), tds = (tr) => Array.from(tr.children).filter((c) => !c.classList.contains("tk"));
      /* a message read whole: no fade on it or its cell, nothing past its box, and every word's box inside it, the pane and the window */
      const wholeOf = (el) => {
        if (!shown(el)) return { ok: false, why: "not shown" };
        const td = el.closest("td"), cs = getComputedStyle(el), tcs = getComputedStyle(td);
        const masked = [cs, tcs].some((c) => (c.maskImage || c.webkitMaskImage || "none") !== "none");
        const faded = el.classList.contains("is-cut") || masked;
        const over = el.scrollWidth > el.clientWidth || el.scrollHeight > el.clientHeight;
        const er = el.getBoundingClientRect(), pr = pane.getBoundingClientRect(), rg = document.createRange();
        let off = 0;
        const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
        while (walk.nextNode()) {
          rg.selectNodeContents(walk.currentNode);
          Array.from(rg.getClientRects()).filter((x) => x.width > 0).forEach((x) => {
            if (x.left < er.left - 0.5 || x.right > er.right + 0.5 || x.left < pr.left - 0.5 || x.right > pr.right + 0.5 || x.right > innerWidth || x.bottom > innerHeight) off++;
          });
        }
        return { ok: !faded && !over && off === 0, faded, masked, over, off, lines: Math.round(er.height / (parseFloat(cs.fontSize) * 1.3)) };
      };
      const rows = Array.from(pane.querySelectorAll("tr[data-dir]")).map((tr) => {
        const pn = tr.querySelector(".pn"), sub = tr.querySelector(".lib-sub"), b = Array.from(tr.querySelectorAll("td.lib-acts button"));
        const cell = (i) => tds(tr)[i];
        const flat = (t) => (t == null ? t : String(t).replace(/\u00a0/g, " "));
        /* seen: what is drawn wider than a pixel beside the dot; heard: the words, the number being aria-hidden */
        const kids = (c) => Array.from(c.children).flatMap((e) => (e.tagName === "BUTTON" ? Array.from(e.children) : [e]));
        const st = (i) => { const c = cell(i).querySelector(".st-cell"); if (!c) return null;
          const seen = kids(c).filter((e) => !e.classList.contains("st-dot") && e.getBoundingClientRect().width > 1).map((e) => e.textContent).join("");
          const heard = kids(c).filter((e) => e.getAttribute("aria-hidden") !== "true").map((e) => e.textContent).join("");
          return { seen, title: flat(c.getAttribute("title") || ""), heard: flat(heard) }; };
        const trr = tr.getBoundingClientRect();
        const open = b.length === 2 && shown(b[0]) && b[0].getBoundingClientRect().right <= right + 1 && b[1].getBoundingClientRect().right <= right + 1
          && b[0].getBoundingClientRect().top >= trr.top - 1 && b[0].getBoundingClientRect().bottom <= trr.bottom + 1;
        const id = tr.getAttribute("data-dir").split("/").pop();
        if (tr.classList.contains("unread")) {
          /* the damaged row: where its message is drawn (a line in the name cell, or the cells between name and buttons), how big, on how many lines */
          const nameTd = tds(tr)[0], nr = nameTd.getBoundingClientRect();
          const line = Array.from(nameTd.querySelectorAll(".lib-sub")).find(shown) || null, lr = line && line.getBoundingClientRect();
          const middle = tds(tr).slice(1, -1).map((td) => (shown(td) ? td.innerText.trim() : "")).join("");
          /* the lines the message's text is laid on: the text nodes' boxes alone, not the boxes holding them */
          const tops = new Set(), walk = document.createTreeWalker(tds(tr)[1], NodeFilter.SHOW_TEXT), rg = document.createRange();
          while (walk.nextNode()) { rg.selectNodeContents(walk.currentNode); Array.from(rg.getClientRects()).filter((x) => x.width > 0).forEach((x) => tops.add(Math.round(x.top))); }
          const midLines = tops.size;
          return { id, unread: true, open, sub: null, err: line ? flat(line.textContent) : null, errTitle: line ? flat(line.getAttribute("title") || "") : null,
            inName: !!lr && lr.left >= nr.left - 0.5 && lr.right <= nr.right + 0.5 && lr.top >= nr.top - 0.5 && lr.bottom <= nr.bottom + 0.5,
            errFont: line ? getComputedStyle(line).fontSize : "", errHeight: lr ? lr.height : 0, middle: flat(middle), midLines, whole: wholeOf(line || tr.querySelector(".lib-msg")) };
        }
        return { id, open, name: pn.textContent, nameTitle: pn.getAttribute("title"),
          faded: pn.classList.contains("is-cut") && pn.classList.contains("cut-r"),
          sub: shown(sub) ? flat(sub.textContent) : null, subTitle: sub ? sub.getAttribute("title") : null, quiet: !!sub && sub.classList.contains("quiet"),
          subFont: shown(sub) ? getComputedStyle(sub).fontSize : "",
          draft: st(3), checks: st(4),
          reach: shown(cell(5)) ? cell(5).textContent : null, reachTitle: cell(5).getAttribute("title"),
          pub: shown(cell(7)) ? cell(7).innerText.trim() : null };
      });
      return { client: pane.clientWidth, scroll: pane.scrollWidth, name: Math.round(heads[0].getBoundingClientRect().width),
        sheds: Array.from(pane.classList).filter((c) => /^lib-(no|bare|tight|two)/.test(c)), rows };
    });
    const libAt = async (width, lang) => {
      const lp = await boot(browser, width, lang, RICH, RICH_TEAMS);
      await lp.evaluate(() => { const a = document.querySelector('#rail [data-act="home"][data-v="library"]'); if (a) a.click(); });
      await lp.waitForSelector("#main .lib-pane tr[data-dir]", { timeout: 5000 });
      await new Promise((r) => setTimeout(r, 300));
      return lp;
    };

    /* l17: Studio's narrowest window, 900 px, in both languages. The name keeps 160 px and nothing runs past the box; each row's
       Open stays in its row; Draft and Findings show the dot and the number, the words their tooltip and what is heard; Published
       and Reaches are one line under the name in each of its three states, a twelve-team catalog naming two teams and a count with
       every team in its tooltip; and the longest name fades at its end (Studio's cut, never dots) with the whole name its tooltip. */
    const SUB = {
      en: { harbour: "rev 12 · reaches: Orders, Returns", quay: "rev 4 · reaches nobody yet", pier: "not published · reaches nobody yet",
        bollards: "rev 2 · reaches: Orders, Returns, Warranty", lanterns: "rev 3 · reaches: Orders, Returns +2", fenders: "rev 7 · reaches: Orders, Returns +10" },
      pl: { harbour: "wersja 12 · trafia do: Orders, Returns", quay: "wersja 4 · nie trafia jeszcze do nikogo", pier: "nieopublikowany · nie trafia jeszcze do nikogo",
        bollards: "wersja 2 · trafia do: Orders, Returns, Warranty", lanterns: "wersja 3 · trafia do: Orders, Returns +2", fenders: "wersja 7 · trafia do: Orders, Returns +10" },
    };
    const WORDS = { en: { d17: "Changes to publish: 17", d0: "as published", f3: "3 findings", f1: "1 finding", f0: "none" },
      pl: { d17: "Zmiany do publikacji: 17", d0: "bez zmian", f3: "Usterki: 3", f1: "Usterki: 1", f0: "brak" } };
    const l17 = [];
    for (const lang of ["en", "pl"]) {
      const lp = await libAt(900, lang);
      const r = await libRead(lp);
      await lp.close();
      const by = Object.fromEntries(r.rows.map((x) => [x.id, x]));
      const h = by.harbour || {}, q = by.quay || {}, f = by.fenders || {};
      const fails17 = [];
      if (!(r.rows.length === 7 && r.scroll <= r.client && r.name >= 160)) fails17.push("box");
      if (!r.rows.every((x) => x.open)) fails17.push("open");
      if (!r.rows.every((x) => x.unread || x.sub === SUB[lang][x.id])) fails17.push("sub");
      if (!(by.quay && by.quay.quiet && by.pier && by.pier.quiet && h.quiet === false)) fails17.push("quiet");
      if (!(f.subTitle && TEAM12.every((t) => f.subTitle.indexOf(t) >= 0))) fails17.push("sub tooltip");
      if (!(r.rows.every((x) => x.unread || (x.reach === null && x.pub === null)))) fails17.push("columns");
      if (!(h.draft && h.draft.seen === "17" && h.draft.title === WORDS[lang].d17 && h.draft.heard === WORDS[lang].d17
        && q.draft && q.draft.seen === "" && q.draft.title === WORDS[lang].d0 && q.draft.heard === WORDS[lang].d0)) fails17.push("compact");
      /* Findings in the compact cells: a count shows its number as the link, its words the tooltip and what is heard; none shows none */
      const bo = by.bollards || {};
      if (!(h.checks && h.checks.seen === "3" && h.checks.title === WORDS[lang].f3 && h.checks.heard === WORDS[lang].f3
        && bo.checks && bo.checks.seen === "1" && bo.checks.title === WORDS[lang].f1 && bo.checks.heard === WORDS[lang].f1
        && q.checks && q.checks.seen === "" && q.checks.title === WORDS[lang].f0 && q.checks.heard === WORDS[lang].f0)) fails17.push("findings");
      if (!(h.faded && h.nameTitle === LONGEST)) fails17.push("fade");
      const wr = by.wreck || {}, DAMAGED = lang === "pl" ? /^Plik project\.json jest uszkodzony/ : /^project\.json is damaged/;
      if (!(DAMAGED.test(wr.err || "") && wr.inName && wr.middle === "" && wr.errFont === h.subFont && wr.errTitle === wr.err)) fails17.push("damaged");
      if (!(wr.whole && wr.whole.ok)) fails17.push("damaged whole");
      l17.push({ lang, fails17, name: r.name, client: r.client, scroll: r.scroll, sheds: r.sheds, rows: r.rows.map((x) => ({ id: x.id, sub: x.sub, open: x.open, draft: x.draft, faded: x.faded })), damaged: by.wreck, subFont: h.subFont });
    }
    check(l17.every((x) => !x.fails17.length),
      "l17 at 900 px in English and Polish, with a twelve-team row and a damaged one: the name keeps 160 px and nothing runs past the box, each Open stays in its row, Draft and Findings show the dot and the number with the words as tooltip, Published and Reaches are one line under the name in each of its three states, the damaged row's message is that line in its name cell, whole and wrapped, never faded, with the cells between empty, and the longest name fades at its end", l17);

    /* l17b: 900 px reached from 1500, as a person narrows the window: the sheds come after the resize's own cut pass. */
    const l17b = [];
    for (const lang of ["en", "pl"]) {
      const lp = await libAt(1500, lang);
      await lp.setViewport({ width: 900, height: 560 });
      await new Promise((r) => setTimeout(r, 400));
      const h = ((await libRead(lp)).rows.find((x) => x.id === "harbour")) || {};
      await lp.close();
      l17b.push({ lang, faded: !!h.faded, whole: h.nameTitle === LONGEST });
    }
    check(l17b.every((x) => x.faded && x.whole),
      "l17b at 900 px reached by narrowing a wider window, the longest name still fades at its end with the whole name its tooltip", l17b);

    /* l18: at a wide window every column shows, and Reaches names up to three teams; from four it names the first two and a count,
       every team in the cell's tooltip. */
    const wideLib = await libAt(2000, "en");
    const w18 = await libRead(wideLib);
    await wideLib.close();
    const wb = Object.fromEntries(w18.rows.map((x) => [x.id, x]));
    /* the damaged row's message in Polish, where it is longest: at 2000, and at 1280, where the columns between are narrower */
    const wide18 = [];
    for (const width of [2000, 1280]) {
      const wp = await libAt(width, "pl");
      const r = await libRead(wp);
      await wp.close();
      const d = r.rows.find((x) => x.id === "wreck") || {};
      wide18.push({ width, sheds: r.sheds, whole: d.whole, ok: !!d.whole && d.whole.ok && /^Plik project\.json jest uszkodzony/.test(d.err || d.middle || "") });
    }
    const allIn = (s, n) => !!s && TEAM12.slice(0, n).every((t) => s.indexOf(t) >= 0);
    check(w18.sheds.length === 0 && w18.rows.every((x) => x.sub === null)
      && wb.bollards && wb.bollards.reach === "Orders, Returns, Warranty"
      && wb.lanterns && wb.lanterns.reach === "Orders, Returns +2" && allIn(wb.lanterns.reachTitle, 4)
      && wb.fenders && wb.fenders.reach === "Orders, Returns +10" && allIn(wb.fenders.reachTitle, 12)
      && wb.quay && wb.quay.reach === "nobody yet"
      && wb.wreck && wb.wreck.err === null && /^project\.json is damaged/.test(wb.wreck.middle) && wb.wreck.midLines === 1 && wb.wreck.whole.ok
      && wide18.every((x) => x.ok),
      "l18 at 2000 px every column shows and Reaches names three teams in full, and from four the first two and a count, the whole list in the tooltip; the damaged row's message runs on one line across the cells between name and buttons where it fits, and is whole, never faded, in English and Polish at 2000 and in Polish at 1280",
      { sheds: w18.sheds, rows: w18.rows.map((x) => ({ id: x.id, reach: x.reach, title: x.reachTitle, sub: x.sub })), damaged: wb.wreck, wide18 });

    /* l10 to l12, in Polish, where the words are longest. */
    const pl = await boot(browser, 1280, "pl");
    const plHome = async (which, h1) => {
      await pl.evaluate((which) => { const a = document.querySelector('#rail [data-act="home"][data-v="' + which + '"]'); if (a) a.click(); }, which);
      await pl.waitForFunction((h1) => ((document.querySelector("#main h1") || {}).textContent || "") === h1, {}, h1);
      await new Promise((r) => setTimeout(r, 120));
    };
    /* l11 (the copywriter's wording): the revision says its word in Polish, in the Library's Published cell and on a card. */
    await pl.setViewport({ width: 1280, height: 900 });
    await plHome("overview", "Przegląd");
    const l11card = await pl.evaluate(() => {
      const b = Array.from(document.querySelectorAll("#main [data-catalog]")).find((x) => /Harbour lamps/.test(x.innerText));
      return b ? b.innerText.replace(/\s+/g, " ").trim() : "";
    });
    await plHome("library", "Katalogi");
    const l11cell = await pl.evaluate(() => {
      const heads = Array.from(document.querySelectorAll("#main th")).map((th) => th.textContent.trim());
      const tr = Array.from(document.querySelectorAll("#main tr")).find((r) => ((r.querySelector(".pn") || {}).textContent || "") === "Harbour lamps");
      /* The columns stand in a fixed order: the box, Catalog, Languages, Cards, Draft, Findings, Reaches, Last edited, Published. */
      return tr ? { cell: tr.children[8].innerText.replace(/\s+/g, " ").trim(), head: heads[8] } : { cell: "(no row)" };
    });
    check(/^wersja\s4$/.test(l11cell.cell) && /\bwersja\s4\b/.test(l11card),
      "l11 in Polish the Library's Published cell and the catalog's card on the Overview say \"wersja 4\", not a bare number (MOVED. Was: \"... and the Opened recently card say ...\")", { l11cell, l11card });

    /* l12 (the designer's 3b): a 7 px round dot 8 px before the words of Draft and Findings, centred on the line, green where
       all is published or clear and amber where something waits; the words keep the ink colour; no dot in Reaches or
       Published, nor in a cell still being filled. Light and dark. */
    const l12 = [];
    for (const theme of ["light", "dark"]) {
      await pl.evaluate((t) => document.documentElement.setAttribute("data-theme", t), theme);
      await new Promise((r) => setTimeout(r, 80));
      l12.push(await pl.evaluate((theme) => {
        const want = theme === "dark" ? { ok: "rgb(76, 195, 138)", look: "rgb(229, 164, 67)" } : { ok: "rgb(46, 158, 106)", look: "rgb(217, 138, 31)" };
        const heads = Array.from(document.querySelectorAll("#main th")).map((th) => th.textContent.trim());
        const col = (name) => ({ draft: 4, checks: 5, reaches: 6, published: 8 })[name];
        const rowOf = (name) => Array.from(document.querySelectorAll("#main tr")).find((r) => ((r.querySelector(".pn") || {}).textContent || "") === name);
        const dotIn = (td) => {
          const kids = Array.from(td.querySelectorAll("*")).filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.width < 12 && r.height > 0 && r.height < 12; });
          const pseudo = getComputedStyle(td, "::before");
          if (!kids.length) return pseudo.content && pseudo.content !== "none" && pseudo.content !== "normal" ? { pseudo: true } : null;
          const d = kids[0], dr = d.getBoundingClientRect(), cs = getComputedStyle(d);
          const range = document.createRange();
          const walk = document.createTreeWalker(td, NodeFilter.SHOW_TEXT);
          let textNode = null;
          while (!textNode && walk.nextNode()) if (walk.currentNode.textContent.trim()) textNode = walk.currentNode;
          if (!textNode) return { w: dr.width, h: dr.height, colour: cs.backgroundColor, noText: true };
          range.selectNodeContents(textNode);
          const tr = range.getClientRects()[0];
          return { w: Math.round(dr.width * 10) / 10, h: Math.round(dr.height * 10) / 10, round: parseFloat(cs.borderTopLeftRadius) >= dr.width / 2 - 0.5,
            colour: cs.backgroundColor, gap: Math.round((tr.left - dr.right) * 10) / 10,
            off: Math.round(((dr.top + dr.bottom) / 2 - (tr.top + tr.bottom) / 2) * 10) / 10, ink: getComputedStyle(d.closest(".st-cell") || td).color };
        };
        const ink = getComputedStyle(document.querySelector("#main")).color;
        const cell = (name, h) => { const tr = rowOf(name); return tr ? tr.children[col(h)] : null; };
        const harbourDraft = dotIn(cell("Harbour lamps", "draft") || document.body);
        const quayDraft = dotIn(cell("Quay ropes", "draft") || document.body);
        const quayChecks = dotIn(cell("Quay ropes", "checks") || document.body);
        const harbourChecks = dotIn(cell("Harbour lamps", "checks") || document.body);
        const others = ["reaches", "published"].map((h) => (Array.from(document.querySelectorAll("#main tr")).slice(1)
          .some((tr) => tr.children[col(h)] && dotIn(tr.children[col(h)])) ? "dot in " + h : "")).filter(Boolean);
        const shape = (d) => !!d && d.w === 7 && d.h === 7 && d.round && Math.abs(d.gap - 8) <= 0.6 && Math.abs(d.off) <= 1 && d.ink === ink;
        return { theme, heads, harbourDraft, quayDraft, quayChecks, harbourChecks, others,
          ok: shape(harbourDraft) && shape(quayDraft) && shape(quayChecks) && shape(harbourChecks)
            && harbourDraft.colour === want.ok && harbourChecks.colour === want.ok && quayDraft.colour === want.look && quayChecks.colour === want.look
            && !others.length };
      }, theme));
    }
    check(l12.every((x) => x.ok),
      "l12 in Polish, light and dark, Draft and Findings carry a 7 px round dot 8 px before their words and centred on the line, green for as published and all clear, amber for waiting, the words in ink; Reaches and Published carry none", l12);
    await pl.close();

  } finally {
    await browser.close();
  }
  process.stdout.write("#counts checks=" + checks + " failures=" + fails + " expected=21\n");
  process.exit(fails || checks !== 21 ? 1 : 0);
}

main().catch((err) => {
  process.stderr.write(String(err && err.stack || err) + "\n");
  process.exit(2);
});
