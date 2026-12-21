/* EVERY OBJECT HAS ITS MENU, AND EVERY TITLE THAT CAN BE RENAMED RENAMES ONE WAY (board 901).
 *
 *     node tests/object-menus.mjs
 *
 * By decision: right-click opens a menu that lets the person rename things, applied across titles that
 * could be renamed. The page is ui/app.js on the stand-in (tests/page-stand-in.mjs), driven through the
 * listeners it puts on the document, with invented projects written by src/studio.mjs into a scratch folder. The objects
 * are small stand-in nodes that answer closest() and querySelectorAll() as the page asks them; the page never sees a
 * window, so where the menu hangs and what the eye sees are a window run's (the report says which).
 *
 *   om1  a right-click on an object opens its menu: the copies and Show in folder first, a rule, then its acts
 *   om2  the Menu key opens the menu of the object the hand is on, with the hand on its first row
 *   om3  Shift+F10 does the same
 *   om4  Escape shuts the menu and the hand goes back where it was, the object for the keys, the field it was in for
 *        the pointer
 *   om5  in a field, a right-click, the Menu key and Shift+F10 are the field's own, the shell's edit menu
 *   om6  a press anywhere else shuts the menu
 *   om7  the clipboard rows copy from the object they were opened on: a project's path, a card's title, text and id
 *   om8  Show in folder shows the object's own file or folder: a project's folder, an edition's catalog file
 *   om9  a button the object shows is a row of its menu, pressed where it stands; a finding's card in Review copies the finding and
 *        the reply's title and holds its answers, a change in the publish window's list copies the change and holds its Undo
 *   om10 the objects are marked in the screens' own markup: project rows, tabs, card rows, tiles, map nodes,
 *        editions, categories and intents, languages, proposals, desks, variables, Review's finding cards, the publish window's
 *        changes and paths shown as text; a card row and a category row as rows of their lists (ui/row-walk.js), their
 *        menus the lists' own
 *   om11 a catalog's row, in the Overview and the Library, holds no button that only opens its menu (the three dots were
 *        dropped as redundant with right-click): its actions cell holds Open and Remove and
 *        nothing else, and no act "row-more" is left (Moved: was "holds Open and nothing else"; Remove stands in the row too)
 *   om12 the row's menu stays reachable by keys with the dots gone: the painted row is focusable and marked as a project,
 *        and the Menu key and Shift+F10, on the row or on its Open button, open its menu with the hand on its first row
 *   rn1  F2 on a project's row puts a field over its name, where it stands
 *   rn2  Enter keeps the name: the folder moves, and the field is text again
 *   rn3  Escape leaves the name as it was: nothing is sent
 *   rn4  the row's menu has Rename, which does what F2 does
 *   rn5  a card's title by F2 on its row: Enter keeps it in the language the row shows, Escape sends nothing
 *   rn6  a project's tab renames in place too
 *   rn7  a desk's name is its own: its menu has no Rename, F2 does nothing, and nothing is sent
 *        (rn8, a category's name as a field in its row, went with the field: a category is renamed in its editor, and F2 on its row
 *        opens that editor with the hand in the name, which tests/tables-select.mjs ts13 holds)
 *   cf1  a catalog's menu has Export catalog file…, by the pointer and by Shift+F10 alike (N14)
 *   cf2  it writes the catalog AS IT STANDS where the save dialog chose, edits since the last edition included
 *        (Moved: it was the newest published edition, byte for byte; changed by decision)
 *   cf3  the file is one a desk reads as a personal catalog: unsigned, its hash holds, the engine's lint finds no error, its cards are there,
 *        and nothing is archived or counted by the export
 *   cf4  a catalog never published exports too (Moved: it was refused with a sentence)
 *   cf5  a dialog cancelled writes nothing and says nothing
 *   cf6  editions are ordered as the engine orders them (letters by length, then alphabetically): a day's 27th publish, "...aa", is newer than "...z"
 *   cf7  the line after an export names what was written: the edition it stands on and its rev, whether edits ride on it, or that it was never published
 *   dsv1 the door's way out, saveDrafts: one folder holds every catalog, each in a folder of its own as a catalog file and its sheets, each file
 *        opening again through Open a catalog file's road as the same catalog with its draft's cards, published or not; a folder already
 *        under a catalog's name is never written into
 *   ir1  a catalog's menu has Import replies and Export replies side by side, after Export catalog file…: Export replies asks for a
 *        folder and writes every reply there as the Spreadsheet page's Export replies does, the folder kept as what was sent and said
 *        in the designer's line; Import
 *        replies opens the Spreadsheet page's import into that catalog
 *   cf8  the dialog's title says, in one line, that the file holds edits the team has not received, and only where it does
 *
 * PROVED BY MAKING IT FAIL. Each check is planted red first: the planted source is written over the file, a child runs
 * that one check and must print PLANT-RED, and the file is put back by its sha256 before the next plant (the PLANTS
 * list, and join-live's way). The green run is this process, after every plant.
 *
 * Node only, no window. Exit 0 when every plant bites and every check holds, 1 otherwise.
 */
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import "./licensed-env.mjs"; /* N14: cf2, cf3 and cf5 publish through the node modules, which need a licence */
import { plantHolder, plantText } from "./plant-copy.mjs";
import { publishAt } from "./plain-publish.mjs";
import { fileURLToPath } from "node:url";
import * as Studio from "../src/studio.mjs";
import { DRAFT_FILE, lintOf, editionsIn } from "../src/publish.mjs";
import * as Engine from "../src/engine.mjs";
import { makeKeyFile, readKeyFile, verifySignature } from "../src/sign.mjs";
import { loadPage } from "./page-stand-in.mjs";
import { clearScratch, dropScratch } from "./scratch.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SELF = fileURLToPath(import.meta.url);
const SCRATCH = path.join(ROOT, "scratch", "object-menus");
/* Set before the first plant. The child runs from this copy, so its ROOT is the copy. */
let tree = null;
const ONLY = process.env.OBJECT_MENUS_ONLY || "";
const PLANTS_OFF = process.env.ETIUDA_PLANTS === "off";
const IDS = ["om1", "om2", "om3", "om4", "om5", "om6", "om7", "om8", "om9", "om10", "om11", "om12",
  "rn1", "rn2", "rn3", "rn4", "rn5", "rn6", "rn7", "cf1", "cf2", "cf3", "cf4", "cf5", "cf6", "cf7", "cf8", "dsv1", "ir1"];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
function no(id, why) { console.error(id + " " + why); return false; }

/* ---- stand-in nodes ----------------------------------------------------------------------------
 * Enough of an element for the page's own reading of it: attributes, a parent, children, the simple selectors the page
 * hands closest() and querySelectorAll() (a tag, #id, .class, [attr] and [attr="v"], and lists of them), focus. */
let DOC = null;
function matchOne(n, one) {
  const m = /^([a-zA-Z][\w-]*)?((?:#[\w-]+|\.[\w-]+|\[[^\]]+\]|:not\([^)]*\))*)$/.exec(one.trim());
  if (!m) return false;
  if (m[1] && String(n.tagName || "") !== m[1].toUpperCase()) return false;
  return (m[2].match(/#[\w-]+|\.[\w-]+|\[[^\]]+\]|:not\([^)]*\)/g) || []).every((p) => {
    if (p[0] === "#") return n.id === p.slice(1);
    if (p[0] === ".") return !!(n.classes && n.classes.has(p.slice(1)));
    if (p.startsWith(":not(")) return !matchOne(n, p.slice(5, -1));
    const a = /^\[([\w-]+)(?:="([^"]*)")?\]$/.exec(p);
    if (!a) return false;
    const has = n.attrs && Object.prototype.hasOwnProperty.call(n.attrs, a[1]);
    return a[2] === undefined ? has : has && String(n.attrs[a[1]]) === a[2];
  });
}
const matches = (n, sel) => String(sel).split(",").some((one) => matchOne(n, one));
function node(tag, attrs, kids, text) {
  const a = Object.assign({}, attrs || {});
  const n = {
    tagName: String(tag).toUpperCase(), attrs: a, children: [], parentNode: null, id: a.id || "",
    classes: new Set(String(a.class || "").split(/\s+/).filter(Boolean)), textContent: text || "",
    value: a.value != null ? String(a.value) : "", disabled: false, readOnly: false, isConnected: true, isComposing: false,
    getAttribute(k) { return Object.prototype.hasOwnProperty.call(this.attrs, k) ? String(this.attrs[k]) : null; },
    hasAttribute(k) { return Object.prototype.hasOwnProperty.call(this.attrs, k); },
    setAttribute(k, v) { this.attrs[k] = String(v); }, removeAttribute(k) { delete this.attrs[k]; },
    closest(sel) { for (let x = this; x; x = x.parentNode) if (x.attrs && matches(x, sel)) return x; return null; },
    matches(sel) { return matches(this, sel); },
    querySelectorAll(sel) {
      const out = [];
      const walk = (x) => x.children.forEach((c) => { if (matches(c, sel)) out.push(c); walk(c); });
      walk(this);
      return out;
    },
    querySelector(sel) { return this.querySelectorAll(sel)[0] || null; },
    focus() { DOC.focused = this; }, blur() {}, select() {},
    getBoundingClientRect() { return { left: 120, top: 240, width: 400, height: 34, right: 520, bottom: 274 }; },
  };
  n.classList = { contains: (c) => n.classes.has(c), add() {}, remove() {}, toggle() {} };
  (kids || []).forEach((k) => { k.parentNode = n; n.children.push(k); });
  return n;
}
/** An event as the page reads one: its target, its keys and what was done to it. */
function ev(type, target, o) {
  return Object.assign({
    type, target, key: "", altKey: false, ctrlKey: false, metaKey: false, shiftKey: false, isComposing: false, button: 0,
    clientX: 300, clientY: 260, defaultPrevented: false, stopped: false, halted: false,
    preventDefault() { this.defaultPrevented = true; },
    stopPropagation() { this.stopped = true; },
    stopImmediatePropagation() { this.stopped = true; this.halted = true; },
  }, o || {});
}

/* ---- the world -------------------------------------------------------------------------------- */
const wire = (p) => Promise.resolve(p)
  .then((v) => JSON.parse(JSON.stringify(Object.assign({ error: null }, v))))
  .catch((e) => ({ error: e && e.message ? e.message : String(e), said: (e && e.said) || null, disk: !!(e && e.disk) }));

async function world(name) {
  const base = path.join(SCRATCH, name + "-" + process.pid + "-" + crypto.randomBytes(3).toString("hex"));
  const root = path.join(base, "projects");
  fs.mkdirSync(root, { recursive: true });
  const langs = [{ code: "en" }, { code: "pl" }];
  const lamps = await Studio.newProject(root, "Harbour lamps", langs);
  const ropes = await Studio.newProject(root, "Quay ropes", langs);
  const shelf = (await Studio.addTag(lamps.dir, "shelf", { en: "Docks", pl: "Doki" })).tag.id;
  const card = (await Studio.addCard(lamps.dir, shelf, "Wharf lantern", "The lantern on the north wharf is lit at dusk.")).card;
  const calls = [];
  const said = (verb) => (...a) => { calls.push([verb].concat(a)); };
  const api = {
    newProject: (n, l, o) => wire(Studio.newProject(root, n, l, o)),
    open: (d) => { said("open")(d); return wire(Studio.openProject(d)); },
    projects: () => wire(Studio.listProjects(root)),
    proposals: (d) => wire(Studio.listProposals(d)),
    saveCard: (d, i, p) => { said("saveCard")(d, i, p); return wire(Studio.saveCard(d, i, p)); },
    renameTag: (d, i, t) => { said("renameTag")(d, i, t); return wire(Studio.renameTag(d, i, t)); },
    renameProject: (d, n) => { said("renameProject")(d, n); return wire(Studio.renameProject(d, n)); },
    saveFacts: (d, t) => wire(Studio.saveFacts(d, t)),
    discardUntouched: (d) => wire(Studio.discardUntouched(d)),
    findPlaces: (d) => wire(Studio.findPlaces(d, { q: "" })),
    cardHistory: (d, i) => wire(Studio.cardHistory(d, i)),
    copy: (t) => { said("copy")(t); return Promise.resolve({ error: null, copied: true }); },
    show: (p) => { said("show")(p); return Promise.resolve({ error: null, shown: p }); },
    removeProject: (d) => { said("removeProject")(d); return Promise.resolve({ error: null, removed: true, dir: d }); },
    /* N14: the archive, the save dialog (answered with the file `pick.to` names, or cancelled) and the Archive's own writer, all real but the dialog. */
    archive: (d) => { said("archive")(d); return wire(Promise.resolve().then(() => Studio.archiveTimeline(d))); },
    exportPick: (t, n, k) => { said("exportPick")(t, n, k); return Promise.resolve({ error: null, file: pick.to }); },
    exportEdition: (d, e, f) => { said("exportEdition")(d, e, f); return wire(Promise.resolve().then(() => Studio.exportEdition(d, e, f))); },
    csvPick: (t) => { said("csvPick")(t); return Promise.resolve({ error: null, folder: pick.folder }); },
    exportCards: (d, i, f) => { said("exportCards")(d, i, f); return wire(Promise.resolve().then(() => Studio.exportCards(d, i, f))); },
    exportCatalogFile: (d, f) => { said("exportCatalogFile")(d, f); return wire(Promise.resolve().then(() => Studio.exportCatalogFile(d, f))); },
    changesSince: (d) => { said("changesSince")(d); return wire(Studio.changesSince(d)); },
  };
  const pick = { to: null, folder: null };
  const pg = loadPage({ api, uiLang: "en" });
  const P = pg.page;
  DOC = pg.doc;
  P.S.host = { tour: { offered: true }, langs: Studio.builtLangs() };
  /* The object's menu hangs in the page's own #ctxMenu: its first row and the box itself take the hand here. */
  const box = pg.node("#ctxMenu");
  Object.assign(box, { id: "ctxMenu", tagName: "DIV", classes: new Set(["menu-list", "ctx-menu"]), parentNode: null });
  const firstRow = node("button", { role: "menuitem", "data-act": "ctx-item", "data-v": "0" });
  firstRow.parentNode = box;
  box.querySelector = () => firstRow;
  box.focus = () => { DOC.focused = box; };
  const listed = await Studio.listProjects(root);
  Object.assign(P.S, { projects: listed.projects, root, screen: "projects", home: "library", pfilter: "all", q: "", err: null });
  /** The page's listeners for one event, the capture ones first, as a browser runs them at the document. */
  function fire(type, e) {
    const all = pg.doc.heard.filter((h) => h.type === type);
    const out = [];
    for (const h of all.filter((x) => x.capture).concat(all.filter((x) => !x.capture))) {
      if (e.halted || (e.stopped && !h.capture)) break;
      const r = h.fn(e);
      if (typeof r === "string" && r) out.push(r);
    }
    return out;
  }
  const rowOf = (dir) => node("tr", { "data-ctx": "project", "data-where": "row", "data-act": "open", "data-dir": dir, tabindex: "0" },
    [node("td", { class: "t-title" }, [node("span", { class: "pn", "data-proj": dir })]), node("td", {})]);
  const saids = () => ((P.S.ctx && P.S.ctx.items) || []).map((i) => (i === "-" ? "-" : i.said));
  /** Presses the menu row that says `said`, as a click on it would. */
  async function press(said) {
    const at = saids().indexOf(said);
    if (at < 0) return false;
    P.ACTS["ctx-item"](node("button", { "data-act": "ctx-item", "data-v": String(at) }));
    await sleep(30);
    return true;
  }
  return { base, root, lamps, ropes, shelf, card, calls, api, pg, P, box, firstRow, fire, rowOf, saids, press, pick };
}
const count = (calls, verb) => calls.filter((c) => c[0] === verb).length;

/* ---- the checks -------------------------------------------------------------------------------- */
const CHECKS = {
  async om1() {
    const w = await world("om1");
    const row = w.rowOf(w.lamps.dir), cell = row.children[0];
    const e = ev("contextmenu", cell);
    w.fire("contextmenu", e);
    const s = w.saids();
    /* Moved: the sentence was ["Copy the name", "Copy the path", "Show in folder", "-", "Open", "Rename", "Move to the Recycle Bin"];
       a catalog's menu now has Export catalog file… between Rename and Move to the Recycle Bin (cf1), and Import replies and Export
       replies after it (ir1, finding 12 of 16 December); the removal stands last under a line, in the button's own word, and the acts come
       before the copies, as the desk's menus do (the designer's order). */
    const want = ["Open", "Rename", "Export catalog file…", "Import replies", "Export replies", "-", "Copy the name", "Copy the path", "Show in folder",
      "-", "Remove"];
    if (!w.P.S.ctx || w.P.S.ctx.kind !== "project") return no("om1", "no project menu: " + JSON.stringify(w.P.S.ctx));
    if (!e.defaultPrevented) return no("om1", "the browser's own menu was not held back");
    if (JSON.stringify(s) !== JSON.stringify(want)) return no("om1", "rows " + JSON.stringify(s));
    if (w.box.hidden !== false || !/data-act="ctx-item"/.test(w.box.innerHTML)) return no("om1", "the list was not painted");
    if (w.pg.doc.focused !== w.box) return no("om1", "a pointer's menu takes the hand into the list");
    return true;
  },
  async om2() {
    const w = await world("om2");
    const row = w.rowOf(w.ropes.dir);
    row.focus();
    const e = ev("keydown", row, { key: "ContextMenu" });
    w.fire("keydown", e);
    if (!w.P.S.ctx || w.P.S.ctx.kind !== "project") return no("om2", "the Menu key opened nothing");
    if (!e.defaultPrevented) return no("om2", "the key went on to the shell");
    if (w.pg.doc.focused !== w.firstRow) return no("om2", "the hand is not on the first row");
    return true;
  },
  async om3() {
    const w = await world("om3");
    const row = w.rowOf(w.ropes.dir);
    row.focus();
    const e = ev("keydown", row, { key: "F10", shiftKey: true });
    w.fire("keydown", e);
    if (!w.P.S.ctx || w.P.S.ctx.kind !== "project") return no("om3", "Shift+F10 opened nothing");
    if (w.pg.doc.focused !== w.firstRow) return no("om3", "the hand is not on the first row");
    return true;
  },
  async om4() {
    const w = await world("om4");
    const row = w.rowOf(w.lamps.dir);
    row.focus();
    w.fire("keydown", ev("keydown", row, { key: "ContextMenu" }));
    const esc = ev("keydown", w.firstRow, { key: "Escape" });
    w.fire("keydown", esc);
    if (w.P.S.ctx) return no("om4", "Escape left the menu open");
    if (w.box.hidden !== true) return no("om4", "the list is still shown");
    if (w.pg.doc.focused !== row) return no("om4", "the hand did not go back to the row");
    /* by the pointer, from a field elsewhere: the hand goes back to the field */
    const field = node("input", { id: "q" });
    field.focus();
    w.fire("contextmenu", ev("contextmenu", w.rowOf(w.ropes.dir).children[0]));
    w.fire("keydown", ev("keydown", w.box, { key: "Escape" }));
    if (w.P.S.ctx || w.pg.doc.focused !== field) return no("om4", "a pointer's menu did not hand the hand back to the field");
    /* Tab shuts it too, and hands the hand back */
    row.focus();
    w.fire("keydown", ev("keydown", row, { key: "ContextMenu" }));
    const tab = ev("keydown", w.firstRow, { key: "Tab" });
    w.fire("keydown", tab);
    if (w.P.S.ctx || w.pg.doc.focused !== row || !tab.defaultPrevented) return no("om4", "Tab did not shut and hand back");
    return true;
  },
  async om5() {
    const w = await world("om5");
    const row = w.rowOf(w.lamps.dir);
    const input = node("input", { "data-proj": w.lamps.dir });
    row.children[0].children.push(input); input.parentNode = row.children[0];
    const e1 = ev("contextmenu", input);
    w.fire("contextmenu", e1);
    input.focus();
    const e2 = ev("keydown", input, { key: "ContextMenu" });
    w.fire("keydown", e2);
    const e3 = ev("keydown", input, { key: "F10", shiftKey: true });
    w.fire("keydown", e3);
    if (w.P.S.ctx) return no("om5", "a field opened an object's menu");
    if (e1.defaultPrevented || e2.defaultPrevented || e3.defaultPrevented) return no("om5", "the field's own menu was held back");
    return true;
  },
  async om6() {
    const w = await world("om6");
    w.fire("contextmenu", ev("contextmenu", w.rowOf(w.lamps.dir).children[0]));
    if (!w.P.S.ctx) return no("om6", "no menu to shut");
    w.fire("click", ev("click", node("div", { class: "pad" })));
    if (w.P.S.ctx || w.box.hidden !== true) return no("om6", "a press elsewhere left the menu open");
    return true;
  },
  async om7() {
    const w = await world("om7");
    w.fire("contextmenu", ev("contextmenu", w.rowOf(w.ropes.dir).children[0]));
    await w.press("Copy the path");
    const path1 = w.calls.filter((c) => c[0] === "copy").map((c) => c[1]);
    if (path1.length !== 1 || path1[0] !== w.ropes.dir) return no("om7", "Copy the path copied " + JSON.stringify(path1));
    w.fire("contextmenu", ev("contextmenu", w.rowOf(w.lamps.dir).children[0]));
    await w.press("Copy the name");
    await w.P.openDir(w.lamps.dir);
    const cardRow = node("tr", { "data-ctx": "card", "data-where": "card", "data-act": "pick", "data-id": w.card.id });
    w.fire("contextmenu", ev("contextmenu", cardRow));
    const kinds = w.saids();
    await w.press("Copy the title");
    w.fire("contextmenu", ev("contextmenu", cardRow));
    await w.press("Copy the text");
    w.fire("contextmenu", ev("contextmenu", cardRow));
    await w.press("Copy the id");
    const got = w.calls.filter((c) => c[0] === "copy").map((c) => c[1]);
    const want = [w.ropes.dir, "Harbour lamps", "Wharf lantern", "The lantern on the north wharf is lit at dusk.", w.card.id];
    if (JSON.stringify(got) !== JSON.stringify(want)) return no("om7", "copied " + JSON.stringify(got) + " rows " + JSON.stringify(kinds));
    if (kinds.indexOf("Show in folder") >= 0) return no("om7", "a card is no file, yet its menu offers Show in folder");
    return true;
  },
  async om8() {
    const w = await world("om8");
    w.fire("contextmenu", ev("contextmenu", w.rowOf(w.ropes.dir).children[0]));
    await w.press("Show in folder");
    await w.P.openDir(w.lamps.dir);
    const file = path.join(w.lamps.dir, "archive", "2026-10-15-quay", "catalog.ec");
    w.P.S.arch = { editions: [{ edition: "2026-10-15-quay", file }] };
    const ed = node("tr", { "data-ctx": "edition", "data-act": "arch-pick", "data-e": "2026-10-15-quay" });
    w.fire("contextmenu", ev("contextmenu", ed));
    await w.press("Show in folder");
    const shown = w.calls.filter((c) => c[0] === "show").map((c) => c[1]);
    if (JSON.stringify(shown) !== JSON.stringify([w.ropes.dir, file])) return no("om8", "shown " + JSON.stringify(shown));
    return true;
  },
  async om9() {
    const w = await world("om9");
    await w.P.openDir(w.lamps.dir);
    w.P.S.section = "archive";
    const jump = node("button", { class: "btn sm", "data-act": "jump", "data-id": w.card.id, "data-sec": "cards", "data-fld": "title", "data-l": "pl" }, [], "Jump to it");
    const shown = node("p", { "data-ctx": "path", "data-path": w.lamps.dir }, [
      node("span", { class: "mono" }, [], w.lamps.dir), node("span", {}, [jump])]);
    w.fire("contextmenu", ev("contextmenu", shown.children[0]));
    const s = w.saids();
    if (s.indexOf("Copy the path") < 0 || s[0] !== "Jump to it") return no("om9", "rows " + JSON.stringify(s));
    await w.press("Jump to it");
    if (w.P.S.section !== "cards" || w.P.S.sel !== w.card.id) return no("om9", "the row's own Jump did not run: " + w.P.S.section + " " + w.P.S.sel);
    /* A FINDING'S CARD IN REVIEW: the finding and the reply's title copied, its answers rows of the menu. */
    const finding = { severity: "warning", kind: "", card: w.card.id, what: "the Polish title is missing", why: "", go: { id: w.card.id, section: "cards", field: "title", lang: "pl" } };
    w.P.S.section = "proposals";
    w.P.S.stack = Object.assign(w.P.S.stack || {}, { items: [{ key: "check:x", kind: "check", finding, title: "Wharf lantern" }] });
    const mend = node("button", { type: "button", class: "stk-k yes", "data-act": "stk-a", "data-a": "yes" }, [], "Mend the reply");
    const cardEl = node("div", { class: "stk-card stk-check", "data-act": "stk-go", "data-key": "check:x", "data-ctx": "finding", "data-id": w.card.id }, [
      node("div", { class: "stk-keys" }, [mend])]);
    w.fire("contextmenu", ev("contextmenu", cardEl.children[0]));
    const f = w.saids();
    if (f[0] !== "Mend the reply" || f.indexOf("Copy the finding") < 0 || f.indexOf("Copy the reply's title") < 0 || f.indexOf("Mend the reply") < 0) return no("om9", "the finding's card: rows " + JSON.stringify(f));
    await w.press("Copy the finding");
    const copied = w.calls.filter((c) => c[0] === "copy").map((c) => c[1]).pop();
    if (copied !== "the Polish title is missing") return no("om9", "the finding's card copied " + JSON.stringify(copied));
    /* A CHANGE IN THE PUBLISH WINDOW'S LIST: the change copied, its Undo a row. */
    w.P.S.chg = { dir: w.P.S.open.dir, list: [{ n: 3, at: "2026-10-15T09:00:00.000Z", facts: { was: "a", now: "b" }, cards: [] }] };
    const undo = node("button", { type: "button", class: "btn sm", "data-act": "pr-undo", "data-n": "3" }, [], "Undo");
    const chgEl = node("div", { class: "pwc-chg", "data-ctx": "change", "data-n": "3" }, [node("b", {}, [], "Quick facts"), undo]);
    w.fire("contextmenu", ev("contextmenu", chgEl.children[0]));
    const g = w.saids();
    if (g[0] !== "Undo" || g.indexOf("Copy the change") < 0 || g.indexOf("Undo") < 0) return no("om9", "the change's row: rows " + JSON.stringify(g));
    return true;
  },
  async om10() {
    const w = await world("om10");
    const P = w.P;
    Object.assign(P.S.projects[0], { folder: path.join(w.base, "share"), fileName: "harbour-lamps.ec", published: "2026-10-15T08:00:00.000Z" });
    P.S.home = "library";
    P.paintProjects();
    const projects = w.pg.node("#main").innerHTML;
    await P.openDir(w.lamps.dir);
    const c = P.__get("cardById")(w.card.id);
    const tabs = w.pg.node("#tabs").innerHTML;
    const row = P.rowHtml(c);
    const tile = P.tileHtml(c, "", { langs: ["en", "pl"] });
    let nodeHtml = "";
    try { nodeHtml = P.pathsCanvasHtml(P.pathsModel(w.card.id)); } catch (e) { nodeHtml = "threw " + e.message; }
    P.S.arch = { editions: [{ edition: "2026-10-15-quay", rev: 1, counts: { cards: 1 }, notes: "" }] };
    P.paintArchive();
    const arch = w.pg.node("#main").innerHTML;
    P.S.q = "";
    /* a category's row is a row of the Replies list */
    const shelf0 = P.__get("shelves")()[0];
    let tagsHtml = "";
    try { tagsHtml = String(P.__get("catRowHtml")({ t: shelf0, rows: [], all: [], open: true, named: false })); } catch (e) { tagsHtml = "threw " + e.message; }
    const langRow = P.__get("langRowHtml")({ code: "pl", name: "Polski", primary: false, cards: 1, intents: 0, cats: 1, readable: true }, { of: { cards: 1, intents: 0, cats: 1 }, reads: "en, pl" }, 2);
    P.S.rv = { list: [{ name: "desk-a.ec", file: path.join(w.base, "share", "desk-a.ec"), ok: true, proposes: {}, pending: 1 }], inbox: path.join(w.base, "share") };
    P.paintProposalList();
    const props = w.pg.node("#main").innerHTML;
    const vr = P.__get("vrRow")("NAME_VOCATIVE", true);
    /* Review's finding cards, placed by the stack itself, and the publish window's rows of changes */
    await Studio.saveCard(w.lamps.dir, w.card.id, { body: { en: "We will refund the lantern by Friday." } });
    await P.openDir(w.lamps.dir);
    P.S.section = "proposals";
    try { await P.__get("stkLoad")(); } catch (e) { /* read below as unmarked */ }
    const placed = P.S.stack && P.S.stack.els ? Array.from(P.S.stack.els.values()) : [];
    const checks = placed.filter((e) => String(e.className || "").indexOf("stk-check") >= 0);
    P.S.section = "cards";
    P.S.chg = Object.assign({}, await Studio.changesSince(w.lamps.dir), { dir: w.lamps.dir });
    P.S.prList = "n";
    let listHtml = "";
    try { listHtml = String(P.__get("prListHtml")("")); } catch (e) { listHtml = "threw " + e.message; }
    P.S.prList = null;
    const marks = {
      "project rows": (projects.match(/<tr[^>]*data-ctx="project"[^>]*data-where="row"[^>]*data-act="row-pick" data-list="library"/g) || []).length === 2,
      "tabs": /data-ctx="project" data-where="tab"/.test(tabs),
      /* a card's row and a category's are rows of their lists since the owner's notes of 16 December, their menus the lists' own
         (ui/row-walk.js; tests/tables-select.mjs reads them), and so is a tile on Shelves. Moved: were data-ctx="card" and data-ctx="tag". */
      "card rows": /data-ctx="row" data-where="card"/.test(row),
      "tiles": /data-ctx="row" data-where="tile" data-act="row-pick" data-list="cards"/.test(tile),
      "map nodes": /data-ctx="card" data-where="node"/.test(nodeHtml),
      "editions": /data-ctx="edition" data-act="arch-pick"/.test(arch),
      "categories": /<tr class="cat[^"]*"[^>]* data-ctx="row" data-act="cat-pick" data-k="c" data-id="/.test(tagsHtml),
      "languages": /data-ctx="lang" data-v="pl"/.test(langRow),
      "proposals": /data-ctx="proposal" data-file="/.test(props),
      "the inbox path": /data-ctx="path" data-path="/.test(props),
      "variables": /data-ctx="variable"/.test(vr),
      "Review's finding cards": checks.length > 0 && checks.every((e) => e.getAttribute("data-ctx") === "finding" && e.getAttribute("data-id") === w.card.id),
      "the publish window's changes": /<div class="pwc-chg[^"]*" data-ctx="change" data-n="\d+"/.test(listHtml),
      "the catalog's path": (() => {
        const menu = P.ctxItems({
          getAttribute(k) {
            if (k === "data-ctx") return "project";
            if (k === "data-dir") return w.lamps.dir;
            if (k === "data-where") return "row";
            return null;
          },
          querySelectorAll() { return []; },
        }).map((it) => it && it.said).filter(Boolean);
        return menu.indexOf("Copy the path") >= 0 && menu.indexOf("Show in folder") >= 0 && !/data-ctx="path"/.test(projects);
      })(),
    };
    /* the desks' rows, from the Desks screen's own painter over an invented roster */
    P.S.desks = { folder: path.join(w.base, "share"), team: { relay: true, roster: [{ id: "k-8q", name: "Mira Quay", key: "8q2f", admitted: true }], sealed: false, epoch: 1 },
      requests: [], signing: null, invites: [] };
    try { P.paintDesks(); } catch (e) { /* the screen's other halves need more than this roster */ }
    const desks = w.pg.node("#main").innerHTML;
    marks.desks = /data-ctx="desk" data-name="Mira Quay"/.test(desks);
    /* The page marks each person's row as a desk object and names no folder. */
    marks["no folder named"] = !/data-ctx="path" data-path="/.test(desks) && /data-team-page/.test(desks);
    const missing = Object.keys(marks).filter((k) => !marks[k]);
    if (missing.length) return no("om10", "not marked: " + missing.join(", "));
    return true;
  },
  async om11() {
    const w = await world("om11");
    const P = w.P;
    const seen = [];
    for (const home of ["library", "overview"]) {
      P.S.home = home;
      P.paintProjects();
      const html = w.pg.node("#main").innerHTML;
      const cells = html.match(/<td class="lib-acts">.*?<\/td>/g) || [];
      if (home === "library" && cells.length !== 2) return no("om11", "the Library paints " + cells.length + " actions cells, not 2");
      for (const cell of cells) {
        const buttons = cell.match(/<button\b[^>]*>/g) || [];
        if (buttons.length !== 2 || !/data-act="open"/.test(buttons[0]) || !/data-act="project-remove"/.test(buttons[1])) return no("om11", "an actions cell holds " + JSON.stringify(buttons));
      }
      if (/data-act="row-more"|More for/.test(html)) return no("om11", home + " still paints a button that opens the row's menu");
      seen.push(home);
    }
    if (typeof P.ACTS["row-more"] === "function") return no("om11", "the act row-more is still wired");
    return seen.length === 2;
  },
  async om12() {
    const w = await world("om12");
    const P = w.P;
    P.S.home = "library";
    P.paintProjects();
    const html = w.pg.node("#main").innerHTML;
    const rows = html.match(/<tr class="pick"[^>]*>/g) || [];
    if (rows.length !== 2 || !rows.every((r) => /data-ctx="project"/.test(r) && /data-where="row"/.test(r) && /tabindex="0"/.test(r))) {
      return no("om12", "the painted rows are not focusable project rows: " + JSON.stringify(rows));
    }
    for (const key of [{ key: "ContextMenu" }, { key: "F10", shiftKey: true }]) {
      for (const where of ["row", "open"]) {
        const row = w.rowOf(w.ropes.dir);
        const open = node("button", { "data-act": "open", "data-dir": w.ropes.dir }, [], "Open");
        open.parentNode = row;
        row.children.push(open);
        const on = where === "row" ? row : open;
        on.focus();
        const e = ev("keydown", on, key);
        w.fire("keydown", e);
        const said = key.key + (key.shiftKey ? "+Shift" : "") + " on the " + where;
        if (!w.P.S.ctx || w.P.S.ctx.kind !== "project") return no("om12", said + " opened nothing");
        if (!e.defaultPrevented) return no("om12", said + ": the key went on to the shell");
        if (w.pg.doc.focused !== w.firstRow) return no("om12", said + ": the hand is not on the first row");
        if (w.saids().indexOf("Open") < 0 || w.saids().indexOf("Rename") < 0) return no("om12", said + ": the menu lacks Open or Rename: " + JSON.stringify(w.saids()));
        w.fire("keydown", ev("keydown", w.firstRow, { key: "Escape" }));
      }
    }
    return true;
  },
  async rn1() {
    const w = await world("rn1");
    const row = w.rowOf(w.lamps.dir);
    row.focus();
    const e = ev("keydown", row, { key: "F2" });
    w.fire("keydown", e);
    const html = w.pg.node("#main").innerHTML;
    if (!w.P.S.naming || w.P.S.naming.where !== "row" || w.P.S.naming.key !== w.lamps.dir) return no("rn1", "F2 started nothing: " + JSON.stringify(w.P.S.naming));
    if (!e.defaultPrevented) return no("rn1", "F2 went on");
    if (!/<input class="field naming" data-naming data-proj="[^"]*Harbour lamps" value="Harbour lamps"/.test(html)) return no("rn1", "no field over the name");
    return true;
  },
  async rn2() {
    const w = await world("rn2");
    const row = w.rowOf(w.lamps.dir);
    row.focus();
    w.fire("keydown", ev("keydown", row, { key: "F2" }));
    const field = node("input", { "data-proj": w.lamps.dir, "data-naming": "" });
    field.value = "Harbour lights";
    w.fire("input", ev("input", field));
    w.fire("keydown", ev("keydown", field, { key: "Enter" }));
    await sleep(200);
    const moved = path.join(w.root, "Harbour lights");
    if (count(w.calls, "renameProject") !== 1) return no("rn2", "sent " + count(w.calls, "renameProject") + " times");
    if (!fs.existsSync(moved) || fs.existsSync(w.lamps.dir)) return no("rn2", "the folder did not move");
    if (w.P.S.naming) return no("rn2", "the field stayed after Enter");
    return true;
  },
  async rn3() {
    const w = await world("rn3");
    const row = w.rowOf(w.lamps.dir);
    row.focus();
    w.fire("keydown", ev("keydown", row, { key: "F2" }));
    const field = node("input", { "data-proj": w.lamps.dir, "data-naming": "" });
    field.value = "Lamps of the harbour";
    w.fire("input", ev("input", field));
    const esc = ev("keydown", field, { key: "Escape" });
    w.fire("keydown", esc);
    await sleep(150);
    if (count(w.calls, "renameProject") !== 0) return no("rn3", "Escape sent the name");
    if (!fs.existsSync(w.lamps.dir)) return no("rn3", "the folder moved");
    if (w.P.S.naming) return no("rn3", "the field stayed after Escape");
    /* Escape with nothing typed leaves too */
    row.focus();
    w.fire("keydown", ev("keydown", row, { key: "F2" }));
    const same = node("input", { "data-proj": w.lamps.dir, "data-naming": "" });
    same.value = "Harbour lamps";
    w.fire("keydown", ev("keydown", same, { key: "Escape" }));
    if (w.P.S.naming) return no("rn3", "Escape over an untouched name left the field");
    return true;
  },
  async rn4() {
    const w = await world("rn4");
    w.fire("contextmenu", ev("contextmenu", w.rowOf(w.ropes.dir).children[0]));
    await w.press("Rename");
    if (!w.P.S.naming || w.P.S.naming.where !== "row" || w.P.S.naming.key !== w.ropes.dir) return no("rn4", "Rename started nothing");
    return true;
  },
  async rn5() {
    const w = await world("rn5");
    await w.P.openDir(w.lamps.dir);
    const P = w.P;
    const row = node("tr", { "data-ctx": "card", "data-where": "card", "data-act": "pick", "data-id": w.card.id, tabindex: "0" });
    row.focus();
    w.fire("keydown", ev("keydown", row, { key: "F2" }));
    if (!P.S.naming || P.S.naming.where !== "card") return no("rn5", "F2 on a card's row started nothing");
    const c = P.__get("cardById")(w.card.id);
    if (!/data-naming data-rename="card" data-id="[^"]+" data-l="en" value="Wharf lantern"/.test(P.rowHtml(c))) return no("rn5", "no field in the row");
    const field = node("input", { "data-rename": "card", "data-id": w.card.id, "data-l": "en", "data-naming": "" });
    field.value = "North wharf lantern";
    w.fire("keydown", ev("keydown", field, { key: "Enter" }));
    await sleep(300);
    const saves = w.calls.filter((x) => x[0] === "saveCard");
    if (saves.length !== 1 || JSON.stringify(saves[0][3]) !== JSON.stringify({ title: { en: "North wharf lantern" } })) return no("rn5", "saved " + JSON.stringify(saves));
    if (P.S.naming) return no("rn5", "the field stayed after Enter");
    row.focus();
    w.fire("keydown", ev("keydown", row, { key: "F2" }));
    const again = node("input", { "data-rename": "card", "data-id": w.card.id, "data-l": "en", "data-naming": "" });
    again.value = "Something else";
    w.fire("keydown", ev("keydown", again, { key: "Escape" }));
    await sleep(450);
    if (w.calls.filter((x) => x[0] === "saveCard").length !== 1) return no("rn5", "Escape sent the title");
    if (P.S.naming) return no("rn5", "the field stayed after Escape");
    /* A bilingual card renamed in the second language keeps the first language's title byte for byte */
    c.title = { en: "North wharf lantern", pl: "Latarnia nabrzeżna" };
    P.S.lang = "pl";
    row.focus();
    w.fire("keydown", ev("keydown", row, { key: "F2" }));
    if (!/data-naming data-rename="card" data-id="[^"]+" data-l="pl" value="Latarnia nabrzeżna"/.test(P.rowHtml(c))) return no("rn5", "no Polish field in the row");
    const plField = node("input", { "data-rename": "card", "data-id": w.card.id, "data-l": "pl", "data-naming": "" });
    plField.value = "Latarnia północna";
    w.fire("keydown", ev("keydown", plField, { key: "Enter" }));
    await sleep(300);
    const plSaves = w.calls.filter((x) => x[0] === "saveCard");
    const lastSave = plSaves[plSaves.length - 1];
    if (!lastSave || JSON.stringify(lastSave[3]) !== JSON.stringify({ title: { pl: "Latarnia północna" } })) return no("rn5", "saved " + JSON.stringify(lastSave));
    if (c.title.en !== "North wharf lantern") return no("rn5", "English title changed: " + c.title.en);
    if (c.title.pl !== "Latarnia północna") return no("rn5", "Polish title not updated: " + c.title.pl);
    return true;
  },
  async rn6() {
    const w = await world("rn6");
    await w.P.openDir(w.lamps.dir);
    const tab = node("span", { "data-ctx": "project", "data-where": "tab", "data-act": "to-project", "data-dir": w.lamps.dir, tabindex: "0" });
    tab.focus();
    w.fire("keydown", ev("keydown", tab, { key: "F2" }));
    const html = w.pg.node("#tabs").innerHTML;
    if (!w.P.S.naming || w.P.S.naming.where !== "tab") return no("rn6", "F2 on a tab started nothing");
    /* Moved: the tab now carries its hover (title) between data-dir and tabindex. Was:
       /data-where="tab" data-act="to-project" data-dir="[^"]*" tabindex="0"><input class="field naming" data-naming data-proj=/ */
    if (!/data-where="tab" data-act="to-project" data-dir="[^"]*"[^>]*tabindex="0"><input class="field naming" data-naming data-proj=/.test(html)) return no("rn6", "no field on the tab");
    return true;
  },
  async rn7() {
    const w = await world("rn7");
    const desk = node("tr", { "data-ctx": "desk", "data-name": "Mira Quay", "data-key": "8q2f", tabindex: "0" },
      [node("td", {}, [], "Mira Quay"), node("td", {}, [node("button", { "data-act": "member-remove", "data-id": "k-8q" }, [], "Remove")])]);
    desk.focus();
    const e = ev("keydown", desk, { key: "F2" });
    w.fire("keydown", e);
    w.fire("contextmenu", ev("contextmenu", desk.children[0]));
    const s = w.saids();
    if (w.P.S.naming || e.defaultPrevented) return no("rn7", "F2 renamed a desk: " + JSON.stringify(w.P.S.naming));
    if (s.indexOf("Rename") >= 0) return no("rn7", "a desk's menu offers Rename: " + JSON.stringify(s));
    if (s.indexOf("Copy the name") !== 0 || s.indexOf("Remove") < 0 || s.indexOf("Copy the key") >= 0) return no("rn7", "rows " + JSON.stringify(s));
    if (count(w.calls, "renameProject") || count(w.calls, "renameTag") || count(w.calls, "saveCard")) return no("rn7", "something was sent");
    return true;
  },
  /* ---- N14: a catalog exported as a catalog file ---- */
  async cf1() {
    const w = await world("cf1");
    const row = w.rowOf(w.lamps.dir);
    w.fire("contextmenu", ev("contextmenu", row.children[0]));
    const byPointer = w.saids();
    w.fire("keydown", ev("keydown", w.firstRow, { key: "Escape" }));
    row.focus();
    w.fire("keydown", ev("keydown", row, { key: "F10", shiftKey: true }));
    const byKeys = w.saids();
    const has = (s) => s.indexOf("Rename") > 0 && s.indexOf("Export catalog file…") === s.indexOf("Rename") + 1;
    if (!has(byPointer)) return no("cf1", "the right click lacks the row after Rename: " + JSON.stringify(byPointer));
    if (!has(byKeys)) return no("cf1", "Shift+F10 lacks the row after Rename: " + JSON.stringify(byKeys));
    return true;
  },
  /* ---- finding 12 of 16 December: the Spreadsheet page's two acts in the catalog's menu ---- */
  async ir1() {
    const w = await world("ir1");
    w.fire("contextmenu", ev("contextmenu", w.rowOf(w.lamps.dir).children[0]));
    const s = w.saids(), at = s.indexOf("Import replies");
    if (at < 0 || s[at + 1] !== "Export replies" || s[at - 1] !== "Export catalog file…") return no("ir1", "rows " + JSON.stringify(s));
    const out = path.join(w.base, "sheets");
    fs.mkdirSync(out, { recursive: true });
    w.pick.folder = out;
    if (!(await w.press("Export replies"))) return no("ir1", "no Export replies row");
    await sleep(200);
    const asked = w.calls.filter((c) => c[0] === "csvPick"), wrote = w.calls.filter((c) => c[0] === "exportCards");
    if (asked.length !== 1 || asked[0][1] !== "Export replies") return no("ir1", "the folder was asked " + JSON.stringify(asked));
    if (wrote.length !== 1 || wrote[0][1] !== w.lamps.dir || wrote[0][2] !== null || wrote[0][3] !== out) return no("ir1", "the export was asked " + JSON.stringify(wrote));
    const sheets = [];
    (function walk(d) { fs.readdirSync(d, { withFileTypes: true }).forEach((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : sheets.push(e.name))); })(out);
    if (!sheets.some((n) => /\.csv$/.test(n))) return no("ir1", "no sheet written: " + JSON.stringify(sheets));
    if (!w.P.S.sent || w.P.S.err) return no("ir1", "the screen holds sent=" + w.P.S.sent + " err=" + JSON.stringify(w.P.S.err));
    if (w.P.S.fileToast !== "Replies exported to " + w.P.S.sent + ".") return no("ir1", "the line said " + JSON.stringify(w.P.S.fileToast));
    w.fire("contextmenu", ev("contextmenu", w.rowOf(w.lamps.dir).children[0]));
    if (!(await w.press("Import replies"))) return no("ir1", "no Import replies row");
    await sleep(300);
    const S = w.P.S;
    if (S.screen !== "project" || !S.open || S.open.dir !== w.lamps.dir || S.section !== "import" || !S.wiz)
      return no("ir1", "the import did not open in the catalog: " + JSON.stringify({ screen: S.screen, dir: S.open && S.open.dir, section: S.section, wiz: !!S.wiz }));
    return true;
  },
  async cf2() {
    const w = await world("cf2");
    await published(w);
    /* an edit made after the last publish: the file must hold it */
    await Studio.addCard(w.lamps.dir, w.shelf, "Dock whistle", "The whistle on the dock sounds at noon.");
    const to = path.join(w.base, "out", "lamps-copy.ec");
    fs.mkdirSync(path.dirname(to), { recursive: true });
    w.pick.to = to;
    w.fire("contextmenu", ev("contextmenu", w.rowOf(w.lamps.dir).children[0]));
    if (!(await w.press("Export catalog file…"))) return no("cf2", "no such row");
    const picked = w.calls.filter((c) => c[0] === "exportPick"), wrote = w.calls.filter((c) => c[0] === "exportCatalogFile");
    if (picked.length !== 1 || !/\.ec$/.test(picked[0][2]) || picked[0][3] !== "Etiuda catalog file")
      return no("cf2", "the dialog was asked " + JSON.stringify(picked));
    if (wrote.length !== 1 || wrote[0][1] !== w.lamps.dir || wrote[0][2] !== to) return no("cf2", "the writer was asked " + JSON.stringify(wrote));
    if (w.calls.some((c) => c[0] === "exportEdition")) return no("cf2", "the published edition's writer was used");
    if (!fs.existsSync(to)) return no("cf2", "nothing was written");
    const doc = JSON.parse(fs.readFileSync(to, "utf8"));
    const titles = (doc.cards || []).map((c) => JSON.stringify(c.title));
    if (!titles.some((t) => t.indexOf("Dock whistle") >= 0) || !titles.some((t) => t.indexOf("Wharf lantern") >= 0))
      return no("cf2", "the file's cards are " + titles.join(" | "));
    if (w.P.S.sent !== to || w.P.S.err) return no("cf2", "the screen holds sent=" + w.P.S.sent + " err=" + JSON.stringify(w.P.S.err));
    return true;
  },
  /* THE DOOR'S WAY OUT IN ONE CHOICE (after one press and one folder chosen once, the folder holds, for
     every catalog, something that opens again as that catalog with the draft's content, published or not): saveDrafts writes each catalog
     of the Library into a folder of its own, a catalog file and its sheets; each file comes back in through Open a catalog file's own
     road (upgradeLand) as the same catalog, its id kept and its draft's cards whole, the published one with the edit made since; a folder
     already standing under a catalog's name is never written into. */
  async dsv1() {
    const w = await world("dsv1");
    await published(w);
    await Studio.addCard(w.lamps.dir, w.shelf, "Dock whistle", "The whistle on the dock sounds at noon.");
    const listed = (await Studio.listProjects(w.root)).projects;
    const stemOf = (p) => String(p.fileName || "").replace(/\.ec$/i, "");
    const lamps = listed.find((p) => p.dir === w.lamps.dir), ropes = listed.find((p) => p.dir === w.ropes.dir);
    if (!lamps || !ropes || !stemOf(lamps)) return no("dsv1", "the Library lists " + JSON.stringify(listed.map((p) => [p.dir, p.fileName])));
    const into = path.join(w.base, "drafts out");
    /* A folder already there under the first catalog's name, holding a file of the person's own. */
    fs.mkdirSync(path.join(into, stemOf(lamps)), { recursive: true });
    fs.writeFileSync(path.join(into, stemOf(lamps), "mine.txt"), "kept");
    const r = await Studio.saveDrafts(w.root, into, {});
    if (!r || r.saved !== 2 || r.failed !== 0) return no("dsv1", "saved " + JSON.stringify(r));
    if (JSON.stringify(fs.readdirSync(path.join(into, stemOf(lamps)))) !== JSON.stringify(["mine.txt"])) return no("dsv1", "the folder standing there was written into");
    const back = path.join(w.base, "opened again");
    fs.mkdirSync(back, { recursive: true });
    for (const [p, dir] of [[lamps, w.lamps.dir], [ropes, w.ropes.dir]]) {
      const draft = JSON.parse(fs.readFileSync(path.join(dir, DRAFT_FILE), "utf8"));
      /* Its folder is the one whose catalog file carries its id. */
      const idOf = (n) => { try { return JSON.parse(fs.readFileSync(path.join(into, n, n + ".ec"), "utf8")).id; } catch { return null; } };
      const folder = r.folders.find((n) => idOf(n) === draft.id);
      if (!folder) return no("dsv1", "no catalog file for " + p.name + ": " + JSON.stringify(r.folders));
      if (!fs.readdirSync(path.join(into, folder)).some((n) => /\.csv$/.test(n))) return no("dsv1", "no sheet beside " + folder);
      const opened = await Studio.upgradeLand(back, path.join(into, folder, folder + ".ec"), folder + " again");
      const again = JSON.parse(fs.readFileSync(path.join(opened.dir, DRAFT_FILE), "utf8"));
      const titles = (d) => JSON.stringify((d.cards || []).map((c) => c.title).sort((a, b) => JSON.stringify(a) < JSON.stringify(b) ? -1 : 1));
      if (again.id !== draft.id || titles(again) !== titles(draft)) return no("dsv1", p.name + " opened again as " + again.id + " with " + titles(again) + ", the draft " + draft.id + " " + titles(draft));
    }
    const lampsAgain = fs.readdirSync(back).map((n) => path.join(back, n, DRAFT_FILE)).filter((f) => fs.existsSync(f)).map((f) => fs.readFileSync(f, "utf8"));
    if (!lampsAgain.some((t) => t.indexOf("Dock whistle") >= 0)) return no("dsv1", "the published catalog came back without the edit made since its edition");
    return true;
  },
  async cf3() {
    const w = await world("cf3");
    await published(w);
    await Studio.addCard(w.lamps.dir, w.shelf, "Dock whistle", "The whistle on the dock sounds at noon.");
    const projectBefore = fs.readFileSync(path.join(w.lamps.dir, "project.json"));
    const editionsBefore = JSON.stringify(Studio.archiveTimeline(w.lamps.dir).editions.map((e) => e.edition));
    const to = path.join(w.base, "out", "for-a-desk.ec");
    fs.mkdirSync(path.dirname(to), { recursive: true });
    w.pick.to = to;
    w.fire("contextmenu", ev("contextmenu", w.rowOf(w.lamps.dir).children[0]));
    await w.press("Export catalog file…");
    if (!fs.existsSync(to)) return no("cf3", "nothing was written");
    const doc = JSON.parse(fs.readFileSync(to, "utf8"));
    const F = await Engine.format();
    const bare = JSON.parse(JSON.stringify(doc)); delete bare.hash; delete bare.sig;
    const draft = JSON.parse(fs.readFileSync(path.join(w.lamps.dir, DRAFT_FILE), "utf8"));
    if (doc.sig !== undefined) return no("cf3", "the file is signed: " + JSON.stringify(doc.sig));
    if (doc.hash !== F.contentHash(bare)) return no("cf3", "the hash does not hold over the content");
    const lint = lintOf(doc);
    if (lint.errors.length) return no("cf3", "the engine's lint finds " + lint.errors.length + " errors: " + lint.errors.slice(0, 2).join(" / "));
    if (doc.id !== draft.id || doc.cards.length !== draft.cards.length || !doc.cards.length) return no("cf3", "id " + doc.id + ", cards " + doc.cards.length + " of " + draft.cards.length);
    if (!fs.readFileSync(path.join(w.lamps.dir, "project.json")).equals(projectBefore)
      || JSON.stringify(Studio.archiveTimeline(w.lamps.dir).editions.map((e) => e.edition)) !== editionsBefore)
      return no("cf3", "the export archived an edition or moved the project's record");
    return true;
  },
  async cf4() {
    const w = await world("cf4");
    const to = path.join(w.base, "out", "never.ec");
    fs.mkdirSync(path.dirname(to), { recursive: true });
    w.pick.to = to;
    w.fire("contextmenu", ev("contextmenu", w.rowOf(w.lamps.dir).children[0]));
    await w.press("Export catalog file…");
    if (!fs.existsSync(to)) return no("cf4", "nothing was written for a catalog never published: err=" + JSON.stringify(w.P.S.err));
    const doc = JSON.parse(fs.readFileSync(to, "utf8"));
    const F = await Engine.format();
    const bare = JSON.parse(JSON.stringify(doc)); delete bare.hash; delete bare.sig;
    if (doc.sig !== undefined || doc.hash !== F.contentHash(bare) || lintOf(doc).errors.length || !doc.cards.length)
      return no("cf4", "the unsigned file of a catalog never published is not one a desk reads");
    if (w.P.S.err) return no("cf4", "a refusal stands: " + JSON.stringify(w.P.S.err));
    return true;
  },
  async cf5() {
    const w = await world("cf5");
    await published(w);
    w.pick.to = null;
    w.fire("contextmenu", ev("contextmenu", w.rowOf(w.lamps.dir).children[0]));
    await w.press("Export catalog file…");
    if (count(w.calls, "exportPick") !== 1) return no("cf5", "the dialog was not asked once");
    if (count(w.calls, "exportCatalogFile") || w.P.S.err || w.P.S.sent) return no("cf5", "a cancelled dialog left a write or a message: " + JSON.stringify([w.P.S.err, w.P.S.sent]));
    return true;
  },
  async cf6() {
    const w = await world("cf6");
    const names = ["2026-11-10", "2026-11-10a", "2026-11-10b", "2026-11-10z", "2026-11-10aa"];
    /* made in a scrambled order, so that no directory listing's order is what holds */
    for (const n of ["2026-11-10z", "2026-11-10aa", "2026-11-10", "2026-11-10b", "2026-11-10a"]) fs.mkdirSync(path.join(w.lamps.dir, "archive", n), { recursive: true });
    const got = editionsIn(w.lamps.dir);
    if (JSON.stringify(got) !== JSON.stringify(names)) return no("cf6", "editionsIn gives " + JSON.stringify(got));
    const row = (await Studio.listProjects(w.root)).projects.find((x) => x.dir === w.lamps.dir);
    if (!row || row.lastEdition !== "2026-11-10aa") return no("cf6", "the list's last edition is " + JSON.stringify(row && row.lastEdition));
    const line = Studio.archiveTimeline(w.lamps.dir).editions.map((e) => e.edition);
    if (line[line.length - 1] !== "2026-11-10aa") return no("cf6", "the timeline ends at " + line[line.length - 1]);
    return true;
  },
  async cf7() {
    const w = await world("cf7");
    const toastFor = async (world, dir, name) => {
      const to = path.join(world.base, "out", name);
      fs.mkdirSync(path.dirname(to), { recursive: true });
      world.pick.to = to;
      world.fire("contextmenu", ev("contextmenu", world.rowOf(dir).children[0]));
      await world.press("Export catalog file…");
      return { said: world.P.S.fileToast, to };
    };
    const rev = (n) => new RegExp("revision[\\s\\u00a0]" + n);
    /* never published */
    const never = await toastFor(w, w.ropes.dir, "never.ec");
    if (typeof never.said !== "string" || !/not been published/.test(never.said) || never.said.indexOf(never.to) < 0)
      return no("cf7", "a catalog never published is told as " + JSON.stringify(never.said));
    /* published, nothing since */
    await published(w);
    const rows = Studio.archiveTimeline(w.lamps.dir).editions, last = rows[rows.length - 1];
    /* the line says the edition as a person reads a date: "11 Nov" */
    const day = Number(last.edition.slice(8, 10)) + "\u00a0" + "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ")[Number(last.edition.slice(5, 7)) - 1];
    const clean = await toastFor(w, w.lamps.dir, "clean.ec");
    if (typeof clean.said !== "string" || clean.said.indexOf(day) < 0 || !rev(last.rev).test(clean.said) || clean.said.indexOf(clean.to) < 0 || /edits made since/.test(clean.said))
      return no("cf7", "a catalog published and untouched is told as " + JSON.stringify(clean.said) + ", the edition is " + last.edition + " rev " + last.rev);
    /* published, edited since */
    await Studio.addCard(w.lamps.dir, w.shelf, "Dock whistle", "The whistle on the dock sounds at noon.");
    const edited = await toastFor(w, w.lamps.dir, "edited.ec");
    if (typeof edited.said !== "string" || edited.said.indexOf(day) < 0 || !rev(last.rev).test(edited.said) || !/edits made since/.test(edited.said))
      return no("cf7", "a catalog edited since is told as " + JSON.stringify(edited.said));
    return true;
  },
  async cf8() {
    const w = await world("cf8");
    const titleOf = async (world, dir) => {
      const before = world.calls.filter((c) => c[0] === "exportPick").length;
      world.pick.to = null;
      world.fire("contextmenu", ev("contextmenu", world.rowOf(dir).children[0]));
      await world.press("Export catalog file…");
      const picks = world.calls.filter((c) => c[0] === "exportPick");
      return picks.length > before ? picks[picks.length - 1][1] : null;
    };
    const never = await titleOf(w, w.ropes.dir);
    await published(w);
    const clean = await titleOf(w, w.lamps.dir);
    await Studio.addCard(w.lamps.dir, w.shelf, "Dock whistle", "The whistle on the dock sounds at noon.");
    const edited = await titleOf(w, w.lamps.dir);
    const says = (t) => typeof t === "string" && /team has not received/.test(t) && !/\n/.test(t);
    if (!says(never)) return no("cf8", "a catalog never published: title " + JSON.stringify(never));
    if (clean !== "Export") return no("cf8", "a catalog published and untouched: title " + JSON.stringify(clean));
    if (!says(edited)) return no("cf8", "a catalog edited since: title " + JSON.stringify(edited));
    return true;
  },
};

/* The lead's key and two published editions of the world's first catalog (the second after one more card, so that the newest
   edition is not the first). Returns the key's id and public half and the newest rev. */
async function published(w) {
  const keyAt = path.join(w.base, "lead-key.json");
  const PASS = "a passphrase this leg invents";
  fs.writeFileSync(keyAt, JSON.stringify(await makeKeyFile({ passphrase: PASS }), null, 1) + "\n", "utf8");
  const key = { key: keyAt, passphrase: PASS };
  /* Moved with the plain-share retirement: was publishProject(dir, { folder: share, ... }); the place is set first. Through Studio's own publish, which starts the journal of changes again at each edition: a catalog published and untouched has none. */
  const share = path.join(w.base, "share");
  fs.mkdirSync(share, { recursive: true });
  await publishAt(Studio, w.lamps.dir, share, Object.assign({ notes: "The first.", now: "2026-11-10T12:00:00.000Z" }, key));
  await Studio.addCard(w.lamps.dir, w.shelf, "Quay bell", "The bell on the quay rings at six.");
  const second = await publishAt(Studio, w.lamps.dir, share, Object.assign({ notes: "The second.", now: "2026-11-11T12:00:00.000Z" }, key));
  const read = readKeyFile(keyAt);
  return { keyId: read.keyId, public: read.public, rev: second.rev };
}

/* ---- the plants ----------------------------------------------------------------------------------
 * [check, file, the text as it stands, the text that puts the old behaviour back]. */
const PLANTS = [
  ["om1", "ui/app.js", '  document.addEventListener("contextmenu", ctxMouse);\n', ""],
  ["om2", "ui/app.js", 'e.key === "ContextMenu" || (e.key === "F10"', 'false || (e.key === "F10"'],
  ["om3", "ui/app.js", '(e.key === "F10" && e.shiftKey && !e.ctrlKey', '(false && e.shiftKey && !e.ctrlKey'],
  ["om4", "ui/app.js", "    if (box) { box.hidden = true; box.innerHTML = \"\"; }\n    if (!keyed) return;", "    if (box) { box.hidden = true; box.innerHTML = \"\"; }\n    return;"],
  ["om5", "ui/app.js", "const el = S.cover || S.tour != null || inField(t) ? null : ctxAt(t);", "const el = S.cover || S.tour != null ? null : ctxAt(t);"],
  ["om6", "ui/app.js", '    if (S.ctx && !el && !e.target.closest("#ctxMenu")) ctxShow(false);\n', ""],
  ["om7", "ui/app.js", ".map((c) => ctxRow(c[0], I(\"copy\"), () => ctxCopy(c[1])))", ".map((c) => ctxRow(c[0], I(\"copy\"), () => ctxCopy(own.copy[0][1])))"],
  ["om8", "ui/app.js", "      .concat(own.place ? [ctxRow(T(\"Show in folder\"), I(\"folder\"), () => ctxReveal(own.place))] : []);", "      .concat([]);"],
  ["om9", "ui/app.js", "const all = own.own === false ? acts : acts.concat(ctxHarvest(el, acts));", "const all = acts;"],
  ["om10", "ui/app.js", "' data-ctx=\"card\" data-where=\"node\" data-act=\"paths-pick\"", "' data-act=\"paths-pick\""],
  ["om11", "ui/app.js", "libBtn(\"project-remove\", p, \"delete\", T(\"Remove\")) + \"</td>\";",
    "libBtn(\"project-remove\", p, \"delete\", T(\"Remove\")) + '<button type=\"button\" class=\"btn sm\" data-act=\"row-more\" data-ctx-skip aria-label=\"x\">...</button></td>';"],
  ["om12", "ui/app.js", "      + ' data-dir=\"' + esc(p.dir) + '\" tabindex=\"0\">';", "      + ' data-dir=\"' + esc(p.dir) + '\">';"],
  ["rn1", "ui/app.js", '  document.addEventListener("keydown", objectKey);\n', ""],
  ["rn2", "ui/app.js", "    if (inPlace) nameEnd(true, kept === \"commit\" ? t.value : undefined);\n", ""],
  ["rn3", "ui/app.js", "if (!(projPending && projPending.dir === dir) && !dirty && !inPlace) return \"\";", "if (!(projPending && projPending.dir === dir) && !dirty) return \"\";"],
  ["rn4", "ui/app.js", "if (rename) acts.push(ctxRow(T(\"Rename\"), I(\"rename\"), rename, keyLabel(\"rename\", \"F2\"))); /* plant:txom-rn4 */", "if (false) acts.push(ctxRow(T(\"Rename\"), I(\"rename\"), rename, keyLabel(\"rename\", \"F2\"))); /* plant:txom-rn4 */"],
  ["rn5", "ui/app.js", "      + '<td class=\"t-title\">' + (naming(\"card\", c.id) ? cardNameField(c) : esc(titleShown(c)))", "      + '<td class=\"t-title\">' + esc(titleShown(c))"],
  /* Moved with the tab's hover (title before tabindex). Was: "        + esc(t.dir) + '\" tabindex=\"0\">' + (naming(\"tab\", t.dir)" */
  ["rn6", "ui/app.js", "        + esc(t.dir) + '\" title=\"' + tip + '\" tabindex=\"0\">' + (naming(\"tab\", t.dir)", "        + esc(t.dir) + '\" title=\"' + tip + '\" tabindex=\"0\">' + (false"],
  /* Moved (a desk's menu no longer offers Copy the key): the anchor is the menu's line without it. */
  ["rn7", "ui/app.js", "      return { copy: [[T(\"Copy the name\"), el.getAttribute(\"data-name\") || \"\"]] }; /* plant:txom-rn7 */",
    "      return { copy: [[T(\"Copy the name\"), el.getAttribute(\"data-name\") || \"\"]],\n        rename: () => nameStart(\"row\", el.getAttribute(\"data-name\")), acts: [ctxRow(T(\"Rename\"), \"\", () => nameStart(\"row\", el.getAttribute(\"data-name\")))] };"],
  ["cf1", "ui/app.js", 'if (!(p && p.unreadable)) acts.push(ctxRow(T("Export catalog file…")', 'if (false) acts.push(ctxRow(T("Export catalog file…")'],
  ["ir1", "ui/app.js", 'if (!(p && p.unreadable)) acts.push(ctxRow(T("Import replies")', 'if (false) acts.push(ctxRow(T("Import replies")'],
  ["cf2", "ui/app.js", "const r = await API.exportCatalogFile(dir, to.file); /* plant:cf-write */", "const r = { file: to.file }; /* plant:cf-write */"],
  ["cf3", "src/publish.mjs", "text: json(catalog), base:", "text: json(Object.assign({}, catalog, { hash: \"\" })), base:"],
  ["cf4", "src/publish.mjs", "const before = last ? archivedCatalog(home, last) : null; /* plant:cf-never */", "if (!last) throw new Error(\"never published\"); const before = archivedCatalog(home, last); /* plant:cf-never */"],
  ["cf5", "ui/app.js", "if (!to || to.error || !to.file) { if (to && to.error)", "if (!to || to.error) { if (to && to.error)"],
  ["cf6", "src/publish.mjs", ".sort((x, y) => (older(x, y) ? -1 : older(y, x) ? 1 : x < y ? -1 : x > y ? 1 : 0)); /* plant:cf-order */", ".sort(); /* plant:cf-order */"],
  ["cf7", "ui/app.js", "const at = r.base || (last ? { edition: String(last.edition || \"\"), rev: last.rev } : null); /* plant:cf-toast */", "const at = null; /* plant:cf-toast */"],
  ["dsv1", "src/studio.mjs", "      await exportCatalogFile(p.dir, path.join(out, name + \".ec\"), o); /* plant:sd-draft */", "      /* plant:sd-draft */"],
  ["dsv1", "src/studio.mjs", "for (let n = 2; used.has(name.toLowerCase()) || fs.existsSync(path.join(at, name)); n++) name = stem + \" \" + n; /* plant:sd-unique */", "/* plant:sd-unique */"],
  ["cf8", "ui/app.js", "const unreceived = !last || edited; /* plant:cf-title */", "const unreceived = false; /* plant:cf-title */"],
];

function sha(buf) { return crypto.createHash("sha256").update(buf).digest("hex"); }
function plantOnce(id, rel, from, to) {
  rel = plantHolder(tree, rel, from);
  const file = path.join(tree, rel);
  const buf = fs.readFileSync(file);
  const was = sha(buf);
  const text = buf.toString("utf8");
  const next = plantText(text, from, to, rel);
  let child = null;
  try {
    fs.writeFileSync(file, next, "utf8");
    child = spawnSync(process.execPath, [path.join(tree, path.relative(ROOT, SELF))], {
      cwd: tree, env: Object.assign({}, process.env, { OBJECT_MENUS_ONLY: id, ETIUDA_PLANTS: "off" }),
      encoding: "utf8", timeout: 120000 });
  } finally {
    fs.writeFileSync(file, buf);
    if (sha(fs.readFileSync(file)) !== was) throw new Error(id + " restore mismatch in " + rel);
  }
  const red = !!(child && child.status === 1 && String(child.stdout || "").includes("PLANT-RED"));
  if (!red) {
    console.error(id + " plant did not bite: status " + (child && child.status));
    console.error(String((child && child.stdout) || "") + String((child && child.stderr) || ""));
  }
  return red;
}

async function main() {
  clearScratch(SCRATCH);
  fs.mkdirSync(SCRATCH, { recursive: true });
  const planted = IDS.every((id) => PLANTS.some((p) => p[0] === id));
  if (!planted) {
    console.log("FAIL a check with no plant");
    dropScratch(SCRATCH, "object-menus");
    process.exit(1);
  }
  /* ETIUDA_PLANTS=off (a merge's area run) skips the plants phase and counts it as the one check it is.
     The byte-for-byte check is part of that phase. */
  if (PLANTS_OFF) {
    console.log("SKIP the plants phase: " + PLANTS.length + " plants each turn their check red in a scratch copy, and the checkout's sha256 is unchanged after it (ETIUDA_PLANTS=off)");
  } else {
    const { plantsTree, treeSha, dropPlantsTree } = await import("./plants-tree.mjs");
    const before = treeSha(ROOT);
    const shas = ["ui/app.js", "src/publish.mjs"].map((rel) => sha(fs.readFileSync(path.join(ROOT, rel))));
    let red = 0;
    let held = false;
    let same = false;
    try {
      tree = plantsTree(ROOT, "object-menus");
      for (const [id, rel, from, to] of PLANTS) {
        const ok = plantOnce(id, rel, from, to);
        console.log((ok ? "plant " : "PLANT FAIL ") + id + (ok ? " red" : ""));
        if (ok) red++;
      }
      held = treeSha(ROOT) === before;
      console.log((held ? "ok   " : "FAIL ") + "the checkout's sha256 over src/, shell/ and ui/ is unchanged after the plants phase");
      same = ["ui/app.js", "src/publish.mjs"].every((rel, i) => sha(fs.readFileSync(path.join(ROOT, rel))) === shas[i]);
      console.log((same ? "ok   " : "FAIL ") + "the planted file is byte for byte as it was (sha256)");
    } finally {
      dropPlantsTree(tree, ROOT);
    }
    if (red !== PLANTS.length || !held || !same) {
      dropScratch(SCRATCH, "object-menus");
      process.exit(1);
    }
  }
  let n = 0;
  for (const id of IDS) {
    let ok = false;
    try { ok = await CHECKS[id](); }
    catch (e) { console.error(id + " " + ((e && e.stack) || e)); ok = false; }
    console.log((ok ? "ok   " : "FAIL ") + id);
    if (ok) n++;
  }
  console.log("object-menus " + (n + (PLANTS_OFF ? 0 : 1)) + "/" + (IDS.length + 1) + (PLANTS_OFF ? ", 1 skipped" : ", plants " + PLANTS.length + "/" + PLANTS.length + " red"));
  console.log("#counts checks=" + (IDS.length + (PLANTS_OFF ? 0 : 1)) + " skipped=" + (PLANTS_OFF ? 1 : 0)
    + " failed=" + (IDS.length - n) + " expected=" + (IDS.length + 1));
  dropScratch(SCRATCH, "object-menus");
  process.exit(n === IDS.length ? 0 : 1);
}

if (ONLY) {
  const fn = CHECKS[ONLY];
  if (!fn) { console.error("unknown " + ONLY); process.exit(2); }
  fs.mkdirSync(SCRATCH, { recursive: true });
  Promise.resolve(fn()).then((ok) => {
    console.log(ok ? "PLANT-GREEN" : "PLANT-RED");
    process.exit(ok ? 0 : 1);
  }).catch((e) => {
    console.error((e && e.stack) || e);
    process.exit(2);
  });
} else {
  main().catch((e) => {
    console.error((e && e.stack) || e);
    try { dropScratch(SCRATCH, "object-menus"); } catch { /* the verdict is the error above */ }
    process.exit(1);
  });
}
