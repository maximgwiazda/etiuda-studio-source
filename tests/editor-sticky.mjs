/* THE CARD EDITOR IS A WINDOW AND THE TABLE KEEPS ITS FULL WIDTH (the cards screen; board 1018, piece H).
 *
 *     node tests/editor-sticky.mjs
 *
 * Previously the cards screen was a two-column grid, the table pane beside #cardEditor inside one scroller (#main), and the
 * editor was `position:sticky` from 1100px with a cap on its height. A ruling for the editors made it a window over the
 * table (the editors' stack, tests/editor-host.mjs and tests/card-window.mjs), so the column is gone. This leg keeps its old ids,
 * each check moved: the old sentence stands beside the new in its line. It reads ui/index.html's rules the way the browser
 * cascades them at a given width, and the markup ui/app.js paints, on the stand-in of tests/page-stand-in.mjs.
 *
 *   stk1  no rule pins the card editor at any width (was: from 1100px the editor is sticky, 16px from the top of the scroller)
 *   stk2  no rule caps the editor's height or sizes it as a column (was: it is not sticky below 1100px)
 *   stk3  with a card open the work area holds no editor and no .cols: the editor is in the card's window (was: it aligns to the
 *         start of its grid row)
 *   stk4  the table's pane is the pad's own child, with no width of its own (was: its height is capped at the window less what is
 *         always around #main)
 *   stk5  the window's body scrolls inside it: a flex child that may shrink (was: its fields scroll inside it)
 *   stk6  nothing between the table and the scroller clips or scrolls, and the cards screen is a plain pad
 *   stk7  the editor is #cardEditor in the card window's body, under its head, and its acts are in the window's foot (was: the
 *         editor is the second child of the .cols the screen builds, its fields in a direct `.sc`)
 *   stk8  the cards screen builds no .cols at any width; .cols stays the other screens' pair of panes (was: the two columns are
 *         side by side from 1100 and one column below)
 *   stk10 the table's pane takes the pad's whole width at 900, 1280 and 1440: no rule gives the pad, the pane or the table a width,
 *         a cap, a basis or a grid column at any of the three, whether a card is open or not
 *   stk9  every leg ran
 *
 * WHAT IT CANNOT SEE, said rather than implied: where the window stands and how it looks over the table. That is
 * tests/card-window.mjs's arithmetic, the window legs' and checked by eye.
 *
 * PROVED BY MAKING IT FAIL: STICKY_HTML=<a copy of ui/index.html> and STICKY_APP=<a copy of ui/app.js> read those copies. The
 * tree before the window change (its index.html and app.js) reddens stk1, stk2, stk3, stk4, stk7 and stk8; an index.html with
 * `.edw .body{overflow:hidden}` reddens stk5; with `.pad{overflow:hidden}` added, stk6; with `.pad>.pane{max-width:50%}` added,
 * stk10, which the earlier tree reddens too.
 *
 * Node only, no window, no Electron. Exit 0 when every check holds, 1 when any fails.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadPage } from "./page-stand-in.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const EXPECTED = 10;

let asserted = 0, failed = 0;
function check(cond, line) {
  asserted++;
  if (cond) process.stdout.write("  ok   " + line + "\n");
  else { failed++; process.stdout.write("  FAIL " + line + "\n"); }
}

const html = fs.readFileSync(process.env.STICKY_HTML ? path.resolve(process.env.STICKY_HTML) : path.join(ROOT, "ui", "index.html"), "utf8");
const appSource = process.env.STICKY_APP ? fs.readFileSync(path.resolve(process.env.STICKY_APP), "utf8") : undefined;

/* ---- a small cascade over the page's own <style>: rules in source order, each with the width conditions around it ---- */
function readRules(text) {
  const css = (/<style[^>]*>([\s\S]*?)<\/style>/.exec(text) || [])[1];
  if (css == null) throw new Error("no <style> in index.html");
  const src = css.replace(/\/\*[\s\S]*?\*\//g, "");
  const rules = [];
  let i = 0;
  const parse = (chunk, media) => {
    let k = 0;
    while (k < chunk.length) {
      const open = chunk.indexOf("{", k);
      if (open < 0) break;
      const head = chunk.slice(k, open).trim();
      const { body, end } = (() => {
        let depth = 0, j = open;
        for (; j < chunk.length; j++) {
          if (chunk[j] === "{") depth++;
          else if (chunk[j] === "}" && --depth === 0) break;
        }
        return { body: chunk.slice(open + 1, j), end: j + 1 };
      })();
      k = end;
      if (head.startsWith("@media")) {
        const conds = head.slice(6).split(/\band\b/).map((c) => c.trim()).filter(Boolean);
        parse(body, media.concat(conds.map((c) => {
          const m = /^\((min|max)-width:\s*(\d+)px\)$/.exec(c);
          /* a condition that is not a width (print, a colour scheme, reduced motion) is not read: its rules are taken as
             never applying, which is the right answer for a width probe and leaves the editor's own rules, which carry
             only widths, as the whole of the reading */
          return m ? { kind: m[1], px: +m[2] } : { kind: "never", px: 0 };
        })));
      } else if (head.startsWith("@")) {
        /* @font-face, @keyframes and the like: nothing here is about the editor */
      } else {
        const decl = {};
        body.split(";").forEach((d) => {
          const c = d.indexOf(":");
          if (c > 0) decl[d.slice(0, c).trim()] = d.slice(c + 1).trim();
        });
        head.split(",").forEach((sel) => rules.push({ sel: sel.replace(/\s*>\s*/g, ">").replace(/\s+/g, " ").trim(), media, decl }));
      }
    }
  };
  parse(src, []);
  return rules;
}
const RULES = readRules(html);
const holds = (r, w) => r.media.every((m) => (m.kind === "min" ? w >= m.px : m.kind === "max" ? w <= m.px : false));
/* what the cascade gives a box at a width: the declarations of every rule naming one of `sels`, later over earlier */
function styleAt(w, sels) {
  const out = {};
  RULES.forEach((r) => { if (sels.indexOf(r.sel) >= 0 && holds(r, w)) Object.assign(out, r.decl); });
  return out;
}
const EDITOR = ["#cardEditor", ".pane#cardEditor", ".cols>#cardEditor", ".cols>.pane#cardEditor"];
const EDITOR_SC = EDITOR.map((s) => s + ">.sc");
const px = (v) => { const m = /^(-?\d+(?:\.\d+)?)px$/.exec(String(v || "")); return m ? +m[1] : null; };
const summary = (o) => JSON.stringify(o);

function main() {
  const at = [1099, 1100, 1920].map((w) => styleAt(w, EDITOR));
  check(at.every((x) => !x.position || x.position === "static"),
    "stk1 no rule pins the card editor at any width (was: from 1100px the editor is sticky, 16px from the top): "
    + summary(at.map((x) => x.position || null)));

  check(at.every((x) => !x["max-height"] && !x["align-self"]) && styleAt(1100, EDITOR_SC).overflow == null,
    "stk2 no rule caps the editor's height or sizes it as a column (was: at 1099px the editor is not pinned): "
    + summary(at.map((x) => ({ h: x["max-height"] || null, a: x["align-self"] || null }))));

  const scroller = styleAt(1100, [".va .main", ".main", "#main"]);
  const ancestors = styleAt(1100, [".pad"]);
  const aClips = ["overflow", "overflow-x", "overflow-y", "contain"].filter((k) => ancestors[k] && !/^(visible|none)$/.test(ancestors[k]));

  const { page: P, node } = loadPage({ uiLang: "en", source: appSource });
  const draft = {
    langs: [{ code: "en" }, { code: "pl" }],
    tags: [{ id: "s1", kind: "shelf", label: { en: "Delivery", pl: "Dostawa" } }],
    cards: [1, 2, 3].map((n) => ({ id: "c-" + n, shelf: "s1", title: { en: "Card " + n, pl: "Karta " + n },
      body: { en: "Text " + n, pl: "Tekst " + n }, requests: [] })),
  };
  P.S.open = { dir: "sticky", draft, awaiting: [], lint: { errors: 0, warnings: 0 } };
  P.S.screen = "project"; P.S.section = "cards"; P.S.sel = null;
  P.paintCards();
  /* A pick, as a row's press makes it; the tree before the window (STICKY_APP) is read as it painted a pick, S.sel and a paint. */
  try { P.ACTS.pick({ getAttribute: (k) => (k === "data-id" ? "c-2" : null) }); } catch (e) { P.S.sel = "c-2"; }
  P.paintCards();
  const main = node("#main").innerHTML, win = node("#edw-card").innerHTML;

  check(!/id="cardEditor"/.test(main) && !/class="cols"/.test(main) && /id="cardEditor"/.test(win),
    "stk3 with a card open the work area holds no editor and no .cols, the card's window does (was: the editor aligns to the start"
    + " of its row): " + summary({ inMain: /id="cardEditor"/.test(main), cols: /class="cols"/.test(main), inWindow: /id="cardEditor"/.test(win) }));

  /* the page's title stands over the table since the owner's notes of 16 December */
  check(/^<div class="pad"><h1>[^<]+<\/h1>(<div class="strip"[^]*?<\/div>)?<div class="pane"><\/div>/.test(main),
    "stk4 the page's title, then the table's pane, the pad's own child with no width of its own (was: the editor's height is capped at the window"
    + " less what is around #main): " + JSON.stringify(main.slice(0, 60)));

  const body = styleAt(1100, [".edw .body"]);
  check(/^(auto|scroll)$/.test(body.overflow || body["overflow-y"] || "") && body["min-height"] === "0" && /^1 1 auto$/.test(body.flex || ""),
    "stk5 the window's body scrolls inside it, a flex child that may shrink (was: the editor's fields scroll inside it): " + summary(body));

  check(/^(auto|scroll)$/.test(scroller.overflow || scroller["overflow-y"] || "") && aClips.length === 0
      && /^<div class="pad">/.test(main),
    "stk6 #main is the scroller, .pad clips nothing, and the screen is a plain pad: scroller "
    + summary(scroller) + ", clipping " + summary(aClips) + ", opens " + JSON.stringify(main.slice(0, 22)));

  check(/<div class="edw-head">[^]*<\/div><div class="body ce-body"><div class="ce" id="cardEditor">[^]*<\/div><div class="foot"><div class="row2 acts ed-acts">/.test(win),
    "stk7 the editor is #cardEditor in the card window's body, under its head, and its acts are in the window's foot (was: the"
    + " second child of the screen's .cols, its acts under the heading): " + JSON.stringify((/<div class="body[^]{0,80}/.exec(win) || [""])[0]));

  const cols = (w) => styleAt(w, [".cols"])["grid-template-columns"];
  check(!/class="cols"/.test(main) && cols(1100) === "1fr 1fr",
    "stk8 the cards screen builds no .cols at any width, and .cols stays the other screens' pair (was: .cols is one column at 1099"
    + " and two from 1100): " + summary([cols(1099), cols(1100)]));

  const SIZERS = ["width", "max-width", "flex", "flex-basis", "grid-template-columns", "grid-column", "display"];
  const boxes = { pad: [".pad", "#main .pad", ".main .pad"], pane: [".pane", ".pad>.pane", "#main .pad>.pane", ".pad>.pane:has(>table)"],
    table: ["table", ".pane>table", ".pane table", "#main table"] };
  const sized = [];
  for (const W of [900, 1280, 1440]) for (const k of Object.keys(boxes)) {
    const st = styleAt(W, boxes[k]);
    SIZERS.forEach((p) => { const v = st[p]; if (v != null && !(p === "display" && /^(block|table)$/.test(v)) && !(p === "width" && k === "table" && v === "100%")) sized.push(W + " " + k + " " + p + ":" + v); });
  }
  check(sized.length === 0 && !/class="cols"/.test(main),
    "stk10 the table's pane takes the pad's whole width at 900, 1280 and 1440, nothing sizing the pad, the pane or the table: " + JSON.stringify(sized));

  check(asserted + 1 === EXPECTED, "stk9 every leg ran: " + (asserted + 1) + " of " + EXPECTED + " assertion(s)");
  process.stdout.write("editor-sticky: " + asserted + " assertion(s), " + failed + " failure(s)\n");
  process.exit(failed ? 1 : 0);
}

try { main(); }
catch (e) {
  process.stderr.write("  FAIL tests/editor-sticky.mjs threw: " + (e && e.stack || e) + "\n");
  process.exit(1);
}
