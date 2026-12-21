/* ACCOUNT IS THE PERSON'S, AND EVERY ROW ON IT ANSWERS THE KEYS AND THE POINTER ALIKE, in headless Chrome on ui/index.html with
 * window.STUDIO stubbed (no Electron window); the licence's seats are the Administration page's (tests/administration-tab.mjs). The
 * licence, its people and its teams are invented.
 *
 *     node tests/account-admin-rows.mjs            ACCOUNT_ROWS_ONLY=<id> runs one check
 *
 * gate-kind: node
 *
 *   ar1 Account, an owner who leads a team: the person's card with its three cells (Seat, Last checked, Computers), Your team with the
 *       team, the seats it holds, Open the Team page and the licence's seats shared by every team, and Computers with its column heads,
 *       this computer on the tint with no Sign out of its own; no seat list, no Who may take a seat, no violet spine; English and Polish
 *   ar2 Account, a team leader the owner named: Your team says first that the owner assigns team leaders; English and Polish
 *   ar10 Account's rows: Your team's Enter and double click open the Team page and its list offers Copy the name and Open the Team page;
 *       a computer's list offers Sign out on another computer only and this computer has none
 *   ar13 the question that signs out another computer: its title in the bubble's own ink and as written, never the card headings' dim capitals,
 *       a long name with nowhere to break cut neither there nor in its row, which computer is meant said under the title, the row it asks about
 *       uncovered, and one form for the dates (today and yesterday with the time, else the day alone); light and dark, English and Polish
 *
 * WHAT IT CANNOT SEE: the real window and the real service's answers (tests/administration-tab.mjs and tests/sign-in.mjs hold those).
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";
import { dayWords } from "./date-words.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const HTML_FILE = path.join(ROOT, "ui", "index.html");
const ONLY = process.env.ACCOUNT_ROWS_ONLY || "";
const CHROME = [process.env.ETIUDA_CHROME, "C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  "/usr/bin/google-chrome", "/usr/bin/chromium", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].filter(Boolean).find((p) => fs.existsSync(p));

let checks = 0, fails = 0;
function check(ok, line, detail) {
  checks++;
  if (ok) process.stdout.write("  ok   " + line + "\n");
  else { fails++; process.stdout.write("  FAIL " + line + (detail ? ": " + JSON.stringify(detail).slice(0, 1600) : "") + "\n"); }
}
const W = (ms) => new Promise((r) => setTimeout(r, ms));

/* THE LICENCE: Olga owns it and leads Returns from this Studio; Ada leads Night shift; Cleo leads no team; Eve's seat was released; Finn is
   on no team. Every team lists all its people, so who is on no team is known. */
const P = (c) => c.repeat(32);
const OWNER = P("a0"), ADA = P("b1"), CLEO = P("b3"), EVE = P("b5"), FINN = P("b6");
const GRETA = P("11"), HALINA = P("12"), OSKAR = P("31");
const team = (i) => "t-" + (0xab00 + i).toString(16).padStart(16, "0");
const SEATS = [
  { person: OWNER, name: "Olga Nowak", address: "olga@example.test", proved: "2026-11-01", you: true, owner: true, leader: true, team: 1 },
  { person: ADA, name: "Ada Lark", address: "ada@example.test", proved: "2026-11-02", you: false, leader: true, team: 2 },
  { person: CLEO, name: "Cleo Ng", address: "cleo@example.test", proved: "2026-11-03", you: false, leader: true, team: 0 },
  { person: EVE, name: "Eve Pike", address: "eve@example.test", proved: null, you: false, leader: false, team: null },
  { person: FINN, name: "Finn Hart", address: "finn@example.test", proved: "2026-11-04", you: false, leader: false, team: null },
  { person: GRETA, name: "Greta Ilves", address: "greta@example.test", proved: "2026-11-05", you: false, leader: false, team: null },
  { person: HALINA, name: "Halina Jorda", address: "halina@example.test", proved: "2026-11-05", you: false, leader: false, team: null },
  { person: OSKAR, name: "Oskar Falk", address: "oskar@example.test", proved: "2026-11-09", you: false, leader: false, team: null },
];
const TEAMS = [
  { team: team(1), label: "Night shift", lead: ADA, size: 2, members: [{ person: GRETA, name: "Greta Ilves" }, { person: HALINA, name: "Halina Jorda" }] },
  { team: team(3), label: "Returns", lead: OWNER, size: 1, members: [{ person: OSKAR, name: "Oskar Falk" }] },
];
/* The teams this Studio holds: it leads Returns. */
const STUDIO_TEAMS = [{ id: team(3), name: "Returns", led: true, projects: [] }];
const DAY = 86400000;
const KEYS = [
  { key: "k".repeat(64), platform: "windows", signedIn: Date.UTC(2026, 10, 20, 10), seen: Date.now(), you: true },
  { key: "m".repeat(64), platform: "windows", signedIn: Date.UTC(2026, 11, 1, 10), seen: Date.UTC(2026, 11, 14, 17, 20), you: false },
  { key: "n".repeat(64), platform: "linux", signedIn: Date.UTC(2026, 11, 8, 10), seen: Date.now() - DAY, you: false },
];

async function boot(browser, o) {
  const page = await browser.newPage();
  await page.setViewport({ width: o.w || 1400, height: o.h || 900 });
  await page.emulateMediaFeatures([{ name: "prefers-color-scheme", value: o.dark ? "dark" : "light" }]);
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e).slice(0, 300)));
  const owner = o.owner !== false;
  const lic = { error: null, licence: { status: "active", org: "Harbour Ltd" }, by: "signin", provider: "microsoft", signIn: ["microsoft", "google"],
    signinOwner: owner, signinKept: true, checkedAt: Date.now(), orgDesks: false, orgDesksAsk: o.ask === true, accountName: owner ? "Olga Nowak" : "Ada Lark" };
  if (o.lic) Object.assign(lic, o.lic);
  const seats = Object.assign({ ok: true, seats: o.seats || SEATS, counts: { held: 7, of: 10 }, orgDesks: false, as: owner ? "owner" : "coadmin", coadmins: [], lapsed: [] }, o.admin || {});
  await page.evaluateOnNewDocument((lic, seats, teams, studioTeams, keys, named, pl) => {
    window.__asked = [];
    const no = () => {};
    const api = {
      host: async () => Object.assign({ version: "0.1.0", tour: { offered: true, taken: true, at: 0 }, signIn: ["microsoft", "google"] }, pl ? { lang: "pl" } : {}),
      projects: async () => ({ root: "C:/studio", projects: [], sample: "" }), teams: async () => ({ teams: studioTeams }),
      licence: async () => Object.assign({}, lic, window.__licNow || {}), licenceCheck: async () => lic,
      licenceSeats: async () => JSON.parse(JSON.stringify(seats)), licenceKeys: async () => ({ keys }),
      licenceTeam: async () => (named ? { team: named.team, desks: named.desks } : { error: "no" }),
      licenceSwitch: async (on) => { window.__switch = on; return Object.assign({}, lic, { orgDesks: on, orgDesksAsk: false }); },
      onLicenceChanged: no,
    };
    window.STUDIO = new Proxy(api, { get: (t, k) => (k in t ? (...a) => { window.__asked.push(k); return t[k](...a); } : typeof k !== "string" || k === "then" ? undefined
      : /^on[A-Z]/.test(k) ? no : async (...a) => { window.__asked.push(k + (a.length ? ":" + a.map(String).join(",") : "")); return { error: null }; }) });
  }, lic, seats, o.teams || TEAMS, o.studioTeams || STUDIO_TEAMS, KEYS, o.named || null, !!o.pl);
  await page.goto("file:///" + HTML_FILE.replace(/\\/g, "/"), { waitUntil: "load" });
  await page.waitForFunction(() => !document.querySelector(".e-launch-veil"), { timeout: 10000 }).catch(() => {});
  await page.evaluate(() => { document.body.classList.remove("e-launch", "e-launch-out"); });
  await page.waitForFunction(() => !!document.querySelector('#tabs [data-act="to-projects"]'), { timeout: 8000 }).catch(() => {});
  await W(200);
  return { page, errors };
}
/* Account, by the account button and its Account settings. */
async function toAccount(page) {
  await page.evaluate(() => { const b = document.querySelector("#btnAcct"); if (b) b.click(); });
  await page.waitForFunction(() => !!document.querySelector('[data-act="acct-open"]'), { timeout: 5000 }).catch(() => {});
  await page.evaluate(() => { const b = document.querySelector('[data-act="acct-open"]'); if (b) b.click(); });
  await page.waitForFunction(() => !!document.querySelector("#sxPage [data-acct-cells]"), { timeout: 5000 }).catch(() => {});
  await W(150);
}
const text = (page, sel) => page.evaluate((sel) => { const e = document.querySelector(sel); return e ? e.textContent.replace(/\s+/g, " ").trim() : null; }, sel);
/* The object menu as it stands: each row's words, a line as "-". */
const menuNow = (page) => page.evaluate(() => { const m = document.querySelector("#ctxMenu"); return m && !m.hidden
  ? Array.from(m.children).map((c) => (c.tagName === "HR" ? "-" : c.querySelector("span:not(.ic)") ? c.querySelector("span:not(.ic)").textContent : c.textContent)) : null; });
const shut = (page) => page.keyboard.press("Escape").then(() => W(80));
async function rightClick(page, sel) {
  const r = await page.evaluate((sel) => { const e = document.querySelector(sel); if (!e) return null; e.scrollIntoView({ block: "center" }); const b = e.getBoundingClientRect(); return { x: b.left + 20, y: b.top + b.height / 2 }; }, sel);
  if (!r) return null;
  await page.mouse.click(r.x, r.y, { button: "right" });
  await W(150);
  return menuNow(page);
}
async function dbl(page, sel) {
  const r = await page.evaluate((sel) => { const e = document.querySelector(sel); if (!e) return null; e.scrollIntoView({ block: "center" }); const b = e.getBoundingClientRect(); return { x: b.left + 12, y: b.top + b.height / 2 }; }, sel);
  if (!r) return false;
  await page.mouse.click(r.x, r.y, { count: 2, delay: 30 });
  await W(250);
  return true;
}
const focusedKey = (page) => page.evaluate(() => { const a = document.activeElement; return a ? a.getAttribute("data-seat") || a.getAttribute("data-team") || a.getAttribute("data-key-row") || a.getAttribute("data-acct-team-row") || a.tagName : null; });
/* What the shell was asked that removes, releases or signs out. */
const harmful = (page) => page.evaluate(() => window.__asked.filter((k) => /^licence(SeatFree|PersonRemove|PersonSignout|KeyEnd|CoadminRemove|CoadminWithdraw|SignOut|Transfer)\b/.test(k)));

const LEGS = {
  async ar1(browser) {
    const out = {};
    for (const pl of [false, true]) {
      const { page, errors } = await boot(browser, { pl });
      await toAccount(page);
      out[pl ? "pl" : "en"] = await page.evaluate(() => {
        const t = (e) => (e ? e.textContent.replace(/\s+/g, " ").trim() : "");
        const cards = Array.from(document.querySelectorAll("#sxPage .sx-card"));
        const cells = Array.from(document.querySelectorAll("#sxPage [data-acct-cells] > div")).map((d) => t(d.querySelector("small")));
        const comps = Array.from(document.querySelectorAll("#sxPage [data-acct-computers] [data-key-row]"));
        return { cards: cards.length, cells, cellComputers: t(document.querySelector('#sxPage [data-acct-cells] [data-row="computers"] span')),
          team: t(document.querySelector("#sxPage [data-acct-team]")), teamRow: t(document.querySelector("#sxPage [data-acct-teams] .yt")),
          foot: t(document.querySelector("#sxPage [data-acct-team-foot]")), compHead: t(document.querySelector("#sxPage [data-computers]")),
          heads: Array.from(document.querySelectorAll("#sxPage .ac-g.th span")).map(t).filter(Boolean),
          comps: comps.length, mine: comps.filter((r) => r.classList.contains("ac-me")).map((r) => ({ text: t(r), btn: !!r.querySelector("button") })),
          others: comps.filter((r) => !r.classList.contains("ac-me")).map((r) => t(r.querySelector("button"))),
          gone: !document.querySelector('#sxPage [data-lead-seats], #sxPage [data-org-desks], #sxPage .si-ask, #sxPage [data-act="lic-seat-free"], #sxPage [data-act="switch-ask"]'),
          spine: Array.from(document.querySelectorAll("#sxPage .sx-card")).some((c) => getComputedStyle(c).borderLeftWidth === "3px") };
      });
      out[(pl ? "pl" : "en") + "Errors"] = errors;
      await page.close();
    }
    const e = out.en, p = out.pl;
    const f = {
      enCards: e.cards === 3 && e.cells.join("|") === "Seat|Last checked|Computers with Studio" && e.cellComputers === "3 of 3",
      enTeam: /^Your team$/i.test(e.team) && /Returns/.test(e.teamRow) && /Seats held: 1/.test(e.teamRow) && /Open the Team page/.test(e.teamRow)
        && e.foot === "All teams share the licence's seats: 7 of 10 in use.",
      enComputers: /Computers with Studio/.test(e.compHead) && /Where this account is signed in to Etiuda Studio\./.test(e.compHead) && e.heads.join("|") === "Computer|Signed in|Last used"
        && e.comps === 3 && e.mine.length === 1 && /This computer/.test(e.mine[0].text) && !e.mine[0].btn && e.others.join("|") === "Sign out|Sign out",
      enGone: e.gone && !e.spine,
      plCards: p.cards === 3 && p.cells.join("|") === "Miejsce|Ostatnie sprawdzenie|Komputery ze Studiem",
      plTeam: /Zespół/i.test(p.team) && /Zajęte miejsca: 1/.test(p.teamRow) && /Otwórz stronę Zespół/.test(p.teamRow)
        && p.foot.replace(/\u00a0/g, " ") === "Wszystkie zespoły korzystają ze wspólnych miejsc licencji: zajęte 7 z 10.",
      plComputers: /Komputery ze Studiem/.test(p.compHead) && /Komputery, na których to konto jest zalogowane w Etiudzie Studio\./.test(p.compHead) && p.heads.join("|") === "Komputer|Zalogowano|Ostatnio używany" && /Ten komputer/.test(p.mine[0] && p.mine[0].text)
        && p.others.join("|") === "Wyloguj|Wyloguj",
      clean: out.enErrors.length === 0 && out.plErrors.length === 0,
    };
    check(Object.values(f).every(Boolean), "ar1 Account for an owner who leads a team: the person's three cells, Your team, Computers with this computer's own row, and none of the licence's seats; English and Polish", { f, out });
  },
  async ar2(browser) {
    const out = {};
    for (const pl of [false, true]) {
      const { page, errors } = await boot(browser, { pl, owner: false, studioTeams: [{ id: team(1), name: "Night shift", led: true, projects: [] }], named: { team: 5, desks: { held: 14, of: 20 } } });
      await toAccount(page);
      out[pl ? "pl" : "en"] = { row: await text(page, "#sxPage [data-acct-teams] .yt"), foot: await text(page, "#sxPage [data-acct-team-foot]"), errors };
      await page.close();
    }
    const f = { en: /Night shift/.test(out.en.row) && /Seats held: 5/.test(out.en.row)
        && out.en.foot === "The licence's owner assigns team leaders. All teams share the licence's seats: 14 of 20 in use.",
      pl: /Zajęte miejsca: 5/.test(out.pl.row) && String(out.pl.foot).replace(/\u00a0/g, " ") === "Liderów zespołów wyznacza właściciel licencji. Wszystkie zespoły korzystają ze wspólnych miejsc licencji: zajęte 14 z 20.",
      clean: out.en.errors.length === 0 && out.pl.errors.length === 0 };
    check(Object.values(f).every(Boolean), "ar2 a team leader the owner named reads first that the owner assigns team leaders; English and Polish", { f, out });
  },
  async ar10(browser) {
    const { page, errors } = await boot(browser, {});
    await toAccount(page);
    const out = {};
    out.team = await rightClick(page, "#sxPage [data-acct-teams] .yt");
    await shut(page);
    out.mine = await rightClick(page, "#sxPage [data-key-row][data-key-you]");
    await shut(page);
    out.other = await rightClick(page, '#sxPage [data-key-row="' + "m".repeat(64) + '"]');
    await shut(page);
    out.stops = await page.evaluate(() => Array.from(document.querySelectorAll("#sxPage [data-acct-computers] [data-key-row]")).filter((r) => r.tabIndex === 0).length);
    await page.evaluate(() => document.querySelector("#sxPage [data-acct-computers] [data-key-row]").focus());
    await page.keyboard.press("ArrowDown"); await W(60);
    out.walked = await focusedKey(page);
    await page.keyboard.press("Enter"); await W(100);
    await dbl(page, '#sxPage [data-key-row="' + "n".repeat(64) + '"]');
    out.harm = await harmful(page);
    out.before = await page.evaluate(() => window.__asked.filter((k) => k === "projects").length);
    await dbl(page, "#sxPage [data-acct-teams] .yt");
    await W(300);
    out.opened = await page.evaluate(() => ({ sx: !!document.querySelector("#sxPage"), projects: window.__asked.filter((k) => k === "projects").length }));
    await page.close();
    const f = { team: JSON.stringify(out.team) === JSON.stringify(["Open the Team page", "-", "Copy the name"]), mine: out.mine === null,
      other: JSON.stringify(out.other) === JSON.stringify(["Sign out"]), walk: out.stops === 1 && out.walked === "m".repeat(64), quiet: out.harm.length === 0,
      open: !out.opened.sx && out.opened.projects > out.before, clean: errors.length === 0 };
    check(Object.values(f).every(Boolean), "ar10 Account's rows: Your team opens the Team page on a double click and lists Copy the name and Open the Team page; a computer lists Sign out on another computer only, and nothing signs out by a double click or Enter", { f, out, errors });
  },
  async ar13(browser) {
    const out = {};
    for (const [pl, dark] of [[false, false], [true, true]]) {
      const { page, errors } = await boot(browser, { pl, dark });
      await toAccount(page);
      const days = await page.evaluate(() => Array.from(document.querySelectorAll("#sxPage [data-key-row]")).map((r) => Array.from(r.querySelectorAll(".d")).map((d) => d.textContent).join("|")));
      await page.evaluate((k) => document.querySelector('#sxPage [data-act="key-end"][data-v="' + k + '"]').click(), "m".repeat(64));
      await page.waitForFunction(() => { const b = document.querySelector("#keyEndBub"); return b && b.dataset.side !== "none"; }, { timeout: 5000 }).catch(() => {});
      out[pl ? "pl" : "en"] = await page.evaluate(() => {
        const bub = document.querySelector("#keyEndBub"), h = bub.querySelector("h3"), b = document.querySelector("#sxPage [data-key-you] b"), s = getComputedStyle(h);
        const a = bub.getBoundingClientRect(), row = document.querySelector('#sxPage [data-key-row="' + "m".repeat(64) + '"]').getBoundingClientRect();
        const clear = a.top >= row.bottom || a.bottom <= row.top, said = (h.textContent + "|" + (bub.querySelector("[data-key-which]") || {}).textContent).replace(/\u00a0/g, " ");
        const theme = document.documentElement.dataset.theme, ink = s.color === getComputedStyle(bub.querySelector(".vb-out")).color, caps = s.textTransform;
        b.textContent = "W".repeat(60); h.textContent = "W".repeat(60);
        const held = (e, box) => e.getBoundingClientRect().right <= box.getBoundingClientRect().right && e.scrollWidth <= e.clientWidth;
        return { theme, ink, caps, clear, said, title: held(h, bub), row: b.getBoundingClientRect().right <= b.parentElement.getBoundingClientRect().right + 1 };
      });
      Object.assign(out[pl ? "pl" : "en"], { errors: errors.length, days });
      await page.close();
    }
    const YDAY = new Date(Date.now() - DAY), two = (n) => String(n).padStart(2, "0"), dayOf = (ms) => { const d = new Date(ms); return d.getFullYear() + "-" + two(d.getMonth() + 1) + "-" + two(d.getDate()); };
    const yAt = two(YDAY.getHours()) + ":" + two(YDAY.getMinutes());
    const wd = (ms, pl) => dayWords(dayOf(ms), pl), nbs = (v) => String(v).replace(/\u00a0/g, " ");
    const dates = (x0, pl) => { const x = { days: x0.days.map(nbs) }; return x.days[0].indexOf(wd(KEYS[0].signedIn, pl) + "|" + wd(Date.now(), pl) + ", ") === 0 && /\d\d:\d\d$/.test(x.days[0]) && x.days[1] === wd(KEYS[1].signedIn, pl) + "|" + wd(KEYS[1].seen, pl)
      && x.days[2].indexOf(wd(KEYS[2].signedIn, pl) + "|" + wd(YDAY.getTime(), pl) + ", ") === 0 && /\d\d:\d\d$/.test(x.days[2]) && x.days[2].slice(-5, -3) === yAt.slice(0, 2); };
    const said = nbs(out.en.said) === "Sign out this computer?|Windows, signed in " + wd(KEYS[1].signedIn, false) + ", last used " + wd(KEYS[1].seen, false)
      && nbs(out.pl.said) === "Wylogować ten komputer?|Windows, zalogowano " + wd(KEYS[1].signedIn, true) + ", ostatnio używany " + wd(KEYS[1].seen, true);
    const good = (x, theme) => x.theme === theme && x.ink && x.caps === "none" && x.title && x.row && x.clear && !x.errors;
    check(good(out.en, "light") && good(out.pl, "dark") && said && dates(out.en, false) && dates(out.pl, true),
      "ar13 the question that signs out another computer: its title in the bubble's ink and as written, which computer under it, its row uncovered, a long unbroken name cut neither there nor in its row, and the dates in one form; light and dark, English and Polish", out);
  },
};

(async () => {
  if (!CHROME) { console.log("account-admin-rows: no Chrome found, nothing checked"); process.exit(1); }
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ["--no-sandbox", "--allow-file-access-from-files"] });
  try {
    for (const [id, leg] of Object.entries(LEGS)) {
      if (ONLY && ONLY !== id) continue;
      try { await leg(browser); } catch (e) { check(false, id + " threw", String(e && e.stack || e).slice(0, 600)); }
    }
  } finally { await browser.close(); }
  console.log("account-admin-rows: " + checks + " checks, " + fails + " failed");
  process.exit(fails ? 1 : 0);
})();
