/* ACCOUNT IS THE PERSON'S, THE LICENCE'S SEATS ARE ADMINISTRATION'S, AND EVERY ROW ON BOTH ANSWERS THE KEYS AND THE POINTER ALIKE, in
 * headless Chrome on ui/index.html with window.STUDIO stubbed (no Electron window). The licence, its people and its teams are invented.
 *
 *     node tests/account-admin-rows.mjs            ACCOUNT_ROWS_ONLY=<id> runs one check
 *
 * gate-kind: node
 *
 *   ar1 Account, an owner who leads a team: the person's card with its three cells (Seat, Last checked, Computers), Your team with the
 *       team, the seats it holds, Open the Team page and the licence's seats shared by every team, and Computers with its column heads,
 *       this computer on the tint with no Sign out of its own; no seat list, no Who may take a seat, no violet spine; English and Polish
 *   ar2 Account, a team leader the owner named: Your team says first that the owner assigns team leaders; English and Polish
 *   ar3 Administration's heading counts team members; the licence's card holds the seats over the count, Show everyone with a seat and Who may take a seat, a press
 *       acting at once; while the question waits the block is tinted with a dot and Keep this choice, its chip is first under Needs a
 *       decision, the dot is on the tab, on the Menu's button and on its Administration line, and not on the account button; a co-administrator is not offered the choice; English and Polish
 *   ar4 Everyone with a seat: the organisation's name as the way back, Seats and its count, the four columns, the owner, the team leaders,
 *       the people on no team, everyone else, and released seats last and dimmed, this account marked; Escape goes back; English and Polish
 *   ar5 at hundreds of seats: a hundred rows, the foot saying how many are shown, the next hundred as the scroll nears the end and as the
 *       keys walk past the last row loaded; End goes to the last row loaded
 *   ar6 a chosen row's acts: Release seat, Sign out everywhere and Remove from licence by their rules, never Release on the owner's own
 *       row; Release asks first in the tab's bubble and Confirm frees the seat once; Release joins the search's results; English and Polish
 *   ar7 the keys on a list: one Tab stop, Up, Down, Home and End walk and choose; Enter goes to the person's team on the drawing, rung,
 *       and does nothing for someone on no team; Delete does nothing
 *   ar8 the right-click list: the copies, a line, Show the team, Release seat, Sign out everywhere, a line, Remove from licence; the own
 *       row the copies and Show the team; the Menu key and Shift+F10 open the same list under the row; English and Polish
 *   ar9 a double click: on a seat row goes to the drawing; no double click and no Enter on any row of either page releases, removes or
 *       signs out; where one click opens a bubble, the second press of a double click reaches neither the bubble nor its Confirm
 *   ar10 Account's rows: Your team's Enter and double click open the Team page and its list offers Copy the name and Open the Team page;
 *       a computer's list offers Sign out on another computer only and this computer has none
 *   ar11 the drawing: the licence's card and the teams each one Tab stop, Right from the card to the teams and Left back, Up and Down
 *       through the teams, Right into a team's people; Enter on a team opens its bubble; a team's list offers Copy the name and Change
 *       team leader, and Open the Team page where this Studio leads it
 *   ar12 everyone with a seat: the columns stand still, the header's and every row's at one x, with no row chosen and with one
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
/* Many seats: the owner and `n` people on Night shift. */
function manySeats(n) {
  const out = [SEATS[0]];
  for (let i = 0; i < n; i++) out.push({ person: (i + 0x1000).toString(16).padStart(4, "0").repeat(16), name: "Person " + String(i).padStart(4, "0"),
    address: "p" + i + "@example.test", proved: "2026-11-10", you: false, leader: false, team: null });
  return out;
}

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
    window.__frees = [];
    const no = () => {};
    const api = {
      host: async () => Object.assign({ version: "0.1.0", tour: { offered: true, taken: true, at: 0 }, signIn: ["microsoft", "google"] }, pl ? { lang: "pl" } : {}),
      projects: async () => ({ root: "C:/studio", projects: [], sample: "" }), teams: async () => ({ teams: studioTeams }),
      licence: async () => Object.assign({}, lic, window.__licNow || {}), licenceCheck: async () => lic,
      licenceSeats: async () => JSON.parse(JSON.stringify(seats)), licenceKeys: async () => ({ keys }),
      licenceTeam: async () => (named ? { team: named.team, desks: named.desks } : { error: "no" }),
      licenceTeams: async () => ({ teams: JSON.parse(JSON.stringify(teams)), more: false }),
      licenceSeatFind: async (q) => { const t = String(q).toLowerCase(); return { people: seats.seats.filter((x) => (x.name + " " + x.address).toLowerCase().indexOf(t) >= 0).slice(0, 10)
        .map((x) => ({ person: x.person, name: x.name, address: x.address, team: null, leader: x.leader, coadmin: false, owner: !!x.owner, you: !!x.you })), more: false }; },
      licenceSeatFree: async (p) => { window.__frees.push(p); return JSON.parse(JSON.stringify(seats)); },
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
async function toAdmin(page) {
  /* Administration opens from the Menu (finding 11 of 16 December), its tab pressed where it is already open. */
  await page.evaluate(() => { const a = document.querySelector('#tabs [data-act="to-admin"]'); if (a) { a.click(); return; }
    document.querySelector("#btnMenu").click(); const m = document.querySelector('#menuList [data-act="to-admin"]'); if (m) m.click(); });
  await page.waitForFunction(() => document.querySelectorAll("#main .team-card, #main .ax-tile").length > 0, { timeout: 8000 }).catch(() => {});
  await W(250);
}
async function toSeats(page) {
  await toAdmin(page);
  await page.evaluate(() => { const b = document.querySelector('[data-act="adm-seats-open"]'); if (b) b.click(); });
  await page.waitForFunction(() => !!document.querySelector("#admSeatRows .sg"), { timeout: 5000 }).catch(() => {});
  await W(100);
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
  async ar3(browser) {
    const look = (page) => page.evaluate(() => {
      const t = (e) => (e ? e.textContent.replace(/\s+/g, " ").trim().replace(/\u00a0/g, " ") : "");
      const who = document.querySelector("#admWho");
      return { lede: t(document.querySelector("#main .adm-head .lede")), show: t(document.querySelector('#admRoot [data-act="adm-seats-open"]')),
        who: t(who), ask: !!(who && who.classList.contains("ask")), dot: !!(who && who.querySelector(".adm-d8")), keep: t(document.querySelector('#admWho [data-act="switch-ask"]')),
        radios: Array.from(document.querySelectorAll('#admWho [role="radio"]')).map((r) => r.getAttribute("aria-checked") + ":" + t(r)),
        chips: Array.from(document.querySelectorAll("#main [data-adm-needs] .gapchip")).map(t),
        tabDot: !!document.querySelector('[data-act="to-admin"] [data-adm-tab-dot]'), btnDot: !!(document.querySelector("#btnAcct") && document.querySelector("#btnAcct").classList.contains("si-ask-dot")),
        whoInView: !!who && (() => { const r = who.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; })() };
    });
    /* The Menu's button and its Administration line carry the same dot while the choice waits. */
    const menuDots = (page) => page.evaluate(() => { const b = document.querySelector("#btnMenu"), btn = !!b && b.classList.contains("adm-ask-dot")
      && getComputedStyle(b, "::after").content !== "none";
      b.click(); const row = !!document.querySelector('#menuList [data-act="to-admin"] [data-adm-tab-dot]'); b.click(); return { btn, row }; });
    const out = {};
    for (const pl of [false, true]) {
      const k = pl ? "pl" : "en";
      let b = await boot(browser, { pl });
      await toAdmin(b.page);
      out[k] = await look(b.page);
      out[k + "Menu"] = await menuDots(b.page);
      await b.page.evaluate(() => document.querySelector('#admWho [role="radio"][data-v="on"]').click());
      await W(200);
      out[k + "Pressed"] = await b.page.evaluate(() => window.__switch);
      out[k + "Errors"] = b.errors;
      await b.page.close();
      b = await boot(browser, { pl, ask: true, h: 520 });
      await toAdmin(b.page);
      out[k + "Ask"] = await look(b.page);
      out[k + "AskMenu"] = await menuDots(b.page);
      await b.page.evaluate(() => document.querySelector('[data-act="adm-who-show"]').click());
      await W(200);
      out[k + "AskShown"] = (await look(b.page)).whoInView;
      out[k + "AskErrors"] = b.errors;
      await b.page.close();
    }
    const co = await boot(browser, { owner: false, lic: { administers: [{ licence: "L1", name: "Harbour Ltd", role: "coadmin", held: 7, of: 10 }], adminLicence: "L1" } });
    await toAdmin(co.page);
    out.co = await look(co.page);
    await co.page.close();
    /* Above the count bought, the licence's card says so. */
    const ov = await boot(browser, { admin: { counts: { held: 11, of: 10 } } });
    await toAdmin(ov.page);
    out.over = await text(ov.page, "#admRoot [data-adm-seats-over]");
    await ov.page.close();
    const e = out.en, p = out.pl, ea = out.enAsk, pa = out.plAsk;
    const f = {
      enHead: /^team members: \d+ · teams: 2$/.test(e.lede) && e.show === "Show everyone with a seat",
      enWho: /^Who may take a seat/.test(e.who) && e.radios.join("|") === "true:People a team leader adds|false:Anyone who signs in" && /Changing this keeps everyone already seated\./.test(e.who)
        && !e.ask && !e.keep && out.enPressed === true && !e.tabDot && e.chips.indexOf("Who may take a seat") < 0,
      enAsk: ea.ask && ea.dot && /The licence has arrived, so this waits for one answer\. It can be changed here at any time\./.test(ea.who) && ea.keep === "Keep this choice"
        && ea.chips[0] === "Who may take a seat" && ea.tabDot && !ea.btnDot && out.enAskShown,
      plHead: /^członkowie zespołów: \d+ · zespoły: 2$/.test(p.lede) && p.show === "Pokaż wszystkie osoby z miejscem",
      plWho: /^Kto może zająć miejsce/.test(p.who) && p.radios.join("|") === "true:Osoby dodane przez lidera|false:Każdy, kto się zaloguje",
      plAsk: /Licencja już działa, więc to czeka na jedną odpowiedź\. Można ją tu zmienić w każdej chwili\./.test(pa.who) && pa.keep === "Zachowaj ten wybór" && pa.chips[0] === "Kto może zająć miejsce",
      menuDot: ["en", "pl"].every((k) => !out[k + "Menu"].btn && !out[k + "Menu"].row && out[k + "AskMenu"].btn && out[k + "AskMenu"].row),
      coadmin: out.co.who === "" && out.co.show === "Show everyone with a seat",
      over: /^More seats are in use than the licence holds\./.test(out.over || ""),
      clean: [out.enErrors, out.plErrors, out.enAskErrors, out.plAskErrors].every((x) => x.length === 0),
    };
    check(Object.values(f).every(Boolean), "ar3 Administration counts team members, and the licence's card holds Show everyone with a seat and Who may take a seat, tinted with its dot while it waits, its chip first and the dot on the tab, on the Menu's button and on its Administration line; English and Polish", { f, out });
  },
  async ar4(browser) {
    const out = {};
    for (const pl of [false, true]) {
      const { page, errors } = await boot(browser, { pl });
      await toSeats(page);
      out[pl ? "pl" : "en"] = await page.evaluate(() => {
        const t = (e) => (e ? e.textContent.replace(/\s+/g, " ").trim().replace(/\u00a0/g, " ") : "");
        const rows = Array.from(document.querySelectorAll("#admSeatRows .sg[data-seat]"));
        return { back: t(document.querySelector("[data-adm-seats-back]")), h: t(document.querySelector("#main .adm-head h2")), count: t(document.querySelector("[data-adm-seats-count]")),
          heads: Array.from(document.querySelectorAll("#main .sg.th span")).map(t).filter(Boolean), names: rows.map((r) => t(r.querySelector("b"))),
          teams: rows.map((r) => t(r.querySelector("[data-seat-team]"))), own: t(rows[0] && rows[0].querySelector(".ac-ok")),
          eve: (() => { const r = rows.find((x) => /Eve Pike/.test(t(x))); return r ? { gone: r.classList.contains("gone"), text: t(r) } : null; })(),
          placeholder: (document.querySelector("#chrome #q") || {}).placeholder || "" };
      });
      await page.keyboard.press("Escape");
      await W(200);
      out[(pl ? "pl" : "en") + "Back"] = await page.evaluate(() => !document.querySelector("#admSeatRows") && !!document.querySelector("#admOrg"));
      out[(pl ? "pl" : "en") + "Errors"] = errors;
      await page.close();
    }
    const e = out.en, p = out.pl;
    const f = {
      enHead: /Harbour Ltd/.test(e.back) && e.h === "Seats" && e.count === "7 of 10 in use" && e.heads.join("|") === "Name|Email address|Team|Signed in" && e.placeholder === "Search people with a seat",
      enOrder: e.names.join("|") === "Olga Nowak|Ada Lark|Cleo Ng|Finn Hart|Greta Ilves|Halina Jorda|Oskar Falk|Eve Pike",
      enTeams: e.teams.join("|") === "Owner · Returns|Night shift · team leader|Leads no team|On no team|Night shift · team member|Night shift · team member|Returns · team member|On no team",
      enMarks: e.own === "This account" && e.eve && e.eve.gone && /released/.test(e.eve.text), enBack: out.enBack,
      plHead: p.h === "Miejsca" && p.count === "W użyciu: 7 z 10" && p.heads.join("|") === "Imię i nazwisko|Adres e-mail|Zespół|Zalogowano" && p.placeholder === "Szukaj osób z miejscem",
      plMarks: p.own === "To konto" && /Poza zespołami/.test(p.teams.join("|")) && /Właściciel · Returns/.test(p.teams[0]), plBack: out.plBack,
      clean: out.enErrors.length === 0 && out.plErrors.length === 0,
    };
    check(Object.values(f).every(Boolean), "ar4 everyone with a seat: the way back, Seats and its count, the four columns in the designer's order, on no team said, released seats last and dimmed, this account marked, Escape back; English and Polish", { f, out });
  },
  async ar5(browser) {
    const { page, errors } = await boot(browser, { seats: manySeats(249), h: 700 });
    await toSeats(page);
    const count = () => page.evaluate(() => document.querySelectorAll("#admSeatRows .sg[data-seat]").length);
    const out = { first: await count(), foot: await text(page, "#admSeatFoot") };
    await page.evaluate(() => { const m = document.querySelector("#main"); m.scrollTop = m.scrollHeight; });
    await W(250);
    out.scrolled = await count();
    out.footScrolled = await text(page, "#admSeatFoot");
    await page.evaluate(() => document.querySelector("#admSeatRows .sg[data-seat]").focus());
    await page.keyboard.press("End");
    await W(80);
    out.endAt = await page.evaluate(() => { const rows = Array.from(document.querySelectorAll("#admSeatRows .sg[data-seat]")); return rows.indexOf(document.activeElement); });
    await page.keyboard.press("ArrowDown");
    await W(200);
    out.walked = await count();
    out.walkAt = await page.evaluate(() => { const rows = Array.from(document.querySelectorAll("#admSeatRows .sg[data-seat]")); return rows.indexOf(document.activeElement); });
    out.footAll = await text(page, "#admSeatFoot");
    await page.close();
    const pl = await boot(browser, { seats: manySeats(149), pl: true });
    await toSeats(pl.page);
    out.pl = await text(pl.page, "#admSeatFoot");
    await pl.page.close();
    const f = { first: out.first === 100 && out.foot === "Shown: 100 of 250", scroll: out.scrolled === 200 && out.footScrolled === "Shown: 200 of 250",
      end: out.endAt === 199, walk: out.walked === 250 && out.walkAt === 200 && out.footAll === "", pl: out.pl === "Pokazano: 100 z 150", clean: errors.length === 0 };
    check(Object.values(f).every(Boolean), "ar5 at hundreds of seats: a hundred rows and Shown of every row (Polish too), the next hundred on the scroll near the end and on walking past the last; End goes to the last loaded", { f, out, errors });
  },
  async ar6(browser) {
    const out = {};
    for (const pl of [false, true]) {
      const k = pl ? "pl" : "en";
      const { page, errors } = await boot(browser, { pl });
      await toSeats(page);
      const acts = (p) => page.evaluate((p) => { const r = document.querySelector('#admSeatRows .sg[data-seat="' + p + '"]'); r.click(); return Array.from(document.querySelectorAll('#admSeatRows .sg[data-seat="' + p + '"] .adm-acts button')).map((b) => b.textContent.trim()); }, p);
      out[k] = { ada: await acts(ADA), own: await acts(OWNER), eve: await acts(EVE) };
      await acts(ADA);
      await page.evaluate(() => document.querySelector('#admSeatRows .sg.on [data-v="release"]').click());
      await page.waitForFunction(() => !!document.querySelector('#admActBub[data-adm-act="release"]'), { timeout: 3000 }).catch(() => {});
      out[k].bub = await page.evaluate(() => { const b = document.querySelector("#admActBub"); return b ? Array.from(b.querySelectorAll("h3, .vb-out, .tour-actions button")).map((x) => x.textContent.replace(/\s+/g, " ").replace(/\u00a0/g, " ").trim()) : null; });
      await page.evaluate(() => document.querySelector('#admActBub [data-act="adm-act-go"]').click());
      await W(300);
      out[k].frees = await page.evaluate(() => window.__frees.slice());
      out[k].errors = errors;
      await page.close();
    }
    /* The search's results on the drawing offer Release seat too. */
    const s = await boot(browser, {});
    await toAdmin(s.page);
    await s.page.type("#chrome #q", "Finn");
    await s.page.waitForFunction(() => !!document.querySelector("#main .adm-found li"), { timeout: 3000 }).catch(() => {});
    await s.page.evaluate(() => document.querySelector("#main .adm-found li").click());
    await W(100);
    out.found = await s.page.evaluate(() => Array.from(document.querySelectorAll("#main .adm-found li.on .adm-acts button")).map((b) => b.textContent.trim()));
    await s.page.close();
    const e = out.en, p = out.pl;
    const f = {
      enActs: e.ada.join("|") === "Release seat|Sign out everywhere|Remove from licence" && e.own.length === 0 && e.eve.indexOf("Release seat") < 0,
      enBub: JSON.stringify(e.bub) === JSON.stringify(["Release Ada Lark's seat", "The seat is free at once, and Etiuda signs this person out at its next check. Their catalogs and teams stay where they are, and without a seat the synced copy of their work is kept for about 90 days.",
        "Signing in takes a seat again, while one is free. To keep this person out, use Remove from licence.", "Cancel", "Confirm"]) && e.frees.join() === ADA,
      plActs: p.ada.join("|") === "Zwolnij miejsce|Wyloguj wszędzie|Usuń z licencji",
      plBub: JSON.stringify(p.bub) === JSON.stringify(["Zwolnienie miejsca: Ada Lark", "Miejsce jest wolne od razu, a Etiuda wyloguje tę osobę przy następnym sprawdzeniu. Jej katalogi i zespoły zostają na miejscu, a bez miejsca w licencji zsynchronizowana kopia jej pracy jest przechowywana przez około 90 dni.",
        "Ponowne zalogowanie znów zajmuje miejsce, o ile jakieś jest wolne. Aby zablokować dostęp, należy usunąć tę osobę z licencji.", "Anuluj", "Potwierdź"]) && p.frees.join() === ADA,
      found: out.found[0] === "Release seat",
      clean: e.errors.length === 0 && p.errors.length === 0,
    };
    check(Object.values(f).every(Boolean), "ar6 a chosen row's acts by their rules, Release seat asking first in the tab's bubble and freeing the seat once on Confirm, and joining the search's results; English and Polish", { f, out });
  },
  async ar7(browser) {
    const { page, errors } = await boot(browser, {});
    await toSeats(page);
    const out = {};
    out.stops = await page.evaluate(() => Array.from(document.querySelectorAll("#admSeatRows .sg[data-seat]")).filter((r) => r.tabIndex === 0).length);
    await page.evaluate(() => document.querySelector("#admSeatRows .sg[data-seat]").focus());
    await page.keyboard.press("ArrowDown");
    await W(80);
    out.down = await focusedKey(page);
    out.chosen = await page.evaluate(() => (document.querySelector("#admSeatRows .sg.on") || {}).getAttribute && document.querySelector("#admSeatRows .sg.on").getAttribute("data-seat"));
    out.stops2 = await page.evaluate(() => Array.from(document.querySelectorAll("#admSeatRows .sg[data-seat]")).filter((r) => r.tabIndex === 0).length);
    await page.keyboard.press("End");
    await W(80);
    out.end = await focusedKey(page);
    await page.keyboard.press("Home");
    await W(80);
    out.home = await focusedKey(page);
    await page.keyboard.press("Delete");
    await W(80);
    out.afterDelete = await harmful(page);
    /* Finn is on no team: Enter shows nothing. Ada's Enter goes to her team on the drawing. */
    await page.evaluate((p) => document.querySelector('#admSeatRows .sg[data-seat="' + p + '"]').focus(), FINN);
    await page.keyboard.press("Enter");
    await W(150);
    out.finnStays = await page.evaluate(() => !!document.querySelector("#admSeatRows"));
    await page.evaluate((p) => document.querySelector('#admSeatRows .sg[data-seat="' + p + '"]').focus(), ADA);
    await page.keyboard.press("Enter");
    await W(300);
    out.drawn = await page.evaluate(() => ({ seats: !!document.querySelector("#admSeatRows"), ring: (document.querySelector("#main .ax-ringed") || { getAttribute: () => null }).getAttribute("data-team"),
      focus: document.activeElement && document.activeElement.getAttribute("data-team") }));
    out.harm = await harmful(page);
    await page.close();
    const f = { one: out.stops === 1 && out.stops2 === 1, walk: out.down === ADA && out.chosen === ADA, ends: out.end === EVE && out.home === OWNER,
      enter: out.finnStays && !out.drawn.seats && out.drawn.ring === team(1) && out.drawn.focus === team(1), quiet: out.afterDelete.length === 0 && out.harm.length === 0, clean: errors.length === 0 };
    check(Object.values(f).every(Boolean), "ar7 one Tab stop, the arrows, Home and End walk and choose, Enter goes to the person's team rung on the drawing and does nothing for someone on no team, and Delete does nothing", { f, out, errors });
  },
  async ar8(browser) {
    const out = {};
    for (const pl of [false, true]) {
      const k = pl ? "pl" : "en";
      const { page, errors } = await boot(browser, { pl });
      await toSeats(page);
      out[k] = { ada: await rightClick(page, '#admSeatRows .sg[data-seat="' + ADA + '"]') };
      out[k].chosen = await page.evaluate(() => { const r = document.querySelector("#admSeatRows .sg.on"); return r && r.getAttribute("data-seat"); });
      await shut(page);
      out[k].own = await rightClick(page, '#admSeatRows .sg[data-seat="' + OWNER + '"]');
      await shut(page);
      await page.evaluate((p) => document.querySelector('#admSeatRows .sg[data-seat="' + p + '"]').focus(), ADA);
      await page.keyboard.press("ContextMenu");
      await W(150);
      out[k].menuKey = await menuNow(page);
      out[k].menuFocus = await page.evaluate(() => !!(document.activeElement && document.activeElement.closest("#ctxMenu")));
      await shut(page);
      await page.keyboard.down("Shift"); await page.keyboard.press("F10"); await page.keyboard.up("Shift");
      await W(150);
      out[k].shiftF10 = await menuNow(page);
      await shut(page);
      out[k].errors = errors;
      await page.close();
    }
    const want = ["Show the team", "Release seat", "Sign out everywhere", "-", "Copy the name", "Copy the email address", "-", "Remove from licence"];
    const wantPl = ["Pokaż zespół", "Zwolnij miejsce", "Wyloguj wszędzie", "-", "Kopiuj imię i nazwisko", "Kopiuj adres e-mail", "-", "Usuń z licencji"];
    const e = out.en, p = out.pl;
    const f = { en: JSON.stringify(e.ada) === JSON.stringify(want) && e.chosen === ADA, own: JSON.stringify(e.own) === JSON.stringify(["Show the team", "-", "Copy the name", "Copy the email address"]),
      keys: JSON.stringify(e.menuKey) === JSON.stringify(want) && e.menuFocus && JSON.stringify(e.shiftF10) === JSON.stringify(want),
      pl: JSON.stringify(p.ada) === JSON.stringify(wantPl), clean: e.errors.length === 0 && p.errors.length === 0 };
    check(Object.values(f).every(Boolean), "ar8 the right-click list: the everyday acts, a line, the copies, a line, Remove from licence; the own row's copies and Show the team; the Menu key and Shift+F10 the same; English and Polish", { f, out });
  },
  async ar9(browser) {
    const { page, errors } = await boot(browser, {});
    await toSeats(page);
    const out = {};
    /* Every row of everyone with a seat, double-clicked and given Enter, back on the page each time. */
    for (const p of SEATS.map((x) => x.person)) {
      await dbl(page, '#admSeatRows .sg[data-seat="' + p + '"]');
      if (!(await page.evaluate(() => !!document.querySelector("#admSeatRows")))) {
        out.went = out.went || [];
        out.went.push(await page.evaluate(() => (document.querySelector("#main .ax-ringed") || { getAttribute: () => "" }).getAttribute("data-team")));
        await page.evaluate(() => document.querySelector('[data-act="adm-seats-open"]').click());
        await W(150);
      }
      await page.evaluate((p) => { const r = document.querySelector('#admSeatRows .sg[data-seat="' + p + '"]'); if (r) r.focus(); }, p);
      await page.keyboard.press("Enter");
      await W(150);
      if (!(await page.evaluate(() => !!document.querySelector("#admSeatRows")))) { await page.evaluate(() => document.querySelector('[data-act="adm-seats-open"]').click()); await W(150); }
    }
    out.harmSeats = await harmful(page);
    /* A double click on the chosen row's Release seat: the first press opens its bubble, the second lands on nothing. */
    await page.evaluate((p) => document.querySelector('#admSeatRows .sg[data-seat="' + p + '"]').click(), FINN);
    await dbl(page, '#admSeatRows .sg.on [data-v="release"]');
    out.releaseBub = await page.evaluate(() => !!document.querySelector('#admActBub[data-adm-act="release"]'));
    /* The second press of a double click, landing on the bubble's Confirm, is taken before the page hears it. */
    const r = await page.evaluate(() => { const b = document.querySelector('#admSeatRows .sg.on [data-v="release"]').getBoundingClientRect(); return { x: b.left + 5, y: b.top + 5 }; });
    await page.evaluate(() => document.querySelector('[data-act="adm-act-close"]').click());
    await W(120);
    await page.mouse.move(r.x, r.y);
    await page.mouse.down({ clickCount: 1 }); await page.mouse.up({ clickCount: 1 });
    await W(120);
    out.opened = await page.evaluate(() => !!document.querySelector('#admActBub [data-act="adm-act-go"]'));
    out.confirm = await page.evaluate(() => { const go = document.querySelector('#admActBub [data-act="adm-act-go"]'); if (!go) return "none";
      const at = { bubbles: true, cancelable: true, detail: 2, button: 0, view: window };
      go.dispatchEvent(new MouseEvent("mousedown", at)); go.dispatchEvent(new MouseEvent("mouseup", at)); go.dispatchEvent(new MouseEvent("click", at));
      return "pressed"; });
    await W(250);
    out.afterSecond = { frees: await page.evaluate(() => window.__frees.length), bub: await page.evaluate(() => !!document.querySelector('#admActBub[data-adm-act="release"]')) };
    /* The drawing: a member's chip opens Sign out everywhere's bubble on one click; a double click leaves it open and asks nothing. */
    await page.keyboard.press("Escape"); await W(100);
    await page.keyboard.press("Escape"); await W(150);
    await dbl(page, '#main .ax-pchip[data-p-person="' + GRETA + '"]');
    out.chip = await page.evaluate(() => !!document.querySelector('#admActBub[data-adm-act="signout"]'));
    await page.keyboard.press("Escape"); await W(120);
    for (const sel of ["#admRoot .rt-people > li", "#main .team-card", "#main .ax-lead[data-lead]", "#main .ax-pchip[data-p-person]"]) {
      const n = await page.evaluate((sel) => document.querySelectorAll(sel).length, sel);
      for (let i = 0; i < n; i++) {
        await page.evaluate((sel, i) => { const e = document.querySelectorAll(sel)[i]; if (e) e.focus(); }, sel, i);
        await page.keyboard.press("Enter"); await W(80);
        await page.keyboard.press("Escape"); await W(80);
        await page.evaluate((sel, i) => { const e = document.querySelectorAll(sel)[i]; if (e) e.setAttribute("data-ar9", ""); }, sel, i);
        await dbl(page, sel + "[data-ar9]");
        await page.keyboard.press("Escape"); await W(80);
        await page.evaluate(() => document.querySelectorAll("[data-ar9]").forEach((e) => e.removeAttribute("data-ar9")));
      }
    }
    out.harm = await harmful(page);
    /* Enter, then Enter again once the bubble has opened, on every row whose main act opens one: the second Enter lands on the bubble's
       first focus, which must never be its Confirm. */
    out.twice = [];
    for (const sel of ["#main .ax-pchip[data-p-person]", "#main .team-card", "#main .ax-tile", "#admRoot .rt-people > li"]) {
      const n = await page.evaluate((sel) => document.querySelectorAll(sel).length, sel);
      for (let i = 0; i < n; i++) {
        await page.keyboard.press("Escape"); await W(60);
        await page.keyboard.press("Escape"); await W(60);
        await page.evaluate((sel, i) => { const e = document.querySelectorAll(sel)[i]; if (e) e.focus(); }, sel, i);
        await page.keyboard.press("Enter"); await W(250);
        const opened = await page.evaluate(() => !!document.querySelector("#admActBub, #admBub"));
        await page.keyboard.press("Enter"); await W(250);
        out.twice.push(sel.replace(/^#\w+ /, "") + "#" + i + (opened ? ":bubble" : ":none"));
      }
    }
    out.harmTwice = await harmful(page);
    await page.close();
    const f = { seatRows: (out.went || []).length >= 1 && out.harmSeats.length === 0, release: out.releaseBub, second: out.opened && out.confirm === "pressed" && out.afterSecond.frees === 0 && out.afterSecond.bub,
      chip: out.chip, drawing: out.harm.length === 0, twice: out.twice.some((x) => /:bubble$/.test(x)) && out.harmTwice.length === 0, clean: errors.length === 0 };
    check(Object.values(f).every(Boolean), "ar9 a double click and Enter only open or show: none releases, removes or signs out, the second press of a double click reaches neither a bubble nor its Confirm, and Enter twice on a row that opens a bubble does nothing more", { f, out, errors });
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
  async ar11(browser) {
    const { page, errors } = await boot(browser, {});
    await toAdmin(page);
    const out = {};
    out.stops = await page.evaluate(() => ({ root: Array.from(document.querySelectorAll("#admRoot [data-rw]")).filter((r) => r.tabIndex === 0).length,
      teams: Array.from(document.querySelectorAll("#admOrg .tcards > [data-rw]")).filter((r) => r.tabIndex === 0).length }));
    await page.evaluate(() => document.querySelector("#admRoot [data-rw]").focus());
    await page.keyboard.press("ArrowRight"); await W(80);
    out.right = await focusedKey(page);
    await page.keyboard.press("ArrowDown"); await W(80);
    out.down = await focusedKey(page);
    await page.keyboard.press("ArrowRight"); await W(80);
    out.inside = await page.evaluate(() => document.activeElement && (document.activeElement.getAttribute("data-lead") || document.activeElement.getAttribute("data-p-person")));
    await page.keyboard.press("ArrowRight"); await W(80);
    out.inside2 = await page.evaluate(() => document.activeElement && document.activeElement.getAttribute("data-p-person"));
    await page.keyboard.press("Home"); await W(60);
    await page.keyboard.press("ArrowLeft"); await W(80);
    out.backToCard = await focusedKey(page);
    await page.keyboard.press("ArrowLeft"); await W(80);
    out.left = await page.evaluate(() => !!(document.activeElement && document.activeElement.closest("#admRoot")));
    await page.evaluate((t) => document.querySelector('#main .team-card[data-team="' + t + '"]').focus(), team(1));
    await page.keyboard.press("Enter"); await W(250);
    out.bubble = await page.evaluate(() => !!document.querySelector("#admBub"));
    await page.keyboard.press("Escape"); await W(120);
    out.night = await rightClick(page, '#main .team-card[data-team="' + team(1) + '"] .tc-h');
    await shut(page);
    out.returns = await rightClick(page, '#main .team-card[data-team="' + team(3) + '"] .tc-h');
    await page.close();
    const f = { stops: out.stops.root === 1 && out.stops.teams === 1, walk: out.right === team(1) && out.down === team(3) && out.inside === OWNER && out.inside2 === OSKAR,
      back: out.backToCard === team(3) && out.left, enter: out.bubble,
      menus: JSON.stringify(out.night) === JSON.stringify(["Change team leader", "-", "Copy the name"])
        && JSON.stringify(out.returns) === JSON.stringify(["Change team leader", "Open the Team page", "-", "Copy the name"]), clean: errors.length === 0 };
    check(Object.values(f).every(Boolean), "ar11 the drawing: one Tab stop each, Right to the teams and Left back, Up and Down through them, Right into a team's people, Enter opens its bubble, and its list adds Open the Team page where this Studio leads it", { f, out, errors });
  },
  async ar12(browser) {
    /* The x of each column's left edge on the header and on every row, with no row chosen and with one: one set of numbers each time. */
    const cols = (page) => page.evaluate(() => Array.from(document.querySelectorAll("#main .adm-seats .sg")).map((r) =>
      Array.from(r.children).slice(0, 4).map((c) => Math.round(c.getBoundingClientRect().left))));
    const same = (rows) => rows.length > 2 && rows.every((r) => r.length === 4 && r.join() === rows[0].join());
    const out = {};
    for (const pl of [false, true]) {
      const k = pl ? "pl" : "en";
      const { page, errors } = await boot(browser, { pl });
      await toSeats(page);
      const none = await cols(page);
      await page.evaluate((p) => document.querySelector('#admSeatRows .sg[data-seat="' + p + '"]').click(), ADA);
      await W(120);
      const chosen = await cols(page);
      const acts = await page.evaluate(() => document.querySelectorAll("#admSeatRows .sg.on .adm-acts button").length);
      out[k] = { none: same(none), chosen: same(chosen), held: none[0] && chosen[0] && none[0].join() === chosen[0].join(), acts, errors: errors.length, at: chosen.slice(0, 3) };
      await page.close();
    }
    const f = { en: out.en.none && out.en.chosen && out.en.held && out.en.acts === 3 && !out.en.errors, pl: out.pl.none && out.pl.chosen && out.pl.held && out.pl.acts === 3 && !out.pl.errors };
    check(Object.values(f).every(Boolean), "ar12 everyone with a seat: the header's and every row's columns stand at the same x with no row chosen and with one, its acts showing; English and Polish", { f, out });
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
    const dates = (x, today, yday) => new RegExp("^" + dayOf(KEYS[0].signedIn) + "\\|" + today + ", \\d\\d:\\d\\d$").test(x.days[0]) && x.days[1] === dayOf(KEYS[1].signedIn) + "|" + dayOf(KEYS[1].seen)
      && x.days[2].indexOf(dayOf(KEYS[2].signedIn) + "|" + yday + ", ") === 0 && /\d\d:\d\d$/.test(x.days[2]) && x.days[2].slice(-5, -3) === yAt.slice(0, 2);
    const said = out.en.said === "Sign out this computer?|Windows, signed in " + dayOf(KEYS[1].signedIn) + ", last used " + dayOf(KEYS[1].seen)
      && out.pl.said === "Wylogować ten komputer?|Windows, zalogowano " + dayOf(KEYS[1].signedIn) + ", ostatnio używany " + dayOf(KEYS[1].seen);
    const good = (x, theme) => x.theme === theme && x.ink && x.caps === "none" && x.title && x.row && x.clear && !x.errors;
    check(good(out.en, "light") && good(out.pl, "dark") && said && dates(out.en, "today", "yesterday") && dates(out.pl, "dziś", "wczoraj"),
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
