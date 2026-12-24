/* ui/app.js run on a stand-in DOM for the legs that have no window (board 834, C07): import { loadPage }. It evaluates a copy of
 * the file with the cards table's DOM building swapped and boot() replaced by a hook; it reads markup and state, never layout,
 * focus or events, and fails loudly where either of its two anchors in the source moves. Every script ui/index.html loads runs
 * in its order (tests/ui-code.mjs); `source` stands in for ui/app.js, and `sources`, or a `source` that is an object, for any
 * script by its tree path. */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
import { uiScripts, UI_HEAD } from "./ui-code.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");

const TABLE_FROM = "  function cardsTable(list, x) {";
const BOOT_FROM = "  boot();\n})();";

/** An element that records. Unknown methods are no-ops and unknown properties are undefined. */
function element(sel, doc) {
  const el = {
    __sel: sel, ownerDocument: doc, _html: "", attrs: {}, children: [], hidden: false, isConnected: false,
    parentNode: null, nextSibling: null, previousSibling: null, firstChild: null, style: {},
    dataset: {}, className: "", textContent: "", value: "", checked: false,
    classList: { add() {}, remove() {}, toggle() {}, contains() { return false; } },
    setAttribute(k, v) { this.attrs[k] = String(v); },
    getAttribute(k) { return Object.prototype.hasOwnProperty.call(this.attrs, k) ? this.attrs[k] : null; },
    removeAttribute(k) { delete this.attrs[k]; },
    hasAttribute(k) { return Object.prototype.hasOwnProperty.call(this.attrs, k); },
    addEventListener() {}, removeEventListener() {}, focus() {}, blur() {},
    /* children are kept in order, so a page patched in place reads back as it was built */
    appendChild(c) { return this.insertBefore(c, null); },
    insertBefore(c, ref) { if (c.remove) c.remove(); const i = ref ? this.children.indexOf(ref) : -1; this.children.splice(i < 0 ? this.children.length : i, 0, c); c.parentNode = this; return c; },
    remove() { const p = this.parentNode, i = p && p.children ? p.children.indexOf(this) : -1; if (i >= 0) p.children.splice(i, 1); this.parentNode = null; },
    insertAdjacentHTML(pos, h) { (this.inserts = this.inserts || []).push([pos, h]); this._html = pos === "afterbegin" ? h + this._html : this._html + h; },
    after() {},
    querySelector(sel) { return element(sel, doc); }, querySelectorAll() { return []; },
    closest() { return null; }, matches() { return false; }, contains() { return false; },
    getBoundingClientRect() { return { top: 0, left: 0, right: 0, bottom: 0, width: 0, height: 0 }; },
    scrollIntoView() {},
    get innerHTML() { return this._html; },
    set innerHTML(v) { this._html = String(v); },
    get outerHTML() { return this._html; },
    set outerHTML(v) { this._html = String(v); },
  };
  return el;
}

/* The closure's own names a leg may ask for. A name the source does not have is simply absent, which is
   what lets the same hook read the tree before a change as well as after it. */
const NAMES = ["S", "ACTS", "T", "C", "rowHtml", "viewBar", "editorHtml", "cardActs", "retBox", "histHtml",
  "histRow", "histFor", "histPaint", "paintUndo", "paintCards", "paintArchive",
  "paintRail", "paint", "paintMain", "tookCard", "inView", "errText", "noteText", "saidText", "cardById", "flush",
  "queueSave", "unUndo", "retChip", "tableHtml",
  /* bulk upkeep (board 834, step 10, C09) */
  "tickCell", "tickFrom", "visibleCards", "paintBulk", "bulkSaid", "tookBulk", "findCounts", "findSaid", "findStrip", "findTable",
  "findBodyPaint", "paintFind", "sheetPane", "sheetTable", "headHtml",
  /* the review queue's desk rows (board 834, step 8) */
  "rvOpened", "rvState", "paintProposalList",
  /* the tabs as the open projects, and the edits a tab's leaving sends first */
  "landOn", "openDir", "closeTab", "tabKey", "restoreTabs", "keepTabs", "paintTabs",
  "queueTagSave", "queueProjectSave", "queueFacts",
  "projectNameKey", "projectNameLeave", "commitProjectName", "cancelProjectName",
  /* the Desks screen and its cover (board 834, the sealed team) */
  "paintDesks", "desksLoad", "teamMoved", "teamCoverHtml", "paintCoverOnly", "confirmKey",
  /* saved data a newer Studio wrote, said at boot (updates 2, tests/team-desks.mjs) */
  "savedNewerAsk",
  /* an unfinished reset said at the start (tests/reset-studio.mjs rs14) */
  "resetUnfinishedAsk",
  /* the signing key, its backup disc and Review's ring (K4 to K8, G1; tests/studio-key.mjs) */
  "keyHtml", "signingRowHtml", "keyCoverHtml", "keyLinesHtml", "paintDiscs", "ringDisc",
  "licenceChanged", "settingsPageHtml", "sxPageHtml",
  /* the commitment mark and the cards that follow (board 814, step 11, S3b) */
  "stampHtml", "nextHtml", "nextFound", "nextFoundHtml", "nextKey", "nextMove", "setNext", "tookLinks", "markOf",
  "likelyFor", "edHead",
  /* the card window's Advanced, its preview bubble and its findings marked in place (the card window's sheet) */
  "layoutHtml", "ceSeeHtml", "ckPlaces", "ckPaint", "ckBubbleHtml",
  /* assigned intents as chips and search picker (board 960) */
  "intentHtml", "intentRowsHtml", "intentAdd", "intentRemove", "focusFinding",
  /* the team's candidates in the editor and titles in the shown language (S3c carves) */
  "teamHtml", "teamRead", "titleShown",
  /* (the unconnected Overview map's noneHtml, noneGeom, noneLay, fitNone, famGuess and famFit went with the map, board 994) */
  /* the diagram of next replies: what the rail and the statistics read of it */
  "nextStarts", "nextTeam", "paintNext",
  "ruleSaid",
  /* the Menu's list, the About and the status bar (2026-10-06, tests/studio-about.mjs) */
  "run", "menuHtml", "paintMenu", "menuShow", "saveState",
  "statusLeftHtml", "statusRightHtml", "paintStatus", "flushFacts",
  /* the maximise button and the tour as the desk's (tests/follow-desk.mjs) */
  "winMaxSay",
  /* the Variables page and a card using variables (board 845, tests/variables-page.mjs) */
  "paintVariables", "vrInput", "vrValue", "vrFacts", "vrWordsOf", "vrWordsHtml", "vrInsHtml", "vrInsTake",
  "leaveWindow", "vrCat", "vrTest", "vrNameSaid", "VR_OWN", "VR_TEST",
  /* a window kept as a still, and the travel to its card that replaced the places (board 862, tests/places.mjs) */
  "faceOf", "faceBlank", "travelOut", "travelIn", "travelStop",
  /* a file dropped on the window (board 862, tests/import-page.mjs) */
  "dropTake", "veilShow", "dropOpen",
  /* an edit read as one (board 862; the rows one at a time went with board 1016 item 7, tests/triage.mjs) */
  "editHtml",
  /* review in place (board 862, tests/review-in-place.mjs) */
  "rvRow", "rvAsideHtml", "inboxBase", "inboxTook", "arriveShow", "arriveHide",
  /* the statistics page (board 862, tests/stats-words.mjs), tests/stats-person.mjs */
  "paintStats", "statsLoad", "monthRows", "statsPaths",
  "spanBandKey", "spanBandRelease", "statsSpanBand",
  /* The designer's vision ideas (board 862, tests/vision-gamma.mjs) */
  "paintChrome", "touchRow",
  "mgNext", "mgSlot", "mgField", "mgMirror", "mgPaint",
  "onTicked", "trayChip", "chgLine", "chgUndo",
  /* F8 under the places overlay (the night merge of vision-alpha and vision-gamma) */
  "mgKey",
  /* the object menus, the rename in place and a project to the Recycle Bin (board 901, tests/object-menus.mjs) */
  "CTX_KINDS", "ctxItems", "ctxOpen", "ctxShow", "ctxMouse", "ctxKey", "objectKey", "ctxCopy", "ctxReveal",
  "nameStart", "nameEnd", "nameText", "cardNameKey", "cardNameLeave",
  "projectRemove", "removeCommit", "listedProjects", "paintProjects", "paintUndo", "paintTeams",
  /* the licence cover (board 936, S6, tests/licence-page.mjs) */
  "licenceCoverHtml", "licenceTook", "licenceSaid", "paintCover",
  /* where a team on the relay stands (board 935, G2 on Studio's side, tests/relay-studio.mjs g2s legs) */
  "lapseSaid", "relayLapseAsk", "relayLapseCoverHtml", "relayLapseSeen",
  /* a catalog named by its rev and its dated edition (board 902, tests/rev-dated.mjs) */
  "rvFacts", "paintAudit", "paintProjectSettings",
  /* what the import mapping will make, said as it is chosen (tests/number-bound.mjs) */
  "wizMakes",
  /* the published file name's edit in Settings (board 960, item 4, tests/open-tabs.mjs ot10) */
  "fileNameKey", "fileNameTyping",
  /* the screen tabs and Settings in one (board 965, S1, tests/screen-tabs.mjs) */
  "settingsPageHtml", "sxPageHtml", "screenOpen", "screenClose", "bandTabs",
  /* the keyboard shortcuts registry (board 965, S4, tests/keyboard-shortcuts.mjs) */
  "StudioKeys",
  /* two findings of the mended window legs (tests/windowleg-finds.mjs) */
  "stkCardHtml", "sxKeysRows",
  /* the intent and category windows' bodies (tests/tag-window.mjs) */
  "tagWinParts", "tagWinNew", "tagWinOpen", "tagWinLang", "tagWinSaveWord", "tagWinPaint", "tagWinSays", "tagWinDirtySecs", "ceSaysOf", "tagWinCreate", "tagCoverHtml", "winLangTabs", "TAG_HINT"];

export function loadPage({ api, uiLang, source, sources, vars } = {}) {
  const scripts = uiScripts(ROOT);
  const given = Object.assign({}, sources || {});
  if (source != null && typeof source === "object") Object.assign(given, source);
  else if (source != null) given[UI_HEAD] = source;
  for (const rel of Object.keys(given)) if (scripts.indexOf(rel) < 0) throw new Error("page stand-in: " + rel + " is not a script ui/index.html loads");
  const texts = new Map(scripts.map((rel) => [rel, given[rel] != null ? given[rel] : fs.readFileSync(path.join(ROOT, rel), "utf8")]));
  const tableIn = scripts.filter((rel) => texts.get(rel).indexOf(TABLE_FROM) >= 0);
  if (tableIn.length !== 1 || texts.get(tableIn[0]).split(TABLE_FROM).length !== 2) throw new Error("page stand-in: the cards table's builder has moved");
  let app = texts.get(UI_HEAD);
  if (!app.endsWith(BOOT_FROM + "\n") && !app.endsWith(BOOT_FROM))
    throw new Error("page stand-in: the closing boot() has moved");
  texts.set(tableIn[0], texts.get(tableIn[0]).replace(TABLE_FROM, () => `  function cardsTable(list, x) {
    const t = document.createElement("table");
    t.__rows = list.map((c) => rowHtml(c, x));
    (window.__tables = window.__tables || []).push(t);
    return t;
  }
  function cardsTableReal(list, x) {`));
  app = texts.get(UI_HEAD);
  app = app.slice(0, app.lastIndexOf(BOOT_FROM)) + `  window.__page = {};
  ${JSON.stringify(NAMES)}.forEach((n) => { try { window.__page[n] = eval(n); } catch (e) { /* absent in this source */ } });
  window.__page.__set = (n, v) => { eval(n + " = v"); };
  window.__page.__get = (n) => eval(n);
})();
`;

  const nodes = new Map();
  const doc = {
    body: element("body"), documentElement: element("html"),
    /* no layout here, so no ground of next replies: a page opened there draws nothing (tests/paths-map.mjs draws it) */
    querySelector(sel) { if (sel === "#nrWorld" || (doc.absent && doc.absent.has(sel))) return null; if (!nodes.has(sel)) nodes.set(sel, element(sel, doc)); return nodes.get(sel); },
    querySelectorAll() { return []; },
    createElement(tag) { const e = element(tag, doc); e.tagName = tag.toUpperCase(); return e; },
    /* What the page puts on the document is kept, so a leg can dispatch to it, in capture order where the page asked for
       capture; `focused` stands in for the focus. */
    heard: [], focused: null,
    addEventListener(type, fn, opt) { doc.heard.push({ type, fn, capture: opt === true || !!(opt && opt.capture) }); }, removeEventListener() {},
    get activeElement() { return doc.focused || doc.body; },
  };
  const calls = [];
  /* The window's own listeners are kept too (a leg can call the close, beforeunload), as the document's are. */
  const heardWindow = [];
  const sandbox = {
    document: doc, console, setTimeout, clearTimeout, setInterval() { return 0; }, clearInterval() {},
    /* The stack's answers rest on a clock (STK.flight); an import into a project ends at the stack since board 1016 item 7. */
    performance: { now: () => Date.now() }, queueMicrotask,
    CSS: { escape: (s) => String(s) },
    heardWindow, addEventListener(type, fn) { heardWindow.push({ type, fn }); }, removeEventListener() {},
    matchMedia: () => ({ matches: false, addEventListener() {} }),
    getComputedStyle: () => ({ getPropertyValue: () => "" }),
    requestAnimationFrame: (f) => setTimeout(f, 0),
    innerWidth: 1280, innerHeight: 880, NodeFilter: {},
    ResizeObserver: class { observe() {} disconnect() {} },
    IntersectionObserver: class { observe() {} disconnect() {} },
    MutationObserver: class { observe() {} disconnect() {} takeRecords() { return []; } },
    STUDIO: api || null,
    STUDIO_VARS: vars || null,
  };
  sandbox.window = sandbox;
  sandbox.self = sandbox;
  vm.createContext(sandbox);
  /* The engine's editor panel is a module the page imports at boot; here it is read off the pinned file and handed over the same way. */
  const panel = fs.readFileSync(path.join(ROOT, "engine", "pinned", "src", "modules", "ed-panel.js"), "utf8");
  const cut = panel.lastIndexOf("export {"), names = panel.slice(cut + 8, panel.indexOf("}", cut));
  vm.runInContext("window.ED_PANEL = (() => {\n" + panel.slice(0, cut) + "\nreturn {" + names + "};\n})();", sandbox, { filename: "ed-panel.js" });
  for (const rel of scripts) {
    if (rel !== UI_HEAD) { vm.runInContext(texts.get(rel), sandbox, { filename: path.posix.basename(rel) }); continue; }
    if (uiLang) sandbox.STUDIO_T.force(uiLang);
    vm.runInContext(app, sandbox, { filename: "ui/app.js (stand-in copy)" });
  }
  return { page: sandbox.__page, doc, node: (sel) => doc.querySelector(sel), calls, sandbox };
}

/** The pinned engine's variables and Polish names as the page loads them, for loadPage's `vars`: ES modules evaluated here, since this package
 *  is CommonJS. */
export function engineVars() {
  const at = (f) => path.join(ROOT, "engine", "pinned", "src", "modules", f);
  const mod = (f, names) => new Function(fs.readFileSync(at(f), "utf8").replace(/\nexport \{[\s\S]*$/, "\n") + "\nreturn {" + names.join(",") + "};")();
  const names = (/\nexport \{([\s\S]*)\};?\s*$/.exec(fs.readFileSync(at("variables.js"), "utf8")) || [, ""])[1].split(",").map((x) => x.trim()).filter(Boolean);
  return Object.assign(mod("variables.js", names), mod("polish.js", ["plVocative", "plGenitive", "plFirstName", "zForm"]));
}

/** What the rail reads of a catalog, where a leg's own S.open leaves it out. */
const railed = (P) => { P.S.open = Object.assign({ counts: {}, lint: { errors: 0, warnings: 0, rows: [] }, editions: [] }, P.S.open); };

/** The publish window over `plan`, on a page whose S.open is a catalog, with no press and nothing read: its state, its markup whole and by
 *  section ("changes", "note", "checks", "team"), and its foot. Called again it draws the same window over the plan given; called with none, the
 *  window as the page has it. */
export function publishWindow(P, plan, desks) {
  const X = P.__get("CORE"), keyOf = () => P.__get("edKeyOf")("publish", "publish");
  if (!X.pbWin()) {
    const paint = P.__get("paint");
    P.__set("paint", () => {}); /* the page behind the window is not drawn: a leg's catalog need hold no more than the window reads */
    try { P.__get("edOpenTag")({ kind: "publish", id: "publish", dir: P.S.open.dir, sec: "changes", all: {}, n: 0, err: "", miss: "", roll: null, plan, desks: null, seen: null, shownAt: 0 }); }
    finally { P.__set("paint", paint); }
  }
  const w = Object.assign(X.pbWin(), plan && { plan: Object.assign({ name: "", fileName: "", rev: 0, next: 1, langs: [], awaiting: [], lint: { errors: 0, warnings: 0, rows: [] }, teams: [], others: [], strip: { groups: [] }, signing: {} }, plan), desks: desks || null });
  const html = String(X.pbHtml(keyOf(), w)), foot = html.indexOf('class="foot');
  return { w, html, foot: html.slice(foot), says: X.pbSays(w),
    sec: (name) => { const i = html.indexOf('data-page="' + name + '"'), j = html.indexOf('data-page="', i + 12); return html.slice(html.indexOf(">", i) + 1, html.lastIndexOf("<", j < 0 ? foot : j)); } };
}

/** Publish pressed over `plan` and answered with `answer` by a stand-in for the shell, the page's own press between: the window as the answer
 *  leaves it. `after` is what the plan read again holds beyond the new revision (a team's `owed`, its `why`); `away`
 *  puts the window away while it goes. An answer with no `rev` is a refusal. */
export async function publishAnswered(P, plan, answer, after, away) {
  railed(P);
  const open = P.S.open, wire = (v) => JSON.parse(JSON.stringify(Object.assign({ error: null }, v)));
  const full = Object.assign({ dir: open.dir, name: open.name || "", fileName: "c.ec", rev: 1, next: 2, langs: ["en"], awaiting: [], lint: { errors: 0, warnings: 0, rows: [] }, strip: { groups: [] },
    signing: { opens: true, keyId: "k" }, lastKeyId: "k", teams: [{ team: "t-1", relay: true }], others: [], print: "p1" }, plan);
  let gone = false;
  Object.assign(P.__get("API"), {
    publishPlan: async () => wire(gone ? Object.assign({}, full, { rev: answer.rev, next: answer.rev + 1, unchanged: true, print: "p2" }, after) : full),
    publish: async () => {
      if (away) P.ACTS["ed-min"](P.__get("ctxStub")({ "data-k": P.__get("edKeyOf")("publish", "publish") }));
      gone = !!answer.rev;
      return wire(answer);
    },
    open: async () => wire(Object.assign({}, open, { project: Object.assign({}, open.project, { rev: gone ? answer.rev : full.rev }) })),
    teams: async () => wire({ teams: P.S.teams || [] }), desks: async () => wire({ team: null }), projects: async () => wire({ root: "", projects: [] }),
    changesSince: async () => wire({ list: [] }),
  });
  await P.ACTS.publish();
  await P.ACTS["do-publish"]();
  return publishWindow(P);
}

/** A value typed into the publish window: `what` is the box's own mark ("data-pb-note", with its language, or "data-pb-over"). */
export const publishTyped = (home, what, value, code) => home.doc.heard.filter((l) => l.type === "input").forEach((l) => l.fn({ target: { value, id: "", tagName: "TEXTAREA",
  closest: () => null, matches: () => false, removeAttribute() {}, hasAttribute: (a) => a === what, getAttribute: (a) => (a === what ? code || "" : null) } }));
