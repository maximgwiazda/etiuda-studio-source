/* A VARIABLE RENAMED, SAVED, DELETED OR MENDED IS ONE CHANGE, ALL OF IT OR NONE; A SCENARIO DELETED GOES OFF ITS REPLIES:
 * node tests/variable-acts.mjs [--keep]
 *
 * gate-kind: node
 *
 * src/studio.mjs putVariable, deleteVariable, mendVariableName and deleteTags over scratch catalogs, every word invented.
 * What the file holds is read back from the disk, never from the answer.
 *
 *   va1  a new name goes into every reply (title and text, each language, the inline form), the quick facts, a scenario's words and another
 *        variable's rule; a doubled brace and a longer name stay; the Undo puts the file back byte for byte
 *   va2  a name that is taken, malformed or Etiuda's own writes nothing at all, and offers no Undo
 *   va3  a second Studio that writes between the reading and the writing loses nothing: its reply stands, with the new name in it, and the
 *        Undo keeps that reply
 *   va4  a write the disk refuses leaves the file as it was, every reply with the old name
 *   va5  one Save holds the new name and the new rules, in one change; the other variables stay as they are
 *   va6  a variable another Studio changed since the editor opened is refused with what is there now, nothing written; `over` writes it
 *   va7  a variable a reply, the quick facts, a scenario or another variable uses is not deleted, and the answer names the places, one a
 *        second Studio typed a moment ago included; one nothing uses is deleted, and its Undo is byte for byte
 *   va8  a scenario deleted goes off its replies in the same change, with one Undo; one a variable's rule asks for stays and names it
 *   va9  a name nothing fills takes another variable's, everywhere; a name that is a variable does not
 *   va10 what waits to be published names variables and scenarios, one each, and its count is the row's; Etiuda's own changed is "c"
 */
import "./licensed-env.mjs";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { DRAFT_FILE } from "../src/publish.mjs";
import { publishAt } from "./plain-publish.mjs";
import { clearScratch, dropScratch } from "./scratch.mjs";

const SELF = fileURLToPath(import.meta.url), ROOT = path.resolve(path.dirname(SELF), "..");
const SCRATCH = path.join(ROOT, "scratch", "variable-acts");
const EXPECTED = 23;
const J = JSON.stringify;
let asserted = 0, failed = 0;
function check(cond, line, detail) {
  asserted++;
  if (!cond) failed++;
  process.stdout.write((cond ? "  ok   " : "  FAIL ") + line + (cond || detail === undefined ? "" : ": " + J(detail).slice(0, 1500)) + "\n");
}
const S = await import("../src/studio.mjs");

/* The other Studio, a process of its own: node tests/variable-acts.mjs --card <dir> <shelf> <text> */
if (process.argv[2] === "--card") {
  await S.addCard(process.argv[3], process.argv[4], "From the other Studio", process.argv[5]);
  process.exit(0);
}
const elsewhere = (m, text) => execFileSync(process.execPath, [SELF, "--card", m.dir, m.shelf, text], { stdio: "ignore", windowsHide: true });

const rule = (en, pl, when) => ({ when: when || [], write: { en, pl } });
let made = 0;
async function mk() {
  const root = path.join(SCRATCH, "c" + (++made));
  fs.mkdirSync(root, { recursive: true });
  const dir = (await S.newProject(root, "Quay desk", [{ code: "en", name: "English" }, { code: "pl", name: "Polish" }])).dir;
  const shelf = (await S.addTag(dir, "shelf", { en: "Moorings", pl: "Cumowanie" })).tag.id;
  const berth = (await S.addTag(dir, "request", { en: "a berth, {SHIFT}", pl: "miejscem" })).tag.id;
  const tide = (await S.addTag(dir, "request", { en: "the tide", pl: "pływem" })).tag.id;
  const a = (await S.addCard(dir, shelf, "Open {SHIFT}", "Come {SHIFT}, not {{SHIFT}} or {SHIFT_LONG}.")).card.id;
  await S.saveCard(dir, a, { title: { pl: "Otwarte {SHIFT}" }, body: { pl: "Zapraszamy {SHIFT:rano|wieczorem}." }, requests: [berth, tide] });
  const b = (await S.addCard(dir, shelf, "Closed", "Nobody is here.")).card.id;
  await S.saveCard(dir, b, { requests: [tide] });
  await S.saveFacts(dir, "The office opens {SHIFT}.");
  await S.saveVariables(dir, { list: [{ name: "SHIFT", about: "When we open", rules: [rule("at eight", "o ósmej")] },
    { name: "LINE", about: "The line", rules: [rule("the {SHIFT} line", "linia {SHIFT}")] }, { name: "SPARE", about: "Spare", rules: [rule("spare", "zapas")] }] });
  const file = path.join(dir, DRAFT_FILE);
  return { dir, shelf, berth, tide, a, b, file, bytes: () => fs.readFileSync(file), draft: () => JSON.parse(fs.readFileSync(file, "utf8")) };
}
const cardOf = (m, id) => m.draft().cards.find((c) => c.id === id);
const varOf = (m, n) => (((m.draft().variables || {}).list) || []).find((d) => d.name === n) || null;
/* every place that may hold a token, as one text */
const text = (m) => { const d = m.draft(); return J([d.cards.map((c) => [c.title, c.body]), d.facts, d.tags, d.variables]); };
const same = (x, y) => Buffer.compare(x, y) === 0;

async function main(argv) {
  clearScratch(SCRATCH);
  {
    const m = await mk(), was = m.bytes(), r = await S.putVariable(m.dir, { from: "SHIFT", name: "OPENING", def: varOf(m, "SHIFT") }), c = cardOf(m, m.a), t = text(m);
    check(!r.refused && c.title.en === "Open {OPENING}" && c.title.pl === "Otwarte {OPENING}" && c.body.pl === "Zapraszamy {OPENING:rano|wieczorem}."
      && m.draft().facts === "The office opens {OPENING}." && /a berth, \{OPENING\}/.test(t) && varOf(m, "LINE").rules[0].write.pl === "linia {OPENING}"
      && !!varOf(m, "OPENING") && !varOf(m, "SHIFT"), "va1a the new name stands in every reply, the quick facts, the scenario and the other variable's rule", t);
    check(c.body.en === "Come {OPENING}, not {{SHIFT}} or {SHIFT_LONG}.", "va1b a doubled brace and a longer name stay", c.body.en);
    const u = await S.undoBulk(m.dir);
    check(u.undone && same(was, m.bytes()), "va1c one Undo puts the file back byte for byte");
  }
  {
    const m = await mk(), was = m.bytes(), got = [];
    for (const n of ["LINE", "shift two", "GREET", "INTENT", ""]) got.push((await S.putVariable(m.dir, { from: "SHIFT", name: n, def: varOf(m, "SHIFT") })).refused);
    let undo = ""; try { await S.undoBulk(m.dir); undo = "undone"; } catch { undo = "none"; }
    check(got.every((x) => x === "name") && same(was, m.bytes()) && undo === "none", "va2 a taken, malformed or reserved name writes nothing and offers no Undo", { got, undo });
  }
  {
    const m = await mk(), renaming = S.putVariable(m.dir, { from: "SHIFT", name: "OPENING", def: varOf(m, "SHIFT"), base: varOf(m, "SHIFT") });
    elsewhere(m, "We open {SHIFT} too.");
    const r = await renaming, other = m.draft().cards.find((c) => c.title.en === "From the other Studio");
    check(!r.refused && !!other && other.body.en === "We open {OPENING} too." && !/\{SHIFT[:}]/.test(text(m).replace(/\{\{SHIFT\}\}/g, "")),
      "va3a a reply a second Studio saved meanwhile stands, the new name in it too", { other, r: r.refused });
    await S.undoBulk(m.dir);
    const back = m.draft().cards.find((c) => c.title.en === "From the other Studio");
    check(!!back && back.body.en === "We open {SHIFT} too." && !!varOf(m, "SHIFT"), "va3b and the Undo keeps that reply, the old name back everywhere");
  }
  {
    const m = await mk(), was = m.bytes(), real = fs.renameSync;
    let said = "";
    fs.renameSync = (a, b) => { if (String(b) === m.file) throw Object.assign(new Error("ENOSPC: no space left on device"), { code: "ENOSPC" }); return real(a, b); };
    try { await S.putVariable(m.dir, { from: "SHIFT", name: "OPENING", def: varOf(m, "SHIFT") }); } catch (e) { said = String(e.message); } finally { fs.renameSync = real; }
    check(!!said && same(was, m.bytes()), "va4 a write the disk refuses leaves the file as it was", said);
  }
  {
    const m = await mk(), was = m.bytes(), line = J(varOf(m, "SPARE"));
    const r = await S.putVariable(m.dir, { from: "SHIFT", name: "OPENING", base: varOf(m, "SHIFT"), def: { about: "Opening", rules: [rule("at nine", "o dziewiątej")] } });
    check(!r.refused && varOf(m, "OPENING").about === "Opening" && varOf(m, "OPENING").rules[0].write.en === "at nine" && cardOf(m, m.a).title.en === "Open {OPENING}" && J(varOf(m, "SPARE")) === line,
      "va5a one Save writes the new name and the new rules, and no other variable");
    await S.undoBulk(m.dir);
    check(same(was, m.bytes()), "va5b and one Undo takes back both");
    const n = await S.putVariable(m.dir, { from: "", name: "GATE", def: { about: "The gate", rules: [rule("gate two", "brama druga")] } });
    check(!n.refused && !!varOf(m, "GATE") && (await S.putVariable(m.dir, { from: "", name: "GATE", def: { rules: [] } })).refused === "name", "va5c a new one is added, and its name is then taken");
  }
  {
    const m = await mk(), base = varOf(m, "SHIFT"), theirs = m.draft().variables;
    theirs.list[0].about = "Theirs";
    await S.saveVariables(m.dir, theirs);
    const was = m.bytes(), mine = { from: "SHIFT", name: "SHIFT", base, def: Object.assign({}, base, { about: "Mine" }) };
    const r = await S.putVariable(m.dir, mine);
    check(r.refused === "changed" && r.theirs.about === "Theirs" && same(was, m.bytes()), "va6a what another Studio changed since is not written over: the answer holds it", r);
    await S.putVariable(m.dir, Object.assign({ over: true }, mine));
    check(varOf(m, "SHIFT").about === "Mine", "va6b and written over only where that was asked");
  }
  {
    const m = await mk(), noon = { morning: "04:00", afternoon: "12:00", evening: "18:00" }, theirs = Object.assign({}, noon, { evening: "19:00" });
    await S.saveVariables(m.dir, Object.assign(m.draft().variables, { hours: theirs }));
    const was = m.bytes(), mine = { from: "GREET", name: "GREET", base: null, def: null, baseHours: null, hours: Object.assign({}, noon, { evening: "17:00" }) };
    const r = await S.putVariable(m.dir, mine);
    check(r.refused === "changed" && r.theirs === null && J(r.hours) === J(theirs) && same(was, m.bytes()),
      "va6c the times of day another Studio changed since are not written over: the answer holds them", r);
    const on = await S.putVariable(m.dir, Object.assign({}, mine, { baseHours: theirs }));
    check(!on.refused && m.draft().variables.hours.evening === "17:00", "va6d and are written where the editor was opened on them", on.refused);
  }
  {
    const m = await mk(), was = m.bytes(), r = await S.deleteVariable(m.dir, "SHIFT"), p = r.places || {};
    check(r.refused === "in use" && same(was, m.bytes()) && J((p.replies || []).map((c) => c.id)) === J([m.a]) && p.facts === true && J(p.scenarios) === J([m.berth]) && J(p.variables) === J(["LINE"]),
      "va7a a variable in use is kept, with every place that uses it", r);
    const going = S.deleteVariable(m.dir, "SPARE");
    elsewhere(m, "A {SPARE} key.");
    const kept = await going;
    check(kept.refused === "in use" && !!varOf(m, "SPARE") && kept.places.replies.length === 1, "va7b one a second Studio put in a reply meanwhile is in use", kept);
    const n = await mk(), before = n.bytes(), gone = await S.deleteVariable(n.dir, "SPARE");
    const left = varOf(n, "SPARE");
    await S.undoBulk(n.dir);
    check(!gone.refused && left === null && same(before, n.bytes()), "va7c one nothing uses is deleted, and one Undo brings the file back byte for byte");
  }
  {
    const m = await mk(), was = m.bytes(), r = await S.deleteTags(m.dir, [m.tide]);
    const tagged = [cardOf(m, m.a).requests, cardOf(m, m.b).requests];
    check(!r.refused && r.did.off === 2 && J(tagged[0]) === J([m.berth]) && tagged[1] === undefined && !m.draft().tags.some((t) => t.id === m.tide),
      "va8a a scenario deleted goes off both its replies, the other link staying", { r: r.refused, tagged });
    await S.undoBulk(m.dir);
    check(same(was, m.bytes()), "va8b and one Undo brings it back on both, byte for byte");
    const v = m.draft().variables;
    v.list[2].rules.unshift(rule("now", "teraz", [{ fact: "intent", op: "is", value: m.tide }]));
    await S.saveVariables(m.dir, v);
    const at = m.bytes(), held = await S.deleteTags(m.dir, [m.tide]), one = same(at, m.bytes()), both = await S.deleteTags(m.dir, [m.tide, m.berth]);
    check(held.refused === "in use" && J(held.variables) === J(["SPARE"]) && one && both.deleted.length === 1 && J(both.kept[0].variables) === J(["SPARE"])
      && J(cardOf(m, m.a).requests) === J([m.tide]), "va8c one a variable's rule asks for stays, named, and the others go", { held: held.refused, both: both.kept });
  }
  {
    const m = await mk(), was = m.bytes(), no = (await S.mendVariableName(m.dir, "SHIFT", "LINE")).refused, none = (await S.mendVariableName(m.dir, "SHIFT_LONG", "NOWHERE")).refused, still = same(was, m.bytes());
    const r = await S.mendVariableName(m.dir, "SHIFT_LONG", "SHIFT");
    check(no === "name" && none === "name" && still && !r.refused && cardOf(m, m.a).body.en === "Come {SHIFT}, not {{SHIFT}} or {SHIFT}.", "va9 a name nothing fills takes another variable's; a variable's own name does not", { no, none, r: r.refused });
  }
  {
    const m = await mk(), share = path.join(SCRATCH, "share");
    fs.mkdirSync(share, { recursive: true });
    const first = await S.changedSince(m.dir);
    await S.saveCard(m.dir, m.a, { body: { en: "Come {SHIFT}." } }); /* a publish refuses a name nothing fills and a doubled brace */
    const out = await publishAt(S, m.dir, share, { notes: "one", now: "2026-11-01T09:00:00.000Z" });
    const none = await S.changedSince(m.dir);
    await S.putVariable(m.dir, { from: "SPARE", name: "EXTRA", def: varOf(m, "SPARE") });
    await S.putVariable(m.dir, { from: "GREET", name: "GREET", base: null, def: { rules: [rule("Ahoy", "Ahoj")] } });
    await S.saveTag(m.dir, m.berth, { action: { en: "berth given" } });
    const w = await S.changedSince(m.dir), row = await S.rowFacts(m.dir);
    check(J(first.variables.map((v) => v.k)) === J(["n", "n", "n"]) && none.total === 0 && none.variables.length === 0
      && J(w.variables.map((v) => v.id + v.k).sort()) === J(["EXTRAn", "GREETc", "SPAREr"]) && J(w.intents) === J([{ id: m.berth, k: "c" }]) && w.total === 4 && row.changes === 4,
    "va10 what waits names each variable and scenario, and the one count holds them", { out: out && (out.refused || out.error), w, row });
  }
  check(asserted + 1 === EXPECTED, "va11 every check ran: " + (asserted + 1) + " of " + EXPECTED);
  process.stdout.write("variable-acts: " + asserted + " assertion(s), " + failed + " failure(s)\n");
  process.stdout.write("#counts checks=" + asserted + " failed=" + failed + " expected=" + EXPECTED + "\n");
  if (!argv.includes("--keep")) dropScratch(SCRATCH, "variable-acts");
  process.exit(failed ? 1 : 0);
}
main(process.argv.slice(2)).catch((e) => { process.stdout.write("  FAIL tests/variable-acts.mjs threw: " + (e && e.stack || e) + "\n"); process.exit(1); });
