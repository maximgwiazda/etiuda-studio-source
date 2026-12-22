/* THE MENU'S LIST, THE ABOUT AND THE STATUS TEXT: node tests/studio-about.mjs [--keep].
 *
 * Agreed: S1, the Menu becomes a list; S2 for the Studio about screen, at least for
 * now, with the window size the same as in S3; F3 for the Studio footer. The design is the designer's sheet of
 * that day and the words are the copywriter's (the office draft), whose rows DRAFT below
 * copies, id for id, so that a word changed in either place without the other reddens 3a.
 *
 * The page runs on tests/page-stand-in.mjs over the real verbs of src/studio.mjs on a scratch project, as
 * tests/bulk-page.mjs does. Markup, state and files only.
 *
 *   1  the Menu's About row wears the version, the tour's row says where it would resume, a row shuts the list and does
 *      its act, and the button shuts what it opened (S1)
 *   2  the About is a page of Settings' About section, as the desk's is, with no window: every fact read rather than typed, the
 *      agreement a fold, the credit under it; no Tour and no Maintenance there
 *   3  every string the draft writes is painted where the draft puts it, in both languages
 *   4  the agreement's fold, opened, shows the agreement from a file the program ships, read once with no network, in the screen's
 *      language; pressed again it folds
 *   5  the status text (the status bar's successor, board 1081) says a save that landed as an event and a held or refused change as
 *      a problem, "draft saved" never while anything waits, and nothing while a save is on its way; a screen reader hears the two
 *      that need a person and not the traffic
 *   6  the engine the About names is the one every new draft is stamped with
 *
 * WHAT IT CANNOT SEE, said rather than implied: layout, the list's place under the button, focus and the arrow keys, the
 * click outside that shuts the list, the browser the maker's link opens, and how any of it looks, which is the vendor's eye.
 * A window leg for those is "argued after midnight" in the report that added this file, not run.
 *
 * Node only, no window, no Electron. Exit 0 when every check holds, 1 when any fails.
 */
import fs from "node:fs";
import path from "node:path";
import net from "node:net";
import http from "node:http";
import https from "node:https";
import dns from "node:dns";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import * as S from "../src/studio.mjs";
import { DRAFT_FILE } from "../src/publish.mjs";
import { clearScratch, dropScratch } from "./scratch.mjs";
import { loadPage } from "./page-stand-in.mjs";
import { dayWords } from "./date-words.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const SCRATCH = path.join(ROOT, "scratch", "studio-about");
const require = createRequire(import.meta.url);
const EXPECTED = 36;
/* PROVED BY MAKING IT FAIL: STUDIO_ABOUT_APP=<a copy of ui/app.js> reads that copy instead; the report of the build that
   added this file lists the copies planted and what each reddened. */
const APP = process.env.STUDIO_ABOUT_APP ? fs.readFileSync(path.resolve(process.env.STUDIO_ABOUT_APP), "utf8") : undefined;

let asserted = 0, failed = 0;
function check(cond, line) {
  asserted++;
  if (cond) process.stdout.write("  ok   " + line + "\n");
  else { failed++; process.stdout.write("  FAIL " + line + "\n"); }
}
const wire = (p) => Promise.resolve(p)
  .then(v => JSON.parse(JSON.stringify(Object.assign({ error: null }, v))))
  .catch(e => ({ error: e && e.message ? e.message : String(e), said: (e && e.said) || null, disk: !!(e && e.disk) }));
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const el = (attrs) => ({ getAttribute: (k) => (attrs[k] == null ? null : attrs[k]) });
const fn = (P, n) => typeof P[n] === "function";
/** Markup as a reader hears it: a line break is a new line, every other tag goes, entities are read back. */
const text = (h) => String(h || "").split("<br>").join("\n").replace(/<[^>]*>/g, "")
  .split("&quot;").join('"').split("&#39;").join("'").split("&lt;").join("<").split("&gt;").join(">")
  .split("&amp;").join("&");
const rowsOf = (h) => {
  const out = [];
  const re = /<button type="button" role="menuitem" class="mi" data-act="([^"]+)"[^>]*>(.*?)<\/button>/g;
  for (let m; (m = re.exec(String(h || "")));) out.push({ act: m[1], said: text(m[2]) });
  return out;
};
/** The About's rows as painted: label, value, note and the act of a button beside them. */
const aboutRows = (h) => {
  const out = [];
  const re = /<div class="kv ab-kv"><span class="k">([^<]*)<\/span><span class="ab-v"><span class="v">(.*?)<\/span>(?:<span class="n">(.*?)<\/span>)?<\/span>(?:<button[^>]*data-act="([^"]+)"[^>]*>(.*?)<\/button>)?<\/div>/g;
  for (let m; (m = re.exec(String(h || "")));) out.push({ k: text(m[1]), v: text(m[2]), n: text(m[3] || ""), act: m[4] || "", btn: text(m[5] || "") });
  return out;
};

/* THE COPYWRITER'S ROWS, as the draft writes them: [id, English, Polish]. A row whose words are data ({VERSION}, {PROJECT})
   or a brand is here too, so the list reads beside the draft line for line. */
const DRAFT = [
  ["M1", "Menu", "Menu"],
  ["M2", "Settings…", "Ustawienia…"],
  ["M3", "Show tour…", "Pokaż przewodnik…"],
  ["M3b", "Continue the tour ({N} of {OF})", "Wróć do przewodnika (krok {N} z {OF})"],
  ["M4", "About Etiuda Studio", "O Etiudzie Studio"],
  ["M5", "{VERSION}", "{VERSION}"],
  ["A1", "Etiuda Studio", "Etiuda Studio"],
  ["A2", "Version", "Wersja"],
  ["A3", "{VERSION}", "{VERSION}"],
  ["A4", "Released on {DATE}", "z {DATE}"],
  ["A5", "Publishes for", "Zgodność"],
  ["A6", "Etiuda Desk {ENGINE} and later", "Etiuda Desk od wersji {ENGINE}"],
  ["A7", "Every revision this Studio publishes opens on a desk running that version or a newer one.",
    "Każda wersja katalogu z tego Studia otworzy się na stanowisku z tą wersją Etiudy Desk lub nowszą."],
  ["A8", "Licence terms", "Warunki licencji"],
  ["A9", "Etiuda End-User Licence Agreement", "Umowa licencyjna Etiudy"],
  ["A10", "An organisation holds a subscription to Etiuda with Studio for each author it names. Publishing is open while the subscription is current, and the catalogs stay the organisation's own, to open, edit and export at any time.",
    "Organizacja ma subskrypcję Etiudy ze Studiem dla każdego ze swoich autorów. Publikowanie jest otwarte, dopóki subskrypcja jest aktualna, a własne katalogi można zawsze otwierać, edytować i eksportować."],
  ["A11", "Read the licence", "Przeczytaj umowę"],
  ["A12", "Source", "Kod źródłowy"],
  ["A13", "Etiuda Source-Available Licence 1.0", "Etiuda Source-Available Licence 1.0"],
  ["A14", "Governs the published source of Etiuda, on which Studio is built.",
    "Obejmuje opublikowany kod źródłowy Etiudy, na którym zbudowane jest Studio."],
  ["A15", "© 2026 Max Gwiazda. Etiuda is a trademark of Max Gwiazda.",
    "© 2026 Max Gwiazda. Etiuda jest znakiem towarowym Maksa Gwiazdy."],
  ["A15b", "Licensor: Stardust Maxim Gwiazda, NIP\u00a05242711262, Poland.",
    "Licencjodawca: Stardust Maxim Gwiazda, NIP\u00a05242711262, Polska."],
  ["A16", "Made by Stardust.", "Etiuda Studio. Tworzy je Stardust."],
  ["A17", "Close", "Zamknij"],
  ["A18", "About Etiuda Studio", "O Etiudzie Studio"],
  ["B1", "{PROJECT}", "{PROJECT}"],
  /* B3, B7 and B8 (the bar's "saving the draft…", its version line and its maker line) left with the bar, board 1081. */
  ["B2", "draft saved", "szkic zapisany"],
  ["B4", "changes waiting to be written to the folder", "zmiany czekają na zapis w folderze"],
  ["B5", "a change was not saved", "nie udało się zapisać zmiany"],
  ["B6", "Catalog folder: {FOLDER}", "Folder katalogu: {FOLDER}"],
];

const HOST = { version: "0.1.0", minEngine: S.MIN_ENGINE, tour: { offered: true }, langs: S.builtLangs() };

async function main(argv) {
  clearScratch(SCRATCH);
  const root = path.join(SCRATCH, "projects");
  fs.mkdirSync(root, { recursive: true });
  const made = await S.newProject(root, "About page", [{ code: "en" }, { code: "pl" }]);
  const dir = made.dir;
  const shelf = (await S.addTag(dir, "shelf", { en: "Delivery", pl: "Dostawa" })).tag.id;
  const cardId = (await S.addCard(dir, shelf, "Card A", "Parcels leave on Monday.")).card.id;

  /* The verbs the bar's saves reach answer through `mode`: "ok" lands, "disk" is the disk refusing, "no" is a refusal
     that is not the disk's, and "slow" waits for `release` before landing. */
  let mode = "ok", release = null;
  const said = { agreement: [] };
  const answer = (real) => {
    if (mode === "disk") return Promise.resolve({ error: "Could not write to the folder", said: null, disk: true });
    if (mode === "no") return Promise.resolve({ error: "that change is not one this card can take", said: null, disk: false });
    if (mode === "slow") return new Promise((r) => { release = () => r(wire(real())); });
    return wire(real());
  };
  const api = {
    saveCard: (d, i, p) => answer(() => S.saveCard(d, i, p)),
    saveFacts: (d, t) => answer(() => S.saveFacts(d, t)),
    cardHistory: (d, i) => wire(S.cardHistory(d, i)),
    findPlaces: (d) => wire(S.findPlaces(d, { q: "parcels" })),
    signing: () => Promise.resolve({ error: null, signing: { keyId: "", problem: null } }),
    agreement: (l) => { said.agreement.push(l); return wire({ text: S.agreementText(l) }); },
    maker: () => { said.maker = (said.maker || 0) + 1; },
  };
  const pageIn = (uiLang, host) => {
    const home = loadPage({ api, uiLang, source: APP });
    const P = home.page;
    P.S.host = Object.assign({}, HOST, host || {});
    return { home, P };
  };

  /* ---- 1. THE MENU'S LIST (S1) ------------------------------------------------------------------------------------- */
  {
    const { home, P } = pageIn("en");
    P.paint();
    await P.ACTS.menu(el({ "data-act": "menu" }));
    const list = home.node("#menuList");
    check(/<small class="mono">0\.1\.0<\/small>/.test(list.innerHTML) && !/>v0\.1\.0</.test(list.innerHTML),
      "1b the badge is the number alone, no v (M5)");
    check(home.node("#btnMenu").getAttribute("aria-label") === "Menu" && home.node("#btnMenu").getAttribute("aria-expanded") === "true",
      "1c the button keeps its name, Menu (M1), and says the list is open");
    P.S.host.tour = { offered: true, taken: false, at: 3 };
    P.paintMenu && P.paintMenu();
    const resumed = rowsOf(home.node("#menuList").innerHTML)[1] || {};
    /* the frame binds "of" to its number with a no-break space (ui/lang.js fill), read here as a space */
    const nb = String(resumed.said || "").split(String.fromCharCode(160)).join(" ");
    check(resumed.act === "tour-show" && /^Continue the tour \(4 of \d+\)$/.test(nb),
      "1d a tour stopped part-way: the second row says where it opens (M3b): " + JSON.stringify(resumed.said));
    P.S.host.tour = { offered: true };
    await P.ACTS.menu(el({ "data-act": "menu" }));
    check(P.S.menu === false && home.node("#menuList").hidden === true && home.node("#menuList").innerHTML === "",
      "1e CONTROL: the button pressed again shuts the list it opened");
    /* a row is pressed through the page's own door, run(), as a click would: run() is what shuts the list on any
       press but the Menu's own, so the list being shut afterwards is the claim (M1 of the read: the line removed) */
    await P.ACTS.menu(el({ "data-act": "menu" }));
    const opened = P.S.menu === true;
    const pressedAbout = fn(P, "run") && fn(P.ACTS, "about") && P.run(el({ "data-act": "about" })) === true;
    /* MOVED (About in Settings): the About is Settings' About section, no cover (was: P.S.cover === "about"). */
    check(opened && pressedAbout && !P.S.cover && P.S.screen === "settings" && P.S.sx.sec === "about" && P.S.menu === false,
      "1f the About row, pressed through run(), opens Settings at its About section and shuts the list: screen " + JSON.stringify(P.S.screen)
      + ", section " + JSON.stringify(P.S.sx.sec) + ", menu " + JSON.stringify(P.S.menu));
    P.S.sx.sec = "account";
    if (fn(P.ACTS, "settings")) await P.ACTS.settings();
    check(P.S.screen === "settings" && !P.S.cover,
      "1g the Settings row opens Settings, in its own tab since board 965: screen " + JSON.stringify(P.S.screen)
      + ", cover " + JSON.stringify(P.S.cover));
    const pl = pageIn("pl").P;
    pl.paint();
    await pl.ACTS.menu(el({ "data-act": "menu" }));
    const plRows = rowsOf(pl.menuHtml ? pl.menuHtml() : "");
    check(plRows.map(r => r.said).join("|") === "Ustawienia…|Pokaż przewodnik…|O Etiudzie Studio0.1.0|Zakończ Etiudę Studio",
      "1h in Polish: " + JSON.stringify(plRows.map(r => r.said)));
  }

  /* ---- 2. THE ABOUT, A PAGE OF SETTINGS' ABOUT SECTION ------------------------------------------------------------- */
  /* MOVED (About in Settings, as on the desk): the About was a cover with S2's rows at S3's width, opened from a door on the
     Settings tab's About page beside the Tour and Maintenance rows. It is now that page itself, with no window: the mark and the
     name, the version large with its lines beside it, Publishes for and Source, the agreement folded in place under the terms, and
     the credit. The Version, Licence terms, Read the licence and Close it carried are gone with the cover (3b). */
  let aboutEn = "", aboutPl = "", settingsEn = "", aboutDated = "", aboutDatedPl = "";
  const aboutOf = (P) => { P.S.sx.sec = "about"; P.S.sx.q = ""; return P.sxPageHtml ? P.sxPageHtml() : ""; };
  const verOf = (h) => ({ num: text((/<span class="ab-num">(.*?)<\/span>/.exec(h) || [])[1] || ""),
    cap: text((/<span class="ab-cap">(.*?)<\/span>/.exec(h) || [])[1] || "") });
  const creditOf = (h) => ((/<p class="ab-credit">(.*?)<\/p>/.exec(h) || [])[1] || "").split("<br>").map(text);
  {
    const { home, P } = pageIn("en");
    P.paint();
    aboutEn = aboutOf(P);
    const by = Object.fromEntries(aboutRows(aboutEn).map(r => [r.k, r]));
    const v = verOf(aboutEn);
    check(v.num === "0.1.0" && v.cap === "" && (by["Publishes for"] || {}).v === "Etiuda Desk " + S.MIN_ENGINE + " and later" && S.MIN_ENGINE === "2.0.0",
      "2b the version is the host's and the engine is src/studio.mjs's MIN_ENGINE (" + S.MIN_ENGINE + "); with no release day"
      + " in the host the line beside the version is left out, never filled from the clock");
    const fold = (/<details class="ab-acc"[^>]*><summary data-act="about-licence">(.*?)<\/summary>/.exec(aboutEn) || [])[1] || "";
    check(text((/<b>(.*?)<\/b>/.exec(fold) || [])[1] || "") === DRAFT.find(r => r[0] === "A9")[1]
          && text((/<small>(.*?)<\/small>/.exec(fold) || [])[1] || "") === DRAFT.find(r => r[0] === "A10")[1]
          && !/<details class="ab-acc" open/.test(aboutEn) && (by["Source"] || {}).v === "Etiuda Source-Available Licence 1.0",
      "2c the agreement is a fold, shut, titled with its name and the terms under it, and the source row names the source licence");
    const head = /^<div class="sx-row ab-page" data-row="about"><div class="ab-in"><div class="ab-top">(?:<svg[^>]*>.*?<\/svg>)?<span class="ab-name">Etiuda <span class="name-quiet">Studio<\/span><\/span><\/div>/
      .test((/<div class="sx-row ab-page"[\s\S]*$/.exec(aboutEn) || [""])[0]);
    const cr = creditOf(aboutEn);
    check(head && cr.join("\n") === "© 2026 Max Gwiazda. Etiuda is a trademark of Max Gwiazda.\n" + DRAFT.find(r => r[0] === "A15b")[1] + "\nMade by Stardust."
          && /<a href="https:\/\/stardustcore\.com" data-act="maker">Stardust<\/a>/.test(aboutEn) && !/cover-close/.test(aboutEn),
      "2d the head is the mark and the name, and the credit three lines under the page, the licensor second, Stardust the link; no Close: "
      + JSON.stringify(cr));
    /* The page's masks, standing and turning, sit in an svg of their own (board 441); the band's mark holds none and reaches
       url(#depth). The stand-in's band holds no markup, so the page's own is put there. Each copy (the About's head and the sign-in door, which takes the same standing copy) holds no mask and no id, and reaches the standing mask. */
    const page = fs.readFileSync(path.join(ROOT, "ui", "index.html"), "utf8");
    const bandMark = (/<svg class="mark"[^>]*>[\s\S]*?<\/svg>/.exec(page) || [""])[0];
    const shape = h => [(h.match(/<mask\b/g) || []).length, (h.match(/\bid="/g) || []).length, (/mask="url\(#([^)]+)\)"/.exec(h) || [])[1] || "", (h.match(/<path\b/g) || []).length];
    let copies = [];
    try {
      // the band caught mid-turn: its live path on the turn's mask, its standing markup kept as bandTurn keeps it
      home.node("#band .brand svg.mark").outerHTML = bandMark.replace('mask="url(#depth)"', 'mask="url(#depth-turn)"');
      P.__set("bandStanding", bandMark);
      const mh = P.__get("markHtml");
      const door = (/<span class="mk">([\s\S]*?)<\/span>/.exec(P.__get("doorHtml")()) || [])[1] || "";
      copies = [mh(), door].map(shape);
    } catch (e) { copies = [String(e)]; }
    check(!/<mask\b/.test(bandMark) && /<svg class="mark-masks"[^>]*>[\s\S]*?<mask id="depth"/.test(page) && copies.length === 2
          && copies.every(c => Array.isArray(c) && c[0] === 0 && c[1] === 0 && c[2] === "depth" && c[3] === 1),
      "2e the About's head and the door copy the standing mark (MOVED: the status bar, which copied it too, went) with no mask and no id, their path reaching url(#depth): " + JSON.stringify(copies));
    P.S.host.released = "2026-10-05";
    aboutDated = aboutOf(P);
    const plp = pageIn("pl", { released: "2026-10-05" }).P;
    plp.paint();
    aboutDatedPl = aboutOf(plp);
    check(verOf(aboutDated).cap === "Released on\u00a0" + dayWords("2026-10-05", false, true) && verOf(aboutDatedPl).cap === "z\u00a0" + dayWords("2026-10-05", true, true),
      "2g with the release day a packaged build carries, the line beside the version, in each language: "
      + JSON.stringify(verOf(aboutDated).cap) + " and " + JSON.stringify(verOf(aboutDatedPl).cap));
    const pp = pageIn("pl").P;
    pp.paint();
    aboutPl = aboutOf(pp);
    /* The credit's lines as painted, a <br> apart, in each language; the licensor's NIP held to its number by a no-break space. */
    const crEn = creditOf(aboutEn), crPl = creditOf(aboutPl), row = id => DRAFT.find(r => r[0] === id);
    check([[crEn, 1], [crPl, 2]].every(([c, i]) => c.length === 3 && c[0] === row("A15")[i] && c[1] === row("A15b")[i] && c[2] === row("A16")[i])
          && row("A15b").slice(1).every(w => w.indexOf("NIP" + String.fromCharCode(160) + "5242711262") > 0),
      "2h the credit is three lines in each language, copyright and trademark, the licensor, then the maker: " + JSON.stringify([crEn, crPl]));
    /* The Menu's About opens Settings at the About section; the section holds the page alone, no door to a window, no Tour and no
       Maintenance row. */
    P.S.host.released = undefined;
    if (fn(P.ACTS, "about")) P.ACTS.about();
    settingsEn = home.node("#main").innerHTML;
    const sec = settingsEn.replace(/<nav class="sx-nav"[\s\S]*?<\/nav>/, "");
    check(P.S.screen === "settings" && P.S.sx.sec === "about" && !P.S.cover && /class="ab-in"/.test(sec) && sec.indexOf("trademark") >= 0
          && !/data-act="about"|data-row="tour"|data-row="maintenance"|data-act="tour-show"|data-v="maintenance"/.test(sec),
      "2i the About opens Settings at its About section, which holds the About itself and no door to a window, no Tour and no"
      + " Maintenance: screen " + JSON.stringify(P.S.screen) + ", section " + JSON.stringify(P.S.sx.sec) + ", cover " + JSON.stringify(P.S.cover));
  }

  /* ---- 5. THE STATUS TEXT (F3; MOVED: it was the status bar, which went, board 1081) ------------------------------------
     The bar's left half is an event (a save that landed, with the folder) and a problem (held, or refused; kept until it is solved or
     put away); its right half is gone (the version and the maker are the About's, the offer is the Menu's row). "saving the draft…" is
     not said at all. What a screen reader hears is what it heard. Layout and time are tests/status-text.mjs's. */
  const states = {};
  let sbSaid = {};
  {
    const { home, P } = pageIn("en");
    const open = await wire(S.openProject(dir));
    Object.assign(P.S, { open, screen: "project", section: "cards", lang: "en" });
    P.paint();
    const ev = () => text(home.node("#sbEvent").innerHTML), evHtml = () => home.node("#sbEvent").innerHTML;
    const pr = () => text(home.node("#sbProblem").innerHTML), prHtml = () => home.node("#sbProblem").innerHTML;
    const said = () => home.node("#sbSaid").textContent;
    check(ev() === "" && pr() === "" && said() === "",
      "5a open, nothing waiting: nothing is said, the event is not a standing state");
    const page = fs.readFileSync(path.join(ROOT, "ui", "index.html"), "utf8");
    check(!/id="sbLeft"|id="sbRight"/.test(page) && /id="sbEvent" hidden>/.test(page) && !/id="sbEvent"[^>]*aria-live/.test(page) && /id="sbSaid" role="status" aria-live="polite"/.test(page)
          && /Etiuda Studio\s*0\.1\.0/.test(text(P.menuHtml())) && /data-act="maker">Stardust<\/a>/.test(aboutEn),
      "5b the bar's right half is gone: the version is the Menu's About row, the maker the About's credit with Stardust the link, and the lines are no live region"
      + " (B7, B8 left the table with it)");
    /* typed: inside the debounce, then on its way, then landed */
    if (fn(P, "queueSave")) P.queueSave(cardId, { body: { en: "Parcels leave on Tuesday." } });
    states.typed = ev();
    sbSaid.typed = said();
    mode = "slow";
    const going = fn(P, "flush") ? P.flush() : Promise.resolve();
    await sleep(5);
    states.going = ev();
    const goingState = P.saveState();
    sbSaid.going = said();
    if (release) release();
    await going;
    await sleep(5);
    states.landed = ev();
    states.saved = states.landed;
    check(states.typed === "" && states.going === "" && goingState === "saving" && /^About page · draft saved/.test(states.landed)
          && evHtml().indexOf('title="Catalog folder: ' + dir.split("&").join("&amp;") + '"') >= 0 && !/saving/.test(states.typed + states.going + states.landed),
      "5c typed, nothing is said inside the debounce or while the save is on its way (B3 is not carried); once it has landed the event is the project and"
      + " \"draft saved\" (B1, B2) with the folder named for a reader and as the tooltip (B6): " + JSON.stringify([states.typed, states.going, states.landed.slice(0, 40)]));
    /* the disk refuses: the change is held and sent again */
    mode = "disk";
    if (fn(P, "queueSave")) P.queueSave(cardId, { body: { en: "Parcels leave on Wednesday." } });
    if (fn(P, "flush")) await P.flush();
    states.held = pr();
    sbSaid.held = said();
    check(/^About page · changes waiting to be written to the folderTry again$/.test(states.held) && /data-act="stx-retry"/.test(prHtml()) && !/draft saved/.test(states.held)
          && sbSaid.held === "changes waiting to be written to the folder",
      "5d the disk refused: the problem \"changes waiting to be written to the folder\" (B4) with Try again, said once to a screen reader");
    mode = "ok";
    if (fn(P, "flush")) await P.flush();
    states.mended = ev();
    check(pr() === "" && /draft saved/.test(states.mended) && said() === "",
      "5e CONTROL: the held change sent again and landed, the problem goes, the save is the event and the reader's line empties");
    /* a refusal that is not the disk's: the change snapped back */
    mode = "no";
    if (fn(P, "queueSave")) P.queueSave(cardId, { body: { en: "Parcels leave on Friday." } });
    if (fn(P, "flush")) await P.flush();
    states.refused = pr();
    sbSaid.refused = said();
    const refusedHtml = prHtml();
    check(/^About page · a change was not savedClose$/.test(states.refused) && /data-act="stx-close"/.test(refusedHtml) && !/draft saved/.test(states.refused)
          && sbSaid.refused === "a change was not saved",
      "5f a change refused for another reason snapped back: the problem \"a change was not saved\" (B5) with Close, said once to a screen reader");
    mode = "ok";
    if (fn(P, "queueSave")) P.queueSave(cardId, { body: { en: "Parcels leave on Saturday." } });
    if (fn(P, "flush")) await P.flush();
    states.cleared = ev();
    check(pr() === "" && /draft saved/.test(states.cleared) && said() === "",
      "5g the next save that lands clears it, as a disk's sentence clears");
    /* the quick facts held by the disk are held, not merely typed */
    mode = "disk";
    if (fn(P, "queueFacts")) P.queueFacts("Poland: courier 18 zł.");
    if (fn(P, "flushFacts")) await P.flushFacts();
    states.factsHeld = pr();
    mode = "ok";
    if (fn(P, "flushFacts")) await P.flushFacts();
    states.factsLanded = ev();
    check(/changes waiting to be written to the folder/.test(states.factsHeld) && /draft saved/.test(states.factsLanded),
      "5h the quick facts the disk refused read as held (B4) and, sent again, as saved");
    check(sbSaid.typed === "" && sbSaid.going === "" && said() === "" && /draft saved/.test(states.factsLanded),
      "5i a screen reader is never told the traffic: \"draft saved\" is not said, and nothing is said while a save is on its way");
    /* Polish, every state */
    const plPage = pageIn("pl"), plb = plPage.P;
    const open2 = await wire(S.openProject(dir));
    Object.assign(plb.S, { open: open2, screen: "project", section: "cards", lang: "en" });
    const plStates = {};
    {
      plb.paint();
      const plEv = () => text(plPage.home.node("#sbEvent").innerHTML), plPr = () => text(plPage.home.node("#sbProblem").innerHTML);
      plb.queueSave(cardId, { body: { en: "Parcels leave on Sunday." } });
      await plb.flush();
      plStates.saved = plEv();
      plStates.folder = (/title="([^"]*)"/.exec(plPage.home.node("#sbEvent").innerHTML) || [])[1] || "";
      mode = "disk"; plb.queueSave(cardId, { body: { en: "Parcels leave on Monday." } }); await plb.flush(); plStates.held = plPr();
      mode = "ok"; await plb.flush();
      mode = "no"; plb.queueSave(cardId, { body: { en: "Parcels leave on Tuesday." } }); await plb.flush();
      plStates.refused = plPr();
      mode = "ok";
    }
    states.pl = plStates;
    check(/· szkic zapisany/.test(plStates.saved || "") && /· zmiany czekają na zapis w folderzeSpróbuj ponownie$/.test(plStates.held || "")
          && /· nie udało się zapisać zmianyZamknij$/.test(plStates.refused || "") && /^Folder katalogu: /.test(plStates.folder || ""),
      "5j in Polish, each state: "
      + JSON.stringify(Object.values(plStates).map(s => s.replace("About page · ", "").split("Folder projektu")[0])));
    P.S.screen = "projects"; P.S.open = null;
    P.paint();
    check(ev() === "" && pr() === "",
      "5k on Projects, with no project open, the text has nothing to say");
  }

  /* 3b: every row is painted where the draft puts it, in each language (rendered above and in section 5) */
  {
    const ep = pageIn("en").P, pp = pageIn("pl").P;
    ep.paint(); pp.paint();
    const mEn = ep.menuHtml ? ep.menuHtml() : "", mPl = pp.menuHtml ? pp.menuHtml() : "";
    const paintedEn = text([mEn, aboutEn, aboutDated, settingsEn].join("\n")) + "\n" + JSON.stringify(states)
      .split("\\n").join("\n") + "\n" + sbSaid.held + "\n" + sbSaid.refused;
    if (pp.S.sx) pp.S.sx.sec = "about";
    const paintedPl = text([mPl, aboutPl, aboutDatedPl, pp.settingsPageHtml ? pp.settingsPageHtml() : ""].join("\n")) + "\n"
      + JSON.stringify(states.pl || {});
    const fill = (s) => s.split("{N} of {OF}").join("4 of").split("krok {N} z {OF}").join("krok 4 z").split("{VERSION}").join("0.1.0")
      .split(" {DATE}").join("\u00a0" + dayWords("2026-10-05", false, true)).split("{ENGINE}").join(S.MIN_ENGINE).split("{FOLDER}").join("")
      .split("{PROJECT}").join("About page");
    const PAINTED_ELSEWHERE = new Set(["M1", "M3b", "B6"]);   /* the button's name (1c), the resumed row (1d), the folder (5a, 5j) */
    /* MOVED (About in Settings): the cover's Version, Licence terms, Read the licence and Close went with the cover (section 2). */
    ["A2", "A8", "A11", "A17"].forEach((id) => PAINTED_ELSEWHERE.add(id));
    const plFill = (s) => fill(s).split(dayWords("2026-10-05", false, true)).join(dayWords("2026-10-05", true, true));
    const missEn = DRAFT.filter(([id, e]) => !PAINTED_ELSEWHERE.has(id) && paintedEn.indexOf(fill(e).split(" (4 of")[0]) < 0);
    const missPl = DRAFT.filter(([id, , p]) => !PAINTED_ELSEWHERE.has(id) && paintedPl.indexOf(plFill(p)) < 0
      && !(id === "A4" && aboutDatedPl.indexOf("z\u00a0" + dayWords("2026-10-05", true, true)) >= 0));
    check(missEn.length === 0 && missPl.length === 0,
      "3b and each is painted on the Menu, the About, Settings' About page or the status text, in English and in Polish"
      + (missEn.length || missPl.length ? "; not found: EN " + missEn.map(r => r[0]).join(",") + " PL " + missPl.map(r => r[0]).join(",") : ""));
  }

  /* ---- 4. THE AGREEMENT, FROM THE PROGRAM'S OWN FILE, WITH NO NETWORK --------------------------------------------- */
  {
    const files = ["en", "pl"].map(l => fs.readFileSync(path.join(ROOT, "packaging", "license_" + l + ".txt"), "utf8").replace(/^\uFEFF/, ""));
    const builder = require(path.join(ROOT, "electron-builder.js"));
    const shipped = Array.isArray(builder.files) ? builder.files : [];
    check(shipped.indexOf("packaging/license_en.txt") >= 0 && shipped.indexOf("packaging/license_pl.txt") >= 0,
      "4a both agreements are in the program, on electron-builder.js's allowlist beside the installer's page");
    /* every way out of this process, trapped while the agreement is read; the control proves the trap is listening */
    const out = [];
    const keep = { connect: net.Socket.prototype.connect, http: http.request, https: https.request, lookup: dns.lookup, fetch: globalThis.fetch };
    net.Socket.prototype.connect = function () { out.push("net.connect"); throw new Error("no network here"); };
    http.request = () => { out.push("http.request"); throw new Error("no network here"); };
    https.request = () => { out.push("https.request"); throw new Error("no network here"); };
    dns.lookup = () => { out.push("dns.lookup"); throw new Error("no network here"); };
    globalThis.fetch = () => { out.push("fetch"); return Promise.reject(new Error("no network here")); };
    let texts = [], threw = "";
    try { texts = typeof S.agreementText === "function" ? ["en", "pl"].map(l => S.agreementText(l)) : []; }
    catch (e) { threw = String(e && e.message); }
    const during = out.length;
    try { await fetch("https://stardustcore.com/"); } catch (_) { /* the trap's own refusal */ }
    const control = out.length - during;
    Object.assign(net.Socket.prototype, { connect: keep.connect });
    http.request = keep.http; https.request = keep.https; dns.lookup = keep.lookup; globalThis.fetch = keep.fetch;
    check(texts.length === 2 && texts[0] === files[0] && texts[1] === files[1] && during === 0 && control === 1 && !threw,
      "4b src/studio.mjs reads each agreement as the file holds it, with " + during + " reach for a network (CONTROL: a fetch"
      + " made in the same trap was caught, " + control + ")" + (threw ? "; threw " + threw : ""));
    check(typeof S.agreementText === "function" && S.agreementText("../../x") === files[0] && S.agreementText(undefined) === files[0],
      "4c the page names a language and never a path: anything but pl reads the English");
    const main = fs.readFileSync(path.join(ROOT, "shell", "main.js"), "utf8");
    const pre = fs.readFileSync(path.join(ROOT, "shell", "preload.js"), "utf8");
    check(/^answer\("studio:agreement",/m.test(main) && /agreementText\(lang === "pl" \? "pl" : "en"\)/.test(main)
          && /agreement:\s*\(lang\)\s*=>\s*ipcRenderer\.invoke\("studio:agreement",\s*lang\)/.test(pre),
      "4d the shell answers it through its own door, the page's word narrowed to en or pl in the handler, and the preload passes that word through");
    for (const [lang, file] of [["en", files[0]], ["pl", files[1]]]) {
      const { P } = pageIn(lang);
      P.paint();
      if (fn(P.ACTS, "about")) P.ACTS.about();
      const reads = said.agreement.length;
      if (fn(P.ACTS, "about-licence")) await P.ACTS["about-licence"]();
      const page = P.sxPageHtml ? P.sxPageHtml() : "";
      const paras = file.split(/\n\s*\n/).map(p => p.replace(/\s+/g, " ").trim()).filter(Boolean);
      const legal = (/<div class="ab-legal">(.*?)<\/div>/.exec(page) || [])[1] || "";
      const shown = (legal.match(/<p>/g) || []).length;
      check(said.agreement.length === reads + 1 && said.agreement.slice(-1)[0] === lang && P.S.aboutLicOpen === true
            && /<details class="ab-acc" open>/.test(page) && shown === paras.length - 1 && text(legal).indexOf(paras[paras.length - 1]) >= 0
            && text(legal).indexOf(paras[0]) < 0,
        "4e " + lang + ": the agreement's fold, opened, shows the agreement in the screen's language in place, its "
        + shown + " paragraphs of the file's " + (paras.length - 1) + ", the title standing in the fold's heading");
      if (fn(P.ACTS, "about-licence")) await P.ACTS["about-licence"]();
      const shut = P.sxPageHtml ? P.sxPageHtml() : "";
      if (fn(P.ACTS, "about-licence")) await P.ACTS["about-licence"]();
      check(P.S.aboutLicOpen === true && said.agreement.length === reads + 1 && !/<details class="ab-acc" open>/.test(shut)
            && shut.indexOf('class="ab-legal"') < 0 && !P.S.cover,
        "4f " + lang + ": pressed again it folds, and opened again it is not read again");
    }
  }

  /* ---- 6. THE ENGINE THE ABOUT NAMES ------------------------------------------------------------------------------- */
  {
    const lits = [];
    for (const f of fs.readdirSync(path.join(ROOT, "src")).filter(n => /\.(mjs|cjs|js)$/.test(n))) {
      const src = fs.readFileSync(path.join(ROOT, "src", f), "utf8");
      for (const m of src.matchAll(/minEngine[ ]*[:=][ ]*"([^"]+)"/g)) lits.push(f + ":" + m[1]);
    }
    const main = fs.readFileSync(path.join(ROOT, "shell", "main.js"), "utf8");
    check(S.MIN_ENGINE === "2.0.0" && lits.length >= 2 && lits.every(x => x.endsWith(":" + S.MIN_ENGINE))
          && /minEngine: \(await studio\(\)\)\.MIN_ENGINE,/.test(main),
      "6a the host's minEngine is src/studio.mjs's MIN_ENGINE, and every engine src/ stamps by literal equals it: "
      + JSON.stringify(lits));
    const made2 = await S.newProject(root, "Stamped", [{ code: "en" }]);
    const draft = JSON.parse(fs.readFileSync(path.join(made2.dir, DRAFT_FILE), "utf8"));
    check(draft.minEngine === S.MIN_ENGINE, "6b and a new project's draft is stamped with it: " + JSON.stringify(draft.minEngine));
  }

  if (!argv.includes("--keep")) dropScratch(SCRATCH, "tests/studio-about.mjs");
  check(asserted === EXPECTED, "z  " + asserted + " checks ran, as this file expects (" + EXPECTED + ")");
  process.stdout.write("#counts checks=" + asserted + " failed=" + failed + "\n");
  process.exit(failed ? 1 : 0);
}

main(process.argv.slice(2)).catch((e) => { process.stdout.write("tests/studio-about.mjs  " + (e && e.stack || e) + "\n"); process.exit(2); });
