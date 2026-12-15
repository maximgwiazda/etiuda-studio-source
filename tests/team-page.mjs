/* THE TEAM PAGE, ROWS THAT OPEN (the design of record approved on 2026-12-01, with its amendments): one row a person, Team status and its
 * filter, the opened row's catalogs, and the rows' motion, in headless Chrome.
 *
 *     node tests/team-page.mjs            TEAM_PAGE_ONLY=<id> runs one check (the plants use it)
 *
 * gate-kind: node
 *
 * Headless Chrome on ui/index.html with window.STUDIO stubbed (no Electron window, no input from outside the page): a press is the
 * element's own click(), a key a KeyboardEvent dispatched in the page. The team is invented: seven people on nine computers.
 *
 *   tp1 one row a person: two computers whose seat certificates name one person are one row, with "Computers: 2 of 3" and a numbered
 *       line for each; a computer with no certificate is its own row; Team status counts people, not computers
 *   tp2 a person is on an older edition when any one of their computers that uses the catalog holds an older one: the row's chip is the
 *       older edition's, Team status counts them on an older edition, and the opened row marks the older computer by its number in amber
 *   tp3 a Team status line pressed filters the members list to those people, the heading reads "K of N" with a chip naming the filter;
 *       pressed again, or the chip's cross pressed, the list is whole again
 *   tp4 one person open at a time: opening another shuts the first; Enter on a focused row opens it, Escape closes it from inside the
 *       opened part with the focus back on the row, and Space opens it again
 *   tp5 the opened row shows only what Studio holds: every name in the desk's Library list with the loaded one marked in use, a personal
 *       catalog loaded with Import (the ask), a working copy with Import (the copy), an ask that waits with Withdraw, a lapsed ask as "not
 *       imported" with Import, and a person not signed in with no catalogs
 *   tp6 the motion: the opened part grows over the motion tiers (a frame mid-way is part of its height, and the rows below are pushed, never
 *       jumped), and with reduced motion (html.e-still) the change is instant: the part whole and its inside opaque at the first frame
 *   tp7 at Studio's smallest window, 900 by 560, the groups stack (Waiting, Team status, Team members, Team settings), nothing scrolls
 *       sideways, and a long name and a long catalog name fade at their end inside their cells (never an ellipsis)
 *   tp8 a seat released, no seat free, the desk limit and a refused sign-in are one state, "Cannot sign in": Team status has one line
 *       for it, counting people (three people over four computers), no line for any of the four, and each person's opened row gives the
 *       reason once, in the copywriter's words (a person on two computers with two reasons gives both, each once)
 *   tp9 the bar searches the team's members (the designer's notes of 15 December): it says so, the words narrow the rows by name and the
 *       heading counts those shown, the words are kept across the tab strip and cleared by choosing Team on the left, nothing found is one
 *       line, and the add-a-person field stays where it was; English and Polish
 *
 * WHAT IT CANNOT SEE: how the motion looks to the eye (a frame series is rendered for that, outside this leg) and the real window.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const SELF = fileURLToPath(import.meta.url);
const HTML_FILE = path.join(ROOT, "ui", "index.html");
const ONLY = process.env.TEAM_PAGE_ONLY || "";
const CHROME = [process.env.ETIUDA_CHROME, "C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  "/usr/bin/google-chrome", "/usr/bin/chromium", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].filter(Boolean).find((p) => fs.existsSync(p));
if (!CHROME) { process.stderr.write("No Chrome browser found to drive\n"); process.exit(1); }

let checks = 0, fails = 0, skipped = 0;
function check(ok, line, detail) {
  checks++;
  if (ok) process.stdout.write("  ok   " + line + "\n");
  else { fails++; process.stdout.write("  FAIL " + line + (detail ? ": " + JSON.stringify(detail).slice(0, 900) : "") + "\n"); }
}
const W = (ms) => new Promise((r) => setTimeout(r, ms));

/* THE TEAM: Ada on two computers (the second on an older edition), Ben on one with a personal catalog loaded and a working copy, Cleo
   not signed in, Dan whose ask waits, Eve whose ask lapsed, Fay with a removal pending, and Gus whose name and catalog are long. */
const NOW = Date.now(), H = 3600000;
const desk = (i) => "k-" + (0xa0000 + i).toString(16).padStart(16, "0");
const person = (c) => c.repeat(64);
const CAT = "Harbour replies", CAT2 = "Quay rules";
function world(o) {
  const rows = [], uses = [], seats = {}, mates = [];
  const add = (i, name, o) => {
    const id = desk(i);
    rows.push({ id, name, own: "", key: id.slice(2), admitted: o.admitted !== false, kind: "desk", door: "invitation", version: o.version || "2.1.0", below: !!o.below, waiting: !!o.waiting });
    seats[id] = o.person ? { state: o.seat || "seated", held: true, free: false, person: o.person, joined: NOW - 20 * 86400000 } : { state: "none", held: false, free: false };
    mates.push({ id, name, kind: "desk", admitted: o.admitted !== false, version: o.version || "2.1.0", lastHeard: new Date(NOW - (o.ago || 1) * H).toISOString(),
      catalog: o.cat || null, person: o.person });
    if (o.use) uses.push(Object.assign({ id, name, importable: false, waiting: false, movedOn: false, unread: false, refused: false, lapsed: false, unopened: false }, o.use));
  };
  const cur = { id: "harbour", title: CAT, rev: 14, current: true, behind: false }, old = { id: "harbour", title: CAT, rev: 13, current: false, behind: true };
  const onCat = (rev) => ({ kind: "edition", title: CAT, rev, n: String(rev), library: [{ name: CAT, loaded: true }, { name: CAT2 }] });
  add(0, "Ada Lark", { person: person("a"), ago: 1, cat: cur, use: onCat(14) });
  add(1, "Ada Lark", { person: person("a"), ago: 30, cat: old, version: "2.0.3", below: true, use: onCat(13) });
  add(2, "Ben Moss", { person: person("b"), ago: 2, cat: { title: "Night notes", rev: 2 }, use: { kind: "other", title: "Night notes", importable: true,
    library: [{ name: CAT }, { name: "Night notes", loaded: true }, { name: "Spare words" }], copies: [{ ref: "c1", title: "Spare words", rev: 1, edition: "" }] } });
  add(3, "Cleo Ng", { admitted: false });
  add(4, "Dan Roe", { person: person("d"), ago: 3, cat: { title: "Late list", rev: 1 }, use: { kind: "other", title: "Late list", waiting: true, askedAt: new Date(NOW - 5 * H).toISOString(), library: [{ name: "Late list", loaded: true }] } });
  add(5, "Eve Pike", { person: person("e"), ago: 4, cat: { title: "Old list", rev: 1 }, use: { kind: "other", title: "Old list", importable: true, lapsed: true, library: [{ name: "Old list", loaded: true }] } });
  add(6, "Fay Hart", { person: person("f"), ago: 5, waiting: true, cat: cur, use: onCat(14) });
  add(7, "Gustavo Alessandro Bartholomew-Wiśniewski de la Fontaine", { person: person("9"), ago: 6, cat: { title: "A very long catalog name that never fits in its chip", rev: 3 },
    use: { kind: "other", title: "A very long catalog name that never fits in its chip", importable: true, library: [{ name: "A very long catalog name that never fits in its chip", loaded: true }] } });
  add(8, "Gustavo Alessandro Bartholomew-Wiśniewski de la Fontaine", { person: person("9"), ago: 7, cat: { title: "A very long catalog name that never fits in its chip", rev: 3 },
    use: { kind: "other", title: "A very long catalog name that never fits in its chip", importable: true, library: [{ name: "A very long catalog name that never fits in its chip", loaded: true }] } });
  if (o && o.cannot) {
    /* Hal: one computer's seat released, the other past the desk limit; Ivy: no seat free; Jo: the sign-in refused. */
    add(9, "Hal Dorn", { person: person("c"), ago: 8, seat: "freed" });
    add(10, "Hal Dorn", { person: person("c"), ago: 9, seat: "desks" });
    add(11, "Ivy Lund", { person: person("1"), ago: 10, seat: "full" });
    add(12, "Jo Kerr", { person: person("2"), ago: 11, seat: "no-licence" });
  }
  const proj = { id: "harbour", name: CAT, dir: "C:/studio/harbour", rev: 14 };
  const catalogs = [{ id: "harbour", name: CAT, dir: proj.dir, rev: 14, editions: 14, counts: { cards: 12 }, langs: ["en"], changes: 0, checks: 0, opened: null, edited: null }];
  const team = { id: "t-00000000000000a1", name: "Harbour desk", connection: "relay", relay: { rt: "0".repeat(32), url: "https://relay.test" }, catalogs: ["harbour"], sealed: true, led: true,
    project: proj, projects: [proj], teammates: mates, count: mates.length, liveInvites: 0 };
  const facts = { folder: "C:/ud/relay/0123456789abcdef0123456789abcdef", file: "ours", signing: "studio-aaaa111122223333", keyHeld: true, lead: "aaaa111122223333", relayLicence: "holds",
    team: { id: team.id, name: team.name, epoch: 2, catalogs: 1, sealed: true, lists: true, exportsSealed: true, relay: true, roster: rows }, requests: [], tried: [], invites: [],
    uses, seats: { signedIn: true, desks: seats, removal: {} } };
  return { catalogs, teams: [team], facts, people: { people: [], invites: [{ invite: "i1", address: "new.person@example.test", at: NOW - 8 * H }], confirms: [] } };
}

async function boot(browser, o) {
  const w = Object.assign(world(o), { pl: !!o.pl }), [vw, vh] = o.size || [1280, 800];
  const page = await browser.newPage();
  await page.setViewport({ width: vw, height: vh });
  /* A leg that measures motion pins the system's reduced-motion setting both ways, since Studio mirrors it (e-system-still) and a
     hosted runner reports "reduce": the moving measure must move whatever the host says. */
  if (typeof o.still === "boolean") await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: o.still ? "reduce" : "no-preference" }]);
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e).slice(0, 300)));
  const lic = { error: null, licence: { status: "active" }, by: "signin", provider: "microsoft", signIn: ["microsoft", "google"], signinOwner: true, checkedAt: NOW };
  await page.evaluateOnNewDocument((w, lic) => {
    const no = () => {};
    window.__asked = [];
    window.STUDIO = new Proxy({
      host: async () => Object.assign({ version: "0.1.0", tour: { offered: true, taken: true, at: 0 }, signIn: ["microsoft", "google"] }, w.pl ? { lang: "pl" } : {}),
      projects: async () => ({ root: "C:/studio", projects: w.catalogs, sample: "" }), teams: async () => ({ teams: w.teams }),
      desks: async () => JSON.parse(JSON.stringify(w.facts)), peopleList: async () => JSON.parse(JSON.stringify(w.people)),
      archive: async () => ({ editions: ["2026-11-30"] }), licence: async () => lic, licenceCheck: async () => lic,
    }, { get: (t, k) => (k in t ? t[k] : typeof k !== "string" || k === "then" ? undefined : /^on[A-Z]/.test(k) ? no : async (...a) => { window.__asked.push(k); return { error: null }; }) });
  }, w, lic);
  await page.goto("file:///" + HTML_FILE.replace(/\\/g, "/"), { waitUntil: "load" });
  await page.waitForFunction(() => !document.querySelector(".e-launch-veil"), { timeout: 10000 }).catch(() => {});
  await page.evaluate(() => { document.body.classList.remove("e-launch", "e-launch-out"); });
  if (o.still) await page.evaluate(() => document.documentElement.classList.add("e-still"));
  await page.evaluate(() => { const a = document.querySelector('#rail [data-act="home"][data-v="team"]'); if (a) a.click(); });
  await page.waitForFunction(() => document.querySelectorAll('#main [data-act="tp-row"]').length > 0, { timeout: 8000 }).catch(() => {});
  await W(200);
  return { page, errors };
}
const rows = (page) => page.evaluate(() => Array.from(document.querySelectorAll('#main [data-act="tp-row"]')).map((r) => ({ key: r.getAttribute("data-v"),
  text: r.innerText.replace(/\s+/g, " ").trim(), open: r.classList.contains("open"), chip: (r.querySelector(".cchip") || {}).className || "" })));
const statusOf = (page) => page.evaluate(() => Object.fromEntries(Array.from(document.querySelectorAll('#main [data-act="tp-filter"][data-v]'))
  .filter((l) => l.getAttribute("data-v")).map((l) => [l.getAttribute("data-v"), +((l.querySelector("b") || {}).textContent || 0)])));
const pressRow = (page, name) => page.evaluate((name) => { const r = Array.from(document.querySelectorAll('#main [data-act="tp-row"]')).find((x) => x.innerText.indexOf(name) >= 0); if (r) r.click(); return !!r; }, name);
const partText = (page) => page.evaluate(() => { const p = document.querySelector("#main .opart.shown .oin"); return p ? p.innerText.replace(/\s+/g, " ").trim() : ""; });
const partHtml = (page) => page.evaluate(() => { const p = document.querySelector("#main .opart.shown .oin"); return p ? p.innerHTML : ""; });

const LEGS = {
  async tp1(browser) {
    const { page, errors } = await boot(browser, {});
    const r = await rows(page), st = await statusOf(page);
    await pressRow(page, "Ada Lark"); await W(450);
    const t = await partText(page);
    const ada = r.filter((x) => /Ada Lark/.test(x.text)), cleo = r.filter((x) => /Cleo Ng/.test(x.text)), gus = r.filter((x) => /Gustavo/.test(x.text));
    const f = { rows: r.length === 7, ada: ada.length === 1 && ada[0].key === "p:" + "a".repeat(64), cleo: cleo.length === 1 && cleo[0].key === "d:" + desk(3) && /Not signed in/.test(cleo[0].text),
      gus: gus.length === 1, counted: st.ok === 4 && st.nosign === 1 && st.old === 1 && st.waitrm === 1 && Object.values(st).filter((v, i) => Object.keys(st)[i] !== "older").reduce((a, b) => a + b, 0) === 7,
      computers: /Computers: 2 of 3/.test(t) && /1 Last seen .* Etiuda Desk 2\.1\.0/.test(t) && /2 Last seen .* Etiuda Desk 2\.0\.3 · Update required/.test(t), errors: errors.length === 0 };
    await page.close();
    check(Object.values(f).every(Boolean), "tp1 one row a person: two computers naming one person are one row, with Computers: 2 of 3 and a numbered line each; a computer with no certificate is its own row; Team status counts people", { f, r: r.map((x) => x.key), st, t: t.slice(0, 400), errors });
  },
  async tp2(browser) {
    const { page } = await boot(browser, {});
    const r = await rows(page), st = await statusOf(page);
    await pressRow(page, "Ada Lark"); await W(450);
    const html = await partHtml(page), t = await partText(page);
    const ada = r.find((x) => /Ada Lark/.test(x.text)) || {};
    const f = { chip: /\bold\b/.test(ada.chip), older: st.older === 1,
      /* MOVED 2026-12-02 (the owner's ruling: revision, never edition; the copywriter's "rev {N}"): was "edition 14", "edition 13 · older edition". */
      lines: /Harbour replies ?rev 14 1 in use/.test(t) && /Harbour replies ?rev 13 · older revision 2 in use/.test(t) && /Quay rules/.test(t) && (t.match(/Quay rules/g) || []).length === 1,
      amber: /<span class="look"><span class="pcn">2<\/span>/.test(html) };
    await page.close();
    check(Object.values(f).every(Boolean), "tp2 a person with one computer on an older edition is on an older edition: the row's chip, Team status's count, and the opened row's numbered computer in amber", { f, st, t: t.slice(0, 500) });
  },
  async tp3(browser) {
    const { page } = await boot(browser, {});
    const all = (await rows(page)).length;
    await page.evaluate(() => document.querySelector('#main [data-act="tp-filter"][data-v="ok"]').click()); await W(150);
    const on = await rows(page), head = await page.evaluate(() => (document.querySelector("#main [data-tp-members] .ch") || {}).innerText || "");
    const lit = await page.evaluate(() => document.querySelector('#main [data-act="tp-filter"][data-v="ok"]').classList.contains("lit"));
    await page.evaluate(() => document.querySelector('#main [data-act="tp-filter"][data-v="ok"]').click()); await W(150);
    const back = (await rows(page)).length;
    await page.evaluate(() => document.querySelector('#main [data-act="tp-filter"][data-v="older"]').click()); await W(150);
    const older = await rows(page);
    await page.evaluate(() => document.querySelector('#main .tp-flt[data-act="tp-filter"]').click()); await W(150);
    const cleared = (await rows(page)).length;
    const f = { all: all === 7, on: on.length === 4 && on.every((x) => /Signed in/.test(x.text)), head: /4\s+of\s+7/.test(head) && /Signed in/.test(head), lit, back: back === 7,
      older: older.length === 1 && /Ada Lark/.test(older[0].text), cleared: cleared === 7 };
    await page.close();
    check(Object.values(f).every(Boolean), "tp3 a Team status line pressed filters the list to those people with K of N and the filter's chip; pressed again, or the chip's cross, the list is whole", { f, head });
  },
  async tp4(browser) {
    const { page } = await boot(browser, {});
    await pressRow(page, "Ada Lark"); await W(400);
    await pressRow(page, "Ben Moss"); await W(400);
    const one = (await rows(page)).filter((x) => x.open).map((x) => x.text.slice(0, 24));
    const parts = await page.evaluate(() => document.querySelectorAll("#main .opart.shown[data-tp-part^='p:'], #main .opart.shown[data-tp-part^='d:']").length);
    await pressRow(page, "Ben Moss"); await W(400);
    const shut = (await rows(page)).filter((x) => x.open).length;
    const key = (k) => page.evaluate((k) => { const el = document.activeElement; el.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true })); }, k);
    await page.evaluate(() => { const r = Array.from(document.querySelectorAll('#main [data-act="tp-row"]')).find((x) => /Eve Pike/.test(x.innerText)); r.focus(); });
    await key("Enter"); await W(400);
    const entered = (await rows(page)).filter((x) => x.open).map((x) => x.text.slice(0, 24));
    await page.evaluate(() => { const b = document.querySelector("#main .opart.shown button"); if (b) b.focus(); });
    const inside = await page.evaluate(() => !!document.activeElement.closest(".opart"));
    await key("Escape"); await W(400);
    const after = { open: (await rows(page)).filter((x) => x.open).length, focus: await page.evaluate(() => /Eve Pike/.test(document.activeElement.innerText || "") && document.activeElement.getAttribute("data-act") === "tp-row") };
    await key(" "); await W(400);
    const spaced = (await rows(page)).filter((x) => x.open).map((x) => x.text.slice(0, 24));
    const f = { one: one.length === 1 && /Ben Moss/.test(one[0]) && parts === 1, shut: shut === 0, entered: entered.length === 1 && /Eve Pike/.test(entered[0]), inside,
      escaped: after.open === 0 && after.focus, spaced: spaced.length === 1 && /Eve Pike/.test(spaced[0]) };
    await page.close();
    check(Object.values(f).every(Boolean), "tp4 one person open at a time; Enter opens a focused row, Escape from inside its part closes it with the focus back on the row, Space opens it again", { f, one, entered, spaced });
  },
  async tp5(browser) {
    const { page } = await boot(browser, {});
    const seen = {};
    for (const n of ["Ben Moss", "Dan Roe", "Eve Pike", "Cleo Ng"]) { await pressRow(page, n); await W(400); seen[n] = { t: await partText(page), h: await partHtml(page) }; }
    const b = seen["Ben Moss"], d = seen["Dan Roe"], e = seen["Eve Pike"], c = seen["Cleo Ng"];
    const f = {
      benList: /catalogs on this desk/i.test(b.t) && /Harbour replies/.test(b.t) && /Night notes ?personal catalog in use Import/.test(b.t) && /Spare words ?personal catalog · working copy Import/.test(b.t),
      benActs: /data-act="desk-import" data-id="k-00000000000a0002">/.test(b.h) && /data-act="desk-import" data-id="k-00000000000a0002" data-ref="c1"/.test(b.h)
        && (b.h.match(/data-act="desk-import"/g) || []).length === 2 && (b.t.match(/in use/g) || []).length === 1,
      danWait: /Late list ?requested.* · arrives.when.their.desk.next.starts in use Withdraw/.test(d.t) && /data-act="catalog-withdraw"/.test(d.h) && !/desk-import/.test(d.h),
      eveNot: /Old list ?personal catalog · not imported in use Import/.test(e.t) && /data-act="desk-import"/.test(e.h),
      cleo: !/catalogs on/i.test(c.t) && !/data-tp-line/.test(c.h) && /Remove from team/.test(c.t),
    };
    await page.close();
    check(Object.values(f).every(Boolean), "tp5 the opened row shows only what Studio holds: the desk's Library list with the loaded one in use, one act a line (Import the ask, Import the copy, Withdraw), a lapsed ask as not imported with Import, and no catalogs for a person not signed in", { f, b: b.t.slice(0, 300), d: d.t.slice(0, 200), e: e.t.slice(0, 200) });
  },
  async tp6(browser) {
    const measure = async (still) => {
      const { page } = await boot(browser, { still });
      const out = await page.evaluate(async () => {
        const rowsNow = Array.from(document.querySelectorAll('#main [data-act="tp-row"]'));
        const row = rowsNow.find((x) => /Ben Moss/.test(x.innerText)), below = rowsNow[rowsNow.indexOf(row) + 1];
        const part = row.nextElementSibling, belowTop0 = below.getBoundingClientRect().top;
        const frames = [];
        row.click();
        const t0 = performance.now();
        await new Promise((res) => { const tick = () => { const oin = part.querySelector(".oin");
          frames.push({ t: performance.now() - t0, h: part.getBoundingClientRect().height, below: below.getBoundingClientRect().top - belowTop0, op: oin ? +getComputedStyle(oin).opacity : 0 });
          if (performance.now() - t0 < 500) requestAnimationFrame(tick); else res(); }; requestAnimationFrame(tick); });
        return frames;
      });
      await page.close();
      return out;
    };
    const moving = await measure(false), still = await measure(true);
    const full = moving[moving.length - 1].h;
    const mid = moving.find((x) => x.t > 60 && x.t < 160) || {};
    const pushed = moving.every((x) => Math.abs(x.below - x.h) < 2);
    const f = { grows: full > 60 && mid.h > 2 && mid.h < full - 2, pushed, settled: moving[moving.length - 1].op > 0.99,
      instant: still[0].h > 60 && Math.abs(still[0].h - still[still.length - 1].h) < 1 && still[0].op > 0.99 };
    check(Object.values(f).every(Boolean), "tp6 the opened part grows over the motion tiers with the rows below pushed, never jumped; with reduced motion the change is instant, whole and opaque at the first frame", { f, mid, full, first: still[0] });
  },
  async tp7(browser) {
    const { page } = await boot(browser, { size: [900, 560] });
    const out = await page.evaluate(() => {
      const main = document.querySelector("#main"), order = Array.from(document.querySelectorAll("#main .gcard")).filter((g) => g.offsetParent).sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top)
        .map((g) => g.getAttribute("data-tp-waiting") != null ? "waiting" : g.getAttribute("data-tp-status") != null ? "status" : g.getAttribute("data-tp-members") != null ? "members" : g.getAttribute("data-tp-settings") != null ? "settings" : "?");
      const row = Array.from(document.querySelectorAll('#main [data-act="tp-row"]')).find((x) => /Gustavo/.test(x.innerText));
      const name = row.querySelector(".pn"), chip = row.querySelector(".cchip>span");
      /* Studio cuts no line with an ellipsis: a line that runs out fades at its end (the owner's word; ui/app.js CUT_SEL). */
      const cut = (el) => el.scrollWidth > el.clientWidth + 1 && el.classList.contains("is-cut") && getComputedStyle(el).textOverflow !== "ellipsis";
      const rr = row.getBoundingClientRect();
      const inside = Array.from(row.children).every((c) => { const b = c.getBoundingClientRect(); return b.left >= rr.left - 1 && b.right <= rr.right + 1; });
      return { order, sideways: main.scrollWidth > main.clientWidth, nameCut: cut(name), chipCut: cut(chip), inside };
    });
    await page.close();
    const f = { order: out.order.join(",") === "waiting,status,members,settings", noSideways: !out.sideways, name: out.nameCut, chip: out.chipCut, inside: out.inside };
    check(Object.values(f).every(Boolean), "tp7 at 900 by 560 the groups stack Waiting, Team status, Team members, Team settings, nothing scrolls sideways, and a long name and catalog fade at their end inside the row", { f, out });
  },
  async tp8(browser) {
    const { page } = await boot(browser, { cannot: true });
    const r = await rows(page), st = await statusOf(page);
    const word = (n) => (r.find((x) => x.text.indexOf(n) >= 0) || { text: "" }).text;
    const opened = {};
    for (const n of ["Hal Dorn", "Ivy Lund", "Jo Kerr"]) { await pressRow(page, n); await W(450); opened[n] = await partText(page); }
    await page.close();
    const FREED = "Their seat was released. Signing in again takes a seat while one is free.", FULL = "Every desk seat on the licence is taken.", FOURTH = "Already signed in on three computers.", REFUSED = "The sign-in was refused.";
    const once = (t, s) => t.split(s).length - 1 === 1;
    const f = { rows: r.length === 10, oneLine: st.cannot === 3 && ["freed", "full", "fourth", "refused"].every((k) => !(k in st)),
      words: ["Hal Dorn", "Ivy Lund", "Jo Kerr"].every((n) => /Cannot sign in/.test(word(n))) && !/Seat freed|No seat available|Desk limit reached|Sign-in refused/.test(r.map((x) => x.text).join(" ")),
      hal: once(opened["Hal Dorn"], FREED) && once(opened["Hal Dorn"], FOURTH) && !opened["Hal Dorn"].includes(FULL) && !opened["Hal Dorn"].includes(REFUSED),
      ivy: once(opened["Ivy Lund"], FULL) && !opened["Ivy Lund"].includes(FREED), jo: once(opened["Jo Kerr"], REFUSED) && !opened["Jo Kerr"].includes(FULL) };
    check(Object.values(f).every(Boolean), "tp8 a seat released, no seat free, the desk limit and a refused sign-in are one state, Cannot sign in, counted by person in one Team status line, its reason given once in the opened row", { f, st, opened });
  },
  async tp9(browser) {
    const f = {}, seen = {};
    for (const pl of [false, true]) {
      const L = pl ? "pl" : "en";
      const { page, errors } = await boot(browser, { pl });
      const typeBar = async (w) => { await page.evaluate((w) => { const q = document.querySelector("#chrome #q"); q.focus(); q.value = w; q.dispatchEvent(new Event("input", { bubbles: true })); }, w); await W(500); };
      const read = () => page.evaluate(() => ({ ph: (document.querySelector("#chrome #q") || {}).placeholder, value: (document.querySelector("#chrome #q") || {}).value, invite: document.querySelectorAll("#main [data-person-invite]").length,
        head: (document.querySelector("#main [data-tp-members] .ch") || {}).innerText || "", count: ((document.querySelector("#main [data-tp-count]") || {}).textContent || "").trim(),
        none: ((document.querySelector("#main [data-tp-none]") || {}).textContent || "").trim() }));
      const all = await rows(page), idle = await read();
      await typeBar("lark");
      const ada = await rows(page), narrowed = await read();
      /* the tab strip: Settings in front, then the Repertoire's tab again, the words kept */
      await page.evaluate(() => { const b = document.createElement("button"); b.setAttribute("data-act", "to-screen"); b.setAttribute("data-v", "settings"); document.body.appendChild(b); b.click(); b.remove(); });
      await W(400);
      await page.evaluate(() => document.querySelector('#tabs [data-act="to-projects"]').click());
      await W(500);
      const back = await read(), backRows = await rows(page);
      /* choosing the Team place on the left clears them */
      await page.evaluate(() => document.querySelector('#rail [data-act="home"][data-v="team"]').click());
      await W(400);
      const chosen = await read(), chosenRows = await rows(page);
      await typeBar("zzqqxx");
      const nobody = await rows(page), empty = await read();
      await page.close();
      f[L + "Says"] = idle.ph === (pl ? "Szukaj członków zespołu" : "Search team members") && idle.invite === 1 && !idle.none;
      /* the control: everyone but Ada is gone, and the heading counts the one shown, never the seven */
      f[L + "Narrows"] = all.length === 7 && ada.length === 1 && /Ada Lark/.test(ada[0].text) && narrowed.count === "1" && !/7/.test(narrowed.head) && narrowed.invite === 1;
      f[L + "KeptByTabs"] = back.value === "lark" && backRows.length === 1;
      f[L + "ClearedByPlace"] = chosen.value === "" && chosenRows.length === 7;
      f[L + "None"] = nobody.length === 0 && empty.none === (pl ? "Żaden członek zespołu nie pasuje do tego wyszukiwania." : "No team member matches this search.") && empty.invite === 1;
      f[L + "Clean"] = errors.length === 0;
      seen[L] = { idle, narrowed, back, chosen, empty, n: [all.length, ada.length, backRows.length, chosenRows.length, nobody.length], errors };
    }
    check(Object.values(f).every((v) => v === true), "tp9 the bar searches the team's members, saying so: the words narrow the rows and the heading counts those shown, the words"
      + " are kept across the tab strip and cleared by choosing Team on the left, nothing found is one line, the add-a-person field stays; English and Polish", { f, seen });
  },
};

const PLANTS = [
  { mark: "tp-group", leg: "tp1", rel: "ui/app.js", line: "      const person = \"\";" },
  { mark: "tp-every-computer", leg: "tp2", rel: "ui/app.js", line: "      p.older = !!p.desks[0].older;" },
  { mark: "tp-filter-act", leg: "tp3", rel: "ui/app.js", line: "      S.tpFilter = v;" },
  { mark: "tp-escape", leg: "tp4", rel: "ui/app.js", line: "    if (false) { e.preventDefault(); tpToggle(key, true); }" },
  { mark: "tp-imp-not", leg: "tp5", rel: "ui/app.js", line: "      const st = u.waiting ? \"wait\" : u.landed ? \"in\" : \"\";" },
  { mark: "tp-tiers", leg: "tp6", rel: "ui/index.html", line: ".opart{display:grid;grid-template-rows:0fr;transition:grid-template-rows 180ms var(--m-ease)} /* the tier written out */" },
  { mark: "tp-stack", leg: "tp7", rel: "ui/index.html", line: "@media not all and (min-width:1px){" },
  { mark: "tp-one-cannot", leg: "tp8", rel: "ui/app.js", line: "  const TP_CANNOT = {};" },
];

async function main() {
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ["--hide-scrollbars", "--no-sandbox"] });
  try {
    for (const id of Object.keys(LEGS)) {
      if (ONLY && ONLY !== id) continue;
      try { await LEGS[id](browser); } catch (e) { check(false, id + " threw: " + String(e && e.message || e).slice(0, 300)); }
    }
  } finally { await browser.close(); }
  if (!ONLY) {
    const { copyPlants } = await import("./plant-copy.mjs");
    copyPlants({ root: ROOT, self: SELF, label: "team-page", onlyVar: "TEAM_PAGE_ONLY", plants: PLANTS, check, skip: (line) => { skipped++; process.stdout.write("  SKIP " + line + "\n"); }, timeout: 240000 });
  }
  process.stdout.write("#counts checks=" + checks + " skipped=" + skipped + " failed=" + fails + "\n");
  process.stdout.write("team-page: " + (checks - fails) + " of " + checks + " held" + (skipped ? ", " + skipped + " skipped" : "") + "\n");
  process.exit(fails ? 1 : 0);
}
main().catch((e) => { process.stderr.write(String(e && e.stack || e) + "\n"); process.exit(2); });
