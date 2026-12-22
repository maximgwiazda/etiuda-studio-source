/* THE IMPORT PAGE, on the verbs and the page's own code: node tests/import-page.mjs [--keep]. Every leg reads markup, state and
 * files, never layout, focus or events. The reading itself is tests/import-faithful.mjs; the look is judged by eye.
 *   ip1 to ip3  the sentence's counts and filters, and a choice changing the replies
 *   ip22        no number on the page stands apart from its word, in either language
 *   ip4 to ip6  a send over a catalog changed meanwhile, the send, and Undo
 *   ip7, ip8    another page visited, and pasted text kept across a quit
 *   ip9         nothing reaches the organisation's model but a press on its button
 *   ip10        Review holds an imported reply as one card in all its languages
 *   ip11 to ip14  a dropped file: the veil, where it is taken, and the page it opens
 *   ip15, ip16  Enter sends; an empty catalog takes the replies straight into its draft
 *   ip17        Review names a pasted import in words and no file
 *   ip18        the Undo of an older send ends at the first typing on the page
 *   ip19        replies rejected before are said, and where none would wait nothing is sent
 *   ip20        a category the catalog has lost while the replies wait is offered again; a decided send stays
 *   ip21        of two rows with one title, the one the catalog holds word for word takes the reply */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import * as S from "../src/studio.mjs";
import { reviewProposal } from "../src/review.mjs";
import { csvOf } from "../src/csv.mjs";
import { clearScratch, dropScratch } from "./scratch.mjs";
import { loadPage } from "./page-stand-in.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const SCRATCH = path.join(ROOT, "scratch", "import-page");
const EXPECTED = 21;
const require = createRequire(import.meta.url);
const Typing = require(path.join(ROOT, "src", "typing-kept.cjs"));

let asserted = 0, failed = 0;
function check(cond, line) {
  asserted++;
  if (cond) process.stdout.write("  ok   " + line + "\n");
  else { failed++; process.stderr.write("  FAIL " + line + "\n"); }
}
const wire = (p) => Promise.resolve(p)
  .then((v) => JSON.parse(JSON.stringify(Object.assign({ error: null }, v))))
  .catch((e) => ({ error: e && e.message ? e.message : String(e), said: (e && e.said) || null }));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function until(f) { for (let i = 0; i < 1000 && !f(); i++) await sleep(10); return f(); }
const text = (html) => String(html).replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").replace(/&#39;/g, "'").trim();
const button = (attrs) => ({ getAttribute: (k) => (attrs[k] == null ? null : attrs[k]), closest: () => null, isConnected: false });

async function main(argv) {
  clearScratch(SCRATCH);
  const root = path.join(SCRATCH, "projects"), work = path.join(SCRATCH, "work");
  fs.mkdirSync(root, { recursive: true });
  const made = await S.newProject(root, "Harbour lines", [{ code: "en", name: "English" }, { code: "pl", name: "Polish" }]);
  const dir = made.dir;
  const bags = (await S.addTag(dir, "shelf", { en: "Baggage", pl: "Bagaż" })).tag.id;
  const lost = (await S.addCard(dir, bags, "Lost bag", "We are looking for your bag and will write within a day.")).card.id;
  await S.saveCard(dir, lost, { body: { pl: "Szukamy bagażu i napiszemy w ciągu doby." }, title: { pl: "Zaginiony bagaż" } });
  const csv = path.join(SCRATCH, "autumn.csv");
  fs.writeFileSync(csv, csvOf([
    ["Title", "Title_pl", "Category", "Text", "Text_pl", "Text_de"],
    ["Lost bag", "Zaginiony bagaż", "Baggage", "We are looking for your bag and will write within two days.", "Szukamy bagażu i napiszemy w ciągu dwóch dni.", ""],
    ["Meal request", "", "Booking", "Special meals are ordered a week before the flight.", "Posiłki specjalne zamawia się tydzień przed lotem.", "Sondermahlzeiten eine Woche vorher."],
    ["Pets", "", "Booking", "#REF!", "", ""],
    ["Empty", "", "Booking", "", "", ""],
  ]));
  const txt = path.join(SCRATCH, "notes.txt");
  fs.writeFileSync(txt, "Parking\nParking is free for two hours.\n\nSeats\nSeats can be chosen at booking.\n");

  const sent = [], sends = [];
  const api = {};
  api.proposals = (d) => wire(S.listProposals(d));
  api.proposalOpen = (d, f, l) => wire(S.openProposal(d, f, { lang: l }));
  api.proposalDecide = (d, f, decs, from, note) => wire(S.decideProposal(d, f, decs, from, note));
  api.undoBulk = (d) => wire(S.undoBulk(d));
  api.saveCard = (d, id, patch) => wire(S.saveCard(d, id, patch));
  api.open = (d) => wire(S.openProject(d));
  api.projects = async () => ({ error: null, root, projects: [await S.openProject(dir)] });
  api.importRead = (file, ch, into) => wire(S.importRead(root, file, ch, into));
  api.importSend = (file, ch, into, fp, ids, name) => { sends.push(into); return wire(S.importSend(root, file, ch, into, fp, ids, name)); };
  api.importUnsend = (d, f) => wire(S.importUnsend(d, f));
  api.importPaste = (plain, html, old) => wire(S.writePaste(plain, html, work, old));
  let picked = csv;
  api.importPick = async () => ({ error: null, file: picked });
  let dropped = null;
  api.importDropped = async () => ({ error: null, file: dropped });
  /* Every verb that sends to the organisation's model, noted whenever it is asked for. */
  api.aiJobSend = async (...a) => { sent.push(a); return { error: null }; };
  api.aiJobLine = async () => ({ error: null, line: null });
  api.aiSettings = async () => ({ error: null, provider: "stand-in" });

  const home = loadPage({ api, uiLang: "en" });
  const P = home.page;
  /* The tour already offered, so no invite is placed over the page. */
  P.S.host = { tour: { offered: true }, langs: S.builtLangs() };
  const St = P.S, main = () => P.__get('document.querySelector("#main")').innerHTML;
  /* The list is drawn into its own place, only what is in view. */
  const list = () => P.__get('document.querySelector("#imVl")').innerHTML;
  const im = () => P.__get("imHere()");
  const act = (name, attrs) => P.ACTS[name](button(attrs || {}));
  const open = await wire(S.openProject(dir));
  St.projects = [{ dir, name: "Harbour lines", langs: open.langs, counts: open.counts }];
  P.landOn(open);
  St.section = "cards";
  P.paint();
  const bytes = (d) => fs.readFileSync(path.join(d, "draft.json"), "utf8");
  const inbox = () => (fs.existsSync(path.join(dir, "inbox")) ? fs.readdirSync(path.join(dir, "inbox")).filter((f) => /\.ec$/.test(f)) : []);
  const read = () => until(() => im() && im().R && !im().reading && !im().busy);

  /* ---- the sentence and its filters --------------------------------------------------------------------------- */
  act("import");
  act("im-pick");
  await read();
  let said = text(main());
  check(/2 new and 1 that changes a reply in the catalog/.test(said) && /1 to check first/.test(said) && /1 row is left out/.test(said),
    "ip1 the sentence counts the new, the changed, the one to check and the row left out: " + said.slice(0, 160));
  act("im-show", { "data-v": "change" });
  const changed = text(list());
  act("im-show", { "data-v": "out" });
  const left = text(list());
  act("im-show", { "data-v": "" });
  check(im().show === "" && /Lost bag/.test(changed) && !/Meal request/.test(changed) && /Meal request/.test(text(list()))
    && /Row 5 .*No text in this row/.test(left),
    "ip2 each part of the sentence shows its own: the changes alone, and the rows left out with row and reason: " + left.slice(0, 90));
  const before = im().R.replies.length, german = () => im().R.replies.filter((r) => r.body.de).length;
  const none = german();
  act("im-add", { "data-v": "1" });
  await read();
  check(none === 0 && german() === 1 && im().R.replies.length === before,
    "ip3 a choice changes the replies on the page: the added language is in them, " + german() + " of " + before);

  const loose = (lang) => {
    P.__get("window.STUDIO_T.set")(lang);
    P.__get("paint()");
    const words = (main() + "|" + list()).replace(/<\/(p|div|h2|h4|li|header|button|span)>/g, "|").replace(/<[^>]*>/g, "");
    return words.match(/(?<![\p{L}\d.:_\/-])\d+[ \t\r\n]+\p{L}+|[\p{L}:]+[ \t\r\n]+\d+(?![\p{L}\d]|[-.:]\d)/gu) || [];
  };
  const apart = loose("pl").concat(loose("en"));
  check(!apart.length, "ip22 no number on the page stands apart from its word, in Polish or in English: " + JSON.stringify(apart.slice(0, 6)));

  /* ---- sending ------------------------------------------------------------------------------------------------- */
  const chosen = JSON.stringify(im().ch);
  await S.saveCard(dir, lost, { body: { en: "We are looking for your bag and will write soon." } });
  act("im-send");
  await until(() => !im().busy && !!im().err);
  check(!!im().err && JSON.stringify(im().ch) === chosen && inbox().length === 0,
    "ip4 a send over a catalog changed meanwhile writes nothing, reads again, says so and keeps the choices: " + im().err.slice(0, 80));
  await read();
  act("im-send");
  await until(() => !!(St.undo && St.undo.sent) && St.stack && !St.stack.reading);
  const cards = () => St.stack.items.filter((x) => x.kind === "import" && x.reply);
  const lostCard = cards().find((x) => x.change.id === lost);
  check(St.section === "proposals" && inbox().length === 1 && cards().length === 3 && !!lostCard && lostCard.members.length === 2
    && cards().some((x) => x.held && /spreadsheet error/.test(JSON.stringify(x.beside))),
    "ip10 Review holds one card a reply, its two languages together, the error value held with its reason: " + cards().length + " cards");
  act("card-undo");
  await until(() => St.section === "import" && !!im() && !!im().R && !im().reading);
  check(inbox().length === 0 && JSON.stringify(im().ch) === chosen && !St.undo,
    "ip6 Undo takes the send out of the inbox and brings the import back as it was left");

  /* ---- leaving, keeping ----------------------------------------------------------------------------------------- */
  const kept = im();
  St.section = "cards"; P.paint();
  act("import");
  check(im() === kept && St.section === "import", "ip7 another page visited and the Import button brings the same import back");

  act("im-cancel");
  act("import");
  act("im-text");
  im().text = "Parking\nParking is free for two hours.";
  const aside = P.__get("editorsAsideNow()") || [];
  const store = Typing.typingKept({ dir: () => SCRATCH, write: (at, t) => fs.writeFileSync(at, t) });
  store.put(aside.concat([{ dir, w: { id: "" } }]));
  store.closing();
  const onDisk = JSON.parse(fs.readFileSync(path.join(SCRATCH, "editors-typing.json"), "utf8")).open;
  check(aside.length === 1 && onDisk.length === 1 && onDisk[0].im.text === im().text,
    "ip8 pasted text waiting is kept as typing is, and a quit that loses the editors' keeps it: " + JSON.stringify(onDisk).slice(0, 90));

  /* ---- the organisation's model --------------------------------------------------------------------------------- */
  act("im-cancel");
  picked = txt;
  act("import");
  act("im-pick");
  await read();
  const two = im().R.replies.length;
  act("im-show", { "data-v": "new" });
  act("im-show", { "data-v": "" });
  P.__get("paint()");
  await sleep(50);
  check(two === 2 && sent.length === 0, "ip9 a text file read, filtered and painted sends nothing to the organisation's model: " + sent.length);

  /* ---- a file dropped ----------------------------------------------------------------------------------------- */
  const veil = () => [home.node("#veilHead").textContent, home.node("#veilLine").textContent];
  act("im-cancel");
  home.node("#veil").hidden = true;
  P.__get("veilShow")(true);
  const enVeil = veil();
  P.__get("veilShow")(false);
  const pl = loadPage({ api, uiLang: "pl" });
  Object.assign(pl.page.S, { open, screen: "project", section: "cards" });
  pl.node("#veil").hidden = true;
  pl.page.__get("veilShow")(true);
  check(enVeil[0] === "Import into Harbour lines" && enVeil[1] === "The replies in it are shown before the catalog changes."
    && pl.node("#veilHead").textContent === "Import do katalogu Harbour lines",
    "ip11 the veil names the catalog and says what comes first, in English and in Polish: " + JSON.stringify(enVeil));
  const open4 = P.__get("dropOpen");
  const where = { catalog: open4() };
  St.cover = "licence"; where.cover = open4(); St.cover = null;
  St.tour = 0; where.tour = open4(); St.tour = null;
  St.places = { list: [] }; where.places = open4(); St.places = null;
  St.screen = "projects"; St.home = "overview"; where.list = open4(); St.home = "import"; where.library = open4(); St.screen = "project";
  check(where.catalog && where.library && !where.cover && !where.tour && !where.places && !where.list,
    "ip12 a drop is taken on a catalog's screens and on the library's Import page: " + JSON.stringify(where));
  St.section = "cards"; St.home = "overview";
  dropped = null;
  await P.__get("dropTake")({ name: "a folder" });
  check(St.section === "cards" && !im() && home.node("#veil").hidden === true, "ip13 a drop the shell answered with no file opens nothing");
  dropped = csv;
  await P.__get("dropTake")({ name: "autumn.csv" });
  await read();
  check(St.section === "import" && im().file === csv && im().key === dir && im().R.replies.length === 3,
    "ip14 a dropped file is at once the page of the catalog on screen: " + (im().R && im().R.replies.length) + " replies");

  /* ---- Enter, and a catalog with nothing in it ----------------------------------------------------------------- */
  const press = (key) => home.doc.heard.filter((h) => h.type === "keydown").forEach((h) => {
    try { h.fn({ key, shiftKey: false, ctrlKey: false, altKey: false, metaKey: false, target: { closest: () => null },
      preventDefault() {}, stopPropagation() {}, stopImmediatePropagation() {} }); } catch (_) { /* a listener for a real event */ }
  });
  const was = bytes(dir);
  press("Enter");
  await until(() => St.section === "proposals" && !!St.stack && !St.stack.reading);
  check(St.section === "proposals" && bytes(dir) === was, "ip15 Enter sends to Review and leaves the draft as it was: " + St.section);
  act("card-undo");
  await until(() => St.section === "import" && !!im() && !!im().R && !im().reading);
  act("im-cancel");
  const bare = (await S.newProject(root, "Empty shelf", [{ code: "en", name: "English" }])).dir;
  const empty = await wire(S.openProject(bare));
  P.landOn(empty);
  St.section = "cards";
  picked = txt;
  act("import");
  act("im-pick");
  await read();
  act("im-send");
  await until(() => !!(St.undo && St.undo.im) && !im());
  check(JSON.parse(bytes(bare)).cards.length === 2 && inbox().length === 0 && !fs.existsSync(path.join(bare, "inbox", "notes.ec"))
    && St.section === "cards", "ip16 a catalog with no replies takes them straight into its draft: " + JSON.parse(bytes(bare)).cards.length);

  /* ---- a paste named in words ---------------------------------------------------------------------------------- */
  P.landOn(await wire(S.openProject(dir)));
  St.section = "cards";
  act("import");
  act("im-text");
  const typed = { id: "imText", value: "Parking\nParking is free for two hours.\n\nSeats\nSeats can be chosen at booking.",
    closest: () => null, getAttribute: () => null };
  home.doc.heard.filter((h) => h.type === "input").forEach((h) => { try { h.fn({ target: typed }); } catch (_) { /* a listener for a real event */ } });
  await sleep(400);
  await read();
  act("im-send");
  await until(() => St.section === "proposals" && !!St.stack && !St.stack.reading && St.stack.items.some((x) => x.paste));
  const card = St.stack.items.find((x) => x.paste) || {};
  const said2 = text(P.__get("stkHeadHtml")({ id: card.file, rows: St.stack.items.filter((x) => x.file === card.file) }));
  check(/^Pasted text brings /.test(said2) && !/\.(csv|ec)\b/.test(said2), "ip17 Review names a pasted import in words and no file: " + said2);

  /* ---- a second import beside the first ------------------------------------------------------------------------- */
  const typeIn = (value) => home.doc.heard.filter((h) => h.type === "input").forEach((h) => {
    try { h.fn({ target: { id: "imText", value, closest: () => null, getAttribute: () => null } }); } catch (_) { /* a listener for a real event */ }
  });
  act("import");
  typeIn("Lockers\nLockers are free for a day.");
  if (St.undo) act("card-undo");
  await sleep(500);
  await read();
  check(!St.undo && !!im() && im().text === "Lockers\nLockers are free for a day.",
    "ip18 once something is typed the older send's Undo is gone and the new text stays: " + JSON.stringify(im() && im().text));
  act("im-cancel");

  /* ---- replies decided before ----------------------------------------------------------------------------------- */
  const sheet = (name, rows) => { const at = path.join(SCRATCH, name); fs.writeFileSync(at, csvOf([["Title", "Category", "Text"]].concat(rows))); return at; };
  const again = sheet("again.csv", [["Lockers", "Baggage", "Lockers are free for a day."], ["Taxis", "Baggage", "Taxis wait outside."]]);
  const first = await S.importSend(root, again, {}, dir, "", null, "");
  const open1 = await reviewProposal({ project: dir, file: first.file, rules: [], write: false });
  await S.decideProposal(dir, first.file, Object.fromEntries(open1.pending.map((c) => [c.key, "reject"])), "Lead");
  P.landOn(await wire(S.openProject(dir)));
  St.section = "cards";
  picked = again;
  act("import");
  act("im-pick");
  await read();
  const waiting = inbox().length;
  act("im-send");
  await until(() => !im() || (!im().busy && !!im().err));
  const refused = (im() && im().err) || "";
  const stayed = St.section === "import" && inbox().length === waiting;
  fs.appendFileSync(again, "Buses,Baggage,Buses leave hourly.\r\n");
  act("im-cancel");
  act("import");
  act("im-pick");
  await read();
  act("im-send");
  await until(() => !!(St.undo && St.undo.sent));
  check(/Replies rejected before:\s2\./.test(refused) && stayed && /^Sent to Review:\s1\. Rejected before:\s2/.test((St.undo || {}).said || ""),
    "ip19 rejected before: nothing is sent and the page stays; with one new reply the two are said: " + JSON.stringify([refused, stayed, (St.undo || {}).said]));

  /* ---- a category lost while the replies wait ------------------------------------------------------------------- */
  const spare = (await S.addTag(dir, "shelf", { en: "Extras", pl: "Dodatki" })).tag.id;
  const extra = await S.importSend(root, sheet("extra.csv", [["Lounge", "Extras", "The lounge opens at five."],
    ["Showers", "Wellness", "Showers are on level two."]]), {}, dir, "", null, "");
  const rows = async () => (await reviewProposal({ project: dir, file: extra.file, rules: [], write: false })).pending;
  const added = async () => (await rows()).filter((c) => c.scope === "tag" && c.op === "add").map((c) => c.to.label.en).sort();
  const atSend = await added();
  const wellness = (await rows()).find((c) => c.scope === "tag" && c.to.label.en === "Wellness");
  await S.decideProposal(dir, extra.file, { [wellness.key]: "accept" }, "Lead");
  const back = await wire(S.importUnsend(dir, extra.file));
  await S.deleteTag(dir, spare);
  await S.deleteTag(dir, wellness.id);
  const after = await added();
  check(JSON.stringify(atSend) === '["Wellness"]' && JSON.stringify(after) === '["Extras","Wellness"]' && /already been decided/.test(back.error || ""),
    "ip20 a category deleted while its replies wait is offered again, one accepted before included, and a decided send is not taken back: " + JSON.stringify([atSend, after, back.error]));

  /* ---- two rows of one title ------------------------------------------------------------------------------------ */
  const now = JSON.parse(bytes(dir)).cards.find((c) => c.id === lost).body.en;
  const twins = await S.importRead(root, sheet("twins.csv", [["Lost bag", "Baggage", "A bag not found in a week is paid for."],
    ["Lost bag", "Baggage", now]]), {}, dir);
  check(twins.same.length === 1 && twins.replies.length === 1 && twins.replies[0].op === "new",
    "ip21 the row the catalog holds word for word takes the reply, and the other is new: " + JSON.stringify([twins.same.length, twins.replies.map((r) => r.op)]));

  process.stdout.write("\nimport-page  " + asserted + " assertion(s), " + failed + " failure(s)\n");
  if (asserted !== EXPECTED) { process.stderr.write("import-page  expected " + EXPECTED + " assertions, ran " + asserted + "\n"); failed++; }
  if (!argv.includes("--keep")) dropScratch(SCRATCH, "import-page");
  process.exit(failed ? 1 : 0);
}

main(process.argv.slice(2)).catch((e) => {
  process.stderr.write("import-page  " + (e && e.stack ? e.stack : String(e)) + "\n");
  process.exit(2);
});
