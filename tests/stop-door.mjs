/* A STUDIO THAT DOES NOT WORK IS SAID AT THE DOOR: node tests/stop-door.mjs
 *
 * The page runs on tests/page-stand-in.mjs with the shell's answers stood in; the shell's own reason is sliced from shell/main.js.
 * A catalog's open that the shell's gate refuses as "stopped" goes to the door on the home screen, never to the moved-folder
 * screen, whose acts the gate refuses too; and the door names why this Studio holds no seat it takes.
 *
 *   sd1  a tab pressed while the page still holds a licence that works, and the shell refuses the open as stopped: the licence is
 *        read again and the door stands on the home screen, the tab kept in the band and no moved-folder screen drawn
 *   sd2  a tab pressed while the licence held says Studio does not work: asked first, nothing is sent to open, and the door stands
 *   sd3  CONTROLS: a licence held as not working that the shell now says works opens as before, a folder gone landing on the
 *        moved-folder screen; a stopped refusal on a Studio that offers no sign-in, which draws no door, keeps that screen too
 *   sd4  on the moved-folder screen Change catalogs folder… refused for any other reason says the refusal on that screen, which stays;
 *        refused as stopped it goes to the door
 *   sd5  Point to this catalog's folder… refused as stopped goes to the door; refused for any other reason it is said on the screen
 *   sd6  at the launch, the tab that was on screen refused as stopped stays in the band, and the door stands
 *   sd7  the door and Account's Seat row name the shell's reason a seat held is not taken (update, refused, expired, key), in English
 *        and in Polish, and say no licence only where there is no such reason
 *   sd8  the shell: checkOwnSeat's answer read as that reason (a must this build does not understand is "update"), licenceShown
 *        handing it as `unseated` on a Studio holding no seat and never on one that works, and licenceNow passing seatWhyNow's reason
 *   sd9  where that reason is the signing key, the signed-in door offers Sign in again with the same provider, and for no other reason
 *
 * Each guard is planted red in memory, the page's through tests/plant-copy.mjs pageLine and the shell's slice by its line; nothing
 * on disk is touched. ETIUDA_PLANTS=off skips that phase and counts each plant as skipped.
 *
 * Node only, no window. Exit 0 when every check holds, 1 when any fails.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadPage } from "./page-stand-in.mjs";
import { pageLine } from "./plant-copy.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const MAIN = fs.readFileSync(path.join(ROOT, "shell", "main.js"), "utf8");
const PLANTS_OFF = process.env.ETIUDA_PLANTS === "off";
const ONLY = process.env.STOP_DOOR_ONLY || "";
/* The string table's pairs (ui/lang.js, its PL block), so a sentence is read by its key and its Polish beside it. */
const TABLE = (() => {
  const t = fs.readFileSync(path.join(ROOT, "ui", "lang.js"), "utf8"), a = t.indexOf("const PL = {"), b = t.indexOf("const PL_FEW = {");
  return new Map([...t.slice(a, b).matchAll(/^ {4}("(?:[^"\\\n]|\\.)*"):\s*\n?\s*("(?:[^"\\]|\\.)*")/gm)].map((m) => [JSON.parse(m[1]), JSON.parse(m[2])]));
})();
const said = (start) => {
  const k = [...TABLE.keys()].filter((x) => x.startsWith(start));
  if (k.length !== 1) throw new Error("tests/stop-door.mjs: " + k.length + " keys of the table open with " + JSON.stringify(start));
  return { en: k[0], pl: TABLE.get(k[0]) };
};
const STOPPED = (/const STOPPED_SAID = ("[^"\n]+");/.exec(MAIN) || [])[1];
const STOP = { error: STOPPED ? JSON.parse(STOPPED) : "", said: { frame: STOPPED ? JSON.parse(STOPPED) : "", vars: {}, why: "stopped" }, disk: false };
const GONE = { error: "x", said: { frame: "{DIR} holds no catalog", vars: { DIR: "C:/studio/harbour" } }, disk: false };
const OTHER = { error: "The folder could not be read.", said: { frame: "The folder could not be read.", vars: {} }, disk: false };
const DIR = "C:/studio/harbour", ID = "c-harbour-lamps";
const OFFERED = ["microsoft", "google"];
const HOST = { version: "0.1.0", tour: { offered: true }, langs: [], signing: { keyId: "", problem: null }, signIn: OFFERED, signinDoor: true };
const lic = (works, over) => Object.assign({ licence: { status: "none", trial: null, unusable: null }, works, grant: null, by: "signin",
  provider: "microsoft", signIn: OFFERED, accountName: "Ada Lantern" }, over || {});
const plain = (h) => String(h || "").replace(/<svg[\s\S]*?<\/svg>/g, " ").replace(/<[^>]*>/g, " ").replace(/&#39;/g, "'").replace(/&quot;/g, '"')
  .replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let asserted = 0, failed = 0;
function check(ok, line) {
  asserted++;
  if (ok) process.stdout.write("  ok   " + line + "\n");
  else { failed++; process.stdout.write("  FAIL " + line + "\n"); }
}
function skip(line) { asserted++; process.stdout.write("  SKIP " + line + "\n"); }

/** The page over stand-in answers: `held` the licence the page holds, `now` what the shell's licence answers, `open`, `pick` and
 *  `point` the shell's answers to those acts; one tab, of a catalog whose id it remembers. */
function pageOver(o, sources) {
  const calls = [];
  const api = {
    licence: async () => { calls.push("licence"); return Object.assign({ error: null }, JSON.parse(JSON.stringify(o.now))); },
    open: async (d) => { calls.push("open"); return o.open ? o.open(d) : STOP; },
    projects: async () => ({ root: "C:/studio", projects: [] }),
    tabs: async () => ({ error: null }),
    pickRoot: async () => { calls.push("pickRoot"); return o.pick; },
    pointCatalog: async () => { calls.push("pointCatalog"); return o.point; },
    signing: async () => ({ error: null, signing: { keyId: "", problem: null } }),
    licenceSeats: async () => ({ error: null, seats: [], counts: null }),
    seatNames: async () => ({ error: null, names: {} }),
  };
  const home = loadPage({ api, uiLang: o.lang || "en", source: sources });
  const P = home.page;
  P.S.host = Object.assign({}, HOST, o.host || {});
  P.S.lic = o.held ? JSON.parse(JSON.stringify(o.held)) : null;
  P.S.tabs = [{ dir: DIR, name: "Harbour lamps", rev: 0, id: ID }];
  P.S.screen = "projects";
  const main = () => home.node("#main").innerHTML;
  const get = (n) => { try { return P.__get(n); } catch { return null; } };
  const door = () => P.S.screen === "projects" && !P.S.unopened && get("doorShown")() === true && main().indexOf("data-signin-door") >= 0
    && main().indexOf("data-unopened") < 0 && P.S.tabs.length === 1 && P.S.tabs[0].dir === DIR;
  const unopened = () => P.S.screen === "unopened" && !!P.S.unopened && P.S.unopened.dir === DIR && main().indexOf("data-unopened") >= 0;
  return { o, home, P, calls, main, get, door, unopened, act: async (name) => { await P.ACTS[name]({ getAttribute: () => null, closest: () => null }); await sleep(20); } };
}
/** The moved-folder screen on screen first, its open refused as a folder gone while Studio works. */
async function onUnopened(o, sources) {
  const p = pageOver(Object.assign({ held: lic(true), now: lic(true), open: () => GONE }, o), sources);
  await p.P.openDir(DIR);
  p.calls.length = 0;
  return p;
}

/* ---- the legs, each a function of the planted sources and shell text so a plant reads the same leg again ----------------- */
const LEGS = {
  async sd1(src) {
    const p = pageOver({ held: lic(true), now: lic(false) }, src.page);
    await p.P.openDir(DIR);
    return p.door() && p.calls.join() === "open,licence";
  },
  async sd2(src) {
    const p = pageOver({ held: lic(false), now: lic(false) }, src.page);
    await p.P.openDir(DIR);
    return p.door() && p.calls.join() === "licence";
  },
  async sd3(src) {
    const p = pageOver({ held: lic(false), now: lic(true), open: () => GONE }, src.page);
    await p.P.openDir(DIR);
    const q = pageOver({ held: lic(true), now: lic(false, { signIn: [] }), host: { signIn: [] } }, src.page);
    await q.P.openDir(DIR);
    return p.unopened() && p.calls.join() === "licence,open" && q.unopened() && q.calls.join() === "open,licence";
  },
  async sd4(src) {
    const p = await onUnopened({ pick: OTHER }, src.page);
    await p.act("pick-root");
    const shown = p.unopened() && /data-err[^>]*>The folder could not be read\.</.test(p.main()) && p.calls.join() === "pickRoot";
    const q = await onUnopened({ pick: STOP }, src.page);
    q.o.now = lic(false);
    await q.act("pick-root");
    return shown && q.door() && q.calls.join() === "pickRoot,licence";
  },
  async sd5(src) {
    const p = await onUnopened({ point: STOP }, src.page);
    p.o.now = lic(false);
    await p.act("point-catalog");
    const q = await onUnopened({ point: OTHER }, src.page);
    await q.act("point-catalog");
    return p.door() && p.calls.join() === "pointCatalog,licence"
      && q.unopened() && /data-point-said[^>]*>The folder could not be read\.</.test(q.main());
  },
  async sd6(src) {
    const p = pageOver({ held: null, now: lic(false) }, src.page);
    p.P.S.projects = [];
    await p.P.restoreTabs({ open: [{ dir: DIR, name: "Harbour lamps", rev: 0, id: ID }], on: DIR });
    await sleep(20);
    return p.door() && p.calls.join() === "open,licence";
  },
  async sd7(src) {
    const WORDS = {
      update: said("This account's seat needs a newer version of Studio"), refused: said("This account's seat on this computer could not be confirmed"),
      expired: said("This account's seat on this computer has lapsed"), key: said("Catalogs open again after a fresh sign-in"),
      none: said("This account holds no licence on this computer"),
    };
    const seen = [];
    for (const lang of ["en", "pl"]) {
      for (const why of ["update", "refused", "expired", "key", ""]) {
        const held = lic(false, { licence: { status: "none", trial: null, unusable: null, unseated: why || null } });
        const p = pageOver({ held, now: held, lang }, src.page);
        p.P.paint();
        const doorText = plain(p.main());
        p.P.S.screen = "settings"; p.P.S.sx = { sec: "account", q: "" };
        const html = p.get("settingsPageHtml") ? p.get("settingsPageHtml")() : "";
        const row = plain((/<div class="ac-kv" data-acct-cells>[\s\S]*?<\/div><\/div>(?:<p class="ac-n" data-seat-line>[\s\S]*?<\/p>)?/.exec(html) || [""])[0]);
        const want = WORDS[why || "none"][lang], others = Object.keys(WORDS).filter((k) => k !== (why || "none")).map((k) => WORDS[k][lang]);
        seen.push(doorText.indexOf(want) >= 0 && row.indexOf(want) >= 0 && others.every((x) => doorText.indexOf(x) < 0 && row.indexOf(x) < 0));
      }
    }
    return seen.every(Boolean) || (console.log("    sd7 " + JSON.stringify(seen)), false);
  },
  async sd8(src) {
    const fn = (head) => { const at = src.main.indexOf("\n" + head); return at < 0 ? "" : src.main.slice(at + 1, src.main.indexOf("\n}\n", at) + 2); };
    const whyOf = new Function(fn("function seatWhyOf(") + "\nreturn seatWhyOf;")();
    const shown = new Function("path", "dayOf", fn("function licenceShown(") + "\nreturn licenceShown;")(path, (ms) => new Date(ms).toISOString().slice(0, 10));
    const now = Date.UTC(2026, 11, 9), st = { by: "signin", licenceShown: { trialEnds: now + 10 * 86400000 } };
    const whys = [{ ok: true }, { ok: false, why: "must" }, { ok: false, why: "expired" }, { ok: false, why: "sig" }, { ok: false, why: "shape" }].map(whyOf);
    const none = ["refused", "update", "expired", "key", "none", ""].map((w) => shown({ status: "none" }, { by: "signin" }, false, now, w).unseated);
    const seated = shown({ status: "none" }, st, true, now, "refused");
    const passed = /const seatWhy = await seatWhyNow\(\);\n\s*return \{\n\s*licence: licenceShown\(lic, st, seatWhy === "", now, seatWhy\),/.test(src.main);
    return JSON.stringify(whys) === JSON.stringify(["", "update", "expired", "refused", "refused"])
      && JSON.stringify(none) === JSON.stringify(["refused", "update", "expired", "key", null, null])
      && seated.status === "trial" && seated.unseated === null && passed
      || (console.log("    sd8 " + JSON.stringify({ whys, none, seated: seated && seated.unseated, passed })), false);
  },
  async sd9(src) {
    const seen = [], words = { en: "Sign in again", pl: TABLE.get("Sign in again") };
    for (const lang of ["en", "pl"]) {
      for (const why of ["key", "refused", ""]) {
        const held = lic(false, { licence: { status: "none", trial: null, unusable: null, unseated: why || null } });
        const p = pageOver({ held, now: held, lang }, src.page);
        p.P.paint();
        const has = /<button class="btn sm solid" data-act="lic-signin" data-v="microsoft">([^<]*)<\/button>/.exec(p.main());
        seen.push(why === "key" ? !!has && has[1] === words[lang] : !has);
      }
    }
    return seen.every(Boolean) || (console.log("    sd9 " + JSON.stringify(seen)), false);
  },
};
const LINES = {
  sd1: "a tab refused as stopped, the page holding a licence that works: the licence read again, the door on the home screen, the tab kept",
  sd2: "a tab pressed while the licence held says Studio does not work: nothing sent to open, the door stands",
  sd3: "CONTROLS: a licence that now works opens as before (a folder gone on its screen); no door offered keeps the moved-folder screen",
  sd4: "Change catalogs folder… refused on the moved-folder screen is said there; refused as stopped it goes to the door",
  sd5: "Point to this catalog's folder… refused as stopped goes to the door; any other refusal is said on the screen",
  sd6: "at the launch, the tab on screen refused as stopped stays in the band and the door stands",
  sd7: "the door and the Seat row name why a seat held is not taken (update, refused, expired, key), English and Polish, and no licence only without a reason",
  sd8: "the shell reads checkOwnSeat's answer as that reason, licenceShown hands it as unseated only while no seat holds, and licenceNow passes it",
  sd9: "where the signing key is why, the signed-in door offers Sign in again, and for no other reason, English and Polish",
};
const PLANTS = [
  { leg: "sd2", ui: "stop-asked-first", line: "    void 0;" },
  { leg: "sd1", ui: "stop-open-door", line: "      void 0;" },
  { leg: "sd6", ui: "stop-launch-keeps", line: "        else S.tabs = S.tabs.filter((t) => t.dir !== k.on);" },
  { leg: "sd4", ui: "stop-root-door", line: "        void 0;" },
  { leg: "sd4", ui: "unopened-err", line: "    const rootSaid = \"\";" },
  { leg: "sd5", ui: "stop-point-door", line: "      void 0;" },
  { leg: "sd7", ui: "unseated-door", line: "        : false ? \"\"" },
  { leg: "sd7", ui: "unseated-seat-row", line: "        : false ? \"\"" },
  { leg: "sd8", shell: "seat-why-of", line: "  return \"refused\";" },
  { leg: "sd8", shell: "shown-unseated", line: "    unseated: null });" },
  { leg: "sd8", shell: "seat-why-shown", line: "    licence: licenceShown(lic, st, seatWhy === \"\", now)," },
];
function shellLine(mark, line) {
  const tag = "/* plant:" + mark + " */", lines = MAIN.split("\n"), hits = lines.map((l, i) => (l.indexOf(tag) >= 0 ? i : -1)).filter((i) => i >= 0);
  if (hits.length !== 1) return null;
  lines[hits[0]] = line;
  return lines.join("\n");
}

async function main() {
  const real = { page: undefined, main: MAIN };
  for (const id of Object.keys(LEGS)) {
    if (ONLY && ONLY !== id) continue;
    let ok = false;
    try { ok = !!(await LEGS[id](real)); } catch (e) { console.log("    " + id + " threw: " + String(e && e.stack || e).split("\n").slice(0, 3).join(" | ")); }
    check(ok, id + " " + LINES[id]);
  }
  if (!ONLY) {
    for (const p of PLANTS) {
      const mark = p.ui || p.shell;
      if (PLANTS_OFF) { skip("plant " + mark + " turns " + p.leg + " red (ETIUDA_PLANTS=off)"); continue; }
      const src = { page: undefined, main: MAIN };
      if (p.ui) src.page = pageLine(ROOT, p.ui, p.line); else src.main = shellLine(p.shell, p.line);
      if (!src.page && !src.main || (p.ui && !src.page)) { check(false, "plant " + mark + " is not on one line"); continue; }
      let red = false;
      try { red = !(await LEGS[p.leg](src)); } catch { red = true; }
      check(red, "plant " + mark + " turns " + p.leg + " red");
    }
  }
  const expected = Object.keys(LEGS).length + PLANTS.length;
  process.stdout.write("#counts checks=" + asserted + " failed=" + failed + " expected=" + expected + "\n");
  if (!ONLY && asserted !== expected) { process.stdout.write("SUITE DID NOT COMPLETE: " + asserted + " of " + expected + "\n"); process.exitCode = 1; }
  if (failed) process.exitCode = 1;
}
main();
