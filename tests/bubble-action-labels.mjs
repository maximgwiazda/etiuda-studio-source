/* A CONFIRMATION'S ACTION NEVER REPEATS THE CONTROL IT ANSWERS.
 *
 * gate-kind: node
 *
 *     node tests/bubble-action-labels.mjs        exit code 1 when any check fails
 *
 * Two openers are read from the page's sources, so a bubble or cover built later is held to the
 * rule with no change here:
 *   - a control ending in an ellipsis opens something further, and no button in its file says
 *     the same words without it ("Accept…" and "Accept");
 *   - a button with the act `do-X` answers the one with the act `X`, and the two never read alike
 *     ("Publish rev {n}" and "Publish rev {n}").
 * A form's own verb ("Add" under "Add a language") differs from its opener and passes. Words are
 * compared in English and in the Polish the table gives, the ellipsis ignored. A label is any
 * table key written between `<button` and `</button>`, so a ternary of labels is read arm by arm.
 *
 * What it does not see: an opener with no ellipsis whose answer's act is not `do-` plus its own.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadPage } from "./page-stand-in.mjs";

const UI = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "ui");
const EXPECTED = 5;

let asserted = 0, failed = 0;
function check(cond, line) {
  asserted++;
  if (cond) process.stdout.write("  ok   " + line + "\n");
  else { failed++; process.stdout.write("  FAIL " + line + "\n"); }
}

const ELLIPSIS = /\s*(…|\.\.\.)$/;
const bare = (s) => String(s).replace(ELLIPSIS, "").trim().toLowerCase();

const en = loadPage({ api: {}, uiLang: "en" }), pl = loadPage({ api: {}, uiLang: "pl" });
const keys = new Set(pl.sandbox.STUDIO_T.table().plain);
const said = { en: (k) => en.sandbox.STUDIO_T.T(k), pl: (k) => pl.sandbox.STUDIO_T.T(k) };

/* [{ file, line, act, key }] for every table key written in a button. */
const buttonsOf = (file, text) => {
  const out = [];
  for (const m of text.matchAll(/<button\b([^>]*)>/g)) {
    const end = text.indexOf("</button>", m.index);
    if (end < 0 || end - m.index > 900) continue;
    const act = (/data-act="([^"]+)"/.exec(m[1]) || [])[1] || "";
    for (const s of text.slice(m.index, end).matchAll(/"([^"\\\n]{1,80})"/g)) {
      if (keys.has(s[1])) out.push({ file, line: text.slice(0, m.index).split("\n").length, act, key: s[1] });
    }
  }
  return out;
};

const alike = (a, b) => bare(a.key) === bare(b.key) || bare(said.pl(a.key)) === bare(said.pl(b.key));
const where = (b) => b.key + " (" + b.file + ":" + b.line + ")";

/* Every repeat among the given buttons. */
const repeats = (all) => {
  const found = [];
  const openers = all.filter((b) => ELLIPSIS.test(b.key));
  for (const a of all) {
    if (!ELLIPSIS.test(a.key)) for (const o of openers) if (o.file === a.file && alike(a, o)) found.push({ act: a.act, text: where(a) + " repeats " + where(o) });
    const open = /^do-(.+)$/.exec(a.act);
    if (open) for (const o of all) if (o.act === open[1] && alike(a, o)) found.push({ act: a.act, text: where(a) + " repeats " + where(o) });
  }
  return found;
};

const all = [];
for (const f of fs.readdirSync(UI).filter((n) => n.endsWith(".js"))) all.push(...buttonsOf(f, fs.readFileSync(path.join(UI, f), "utf8")));
const openers = all.filter((b) => ELLIPSIS.test(b.key)).length, answers = all.filter((b) => /^do-/.test(b.act)).length;

check(keys.size > 500 && all.length > 100 && openers >= 5 && answers >= 10,
  "bl1 the scan reads the table and the page's buttons, not nothing: " + JSON.stringify({ keys: keys.size, buttons: all.length, openers, answers }));
/* Named, not fixed: a repeat that was not put to a ruling. Each must still be a repeat, or it is stale. */
const NAMED = { "do-new": "the new-catalog screen's button, which names what it makes" };
const found = repeats(all);
const named = Object.keys(NAMED).filter((act) => found.some((r) => r.act === act));
const real = found.filter((r) => !NAMED[r.act]).map((r) => r.text);
check(named.length === Object.keys(NAMED).length, "bl1b each named repeat is still one: " + Object.keys(NAMED).join(", "));
check(real.length === 0, "bl2 no button repeats the label of the ellipsis-ended control or the act it answers, English or Polish" + (real.length ? "; OFF: " + real.join("; ") : ""));

/* The matcher over invented sources: both openers found, a form's own verb passes. */
const fakeKeys = ["Open it…", "Open it", "Open the form", "Make it"];
fakeKeys.forEach((k) => keys.add(k));
const was = said.pl;
said.pl = (k) => ({ "Open it…": "Otwórz…", "Open it": "Otwórz", "Open the form": "Otwórz", "Make it": "Zrób" })[k] || was(k);
const src = (x) => buttonsOf("x.js", x);
const ell = repeats(src('<button data-act="o">' + 'T("Open it…")</button><button data-act="g">T("Open it")</button>'));
const act = repeats(src('<button data-act="make">T("Open the form")</button><button data-act="do-make">T("Open it")</button>'));
const verb = repeats(src('<button data-act="open-it">T("Open it…")</button><button data-act="do-open-it">T("Make it")</button>'));
check(ell.length === 1 && act.length === 1 && verb.length === 0,
  "bl3 a repeat of an ellipsis opener and of the act's opener is found, and the form's own verb is not: " + JSON.stringify({ ell: ell.length, act: act.length, verb: verb.length }));
said.pl = was;
check(keys.has("Confirm") && keys.has("Add"), "bl4 the table holds Confirm and Add");

process.stdout.write("\nbubble-action-labels  " + asserted + " assertion(s), " + failed + " failure(s)\n");
if (asserted !== EXPECTED) {
  process.stdout.write("bubble-action-labels  expected " + EXPECTED + " assertions, ran " + asserted + "\n");
  failed++;
}
process.exit(failed ? 1 : 0);
