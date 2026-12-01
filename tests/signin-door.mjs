/* STUDIO'S SIGN-IN SCREEN AS DESIGNED (the product designer's handoff of the sign-in screens, sections 1 and 1a, and the copywriter's second
 * pass of their words):
 *
 *     node tests/signin-door.mjs
 *
 * Part one reads the door's markup on tests/page-stand-in.mjs, English and Polish, in every moment; part two drives ui/index.html in headless
 * Chrome with window.STUDIO stubbed at 1280 by 800, dark and light, for what the eye sees. No Electron window.
 *   sdr1  first run: the heading, the one line, the rule and the press closed on the left; the two providers' buttons and the one line under
 *         them on the right; no steps, no "What happens", no "No licence key to keep", no Try again
 *   sdr2  the press opens the four points in place and reads Show less, aria-expanded true; pressed again it closes
 *   sdr3  THE LEG THAT MATTERS (handoff section 4): in every refusal, not-reached and wrong-clock moment the sentence stands over both
 *         providers' buttons, present and enabled; on a managed computer over the one pinned button; where no provider is offered, none
 *   sdr4  the sentences: the service not reached, the clock, the general refusal where no reason came, a reason's own filed line, and on a
 *         managed computer the copywriter's no-role sentence with the policy's contact after it
 *   sdr5  offline: the sentence alone, no buttons; the window's online event brings the buttons back by itself
 *   sdr6  waiting for the browser: the heading, the line, the three steps, Open the browser again, Cancel and the link; the left unchanged
 *   sdr7  later runs (trial over, licence ended, licence file refused, administrator with no seat): the heading stays, the moment's line, no
 *         rule or press; the account on the right with its acts, Buy first in the row where it stands
 *   sdr8  a managed computer: the managed line and rule, the press opens the first three managed points, one button, no caption, and no
 *         trial promised anywhere on the door; the Polish ties "z działu IT" and "okresu próbnego" with no-break spaces
 *   sdr9  (Chrome) the first button holds the focus at first run
 *   sdr10 (Chrome) both columns anchored from the top: the heading 250 px above the window's middle, the first button level with the heading,
 *         and nothing moves when the press opens
 *   sdr11 (Chrome) on a window too short for the open list the left column scrolls, and the buttons stay where they were
 *   sdr12 (Chrome) the one line on the left in --ink, dark and light
 *   sdr13 (Chrome) offline and back: the buttons go and come back by themselves
 * Plants: each deciding line in ui/app.js and ui/index.html, red alone (ETIUDA_PLANTS=off skips them).
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";
import { loadPage } from "./page-stand-in.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const APP = fs.readFileSync(path.join(ROOT, "ui", "app.js"), "utf8");
const CSS = fs.readFileSync(path.join(ROOT, "ui", "index.html"), "utf8");
const PLANTS_OFF = process.env.ETIUDA_PLANTS === "off";

let asserted = 0, failed = 0;
function check(cond, line, detail) {
  asserted++;
  if (cond) process.stdout.write("  ok   " + line + "\n");
  else { failed++; process.stdout.write("  FAIL " + line + (detail !== undefined ? ": " + JSON.stringify(detail) : "") + "\n"); }
}
const plain = (h) => String(h || "").replace(/<svg[\s\S]*?<\/svg>/g, " ").replace(/<[^>]*>/g, " ").replace(/&#39;/g, "'").replace(/&quot;/g, '"')
  .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&").replace(/[ \t\r\n]+/g, " ").trim(); /* a no-break space stays (the Polish ties) */

/* The copywriter's words, word for word (her file of the sign-in screens, second pass). */
const W = {
  head: { en: "Sign in to Etiuda Studio", pl: "Logowanie do Etiudy Studio" },
  line: { en: "Sign in with a work or personal account: it brings the licence the account holds, or else starts a fourteen-day trial.",
    pl: "Logowanie kontem służbowym lub osobistym daje dostęp do licencji tego konta, a jeśli jej nie ma, rozpoczyna czternastodniowy okres próbny." },
  rule: { en: "One person, on up to three computers.", pl: "Jedna osoba, najwyżej na trzech komputerach." },
  more: { en: "What signing in does", pl: "Co daje logowanie" },
  less: { en: "Show less", pl: "Zwiń" },
  points: {
    en: ["The sign-in is checked at etiuda.dev, and there is no licence key to keep.",
      // MOVED (wording): "The licence's owner sees the account's name and email address; its other leads do not.",
      "The licence's owner sees the account's name and email address; its other team leaders do not.",
      "Where no licence holds the account, signing in starts a fourteen-day trial, and catalogs open at once.",
      "The licence goes with the account to any computer it signs in on, up to three. Signing out on one frees its place."],
    pl: ["Logowanie jest sprawdzane na etiuda.dev i nie trzeba przechowywać żadnego klucza licencji.",
      // MOVED (wording): "Imię i nazwisko oraz adres e-mail z tego konta widzi właściciel licencji; pozostali liderzy ich nie widzą.",
      "Imię i nazwisko oraz adres e-mail z tego konta widzi właściciel licencji; pozostali liderzy zespołów ich nie widzą.",
      "Jeśli żadna licencja nie obejmuje tego konta, logowanie rozpoczyna czternastodniowy okres próbny, a katalogi otwierają się od razu.",
      "Licencja przechodzi z kontem na każdy komputer, na którym się zaloguje, najwyżej na trzy. Wylogowanie na jednym z nich zwalnia jego miejsce."] },
  cap: { en: "A work, school or personal account.", pl: "Konto służbowe, szkolne lub osobiste." },
  ms: { en: "Sign in with Microsoft", pl: "Zaloguj się kontem Microsoft" },
  gg: { en: "Sign in with Google", pl: "Zaloguj się kontem Google" },
  busyH: { en: "Finish signing in in the browser", pl: "Logowanie trzeba dokończyć w przeglądarce" },
  busy: { en: "Studio carries on here by itself once the account is chosen.", pl: "Studio samo przejdzie dalej, gdy konto zostanie wybrane." },
  steps: { en: ["The browser opens the sign-in page.", "The account is chosen there.", "Studio carries on here."],
    pl: ["W przeglądarce otwiera się strona logowania.", "Tam wybiera się konto.", "Studio przechodzi dalej."] },
  refused: { en: "Microsoft did not sign this account in, so nothing changed.", pl: "Microsoft nie zalogował tego konta, więc nic się nie zmieniło." },
  unreached: { en: "The licence service could not be reached, so nothing changed.", pl: "Nie udało się połączyć z usługą licencji, więc nic się nie zmieniło." },
  clock: { en: "This computer's clock is more than five minutes out. Set it right, then try again.",
    // MOVED (wording): pl: "Zegar tego komputera różni się o ponad pięć minut. Wystarczy go ustawić i spróbować ponownie." },
    pl: "Zegar tego komputera różni się o ponad pięć minut. Należy go ustawić i spróbować ponownie." },
  offline: { en: "Signing in needs an internet connection. The buttons appear here by themselves once this computer is online.",
    pl: "Logowanie wymaga połączenia z internetem. Przyciski pojawią się tu same, gdy komputer będzie online." },
  over: { en: "Etiuda Studio's trial ended on {DATE}. Catalogs open again once a licence is bought; meanwhile each catalog's draft can be saved as a file.",
    pl: "Okres próbny Etiudy Studio skończył się {DATE}. Katalogi otworzą się znowu po zakupie licencji; do tego czasu szkic każdego katalogu można zapisać jako plik." },
  ended: { en: "The licence for this account has ended, so catalogs do not open now. Check now asks the licence service again.",
    pl: "Licencja tego konta wygasła, więc katalogi się teraz nie otwierają. Przycisk Sprawdź teraz ponownie pyta usługę licencji." },
  admin: { en: "This account manages the licence but has no seat on it. Catalogs open only for an account with a seat. The licence is managed from the Menu, under Settings, then Account.",
    pl: "To konto zarządza licencją, ale nie ma w niej miejsca. Katalogi otwierają się tylko na koncie z miejscem w licencji. Licencją zarządza się z menu, w Ustawieniach, w części Konto." },
  save: { en: "Save the drafts as files…", pl: "Zapisz szkice jako pliki…" },
  mLine: { en: "Sign in with your work Microsoft account; your organisation's IT decides who uses Etiuda here.",
    // MOVED (wording): pl: "Wystarczy zalogować się służbowym kontem Microsoft; o tym, kto korzysta tu z Etiudy, decyduje dział IT organizacji." },
    pl: "Logowanie służbowym kontem Microsoft; o tym, kto korzysta tu z Etiudy, decyduje dział IT organizacji." },
  mRule: { en: "One person, on up to three computers; all their shared computers together count as one.",
    pl: "Jedna osoba, najwyżej na trzech komputerach; wszystkie jej komputery współdzielone liczą się razem jako jeden." },
  mPoints: {
    en: ["The sign-in is checked at etiuda.dev, and there is no licence key to keep.",
      // MOVED (wording): "Leads and IT's Etiuda administrator see your name and work address; with no role or team, they go 30 days after your last sign-in.",
      "Team leaders and IT's Etiuda administrator see your name and work address; with no role or team, they go 30 days after your last sign-in.",
      "Your organisation holds the licence, and its IT decides who uses Etiuda by assigning an Etiuda role; there is nothing to buy and no trial."],
    pl: ["Logowanie jest sprawdzane na etiuda.dev i nie trzeba przechowywać żadnego klucza licencji.",
      // MOVED (wording): "Imię, nazwisko i adres służbowy widzą liderzy i administrator Etiudy z\u00a0działu\u00a0IT; bez roli i zespołu znikają 30 dni po ostatnim logowaniu.",
      "Imię, nazwisko i adres służbowy widzą liderzy zespołów i administrator Etiudy z\u00a0działu\u00a0IT; bez roli i zespołu znikają 30 dni po ostatnim logowaniu.",
      "Licencja należy do organizacji, a jej dział IT decyduje, kto korzysta z Etiudy, przypisując kontu rolę Etiudy; nie trzeba niczego kupować i nie ma okresu\u00a0próbnego."] },
  mRefused: { en: "Your organisation has not assigned this account an Etiuda role, so it cannot sign in here. Your IT department can assign one.",
    pl: "Organizacja nie przypisała temu kontu roli Etiudy, więc nie może się ono tu zalogować. Rolę może przypisać dział IT organizacji." },
};

const OFFERED = ["microsoft", "google"];
const NONE = { licence: { status: "none", trial: null, unusable: null }, works: false, grant: null, by: null, signIn: OFFERED, provider: null };
const MANAGED = Object.assign({}, NONE, { signIn: ["microsoft"],
  policy: { any: true, managed: true, shared: false, personal: false, provider: "microsoft", tenant: "", contact: "" } });
const OVER = { licence: { status: "trial-ended", trial: { until: "2026-11-20", ends: Date.parse("2026-11-20T00:00:00Z"), over: true, signed: true }, unusable: null },
  works: false, grant: null, by: "signin", provider: "microsoft", signIn: OFFERED, accountName: "Ada Nowak",
  buy: { offer: true } };
const ENDED = { licence: { status: "paid-ended", trial: null, unusable: null }, works: false, grant: null, by: "signin", provider: "google", signIn: OFFERED };
const FILE = { licence: { status: "none", trial: null, unusable: { reason: "signature", file: "etiuda-studio-license.js" } }, works: false, grant: null,
  by: "signin", provider: "microsoft", signIn: OFFERED };
const ADMIN = { licence: { status: "active", trial: null, unusable: null }, works: false, grant: null, by: "admin", provider: "microsoft", signIn: OFFERED,
  accountName: "Ada Nowak", admin: { provider: "microsoft", org: "North Quay", seats: { lead: { held: 1, of: 2 }, desk: { held: 2, of: 10 } }, waiting: { desk: 0 } } };

/** The page over `lic` on the stand-in: `o.fail` a refusal the door shows, `o.signing` a wait, `o.online` false for offline. */
function door(lic, o = {}) {
  const api = { licence: async () => Object.assign({ error: null }, JSON.parse(JSON.stringify(lic))), licenceSeats: async () => ({ error: null, seats: [], counts: null }),
    seatNames: async () => ({ error: null, names: {} }), projects: async () => ({ root: "C:/studio", projects: [] }) };
  const home = loadPage({ api, uiLang: o.lang || "en", source: o.source || APP });
  const P = home.page;
  if (o.online === false) home.sandbox.navigator = { onLine: false };
  P.S.host = { version: "0.1.0", tour: { offered: true }, langs: [], signing: { keyId: "", problem: null }, signIn: lic.signIn, signinDoor: false };
  P.S.lic = JSON.parse(JSON.stringify(lic));
  P.S.screen = "projects";
  if (o.signing) P.S.signing = Object.assign({ provider: "microsoft", where: "door" }, o.signing);
  if (o.fail) P.S.signFail = Object.assign({ where: "door", provider: "microsoft", said: { frame: o.fail.frame || "", vars: {}, why: o.fail.why } }, o.fail);
  if (o.open) P.S.doorMore = true;
  P.paint();
  const html = () => home.node("#main").innerHTML;
  const split = (h) => { const at = h.indexOf('<div class="r">'); return { l: at < 0 ? h : h.slice(0, at), r: at < 0 ? "" : h.slice(at) }; };
  return { home, P, html, l: () => split(html()).l, r: () => split(html()).r };
}
const h1Of = (h) => plain((/<h1>([\s\S]*?)<\/h1>/.exec(h) || [])[1] || "");
const ledeOf = (h) => plain((/<p class="lede"[^>]*>([\s\S]*?)<\/p>/.exec(h) || [])[1] || "");
/** The providers' buttons in `r`: [provider, enabled]. */
const provsOf = (r) => [...r.matchAll(/<button class="si-p [^"]*" data-act="lic-signin" data-v="([a-z]+)"([^>]*)>/g)].map((m) => [m[1], !/disabled/.test(m[2])]);
const both = (r) => { const p = provsOf(r); return p.length === 2 && p.every((x) => x[1]) && p.map((x) => x[0]).join() === "microsoft,google"; };

async function markupSuite(source, ck) {
  const leg = (id, fn) => { try { fn(); } catch (e) { ck(false, id + " threw: " + String(e && e.stack || e).split("\n").slice(0, 2).join(" / ")); } };
  leg("sdr1", () => {
    const parts = {};
    for (const lang of ["en", "pl"]) {
      const d = door(NONE, { lang, source }), l = d.l(), r = d.r(), lt = plain(l), rt = plain(r);
      parts[lang] = h1Of(l) === W.head[lang] && ledeOf(l) === W.line[lang]
        && /<p class="dz-rule" data-door-rule><svg[\s\S]*?<\/svg><span>/.test(l) && lt.indexOf(W.rule[lang]) >= 0
        && /<button type="button" class="dz-more" data-act="door-more" aria-expanded="false">/.test(l) && lt.indexOf(W.more[lang]) >= 0 && !/dz-full/.test(l)
        && both(r) && rt.indexOf(W.ms[lang]) >= 0 && rt.indexOf(W.gg[lang]) >= 0
        && /<\/div><p class="si-cap">/.test(r) && rt.endsWith(W.cap[lang])
        && !/si-steps|si-h|Try again|Spróbuj ponownie|What happens|No licence key to keep|<h2/.test(l + r);
    }
    ck(parts.en && parts.pl, "sdr1 first run: heading, one line, rule and the press closed on the left; both buttons and the one line under them on the right; nothing else, EN and PL", parts);
  });
  leg("sdr2", () => {
    const parts = {};
    for (const lang of ["en", "pl"]) {
      const d = door(NONE, { lang, source });
      d.P.ACTS["door-more"]();
      const open = d.l();
      const items = [...open.matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => plain(m[1]));
      d.P.ACTS["door-more"]();
      const shut = d.l();
      parts[lang] = /aria-expanded="true" aria-controls="doorFull"/.test(open) && plain(open).indexOf(W.less[lang]) >= 0
        && /<ul class="dz-full" id="doorFull" data-door-full>/.test(open) && JSON.stringify(items) === JSON.stringify(W.points[lang])
        && /aria-expanded="false"/.test(shut) && !/dz-full/.test(shut) && both(d.r());
    }
    ck(parts.en && parts.pl, "sdr2 the press opens the four points in place, reads Show less, and closes again; the right unchanged, EN and PL", parts);
  });
  leg("sdr3", () => {
    const rows = {};
    const FAILS = [["refused", { why: "" }], ["unreached", { why: "unreached" }], ["clock", { why: "stale" }], ["org", { why: "signin-org", frame: "x" }],
      ["no-licence", { why: "signin-no-licence" }], ["full", { why: "signin-full" }], ["timeout", { why: "signin-timeout", frame: "No sign-in came back from the browser within five minutes, so nothing was changed. Try again." }],
      ["browser", { why: "signin-browser", frame: "No browser could be opened for the sign-in, so nothing was changed. Try again once this computer has a browser set to open links." }]];
    for (const [name, fail] of FAILS) {
      const d = door(NONE, { source, fail }), r = d.r();
      rows[name] = /^<div class="r"><p class="lede" data-signin-fact>[^<]+<\/p>/.test(r) && both(r) && r.indexOf("data-signin-fact") < r.indexOf('class="si-provs')
        && !/Try again<\/button>|data-act="door-open"/.test(r) && /data-door-rule/.test(d.l());
    }
    for (const [name, fail] of [["managed-refused", { why: "signin-no-licence" }], ["managed-unreached", { why: "unreached" }], ["managed-clock", { why: "stale" }]]) {
      const r = door(MANAGED, { source, fail }).r(), p = provsOf(r);
      rows[name] = /data-signin-fact/.test(r) && p.length === 1 && p[0][0] === "microsoft" && p[0][1] && !/class="si-cap"/.test(r.slice(r.indexOf("si-provs")));
    }
    const none = door(Object.assign({}, NONE, { signIn: [] }), { source, fail: { why: "unreached" } });
    rows.hidden = provsOf(none.html()).length === 0;
    ck(Object.values(rows).every(Boolean), "sdr3 every refusal, not-reached and wrong-clock moment: its sentence over both providers' buttons, present and enabled, no Try again;"
      + " managed, the one pinned button and no caption; none offered, none", rows);
  });
  leg("sdr4", () => {
    const said = (lic, fail, lang) => ledeOf(door(lic, { source, lang, fail }).r());
    const parts = {};
    for (const lang of ["en", "pl"]) parts[lang] = said(NONE, { why: "unreached" }, lang) === W.unreached[lang] && said(NONE, { why: "stale" }, lang) === W.clock[lang]
      && said(NONE, { why: "" }, lang) === W.refused[lang] && said(MANAGED, { why: "signin-no-licence" }, lang) === W.mRefused[lang]
      && said(MANAGED, { why: "signin-no-role" }, lang) === W.mRefused[lang];
    const filed = "No sign-in came back from the browser within five minutes, so nothing was changed. Try again.";
    parts.filed = said(NONE, { why: "signin-timeout", frame: filed }, "en") === filed;
    const contact = Object.assign({}, MANAGED, { policy: Object.assign({}, MANAGED.policy, { contact: "IT desk, room 4" }) });
    parts.contact = said(contact, { why: "signin-no-licence" }, "en") === W.mRefused.en + " To ask for access: IT desk, room 4.";
    ck(Object.values(parts).every(Boolean), "sdr4 the sentences: not reached, the clock, the general refusal only where no reason came, a reason's own filed line, managed no role with the contact after it, EN and PL", parts);
  });
  leg("sdr5", () => {
    const parts = {};
    for (const lang of ["en", "pl"]) {
      const d = door(NONE, { lang, source, online: false }), r = d.r();
      const off = ledeOf(r) === W.offline[lang] && /data-door-offline/.test(r) && provsOf(r).length === 0 && /data-door-rule/.test(d.l());
      d.home.sandbox.navigator = { onLine: true };
      const heard = d.home.sandbox.heardWindow.filter((x) => x.type === "online");
      heard.forEach((x) => x.fn());
      parts[lang] = off && heard.length === 1 && both(d.r()) && !/data-door-offline/.test(d.r());
    }
    ck(parts.en && parts.pl, "sdr5 offline: the sentence alone, no buttons; the window's online event brings the buttons back by itself, EN and PL", parts);
  });
  leg("sdr6", () => {
    const parts = {};
    for (const lang of ["en", "pl"]) {
      const d = door(NONE, { lang, source, signing: { link: "https://login.example/authorize?x=1" } }), r = d.r();
      const steps = [...r.matchAll(/<li>([^<]*)<\/li>/g)].map((m) => m[1]);
      parts[lang] = /^<div class="r"><h2>/.test(r) && plain(r).indexOf(W.busyH[lang]) >= 0 && ledeOf(r) === W.busy[lang] && JSON.stringify(steps) === JSON.stringify(W.steps[lang])
        && /<ol class="si-steps">[\s\S]*<\/ol><div class="si-acts"><button class="btn sm" data-act="signin-again">[\s\S]*<button class="btn sm q" data-act="signin-stop">/.test(r)
        && /data-signin-link/.test(r) && provsOf(r).length === 0 && h1Of(d.l()) === W.head[lang] && /data-door-rule/.test(d.l()) && !/si-run/.test(r);
    }
    ck(parts.en && parts.pl, "sdr6 waiting: heading, line, the three steps, Open the browser again and Cancel, the link; the left unchanged, EN and PL", parts);
  });
  leg("sdr7", () => {
    const parts = {};
    for (const lang of ["en", "pl"]) {
      const o = door(OVER, { lang, source }), day = o.P.__get("signDay")("2026-11-20"), or = o.r();
      const e = door(ENDED, { lang, source }), f = door(FILE, { lang, source }), a = door(ADMIN, { lang, source });
      const noRule = (x) => !/data-door-rule|data-act="door-more"/.test(x.l()) && h1Of(x.l()) === W.head[lang];
      parts[lang] = {
        over: noRule(o) && ledeOf(o.l()) === W.over[lang].replace("{DATE}", day)
          && /^<div class="r"><h2>Ada Nowak<\/h2><p class="lede" data-signed-with>/.test(or)
          && /<div class="si-acts" style="margin-top:0"><button class="btn sm solid" data-act="buy-open" data-buy-open>[\s\S]*?<\/button><button class="btn sm" data-act="acct-check">/.test(or)
          && /data-act="lic-signin"[^>]*data-other/.test(or) && /data-act="acct-signout"/.test(or) && plain(or).indexOf(W.save[lang]) >= 0,
        ended: noRule(e) && ledeOf(e.l()) === W.ended[lang] && /data-act="acct-check"/.test(e.r()),
        file: noRule(f) && ledeOf(f.l()).indexOf("etiuda-studio-license.js") >= 0 && /data-door-save/.test(f.r()),
        admin: noRule(a) && ledeOf(a.l()) === W.admin[lang] && /^<div class="r"><h2>Ada Nowak<\/h2>/.test(a.r())
          && /<button class="btn sm solid" data-act="acct-open">[\s\S]*data-act="acct-check"[\s\S]*data-act="lic-signin"[^>]*data-other[\s\S]*data-act="acct-signout"/.test(a.r()),
      };
    }
    ck(["en", "pl"].every((l) => Object.values(parts[l]).every(Boolean)), "sdr7 later runs: the heading stays, the moment's line, no rule or press; the account and its acts on the right, Buy first where it stands, EN and PL", parts);
  });
  leg("sdr8", () => {
    const parts = {};
    for (const lang of ["en", "pl"]) {
      const d = door(MANAGED, { lang, source, open: true }), l = d.l(), r = d.r(), all = plain(l + r);
      const items = [...l.matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => plain(m[1]));
      parts[lang] = ledeOf(l) === W.mLine[lang] && plain(l).indexOf(W.mRule[lang]) >= 0 && JSON.stringify(items) === JSON.stringify(W.mPoints[lang])
        && provsOf(r).length === 1 && provsOf(r)[0][0] === "microsoft" && !/si-cap/.test(r)
        && !/trial|fourteen|czternast|okres próbny/i.test(all.replace(W.mPoints[lang][2], ""));
    }
    parts.ties = W.mPoints.pl[1].indexOf("z\u00a0działu\u00a0IT") > 0 && W.mPoints.pl[2].indexOf("okresu\u00a0próbnego") > 0;
    ck(Object.values(parts).every(Boolean), "sdr8 a managed computer: the managed line, rule and first three points, one button, no caption, no trial promised; the Polish ties", parts);
  });
}

/* ---- part two: headless Chrome ---------------------------------------------------------------------------------------------- */
const executablePath = [process.env.ETIUDA_CHROME, "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe", "/usr/bin/google-chrome", "/usr/bin/chromium",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].filter(Boolean).find((p) => fs.existsSync(p));
const Wt = (ms) => new Promise((r) => setTimeout(r, ms));
async function pageOf(browser, ui, o) {
  const pg = await browser.newPage();
  await pg.setViewport({ width: o.w || 1280, height: o.h || 800 });
  await pg.emulateMediaFeatures([{ name: "prefers-color-scheme", value: o.theme || "dark" }]);
  await pg.evaluateOnNewDocument((lic) => {
    const no = () => {};
    window.STUDIO = new Proxy({
      host: async () => ({ version: "0.1.0", tour: { offered: true, taken: true, at: 0 }, signIn: lic.signIn, signinDoor: true }),
      projects: async () => ({ root: "C:/studio", projects: [], sample: "" }), teams: async () => ({ teams: [] }),
      licence: async () => lic, licenceCheck: async () => lic,
    }, { get: (t, k) => (k in t ? t[k] : typeof k !== "string" || k === "then" ? undefined : /^on[A-Z]/.test(k) ? no : async () => ({ error: null })) });
  }, Object.assign({ error: null }, o.lic || NONE));
  await pg.goto("file:///" + path.join(ui, "index.html").replace(/\\/g, "/"), { waitUntil: "load" });
  await pg.waitForSelector("[data-signin-door]", { timeout: 15000 });
  await Wt(1200);
  await pg.evaluate(() => { document.body.classList.remove("e-launch", "e-launch-out"); document.querySelectorAll(".e-launch-veil").forEach((v) => v.remove()); });
  return pg;
}
const geom = (pg) => pg.evaluate(() => {
  const r = (s) => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return { top: Math.round(b.top * 10) / 10, left: Math.round(b.left * 10) / 10, w: Math.round(b.width), bottom: Math.round(b.bottom * 10) / 10 }; };
  const door = document.querySelector(".si-door");
  return { door: r(".si-door"), h1: r(".si-door .l h1"), mk: r(".si-door .l .mk"), p: r(".si-door .r .si-p"), full: r(".si-door .dz-full"), vh: innerHeight,
    active: document.activeElement && document.activeElement.matches(".si-door .r .si-p") ? document.activeElement.getAttribute("data-v") : (document.activeElement || {}).tagName,
    expanded: (document.querySelector(".dz-more") || { getAttribute: () => null }).getAttribute("aria-expanded"),
    lScroll: (() => { const l = door && door.querySelector(".l"); return l ? { sh: l.scrollHeight, ch: l.clientHeight, oy: getComputedStyle(l).overflowY } : null; })(),
    provs: [...document.querySelectorAll(".si-door .r .si-p")].filter((e) => !e.disabled).map((e) => e.getAttribute("data-v")),
    offline: !!document.querySelector("[data-door-offline]") };
});
const press = (pg, sel) => pg.evaluate((s) => { const e = document.querySelector(s); if (e) e.click(); return !!e; }, sel);

async function chromeSuite(browser, ui, ck) {
  const leg = async (id, fn) => { try { await fn(); } catch (e) { ck(false, id + " threw: " + String(e && e.stack || e).split("\n").slice(0, 2).join(" / ")); } };
  await leg("sdr9-12", async () => {
    for (const theme of ["dark", "light"]) {
      const pg = await pageOf(browser, ui, { theme });
      const g0 = await geom(pg);
      ck(g0.active === "microsoft", "sdr9 (" + theme + ") the first button holds the focus at first run", g0.active);
      /* Anchored: the mark, which starts the left block, at the window's middle less 250 px, the heading level with the first button. */
      const lvl = g0.h1 && g0.p ? Math.abs((g0.h1.top + g0.h1.bottom) / 2 - (g0.p.top + 20.5)) : 99;
      const anchored = g0.mk && Math.abs(g0.mk.top - (g0.door.top + g0.vh / 2 - 250)) <= 1;
      await press(pg, ".dz-more"); await Wt(300);
      const g1 = await geom(pg);
      const still = g1.h1.top === g0.h1.top && g1.p.top === g0.p.top && g1.p.left === g0.p.left;
      ck(anchored && lvl <= 10 && still && g1.expanded === "true" && g1.full && g1.full.w === 450,
        "sdr10 (" + theme + ") anchored from the top, the first button level with the heading (middles within 10 px, as the sheet draws them), nothing moves as the press opens the 450 px list", { g0, g1, lvl });
      const ink = await pg.evaluate(() => { const l = document.querySelector(".si-door .l .lede"), p = document.createElement("span"); p.style.color = "var(--ink)";
        l.parentElement.appendChild(p); const want = getComputedStyle(p).color; p.remove(); const dim = getComputedStyle(document.querySelector(".si-door .dz-rule")).color;
        return { got: getComputedStyle(l).color, want, dim }; });
      ck(ink.got === ink.want && ink.got !== ink.dim, "sdr12 (" + theme + ") the one line on the left is in --ink, not the dim of the rule", ink);
      await pg.close();
    }
  });
  await leg("sdr11", async () => {
    const pg = await pageOf(browser, ui, { theme: "dark", h: 560 });
    await press(pg, ".dz-more"); await Wt(300);
    const a = await geom(pg);
    await pg.evaluate(() => { const l = document.querySelector(".si-door .l"); l.scrollTop = l.scrollHeight; }); await Wt(200);
    const b = await geom(pg);
    const lastIn = await pg.evaluate(() => { const l = document.querySelector(".si-door .l"), li = [...l.querySelectorAll(".dz-full li")].pop();
      return !!li && li.getBoundingClientRect().bottom <= l.getBoundingClientRect().bottom + 1; });
    ck(a.lScroll && a.lScroll.oy === "auto" && a.lScroll.sh > a.lScroll.ch && b.h1.top < a.h1.top && lastIn && b.p.top === a.p.top,
      "sdr11 a window too short for the open list: the left column scrolls to its last point and the buttons stay where they were", { a: a.lScroll, h1: [a.h1.top, b.h1.top], p: [a.p.top, b.p.top], lastIn });
    await pg.close();
  });
  await leg("sdr13", async () => {
    const pg = await pageOf(browser, ui, { theme: "light" });
    await pg.setOfflineMode(true); await Wt(400);
    const off = await geom(pg);
    await pg.setOfflineMode(false); await Wt(400);
    const on = await geom(pg);
    ck(off.offline && off.provs.length === 0 && !on.offline && on.provs.join() === "microsoft,google",
      "sdr13 offline the buttons go and the sentence stands; back online they return by themselves", { off: [off.offline, off.provs], on: [on.offline, on.provs] });
    await pg.close();
  });
}

/* The plants: each deciding line, changed in a copy of ui/ (and the engine's modules it imports), turns its checks red. */
const PLANTS = [
  { mark: "door-press", file: "app", reds: ["sdr1", "sdr2", "sdr5", "sdr6", "sdr10", "sdr11"],
    from: '+ (first ? \'<p class="dz-rule" data-door-rule>\'', to: '+ (false ? \'<p class="dz-rule" data-door-rule>\'' },
  { mark: "door-fail-provs", file: "app", reds: ["sdr3"],
    from: "right = '<p class=\"lede\" data-signin-fact>' + esc(doorSaid(f)) + \"</p>\" + buyRefusedHtml(f) + doorProvs(); /* plant:door-fail-provs */",
    to: "right = '<p class=\"lede\" data-signin-fact>' + esc(doorSaid(f)) + \"</p>\" + buyRefusedHtml(f); /* plant:door-fail-provs */" },
  { mark: "door-unreached", file: "app", reds: ["sdr4"],
    from: 'if (f.why === "unreached") return T(', to: 'if (f.why === "unreached-not") return T(' },
  { mark: "door-clock", file: "app", reds: ["sdr4"],
    from: 'if (f.why === "stale") return T(', to: 'if (f.why === "stale-not") return T(' },
  { mark: "door-no-role", file: "app", reds: ["sdr4"],
    from: 'if (managedOn() && (MANAGED_NO_ROLE.indexOf(f.why) >= 0 || f.why === "signin-no-role")) /* plant:door-no-role */',
    to: 'if (false) /* plant:door-no-role */' },
  { mark: "door-offline", file: "app", reds: ["sdr5", "sdr13"],
    from: "    } else if (doorOffline()) { /* plant:door-offline */", to: "    } else if (false) { /* plant:door-offline */" },
  { mark: "door-managed-line", file: "app", reds: ["sdr8"],
    from: 'line = managedOn() ? T("Sign in with your work Microsoft account', to: 'line = false ? T("Sign in with your work Microsoft account' },
  { mark: "door-managed-rule", file: "app", reds: ["sdr8"],
    from: 'const rule = managed ? T("One person, on up to three computers; all', to: 'const rule = false ? T("One person, on up to three computers; all' },
  { mark: "door-managed-points", file: "app", reds: ["sdr8"],
    from: '    if (managed) return [T("The sign-in is checked at etiuda.dev', to: '    if (false) return [T("The sign-in is checked at etiuda.dev' },
  { mark: "door-managed-cap", file: "app", reds: ["sdr3", "sdr8"],
    from: 'if (managedOn() || !signInOffered().some((id) => id !== "lab")) return ""; /* plant:door-managed-cap */',
    to: 'if (!signInOffered().some((id) => id !== "lab")) return ""; /* plant:door-managed-cap */' },
  { mark: "door-focus", file: "app", reds: ["sdr9"],
    from: 'if (came && (!a || a === document.body || !a.isConnected) && typeof b.focus === "function") b.focus({ preventScroll: true }); /* plant:door-focus */',
    to: 'if (false) b.focus({ preventScroll: true }); /* plant:door-focus */' },
  { mark: "door-ink", file: "css", reds: ["sdr12"],
    from: "#main .si-door .l .lede{font-size:16.5px;line-height:1.5;margin:0 0 30px;max-width:30em;color:var(--ink)}",
    to: "#main .si-door .l .lede{font-size:16.5px;line-height:1.5;margin:0 0 30px;max-width:30em}" },
  { mark: "door-anchor", file: "css", reds: ["sdr10"],
    from: ".si-door .r{border-left:1px solid var(--line);background:var(--panel);padding:max(96px,calc(50vh - 178px)) 44px 48px;",
    to: ".si-door .r{border-left:1px solid var(--line);background:var(--panel);padding:calc(8vh + 78px) 44px 48px;" },
  { mark: "door-scroll", file: "css", reds: ["sdr11"],
    from: ".si-door{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(360px,1fr);height:100%;min-height:0}",
    to: ".si-door{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(360px,1fr);min-height:100%}" },
];
const CHROME_IDS = ["sdr9", "sdr10", "sdr11", "sdr12", "sdr13"];

/** A copy of ui/ and the engine's modules it imports under scratch/, with `app` and `css` in place of ui/app.js and ui/index.html. */
function treeWith(name, app, css) {
  const at = path.join(ROOT, "scratch", "signin-door", name);
  fs.rmSync(at, { recursive: true, force: true });
  fs.cpSync(path.join(ROOT, "ui"), path.join(at, "ui"), { recursive: true });
  fs.cpSync(path.join(ROOT, "engine", "pinned", "src"), path.join(at, "engine", "pinned", "src"), { recursive: true });
  fs.writeFileSync(path.join(at, "ui", "app.js"), app);
  fs.writeFileSync(path.join(at, "ui", "index.html"), css);
  return path.join(at, "ui");
}

if (!executablePath) { process.stderr.write("No Chrome browser found to drive\n"); process.exit(1); }
const browser = await puppeteer.launch({ executablePath, headless: true, args: ["--hide-scrollbars", "--allow-file-access-from-files"],
  userDataDir: fs.mkdtempSync(path.join(os.tmpdir(), "signin-door-")) });
try {
  await markupSuite(APP, check);
  await chromeSuite(browser, path.join(ROOT, "ui"), check);
  if (!PLANTS_OFF) {
    for (const p of PLANTS) {
      const text = p.file === "app" ? APP : CSS;
      if (text.split(p.from).length !== 2) { check(false, "sdr-plant " + p.mark + " anchor count=" + (text.split(p.from).length - 1)); continue; }
      const planted = text.replace(p.from, () => p.to), seen = [];
      const ck = (cond, line) => { if (!cond) seen.push(String(line).split(" ")[0]); };
      if (p.file === "app" && p.reds.some((r) => CHROME_IDS.indexOf(r) < 0)) await markupSuite(planted, ck);
      if (p.reds.some((r) => CHROME_IDS.indexOf(r) >= 0)) await chromeSuite(browser, treeWith(p.mark, p.file === "app" ? planted : APP, p.file === "css" ? planted : CSS), ck);
      check(p.reds.every((r) => seen.includes(r)), "sdr-plant " + p.mark + " turns " + p.reds.join(",") + " red: " + JSON.stringify([...new Set(seen)]));
    }
  }
} finally { await browser.close(); }
const skipped = PLANTS_OFF ? PLANTS.length : 0;
process.stdout.write("#counts checks=" + asserted + " skipped=" + skipped + " failed=" + failed + "\n");
process.stdout.write("signin-door  " + asserted + " assertion(s), " + skipped + " skipped, " + failed + " failure(s)\n");
process.exit(failed ? 1 : 0);
