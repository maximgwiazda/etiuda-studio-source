/* STUDIO'S EDITORS WRITE AT SAVE, AS THE DESK'S DO: node tests/editors-save.mjs
 *
 * gate-kind: node
 *
 * The owner's note on the editors' Done (item 23 of his findings), as ruled: Cancel and Save replace it, and a saved entry's window holds
 * everything it shows until Save (the desk's src/modules/card-editor.js meSave, and src/modules/editors.js for a category's look). The
 * page reads the saved entry; another writer's change is taken into the window where the window has not changed the same field, and
 * where both did the desk's line says what Save and Cancel do. Nothing held is lost without a word.
 *
 * Headless Chrome on ui/index.html, served over a local port, its bridge answered by the real module over a scratch catalog
 * (src/studio.mjs), every word invented; 1440 by 900. What is on disk is read back through the same module.
 *
 *   es1  a saved reply's, category's and scenario's window ends in Cancel and Save, with no Done, in each language from the table
 *   es2  typing in a reply's window writes nothing: the disk and the table keep the saved title, and the window is marked unsaved
 *   es3  Save writes only what the window changed, the window stays open, and the mark goes
 *   es3b one Save of two fields is one entry in the catalog's journal of changes
 *   es4  Cancel discards everything the window holds (its text, its category, its commitment), the disk and the table untouched, and
 *        the Undo bar brings the window back with what it held
 *   es5  a minimised window keeps what was typed in it, and brought back it is still unsaved
 *   es4b a reply chosen again after Cancel shows its saved title, nothing held
 *   es6  the table renaming a reply while its window holds other typing: the window takes the new title, and Save writes only the text
 *   es7  the same field changed in the window and in the table: the window says so in the desk's one line, and nothing asks; Save keeps
 *        the window's and the line goes (a window whose changed fields nobody else touched, es6, has no line)
 *   es7b the same line, and Cancel leaves the change made in the table
 *   es7pl the line in Polish is the desk's own pair
 *   es8  Duplicate copies what the window holds, and the reply it was pressed on keeps its saved text on disk
 *   es9  a reply deleted elsewhere closes its window, and a line says so in the designer's words
 *   es10 a closing nobody asked for (Statistics' Show them in Replies letting the reply in hand go) leaves a window holding changes
 *        minimised
 *   es11 Studio's window closing over unsaved editors asks first, in the desk's shape: its title, one editor named or several counted,
 *        Cancel then Confirm, as every bubble of Studio's, with Cancel holding the focus; Cancel keeps Studio, Confirm closes it
 *   es12 a category's window holds its name, icon, colour and supporting mark until Save: Cancel leaves the disk as it was, Save writes
 *   es13 a scenario's window holds its forms until Save
 *   es16 a window hidden to the tray and shown again keeps an unsaved editor as it was, nothing asked, the shell told that editors hold changes
 *   es17 a window hidden to the tray asks again at the next close, though a close before it was confirmed
 *   es14 a category's name changed in its window and in the table: the window says the desk's category line, and Save keeps its name
 *   es15 a category deleted elsewhere closes its window, and the line says so
 *   es19 a reply's Save the disk refuses says so on the page and keeps the window's text, marked unsaved, the disk untouched; once the
 *        disk takes writes again, another reply's Save writes its own and not the refused text, and the sentence goes
 *   es19b that reply's window still holds its text, marked unsaved, and Studio's close asks for it; its own Save then writes it
 *   es19c a reply's window holding a title the table's Rename then writes too is clean when brought back, and the close does not ask;
 *        holding text the file still lacks after the table's next Rename, it stays marked and the close asks
 *   es20 the Menu's Quit, last under a line: it quits at once with nothing unsaved and never closes or hides, asks the close's own question
 *        over an unsaved editor (Cancel leaves everything as it was, Confirm quits), and reads as the tray's own words in Polish
 *   es18 at Studio's narrowest window, 900 by 560, every button of a reply's window answers a press at its centre: the corner's row,
 *        its discs hidden while an editor stands, takes none of them
 *   es20 a catalog renamed while a reply's window holds typing, its folder moved: the window minimised comes back with the typing, still
 *        unsaved, the close asks for it, and Save writes it in the new folder
 *   es20b the Undo bar's offer follows the folder too: a window closed with typing in it, and a reply deleted, each come back by Undo
 *        pressed after a rename
 *   es21 the same for a catalog in another tab: the close asks for its window from the tab in front, and its tab shows the window as it was
 *   es22 a reply of two steps made one text in its window, then typed in: one Save writes the words typed, and the window is clean
 *   es23 Delete in a reply's own window holding typing, then Undo: the reply is back as saved, its window with the typing, still unsaved
 *   es24 the same by the table: a row's Delete, then two ticked rows deleted at once; Undo brings back each window that held typing, and
 *        no other
 *   es24b Undo pressed in one catalog's tab and answered after another's tab came on screen: nothing of the first is put into the second, its
 *        table or its windows, and back on the first tab its Undo bar brings the window with the typing
 *   es25 Delete in a category's own window holding typing, then Undo, brings the category and its window back, the typing still unsaved
 *   es26 the same for a scenario deleted from the table while its window is minimised
 *   es29 an Undo the disk refuses once keeps its offer: the bar stands with the refusal said, and the next press, though pressed twice at
 *        once, is one Undo that brings back the reply and its window with the typing
 *   es30 the same for a category, whose Undo is the one of several places
 *   es31 an Undo refused because the catalog has changed since, which no second press can mend, ends with its sentence, of a reply and of
 *        a category, the typing still offered: no window stands over an entry that is gone, the close asks for nothing, the draft is not
 *        written
 *   es32 Reset defaults over editors holding changes in two catalogs asks first, counting them; Cancel sends nothing, a reset the shell
 *        refuses keeps every editor, and one it answers drops them
 *   es33 Insert variable pressed in the second of two open replies goes into that reply's text and no other's, its menu in that window
 *   es34 no act on a whole catalog goes past an editor of it holding changes: a language's removal, a linked copy, Export replies
 *        and the ask to restore a revision each bring the window forward with the sentence, and nothing is asked of the module
 *   es38 Publish opens over an editor holding changes, after an answer in Review, counts the editor and does not stop for it; the editor
 *        keeps its words through the window's Undo, the publish and the re-read, and saves after it; an Undo that would end it waits
 *   es39 an Undo that brings back another reply is no Undo for this one: a held reply deleted elsewhere, met while a delete of one's own
 *        is offered, opens as a new one with its typing and says so
 *   es35 a new variable begun and not created stays with its catalog: another catalog's tab has none, and it is there on the way back
 *   es36 its catalog's tab does not close over it, Studio's close asks, and the shell is told as it is typed
 *   es37 a practice catalog whose draft holds a change missing from its list stays edited once every listed change is undone
 *   es43 the round buttons stay drawn and in their place while an editor stands, and the editor gives them room: at 900, 930, 960 and
 *        1600 wide, 900 by 560, 600 high, and with two editors, every round button and every button of an editor's foot answers a press
 *        at its middle, no button lies on a window, and Save pressed by the pointer saves
 *   es44 the green Undo bar stands above the foot of an editor's window: every button of the foot answers the pointer, the bar's own
 *        Undo too, no round button lies under it, and the bar is back at the window's foot once the editor is closed
 *   es45 typing into a steps reply while its Save is under way is not undone by the Saves after it
 *   es46 renaming a team's variable renames it in what open editors hold unsaved, a steps reply's too, and its Undo there as well
 *   es40 typing in a steps reply survives the same reply opened in the tab of a copy of the catalog, and one Save writes all of it
 *   es41 a steps reply holding typing keeps showing it after Find and replace changes its text elsewhere, with the line about that
 *        change, and the file keeps the replacement until Save
 *   es42 typing in a steps reply set aside as another account takes Studio comes back shown, still unsaved, and Save writes it
 *   es47 Studio killed a pause after typing in a reply, a new reply, a scenario, a category and a new variable, no close passing through
 *        the page: the next start has each open again with its text, still unsaved, and Save writes it
 *   es48 the typing is written once after a pause and never on every key, and is gone from the disk at Save, and after Cancel or the X
 *        once the offer is put away; the window's close confirmed over an editor writes nothing more
 *   es49 a write the disk refuses says nothing and is tried again at the next pause
 *   es50 a reply saved elsewhere while its typing waited comes back with the typing and the line about that change
 *   es51 typing that cannot be put back stays kept and keeps no other from coming back; a record that does not read is put by, and the
 *        start goes on
 *   es52 of two new replies kept, the second stays kept while the first has the window
 *   es53 while a catalog is slow to answer at the start, what is typed is kept beside what is still to be given back
 *   es54 a record put by, and a write cut short, go after 30 days
 *   es55 typing in a closed editor stays on the Undo bar through later saves, a later Delete's Undo standing before it; several come
 *        back the last first, none dropped however many, and the bar's X or Esc puts one away at a time
 *   es56 Next and then Prev, in a reply's window and a category's, bring the typing back into the window by itself
 *   es57 a closed editor's typing is kept on the disk through a kill and through a close confirmed, and is gone once put away
 *   es58 a deleted reply's typing is still offered after a later save, and opens as a new reply; a language removed leaves it too
 *   es59 a move that changes the primary language waits for an editor holding typing, a new reply's and a scenario's; a closed
 *        new reply brought back after the move has each language in its own field
 *   es60 a new reply's window left open, the primary changed by another computer before the next start, comes back with each
 *        language in its own field
 *   es61 a catalog removed takes its closed editors' typing off the disk once the removal is final, not while it can be undone;
 *        typing of a catalog listed nowhere is offered when that catalog is opened, and nothing drops it for its age
 *   es62 the typing kept is sealed: the file holds none of the typed words
 *   es63 a sealed record comes back at the next start
 *   es64 where the system offers no encryption the record is plain and comes back; a sealed one met then is left as it is
 *   es65 a sealed record that will not open is put by unchanged, and what is typed after it is kept sealed
 *   es66 a plain record is read, and the next write seals it
 *   es67 each record put by has a name of its own and is dated as it is put by, so the next start keeps it
 *   es68 what was offered while the record could not be read is written by the quit once it can be
 *   es69 an account switch passes over a sealed record that cannot be opened: what was typed since is kept beside it, both come back
 *   es70 after a sealed read, encryption gone: nothing plain goes into the record, and a quit keeps what was typed since beside it
 *   es71 the installer's close asks nothing over unsaved editors, the last keystrokes are on disk before the window goes, and the next
 *        start gives them back once, a closed editor's offer too
 *   es72 a situation typed for a draft is kept per catalog across Windows ending and the installer's close, and given back into its box
 *        with no window and no question
 *   es73 an emptied situation is not kept, a forward delete is, and an ordinary close drops one typed, asking nothing
 *   es74 once its draft has arrived the situation is kept no longer
 *   es75 what is typed over a draft not yet accepted is kept across the installer's close and Windows ending, and goes with the draft
 *   esE  no page error
 *   es0  every leg ran
 *
 * PROVED BY MAKING IT FAIL, in a scratch copy of the tree (tests/plant-copy.mjs), each es-* mark's line put wrong turns its claim red;
 * EDITORS_SAVE_ONLY=<claim> stops after the block holding that claim.
 *
 * WHAT IT CANNOT SEE: the shell's own close (shell/main.js), which this page's hold answers; tests/tray-studio.mjs holds that wiring.
 */
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";
import { clearScratch, dropScratch } from "./scratch.mjs";
import { copyPlants } from "./plant-copy.mjs";
import { practiceCopy } from "./practice-copy.mjs";
import { diskRefusal } from "../src/refusal.mjs";
import { setFolder } from "./plain-publish.mjs";

const SELF = fileURLToPath(import.meta.url);
const ROOT = path.resolve(path.dirname(SELF), "..");
const SCRATCH = path.join(ROOT, "scratch", "editors-save");
const executablePath = [process.env.ETIUDA_CHROME, "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe", "/usr/bin/google-chrome", "/usr/bin/chromium",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].filter(Boolean).find((p) => fs.existsSync(p));
if (!executablePath) { process.stderr.write("No Chrome browser found to drive\n"); process.exit(1); }

let checks = 0, fails = 0, skipped = 0;
function skip(line) { skipped++; process.stdout.write("  skip " + line + "\n"); }
/* a plant's run stops after the block holding its claim; a block runs while that claim is not yet past */
const ONLY = process.env.EDITORS_SAVE_ONLY || "";
let past = false;
function reach(...ids) { const run = !past; if (ONLY && ids.indexOf(ONLY) >= 0) past = true; return run; }
function check(id, ok, line, detail) {
  if (typeof ok === "string" || line === undefined) { detail = undefined; line = ok; ok = id; id = "~"; }
  checks++;
  if (!ok) fails++;
  process.stdout.write((ok ? "  ok   " : "  FAIL ") + id + " " + line + (detail === undefined ? "" : ": " + JSON.stringify(detail)) + "\n");
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/* ---- the tree served read-only ----------------------------------------------------------------------------------------------------- */
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css",
  ".svg": "image/svg+xml", ".json": "application/json", ".png": "image/png", ".woff2": "font/woff2" };
const server = http.createServer((req, res) => {
  const rel = decodeURIComponent(String(req.url || "/").split("?")[0]).replace(/^\/+/, "");
  const file = path.resolve(ROOT, rel);
  if (!file.startsWith(ROOT + path.sep) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.statusCode = 404; res.end(); return; }
  res.setHeader("content-type", TYPES[path.extname(file)] || "application/octet-stream");
  res.setHeader("cache-control", "no-store");
  res.end(fs.readFileSync(file));
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const URL_PAGE = "http://127.0.0.1:" + server.address().port + "/ui/index.html";

/* ---- the catalog: two languages, two categories, a scenario, four replies ---------------------------------------------------------- */
clearScratch(SCRATCH);
const S = await import("../src/studio.mjs");
const root = path.join(SCRATCH, "projects");
fs.mkdirSync(root, { recursive: true });
const dir = (await S.newProject(root, "Harbour", [{ code: "en", name: "English" }, { code: "pl", name: "Polish" }])).dir;
const shelf = (await S.addTag(dir, "shelf", { en: "Moorings", pl: "Cumowanie" })).tag.id;
const shelf2 = (await S.addTag(dir, "shelf", { en: "Fuel", pl: "Paliwo" })).tag.id;
const scen = (await S.addTag(dir, "request", { en: "with a berth", pl: "z miejscem" }, { en: "a berth", pl: "miejsce" })).tag.id;
const c1 = (await S.addCard(dir, shelf, "Berth ready", "Your berth is ready.")).card.id;
const c2 = (await S.addCard(dir, shelf, "Opening hours", "Open at eight.")).card.id;
const c3 = (await S.addCard(dir, shelf, "Fuel dock", "Fuel at the north quay.")).card.id;
const c4 = (await S.addCard(dir, shelf, "Showers", "Showers by the office.")).card.id;
await S.saveCard(dir, c1, { requests: [scen] });
const wire = (p) => Promise.resolve(p).then((v) => JSON.parse(JSON.stringify(Object.assign({ error: null }, v))))
  .catch((e) => ({ error: e && e.message ? e.message : String(e), said: (e && e.said) || null, disk: !!(e && e.disk) }));
/* Every write the page sends, by verb, with what it named. */
const SENT = [];
const sent = (verb) => SENT.filter((x) => x.verb === verb);
let LANG = "en", CLOSED = 0, QUIT = 0;
/* where set, a card's save is refused as the shell refuses one into a read-only draft: the system's fault, said by src/refusal.mjs */
let CARD_REFUSED_AT = null;
/* how many presses of Undo the disk is still to refuse, as the shell refuses a write into a draft it cannot write */
let UNDO_REFUSED = 0;
/* where set, Undo's answer waits for it, so a leg can bring another tab on screen while one is out */
let UNDO_HOLD = null;
const undone = async (verb, run) => { SENT.push({ verb }); if (UNDO_HOLD) await UNDO_HOLD;
  if (UNDO_REFUSED > 0) { UNDO_REFUSED--; return wire(Promise.reject(diskRefusal(Object.assign(new Error("EPERM: operation not permitted"), { code: "EPERM", path: "draft.json" })))); }
  return wire(run()); };
const UNSAVED = [];
let RESET_REFUSED = false;
/* the one catalog that can be published, and the list of changes the page last read */
let PUB = "", CHANGES = [];
/* the catalogs a page finds and opens in tabs, the first in front */
let BOOT = [{ dir, name: "Harbour" }];
/* the editors' typing the shell kept for this person, handed to the page at its start */
let ASIDE = null;
/* where set, the shell's own record of the editors' typing (src/typing-kept.cjs) over a scratch folder, and every list the page sent to it */
let KEPT = null, KEPT_SENT = [];
/* the catalogs a page asked to have moved to the Recycle Bin */
const REMOVED = [];
/* where set, the catalog whose folder answers only once `until` has settled */
let OPEN_HELD = null;
/* how long a reply's save takes, where a block types while one is under way */
let SLOW = 0;
/* the AI service set, where a block needs a situation box */
let AI = null;
/* the drafts waiting beside a catalog */
let DRAFTS = [];
/* the proposals waiting, where a block gives the corner its Review button */
let PROPOSALS = [];
const handlers = {
  prefs: async () => ({ theme: "light", lang: LANG, tourSeen: true }),
  projects: async () => ({ root, made: true, projects: BOOT.map((p) => (p.dir === PUB ? Object.assign({}, p, { teams: [{ team: "t-0123456789abcdef" }] }) : p)) }),
  open: async (d) => {
    if (OPEN_HELD && OPEN_HELD.dir === d) await OPEN_HELD.until;
    const o = await wire(S.openProject(d));
    if (d === PUB) o.project.teams = [{ team: "t-0123456789abcdef" }];
    return Object.assign({}, o, { lint: Object.assign({ errors: 0, warnings: 0, rows: [] }, o.lint || {}), awaiting: o.awaiting || [] });
  },
  tabs: async () => [],
  host: async () => ({ version: "0.1.0", theme: "light", lang: LANG, signIn: [], providers: [], tour: { offered: true, taken: true },
    langs: { builtIn: ["en", "pl"], endonyms: { en: "English", pl: "Polski" } }, tabs: { open: BOOT, on: BOOT[0].dir }, editorsAside: KEPT ? KEPT.handed() : ASIDE }),
  editorsAside: async (due, open) => (KEPT ? { kept: KEPT.given(due, open) } : { kept: 0 }),
  editorsKept: async (open) => { if (!KEPT) return { kept: true }; KEPT_SENT.push(open); return { kept: KEPT.put(open) }; },
  findPlaces: (d, o) => wire(S.findPlaces(d, o)), replacePlaces: (d, o, keys) => wire(S.replacePlaces(d, o, keys)),
  licence: async () => ({ ok: true, by: "signin", provider: "google", email: "alex@example.invalid", name: "Alex" }),
  teams: async () => ({ ok: true, teams: [] }),
  proposals: async () => (PROPOSALS.length ? { proposals: PROPOSALS } : []), aiDrafts: async () => ({ drafts: DRAFTS }), aiSettings: async () => AI || {},
  aiDraftDiscard: async (_d, id) => { DRAFTS = DRAFTS.filter((x) => x.id !== id); return { drafts: DRAFTS }; },
  aiJobLine: async () => ({ line: { host: "ai.invalid", stamp: 1, parts: 1 } }),
  aiJobSend: async () => ({ draft: { id: "d1", job: "situation", fields: { title: { en: "Drafted" }, body: { en: "A drafted reply." } } } }),
  tour: async () => ({ offered: true, taken: true }), seatNames: async () => [], lintProject: async () => [], shortcuts: async () => ({}),
  addTag: (...a) => wire(S.addTag(...a)), addCard: (...a) => wire(S.addCard(...a)), cardHistory: (d, i) => wire(S.cardHistory(d, i)),
  saveCard: (d, id, patch) => { SENT.push({ verb: "saveCard", id, keys: Object.keys(patch || {}).sort() });
    if (CARD_REFUSED_AT) return wire(Promise.reject(diskRefusal(Object.assign(new Error("EPERM: operation not permitted"), { code: "EPERM", path: CARD_REFUSED_AT }))));
    return SLOW ? sleep(SLOW).then(() => wire(S.saveCard(d, id, patch))) : wire(S.saveCard(d, id, patch)); },
  putVariable: (d, o) => wire(S.putVariable(d, o)),
  saveTag: (d, id, patch) => { SENT.push({ verb: "saveTag", id, keys: Object.keys(patch || {}).sort() }); return wire(S.saveTag(d, id, patch)); },
  renameTag: (d, id, text) => { SENT.push({ verb: "renameTag", id }); return wire(S.renameTag(d, id, text)); },
  duplicateCard: (d, id) => { SENT.push({ verb: "duplicateCard", id }); return wire(S.duplicateCard(d, id)); },
  deleteCard: (d, id) => { SENT.push({ verb: "deleteCard", id }); return wire(S.deleteCard(d, id)); },
  deleteCards: (d, ids) => { SENT.push({ verb: "deleteCards", ids }); return wire(S.deleteCards(d, ids)); },
  undoDelete: (d) => undone("undoDelete", () => S.undoDelete(d)),
  undoBulk: (d) => undone("undoBulk", () => S.undoBulk(d)),
  renameProject: (d, name) => { SENT.push({ verb: "renameProject", name }); return wire(S.renameProject(d, name)); },
  deleteTag: (d, id) => { SENT.push({ verb: "deleteTag", id }); return wire(S.deleteTag(d, id)); },
  /* the tables delete through the many verb, one row or several */
  deleteTags: (d, ids) => { SENT.push({ verb: "deleteTags", ids }); return wire(S.deleteTags(d, ids)); },
  moveCards: (d, ids, to) => { SENT.push({ verb: "moveCards", ids }); return wire(S.moveCards(d, ids, to)); },
  close: async () => { CLOSED++; return { ok: true }; },
  closeQuit: async () => { QUIT++; return { ok: true }; },
  moveLang: (d, code, delta, confirm) => { SENT.push({ verb: "moveLang" }); return wire(S.moveLang(d, code, delta, { confirm: !!confirm })); },
  resetDefaults: async () => { SENT.push({ verb: "resetDefaults" }); return RESET_REFUSED ? { error: "refused" } : { reset: true, prefs: {}, lang: "en" }; },
  removeLang: (d, code, sure) => { SENT.push({ verb: "removeLang" }); return wire(S.removeLang(d, code, { confirm: !!sure })); },
  publishPlan: async (d) => { SENT.push({ verb: "publishPlan" }); return d === PUB ? wire(S.publishPlan(d).then((p) => Object.assign(p, { licence: null, teams: [{ team: "t-0123456789abcdef" }] }))) : { error: "not here" }; },
  publish: (d, o) => { SENT.push({ verb: "publish" }); return wire(S.publishProject(d, { leadNotes: o.leadNotes, coverShowed: o.coverShowed })); },
  changesSince: async (d) => { const r = await wire(S.changesSince(d)); CHANGES = r.list || []; return r; },
  undoChange: (d, n, spot, sure) => { SENT.push({ verb: "undoChange", n }); return wire(S.undoChange(d, n, spot, sure)); },
  csvPick: async () => { SENT.push({ verb: "csvPick" }); return { folder: "" }; },
  editorsUnsaved: async (on) => { UNSAVED.push(!!on); return { ok: true }; },
  /* the statistics answer names one reply nobody used, for es10's Show them in Replies */
  stats: async () => ({ ok: true, views: { rotting: { rows: [[c2]] } } }),
  removeProject: async (d) => { REMOVED.push(d); BOOT = BOOT.filter((p) => p.dir !== d); return { removed: true }; },
};
const disk = async () => (await S.openProject(dir)).draft;
const diskCard = async (id) => (await disk()).cards.find((c) => c.id === id) || null;
const J = JSON.stringify;
/** The catalog's journal of changes (changes.json), its entries' numbers: one Save is one entry, which one Undo takes back. */
const journal = () => { try { return JSON.parse(fs.readFileSync(path.join(dir, "changes.json"), "utf8")).list.map((e) => e.n); } catch (e) { return []; } };
const diskTag = async (id) => (await disk()).tags.find((t) => t.id === id) || null;

/* ---- a page: the catalog open on Replies ------------------------------------------------------------------------------------------ */
async function boot(browser, lang) {
  LANG = lang || "en";
  const page = await browser.newPage();
  const errs = [];
  page.on("pageerror", (e) => errs.push(e.message));
  await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
  await page.exposeFunction("__studio", async (k, args) => {
    const fn = handlers[k];
    if (!fn) return { ok: true };
    try { return await fn(...(args || [])); } catch (e) { return { error: String((e && e.message) || e) }; }
  });
  await page.evaluateOnNewDocument(() => {
    try { localStorage.setItem("studio.tourDone", "1"); } catch (e) { /* no storage */ }
    window.STUDIO = new Proxy({}, { get(_t, k) {
      if (typeof k !== "string") return undefined;
      /* the shell's messages are kept, so a leg can send one as the shell would */
      if (/^on[A-Z]/.test(k)) return (fn) => { (window.__heard = window.__heard || {})[k] = fn; };
      return (...a) => window.__studio(k, JSON.parse(JSON.stringify(a.map((x) => (x === undefined ? null : x)))));
    } });
  });
  await page.goto(URL_PAGE, { waitUntil: "load" });
  await page.waitForFunction(() => document.querySelectorAll("#main tr.pick").length >= 2, { timeout: 20000 });
  await page.waitForFunction(() => !document.querySelector(".e-launch-veil") && !document.body.classList.contains("e-launch")
    && !document.body.classList.contains("e-launch-out"), { timeout: 20000 }).catch(() => {});
  await sleep(300);
  page.__errs = errs;
  return page;
}
const settle = async (page, ms) => { await sleep(ms || 200); await page.evaluate(() => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok)))); };
/** A control pressed as a script presses it; false where there is none. */
const tap = (page, sel) => page.evaluate((q) => { const e = document.querySelector(q); if (!e) return false; e.click(); return true; }, sel);
/** An act run as its own button runs it, through the page's one press handler, for a door this page has no button for. */
const act = (page, name) => page.evaluate((a) => { const b = document.createElement("button"); b.setAttribute("data-act", a); b.hidden = true;
  document.body.appendChild(b); b.click(); b.remove(); }, name);
async function openReply(page, id) {
  /* moved: was a click on the row, which now only chooses it; the row's edit glyph opens its editor */
  await page.evaluate((x) => document.querySelector('#main tr.pick[data-id="' + x + '"] [data-act="card-edit"]').click(), id);
  await page.waitForFunction((x) => { const w = document.querySelector('.edw[data-card="' + x + '"]'); return !!w && w.getClientRects().length > 0; }, { timeout: 8000 }, id);
  await settle(page, 250);
  return "#" + (await page.evaluate((x) => document.querySelector('.edw[data-card="' + x + '"]').id, id));
}
async function openTag(page, section, id) {
  /* the categories are rows of Replies */
  await tap(page, '#rail [data-act="section"][data-v="' + (section === "categories" ? "cards" : section) + '"]'); await settle(page);
  await page.waitForFunction((x) => !!document.querySelector('#main [data-act="tw-open"][data-id="' + x + '"]'), { timeout: 8000 }, id);
  await tap(page, '#main [data-act="tw-open"][data-id="' + id + '"]');
  const kind = section === "categories" ? "category" : "intent";
  await page.waitForFunction((k) => { const w = document.querySelector("#edw-" + k); return !!w && w.getClientRects().length > 0; }, { timeout: 8000 }, kind);
  await settle(page);
  return "#edw-" + kind;
}
/** Typed as a person types: the field focused, its text selected and replaced key by key. */
async function typeIn(page, sel, words) {
  await page.evaluate((q) => { const f = document.querySelector(q); f.focus(); f.select(); }, sel);
  await page.keyboard.type(words, { delay: 5 });
  await settle(page, 120);
}
const valueOf = (page, sel) => page.evaluate((q) => { const f = document.querySelector(q); return f ? f.value : null; }, sel);
const rowTitle = (page, id) => page.evaluate((x) => { const r = document.querySelector('#main tr[data-id="' + x + '"] .t-title');
  return r ? r.textContent.replace(/\s+/g, " ").trim() : null; }, id);
const dirty = (page, w) => page.evaluate((q) => { const e = document.querySelector(q); return !!e && e.classList.contains("ed-dirty"); }, w);
const shown = (page, w) => page.evaluate((q) => { const e = document.querySelector(q); return !!e && !e.hidden && e.getClientRects().length > 0
  && !e.classList.contains("ed-min"); }, w);
/** The window standing for a reply, minimised or not; an element the host has put away (hidden) is no window. */
const winOf = (page, id) => page.evaluate((x) => { const w = document.querySelector('.edw[data-card="' + x + '"]:not([hidden])'); return w ? "#" + w.id : null; }, id);
/** The window's one line about a change made elsewhere, "" where it says none. */
const noteIn = (page, w) => page.evaluate((q) => { const n = document.querySelector(q + " .edw-note"); return n ? n.textContent.replace(/\s+/g, " ").trim() : ""; }, w);
async function minimise(page, w) { await tap(page, w + ' [data-act="ed-min"]'); await settle(page, 300); }
async function bringBack(page) { await tap(page, "#discEds"); await settle(page, 300); }
/** The table's own Rename on a row, from its context menu: the name typed and kept with Enter. */
async function renameRow(page, id, words) {
  const at = await page.evaluate((x) => { const r = document.querySelector('#main tr.pick[data-id="' + x + '"]').getBoundingClientRect();
    return { x: r.left + 40, y: r.top + r.height / 2 }; }, id);
  await page.mouse.click(at.x, at.y, { button: "right" }); await settle(page);
  const ok = await page.evaluate(() => { const m = Array.from(document.querySelectorAll('[data-act="ctx-item"]')).find((b) => /Rename|Zmień nazwę/.test(b.textContent));
    if (!m) return false; m.click(); return true; });
  if (!ok) throw new Error("no Rename in the row's menu");
  await settle(page);
  await page.evaluate(() => { const f = document.querySelector("[data-naming]"); f.focus(); f.select(); });
  await page.keyboard.type(words, { delay: 5 });
  await page.keyboard.press("Enter");
  await settle(page, 600);
}
async function deleteRow(page, id) {
  const at = await page.evaluate((x) => { const r = document.querySelector('#main tr.pick[data-id="' + x + '"]').getBoundingClientRect();
    return { x: r.left + 40, y: r.top + r.height / 2 }; }, id);
  await page.mouse.click(at.x, at.y, { button: "right" }); await settle(page);
  await page.evaluate(() => { const m = Array.from(document.querySelectorAll('[data-act="ctx-item"]')).find((b) => /Delete reply/.test(b.textContent)); if (m) m.click(); });
  await settle(page, 600);
}
/** Studio's close as the shell meets it: true where it asks, the question then put away. */
async function closeAsks(page) {
  const said = await page.evaluate(() => { const e = new Event("beforeunload", { cancelable: true }); window.dispatchEvent(e);
    return e.defaultPrevented || !!document.querySelector('#dlg [data-act="studio-close-go"]'); });
  if (said) { await tap(page, '#dlg [data-act="cover-close"]'); await settle(page, 300); }
  return said;
}
/** A catalog of a block's own, two replies in it, so the blocks before it keep theirs. */
async function quay(name) {
  const d = (await S.newProject(root, name, [{ code: "en", name: "English" }, { code: "pl", name: "Polish" }])).dir;
  const sh = (await S.addTag(d, "shelf", { en: "Moorings", pl: "Cumowanie" })).tag.id;
  const a = (await S.addCard(d, sh, "Lamp lit", "The lamp is lit at dusk.")).card.id;
  const b = (await S.addCard(d, sh, "Rope spare", "A spare rope is in the shed.")).card.id;
  return { dir: d, name, a, b };
}
/** A reply as a catalog's draft on disk holds it, null where the catalog or the reply is not there. */
const replyIn = (d, id) => { try { return JSON.parse(fs.readFileSync(path.join(d, "draft.json"), "utf8")).cards.find((c) => c.id === id) || null; } catch (e) { return null; } };
/** A catalog renamed on its tab, from the tab's menu; its folder moves with it. The new folder, as the tab then names it. */
async function renameTab(page, d, words) {
  const at = await page.evaluate((x) => { const r = document.querySelector('.tab[data-act="to-project"][data-dir="' + CSS.escape(x) + '"]').getBoundingClientRect();
    return { x: r.left + 30, y: r.top + r.height / 2 }; }, d);
  await page.mouse.click(at.x, at.y, { button: "right" }); await settle(page);
  await page.evaluate(() => { Array.from(document.querySelectorAll('[data-act="ctx-item"]')).find((b) => /Rename/.test(b.textContent)).click(); });
  await settle(page);
  await page.evaluate(() => { const f = document.querySelector("[data-naming]"); f.focus(); f.select(); });
  await page.keyboard.type(words, { delay: 5 });
  await page.keyboard.press("Enter");
  await page.waitForFunction((x, n) => Array.from(document.querySelectorAll('.tab[data-act="to-project"]')).some((t) => t.getAttribute("data-dir") !== x
    && (t.querySelector(".nm") || {}).textContent === n), { timeout: 8000 }, d, words);
  await settle(page, 300);
  return page.evaluate((n) => Array.from(document.querySelectorAll('.tab[data-act="to-project"]'))
    .find((t) => (t.querySelector(".nm") || {}).textContent === n).getAttribute("data-dir"), words);
}
const T = (page, s, v) => page.evaluate((x, y) => window.STUDIO_T.T(x, y || undefined), s, v || null);
const errs = [];

const browser = await puppeteer.launch({ executablePath, headless: true, args: ["--no-first-run", "--no-default-browser-check", "--disable-gpu"] });
try {
  const HOME = BOOT;
  /* ---- es62 to es66: the record sealed, on the module alone ------------------------------------------------------------------------ */
  if (reach("es62", "es63", "es64", "es65", "es66", "es67", "es68", "es69", "es70")) {
    const lib = (await import("../src/typing-kept.cjs")).default, at = path.join(SCRATCH, "sealed-kept");
    const file = path.join(at, "editors-typing.json"), aside = path.join(at, "editors-typing.unread.json");
    /* the system's encryption stood in: a reversible seal that is no spelling of the words, opened only by the account that made it */
    const vaultOf = (account, on) => ({ available: () => on.on,
      seal: (t) => Buffer.from(account + ":" + Buffer.from(String(t), "utf8").reverse().toString("hex")),
      open: (b) => { const t = b.toString("utf8"); if (!t.startsWith(account + ":")) throw new Error("not this account's");
        return Buffer.from(t.slice(account.length + 1), "hex").reverse().toString("utf8"); } });
    const on = { on: true };
    const start = (account) => { const k = lib.typingKept({ dir: () => at, write: (f, x) => fs.writeFileSync(f, x), vault: vaultOf(account || "own", on) }); k.pageStarts(); return k; };
    const anew = () => { fs.rmSync(at, { recursive: true, force: true }); fs.mkdirSync(at, { recursive: true }); on.on = true; };
    const entry = (words) => ({ dir: "catalog", w: { kind: "card", staged: { body: words } } });
    const holds = (f, words) => fs.existsSync(f) && fs.readFileSync(f).indexOf(words) >= 0;
    const back = (k) => JSON.stringify(k.handed());
    anew();
    const wrote = start().put([entry("Berth words typed")]);
    check("es62", wrote && fs.existsSync(file) && !holds(file, "Berth words typed") && !holds(file, "catalog"),
      "the typing kept on this computer's disk is sealed: the file holds none of the typed words");
    const again = back(start());
    check("es63", again === JSON.stringify([entry("Berth words typed")]), "a sealed record comes back at the next start", again);
    anew(); on.on = false;
    const plain = start().put([entry("Unsealed words")]) && holds(file, "Unsealed words"), plainBack = back(start()).indexOf("Unsealed words") >= 0;
    anew();
    start().put([entry("Waiting words")]);
    const before = fs.readFileSync(file);
    on.on = false;
    const k = start(), none = k.handed() === null, refused = k.put([entry("Typed meanwhile")]) === false;
    k.closing();
    const same = fs.existsSync(file) && fs.readFileSync(file).equals(before) && !fs.existsSync(aside);
    on.on = true;
    const later = k.put([entry("Typed meanwhile")]) && back(start());
    check("es64", plain && plainBack && none && refused && same && !!later && later.indexOf("Waiting words") >= 0 && later.indexOf("Typed meanwhile") >= 0,
      "where the system offers no encryption the record is plain and comes back; a sealed one met then is neither read as empty nor written over, and is read once it can be",
      { plain, plainBack, none, refused, same, later });
    anew();
    start("other").put([entry("Another account's words")]);
    const theirs = fs.readFileSync(file);
    const mine = start(), empty = mine.handed() === null, put = fs.existsSync(aside) && fs.readFileSync(aside).equals(theirs);
    const kept = mine.put([entry("Kept after it")]) && !holds(file, "Kept after it") && back(start()).indexOf("Kept after it") >= 0;
    check("es65", empty && put && kept && fs.readFileSync(aside).equals(theirs),
      "a sealed record that will not open is put by unchanged, and what is typed after it is kept sealed", { empty, put, kept });
    anew();
    fs.writeFileSync(file, JSON.stringify({ format: 1, due: [], open: [entry("Plain words of before")] }));
    const old = start(), handed = back(old), count = old.given([0], []);
    const sealed = !holds(file, "Plain words of before"), still = back(start());
    check("es66", handed.indexOf("Plain words of before") >= 0 && count === 1 && sealed && still === handed,
      "a plain record is read, and the next write seals it", { handed, count, sealed, still });
    const puts = () => fs.readdirSync(at).filter((n) => n.startsWith("editors-typing.unread"));
    const long = new Date(Date.now() - 31 * 86400000);
    anew(); fs.writeFileSync(file, "First unreadable"); fs.utimesSync(file, long, long);
    const bad = start(); bad.handed();
    fs.writeFileSync(file, "Second unreadable"); bad.pageStarts(); bad.handed(); bad.pageStarts();
    const names = puts(), texts = names.map((n) => fs.readFileSync(path.join(at, n), "utf8")).sort();
    check("es67", texts.join() === "First unreadable,Second unreadable",
      "each record put by has a name of its own and is dated as it is put by, so the next start keeps it", { names, texts });
    const shut = (words) => Object.assign(entry(words), { shut: 0 });
    anew(); start().put([entry("Older words")]);
    on.on = false;
    const late = start(); late.handed(); late.put([shut("Offer typed meanwhile")]);
    on.on = true; late.closing();
    const offered = back(start());
    check("es68", offered.indexOf("Offer typed meanwhile") >= 0 && offered.indexOf("Older words") >= 0,
      "what was offered while the record could not be read is written by the quit once it can be", offered);
    const main = fs.readFileSync(path.join(ROOT, "shell", "main.js"), "utf8");
    const part = (from, to) => main.slice(main.indexOf(from), main.indexOf(to, main.indexOf(from)));
    const switchAside = (k, list) => new Function("theWindow", "askPage", "HIDE_WAIT_MS", "typingKept", "keptPicks", "editorsUnsaved",
      part("async function editorsAsideKept()", "async function switchGoes(") + "return editorsAsideKept;")({ isDestroyed: () => false }, async () => list, 1, k, (x) => x, () => true)();
    const beside = path.join(at, "editors-typing.beside.json");
    anew(); start().put([entry("Sealed before")]);
    const kept0 = fs.readFileSync(file);
    on.on = false;
    const one = await switchAside(start(), [entry("Typed since")]), two = await switchAside(start(), [entry("Typed later still")]);
    const untouched = fs.readFileSync(file).equals(kept0), besideHolds = holds(beside, "Typed since") && holds(beside, "Typed later still");
    if (fs.existsSync(beside)) fs.utimesSync(beside, long, long);
    on.on = true;
    const both = start(), got = back(both), all3 = ["Sealed before", "Typed since", "Typed later still"].every((x) => got.indexOf(x) >= 0);
    both.given([0, 1, 2], []);
    const merged = !fs.existsSync(beside) && !holds(file, "Typed since") && back(start()) === got;
    check("es69", one === true && two === true && untouched && besideHolds && all3 && merged,
      "an account switch passes over a sealed record that cannot be opened: what was typed since is kept beside it, both come back and are sealed again", { one, two, untouched, besideHolds, got, merged });
    anew(); start().put([entry("Old sealed words")]);
    const run = start(); run.handed();
    const kept1 = fs.readFileSync(file);
    on.on = false;
    const held = run.put([entry("Old sealed words"), entry("Typed since the read")]) === false && fs.readFileSync(file).equals(kept1) && !fs.existsSync(beside);
    /* the two ways the program ends with no close asked of the page */
    const quits = [];
    const stand = { quitting: () => { quits.push(1); } };
    let willQuit = null;
    new Function("app", "typingKept", "holdLetGo", "studioTray", "closeUseWatchers", "leadStoreMade", "endRelay", "let holdQuitting = false;\n"
      + part('app.on("will-quit"', 'app.on("window-all-closed"'))({ on: (_t, f) => { willQuit = f; } }, stand, () => {}, null, () => {}, null, () => {});
    willQuit();
    let ending = null;
    new Function("win", "typingKept", part('win.on("session-end"', "/* The maximise glyph"))({ on: (_t, f) => { ending = f; } }, stand);
    ending();
    if (run.quitting) run.quitting();
    const quitKept = holds(beside, "Typed since the read") && !holds(beside, "Old sealed words") && fs.readFileSync(file).equals(kept1);
    on.on = true;
    const after = back(start());
    check("es70", held && quits.length === 2 && quitKept && after.indexOf("Typed since the read") >= 0 && after.indexOf("Old sealed words") >= 0,
      "after a sealed read, encryption gone: nothing plain goes into the record, and a quit keeps what was typed since beside it", { held, quits: quits.length, quitKept, after });
    fs.rmSync(at, { recursive: true, force: true });
  }
  /* ---- es55 to es58: what was typed in a closed editor ----------------------------------------------------------------------------- */
  const barSays = (page) => page.evaluate(() => { const b = document.querySelector("#undo span"); return b && !document.querySelector("#undo").hidden ? b.textContent : ""; });
  const barUndo = async (page) => { const was = await tap(page, '#undo [data-act="card-undo"]'); await settle(page, 700); return was; };
  const barShut = async (page) => { await tap(page, '#undo [data-act="undo-close"]'); await settle(page, 300); };
  const TI = ' input.field[data-f="title"][data-l="en"]', BO = ' textarea[data-f="body"][data-l="en"]';
  /** A reply's window opened, `words` typed in its text, and closed by `how`. */
  const typeShut = async (page, id, words, how) => {
    const w = await openReply(page, id);
    await typeIn(page, w + BO, words);
    if (how === "Escape") { await page.keyboard.press("Escape"); await settle(page, 300); } else { await tap(page, w + ' [data-act="' + (how || "ce-cancel") + '"]'); await settle(page, 300); }
  };
  const bodyIn = async (page, id) => { const w = await winOf(page, id); return w ? valueOf(page, w + BO) : null; };
  const shutAll = async (page) => { let n = 0; while (n < 12 && (await barSays(page))) { await barShut(page); n++; } return n; };
  if (reach("es55")) {
    const q = await quay("Quay closed"), sh = (await S.openProject(q.dir)).draft.tags.find((t) => t.kind === "shelf").id;
    const ids = [q.a, q.b];
    for (const t of ["Third", "Fourth", "Fifth", "Sixth"]) ids.push((await S.addCard(q.dir, sh, t + " berth", "Words.")).card.id);
    BOOT = [{ dir: q.dir, name: q.name }];
    const page = await boot(browser, "en"), closed = await T(page, "Editor closed");
    await typeShut(page, q.a, "Typed and cancelled.");
    await renameRow(page, q.b, "Rope renamed");
    const later = { bar: await barSays(page), back: (await barUndo(page)) && (await bodyIn(page, q.a)) };
    await tap(page, (await winOf(page, q.a)) + ' [data-act="ed-x"]'); await settle(page, 300);
    await typeShut(page, q.b, "Closed by the X.", "ed-x");
    await typeShut(page, ids[2], "Closed by Escape.", "Escape");
    /* a later act's Undo stands first, and the closed editor's offer is back when it goes */
    await deleteRow(page, ids[5]);
    const over = await barSays(page);
    await barShut(page);
    const under = await barSays(page);
    await barUndo(page);
    const first = await bodyIn(page, ids[2]);
    await tap(page, (await winOf(page, ids[2])) + ' [data-act="ed-x"]'); await settle(page, 300);
    await barShut(page);                                  /* the third's is put away */
    await barUndo(page);
    const second = await bodyIn(page, q.b), gone = !(await winOf(page, ids[2]));
    await tap(page, (await winOf(page, q.b)) + ' [data-act="ed-x"]'); await settle(page, 300);
    await page.evaluate(() => document.activeElement && document.activeElement.blur());
    await page.keyboard.press("Escape"); await settle(page, 300);        /* Escape puts the second's away, one at a time */
    await barUndo(page);
    const third = await bodyIn(page, q.a);
    await tap(page, (await winOf(page, q.a)) + ' [data-act="ed-x"]'); await settle(page, 300);
    const emptied = await shutAll(page);
    for (const [i, id] of ids.slice(0, 5).entries()) await typeShut(page, id, "Round " + i);
    await typeShut(page, q.a, "Round 5");
    const all = await shutAll(page);
    check("es55", later.bar === closed && later.back === "Typed and cancelled." && /^Delet/.test(over) && under === closed
      && first === "Closed by Escape." && second === "Closed by the X." && gone && third === "Typed and cancelled." && emptied === 1 && all === 6
      && replyIn(q.dir, q.a).body.en === "The lamp is lit at dusk.",
      "a closed editor's typing stays offered through later saves, the last first, none dropped, put away one at a time", { later, over, under, first, second, gone, third, emptied, all });
    errs.push(...page.__errs); await page.close(); BOOT = HOME;
  }
  if (reach("es56")) {
    const q = await quay("Quay stepped"), sh = (await S.openProject(q.dir)).draft.tags.find((t) => t.kind === "shelf").id;
    const two = (await S.addTag(q.dir, "shelf", { en: "Fuel", pl: "Paliwo" })).tag.id;
    BOOT = [{ dir: q.dir, name: q.name }];
    const page = await boot(browser, "en");
    let w = await openReply(page, q.a);
    await typeIn(page, w + BO, "Stepped away from.");
    await tap(page, w + ' [data-act="ed-step"][data-d="1"]'); await settle(page, 600);
    const on = !!(await winOf(page, q.b)) && !!(await barSays(page));
    await tap(page, (await winOf(page, q.b)) + ' [data-act="ed-step"][data-d="-1"]'); await settle(page, 600);
    w = await winOf(page, q.a);
    const reply = { on, field: w ? await valueOf(page, w + BO) : null, dirty: !!w && (await dirty(page, w)), bar: await barSays(page) };
    await tap(page, w + ' [data-act="ed-x"]'); await settle(page, 300); await shutAll(page);
    w = await openTag(page, "categories", sh);
    const name = w + ' input[data-tw="text"][data-l="en"]';
    await typeIn(page, name, "Berths stepped");
    await tap(page, w + ' [data-act="ed-step"][data-d="1"]'); await settle(page, 600);
    await tap(page, w + ' [data-act="ed-step"][data-d="-1"]'); await settle(page, 600);
    const cat = { two, field: await valueOf(page, name), bar: await barSays(page) };
    check("es56", reply.on && reply.field === "Stepped away from." && reply.dirty && !reply.bar && cat.field === "Berths stepped" && !cat.bar,
      "stepping back to an entry brings its typing into the window, a reply's and a category's", { reply, cat });
    errs.push(...page.__errs); await page.close(); BOOT = HOME;
  }
  if (reach("es57")) {
    const q = await quay("Quay closed kept");
    BOOT = [{ dir: q.dir, name: q.name }];
    const lib = (await import("../src/typing-kept.cjs")).default, at = path.join(SCRATCH, "shut-kept"), file = path.join(at, "editors-typing.json");
    fs.mkdirSync(at, { recursive: true }); fs.rmSync(file, { force: true });
    const shell = () => { KEPT = lib.typingKept({ dir: () => at, write: (f, text) => fs.writeFileSync(f, text) }); };
    const kept = () => (fs.existsSync(file) ? fs.readFileSync(file, "utf8") : "");
    shell();
    let page = await boot(browser, "en");
    await typeShut(page, q.a, "Closed first.");
    await typeShut(page, q.b, "Closed second.");
    await settle(page, 1700);
    await page.close();                                   /* no close passes through the page */
    shell();
    page = await boot(browser, "en"); await settle(page, 900);
    const bar = await barSays(page), shutWins = !(await winOf(page, q.a)) && !(await winOf(page, q.b));
    const asks = await closeAsks(page);
    KEPT.closing();                                       /* the shell's own drop at a quit or a sign-out */
    const stays = kept().indexOf("Closed first.") >= 0 && kept().indexOf("Closed second.") >= 0;
    await barUndo(page);
    const last = await bodyIn(page, q.b);
    await tap(page, (await winOf(page, q.b)) + ' [data-act="ed-x"]'); await settle(page, 300);
    await barShut(page); await barShut(page); await settle(page, 300);
    const after = kept();
    check("es57", bar === (await T(page, "Editor closed")) && shutWins && !asks && stays && last === "Closed second." && after === "",
      "a closed editor's typing is kept on the disk through a kill and a confirmed close, and goes once put away", { bar, shutWins, asks, stays, last, after });
    errs.push(...page.__errs); await page.close(); BOOT = HOME; KEPT = null;
  }
  if (reach("es58")) {
    const q = await quay("Quay gone typing");
    BOOT = [{ dir: q.dir, name: q.name }];
    const page = await boot(browser, "en");
    let w = await openReply(page, q.a);
    await typeIn(page, w + BO, "Typed, then deleted.");
    await tap(page, w + ' [data-act="card-del"]'); await settle(page, 900);
    await renameRow(page, q.b, "Rope after");
    const bar = await barSays(page);
    await barUndo(page);
    const anew = await page.evaluate(() => { const f = document.querySelector('.edw:not([hidden]) #newCardBody'); return f ? f.value : null; });
    await tap(page, '.edw:not([hidden]) [data-act="ce-cancel"]'); await settle(page, 300); await shutAll(page);
    w = await openReply(page, q.b);
    await typeIn(page, w + BO, "English kept.");
    await tap(page, w + ' [data-act="ce-tab"][data-v="pl"]'); await settle(page, 300);
    await typeIn(page, w + ' textarea[data-f="body"][data-l="pl"]', "Po polsku.");
    await tap(page, w + ' [data-act="ce-cancel"]'); await settle(page, 300);
    /* the removal's own Confirm, pressed as es34 presses it */
    await page.evaluate(() => { const b = document.createElement("button"); b.setAttribute("data-act", "lang-go"); b.setAttribute("data-v", "pl"); b.hidden = true; document.body.appendChild(b); b.click(); b.remove(); });
    await settle(page, 900);
    const langs = (await S.openProject(q.dir)).draft.langs.map((l) => l.code).join();
    await barUndo(page);
    const held = await page.evaluate(() => JSON.stringify(window.STUDIO_HOLD.aside()));
    check("es58", bar === (await T(page, "Editor closed")) && anew === "Typed, then deleted." && langs === "en" && held.indexOf("English kept.") >= 0 && held.indexOf("Po polsku") < 0,
      "a deleted reply's typing is offered after a later save and opens as a new one; a language removed leaves it too", { bar, anew, langs, held: held.slice(0, 600) });
    errs.push(...page.__errs); await page.close(); BOOT = HOME;
  }

  if (reach("es59")) {
    const q = await quay("Quay primary"), sc = (await S.addTag(q.dir, "request", { en: "with a lamp", pl: "z lampą" }, { en: "a lamp", pl: "lampa" })).tag.id;
    BOOT = [{ dir: q.dir, name: q.name }];
    const page = await boot(browser, "en");
    const primary = () => page.evaluate(() => { const b = document.createElement("button"); b.setAttribute("data-act", "lang-up"); b.setAttribute("data-v", "pl");
      b.setAttribute("data-places", "1"); b.hidden = true; document.body.appendChild(b); b.click(); b.remove(); });
    const langs = async () => (await S.openProject(q.dir)).draft.langs.map((l) => l.code).join();
    const W = '.edw[data-wk^="card"]:not([hidden]) ';
    await act(page, "card-new"); await settle(page, 300);
    await typeIn(page, "#newCard", "Gate code"); await typeIn(page, "#newCardBody", "It is on the slip.");
    await tap(page, W + '[data-act="ce-tab"][data-v="pl"]'); await settle(page, 300);
    await typeIn(page, "#newCard_pl", "Kod bramy"); await typeIn(page, "#newCardBody_pl", "Jest na kwicie.");
    SENT.length = 0;
    await primary(); await settle(page, 600);
    const held = { sent: sent("moveLang").length, up: await shown(page, ".edw[data-wk^=\"card\"]"), langs: await langs() };
    held.why = await page.evaluate((w) => document.body.textContent.indexOf(w) >= 0, await T(page, "The primary language cannot change until then."));
    let scen = null, moved = "", staged = [];
    if (held.sent === 0) {
    await tap(page, W + '[data-act="ce-cancel"]'); await settle(page, 300);
    await typeIn(page, (await openTag(page, "intents", sc)) + ' input[data-tw="text"][data-l="en"]', "held scenario");
    await primary(); await settle(page, 600);
    scen = { sent: sent("moveLang").length, langs: await langs() };
    await tap(page, '.edw:not([hidden]) [data-act="tw-cancel"]'); await settle(page, 300);
    await shutAll(page);
    /* the new reply closed again, the offer standing through the move */
    await tap(page, '#rail [data-act="section"][data-v="cards"]'); await settle(page, 300);
    await act(page, "card-new"); await settle(page, 300);
    await typeIn(page, "#newCard", "Gate code"); await typeIn(page, "#newCardBody", "It is on the slip.");
    await tap(page, W + '[data-act="ce-tab"][data-v="pl"]'); await settle(page, 300);
    await typeIn(page, "#newCard_pl", "Kod bramy"); await typeIn(page, "#newCardBody_pl", "Jest na kwicie.");
    await tap(page, W + '[data-act="ce-cancel"]'); await settle(page, 300);
    await primary(); await settle(page, 600);
    await tap(page, '#dlg [data-act="lang-primary-go"]'); await settle(page, 900);
    moved = await langs();
    await barUndo(page);
    staged = await page.evaluate(() => { const x = (window.STUDIO_HOLD.aside() || []).find((y) => y.w && !y.w.id && y.shut === undefined);
      const s = x ? x.w.staged : {}; return [s.newCard, s.newCardBody, s.newCard_en, s.newCardBody_en, s.newCard_pl || "", s.newCardBody_pl || ""]; });
    }
    check("es59", held.sent === 0 && held.up && held.why && held.langs === "en,pl" && !!scen && scen.sent === 0 && scen.langs === "en,pl" && moved === "pl,en"
      && J(staged) === J(["Kod bramy", "Jest na kwicie.", "Gate code", "It is on the slip.", "", ""]),
      "a change of the primary language waits for editors holding typing, and a closed new reply comes back with each language in its field", { held, scen, moved, staged });
    errs.push(...page.__errs); await page.close(); BOOT = HOME;
  }

  if (reach("es60")) {
    const q = await quay("Quay primary moved");
    BOOT = [{ dir: q.dir, name: q.name }];
    const lib = (await import("../src/typing-kept.cjs")).default, at = path.join(SCRATCH, "moved-kept"), file = path.join(at, "editors-typing.json");
    fs.mkdirSync(at, { recursive: true }); fs.rmSync(file, { force: true });
    const shell = () => { KEPT = lib.typingKept({ dir: () => at, write: (f, text) => fs.writeFileSync(f, text) }); };
    shell();
    let page = await boot(browser, "en");
    const W = '.edw[data-wk^="card"]:not([hidden]) ';
    await act(page, "card-new"); await settle(page, 300);
    await typeIn(page, "#newCard", "Gate code"); await typeIn(page, "#newCardBody", "It is on the slip.");
    await tap(page, W + '[data-act="ce-tab"][data-v="pl"]'); await settle(page, 300);
    await typeIn(page, "#newCard_pl", "Kod bramy"); await typeIn(page, "#newCardBody_pl", "Jest na kwicie.");
    await settle(page, 1700);
    await page.close();
    await S.moveLang(q.dir, "pl", -1, { confirm: true });   /* another computer's doing */
    shell();
    page = await boot(browser, "en"); await settle(page, 900);
    const shownField = await valueOf(page, W + "#newCard");
    const staged = await page.evaluate(() => { const x = (window.STUDIO_HOLD.aside() || []).find((y) => y.w && !y.w.id);
      const s = x ? x.w.staged : {}; return [s.newCard, s.newCardBody, s.newCard_en, s.newCardBody_en, s.newCard_pl || "", s.newCardBody_pl || ""]; });
    check("es60", shownField === "Kod bramy" && J(staged) === J(["Kod bramy", "Jest na kwicie.", "Gate code", "It is on the slip.", "", ""]),
      "a new reply left open comes back with each language in its field after another computer changed the primary one", { shownField, staged });
    errs.push(...page.__errs); await page.close(); BOOT = HOME; KEPT = null;
  }

  if (reach("es61")) {
    const q = await quay("Quay removed");
    BOOT = [{ dir: q.dir, name: q.name }, HOME[0]];
    const lib = (await import("../src/typing-kept.cjs")).default, at = path.join(SCRATCH, "gone-kept"), file = path.join(at, "editors-typing.json");
    fs.mkdirSync(at, { recursive: true }); fs.rmSync(file, { force: true });
    const shell = () => { KEPT = lib.typingKept({ dir: () => at, write: (f, text) => fs.writeFileSync(f, text) }); };
    const kept = () => (fs.existsSync(file) ? fs.readFileSync(file, "utf8") : "");
    const hit = async (page, a, dir) => { await page.evaluate((x, d) => { const b = document.createElement("button"); b.setAttribute("data-act", x);
      if (d) b.setAttribute("data-dir", d); b.hidden = true; document.body.appendChild(b); b.click(); b.remove(); }, a, dir || ""); await settle(page, 600); };
    shell();
    let page = await boot(browser, "en");
    await typeShut(page, q.a, "Closed, then removed.");
    await settle(page, 1700);
    await hit(page, "to-projects");
    await hit(page, "project-remove", q.dir);
    await tap(page, '#undo [data-act="project-undo"]'); await settle(page, 600);
    const undone = kept().indexOf("Closed, then removed.") >= 0;
    await hit(page, "project-remove", q.dir);
    await barShut(page); await settle(page, 900);
    const final = REMOVED.indexOf(q.dir) >= 0 && kept().indexOf("Closed, then removed.") < 0;
    await page.close();
    /* typing closed in a catalog, then given back by starts that list it and starts that do not */
    const far = await quay("Quay elsewhere");
    fs.rmSync(file, { force: true });
    BOOT = [{ dir: far.dir, name: far.name }, HOME[0]];
    shell();
    page = await boot(browser, "en");
    const closed = await T(page, "Editor closed");
    await typeShut(page, far.a, "Closed far away.");
    await settle(page, 1700);
    const entry = JSON.parse(kept() || '{"open":[]}').open[0] || { w: {} };
    await page.close();
    /* as a wrong clock, or a long absence, could have dated it: no date drops it */
    const aged = Object.assign({}, entry, { since: Date.now() - 400 * 86400000 });
    const starts = async (kind, x) => {
      fs.writeFileSync(file, JSON.stringify({ format: 1, due: [], open: [x] }));
      BOOT = kind === "listed" ? [{ dir: far.dir, name: far.name }, HOME[0]] : [HOME[0]];
      shell();
      page = await boot(browser, "en"); await settle(page, 1700);
    };
    const still = () => kept().indexOf("Closed far away.") >= 0;
    const open = async () => { await hit(page, "to-project", far.dir); await settle(page, 900); return (await barSays(page)) === closed; };
    await starts("listed", aged);
    const back = still() && (await barSays(page)) === closed;
    await page.close();
    await starts("unlisted", entry);
    const waits = still() && !(await barSays(page));
    const opened = await open();
    await page.close();
    await starts("unlisted", aged);
    const stays = still();
    const later = await open();
    check("es61", !!entry.w.kind && undone && final && back && waits && opened && stays && later,
      "typing closed in a removed catalog leaves the disk once the removal is final; typing of a catalog listed nowhere is kept whatever its age, and offered when that catalog is opened",
      { undone, final, back, waits, opened, stays, later });
    errs.push(...page.__errs); await page.close(); BOOT = HOME; KEPT = null;
  }

  /* ---- es32: Reset defaults over editors in two catalogs -------------------------------------------------------------------------- */
  const toTab = async (page, d) => { await page.evaluate((x) => document.querySelector('.tab[data-act="to-project"][data-dir="' + CSS.escape(x) + '"]').click(), d); await settle(page, 600); };
  const toSection = async (page, v) => { await tap(page, '#rail [data-act="section"][data-v="' + v + '"]'); await settle(page, 400); };
  const asked = (page) => page.evaluate(() => (document.querySelector('#dlg [data-act="studio-close-go"]') ? (document.querySelector("#dlg p") || {}).textContent || "" : null));
  if (reach("es32")) {
    const q = await quay("Quay reset"), r = await quay("Quay reset two");
    BOOT = [{ dir: q.dir, name: q.name }, { dir: r.dir, name: r.name }];
    const page = await boot(browser, "en");
    await typeIn(page, (await openReply(page, q.a)) + ' textarea[data-f="body"][data-l="en"]', "Held in one.");
    await minimise(page, await winOf(page, q.a)); await toTab(page, r.dir);
    await typeIn(page, (await openReply(page, r.a)) + ' textarea[data-f="body"][data-l="en"]', "Held in two.");
    await minimise(page, await winOf(page, r.a));
    const press = async () => { await act(page, "reset-defaults"); await settle(page, 500); };
    await press();
    const first = { said: await asked(page), sent: sent("resetDefaults").length };
    await tap(page, '#dlg [data-act="cover-close"]'); await settle(page, 300);
    const stayed = sent("resetDefaults").length === 0 && (await closeAsks(page));
    RESET_REFUSED = true; await press(); await tap(page, '#dlg [data-act="studio-close-go"]'); await settle(page, 500); RESET_REFUSED = false;
    const refused = { sent: sent("resetDefaults").length, kept: await closeAsks(page) };
    await press(); await tap(page, '#dlg [data-act="studio-close-go"]'); await settle(page, 600);
    const done = { sent: sent("resetDefaults").length, tabs: await page.evaluate(() => document.querySelectorAll('.tab[data-act="to-project"]').length), asks: await closeAsks(page) };
    const many = await T(page, "Editors with unsaved changes that will be lost: {N}.", { N: 2 });
    check("es32", first.said === many && first.sent === 0 && stayed && refused.sent === 1 && refused.kept && done.sent === 2 && done.tabs === 0 && !done.asks,
      "Reset defaults over editors holding changes in two catalogs asks first; Cancel sends nothing, a refused reset keeps them, an answered one drops them", { first, stayed, refused, done });
    errs.push(...page.__errs); await page.close(); BOOT = HOME;
  }

  /* ---- es33: Insert variable in the second of two open replies ---------------------------------------------------------------------- */
  if (reach("es33")) {
    const q = await quay("Quay insert");
    BOOT = [{ dir: q.dir, name: q.name }];
    const page = await boot(browser, "en");
    const one = await openReply(page, q.a); await minimise(page, one);
    const two = await openReply(page, q.b), body = ' textarea[data-f="body"][data-l="en"]';
    await typeIn(page, two + body, "A rope for ");
    await tap(page, two + ' [data-act="vr-insert"][data-l="en"]'); await settle(page, 300);
    const menus = { two: await page.evaluate((w) => document.querySelectorAll(w + " .vr-insm").length, two), one: await page.evaluate((w) => document.querySelectorAll(w + " .vr-insm").length, one) };
    const name = await page.evaluate((w) => { const b = Array.from(document.querySelectorAll(w + ' [data-act="vr-ins"]')).find((x) => !/GENDER|DAYPART/.test(x.getAttribute("data-v"))); if (b) b.click(); return b ? b.getAttribute("data-v") : ""; }, two);
    await settle(page, 400);
    const put = { one: await valueOf(page, one + body), two: await valueOf(page, two + body) };
    await tap(page, two + ' [data-act="ce-save"]'); await settle(page, 900);
    const disk33 = { a: replyIn(q.dir, q.a).body.en, b: replyIn(q.dir, q.b).body.en };
    const want = "A rope for {" + name + "}";
    check("es33", !!name && menus.two === 1 && menus.one === 0 && put.two === want && put.one === "The lamp is lit at dusk." && disk33.b === want && disk33.a === put.one,
      "Insert variable goes into the reply whose window it was pressed in, its menu there alone", { one, two, name, menus, put, disk33 });
    errs.push(...page.__errs); await page.close(); BOOT = HOME;
  }

  /* ---- es34: no act on a whole catalog goes past a held editor ------------------------------------------------------------------------ */
  if (reach("es34")) {
    const q = await quay("Quay whole");
    BOOT = [{ dir: q.dir, name: q.name }];
    const page = await boot(browser, "en"), said = await T(page, "An editor of this catalog has unsaved changes. Save or cancel them first.");
    const w = await openReply(page, q.a);
    await typeIn(page, w + ' textarea[data-f="body"][data-l="en"]', "Held over it all.");
    const went = {};
    for (const [name, verb, attr] of [["lang-go", "removeLang", { "data-v": "pl" }], ["export-cards", "csvPick", {}],
      ["ar-restore", "restoreEdition", { "data-id": "2026-01" }]]) {
      await minimise(page, w); SENT.length = 0;
      await page.evaluate((a, m) => { const b = document.createElement("button"); b.setAttribute("data-act", a); Object.keys(m).forEach((k) => b.setAttribute(k, m[k])); b.hidden = true; document.body.appendChild(b); b.click(); b.remove(); }, name, attr);
      await settle(page, 600);
      went[name] = { sent: verb ? sent(verb).length : 0, up: await shown(page, w), said: await page.evaluate((x) => document.body.textContent.indexOf(x) >= 0, said), cover: await page.evaluate(() => !!document.querySelector("#dlg button")) };
      await tap(page, '#dlg [data-act="cover-close"]'); await settle(page, 200);
    }
    const langs34 = (await S.openProject(q.dir)).draft.langs.map((l) => l.code).join();
    check("es34", Object.keys(went).every((k) => went[k].sent === 0 && went[k].up && went[k].said && !went[k].cover) && langs34 === "en,pl",
      "a language's removal, a linked copy, Export replies and a revision's restore each wait for an editor holding changes, brought forward with the sentence", { went, langs34 });
    errs.push(...page.__errs); await page.close(); BOOT = HOME;
  }

  /* ---- es38: Publish over an editor holding changes ------------------------------------------------------------------------------------- */
  if (reach("es38")) {
    const q = await quay("Quay publish"), share = path.join(SCRATCH, "share-publish");
    fs.mkdirSync(share, { recursive: true });
    await setFolder(q.dir, share);
    await S.saveCard(q.dir, q.b, { body: { en: "We will refund the delivery cost if it does not arrive by Friday." } });
    BOOT = [{ dir: q.dir, name: q.name }]; PUB = q.dir;
    const page = await boot(browser, "en"), body = ' textarea[data-f="body"][data-l="en"]', words = "Held over the publish.";
    const press = async (name, attrs, ms) => { await page.evaluate((a, m) => { const b = document.createElement("button"); b.setAttribute("data-act", a);
      Object.keys(m).forEach((k) => b.setAttribute(k, m[k])); b.hidden = true; document.body.appendChild(b); b.click(); b.remove(); }, name, attrs || {}); await settle(page, ms || 700); };
    const lines = () => page.evaluate(() => { const e = document.querySelector('.edw[data-kind="publish"]'), up = !!e && e.getClientRects().length > 0; return { up, text: up ? e.textContent : "" }; });
    const eds1 = await T(page, "One editor has unsaved changes. They are not published."), PW = '.edw[data-kind="publish"]';
    const sorry = await T(page, "An editor of this catalog has unsaved changes. Save or cancel them first.");
    await press("publish");
    const none = await lines();
    await tap(page, PW + ' [data-act="ed-x"]'); await settle(page);
    /* one finding answered in Review, written at once */
    await press("disc-review", {}, 900);
    await press("stk-a", { "data-a": "no" });
    await toSection(page, "cards");
    const w = await openReply(page, q.a);
    await typeIn(page, w + body, words);
    await minimise(page, w);
    await press("publish");
    const opened = await lines();
    /* the list's Undo: one that leaves the reply in the editor alone, and the one that would take that reply out */
    const of = (id) => CHANGES.filter((e) => (e.cards || []).length === 1 && e.cards[0].id === id);
    const edit = of(q.b).find((e) => e.cards[0].was), add = of(q.a).find((e) => !e.cards[0].was);
    await press("pr-undo", { "data-n": String(edit && edit.n) });
    const after = await lines(), back = replyIn(q.dir, q.b).body.en;
    await press("pr-undo", { "data-n": String(add && add.n) });
    const held = { on: !!replyIn(q.dir, q.a), said: (await lines()).text.indexOf(sorry) >= 0, value: await valueOf(page, w + body) };
    await settle(page, 1100); /* Publish takes no press for a plan's first second */
    await press("do-publish", {}, 300);
    /* the window stays after the press; its number then moves on */
    await page.waitForFunction((q) => /rev\s2/.test((document.querySelector(q + " .pb-rev") || {}).textContent || ""), { timeout: 15000 }, PW);
    await tap(page, PW + ' .foot [data-act="ed-x"]');
    await settle(page, 500);
    const landed = { rev: (await S.openProject(q.dir)).project.rev, value: await valueOf(page, w + body), dirty: await dirty(page, w), disk: (replyIn(q.dir, q.a) || { body: {} }).body.en };
    /* back in the window: its button brings the editor in its place, where one window fits */
    await press("publish");
    const again = await lines();
    await tap(page, PW + ' [data-act="pr-eds"]'); await settle(page, 400);
    const shownNow = { up: await shown(page, w), beside: (await lines()).up };
    await tap(page, w + ' [data-act="ce-save"]'); await settle(page, 900);
    const saved = { disk: (replyIn(q.dir, q.a) || { body: {} }).body.en, dirty: await dirty(page, w), note: await noteIn(page, w),
      said: await page.evaluate((x) => { const e = document.querySelector(x + " [data-err]"); return e ? e.textContent : ""; }, w) };
    const has = (x, s) => x.text.indexOf(s) >= 0;
    check("es38", none.up && !has(none, "unsaved changes") && opened.up && has(opened, eds1)
      && back === "A spare rope is in the shed." && has(after, eds1)
      && held.on && held.said && held.value === words && landed.rev === 1 && landed.value === words && landed.dirty && landed.disk === "The lamp is lit at dusk."
      && has(again, eds1) && shownNow.up && !shownNow.beside && saved.disk === words && !saved.dirty && !saved.note && !saved.said,
      "Publish opens over an unsaved editor after an answer in Review and counts the editor; the editor keeps its words through an Undo, the publish and the re-read, and saves after it",
      { none: none.up, opened: { up: opened.up, eds: has(opened, eds1) }, edit: edit && edit.n, add: add && add.n, back, after: { eds: has(after, eds1) }, held, landed, again: has(again, eds1), shownNow, saved });
    errs.push(...page.__errs); await page.close(); BOOT = HOME; PUB = "";
  }

  /* ---- es35 and es36: a new variable begun and not created ------------------------------------------------------------------------------- */
  if (reach("es35", "es36")) {
    const q = await quay("Quay vars"), r = await quay("Quay vars two");
    BOOT = [{ dir: q.dir, name: q.name }, { dir: r.dir, name: r.name }];
    const page = await boot(browser, "en"), about = '.edw[data-wk^="variable"] [data-vr="about"]', words = "Where the boat lies";
    const begun = () => page.evaluate((a) => { const f = document.querySelector(a); return f && f.getClientRects().length ? f.value : null; }, about);
    await toSection(page, "variables"); await page.waitForFunction(() => !!document.querySelector('#main [data-act="vr-new"]'), { timeout: 8000 });
    await tap(page, '#main [data-act="vr-new"]'); await settle(page, 300);
    UNSAVED.length = 0;
    await typeIn(page, about, words);
    const told = UNSAVED[UNSAVED.length - 1] === true;
    await toTab(page, r.dir); await toSection(page, "variables"); await page.waitForFunction(() => !!document.querySelector('#main [data-act="vr-new"]'), { timeout: 8000 });
    const other = await begun();
    await toTab(page, q.dir); await toSection(page, "variables");
    const back = await begun();
    check("es35", other === null && back === words, "a new variable begun in one catalog stands in no other's tab, and in its own on the way back", { other, back });
    await toTab(page, r.dir);
    await page.evaluate((x) => document.querySelector('[data-act="tab-x"][data-dir="' + CSS.escape(x) + '"], .tab[data-dir="' + CSS.escape(x) + '"] .x, .tab[data-dir="' + CSS.escape(x) + '"] [data-act]').click(), q.dir);
    await settle(page, 700);
    const kept = { tab: await page.evaluate((x) => !!document.querySelector('.tab[data-act="to-project"][data-dir="' + CSS.escape(x) + '"]'), q.dir), words: await begun(), asks: await closeAsks(page), told };
    check("es36", kept.tab && kept.words === words && kept.asks && told, "its catalog's tab does not close over it, Studio's close asks, and the shell is told as it is typed", kept);
    errs.push(...page.__errs); await page.close(); BOOT = HOME;
  }

  /* ---- es37: the practice catalog with a change its list could not take --------------------------------------------------------------- */
  if (reach("es37")) {
    const copy = path.join(SCRATCH, "practice.ec"), stays = [];
    practiceCopy(copy);
    for (const first of ["listed", "missing"]) {
      const d = (await S.addSample(path.join(SCRATCH, "sample-" + first), "en", { file: copy })).dir, at = path.join(d, "changes.json");
      const ids = (await S.openProject(d)).draft.cards.map((c) => c.id), save = (id) => S.saveCard(d, id, { body: { en: "A changed line." } });
      const missed = async () => { const was = fs.existsSync(at); if (was) fs.renameSync(at, at + ".aside"); fs.mkdirSync(at); const r = await save(ids[1]); fs.rmdirSync(at);
        if (was) fs.renameSync(at + ".aside", at); return r.unlisted; };
      let lost;
      if (first === "listed") { await save(ids[0]); lost = await missed(); }
      else { await S.saveFacts(d, "Open at eight."); lost = await missed(); await save(ids[0]); }
      for (const e of (await S.changesSince(d)).list) await S.undoChange(d, e.n);
      const p = JSON.parse(fs.readFileSync(path.join(d, "project.json"), "utf8")), left = await S.changesSince(d);
      stays.push({ lost, edited: !!p.edited, listed: left.list.length, note: left.note && left.note.kind, text: replyIn(d, ids[1]).body.en });
    }
    check("es37", stays.every((x) => x.lost && x.edited && x.listed === 0 && x.note === "unlisted" && x.text === "A changed line."),
      "a practice catalog whose draft holds a change missing from its list stays edited once every listed change is undone, the missing one made last or first", stays);
  }

  /* ---- es47 to es51: the typing kept on this computer's disk ------------------------------------------------------------------------ */
  const PAUSE = 1700, KEPT_DIR = path.join(SCRATCH, "kept"), KEPT_FILE = path.join(KEPT_DIR, "editors-typing.json");
  let WRITE_REFUSED = false;
  const keptText = () => { try { return fs.readFileSync(KEPT_FILE, "utf8"); } catch (e) { return ""; } };
  /* the shell's side as a Studio just started has it: nothing in memory, the file as it was left */
  const keptAnew = async (none) => {
    if (none) fs.rmSync(KEPT_FILE, { force: true });
    const lib = await import("../src/typing-kept.cjs").then((m) => m.default, () => null);
    fs.mkdirSync(KEPT_DIR, { recursive: true });
    KEPT_SENT = [];
    KEPT = lib && lib.typingKept({ dir: () => KEPT_DIR, write: (at, text) => { if (WRITE_REFUSED) throw Object.assign(new Error("held"), { code: "EBUSY" }); fs.writeFileSync(at, text); } });
  };
  const TITLE = ' input[data-f="title"][data-l="en"]', BODY = ' textarea[data-f="body"][data-l="en"]';
  const launch = () => puppeteer.launch({ executablePath, headless: true, args: ["--no-first-run", "--no-default-browser-check", "--disable-gpu"] });
  if (reach("es47")) {
    const q = await quay("Quay killed"), sc = (await S.addTag(q.dir, "request", { en: "with a lamp", pl: "z lampą" }, { en: "a lamp", pl: "lampa" })).tag.id;
    const sh = (await S.openProject(q.dir)).draft.tags.find((t) => t.kind === "shelf").id;
    BOOT = [{ dir: q.dir, name: q.name }];
    await keptAnew(true);
    const doomed = await launch();
    let page = await boot(doomed, "en");
    await typeIn(page, (await openReply(page, q.a)) + BODY, "Typed in a reply.");
    await act(page, "card-new"); await settle(page, 300);
    await typeIn(page, "#newCard", "Typed in a new reply");
    await typeIn(page, (await openTag(page, "intents", sc)) + ' input[data-tw="text"][data-l="en"]', "typed in a scenario");
    await typeIn(page, (await openTag(page, "categories", sh)) + ' input[data-tw="text"][data-l="en"]', "Typed in a category");
    await act(page, "eds-rest"); await settle(page, 300);
    await toSection(page, "variables"); await page.waitForFunction(() => !!document.querySelector('#main [data-act="vr-new"]'), { timeout: 8000 });
    await tap(page, '#main [data-act="vr-new"]'); await settle(page, 300);
    await typeIn(page, '.edw[data-wk^="variable"]:not([hidden]) [data-vr="about"]', "Typed in a variable");
    await sleep(PAUSE);
    errs.push(...page.__errs);
    /* ended as Windows ends it: the process gone, no close, no unload */
    const gone = new Promise((r) => doomed.process().once("exit", r));
    doomed.process().kill("SIGKILL"); await gone; await doomed.close().catch(() => {});
    await keptAnew();
    page = await boot(browser, "en"); await settle(page, 900);
    const all = await page.evaluate(() => JSON.stringify(window.STUDIO_HOLD.aside()));
    const back = Object.fromEntries(["Typed in a reply.", "Typed in a new reply", "typed in a scenario", "Typed in a category", "Typed in a variable"].map((x) => [x, all.indexOf(x) >= 0]));
    const asks = await closeAsks(page);
    /* four windows do not all fit, so the reply's stands aside until it is asked for */
    await toSection(page, "cards"); const w = await openReply(page, q.a), field = await valueOf(page, w + BODY), marked = await dirty(page, w);
    await page.evaluate((x) => { document.querySelector(x + ' [data-act="ce-save"]').click(); }, w); await settle(page, 900);
    check("es47", Object.values(back).every(Boolean) && field === "Typed in a reply." && marked && asks && replyIn(q.dir, q.a).body.en === "Typed in a reply.",
      "Studio killed a pause after typing: every editor is back at the next start with its text, unsaved, and Save writes it", { back, field, marked, asks });
    errs.push(...page.__errs); await page.close(); BOOT = HOME; KEPT = null;
  }

  if (reach("es48")) {
    const q = await quay("Quay kept");
    BOOT = [{ dir: q.dir, name: q.name }];
    await keptAnew(true);
    const page = await boot(browser, "en"), held = (x) => keptText().indexOf(x) >= 0;
    const w = await openReply(page, q.a);
    KEPT_SENT.length = 0;
    await page.evaluate((s) => { const f = document.querySelector(s); f.focus(); f.select(); }, w + BODY);
    await page.keyboard.type("Forty keys pressed and one write after all", { delay: 25 });
    const during = KEPT_SENT.length;
    await sleep(PAUSE);
    const after = KEPT_SENT.length, typed = held("one write after all");
    await sleep(PAUSE);
    const idle = KEPT_SENT.length;
    await tap(page, w + ' [data-act="ce-save"]'); await settle(page, 900);
    const saved = replyIn(q.dir, q.a).body.en, afterSave = fs.existsSync(KEPT_FILE);
    const ends = {};
    for (const how of ["ce-cancel", "ed-x"]) {
      const v = (await winOf(page, q.b)) || (await openReply(page, q.b));
      await typeIn(page, v + TITLE, "Held for " + how); await sleep(PAUSE);
      const on = held("Held for " + how);
      await tap(page, v + ' [data-act="' + how + '"]'); await settle(page, 300);
      const offered = held("Held for " + how);
      await act(page, "undo-close"); await settle(page, 300);
      ends[how] = on && offered && !fs.existsSync(KEPT_FILE);
    }
    /* a reply cancelled within the pause is written at once for its offer, and goes with it */
    const v = await openReply(page, q.b);
    await typeIn(page, v + TITLE, "For a moment");
    await tap(page, v + ' [data-act="ce-cancel"]'); await sleep(PAUSE);
    const at = held("For a moment");
    await act(page, "undo-close"); await settle(page, 300);
    const brief = at && !fs.existsSync(KEPT_FILE);
    /* the close confirmed: the shell drops the file as it quits, and the page writes nothing after it */
    const u = await openReply(page, q.b);
    await typeIn(page, u + TITLE, "Lost by choice"); await sleep(PAUSE);
    await page.evaluate(() => { window.dispatchEvent(new Event("beforeunload", { cancelable: true })); }); await settle(page, 300);
    const m = KEPT_SENT.length;
    await tap(page, '#dlg [data-act="studio-close-go"]'); KEPT.closing(); await sleep(PAUSE);
    const confirmed = KEPT_SENT.length === m && !fs.existsSync(KEPT_FILE);
    check("es48", during === 0 && after === 1 && idle === 1 && typed && saved === "Forty keys pressed and one write after all" && !afterSave && ends["ce-cancel"] && ends["ed-x"] && brief && confirmed,
      "typing is written once after a pause and never on every key, and is gone from the disk at Save, with a closed editor's offer put away, and by a close confirmed", { during, after, idle, typed, saved, afterSave, ends, brief, confirmed });
    errs.push(...page.__errs); await page.close(); BOOT = HOME; KEPT = null; QUIT = 0;
  }
  if (reach("es49")) {
    const q = await quay("Quay refused");
    BOOT = [{ dir: q.dir, name: q.name }];
    await keptAnew(true);
    const page = await boot(browser, "en"), w = await openReply(page, q.a);
    WRITE_REFUSED = true;
    await typeIn(page, w + TITLE, "First words"); await sleep(PAUSE);
    const tried = KEPT_SENT.length, none = keptText() === "";
    const quiet = await page.evaluate(() => !document.querySelector("#dlg [data-act]") && !/could not|cannot|not written/i.test((document.querySelector("#eds") || {}).textContent || ""));
    WRITE_REFUSED = false;
    await page.keyboard.type(" and more", { delay: 5 }); await sleep(PAUSE);
    const then = keptText().indexOf("First words and more") >= 0;
    check("es49", tried === 1 && none && quiet && then, "a write the disk refuses says nothing and is tried again at the next pause", { tried, none, quiet, then });
    errs.push(...page.__errs); await page.close(); BOOT = HOME; KEPT = null;
  }
  if (reach("es50")) {
    const q = await quay("Quay meanwhile");
    BOOT = [{ dir: q.dir, name: q.name }];
    await keptAnew(true);
    let page = await boot(browser, "en");
    await typeIn(page, (await openReply(page, q.a)) + BODY, "Typed here."); await sleep(PAUSE);
    errs.push(...page.__errs); await page.close();
    await S.saveCard(q.dir, q.a, { body: { en: "Saved on another computer." }, title: { en: "Lamp burning" } });
    await keptAnew();
    page = await boot(browser, "en"); await settle(page, 700);
    const w = await winOf(page, q.a), got = w ? { body: await valueOf(page, w + BODY), title: await valueOf(page, w + TITLE), note: await noteIn(page, w) } : null;
    const line = await T(page, "This reply changed elsewhere while it was open. Save keeps what is written here; Cancel leaves the change made there.");
    check("es50", !!got && got.body === "Typed here." && got.title === "Lamp burning" && got.note === line && replyIn(q.dir, q.a).body.en === "Saved on another computer.",
      "a reply saved elsewhere while its typing waited comes back with the typing, the other fields as saved, and the line about the change", got);
    errs.push(...page.__errs); await page.close(); BOOT = HOME; KEPT = null;
  }
  if (reach("es51")) {
    const q = await quay("Quay damaged");
    BOOT = [{ dir: q.dir, name: q.name }];
    await keptAnew(true);
    let page = await boot(browser, "en");
    await typeIn(page, (await openReply(page, q.b)) + TITLE, "Good words"); await sleep(PAUSE);
    errs.push(...page.__errs); await page.close();
    /* an entry that reads and is no editor stands before the good one */
    const good = JSON.parse(keptText()), bad = { dir: q.dir, w: { kind: "card", id: q.a, hold: { card: null, base: null, patch: null } } };
    fs.writeFileSync(KEPT_FILE, JSON.stringify(Object.assign({}, good, { due: [bad] })));
    await keptAnew();
    page = await boot(browser, "en"); await settle(page, 700);
    const w = await winOf(page, q.b), one = { title: w ? await valueOf(page, w + TITLE) : null, bad: await winOf(page, q.a), due: (JSON.parse(keptText() || "{}").due || []).length, errs: page.__errs.length };
    await page.close();
    fs.writeFileSync(KEPT_FILE, '{"format":1,"due":[],"open":[{"dir":"x","w":{"kind":"ca');
    await keptAnew();
    page = await boot(browser, "en"); await settle(page, 500);
    const put = path.join(KEPT_DIR, "editors-typing.unread.json");
    const two = { starts: await page.evaluate(() => document.querySelectorAll("#main tr.pick").length >= 2), aside: fs.existsSync(put) && !fs.existsSync(KEPT_FILE), none: !(await winOf(page, q.b)) };
    await typeIn(page, (await openReply(page, q.b)) + TITLE, "Kept again"); await sleep(PAUSE);
    two.again = keptText().indexOf("Kept again") >= 0;
    check("es51", one.title === "Good words" && !one.bad && one.due === 1 && !one.errs && two.starts && two.aside && two.none && two.again,
      "typing that cannot be put back stays kept and holds back no other; a record that does not read is put by, the start goes on and typing is kept again", { one, two });
    errs.push(...page.__errs); await page.close(); BOOT = HOME; KEPT = null;
  }

  if (reach("es52")) {
    const q = await quay("Quay twice new");
    BOOT = [{ dir: q.dir, name: q.name }];
    await keptAnew(true);
    let page = await boot(browser, "en");
    await act(page, "card-new"); await settle(page, 300);
    await typeIn(page, "#newCard", "New reply one"); await sleep(PAUSE);
    errs.push(...page.__errs); await page.close();
    const first = JSON.parse(keptText()), again = JSON.parse(keptText().split("New reply one").join("New reply two"));
    fs.writeFileSync(KEPT_FILE, JSON.stringify({ format: 1, due: first.open, open: again.open }));
    await keptAnew();
    page = await boot(browser, "en"); await settle(page, 700);
    const stood = await page.evaluate(() => JSON.stringify(window.STUDIO_HOLD.aside())), left = JSON.parse(keptText());
    const got = { entries: first.open.length, one: stood.indexOf("New reply one") >= 0, two: stood.indexOf("New reply two") >= 0, due: JSON.stringify(left.due).indexOf("New reply two") >= 0 && left.due.length === 1 };
    check("es52", got.entries === 1 && got.one && !got.two && got.due, "of two new replies kept, the one whose window is taken stays kept for a later start", got);
    errs.push(...page.__errs); await page.close(); BOOT = HOME; KEPT = null;
  }
  if (reach("es53")) {
    const q = await quay("Quay quick"), far = await quay("Quay far");
    BOOT = [{ dir: far.dir, name: far.name }];
    await keptAnew(true);
    let page = await boot(browser, "en");
    await typeIn(page, (await openReply(page, far.a)) + TITLE, "Kept from before"); await sleep(PAUSE);
    errs.push(...page.__errs); await page.close();
    let answers; OPEN_HELD = { dir: far.dir, until: new Promise((r) => { answers = r; }) };
    BOOT = [{ dir: q.dir, name: q.name }];
    await keptAnew();
    page = await boot(browser, "en");
    await typeIn(page, (await openReply(page, q.a)) + TITLE, "Typed while it waits"); await sleep(PAUSE);
    const wait = { now: keptText().indexOf("Typed while it waits") >= 0, before: keptText().indexOf("Kept from before") >= 0 };
    answers(); OPEN_HELD = null; await settle(page, 1200); await sleep(PAUSE);
    const d = JSON.parse(keptText() || '{"due":[],"open":[]}'), all = JSON.stringify(d.open);
    const then = { due: d.due.length, open: d.open.length, both: all.indexOf("Typed while it waits") >= 0 && all.indexOf("Kept from before") >= 0 };
    check("es53", wait.now && wait.before && then.due === 0 && then.open === 2 && then.both,
      "while a catalog is slow to answer at the start, what is typed is kept beside what is still to be given back, each once", { wait, then });
    errs.push(...page.__errs); await page.close(); BOOT = HOME; KEPT = null;
  }
  if (reach("es54")) {
    await keptAnew(true);
    const put = (n, days) => { const at = path.join(KEPT_DIR, n), when = Date.now() / 1000 - days * 86400; fs.writeFileSync(at, "x"); fs.utimesSync(at, when, when); return at; };
    const old = [put("editors-typing.unread.json", 31), put("editors-typing.json.1.0.ab.tmp", 31)], other = put("studio.json", 90), young = put("editors-typing.json.2.0.cd.tmp", 2);
    KEPT.pageStarts();
    const got = { old: old.map((x) => fs.existsSync(x)), young: fs.existsSync(young), other: fs.existsSync(other) };
    check("es54", got.old.every((x) => !x) && got.young && got.other, "a record put by, and a write cut short, go after 30 days, and nothing else does", got);
    fs.rmSync(other); fs.rmSync(young); KEPT = null;
  }

  /* ---- es1: the foot, in English and in Polish -------------------------------------------------------------------------------- */
  for (const lang of reach("es1") ? ["en", "pl"] : []) {
    const page = await boot(browser, lang);
    const foot = (w) => page.evaluate((q) => Array.from(document.querySelectorAll(q + " .foot [data-act]")).map((b) => [b.getAttribute("data-act"), b.textContent.trim()]), w);
    const rw = await openReply(page, c1), reply = await foot(rw);
    await tap(page, rw + ' [data-act="ed-x"]'); await settle(page, 300);
    const cw = await openTag(page, "categories", shelf), cat = await foot(cw);
    await tap(page, cw + ' [data-act="ed-x"]'); await settle(page, 300);
    const sw = await openTag(page, "intents", scen), sc = await foot(sw);
    const words = { cancel: await T(page, "Cancel"), save: await T(page, "Save") };
    const ends = (f, c, s) => { const a = f.map((x) => x[0]), i = a.indexOf(c), j = a.indexOf(s);
      return i >= 0 && j === a.length - 1 && i === j - 1 && !a.some((x) => /done/.test(x)) && f[i][1] === words.cancel && f[j][1] === words.save; };
    check("es1-" + lang, ends(reply, "ce-cancel", "ce-save") && ends(cat, "tw-cancel", "tw-save") && ends(sc, "tw-cancel", "tw-save")
      && (lang === "en" ? words.cancel === "Cancel" && words.save === "Save" : words.cancel === "Anuluj" && words.save === "Zapisz"),
      "a saved reply's, category's and scenario's window ends in Cancel and Save, with no Done (" + lang + ")", { reply, cat, sc, words });
    errs.push(...page.__errs);
    await page.close();
  }

  /* ---- es2 to es5: one reply's window typed in, saved, cancelled, minimised ------------------------------------------------------- */
  if (reach("es2", "es3", "es3b", "es4", "es5", "es4b")) {
    const page = await boot(browser, "en");
    let w = await openReply(page, c1);
    const title = w + ' input.field[data-f="title"][data-l="en"]', body = w + ' textarea[data-f="body"][data-l="en"]';
    SENT.length = 0;
    await typeIn(page, title, "Berth ready now");
    await sleep(900);
    const d2 = await diskCard(c1);
    check("es2", d2.title.en === "Berth ready" && sent("saveCard").length === 0 && (await rowTitle(page, c1)) === "Berth ready"
      && (await valueOf(page, title)) === "Berth ready now" && (await dirty(page, w)),
      "typing in a reply's window writes nothing: the disk and the table keep the saved title, and the window is marked unsaved",
      { disk: d2.title, sent: SENT.slice(), row: await rowTitle(page, c1), field: await valueOf(page, title), dirty: await dirty(page, w) });

    await typeIn(page, body, "Your berth waits at the north pontoon.");
    const jWas = journal();
    await tap(page, w + ' [data-act="ce-save"]'); await settle(page, 900);
    const jNow = journal();
    const d3 = await diskCard(c1), keys = sent("saveCard").map((x) => x.keys.join("+"));
    check("es3", d3.title.en === "Berth ready now" && d3.body.en === "Your berth waits at the north pontoon." && (d3.requests || []).join() === scen
      && keys.length === 1 && keys[0] === "body+title" && (await shown(page, w)) && !(await dirty(page, w)) && (await rowTitle(page, c1)) === "Berth ready now",
      "Save writes only what the window changed, the window stays open, and the mark goes",
      { disk: { title: d3.title, body: d3.body, requests: d3.requests }, keys, shown: await shown(page, w), dirty: await dirty(page, w) });
    check("es3b", jNow.length === jWas.length + 1, "one Save of two fields is one entry in the catalog's journal of changes, one Undo's worth",
      { was: jWas.length, now: jNow.length });

    SENT.length = 0;
    await typeIn(page, title, "Berth gone");
    await page.evaluate((q, to) => document.querySelector(q + ' [data-act="ce-cat"][data-id="' + to + '"]').click(), w, shelf2);
    await tap(page, w + ' .ce-stamp[data-act="commits"]'); await settle(page, 300);
    const heldCat = await page.evaluate((q) => (document.querySelector(q + ' [data-act="ce-cat"][aria-checked="true"]') || document.createElement("i")).getAttribute("data-id"), w);
    await tap(page, w + ' [data-act="ce-cancel"]'); await settle(page, 600);
    const d4 = await diskCard(c1), gone = !(await winOf(page, c1));
    const bar = await page.evaluate(() => { const b = document.querySelector("#undo"); return b && !b.hidden ? b.textContent.trim() : ""; });
    await tap(page, '#undo [data-act="card-undo"]'); await settle(page, 500);
    w = await winOf(page, c1);
    const back = w ? { field: await valueOf(page, w + ' input.field[data-f="title"][data-l="en"]'), dirty: await dirty(page, w), shown: await shown(page, w) } : null;
    check("es4", heldCat === shelf2 && gone && d4.title.en === "Berth ready now" && d4.shelf === shelf && !d4.commits && sent("saveCard").length === 0
      && sent("moveCards").length === 0 && (await rowTitle(page, c1)) === "Berth ready now" && !!bar && !!back && back.field === "Berth gone" && back.dirty && back.shown,
      "Cancel discards what the window holds (text, category, commitment), the disk and the table untouched, and Undo brings it back",
      { heldCat, gone, disk: { title: d4.title, shelf: d4.shelf, commits: d4.commits }, sent: SENT.slice(), bar, back });

    await minimise(page, w);
    const minned = !(await shown(page, w));
    await bringBack(page);
    check("es5", minned && (await shown(page, w)) && (await valueOf(page, w + ' input.field[data-f="title"][data-l="en"]')) === "Berth gone" && (await dirty(page, w))
      && (await diskCard(c1)).title.en === "Berth ready now",
      "a minimised window keeps what was typed in it, and brought back it is still unsaved", { minned });

    /* es4b: Cancel, the bar let go, and the reply chosen again: its window shows what is saved, not what was cancelled */
    await tap(page, w + ' [data-act="ce-cancel"]'); await settle(page, 500);
    await act(page, "undo-close"); await settle(page, 300);
    w = await openReply(page, c1);
    const again = { field: await valueOf(page, w + ' input.field[data-f="title"][data-l="en"]'), dirty: await dirty(page, w) };
    check("es4b", again.field === "Berth ready now" && !again.dirty, "a reply chosen again after Cancel shows its saved title, nothing held", again);
    errs.push(...page.__errs);
    await page.close();
  }

  /* ---- es6 and es7: another writer while a window holds typing -------------------------------------------------------------------- */
  if (reach("es6", "es7", "es7b", "es7pl")) {
    const page = await boot(browser, "en");
    let w = await openReply(page, c3);
    await typeIn(page, w + ' textarea[data-f="body"][data-l="en"]', "Fuel at the south quay.");
    await minimise(page, w);
    SENT.length = 0;
    await renameRow(page, c3, "Fuel berth");
    const renamed = (await diskCard(c3)).title.en;
    await bringBack(page);
    w = await winOf(page, c3);
    const took = await valueOf(page, w + ' input.field[data-f="title"][data-l="en"]'), kept = await valueOf(page, w + ' textarea[data-f="body"][data-l="en"]');
    const line6 = await noteIn(page, w);
    SENT.length = 0;
    await tap(page, w + ' [data-act="ce-save"]'); await settle(page, 900);
    const d6 = await diskCard(c3), keys = sent("saveCard").map((x) => x.keys.join("+"));
    check("es6", line6 === "" && renamed === "Fuel berth" && took === "Fuel berth" && kept === "Fuel at the south quay." && d6.title.en === "Fuel berth"
      && d6.body.en === "Fuel at the south quay." && keys.length === 1 && keys[0] === "body",
      "the table renaming a reply while its window holds other typing: the window takes the new title, and Save writes only the text",
      { renamed, took, kept, line6, disk: { title: d6.title, body: d6.body }, keys });
    await tap(page, w + ' [data-act="ed-x"]'); await settle(page, 300);

    w = await openReply(page, c2);
    await typeIn(page, w + ' input.field[data-f="title"][data-l="en"]', "Hours by the window");
    await minimise(page, w);
    await renameRow(page, c2, "Hours by the table");
    await bringBack(page);
    w = await winOf(page, c2);
    const line7 = await noteIn(page, w);
    const want7 = await T(page, "This reply changed elsewhere while it was open. Save keeps what is written here; Cancel leaves the change made there.");
    const before = (await diskCard(c2)).title.en;
    SENT.length = 0;
    await tap(page, w + ' [data-act="ce-save"]'); await settle(page, 900);
    const d7 = await diskCard(c2), wrote = sent("saveCard").map((x) => x.keys.join("+")), after7 = await noteIn(page, w);
    check("es7", line7 === want7 && before === "Hours by the table" && J(wrote) === J(["title"]) && d7.title.en === "Hours by the window"
      && after7 === "" && !(await dirty(page, w)),
      "the same field changed in the window and in the table: the window says the desk's line and nothing asks; Save keeps the window's",
      { line7, want7, before, wrote, after: d7.title, after7 });

    /* es7b: the same line, and Cancel leaves the change made in the table */
    w = await openReply(page, c2);
    await typeIn(page, w + ' input.field[data-f="title"][data-l="en"]', "Hours, held here");
    await minimise(page, w);
    await renameRow(page, c2, "Hours, from the table");
    await bringBack(page);
    w = await winOf(page, c2);
    const line7b = await noteIn(page, w);
    SENT.length = 0;
    await tap(page, w + ' [data-act="ce-cancel"]'); await settle(page, 600);
    check("es7b", line7b === want7 && (await diskCard(c2)).title.en === "Hours, from the table" && sent("saveCard").length === 0 && !(await winOf(page, c2)),
      "the same line, and Cancel leaves the change made in the table", { line7b, disk: (await diskCard(c2)).title });
    errs.push(...page.__errs);
    await page.close();

    /* es7pl: the line in Polish, the desk's own pair */
    const pp = await boot(browser, "pl");
    let wp = await openReply(pp, c3);
    await typeIn(pp, wp + ' input.field[data-f="title"][data-l="en"]', "Fuel, typed here");
    await minimise(pp, wp);
    await renameRow(pp, c3, "Fuel, from the table");
    await bringBack(pp);
    wp = await winOf(pp, c3);
    const linePl = await noteIn(pp, wp);
    check("es7pl", linePl === "Ta odpowiedź zmieniła się gdzie indziej, gdy była otwarta. Zapisz zachowa to, co jest tutaj; Anuluj zostawi tamtą zmianę.",
      "in Polish the line is the desk's own", { linePl });
    errs.push(...pp.__errs);
    await pp.close();
  }

  /* ---- es8 to es10: Duplicate, a delete elsewhere, a closing nobody asked for ------------------------------------------------------ */
  if (reach("es8", "es9", "es10")) {
    const page = await boot(browser, "en");
    let w = await openReply(page, c4);
    await typeIn(page, w + ' input.field[data-f="title"][data-l="en"]', "Showers twice");
    const n0 = (await disk()).cards.length;
    await tap(page, w + ' [data-act="card-dup"]'); await settle(page, 1000);
    const after = await disk(), made = after.cards.find((c) => c.id !== c4 && /^Showers twice/.test((c.title || {}).en || ""));
    check("es8", after.cards.length === n0 + 1 && !!made && (made.body || {}).en === "Showers by the office." && after.cards.find((c) => c.id === c4).title.en === "Showers",
      "Duplicate copies what the window holds, and the reply it was pressed on keeps its saved text on disk",
      { titles: after.cards.map((c) => (c.title || {}).en) });
    await page.close();

    const p2 = await boot(browser, "en");
    w = await openReply(p2, c4);
    await typeIn(p2, w + ' input.field[data-f="title"][data-l="en"]', "Showers soon");
    await minimise(p2, w);
    await deleteRow(p2, c4);
    const line = await p2.evaluate(() => (document.querySelector("#main") || document.body).textContent.replace(/\s+/g, " "));
    const want = await T(p2, "“{TITLE}” was deleted elsewhere, so its editor was closed. ##reply", { TITLE: "Showers" });
    const gone4 = !(await diskCard(c4));
    check("es9", gone4 && !(await winOf(p2, c4)) && line.indexOf(want) >= 0,
      "a reply deleted elsewhere closes its window, and a line says so", { want, gone: gone4, window: await winOf(p2, c4), said: line.indexOf(want) >= 0 });

    w = await openReply(p2, c1);
    await typeIn(p2, w + ' input.field[data-f="title"][data-l="en"]', "Berth for later");
    /* moved: was Show the replies (await-show), which went with the Checks page, pressed over a window minimised by hand; Statistics'
       Show them in Replies lets the reply in hand go, with its window showing */
    /* the hand leaves the window, as the press on another screen takes it */
    await p2.evaluate(() => document.activeElement.blur());
    await act(p2, "stats-show-cards"); await settle(p2, 400);
    const left = await p2.evaluate(() => { const b = document.querySelector("#discEds"); return b && !b.hidden ? b.textContent.trim() : ""; });
    await bringBack(p2);
    w = await winOf(p2, c1);
    check("es10", left === "1" && !!w && (await shown(p2, w)) && (await valueOf(p2, w + ' input.field[data-f="title"][data-l="en"]')) === "Berth for later" && (await dirty(p2, w)),
      "a closing nobody asked for leaves a window holding changes minimised, and brought back it holds them", { left, w });
    errs.push(...p2.__errs);
    await p2.close();
  }

  /* ---- es11: Studio's window closing over unsaved editors ------------------------------------------------------------------------ */
  if (reach("es11", "es17")) {
    const page = await boot(browser, "en");
    const unload = () => page.evaluate(() => { const e = new Event("beforeunload", { cancelable: true }); window.dispatchEvent(e); return e.defaultPrevented; });
    let w = await openReply(page, c2);
    await typeIn(page, w + ' input.field[data-f="title"][data-l="en"]', "Hours, one");
    const held1 = await unload(); await settle(page, 300);
    const ask1 = await page.evaluate(() => ({ h: (document.querySelector("#dlg h2, #dlg h3") || {}).textContent || "",
      p: (document.querySelector("#dlg p") || {}).textContent || "",
      acts: Array.from(document.querySelectorAll("#dlg button")).map((b) => [b.getAttribute("data-act"), b.textContent.trim()]),
      focus: document.activeElement && document.activeElement.textContent.trim() }));
    const named = (await diskCard(c2)).title.en;
    const words = { title: await T(page, "Close Etiuda Studio?"), one: await T(page, "Unsaved changes in “{TITLE}” will be lost.", { TITLE: named }),
      many: await T(page, "Editors with unsaved changes that will be lost: {N}.", { N: 2 }), confirm: await T(page, "Confirm"), cancel: await T(page, "Cancel") };
    await page.evaluate(() => document.activeElement && document.activeElement.click()); await settle(page, 300);
    const stayed = CLOSED === 0 && !!(await winOf(page, c2));
    await minimise(page, w);
    w = await openReply(page, c3);
    await typeIn(page, w + ' input.field[data-f="title"][data-l="en"]', "Fuel, two");
    await unload(); await settle(page, 300);
    const ask2 = await page.evaluate(() => (document.querySelector("#dlg p") || {}).textContent || "");
    await tap(page, '#dlg [data-act="studio-close-go"]'); await settle(page, 400);
    check("es11", held1 && ask1.h === words.title && ask1.p === words.one && ask1.acts.length === 2 && ask1.acts[0][1] === words.cancel && ask1.acts[1][1] === words.confirm
      && ask1.focus === words.cancel && stayed && ask2 === words.many && QUIT === 1 && CLOSED === 0,
      "Studio closing over unsaved editors asks first, in the desk's shape, Cancel holding the focus; Cancel keeps it, Confirm quits",
      { held1, ask1, ask2, words, quit: QUIT, closed: CLOSED });

    /* es17: a window the shell hid to the tray asks again at the next close, though a close before it was confirmed */
    await page.evaluate(() => window.STUDIO_HOLD.hidden());
    const again17 = await unload(); await settle(page, 300);
    const up17 = await page.evaluate(() => !!document.querySelector('#dlg [data-act="studio-close-go"]'));
    check("es17", again17 && up17, "a window hidden to the tray asks again at the next close, the earlier Confirm forgotten", { again17, up17 });
    errs.push(...page.__errs);
    await page.close();
  }

  /* ---- es16: the window hidden to the tray over unsaved editors, as the shell tells the page (STUDIO_HOLD.flush, hidden, shown) ------------- */
  if (reach("es16")) {
    const page = await boot(browser, "en"), field = ' input.field[data-f="title"][data-l="en"]';
    UNSAVED.length = 0;
    const w = await openReply(page, c1), disk16 = (await diskCard(c1)).title.en, quitWas = QUIT;
    await typeIn(page, w + field, "Berth held");
    const told16 = UNSAVED.slice();
    await page.evaluate(() => window.STUDIO_HOLD.flush()); await page.evaluate(() => window.STUDIO_HOLD.hidden());
    await page.evaluate(() => window.STUDIO_HOLD.shown()); await settle(page, 300);
    const after16 = { value: await valueOf(page, w + field), dirty: await dirty(page, w), asked: await page.evaluate(() => !!document.querySelector("#dlg h2")), quit: QUIT - quitWas, disk: (await diskCard(c1)).title.en, told: UNSAVED.slice() };
    check("es16", J(told16) === J([true]) && after16.value === "Berth held" && after16.dirty && !after16.asked && after16.quit === 0 && after16.disk === disk16 && J(after16.told) === J([true]),
      "a window hidden to the tray and shown again keeps an unsaved editor with its words, nothing asked and nothing of it written; the shell is told that editors hold changes", { told16, disk16, after16 });
    errs.push(...page.__errs);
    await page.close();
  }

  /* ---- es20: the Menu's Quit, over the close's own question ---------------------------------------------------------------------- */
  if (reach("es20")) {
    const rowsOf = (pg) => pg.evaluate(() => Array.from(document.querySelectorAll('#menuList > [role="menuitem"], #menuList > hr'))
      .map((n) => (n.tagName === "HR" ? "-" : n.getAttribute("data-act") + ":" + n.textContent.trim())));
    const page = await boot(browser, "en");
    await act(page, "menu"); await settle(page, 200);
    const rowsEn = await rowsOf(page);
    const quitWord = await T(page, "Quit Etiuda Studio");
    const lastEn = rowsEn[rowsEn.length - 1], beforeEn = rowsEn[rowsEn.length - 2];
    /* nothing unsaved: Quit goes straight to the shell's quit, never to a close that the tray setting could turn into a hide */
    const q0 = QUIT, c0 = CLOSED;
    await tap(page, '#menuList [data-act="quit"]'); await settle(page, 300);
    const plain = { quit: QUIT - q0, closed: CLOSED - c0, asks: await page.evaluate(() => !!document.querySelector("#dlg h2")),
      shut: await page.evaluate(() => document.querySelector("#menuList").hidden) };
    /* an editor holding changes: the close's question comes up and nothing is sent until Confirm; Cancel leaves everything as it was */
    const w = await openReply(page, c1);
    await typeIn(page, w + ' input.field[data-f="title"][data-l="en"]', "Berth for quitting");
    await act(page, "menu"); await settle(page, 200);
    const q1 = QUIT, c1_ = CLOSED;
    await tap(page, '#menuList [data-act="quit"]'); await settle(page, 300);
    const ask = await page.evaluate(() => ({ h: (document.querySelector("#dlg h2") || {}).textContent || "",
      acts: Array.from(document.querySelectorAll("#dlg button")).map((b) => b.getAttribute("data-act")),
      go: ((document.querySelector('#dlg [data-act="studio-close-go"]') || {}).textContent || "").trim(),
      focus: document.activeElement && document.activeElement.getAttribute("data-act") }));
    const heldBack = { quit: QUIT - q1, closed: CLOSED - c1_ };
    await tap(page, '#dlg [data-act="cover-close"]'); await settle(page, 300);
    const stayed = (await valueOf(page, w + ' input.field[data-f="title"][data-l="en"]')) === "Berth for quitting"
      && QUIT === q1 && CLOSED === c1_ && !(await page.evaluate(() => !!document.querySelector("#dlg h2")));
    await act(page, "menu"); await settle(page, 200);
    await tap(page, '#menuList [data-act="quit"]'); await settle(page, 300);
    await tap(page, '#dlg [data-act="studio-close-go"]'); await settle(page, 400);
    const confirmed = { quit: QUIT - q1, closed: CLOSED - c1_ };
    check("es20", lastEn === "quit:" + quitWord && quitWord === "Quit Etiuda Studio" && beforeEn === "-"
      && plain.quit === 1 && plain.closed === 0 && !plain.asks && plain.shut
      && ask.h === "Quit Etiuda Studio?" && ask.go === "Quit" && J(ask.acts) === J(["cover-close", "studio-close-go"]) && ask.focus === "cover-close"
      && J(heldBack) === J({ quit: 0, closed: 0 }) && stayed && J(confirmed) === J({ quit: 1, closed: 0 }),
      "the Menu's last row, under a line, is Quit Etiuda Studio: with nothing unsaved it quits at once and never closes or hides; over an unsaved editor it asks the close's question, Cancel leaves everything as it was and Confirm quits",
      { rowsEn, plain, ask, heldBack, stayed, confirmed });
    errs.push(...page.__errs);
    await page.close();
    /* the question's words follow what asked: the X's keeps Close and Confirm, Quit's says Quit; one already up takes the last asker's */
    const words = (pg) => pg.evaluate(() => [Array.from(document.querySelectorAll("#dlg h2")).map((h) => h.textContent).join("+"),
      ((document.querySelector('#dlg [data-act="studio-close-go"]') || {}).textContent || "").trim()].join("/"));
    const unloadAt = (pg) => pg.evaluate(() => { const e = new Event("beforeunload", { cancelable: true }); window.dispatchEvent(e); return e.defaultPrevented; });
    const wordsFor = async (lang) => {
      const pg = await boot(browser, lang);
      const wv = await openReply(pg, c1);
      await typeIn(pg, wv + ' input.field[data-f="title"][data-l="en"]', "Words by source");
      await unloadAt(pg); await settle(pg, 300);
      const fromX = await words(pg);
      await tap(pg, '#dlg [data-act="cover-close"]'); await settle(pg, 200);
      await act(pg, "menu"); await settle(pg, 200);
      await tap(pg, '#menuList [data-act="quit"]'); await settle(pg, 300);
      const thenQuit = await words(pg);
      await unloadAt(pg); await settle(pg, 300);
      const thenX = await words(pg);
      await tap(pg, '#dlg [data-act="cover-close"]'); await settle(pg, 200);
      errs.push(...pg.__errs);
      await pg.close();
      return [fromX, thenQuit, thenX].join("|");
    };
    const wEn = await wordsFor("en"), wPl = await wordsFor("pl");
    check("es20c", wEn === "Close Etiuda Studio?/Confirm|Quit Etiuda Studio?/Quit|Close Etiuda Studio?/Confirm"
      && wPl === "Zamknąć Etiudę Studio?/Potwierdź|Zakończyć Etiudę Studio?/Zakończ|Zamknąć Etiudę Studio?/Potwierdź",
      "the question reads Close Etiuda Studio? and Confirm from the X and Quit Etiuda Studio? and Quit from the Menu's Quit, in both languages; a close asked while Quit's question is up takes the words back, in one bubble",
      { wEn, wPl });
    const pl = await boot(browser, "pl");
    await act(pl, "menu"); await settle(pl, 200);
    const rowsPl = await rowsOf(pl);
    check("es20b", rowsPl[rowsPl.length - 1] === "quit:Zakończ Etiudę Studio" && rowsPl[rowsPl.length - 2] === "-",
      "in Polish the Menu's Quit is the tray's own words, Zakończ Etiudę Studio", { rowsPl });
    errs.push(...pl.__errs);
    await pl.close();
  }

  /* ---- es21: a close the disk stops forgets the Confirm ---------------------------------------------------------------------- */
  if (reach("es21")) {
    const page = await boot(browser, "en");
    const unloadAt = () => page.evaluate(() => { const e = new Event("beforeunload", { cancelable: true }); window.dispatchEvent(e); return e.defaultPrevented; });
    /* the table's own Rename, which the page holds to send again: an editor's refused Save is its window's alone, and the Confirm lets that go */
    CARD_REFUSED_AT = path.join(dir, "draft.json");
    await renameRow(page, c1, "Held by the disk");
    const w2 = await openReply(page, c2), title2 = w2 + ' input.field[data-f="title"][data-l="en"]';
    await typeIn(page, title2, "Typed before the stop");
    await unloadAt(); await settle(page, 300);
    await tap(page, '#dlg [data-act="studio-close-go"]'); await settle(page, 400);
    const stopped = await unloadAt(); await settle(page, 1500);
    CARD_REFUSED_AT = null;
    await typeIn(page, title2, "Typed after the stop");
    const again = await unloadAt(); await settle(page, 300);
    const asks = await page.evaluate(() => !!document.querySelector('#dlg [data-act="studio-close-go"]'));
    check("es21", stopped && again && asks,
      "a close the disk stops leaves the window open and forgets the Confirm: an editor changed afterwards asks before Studio closes",
      { stopped, again, asks });
    errs.push(...page.__errs);
    await page.close();
  }

  /* ---- es12 and es13: a category's and a scenario's window ----------------------------------------------------------------------- */
  if (reach("es12", "es13", "es14", "es15")) {
    const page = await boot(browser, "en");
    let w = await openTag(page, "categories", shelf);
    SENT.length = 0;
    const was = await diskTag(shelf);
    await typeIn(page, w + ' input[data-tw="text"][data-l="en"]', "Berths");
    await page.evaluate((q) => { const b = Array.from(document.querySelectorAll(q + ' [data-act="tw-icon"]')).find((x) => x.getAttribute("data-v")); if (b) b.click(); }, w);
    await settle(page);
    await page.evaluate((q) => { const b = Array.from(document.querySelectorAll(q + ' [data-act="tw-hue"]')).find((x) => x.getAttribute("data-v")); if (b) b.click(); }, w);
    await settle(page);
    await tap(page, w + ' .cbx[data-act="tw-sup"]'); await settle(page, 700);
    const held = { sent: SENT.length, disk: JSON.stringify(await diskTag(shelf)) === JSON.stringify(was), dirty: await dirty(page, w) };
    await tap(page, w + ' [data-act="tw-cancel"]'); await settle(page, 500);
    const after = JSON.stringify(await diskTag(shelf)) === JSON.stringify(was) && SENT.length === 0;
    w = await openTag(page, "categories", shelf);
    const fresh = await valueOf(page, w + ' input[data-tw="text"][data-l="en"]');
    await typeIn(page, w + ' input[data-tw="text"][data-l="en"]', "Berths");
    const icon12 = await page.evaluate((q) => { const b = Array.from(document.querySelectorAll(q + ' [data-act="tw-icon"]')).find((x) => x.getAttribute("data-v")); if (b) b.click(); return b ? b.getAttribute("data-v") : ""; }, w);
    await settle(page);
    await page.evaluate((q) => { const b = Array.from(document.querySelectorAll(q + ' [data-act="tw-hue"]')).find((x) => x.getAttribute("data-v")); if (b) b.click(); }, w);
    await settle(page);
    SENT.length = 0;
    await tap(page, w + ' [data-act="tw-save"]'); await settle(page, 900);
    const writes12 = SENT.filter((x) => x.verb === "saveTag" || x.verb === "renameTag").length;
    const t12 = await diskTag(shelf);
    check("es12", held.sent === 0 && held.disk && held.dirty && after && fresh === "Moorings" && t12.label.en === "Berths" && Number.isInteger(t12.hue)
      && !!icon12 && t12.icon === icon12 && writes12 === 1
      && !t12.supporting && (await shown(page, w)) && !(await dirty(page, w)),
      "a category's window holds its name, icon, colour and supporting mark until Save: Cancel leaves the disk as it was, Save writes",
      { held, after, fresh, icon12, writes12, saved: { label: t12.label, hue: t12.hue, icon: t12.icon, supporting: t12.supporting } });
    await tap(page, w + ' [data-act="ed-x"]'); await settle(page, 300);

    w = await openTag(page, "intents", scen);
    SENT.length = 0;
    await typeIn(page, w + ' input[data-tw="topic"][data-l="en"]', "a mooring");
    await sleep(700);
    const heldTopic = (await diskTag(scen)).topic.en, wrote = SENT.length;
    await tap(page, w + ' [data-act="tw-save"]'); await settle(page, 900);
    const writes13 = SENT.filter((x) => x.verb === "saveTag" || x.verb === "renameTag").length;
    check("es13", heldTopic === "a berth" && wrote === 0 && (await diskTag(scen)).topic.en === "a mooring" && writes13 === 1,
      "a scenario's window holds its forms until Save, which writes them once", { heldTopic, wrote, writes13, saved: (await diskTag(scen)).topic });
    await tap(page, w + ' [data-act="ed-x"]'); await settle(page, 300);

    w = await openTag(page, "categories", shelf2);
    await typeIn(page, w + ' input[data-tw="text"][data-l="en"]', "Fuel quay");
    await minimise(page, w);
    /* moved: was typed in the categories table's own name field, which the table no longer holds; another writer renames it on disk
       and the shell's open of the catalog reads it again */
    await S.renameTag(dir, shelf2, Object.assign({}, (await diskTag(shelf2)).label, { en: "Fuel dock" }));
    await page.evaluate((d) => window.__heard.onOpenDir(d), dir);
    await sleep(900); await settle(page, 300);
    const table14 = (await diskTag(shelf2)).label.en;
    await bringBack(page);
    const line14 = await noteIn(page, w);
    const want14 = await T(page, "This category changed elsewhere while it was open. Save keeps what is written here; Cancel leaves the change made there.");
    await tap(page, w + ' [data-act="tw-save"]'); await settle(page, 900);
    const t14 = await diskTag(shelf2), after14 = await noteIn(page, w);
    check("es14", table14 === "Fuel dock" && line14 === want14 && t14.label.en === "Fuel quay" && after14 === "" && !(await dirty(page, w)),
      "a category's name changed in its window and in the table: the window says the desk's category line, and Save keeps its name",
      { table14, line14, want14, saved: t14.label, after14 });

    /* Delete, last in the menu of the Fuel category's own row, pressed while its window stands */
    await page.evaluate((x) => { const row = document.querySelector('#main tr.cat[data-id="' + x + '"]'), b = row.getBoundingClientRect();
      row.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true, button: 2, clientX: b.left + 60, clientY: b.top + b.height / 2 })); }, shelf2);
    await settle(page, 300);
    await page.evaluate(() => Array.from(document.querySelectorAll("#ctxMenu:not([hidden]) .mi")).pop().click());
    await settle(page, 900);
    const said15 = await page.evaluate(() => (document.querySelector("#main") || document.body).textContent.replace(/\s+/g, " "));
    const want15 = await T(page, "“{TITLE}” was deleted elsewhere, so its editor was closed. ##category", { TITLE: "Fuel quay" });
    const gone15 = !(await diskTag(shelf2)), win15 = await page.evaluate(() => { const x = document.querySelector("#edw-category"); return !!x && !x.hidden && x.getClientRects().length > 0; });
    check("es15", gone15 && !win15 && said15.indexOf(want15) >= 0,
      "a category deleted elsewhere closes its window, and the line says so", { want15, gone15, win15, said: said15.indexOf(want15) >= 0, main: said15.slice(-300) });
    errs.push(...page.__errs);
    await page.close();
  }
  /* ---- es18: the window's foot at Studio's narrowest window, against the corner's row -------------------------------------------- */
  if (reach("es18")) {
    const page = await boot(browser, "en");
    await page.setViewport({ width: 900, height: 560, deviceScaleFactor: 1 });
    await settle(page, 400);
    const w = await openReply(page, c1);
    const under = await page.evaluate((q) => Array.from(document.querySelectorAll(q + " button")).filter((e) => {
      const r = e.getBoundingClientRect();
      if (!r.width || !r.height) return false;
      const at = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      return !!at && !!at.closest("#discs");
    }).map((e) => e.getAttribute("data-act")), w);
    const foot = await page.evaluate((q) => document.querySelectorAll(q + " .foot [data-act]").length, w);
    check("es18", foot >= 2 && !under.length, "at 900 by 560 every button of a reply's window answers a press at its centre, none under the corner's row",
      { foot, under });
    errs.push(...page.__errs);
    await page.close();
  }
  /* ---- es19: a Save the disk refuses ------------------------------------------------------------------------------------------- */
  if (reach("es19")) {
    const page = await boot(browser, "en");
    const said = () => page.evaluate(() => Array.from(document.querySelectorAll("#main .dashed")).map((e) => e.textContent).join(" | "));
    const was = (await diskCard(c3)).body.en, typed = was + " Kept through a refusal.";
    const w = await openReply(page, c3), body = w + ' textarea[data-f="body"][data-l="en"]';
    await typeIn(page, body, typed);
    const at = path.join(dir, "draft.json");
    CARD_REFUSED_AT = at;
    await tap(page, w + ' [data-act="ce-save"]'); await settle(page, 900);
    CARD_REFUSED_AT = null;
    const event = await page.evaluate(() => { const b = document.querySelector("#sbEvent"); return b && !b.hidden ? b.textContent : ""; });
    const refused = { event, said: await said(), field: await valueOf(page, body), held: await dirty(page, w), disk: (await diskCard(c3)).body.en };
    const w2 = await openReply(page, c2), title2 = w2 + ' input.field[data-f="title"][data-l="en"]';
    await typeIn(page, title2, "Open until ten");
    await tap(page, w2 + ' [data-act="ce-save"]'); await settle(page, 900);
    const mended = { said: await said(), disk: (await diskCard(c3)).body.en, other: (await diskCard(c2)).title.en };
    check("es19", !/draft saved/.test(refused.event) && refused.said.indexOf("Could not write to " + at) >= 0 && refused.field === typed && refused.held && refused.disk === was
      && mended.disk === was && mended.other === "Open until ten" && mended.said.indexOf("Could not write to") < 0,
      "a reply's Save the disk refuses says so and keeps the window's text, marked unsaved, the disk untouched; another reply's Save once the disk"
      + " takes writes again writes its own and not the refused text, and the sentence goes", { refused, mended });
    const held = await dirty(page, w);
    const asks = await page.evaluate(() => { const e = new Event("beforeunload", { cancelable: true }); window.dispatchEvent(e);
      return e.defaultPrevented || !!document.querySelector('#dlg [data-act="studio-close-go"]'); });
    if (asks) { await tap(page, '#dlg [data-act="cover-close"]'); await settle(page, 300); }
    await bringBack(page);   /* one window stands at this width: that reply's is back in the other's place */
    await tap(page, w + ' [data-act="ce-save"]'); await settle(page, 900);
    const then = { clean: !(await dirty(page, w)), disk: (await diskCard(c3)).body.en };
    check("es19b", held && asks && then.clean && then.disk === typed,
      "that reply's window still holds its text, marked unsaved, and Studio's close asks for it; its own Save then writes it and the mark goes",
      { held, asks, then });
    errs.push(...page.__errs);
    await page.close();
  }
  /* ---- es19c: a write from the table reaching a reply whose window holds changes ---------------------------------------------- */
  if (reach("es19c")) {
    const page = await boot(browser, "en");
    const w = await openReply(page, c1), title = w + ' input.field[data-f="title"][data-l="en"]', body = w + ' textarea[data-f="body"][data-l="en"]';
    await typeIn(page, title, "Berth held twice");
    const before = await dirty(page, w);
    /* the window stands over the row, so it is minimised for the table's Rename, as es6 does */
    await minimise(page, w);
    await renameRow(page, c1, "Berth held twice");
    await bringBack(page);
    const same = { before, held: await dirty(page, w), asks: await closeAsks(page), disk: (await diskCard(c1)).title.en, field: await valueOf(page, title) };
    await typeIn(page, body, "Held in the window only.");
    await minimise(page, w);
    await renameRow(page, c1, "Berth from the table");
    await bringBack(page);
    const apart = { held: await dirty(page, w), asks: await closeAsks(page), disk: (await diskCard(c1)).body.en, field: await valueOf(page, body) };
    check("es19c", same.before && !same.held && !same.asks && same.disk === "Berth held twice" && same.field === same.disk
      && apart.held && apart.asks && apart.disk !== apart.field && apart.field === "Held in the window only.",
      "a reply's window holding the title the table's Rename then writes is clean and the close does not ask; holding text the file still"
      + " lacks after the next Rename, it stays marked unsaved and the close asks", { same, apart });
    errs.push(...page.__errs);
    await page.close();
  }
  /* ---- es20 and es21: a catalog renamed, its folder moving, while a window holds typing ------------------------------------------- */
  if (reach("es27", "es27b")) {
    const q = await quay("Quay one");
    BOOT = [{ dir: q.dir, name: q.name }];
    const page = await boot(browser, "en");
    let w = await openReply(page, q.a);
    const body = w + ' textarea[data-f="body"][data-l="en"]', typed = "The lamp is lit at nine.";
    await typeIn(page, body, typed);
    await minimise(page, w);
    const to = await renameTab(page, q.dir, "Quay one renamed");
    const asks = await closeAsks(page);
    await bringBack(page);
    w = await winOf(page, q.a);
    const back = { window: !!w && (await shown(page, w)), field: await valueOf(page, body), dirty: !!w && (await dirty(page, w)) };
    if (w) { await tap(page, w + ' [data-act="ce-save"]'); await settle(page, 900); }
    const saved = { moved: to !== q.dir && !fs.existsSync(q.dir), text: ((replyIn(to, q.a) || {}).body || {}).en };
    check("es27", asks && back.window && back.field === typed && back.dirty && saved.moved && saved.text === typed,
      "a catalog renamed while a reply's window holds typing keeps the window: the close asks, it comes back unsaved, and Save writes it in"
      + " the new folder", { asks, back, saved });
    if (w) { await tap(page, w + ' [data-act="ed-x"]'); await settle(page, 300); }   /* a window standing covers the tabs */

    w = await openReply(page, q.b);
    const title = w + ' input.field[data-f="title"][data-l="en"]';
    await typeIn(page, title, "Rope by the shed");
    await tap(page, w + ' [data-act="ed-x"]'); await settle(page, 300);
    const to2 = await renameTab(page, to, "Quay two names on");
    const offered = await tap(page, '#undo [data-act="card-undo"]'); await settle(page, 500);
    w = await winOf(page, q.b);
    const undone = { offered, field: w ? await valueOf(page, title) : null, dirty: !!w && (await dirty(page, w)) };
    if (w) { await tap(page, w + ' [data-act="ce-save"]'); await settle(page, 900); await tap(page, w + ' [data-act="ed-x"]'); await settle(page, 300); }
    await deleteRow(page, q.a);
    const gone = !replyIn(to2, q.a);
    const to3 = await renameTab(page, to2, "Quay three names on");
    await tap(page, '#undo [data-act="card-undo"]'); await settle(page, 900);
    const again = ((replyIn(to3, q.a) || {}).body || {}).en;
    check("es27b", undone.offered && undone.field === "Rope by the shed" && undone.dirty && gone && again === typed,
      "the Undo bar's offer follows a renamed catalog: a window closed with typing in it, and a reply deleted, come back", { undone, gone, again });
    errs.push(...page.__errs);
    await page.close();
  }
  if (reach("es28")) {
    const q = await quay("Pier one"), other = await quay("Pier other");
    BOOT = [{ dir: q.dir, name: q.name }, { dir: other.dir, name: other.name }];
    const page = await boot(browser, "en");
    let w = await openReply(page, q.a);
    const title = w + ' input.field[data-f="title"][data-l="en"]';
    await typeIn(page, title, "Lamp held over");
    await minimise(page, w);
    const tab = (d) => '.tab[data-act="to-project"][data-dir="' + d.replace(/\\/g, "\\\\") + '"]';
    const front = (id) => page.waitForFunction((x) => !!document.querySelector('#main tr.pick[data-id="' + x + '"]'), { timeout: 8000 }, id);
    await tap(page, tab(other.dir)); await front(other.a); await settle(page, 300);
    const to = await renameTab(page, q.dir, "Pier one renamed");
    const asks = await closeAsks(page);
    await tap(page, tab(to)); await front(q.a); await settle(page, 300);
    await bringBack(page);
    w = await winOf(page, q.a);
    const back = { window: !!w && (await shown(page, w)), field: w ? await valueOf(page, title) : null, dirty: !!w && (await dirty(page, w)) };
    check("es28", asks && to !== q.dir && back.window && back.field === "Lamp held over" && back.dirty,
      "a catalog renamed in another tab keeps its window: the close asks for it from the tab in front, and its tab shows it as it was", { asks, back });
    errs.push(...page.__errs);
    await page.close();
  }
  /* ---- es22: a reply made one text, then typed in ---------------------------------------------------------------------------------- */
  if (reach("es22")) {
    const q = await quay("Steps quay");
    await S.saveCard(q.dir, q.a, { replies: { shape: "steps", blocks: [{ label: {}, text: { en: "Light the lamp.", pl: "Zapal lampę." } },
      { label: {}, text: { en: "Close the gate.", pl: "Zamknij bramę." } }] } });
    BOOT = [{ dir: q.dir, name: q.name }];
    const page = await boot(browser, "en");
    const w = await openReply(page, q.a), body = w + ' textarea[data-f="body"][data-l="en"]';
    await page.waitForFunction((x) => !!document.querySelector(x + ' [data-act="rp-shape"][data-v="plain"]') && !!document.querySelector(x + " .rp-row"), { timeout: 8000 }, w);
    await tap(page, w + ' [data-act="rp-shape"][data-v="plain"]'); await settle(page, 300);
    const joined = await valueOf(page, body);
    await page.evaluate((x) => { const f = document.querySelector(x); f.focus(); f.setSelectionRange(f.value.length, f.value.length); }, body);
    await page.keyboard.type(" Thanks", { delay: 5 }); await settle(page);
    const held = await dirty(page, w);
    await tap(page, w + ' [data-act="ce-save"]'); await settle(page, 900);
    const c = replyIn(q.dir, q.a) || {}, want = "Light the lamp.\n\nClose the gate. Thanks";
    const after = { shape: c.bodyShape, en: (c.body || {}).en, pl: (c.body || {}).pl, dirty: await dirty(page, w), asks: await closeAsks(page), field: await valueOf(page, body) };
    check("es22", joined === "Light the lamp.\n\nClose the gate." && held && after.shape === "plain" && after.en === want && after.field === want
      && after.pl === "Zapal lampę.\n\nZamknij bramę." && !after.dirty && !after.asks,
      "a reply of steps made one text and then typed in is written with the words typed by one Save, its other language joined, the window clean", { joined, held, after });
    errs.push(...page.__errs);
    await page.close();
  }
  /* ---- es23 and es24: a reply deleted while its window holds typing, then Undo ------------------------------------------------------- */
  if (reach("es23", "es24")) {
    const q = await quay("Undo quay");
    BOOT = [{ dir: q.dir, name: q.name }];
    const page = await boot(browser, "en");
    const undo = async () => { const was = await tap(page, '#undo [data-act="card-undo"]'); await settle(page, 900); return was; };
    const read = async (id, f) => { const x = await winOf(page, id); return x ? { field: await valueOf(page, x + f), dirty: await dirty(page, x) } : null; };
    const BODY = ' textarea[data-f="body"][data-l="en"]', TITLE = ' input.field[data-f="title"][data-l="en"]';
    let w = await openReply(page, q.a);
    await typeIn(page, w + BODY, "The lamp is lit at ten.");
    await tap(page, w + ' [data-act="card-del"]'); await settle(page, 900);
    const gone = !replyIn(q.dir, q.a) && !(await winOf(page, q.a));
    const offered = await undo(), back = await read(q.a, BODY), stands = ((replyIn(q.dir, q.a) || {}).body || {}).en;
    const asks = await closeAsks(page);
    w = await winOf(page, q.a);
    if (w) { await tap(page, w + ' [data-act="ce-save"]'); await settle(page, 900); }
    const saved = ((replyIn(q.dir, q.a) || {}).body || {}).en;
    check("es23", gone && offered && !!back && back.field === "The lamp is lit at ten." && back.dirty && stands === "The lamp is lit at dusk." && asks
      && saved === "The lamp is lit at ten.",
      "Delete in a reply's own window, then Undo, brings the window back with what was typed in it, unsaved, the reply on disk as it was saved",
      { gone, offered, back, stands, asks, saved });

    await typeIn(page, w + TITLE, "Lamp by the row");
    await minimise(page, w);
    await deleteRow(page, q.a);
    const row = { gone: !replyIn(q.dir, q.a), window: await winOf(page, q.a) };
    await undo();
    row.back = await read(q.a, TITLE);
    w = await openReply(page, q.b);   /* the other reply's window, with nothing typed in it */
    const ticked = await page.evaluate((ids) => ids.map((id) => { const t = document.querySelector('#main tr[data-id="' + id + '"] [data-act="tick"]');
      if (!t) return false; t.click(); return true; }), [q.a, q.b]);
    await settle(page);
    await act(page, "bulk-delete"); await settle(page, 900);
    const many = { ticked, gone: !replyIn(q.dir, q.a) && !replyIn(q.dir, q.b) };
    await undo();
    many.back = await read(q.a, TITLE);
    many.other = await winOf(page, q.b);
    many.stands = [q.a, q.b].map((id) => ((replyIn(q.dir, id) || {}).title || {}).en);
    check("es24", row.gone && !row.window && !!row.back && row.back.field === "Lamp by the row" && row.back.dirty && many.ticked.every(Boolean) && many.gone
      && !!many.back && many.back.field === "Lamp by the row" && many.back.dirty && !many.other && J(many.stands) === J(["Lamp lit", "Rope spare"]),
      "a reply deleted from its row, and two deleted together, come back by Undo with the window that held typing, unsaved, and no other", { row, many });
    errs.push(...page.__errs);
    await page.close();
  }
  /* ---- es24b: an Undo answered after another catalog's tab came on screen ---------------------------------------------------------- */
  if (reach("es24b")) {
    const HOME = BOOT, q = await quay("Undo away"), r = await quay("Undo away two");
    BOOT = [{ dir: q.dir, name: q.name }, { dir: r.dir, name: r.name }];
    const page = await boot(browser, "en");
    const BODY = ' textarea[data-f="body"][data-l="en"]';
    const toTab = async (d) => { await page.evaluate((x) => document.querySelector('.tab[data-act="to-project"][data-dir="' + CSS.escape(x) + '"]').click(), d); await settle(page, 600); };
    let w = await openReply(page, q.a);
    await typeIn(page, w + BODY, "Held across tabs.");
    await tap(page, w + ' [data-act="card-del"]'); await settle(page, 900);
    let release = null;
    UNDO_HOLD = new Promise((ok) => { release = ok; });
    const pressed = await tap(page, '#undo [data-act="card-undo"]');
    await settle(page, 100);
    await toTab(r.dir);
    UNDO_HOLD = null; release();
    await settle(page, 900);
    const there = await page.evaluate((x) => ({ row: !!document.querySelector('#main tr[data-id="' + x + '"]'),
      win: !!document.querySelector('.edw[data-card="' + x + '"]:not([hidden])') }), q.a);
    const onDisk = !!replyIn(q.dir, q.a) && !replyIn(r.dir, q.a);
    await toTab(q.dir);
    const offered = await tap(page, '#undo [data-act="card-undo"]'); await settle(page, 900);
    w = await winOf(page, q.a);
    const back = w ? { field: await valueOf(page, w + BODY), dirty: await dirty(page, w) } : null;
    check("es24b", pressed && !there.row && !there.win && onDisk && offered && !!back && back.field === "Held across tabs." && back.dirty,
      "an Undo answered after another catalog's tab came on screen puts nothing into that tab; back on its own tab the window comes back with its typing",
      { pressed, there, onDisk, offered, back });
    errs.push(...page.__errs);
    await page.close(); BOOT = HOME;
  }
  /* ---- es25 and es26: a category and a scenario deleted while their windows hold typing, then Undo ------------------------------------- */
  if (reach("es25", "es26")) {
    const q = await quay("Tags quay");
    const cat = (await S.addTag(q.dir, "shelf", { en: "Buoys", pl: "Boje" })).tag.id;
    const sc = (await S.addTag(q.dir, "request", { en: "with a tow", pl: "z holem" }, { en: "a tow", pl: "hol" })).tag.id;
    const tagIn = (id) => JSON.parse(fs.readFileSync(path.join(q.dir, "draft.json"), "utf8")).tags.find((t) => t.id === id) || null;
    BOOT = [{ dir: q.dir, name: q.name }];
    const page = await boot(browser, "en");
    const undo = async () => { const was = await tap(page, '#undo [data-act="card-undo"]'); await settle(page, 900); return was; };
    let w = await openTag(page, "categories", cat);
    const name = w + ' input[data-tw="text"][data-l="en"]';
    await typeIn(page, name, "Buoys and floats");
    await tap(page, w + ' [data-act="tw-del"]'); await settle(page, 900);
    const own = { gone: !tagIn(cat), closed: !(await shown(page, w)), offered: await undo() };
    Object.assign(own, { shown: await shown(page, w), field: await valueOf(page, name), dirty: await dirty(page, w), disk: ((tagIn(cat) || {}).label || {}).en });
    await tap(page, w + ' [data-act="tw-save"]'); await settle(page, 900);
    own.saved = ((tagIn(cat) || {}).label || {}).en;
    check("es25", own.gone && own.closed && own.offered && own.shown && own.field === "Buoys and floats" && own.dirty && own.disk === "Buoys"
      && own.saved === "Buoys and floats",
      "Delete in a category's own window, then Undo, brings its window back with what was typed in it, unsaved", own);
    await tap(page, w + ' [data-act="ed-x"]'); await settle(page, 300);

    w = await openTag(page, "intents", sc);
    const topic = w + ' input[data-tw="topic"][data-l="en"]';
    await typeIn(page, topic, "a tow to port");
    await minimise(page, w);
    await page.evaluate((id) => document.querySelector('#main tr[data-id="' + id + '"] [data-act="tick"]').click(), sc); await settle(page); /* the row's tick box */
    await act(page, "tag-bulk-delete"); await settle(page, 900);
    const row = { gone: !tagIn(sc), closed: !(await shown(page, w)), offered: await undo() };
    Object.assign(row, { shown: await shown(page, w), field: await valueOf(page, topic), dirty: await dirty(page, w), disk: ((tagIn(sc) || {}).topic || {}).en });
    check("es26", row.gone && row.closed && row.offered && row.shown && row.field === "a tow to port" && row.dirty && row.disk === "a tow",
      "a scenario deleted from the table while its window holds typing comes back by Undo with the window, unsaved", row);
    errs.push(...page.__errs);
    await page.close();
  }
  /* ---- es39: a reply deleted elsewhere beside the Undo of another's delete ---------------------------------------------------------- */
  if (reach("es39")) {
    const q = await quay("Other quay");
    BOOT = [{ dir: q.dir, name: q.name }];
    const page = await boot(browser, "en");
    const w = await openReply(page, q.b);
    await typeIn(page, w + ' textarea[data-f="body"][data-l="en"]', "Two spare ropes.");
    await minimise(page, w);
    await S.deleteCard(q.dir, q.b);   /* somebody else's, on disk */
    const ticked = await page.evaluate((id) => { const t = document.querySelector('#main tr[data-id="' + id + '"] [data-act="tick"]'); if (!t) return false; t.click(); return true; }, q.a);
    await settle(page);
    await act(page, "bulk-delete"); await settle(page, 900);
    const want = await T(page, "This reply has been deleted. Create adds it as a new one.");
    const closed = !(await winOf(page, q.b)), undone = await tap(page, '#undo [data-act="card-undo"]'); await settle(page, 900);
    await bringBack(page);
    const made = await page.evaluate(() => { const b = document.querySelector("#newCardBody"), w = b && b.closest(".edw");
      return w ? { body: b.value, text: w.textContent.replace(/\s+/g, " ") } : null; });
    const back = !!replyIn(q.dir, q.a), other = await winOf(page, q.b);
    check("es39", ticked && closed && !!made && made.body === "Two spare ropes." && made.text.indexOf(want) >= 0 && undone && back && !other,
      "a held reply deleted elsewhere opens as a new one with its typing and says so, beside the Undo of another's delete", { ticked, closed, want, made, undone, back, other });
    errs.push(...page.__errs);
    await page.close();
  }
  /* ---- es29 and es30: an Undo refused once by the disk, then pressed again ------------------------------------------------------------- */
  if (reach("es29", "es30")) {
    const q = await quay("Refused quay");
    const cat = (await S.addTag(q.dir, "shelf", { en: "Buoys", pl: "Boje" })).tag.id;
    const tagIn = (id) => JSON.parse(fs.readFileSync(path.join(q.dir, "draft.json"), "utf8")).tags.find((t) => t.id === id) || null;
    BOOT = [{ dir: q.dir, name: q.name }];
    const page = await boot(browser, "en");
    const bar = () => page.evaluate(() => { const b = document.querySelector("#undo"); return !!b && !b.hidden && !!b.querySelector('[data-act="card-undo"]'); });
    const said = () => page.evaluate(() => Array.from(document.querySelectorAll("#main .dashed")).map((e) => e.textContent).join(" | "));
    /** Undo refused once, then pressed twice in one go: what each press left, the window `sel` is in, and how many Undos were sent. */
    const twice = async (verb, there, win, sel) => {
      SENT.length = 0; UNDO_REFUSED = 1;
      await tap(page, '#undo [data-act="card-undo"]'); await settle(page, 900);
      const first = { bar: await bar(), said: /Could not write to/.test(await said()), there: there() };
      await page.evaluate(() => { const b = document.querySelector('#undo [data-act="card-undo"]'); if (b) { b.click(); b.click(); } });
      await settle(page, 900);
      UNDO_REFUSED = 0;
      const x = await win();
      return { first, there: there(), sent: sent(verb).length, bar: await bar(), said: await said(),
        field: x && (await shown(page, x)) ? await valueOf(page, x + sel) : null, dirty: !!x && (await dirty(page, x)) };
    };
    const good = (r, typed) => r.first.bar && r.first.said && !r.first.there && r.there && r.sent === 2 && !r.bar && !r.said && r.field === typed && r.dirty;
    let w = await openReply(page, q.a);
    await typeIn(page, w + ' textarea[data-f="body"][data-l="en"]', "The lamp is lit at eleven.");
    await tap(page, w + ' [data-act="card-del"]'); await settle(page, 900);
    const reply = await twice("undoDelete", () => !!replyIn(q.dir, q.a), () => winOf(page, q.a), ' textarea[data-f="body"][data-l="en"]');
    check("es29", good(reply, "The lamp is lit at eleven."),
      "an Undo the disk refuses once keeps its offer, and the next press brings back the reply and its window with the typing, once", reply);
    w = await winOf(page, q.a);
    if (w) { await tap(page, w + ' [data-act="ce-save"]'); await settle(page, 900); await tap(page, w + ' [data-act="ed-x"]'); await settle(page, 300); }

    w = await openTag(page, "categories", cat);
    await typeIn(page, w + ' input[data-tw="text"][data-l="en"]', "Buoys and bells");
    await tap(page, w + ' [data-act="tw-del"]'); await settle(page, 900);
    const tag = await twice("undoBulk", () => !!tagIn(cat), async () => w, ' input[data-tw="text"][data-l="en"]');
    check("es30", good(tag, "Buoys and bells"), "a category's Undo refused once by the disk keeps its offer the same way", tag);
    errs.push(...page.__errs);
    await page.close();
  }
  /* ---- es31: an Undo that can no longer work -------------------------------------------------------------------------------------------- */
  if (reach("es31")) {
    const q = await quay("Moved quay");
    const cat = (await S.addTag(q.dir, "shelf", { en: "Buoys", pl: "Boje" })).tag.id;
    BOOT = [{ dir: q.dir, name: q.name }];
    const page = await boot(browser, "en");
    const bar = () => page.evaluate(() => { const b = document.querySelector("#undo"); return b && !b.hidden ? b.querySelector("span").textContent : ""; });
    const said = () => page.evaluate(() => Array.from(document.querySelectorAll("#main .dashed")).map((e) => e.textContent).join(" | "));
    const closed = await T(page, "Editor closed");
    const draft = () => fs.readFileSync(path.join(q.dir, "draft.json"), "utf8");
    /** Another writer changes the draft while the offer stands, then Undo is pressed: what is left. */
    const moved = async (title, window) => {
      const offered = await bar();
      await S.saveCard(q.dir, q.b, { title: { en: title } });
      const was = draft();
      await tap(page, '#undo [data-act="card-undo"]'); await settle(page, 900);
      return { offered, bar: await bar(), said: await said(), window: await window(), asks: await closeAsks(page), written: draft() !== was };
    };
    /* the act's Undo goes, and what was typed is still offered as a closed editor's */
    const over = (r, words) => !!r.offered && r.bar === closed && r.said.indexOf(words) >= 0 && !r.window && !r.asks && !r.written;
    let w = await openReply(page, q.a);
    await typeIn(page, w + ' textarea[data-f="body"][data-l="en"]', "The lamp is lit at noon.");
    await tap(page, w + ' [data-act="card-del"]'); await settle(page, 900);
    const reply = await moved("Rope moved once", () => winOf(page, q.a));
    w = await openTag(page, "categories", cat);
    await typeIn(page, w + ' input[data-tw="text"][data-l="en"]', "Buoys gone");
    await tap(page, w + ' [data-act="tw-del"]'); await settle(page, 900);
    const tag = await moved("Rope moved twice", () => shown(page, w));
    check("es31", over(reply, "the catalog has changed since the reply was deleted") && over(tag, "the catalog has changed since, so this change"),
      "an Undo refused because the catalog has changed since ends with its sentence, of a reply and of a category, the typing still offered", { reply, tag });
    errs.push(...page.__errs);
    await page.close();
  }
  /* ---- es40 to es42: typing in a reply of steps is the window's own ------------------------------------------------------------------ */
  const stepsQuay = async (name) => {
    const q = await quay(name);
    await S.saveCard(q.dir, q.a, { replies: { shape: "steps", blocks: [{ label: {}, text: { en: "Light the lamp.", pl: "Zapal lampę." } },
      { label: {}, text: { en: "Close the gate.", pl: "Zamknij bramę." } }] } });
    return q;
  };
  const box = (w, i) => w + ' textarea[data-rp="' + i + '"][data-l="en"]';
  const more = async (page, sel, words) => {
    await page.evaluate((x) => { const f = document.querySelector(x); f.focus(); f.setSelectionRange(f.value.length, f.value.length); }, sel);
    await page.keyboard.type(words, { delay: 5 }); await settle(page, 200);
  };
  const stepsOn = async (page, id) => {
    const w = await openReply(page, id);
    await page.waitForFunction((x) => !!document.querySelector(x + " .rp-row"), { timeout: 8000 }, w);
    return w;
  };
  const saveOn = async (page, w) => { await tap(page, w + ' [data-act="ce-save"]'); await settle(page, 900); };
  if (reach("es40")) {
    const q = await stepsQuay("Twin quay");
    const twin = path.join(root, "Twin copy");
    fs.cpSync(q.dir, twin, { recursive: true });
    BOOT = [{ dir: q.dir, name: q.name }, { dir: twin, name: "Twin copy" }];
    const page = await boot(browser, "en");
    const tab = (d) => '.tab[data-act="to-project"][data-dir="' + d.replace(/\\/g, "\\\\") + '"]';
    const turn = async (d) => { await tap(page, tab(d)); await settle(page, 700); };
    let w = await stepsOn(page, q.a);
    await more(page, box(w, 0), " Then wait.");
    await minimise(page, w);
    await turn(twin);
    let v = await stepsOn(page, q.a);
    const other = await valueOf(page, box(v, 0));
    await tap(page, v + ' [data-act="ed-x"]'); await settle(page, 300);
    await turn(q.dir);
    await bringBack(page);
    w = await winOf(page, q.a);
    const shownBack = w ? await valueOf(page, box(w, 0)) : null;
    if (w) { await more(page, box(w, 0), " Twice."); await saveOn(page, w); }
    const want = "Light the lamp. Then wait. Twice.", saved = ((replyIn(q.dir, q.a) || {}).body || {}).en || "";
    check("es40", other === "Light the lamp." && shownBack === "Light the lamp. Then wait." && saved.indexOf(want) >= 0
      && (((replyIn(twin, q.a) || {}).body || {}).en || "").indexOf("Then wait") < 0,
      "typing in a steps reply survives the same reply opened in the tab of a copy of the catalog, and one Save writes all of it",
      { other, shownBack, saved });
    errs.push(...page.__errs);
    await page.close();
  }
  if (reach("es41")) {
    const q = await stepsQuay("Replace quay");
    BOOT = [{ dir: q.dir, name: q.name }];
    const page = await boot(browser, "en");
    let w = await stepsOn(page, q.a);
    await more(page, box(w, 0), " Then wait.");
    await minimise(page, w);
    await act(page, "find-open"); await settle(page, 300);
    await typeIn(page, "#q", "gate");
    await page.waitForFunction(() => { const b = document.querySelector("#findDo"); return !!b && !b.disabled; }, { timeout: 8000 });
    await typeIn(page, "#findTo", "door");
    await tap(page, "#findDo"); await settle(page, 900);
    await bringBack(page);
    w = await winOf(page, q.a);
    const after = { field: w ? await valueOf(page, box(w, 0)) : null, note: w ? await noteIn(page, w) : "", disk: ((replyIn(q.dir, q.a) || {}).body || {}).en };
    check("es41", after.field === "Light the lamp. Then wait." && !!after.note && after.disk.indexOf("door") >= 0 && after.disk.indexOf("Then wait") < 0,
      "a steps reply holding typing keeps showing it after Find and replace changes its text, with the line about that change", after);
    errs.push(...page.__errs);
    await page.close();
  }
  if (reach("es42")) {
    const q = await stepsQuay("Aside quay");
    BOOT = [{ dir: q.dir, name: q.name }];
    let page = await boot(browser, "en");
    let w = await stepsOn(page, q.a);
    await more(page, box(w, 1), " Latch it.");
    ASIDE = await page.evaluate(() => window.STUDIO_HOLD.aside());
    errs.push(...page.__errs);
    await page.close();
    page = await boot(browser, "en");
    ASIDE = null;
    await page.waitForFunction((x) => !!document.querySelector('.edw[data-card="' + x + '"] .rp-row'), { timeout: 8000 }, q.a).catch(() => {});
    await settle(page, 500);
    w = await winOf(page, q.a);
    const back = { field: w ? await valueOf(page, box(w, 1)) : null, dirty: !!w && (await dirty(page, w)) };
    if (w) await saveOn(page, w);
    const saved = ((replyIn(q.dir, q.a) || {}).body || {}).en || "";
    check("es42", back.field === "Close the gate. Latch it." && back.dirty && saved.indexOf("Close the gate. Latch it.") >= 0,
      "typing in a steps reply set aside as another account takes Studio comes back shown, and Save writes it", { back, saved });
    errs.push(...page.__errs);
    await page.close();
  }
  /* ---- es43: the round buttons and an editor's window ---------------------------------------------------------------------------- */
  if (reach("es43")) {
    const q = await quay("Corner quay");
    /* a reply of several steps beside a short one, so that one window takes all the height it may */
    await S.saveCard(q.dir, q.a, { replies: { shape: "steps", blocks: Array.from({ length: 6 }, (_, i) => ({ label: {}, text: { en: "Light lamp " + (i + 1) + ".", pl: "Lampa." } })) } });
    BOOT = [{ dir: q.dir, name: q.name }];
    PROPOSALS = [{ ok: true, file: "waiting.json", name: "A colleague", pending: 2, flags: 0 }];
    const page = await boot(browser, "en");
    await page.waitForFunction(() => !!document.querySelector("#discReview.on"), { timeout: 8000 });
    /* every round button that is wanted and every button of the foot of each window standing: drawn, answering at its middle, and
       clear of the other kind */
    const stands = () => page.evaluate(() => {
      const box = (e) => e.getBoundingClientRect();
      const answers = (e) => { const r = box(e), at = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        return getComputedStyle(e).visibility === "visible" && r.width > 0 && !!at && (at === e || e.contains(at)); };
      const meet = (a, b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
      const discs = Array.from(document.querySelectorAll("#discs .disc")).filter((d) => d.offsetWidth && (!d.classList.contains("q") || d.classList.contains("on")));
      const wins = Array.from(document.querySelectorAll(".edw")).filter((w) => !w.hidden && w.getClientRects().length);
      const feet = wins.flatMap((w) => Array.from(w.querySelectorAll(".foot button")).filter((b) => b.getClientRects().length));
      return { windows: wins.length, discs: discs.map((d) => d.id), mute: discs.filter((d) => !answers(d)).map((d) => d.id),
        under: discs.filter((d) => wins.some((w) => meet(box(d), box(w)))).map((d) => d.id),
        foot: feet.length, dead: feet.filter((b) => !answers(b)).map((b) => b.getAttribute("data-act")) };
    });
    const fine = (r, n) => r.windows === n && r.discs.indexOf("discReview") >= 0 && r.discs.indexOf("discPublish") >= 0
      && r.foot >= 2 && !r.mute.length && !r.under.length && !r.dead.length;
    const size = async (width, height) => { await page.setViewport({ width, height, deviceScaleFactor: 1 }); await settle(page, 600); };
    const seen = {};
    let n = 0;
    for (const [width, height] of [[900, 700], [930, 640], [960, 600], [1600, 1000], [900, 600], [930, 600], [1600, 600], [900, 560]]) {
      for (const id of [q.a, q.b]) {
        await size(width, height);
        const w = await openReply(page, id);
        const title = "Lamp " + (++n);
        await typeIn(page, w + ' input[data-f="title"][data-l="en"]', title);
        await settle(page, 300);
        const r = await stands();
        const at = await page.evaluate((x) => { const b = document.querySelector(x + ' [data-act="ce-save"]').getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; }, w);
        await page.mouse.click(at.x, at.y); await settle(page, 900);
        r.saved = ((replyIn(q.dir, id) || {}).title || {}).en === title;
        seen[width + "x" + height + (id === q.a ? " long" : " short")] = r;
        /* a press that fell through to the corner has left the replies: come back before going on */
        if (!(await shown(page, w))) { await tap(page, '#rail [data-act="section"][data-v="cards"]'); await settle(page, 500); await bringBack(page); }
        await tap(page, w + ' [data-act="ed-x"]'); await settle(page, 500);
      }
    }
    /* two windows: side by side where there is room, else one of them alone */
    const two = {};
    await size(1600, 620);
    await openReply(page, q.a); await openReply(page, q.b); await settle(page, 600);
    two.row = await stands();
    for (const [name, width, height] of [["one", 900, 600], ["rowTall", 1600, 900], ["oneTall", 960, 760]]) {
      await size(width, height);
      two[name] = await stands();
    }
    /* one of them minimised: the editors' button joins the row, and the window left gives the longer row room */
    await size(900, 600);
    await minimise(page, await winOf(page, q.b)); await settle(page, 500);
    two.oneAway = await stands();
    PROPOSALS = [];
    check("es43", Object.values(seen).every((r) => fine(r, 1) && r.saved) && fine(two.row, 2) && fine(two.rowTall, 2) && fine(two.one, 1)
        && fine(two.oneTall, 1) && fine(two.oneAway, 1) && two.oneAway.discs.indexOf("discEds") >= 0,
      "every round button stays drawn and answers while an editor stands, and the editor leaves it room: its foot answers too and Save"
      + " saves, at 900, 930, 960 and 1600, in a low window, and with two editors", { seen, two });
    errs.push(...page.__errs);
    await page.close();
  }
  /* ---- es44: the Undo bar and an editor's foot ---------------------------------------------------------------------------------- */
  if (reach("es44")) {
    const q = await quay("Toast quay");
    /* a reply of several steps, so the window takes all the height it may */
    await S.saveCard(q.dir, q.a, { replies: { shape: "steps", blocks: Array.from({ length: 6 }, (_, i) => ({ label: {}, text: { en: "Light lamp " + (i + 1) + ".", pl: "Lampa." } })) } });
    BOOT = [{ dir: q.dir, name: q.name }];
    const page = await boot(browser, "en");
    await act(page, "find-open"); await settle(page, 300);
    await typeIn(page, "#q", "shed");
    await page.waitForFunction(() => { const b = document.querySelector("#findDo"); return !!b && !b.disabled; }, { timeout: 8000 });
    await typeIn(page, "#findTo", "store");
    await tap(page, "#findDo"); await settle(page, 900);
    await act(page, "find-close"); await settle(page, 400);
    const stands = () => page.evaluate((x) => {
      const bar = document.querySelector("#undo"), w = x && document.querySelector(x);
      const at = (e) => { const r = e.getBoundingClientRect(); return document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); };
      const undo = bar.querySelector('[data-act="card-undo"]');
      return { up: !bar.hidden, undo: !!undo && at(undo) === undo, low: Math.round(innerHeight - bar.getBoundingClientRect().bottom),
        covered: w ? Array.from(w.querySelectorAll(".foot button")).filter((b) => b.getClientRects().length && !b.contains(at(b)))
          .map((b) => b.getAttribute("data-act")) : [], buttons: w ? w.querySelectorAll(".foot button").length : 0,
        /* the round buttons the bar lies on */
        discs: Array.from(document.querySelectorAll("#discs .disc")).filter((d) => d.offsetWidth && (!d.classList.contains("q") || d.classList.contains("on")))
          .filter((d) => { const a = d.getBoundingClientRect(), b = bar.getBoundingClientRect(); return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top; })
          .map((d) => d.id) };
    }, w || null);
    let w = null;
    const seen = {};
    for (const [width, height] of [[1440, 900], [900, 560], [960, 600]]) {
      await page.setViewport({ width, height, deviceScaleFactor: 1 }); await settle(page, 500);
      w = null;
      const before = await stands();
      w = await openReply(page, q.a); await settle(page, 500);
      const open = await stands();
      await tap(page, w + ' [data-act="ed-x"]'); await settle(page, 500);
      w = null;
      seen[width] = { before, open, after: await stands() };
    }
    check("es44", Object.values(seen).every((r) => r.open.up && r.open.undo && r.open.buttons >= 3 && !r.open.covered.length
        && !r.before.discs.length && !r.open.discs.length && r.before.up && r.after.low === r.before.low),
      "the Undo bar stands above an editor's foot: no button of the foot and no round button is covered, its Undo answers, and it goes"
      + " back once closed", seen);
    errs.push(...page.__errs);
    await page.close();
  }
  if (reach("es45")) {
    const q = await stepsQuay("Slow quay");
    BOOT = [{ dir: q.dir, name: q.name }];
    const page = await boot(browser, "en");
    const w = await stepsOn(page, q.a);
    const body = () => String(((replyIn(q.dir, q.a) || {}).body || {}).en);
    await more(page, box(w, 0), " Then wait.");
    SLOW = 1200;
    await tap(page, w + ' [data-act="ce-save"]'); await settle(page, 300);
    await more(page, box(w, 0), " Again.");
    await settle(page, 1500);
    SLOW = 0;
    await saveOn(page, w); await saveOn(page, w);
    const want = "Light the lamp. Then wait. Again.";
    const after = { field: await valueOf(page, box(w, 0)), body: body() };
    check("es45", after.field === want && after.body.indexOf(want) >= 0,
      "typing into a steps reply while its Save is under way stays on disk through the Saves after it", after);
    errs.push(...page.__errs);
    await page.close();
  }
  if (reach("es46")) {
    const q = await quay("Shift quay");
    await S.saveVariables(q.dir, { list: [{ name: "SHIFT", about: "The shift", rules: [{ when: [], write: { en: "day", pl: "dzień" } }] }] });
    await S.saveCard(q.dir, q.a, { body: { en: "Open {SHIFT}." } });
    await S.saveCard(q.dir, q.b, { replies: { shape: "steps", blocks: [{ label: {}, text: { en: "First {SHIFT}." } }, { label: {}, text: { en: "Stop." } }] } });
    BOOT = [{ dir: q.dir, name: q.name }];
    const page = await boot(browser, "en");
    await page.setViewport({ width: 1920, height: 900, deviceScaleFactor: 1 });   /* both replies stand */
    let one = await openReply(page, q.a);
    await more(page, one + ' textarea[data-f="body"][data-l="en"]', " Call us.");
    await minimise(page, one);
    let two = await stepsOn(page, q.b);
    await more(page, box(two, 0), " Wait.");
    await minimise(page, two);
    const toSection = async (v) => { await tap(page, '#rail [data-act="section"][data-v="' + v + '"]'); await settle(page, 500); };
    const rename = async (from, to) => {
      for (const id of [q.a, q.b]) { const w = await winOf(page, id); if (w && (await shown(page, w))) await minimise(page, w); }
      await toSection("variables");
      await page.waitForFunction((x) => !!document.querySelector('#main .reg [data-act="vn-open"][data-id="' + x + '"]'), { timeout: 8000 }, from);
      await tap(page, '#main .reg [data-act="vn-open"][data-id="' + from + '"]'); await settle(page, 300);
      const v = '.edw[data-wk^="variable"]:not([hidden])';
      await typeIn(page, v + ' [data-vr="name"]', to);
      await tap(page, v + ' [data-act="ve-save"]'); await settle(page, 1200);
      await tap(page, v + ' [data-act="ve-cancel"]'); await settle(page, 300);
    };
    /* every window back from the button */
    const allUp = async () => {
      for (let i = 0; i < 4; i++) {
        if (await page.evaluate(() => document.querySelector("#eds").classList.contains("show"))) await page.keyboard.press("1");
        else if (await page.evaluate(() => !!document.querySelector("#discEds.on"))) await tap(page, "#discEds");
        else break;
        await settle(page, 600);
      }
    };
    /* what each window holds */
    const held = async () => {
      await toSection("cards"); await allUp();
      const a = await winOf(page, q.a), b = await winOf(page, q.b);
      return { one: a ? await valueOf(page, a + ' textarea[data-f="body"][data-l="en"]') : null, two: b ? await valueOf(page, box(b, 0)) : null,
        oneNote: a ? await noteIn(page, a) : "", twoNote: b ? await noteIn(page, b) : "" };
    };
    await rename("SHIFT", "WATCH");
    const renamed = await held();
    await tap(page, '#undo [data-act="card-undo"]'); await settle(page, 1200);
    const undone = await held();
    await rename("SHIFT", "WATCH");
    await held();
    for (const id of [q.a, q.b]) await saveOn(page, await winOf(page, id));
    const disk = [q.a, q.b].map((id) => String(((replyIn(q.dir, id) || {}).body || {}).en));
    check("es46", renamed.one === "Open {WATCH}. Call us." && renamed.two === "First {WATCH}. Wait." && !renamed.oneNote && !renamed.twoNote
        && undone.one === "Open {SHIFT}. Call us." && undone.two === "First {SHIFT}. Wait."
        && disk[0] === "Open {WATCH}. Call us." && disk[1] === "[step]" + String.fromCharCode(10) + "First {WATCH}. Wait." + String.fromCharCode(10, 10) + "[step]" + String.fromCharCode(10) + "Stop.",
      "a variable renamed, and its Undo, reach what open editors hold unsaved, so Save writes the name the variable now has",
      { renamed, undone, disk });
    errs.push(...page.__errs);
    await page.close();
  }
  /* ---- es71 to es74: the installer's close, and the situation typed for a draft ----------------------------------------------------- */
  /** The installer's close as shell/main.js updateCloses makes it of the page: asked, written, let go; then the window's own close, which
   *  the page must not hold. */
  const installerCloses = async (page) => {
    const list = await page.evaluate(() => window.STUDIO_HOLD.leave());
    const written = Array.isArray(list) && KEPT.put(list, true);
    const gone = written && await page.evaluate(() => window.STUDIO_HOLD.go());
    const held = await page.evaluate(() => { const e = new Event("beforeunload", { cancelable: true }); window.dispatchEvent(e);
      return e.defaultPrevented || !!document.querySelector('#dlg [data-act="studio-close-go"]'); });
    await settle(page, 300);
    return { written, gone, held };
  };
  const SIT = "#newCardSituation";
  const goTo = async (page, dir) => { await page.evaluate((d) => { const b = document.createElement("button"); b.setAttribute("data-act", "to-project");
    b.setAttribute("data-dir", d); b.hidden = true; document.body.appendChild(b); b.click(); b.remove(); }, dir); await settle(page, 900); };
  const newReply = async (page) => { await act(page, "card-new"); await page.waitForSelector(SIT, { visible: true, timeout: 8000 }); await settle(page, 300); };
  const closeNew = async (page) => { await tap(page, '.edw:not([hidden]) [data-act="ce-cancel"]'); await settle(page, 400); };
  const standing = (page) => page.evaluate(() => ({ windows: document.querySelectorAll(".edw:not([hidden])").length, asked: !!document.querySelector("#dlg [data-act]") }));

  if (reach("es71")) {
    const q = await quay("Quay installer");
    BOOT = [{ dir: q.dir, name: q.name }];
    await keptAnew(true);
    let page = await boot(browser, "en");
    await typeShut(page, q.b, "Closed before the installer.");
    await typeIn(page, (await openReply(page, q.a)) + BODY, "Typed as the installer asked.");
    const done = await installerCloses(page);             /* no pause since the last key */
    const closed = keptText();
    await page.close();
    await keptAnew();
    page = await boot(browser, "en"); await settle(page, 1700);
    const aside = await page.evaluate(() => JSON.stringify(window.STUDIO_HOLD.aside()));
    const w = await openReply(page, q.a), field = await valueOf(page, w + BODY), marked = await dirty(page, w), bar = await barSays(page);
    const rec = JSON.parse(keptText() || "{}");
    const entries = (x) => JSON.parse(aside).filter((e) => JSON.stringify(e).indexOf(x) >= 0).length;
    const once = (rec.due || []).length === 0 && entries("Typed as the installer asked.") === 1 && entries("Closed before the installer.") === 1;
    check("es71", done.written === true && done.gone === true && !done.held && closed.indexOf("Typed as the installer asked.") >= 0
      && field === "Typed as the installer asked." && marked && bar === (await T(page, "Editor closed")) && once,
      "the installer's close asks nothing over unsaved editors, the last keystrokes are on disk before the window goes, and the next start gives them back once, a closed editor's offer too",
      { done, field, marked, bar, once, due: (rec.due || []).length });
    errs.push(...page.__errs); await page.close(); BOOT = HOME; KEPT = null;
  }

  if (reach("es72")) {
    const one = await quay("Quay gale"), two = await quay("Quay lamps");
    BOOT = [{ dir: one.dir, name: one.name }, { dir: two.dir, name: two.name }];
    AI = { provider: "openai", offered: true, model: "m", address: "https://ai.invalid" };
    await keptAnew(true);
    let page = await boot(browser, "en");
    await newReply(page); await typeIn(page, SIT, "Gale at the north berth.");
    await goTo(page, two.dir);
    await newReply(page); await typeIn(page, SIT, "Lamps out on pier two.");
    await settle(page, 1700);
    await page.close();                                   /* as Windows ends it: no close passes through the page */
    const back = async () => {
      await keptAnew();
      page = await boot(browser, "en"); await settle(page, 1700);
      const quiet = await standing(page);
      await newReply(page); const a = await valueOf(page, SIT); await closeNew(page);
      await goTo(page, two.dir);
      await newReply(page); const b = await valueOf(page, SIT); await closeNew(page);
      await goTo(page, one.dir);
      return { quiet, a, b };
    };
    const shut = await back();
    const done = await installerCloses(page);
    await page.close();
    const after = await back();
    const good = (x) => x.quiet.windows === 0 && !x.quiet.asked && x.a === "Gale at the north berth." && x.b === "Lamps out on pier two.";
    check("es72", good(shut) && done.gone === true && !done.held && good(after),
      "a situation typed for a draft is kept per catalog across Windows ending and the installer's close, and given back into its box with no window and no question",
      { shut, done, after });
    errs.push(...page.__errs); await page.close(); BOOT = HOME; KEPT = null; AI = null;
  }

  if (reach("es73", "es74")) {
    const q = await quay("Quay ordinary");
    BOOT = [{ dir: q.dir, name: q.name }];
    AI = { provider: "openai", offered: true, model: "m", address: "https://ai.invalid" };
    await keptAnew(true);
    let page = await boot(browser, "en");
    const held = (x) => keptText().indexOf(x) >= 0;
    await newReply(page); await typeIn(page, SIT, "Rope on the slip."); await settle(page, 1700);
    const typed = held("Rope on the slip.");
    await page.evaluate((s) => { const f = document.querySelector(s); f.focus(); f.select(); }, SIT);
    await page.keyboard.press("Delete"); await settle(page, 1700);
    const emptied = keptText().indexOf('"ai"') < 0;
    await typeIn(page, SIT, "Tide over the slip."); await settle(page, 1700);
    const again = held("Tide over the slip.");
    /* a forward delete leaves the caret where it was */
    await page.keyboard.press("Home"); await settle(page, 1700);
    await page.keyboard.press("Delete"); await settle(page, 1700);
    const cut = held('"ide over the slip."');
    const asks = await closeAsks(page); await settle(page, 600);
    const dropped = !held("ide over the slip.");
    check("es73", typed && emptied && again && cut && !asks && dropped,
      "an emptied situation is not kept, and an ordinary close drops one typed, asking nothing", { typed, emptied, again, cut, asks, dropped });
    errs.push(...page.__errs); await page.close();
    await keptAnew(true);
    page = await boot(browser, "en");
    await newReply(page); await typeIn(page, SIT, "Fog at the mole."); await settle(page, 1700);
    const before = held("Fog at the mole.");
    await tap(page, '.edw:not([hidden]) [data-act="ai-ask"]'); await settle(page, 400);
    await tap(page, '.edw:not([hidden]) [data-act="ai-send"]'); await settle(page, 200);
    const arrived = !held("Fog at the mole.");
    check("es74", before && arrived, "once its draft has arrived the situation is kept no longer", { before, arrived, rec: keptText().slice(0, 300) });
    errs.push(...page.__errs); await page.close(); BOOT = HOME; KEPT = null; AI = null;
  }
  if (reach("es75")) {
    const q = await quay("Quay draft");
    BOOT = [{ dir: q.dir, name: q.name }];
    AI = { provider: "openai", offered: true, model: "m", address: "https://ai.invalid" };
    const draft = [{ id: "d9", job: "language", card: q.a, lang: "pl", fields: { title: { pl: "Od modelu" }, body: { pl: "Z modelu." } } }];
    DRAFTS = draft;
    await keptAnew(true);
    const OVER = ' textarea[data-ai-d="body"][data-draft="d9"]';
    let page = null;
    const open = async () => {
      const w = await openReply(page, q.a);
      await tap(page, w + ' [data-act="ce-tab"][data-v="pl"]'); await settle(page, 300);
      return w;
    };
    const next = async () => { await keptAnew(); page = await boot(browser, "en"); await settle(page, 1700); };
    page = await boot(browser, "en"); await settle(page, 600);
    await typeIn(page, (await open()) + OVER, "Poprawione przed instalacja.");
    const done = await installerCloses(page);             /* no pause since the last key */
    await page.close();
    await next();
    const quiet = await standing(page);
    let w = await open();
    const first = await valueOf(page, w + OVER);
    await typeIn(page, w + OVER, "Poprawione przed wylaczeniem.");
    await settle(page, 1700);
    await page.close();                                   /* as Windows ends it */
    await next();
    w = await open();
    const second = await valueOf(page, w + OVER), held = keptText().indexOf('"ad":"d9"') >= 0;
    await tap(page, w + ' [data-act="ai-discard"][data-draft="d9"]'); await settle(page, 900);
    const discarded = keptText().indexOf('"ad"') < 0;
    await page.close();
    DRAFTS = draft; await keptAnew(true);
    page = await boot(browser, "en"); await settle(page, 600);
    await typeIn(page, (await open()) + OVER, "Poprawione, potem usuniete.");
    await settle(page, 1700);
    await page.close();
    DRAFTS = [];                                          /* taken away elsewhere */
    await next();
    const gone = keptText().indexOf('"ad"') < 0;
    check("es75", done.gone === true && !done.held && quiet.windows === 0 && first === "Poprawione przed instalacja."
      && second === "Poprawione przed wylaczeniem." && held && discarded && gone,
      "what is typed over a draft not yet accepted is kept across the installer's close and Windows ending, and goes once the draft is discarded or no longer there",
      { done, quiet, first, second, held, discarded, gone });
    errs.push(...page.__errs); await page.close(); BOOT = HOME; KEPT = null; AI = null; DRAFTS = [];
  }
  check("esE", !errs.length, "no page error", errs);
} catch (e) {
  check("run", false, "crashed: " + String((e && e.stack) || e).split("\n").slice(0, 3).join(" | "));
} finally {
  await browser.close().catch(() => {});
  server.close();
}
/* ---- each es-* mark's line put wrong turns its claim red, in a scratch copy of the tree ---------------------------------------- */
const PLANTS = [
  { mark: "es-reset-asks", leg: "es32", line: "    \"reset-defaults\": () => resetDefaultsGo()," },
  { mark: "es-insert-own", leg: "es33", line: "    void k; return $(sel);" },
  { mark: "es-whole-held", leg: "es34", line: "    void held;" },
  { mark: "ve-staged", leg: "es36", line: "      staged: () => false," },
  { mark: "es-sample-edited", leg: "es37", rel: "src/studio.mjs", line: "  const whole = true;" },
  { mark: "es-gap-kept", leg: "es37", rel: "src/studio.mjs", line: "      void gone;" },
  { mark: "es-foot", leg: "es1", line: "        + esc(T(\"Close\")) + \"</button>\";" },
  { mark: "es-cancel", leg: "es4", line: "      void key;" },
  { mark: "es-note-line", leg: "es7", line: "  const edNoteHtml = () => \"\";" },
  { mark: "es-note", leg: "es7", line: "    void clashed;" },
  { mark: "es-dup-held", leg: "es8", line: "      void patch;" },
  { mark: "es-gone-said", leg: "es9", line: "      S.err = name;" },
  { mark: "es-close-asks", leg: "es11", line: "    if (false) {" },
  { mark: "es-confirm-quits", leg: "es11", line: "      API.close();" },
  { mark: "es-hidden", leg: "es17", line: "    hidden: () => true," },
  { mark: "es-report", leg: "es16", line: "    void on;" },
  { mark: "es-tag-look", leg: "es12", line: "    if (w.id) await tagLook(w.id, patch); else Object.assign(w.staged, patch);" },
  { mark: "es-tag-save", leg: "es13", line: "    void ch2;" },
  { mark: "es-tag-cancel", leg: "es12", line: "      void k;" },
  { mark: "es-tag-gone-said", leg: "es15", line: "    S.err = \"x\";" },
  { mark: "es-rebase-same", leg: "es19b", line: "          void 0;" },
  { mark: "es-rebase-same", leg: "es19c", line: "          void 0;" },
  { mark: "es-save-refused", leg: "es19", line: "      if (!(await flush())) { h.card = ceCopy(savedCard(w.id)); h.patch = {}; edDraw(key, true); edPlace(); return; }" },
  { mark: "es-move-eds", leg: "es27", line: "    void 0;" },
  { mark: "es-move-eds", leg: "es28", line: "    void 0;" },
  { mark: "es-move-undo", leg: "es27b", rel: "src/studio.mjs", line: "  void 0;" },
  { mark: "es-one-text", leg: "es22", line: "    void 0;" },
  { mark: "es-del-held", leg: "es23", line: "    void u;" },
  { mark: "es-del-held", leg: "es24", line: "    void u;" },
  { mark: "es-tag-own-held", leg: "es25", line: "      void 0;" },
  { mark: "es-tag-held", leg: "es26", line: "      void 0;" },
  { mark: "es-undo-again", leg: "es29", line: "        if (!r || r.error) { S.undo = null; S.err = errOf(r); paint(); return; }" },
  { mark: "es-undo-again", leg: "es30", line: "        if (!r || r.error) { S.undo = null; S.err = errOf(r); paint(); return; }" },
  { mark: "es-undo-once", leg: "es29", line: "      if (!u) return;" },
  { mark: "es-undo-over", leg: "es31", line: "        void 0;" },
  { mark: "es-undo-over-said", leg: "es31", rel: "src/studio.mjs", line: "const undoOver = (e) => e;" },
  { mark: "es-close-spent", leg: "es21", line: "      closeForced = true;" },
  { mark: "es-own-quiet", leg: "es19", line: "      void own;" },
  { mark: "up-situation", leg: "es72", line: "      void 0;" },
  { mark: "up-back", leg: "es72", line: "    void x;" },
  { mark: "up-typed", leg: "es73", line: "    void 0;" },
  { mark: "up-drops", leg: "es73", line: "  function closeDrops() {}" },
  { mark: "up-arrived", leg: "es74", line: "          void 0;" },
  { mark: "up-asks-nothing", leg: "es71", line: "    upLeft = true;" },
  { mark: "up-drafts", leg: "es75", line: "    return typed;" },
].map((p) => Object.assign({ rel: "ui/app.js" }, p));
if (!ONLY) copyPlants({ root: ROOT, self: SELF, label: "editors-save", onlyVar: "EDITORS_SAVE_ONLY", check, skip, timeout: 240000, plants: PLANTS });
const EXPECTED = 87 + PLANTS.length + 1;
check("es0", checks + skipped === EXPECTED, "every leg ran: " + (checks + skipped) + " of " + EXPECTED + (skipped ? ", " + skipped + " skipped" : ""));
if (!process.argv.includes("--keep")) dropScratch(SCRATCH, "editors-save");
process.stdout.write("#counts checks=" + checks + " skipped=" + skipped + " failed=" + fails + " expected=" + (EXPECTED + 1) + "\n");
process.exitCode = fails ? 1 : 0;
