/* THE CUSTOMER'S OWN AI SERVICE, ITS SURFACES (board 992, stages 3 and 4).
 *
 *     node tests/ai-surfaces.mjs
 *
 * tests/customer-ai.mjs holds what a request is and where it goes; tests/no-model.mjs holds that only the lead's acts ask.
 * This file holds what the lead sees and presses: Settings' AI service card on the page as tests/page-stand-in.mjs
 * runs it, with the shell's answers stood in. The words are the copywriter's (the
 * oracle, row for row below), so a row here that moves is a change to the copywriter's words.
 *
 *   as1  with no service set, the AI service section is listed and says nothing is sent anywhere; it offers None and the
 *        five services by the shell's own list, and draws no address, model or key field
 *   as2  with a service set: the address's hint names the service's own address as the shell gave it, the key is a
 *        password field drawn empty, with the kept-key line where one is kept, and the line under the fields names the
 *        host the jobs send to, in monospace
 *   as3  a field the organisation set is drawn disabled with "Set by the organisation", and the line says who can change it
 *   as4  a key typed is sent once to studio:ai-save and the field emptied; an address typed is sent with the key "", the
 *        other fields as they stand; a service chosen is sent with no address carried over from another
 *   as5  the connection test says Testing…, then the host and model that answered, or the refusal's own sentence
 *   as6  every Settings AI row is the copywriter's, the English a literal of ui/app.js and the Polish matching it
 *
 * DRAFTING JOBS: the shell's AI section run as it stands (shellSection, below) over a scratch catalog, the
 * door recording every request; and the page's side on the stand-in.
 *   as7  the line before a send names the host, the model and the counts of what would go, and sends and writes nothing
 *   as8  Send asks once, at the configured address, with exactly the texts the line counted; the answer waits as a draft
 *        beside the catalog and the card is untouched
 *   as9  each failure (the key refused, not reached, too late, busy, an error, an answer that is not a card) keeps nothing,
 *        leaves the card as it was and says which of the failure lines it is
 *   as10 nothing is sent for a card already written in that language, for a job this place does not open, or with no
 *        service set, where the line says what is missing
 *   as11 Accept writes the lead's edit into the card and records, for the audit pack, the model, the service, edited or
 *        not, who and when; the draft is gone
 *   as12 a situation sends the description, the category's cards and the names of categories and intents, and nothing of
 *        another category; its draft takes a category and intents only by the catalog's own names
 *   as13 Accept of a situation's draft makes the card, both languages, its category and intent, recorded unedited
 *   as14 Discard takes the draft away and leaves the card as it was
 *   as15 the other language's button stands in an empty body only, and only while a service is set
 *   as16 the press shows the line and sends nothing; Cancel brings the button back; a failure stands in the button's place
 *        with its one action, or who can change it where the organisation set the service
 *   as17 a draft fills the empty language marked, with Accept and Discard, in fields that are not the card's; the queue
 *        lists it tagged model, its kind, no source
 *   as18 the New card cover's situation box, its button hidden while empty, nothing with no service set; a situation's
 *        draft fills the cover marked
 *   as19 every drafting-job row the page says is the copywriter's
 *   as20 Publishing says the drafts waiting as information, and every gate stands as it did without them
 *   as52 the message and the instruction the shell hands the network are the ones the line was given to show, at every service and for
 *        every kind of request
 *   as53 the shell refuses a send whose text, category, host or model is not what was shown, or that names nothing shown
 *   as54 a change to anything a request carries takes Send away until Ask is pressed again
 *   as56 an import's part that is no stretch of the text shown is not sent
 *   as55 the line shows the whole message and the whole instruction, before Send
 *
 * A MANAGED COMPUTER (as60 to as80): the organisation's AI service or none. The person's own settings are never read or deleted, no save
 * of a service, address or model is taken, the page shows text in place of fields and one line where none is offered, and the sentences
 * are the designer's.
 *
 * Node only, no window, no network, nothing starts Studio. Exit 0 when every check holds, 1 otherwise.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath, pathToFileURL } from "node:url";
import { loadPage, publishWindow } from "./page-stand-in.mjs";
import { copyPlants, pageLine } from "./plant-copy.mjs";
import { uiCode, UI_TABLE } from "./ui-code.mjs";
import { dropScratch } from "./scratch.mjs";
import { aiShellSection, MAIN_TEXT } from "./ai-shell-section.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
/* The string table's pairs (ui/lang.js, its PL block): a settled sentence is found by its key, whole or by its opening words,
   and its Polish read beside it, so a change of wording needs no second copy here. */
const LANG_PAIRS = (() => {
  const t = fs.readFileSync(path.join(ROOT, "ui", "lang.js"), "utf8"), a = t.indexOf("const PL = {"), b = t.indexOf("const PL_FEW = {");
  return new Map([...t.slice(a, b).matchAll(/^ {4}("(?:[^"\\\n]|\\.)*"):\s*\n?\s*("(?:[^"\\]|\\.)*")/gm)].map((m) => [JSON.parse(m[1]), JSON.parse(m[2])]));
})();
const tableSaid = (start) => {
  const k = LANG_PAIRS.has(start) ? [start] : [...LANG_PAIRS.keys()].filter((x) => x.startsWith(start));
  if (k.length !== 1) throw new Error("tests/ai-surfaces.mjs: " + k.length + " keys of the table open with " + JSON.stringify(start));
  return { en: k[0], pl: LANG_PAIRS.get(k[0]) };
};
const tablePair = (start) => { const t = tableSaid(start); return [t.en, t.pl]; };
let failed = 0, asserted = 0;
function check(cond, line) {
  asserted++;
  if (cond) process.stdout.write("  ok   " + line + "\n");
  else { failed++; process.stderr.write("  FAIL " + line + "\n"); }
}
/* Each check's code runs in a block of its own, so one that throws on an older tree (a channel or a function not there yet)
   is that one check red and the rest still read. */
let blocks = 0;
async function block(fn) {
  blocks++;
  try { await fn(); } catch (e) { check(false, "block " + blocks + " threw before its check: " + String(e && e.message || e).slice(0, 200)); }
}
const textOf = (html) => String(html || "").replace(/<[^>]*>/g, " ").replace(/&#39;/g, "'").replace(/&quot;/g, '"')
  .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
const tick = () => new Promise((r) => setTimeout(r, 0));

/* The shell's list of services as studio:ai-settings answers it (src/customer-ai.mjs PROVIDERS, read through the answer). */
const PROVIDERS = [{ id: "openai", endpoint: "https://published.example.test/v1/" }, { id: "anthropic", endpoint: "https://other.example.test/v1/" },
  { id: "google", endpoint: "https://third.example.test/v1/" }, { id: "azure", endpoint: "" }, { id: "compatible", endpoint: "" }];
const NONE_SET = { error: null, provider: "", endpoint: "", address: "", model: "", hasKey: false,
  managed: { provider: false, endpoint: false, model: false, key: false }, sealable: true, ready: false, said: [], providers: PROVIDERS };
const SET = Object.assign({}, NONE_SET, { provider: "openai", address: "https://published.example.test/v1/", model: "m-1", hasKey: true, ready: true });

function settingsPage(answer, api, lang) {
  const saved = [], tests = [];
  const stand = Object.assign({
    aiSettings: async () => answer,
    aiSave: async (...a) => { saved.push(a); return Object.assign({}, answer, { provider: a[0], endpoint: a[1], model: a[2] }); },
    aiTest: async () => { tests.push(1); return { error: null, ok: true, ms: 12 }; },
  }, api || {});
  const P = loadPage({ api: stand, uiLang: lang || "en" });
  const S = P.page.__get("S");
  S.ai = answer; S.screen = "projects";
  const html = () => P.page.__get("sxAiRows")().join("");
  return { P, S, html, saved, tests, rows: () => P.page.__get("sxAiRows")() };
}
const changeOf = (P) => P.doc.heard.filter((h) => h.type === "change").map((h) => h.fn);
const input = (attr, value) => ({ value, getAttribute: (k) => (k === "data-ai-f" ? attr : null), closest: () => null });

/* ---- as1 to as3, the card ----------------------------------------------------------------------------------------- */
await block(async () => {
  const { P, html } = settingsPage(NONE_SET);
  const h = html(), t = textOf(h);
  const sections = P.page.__get("SX_SECTIONS").filter((x) => x.rows().length > 0).map((x) => x.id);
  const options = Array.from(h.matchAll(/<option value="([^"]*)"/g), (m) => m[1]);
  check(sections.indexOf("ai") >= 0 && t.includes(tableSaid("No AI service is set.").en)
    && options.join(",") === ",openai,anthropic,google,azure,compatible" && /<option value="" selected>None</.test(h)
    && !/data-ai-f=/.test(h),
  "as1 no service set: the section is listed (" + sections.join(", ") + "), says no service is set, offers None and "
    + options.filter(Boolean).length + " services, and draws no field");
});
await block(async () => {
  const { html } = settingsPage(SET);
  const h = html(), t = textOf(h);
  const key = (h.match(/<input[^>]*data-ai-f="key"[^>]*>/) || [""])[0];
  check(/Left empty, the service's own address is used: https:\/\/published\.example\.test\/v1\//.test(t)
    && /type="password"/.test(key) && /value=""/.test(key) && key.includes(tableSaid("Key saved.").en)
    && /What a job sends goes to <span class="mono">published\.example\.test<\/span> and nowhere else\./.test(h)
    && !/Set by the organisation/.test(t),
  "as2 a service set: the address's hint names the shell's address, the key is a password field drawn empty with the kept"
    + " line, and the jobs' host is named in monospace");
  const az = textOf(settingsPage(Object.assign({}, SET, { provider: "azure", address: "", hasKey: false })).html());
  check(/Needed for this service: the full https address the organisation gives for it\./.test(az) && !/nowhere else/.test(az),
    "as2b a service with no address of its own asks for one, and with none given names no host");
});
await block(async () => {
  const managed = Object.assign({}, SET, { managed: { provider: true, endpoint: false, model: true, key: true } });
  const h = settingsPage(managed).html();
  const disabled = Array.from(h.matchAll(/<(select|input)[^>]*?(data-act="ai-provider"|data-ai-f="(\w+)")[^>]*>/g))
    .filter((m) => / disabled/.test(m[0])).map((m) => m[3] || "provider");
  check(disabled.join(",") === "provider,model,key" && (textOf(h).match(/Set by the organisation(?! in Group Policy)/g) || []).length === 3
    && textOf(h).includes(tableSaid("The organisation's Etiuda administrator can change this.").en),
  "as3 the fields the organisation set are disabled (" + disabled.join(", ") + ") and marked, with the line saying who can change them");
});

/* ---- as4 and as5, what the presses send --------------------------------------------------------------------------- */
await block(async () => {
  const { P, S, saved } = settingsPage(SET);
  const fire = changeOf(P);
  const keyField = input("key", "sk-typed-once");
  fire.forEach((fn) => fn({ target: keyField }));
  await tick(); await tick();
  const afterKey = saved.slice();
  S.ai = SET;
  fire.forEach((fn) => fn({ target: input("endpoint", "https://gateway.example.test/v1/") }));
  await tick(); await tick();
  S.ai = Object.assign({}, SET, { provider: "compatible", endpoint: "https://gateway.example.test/v1/" });
  const ACTS = P.page.__get("ACTS");
  await ACTS["ai-provider"]({ value: "anthropic", getAttribute: () => null });
  check(afterKey.length === 1 && afterKey[0][3] === "sk-typed-once" && afterKey[0][4] === false && keyField.value === ""
    && saved.length === 3 && saved[1].join("|") === "openai|https://gateway.example.test/v1/|m-1||false"
    && saved[2].join("|") === "anthropic||m-1||false",
  "as4 the key is sent once and its field emptied; an address is sent with the key \"\"; a service chosen starts from no"
    + " address: " + JSON.stringify(saved.map((a) => a.map((x, i) => (i === 3 && x ? "<key>" : x)))));
});
await block(async () => {
  let answer = { error: null, ok: true, ms: 12 };
  const { P, S, html } = settingsPage(SET, { aiTest: async () => answer });
  const ACTS = P.page.__get("ACTS");
  const going = ACTS["ai-test"]();
  const during = textOf(html());
  await going;
  const ok = html();
  answer = { error: "The AI service did not accept the key it was given, status 401. The key is checked from the Menu, under Settings, then AI service.",
    said: { frame: "The AI service did not accept the key it was given, status {STATUS}. The key is checked from the Menu, under Settings, then AI service.", vars: { STATUS: "401" } } };
  await ACTS["ai-test"]();
  const no = textOf(html());
  check(/Testing…/.test(during) && /Connected: <span class="mono">published\.example\.test<\/span> answered, model <span class="mono">m-1<\/span>\./.test(ok)
    && /did not accept the key it was given, status 401/.test(no) && S.aiTest.state === "fail",
  "as5 the test says Testing…, then the host and model that answered, or the refusal's own sentence");
});

/* ---- as6, the copywriter's words ---------------------------------------------------------------------------------- */
/* [the English, the Polish], Stage 3 of her brief, in her order; the vendors' names are their own and not rows. */
const STAGE3 = [
  ["AI service", "Usługa AI"],
  tablePair("Studio can use an AI service chosen by the organisation"),
  tablePair("No AI service is set."),
  ["Service", "Usługa"], ["None", "Brak"], ["Another OpenAI-compatible service", "Usługa zgodna z OpenAI"],
  ["Address", "Adres"],
  ["Left empty, the service's own address is used: {URL}", "Puste pole oznacza własny adres usługi: {URL}"],
  ["Needed for this service: the full https address the organisation gives for it.", "Wymagany dla tej usługi: pełny adres https, który podaje dla niej organizacja."],
  ["Model", "Model"], ["The model's name exactly as the service lists it.", "Nazwa modelu dokładnie taka, jak podaje ją usługa."],
  ["Key", "Klucz"],
  tablePair("Stored on this computer, encrypted for this Windows account"),
  tablePair("Key saved."),
  ["Test the connection", "Sprawdź połączenie"],
  ["Asks the model for a one-word answer. No catalog text is sent.", "Prosi model o odpowiedź jednym słowem. Żaden tekst z katalogu nie jest wysyłany."],
  ["Testing…", "Sprawdzanie…"],
  ["Connected: {HOST} answered, model {MODEL}.", "Połączono: {HOST} odpowiada, model {MODEL}."],
  ["What a job sends goes to {HOST} and nowhere else.", "To, co wysyła zadanie, trafia do {HOST} i nigdzie indziej."],
  ["Set by the organisation", "Ustawione przez organizację"],
  tablePair("The organisation's Etiuda administrator can change this."),
];
const box = {};
box.window = box;
vm.createContext(box);
vm.runInContext(fs.readFileSync(path.join(ROOT, "ui", "lang.js"), "utf8"), box, { filename: "lang.js" });
box.STUDIO_T.force("pl");
const TABLE = new Set(box.STUDIO_T.table().plain);
const APP = uiCode(ROOT, { except: [UI_TABLE] }).replace(/"\s*\+\s*"/g, "");
const rowsOff = (rows) => rows.filter(([en, pl]) => !(TABLE.has(en) && box.STUDIO_T.T(en) === pl && APP.indexOf(JSON.stringify(en)) >= 0)).map((r) => r[0]);
await block(async () => {
  const off = rowsOff(STAGE3);
  check(off.length === 0, "as6 the " + STAGE3.length + " rows of Stage 3 are the copywriter's, English and Polish" + (off.length ? "; OFF: " + JSON.stringify(off) : ""));
});

/* ---- as22 to as24, the sentences made true (the copywriter's lines for "Reset
   defaults and Clear local memory keep the AI service and its key") ------------------------------------------------------ */
await block(async () => {
  const policy = settingsPage(Object.assign({}, SET, { managed: { provider: false, endpoint: false, model: false, key: true } })).html();
  const own = settingsPage(SET).html(), none = settingsPage(Object.assign({}, SET, { hasKey: false })).html();
  const row = (h) => textOf(h.slice(h.indexOf('data-ai-f="endpoint"'), h.indexOf('data-act="ai-test"')));
  check(/Set by the organisation in Group Policy, where every user of this computer can read it\./.test(row(policy))
    && !row(policy).includes(tableSaid("Stored on this computer, encrypted").en) && !/data-act="ai-forget"/.test(policy)
    && row(own).includes(tableSaid("Stored on this computer, encrypted").en) && /data-act="ai-forget"[^>]*>Forget the key</.test(own)
    && !/data-act="ai-forget"/.test(none),
  "as22 a key Group Policy set says it is set there and readable by every user of the computer, never that it is encrypted, and offers"
    + " no Forget the key; a key kept here is the encrypted one, with Forget the key; with none kept the button is not drawn");
});
await block(async () => {
  const { P, saved } = settingsPage(SET);
  const said = [];
  P.page.__set("sayOnly", (t) => { said.push(t); });
  await P.page.__get("ACTS")["ai-forget"]();
  const managed = settingsPage(Object.assign({}, SET, { managed: { provider: false, endpoint: false, model: false, key: true } }));
  await managed.P.page.__get("ACTS")["ai-forget"]();
  check(saved.length === 1 && saved[0].join("|") === "openai||m-1||true" && said.join() === "Key forgotten" && managed.saved.length === 0,
  "as23 Forget the key sends studio:ai-save with forget and no key, the service, address and model as they stand, and says Key"
    + " forgotten; with a policy key it sends nothing: " + JSON.stringify(saved) + " " + JSON.stringify(said));
});
/* ---- as81, the key on a shared computer ---------------------------------------------------------------------------- */
await block(async () => {
  const LINE = ["A key entered here serves everyone who uses Studio on this computer under this Windows account.",
    "Klucz wpisany tutaj służy wszystkim, którzy korzystają ze Studia na tym komputerze i\u00a0na tym koncie Windows."];
  const org = (more, key) => Object.assign({}, SET, { org: true, offered: true, managed: { provider: true, endpoint: true, model: true, key: !!key } }, more);
  const drawn = (answer, policy) => { const page = settingsPage(answer); page.S.lic = { policy }; return textOf(page.html()).includes(LINE[0]); };
  const shared = { any: true, managed: true, shared: true }, own = { any: true, managed: true, shared: false };
  const got = [drawn(org({}), shared), drawn(org({ hasKey: false }), shared), drawn(org({}), own), drawn(org({}), undefined), drawn(org({}, true), shared)];
  check(got.join() === "true,true,false,false,false" && rowsOff([LINE]).length === 0,
    "as81 on a computer set as shared, the key a person enters is said to serve everyone who uses Studio there under this Windows account;"
    + " nothing elsewhere, and nothing where the organisation gives the key: " + JSON.stringify(got));
});
const KEPT_LINES = [
  tablePair("Restores every setting to its default and clears"),
  ["Forget the key", "Usuń klucz"],
  tablePair("Removes the AI service's key"),
  ["Key forgotten", "Usunięto klucz"],
  ["Set by the organisation in Group Policy, where every user of this computer can read it.", "Ustawiony przez organizację w zasadach grupy, gdzie może go odczytać każdy użytkownik tego komputera."],
];
await block(async () => {
  const off = rowsOff(KEPT_LINES);
  const s = settingsPage(SET);
  await s.P.page.ACTS.settings();
  await s.P.page.ACTS["sx-sec"]({ getAttribute: () => "data" });
  const dataHtml = textOf(s.P.node("#main").innerHTML);
  check(off.length === 0 && dataHtml.indexOf(KEPT_LINES[0][0]) >= 0,
  "as24 Reset defaults says what it puts back and clears, in the table's words, and the"
    + " key's rows are in English and Polish" + (off.length ? "; OFF: " + JSON.stringify(off) : ""));
});

/* as38, the key fix's answer: an address moved with no new key forgets the key kept, says so, and the card says so. */
await block(async () => {
  const { P, S, html } = settingsPage(SET, { aiSave: async (...a) => Object.assign({}, SET, { endpoint: a[1], hasKey: false, keyDropped: true }) });
  P.page.__get("S").screen = "projects";
  const before = html();
  await P.page.__get("aiSave")({ endpoint: "https://gateway-b.example.test/v1/" }, "");
  const after = html();
  await P.page.__get("aiSave")({ endpoint: "https://gateway-b.example.test/v1/" }, "");
  S.ai = SET;
  const dropped = tablePair("The saved key belonged to the previous service or address");
  check(!/data-ai-dropped/.test(before) && textOf(after).includes(dropped[0]) && rowsOff([dropped]).length === 0,
  "as38 the card says, in the copywriter's words, that the key saved for the address before was removed, when the save answers keyDropped");
});
/* ==== STAGE 4, THE DRAFTING JOBS ====================================================================================
   The shell's AI section is run as it stands in shell/main.js (tests/ai-shell-section.mjs), over a project in scratch and a door
   that records every request and answers as the check asks. Nothing reaches a network. */
const Studio = await import(pathToFileURL(path.join(ROOT, "src", "studio.mjs")).href);
const SCRATCH = fs.mkdtempSync(path.join(os.tmpdir(), "etiuda-studio-ai-surfaces-"));
const CHOSEN = { file: "" };
const shellSection = (policyFn, mainOverride) => aiShellSection({ root, scratch: SCRATCH, chosen: CHOSEN, Studio, policyFn, mainOverride });
const chat = (content) => ({ status: 200, bytes: Buffer.from(JSON.stringify({ choices: [{ index: 0, message: { role: "assistant", content }, finish_reason: "stop" }] })) });
const call = (sh, channel, ...a) => sh.handlers[channel]({}, ...a);
/** Send as the page makes it: the line asked for first, its stamp passed with the same words. */
async function press(sh, ...a) {
  const l = await call(sh, "studio:ai-job-line", ...a);
  return call(sh, "studio:ai-job-send", ...a, (l.line && l.line.stamp) || "");
}
const readDraft = (dir) => fs.readFileSync(path.join(dir, "draft.json"), "utf8");
const cardIn = (dir, id) => JSON.parse(readDraft(dir)).cards.find((c) => c.id === id);

/* One catalog in English and Polish: the category Returns with three cards written in both, one written in English alone
   (the one a job asks the Polish for), a card in another category, and two intents. */
const root = fs.mkdtempSync(path.join(SCRATCH, "root-"));
const made = await Studio.newProject(root, "Surfaces", "en");
const dir = made.dir;
const returns = (await Studio.addTag(dir, "shelf", { en: "Returns", pl: "Zwroty" })).tag.id;
const other = (await Studio.addTag(dir, "shelf", { en: "Billing", pl: "Płatności" })).tag.id;
const refundIntent = (await Studio.addTag(dir, "request", { en: "Asks for a refund", pl: "Prosi o zwrot" })).tag.id;
await Studio.addTag(dir, "request", { en: "Asks where the parcel is", pl: "Pyta o paczkę" });
const both = [];
for (const [en, pl] of [["We have sent the return label.", "Wysłaliśmy etykietę zwrotną."], ["Your refund is on its way.", "Zwrot jest w drodze."],
  ["The parcel came back to us.", "Paczka wróciła do nas."]]) {
  const c = (await Studio.addCard(dir, returns, "Title " + both.length, en)).card;
  await Studio.saveCard(dir, c.id, { title: { pl: "Tytuł " + both.length }, body: { pl } });
  both.push(c.id);
}
const lone = (await Studio.addCard(dir, returns, "Late refund", "We refund within five days of the parcel reaching us.")).card.id;
await Studio.addCard(dir, other, "Invoice", "Your invoice is attached.");
const LONE_TEXT = "Late refund\n\nWe refund within five days of the parcel reaching us.";

const sh = shellSection();
await call(sh, "studio:ai-save", "compatible", "https://gateway.example.test/llm/v1/", "m-7", "k-secret-77", false);
await block(async () => {
  /* as38b: a move with no key answers keyDropped and keeps none; a save that moves nothing, or with no key kept, says nothing */
  const moved = await call(sh, "studio:ai-save", "compatible", "https://gateway-b.example.test/llm/v1/", "m-7", "", false);
  const again = await call(sh, "studio:ai-save", "compatible", "https://gateway.example.test/llm/v1/", "m-7", "", false);
  const back = await call(sh, "studio:ai-save", "compatible", "https://gateway.example.test/llm/v1/", "m-7", "k-secret-77", false);
  const still = await call(sh, "studio:ai-save", "compatible", "https://gateway.example.test/llm/v1/", "m-7", "", false);
  check(moved.keyDropped === true && moved.hasKey === false && !again.keyDropped && back.hasKey === true && !still.keyDropped && still.hasKey === true,
  "as38b an address moved with no new key answers keyDropped and keeps no key; with no key kept, or nothing moved, the answer says nothing of it");
});
await block(async () => {
  const before = readDraft(dir);
  const r = await call(sh, "studio:ai-job-line", dir, "language", lone, "pl", "", "");
  check(!r.error && r.line && r.line.host === "gateway.example.test" && r.line.model === "m-7" && r.line.chars === LONE_TEXT.length
    && r.line.examples === 3 && r.line.refusal === null && sh.sent.length === 0 && readDraft(dir) === before,
  "as7 the line before a send names the host, the model, the card's " + (r.line && r.line.chars) + " characters and "
    + (r.line && r.line.examples) + " cards written in Polish, and sends nothing (" + sh.sent.length + " request(s)) and writes nothing");
});
let langDraft = null;
await block(async () => {
  const before = readDraft(dir);
  sh.answer(() => chat('```json\n{"title": "Spóźniony zwrot", "body": "Zwracamy pieniądze w ciągu pięciu dni od otrzymania paczki."}\n```'));
  const r = await press(sh, dir, "language", lone, "pl", "", "");
  const req = sh.sent[0] || { body: "{}" }, doc = JSON.parse(req.body), user = (doc.messages || [])[1] || {}, system = (doc.messages || [])[0] || {};
  const examples = both.map((id) => { const c = cardIn(dir, id); return c.title.pl + "\n\n" + c.body.pl; });
  langDraft = r.draft;
  check(!r.error && r.draft && r.draft.card === lone && r.draft.lang === "pl" && r.draft.fields.body.pl.startsWith("Zwracamy")
    && sh.sent.length === 1 && req.to === "https://gateway.example.test/llm/v1/chat/completions"
    && String(user.content).indexOf(LONE_TEXT) >= 0 && examples.every((x) => String(user.content).indexOf(x) >= 0)
    && /in Polski/.test(system.content) && /JSON/.test(system.content)
    && readDraft(dir) === before && Studio.modelDrafts && fs.existsSync(path.join(dir, "model-drafts.json")) && !cardIn(dir, lone).body.pl,
  "as8 Send asks once, at the configured address, with the card and the three Polish cards the line counted, for the card's"
    + " text in Polish as JSON; the answer is kept as a draft beside the catalog and the card is untouched");
});
await block(async () => {
  const before = readDraft(dir), drafts = fs.readFileSync(path.join(dir, "model-drafts.json"), "utf8");
  const tries = [
    ["key", () => ({ status: 401, bytes: Buffer.from('{"error":{"message":"bad key"}}') })],
    ["unreached", () => { throw new Error("net::ERR_NAME_NOT_RESOLVED"); }],
    ["late", () => { throw new Error("the AI service did not answer within 180 seconds"); }],
    ["busy", () => ({ status: 429, bytes: Buffer.from("{}") })],
    ["failed", () => ({ status: 500, bytes: Buffer.from('{"error":{"message":"down"}}') })],
    ["unusable", () => chat("Sure! Here is the card in Polish: Zwracamy pieniądze.")],
    ["unusable", () => chat('{"title": "Bez treści", "body": ""}')],
  ];
  const got = [];
  for (const [want, fn] of tries) {
    sh.answer(fn);
    const r = await press(sh, dir, "language", lone, "pl", "", "");
    got.push(want + "=" + (r.failed ? r.failed.why : r.draft ? "DRAFT" : "?"));
  }
  check(got.every((g) => g.split("=")[0] === g.split("=")[1]) && readDraft(dir) === before
    && fs.readFileSync(path.join(dir, "model-drafts.json"), "utf8") === drafts,
  "as9 a failure keeps nothing and leaves the card as it was, and says which line it is: " + got.join(", "));
});
await block(async () => {
  /* both[0] has its Polish already, so the line refuses it; a card asked for afresh above was refused before any request */
  const n = sh.sent.length;
  const written = await call(sh, "studio:ai-job-line", dir, "language", both[0], "pl", "", "");
  const notHere = await call(sh, "studio:ai-job-send", dir, "import", path.join(dir, "draft.json"), "", "", "");
  const test = await call(sh, "studio:ai-job-send", dir, "test", "", "", "", "");
  await call(sh, "studio:ai-save", "", "", "m-7", "", false);
  const unsetLine = await call(sh, "studio:ai-job-line", dir, "language", lone, "pl", "", "");
  const unsetSend = await call(sh, "studio:ai-job-send", dir, "language", lone, "pl", "", "");
  await call(sh, "studio:ai-save", "compatible", "https://gateway.example.test/llm/v1/", "m-7", "", false);
  check(written.line === null && written.refused === "written" && notHere.failed && notHere.failed.refused === "file"
    && test.failed && unsetLine.line && unsetLine.line.refusal && /No AI service is set up yet/.test(unsetLine.line.refusal.message)
    && unsetSend.failed && unsetSend.failed.why === "unset" && unsetSend.failed.sent === false && sh.sent.length === n,
  "as10 nothing is sent for a card already written in that language, for an import of a file the person did not choose, for the test,"
    + " or with no service set, where the line says so: " + (sh.sent.length - n) + " request(s)");
});
await block(async () => {
  /* the configuration's key was kept when the address was saved again with no new key: the job still reaches it */
  /* as the page sends it: the title as the model wrote it, the body as the lead edited it */
  const r = await call(sh, "studio:ai-draft-accept", dir, langDraft.id, ["pl"], [langDraft.fields.title.pl], ["Zwracamy pieniądze w ciągu pięciu dni."], "", []);
  const card = cardIn(dir, lone), log = JSON.parse(fs.readFileSync(path.join(dir, "review-log.json"), "utf8"));
  const entry = log.reviews[log.reviews.length - 1] || {};
  check(!r.error && card.body.pl === "Zwracamy pieniądze w ciągu pięciu dni." && card.title.pl === "Spóźniony zwrot"
    && /^Drafted by the model m-7 at compatible/.test(entry.from) && entry.note === "edited before accepting"
    && entry.accepted.join() === entry.applied.join() && entry.accepted.indexOf("card:" + lone + ":body.pl") >= 0
    && r.drafts.length === 0 && !fs.existsSync(path.join(dir, "model-drafts.json")),
  "as11 Accept writes the lead's edit of the draft into the card, its title where the card had none, and records who accepted"
    + " what the model drafted, edited (" + entry.note + ", " + entry.accepted.join(" ") + "); the draft is gone");
});
let sitDraft = null;
await block(async () => {
  sh.answer(() => chat("x"));
  const before = readDraft(dir);
  const r0 = await call(sh, "studio:ai-job-line", dir, "situation", "", "", "A parcel was returned damaged. We refund in full.", returns);
  sh.answer(() => chat(JSON.stringify({ title: { en: "Damaged return", pl: "Uszkodzony zwrot" },
    body: { en: "We are sorry. We refund in full.", pl: "Przepraszamy. Zwracamy całą kwotę." }, category: "returns", intents: ["Asks for a refund", "Nobody's intent"] })));
  const n = sh.sent.length;
  const r = await press(sh, dir, "situation", "", "", "A parcel was returned damaged. We refund in full.", returns);
  const user = JSON.parse(sh.sent[n].body).messages[1].content;
  sitDraft = r.draft;
  check(!r0.error && r0.line.examples === 4 && r0.line.category === "Returns" && r0.line.chars === 49 && sh.sent.length === n + 1
    && /Categories: Returns; Billing/.test(user) && /Scenarios: Asks for a refund; Asks where the parcel is/.test(user)
    && user.indexOf("Invoice") < 0 && r.draft && r.draft.fields.shelf === returns && r.draft.fields.requests.join() === refundIntent
    && readDraft(dir) === before,
  "as12 a situation's line counts the description and the four cards of Returns; Send sends those and the names of the"
    + " categories and intents, no card of another category; the draft takes Returns by name and the one intent the catalog has");
});
await block(async () => {
  const before = readDraft(dir);
  const extra = (await press(sh, dir, "language", lone, "pl", "", "")).draft;
  const gone = await call(sh, "studio:ai-draft-discard", dir, extra ? extra.id : "none");
  const f = sitDraft.fields;
  const r = await call(sh, "studio:ai-draft-accept", dir, sitDraft.id, ["en", "pl"], [f.title.en, f.title.pl], [f.body.en, f.body.pl], f.shelf, f.requests);
  const doc = JSON.parse(readDraft(dir)), made = doc.cards.find((c) => c.id === r.made) || {};
  const entry = JSON.parse(fs.readFileSync(path.join(dir, "review-log.json"), "utf8")).reviews.pop();
  check(extra === null && gone.discarded === false && before === before
    && made.title && made.title.en === "Damaged return" && made.title.pl === "Uszkodzony zwrot" && made.body.pl === "Przepraszamy. Zwracamy całą kwotę."
    && made.shelf === returns && (made.requests || []).join() === refundIntent && entry.accepted.join() === "card+:" + r.made && entry.note === "not edited",
  "as13 a card already written in Polish asks nothing; Discard of nothing waiting changes nothing; Accept of the situation's"
    + " draft makes the card, both languages, Returns and its intent, recorded as accepted unedited");
});
await block(async () => {
  sh.answer(() => chat('{"title": "Inny", "body": "Inna treść."}'));
  const lone2 = (await Studio.addCard(dir, returns, "Lost parcel", "We look for it with the carrier.")).card.id;
  const before = readDraft(dir);
  const d = (await press(sh, dir, "language", lone2, "pl", "", "")).draft;
  const gone = await call(sh, "studio:ai-draft-discard", dir, d.id);
  check(gone.discarded === true && gone.drafts.length === 0 && readDraft(dir) === before && !cardIn(dir, lone2).body.pl,
    "as14 Discard takes the draft away and leaves the card as it was, its Polish still empty");
});
/* as27, finding 4: a connection that breaks may break after the text went, so it is not "could not reach". */
await block(async () => {
  const lone3 = (await Studio.addCard(dir, returns, "Wrong size", "We swap the size.")).card.id;
  const got = {};
  for (const [name, word] of [["reset", "net::ERR_CONNECTION_RESET"], ["refused", "net::ERR_CONNECTION_REFUSED"], ["dns", "net::ERR_NAME_NOT_RESOLVED"]]) {
    sh.answer(() => { throw new Error(word); });
    got[name] = (await press(sh, dir, "language", lone3, "pl", "", "")).failed || {};
  }
  check(got.reset.why === "dropped" && got.reset.sent === true && got.reset.said === null && /ERR_CONNECTION_RESET/.test(got.reset.code)
    && got.refused.why === "unreached" && got.refused.sent === false && got.dns.why === "unreached" && got.dns.sent === false,
  "as27 a connection reset is a drop, the text perhaps sent (" + got.reset.why + ", sent " + got.reset.sent + "), and only a name not"
    + " found or a connection refused is not reached (" + got.refused.why + ", " + got.dns.why + ", sent " + got.dns.sent + ")");
});
/* ==== JOB 1, BRINGING IN OLD REPLIES ================================================= (board 992)=================================
   The import's line and Send through the AI section as it stands, src/import-text.mjs's importText behind Send, the answer
   the door gives in the import's own JSON. */
const PASTED = "We have sent you the return label.\r\n\r\nYour refund is on its way to your card.";
const SETTLED = PASTED.replace(/\r\n/g, "\n");
const IMPORT_ANSWER = JSON.stringify({ cards: [
  { title: { en: "Return label" }, category: "returns", categoryLabel: { en: "Returns" }, intents: ["Asks for a refund"],
    bodies: [{ lang: "en", spans: [{ text: "We have sent you the return label." }] }] },
  { title: { en: "Refund on its way" }, category: "returns", categoryLabel: { en: "Returns" }, intents: [],
    bodies: [{ lang: "en", spans: [{ text: "Your refund is on its way to your card." }] }] }] });
const inboxNames = () => { try { return fs.readdirSync(path.join(dir, "inbox")).sort(); } catch { return []; } };
let imported = null;
await block(async () => {
  sh.answer(() => chat(IMPORT_ANSWER));
  const n = sh.sent.length, before = readDraft(dir), was = inboxNames();
  const line = await call(sh, "studio:ai-job-line", dir, "import", "", "", PASTED, "");
  const quiet = sh.sent.length === n && inboxNames().join() === was.join();
  const r = await press(sh, dir, "import", "", "", PASTED, "");
  const req = sh.sent[n] || { body: "{}", to: "" }, doc = JSON.parse(req.body), msgs = doc.messages || [];
  const wrote = inboxNames().filter((x) => was.indexOf(x) < 0);
  const report = r.proposal ? JSON.parse(fs.readFileSync(r.proposal.file.replace(/\.ec$/, ".lint.json"), "utf8")) : {};
  const listed = ((await Studio.listProposals(dir)).proposals || []).find((p) => r.proposal && p.file === r.proposal.file) || {};
  imported = r.proposal;
  check(!line.error && line.line && line.line.chars === SETTLED.length && line.line.file === "" && line.line.host === "gateway.example.test" && quiet
    && !r.error && r.proposal && r.proposal.name === "model-import.ec" && r.proposal.cards === 2 && wrote.join() === "model-import.ec,model-import.lint.json"
    && sh.sent.length === n + 1 && req.to === "https://gateway.example.test/llm/v1/chat/completions"
    && String((msgs[1] || {}).content).indexOf(SETTLED) >= 0 && /Returns/.test(String((msgs[0] || {}).content)) && /Asks for a refund/.test(String((msgs[0] || {}).content))
    && report.model && report.model.model === "m-7" && report.model.service === "compatible" && listed.ok === true && listed.model && listed.model.model === "m-7"
    && readDraft(dir) === before,
  "as30 the import's line counts the pasted text (" + (line.line && line.line.chars) + " characters, its line endings settled) and sends nothing;"
    + " Send asks the configured address once with that text and the categories and intents, and the proposal (" + (r.proposal && r.proposal.cards)
    + " cards) waits in the inbox with its report, which names the service and model, and the queue lists it as the model's; the catalog untouched");
});
await block(async () => {
  const n = sh.sent.length;
  const txt = path.join(SCRATCH, "replies.txt"), book = path.join(SCRATCH, "replies.xlsx");
  fs.writeFileSync(txt, SETTLED, "utf8");
  fs.writeFileSync(book, Buffer.concat([Buffer.from([0x50, 0x4b, 0x03, 0x04]), Buffer.alloc(40)]));
  CHOSEN.file = "";
  const unchosen = await call(sh, "studio:ai-job-line", dir, "import", txt, "", "", "");
  CHOSEN.file = txt;
  const chosenLine = await call(sh, "studio:ai-job-line", dir, "import", txt, "", "", "");
  CHOSEN.file = book;
  const bookLine = await call(sh, "studio:ai-job-line", dir, "import", book, "", "", "");
  const blank = await call(sh, "studio:ai-job-line", dir, "import", "", "", "  \n ", "");
  CHOSEN.file = "";
  check(unchosen.line === null && unchosen.refused === "file" && chosenLine.line && chosenLine.line.file === "replies.txt" && chosenLine.line.chars === SETTLED.length
    && bookLine.line === null && bookLine.refused === "file" && blank.line === null && blank.refused === "empty" && sh.sent.length === n,
  "as31 a file is read only where the person chose it, by its name and its text's characters; a workbook is not text and an empty"
    + " box is nothing, each refused with nothing sent (" + (sh.sent.length - n) + " request(s))");
});
await block(async () => {
  const was = inboxNames(), n = sh.sent.length;
  sh.answer(() => ({ status: 401, bytes: Buffer.from('{"error":{"message":"bad key"}}') }));
  const key = await press(sh, dir, "import", "", "", PASTED, "");
  sh.answer(() => chat("I could not find any replies in this."));
  const prose = await press(sh, dir, "import", "", "", PASTED, "");
  const unchanged = inboxNames().join() === was.join();
  sh.answer(() => chat(IMPORT_ANSWER));
  const late = await press(sh, dir, "import", "", "", PASTED, "");
  const took = await call(sh, "studio:ai-draft-discard", dir, "import:" + late.proposal.name);
  const notOurs = await call(sh, "studio:ai-draft-discard", dir, "import:../draft.json");
  check(key.failed && key.failed.why === "key" && key.failed.sent === true && prose.failed && prose.failed.why === "unusable" && prose.failed.sent === true
    && unchanged && late.proposal && late.proposal.name === "model-import-2.ec" && took.discarded === true && notOurs.discarded === false
    && inboxNames().join() === was.join() && fs.existsSync(path.join(dir, "draft.json")),
  "as32 a refused key and an answer that is not the import's keep nothing and say their lines (" + (key.failed && key.failed.why) + ", "
    + (prose.failed && prose.failed.why) + "); a proposal that came back after Cancel is taken out of the inbox, and only a model import's");
});
/* as25, finding 6: a situation's draft accepted in two languages with an intent is ONE change, so one Undo takes it away. */
await block(async () => {
  const changes = () => { try { return JSON.parse(fs.readFileSync(path.join(dir, "changes.json"), "utf8")).list; } catch { return []; } };
  sh.answer(() => chat(JSON.stringify({ title: { en: "Broken item", pl: "Uszkodzony towar" }, body: { en: "We replace it.", pl: "Wymieniamy go." },
    category: "Returns", intents: ["Asks for a refund"] })));
  const d = (await press(sh, dir, "situation", "", "", "An item arrived broken. We replace it.", returns)).draft;
  const before = changes().length, f = d.fields;
  const r = await call(sh, "studio:ai-draft-accept", dir, d.id, ["en", "pl"], [f.title.en, f.title.pl], [f.body.en, f.body.pl], f.shelf, f.requests);
  const after = changes(), last = after[after.length - 1] || { cards: [] }, born = (last.cards[0] || {}).now || {};
  const undone = last.n != null ? await Studio.undoChange(dir, last.n) : null;
  check(!r.error && after.length === before + 1 && last.cards.length === 1 && last.cards[0].was === null
    && born.title && born.title.pl === "Uszkodzony towar" && born.body && born.body.pl === "Wymieniamy go." && (born.requests || []).join() === refundIntent
    && undone && !undone.error && !JSON.parse(readDraft(dir)).cards.some((c) => c.id === r.made),
  "as25 a situation's draft accepted in English and Polish with an intent is one change (" + (after.length - before) + "), the card"
    + " born whole in it, and one Undo takes the card away");
});
/* as26, finding 7: a card with steps or alternatives is asked for nothing, and a draft asked for before it took them is
   refused at Accept, the card as it was. */
await block(async () => {
  sh.answer(() => chat('{"title": "Zgubiona", "body": "Szukamy jej."}'));
  const id = (await Studio.addCard(dir, returns, "Missing", "We look for it.")).card.id;
  const d = (await press(sh, dir, "language", id, "pl", "", "")).draft;
  await Studio.saveCard(dir, id, { replies: { shape: "steps", blocks: [{ text: { en: "We look for it." } }, { text: { en: "We tell you." } }] } });
  const before = readDraft(dir), n = sh.sent.length;
  const line = await call(sh, "studio:ai-job-line", dir, "language", id, "pl", "", "");
  const sent = await press(sh, dir, "language", id, "pl", "", "");
  const acc = await call(sh, "studio:ai-draft-accept", dir, d.id, ["pl"], [d.fields.title.pl], [d.fields.body.pl], "", []);
  check(line.line === null && line.refused === "shaped" && sent.draft === null && sh.sent.length === n
    && /steps or alternatives/.test(String(acc.error)) && readDraft(dir) === before && Studio.modelDrafts && (await Studio.modelDrafts(dir)).drafts.some((x) => x.id === d.id),
  "as26 a card with steps asks nothing (" + (sh.sent.length - n) + " request(s), refused " + line.refused + "), and the draft asked"
    + " for before it took them is refused at Accept and keeps waiting, the card as it was: " + String(acc.error).slice(0, 60));
  await call(sh, "studio:ai-draft-discard", dir, d.id);
});

/* ---- the page's side of the jobs --------------------------------------------------------------------------------- */
function cardPage(ai, api, uiLang, source) {
  const asked = [];
  const P = loadPage({ api: Object.assign({
    aiJobLine: async (...a) => { asked.push(["line"].concat(a)); return { error: null, line: { host: "gateway.example.test", model: "m-7", service: "compatible", managed: false, chars: 1240, examples: 3, category: "", refusal: null, message: "The reply, in English:\n\nLate refund", instruction: "Write it in Polish.", stamp: "s-1" } }; },
    aiJobSend: async (...a) => { asked.push(["send"].concat(a)); return { error: null, draft: null, failed: { why: "key", said: null, sent: true, host: "gateway.example.test" } }; },
  }, api || {}), uiLang: uiLang || "en", source });
  const S = P.page.__get("S");
  S.ai = ai;
  S.open = { dir: "D", draft: { langs: [{ code: "en" }, { code: "pl" }], tags: [{ id: "returns", kind: "shelf", label: { en: "Returns" } }],
    cards: [{ id: "c1", shelf: "returns", title: { en: "Late refund" }, body: { en: "We refund within five days." } },
      { id: "c2", shelf: "returns", title: { en: "Label", pl: "Etykieta" }, body: { en: "Sent.", pl: "Wysłana." } }] },
    lint: { errors: 0, warnings: 0 }, editions: [], project: {} };
  S.screen = "project"; S.section = "cards"; S.sel = "c1"; S.lang = "both";
  const editor = (id) => P.page.__get("editorHtml")(P.page.__get("cardById")(id || "c1"));
  return { P, S, asked, editor, ACTS: P.page.__get("ACTS") };
}
const P_KEY = "import||";
const btn = (job, card, lang) => ({ getAttribute: (k) => ({ "data-job": job, "data-card": card, "data-lang": lang })[k] || null });
await block(async () => {
  const off = cardPage(NONE_SET), on = cardPage(SET);
  const asks = Array.from(on.editor().matchAll(/data-act="ai-ask"[^>]*/g), (m) => m[0]);
  check(!/ai-ask|ai-job/.test(off.editor()) && asks.length === 1 && /data-job="language"/.test(asks[0]) && /data-lang="pl"/.test(asks[0])
    && !/data-act="ai-ask"/.test(on.editor("c2")) && /Draft with the organisation&#39;s model/.test(on.editor()),
  "as15 the other language's button stands in the empty Polish body alone, only while a service is set, and not on a card"
    + " written in both");
});
await block(async () => {
  const { S, asked, editor, ACTS } = cardPage(SET);
  await ACTS["ai-ask"](btn("language", "c1", "pl"));
  const line = textOf(editor()).replace(/ ([,.)])/g, "$1"), html = editor();
  await ACTS["ai-cancel"](btn("language", "c1", "pl"));
  const back = editor();
  await ACTS["ai-ask"](btn("language", "c1", "pl"));
  await ACTS["ai-send"](btn("language", "c1", "pl"));
  const failed = editor();
  S.ai = Object.assign({}, SET, { managed: { provider: true, endpoint: true, model: true, key: true } });
  const managed = textOf(editor());
  check(asked.filter((a) => a[0] === "send").length === 1 && asked[0].slice(0, 4).join("|") === "line|D|language|c1"
    && /Sends this reply \(1,?240[\s ]characters\) to gateway\.example\.test, model m-7, with 3[\s ]replies already written in that language as examples\./.test(line)
    && /<span class="mono">gateway\.example\.test<\/span>/.test(html) && /data-act="ai-send"/.test(html) && /data-act="ai-cancel"/.test(html)
    && /data-act="ai-ask"/.test(back) && !/data-act="ai-send"/.test(back)
    && /gateway\.example\.test<\/span> did not accept the key, so nothing was drafted\./.test(failed) && /data-act="ai-settings"/.test(failed)
    && managed.includes(tableSaid("The organisation's Etiuda administrator can change this.").en),
  "as16 the press shows the line with the counts, the host and the model, Send and Cancel, and sends nothing; Cancel brings the"
    + " button back; a refused key says so in the button's place with Open Settings, or who can change it where the organisation set it");
});
await block(async () => {
  const { S, editor, P } = cardPage(SET);
  S.aiDrafts = { dir: "D", drafts: [{ id: "d-1", job: "language", card: "c1", lang: "pl", service: "compatible", model: "m-7",
    fields: { title: { pl: "Spóźniony zwrot" }, body: { pl: "Zwracamy w ciągu pięciu dni." } } }] };
  const h = editor();
  const plBlock = h.slice(h.indexOf("Written by the model"));
  S.rv = { list: [], inbox: "D/inbox" }; S.section = "proposals";
  P.page.__get("paintProposalList")();
  const queue = P.node("#main").innerHTML;
  check(/Written by the model, not yet accepted/.test(h) && /data-act="ai-accept" data-draft="d-1"/.test(h) && /data-act="ai-discard" data-draft="d-1"/.test(h)
    && /<div class="ai-draft"><textarea class="ta" data-ai-d="body" data-draft="d-1" data-l="pl">Zwracamy w ciągu pięciu dni\.<\/textarea>/.test(h)
    && !/data-f="body"[^>]*data-l="pl"|data-f="title" data-l="pl"/.test(plBlock.slice(0, plBlock.indexOf('data-f="note"')))
    && /<span class="chip model">model<\/span> other language PL/.test(queue) && /no source: written by the model/.test(queue),
  "as17 a draft fills the empty language's title and body, marked with the bar and the line, Accept and Discard, in fields that"
    + " are not the card's; the queue lists it tagged model, other language, no source");
});
await block(async () => {
  /* the card took steps after its draft was asked for; repliesOf may still be null on the stand-in, as it is before CV2 loads */
  const { S, editor } = cardPage(SET);
  const c1 = S.open.draft.cards[0];
  c1.bodyShape = "steps";
  S.aiDrafts = { dir: "D", drafts: [{ id: "d-9", job: "language", card: "c1", lang: "pl", fields: { title: { pl: "T" }, body: { pl: "B" } } }] };
  const h = editor();
  S.aiDrafts = { dir: "D", drafts: [] };
  const bare = editor();
  check(!/data-ai-d=/.test(h) && !/data-act="ai-accept"/.test(h) && /data-act="ai-discard" data-draft="d-9"/.test(h) && /Written by the model, not yet accepted/.test(h)
    && !/data-act="ai-ask"/.test(bare),
  "as26b on a card with steps a waiting draft fills no field and offers Discard alone, and no draft button is drawn");
});
await block(async () => {
  const { P } = cardPage(SET);
  const fail = P.page.__get("aiFailHtml"), lineOf = P.page.__get("aiLineHtml");
  const drop = textOf(fail({ why: "dropped", said: null, code: "net::ERR_CONNECTION_RESET", host: "gateway.example.test" }, ""));
  const none = textOf(lineOf("situation", { host: "h.test", model: "m", chars: 50, examples: 0, category: "" })).replace(/ ([,.)])/g, "$1");
  const some = textOf(lineOf("situation", { host: "h.test", model: "m", chars: 50, examples: 4, category: "Returns" })).replace(/ ([,.)])/g, "$1");
  check(/The connection to gateway\.example\.test broke before an answer came, so nothing was drafted\./.test(drop) && !/Could not reach/.test(drop)
    && /title="net::ERR_CONNECTION_RESET"/.test(fail({ why: "dropped", said: null, code: "net::ERR_CONNECTION_RESET", host: "g" }, ""))
    && /^Sends the description \(50[\s ]characters\) and the names of the categories and scenarios to h\.test, model m\.$/.test(none.trim())
    && /4[\s ]replies from Returns as examples/.test(some),
  "as28 a drop says the connection broke and nothing was drafted, its network word in the title; a situation with no category's"
    + " cards names no examples (\"" + none.trim() + "\"), one with them names them");
});
/* ---- job 1 on the page ---- */
function importPage(ai, api, uiLang, source) {
  const asked = [];
  const P = loadPage({ source, api: Object.assign({
    aiJobLine: async (...a) => { asked.push(["line"].concat(a)); return { error: null, line: { host: "gateway.example.test", model: "m-7", service: "compatible", managed: false, chars: 18400, examples: 0, category: "", file: a[3] ? "replies.txt" : "", refusal: null, message: a[4] || "the file's text", instruction: "Find the replies.", stamp: "s-1" } }; },
    aiJobSend: async (...a) => { asked.push(["send"].concat(a)); return { error: null, draft: null, proposal: { file: "D/inbox/model-import.ec", name: "model-import.ec", cards: 12 }, failed: null }; },
    proposals: async () => { asked.push(["proposals"]); return { error: null, inbox: "D/inbox", proposals: [] }; },
    proposalOpen: async (...a) => { asked.push(["open"].concat(a)); return { error: null, ok: true, changes: [], known: [], pending: [], notes: [], file: a[1] }; },
  }, api || {}), uiLang: uiLang || "en" });
  const S = P.page.__get("S");
  S.ai = ai;
  S.open = { dir: "D", draft: { langs: [{ code: "en" }], tags: [], cards: [] }, lint: { errors: 0, warnings: 0 }, editions: [], project: {}, counts: { cards: 3 } };
  S.screen = "project"; S.section = "import";
  S.section = "cards";
  const ACTS = P.page.__get("ACTS");
  ACTS.import();
  const im = () => P.page.__get("imHere()");
  /* A paste already read into one reply, so the page draws its choices and the model's button with no reading stood in. */
  const Cut = P.page.__get("window.STUDIO_CUTTING");
  const paste = (words) => Object.assign(im(), { doc: Cut.doc(words), R: { replies: [], out: [], same: [], retired: [], foreign: [], take: ["en"], shelves: [], columns: [],
    doubled: [], notes: [], sheets: null, encodings: null, changed: {}, primary: "en", unsure: "", matched: 0, byId: false, paste: true, fingerprint: "" } });
  const said = [];
  P.page.__set("sayOnly", (x) => { said.push(x); });
  /* Once the field stands on the page only what is round it is written again: those places are read, the whole page before. */
  const node = (sel) => P.page.__get("document.querySelector(" + JSON.stringify(sel) + ")").innerHTML;
  const door = () => { P.page.__get("paint")(); const round = ["#imSay", "#imFoot", "#imAsk", "#imList"].map(node).join(""); return round ? '<textarea id="imText">' + round : node("#main"); };
  return { P, S, asked, said, door, im, paste, ACTS };
}
await block(async () => {
  const on = importPage(SET), off = importPage(NONE_SET);
  const empty = on.door();
  on.paste("Some replies");
  const full = on.door();
  off.paste("Some replies");
  const none = off.door();
  const cover = importPage(SET), book = importPage(SET);
  Object.assign(cover.im(), { bad: "replies.txt", badFile: "C:/x/replies.txt" });
  Object.assign(book.im(), { bad: "replies.xlsx", badFile: "" });
  check(/id="imText"/.test(empty) && !/data-job="import"/.test(empty)
    && /data-act="ai-ask" data-job="import" data-card="" data-lang="">Split with the organisation&#39;s model</.test(full)
    && !/data-job="import"/.test(none) && /data-job="import" data-card="C:\/x\/replies\.txt"/.test(cover.door()) && !/data-job="import"/.test(book.door()),
  "as33 the Import page offers Split with the organisation's model once pasted text stands as replies, and only while a service is set;"
    + " a text file nothing could be made of offers it, a workbook does not");
});
await block(async () => {
  const { S, asked, said, door, paste, ACTS } = importPage(SET);
  paste("Some replies");
  const b = btn("import", "", "");
  await ACTS["ai-ask"](b);
  const line = textOf(door()).replace(/ ([,.)])/g, "$1");
  const sends0 = asked.filter((a) => a[0] === "send").length;
  await ACTS["ai-cancel"](b);
  const back = door();
  await ACTS["ai-ask"](b);
  await ACTS["ai-send"](b);
  check(asked[0].slice(0, 6).join("|") === "line|D|import|||Some replies" && sends0 === 0
    && /Sends this text \(18,?400[\s\u00a0]characters\) and the names of the categories and scenarios to gateway\.example\.test, model m-7\./.test(line)
    && /data-act="ai-ask" data-job="import"/.test(back) && !/data-act="ai-send"/.test(back)
    && asked.filter((a) => a[0] === "send").length === 1 && asked.find((a) => a[0] === "send").slice(1, 3).join("|") === "D|import"
    && !S.imps.D && S.section === "proposals" && asked.some((a) => a[0] === "open" && a[2] === "D/inbox/model-import.ec")
    && /^Replies found:\s12$/.test(said.join().replace(/\u00a0/g, " ")),
  "as34 the press shows the import's line and sends nothing; Cancel gives the row back; Send sends once through the job's own"
    + " channel, and the proposal opens in Proposals with the count found: " + JSON.stringify(said));
});
await block(async () => {
  const { S, door, paste, ACTS } = importPage(SET, { aiJobSend: async () => ({ error: null, draft: null, proposal: null, failed: { why: "unusable", said: null, sent: true, host: "gateway.example.test" } }) });
  paste("Some replies");
  const b = btn("import", "", "");
  await ACTS["ai-ask"](b);
  S.aiJob[P_KEY] = { state: "drafting", line: {} };
  const splitting = door();
  delete S.aiJob[P_KEY];
  await ACTS["ai-ask"](b);
  await ACTS["ai-send"](b);
  const failed = door();
  check(/Splitting…/.test(splitting) && /data-act="ai-cancel"/.test(splitting)
    && /The answer could not be used\. Nothing was added\./.test(textOf(failed)) && /data-act="ai-ask" data-job="import"/.test(failed) && /id="imText"/.test(failed),
  "as35 while it splits the place says Splitting… with Cancel; after a failure the sentence stands with the model's button again, the"
    + " text where it was");
});
/* as35b: an answer every proposal of which was refused says why in the failure's line itself, not only in its title. */
const NONE_KEPT_SAID = { frame: "None of the proposed replies reached Review. Refused: {N}. The first was refused because {WHY}{LANGPART}.",
  vars: { N: 1, WHY: { frame: "it has two texts in the same language" }, LANGPART: " (en)" } };
async function as35bRun(source, uiLang) {
  const { S, door, paste, ACTS } = importPage(SET, { aiJobSend: async () => ({ error: null, draft: null, proposal: null,
    failed: { why: "unusable", said: NONE_KEPT_SAID, sent: true, host: "gateway.example.test" } }) }, uiLang, source);
  paste("Some replies");
  const b = btn("import", "", "");
  await ACTS["ai-ask"](b);
  delete S.aiJob[P_KEY];
  await ACTS["ai-ask"](b);
  await ACTS["ai-send"](b);
  const seen = textOf(door()).replace(/\s+/g, " ");
  const want = uiLang === "pl" ? "Pierwszą odrzucono, ponieważ ma dwie treści w tym samym języku (en)."
    : "The first was refused because it has two texts in the same language (en).";
  return { ok: seen.indexOf(want) >= 0, said: seen.slice(0, 240) };
}
await block(async () => {
  const en = await as35bRun(), pl = await as35bRun(undefined, "pl");
  check(en.ok && pl.ok, "as35b an import whose every proposal was refused says the first one's reason in the visible line, in English and"
    + " Polish: " + JSON.stringify([en.said, pl.said]));
});
await block(async () => {
  if (process.env.ETIUDA_PLANTS === "off") { process.stdout.write("  NOT RUN as35bp plant:ai-fail-reason proof (ETIUDA_PLANTS=off)\n"); return; }
  const src = pageLine(ROOT, "ai-fail-reason", "    const [said, act] = lines[f.why] || [own, fix];");
  const r = src ? await as35bRun(src) : null;
  check(!!r && !r.ok, "as35bp plant:ai-fail-reason as the generic line turns as35b red: " + JSON.stringify(r));
});
await block(async () => {
  const { S, P } = cardPage(SET);
  S.rv = { list: [{ name: "model-import.ec", file: "D/inbox/model-import.ec", ok: true, foreign: true, proposes: {}, pending: 2, reworded: 0, model: { service: "compatible", model: "m-7", host: "h" } },
    { name: "desk.ec", file: "D/inbox/desk.ec", ok: true, foreign: false, proposes: {}, pending: 1, reworded: 0, model: null }], inbox: "D/inbox" };
  S.section = "proposals";
  P.page.__get("paintProposalList")();
  const rows = P.node("#main").innerHTML.split("<tr").filter((x) => /data-file=/.test(x));
  check(rows.length === 2 && /<span class="chip model">model<\/span>/.test(rows[0]) && !/chip model/.test(rows[1]),
  "as36 the queue tags the model's import \"model\", and no other file");
});
await block(async () => {
  const { S, P } = cardPage(SET);
  const keys = P.doc.heard.filter((h) => h.type === "keydown" && h.capture).map((h) => h.fn);
  const esc = () => { const e = { key: "Escape", stopped: false, preventDefault() { this.stopped = true; }, stopPropagation() {} }; keys.forEach((fn) => fn(e)); return e; };
  S.aiJob = { "situation||": { state: "drafting", line: {} } };
  const first = esc();
  const idle = esc();
  check(first.stopped && !S.aiJob["situation||"] && !idle.stopped,
  "as29 Escape while a job is drafting, the focus anywhere, is that job's Cancel and goes no further; with nothing working it is"
    + " left to the cover");
});
await block(async () => {
  const { S, P } = cardPage(SET);
  S.aiDrafts = { dir: "D", drafts: [{ id: "d-2", job: "situation", fields: { title: { en: "Damaged", pl: "Uszkodzony" }, body: { en: "Sorry.", pl: "Przepraszamy." }, shelf: "returns", requests: [] } }] };
  /* MOVED (board 1018, H): the New card cover is the card's window in new mode; its body is ceNewParts'. Was: "as18 the New card
     cover gains the situation's box with its button hidden while the box is empty, nothing with no service set, and a situation's
     draft fills it marked: two titles, two bodies and the category", read from cardCoverHtml() with S.cover "card". */
  const w = P.page.__get("ceNewState")(), body = () => P.page.__get("ceNewParts")(w).body;
  const cover = (() => { S.aiShow = "d-2"; return body(); })();
  S.aiShow = null;
  const form = body();
  S.ai = NONE_SET;
  const formOff = body();
  check(/Written by the model, not yet accepted/.test(cover) && (cover.match(/class="ai-draft"/g) || []).length === 5
    && /What happened, and what does the team do about it\?/.test(form) && /maxlength="600"/.test(form)
    && /data-act="ai-ask" data-job="situation"[^>]* hidden>/.test(form) && !/newCardSituation|ai-ask/.test(formOff),
  "as18 the new card's window gains the situation's box with its button hidden while the box is empty, nothing with no service"
    + " set, and a situation's draft fills it marked: two titles, two bodies and the category");
});

await block(async () => {
  const { S, P } = cardPage(SET);
  S.screen = "project";
  const plan = { dir: "D", next: 2, lint: { errors: 0, warnings: 0, rows: [] }, langs: ["en", "pl"], signing: { opens: true } };
  const none = publishWindow(P.page, plan);
  S.aiDrafts = { dir: "D", drafts: [{ id: "d-1", job: "language", card: "c1", lang: "pl", fields: {} }, { id: "d-2", job: "situation", fields: {} }] };
  const two = publishWindow(P.page, plan), waits = /Drafts waiting to be accepted, not in this revision: 2/;
  check(!/Drafts waiting/.test(textOf(none.html)) && waits.test(textOf(two.sec("checks"))) && JSON.stringify(two.says) === JSON.stringify(none.says)
    && two.says.checks.warn === false && /data-act="do-publish"/.test(two.foot),
  "as20 the publish window says the drafts waiting as information, two here, and every section's word stands as it did without them: " + JSON.stringify(two.says));
});

const JOB1 = [
  ["Split with the organisation's model", "Podział przez model organizacji"],
  ["Sends this text ({CHARS}) and the names of the categories and scenarios to {HOST}, model {MODEL}.", "Do {HOST}, model {MODEL}, trafi ten tekst ({CHARS}) oraz nazwy kategorii i sytuacji."],
  ["Sends the text of {FILE} ({CHARS}) and the names of the categories and scenarios to {HOST}, model {MODEL}.", "Do {HOST}, model {MODEL}, trafi tekst pliku {FILE} ({CHARS}) oraz nazwy kategorii i sytuacji."],
  ["Splitting…", "Dzielenie…"],
  ["Sends this text ({CHARS}), in {PARTS}, and the names of the categories and scenarios to {HOST}, model {MODEL}.", "Do {HOST}, model {MODEL}, trafi ten tekst ({CHARS}), podzielony na części: {N}, oraz nazwy kategorii i sytuacji."],
  ["Sends the text of {FILE} ({CHARS}), in {PARTS}, and the names of the categories and scenarios to {HOST}, model {MODEL}.", "Do {HOST}, model {MODEL}, trafi tekst pliku {FILE} ({CHARS}), podzielony na części: {N}, oraz nazwy kategorii i sytuacji."],
  ["Splitting… part {N} of {TOTAL}", "Dzielenie… część {N} z {TOTAL}"],
  /* the Polish was "… są w kolejce do przeglądu." before Review became „Do przejrzenia” in Studio's Polish */
  ["Parts imported before Cancel: {N} of {TOTAL}. Their replies are in Review; nothing was imported from the rest of the text.", "Części zaimportowane przed anulowaniem: {N} z\u00a0{TOTAL}. Odpowiedzi z\u00a0nich czekają w\u00a0części Do przejrzenia; z\u00a0reszty tekstu nic nie zaimportowano."],
  ["This text is too long for one import: it has {CHARS}, and the limit is {MAX}. Nothing was sent. A shorter part can be imported, or the whole text pasted on the Import page, which splits it without sending it.", "Ten tekst jest za długi na jeden import: ma\u00a0{CHARS}, a limit to {MAX}. Nic nie zostało wysłane. Można wczytać krótszą część albo wkleić całość na stronie importu, która podzieli tekst bez wysyłania."],
];
await block(async () => {
  const off = rowsOff(JOB1);
  check(off.length === 0, "as37 the " + JOB1.length + " rows of job 1 are the copywriter's, English and Polish" + (off.length ? "; OFF: " + JSON.stringify(off) : ""));
});
/* ---- as19, the Stage 4 words ------------------------------------------------------------------------------------- */
const STAGE4 = [
  ["Draft with the organisation's model", "Szkic przez model organizacji"],
  ["What happened, and what does the team do about it?", "Co się stało i co zespół z tym robi?"],
  ["Sends this reply ({CHARS}) to {HOST}, model {MODEL}, with {CARDS} already written in that language as examples.",
    "Do {HOST}, model {MODEL}, trafi ta odpowiedź ({CHARS}), a jako przykłady odpowiedzi już napisane w tym języku: {N}."],
  ["Sends the description ({CHARS}), {CARDS} from {CATEGORY} as examples, and the names of the categories and scenarios to {HOST}, model {MODEL}.",
    "Do {HOST}, model {MODEL}, trafi opis ({CHARS}), nazwy kategorii i sytuacji, a jako przykłady odpowiedzi z kategorii {CATEGORY}: {N}."],
  ["Send", "Wyślij"], ["Drafting…", "Szkicowanie…"], ["model", "model"], ["other language", "drugi język"], ["new reply", "nowa odpowiedź"],
  ["no source: written by the model", "bez źródła: napisane przez model"],
  ["Written by the model, not yet accepted", "Napisane przez model, jeszcze nie przyjęte"],
  ["Drafts waiting to be accepted, not in this revision: {N}", "Szkice czekające na przyjęcie, poza tą wersją: {N}"],
  ["Could not reach {HOST}, so nothing was drafted.", "Nie udało się połączyć z {HOST}, więc nic nie powstało."],
  ["{HOST} did not accept the key, so nothing was drafted.", "{HOST} nie przyjął klucza, więc nic nie powstało."],
  ["{HOST} is busy and asked for a pause, so nothing was drafted.", "{HOST} jest zajęty i poprosił o przerwę, więc nic nie powstało."],
  ["No answer came in time. The text was sent; nothing was added.", "Usługa AI nie odpowiedziała na czas. Tekst został wysłany; nic nie dodano."],
  ["The answer could not be used. Nothing was added.", "Tego, co przysłała usługa AI, nie dało się wykorzystać. Nic nie dodano."],
  ["{HOST} answered with an error, so nothing was drafted.", "{HOST} odpowiedział błędem, więc nic nie powstało."],
  ["Open Settings", "Otwórz Ustawienia"], ["Cancel", "Anuluj"], ["Accept", "Przyjmij"], ["Discard", "Odrzuć"], ["Try again", "Spróbuj ponownie"],
];
await block(async () => {
  const off = rowsOff(STAGE4);
  check(off.length === 0, "as19 the " + STAGE4.length + " rows of Stage 4 the page says are the copywriter's, English and Polish"
    + (off.length ? "; OFF: " + JSON.stringify(off) : ""));
});

/* ==== IMPORT IN PARTS ==================================================================================== (board 992) */
const P_REPLY = "We have received your returned item and processed the refund to your original payment method.\n\n";
const head20k = "Opening reply line.\n\n" + P_REPLY.repeat(Math.floor((20000 - 23) / P_REPLY.length));
const T20000 = head20k + "x".repeat(20000 - head20k.length);
const mid20k1 = "Opening reply line.\n\n" + "a".repeat(10000) + "\n\nSecond reply line.\n\n";
const T20001 = mid20k1 + "b".repeat(20001 - mid20k1.length);
const replies61k = [];
let cur61k = 0;
for (let i = 0; cur61k < 61300; i++) {
  const target = Math.min(1000, 61300 - cur61k);
  const head = "Customer reply " + i + ":\nWe assist with order " + i + ". ";
  const pad = "x".repeat(Math.max(0, target - head.length - 2));
  const rep = head + pad + "\n\n";
  replies61k.push(rep);
  cur61k += rep.length;
}
if (cur61k > 61300) {
  const diff = cur61k - 61300;
  replies61k[replies61k.length - 1] = replies61k[replies61k.length - 1].slice(0, -diff);
}
const T61300 = replies61k.join("");
const T200001 = "Too long text.\n\n" + "e".repeat(200001 - 16);

function answerPieceCards(b) {
  try {
    const doc = JSON.parse(b);
    const msgs = doc.messages || [];
    const text = (msgs[msgs.length - 1] && msgs[msgs.length - 1].content) || "";
    const matches = text.match(/Customer reply \d+:\n[^\n]+/g) || [];
    const cards = matches.map((m, i) => {
      const span = m.split("\n")[1];
      return {
        title: { en: "Reply " + i },
        category: "returns",
        categoryLabel: { en: "Returns" },
        intents: ["Asks for a refund"],
        bodies: [{ lang: "en", spans: [{ text: span }] }]
      };
    });
    if (cards.length) return chat(JSON.stringify({ cards }));
  } catch {}
  return chat(IMPORT_ANSWER);
}

await block(async () => {
  const l20k = await call(sh, "studio:ai-job-line", dir, "import", "", "", T20000, "");
  const l20k1 = await call(sh, "studio:ai-job-line", dir, "import", "", "", T20001, "");
  const l61k = await call(sh, "studio:ai-job-line", dir, "import", "", "", T61300, "");
  const { P } = cardPage(SET);
  const aiLineHtml = P.page.__get("aiLineHtml");
  const s20k = textOf(aiLineHtml("import", l20k.line || {})).replace(/ ([,.)])/g, "$1");
  const s20k1 = textOf(aiLineHtml("import", l20k1.line || {})).replace(/ ([,.)])/g, "$1");
  const s61k = textOf(aiLineHtml("import", l61k.line || {})).replace(/ ([,.)])/g, "$1");
  check(l20k.line && l20k.line.parts === 1 && l20k1.line && l20k1.line.parts === 2 && l61k.line && l61k.line.parts === 4
    && /Sends this text \(20,?000[\s\u00a0]characters\) and the names of the categories and scenarios to gateway\.example\.test, model m-7\./.test(s20k)
    && /Sends this text \(20,?001[\s\u00a0]characters\), in 2 parts, and the names of the categories and scenarios to gateway\.example\.test, model m-7\./.test(s20k1)
    && /Sends this text \(61,?300[\s\u00a0]characters\), in 4 parts, and the names of the categories and scenarios to gateway\.example\.test, model m-7\./.test(s61k),
  "as40 the line's part count equals importText's cut, for 20,000 (1), 20,001 (2) and 61,300 (4) characters");
});

let wasEvents = 0;
await block(async () => {
  const was = sh.sent.length;
  wasEvents = (sh.sentEvents || []).length;
  sh.answer((b) => answerPieceCards(b));
  const r = await press(sh, dir, "import", "", "", T61300, "");
  const asks = sh.sent.length - was;
  check(!r.error && r.proposal && asks === 4,
  "as41 one Send makes exactly that many asks: 4 asks for 61,300 characters");
});

await block(async () => {
  const events = (sh.sentEvents || []).slice(wasEvents).filter((e) => e.ch === "studio:ai-import-progress");
  check(events.length === 4 && events[0].args[0].total === 4 && events[3].args[0].n === 4,
  "as42 the progress is told once per piece (" + events.length + " tell(s))");
});

await block(async () => {
  let askedCount = 0;
  sh.answer((b) => {
    askedCount++;
    if (askedCount === 2) {
      call(sh, "studio:ai-job-cancel", dir, "import");
    }
    return answerPieceCards(b);
  });
  const was = inboxNames();
  const r = await press(sh, dir, "import", "", "", T61300, "");
  const asks = askedCount;
  let answered = null;
  const out = new Promise((done) => { answered = done; });
  const { door, paste, ACTS } = importPage(SET, {
    aiJobSend: () => out
  });
  paste(T61300);
  const b = btn("import", "", "");
  await ACTS["ai-ask"](b);
  const sending = ACTS["ai-send"](b);
  await ACTS["ai-cancel"](b);
  const meanwhile = door();
  answered(r);
  await sending;
  const cancelledText = textOf(door()).replace(/\u00a0/g, " ").replace(/ ([,.)])/g, "$1");
  const waited = /data-act="ai-cancel"[^>]* disabled/.test(meanwhile) && !/before Cancel/.test(textOf(meanwhile));
  const wrote = inboxNames().filter((x) => was.indexOf(x) < 0);
  const CANCELLED = ["Parts imported before Cancel: {N} of {TOTAL}. Their replies are in Review; nothing was imported from the rest of the text.",
    "Części zaimportowane przed anulowaniem: {N} z\u00a0{TOTAL}. Odpowiedzi z\u00a0nich czekają w\u00a0części Do przejrzenia; z\u00a0reszty tekstu nic nie zaimportowano."];
  check(asks === 2 && r.proposal && wrote.some((x) => x.endsWith(".ec")) && waited && rowsOff([CANCELLED]).length === 0
    && cancelledText.indexOf(CANCELLED[0].replace("{N}", "2").replace("{TOTAL}", "4")) >= 0,
  "as43 Cancel after piece 2 of 4 makes no third ask; once the piece out has come back its line says 2 of 4 and both are in the queue: "
    + JSON.stringify([asks, waited, cancelledText.slice(0, 90)]));
});

/* Cancel pressed while Send is still reading the line and the service, before the first piece is asked: nothing is asked. */
const earlyCancel = async (s) => {
  let asked = 0;
  s.answer((b) => { asked++; return answerPieceCards(b); });
  const line = (await call(s, "studio:ai-job-line", dir, "import", "", "", T61300, "")).line;
  const sending = call(s, "studio:ai-job-send", dir, "import", "", "", T61300, "", line && line.stamp);
  await call(s, "studio:ai-job-cancel", dir, "import");
  const r = await sending;
  return { ok: asked === 0 && !(r && r.proposal), asked, proposal: !!(r && r.proposal), cancelled: !!(r && r.cancelled) };
};
await block(async () => {
  const r = await earlyCancel(sh);
  check(r.ok,
  "as43b Cancel pressed before the first piece is asked sends nothing and keeps no proposal: " + JSON.stringify({ asked: r.asked, proposal: r.proposal, cancelled: r.cancelled }));
  if (process.env.ETIUDA_PLANTS === "off") { process.stdout.write("  NOT RUN as43bp plant:ai-import-run proof (ETIUDA_PLANTS=off)\n"); return; }
  /* The run's record made without being registered, so Cancel finds none: the pieces all go. */
  const planted = MAIN_TEXT.replace(/^.*\/\* plant:ai-import-run \*\/.*$/m, '  const run = j === "import" ? { cancelled: false } : null;');
  const sp = shellSection(null, planted);
  await call(sp, "studio:ai-save", "compatible", "https://gateway.example.test/llm/v1/", "m-7", "k-secret-77", false);
  const pr = await earlyCancel(sp);
  check(planted !== MAIN_TEXT && !pr.ok && pr.asked > 0,
  "as43bp plant: a Send's run not registered for Cancel turns as43b red, every piece asked (" + pr.asked + ")");
});

await block(async () => {
  const was = sh.sent.length;
  const line = await call(sh, "studio:ai-job-line", dir, "import", "", "", T200001, "");
  const send = await press(sh, dir, "import", "", "", T200001, "");
  const { door, paste, ACTS } = importPage(SET, {
    aiJobLine: async () => line,
    aiJobSend: async () => send,
  });
  paste(T200001);
  const b = btn("import", "", "");
  await ACTS["ai-ask"](b);
  const ceilingText = textOf(door()).replace(/ ([,.)])/g, "$1");
  check(line.line === null && line.refused === "ceiling" && send.failed && send.failed.why === "ceiling" && send.failed.sent === false
    && sh.sent.length === was && /the limit is 200,?000[\s\u00a0]characters\. Nothing was sent/.test(ceilingText),
  "as44 a text over AI_IMPORT_MAX makes no ask at all (0 request(s)) and shows the ceiling line");
});

await block(async () => {
  const p14pl3en = { pl: 14, en: 3 };
  const enPage = importPage(SET, {
    aiJobSend: async () => ({ error: null, draft: null, proposal: { file: "D/inbox/model-import.ec", name: "model-import.ec", cards: 17, byLang: p14pl3en }, failed: null }),
  }, "en");
  enPage.paste("17 replies");
  await enPage.ACTS["ai-ask"](btn("import", "", ""));
  await enPage.ACTS["ai-send"](btn("import", "", ""));

  const plPage = importPage(SET, {
    aiJobSend: async () => ({ error: null, draft: null, proposal: { file: "D/inbox/model-import.ec", name: "model-import.ec", cards: 17, byLang: p14pl3en }, failed: null }),
  }, "pl");
  plPage.paste("17 odpowiedzi");
  await plPage.ACTS["ai-ask"](btn("import", "", ""));
  await plPage.ACTS["ai-send"](btn("import", "", ""));

  /* T() binds a count to the word before it with a no-break space, as everywhere in Studio: the words compare with it read
     as a plain space, so the product keeps its typography. */
  const plain = (said) => said.join().replace(/ /g, " ");
  check(plain(enPage.said) === "Replies found: 17 (Polish: 14, English: 3)"
    && plain(plPage.said) === "Znalezione odpowiedzi: 17 (polski: 14, angielski: 3)",
  "as45 after a model split Studio names the languages found and their reply counts in English (Polish: 14, English: 3) and Polish with lower-case names (polski: 14, angielski: 3)");
});

await block(async () => {
  const modelOpen = await Studio.openProposal(dir, imported.file);
  const { S, P, ACTS } = cardPage(SET, {
    proposalOpen: async () => modelOpen,
    proposals: async (d) => Studio.listProposals(d),
    proposalRevert: async (d, f, revs) => Studio.revertProposalMarks(d, f, revs),
    proposalDecide: async (d, f, decs, from, note) => Studio.decideProposal(d, f, decs, from, note),
    open: async (d) => Studio.openProject(d),
  });
  S.open.dir = dir;
  S.open.draft = JSON.parse(readDraft(dir));
  S.rv = { open: modelOpen, reverted: {}, list: [], inbox: path.join(dir, "inbox") };
  S.section = "proposals";
  const rvRow = P.page.__get("rvRow");
  const c = modelOpen.changes.find((x) => x.scope === "card" && x.op === "add" && x.id === "c-returns-return-label");
  const rowHtml = rvRow(c);

  /* A model-split proposal shows a language picker set to its language */
  const hasPicker = /data-act="rv-lang"/.test(rowHtml) && /<option value="en" selected>/.test(rowHtml);

  /* Changing it changes the language the proposal's text goes into when accepted (board 1016). The table does not decide acceptance
     (it was the row's Accept and the table's Land): the picker writes the proposal at once, and the acceptance is the
     verb the stack's answer calls (stkWrite, proposalDecide) on the file as the picker left it. */
  await ACTS["rv-lang"]({ getAttribute: (k) => ({ "data-act": "rv-lang", "data-k": c.key })[k] || null, value: "pl" });
  await Studio.decideProposal(dir, modelOpen.file, { [c.key]: "accept" }, "The lead", null);
  const cardAfter = cardIn(dir, c.id) || {};

  /* A local-split proposal shows no new picker */
  const localEc = path.join(dir, "inbox", "local-no-model.ec");
  fs.writeFileSync(localEc, JSON.stringify({
    id: "local-no-model", rev: 1, langs: [{ code: "en" }],
    cards: [{ id: "c-local-1", shelf: returns, title: { en: "Local reply" }, body: { en: "Local body." }, bodyShape: "plain" }]
  }), "utf8");
  const localOpen = await Studio.openProposal(dir, localEc);
  S.rv.open = localOpen;
  const cLocal = localOpen.changes.find((x) => x.scope === "card" && x.op === "add");
  const localRow = rvRow(cLocal);

  check(hasPicker && c.cardLang === "pl" && cardAfter.body && cardAfter.body.pl === "We have sent you the return label."
    && cardAfter.title && cardAfter.title.pl === "Return label" && !cardAfter.body.en && !cardAfter.title.en
    && !/data-act="rv-lang"/.test(localRow),
  "as46 a model-split proposal shows a language picker set to its language; choosing another and accepting puts the text under the chosen language; a local-split proposal shows no new picker");
});

/* A MODEL CARD IN TWO LANGUAGES KEEPS BOTH: no picker on its row, the act changes nothing,
   and the module refuses to move a language on it, to a language it holds, or to anything that is not a language code. */
await block(async () => {
  const biEc = path.join(dir, "inbox", "bi-model.ec");
  const biCard = { id: "c-bi-1", shelf: returns, title: { en: "Delay", pl: "Opóźnienie" },
    body: { en: "Your parcel is a day late.", pl: "Paczka spóźni się o jeden dzień." }, bodyShape: "plain" };
  fs.writeFileSync(biEc, JSON.stringify({ id: "bi-model", rev: 1, langs: [{ code: "en" }, { code: "pl" }], cards: [biCard] }), "utf8");
  fs.writeFileSync(path.join(dir, "inbox", "bi-model.lint.json"), JSON.stringify({ marks: [], splices: [] }), "utf8");
  const before = fs.readFileSync(biEc, "utf8");
  const biOpen = await Studio.openProposal(dir, biEc);
  biOpen.model = true;
  let wrote = 0;
  const { S, P, ACTS } = cardPage(SET, {
    proposalRevert: async (d, f, revs) => { wrote++; return Studio.revertProposalMarks(d, f, revs); },
  });
  S.open.dir = dir;
  S.rv = { open: biOpen, decided: {}, reverted: {}, list: [], inbox: path.join(dir, "inbox"), from: "The lead" };
  S.section = "proposals";
  const rvRow = P.page.__get("rvRow");
  const cBi = biOpen.changes.find((x) => x.scope === "card" && x.op === "add");
  const noPicker = !!cBi && !/data-act="rv-lang"/.test(rvRow(cBi));
  const langBefore = cBi && cBi.cardLang;
  if (cBi) await ACTS["rv-lang"]({ getAttribute: (k) => ({ "data-act": "rv-lang", "data-k": cBi.key })[k] || null, value: langBefore === "en" ? "pl" : "en" });
  const pageKept = !!cBi && cBi.cardLang === langBefore && cBi.to.body.en === biCard.body.en && cBi.to.body.pl === biCard.body.pl;
  const refused = async (revs) => { try { await Studio.revertProposalMarks(dir, biEc, revs); return ""; } catch (e) { return String(e.message || e); } };
  const twoLangs = await refused([{ card: "c-bi-1", lang: "en", toLang: "de", marks: [] }]);
  const overHeld = await refused([{ card: "c-bi-1", lang: "en", toLang: "pl", marks: [] }]);
  const notCode = await refused([{ card: "c-bi-1", lang: "en", toLang: "../x", marks: [] }]);
  const fileKept = fs.readFileSync(biEc, "utf8") === before;
  check(noPicker && pageKept && wrote === 0 && /en and pl/.test(twoLangs) && /en and pl|already has/.test(overHeld)
      && /no language code/.test(notCode) && fileKept,
    "as47 a model card in two languages keeps both: no picker on its row, the act moves nothing and writes nothing, and the module refuses a move on it ("
    + JSON.stringify([twoLangs.slice(0, 60), overHeld.slice(0, 60), notCode.slice(0, 60)]) + "), the file unchanged");
});

/* as48, Send sends what the person confirmed: if the policy address, example cards or import file changed between line and
   send, Send refuses with nothing sent and asks for a new line (review 18, finding 3). */
await block(async () => {
  const H = "HKEY_LOCAL_MACHINE\\SOFTWARE\\Policies\\Etiuda";
  const makePolicy = (ep) => [H, "    AiProvider    REG_SZ    compatible", "    AiEndpoint    REG_SZ    " + ep,
    "    AiModel    REG_SZ    m-7", "    AiKey    REG_SZ    org-k-18"].join("\r\n");
  const probeChanged = async (mainOverride) => {
    let policyText = makePolicy("https://gw-one.example.test/v1/");
    const sh3 = shellSection(() => policyText, mainOverride);
    const lone4 = (await Studio.addCard(dir, returns, "Late delivery", "Your parcel is late.")).card.id;
    const savedBefore = JSON.parse(readDraft(dir)).cards.find((c) => c.id === both[0]).body.en;

    sh3.answer(() => chat('{"title": "Spóźniona paczka", "body": "Paczka jest spóźniona."}'));
    const lPol = await call(sh3, "studio:ai-job-line", dir, "language", lone4, "pl", "", "");
    policyText = makePolicy("https://gw-two.example.test/v1/");
    const sPol = await call(sh3, "studio:ai-job-send", dir, "language", lone4, "pl", "", "", lPol.line && lPol.line.stamp);
    const polSentWhileStale = sh3.sent.length;
    const lPol2 = await call(sh3, "studio:ai-job-line", dir, "language", lone4, "pl", "", "");
    const sPol2 = await call(sh3, "studio:ai-job-send", dir, "language", lone4, "pl", "", "", lPol2.line && lPol2.line.stamp);

    sh3.answer(() => chat(JSON.stringify({ title: { en: "Delayed", pl: "Opóźnienie" },
      body: { en: "We check with the carrier.", pl: "Sprawdzamy u przewoźnika." }, category: "Returns", intents: [] })));
    const lEx = await call(sh3, "studio:ai-job-line", dir, "situation", "", "", "Parcel delayed at depot.", returns);
    await Studio.saveCard(dir, both[0], { body: { en: "Updated return label text." } });
    const nEx = sh3.sent.length;
    const sEx = await call(sh3, "studio:ai-job-send", dir, "situation", "", "", "Parcel delayed at depot.", returns, lEx.line && lEx.line.stamp);
    const exSentWhileStale = sh3.sent.length - nEx;
    const lEx2 = await call(sh3, "studio:ai-job-line", dir, "situation", "", "", "Parcel delayed at depot.", returns);
    const sEx2 = await call(sh3, "studio:ai-job-send", dir, "situation", "", "", "Parcel delayed at depot.", returns, lEx2.line && lEx2.line.stamp);

    const swapFile = path.join(SCRATCH, "swap-replies.txt");
    const FIRST_FILE = "First file reply: we send a new one.";
    const SECOND_FILE = "Other file reply: we issue a refund.";
    fs.writeFileSync(swapFile, FIRST_FILE, "utf8");
    CHOSEN.file = swapFile;
    sh3.answer(() => chat(JSON.stringify({ cards: [{ title: { en: "Refund" }, category: "returns", categoryLabel: { en: "Returns" },
      intents: [], bodies: [{ lang: "en", spans: [{ text: SECOND_FILE }] }] }] })));
    const lFile = await call(sh3, "studio:ai-job-line", dir, "import", swapFile, "", "", "");
    fs.writeFileSync(swapFile, SECOND_FILE, "utf8");
    const nFile = sh3.sent.length;
    const sFile = await call(sh3, "studio:ai-job-send", dir, "import", swapFile, "", "", "", lFile.line && lFile.line.stamp);
    const fileSentWhileStale = sh3.sent.length - nFile;
    const lFile2 = await call(sh3, "studio:ai-job-line", dir, "import", swapFile, "", "", "");
    const sFile2 = await call(sh3, "studio:ai-job-send", dir, "import", swapFile, "", "", "", lFile2.line && lFile2.line.stamp);
    CHOSEN.file = "";
    await Studio.saveCard(dir, both[0], { body: { en: savedBefore } });
    return {
      ok: !lPol.error && lPol.line && lPol.line.host === "gw-one.example.test"
        && sPol.draft === null && sPol.failed && sPol.failed.why === "changed" && sPol.failed.sent === false && polSentWhileStale === 0
        && sPol2.draft && sh3.sent[0] && sh3.sent[0].to === "https://gw-two.example.test/v1/chat/completions"
        && !lEx.error && sEx.draft === null && sEx.failed && sEx.failed.why === "changed" && sEx.failed.sent === false && exSentWhileStale === 0
        && sEx2.draft && sh3.sent[1] && sh3.sent[1].body.indexOf("Updated return label text.") >= 0
        && sFile.proposal === null && sFile.failed && sFile.failed.why === "changed" && sFile.failed.sent === false && fileSentWhileStale === 0
        && sFile2.proposal && sh3.sent[2] && sh3.sent[2].body.indexOf(SECOND_FILE) >= 0,
      polSentWhileStale, exSentWhileStale, fileSentWhileStale,
    };
  };
  const r48 = await probeChanged();
  const pageStale = cardPage(SET, {
    aiJobLine: async () => ({ error: null, line: { host: "gateway.example.test", model: "m-7", service: "compatible", managed: false, chars: 100, examples: 1, category: "", refusal: null, stamp: "stamp-1" } }),
    aiJobSend: async (...a) => ({ error: null, draft: null, failed: { why: "changed", sent: false, host: "gateway.example.test", seenStamp: a[6] } }),
  });
  await pageStale.ACTS["ai-ask"](btn("language", "c1", "pl"));
  await pageStale.ACTS["ai-send"](btn("language", "c1", "pl"));
  const staleHtml = pageStale.editor();
  const stampPassed = pageStale.S.aiJob["language|c1|pl"] && pageStale.S.aiJob["language|c1|pl"].failed && pageStale.S.aiJob["language|c1|pl"].failed.seenStamp === "stamp-1";

  check(r48.ok && stampPassed && /What would be sent changed after the line was shown/.test(textOf(staleHtml)) && /data-act="ai-ask"/.test(staleHtml),
  "as48 changing policy address (" + r48.polSentWhileStale + "), example cards (" + r48.exSentWhileStale + ") or import file (" + r48.fileSentWhileStale
    + ") between line and send refuses with nothing sent until a new line is shown, and the page passes the stamp and asks for a new line");

  if (process.env.ETIUDA_PLANTS === "off") process.stdout.write("  NOT RUN as48p plant:ai-line-changed proof (ETIUDA_PLANTS=off)\n");
  else {
    const plantedMain = MAIN_TEXT.replace(/^.*\/\* plant:ai-line-changed \*\/.*$/m, "");
    const pr48 = await probeChanged(plantedMain);
    check(plantedMain !== MAIN_TEXT && !pr48.ok && pr48.polSentWhileStale === 1 && pr48.exSentWhileStale === 1 && pr48.fileSentWhileStale === 1,
      "as48p plant: bypassing the stamp check in studio:ai-job-send turns as48 red with all three changed sends going out ("
      + pr48.polSentWhileStale + ", " + pr48.exSentWhileStale + ", " + pr48.fileSentWhileStale + ")");
  }
});

/* as49, policy key with no service named refuses the test and every job through shell/main.js, and shows the row sentences. */
await block(async () => {
  const H = "HKEY_LOCAL_MACHINE\\SOFTWARE\\Policies\\Etiuda";
  const sh4 = shellSection(() => [H, "    AiKey    REG_SZ    sk-test-0000"].join("\r\n"));
  const lone3 = (await Studio.addCard(dir, returns, "Unfinished", "We check the parcel.")).card.id;
  await call(sh4, "studio:ai-save", "anthropic", "", "claude-opus-5-5", "", false);
  const shown = await call(sh4, "studio:ai-settings");
  const testRes = await call(sh4, "studio:ai-test");
  const lineRes = await call(sh4, "studio:ai-job-line", dir, "language", lone3, "pl", "", "");
  const sendRes = await call(sh4, "studio:ai-job-send", dir, "language", lone3, "pl", "", "");
  const sitRes = await call(sh4, "studio:ai-job-send", dir, "situation", "", "", "Parcel delayed.", returns);
  const enHtml = textOf(settingsPage(shown, {}, "en").html());
  const plHtml = textOf(settingsPage(shown, {}, "pl").html());
  const REF_EN = "Not sent: the organisation set a key without naming its service.";
  const [ROW_EN, ROW_PL] = tablePair("The organisation has set an AI service key without naming the service");
  check(sh4.sent.length === 0 && shown.keyNoService === true && shown.hasKey === false && shown.ready === false
    && testRes.error === REF_EN && testRes.said && testRes.said.frame === REF_EN
    && lineRes.line && lineRes.line.refusal && lineRes.line.refusal.message === REF_EN
    && sendRes.failed && sendRes.failed.why === "unset" && sendRes.failed.sent === false && sendRes.failed.said && sendRes.failed.said.frame === REF_EN
    && sitRes.failed && sitRes.failed.why === "unset" && sitRes.failed.sent === false && sitRes.failed.said && sitRes.failed.said.frame === REF_EN
    && enHtml.indexOf(ROW_EN) >= 0 && plHtml.indexOf(ROW_PL) >= 0 && enHtml.indexOf("What a job sends goes to") < 0,
  "as49 shell AI channels refuse studio:ai-test, studio:ai-job-line and studio:ai-job-send with no request (" + sh4.sent.length
    + "), and Settings shows the row sentences in English and Polish");
});

/* as50 and as51 (cover and save): what a lead
   typed is not lost to a model's answer. */
/* A node of the stand-in given the fields of the markup last written to it, each holding a value typed until the page writes the
   markup again, as a browser's would; the document finds the ones with an id. Only these two legs need it. */
const unent = (s) => String(s).replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
function liveFields(P, sel) {
  const el = P.node(sel), doc = P.doc;
  let html = "";
  const parse = () => Array.from(html.matchAll(/<(input|select)\b([^>]*)>|<textarea\b([^>]*)>([\s\S]*?)<\/textarea>/g), (m) => {
    const attrs = {}; for (const a of (m[2] || m[3]).matchAll(/([\w-]+)(?:="([^"]*)")?/g)) attrs[a[1]] = unent(a[2] || "");
    return { id: attrs.id || "", attrs, value: m[3] != null ? unent(m[4]) : m[1] === "input" ? attrs.value || "" : "",
      getAttribute(k) { return k in this.attrs ? this.attrs[k] : null; }, hasAttribute(k) { return k in this.attrs; },
      previousElementSibling: null, focus() {}, closest() { return null; } };
  });
  for (const k of ["innerHTML", "outerHTML"]) Object.defineProperty(el, k, { get: () => html, set: (v) => { html = String(v); el.fields = parse(); }, configurable: true });
  el.fields = [];
  el.querySelectorAll = (s) => (/\[id\]/.test(s) ? el.fields.filter((f) => f.id) : []);
  const q = doc.querySelector.bind(doc), byId = doc.getElementById;
  doc.getElementById = (id) => el.fields.find((f) => f.id === id) || (byId ? byId(id) : null);
  doc.querySelector = (s) => { const m = /^#([\w-]+)$/.exec(s); return (m && el.fields.find((f) => f.id === m[1])) || q(s); };
  return (pick) => el.fields.find(pick) || null;
}
const typeIn = (P, f, v) => { f.value = v; P.doc.heard.filter((h) => h.type === "input").forEach((h) => h.fn({ target: f })); };
const later = () => { let res; const p = new Promise((r) => { res = r; }); return { p, res }; };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

/* Each leg is a function of the page's source, so a plant can run the same leg on a source with one deciding line made void. */
async function as50run(source) {
  const sent = later();
  const { S, P, ACTS } = cardPage(SET, { aiJobSend: async () => sent.p, aiDraftDiscard: async () => ({ error: null, drafts: [] }) }, "en", source);
  /* MOVED (board 1018, H): New card is the card's window in new mode, read where the cover was. Was: "as50 a situation's draft
     arriving on the New card cover, then Discard, gives back the title and the text typed in the cover", read from #dlg with
     S.cover "card". */
  const field = liveFields(P, "#edw-card"), byId = (id) => field((f) => f.id === id);
  S.err = null;
  /* the window opens with a whole paint, whose rail reads the counts the page's fixture leaves out */
  S.open.counts = S.open.counts || { cards: 2, intents: 0, cats: 1, langs: 2 };
  ACTS["card-new"]();
  typeIn(P, byId("newCard"), "Parcel arrived damaged");
  typeIn(P, byId("newCardSituation"), "The parcel came crushed; the team sends a replacement.");
  await ACTS["ai-ask"](btn("situation", "", ""));
  const going = ACTS["ai-send"](btn("situation", "", ""));
  typeIn(P, byId("newCardBody"), "We are sorry. A replacement leaves today.");
  sent.res({ error: null, draft: { id: "d-9", job: "situation", fields: { title: { en: "Damaged parcel" }, body: { en: "Model words." }, shelf: "returns", requests: [] } } });
  await going;
  const drafted = P.node("#edw-card").innerHTML.indexOf('data-ai-d="title"') >= 0;
  await ACTS["ai-discard"]({ getAttribute: (k) => (k === "data-draft" ? "d-9" : null) });
  const t = byId("newCard"), b = byId("newCardBody");
  return { drafted, ok: !!(drafted && t && b && t.value === "Parcel arrived damaged" && b.value === "We are sorry. A replacement leaves today."),
    said: "title " + JSON.stringify(t && t.value) + ", text " + JSON.stringify(b && b.value) };
}
async function as51run(source) {
  const sent = later(), saves = [];
  let disk = { en: "We refund within five days." };
  const answer = (patch) => { disk = Object.assign({}, disk, (patch.body || {})); return { error: null, edited: true, counts: {}, lint: { errors: 0, warnings: 0 }, awaiting: 0,
    card: { id: "c1", shelf: "returns", title: { en: "Late refund" }, body: Object.assign({}, disk) } }; };
  const { S, P, ACTS } = cardPage(SET, { aiJobSend: async () => sent.p,
    saveCard: (dir, id, patch) => { const d = later(); saves.push({ patch, d }); return d.p; } }, "en", source);
  const field = liveFields(P, "#cardEditor"), en = () => field((f) => f.attrs["data-f"] === "body" && f.attrs["data-l"] === "en");
  P.node("#cardEditor").outerHTML = P.page.__get("editorHtml")(P.page.__get("cardById")("c1"));
  await ACTS["ai-ask"](btn("language", "c1", "pl"));
  const going = ACTS["ai-send"](btn("language", "c1", "pl"));
  typeIn(P, en(), "We refund within five days. A");
  await wait(420);                                    /* the 350 ms pause: save 1 goes with "... A" */
  typeIn(P, en(), "We refund within five days. A B");  /* typed while save 1 is out */
  saves[0].d.res(answer(saves[0].patch));
  await wait(5);
  sent.res({ error: null, draft: { id: "d-1", job: "language", card: "c1", lang: "pl", fields: { body: { pl: "Zwrot w pięć dni." } } } });
  await going;
  typeIn(P, en(), en().value + "x");
  await wait(420);
  for (let i = 0; i < 5 && saves.some((s) => !s.done); i++) { saves.filter((s) => !s.done).forEach((s) => { s.done = true; s.d.res(answer(s.patch)); }); await wait(5); }
  return { ok: disk.en === "We refund within five days. A Bx", said: JSON.stringify(disk.en) };
}
await block(async () => {
  const r = await as50run();
  check(r.ok, "as50 a situation's draft arriving in the new card's window, then Discard, gives back the title and the text typed in it: "
    + r.said + " (the draft was on the cover: " + r.drafted + ")");
});
await block(async () => {
  const r = await as51run();
  check(r.ok, "as51 a language's draft landing after a save answered and before the newer typing is saved keeps that typing in the field and on"
    + " disk: " + r.said);
});
/* as50p, as51p: each deciding line made void turns its own leg red, and no other. A line is found by its plant mark and replaced whole. */
{
  const plant = (mark, to) => pageLine(ROOT, mark, to);
  const PLANTS = [
    /* MOVED (board 1018, H): the typing is staged in the new card's window, one line (ceStage, which carries nc-hold now), and the
       form is drawn from it. Was: nc-hold on paintCoverOnly's line that held the form's typing behind the draft ("if (ncDrafted())
       void 0;") and nc-back on the line that gave it back ("else if (ncHeld) ncHeld = null;"), both turning as50 red; nc-back went
       with the cover. */
    { mark: "nc-hold", to: "    void 0;", red: "as50", green: "as51" },
    { mark: "save-keeps-typing", to: "      if (newer) void 0;", red: "as51", green: "as50" },
  ];
  const RUN = { as50: as50run, as51: as51run };
  for (const pl of PLANTS) {
    await block(async () => {
      if (process.env.ETIUDA_PLANTS === "off") { process.stdout.write("  NOT RUN " + pl.red + "p plant:" + pl.mark + " proof (ETIUDA_PLANTS=off)\n"); return; }
      const src = plant(pl.mark, pl.to);
      const red = src ? await RUN[pl.red](src) : null, green = src ? await RUN[pl.green](src) : null;
      check(!!src && !red.ok && green.ok, pl.red + "p plant:" + pl.mark + " made void turns " + pl.red + " red (" + (red && red.said) + ") and leaves " + pl.green
        + " green (" + (green && green.ok) + ")");
    });
  }
}

/* ==== WHAT THE LINE SHOWS IS WHAT GOES ==============================================================================
   as52 to as54, the shell's side; the page's own drawing and a real hand in the boxes are tests/ai-line.mjs. */
const SERVICES = [["openai", ""], ["anthropic", ""], ["google", ""], ["azure", "https://az.example.test/openai/v1/"], ["compatible", "https://gateway.example.test/llm/v1/"]];
/** A recorded request's own strings: the instruction, the message, and every other string its body holds, by path. */
function requestSays(body) {
  const doc = JSON.parse(body), rest = {};
  const chatLike = Array.isArray(doc.messages);
  const system = chatLike && doc.messages[0].role === "system" ? doc.messages[0].content : doc.system !== undefined ? doc.system : doc.system_instruction;
  const user = chatLike ? doc.messages[doc.messages.length - 1].content : doc.input;
  (function walk(v, at) {
    if (typeof v === "string") { if (v !== system && v !== user) rest[at] = v; } else if (v && typeof v === "object") Object.keys(v).forEach((k) => walk(v[k], at + "." + k));
  })(doc, "");
  return { system, user, rest, turns: chatLike ? doc.messages.length : 1 };
}
const ODD = "Kiedy paczka wraca \u2028 \"uszkodzona\" <b>&amp;</b>\r\nzwracamy\tca\u0142o\u015b\u0107 \ud83d\udce6.";
async function shownRun(mainOverride) {
  const s = shellSection(null, mainOverride), off = [];
  const id = (await Studio.addCard(dir, returns, "Two lines", "First line.\r\nSecond \"line\" <i>here</i>.")).card.id;
  const JOBS = [["language", id, "pl", "", ""], ["situation", "", "", ODD, returns], ["situation", "", "", "Nothing chosen.", ""], ["import", "", "", PASTED, ""], ["import", "", "", T61300, ""]];
  for (const [provider, endpoint] of SERVICES) {
    await call(s, "studio:ai-save", provider, endpoint, "m-9", "k-secret-99", false);
    for (const job of JOBS) {
      const n = s.sent.length, named = provider + " " + job[0] + " " + (job[3] || job[1]).slice(0, 12);
      s.answer((b) => { const t = requestSays(b); const x = JSON.stringify({ cards: (String(t.user).match(/Customer reply \d+:\n[^\n]+/g) || []).map((m, i) =>
        ({ title: { en: "R" + i }, category: "returns", categoryLabel: { en: "Returns" }, intents: [], bodies: [{ lang: "en", spans: [{ text: m.split("\n")[1] }] }] })) });
        return { status: 200, bytes: Buffer.from(JSON.stringify(provider === "anthropic" ? { content: [{ type: "text", text: x }] }
          : provider === "google" ? { status: "completed", steps: [{ type: "model_output", content: [{ type: "text", text: x }] }] } : { choices: [{ message: { content: x } }] })) }; });
      const l = (await call(s, "studio:ai-job-line", dir, ...job)).line || {};
      if (s.sent.length !== n) off.push(named + ": the line sent something");
      await call(s, "studio:ai-job-send", dir, ...job, l.stamp);
      const went = s.sent.slice(n).map((r) => requestSays(r.body));
      let upTo = 0;
      went.forEach((r, i) => {
        if (typeof l.instruction !== "string" || r.system !== l.instruction) off.push(named + ": the instruction sent is not the one shown");
        if (job[0] === "import") {
          const at = String(l.message).indexOf(r.user); /* a part asked twice is the same stretch */
          if (typeof l.message !== "string" || at < 0 || l.message.slice(upTo, Math.max(upTo, at)).trim()) off.push(named + ": part " + i + " is not a stretch of what was shown"); else upTo = Math.max(upTo, at + r.user.length);
        } else if (r.user !== l.message) off.push(named + ": the message sent is not the one shown");
        const beside = Object.keys(r.rest).filter((k) => !/role$/.test(k));
        if (beside.join() !== ".model" || r.rest[".model"] !== l.model || r.turns > 2) off.push(named + ": beside it went " + JSON.stringify(r.rest));
      });
      if (!went.length || (job[0] === "import" ? upTo !== String(l.message).length : went.length !== 1)) off.push(named + ": " + went.length + " request(s), " + upTo + " characters");
      if (job[3] && typeof l.message === "string" && l.message.indexOf(job[3].replace(/\r\n/g, "\n").trim()) < 0) off.push(named + ": the words asked with are not shown whole");
    }
  }
  return off;
}
await block(async () => {
  const off = await shownRun();
  check(off.length === 0, "as52 for each of the " + SERVICES.length + " services and each kind of request the message and the instruction the shell hands the"
    + " network are, character for character, the ones the line was given to show, an import's parts stretches of the text that together are all of"
    + " it, and the model's name is the only other string in the body: " + JSON.stringify(off.slice(0, 4)));
});
async function refusedRun(mainOverride) {
  const s = shellSection(null, mainOverride);
  const set = (ep, model) => call(s, "studio:ai-save", "compatible", ep, model, "k-1", false);
  const A = "https://one.example.test/v1/", out = {};
  s.answer(() => chat("{}"));
  await set(A, "m-1");
  const words = "The parcel came late.", line = async (w, cat) => (await call(s, "studio:ai-job-line", dir, "situation", "", "", w, cat)).line.stamp;
  const send = async (name, w, cat, stamp) => { const n = s.sent.length; const r = await call(s, "studio:ai-job-send", dir, "situation", "", "", w, cat, stamp);
    out[name] = (r.failed && r.failed.why) + " " + (s.sent.length - n); };
  await send("no stamp", words, returns, "");
  const st = await line(words, returns);
  await send("other words", words + " Twice.", returns, st);
  await send("other category", words, other, st);
  await set(A, "m-2"); await send("other model", words, returns, st);
  await set("https://two.example.test/v1/", "m-1"); await send("other host", words, returns, st);
  await set(A, "m-1");
  const tag = (await Studio.addTag(dir, "request", { en: "Asks for a pickup", pl: "Prosi o odbiór" })).tag.id;
  await send("other scenarios", words, returns, st);
  await Studio.deleteTag(dir, tag);
  const im = (await call(s, "studio:ai-job-line", dir, "import", "", "", PASTED, "")).line.stamp, n = s.sent.length;
  const r = await call(s, "studio:ai-job-send", dir, "import", "", "", PASTED + " More.", "", im);
  out["other import text"] = (r.failed && r.failed.why) + " " + (s.sent.length - n);
  await send("as shown", words, returns, st);
  return out;
}
const REFUSED = ["no stamp", "other words", "other category", "other model", "other host", "other scenarios", "other import text"];
await block(async () => {
  const r = await refusedRun();
  check(REFUSED.every((k) => r[k] === "changed 0") && /^\w+ 1$/.test(r["as shown"]) && !/^changed/.test(r["as shown"]),
  "as53 the shell makes no request whose text, host or model is not the one shown, nor one that names nothing shown, and makes the one that is: " + JSON.stringify(r));
});
/* as56: the importer handed a text that is not the one shown, a fault put in on purpose: its parts are judged one by one. */
async function partRun(mainOverride) {
  const swapped = (mainOverride || MAIN_TEXT).replace("      text: got.parts.text,\n      ask: counted,", '      text: "Words nobody was shown.",\n      ask: counted,');
  const s = shellSection(null, swapped);
  await call(s, "studio:ai-save", "compatible", "https://one.example.test/v1/", "m-1", "k-1", false);
  s.answer(() => chat(IMPORT_ANSWER));
  const r = await press(s, dir, "import", "", "", PASTED, "");
  return { put: swapped !== (mainOverride || MAIN_TEXT), sent: s.sent.length, why: r.failed && r.failed.why };
}
await block(async () => {
  const r = await partRun();
  check(r.put && r.sent === 0 && r.why === "changed", "as56 an import's part that is no stretch of the text shown is not sent, though the press was right: " + JSON.stringify(r));
});
/* as54: the page. `kinds` are the ways what a request carries can change under a standing line; none leaves Send on the screen or makes a send. */
async function droppedRun(source) {
  const left = [], words = "The parcel came crushed.";
  const fire = (P, type, target) => P.doc.heard.filter((h) => h.type === type).forEach((h) => h.fn({ type, target, preventDefault() {}, stopPropagation() {} }));
  const situation = async (name, change) => {
    const { S, P, ACTS, asked } = cardPage(SET, {}, "en", source);
    const field = liveFields(P, "#edw-card"), byId = (id) => field((f) => f.id === id);
    S.open.counts = { cards: 2, intents: 0, cats: 2, langs: 2 };
    S.open.draft.tags.push({ id: "billing", kind: "shelf", label: { en: "Billing" } });
    S.err = null;
    ACTS["card-new"]();
    typeIn(P, byId("newCardSituation"), words);
    const b = btn("situation", "", ""), drawn = () => P.page.__get("aiJobHtml")("situation", {});
    await ACTS["ai-ask"](b);
    if (!/data-act="ai-send"/.test(drawn())) { left.push(name + ": no line to begin with"); return; }
    await change({ S, P, ACTS, byId });
    const still = !!(S.aiJob["situation||"] && S.aiJob["situation||"].state === "line"), seen = /data-act="ai-send"/.test(drawn());
    await ACTS["ai-send"](b);
    if (still || seen || asked.some((a) => a[0] === "send")) left.push(name + ": line " + still + ", Send drawn " + seen + ", sent " + asked.filter((a) => a[0] === "send").length);
  };
  await situation("typing", ({ P, byId }) => typeIn(P, byId("newCardSituation"), words + " Twice."));
  await situation("emptied", ({ P, byId }) => typeIn(P, byId("newCardSituation"), ""));
  await situation("another category", ({ P, byId }) => { const c = byId("newCardCat"); c.value = "billing"; fire(P, "input", c); fire(P, "change", c); });
  await situation("a reply shown as an example", ({ S, P }) => { S.open.draft.cards[1].body.en = "Sent today."; P.page.__get("paintStatus")(); });
  await situation("a scenario", ({ S, P }) => { S.open.draft.tags.push({ id: "r9", kind: "request", clause: { en: "asks" } }); P.page.__get("paintStatus")(); });
  await situation("another catalog", ({ S, P }) => { S.open = Object.assign({}, S.open, { dir: "E" }); P.page.__get("paintStatus")(); });
  await situation("another model", async ({ ACTS, S, P }) => { P.page.__get("API").aiSave = async () => Object.assign({}, SET, { model: "m-8" }); await P.page.__get("aiSave")({ model: "m-8" }, ""); void S; void ACTS; });
  /* the box filled by a program, no event with it: the press finds it and sends nothing */
  { const { S, P, ACTS, asked } = cardPage(SET, {}, "en", source);
    const field = liveFields(P, "#edw-card");
    S.open.counts = { cards: 2, intents: 0, cats: 1, langs: 2 }; S.err = null;
    ACTS["card-new"]();
    typeIn(P, field((f) => f.id === "newCardSituation"), words);
    await ACTS["ai-ask"](btn("situation", "", ""));
    field((f) => f.id === "newCardSituation").value = "Put there by a program.";
    await ACTS["ai-send"](btn("situation", "", ""));
    if (asked.some((a) => a[0] === "send") || S.aiJob["situation||"]) left.push("a programmatic fill: sent " + asked.filter((a) => a[0] === "send").length); }
  /* the language's own source text, and the paste box */
  { const { S, ACTS, asked, P } = cardPage(SET, {}, "en", source);
    await ACTS["ai-ask"](btn("language", "c1", "pl"));
    S.open.draft.cards[0].body.en = "We refund within nine days."; P.page.__get("paintStatus")();
    const still = !!S.aiJob["language|c1|pl"];
    await ACTS["ai-send"](btn("language", "c1", "pl"));
    if (still || asked.some((a) => a[0] === "send")) left.push("the reply a translation is asked from: line " + still); }
  for (const [name, change] of [["the paste box", (im) => { im.doc.text = "Other replies"; }], ["another catalog's import", (im) => { im.key = "E"; }]]) {
    const { ACTS, asked, door, im, paste } = importPage(SET, {}, "en", source);
    paste("Some replies");
    await ACTS["ai-ask"](btn("import", "", ""));
    const was = /data-act="ai-send"/.test(door());
    change(im());
    const seen = /data-act="ai-send"/.test(door());
    await ACTS["ai-send"](btn("import", "", ""));
    if (!was || seen || asked.some((a) => a[0] === "send")) left.push(name + ": Send drawn " + seen);
  }
  return left;
}
await block(async () => {
  const left = await droppedRun();
  check(left.length === 0, "as54 whatever a request carries changed under a standing line (the words typed, emptied or put there by a program, the category, a reply"
    + " it shows, a scenario, the catalog, the model, the reply translated, the paste box, the import's catalog) takes Send away until Ask is pressed"
    + " again, and nothing is sent: " + JSON.stringify(left));
});
await block(async () => {
  const { editor, ACTS } = cardPage(SET, { aiJobLine: async () => ({ error: null, line: { host: "g.test", model: "m-7", chars: 9, examples: 0, refusal: null, stamp: "s",
    message: "A <b>reply</b> & more\n" + "long ".repeat(4000) + "END", instruction: "Say it in \"Polish\"." } }) });
  await ACTS["ai-ask"](btn("language", "c1", "pl"));
  const h = editor(), pre = Array.from(h.matchAll(/<div class="ai-shown"[^>]*>([\s\S]*?)<\/div>/g), (m) => unent(m[1]));
  check(pre.length === 2 && pre[0] === "A <b>reply</b> & more\n" + "long ".repeat(4000) + "END" && pre[1] === "Say it in \"Polish\"."
    && h.indexOf('class="ai-shown"') < h.indexOf('data-act="ai-send"'),
  "as55 the line shows the whole message, long or short, and the whole instruction, before Send: " + pre.map((x) => x.length).join(" and ") + " characters");
});
/* as57 and as58: a reply whose language took a text while its draft waited. */
await block(async () => {
  sh.answer(() => chat('{"title": "Zagubiona", "body": "Szukamy jej teraz."}'));
  const id = (await Studio.addCard(dir, returns, "Lost parcel", "We look for it now.")).card.id;
  const d = (await press(sh, dir, "language", id, "pl", "", "")).draft;
  const own = "Szukamy przesyłki, napisane ręcznie.", body = () => JSON.parse(readDraft(dir)).cards.find((c) => c.id === id).body.pl;
  await Studio.saveCard(dir, id, { body: { pl: own } });
  const before = readDraft(dir), waits = async () => (await Studio.modelDrafts(dir)).drafts.some((x) => x.id === d.id);
  const take = (over) => call(sh, "studio:ai-draft-accept", dir, d.id, ["pl"], [d.fields.title.pl], [d.fields.body.pl], "", [], over);
  const plain = await take(undefined), kept = readDraft(dir) === before && (await waits());
  await Studio.saveCard(dir, id, { body: { pl: own + " Jeszcze raz." } });
  const stale = await take(own), keptTwo = body() === own + " Jeszcze raz." && (await waits());
  const chosen = await take(own + " Jeszcze raz."), took = body() === d.fields.body.pl && !(await waits());
  check(!!plain.error && kept && !!stale.error && keptTwo && !chosen.error && took,
    "as57 Accept writes over no text: where the language has one now it is refused, the draft still waiting; over a text changed since it was shown too;"
    + " and over exactly the text the person was shown, once they chose that: " + JSON.stringify([plain.error, stale.error, chosen.error || null]));
});
async function bothDrawn(src) {
  const asked = [], { P, S, editor, ACTS } = cardPage(SET, { aiDraftAccept: async (...a) => { asked.push(a); return { error: "x" }; } }, "en", src);
  S.open.draft.cards[0].body.pl = "Napisane ręcznie."; S.open.counts = { cards: 2, intents: 0, cats: 1, langs: 2 }; S.err = null;
  S.aiDrafts = { dir: "D", drafts: [{ id: "d-5", job: "language", card: "c1", lang: "pl", fields: { title: { pl: "T" }, body: { pl: "Od modelu." } } }] };
  const h = editor(), m = h.match(/<button[^>]*data-act="ai-accept"[^>]*>/);
  await ACTS["ai-accept"]({ getAttribute: (k) => (m && (m[0].match(new RegExp(k + '="([^"]*)"')) || [])[1]) || null });
  /* typed in the window while the draft was on its way, and not saved */
  const sent = asked.length, c1 = S.open.draft.cards[0], E = P.page.__get("edsMake")(), typed = "Wpisane, nie zapisane.";
  delete c1.body.pl;
  const copy = (pl) => ({ id: "c1", shelf: "returns", title: Object.assign({}, c1.title), body: Object.assign({}, c1.body, pl ? { pl } : {}) });
  P.page.__get("EDS").open(E.st, "card", "c1");
  E.win.card = { kind: "card", id: "c1", lang: "pl", folds: {}, hold: { card: copy(typed), base: copy(""), patch: { body: { pl: typed } } } };
  const h2 = editor(), n = h2.match(/<button[^>]*data-act="ai-accept"[^>]*>/);
  try { await ACTS["ai-accept"]({ getAttribute: (k) => (n && (n[0].match(new RegExp(k + '="([^"]*)"')) || [])[1]) || null }); } catch (e) { /* what is drawn after the press is not this check's */ }
  const held = { drawn: /data-f="body"[^>]*data-l="pl"[^>]*>Wpisane, nie zapisane\.</.test(h2) && /data-ai-d="body"[^>]*>Od modelu\.</.test(h2), kept: asked.length === sent, said: /Save or cancel them first/.test(String(S.err || "")) };
  return { held, own: /data-f="body"[^>]*data-l="pl"[^>]*>Napisane ręcznie\.</.test(h), drafted: /data-ai-d="body"[^>]*>Od modelu\.</.test(h), discard: /data-act="ai-discard"/.test(h),
    accept: />Accept</.test(h), over: (asked[0] || [])[7] };
}
const bothOk = (r) => r.held.drawn && r.held.kept && r.held.said && r.own && r.drafted && r.discard && !r.accept && r.over === "Napisane ręcznie.";
await block(async () => {
  const r = await bothDrawn();
  check(bothOk(r), "as58 a draft waiting over a language that has a text now is drawn beside that text, with no plain Accept, and the press that takes it names the text it was shown over; one typed in the window and not saved is drawn too, and the press then sends nothing and says so: " + JSON.stringify(r));
});
copyPlants({ root: ROOT, self: fileURLToPath(import.meta.url), label: "ai-surfaces", onlyVar: "AI_SURFACES_ONLY", check: (ok, line) => check(ok, "as57p " + line),
  skip: (line) => process.stdout.write("  NOT RUN as57p " + line + "\n"), timeout: 240000, plants: [{ mark: "ai-accept-over", leg: "as57", rel: "src/studio.mjs", line: "    void over;" }] });
if (process.env.ETIUDA_PLANTS === "off") process.stdout.write("  NOT RUN as52p to as54p, as58p (ETIUDA_PLANTS=off)\n");
else {
  await block(async () => {
    const to = MAIN_TEXT.replace("message: got.shown.body", "message: got.parts.text");
    const off = await shownRun(to);
    check(to !== MAIN_TEXT && off.length > 0, "as52p plant: a line given the words alone, without the examples and names that go with them, turns as52 red (" + off.length + ")");
  });
  await block(async () => {
    const to = MAIN_TEXT.replace(/^.*\/\* plant:ai-line-changed \*\/.*$/m, "");
    const r = await refusedRun(to);
    check(to !== MAIN_TEXT && REFUSED.every((k) => / [1-9]\d*$/.test(r[k])), "as53p plant:ai-line-changed made void turns as53 red, each of them sent: " + JSON.stringify(r));
  });
  await block(async () => {
    const to = MAIN_TEXT.replace(/^.*\/\* plant:ai-part-shown \*\/.*$/m, ""), r = await partRun(to);
    check(to !== MAIN_TEXT && r.put && r.sent > 0, "as56p plant:ai-part-shown made void turns as56 red, the part sent: " + JSON.stringify(r));
  });
  await block(async () => {
    const src = pageLine(ROOT, "ai-both-drawn", "    const own = text(c.title, l).trim(), there = \"\";"), r = src ? await bothDrawn(src) : null;
    check(!!r && !bothOk(r), "as58p plant:ai-both-drawn made void turns as58 red: " + JSON.stringify(r));
  });
  await block(async () => {
    const src = pageLine(ROOT, "ai-unsaved-holds", "      void 0;"), r = src ? await bothDrawn(src) : null;
    check(!!r && !r.held.kept, "as58p plant:ai-unsaved-holds made void turns as58 red: " + JSON.stringify(r && r.held));
  });
  await block(async () => {
    const src = pageLine(ROOT, "ai-line-stands", "    return true;"), left = src ? await droppedRun(src) : [];
    check(!!src && left.length >= 8, "as54p plant:ai-line-stands made void turns as54 red: " + left.length + " ways");
  });
}

/* ==== A MANAGED COMPUTER: THE ORGANISATION'S AI SERVICE OR NONE ======================================================= */
const POLICY_HEAD = "HKEY_LOCAL_MACHINE\\SOFTWARE\\Policies\\Etiuda";
const policyText = (o) => ["", POLICY_HEAD].concat(Object.entries(o).map(([k, v]) => "    " + k + "    " + (typeof v === "number" ? "REG_DWORD    0x" + v : "REG_SZ    " + v))).join("\r\n");
const ORG_URL = "https://org.example.test/v1/", MINE_URL = "https://mine.example.test/v1/";
const NAMED = { Managed: 1, AiProvider: "openai", AiEndpoint: ORG_URL, AiModel: "org-m" };
const MINE = ["compatible", MINE_URL, "my-m", "my-key-9"];
const fileText = (s, n) => { try { return fs.readFileSync(path.join(s.userData, n), "utf8"); } catch { return null; } };
const ownFiles = (s) => fileText(s, "ai-service.json") + "\n" + fileText(s, "ai-key.json");
const frameOf = (r) => (r && r.said ? r.said.frame : r && r.error ? r.error : "taken");
const C = await import(pathToFileURL(path.join(ROOT, "src", "customer-ai.mjs")).href);
/** A shell where the person saved their own service before the organisation's settings arrived. */
async function managedShell(rows) {
  let pol = "";
  const s = shellSection(() => pol);
  s.answer(() => chat("ok"));
  await call(s, "studio:ai-save", ...MINE, false);
  const mine = ownFiles(s);
  const set = (r) => { pol = r === null ? null : r === "" ? "" : policyText(r); };
  set(rows);
  return { s, set, mine, kept: () => ownFiles(s) === mine && mine.indexOf("my-m") >= 0 };
}
const reached = (s) => s.sent.map((q) => q.to + " " + (q.headers.authorization || "no key") + " " + JSON.parse(q.body).model);
await block(async () => {
  const { s, set, kept } = await managedShell(Object.assign({ AiKey: "org-key-1" }, NAMED));
  const seen = await call(s, "studio:ai-settings");
  const test = await call(s, "studio:ai-test");
  const tries = [["compatible", MINE_URL, "my-m", "", false], ["openai", MINE_URL, "org-m", "", false], ["openai", ORG_URL, "my-m", "", false],
    ["", "", "", "", false], ["openai", ORG_URL, "org-m", "typed-key", false], ["openai", ORG_URL, "org-m", "", true]];
  const refused = [];
  for (const t of tries) refused.push(frameOf(await call(s, "studio:ai-save", ...t)));
  const held = kept() && fileText(s, "ai-key-managed.json") === null;
  s.answer(() => ({ status: 401, bytes: Buffer.from("{}") }));
  const no = await call(s, "studio:ai-test");
  set("");
  const back = await call(s, "studio:ai-settings");
  check(seen.org === true && seen.offered === true && seen.provider === "openai" && seen.address === ORG_URL && seen.model === "org-m" && !test.error
    && reached(s)[0] === ORG_URL + "chat/completions Bearer org-key-1 org-m" && refused.every((f) => f === C.SAID.managed) && held
    && frameOf(no) === C.SAID.keyOrg && back.org === undefined && back.provider === "compatible" && back.endpoint === MINE_URL && back.hasKey === true,
  "as60 managed, a service named: the organisation's is asked with its key; a save of any other service, address, model or key is refused"
    + " and the person's two files stay as they were, to count again when Managed goes: " + JSON.stringify([reached(s)[0], refused.filter((f) => f !== C.SAID.managed), held, frameOf(no), back.provider]));
});
await block(async () => {
  const cases = [["nothing named", { Managed: 1 }], ["address and model but no service", { Managed: 1, AiEndpoint: ORG_URL, AiModel: "org-m" }],
    ["an unknown service", Object.assign({}, NAMED, { AiProvider: "someone-else" })], ["an address Studio cannot use", Object.assign({}, NAMED, { AiEndpoint: "http://org.example.test/v1/" })],
    ["a service with no address of its own and none given", { Managed: 1, AiProvider: "compatible", AiModel: "org-m" }],
    ["a key Studio cannot use", Object.assign({}, NAMED, { AiKey: 1 })]];
  const got = [];
  for (const [name, rows] of cases) {
    const { s, kept } = await managedShell(rows);
    const seen = await call(s, "studio:ai-settings"), test = await call(s, "studio:ai-test");
    const key = await call(s, "studio:ai-save", seen.provider, seen.endpoint, seen.model, "typed-key", false);
    if (!(seen.offered === false && seen.hasKey === false && frameOf(test) === C.SAID.noneOrg && frameOf(key) === C.SAID.noneOrg && s.sent.length === 0 && kept())) {
      got.push(name + ": " + JSON.stringify([seen.offered, seen.hasKey, frameOf(test), frameOf(key), s.sent.length, kept()]));
    }
  }
  const half = await managedShell({ Managed: 1, AiProvider: "openai", AiEndpoint: ORG_URL });
  const t = await call(half.s, "studio:ai-test");
  const seen = await call(half.s, "studio:ai-settings");
  check(got.length === 0 && frameOf(t) === C.SAID.modelOrg && seen.model === "" && seen.offered === true && half.s.sent.length === 0,
  "as61 managed, nothing usable named: no service is offered, nothing is asked and no key is taken, and nothing is filled from the"
    + " person's, a model left out included: " + JSON.stringify([got, frameOf(t), seen.model]));
});
await block(async () => {
  const { s, set, mine, kept } = await managedShell(NAMED);
  const before = await call(s, "studio:ai-settings");
  await call(s, "studio:ai-test");
  const took = await call(s, "studio:ai-save", "openai", ORG_URL, "org-m", "given-key", false);
  await call(s, "studio:ai-test");
  const apart = kept() && fileText(s, "ai-key-managed.json") !== null && fileText(s, "ai-key-managed.json").indexOf("given-key") < 0;
  set(Object.assign({}, NAMED, { AiEndpoint: "https://org-two.example.test/v1/" }));
  const moved = await call(s, "studio:ai-settings");
  await call(s, "studio:ai-test");
  await call(s, "studio:ai-save", "openai", "https://org-two.example.test/v1/", "org-m", "given-two", false);
  await call(s, "studio:ai-save", "openai", "https://org-two.example.test/v1/", "org-m", "", true);
  const gone = fileText(s, "ai-key-managed.json") === null && kept();
  check(before.hasKey === false && took.error === null && took.hasKey === true && apart && moved.hasKey === false && gone
    && reached(s).join("|") === ORG_URL + "chat/completions no key org-m|" + ORG_URL + "chat/completions Bearer given-key org-m|https://org-two.example.test/v1/chat/completions no key org-m",
  "as62 managed, a service and no key: the person's key for another address is neither sent nor lost; the key they enter is kept apart,"
    + " goes to that address alone, and Forget takes it: " + JSON.stringify([reached(s), apart, gone, !!mine]));
});
await block(async () => {
  /* a card of its own: an earlier check has written the other's Polish */
  const asked = (await Studio.addCard(dir, returns, "Missing label", "The label is on its way.")).card.id;
  const shown = await managedShell("");
  const l = await call(shown.s, "studio:ai-job-line", dir, "language", asked, "pl", "", "");
  shown.set(Object.assign({ AiKey: "org-key-1" }, NAMED));
  const late = await call(shown.s, "studio:ai-job-send", dir, "language", asked, "pl", "", "", l.line.stamp);
  const flight = await managedShell("");
  flight.s.answer(() => { flight.set(Object.assign({ AiKey: "org-key-1" }, NAMED)); return chat('{"title": "Zwrot", "body": "Zwracamy w pięć dni."}'); });
  const r = await press(flight.s, dir, "language", asked, "pl", "", "");
  const next = await call(flight.s, "studio:ai-job-line", dir, "language", asked, "pl", "", "");
  if (r.draft) await call(flight.s, "studio:ai-draft-discard", dir, r.draft.id);
  check(!!l.line && late.failed && late.failed.why === "changed" && shown.s.sent.length === 0 && flight.s.sent.length === 1
    && flight.s.sent[0].to === MINE_URL + "chat/completions" && !!r.draft && r.draft.service === "compatible" && r.draft.model === "my-m" && next.line.host === "org.example.test",
  "as63 Managed arriving between the line and Send sends nothing; arriving while a request is out, the request finishes and its draft names"
    + " the service it went to, and the next line names the organisation's: " + JSON.stringify([late.failed, shown.s.sent.length, r.draft && [r.draft.service, r.draft.model], next.line && next.line.host]));
});
await block(async () => {
  const s = shellSection(() => null);
  fs.writeFileSync(path.join(s.userData, "ai-service.json"), JSON.stringify({ provider: MINE[0], endpoint: MINE[1], model: MINE[2] }));
  const seen = await call(s, "studio:ai-settings"), test = await call(s, "studio:ai-test");
  const key = await call(s, "studio:ai-save", "", "", "", "typed-key", false);
  check(seen.org === true && seen.unread === true && seen.offered === false && seen.provider === "" && seen.said.length === 1
    && frameOf(test) === seen.said[0].said.frame && frameOf(key) === seen.said[0].said.frame && s.sent.length === 0 && fileText(s, "ai-key-managed.json") === null,
  "as64 while the organisation's settings are unread, no service is offered, nothing is asked and no key is taken, in the unread sentence: "
    + JSON.stringify([seen.provider, seen.offered, frameOf(test), frameOf(key)]));
});

await block(async () => {
  /* the organisation names the very address the person's key was saved for */
  const { s, set, mine, kept } = await managedShell({ Managed: 1, AiProvider: "compatible", AiEndpoint: MINE_URL, AiModel: "org-m" });
  const before = await call(s, "studio:ai-settings");
  await call(s, "studio:ai-test");
  await call(s, "studio:ai-save", "compatible", MINE_URL, "org-m", "", true);
  const left = kept();
  await call(s, "studio:ai-save", "compatible", MINE_URL, "org-m", "given-key", false);
  await call(s, "studio:ai-test");
  await call(s, "studio:ai-save", "compatible", MINE_URL, "org-m", "", true);
  const after = await call(s, "studio:ai-settings");
  set("");
  await call(s, "studio:ai-test");
  check(before.hasKey === false && left && after.hasKey === false && kept() && fileText(s, "ai-key-managed.json") === null
    && reached(s).join("|") === MINE_URL + "chat/completions no key org-m|" + MINE_URL + "chat/completions Bearer given-key org-m|" + MINE_URL + "chat/completions Bearer my-key-9 my-m",
  "as70 managed, at the very address the person's key was saved for, that key is neither sent nor removed: only the one entered while managed"
    + " counts, and theirs counts again when Managed goes: " + JSON.stringify([before.hasKey, left, after.hasKey, reached(s), !!mine]));
});
await block(async () => {
  const rows = { Managed: 1, AiProvider: "secret-service", AiEndpoint: "http://secret-host.example.test/", AiModel: "org-m", AiKey: 1 };
  const logged = async (given) => {
    const s = shellSection(() => policyText(given)), lines = [], write = process.stderr.write;
    process.stderr.write = (t) => { lines.push(String(t)); return true; };
    try { await call(s, "studio:ai-settings"); await call(s, "studio:ai-settings"); } finally { process.stderr.write = write; }
    return lines.join("");
  };
  const managed = await logged(rows), own = await logged(Object.assign({}, rows, { Managed: "0" }));
  const named = ["AiProvider", "AiEndpoint", "AiKey"].map((n) => managed.split(n).length - 1);
  check(named.join() === "1,1,1" && !/secret|example\.test|0x1|org-m/.test(managed) && own === "",
  "as71 on a managed computer each setting that cannot be used is named in the log, once and without what it holds: " + JSON.stringify([named, managed, own]));
});

const ORG_SET = Object.assign({}, SET, { provider: "openai", endpoint: ORG_URL, address: ORG_URL, model: "org-m", org: true, offered: true, unread: false,
  managed: { provider: true, endpoint: true, model: true, key: true } });
const NO_ORG = Object.assign({}, ORG_SET, { provider: "", endpoint: "", address: "", model: "", hasKey: false, offered: false,
  managed: { provider: false, endpoint: false, model: false, key: false } });
const DESIGNER = [
  ["The organisation's IT department chose this AI service, and only it can change it.", "Tę usługę AI wybrał dział IT organizacji i\u00a0tylko on może ją zmienić."],
  ["Enter the key you were given for this service.", "Należy wpisać klucz otrzymany do tej usługi."],
  ["No AI service is available here. The organisation's IT department can set one.", "Usługa AI nie jest tu dostępna. Może ją ustawić dział IT organizacji."],
  ["No model is named for the AI service, so nothing was sent. The organisation's IT department can name one.", "Dla usługi AI nie wskazano modelu, więc nic nie zostało wysłane. Może go wskazać dział IT organizacji."],
  ["The AI service did not accept the key it was given, status {STATUS}. The organisation's IT department can check it.", "Usługa AI nie przyjęła podanego klucza, kod {STATUS}. Może go sprawdzić dział IT organizacji."],
];
const CHOSE = DESIGNER[0][0], ENTER = DESIGNER[1][0], NONE_HERE = DESIGNER[2][0];
const sectionOf = (P) => P.page.__get("SX_SECTIONS").find((x) => x.id === "ai");
await block(async () => {
  const pg = settingsPage(ORG_SET), h = pg.html(), t = textOf(h);
  const given = settingsPage(Object.assign({}, ORG_SET, { hasKey: false, managed: { provider: true, endpoint: true, model: true, key: false } })).html();
  const kept = settingsPage(Object.assign({}, ORG_SET, { managed: { provider: true, endpoint: true, model: true, key: false } })).html();
  const noModel = textOf(settingsPage(Object.assign({}, ORG_SET, { model: "" })).html());
  const stored = tableSaid("Stored on this computer, encrypted").en;
  check(t.indexOf(CHOSE) >= 0 && t.indexOf(CHOSE) < t.indexOf("OpenAI") && t.indexOf(ORG_URL) > 0 && t.indexOf("org-m") > 0 && !/<select|<input|data-ai-f=/.test(h)
    && !/Set by the organisation(?! in Group Policy)|Etiuda administrator/.test(t) && /data-act="ai-test"/.test(h) && !!sectionOf(pg.P).lede()
    && /data-ai-f="key"/.test(given) && !/data-ai-f="(endpoint|model)"|<select/.test(given) && textOf(given).includes(ENTER + " " + stored)
    && /data-ai-f="key"/.test(kept) && !textOf(kept).includes(ENTER) && /data-act="ai-forget"/.test(kept) && noModel.includes(DESIGNER[3][0]),
  "as65 managed, a service named: the line above the service, address and model as plain text, no selector or field but the key's, and that"
    + " only where the settings give none; a model left out is said: " + t.slice(0, 160));
});
await block(async () => {
  const alone = (ai) => { const pg = settingsPage(ai); return [textOf(pg.html()), sectionOf(pg.P).lede(), /<button|<input|<select/.test(pg.html()), pg.rows().length]; };
  const KEYLESS = tableSaid("The organisation has set an AI service key without naming the service").en;
  const UNREAD = "The organisation's settings could not be read just now. Etiuda Studio will try again.";
  const got = [alone(NO_ORG), alone(Object.assign({}, NO_ORG, { keyNoService: true, managed: { provider: false, endpoint: false, model: false, key: true } })),
    alone(Object.assign({}, NO_ORG, { unread: true, said: [{ message: UNREAD, said: { frame: UNREAD, vars: {} } }] }))];
  check(JSON.stringify(got) === JSON.stringify([[NONE_HERE, "", false, 1], [KEYLESS, "", false, 1], [UNREAD, "", false, 1]]),
  "as66 managed, none offered: one line alone, with no opening sentence, button or field, for none named, a key with no service and settings unread: " + JSON.stringify(got));
});
await block(async () => {
  const step = (ai) => { const pg = settingsPage(ai); return pg.P.page.__get("TOUR").find((x) => x.id === "ai").comes(0); };
  const none = cardPage(Object.assign({}, ORG_SET, { address: "", offered: false })), named = cardPage(ORG_SET);
  const unread = cardPage(Object.assign({}, NO_ORG, { unread: true }), { aiSettings: async () => SET, licence: async () => ({}) });
  await unread.P.page.__get("licenceChanged")();
  check(!/ai-ask|ai-job/.test(none.editor()) && /data-act="ai-ask"/.test(named.editor()) && !step(NO_ORG) && !step(Object.assign({}, ORG_SET, { offered: false }))
    && step(ORG_SET) && step(SET) && unread.S.ai.provider === "openai" && !unread.S.ai.org,
  "as67 none offered draws no job button and leaves the tour's AI step out; a service offered has both; settings read late are taken up");
});
await block(async () => {
  const failed = async (ai, after) => {
    const api = after ? { aiJobLine: async () => ({ error: null, line: { host: "", model: "", org: true, refusal: { said: { frame: NONE_HERE, vars: {} } } } }) } : {};
    const c = cardPage(ai, api);
    await c.ACTS["ai-ask"](btn("language", "c1", "pl"));
    if (!after) await c.ACTS["ai-send"](btn("language", "c1", "pl"));
    const h = c.editor();
    return [/data-act="ai-settings"/.test(h), /Etiuda administrator/.test(textOf(h)), textOf(h).includes(NONE_HERE)];
  };
  const own = await failed(Object.assign({}, ORG_SET, { managed: { provider: true, endpoint: true, model: true, key: false } }));
  const org = await failed(ORG_SET);
  const gone = await failed(SET, true);
  check(JSON.stringify([own, org, gone]) === JSON.stringify([[true, false, false], [false, true, false], [false, false, true]]),
  "as68 a refused key offers Settings only where the person has the key's field there; a service gone since the page read it is said,"
    + " with no way offered to a choice: " + JSON.stringify([own, org, gone]));
});
await block(async () => {
  const off = rowsOff(DESIGNER.slice(0, 3)).concat(DESIGNER.slice(3).filter(([en, pl]) => !(TABLE.has(en) && box.STUDIO_T.T(en, { STATUS: "{STATUS}" }) === pl)).map((r) => r[0]));
  check(off.length === 0, "as69 the designer's five sentences stand in English and Polish" + (off.length ? "; OFF: " + JSON.stringify(off) : ""));
});

await block(async () => {
  /* an import in four parts; the settings arrive while its first part is out */
  const run = async (rows) => {
    const { s, set } = await managedShell("");
    s.answer((b) => { set(rows); return answerPieceCards(b); });
    const r = await press(s, dir, "import", "", "", T61300, "");
    const asked = r.proposal ? JSON.parse(fs.readFileSync(r.proposal.file.replace(/\.ec$/, ".lint.json"), "utf8")).asked : {};
    if (r.proposal) await call(s, "studio:ai-draft-discard", dir, "import:" + r.proposal.name);
    return [r.moved === true && r.cancelled === true, r.importedParts, r.totalParts, !!r.proposal && r.proposal.cards > 0, s.sent.length,
      s.sent.every((q) => q.to.indexOf(MINE_URL) === 0), asked.calls, asked.unanswered];
  };
  const other = await run(Object.assign({ AiKey: "org-key-1" }, NAMED));
  const sameService = await run({ Managed: 1, AiProvider: "compatible", AiEndpoint: MINE_URL, AiModel: "my-m" });
  const pg = importPage(SET, { aiJobSend: async () => ({ error: null, draft: null, moved: true, cancelled: true, importedParts: 1, totalParts: 4,
    proposal: { file: "D/inbox/model-import.ec", name: "model-import.ec", cards: 3 }, failed: null }) });
  pg.paste("Some replies");
  await pg.ACTS["ai-ask"](btn("import", "", ""));
  await pg.ACTS["ai-send"](btn("import", "", ""));
  const said = textOf(pg.P.page.__get("aiJobHtml")("import", { card: "", lang: "" }));
  const MOVED = ["The AI service changed during the import. Parts imported before that: {N} of {TOTAL}. Their replies are in Review; nothing was imported from the rest of the text.",
    "Usługa AI zmieniła się podczas importu. Części zaimportowane wcześniej: {N} z\u00a0{TOTAL}. Odpowiedzi z\u00a0nich czekają w\u00a0części Do przejrzenia; z\u00a0reszty tekstu nic nie zaimportowano."];
  const want = JSON.stringify([true, 1, 4, true, 1, true, 1, 0]);
  check(JSON.stringify(other) === want && JSON.stringify(sameService) === want && rowsOff([MOVED]).length === 0
    && said.indexOf("Parts imported before that: 1 of 4.") >= 0,
  "as72 an import under way when Managed arrives sends no further part, to another service or with the person's key to the same one;"
    + " what came in stays, and the page says why: " + JSON.stringify([other, sameService, said.slice(0, 80)]));
});
await block(async () => {
  const stale = () => settingsPage(SET, { aiSettings: async () => ORG_SET,
    aiSave: async () => ({ error: "no", said: { frame: C.SAID.managed, vars: {} } }) });
  const t = stale();
  await t.P.page.__get("ACTS")["ai-test"]();
  const tested = textOf(t.html()).replace(/ ([,.])/g, "$1");
  const v = stale();
  await v.P.page.__get("aiSave")({ model: "typed" }, "");
  check(tested.indexOf("Connected: org.example.test answered, model org-m.") >= 0 && !/published\.example\.test/.test(tested)
    && v.S.ai.org === true && !/data-ai-f="model"/.test(v.html()),
  "as73 after Test and after a refused save an open page shows the service as it stands now: " + JSON.stringify([tested.slice(-90), v.S.ai.org]));
});
await block(async () => {
  const s = shellSection(() => null);
  const put = (n) => fs.writeFileSync(path.join(s.userData, n), JSON.stringify({ kind: "kept", n }));
  ["ai-service.json", "ai-key.json", "ai-key-managed.json"].forEach(put);
  const before = [fileText(s, "ai-service.json"), fileText(s, "ai-key-managed.json")];
  const seen = await call(s, "studio:ai-settings");
  const typed = await call(s, "studio:ai-save", "", "", "", "typed-key", false);
  const kept = fileText(s, "ai-key.json") !== null;
  const forgot = await call(s, "studio:ai-save", "", "", "", "", true);
  const UNREAD = seen.said[0].said.frame;
  const saved = [];
  const pg = settingsPage(Object.assign({}, NO_ORG, { unread: true, ownKey: true, said: seen.said }),
    { aiSave: async (...a) => { saved.push(a); return Object.assign({}, NO_ORG, { unread: true, ownKey: false, said: seen.said }); } });
  const button = /data-act="ai-forget"[^>]*>Forget the key</.test(pg.html());
  pg.P.page.__set("sayOnly", () => {});
  await pg.P.page.__get("ACTS")["ai-forget"]();
  check(seen.ownKey === true && frameOf(typed) === UNREAD && kept && !forgot.error && forgot.ownKey === false && fileText(s, "ai-key.json") === null
    && fileText(s, "ai-service.json") === before[0] && fileText(s, "ai-key-managed.json") === before[1] && s.sent.length === 0
    && button && saved.length === 1 && saved[0][4] === true && !/data-act="ai-forget"/.test(pg.html()),
  "as74 while the settings cannot be read the person's own key is forgotten at their press, and nothing else changes: "
    + JSON.stringify([seen.ownKey, forgot.error, forgot.ownKey, fileText(s, "ai-key.json"), button, saved.length]));
});
await block(async () => {
  const drafts = [{ id: "d-1", job: "language", card: "c1", lang: "pl", service: "compatible", model: "m-7",
    fields: { title: { pl: "Zwrot" }, body: { pl: "Zwracamy w pięć dni." } } },
  { id: "d-2", job: "situation", service: "compatible", model: "m-7", fields: { title: { en: "A" }, body: { en: "B" }, shelf: "returns", requests: [] } }];
  const got = [];
  for (const ai of [NONE_SET, NO_ORG]) {
    const c = cardPage(ai, { aiDrafts: async () => ({ error: null, drafts }) });
    await c.P.page.__get("aiPeek")("D");
    const h = c.editor();
    const plan = { dir: "D", next: 2, lint: { errors: 0, warnings: 0, rows: [] }, langs: ["en", "pl"], signing: { opens: true } };
    c.S.aiShow = "d-2";
    const cover = !!c.P.page.__get("ncDrafted")();
    c.S.aiShow = null;
    c.S.section = "proposals"; c.S.rv = { list: [], inbox: "" };
    c.P.page.__get("paintProposalList")();
    const queue = c.P.node("#main").innerHTML;
    got.push([/Written by the model, not yet accepted/.test(h) && /data-act="ai-accept"/.test(h) && /data-act="ai-discard"/.test(h), /data-act="ai-ask"/.test(h),
      /Drafts waiting to be accepted, not in this revision: 2/.test(textOf(publishWindow(c.P.page, plan).sec("checks"))), cover, /data-draft="d-1"/.test(queue)]);
  }
  check(JSON.stringify(got) === JSON.stringify([[true, false, true, true, true], [true, false, true, true, true]]),
  "as75 drafts already waiting are shown, accepted and discarded with no service chosen and with none offered; only the asking goes: " + JSON.stringify(got));
});
await block(async () => {
  const entered = async (then) => {
    const { s, set, kept } = await managedShell(NAMED);
    await call(s, "studio:ai-save", "openai", ORG_URL, "org-m", "given-key", false);
    set(then);
    await call(s, "studio:ai-settings");
    return [fileText(s, "ai-key-managed.json") !== null, kept()];
  };
  const got = [await entered(null), await entered(Object.assign({}, NAMED, { AiModel: "" })),
    await entered(Object.assign({}, NAMED, { AiEndpoint: "https://org-two.example.test/v1/" })), await entered({ Managed: 1 })];
  check(JSON.stringify(got) === JSON.stringify([[true, true], [true, true], [false, true], [false, true]]),
  "as76 a key entered while managed goes when a reading names another address or none, never on a failed reading, and the person's own"
    + " stays: " + JSON.stringify(got));
});

await block(async () => {
  /* Cancel while part AT is out, that part's answer unreadable where BAD */
  const run = async (at, bad) => {
    const { s } = await managedShell("");
    let n = 0;
    s.answer((b) => { if (++n !== at) return answerPieceCards(b); call(s, "studio:ai-job-cancel", dir, "import"); return bad ? chat("no cards") : answerPieceCards(b); });
    const r = await press(s, dir, "import", "", "", T61300, "");
    if (r.proposal) await call(s, "studio:ai-draft-discard", dir, "import:" + r.proposal.name);
    return [r.cancelled === true, r.importedParts, !!r.proposal && r.proposal.cards > 0, s.sent.length, (r.failed && r.failed.why) || ""];
  };
  const failedPart = await run(2, true), lastPart = await run(4, false), nothingBack = await run(1, true);
  /* Cancel lands while the settings are being read again for the next part */
  let armed = false;
  const late = shellSection(() => { if (armed) { armed = false; call(late, "studio:ai-job-cancel", dir, "import"); } return ""; });
  late.answer(() => chat("ok"));
  await call(late, "studio:ai-save", ...MINE, false);
  late.answer((b) => { armed = late.sent.length === 1; return answerPieceCards(b); });
  const r = await press(late, dir, "import", "", "", T61300, "");
  if (r.proposal) await call(late, "studio:ai-draft-discard", dir, "import:" + r.proposal.name);
  const reread = [r.cancelled === true, r.importedParts, late.sent.length];
  /* the page: nothing sent says nothing; all sent after all is told in the status line and stays where it is */
  const page = async (back) => {
    let done = null;
    const out = new Promise((d) => { done = d; });
    const pg = importPage(SET, { aiJobSend: () => out });
    pg.paste("Some replies");
    await pg.ACTS["ai-ask"](btn("import", "", ""));
    const sending = pg.ACTS["ai-send"](btn("import", "", ""));
    await pg.ACTS["ai-cancel"](btn("import", "", ""));
    done(Object.assign({ error: null, draft: null, failed: null, totalParts: 1 }, back));
    await sending;
    return [pg.P.page.__get("S").section, pg.said.length, textOf(pg.P.page.__get("aiJobHtml")("import", { card: "", lang: "" })).indexOf("before Cancel") >= 0];
  };
  const none = await page({ cancelled: true, importedParts: 0 });
  const whole = await page({ importedParts: 1, proposal: { file: "D/inbox/model-import.ec", name: "model-import.ec", cards: 3 } });
  const got = [failedPart, lastPart, nothingBack, reread, none.slice(1), whole];
  const want = [[true, 1, true, 2, ""], [false, 4, true, 4, ""], [false, undefined, false, 1, "none"], [true, 1, 1], [0, false], ["import", 1, false]];
  check(JSON.stringify(got) === JSON.stringify(want),
  "as77 the Cancel line counts the parts that came back and speaks of replies only where some did; nothing goes after Cancel: " + JSON.stringify(got));
});
await block(async () => {
  /* an answer set aside to be read again, the run stopped before the re-read */
  const I = await import(pathToFileURL(path.join(ROOT, "src", "import-text.mjs")).href);
  const card = (text) => ({ title: { en: "Kept" }, category: "returns", categoryLabel: { en: "Returns" }, intents: ["Asks for a refund"], bodies: [{ lang: "en", spans: [{ text }] }] });
  const run = async (answers) => {
    const bodies = [];
    const r = await I.importText({ text: T61300, chunkChars: 20000, ask: async (q) => {
      bodies.push(q.body);
      const a = answers[bodies.length - 1];
      return a ? { ok: true, text: JSON.stringify({ cards: a(bodies) }) } : { stopped: true };
    } });
    /* the last reply the proposal reaches: a set-aside card may be joined into a held one */
    return [r.came, Math.max(-1, ...[...JSON.stringify(r.catalog || "").matchAll(/order (\d+)\./g)].map((m) => +m[1]))];
  };
  /* one card from the start of the piece: the piece is asked again, longer */
  const grown = await run([() => [card(replies61k[0].split("\n")[1])]]);
  /* the second piece's first card runs past the first piece's end: the first piece's cut is taken again */
  const dropped = await run([(b) => b[0].split("\n\n").filter(Boolean).map((x) => card(x.split("\n")[1])),
    (b) => [card(b[1].slice(0, b[0].length - b[0].indexOf(b[1].slice(0, 300)) + 600))]]);
  check(grown[0] === 1 && grown[1] === 0 && dropped[0] === 2 && dropped[1] === 20,
  "as78 an answer set aside to be read again is kept, and counted, when the run stops first: " + JSON.stringify([grown, dropped]));
});

await block(async () => {
  const invented = JSON.stringify({ cards: [{ title: { en: "Made up" }, category: "returns", categoryLabel: { en: "Returns" }, intents: ["Asks for a refund"],
    bodies: [{ lang: "en", spans: [{ text: "Words the file does not hold." }] }] }] });
  /* Cancel while part AT is out; ANSWER says what each part gets */
  const run = async (at, answer) => {
    const { s } = await managedShell("");
    let n = 0;
    s.answer((b) => { if (++n === at) call(s, "studio:ai-job-cancel", dir, "import"); return answer(n, b); });
    const r = await press(s, dir, "import", "", "", T61300, "");
    if (r.proposal) await call(s, "studio:ai-draft-discard", dir, "import:" + r.proposal.name);
    return [r.importedParts === undefined ? null : r.importedParts, (r.failed && r.failed.why) || ""];
  };
  /* a part whose every card is refused is not imported, alone or beside one that is */
  const refusedOnly = await run(1, () => chat(invented));
  const refusedSecond = await run(2, (n, b) => (n === 2 ? chat(invented) : answerPieceCards(b)));
  const unreached = await run(1, () => { throw new Error("net::ERR_CONNECTION_REFUSED"); });
  const pg = importPage(SET, { aiJobSend: async () => ({ error: null, draft: null, proposal: null, failed: { why: "none", said: null, sent: true, host: "gateway.example.test" } }) });
  pg.paste("Some replies");
  await pg.ACTS["ai-ask"](btn("import", "", ""));
  await pg.ACTS["ai-send"](btn("import", "", ""));
  const said = textOf(pg.P.page.__get("aiJobHtml")("import", { card: "", lang: "" }));
  const NONE = ["Nothing was imported. Part of the text had already been sent to the AI service, but its answer could not be used.",
    "Nic nie zaimportowano. Część tekstu wysłano już do usługi AI, ale jej odpowiedzi nie dało się wykorzystać."];
  const got = [refusedOnly, refusedSecond, unreached];
  check(JSON.stringify(got) === JSON.stringify([[null, "none"], [1, ""], [0, ""]]) && rowsOff([NONE]).length === 0 && said.indexOf(NONE[0]) >= 0,
  "as79 only a part with a card that passed counts as imported; a stop with none says so where text had left, and not where none had: "
    + JSON.stringify([got, said.slice(0, 60)]));
});
await block(async () => {
  /* re-reads overlap, so there are more of them than parts: a run stopped short of the text never says every part */
  const I = await import(pathToFileURL(path.join(ROOT, "src", "import-text.mjs")).href);
  const total = I.importPieceCount(T61300, 5000);
  let n = 0;
  const r = await I.importText({ text: T61300, chunkChars: 5000, ask: async (q) => (++n > total ? { stopped: true }
    : { ok: true, text: JSON.stringify({ cards: q.body.split("\n\n").filter(Boolean).map((x) => ({ title: { en: x.split("\n")[0] }, category: "returns",
      categoryLabel: { en: "Returns" }, intents: ["Asks for a refund"], bodies: [{ lang: "en", spans: [{ text: x.split("\n")[1] }] }] })) }) }) });
  check(total > 1 && r.cancelled === true && r.came === total - 1,
  "as80 a run stopped short of the text counts fewer parts than the whole: " + JSON.stringify([r.came, total, r.cancelled]));
});

dropScratch(SCRATCH, "tests/ai-surfaces.mjs");
process.stdout.write("ai-surfaces: " + asserted + " assertion(s), " + failed + " failure(s)\n");
process.exit(failed ? 1 : 0);
