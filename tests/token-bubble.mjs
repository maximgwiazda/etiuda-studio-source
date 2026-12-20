/* A TOKEN EXPLAINS ITSELF: THE TOKEN BUBBLE IN A REPLY'S BOX, AND POLISH ONE-LETTER WORDS BOUND TO THE NEXT.
 *
 * gate-kind: node
 *
 *     node tests/token-bubble.mjs [--keep]
 *
 * The designer's sheet: a token in a reply's box opens a blue bubble under it after the pointer rests on it 400 ms, or on F1 with
 * the caret in or beside it; nothing in it is pressed and it never takes the focus; any key, a scroll, Escape or the pointer leaving
 * closes it, and typing or a caret move never opens it. Its lines: what the token fills, an example in the box's language (the
 * catalog's first scenario with the form, live words for the hour), and for the scenario pair the borrowing under a rule, the plain z
 * on a Polish box alone. And the designer's standing rule: in Polish a one-letter word is bound to the next with U+00A0 where a
 * bubble, a note or a field hint is drawn (ui/lang.js bind), English untouched.
 *
 *   tb1   the pointer resting on a token opens its bubble at 400 ms and not before
 *   tb2   F1 with the caret in a token, or beside it, opens it and takes the key; F1 with the caret away from any token does neither
 *   tb3   typing or a caret move never opens it: a key cancels a rest under way, an arrow onto a token opens nothing, a held button
 *         starts no rest
 *   tb4   a key, a scroll, Escape and the pointer leaving the token or the window each close it; Escape is taken for the bubble
 *         alone, before the window's own Escape
 *   tb5   it never takes the focus: the box keeps it, the bubble is a tooltip the box is described by, with nothing in it to press
 *   tb6   a plain token: its name, what it fills, the example for the designer's customer in the box's language, no rule; tb6c
 *         AGENT and INIT after For example:, GENDER's options after Its options:
 *   tb7   GREET is live: the greeting for the hour now, after "Now:", turning with the hour
 *   tb8   the scenario pair in English and Polish: the first scenario with the form, the frame, ze agreed, the borrowing under the
 *         rule, the plain z on a Polish box only
 *   tb8e  a catalog with no scenario: the designer's own after For example:, framed on English and Polish, none in another language
 *   tb8f  a catalog of nominatives alone: its own nominative for the nominative token, the designer's fixed pair for the instrumental
 *   tb17  a paint that draws the box again while the bubble stands takes the bubble's state with it
 *   tb14  the box's other bubble waits while the token's stands
 *   tb15  F1 is the registry's explainToken, in the designer's words, and the bubble asks the registry for it
 *   tb7c  DAYPART is the chip's own option for the hour now, after Now:, as the customer gets it, unbound
 *   tb9   bind: each of a, i, o, u, w, z and its capital after a space, a bracket or a quote; across a tag; tags, two-letter words
 *         and a letter inside a word untouched; text already bound unchanged; English untouched
 *   tb9f  what a field holds is left as typed
 *   tb10  the bubble's Polish lines come bound on a Polish page, and the English page's lines do not
 *   tb11  the margin's bubble, tb12 Studio's one-form note and tb13 a question hung as the blue bubble bind their Polish frames; a
 *         cover that is a dialog is left
 *   tb16  a name and a code filled into a bound frame keep their plain spaces
 *   tbz   every leg ran
 *
 * WHAT IT CANNOT SEE: the bubble's place, its look and the ring (layout); those are the owner's eye. Over the page stand-in
 * (tests/page-stand-in.mjs) with the pinned engine's fill() as the card window's preview uses it; where the pointer is is the one
 * stub (tkHitAt answers which token is under it), and the card a box belongs to (tkCardOf). TOKEN_BUBBLE_FROM=<a tree> reads that
 * tree's ui/app.js and ui/lang.js instead, which is how the legs were shown red on the tree before the bubble.
 *
 * PROVED BY MAKING IT FAIL, in a scratch copy (tests/plant-copy.mjs), the plants at the foot. ETIUDA_PLANTS=off skips them.
 * Every word in the fixtures is invented. Node only, no window, no network. Exit 0 when every check holds, 1 when any fails.
 */
import "./licensed-env.mjs";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { clearScratch, dropScratch } from "./scratch.mjs";
import { loadPage } from "./page-stand-in.mjs";
import { copyPlants } from "./plant-copy.mjs";
import { loadEngineText, dropEngineText } from "./engine-text.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const SELF = fileURLToPath(import.meta.url);
const SCRATCH = path.join(ROOT, "scratch", "token-bubble");
const EXPECTED = 54;
const PLANTS_OFF = process.env.ETIUDA_PLANTS === "off";
const FROM = process.env.TOKEN_BUBBLE_FROM ? path.resolve(process.env.TOKEN_BUBBLE_FROM) : null;
const sources = FROM ? { "ui/app.js": fs.readFileSync(path.join(FROM, "ui", "app.js"), "utf8"), "ui/lang.js": fs.readFileSync(path.join(FROM, "ui", "lang.js"), "utf8") } : undefined;

let asserted = 0, failed = 0, skipped = 0;
function check(cond, line) {
  asserted++;
  if (cond) process.stdout.write("  ok   " + line + "\n");
  else { failed++; process.stdout.write("  FAIL " + line + "\n"); }
}
function skip(line) { skipped++; process.stdout.write("  skip " + line + "\n"); }
const J = JSON.stringify;
const NB = " ";
const wire = (p) => Promise.resolve(p)
  .then((v) => JSON.parse(JSON.stringify(Object.assign({ error: null }, v))))
  .catch((e) => ({ error: e && e.message ? e.message : String(e) }));
const plain = (h) => String(h || "").replace(/<br>/g, "\n").replace(/<[^>]*>/g, "").split("&quot;").join('"').split("&#39;").join("'")
  .split("&lt;").join("<").split("&gt;").join(">").split("&amp;").join("&").trim();
/** The bubble's parts: its name, what it fills, the example as markup and as words, and the lines under the rule. */
function parts(html) {
  const h = String(html || "");
  const ex = (/<p class="tk-ex">([\s\S]*?)<\/p>/.exec(h) || [])[1] || "";
  const r = (/<div class="tk-r">([\s\S]*?)<\/div>/.exec(h) || [])[1] || "";
  const before = h.replace(/<p class="tk-ex">[\s\S]*?<\/p>/, "").replace(/<div class="tk-r">[\s\S]*?<\/div>/, "");
  return {
    name: plain((/<h4[^>]*>([\s\S]*?)<\/h4>/.exec(h) || [])[1] || ""),
    what: plain((/<\/h4><p>([\s\S]*?)<\/p>/.exec(before) || [])[1] || ""),
    ex, exSaid: plain(ex), bold: (ex.match(/<b>([\s\S]*?)<\/b>/g) || []).map(plain),
    rules: (r.match(/<p>([\s\S]*?)<\/p>/g) || []).map(plain),
  };
}

async function main(argv) {
  clearScratch(SCRATCH);
  const S = await import("../src/studio.mjs");
  const root = path.join(SCRATCH, "projects");
  fs.mkdirSync(root, { recursive: true });
  const made = await S.newProject(root, "Harbour", [{ code: "en", name: "English" }, { code: "pl", name: "Polish" }]);
  const dir = made.dir;
  const shelf = (await S.addTag(dir, "shelf", { en: "Moorings", pl: "Cumowanie" })).tag.id;
  /* The first scenario has an English nominative alone, so "the first with the form" skips it for the instrumental and takes it for
     the English nominative; the second has both forms in both languages. */
  const lost = await S.addTag(dir, "request", {}, { en: "a lost mooring line" });
  const berth = await S.addTag(dir, "request", { en: "changing your berth", pl: "zmianą miejsca cumowania" }, { en: "berth change", pl: "zmiana miejsca cumowania" });
  if (!lost.tag || !berth.tag) throw new Error("the fixture's scenarios were refused: " + J([lost.error || "", berth.error || ""]));
  const card = (await S.addCard(dir, shelf, "Berth", "x")).card.id;
  const BODY = { en: "{GREET}, {NAME_VOCATIVE}. We can help you with {SCENARIO_INSTRUMENTAL} today. Re: {SCENARIO_NOMINATIVE}.",
    pl: "{GREET}, {NAME_VOCATIVE}. Pomożemy z {SCENARIO_INSTRUMENTAL} jeszcze dziś. Sprawa: {SCENARIO_NOMINATIVE}." };
  await S.saveCard(dir, card, { body: BODY });
  /* A second catalog with no scenario at all, and a third language, for the designer's fixed scenario and its absence elsewhere. */
  const bare = await S.newProject(root, "Quay", [{ code: "en", name: "English" }, { code: "pl", name: "Polish" }, { code: "zq", name: "Zq" }]);
  const bareShelf = (await S.addTag(bare.dir, "shelf", { en: "Moorings", pl: "Cumowanie", zq: "Zq" })).tag.id;
  const bareCard = (await S.addCard(bare.dir, bareShelf, "Berth", "x")).card.id;
  await S.saveCard(bare.dir, bareCard, { body: { en: "Re {SCENARIO_INSTRUMENTAL}, {SCENARIO_NOMINATIVE}.", pl: "Dot. z {SCENARIO_INSTRUMENTAL}, {SCENARIO_NOMINATIVE}.",
    zq: "Zq {SCENARIO_INSTRUMENTAL}, {SCENARIO_NOMINATIVE}." } });

  /* A fourth catalog whose one scenario has an English nominative alone. */
  const nomOnly = await S.newProject(root, "Slip", [{ code: "en", name: "English" }]);
  const nomShelf = (await S.addTag(nomOnly.dir, "shelf", { en: "Moorings" })).tag.id;
  await S.addTag(nomOnly.dir, "request", {}, { en: "a drifting buoy" });
  const nomCard = (await S.addCard(nomOnly.dir, nomShelf, "Buoy", "x")).card.id;
  await S.saveCard(nomOnly.dir, nomCard, { body: { en: "Help with {SCENARIO_INSTRUMENTAL}. Re {SCENARIO_NOMINATIVE}." } });

  const ET = await loadEngineText();
  const CV2 = await import("data:text/javascript;base64," + Buffer.from(fs.readFileSync(path.join(ROOT, "engine", "pinned", "src", "modules", "catalog-v2.js"), "utf8")).toString("base64"));
  async function page(uiLang, at) {
    const h = loadPage({ uiLang, api: {}, sources });
    const P = h.page;
    const get = (n) => { try { return P.__get(n); } catch (e) { return undefined; } };
    try { P.__set("CV2", CV2); P.__set("TXT", { fill: ET.I.fill, greetTableOf: ET.G.greetTableOf, cardLang: ET.M.cardLang }); } catch (e) { /* red below */ }
    const o = await wire(S.openProject((at || {}).dir || dir));
    P.S.host = { tour: { offered: true }, langs: { builtIn: ["en", "pl"], endonyms: { en: "English", pl: "Polski" } } };
    P.S.screen = "projects"; P.S.tabs = [];
    P.landOn(Object.assign({}, o, { lint: o.lint || { errors: 0, warnings: 0, rows: [] }, awaiting: o.awaiting || [] }));
    P.S.section = "cards";
    const c = P.cardById((at || {}).card || card);
    const fn = (n) => (typeof get(n) === "function" ? get(n) : () => null);
    const tokIn = (l, name) => (fn("tkTokens")(c && c.body ? c.body[l] : "") || []).find((t) => t.name === name) || null;
    const html = (l, name) => { const t = tokIn(l, name); return t ? fn("tkHtml")(c, l, t) : ""; };
    /* a token written here, not in the card, for its bubble on this card */
    const htmlOf = (l, raw) => { const t = (fn("tkTokens")(raw) || [])[0]; return t ? fn("tkHtml")(c, l, t) : ""; };
    try { P.__set("tkNow", () => new Date(2026, 4, 12, 9, 5)); } catch (e) { /* red below */ }
    return { h, P, get, fn, c, tokIn, html, htmlOf };
  }

  /* ---- the controller, over the English page ------------------------------------------------------------------------------------ */
  const E = await page("en");
  const sb = E.h.sandbox, doc = E.h.doc;
  /* a clock of our own for the rest: the page's setTimeout read at the call, so swapping the sandbox's is enough */
  const clock = { t: 0, q: [], id: 0 };
  sb.setTimeout = (fn, ms) => { const id = ++clock.id; clock.q.push({ id, at: clock.t + (ms || 0), fn }); return id; };
  sb.clearTimeout = (id) => { clock.q = clock.q.filter((x) => x.id !== id); };
  const tick = (ms) => {
    const end = clock.t + ms;
    for (;;) {
      const due = clock.q.filter((x) => x.at <= end).sort((a, b) => a.at - b.at)[0];
      if (!due) break;
      clock.q = clock.q.filter((x) => x !== due);
      clock.t = due.at;
      due.fn();
    }
    clock.t = end;
  };
  const text = E.c ? E.c.body.en : "";
  const greetAt = text.indexOf("{GREET}"), scenAt = text.indexOf("{SCENARIO_INSTRUMENTAL}");
  /* The box: a field of a card window, its words the card's English body. */
  const inserts = [];
  const box = {
    value: text, selectionStart: 0, selectionEnd: 0, attrs: { "data-l": "en" }, isConnected: true,
    getAttribute(k) { return Object.prototype.hasOwnProperty.call(this.attrs, k) ? this.attrs[k] : null; },
    setAttribute(k, v) { this.attrs[k] = String(v); }, removeAttribute(k) { delete this.attrs[k]; },
    hasAttribute(k) { return Object.prototype.hasOwnProperty.call(this.attrs, k); },
    matches: (sel) => sel === "#eds .edw .mg-field>textarea", closest: () => null, focus() { doc.focused = this; },
    insertAdjacentHTML(pos, h) { inserts.push([pos, h]); }, parentNode: null, nextElementSibling: null,
  };
  const other = { matches: () => false, closest: () => null, getAttribute: () => null };
  /* where the pointer is: the token under it in the box, as the mirror's layout would answer */
  let under = null;
  try { E.P.__set("tkHitAt", (ta, x, y) => (ta === box && under ? E.fn("tkTokens")(box.value).find((t) => under >= t.at && under < t.end) || null : null)); } catch (e) { /* red below */ }
  try { E.P.__set("tkCardOf", (ta) => (ta === box ? E.c : null)); } catch (e) { /* red below */ }
  const tkNow = () => E.get("tk") || {};
  const open = () => !!tkNow().open;
  /** The page's own listeners of `type`, capture first, as a press reaches them; stopImmediatePropagation ends the walk. */
  function send(type, ev) {
    let stopped = false;
    const e = Object.assign({ defaultPrevented: false, ctrlKey: false, altKey: false, metaKey: false, shiftKey: false, buttons: 0, repeat: false,
      preventDefault() { this.defaultPrevented = true; }, stopPropagation() {}, stopImmediatePropagation() { stopped = true; this.stopped = true; } }, ev);
    for (const capture of [true, false]) {
      for (const x of doc.heard.filter((l) => l.type === type && l.capture === capture)) {
        if (stopped) break;
        try { x.fn(e); } catch (err) { /* another part of the page, reading a stand-in it cannot use */ }
      }
    }
    return e;
  }
  const move = (at, target) => { under = at; return send("mousemove", { target: target || box, clientX: 10, clientY: 10 }); };
  const key = (k, extra) => send("keydown", Object.assign({ key: k, code: /^F\d+$|^Escape$|^Arrow/.test(k) ? k : "Key" + k.toUpperCase(), target: box }, extra || {}));
  const reset = () => { const c = E.get("tkClose"); if (c) c(); clock.q = []; under = null; inserts.length = 0; doc.focused = box; };

  /* tb1: rest */
  reset();
  move(greetAt + 2);
  tick(399);
  const at399 = open();
  tick(1);
  const at400 = open(), html1 = (inserts[0] || [])[1] || "";
  check(!at399 && at400 && /class="bub mg-bub tk-bub"/.test(html1) && parts(html1).name === "GREET",
    "tb1 the pointer resting on a token opens its bubble at 400 ms and not before: " + J({ at399, at400, name: parts(html1).name }));

  /* tb2: F1 in, beside, away */
  reset();
  box.selectionStart = box.selectionEnd = scenAt + 5;
  const f1in = key("F1"), inOpen = open(), inName = parts((inserts[0] || [])[1]).name;
  reset();
  box.selectionStart = box.selectionEnd = scenAt + "{SCENARIO_INSTRUMENTAL}".length;
  const f1by = key("F1"), byOpen = open(), byName = parts((inserts[0] || [])[1]).name;
  reset();
  box.selectionStart = box.selectionEnd = text.indexOf("today") + 2;
  const f1away = key("F1"), awayOpen = open();
  check(inOpen && inName === "SCENARIO_INSTRUMENTAL" && f1in.defaultPrevented && byOpen && byName === "SCENARIO_INSTRUMENTAL" && f1by.defaultPrevented
      && !awayOpen && !f1away.defaultPrevented,
    "tb2 F1 with the caret in a token, or just after it, opens that token's bubble and takes the key; away from any token it does neither: "
    + J({ inOpen, inName, byOpen, byName, awayOpen, awayTaken: f1away.defaultPrevented }));

  /* tb3: typing and the caret never open it; the control, the same rest with no key, does */
  reset();
  move(greetAt + 1);
  tick(400);
  const restOpens = open();
  reset();
  move(greetAt + 1);
  tick(200);
  key("a");
  tick(400);
  const typedOpen = open();
  reset();
  box.selectionStart = box.selectionEnd = greetAt + 3;
  key("ArrowRight");
  tick(1000);
  const caretOpen = open();
  reset();
  under = greetAt;
  send("mousemove", { target: box, clientX: 10, clientY: 10, buttons: 1 });
  tick(1000);
  const heldOpen = open();
  check(restOpens && !typedOpen && !caretOpen && !heldOpen,
    "tb3 a key during a rest cancels it, an arrow onto a token opens nothing, and a pointer moving with a button held starts no rest: "
    + J({ restOpens, typedOpen, caretOpen, heldOpen }));

  /* tb4: what closes it */
  const opened = () => { reset(); box.selectionStart = box.selectionEnd = greetAt; key("F1"); return open(); };
  const was1 = opened(); key("x"); const byKey = !open();
  const was2 = opened(); const esc = key("Escape"); const byEsc = !open();
  const was3 = opened(); send("scroll", { target: other }); const byScroll = !open();
  const was4 = opened(); move(scenAt + 3); const byLeave = !open();
  const was5 = opened(); move(null, other); const byOff = !open();
  const was6 = opened(); send("mouseout", { target: box, relatedTarget: null }); const byWindow = !open();
  /* the bubble's Escape listener stands before the editors' stack's, whose short Escape closes the window */
  const heard = doc.heard.filter((l) => l.type === "keydown" && l.capture);
  const mine = heard.findIndex((l) => l.fn === E.get("tkKey")), stack = heard.findIndex((l) => /plant:edh-esc/.test(String(l.fn)));
  check(was1 && was2 && was3 && was4 && was5 && was6 && byKey && byEsc && byScroll && byLeave && byOff && byWindow
      && esc.defaultPrevented && esc.stopped && mine >= 0 && stack > mine,
    "tb4 a key, Escape, a scroll, the pointer moving onto another token or off the box, and the pointer leaving the window each close it;"
    + " Escape is taken for the bubble alone, its listener before the window's: "
    + J({ byKey, byEsc, byScroll, byLeave, byOff, byWindow, escTaken: !!esc.stopped, order: [mine, stack] }));

  /* tb5: never the focus */
  reset();
  doc.focused = box;
  move(greetAt + 1);
  tick(400);
  const html5 = (inserts[0] || [])[1] || "";
  check(open() && doc.activeElement === box && /role="tooltip"/.test(html5) && box.getAttribute("aria-describedby") === "tkBub" && /id="tkBub"/.test(html5)
      && !/tabindex|<button|<a |<input|<select|<textarea|data-act=/.test(html5),
    "tb5 it never takes the focus: the box keeps it and is described by the bubble, a tooltip with nothing in it to press: "
    + J({ focus: doc.activeElement === box, describedBy: box.getAttribute("aria-describedby"), tooltip: /role="tooltip"/.test(html5) }));
  const describedOpen = box.getAttribute("aria-describedby");
  reset();
  const describedAfter = box.getAttribute("aria-describedby");
  check(describedOpen === "tkBub" && describedAfter === null, "tb5b closed, the box is described by it no longer: " + J({ describedOpen, describedAfter }));

  /* ---- the lines -------------------------------------------------------------------------------------------------------------- */
  const PLp = await page("pl");
  /* tb6: a plain token */
  const n6en = parts(E.html("en", "NAME_VOCATIVE")), n6pl = parts(E.html("pl", "NAME_VOCATIVE")), n6PL = parts(PLp.html("pl", "NAME_VOCATIVE"));
  check(n6en.name === "NAME_VOCATIVE" && n6en.what === "The customer's name." && J(n6en.bold) === J(["Anna"])
      && n6en.exSaid === "For a customer named Anna Nowak:\nAnna" && !n6en.rules.length,
    "tb6 a plain token in an English box: its name, what it fills, the name for the designer's customer and no rule: " + J(n6en));
  check(n6pl.what === "The customer's name." && J(n6pl.bold) === J(["Anno"]) && n6PL.what === "Imię klienta." && J(n6PL.bold) === J(["Anno"])
      && n6PL.exSaid === "Gdy klientka nazywa się Anna Nowak:\nAnno",
    "tb6b in a Polish box the name in the vocative, the interface's own words in either interface: " + J({ en: n6pl, pl: n6PL }));
  /* INIT as the pinned engine's agent.js writes it for Ola: lower case, no stop */
  const a6 = parts(E.htmlOf("en", "{AGENT}")), i6 = parts(E.htmlOf("en", "{INIT}")), g6 = parts(E.htmlOf("en", "{GENDER:him|her|them}"));
  const a6PL = parts(PLp.htmlOf("pl", "{AGENT}")), g6PL = parts(PLp.htmlOf("pl", "{GENDER:pan|pani|}"));
  check(a6.exSaid === "For example:\nOla" && i6.exSaid === "For example:\no" && g6.exSaid === "Its options:\nhim · her · them" && J(g6.bold) === J(["him", "her", "them"])
      && a6PL.exSaid === "Na przykład:\nOla" && g6PL.exSaid === "Do wyboru:\npan · pani",
    "tb6c AGENT and INIT after For example:, GENDER's own options after Its options:, in the designer's words in either interface: "
    + J({ agent: a6.exSaid, init: i6.exSaid, gender: g6.exSaid, agentPl: a6PL.exSaid, genderPl: g6PL.exSaid }));

  /* tb7: GREET, live */
  const g9en = parts(E.html("en", "GREET")), g9pl = parts(E.html("pl", "GREET"));
  try { E.P.__set("tkNow", () => new Date(2026, 4, 12, 15, 30)); } catch (e) { /* red below */ }
  const g15en = parts(E.html("en", "GREET"));
  const g9PL = parts(PLp.html("pl", "GREET"));
  check(g9en.what === "The greeting for the time of day." && g9en.exSaid === "Now:\nGood morning" && J(g9en.bold) === J(["Good morning"]),
    "tb7 GREET at 09:05: the greeting for the hour now, after Now: " + J(g9en));
  check(g15en.exSaid === "Now:\nGood afternoon" && g9pl.exSaid === "Now:\nDzień dobry" && g9PL.exSaid === "Teraz:\nDzień dobry",
    "tb7b it turns with the hour (15:30, Good afternoon), and a Polish box says the Polish greeting, after Teraz: on a Polish page: "
    + J({ g15en: g15en.exSaid, g9pl: g9pl.exSaid, g9PL: g9PL.exSaid }));

  /* tb8: the scenario pair */
  const NO_INS = "A scenario with no instrumental puts its nominative here.", NO_NOM = "A scenario with no nominative puts its instrumental here.";
  const ZLINE = "Write a plain z before it in Polish; Etiuda turns it into ze where needed.";
  const i8en = parts(E.html("en", "SCENARIO_INSTRUMENTAL")), i8pl = parts(E.html("pl", "SCENARIO_INSTRUMENTAL"));
  const n8en = parts(E.html("en", "SCENARIO_NOMINATIVE")), n8pl = parts(E.html("pl", "SCENARIO_NOMINATIVE"));
  check(i8en.what === "The chosen scenario in the instrumental." && i8en.exSaid === "In this catalog, for example:\nhelp with changing your berth"
      && J(i8en.bold) === J(["changing your berth"]) && J(i8en.rules) === J([NO_INS]),
    "tb8 SCENARIO_INSTRUMENTAL in an English box: the first scenario with an instrumental, after help with, and the borrowing alone under the rule: " + J(i8en));
  check(i8pl.exSaid === "In this catalog, for example:\npomoc ze zmianą miejsca cumowania" && J(i8pl.bold) === J(["zmianą miejsca cumowania"])
      && J(i8pl.rules) === J([ZLINE, NO_INS]),
    "tb8b in a Polish box: pomoc ze, agreed by the engine, and the plain z above the borrowing: " + J(i8pl));
  check(n8en.what === "The chosen scenario in the nominative." && J(n8en.bold) === J(["a lost mooring line"]) && J(n8en.rules) === J([NO_NOM])
      && J(n8pl.bold) === J(["zmiana miejsca cumowania"]) && J(n8pl.rules) === J([NO_NOM]),
    "tb8c SCENARIO_NOMINATIVE: the first scenario with a nominative in the box's language (English, the first; Polish, the second), no frame, no z: "
    + J({ en: n8en, pl: n8pl }));
  const i8PL = parts(PLp.html("pl", "SCENARIO_INSTRUMENTAL")), i8PLen = parts(PLp.html("en", "SCENARIO_INSTRUMENTAL"));
  check(i8PL.what === "Wybrana sytuacja w" + NB + "narzędniku." && plain(i8PL.ex).startsWith("W" + NB + "tym katalogu na przykład:")
      && J(i8PL.rules) === J(["Wystarczy przed nią samo z: Etiuda sama zmieni je na ze, gdy trzeba.", "Sytuacja bez narzędnika wstawi tu swój mianownik."])
      && J(i8PLen.rules) === J(["Sytuacja bez narzędnika wstawi tu swój mianownik."]),
    "tb8d on a Polish page the same lines in the table's Polish, the z line on the Polish box and not on the English one: " + J({ pl: i8PL, en: i8PLen }));

  /* tb8e: a catalog with no scenario: the designer's own after For example:, framed on an English or Polish box, none in another */
  const Q = await page("en", { dir: bare.dir, card: bareCard }), QP = await page("pl", { dir: bare.dir, card: bareCard });
  const f8 = {
    enIns: parts(Q.html("en", "SCENARIO_INSTRUMENTAL")).exSaid, enNom: parts(Q.html("en", "SCENARIO_NOMINATIVE")).exSaid,
    plIns: parts(Q.html("pl", "SCENARIO_INSTRUMENTAL")).ex, plNom: parts(Q.html("pl", "SCENARIO_NOMINATIVE")).exSaid,
    zqIns: parts(Q.html("zq", "SCENARIO_INSTRUMENTAL")).ex, zqNom: parts(Q.html("zq", "SCENARIO_NOMINATIVE")).ex,
    plPage: parts(QP.html("pl", "SCENARIO_NOMINATIVE")).exSaid,
  };
  check(f8.enIns === "For example:\nhelp with booking a seat" && f8.enNom === "For example:\nseat booking"
      && f8.plIns === "For example:<br>pomoc z <b>rezerwacją miejsca</b>" && f8.plNom === "For example:\nrezerwacja miejsca"
      && f8.zqIns === "" && f8.zqNom === "" && f8.plPage === "Na przykład:\nrezerwacja miejsca",
    "tb8e with no scenario in the catalog, the designer's own after For example:, the frame on English and Polish, no example line in another language: " + J(f8));

  /* tb8f: a catalog whose one scenario has a nominative alone: the nominative token shows the catalog's own, the instrumental the
     designer's fixed pair, never the borrowed nominative */
  const N = await page("en", { dir: nomOnly.dir, card: nomCard });
  const f8f = { nom: parts(N.html("en", "SCENARIO_NOMINATIVE")).exSaid, ins: parts(N.html("en", "SCENARIO_INSTRUMENTAL")).exSaid };
  check(f8f.nom === "In this catalog, for example:\na drifting buoy" && f8f.ins === "For example:\nhelp with booking a seat",
    "tb8f a catalog of nominatives alone: its own nominative for the nominative, the designer's fixed pair for the instrumental: " + J(f8f));

  /* tb17: a paint that draws the box again while the bubble stands takes the bubble with it, and the state follows */
  reset();
  box.selectionStart = box.selectionEnd = greetAt;
  key("F1");
  const up17 = open();
  box.isConnected = false;
  try { E.fn("mgFloat")(); } catch (e) { /* the stand-in lays nothing out; the state is read below */ }
  const after17 = open();
  box.isConnected = true;
  reset();
  check(up17 && !after17, "tb17 a paint that draws the box again takes the bubble's state with it: " + J({ up17, after17 }));

  /* tb14: the box's other bubble waits while the token's stands */
  const fieldCls = [];
  box.parentNode = { classList: { add: (x) => fieldCls.push("+" + x), remove: (x) => fieldCls.push("-" + x) }, querySelector: () => null };
  reset();
  box.selectionStart = box.selectionEnd = greetAt;
  key("F1");
  const whileOpen = fieldCls.slice();
  key("x");
  box.parentNode = null;
  const css = fs.readFileSync(path.join(FROM || ROOT, "ui", "index.html"), "utf8");
  check(J(whileOpen) === J(["+tk-on"]) && J(fieldCls) === J(["+tk-on", "-tk-on"]) && /\.mg-field\.tk-on\+\.mg-slot>\.mg-bub\{visibility:hidden\}/.test(css),
    "tb14 while the token's bubble stands its box is marked, and the box's other bubble waits hidden until it closes: " + J(fieldCls));

  /* tb15: F1 is the registry's explainToken, in the designer's words, and the bubble asks the registry for it */
  const SK = E.h.sandbox.StudioKeys, entry = SK && SK.SHORTCUTS ? SK.SHORTCUTS.find((d) => d.id === "explainToken") : null;
  const regSrc = fs.readFileSync(path.join(FROM || ROOT, "ui", "keys.js"), "utf8");
  const regEntry = /id: "explainToken",[\s\S]*?label: "Explain a variable",\s*hint: "Show what the variable at the caret fills, with an example",\s*def: \{ code: "F1", key: "F1", ctrl: 0, alt: 0, shift: 0, meta: 0 \}/.test(regSrc);
  const asked = [];
  let f15 = false;
  if (SK && SK.matchKey) {
    const was = SK.matchKey;
    SK.matchKey = (e, id) => { asked.push(id); return was.call(SK, e, id); };
    reset(); box.selectionStart = box.selectionEnd = greetAt + 1; key("F1"); f15 = open();
    SK.matchKey = was;
  }
  const pl15 = [PLp.get("T") ? PLp.get("T")("Explain a variable") : "", PLp.get("T") ? PLp.get("T")("Show what the variable at the caret fills, with an example") : ""];
  check(regEntry && asked.indexOf("explainToken") >= 0 && f15 && J(pl15) === J(["Objaśnij zmienną", "Pokazuje, co wypełnia zmienna przy kursorze, wraz z przykładem"]),
    "tb15 F1 is the registry's explainToken in the designer's words, English and Polish, and the bubble's F1 asks the registry for it: "
    + J({ entry: !!entry, regEntry, asked: asked.indexOf("explainToken") >= 0, opened: f15, pl: pl15 }));
  reset();

  /* tb7c: DAYPART is live too, after Now: */
  try { E.P.__set("tkNow", () => new Date(2026, 4, 12, 9, 5)); } catch (e) { /* red below */ }
  const d9 = parts(E.htmlOf("en", "{DAYPART:by day|in the evening}"));
  try { E.P.__set("tkNow", () => new Date(2026, 4, 12, 21, 0)); } catch (e) { /* red below */ }
  const d21 = parts(E.htmlOf("en", "{DAYPART:by day|in the evening}")), d9PL = parts(PLp.htmlOf("pl", "{DAYPART:w dzień|wieczorem}"));
  check(d9.exSaid === "Now:\nby day" && d21.exSaid === "Now:\nin the evening" && d9PL.exSaid === "Teraz:\nw dzień",
    "tb7c DAYPART is the chip's own option for the hour now, after Now: or Teraz:, the option as the customer gets it, unbound: " + J({ d9: d9.exSaid, d21: d21.exSaid, pl: d9PL.exSaid }));

  /* tb9: the helper */
  const bind = (s, l) => { const T = E.h.sandbox.STUDIO_T; return T && typeof T.bind === "function" ? T.bind(s, l) : null; };
  const letters = ["a", "i", "o", "u", "w", "z"];
  const each = letters.concat(letters.map((x) => x.toUpperCase())).map((x) => [x, bind("To " + x + " domu.", "pl")]);
  check(each.every(([x, got]) => got === "To " + x + NB + "domu."), "tb9 each one-letter word and its capital is bound to the next word: " + J(each));
  const starts = [bind("w domu", "pl"), bind("(z kotem)", "pl"), bind("„i tak”", "pl"), bind("pomoc z <b>zmianą</b>", "pl"), bind("Teraz:<br>a potem", "pl")];
  check(J(starts) === J(["w" + NB + "domu", "(z" + NB + "kotem)", "„i" + NB + "tak”", "pomoc z" + NB + "<b>zmianą</b>", "Teraz:<br>a" + NB + "potem"]),
    "tb9b at the start, after a bracket or a quote, across a tag into bold, and after a line break: " + J(starts));
  const kept = ["<span class=\"a b\" title=\"w domu\">ma kota</span>", "ze mną", "pod z", "z\n\ndomu", "ok a"];
  const keptGot = kept.map((s) => bind(s, "pl"));
  check(J(keptGot) === J(kept), "tb9c a tag and its attributes, a two-letter word, a letter inside a word, one with no word after it, and a line break stay: " + J(keptGot));
  const once = bind("w domu i w pracy", "pl"), twice = bind(once, "pl");
  check(once === "w" + NB + "domu i" + NB + "w" + NB + "pracy" && twice === once, "tb9d already bound text comes back unchanged: " + J({ once, twice }));
  const en9 = bind("Write a plain z before it in Polish", "en"), enPage = bind("Write a plain z before it");
  check(en9 === "Write a plain z before it in Polish" && enPage === "Write a plain z before it", "tb9e English is untouched, named or spoken: " + J({ en9, enPage }));

  /* tb10: the bubble's lines come bound on a Polish page, and not on an English one */
  const pagePl = PLp.html("pl", "SCENARIO_INSTRUMENTAL"), pageEn = E.html("pl", "SCENARIO_INSTRUMENTAL");
  check(/w narzędniku/.test(pagePl) && /pomoc ze /.test(pagePl) && !/ /.test(parts(pageEn).what) && !/ /.test(parts(pageEn).rules.join("")),
    "tb10 a Polish page's bubble binds its Polish lines; an English page's English lines are untouched: "
    + J({ pl: parts(pagePl).what, en: parts(pageEn).what }));

  /* tb9f: what a field holds is the person's own words */
  const field9 = bind("<p>w domu</p><textarea>w domu</textarea><p>i tak</p>", "pl");
  check(field9 === "<p>w" + NB + "domu</p><textarea>w domu</textarea><p>i" + NB + "tak</p>", "tb9f a field's words are left as typed, the text either side bound: " + J(field9));

  /* tb11: the margin's live note, the main bubble of a reply's box */
  const lnBub = (Q) => { const f = Q.get("mlBubbleHtml"); return f ? String((/<p>([\s\S]*?)<\/p>/.exec(f({ f: { kind: "lang", l: "en", bl: "pl" }, at: 0, all: 1 }, 0)) || [])[1] || "") : ""; };
  const ln11pl = lnBub(PLp), ln11en = lnBub(E);
  check(/^<b>W\u00a0zakładce /.test(ln11pl) && ln11en.indexOf(NB) < 0 && /In that language, the reply still goes out as it was before this edit\./.test(ln11en),
    "tb11 the margin's bubble binds its Polish one-letter words on a Polish page and leaves the English page's as written: " + J({ pl: ln11pl, en: ln11en }));

  /* tb12: Studio's one-form note, a scenario with its Polish nominative alone */
  const note = (Q) => { const f = Q.get("tagWinFormNote"), h = Q.get("tagWinNoteHtml"); return f && h ? plain(h(f({ topic: () => "zmiana", text: () => "" }, "pl"), "pl", "")) : ""; };
  const n12pl = note(PLp), n12en = note(E);
  check(n12pl.indexOf("i" + NB + "po „z”") >= 0 && n12pl.indexOf("w" + NB + "złym") >= 0 && n12en.indexOf(NB) < 0 && /and after (?:"|&quot;)z(?:"|&quot;) it reads/.test(n12en),
    "tb12 the one-form note binds its Polish one-letter words, the English note as written: " + J({ pl: n12pl, en: n12en }));

  /* tb13: a question hung as the blue bubble (the cover painter's one point) binds its frame; a cover that is a dialog does not. tb16:
     the names and codes filled into the frame are never bound, so one copied from the bubble carries the spaces it was given. */
  const KEY13 = "{DIR} holds another catalog, {OTHER}, not {NAME}, so nothing was changed.", VALS13 = { DIR: "d", OTHER: "A 1234-XY", NAME: "Jan Z Nowak" };
  let c13hung = "", c13dialog = "";
  try {
    const T13 = PLp.get("T"), cover13 = () => "<p>" + T13(KEY13, VALS13) + "</p>";
    PLp.P.__set("vrDiscardCoverHtml", cover13);
    PLp.P.__set("upgradeCoverHtml", cover13);
    PLp.P.S.vr = Object.assign({}, PLp.P.S.vr, { askOpen: "X" });
    PLp.P.S.cover = "vr-discard"; PLp.get("paintCoverOnly")(); c13hung = PLp.h.node("#dlg").innerHTML;
    PLp.P.S.cover = "upgrade"; PLp.get("paintCoverOnly")(); c13dialog = PLp.h.node("#dlg").innerHTML;
    PLp.P.S.cover = null;
  } catch (e) { c13hung = c13hung || "threw: " + (e && e.message); }
  check(/^<p>W\u00a0folderze d jest inny katalog: .*, a\u00a0nie /.test(c13hung) && /^<p>W folderze d jest inny katalog: .*, a nie /.test(c13dialog),
    "tb13 a question hung as the blue bubble binds its Polish frame's one-letter words; a cover that is a dialog is left: " + J({ hung: c13hung, dialog: c13dialog }));
  const n16 = c13hung;
  check(n16.indexOf(": A 1234-XY, ") >= 0 && n16.indexOf("nie Jan Z Nowak,") >= 0,
    "tb16 a name with a one-letter initial and a code opening with a lone letter, filled into a bound frame, keep their plain spaces: " + J(n16));

  /* ---- plants -------------------------------------------------------------------------------------------------------------------- */
  copyPlants({
    root: ROOT, self: SELF, label: "token-bubble", onlyVar: "TOKEN_BUBBLE_ONLY", check, skip,
    plants: [
      { mark: "tk-rest", leg: "tb1", rel: "ui/app.js", line: "    tk.timer = setTimeout(() => { tk.timer = 0; const hit = tkHitAt(ta, x, y); if (hit) tkOpen(ta, hit); }, 0);" },
      { mark: "tk-f1-registry", leg: "tb15", rel: "ui/app.js", line: "    const f1 = bare;" },
      { mark: "tk-f1", leg: "tb2", rel: "ui/app.js", line: "      if (tok) { if (ev.preventDefault) ev.preventDefault(); return; }" },
      { mark: "tk-beside", leg: "tb2", rel: "ui/app.js", line: "  const tkAt = (text, pos) => tkTokens(text).find((x) => pos > x.at && pos < x.end) || null;" },
      { mark: "tk-typing", leg: "tb3", rel: "ui/app.js", line: "    void 0;" },
      { mark: "tk-key", leg: "tb4", rel: "ui/app.js", line: "    if (ev.key === \"Escape\") tkClose();" },
      { mark: "tk-leave", leg: "tb4", rel: "ui/app.js", line: "    if (tk.open && !ta) tkClose();" },
      { mark: "tk-scroll", leg: "tb4", rel: "ui/app.js", line: "  document.addEventListener(\"scroll\", () => {}, { capture: true, passive: true });" },
      { mark: "tk-live", leg: "tb7", rel: "ui/app.js", line: "      clock: set.ctx.clock," },
      { mark: "tk-first", leg: "tb8", rel: "ui/app.js", line: "      pax: \"Anna Nowak\", gender: \"f\", agent: \"Ola\", intents: intents()[0] ? [deskIntent(intents()[0], set.ctx.langs, S.open.draft)] : [] });" },
      { mark: "tk-z-pl", leg: "tb8", rel: "ui/app.js", line: "    if (name === \"SCENARIO_INSTRUMENTAL\") return [T(\"Write a plain z before it in Polish; Etiuda turns it into ze where needed.\")]" },
      { mark: "tk-fixed-scenario", leg: "tb8e", rel: "ui/app.js", line: "    if (false) {" },
      { mark: "tk-first-wins", leg: "tb14", rel: "ui/app.js", line: "    void 0;" },
      { mark: "pl-bind", leg: "tb9", rel: "ui/lang.js", line: "      void n;" },
      { mark: "pl-bind-margin", leg: "tb11", rel: "ui/app.js", line: "  function mlBubbleHtml(cur, rows) { return mlBubbleOf(cur, rows); }" },
      { mark: "pl-bind-note", leg: "tb12", rel: "ui/app.js", line: "  function tagWinFormNote(v, lang) { return tagWinFormNoteOf(v, lang); }" },
      { mark: "pl-bind-cover", leg: "tb13", rel: "ui/app.js", line: "    const dlgHtml = draw();" },
      { mark: "pl-bind-frame", leg: "tb10", rel: "ui/lang.js", line: "        const frame = s2;" },
      { mark: "pl-bind-values", leg: "tb16", rel: "ui/lang.js", line: "        return binding ? bindShort(fill(frame, v2)) : fill(frame, v2);" },
      { mark: "tk-redraw", leg: "tb17", rel: "ui/app.js", line: "  function tkGone() {}" },
    ],
  });

  check(asserted + skipped + 1 === EXPECTED,
    "tbz every leg ran: " + (asserted + skipped + 1) + " of " + EXPECTED + (skipped ? ", " + skipped + " skipped" : ""));
  process.stdout.write("token-bubble: " + asserted + " assertion(s), " + skipped + " skipped, " + failed + " failure(s)" + (PLANTS_OFF ? " (ETIUDA_PLANTS=off)" : "") + "\n");
  process.stdout.write("#counts checks=" + asserted + " skipped=" + skipped + " failed=" + failed + " expected=" + EXPECTED + "\n");
  dropEngineText(ET);
  if (!argv.includes("--keep")) dropScratch(SCRATCH, "token-bubble");
  process.exit(failed ? 1 : 0);
}

main(process.argv.slice(2)).catch((e) => {
  process.stdout.write("  FAIL tests/token-bubble.mjs threw: " + (e && e.stack || e) + "\n");
  process.stdout.write("#counts checks=" + asserted + " skipped=" + skipped + " failed=" + (failed + 1) + " expected=" + EXPECTED + "\n");
  process.exit(1);
});
