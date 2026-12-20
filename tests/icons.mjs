/* THE GLYPH SET, HELD TO ITS FOLDER, ITS INDEX AND THE SCREENS THAT ASK FOR IT.
 *
 *     node tests/icons.mjs
 *
 * THREE WAYS THIS GOES WRONG AND NONE OF THEM THROWS AT RUNTIME. A glyph edited in
 * tools/icons/ and never regenerated into ui/icons.js leaves the screens painting the old
 * drawing. A name mistyped in ui/app.js paints nothing at all, because STUDIO_ICONS.html
 * answers the empty string rather than throwing - a glyph must never be the reason a screen
 * fails to paint - so the button simply loses its picture and stays a word. And a drawing that
 * carries a colour of its own would ignore the theme, which nothing on the screen would say
 * either: it would be the right colour on one ground and wrong on the other.
 *
 * SO THE GENERATED FILE IS REGENERATED HERE AND COMPARED, the names ui/app.js asks for are read
 * out of its source, and the index that says what each glyph is FOR is held against the folder
 * both ways. The index is the set's own vocabulary (by decision, the set goes in as it is)
 * and a name in one and not the other is how that vocabulary goes quietly out of date.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build, source } from "../tools/icons.mjs";
import { uiCode } from "./ui-code.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");

let asserted = 0, failed = 0;
function check(cond, line) {
  asserted++;
  if (cond) process.stdout.write("  ok   " + line + "\n");
  else { failed++; process.stderr.write("  FAIL " + line + "\n"); }
}

const set = build();
const generated = source();
const onDisk = fs.readFileSync(path.join(ROOT, "ui", "icons.js"), "utf8");
check(onDisk === generated,
  "1a ui/icons.js is what tools/icons.mjs writes from tools/icons/ today, byte for byte ("
  + onDisk.length + " characters)" + (onDisk === generated ? "" : "; run `node tools/icons.mjs`"));

const index = fs.readFileSync(path.join(ROOT, "tools", "icons", "index.md"), "utf8");
const named = new Set((index.match(/^- `([a-z0-9-]+)`:/gm) || [])
  .map(l => l.replace(/^- `/, "").replace(/`:$/, "")));
check(set.size > 0 && set.size === named.size,
  "1b the set is " + set.size + " glyphs, one file per name");

/* build() refuses a file that carries a colour, so this is the reading that says it looked:
   every glyph's markup names currentColor and no hex, rgb() or url() anywhere in it. */
const inked = [...set].filter(([, svg]) => svg.indexOf("currentColor") >= 0).length;
check(inked === set.size,
  "1c every one of them is drawn in currentColor and none carries a colour of its own ("
  + inked + " of " + set.size + "), so a glyph takes the ink of the control it sits in");

const unnamed = [...set.keys()].filter(n => !named.has(n));
const missing = [...named].filter(n => !set.has(n));
check(unnamed.length === 0 && missing.length === 0,
  "1d the index names every glyph and every name in it is a file: " + named.size + " lines"
  + (unnamed.length ? ", not naming " + JSON.stringify(unnamed) : "")
  + (missing.length ? ", naming " + JSON.stringify(missing) + " which is not there" : ""));

/* ---- what the screens ask for ---------------------------------------------------------------- */

const app = uiCode(ROOT);
const asks = [...new Set((app.match(/\bI\("([a-z0-9-]+)"\)/g) || [])
  .map(m => m.replace(/^I\("/, "").replace(/"\)$/, "")))].sort();
check(asks.length >= 20,
  "2a ui/app.js asks for " + asks.length + " of them by name, which is the reading this gate"
  + " is about: a scan that found none would pass 2b without looking at anything");
const absent = asks.filter(n => !set.has(n));
check(absent.length === 0,
  "2b and every one of those names is in the set" + (absent.length
    ? ", except " + JSON.stringify(absent) : ": " + asks.join(", ")));

/* THE CONTROL. The same test over a name nobody has drawn must fail, or 2b is a sentence about
   an empty list rather than a check on a set. */
check(!set.has("no-such-glyph"),
  "2c control: a name the folder has not got is not in the set, so 2b would have caught one");

/* EVERY EXPORT ACT WEARS ITS GLYPH. One button in the app said "Export to Excel…" bare while its
   siblings carried the export glyph, and a missing I("export") throws nothing. So each button whose
   act is an export (an act named -export, -export-all or export-...) is read out of the source up to its closing
   tag and asked for I("export"); the same reading over a planted bare button must name it. */
function bareExports(src) {
  const out = [];
  const re = /data-act="([a-z-]*-export(?:-all)?|export-[a-z]+)"[\s\S]*?<\/button>/g;
  let m;
  while ((m = re.exec(src))) if (!/I\("export"\)/.test(m[0])) out.push(m[1]);
  return out;
}
const plantedBare = bareExports("'<button class=\"btn\" data-act=\"x-export\">' + esc(T(\"Export\")) + \"</button>\""
  + " + '<button class=\"btn\" data-act=\"y-export-all\">' + I(\"export\") + esc(T(\"Export\")) + \"</button>\""
  + " + '<button class=\"btn\" data-act=\"export-cards\">' + esc(T(\"Export\")) + \"</button>\"");
check(plantedBare.length === 2 && plantedBare[0] === "x-export" && plantedBare[1] === "export-cards",
  "2d control: a planted export button without the glyph is named and one with it is not: " + JSON.stringify(plantedBare));
const exportActs = (app.match(/data-act="(?:[a-z-]*-export(?:-all)?|export-[a-z]+)"/g) || []).length;
const bare = bareExports(app);
/* The floor is the export acts there are: three (the Archive's, the audit's and Statistics') since Export replies left the page (was four). */
check(exportActs >= 3 && bare.length === 0,
  "2e every export act in ui/app.js wears I(\"export\") (" + exportActs + " read)"
  + (bare.length ? ", not " + JSON.stringify(bare) : ""));

/* ---- the two-tone glyphs ---------------------------------------------------------------------- */

/* THE ORACLE IS THE DESIGNER'S PARTS FILE, mirrored without its notes in tests/fixtures/studio-two-tone-parts.json:
   each two-tone glyph's parts in painting order, a part behind first. A part flagged a takes class="ic-a", with
   ic-g for gold and ic-f for a filled part. A glyph's drawing must be exactly its parts joined in that order, so a
   reorder, a merge or a rounded coordinate reddens it. Built here from the flags, never read back from the source. */
const PARTS = JSON.parse(fs.readFileSync(path.join(HERE, "fixtures", "studio-two-tone-parts.json"), "utf8"));
const partClass = f => !f.includes("a") ? ""
  : ["ic-a", f.includes("g") ? "ic-g" : "", f.includes("f") ? "ic-f" : ""].filter(Boolean).join(" ");
const want = parts => parts.map(([m, f]) => partClass(f) ? m.replace(/^<(\w+)/, '<$1 class="' + partClass(f) + '"') : m).join("");
const bodyOf = svg => svg.slice(svg.indexOf(">") + 1, svg.lastIndexOf("</svg>"));
const rootOf = svg => svg.slice(0, svg.indexOf(">") + 1);
/* A glyph ui/app.js writes inline as a string literal split over lines: read from the anchor to the svg's end and
   joined back into one string. */
const appSvg = anchor => {
  const a = app.indexOf(anchor), s = a < 0 ? -1 : app.indexOf("'<svg", a);
  if (s < 0) return "";
  const e = app.indexOf("</svg>", s);
  return app.slice(s + 1, e + 6).replace(/'\s*\+\s*'/g, "");
};
const INLINE_AT = { "inline:door-computers": "const DOOR_COMPUTERS = ", "inline:minimised-editors": 'discBtn($("#discEds"), ' };
const drawnSvg = k => k.startsWith("studio:") ? (set.get(k.slice(7)) || "") : appSvg(INLINE_AT[k] || "\u0000");

const keys = Object.keys(PARTS);
check(keys.length >= 70 && keys.every(k => PARTS[k].parts.some(([, f]) => f.includes("a"))),
  "3a the parts file names " + keys.length + " two-tone glyphs, each with a coloured part");

const wrong = keys.filter(k => {
  const s = drawnSvg(k);
  return !s || bodyOf(s) !== want(PARTS[k].parts) || !rootOf(s).includes('viewBox="0 0 ' + PARTS[k].grid + " " + PARTS[k].grid + '"');
});
check(wrong.length === 0,
  "3b every two-tone glyph is drawn with exactly its parts, in the file's painting order, each coloured part"
  + " carrying its tone, on its own grid (" + (keys.length - wrong.length) + " of " + keys.length + ")"
  + (wrong.length ? "; not " + JSON.stringify(wrong) : ""));

/* THE CONTROL. The same reading over a drawing whose parts are painted in the other order must fail. */
const cards = PARTS["studio:cards"];
check(cards && bodyOf(drawnSvg("studio:cards")) !== want([...cards.parts].reverse()),
  "3c control: the Cards glyph with its parts painted in the other order is not what is drawn, so 3b reads the order");

/* THE ACCENT IS 1.2 TIMES THE INK: every stroked coloured part's own width against its svg's. */
const heavy = [];
for (const k of keys) {
  const s = drawnSvg(k), ink = Number((rootOf(s).match(/stroke-width="([\d.]+)"/) || [])[1]);
  for (const [m, f] of PARTS[k].parts) {
    if (!f.includes("a") || /stroke="none"/.test(m)) continue;
    const w = Number((m.match(/stroke-width="([\d.]+)"/) || [])[1]);
    if (!(Math.abs(w - 1.2 * ink) < 0.005)) heavy.push(k + " " + w + "/" + ink);
  }
}
check(heavy.length === 0,
  "3d every stroked coloured part is 1.2 times its glyph's ink" + (heavy.length ? "; not " + JSON.stringify(heavy) : ""));

/* THE COLOUR. A part's class sets its color, and the part draws in currentColor, so a part drawn without a stroke
   stays without one. Violet in the light theme, the mark in the dark, gold where flagged; on a filled violet
   surface the coloured part takes the surface's ink, or it would vanish into the fill. */
const page = fs.readFileSync(path.join(ROOT, "ui", "index.html"), "utf8");
const tones = /:root\{--glyph-accent:#9771f8;--glyph-gold:#[0-9a-f]{6}\}/.test(page)
  && /:root\[data-theme=dark\]\{--glyph-accent:var\(--mark\);--glyph-gold:#[0-9a-f]{6}\}/.test(page)
  && /\.ic-a\{color:var\(--glyph-accent\)\}/.test(page) && /\.ic-g\{--glyph-accent:var\(--glyph-gold\)\}/.test(page)
  && /:is\([^)]*\.btn\.go[^)]*\) \.ic-a\{color:inherit\}/.test(page)
  && /\.sx-nav a\.on \.ic\{color:var\(--ink\)\}/.test(page);
check(tones, "3e ui/index.html colours the parts: #9771f8 light, the mark dark, gold by its class, the surface's ink on a"
  + " filled violet surface, and a chosen Settings row keeps its glyph in ink");

/* REVIEW WEARS THE TRAY: the rail's row, the Overview's chips and the chip's need all name review. */
const railLine = (app.match(/railRow\("proposals"[^\n]*/) || [""])[0];
const chipIcos = (app.match(/ico: "[a-z-]+", words: T\("Review[^"]*"/g) || []).map(s => s.slice(6, s.indexOf('"', 6)));
check(/I\("review"\)/.test(railLine) && chipIcos.length === 2 && chipIcos.every(n => n === "review")
  && /c\.ico === "review"/.test(app) && !/c\.ico === "proposal"/.test(app),
  "3f Review's rail row wears I(\"review\"), and so do the Overview's two Review chips and the need they mark: "
  + JSON.stringify(chipIcos));

/* THE PROPOSAL'S PAGE CLOSES TO ITS FOLD. Its body once ended the page's right side in z, which drew a line back
   across the page to the left side's lower end. Each subpath is walked: none closes, and the right side ends at the
   fold's corner. */
function subpaths(d) {
  const out = [], tok = d.match(/[a-zA-Z]|-?\d*\.?\d+(?:e-?\d+)?/g) || [];
  let i = 0, cmd = "", x = 0, y = 0, cur = null;
  const num = () => Number(tok[i++]);
  while (i < tok.length) {
    if (/[a-zA-Z]/.test(tok[i])) cmd = tok[i++];
    const rel = cmd === cmd.toLowerCase(), c = cmd.toLowerCase();
    if (c === "z") { cur.closed = true; x = cur.start[0]; y = cur.start[1]; continue; }
    if (c === "m") { const a = num(), b = num(); x = rel ? x + a : a; y = rel ? y + b : b; cur = { start: [x, y], closed: false }; out.push(cur); cmd = rel ? "l" : "L"; }
    else if (c === "h") { const a = num(); x = rel ? x + a : a; }
    else if (c === "v") { const a = num(); y = rel ? y + a : a; }
    else if (c === "l") { const a = num(), b = num(); x = rel ? x + a : a; y = rel ? y + b : b; }
    else if (c === "a") { i += 5; const a = num(), b = num(); x = rel ? x + a : a; y = rel ? y + b : b; }
    else throw new Error("path command " + cmd);
    cur.end = [x, y];
  }
  return out;
}
const proposalSubs = (set.get("proposal") || "").match(/ d="[^"]*"/g)?.flatMap(d => subpaths(d.slice(4, -1))) || [];
const toFold = proposalSubs.find(p => p.start[0] === 8.5 && p.start[1] === 16.5);
check(proposalSubs.length > 0 && proposalSubs.every(p => !p.closed) && toFold && toFold.end[0] === 15.5 && toFold.end[1] === 4.5,
  "3g the Proposal glyph's page ends at its fold's corner and no subpath closes back across the page");

process.stdout.write("icons  " + asserted + " assertion(s), " + failed + " failure(s)\n");
process.exit(failed ? 1 : 0);
