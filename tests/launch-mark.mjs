/* THE LOGO IN STUDIO AND THE SCREEN WITH NO CATALOG.
 *
 *     node tests/launch-mark.mjs
 *
 * Node only, no window: the page's code runs on tests/page-stand-in.mjs. How a mark is painted is logo.js's, which the desk's
 * tests/mark-layout.mjs runs; Studio holds the same bytes, pinned here. Claims, one section each:
 *   1  with no catalog of the person's own, Overview asks where the replies are, with the four ways in as its answers, the
 *      folder and a trial's end under them; Library with no catalog shows the same
 *   2  that screen stands the still mark beside its question, and a screen with projects shows neither
 *   3  each start of Studio plays the opening before it asks its host anything, on Studio's quiet switch, with the screen's
 *      search taking a first key; its work is ready only once the first screen is painted
 *   4  the drawing is the logo set's file and logo.js the desk's, byte for byte; Studio draws no mark from its pin; the app icon,
 *      the installer's two still pictures and the sign-in landing's three marks are the set's
 *   7  the band's mark is wired once at the start, on Studio's quiet switch; About and the sign-in screen take the still mark;
 *      the system's switch turned off again reaches the band's mark (7c)
 */
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadPage } from "./page-stand-in.mjs";
import { uiCode } from "./ui-code.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const EXPECTED = 23;

let asserted = 0, failed = 0;
function check(cond, line) {
  asserted++;
  if (cond) process.stdout.write("  ok   " + line + "\n");
  else { failed++; process.stderr.write("  FAIL " + line + "\n"); }
}
const settle = (ms) => new Promise((r) => setTimeout(r, ms || 10));
const thrown = [];
process.on("unhandledRejection", (e) => { thrown.push(String(e && e.stack || e).slice(0, 300)); });

/* A name the page lacks throws: such a hook is skipped, so a tree without the launch fails its legs rather than the file. */
const put = (pg, n, v) => { try { pg.__set(n, v); } catch (e) { /* absent in this source */ } };
const take = (pg, n) => { try { return pg.__get(n); } catch (e) { return () => undefined; } };
/** A class list that keeps what is put on it: the stand-in's own is a no-op. */
function classes() {
  const set = new Set();
  return { set, add: (c) => set.add(c), remove: (c) => set.delete(c), contains: (c) => set.has(c), toggle() {} };
}
/** The page with an opening and a logo of the leg's own, recording what Studio asks of them. */
function withMark(opts) {
  const P = loadPage(opts || {}), asked = [];
  P.sandbox.StudioOpening = { openingMark: (o) => { asked.push(["opening", o]); return {}; } };
  const real = P.sandbox.EtiudaLogo;
  P.sandbox.EtiudaLogo = Object.assign({}, real, { wireHeaderMark: (o) => asked.push(["band", o]), wireStillMarks: (app) => asked.push(["still", app]) });
  P.doc.body.classList = classes();
  return { P, asked };
}
const blockOf = (html) => { const m = /<div class="(?:dashed )?none(?: [\w-]+)*">/.exec(html); return m ? html.slice(m.index) : ""; };

/* ---- 1 and 2: the empty Projects screen ---- */
{
  const { P } = withMark();
  const S = P.page.S;
  S.screen = "projects"; S.projects = []; S.root = "C:\\Projects"; S.rootMissing = false; S.q = "";
  take(P.page, "paintProjects")();
  const html = P.node("#main").innerHTML, block = blockOf(html);
  const rows = (s) => (s.match(/data-act="[^"]+"/g) || []).map((a) => a.slice(10, -1));
  check(block.indexOf("Where are your team&#39;s replies now?") >= 0 && !/<h1>Overview/.test(html) && /Catalogs are kept in C:\\Projects\./.test(block),
    "1a the empty Overview asks where the replies are now, with no heading of its own above it, and names the catalogs folder");
  check(rows(block).join() === "bring,open-catalog,new,practice-add" && block.indexOf("sample") < 0 && html.indexOf('data-act="team-new"') < 0,
    "1b its four answers are the ways in, in order, and it offers no New team: " + JSON.stringify(rows(block)));
  S.lic = { licence: { status: "trial", trial: { until: "2031-03-09" } } };
  take(P.page, "paintProjects")();
  const trial = blockOf(P.node("#main").innerHTML);
  S.lic = { licence: { status: "active" } };
  take(P.page, "paintProjects")();
  check(/The trial runs until\s9\sMar/.test(trial.replace(/\u00a0/g, " ")) && !/trial runs/.test(blockOf(P.node("#main").innerHTML)),
    "1c a trial's end stands under the answers, and a licence that is no trial has no such line");
  S.home = "library";
  take(P.page, "paintProjects")();
  const libEmpty = blockOf(P.node("#main").innerHTML);
  check(rows(libEmpty).join() === "bring,open-catalog,new,practice-add", "1d and Library shows the same answers when no catalog exists: " + JSON.stringify(rows(libEmpty)));
  S.home = "overview";
  S.rootMissing = true;
  take(P.page, "paintProjects")();
  const missing = blockOf(P.node("#main").innerHTML);
  check(/The catalogs folder is missing: C:\\Projects\. The first catalog makes it\./.test(missing)
        && rows(missing).join() === "bring,open-catalog,new,practice-add,pick-root",
    "1e a folder the person chose and that is gone is said, with Change folder after the answers: " + JSON.stringify(rows(missing)));
  S.rootMissing = false;
  take(P.page, "paintProjects")();
  const practice = { dir: "C:\\Projects\\p", name: "Practice catalog", practice: true, counts: { cards: 3 }, rev: 0 };
  S.projects = [practice];
  take(P.page, "paintProjects")();
  const tried = blockOf(P.node("#main").innerHTML);
  S.projects = [practice, { dir: "C:\\Projects\\a", name: "a", counts: { cards: 3 }, rev: 0 }];
  take(P.page, "paintProjects")();
  check(/Back to the practice catalog/.test(tried) && blockOf(P.node("#main").innerHTML) === "",
    "1f with the practice catalog alone the question stands and offers the way back to it; with a catalog of their own it is gone");
  S.projects = [];
  take(P.page, "paintProjects")();
  P.page.paintChrome();
  P.page.paintRail();
  const chrome = P.node("#chrome").innerHTML;
  const rail = P.node("#rail").innerHTML;
  check(!/data-act="new"/.test(chrome) && !/data-act="bring"/.test(chrome) && !/data-act="pick-root"/.test(chrome)
        && /data-act="bring"/.test(rail) && !/data-act="pick-root"/.test(rail) && /id="q"/.test(chrome),
    "1E CONTROL: the chrome above it holds Search catalogs alone (the band's plus makes a catalog) and the rail holds Import replies and no Change catalogs folder (that stays in Settings)");
  take(P.page, "paintProjects")();
  check(blockOf(P.node("#main").innerHTML).startsWith('<div class="none fh-none"><div class="fd-mark fh-mk" aria-hidden="true"><canvas is="etiuda-mark" aria-hidden="true"></canvas></div>'),
    "2a the still mark stands beside the question, and paints itself");
  S.projects = [{ dir: "C:\\Projects\\a", name: "a", counts: { cards: 3 }, rev: 0 }];
  take(P.page, "paintProjects")();
  const ovWithProj = blockOf(P.node("#main").innerHTML);
  S.home = "library";
  take(P.page, "paintProjects")();
  const libWithProj = blockOf(P.node("#main").innerHTML);
  check(ovWithProj === "" && libWithProj === "" && !/etiuda-mark/.test(P.node("#main").innerHTML),
    "2C CONTROL: once a project exists neither Overview nor Library shows the block, its rows or its mark");

  /* ---- 1f & 1g: the sample is no press and no words, and it lands as an ordinary catalog ---- */
  /* Was: 1f the sample press's label and sentence match the copywriter's bytes in English and Polish; 1g pressing Open the sample
     catalog shows the upgrade cover and lands a project with the fetched file's cards and tags. */
  {
    const EN_LABEL = "Open the sample catalog";
    const PL_LABEL = "Otwórz przykładowy katalog";
    const enP = loadPage({ uiLang: "en" }), plP = loadPage({ uiLang: "pl" });
    const lang = fs.readFileSync(path.join(ROOT, "ui", "lang.js"), "utf8");
    check(plP.sandbox.STUDIO_T.T(EN_LABEL) === EN_LABEL && lang.indexOf(PL_LABEL) < 0 && lang.indexOf("A made-up shop's catalog") < 0
          && enP.sandbox.STUDIO_T.T(EN_LABEL) === EN_LABEL,
      "1f the sample press's label and sentence are in neither language's table: the label is no longer translated");
  }
}

/* ---- 3: the launch at each start ---- */
{
  const order = [];
  let readyAt = null;
  const api = { host: async () => { order.push("host"); return { theme: "light", tabs: [] }; } };
  const { P, asked } = withMark({ api });
  const pg = P.page;
  P.sandbox.StudioOpening = { openingMark: (o) => { order.push("launch"); asked.push(["opening", o]); o.ready.then(() => { readyAt = order.length; }); return {}; } };
  put(pg, "varsLoad", () => Promise.resolve(null));
  put(pg, "loadProjects", async () => { order.push("projects"); });
  put(pg, "restoreTabs", async () => false);
  put(pg, "paint", () => { order.push("paint"); });
  put(pg, "tourInvitePaint", () => {});
  put(pg, "chooseLang", () => {});
  const boot = take(pg, "boot");
  const running = boot();
  check(order[0] === "launch", "3a the opening starts before Studio asks its host anything: " + JSON.stringify(order));
  await running; await settle();
  const o = (asked.find((a) => a[0] === "opening") || [])[1] || {};
  check(o.still === take(pg, "motionOff"), "3b on Studio's quiet switch");
  check(o.focus && o.focus() === P.node("#q"), "3d the screen's search takes a first key");
  check(JSON.stringify(order) === JSON.stringify(["launch", "host", "projects", "paint"]) && readyAt === 4,
    "3e its work is ready only once the first screen is painted: " + JSON.stringify(order) + ", ready after " + readyAt);
}

/* ---- 4: whose bytes the drawings are ---- */
{
  const sha = (b) => crypto.createHash("sha256").update(b).digest("hex"), rd = (rel) => fs.readFileSync(path.join(ROOT, rel));
  /* The logo set's files; the drawing and logo.js stand in the desk too, which pins the same two hashes. */
  const SET = {
    "ui/turning.js": "5a03865d0d4ed06daf79f35cdb2d454edace7bf26c37f6398cc9bae7010df306",
    "packaging/etiuda-studio.ico": "ebed58807201d2282174c33054e949fcbb4de7e5c51d98c210fbe6970ad851e9",
    "packaging/installer/installerSidebar.bmp": "a09e73957f1431be941530e92d9a543b7a8cc2d3f909385b565f5520faa9afd9",
    "packaging/installer/installerHeader.bmp": "8f5267792bd3a6ce67ec5ef92f29f97bc6c9dd49a0e4144be4ac344e1fd00ee1",
  };
  const LOGO = "504cce25dec6a6852e4aae4395fac7eff7079b8881d67df77d35b18a2c0775d7";
  const off = Object.keys(SET).filter((f) => sha(rd(f)) !== SET[f]);
  check(off.length === 0, "4a the drawing, the app icon and the installer's two still pictures are the logo set's files: " + (off.length ? "differ: " + off.join(", ") : Object.keys(SET).length + " equal"));
  /* The pin holds logo.js from the commit that brought it: until then there is nothing to compare with. */
  const pinned = path.join(ROOT, "engine", "pinned", "src", "modules"), beside = ["turning.js", "logo.js"].filter((f) => fs.existsSync(path.join(pinned, f)));
  check(sha(rd("ui/logo.js")) === LOGO && beside.every((f) => sha(fs.readFileSync(path.join(pinned, f))) === sha(rd("ui/" + f))),
    "4b logo.js is the bytes the desk holds; a change is made in both trees together" + (beside.length ? ", and the pin's are the same" : " (the pin has none yet)"));
  check(!/engine\/pinned\/src\/modules\/(fifth|launch-mark|logo|turning)\.js/.test(uiCode(ROOT)), "4c and Studio takes no mark from its pin");
  const LAND = { band: "eec4a8de7ddc1d8b7b2fb74ff03faceb25f95bd14bbbf2f6a03de8c0269714a6",
    light: "901f30010083066b53ce97e1e78fddbf7d1091db7f5068063cca5e8f31288cc8", dark: "ab0896459d83586b4d112cecaa3f7585e74b08d9bb5379ae40e0057ec807ac30" };
  const marks = (/const SIGNIN_LANDING_MARKS = \{[\s\S]*?\n\};/.exec(rd("shell/main.js").toString("utf8")) || [""])[0];
  const wrong = Object.keys(LAND).filter((k) => sha((new RegExp("\\n  " + k + ": '([^'\\n]*)',\\n").exec(marks) || [])[1] || "") !== LAND[k]);
  check(wrong.length === 0, "4d the sign-in landing's marks, white on the band and Studio's colours for each ground, are the set's drawings: " + (wrong.join(", ") || "3 equal"));
}

/* ---- 7: the band's mark and the still ones ---- */
{
  const { P, asked } = withMark();
  take(P.page, "markStart")();
  const band = asked.filter((a) => a[0] === "band"), still = asked.filter((a) => a[0] === "still");
  check(band.length === 1 && band[0][1].canvas === P.node("#band .brand .mark") && band[0][1].still === take(P.page, "motionOff"),
    "7a the band's mark is wired once, on Studio's quiet switch");
  check(still.length === 1 && still[0][1] === "studio" && take(P.page, "markHtml")() === '<canvas is="etiuda-mark" aria-hidden="true"></canvas>',
    "7b and the marks that stand still, in Studio's colours, are what About, the sign-in screen and the home are given");
}

/* ---- 7c: the system's switch, turned off again, gives the band's mark a word (wireHeaderMark hears a root class) ---- */
{
  // a window opened under the switch, then the switch turned off, on, off: the root's class changes at every flip
  const Q = withMark(), heard = [], set = new Set(), words = [], mq = { matches: true, addEventListener: (t, f) => heard.push([t, f]) };
  Q.P.sandbox.matchMedia = () => mq;
  Q.P.doc.documentElement.classList = { add() {}, remove() {}, contains: (c) => set.has(c),
    toggle: (c, on) => { const was = set.has(c); if (on) set.add(c); else set.delete(c); if (was !== set.has(c)) words.push(on); } };
  take(Q.P.page, "markStart")();
  const flips = heard.filter((h) => h[0] === "change");
  [false, true, false].forEach((m) => { mq.matches = m; flips.forEach((h) => h[1]()); });
  check(flips.length >= 1 && JSON.stringify(words) === "[true,false,true,false]",
    "7c the system's quiet switch reaches the root as a changed class at the start and at every flip, so the band turns again when it is turned off: " + JSON.stringify(words));
}

check(thrown.length === 0, "5 nothing the page ran threw on the stand-in" + (thrown.length ? ": " + thrown.join(" | ") : ""));
check(asserted + 1 === EXPECTED, "6 every leg ran: " + (asserted + 1) + " of " + EXPECTED + " assertion(s)");
process.stdout.write("launch-mark: " + asserted + " assertion(s), " + failed + " failure(s)\n");
process.exit(failed ? 1 : 0);
