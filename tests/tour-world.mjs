/* THE WORLD THE TOUR'S LEGS RUN IN: headless Chrome on ui/index.html served over a local port, its bridge answered by Studio's own verbs
 * (src/studio.mjs) over a scratch folder of catalogs, the practice catalog placed in it as Studio places it. Every call the page makes is
 * recorded, so a leg can say what was sent and what was written. No Electron window opens; nothing outside the scratch folder is touched.
 *
 *   const W = await tourWorld({ label, practice })   practice: "copy" (the sample as it will ship), "pinned" (today's), "absent" (the copy
 *                                                    is made but not placed: Add the practice catalog lands it), "none"
 *   const page = await W.page({ lang, theme, width, height, tour, tabs, wait, before })   before(page) runs ahead of the page's own code
 *   W.calls, W.store, W.root, W.dir, W.files()       the log, what the shell would keep, the folders, every catalog file's bytes
 *   await W.close()
 *
 * A call the bridge answers by writing the catalog (a verb of src/studio.mjs that changes a draft) is one of WRITES; a call that would leave
 * the computer is one of OUTWARD. The legs hold the claims over those two lists.
 */
import "./licensed-env.mjs";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";
import * as Studio from "../src/studio.mjs";
import { practiceCopy } from "./practice-copy.mjs";
import { createRequire } from "node:module";
const { tourOf } = createRequire(import.meta.url)("../src/tour-state.cjs");
import { clearScratch, dropScratch } from "./scratch.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const ROOT = path.resolve(HERE, "..");
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/* The bridge's names that write a catalog, and those that would leave the computer or change a team. */
export const WRITES = ["saveCard", "addCard", "duplicateCard", "deleteCard", "retireCard", "restoreCard", "undoDelete", "addTag", "renameTag", "saveTag",
  "moveTag", "deleteTags", "answerUndo", "addLang", "moveLang", "removeLang", "setCommentLang", "saveFacts", "saveVariables", "retireCards", "moveCards", "deleteCards",
  "undoBulk", "commitCards", "dismissMany", "dismissLikely", "dismissPair", "leaveFinding", "dismissChangedNumber", "undoChange", "restoreText",
  "replacePlaces", "importSend", "importUnsend", "importPaste", "importDropped", "upgradeLand", "renameProject", "changeFileName", "proposalDecide",
  "proposalRevert", "flagKeep", "restoreEdition", "draftsSave", "baseTake", "newProject", "discardUntouched", "practiceAdd"];
export const OUTWARD = ["publish", "teamNew", "teamChoose", "teamEnd", "teamLeave", "teamLetGo", "teamHandover", "memberRemove",
  "teamExports", "teamSharing", "teamRename", "licenceSignIn", "licenceSignOut", "licenceCheck", "licenceTake", "personInvite", "personAdmit",
  "personConfirm", "personDecline", "buyOpen", "update", "aiJobSend", "aiTest", "aiSave", "exportEdition", "exportCatalogFile", "exportCards",
  "auditPack", "statsExport", "catalogImport", "catalogWithdraw", "relayLapse", "copy", "reveal", "show", "updateOpen"];

const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css", ".svg": "image/svg+xml",
  ".json": "application/json", ".png": "image/png", ".woff2": "font/woff2" };
const CHROME = [process.env.ETIUDA_CHROME, "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe", "/usr/bin/google-chrome", "/usr/bin/chromium",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].filter(Boolean).find((p) => fs.existsSync(p));

const wire = (p) => Promise.resolve(p).then((v) => JSON.parse(JSON.stringify(Object.assign({ error: null }, v))))
  .catch((e) => ({ error: e && e.message ? e.message : String(e), said: (e && e.said) || null }));

/** Every file under `dir`, by relative path, as bytes in hex-free form: a Map of path to Buffer. */
export function filesUnder(dir) {
  const out = new Map();
  const walk = (d, rel) => {
    let list = [];
    try { list = fs.readdirSync(d, { withFileTypes: true }); } catch { return; }
    for (const e of list.sort((a, b) => (a.name < b.name ? -1 : 1))) {
      const at = path.join(d, e.name), r = rel ? rel + "/" + e.name : e.name;
      if (e.isDirectory()) walk(at, r); else out.set(r, fs.readFileSync(at));
    }
  };
  walk(dir, "");
  return out;
}

export async function tourWorld(o) {
  const opts = Object.assign({ label: "tour", practice: "copy" }, o || {});
  if (!CHROME) throw new Error("No Chrome browser found to drive");
  const scratch = path.join(ROOT, "scratch", "tour-" + opts.label);
  clearScratch(scratch);
  const root = path.join(scratch, "catalogs");
  fs.mkdirSync(root, { recursive: true });
  let dir = "";
  if (opts.practice === "absent") practiceCopy(path.join(scratch, "practice.ec"));
  if (opts.practice === "copy") {
    const file = path.join(scratch, "practice.ec");
    practiceCopy(file);
    dir = (await Studio.addSample(root, "en", { file })).dir;
  } else if (opts.practice === "pinned") dir = (await Studio.addSample(root, "en")).dir;

  const W = { root, dir, scratch, calls: [], store: { tour: { offered: true, taken: false, at: 0 }, tabs: { open: [], on: "" }, uiLang: "" }, errors: [], team: false, theme: "light", lang: "en" };
  const server = http.createServer((req, res) => {
    const rel = decodeURIComponent(String(req.url || "/").split("?")[0]).replace(/^\/+/, "");
    const file = path.resolve(ROOT, rel);
    if (!file.startsWith(ROOT + path.sep) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.statusCode = 404; res.end(); return; }
    res.setHeader("content-type", TYPES[path.extname(file)] || "application/octet-stream");
    res.setHeader("cache-control", "no-store");
    res.end(fs.readFileSync(file));
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const url = "http://127.0.0.1:" + server.address().port + "/ui/index.html";
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ["--hide-scrollbars", "--no-sandbox"] });

  const handlers = {
    prefs: async () => ({ theme: W.theme, lang: W.lang, tourSeen: true }),
    projects: async () => Object.assign({ made: true }, Studio.listProjects(root)),
    open: async (d) => {
      const r = await wire(Studio.openProject(d));
      if (W.team && r.project) r.project.teams = [{ team: "t-0123456789abcdef" }]; /* a leg that puts the catalog on a team (W.team) */
      return Object.assign({}, r, { lint: Object.assign({ errors: 0, warnings: 0, rows: [] }, r.lint || {}), awaiting: r.awaiting || [] });
    },
    tabs: async (v) => { if (v && typeof v === "object") W.store.tabs = JSON.parse(JSON.stringify(v)); return W.store.tabs; },
    /* kept as the shell keeps it, by the shell's own rule (no ceiling here: a leg may stand the tour on any step) */
    tour: async (v) => { if (v && typeof v === "object") W.store.tour = tourOf(v, Infinity); return { tour: W.store.tour }; },
    host: async () => ({ version: "0.1.0", theme: W.theme, lang: W.lang, signIn: [], providers: [], tour: W.store.tour,
      langs: { builtIn: ["en", "pl", "de"], endonyms: { en: "English", pl: "Polski", de: "Deutsch" } }, tabs: W.store.tabs }),
    licence: async () => ({ ok: true, by: "signin", provider: "google", email: "alex@example.invalid", name: "Alex", signinOwner: true, licence: { status: "active" } }),
    teams: async () => ({ ok: true, teams: W.team ? [{ id: "t-0123456789abcdef", name: "North quay", projects: [{ id: "mirabelka", dir: W.dir, name: "Practice catalog" }], teammates: [] }] : [] }),
    desks: async () => ({ error: null }),
    peopleList: async () => ({ people: [], invites: [], confirms: [] }),
    proposals: async (d) => Studio.listProposals ? wire(Studio.listProposals(d)) : [],
    aiDrafts: async () => [], aiSettings: async () => ({}), seatNames: async () => [], lintProject: async () => [], shortcuts: async () => ({}),
    publish: async () => ({ error: "Held by the leg: nothing is published." }),
    practiceAdd: async () => wire(Studio.addSample(root, W.lang, opts.practice === "pinned" || opts.practice === "none" ? undefined : { file: path.join(scratch, "practice.ec") })),
    archive: (d) => wire(Studio.archiveTimeline(d)),
    removeLang: (d, c, ok) => wire(Studio.removeLang(d, c, { confirm: !!ok })),
    removeProject: async (d) => {
      const gone = path.join(scratch, "removed-" + Date.now());
      fs.renameSync(d, gone);
      return { ok: true };
    },
  };
  ["addTag", "saveTag", "deleteTag", "deleteTags", "moveTag", "addCard", "saveCard", "deleteCard", "deleteCards", "retireCard", "retireCards",
    "restoreCard", "duplicateCard", "undoBulk", "undoDelete", "cardHistory", "renameTag", "diffEditions", "restoreEdition", "addLang", "moveLang", "publishPlan",
    "changesSince", "undoChange", "answerUndo", "leaveFinding", "dismissLikely", "commitCards", "dismissMany", "findPlaces", "replacePlaces", "saveFacts", "saveVariables",
    "stats", "archiveStory", "reviewCount"].forEach((k) => {
    const fn = k === "stats" ? Studio.statsFor : k === "reviewCount" ? Studio.reviewCounts : k === "answerUndo" ? Studio.undoAnswer : Studio[k];
    handlers[k] = (...a) => wire(fn ? fn(...a) : {});
  });

  W.handlers = handlers;
  W.page = async function page(po) {
    const p = Object.assign({ lang: "en", theme: "light", width: 1440, height: 900, wait: true, before: null }, po || {});
    W.theme = p.theme; W.lang = p.lang;
    if (p.tour) W.store.tour = Object.assign({ offered: true, taken: false, at: 0 }, p.tour);
    if (p.tabs) W.store.tabs = p.tabs;
    const page = await browser.newPage();
    const errs = [];
    page.on("pageerror", (e) => errs.push(e.message));
    await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }, { name: "prefers-color-scheme", value: p.theme }]);
    await page.setViewport({ width: p.width, height: p.height, deviceScaleFactor: 1 });
    await page.exposeFunction("__studio", async (k, args) => {
      const fn = handlers[k];
      W.calls.push([k].concat(args || []));
      if (!fn) return { ok: true };
      try { return await fn(...(args || [])); } catch (e) { return { error: String((e && e.message) || e) }; }
    });
    if (p.before) await p.before(page);
    await page.evaluateOnNewDocument(() => {
      window.STUDIO = new Proxy({}, { get(_t, k) {
        if (typeof k !== "string") return undefined;
        if (/^on[A-Z]/.test(k)) return () => {};
        return (...a) => window.__studio(k, JSON.parse(JSON.stringify(a.map((x) => (x === undefined ? null : x)))));
      } });
    });
    await page.goto(url, { waitUntil: "load" });
    if (p.wait) {
      await page.waitForFunction(() => document.querySelectorAll("#main tr.pick, #main .pad, #main .none").length >= 1, { timeout: 20000 });
      await page.waitForFunction(() => !document.querySelector(".e-launch-veil") && !document.body.classList.contains("e-launch")
        && !document.body.classList.contains("e-launch-out"), { timeout: 20000 }).catch(() => {});
      await sleep(300);
    }
    page.__errs = errs;
    return page;
  };
  /** Every catalog file under the catalogs folder, by path relative to it, with its bytes. */
  W.files = () => filesUnder(root);
  W.callNames = () => W.calls.map((c) => c[0]);
  W.close = async () => {
    try { await browser.close(); } catch { /* the browser is gone */ }
    await new Promise((r) => server.close(r));
    dropScratch(scratch, "tour-world " + opts.label);
  };
  return W;
}

/* ---- driving a tour ------------------------------------------------------------------------------------------------------------ */

/** What the bubble shows now: the step's id, its title, whether it asks the person back, and Next's word; null where it is away. */
export const here = (page) => page.evaluate(() => {
  const root = document.querySelector("#tourRoot"), card = document.querySelector("#tourCard");
  if (!root || root.hidden || !root.classList.contains("on")) return null;
  const title = document.querySelector("#tourTitle"), count = document.querySelector("#tourCount");
  const t = title.getBoundingClientRect(), n = count && count.getBoundingClientRect();
  return { id: card.getAttribute("data-step"), away: !!card.getAttribute("data-away"), title: title.textContent,
    /* the count, what a screen reader is given for it, and whether it stands on the title's first line, clear of it */
    count: (count || {}).textContent || "", said: (document.querySelector("#tourStepSaid") || {}).textContent || "",
    mute: !!count && count.getAttribute("aria-hidden") === "true", named: card.getAttribute("aria-labelledby"),
    beside: !!n && n.width > 0 && t.right <= n.left + 0.5 && n.top >= t.top - 1 && n.bottom <= t.top + (parseFloat(getComputedStyle(title).lineHeight) || t.height) + 1,
    body: document.querySelector("#tourBody").innerHTML, next: document.querySelector("#tourNext").textContent,
    extra: document.querySelector("#tourExtra").hidden ? "" : document.querySelector("#tourExtra").textContent,
    backHidden: document.querySelector("#tourPrev").hidden };
});
/** Waits until the bubble stands on step `id` (or, for a function, until it says yes); answers what it shows, or null on a timeout. */
export async function standsOn(page, id, ms) {
  const until = Date.now() + (ms || 8000);
  for (;;) {
    const h = await here(page);
    if (typeof id === "function" ? id(h) : (h && h.id === id)) { await sleep(250); return h; }
    if (Date.now() >= until) return null;
    await sleep(60);
  }
}
/** Starts the tour as the rail's Show tour does, and waits for the first step. */
export async function startTour(page, first) {
  const viaRail = await page.evaluate(() => { const r = document.querySelector('#rail [data-act="tour-show"]'); if (r && r.getClientRects().length) { r.click(); return true; } return false; });
  if (!viaRail) {
    await page.evaluate(() => document.querySelector("#btnMenu").click());
    await sleep(300);
    await page.evaluate(() => document.querySelector('#menuList [data-act="tour-show"]').click());
  }
  return standsOn(page, first || "welcome");
}
/** The ring and the bubble as measured in the page, in pixels of the window. */
export const frame = (page) => page.evaluate(() => {
  const card = document.querySelector("#tourCard"), hole = document.querySelector("#tourHole");
  const c = card.getBoundingClientRect(), h = hole.getBoundingClientRect();
  const ringed = getComputedStyle(hole).display !== "none";
  const overlap = ringed && Math.min(c.right, h.right) - Math.max(c.left, h.left) > 1 && Math.min(c.bottom, h.bottom) - Math.max(c.top, h.top) > 1;
  return { card: { l: Math.round(c.left), t: Math.round(c.top), r: Math.round(c.right), b: Math.round(c.bottom) },
    hole: ringed ? { l: Math.round(h.left), t: Math.round(h.top), r: Math.round(h.right), b: Math.round(h.bottom), x: Math.round(h.left + h.width / 2), y: Math.round(h.top + h.height / 2) } : null,
    side: card.getAttribute("data-side") || "", overlap, inside: c.left >= 0 && c.top >= 0 && c.right <= innerWidth + 1 && c.bottom <= innerHeight + 1,
    ringOn: ringed && h.left >= -1 && h.top >= -1 && h.right <= innerWidth + 1 && h.bottom <= innerHeight + 1 };
});
/** Presses the bubble's Next as a person would, and waits until the bubble stands on another step (or is gone). Answers the next `here`. */
export async function pressNext(page, from) {
  await page.evaluate(() => document.querySelector("#tourNext").click());
  const until = Date.now() + 9000;
  for (;;) {
    await sleep(80);
    const h = await here(page);
    if (!h || h.id !== from.id || h.away !== from.away || h.body !== from.body) { await sleep(300); return await here(page); }
    if (Date.now() >= until) return h;
  }
}
