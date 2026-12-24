/* THE LICENCE COVER, ON THE PAGE (board 936, S6): node tests/licence-page.mjs
 *
 * ui/app.js runs on tests/page-stand-in.mjs with a stand-in of the shell's two licence channels (shell/preload.js), each
 * answering as tests/licence-studio.mjs shows the real ones answer, and every call recorded. Markup, state and calls only.
 *
 *   lp1  the Settings tab's Teams and keys page carries the Licence row and its door (board 965, S1; Settings' foot),
 *        and the door opens the licence cover, which reads what this
 *        Studio holds from the shell
 *   lp2  the cover says the licence publishing acts on, the relay grant's end (shown nowhere else),
 *        as a trial where the grant is not paid, "not open" where there is none, and when it was last checked, with Check
 *        now only once activated
 *   lp3  MOVED (a signed-out Studio shows its door alone, so the cover's own way in is gone): where a provider is offered and nobody signed in, the cover
 *        offers the door's Sign in, which opens the door; a Studio activated before sign-in (by a purchase key, an address's code
 *        or a trial by code) meets the same door; signed in, or with no provider, there is no way in here; and nowhere a field or a
 *        solid press
 *   lp6  a key made again is said, and signing in again moves the licence; Check now asks the shell, and its refusal is said in
 *        the cover with nothing else changed
 *   lp7  in Polish every word of the cover is the table's pair, the screen is ready, and a seat is "miejsce", never a desk's word
 *   lp8  the cover's licence line says a trial and its end, and a paid licence's end, in English and in Polish
 *   lp9  plants: each line of the cover a careless edit would break, changed in a copy of the page, turns its leg red
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadPage } from "./page-stand-in.mjs";
import { textHolder } from "./ui-code.mjs";
import { dayWords } from "./date-words.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const APP = fs.readFileSync(path.join(ROOT, "ui", "app.js"), "utf8");
const EXPECTED = 30;

let asserted = 0, failed = 0;
function check(cond, line) {
  asserted++;
  if (cond) process.stdout.write("  ok   " + line + "\n");
  else { failed++; process.stdout.write("  FAIL " + line + "\n"); }
}
const el = (attrs) => ({ getAttribute: (k) => (attrs[k] == null ? null : attrs[k]) });
/* Markup as read: tags gone, entities back, and the no-break space fill() binds a number with read as a space. */
const text = (h) => String(h || "").replace(/<[^>]*>/g, "").split("&quot;").join('"').split("&#39;").join("'")
  .split("&lt;").join("<").split("&gt;").join(">").split("&amp;").join("&").split(String.fromCharCode(160)).join(" ");

const HELD = { licence: { status: "active", org: "Kappa Tools", seats: 2, devicesEach: 3, updatesUntil: "2027-11-02",
  released: null, trial: null }, grant: { until: "2026-12-09", paid: true }, by: "key", checked: "2026-10-25",
  keyChanged: false, hasKey: true, signing: { keyId: "studio-1", print: "abcd" } };
const NONE = { licence: { status: "none", trial: null },
  grant: null, by: null, checked: null, keyChanged: false, hasKey: false, signing: { keyId: "", problem: null } };
const clone = (o) => JSON.parse(JSON.stringify(o));

/** The page over `source`, its licence channels answering from `answers` (a channel's name to a function of its arguments). */
function pageWith(source, answers, lang) {
  const calls = [];
  const on = (name, dflt) => (...a) => { calls.push([name].concat(a)); return Promise.resolve((answers[name] || dflt)(...a)); };
  const api = {
    signing: () => Promise.resolve({ error: null, signing: { keyId: "", problem: null } }),
    licence: on("licence", () => Object.assign({ error: null }, clone(NONE))),
    licenceCheck: on("licenceCheck", () => Object.assign({ error: null }, clone(HELD))),
  };
  const home = loadPage({ api, uiLang: lang || "en", source });
  const P = home.page;
  P.S.host = { version: "0.1.0", tour: { offered: true }, langs: [], signing: { keyId: "", problem: null } };
  P.paint();
  return { home, P, calls, dlg: () => home.node("#dlg").innerHTML };
}
const flush = () => new Promise((r) => setTimeout(r, 0));
const foot = (h) => (/<div class="foot">(.*)<\/div>$/.exec(String(h)) || [])[1] || "";
const solid = (h) => { const m = /<button class="btn solid" data-act="([^"]+)">(.*?)<\/button>/.exec(foot(h)); return m ? { act: m[1], said: text(m[2]) } : null; };

async function legs(source, ck) {
  const leg = async (id, fn) => { try { await fn(); } catch (e) { ck(false, id + " threw: " + (e && e.stack ? e.stack.split("\n").slice(0, 2).join(" / ") : e)); } };

  await leg("lp1", async () => {
    const w = pageWith(source, {});
    await w.P.ACTS.settings();
    if (w.P.S.sx) { w.P.S.sx.sec = "teams"; w.P.paint(); }
    const page = w.home.node("#main").innerHTML;
    const row = (/<div class="sx-row" data-row="licence">(.*?)<\/div><\/div>/.exec(page) || [])[1] || "";
    ck(w.P.S.screen === "settings" && /<b>Licence<\/b>/.test(row) && /data-act="licence">Licence…<\/button>/.test(row),
      "lp1a the Settings tab's Teams and keys page carries the Licence row with its door, Licence…: " + JSON.stringify(text(row)));
    await w.P.ACTS.licence(el({ "data-act": "licence" }));
    ck(w.P.S.cover === "licence" && w.calls.length === 1 && w.calls[0][0] === "licence" && /<h2>Licence<\/h2>/.test(w.dlg()),
      "lp1b the door opens the licence cover, which reads what this Studio holds from the shell: " + JSON.stringify(w.calls));
  });

  await leg("lp2", async () => {
    const w = pageWith(source, { licence: () => Object.assign({ error: null }, clone(HELD)) });
    await w.P.ACTS.licence();
    const h = text(w.dlg());
    ck(h.indexOf("Kappa Tools, seats: 2, computers with Studio per person: 3, updates until " + dayWords("2027-11-02", false)) >= 0,
      "lp2a the licence row is the publish window's own line: " + JSON.stringify(h.slice(0, 160)));
    ck(h.indexOf("Until " + dayWords("2026-12-09", false)) >= 0 && h.indexOf("for the trial") < 0
      && h.indexOf("Renewed automatically while the licence is paid.") >= 0,
      "lp2b the relay row names the grant's end, the day the lead would otherwise not see");
    ck(h.indexOf(dayWords("2026-10-25", false)) >= 0 && /data-act="lic-check"/.test(w.dlg()),
      "lp2c the last check is named, with Check now beside it");
    const t = pageWith(source, { licence: () => Object.assign({ error: null }, clone(HELD), { grant: { until: "2026-11-08", paid: false }, by: "trial" }) });
    await t.P.ACTS.licence();
    ck(text(t.dlg()).indexOf("Until " + dayWords("2026-11-08", false) + ", for the trial") >= 0, "lp2d a grant not paid is said as the trial's");
    const n = pageWith(source, {});
    await n.P.ACTS.licence();
    const nh = text(n.dlg());
    ck(nh.indexOf("None for this Studio") >= 0 && nh.indexOf("not yet") >= 0 && !/data-act="lic-check"/.test(n.dlg())
      && !/Evaluation|evaluation/.test(nh),
      "lp2e with nothing held: no licence line, the relay not open, not yet checked, and no Check now");
  });

  await leg("lp3", async () => {
    const offered = { signIn: ["microsoft", "google"] };
    const m = pageWith(source, { licence: () => Object.assign({ error: null }, clone(HELD), offered, { works: true }) });
    await m.P.ACTS.licence();
    const mh = text(m.dlg());
    ck(m.P.S.cover === "licence" && !/data-act="door-open"/.test(m.dlg()) && mh.indexOf("Kappa Tools") >= 0 && mh.indexOf("Until " + dayWords("2026-12-09", false)) >= 0,
      "lp3a a Studio that works: the cover says what it holds, with no way in of its own: "
      + JSON.stringify(mh.slice(0, 240)));
    const atDoor = (w) => w.P.S.cover === null && !w.dlg() && /data-signin-door/.test(w.home.node("#main").innerHTML);
    const o = pageWith(source, { licence: () => Object.assign({ error: null }, clone(HELD), offered, { works: false }) });
    await o.P.ACTS.licence();
    const n0 = pageWith(source, { licence: () => Object.assign({ error: null }, clone(NONE), offered) });
    await n0.P.ACTS.licence();
    ck(atDoor(o) && atDoor(n0), "lp3b nobody signed in and Studio not working, an activation before sign-in included: the door stands, and no cover");
    await n0.P.ACTS["door-open"]();
    ck(atDoor(n0) && n0.P.S.signDoor === "open", "lp3c the door stays the door: " + JSON.stringify([n0.P.S.cover, n0.P.S.signDoor]));
    const n = pageWith(source, { licence: () => Object.assign({ error: null }, clone(NONE), offered, { works: true }) });
    await n.P.ACTS.licence();
    const z = pageWith(source, { licence: () => Object.assign({ error: null }, clone(NONE)) });
    await z.P.ACTS.licence();
    const zm = pageWith(source, { licence: () => Object.assign({ error: null }, clone(HELD)) });
    await zm.P.ACTS.licence();
    ck(!/data-lic-signin|data-act="door-open"/.test(z.dlg() + zm.dlg()) && text(zm.dlg()).indexOf("Kappa Tools") >= 0,
      "lp3d with no provider offered there is no way in from the cover, and what is held is still said");
    const si = pageWith(source, { licence: () => Object.assign({ error: null }, clone(HELD), offered, { by: "signin", provider: "microsoft" }) });
    await si.P.ACTS.licence();
    ck(!/data-lic-signin/.test(si.dlg()), "lp3e signed in, the cover offers no way in");
    const all = [m, n, z, zm, si].map((w) => w.dlg()).join("");
    ck(!/<input/.test(all) && [m, n, z, zm, si].every((w) => !solid(w.dlg())) && !/Activate|purchase|Purchase|code from the email/.test(text(all)),
      "lp3f nowhere a field, a solid press, a purchase key, an address or a code");
    const acct = (w) => { w.P.S.screen = "settings"; w.P.S.sx = { sec: "account", q: "" }; return text(w.P.__get("settingsPageHtml")()); };
    const am = acct(m), an = acct(n);
    ck(am.indexOf("Not signed in") >= 0 && am.indexOf("Sign in to use Etiuda Studio.") >= 0
      /* Moved: one wording (was: "Signing in gives this account its Studio seat, on any computer it signs in on, up to three."). */
      && an.indexOf("Sign in to use Etiuda Studio.") >= 0,
      "lp3g Settings' Account says its one line beside its providers, to a Studio activated before sign-in as to one that was not");
  });

  await leg("lp6", async () => {
    const w = pageWith(source, { licence: () => Object.assign({ error: null }, clone(HELD), { keyChanged: true, grant: null }) });
    await w.P.ACTS.licence();
    /* The sentence is the table's key; the cover shows it whole, and nothing of the longer note it replaced. */
    const KEY_CHANGED = "This Studio's licence was issued before its signing changed. Sign in again to renew it.";
    ck(w.home.sandbox.STUDIO_T.table().plain.indexOf(KEY_CHANGED) >= 0
      && text(w.dlg()).indexOf(KEY_CHANGED) >= 0 && w.dlg().indexOf("data-key-changed") >= 0
      && text(w.dlg()).indexOf("Use another account") < 0 && text(w.dlg()).indexOf("which needs the old key") < 0,
      "lp6a a key made again is said: the licence was issued before the signing changed, and signing in again renews it");
    await w.P.ACTS["lic-check"]();
    ck(w.calls[1] && w.calls[1][0] === "licenceCheck" && text(w.dlg()).indexOf("Until " + dayWords("2026-12-09", false)) >= 0,
      "lp6b Check now asks the shell and repaints what it answers");
    const said = "The licence service could not be reached, so nothing was changed. Try again later.";
    const r = pageWith(source, { licence: () => Object.assign({ error: null }, clone(HELD)), licenceCheck: () => ({ error: said, said: { frame: said, vars: {} } }) });
    await r.P.ACTS.licence();
    await r.P.ACTS["lic-check"]();
    const rh = text(r.dlg());
    ck(rh.indexOf(said) >= 0 && rh.indexOf("Until " + dayWords("2026-12-09", false)) >= 0 && rh.indexOf("Kappa Tools") >= 0,
      "lp6c a refusal of Check now is said in the cover, and what is held stays as it was");
  });

  await leg("lp7", async () => {
    const w = pageWith(source, { licence: () => Object.assign({ error: null }, clone(HELD), { signIn: ["microsoft"], works: true }) }, "pl");
    await w.P.ACTS.licence();
    const all = text(w.dlg());
    const T = w.home.sandbox.STUDIO_T;
    ck(T.ready("licence") === true && all.indexOf("Licencja") >= 0 && all.indexOf("Do " + dayWords("2026-12-09", true)) >= 0
      && all.indexOf("Sprawdź teraz") >= 0,
      "lp7a in Polish the cover is the table's words, and the screen is ready: " + JSON.stringify(all.slice(0, 200)));
    const english = ["Licence", "Until", "Sign in", "Checked", "Check now"]
      .filter((x) => new RegExp("(^|[^A-Za-z])" + x + "([^A-Za-z]|$)").test(all));
    ck(english.length === 0 && /miejsca: 2/.test(all) && !/stanowisk/.test(all),
      "lp7b no English is left, and the seats are \"miejsca\", never a desk's word: " + JSON.stringify(english));
  });

  await leg("lp8", async () => {
    const w = pageWith(source, {});
    /* A trial is a signed licence (src/licence.mjs TRIAL_KIND): a licence until its end, then the one calm sentence. */
    const trial = { until: "2026-11-08", ends: Date.UTC(2026, 10, 8, 13), signed: true };
    const live = w.P.licenceSaid({ status: "trial", trial: Object.assign({ over: false }, trial) });
    const ended = w.P.licenceSaid({ status: "trial-ended", paused: true,
      trial: Object.assign({ over: true }, trial) });
    ck(text(live) === "Trial licence until " + dayWords("2026-11-08", false) && text(ended) === "The trial has ended. Catalogs open again once a licence is bought." && !/Evaluation/.test(text(live) + text(ended)),
      "lp8b the cover says a trial's licence and its end, and after the end the door's sentence, never evaluation: "
      + JSON.stringify([text(live), text(ended)]));
    const pl = pageWith(source, {}, "pl");
    await pl.P.ACTS.licence();
    const plEnded = pl.P.licenceSaid({ status: "trial-ended", paused: true, trial: Object.assign({ over: true }, trial) });
    const plLive = pl.P.licenceSaid({ status: "trial", trial: Object.assign({ over: false }, trial) });
    ck(text(plEnded) === "Okres próbny zakończył się. Katalogi otworzą się ponownie po zakupie licencji."
      && text(plLive) === "Licencja próbna do dnia " + dayWords("2026-11-08", true),
      "lp8c and in Polish they are the table's pairs: " + JSON.stringify([text(plLive), text(plEnded)]));
    const none = [w, pl].map((p) => p.P.licenceSaid({ status: "none", paused: false, trial: null }));
    const over = [w, pl].map((p) => p.P.licenceSaid({ status: "paid-ended", paused: true, paidUntil: "2026-12-01", trial: null }));
    ck(none.join("") === "" && JSON.stringify(over) === JSON.stringify(["The licence has ended", "Licencja wygasła"]),
      "lp8d with no licence the line says nothing of its own, and after a paid one's end it says that: " + JSON.stringify([none, over]));
    const lapsed = { status: "active", paused: false,
      org: "Kappa Tools", seats: 2, devicesEach: 3, updatesUntil: "2025-06-01" };
    const lapsedEn = w.P.licenceSaid(lapsed), lapsedPl = pl.P.licenceSaid(lapsed);
    ck(text(lapsedEn) === "Kappa Tools, seats: 2, computers with Studio per person: 3, updates until " + dayWords("2025-06-01", false)
      && text(lapsedPl) === "Kappa Tools, miejsca: 2, komputery z Etiudą Studio na osobę: 3, aktualizacje do " + dayWords("2025-06-01", true)
      && !/valuation|oceny/.test(text(lapsedEn) + text(lapsedPl)),
      "lp8f a licence whose updates ended long ago reads as any licence, in English and in Polish, with no mark: "
      + JSON.stringify([text(lapsedEn), text(lapsedPl)]));
  });
}

/* One line of ui/app.js, changed in a copy. `reds` are the legs that must read red against it. */
const PLANTS = [
  { name: "no-door", reds: ["lp1a"], from: "sxRow(\"licence\", \"licence\", T(\"Licence\"), \"\", sxBtn(\"licence\", T(\"Licence…\")))", to: "\"\"" },
  { name: "no-end", reds: ["lp2b"], from: "      : g.paid ? esc(T(\"Until {DATE}\", { DATE: day(g.until) }))", to: "      : g.paid ? esc(T(\"Until\"))" },
  { name: "trial-as-paid", reds: ["lp2d"], from: "      : esc(T(\"Until {DATE}, for the trial\", { DATE: day(g.until) }));",
    to: "      : esc(T(\"Until {DATE}\", { DATE: day(g.until) }));" },
  { name: "refusal-unsaid", reds: ["lp6c"], from: "    if (!r || r.error) { S.err = errOf(r); paintCover(); return false; }", to: "    if (!r || r.error) { S.err = null; paintCover(); return false; }" },
  { name: "door-not-alone", reds: ["lp3b"], from: "const signedOut = () => !!S.lic && studioDoorState(S).state === \"first\";", to: "const signedOut = () => false;" },
  { name: "rekey-unsaid", reds: ["lp6a"], from: "(n.keyChanged ?", to: "(false ?" },
  { name: "trial-as-evaluation", reds: ["lp8b", "lp8c"], from: "      : l.status === \"trial-ended\" ? T(", to: "      : false ? T(" },
];

async function main() {
  await legs(APP, check);
  for (const p of PLANTS) {
    let at;
    try { at = textHolder(ROOT, "ui/app.js", p.from); } catch (e) { check(false, "lp9 plant " + p.name + ": " + e.message); continue; }
    const text = fs.readFileSync(path.join(ROOT, at), "utf8"), n = text.split(p.from).length - 1;
    if (n !== 1) { check(false, "lp9 plant " + p.name + ": the line it changes is in " + at + " " + n + " times, not once"); continue; }
    const seen = [];
    await legs({ [at]: text.split(p.from).join(p.to) }, (cond, line) => { if (!cond) seen.push(String(line).split(" ")[0]); });
    check(p.reds.every((id) => seen.includes(id)), "lp9 plant " + p.name + " turns " + p.reds.join(" and ") + " red: " + JSON.stringify(seen));
  }
  process.stdout.write("#counts checks=" + asserted + " failed=" + failed + " expected=" + EXPECTED + " plants=" + PLANTS.length + "\n");
  if (asserted !== EXPECTED) { process.stdout.write("SUITE DID NOT COMPLETE: " + asserted + " of " + EXPECTED + "\n"); return 78; }
  process.stdout.write("licence-page  " + asserted + " assertion(s), " + failed + " failure(s)\n");
  return failed ? 1 : 0;
}
main().then((c) => process.exit(c), (e) => { process.stderr.write(String(e && e.stack || e) + "\n"); process.exit(2); });
