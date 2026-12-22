/* WHERE A TEXT IS CUT INTO REPLIES, AND ITS HISTORY: node tests/import-marks.mjs [--seed N]. No page; the page's own legs are tests/import-page.mjs.
 *   mk1  the guess over invented texts in both languages, and the question only where the text does not tell
 *   mk2  similar lines: after two marks by hand on titles, never one a person unmarked, one step for them all
 *   mk3  one history: marks, typing and the answer come back in the order they were made, the caret with them
 *   mk4  a run of typing is one step; a pause, a move of the caret and another kind of edit begin the next
 *   mk5  random edits and marks against a model of lines: a mark goes with its line, every line stands in one piece, and each step back
 *        and forward is what stood there
 *   mk6  the reading of such a text: every line with words is in a reply, in one the catalog has, or in one left out
 *   mk7  a reply much longer than the others is to check first
 *   mk8  3,000 lines: a press is worked out in a few milliseconds */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { readImport } from "../src/reading.mjs";
import { writeCut, cutOf } from "../src/studio.mjs";
import { clearScratch, dropScratch } from "./scratch.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const SCRATCH = path.join(ROOT, "scratch", "import-marks");
const Cut = createRequire(import.meta.url)(path.join(ROOT, "ui", "cutting.js"));
const EXPECTED = 35;

let asserted = 0, failed = 0;
function check(cond, line) {
  asserted++;
  if (cond) process.stdout.write("  ok   " + line + "\n");
  else { failed++; process.stderr.write("  FAIL " + line + "\n"); }
}
const titles = (d) => Cut.view(d).pieces.map((p) => p.title);
const marksOf = (d) => Cut.view(d).starts.map((i) => Cut.view(d).look.words[i]);
/** Typing as the field tells it: `ins` in place of `del` characters at `at`. */
let clock = 0;
function type(d, at, del, ins, kind, wait) {
  clock += wait == null ? 50 : wait;
  if (d.sel[0] !== at || d.sel[1] !== at + del) d.sel = [at, at + del];
  const caret = at + ins.length;
  Cut.typed(d, d.text.slice(0, at) + ins + d.text.slice(at + del), { kind: kind || "insertText", now: clock, sel: [caret, caret] });
}

/* ---- the texts, invented ---------------------------------------------------------------------- */

const END = { en: "Kind regards,\nThe Lantern team", pl: "Z pozdrowieniami,\nZespół Latarnia" };
const PARAS = { en: [
  ["Boat ticket lost", "Good morning,", "A new ticket can be printed at the pier office at no cost.", "The old one stops working at once, so nobody else can use it."],
  ["Late sailing", "The boat waits for the train from the coast, which is twenty minutes late.", "All later sailings leave as planned."],
  ["Bicycle on board", "A bicycle travels on the lower deck and needs no booking.", "In July there is room for twelve of them on each sailing."],
  ["Dog on the boat", "Dogs travel free of charge on the open deck, on a lead.", "Water bowls stand beside the stairs."],
], pl: [
  ["Zgubiony bilet na prom", "Dzień dobry,", "Nowy bilet można wydrukować w biurze przystani, bez żadnych kosztów.", "Poprzedni od razu traci ważność, więc nikt inny z niego nie skorzysta."],
  ["Opóźniony rejs", "Prom czeka na pociąg znad morza, który spóźnia się dwadzieścia minut.", "Kolejne rejsy odpływają zgodnie z rozkładem."],
  ["Rower na pokładzie", "Rower podróżuje na dolnym pokładzie i nie wymaga rezerwacji.", "W lipcu na każdym rejsie mieści się ich dwanaście."],
  ["Pies na promie", "Psy podróżują bezpłatnie na otwartym pokładzie, na smyczy.", "Miski z wodą stoją obok schodów."],
] };
const mail = (l) => PARAS[l].map((r) => r.join("\n\n") + "\n\n" + END[l]).join("\n\n");
const LOOSE = {
  en: "lost ticket\nA new one is printed at the pier office, at no cost.\nThe old one stops working.\nlate boat\nThe boat waits for the train from the coast tonight.\n\nLater ones leave as planned.\nwet seats\nThe crew dries them before every sailing in the season.\nno signal\nThe upper deck has a stronger signal than the cabin does.",
  pl: "zgubiony bilet\nNowy drukuje biuro przystani, bez żadnych kosztów.\nPoprzedni traci ważność.\nspóźniony prom\nProm czeka dziś na pociąg znad morza.\n\nKolejne odpływają zgodnie z rozkładem.\nmokre fotele\nZałoga wyciera je przed każdym rejsem w sezonie.\nbrak zasięgu\nNa górnym pokładzie zasięg jest lepszy niż w kabinie.",
};
const SENTENCES = {
  en: ["The pier opens at nine tomorrow.", "Tickets are sold on board.", "The boat leaves from the north steps.", "A bicycle travels free on the lower deck.",
    "Your refund was sent this morning.", "It should reach the account within two days.", "The office is closed on Sunday.", "A message left there is answered on Monday."].join("\n\n"),
  pl: ["Przystań otwiera jutro o dziewiątej.", "Bilety sprzedawane są na pokładzie.", "Prom odpływa od północnych schodów.", "Rower podróżuje bezpłatnie na dolnym pokładzie.",
    "Zwrot wysłaliśmy dziś rano.", "Powinien dotrzeć na konto w ciągu dwóch dni.", "W niedzielę biuro jest nieczynne.", "Na zostawioną wiadomość odpowiadamy w poniedziałek."].join("\n\n"),
};
const TIDY = {
  en: "Pier closed\nThe pier is closed this Friday.\n\nNew hour\nThe boat leaves at nine from now on.\n\nTwo tickets\nBoth stand in one message.\n\nPlease keep it.",
  pl: "Przystań nieczynna\nW piątek przystań jest zamknięta.\n\nNowa godzina\nProm odpływa odtąd o dziewiątej.\n\nDwa bilety\nOba są w jednej wiadomości.\n\nWarto ją zachować.",
};

async function main(argv) {
  const seedAt = argv.indexOf("--seed"), seed = seedAt >= 0 ? +argv[seedAt + 1] : 20261;
  clearScratch(SCRATCH);
  fs.mkdirSync(SCRATCH, { recursive: true });

  /* ---- mk1 ---- */
  for (const l of ["en", "pl"]) {
    const para = Cut.doc(mail(l)), w = Cut.view(para);
    check(w.ask && w.rule === "lines" && JSON.stringify(titles(para)) === JSON.stringify(PARAS[l].map((r) => r[0]))
      && w.pieces[0].body.endsWith(END[l]) && w.pieces[0].body.includes("\n\n"),
      "mk1 " + l + " replies of several paragraphs are cut at their titles, paragraphs and greeting kept, and the question is asked: " + titles(para).join(" | "));
    const tidy = Cut.view(Cut.doc(TIDY[l]));
    check(!tidy.ask && tidy.pieces.length === 3 && tidy.pieces[2].joined && tidy.pieces[2].body.split("\n\n").length === 2 && !tidy.pieces[0].joined,
      "mk1 " + l + " a tidy text is asked nothing, and its last line alone ends the reply above it, which says so");
    const none = Cut.view(Cut.doc(LOOSE[l]));
    check(none.ask && none.rule === "blank", "mk1 " + l + " a text with no order is asked about, a blank line the guess: " + none.pieces.length);
  }
  const greeted = Cut.view(Cut.doc("Good morning,\nthe pier opens at nine tomorrow.")).pieces[0];
  check(!greeted.named && greeted.title === "the pier opens at nine" && greeted.body.startsWith("Good morning,"),
    "mk1 a greeting is no title: it stays in the text, and the title is the first words after it: " + greeted.title);
  const alone = Cut.view(Cut.doc("Only one line here")).pieces;
  check(alone.length === 1 && alone[0].body === "Only one line here" && !alone[0].named, "mk1 a line on its own is a reply with that text, never one with none");

  /* ---- mk2 ---- */
  for (const l of ["en", "pl"]) {
    const d = Cut.doc(LOOSE[l]);
    Cut.choose(d, "marks");
    const w = () => Cut.view(d), at = (s) => w().look.words.indexOf(s), like = () => Cut.similar(w().look, w().starts, d.hand).map((i) => w().look.words[i]);
    const [a, b, c, e] = l === "en" ? ["late boat", "wet seats", "no signal", "lost ticket"] : ["spóźniony prom", "mokre fotele", "brak zasięgu", "zgubiony bilet"];
    Cut.press(d, at(a));
    const one = like().length;
    Cut.press(d, at(b));
    check(one === 0 && JSON.stringify(like()) === JSON.stringify([c]), "mk2 " + l + " nothing is similar after one mark, and after two only the line like both: " + like().join(" | "));
    Cut.press(d, at(c));
    Cut.press(d, at(c));
    check(!like().length && !marksOf(d).includes(c), "mk2 " + l + " a line a person unmarked is not similar again");
    Cut.undo(d); Cut.undo(d);
    Cut.mark(d, Cut.similar(w().look, w().starts, d.hand));
    const all = marksOf(d).join("|");
    Cut.undo(d);
    check(all === [e, a, b, c].join("|") && marksOf(d).join("|") === [e, a, b].join("|"), "mk2 " + l + " the similar lines are marked, and taken back, as one step");
    /* Marks on sentences: nothing says which other sentences begin a reply. */
    const q = Cut.doc(SENTENCES[l]);
    Cut.choose(q, "marks");
    const heads = Cut.view(q).look.words;
    Cut.press(q, heads.indexOf(heads.filter(Boolean)[2]));
    Cut.press(q, heads.indexOf(heads.filter(Boolean)[4]));
    const offered = Cut.similar(Cut.view(q).look, Cut.view(q).starts, q.hand);
    check(Object.keys(q.hand).length === 2 && !offered.length, "mk2 " + l + " two marks on sentences offer nothing: " + offered.length);
  }

  /* ---- mk3 ---- */
  {
    const d = Cut.doc(mail("en")), text0 = d.text, line = (s) => d.text.split("\n").findIndex((x) => x.startsWith(s));
    Cut.press(d, line("Late sailing"));
    const after1 = titles(d).length, at = d.text.indexOf("Bicycle on board");
    type(d, at, 0, "A");
    type(d, d.sel[0], 0, "b");
    type(d, d.sel[0], 0, " ");
    const typedText = d.text;
    Cut.press(d, line("Ab Bicycle"));
    const got = [];
    got.push(titles(d).length);
    const s1 = Cut.undo(d); got.push(titles(d).length, d.text === typedText);
    const s2 = Cut.undo(d); got.push(titles(d).length, d.text === text0, d.sel[0] === at);
    const s3 = Cut.undo(d); got.push(titles(d).length);
    check(JSON.stringify(got) === JSON.stringify([after1 - 1, after1, true, after1, true, true, after1 + 1]) && !s1.typed && s2.typed && !s3.typed && Cut.undo(d) === null,
      "mk3 a mark, a word and a mark are taken back in that order, the caret where the word began: " + JSON.stringify(got));
    Cut.redo(d); Cut.redo(d); Cut.redo(d);
    check(titles(d).length === after1 - 1 && d.text === typedText && Cut.redo(d) === null, "mk3 and are made again in their order");
    Cut.undo(d);
    type(d, 0, 0, "x");
    check(Cut.redo(d) === null, "mk3 typing after a step back ends the way forward");
    const q = Cut.doc(LOOSE.en);
    Cut.choose(q, "marks"); Cut.undo(q);
    check(Cut.view(q).rule === "blank" && !q.rule, "mk3 the answer to the question is a step too");
    const p = Cut.doc(mail("en"));
    Cut.press(p, line("Late sailing"));
    p.sel = [0, p.text.length];
    type(p, 0, p.text.length, TIDY.en, "insertFromPaste");
    const fresh = Object.keys(p.hand).length;
    Cut.undo(p);
    check(fresh === 0 && p.text === text0 && p.hand[line("Late sailing")] === -1, "mk3 a text replaced as a whole starts with no marks, and a step back brings both back");
    const h = Cut.doc("");
    Cut.typed(h, "Pier\nIt is open.\n\nIt closes at six.\nBoat\nIt leaves at nine.", { kind: "insertFromPaste", now: 1, sel: [60, 60], heads: ["Pier", "Boat"] });
    check(!Cut.view(h).ask && titles(h).join("|") === "Pier|Boat" && !Cut.similar(Cut.view(h).look, Cut.view(h).starts, h.hand).length,
      "mk3 the headings of a paste are its marks: no question, and nothing offered: " + titles(h).join(" | "));
    const one = Cut.doc("");
    Cut.typed(one, "Harbour replies\nPier\nIt is open.\n\nBoat\nIt leaves at nine.", { kind: "insertFromPaste", now: 1, sel: [50, 50], heads: ["Harbour replies"] });
    check(Cut.view(one).ask && Cut.view(one).rule === "marks" && titles(one).length === 1, "mk3 a paste with one heading is cut at it, and where a reply begins is still asked");
    Cut.settle(p);
    check(Cut.undo(p) === null && p.hand[line("Late sailing")] === -1, "mk3 another text opened ends the way back and keeps the marks");
  }

  /* ---- mk4 ---- */
  {
    const d = Cut.doc("One\ntwo"), steps = () => d.past.length;
    "abc".split("").forEach((c) => type(d, d.sel[1], 0, c));
    const run = steps();
    type(d, d.sel[1], 0, "d", "insertText", 1500);
    const pause = steps();
    d.sel = [5, 5]; type(d, 5, 0, "e");
    const moved = steps();
    type(d, d.sel[1], 0, "\n", "insertLineBreak");
    const broke = steps();
    type(d, d.sel[1] - 1, 1, "", "deleteContentBackward");
    check(JSON.stringify([run, pause, moved, broke, steps()]) === "[1,2,3,4,5]", "mk4 letters in a run are one step; a pause, a caret moved, a new line and a deletion begin others: "
      + JSON.stringify([run, pause, moved, broke, steps()]));
    const g = Cut.doc("One two three"), n0 = g.past.length;
    type(g, 0, 4, "", "deleteByDrag", 10);
    type(g, 4, 0, "One ", "insertFromDrop", 5);
    check(g.past.length === n0 + 1 && g.text === "two One three", "mk4 words dragged to another place are one step");
  }

  /* ---- mk5 ---- */
  let s = seed >>> 0;
  const rnd = (n) => { s = (Math.imul(s ^ (s >>> 15), 1 | s) + 0x6d2b79f5) >>> 0; return ((s ^ (s >>> 13)) >>> 0) % n; };
  const some = (list) => list[rnd(list.length)];
  /* The model: lines as things of their own. A line keeps its self while its beginning stands. */
  let ids = 0;
  const model = (text) => text.split("\n").map((x) => ({ id: ++ids, s: x }));
  function edit(lines, at, del, ins) {
    const place = (p) => { let i = 0; while (p > lines[i].s.length) { p -= lines[i].s.length + 1; i++; } return [i, p]; };
    const [i, a] = place(at), [j, b] = place(at + del), L = lines[i], R = lines[j];
    const made = (L.s.slice(0, a) + ins + R.s.slice(b)).split("\n").map((x) => ({ id: 0, s: x })), last = made[made.length - 1];
    if (a > 0) { made[0].id = L.id; if (ins.endsWith("\n") && b === 0 && j > i) last.id = R.id; }
    else if (!del && ins.endsWith("\n")) last.id = L.id;
    else if (!ins && b === 0 && j > i) last.id = R.id;
    else { made[0].id = L.id; if (ins.endsWith("\n") && b === 0 && j > i) last.id = R.id; }
    made.forEach((x) => { if (!x.id) x.id = ++ids; });
    return lines.slice(0, i).concat(made, lines.slice(j + 1));
  }
  const held = (d) => {
    const w = Cut.view(d), words = w.look.words, seen = new Array(words.length).fill(0);
    w.pieces.forEach((p) => { for (let i = p.at - 1; i < p.end; i++) seen[i]++; });
    const each = words.every((x, i) => (x ? seen[i] === 1 : seen[i] <= 1));
    const said = w.pieces.map((p) => ((p.named ? p.title + "\n" : "") + p.body)).join("\n").split("\n").map((x) => x.trim()).filter(Boolean).join("\n");
    return each && said === words.filter(Boolean).join("\n") && w.pieces.every((p) => p.title && p.body);
  };
  const face = (d) => JSON.stringify([d.text, Cut.view(d).starts, Cut.view(d).rule, Cut.view(d).ask, Object.keys(d.hand).filter((i) => d.hand[i]).map((i) => i + d.hand[i])]);
  const bits = ["", "\n", "\n\n", "x", "Pier", "Pier\n", "\nBoat", "Boat\nIt leaves at nine.", "Late sailing", "  ", "a\nb\nc\n", ".", "Dzień dobry,\n"];
  let lostMark = "", lostLine = "", wrongBack = "", acts = 0, marked = 0;
  for (let round = 0; round < 300; round++) {
    const l = some(["en", "pl"]), start = some([mail(l), LOOSE[l], TIDY[l], "x\nx\nx\nx", "\n\nPier\n\n\nBoat", "Pier"]);
    const d = Cut.doc(start), faces = [face(d)];
    let lines = model(start), hand = new Map();
    for (let k = 0; k < 14; k++) {
      acts++;
      const steps = d.past.length;
      if (rnd(3)) {
        const at = rnd(d.text.length + 1), del = rnd(4) ? (rnd(2) ? 0 : Math.min(rnd(6), d.text.length - at)) : Math.min(rnd(80), d.text.length - at), ins = some(bits);
        if (!del && !ins) continue;
        const was = d.text;
        lines = edit(lines, at, del, ins);
        type(d, at, del, ins, "insertFromPaste");
        if (was === d.text) continue;
        /* a text all but replaced starts anew */
        if (!was.trim() || !d.text.trim() || (at === 0 && del === was.length) || was.length - del < was.length * 0.1) hand = new Map();
      } else {
        const line = rnd(lines.length), done = rnd(6) ? Cut.press(d, line) : (Cut.choose(d, some(["lines", "blank", "marks"])), null);
        if (done) { marked++; hand.set(lines[done.line].id, done.on ? 1 : -1); }
      }
      if (d.past.length > steps) faces.push(face(d));
      const want = lines.map((x, i) => (hand.has(x.id) ? i + ":" + hand.get(x.id) : "")).filter(Boolean).join(" ");
      const have = Object.keys(d.hand).map(Number).sort((a, b) => a - b).map((i) => i + ":" + d.hand[i]).join(" ");
      if (d.text !== lines.map((x) => x.s).join("\n") || (want !== have && !lostMark)) lostMark = lostMark || JSON.stringify({ round, k, want, have });
      if (!held(d) && !lostLine) lostLine = JSON.stringify({ round, k, text: d.text.slice(0, 200) });
    }
    for (let i = faces.length - 2; i >= 0; i--) { Cut.undo(d); if (face(d) !== faces[i] && !wrongBack) wrongBack = "back " + round + "." + i; }
    if (Cut.undo(d) && !wrongBack) wrongBack = "one step too many " + round;
    for (let i = 1; i < faces.length; i++) { Cut.redo(d); if (face(d) !== faces[i] && !wrongBack) wrongBack = "forward " + round + "." + i; }
  }
  check(!lostMark && marked > 300, "mk5 in " + acts + " random acts every mark goes with its line, as the model of lines says" + (lostMark ? ": " + lostMark : ""));
  check(!lostLine, "mk5 every line with words stands in exactly one piece, word for word" + (lostLine ? ": " + lostLine : ""));
  check(!wrongBack, "mk5 every step back and every step forward is what stood there" + (wrongBack ? ": " + wrongBack : ""));

  /* ---- mk6 ---- */
  const LANGS = [{ code: "en" }, { code: "pl" }];
  const catalog = { langs: LANGS, tags: [{ id: "t-boats", kind: "shelf", label: { en: "Boats", pl: "Promy" } }],
    cards: [{ id: "c-late-sailing", shelf: "t-boats", title: { en: "Late sailing" }, body: { en: "The boat waits for the train from the coast." } }] };
  const readCut = async (d, name, cat) => {
    const wrote = writeCut(d.text, Cut.view(d).cut, name || "", SCRATCH, "");
    return readImport({ file: wrote.file, cut: cutOf(wrote.file), choices: {}, catalog: cat || catalog, paste: true, id: "marks-test" });
  };
  let missing = "", read = 0;
  for (let round = 0; round < 24 && !missing; round++) {
    const l = round % 2 ? "pl" : "en", d = Cut.doc(some([mail(l), LOOSE[l], TIDY[l] + "\n\n" + TIDY[l], mail(l) + "\n\n" + LOOSE[l] + "\n\n" + mail(l)]));
    for (let k = 0; k < 12; k++) Cut.press(d, rnd(d.text.split("\n").length));
    if (rnd(2)) Cut.choose(d, some(["lines", "blank", "marks"]));
    const R = await readCut(d), w = Cut.view(d);
    if (R.refused) { missing = "refused " + R.refused.error; break; }
    const rows = R.replies.concat(R.out, R.same).map((r) => r.row).sort((a, b) => a - b);
    if (JSON.stringify(rows) !== JSON.stringify(w.pieces.map((p) => p.at))) missing = "round " + round + ": rows " + JSON.stringify([rows, w.pieces.map((p) => p.at)]);
    w.pieces.forEach((p) => {
      const r = R.replies.find((x) => x.row === p.at), o = R.out.find((x) => x.row === p.at);
      if (r && (Object.values(r.body)[0] !== p.body || Object.values(r.title)[0] !== p.title || r.untitled !== !p.named)) missing = missing || "piece at " + p.at + ": " + JSON.stringify([r.title, p.title]);
      if (o && !(o.why === "twice" && w.pieces.some((x) => x.at === o.of.row && x.body === p.body && x.title === p.title))) missing = missing || "left out at " + p.at + ": " + JSON.stringify(o);
    });
    read += w.pieces.length;
  }
  check(!missing && read > 100, "mk6 the reading holds every piece, by its line: a reply, one the catalog has, or one left out as the same: " + (missing || read));
  const changes = await readCut(Cut.doc(mail("en")), "boats.txt");
  check(changes.counts.change === 1 && changes.replies.find((r) => r.op === "change").id === "c-late-sailing" && changes.report.source === "boats.txt" && !changes.report.paste,
    "mk6 a title the catalog has is a change to that reply, and the report names the text's own file: " + JSON.stringify([changes.counts, changes.report.source]));
  const coded = await readCut(Cut.doc("Prices\n<b>Ten</b> crowns & more, \"quoted\"; one\ttab\n\n=Sum of all\nNot a sheet."), "prices.txt");
  check(Object.values(coded.replies[0].body)[0] === "<b>Ten</b> crowns & more, \"quoted\"; one\ttab" && Object.values(coded.replies[1].title)[0] === "=Sum of all",
    "mk6 a text is taken as it is written, tags, quotes and signs of a formula too: " + JSON.stringify(coded.replies.map((r) => [r.title, r.body])));
  const hostile = writeCut("Pier\nIt is open.\n\nBoat\nIt leaves.", { starts: [3, 3, 1e9, -2, 1.5, "1", 2, null], joined: "x", heads: { 0: 1 } }, "../../a\\b/evil.txt", SCRATCH, "");
  const bad = await readImport({ file: hostile.file, cut: cutOf(hostile.file), choices: {}, catalog, paste: true, id: "marks-test" });
  check(bad.replies.length === 2 && bad.report.source === "evil.txt" && path.dirname(path.dirname(hostile.file)) === path.resolve(SCRATCH),
    "mk6 lines that are none are passed over and a name is a name alone: " + JSON.stringify([bad.replies.map((r) => r.row), bad.report.source]));

  /* ---- mk7 ---- */
  const long = await readCut(Cut.doc(TIDY.en.replace("The pier is closed this Friday.", "The pier is closed. ".repeat(40).trim())));
  check(JSON.stringify(long.replies.map((r) => r.checks.map((c) => c.kind).join())) === '["long","","joined"]',
    "mk7 a reply much longer than the others is to check first, beside one that took in a line: " + JSON.stringify(long.replies.map((r) => r.checks)));

  /* ---- mk8 ---- */
  let big = "";
  for (let i = 0; big.split("\n").length < 3000; i++) big += (big ? "\n\n" : "") + mail(i % 2 ? "pl" : "en").replace(/^(\p{Lu})/gmu, "$1" + i);
  const d8 = Cut.doc(big);
  Cut.view(d8);
  const t0 = performance.now();
  for (let i = 0; i < 20; i++) { Cut.press(d8, 40 + i * 100); Cut.view(d8); }
  const ms = (performance.now() - t0) / 20;
  check(ms < 25, "mk8 a press in a text of " + big.split("\n").length + " lines is worked out in " + ms.toFixed(1) + " ms");

  process.stdout.write("\nimport-marks  " + asserted + " assertion(s), " + failed + " failure(s)\n");
  if (asserted !== EXPECTED) { process.stderr.write("import-marks  expected " + EXPECTED + " assertions, ran " + asserted + "\n"); failed++; }
  if (!argv.includes("--keep")) dropScratch(SCRATCH, "import-marks");
  process.exit(failed ? 1 : 0);
}

main(process.argv.slice(2)).catch((e) => {
  process.stderr.write("import-marks  " + (e && e.stack ? e.stack : String(e)) + "\n");
  process.exit(2);
});
