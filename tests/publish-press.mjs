/* THE PUBLISH WINDOW (ui/publish-window.js), on the page with no window of its own.
 *
 *     node tests/publish-press.mjs [--keep]
 *
 * A real project published through src/studio.mjs, read by publishPlan, and the window painted on tests/page-stand-in.mjs. What it
 * holds: the plan reads every card against the last edition; the window says the revision, its changes, its note, its checks and who
 * gets it, and turns Polish whole; a press writes the file and the one note, to the desks by language and to the archive; a refusal
 * leaves the window where it was, its note back in its box; warnings and an empty note ask nothing; the note is kept by catalog and
 * across a closing; a draft that moved is not published unseen; a revision sent while the window is away is said once; an unsaved
 * editor is said to be left out. Markup, state and files only: focus and layout are tests/publish-keys.mjs's.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as S from "../src/studio.mjs";
import { clearScratch, dropScratch } from "./scratch.mjs";
import { loadPage } from "./page-stand-in.mjs";
import { dayWords } from "./date-words.mjs";
import { setFolder } from "./plain-publish.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const SCRATCH = path.join(ROOT, "scratch", "publish-press");
const EXPECTED = 84;

/* ETIUDA_PLANTS=off (a merge's area run) skips the plant legs and counts them toward EXPECTED; the release profile runs them. */
const PLANTS_OFF = process.env.ETIUDA_PLANTS === "off";
let asserted = 0, failed = 0, skipped = 0;
function check(cond, line) {
  asserted++;
  if (cond) process.stdout.write("  ok   " + line + "\n");
  else { failed++; process.stderr.write("  FAIL " + line + "\n"); }
}
function skip(line) {
  skipped++;
  process.stdout.write("  SKIP  " + line + "\n");
}
const NB = String.fromCharCode(160);
const wire = (p) => Promise.resolve(p)
  .then(v => JSON.parse(JSON.stringify(Object.assign({ error: null }, v))))
  .catch(e => ({ error: e && e.message ? e.message : String(e), said: (e && e.said) || null }));
/** What a reader reads of some markup: the tags out, the entities and the no-break spaces as plain characters. */
const said = (h) => String(h).replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&#39;/g, "'").replace(/&quot;/g, '"')
  .replace(/&amp;/g, "&").split(NB).join(" ").replace(/\s+/g, " ").trim();
const kinds = (st) => st.groups.map(g => g.cards.join(""));
const TEAM = "t-0123456789abcdef";
const tick = (ms) => new Promise((f) => setTimeout(f, ms || 0));

/** The catalog `opened` on a page of its own, its window opened by Publish: {home, P, X, w, html(), sec(name), foot(), says(), type(attr, value, code)}.
 *  `api` answers the page; `seconds` lets the button's first second go by. */
async function windowOn({ api, opened, lang, source, shut }) {
  const home = loadPage({ api, uiLang: lang || "en", source });
  if (lang === "pl") home.sandbox.STUDIO_T.set("pl");
  const P = home.page, X = P.__get("CORE");
  Object.assign(P.S, { open: opened, screen: "project", section: "cards", lang: "en", sel: null, tabs: [{ dir: opened.dir, name: opened.name, rev: opened.project.rev | 0 }],
    host: { tour: { offered: true }, langs: S.builtLangs() } });
  const at = { home, P, X,
    get key() { return P.__get("edKeyOf")("publish", "publish"); },
    get w() { return X.pbWin(); },
    html: () => X.pbHtml(at.key, X.pbWin()),
    sec: (name) => { const h = at.html(), i = h.indexOf('data-page="' + name + '"'), j = h.indexOf('data-page="', i + 12); return h.slice(h.indexOf(">", i) + 1, h.lastIndexOf("<", j < 0 ? h.indexOf('class="foot') : j)); },
    foot: () => { const h = at.html(); return h.slice(h.indexOf('class="foot')); },
    says: () => { const s = X.pbSays(X.pbWin()); return Object.keys(s).map((k) => said(s[k].text)); },
    status: () => said(X.pbStatus(X.pbWin())),
    type: (what, value, code) => home.doc.heard.filter((l) => l.type === "input").forEach((l) => l.fn({ target: { value, id: "", tagName: "TEXTAREA", closest: () => null, matches: () => false, removeAttribute() {},
      hasAttribute: (a) => a === what, getAttribute: (a) => (a === what ? code || "" : null) } })),
  };
  if (!shut) await P.ACTS.publish();
  return at;
}
const teams = (mates, more) => [Object.assign({ id: TEAM, name: "Front desk", sealed: true, led: true, relay: true,
  teammates: (mates || [["k-1", "Ola"], ["k-2", "Jan"]]).map(([id, name, rev, admitted]) => ({ id, name, admitted: admitted !== false, catalog: rev ? { rev } : null })) }, more)];

async function main(argv) {
  clearScratch(SCRATCH);
  const root = path.join(SCRATCH, "projects"), share = path.join(SCRATCH, "share");
  fs.mkdirSync(root, { recursive: true });
  fs.mkdirSync(share, { recursive: true });
  const made = await S.newProject(root, "Press", [{ code: "en", name: "English" }, { code: "pl", name: "Polish" }]);
  const dir = made.dir;
  const open = (await S.addTag(dir, "shelf", { en: "Opening", pl: "Powitanie" })).tag.id;
  const close = (await S.addTag(dir, "shelf", { en: "Closing", pl: "Pożegnanie" })).tag.id;
  const id = {};
  for (const [k, t] of [["a", open], ["b", open], ["c", close], ["d", close]])
    id[k] = (await S.addCard(dir, t, "Card " + k.toUpperCase(), "Thank you for writing.")).card.id;

  try {
    /* ---- 1. THE STRIP, read against the last edition -------------------------------------------------------------- */
    const before = (await S.publishPlan(dir)).strip;
    check(before && before.first === true && kinds(before).join("|") === "nn|nn"
          && before.groups.map(g => g.label.en).join(",") === "Opening,Closing",
      "pr1a before a first edition every card is new, by its category in the draft's order: " + JSON.stringify(before));
    await setFolder(dir, share);
    await S.publishProject(dir, { now: "2026-09-01T09:00:00.000Z" });
    const same = (await S.publishPlan(dir)).strip;
    await S.saveCard(dir, id.b, { title: { en: "Card B, changed", pl: "Karta B" } });
    await S.retireCard(dir, id.c, true);
    id.e = (await S.addCard(dir, close, "Card E", "Good morning.")).card.id;
    /* A published card cannot be removed via deleteCard; the draft file is written directly to simulate a card gone from the draft as if edited on another computer or before the rule. */
    const draftPath = path.join(dir, "draft.json");
    const draft = JSON.parse(fs.readFileSync(draftPath, "utf8"));
    draft.cards = (draft.cards || []).filter((c) => c.id !== id.d);
    fs.writeFileSync(draftPath, JSON.stringify(draft, null, 2) + "\n", "utf8");
    const moved = (await S.publishPlan(dir)).strip;
    check(same.first === false && kinds(same).join("|") === "uu|uu" && kinds(moved).join("|") === "uc|rnr",
      "pr1b after a publish every card is as it was; then a changed, a retired, a new and a deleted card read c, r, n and r;"
      + " CONTROL: the same edition untouched reads u throughout: " + JSON.stringify([kinds(same), kinds(moved)]));

    /* NOTHING WOULD CHANGE FOR ANYONE: the team holds the last revision and the draft would publish as that one. Any change, the order of
       two replies included, another team, or a file gone from the team's place, and there is something to send. */
    {
      const still = (await S.newProject(root, "Still", [{ code: "en", name: "English" }])).dir, place = path.join(SCRATCH, "still-share");
      fs.mkdirSync(place, { recursive: true });
      const shelf = (await S.addTag(still, "shelf", { en: "General" })).tag.id;
      const x = (await S.addCard(still, shelf, "One", "Hello.")).card.id;
      await S.addCard(still, shelf, "Two", "Good day.");
      await setFolder(still, place);
      const unchanged = async () => (await S.publishPlan(still)).unchanged;
      const never = await unchanged();
      await S.publishProject(still, { now: "2026-09-01T09:00:00.000Z" });
      const TEAM = "t-0123456789abcdef", record = path.join(still, "project.json");
      const report = path.join(still, "archive", fs.readdirSync(path.join(still, "archive")).filter((n) => !n.startsWith("."))[0], "report.json");
      const onTeam = (f, v) => fs.writeFileSync(f, JSON.stringify(Object.assign(JSON.parse(fs.readFileSync(f, "utf8")), v)));
      const last = path.basename(path.dirname(report)), row = (team, more) => onTeam(record, { teams: [Object.assign({ team, folder: place }, more)] });
      row(TEAM, { sent: { rev: 1, edition: last } });
      onTeam(report, { sealed: [{ team: TEAM, epoch: 1 }] });
      const same = await unchanged();
      row(TEAM, { owed: [last] });
      const owedPlan = await S.publishPlan(still);
      row(TEAM, { sent: { rev: 1, edition: last } });
      await S.saveCard(still, x, { title: { en: "One, again" } });
      const edited = await unchanged();
      await S.saveCard(still, x, { title: { en: "One" } });
      const back = await unchanged();
      const at = path.join(still, "draft.json"), draft = JSON.parse(fs.readFileSync(at, "utf8"));
      fs.writeFileSync(at, JSON.stringify(Object.assign({}, draft, { cards: draft.cards.slice().reverse() })));
      const reordered = await unchanged();
      fs.writeFileSync(at, JSON.stringify(draft));
      row("t-fedcba9876543210", {});
      const moved = await unchanged();
      row(TEAM, { sent: { rev: 1, edition: last } });
      const file = path.join(place, fs.readdirSync(place).find((n) => n.endsWith(".ec")));
      fs.renameSync(file, file + ".away");
      const gone = await unchanged();
      check([never, same, edited, back, reordered, moved, gone].join() === "false,true,false,true,false,false,false",
        "pr1c nothing would change only where the team's file is the last revision, on the same team, and the draft is as it was: "
        + JSON.stringify({ never, same, edited, back, reordered, moved, gone }));
      check(owedPlan.unchanged === false && owedPlan.owed === true,
        "pr1d a last revision still owed to the team is something to send, though the draft has not moved since: "
        + JSON.stringify([owedPlan.unchanged, owedPlan.owed]));
    }

    /* ---- 2. THE WINDOW, painted ---------------------------------------------------------------------------------- */
    const calls = [], SAID = {};
    const ON = { team: TEAM, relay: true, rev: 1, owed: false };
    /* What the shell answers: the real verbs, the catalog put on a team, and `more` laid over the plan. */
    const mk = (o) => {
      const x = o || {};
      return Object.assign({
        publishPlan: (d) => wire(S.publishPlan(d)).then((p) => (p.error ? p : Object.assign(p, { teams: [Object.assign({}, ON, { rev: p.rev })], others: [] }, typeof x.plan === "function" ? x.plan(p) : x.plan))),
        desks: () => Promise.resolve(x.desks || null),
        teams: () => Promise.resolve({ error: null, teams: x.teams || teams() }),
        publish: (d, a) => { calls.push(a); return x.publish ? Promise.resolve(x.publish(d, a)) : wire(S.publishProject(d, a)); },
        open: (d) => wire(S.openProject(d)).then((r) => { r.project.teams = [{ team: TEAM }]; return r; }),
        changesSince: (d) => wire(S.changesSince(d)),
        projects: () => wire(S.listProjects(root)),
        tabs: () => Promise.resolve({ error: null }),
        proposals: (d) => wire(S.listProposals(d)),
      }, x.api);
    };
    const openedOf = (d) => mk().open(d);
    const opened = await openedOf(dir);
    const win = (o, lang) => windowOn({ api: mk(o), opened: JSON.parse(JSON.stringify((o && o.opened) || opened)), lang, source: o && o.source });

    {
      const v = await win(), h = v.html(), c = said(v.sec("changes")), bare = said(h);
      check(/<h2[^>]*>Publish<\/h2>/.test(h) && /class="edw-name">Press</.test(h) && said((/aria-label="(rev[^"]*)"/.exec(h) || [])[1]) === "rev 1 becomes rev 2"
            && /^[^]*Changes Since rev 1, published /.test(c) && /New 1 Card E/.test(c) && /Changed 1 Card B, changed/.test(c) && /Retired 2 /.test(c)
            && v.says()[0] === "4 changes" && v.w.sec === "changes",
        "pr2a the window names the catalog and the revision it makes, and opens on what changed since the last, new, changed and retired: " + JSON.stringify([v.says(), c.slice(0, 300)]));
      check(!/Plain|Sealed|epoch/.test(bare) && !/class="kdisc/.test(h) && !/data-stamp/.test(h) && !/[0-9a-f]{4} [0-9a-f]{4}/.test(bare),
        "pr2c the window says neither Plain nor Sealed and prints no key");
      check(/data-pb-note="en"/.test(v.sec("note")) && /data-pb-note="pl"/.test(v.sec("note")) && (h.match(/<textarea/g) || []).length === 2
            && /File name press\.ec/.test(said(v.sec("checks"))) && /Languages English, Polish/.test(said(v.sec("checks"))),
        "pr2b one note box in each language and no other; the checks say the languages and the file's name: " + JSON.stringify(said(v.sec("checks"))));

      /* A SLOW DOUBLE CLICK ON PUBLISH LANDS ON THE WINDOW'S OWN: for the first second its plan stands no press reaches it, and a plan
         that changed under the window starts the second again. The other confirmations that cannot be taken back wait as they did. */
      const P = v.P, clock = v.home.sandbox.performance, held = [], kept = {}, acts = ["do-publish", "do-member-remove", "keys-replace-go", "ed-x"];
      let now = 1e6;
      v.home.sandbox.performance = { now: () => now };
      acts.forEach((a) => { kept[a] = P.ACTS[a]; P.ACTS[a] = () => { held.push(a); }; });
      const button = (a) => { const el = { tagName: "BUTTON", disabled: false, getAttribute: (k) => (k === "data-act" ? a : null), closest: (s) => (s === "[data-act]" ? el : null) }; return el; };
      P.S.cover = null; P.paintCoverOnly(); P.S.cover = "member-remove"; P.paintCoverOnly(); P.S.cover = null;
      v.w.shownAt = now;
      const press = () => acts.forEach((a) => P.run(button(a)));
      now += 999; press();
      const early = held.splice(0).join();
      now += 1; press();
      const late = held.splice(0).join();
      check(early === "ed-x" && late === acts.join(), "pr2w for a second the window's Publish takes no press; Close does: " + JSON.stringify([early, late]));
      const refused = [];
      const keyed = (a, repeat) => P.confirmKey({ key: "Enter", repeat, target: button(a), preventDefault() { refused.push(a); } });
      acts.forEach((a) => keyed(a, true));
      check(held.splice(0).join() === "" && refused.join() === acts.slice(0, 3).join(), "pr2z a held Enter confirms none of the three, and Close is left to the key: " + JSON.stringify(refused));
      acts.forEach((a) => { P.ACTS[a] = kept[a]; });
      v.home.sandbox.performance = clock;
    }

    /* THE WORDS FOR A FIRST PUBLISH AND FOR A LATER ONE: a computer loads a team's next revision by itself, and asks first about a catalog
       new to it. */
    {
    const later = path.join(SCRATCH, "later-copy");
    fs.cpSync(dir, later, { recursive: true });
    const lastEd = fs.readdirSync(path.join(later, "archive")).filter((n) => !n.startsWith(".")).sort().pop();
    const reportAt = path.join(later, "archive", lastEd, "report.json"), projectAtLater = path.join(later, "project.json");
    const aim = async (sealed, keyId) => {
      const r = JSON.parse(fs.readFileSync(reportAt, "utf8"));
      fs.writeFileSync(reportAt, JSON.stringify(Object.assign(r, { sealed: sealed ? [sealed] : [], sig: keyId ? { alg: "ed25519", keyId } : null })));
      const pr = JSON.parse(fs.readFileSync(projectAtLater, "utf8"));
      fs.writeFileSync(projectAtLater, JSON.stringify(Object.assign(pr, { teams: [{ team: "t-0123456789abcdef", folder: pr.folder }] })));
      return wire(S.publishPlan(later));
    };
    const THIS = { team: "t-0123456789abcdef", epoch: 1 }, K1 = "k-1111111111111111", K2 = "k-2222222222222222";
    const asFile = await aim(null, K1), toOther = await aim({ team: "t-ffffffffffffffff", epoch: 1 }, K1);
    const unsignedBefore = await aim(THIS, null), toThis = await aim(THIS, K1);
    const signedBy = (plan2, signing) => Object.assign({}, plan2, { signing });
    const withK1 = signedBy(toThis, { opens: true, keyId: K1 });

      const FIRST = "Each computer asks before it loads the revision.", LATER = "Every computer loads the revision by itself, between conversations.";
      const v = await win(), P = v.P;
      const how = (p) => { v.w.plan = Object.assign({}, p, { teams: [ON], others: [] }); const t = said(v.sec("team")); return t.indexOf(LATER) >= 0 ? "later" : t.indexOf(FIRST) >= 0 ? "first" : t; };
      const relayAt = path.join(SCRATCH, "relay", "0123456789abcdef0123456789abcdef");
      check(asFile.toTeamBefore === false && toOther.toTeamBefore === false && toThis.toTeamBefore === true
            && [asFile, toOther, withK1].map(how).join() === "first,first,later",
        "pr2f a revision after one that reached this team says that the computers load it by themselves; a first one, one sent before only as a file and one going to another team than last time say that each asks: "
        + JSON.stringify([asFile, toOther, withK1].map(how)));
      const signs = [{ opens: false, keyId: K1 }, { opens: false }, { opens: true, keyId: K2 }].map((s) => signedBy(toThis, s)).concat([toThis, signedBy(unsignedBefore, { opens: true, keyId: K1 })]).map(how);
      check(signs.join() === "first,first,first,first,first",
        "pr2g an unsigned revision, one signed with another key than the last edition's, one after an unsigned edition and one whose signing is not known say that each asks: " + JSON.stringify(signs));
    const away = path.join(SCRATCH, "away-copy");
    fs.cpSync(dir, away, { recursive: true });
    const awayEd = fs.readdirSync(path.join(away, "archive")).filter((n) => !n.startsWith(".")).sort().pop();
    const awayAt = path.join(away, "elsewhere", "from-the-other-computer");
    fs.mkdirSync(path.dirname(awayAt), { recursive: true });
    fs.renameSync(path.join(away, "archive", awayEd), awayAt);
    for (const n of fs.readdirSync(path.join(away, "archive"))) fs.rmSync(path.join(away, "archive", n), { recursive: true, force: true });
    const awayReport = JSON.parse(fs.readFileSync(path.join(awayAt, "report.json"), "utf8"));
    const awayPlan = async (sealed, keyId) => {
      fs.writeFileSync(path.join(awayAt, "report.json"), JSON.stringify(Object.assign(awayReport, { sealed: [sealed], sig: keyId ? { alg: "ed25519", keyId } : null })));
      fs.writeFileSync(path.join(away, "project.json"), JSON.stringify(Object.assign(JSON.parse(fs.readFileSync(path.join(away, "project.json"), "utf8")), { teams: [{ team: THIS.team, folder: relayAt }] })));
      return wire(S.publishPlan(away));
    };
    const kept = await awayPlan(THIS, K1), keptOther = await awayPlan({ team: "t-ffffffffffffffff", epoch: 1 }, K1);
    fs.rmSync(awayAt, { recursive: true, force: true });
    const none = await wire(S.publishPlan(away));

      const others = [kept, keptOther, none].map((p) => how(signedBy(p, { opens: true, keyId: K1 })));
      check(others.join() === "later,first,first",
        "pr2h an edition another computer of the leader published to this team, kept here, counts; one kept for another team, or none known, does not: " + JSON.stringify(others));
    const owedDir = path.join(SCRATCH, "owed-copy");
    fs.cpSync(dir, owedDir, { recursive: true });
    const sentEd = fs.readdirSync(path.join(owedDir, "archive")).filter((n) => !n.startsWith(".")).sort().pop();
    const owedEd = toThis.edition;
    fs.cpSync(path.join(owedDir, "archive", sentEd), path.join(owedDir, "archive", owedEd), { recursive: true });
    const owedReport = path.join(owedDir, "archive", owedEd, "report.json"), sentReport = path.join(owedDir, "archive", sentEd, "report.json");
    const sentDoc = JSON.parse(fs.readFileSync(sentReport, "utf8"));
    fs.writeFileSync(sentReport, JSON.stringify(Object.assign(sentDoc, { sealed: [THIS], sig: { alg: "ed25519", keyId: K1 } })));
    fs.writeFileSync(owedReport, JSON.stringify(Object.assign({}, sentDoc, { rev: (+sentDoc.rev || 1) + 1, edition: owedEd, sealed: [THIS], sig: { alg: "ed25519", keyId: K2 } })));
    const owedProject = path.join(owedDir, "project.json");
    const owedWith = async (owed) => {
      fs.writeFileSync(owedProject, JSON.stringify(Object.assign(JSON.parse(fs.readFileSync(owedProject, "utf8")), { teams: [Object.assign({ team: THIS.team, folder: relayAt }, owed ? { owed: [owedEd] } : {})] })));
      return wire(S.publishPlan(owedDir));
    };
    const oweing = await owedWith(true), sent2 = await owedWith(false);

      check(oweing.lastKeyId === K1 && how(signedBy(oweing, { opens: true, keyId: K2 })) === "first" && sent2.lastKeyId === K2 && how(signedBy(sent2, { opens: true, keyId: K2 })) === "later",
        "pr2i a revision this computer still owes the team does not count as one the team has: " + JSON.stringify([oweing.lastKeyId, sent2.lastKeyId]));
      void P;
    }

    /* WHAT STOPS A PUBLISH, AND WHAT A REASON CARRIES. A press over either goes to the Checks and sends nothing. */
    {
      const rowOf = (why) => ({ severity: "error", card: "", where: "", what: why, why });
      const withLint = (rows) => ({ plan: (p) => ({ lint: Object.assign({}, p.lint, { errors: rows.length, rows: rows.map(rowOf) }) }) });
      calls.length = 0;
      const e = await win(Object.assign(withLint(["Two cards carry one title."]), { publish: () => ({ error: "nothing is written here" }) }));
      await e.P.ACTS["do-publish"]();
      const asked = [calls.length, e.w.sec, e.w.miss, e.says()[2]];
      e.type("data-pb-over", " Mended on Monday. ");
      await e.P.ACTS["do-publish"]();
      check(asked.join("|") === "0|checks|over|1 stops publishing" && /Two cards carry one title\./.test(said(e.sec("checks"))) && /data-pb-over/.test(e.sec("checks"))
            && calls.length === 1 && calls[0].override === "Mended on Monday.",
        "pr2e an error asks for a reason where the press left it, in the Checks, and with one the same press goes out carrying it: " + JSON.stringify([asked, calls.map((c) => c.override)]));
      const OLD = { en: "An old variable cannot be published: Etiuda no longer fills it, so the customer would see it as typed. Correct it in its reply first.",
        pl: "Starej zmiennej nie można opublikować: Etiuda już jej nie wypełnia, więc klient zobaczyłby ją dosłownie. Należy ją najpierw poprawić w odpowiedzi." };
      const SC = { en: "An old variable cannot be published: Etiuda no longer fills it, so the customer would see it as typed. Correct it in the scenario first.",
        pl: "Starej zmiennej nie można opublikować: Etiuda już jej nie wypełnia, więc klient zobaczyłby ją dosłownie. Należy ją najpierw poprawić w sytuacji." };
      const NX = { en: "This catalog cannot be published yet, because no desk could open it: a reply is followed by a deleted reply or by itself. Take that connection off in Next replies first.",
        pl: "Tego katalogu nie można jeszcze opublikować, ponieważ nie otworzyłoby go żadne stanowisko: po jednej z odpowiedzi następuje odpowiedź usunięta albo ona sama. Najpierw należy usunąć to połączenie w części Kolejne odpowiedzi." };
      const TWICE = { en: "This catalog cannot be published yet, because no desk could open it: a reply has the same next reply twice. Take one of the two off in Next replies first.",
        pl: "Tego katalogu nie można jeszcze opublikować, ponieważ nie otworzyłoby go żadne stanowisko: jedna z odpowiedzi ma dwa razy tę samą kolejną odpowiedź. Najpierw należy usunąć jedno z tych połączeń w części Kolejne odpowiedzi." };
      for (const [name, line, why] of [["pr2e4", NX, "card c-one: next[0] names c-gone, which is no card"], ["pr2e5", NX, "card c-one: next[1] names the card itself"], ["pr2e6", TWICE, "card c-one: next[1] names c-two a second time"], ["pr2e2", OLD, "card c-one (en): {INTENT} is no longer a token. Write {SCENARIO_INSTRUMENTAL} in its place."], ["pr2e3", SC, "tag t-late topic (en): {INTENT} is no longer a token. Write {SCENARIO_INSTRUMENTAL} in its place."]]) {
        const got = {};
        calls.length = 0;
        for (const lang of ["en", "pl"]) {
          const v = await win(withLint([why]), lang);
          await v.P.ACTS["do-publish"]();
          got[lang] = said(v.sec("checks")).indexOf(line[lang]) >= 0 && !/data-pb-over/.test(v.html()) && v.w.sec === "checks";
        }
        check(got.en && got.pl && calls.length === 0, name + " what no desk could take, an old variable or such a next reply, is carried by no reason: none is asked for, nothing goes out, and the sentence says where to mend it, in both languages: " + JSON.stringify([got, calls.length]));
      }
      const twice = await win({}), row = { severity: "error", said: { frame: "reply {ID}: next[{I}] names {TO} a second time", vars: { ID: "c-one", I: 1, TO: "c-gone" } } };
      check(twice.P.__get("lintLine")(row).what === "A next reply is there twice.", "pr2e7 the finding itself says that a next reply is there twice, with no id in it: " + JSON.stringify(twice.P.__get("lintLine")(row).what));
      const shutKey = { keyId: "studio-87ad0879ac3e9ff6", print: "87ad0879ac3e9ff6", opens: false }, openKey = Object.assign({}, shutKey, { opens: true });
      const signed = async (source, signing, before) => { calls.length = 0; const v = await win({ source, plan: { signing, signedBefore: before }, publish: () => ({ error: "nothing is written here" }) }); const t = said(v.sec("checks")); await v.P.ACTS["do-publish"]();
        return [/This computer cannot sign the revision Earlier revisions were signed, so an unsigned one is not published\. Sign in again to restore signing\./.test(t), /The revision goes out unsigned/.test(t), calls.length, /87ad/.test(t)].join(); };
      SAID.pr2s = async (source) => { const sig = [await signed(source, shutKey, true), await signed(source, {}, true), await signed(source, openKey, true), await signed(source, shutKey, false)];
        return { sig: sig.join("|") === "true,false,0,false|true,false,0,false|false,false,1,false|false,true,1,false" || sig }; };
      const sig = await SAID.pr2s();
      check(sig.sig === true,
        "pr2s after signed editions a computer that cannot sign publishes nothing and says so; working signing says nothing of it; before any signed edition the revision goes out and is said to go unsigned: " + JSON.stringify(sig));
      calls.length = 0;
      const newer = await win({ plan: { newer: { rev: 3, from: 1, opens: true, unsent: null } } });
      check(/The team already has rev 3 from another computer Publishing this draft removes what changed there\. To keep it, restore it from the Archive first\./.test(said(newer.sec("checks"))) && newer.says()[2] === "1 worth a look"
            && /data-act="do-publish"/.test(newer.foot()), "pr2n another computer's newer revision is said in the Checks, and is no stop: " + JSON.stringify(newer.says()));
    }
    {
      const still = (p) => ({ unchanged: true, lastKeyId: "k1", signing: p || {} });
      const off = await win({ plan: still() }), key = await win({ plan: still({ opens: true, keyId: "k2" }) });
      const owed = await win({ plan: { owed: true, teams: [Object.assign({}, ON, { owed: true, why: "server" })] } });
      check(/data-act="do-publish"/.test(owed.foot()) && /Revision 1 is saved, not yet sent\./.test(said(owed.sec("team"))) && owed.says()[3] === "Not sent yet",
        "pr2y a last revision still owed is said as not sent, and Publish is offered: " + JSON.stringify(owed.says()));
      const go = (v) => { const b = (/<button[^>]*id="pbGo"[^>]*>/.exec(v.foot()) || [""])[0]; return !b ? "none" : / disabled/.test(b) ? "grey" : "on"; };
      check(go(off) === "grey" && !/aria-busy/.test(off.foot()) && off.foot().indexOf('data-act="ed-x"') < off.foot().indexOf('id="pbGo"') && !/becomes/.test(off.html()) && go(key) === "on",
        "pr2x where nothing would change for anyone Publish stands greyed beside Close; CONTROL: a revision another key would sign is offered");
      const dead = [];
      for (const more of [{ damaged: true }, { studioFault: { id: "x", rev: 1, lines: ["a"] } }]) for (const lang of ["en", "pl"]) { const v = await win({ plan: more }, lang); dead.push([go(v), v.says()[0]].join()); }
      check(dead.join("|") === "grey,Not read|grey,Nie odczytano|grey,Not read|grey,Nie odczytano", "pr2z a damaged file and Studio's own fault keep Publish greyed in its place, and the Changes are said as not read: " + JSON.stringify(dead));
    }
    /* A catalog on no team that came in at a revision it was not published at here: the real plan, nothing laid over it. */
    {
      const alone = (await S.newProject(root, "Alone", [{ code: "en", name: "English" }])).dir, place = path.join(SCRATCH, "alone-share");
      fs.mkdirSync(place, { recursive: true });
      const shelf = (await S.addTag(alone, "shelf", { en: "General" })).tag.id;
      const x = (await S.addCard(alone, shelf, "One", "Hello.")).card.id;
      await setFolder(alone, place);
      await S.publishProject(alone, { now: "2026-09-01T09:00:00.000Z" });
      const record = path.join(alone, "project.json"), was = JSON.parse(fs.readFileSync(record, "utf8"));
      delete was.published;
      fs.writeFileSync(record, JSON.stringify(Object.assign(was, { folder: null })));
      const api = { publishPlan: (d) => wire(S.publishPlan(d)), open: (d) => wire(S.openProject(d)) };
      const at = async () => win({ opened: await api.open(alone), api });
      const go = (v) => (/<button[^>]*id="pbGo"[^>]* disabled/.test(v.foot()) ? "grey" : "on");
      const idle = await at(), idleSaid = said(idle.sec("changes"));
      await S.saveCard(alone, x, { title: { en: "One, again" } });
      const edited = await at();
      check(go(idle) === "grey" && /^Changes Nothing has changed since rev 1, published \d/.test(idleSaid) && go(edited) === "on",
        "pr2x2 on no team Publish stands greyed where the draft is the last revision, and the Changes say since when; CONTROL: an edit offers it: "
        + JSON.stringify([go(idle), idleSaid, go(edited)]));
    }
    {
      const v = await win({ plan: { newer: { rev: 3, from: 1, opens: true, unsent: null } }, teams: teams([["k-1", "Ola", 1], ["k-2", "Jan"], ["k-3", "Ewa"]]) }, "pl");
      v.P.__get("pbForget")(dir);
      const t = said(v.html());
      const english = ["Publish", "Changes", "Note", "Checks", "Team", "Since", "rev", "reply", "replies", "computer", "people", "person", "Undo", "Close", "Minimise", "Without", "Worth", "Stops", "Languages", "File", "restore"]
        .filter((w) => new RegExp("\\b" + w + "\\b").test(t.replace(/Card \w(, changed)?/g, "")));
      check(english.length === 0 && /Publikacja Press/.test(t) && /3 osoby/.test(t) && /Wersję 1 ma 1 z 3 komputerów/.test(t) && /Bez tej wersji: 2 osoby/.test(t),
        "pr2p the window turns Polish whole, its counted words in their few forms: " + JSON.stringify([english, said(v.sec("team"))]));
    }

    /* ---- 3. WHO GETS IT ------------------------------------------------------------------------------------------- */
    {
      /* Ola has rev 1; Jan reports none of it; Ewa is not admitted; a person with two computers is counted once. */
      const mates = teams([["k-1", "Ola", 1], ["k-2", "Jan", 0], ["k-3", "Ewa", 1, false]]);
      const one = said((await win({ teams: mates })).sec("team"));
      check(/2 people\. /.test(one) && /1 of 2 computers has rev 1|1 of 2 computers have rev 1/.test(one) && /Without this revision: 1 person Jan$/.test(one) && !/Ewa/.test(one),
        "pr3j a computer counts by its own report of the revision; one not admitted is not counted, and the one without it is named: " + JSON.stringify(one));
      const two = teams([["k-1", "Ola", 1], ["k-2", "Ola", 1], ["k-3", "Jan", 1]]);
      two[0].teammates.slice(0, 2).forEach((m) => { m.person = "p-ola"; });
      const W2 = { en: "2 people, 3 computers.", pl: "2 osoby, 3 komputery." }, where = {};
      for (const lang of ["en", "pl"]) { const v = await win({ teams: two }, lang), t = v.sec("team"); where[lang] = [said(t).indexOf(W2[lang]) >= 0, (t.match(/<i class="pf[^>]*>/g) || []).length]; }
      check(where.en.join() === "true,2" && where.pl.join() === "true,2", "pr3y each person is counted once and drawn once, however many computers they have, in both languages: " + JSON.stringify(where));
      /* Ola's computers hold it, Jan's does not, Ewa has no picture: asked for by the opening itself, drawn when they come. */
      SAID.pr3z = async (source) => {
        const three = teams([["k-1", "Ola", 1], ["k-2", "Jan", 0], ["k-3", "Ewa", 1]]), pic = (n) => "data:image/jpeg;base64," + n, asked = [];
        let come = null;
        const held = new Promise((f) => { come = f; });
        three[0].teammates.forEach((m, i) => { m.person = ["p-ola", "p-jan", "p-ewa"][i]; });
        let v = null, going = "";
        v = await win({ teams: three, source, publish: () => { going = v.sec("team"); return { error: "nothing is written here" }; }, api: { peoplePictures: async (view) => { asked.push(view); await held; return { pictures: { "p-ola": pic("T2xh"), "p-jan": pic("SmFu") }, digest: "d" }; } } });
        const first = v.X.pbMark(); /* the mark the host draws the window again by */
        come();
        await tick(5);
        const f = v.sec("team").match(/<i class="pf[^>]*>.*?<\/i>/g) || [], one = (i, head, inside) => String(f[i]).startsWith('<i class="pf' + head + '">') && String(f[i]).includes(inside);
        await v.P.ACTS["do-publish"]();
        const yets = (h) => (h.match(/<i class="pf yet"/g) || []).length; /* all wait while it is sent; one refused leaves them as they were */
        return { sending: yets(going) === 3 && /Sending rev 2/.test(said(going)), refused: yets(v.sec("team")) === 1, asked: asked.join() === "team", redrawn: v.X.pbMark() !== first, ola: one(0, '" title="Ola', pic("T2xh")), jan: one(1, ' yet" title="Jan', pic("SmFu")), ewa: one(2, '" title="Ewa', ">E</i>") };
      };
      const pics = await SAID.pr3z();
      check(Object.values(pics).every((x) => x === true), "pr3z the window asks for the pictures as it opens and is drawn again when they come: each person's, waiting until their computers have the revision, and everyone's while one is being sent; initials where there is none: " + JSON.stringify(pics));
      const single = {};
      for (const lang of ["en", "pl"]) for (const has of [0, 1]) single[lang + has] = said((await win({ teams: teams([["k-1", "Ola", has]]) }, lang)).sec("team"));
      check(/0 of 1 computer has rev 1/.test(single.en0) && /The team's computer has rev 1/.test(single.en1) && /Wersję 1 ma 0 z 1 komputera/.test(single.pl0) && /Komputer zespołu ma wersję 1/.test(single.pl1),
        "pr3n a team of one computer is said in the singular, in both languages: " + JSON.stringify(single));
      const folder = await win({ plan: { teams: [Object.assign({}, ON, { relay: false })] }, teams: teams([["k-1", "Ola"], ["k-2", "Jan"]], { relay: false }) }), f = said(folder.sec("team"));
      check(/Revision 1 is in the folder\. Each computer offers it, and its user decides\./.test(f) && !/ of 2|Without/.test(f) && (folder.sec("team").match(/class="pf yet"/g) || []).length === 2 && folder.says()[3] === "Front desk",
        "pr3k where a folder's computers report nothing no count is said and nobody is shown as having it, only that the revision is in the folder: " + JSON.stringify([f, folder.says()[3]]));
      const long = said((await win({ teams: teams(["Ada", "Bea", "Cyd", "Dan", "Eli", "Fay", "Gil", "Hal", "Ivy"].map((n, i) => ["k-" + i, n])) })).sec("team"));
      const seven = said((await win({ teams: teams(["Ada", "Bea", "Cyd", "Dan", "Eli", "Fay", "Gil"].map((n, i) => ["k-" + i, n])) })).sec("team"));
      check(/9 people Ada, Bea, Cyd, Dan, Eli, Fay and 3 more Show all: 9$/.test(long) && /7 people Ada, Bea, Cyd, Dan, Eli, Fay, Gil$/.test(seven),
        "pr3o seven names are said whole; from eight, six and how many more: " + JSON.stringify([long.slice(-70), seven.slice(-60)]));
    }
    const api = mk(), P = loadPage({ api, uiLang: "en" }).page;
    /* The field is one dot a computer at the largest pitch at which all fit in 224 by 56 px, and one bar past that. */
    const fieldOf = (n, have) => P.__get("fieldHtml")(n, have, true, "words", false);
    const pitches = [[3, 14], [12, 14], [26, 14], [80, 10], [200, 6], [400, 5], [700, 4], [784, 4], [785, 0], [2400, 0]].map(([n, q]) => P.__get("fieldPitch")(n) === q);
    const f26 = fieldOf(26, 9), f2400 = fieldOf(2400, 900), f0 = fieldOf(0, 0);
    const dotsOf = (h) => (h.match(/<u/g) || []).length, onOf = (h) => (h.match(/<u class="on"/g) || []).length;
    check(pitches.every(Boolean) && dotsOf(f26) === 26 && onOf(f26) === 9 && /role="img" aria-label="words"/.test(f26) && /class="pd-fld rd"/.test(f26)
          && dotsOf(f2400) === 0 && /class="br"><b style="width:37\.5%"/.test(f2400) && dotsOf(f0) === 0,
      "pr3h the field is one dot a computer at the largest pitch at which all fit, filled from the first, one bar past 784, and one picture for a reader with the words as its label: "
      + JSON.stringify([pitches, dotsOf(f26), onOf(f26), dotsOf(f2400)]));

    /* ---- 4. THE PRESS: the file, the note, the window after it ---------------------------------------------------- */
    {
      calls.length = 0;
      const v = await win();
      v.type("data-pb-note", " The courier hours. ", "en");
      v.type("data-pb-note", "Kurier o 15:00.", "pl");
      await v.P.ACTS["do-publish"]();
      const proj = JSON.parse(fs.readFileSync(path.join(dir, "project.json"), "utf8"));
      const arch = (() => { try { return fs.readFileSync(path.join(dir, "archive", proj.edition, "notes.md"), "utf8"); } catch { return ""; } })();
      check(calls.length === 1 && JSON.stringify(calls[0].leadNotes) === JSON.stringify({ en: "The courier hours.", pl: "Kurier o 15:00." }) && calls[0].notes === undefined && calls[0].fileName === undefined && calls[0].override === null
            && arch === "EN: The courier hours.\n\nPL: Kurier o 15:00.\n" && proj.rev === 2 && v.P.S.tabs[0].rev === 2 && v.w.sec === "team" && v.says()[0] === "Nothing new" && v.says()[1] === "Not written" && said((/class="pb-rev"[^>]*aria-label="([^"]*)"/.exec(v.html()) || [])[1]) === "rev 2 becomes rev 3",
        "pr3a the press writes rev 2 with the one note typed, in each language for the desks and the same words in the archive's notes, and the window goes on with nothing new and an empty note: " + JSON.stringify([calls[0], proj.rev, v.P.S.tabs[0].rev, v.w.sec, v.says(), arch.trim(), (/class="pb-rev"[^>]*>/.exec(v.html()) || [])[0]]));
      check(fs.readdirSync(share).filter((n) => /\.ec$/.test(n)).length === 1, "pr3d the share holds the one catalog published");
    }

    /* THE SAME PRESS BY WHERE THE REVISION THEN IS: with the team, on its way, or not sent, in the Team section, at the foot and on the
       status text, and a later sync's word taken into all three. */
    const D22 = { en: dayWords("2026-10-22", false), pl: dayWords("2026-10-22", true) };
    const STATUS = { en: { held: "published rev 2 (" + D22.en + ")", way: "rev 2 (" + D22.en + ") being sent", offline: "rev 2 (" + D22.en + ") saved, not yet sent" },
      pl: { held: "wersja 2 (" + D22.pl + ") opublikowana", way: "wersja 2 (" + D22.pl + ") w trakcie wysyłania", offline: "wersja 2 (" + D22.pl + ") zapisana, jeszcze niewysłana" } };
    const FOOT = { en: { held: "Rev 2 is published", way: "Sending rev 2…", offline: "Revision 2 is saved, not yet sent." }, pl: { held: "Opublikowano wersję 2", way: "Wysyłanie wersji 2…", offline: "Wersja 2 jest zapisana, jeszcze niewysłana." } };
    const relayFolder = path.join(SCRATCH, "relay", "0123456789abcdef0123456789abcdef");
    const reply = (state, more) => Object.assign({ error: null, rev: 2, edition: "2026-10-22", ec: "press.ec", folder: relayFolder, teams: [{ team: TEAM, state: { held: "sent", way: "waiting", offline: "failed" }[state] }], others: [] },
      state === "held" ? { held: true } : state === "way" ? { syncPending: true } : { syncFailed: true }, more);
    /* A window whose press is answered by `r`: before it the draft makes rev 2, after it the plan is the published one, owed where it was not sent. */
    const pressed = async (r, lang, more) => {
      const at = { out: false, reads: 0, owed: null };
      const o = Object.assign({ plan: (p) => { at.reads++; const owed = at.owed == null ? !!(r.syncPending || r.syncFailed) : at.owed; return at.out ? { rev: 2, next: 3, unchanged: true, owed, teams: [Object.assign({}, ON, { rev: 2, owed })] } : { rev: 1, next: 2, unchanged: false }; },
        publish: () => { at.out = true; return r; }, teams: teams([["k-1", "Ola", 2], ["k-2", "Jan", 1]]) }, more);
      const v = await win(o, lang);
      await v.P.ACTS["do-publish"]();
      const st = () => { const h = String(v.P.__get("stxSavedHtml")(true)); return [said((/class="sb-st"[^>]*>([^<]*)</.exec(h) || [])[1] || ""), (/class="dot ([a-z]+)"/.exec(h) || [])[1]].join("|"); };
      return Object.assign(v, { at, all: () => [v.status(), st()].join(" / "), later: async (x) => { v.P.__get("pressSent")(Object.assign({ dir, team: TEAM, edition: "2026-10-22" }, x)); await tick(20); } });
    };
    for (const lang of ["en", "pl"]) {
      const want = (k) => [FOOT[lang][k], STATUS[lang][k] + "|" + (k === "held" ? "saved" : "wait")].join(" / ");
      const held = await pressed(reply("held"), lang), way = await pressed(reply("way"), lang), off = await pressed(reply("offline"), lang);
      const first = [held, way, off].map((v) => v.all());
      await way.later({ edition: "2026-10-21" });
      const other = way.all();
      way.at.owed = off.at.owed = false;
      await way.later({}); await off.later({});
      check(first.join("; ") === ["held", "way", "offline"].map(want).join("; ") && other === want("way") && way.all() === want("held") && off.all() === want("held")
            && said(way.sec("team")).indexOf(lang === "en" ? "1 of 2 computers have rev 2" : "Wersję 2 ma 1 z 2 komputerów") >= 0,
        "pr3e " + lang + " after a press the foot and the status text say where the revision is, published only once the team has it, and follow a later sync's word of it alone: " + JSON.stringify([first, other, way.all(), off.all()]));
    }
    {
      const v = await pressed(reply("way")), reads = v.at.reads;
      await v.later({ sent: false });
      const lost = [v.status(), v.says()[3], /Saved on this computer\. Studio sends it when it next connects/.test(said(v.sec("team")))].join("|");
      v.at.owed = false;
      await v.later({});
      check(lost === "Revision 2 is saved, not yet sent.|Not sent yet|true" && v.status() === "Rev 2 is published" && v.at.reads === reads + 2,
        "pr3aj a sending that fails after the press was answered is said as saved and not sent, a later sync that sends it as published, and the plan is read again for each: " + JSON.stringify([lost, v.status(), v.at.reads - reads]));
    }
    {
      const SAY = { folderNewer: [5, "The folder already held revision 5 of this catalog, newer than the one here, so this one was given a higher number.", "W folderze była już wersja 5 tego katalogu, nowsza niż tutaj, więc ta otrzymała wyższy numer."],
        recordFault: ["EIO", "The catalog's own record could not be updated, so Studio still shows the previous revision and date.", "Nie udało się zaktualizować zapisu w katalogu"],
        answersUnread: ["answers.json", "The team leaders' answers could not be read, so this revision went out without them.", ""] };
      SAID.pr3q = async (source) => {
        const got = {};
        for (const k of Object.keys(SAY)) { const [val, en, pl] = SAY[k];
          got[k] = said((await pressed(reply("held", { [k]: val }), "en", { source })).sec("team")).indexOf(en) >= 0 && (!pl || said((await pressed(reply("held", { [k]: val }), "pl", { source })).sec("team")).indexOf(pl) >= 0); }
        return got;
      };
      const got = await SAID.pr3q();
      const plain = said((await pressed(reply("held"))).sec("team"));
      check(Object.values(got).every((g) => g === true) && !/already held|own record|answers could not/.test(plain),
        "pr3q what the answer said beside where the revision went stands in the Team section: a newer one in the folder, a record that lags, answers left out; an ordinary publish says none: " + JSON.stringify(got));
    }

    /* A REFUSED PRESS leaves the window where it was, its note and reason back in their boxes, and says why. */
    {
      const said1 = [], notes = [];
      for (const r of [{ error: "the folder refused the file" }, { error: null, refused: "no", message: "the folder refused the file" }]) {
        const v = await win({ publish: () => r });
        v.type("data-pb-note", "Kept words.", "en");
        await v.P.ACTS["do-publish"]();
        said1.push([v.w.sec, /data-err>the folder refused the file</.test(v.sec("team")), v.status(), /data-act="do-publish">/.test(v.foot().replace(/<svg[^]*?<\/svg>/g, ""))].join());
        notes.push(/>Kept words\.<\/textarea>/.test(v.sec("note")));
        v.P.__get("pbForget")(dir);
      }
      check(said1.every((x) => x === "team,true,Nothing was published,true") && notes.every(Boolean),
        "pr3c a refused publish says so and why, the button is free again and the note is back in its box: " + JSON.stringify([said1, notes]));
    }
    /* THE FIRST PUBLISH NAMES THE FILE FROM THE TITLE, and an empty note publishes. */
    {
      const other = await S.newProject(root, "Other", [{ code: "en", name: "English" }]);
      fs.mkdirSync(path.join(SCRATCH, "other-share"), { recursive: true });
      await setFolder(other.dir, path.join(SCRATCH, "other-share"));
      await S.addCard(other.dir, (await S.addTag(other.dir, "shelf", { en: "General", pl: "Ogólne" })).tag.id, "One", "Hello.");
      calls.length = 0;
      const v = await win({ opened: await openedOf(other.dir) }), first = [said(v.sec("changes")), v.says()[0], /File name other\.ec/.test(said(v.sec("checks"))), /<input/.test(v.html()), (v.sec("team").match(/class="pf yet"/g) || []).length, /Without this revision/.test(v.sec("team")), said((/class="pb-rev"[^>]*aria-label="([^"]*)"/.exec(v.html()) || [])[1])];
      await v.P.ACTS["do-publish"]();
      const oProj = JSON.parse(fs.readFileSync(path.join(other.dir, "project.json"), "utf8"));
      const oNote = (() => { try { return fs.readFileSync(path.join(other.dir, "archive", oProj.edition, "notes.md"), "utf8"); } catch { return ""; } })();
      check(/The first revision holds the whole catalog\. General 1 reply/.test(first[0]) && first.slice(1).join() === "First revision,true,false,2,false,rev 1" && calls.length === 1 && calls[0].fileName === undefined && calls[0].leadNotes === undefined
            && oProj.fileName === "other.ec" && oProj.rev === 1 && fs.existsSync(path.join(SCRATCH, "other-share", "other.ec")) && /No notes were given/.test(oNote),
        "pr3t the first publish holds the whole catalog, shows nobody as having it, names the file from its title with no box to type in, and an empty note publishes: " + JSON.stringify([first, calls[0], oProj.rev]));
    }
    {
      calls.length = 0;
      const v = await win({ plan: (p) => ({ lint: Object.assign({}, p.lint, { warnings: 3, rows: [1, 2, 3].map((n) => ({ severity: "warning", card: "", where: "Row " + n, what: "Look " + n + ".", why: "x" })) }) }), publish: () => ({ error: "the stand-in publishes nothing" }) });
      await v.P.ACTS["do-publish"]();
      check(v.says()[2] === "3 worth a look" && !/checkbox/.test(v.html()) && calls.length === 1, "pw1 warnings ask for nothing: they are counted, offer no tick, and the first press publishes: " + JSON.stringify(v.says()));
    }

    /* ---- 5. WHAT COULD LOSE OR MISDIRECT WORK ---------------------------------------------------------------------- */
    const HOLDS = {
      /* THE NOTE, by catalog: another catalog's window has its own, a closing gives it back, and it goes with its publish. */
      ph1: async (source) => {
        const oDir = path.join(root, "other"), otherOpen = await openedOf(fs.existsSync(oDir) ? oDir : (await S.listProjects(root)).projects.find((p) => p.name === "Other").dir);
        const kept = [], sent = [];
        const o = { source, publish: (d, a) => { sent.push([d === dir ? "here" : "there", a.leadNotes ? a.leadNotes.en : ""].join()); return { error: "nothing is written here" }; },
          api: { editorsKept: (l) => { kept.push(JSON.parse(JSON.stringify(l))); return Promise.resolve({ kept: true }); } } };
        const v = await win(o), P = v.P, mine = P.S.open;
        v.type("data-pb-note", "For the lamps.", "en");
        v.type("data-pb-over", "Because.");
        P.S.open = otherOpen;
        await P.ACTS.publish();
        const there = /<textarea[^>]*><\/textarea>/.test(v.sec("note")) && !/For the lamps/.test(v.html());
        await P.ACTS["do-publish"]();
        P.S.open = mine;
        const list = JSON.parse(JSON.stringify(P.__get("editorsAsideNow")()));
        /* the next start, on a page that has typed nothing */
        const next = await windowOn({ api: mk(o), opened: JSON.parse(JSON.stringify(opened)), shut: true, source });
        await next.P.__get("editorsBack")(list);
        const tabs = next.P.S.tabs.length;
        await next.P.ACTS.publish();
        const back = /data-pb-note="en"[^>]*>For the lamps\.<\/textarea>/.test(next.sec("note"));
        await next.P.ACTS["do-publish"]();
        return { there, listed: list.filter((x) => x.pb).length === 1 && list[0].dir === dir, back, tabs: tabs === 1, sent: sent.join("|") === "there,|here,For the lamps." };
      },
      /* WHAT IS TYPED WHILE THE REVISION GOES OUT is the next one's: the box was emptied at the press, and only the sent words go. */
      ph1b: async (source) => {
        let let1 = null, note = null;
        const v = await win({ source, publish: (d, a) => { note = a.leadNotes; return new Promise((f) => { let1 = f; }); } });
        v.type("data-pb-note", "This one.", "en");
        const going = v.P.ACTS["do-publish"]();
        while (!let1) await tick(5);
        const mid = v.says()[1];
        v.type("data-pb-note", "The next one.", "en");
        const onDisk = JSON.stringify(v.P.__get("editorsAsideNow")());
        let1(reply("held"));
        await going;
        return { sent: JSON.stringify(note) === '{"en":"This one."}', mid: mid === "Not written", disk: /This one\./.test(onDisk) && /The next one\./.test(onDisk), left: />The next one\.<\/textarea>/.test(v.sec("note")), gone: !/This one\./.test(JSON.stringify(v.P.__get("editorsAsideNow")())) };
      },
      /* STUDIO ENDED UNDER A PRESS: the words come back unless the revision of that press went out, whatever number stands by then, and stay
         kept while it is on its way or the plan cannot say. */
      ph1c: async (source) => {
        const out = {};
        for (const [how, plan, want] of [["another's", { rev: 5, presses: { "p-other": "sent" } }, "back"], ["own", { rev: 5, presses: { "p-1": "sent" } }, "gone"], ["on its way", { rev: 5, presses: { "p-1": "owed" } }, "kept"],
          ["not read", { damaged: true, presses: undefined }, "kept"]]) {
          const v = await windowOn({ api: mk({ plan }), opened: JSON.parse(JSON.stringify(opened)), shut: true, source });
          await v.P.__get("editorsBack")([{ dir, cat: v.P.__get("edCatalog")(), pb: { notes: {}, over: "", out: { notes: { en: "For the lamps." }, over: "", next: 2, press: "p-1" } } }]);
          await v.P.ACTS.publish();
          const box = />For the lamps\.<\/textarea>/.test(v.html()), disk = /For the lamps/.test(JSON.stringify(v.P.__get("editorsAsideNow")()));
          const got = box ? "back" : disk ? "kept" : "gone";
          out[how] = got === want || got;
        }
        const sent = [], v = await win({ source, publish: (d, a) => { sent.push(a.press); return { error: "nothing is written here" }; } });
        await v.P.ACTS["do-publish"](); await v.P.ACTS["do-publish"]();
        out.named = sent.length === 2 && sent.every((x) => typeof x === "string" && x) && sent[0] !== sent[1] || sent;
        return out;
      },
      /* A DRAFT THAT MOVED IS READ AGAIN, and a press on the plan before it publishes nothing and says so. */
      ph2: async (source) => {
        let print = "one", sent = 0;
        const v = await win({ source, plan: () => ({ print }), publish: () => { sent++; return { error: "nothing is written here" }; } });
        const was = v.w.shownAt = v.w.shownAt - 5000;
        v.P.S.open.draft.cards[0].title.en = "Card A, again"; print = "two";
        await v.P.ACTS["do-publish"]();
        const stale = [sent, v.w.sec, /The catalog changed just now, so nothing was published\. This is how it stands\./.test(said(v.sec("changes"))), v.status()].join();
        const again = v.w.shownAt > was;
        await v.P.ACTS["do-publish"]();
        const then = sent;
        v.P.S.open.draft.cards[0].title.en = "Card A, once more"; print = "three";
        v.w.shownAt -= 5000;
        const old = v.w.shownAt;
        await v.X.pbFollow();
        return { stale: stale === "0,changes,true,Nothing was published", again, then: then === 1, followed: v.w.plan.print === "three" && v.w.shownAt > old };
      },
      /* THE SHELL FOUND IT CHANGED (src/publish.mjs coverOutdated): the same line, and nothing else said of it. */
      ph2b: async (source) => {
        const v = await win({ source, publish: () => ({ error: null, refused: "changed" }) }), n = v.w.n;
        await v.P.ACTS["do-publish"]();
        return { line: v.w.sec === "changes" && /The catalog changed just now, so nothing was published\./.test(said(v.sec("changes"))), read: v.w.n > n };
      },
      /* PUT AWAY OR CLOSED while the revision goes out: the sending goes on, and its end is said once. */
      ph3: async (source) => {
        const out = {};
        for (const [how, answer, want] of [["ed-min", reply("held"), "Rev 2 is published"], ["ed-x", { error: "the folder refused the file" }, "Nothing was published. the folder refused the file"]]) {
          let go = null, sent = 0;
          const v = await win({ source, publish: () => { sent++; return new Promise((f) => { go = f; }); }, plan: (p) => (go ? { rev: 2, next: 3, unchanged: true } : {}) });
          const told = [], line = v.home.node("#said");
          Object.defineProperty(line, "textContent", { get: () => "", set: (s) => { if (s) told.push(said(s)); } });
          const going = v.P.ACTS["do-publish"]();
          while (!go) await tick(5);
          v.P.ACTS["do-publish"]();
          v.P.ACTS[how]({ getAttribute: (k) => (k === "data-k" ? v.key : null), closest: () => null, hasAttribute: () => false });
          const away = !v.X.pbSeen(dir);
          go(answer);
          await going;
          out[how] = away && sent === 1 && told.filter((x) => /published|refused/i.test(x)).join("|") === want || JSON.stringify([away, sent, told]);
        }
        return out;
      },
      /* AN UNSAVED EDITOR is not published, and the window says so with the way to it. */
      ph4: async (source) => {
        const v = await win({ source, publish: () => ({ error: "nothing is written here" }) }), P = v.P, none = /unsaved changes/.test(v.html());
        const w = P.__get("veNewState")("COURIER_DAY");
        w.staged.about = "The day the courier comes.";
        P.__get("edOpenTag")(w);
        return { none: !none, said: /One editor has unsaved changes\. They are not published\. Show the editor/.test(said(v.sec("changes"))), way: /data-act="pr-eds"/.test(v.sec("changes")) };
      },
      /* ANOTHER COMPUTER'S REVISION is read in the Checks before a press goes over it, and one that comes after is read again. */
      ph5: async (source) => {
        const sent = []; let rev = 3;
        const v = await win({ source, plan: () => ({ newer: { rev, from: 1, opens: true, unsent: null } }), publish: (d, a) => { sent.push(a.coverNewer); rev = 4; return { error: null, refused: "changed" }; } });
        const at = [v.w.sec];
        for (let i = 0; i < 4; i++) { await v.P.ACTS["do-publish"](); at.push(v.w.sec + sent.length); }
        /* one that came first at the very press: its refusal is read, and the next press leads to the Checks */
        let first = false, tries = 0;
        const o = await win({ source, plan: () => (first ? { newer: { rev: 2, from: 1, opens: true, unsent: null } } : {}), publish: () => { tries++; first = true; return { error: "another computer's stands" }; } });
        await o.P.ACTS["do-publish"]();
        const told = [o.w.sec, /another computer's stands/.test(said(o.html())), !!o.w.plan.newer].join();
        await o.P.ACTS["do-publish"]();
        return { at: at.join() === "changes,checks0,changes1,checks1,changes2" || at.join(), sent: sent.join() === "3,4" || sent.join(), first: told + "," + o.w.sec + tries === "team,true,true,checks1" || told + "," + o.w.sec + tries };
      },
      /* THE REASON goes out with errors alone: mended before the press, there is nothing it was given over. */
      ph6: async (source) => {
        const sent = []; let rows = [{ severity: "error", card: "", where: "", what: "Two cards carry one title.", why: "x" }];
        const v = await win({ source, plan: (p) => ({ lint: Object.assign({}, p.lint, { errors: rows.length, rows }) }), publish: (d, a) => { sent.push(a.override); return { error: "nothing is written here" }; } });
        v.type("data-pb-over", "Because.");
        await v.P.ACTS["do-publish"]();
        rows = [];
        await v.P.ACTS.publish();
        await v.P.ACTS["do-publish"]();
        return { sent: JSON.stringify(sent) === '["Because.",null]' || sent };
      },
      /* A PLAN THAT COULD NOT BE READ, another tab having come in front, says that nothing went out, and not that the catalog changed. */
      ph7: async (source) => {
        let leave = null, sent = 0;
        const v = await win({ source, plan: () => { if (leave) leave(); return {}; }, publish: () => { sent++; return { error: "nothing is written here" }; } }), P = v.P, told = [];
        Object.defineProperty(v.home.node("#said"), "textContent", { get: () => "", set: (s) => { if (s) told.push(said(s)); } });
        leave = () => { P.S.open = Object.assign({}, P.S.open, { dir: dir + "-other" }); };
        P.S.open.draft.cards[0].title.en = "Card A, again";
        await P.ACTS["do-publish"]();
        return { sent: sent === 0, told: told.length === 1 && /Nothing was published$/.test(told[0]) || told };
      },
      /* THE UNDO OF A CHANGE MADE OUTSIDE STUDIO is of the change painted, though the list was read again under it and another has its number. */
      ph9: async (source) => {
        const card = (id, now) => ({ n: -1, at: "", hash: "", elsewhere: true, print: "print-" + id, cards: [{ id, at: 0, was: { id, title: { en: id }, body: { en: "Was." } }, now: { id, title: { en: id }, body: { en: now } } }] });
        const sent = []; let list = [card("B", "Outside.")];
        const v = await win({ source, api: { changesSince: () => Promise.resolve({ error: null, list, rev: 1, n: 0, note: null }), undoChange: (...a) => { sent.push(a.slice(1)); return Promise.resolve({ error: "the stand-in undoes nothing" }); } } });
        const painted = /data-act="pr-undo"[^>]*>/.exec(v.html())[0], at = (k) => (new RegExp(k + '="([^"]*)"').exec(painted) || [])[1] || null, el = { getAttribute: at };
        await v.P.ACTS["pr-undo"](el);
        list = [card("A", "Outside too."), Object.assign(card("B", "Outside."), { n: -2 })];
        await v.P.__get("chgRead")(dir);
        await v.P.ACTS["pr-undo"](el);
        list = [card("A", "Outside too.")];
        await v.P.__get("chgRead")(dir);
        await v.P.ACTS["pr-undo"](el);
        return { sent: JSON.stringify(sent.map((a) => [a[0], a[3]])) === '[[-1,"print-B"],[-2,"print-B"]]' || sent, said: /has changed there since/.test(said(v.html())) };
      },
      /* A CATALOG RENAMED while another tab is in front takes its window along. */
      ph8: async (source) => {
        const v = await win({ source }), P = v.P, w = v.w, eds = P.S.eds;
        P.S.tabs[0].place = { eds }; P.S.eds = null;
        P.__get("pbMoved")(dir, dir + "-renamed");
        return { dir: w.dir === dir + "-renamed" };
      },
    };
    const WHAT = { ph1: "the note and the reason are kept by catalog: another catalog's window has none of them, none of them goes out with another, and the next start gives them back with no tab opened",
      ph1b: "what is typed while a revision goes out is the next one's: both are on the disk meanwhile, and only what was sent goes with it",
      ph1c: "a note Studio ended over comes back unless its own press is the revision that went out, and waits while that one is on its way",
      ph2: "a press on a plan the draft has left publishes nothing and says so, its second starts again, and the window reads the plan again whenever the draft moves",
      ph2b: "the shell's own refusal of a draft that moved is said with the same line, the plan read again", ph3: "put away or closed while it sends, the sending goes on and its end is said once",
      ph4: "an unsaved editor is said not to be published, with the way to it",
      ph5: "a press over another computer's revision leads to the Checks first, and names to the publisher only the one shown there", ph6: "a reason for errors goes out only while there are errors",
      ph7: "a press whose plan could not be read says that nothing was published, and not that the catalog changed", ph8: "a catalog renamed from the list keeps its window in the tab behind",
      ph9: "the Undo of a change made outside Studio is of the one painted, and says why where that one is no longer there" };
    for (const k of Object.keys(HOLDS)) { const got = await HOLDS[k](); check(Object.values(got).every((x) => x === true), k + " " + WHAT[k] + ": " + JSON.stringify(got)); }
    /* Each hold's own line altered on the page alone turns it red. */
    const PLANTS = [["pb-aside", "ph1", (l) => ""], ["pb-stale-press", "ph2", (l) => l.replace("if (", "if (false && (").replace(") {", ")) {")], ["pb-wait-again", "ph2", () => ""],
      ["pb-follows", "ph2", () => "    return;"], ["pb-left-out", "ph4", () => '    const left = "";'],
      ["s1-cover", "pr2s", () => ""], ["faces-publish-drawn", "pr3z", (l) => l.replace(/window\.STUDIO_FACES\.in\("team", q\.person, (esc\(prInitials\(q\.name\)\))\)/, "$1")], ["faces-publish-load", "pr3z", () => ""], ["faces-publish-busy", "pr3z", (l) => l.replace("!run.busy && ", "")], ["r2-press", "pr3q", () => "    return ["], ["pl2-bubble", "pr3q", () => ""]];
    for (const [mark, leg, edit] of PLANTS) {
      if (PLANTS_OFF) { skip("php " + mark + " planted out turns " + leg + " red (ETIUDA_PLANTS=off)"); continue; }
      const rel = ["ui/publish-window.js", "ui/app.js"].find((f) => fs.readFileSync(path.join(ROOT, f), "utf8").indexOf("plant:" + mark + " ") >= 0), text = fs.readFileSync(path.join(ROOT, rel), "utf8");
      const source = { [rel]: text.split("\n").map((l) => (l.indexOf("plant:" + mark + " ") >= 0 ? edit(l) : l)).join("\n") };
      let red = false;
      try { red = !Object.values(await (HOLDS[leg] || SAID[leg])(source)).every((x) => x === true); } catch { red = true; }
      check(red, "php " + mark + " planted out turns " + leg + " red");
    }

    /* ---- 6. THE ROWS A CHANGE IS SAID IN, and the pages beside --------------------------------------------------------- */
    const bare = (await S.newProject(root, "Bare", [{ code: "en", name: "English" }])).dir;
    const bareOpen = await S.openProject(bare), barePlan = await S.publishPlan(bare);
    check(bareOpen.lint.rows.length === 0 && barePlan.lint.rows.some((r) => r.why === "no cards"),
      "pr3aa a new catalog's emptiness is no finding; CONTROL: the publish plan still says it cannot go out with no replies: "
      + JSON.stringify([bareOpen.lint.rows.map((r) => r.why), barePlan.lint.rows.map((r) => r.why)]));

    const mvDir = (await S.newProject(root, "Moved", [{ code: "en", name: "English" }])).dir;
    const cat = (await S.addTag(mvDir, "shelf", { en: "Moorings" })).tag.id;
    const scOne = (await S.addTag(mvDir, "request", { en: "A late boat" })).tag.id;
    await S.addTag(mvDir, "request", { en: "A lost rope" });
    await S.addCard(mvDir, cat, "First", "Hello.");
    const second = (await S.addCard(mvDir, cat, "Second", "Goodbye.")).card.id;
    await S.moveTag(mvDir, scOne, 1);
    await S.moveCards(mvDir, [second], cat, (await S.openProject(mvDir)).draft.cards[0].id);
    const changed = await S.changesSince(mvDir), mvOpen = await wire(S.openProject(mvDir));
    const Q = loadPage({ api, uiLang: "en" }).page;
    Object.assign(Q.S, { open: mvOpen, chg: Object.assign(JSON.parse(JSON.stringify(changed)), { dir: mvOpen.dir }) });
    const orderRows = Q.__get("prRows")().o.map((r) => [r.t, said(r.run.replace(/<[^>]+>/g, "")), r.e.n]).filter((r) => /order/i.test(r[1]));
    check(orderRows.map((r) => r[0] + ": " + r[1]).sort().join("|") === "Moorings: Order of replies changed|Scenarios: Scenario order changed"
          && orderRows.every((r) => r[2] > 0),
      "pr3ab a moved scenario and a reply moved within its category each have a row of their own, under what they belong to, with its Undo: "
      + JSON.stringify(orderRows));

    /* AN ORDER ROW'S UNDO BESIDE A REPLY'S EDIT puts the order back and leaves the edit. The one entry holding both is made here from two. */
    {
      const two = (await S.newProject(root, "Both", [{ code: "en", name: "English" }])).dir;
      const bCat = (await S.addTag(two, "shelf", { en: "Moorings" })).tag.id;
      const one = (await S.addCard(two, bCat, "First", "Hello.")).card.id;
      const other = (await S.addCard(two, bCat, "Second", "Goodbye.")).card.id;
      await S.saveCard(two, one, { body: { en: "Hello there." } });
      await S.moveCards(two, [other], bCat, one);
      const at = path.join(two, "changes.json"), j = JSON.parse(fs.readFileSync(at, "utf8"));
      const moving = j.list.pop(), edit = j.list.pop();
      j.list.push(Object.assign({}, moving, { cards: edit.cards }));
      fs.writeFileSync(at, JSON.stringify(j));
      const open = await wire(S.openProject(two)), chg = await S.changesSince(two);
      const R = loadPage({ api, uiLang: "en" }).page;
      Object.assign(R.S, { open, chg: Object.assign(JSON.parse(JSON.stringify(chg)), { dir: open.dir }) });
      const row = R.__get("prRows")().o.find((r) => r.alone), button = row && row.e.n === moving.n ? 'data-part="order"' : "";
      const undone = await S.undoChange(two, moving.n, "order").catch((e) => ({ error: e.message }));
      const after = (await S.openProject(two)).draft.cards.map((c) => c.body.en), left = (await S.changesSince(two)).list.find((x) => x.n === moving.n);
      check(/data-part="order"/.test(button) && !undone.error && after.join("|") === "Hello there.|Goodbye." && !!left && !left.order && left.cards.length === 1,
        "pr3ai an order row's Undo, where its change also rewrote a reply, puts the order back and keeps the words: "
        + JSON.stringify([button.slice(0, 120), undone.error || null, after, left && [!!left.order, left.cards.length]]));
    }

    const wdDir = (await S.newProject(root, "Words", [{ code: "en", name: "English" }])).dir;
    const wCat = (await S.addTag(wdDir, "shelf", { en: "Moorings" })).tag.id;
    const wSc = (await S.addTag(wdDir, "request", { en: "A late boat" })).tag.id;
    const signOff = (said) => ({ list: [{ name: "SIGN_OFF", about: "closing words", rules: [{ when: [], write: { en: said } }] }] });
    await S.saveVariables(wdDir, signOff("Kind regards"));
    await S.saveVariables(wdDir, signOff("Best wishes"));
    await S.saveTag(wdDir, wSc, { action: { en: "Check the berth" } });
    await S.saveTag(wdDir, wCat, { hue: 2 });
    const wOpen = await wire(S.openProject(wdDir));
    const W = loadPage({ api, uiLang: "en" }).page;
    Object.assign(W.S, { open: wOpen, chg: Object.assign(JSON.parse(JSON.stringify(await S.changesSince(wdDir))), { dir: wOpen.dir }) });
    const all = W.__get("prRows")().o.map((r) => [r.t, r.what, said(r.run.replace(/<\/?(del|ins)>/g, "|").replace(/<[^>]+>/g, ""))]);
    const has = (t, what, text) => all.some((r) => r[0] === t && r[1] === what && r[2].indexOf(text) >= 0);
    check(has("Variables", "{SIGN_OFF}", "|Kind regards||Best wishes|") && !all.some((r) => /list:|\{"/.test(r[2]))
          && has("Scenarios", "comment action", "|Check the berth|") && has("Category", "colour", "|Green|"),
      "pr3ac a changed variable has a row with its name and its words before and after, and a scenario's comment action and a category's"
      + " colour are named and marked: " + JSON.stringify(all));

    const why = loadPage({ api, uiLang: "en" }), Y = why.page;
    Object.assign(Y.S, { open: opened, screen: "project", section: "audit", lang: "en" });
    Y.S.audit = { edition: "2026-10-01", rev: 1, all: ["2026-10-01"], revs: { "2026-10-01": 1 }, cards: [], counts: { cards: 1 }, person: { statement: "" },
      catalog: { hash: "h", ok: false }, signature: { present: false }, limits: [], report: { override: "The tide table follows on Monday." } };
    Y.__get("paintAudit")();
    const audited = said(why.node("#main").innerHTML.replace(/<[^>]+>/g, " "));
    check(audited.indexOf("Published with errors: The tide table follows on Monday.") >= 0,
      "pr3ad the reason written for publishing with errors is read again on the Audit page (the Archive's row: tests/archive-page.mjs, ap1): "
      + JSON.stringify(audited.slice(0, 200)));

    const rtDir = (await S.newProject(root, "Retired", [{ code: "en", name: "English" }])).dir;
    const rtCat = (await S.addTag(rtDir, "shelf", { en: "General" })).tag.id;
    const rtIds = [];
    for (const t of ["One", "Two", "Three"]) rtIds.push((await S.addCard(rtDir, rtCat, t, "Hello " + t + ".")).card.id);
    await setFolder(rtDir, path.join(SCRATCH, "rt-share"));
    await S.publishProject(rtDir, { now: "2026-09-01T09:00:00.000Z" });
    await S.retireCards(rtDir, [rtIds[0]]);
    await S.publishProject(rtDir, { now: "2026-09-02T09:00:00.000Z" });
    const rtOpen = await wire(S.openProject(rtDir)), rtArch = await wire(S.archiveTimeline(rtDir));
    const last = rtArch.editions[rtArch.editions.length - 1];
    const rtPage = loadPage({ api, uiLang: "en" }), Rt = rtPage.page;
    Object.assign(Rt.S, { open: rtOpen, screen: "project", section: "audit", lang: "en" });
    Rt.S.audit = JSON.parse(JSON.stringify(await S.auditEdition(rtDir, last.edition, null)));
    Rt.__get("paintAudit")();
    const rtAudit = said(rtPage.node("#main").innerHTML.replace(/<[^>]+>/g, " "));
    check(rtOpen.counts.cards === 2 && rtOpen.counts.retired === 1 && last.counts.cards === 2 && last.counts.retired === 1
          && /2 Replies in this revision 1 retired/.test(rtAudit),
      "pr3af a retired reply is not counted among the replies, in the catalog, the Archive's counts or the Audit page, which says it retired: "
      + JSON.stringify([rtOpen.counts, last.counts, rtAudit.slice(0, 260)]));

    const plain = (h) => said(h.replace(/<[^>]+>/g, " "));
    const rowText = plain(Rt.__get("rvRow")({ key: "card:c-0123456789:body.pl", op: "change", scope: "card", lang: "pl", was: "Old", becomes: "New" }));
    why.page.S.section = "audit";
    why.page.__get("paintAudit")();
    const auditText = plain(why.node("#main").innerHTML);
    check(rowText.indexOf("c-0123456789") < 0 && auditText.indexOf("This file has changed since it was published.") >= 0 && !/recompute/.test(auditText),
      "pr3ag a row of a file in Review shows no key, and an altered file is said as changed: " + JSON.stringify([rowText, auditText.slice(0, 80)]));

    /* The Replies page behind the window: what waits to be published, asked once per state of the draft, asked again after an Undo. */
    const stDir = (await S.newProject(root, "Stale", [{ code: "en", name: "English" }])).dir;
    const stCat = (await S.addTag(stDir, "shelf", { en: "General" })).tag.id;
    for (const t of ["One", "Two"]) await S.addCard(stDir, stCat, t, "The tide is high.");
    await setFolder(stDir, path.join(SCRATCH, "stale-share"));
    await S.publishProject(stDir, { now: "2026-09-01T09:00:00.000Z" });
    const hits = (await S.findPlaces(stDir, { find: "tide" })).rows;
    await S.replacePlaces(stDir, { find: "tide", replace: "" }, hits.map((r) => r.key));
    const stApi = Object.assign({}, api, { changedSince: (d) => wire(S.changedSince(d)), changesSince: (d) => wire(S.changesSince(d)), undoChange: (...a) => wire(S.undoChange(...a)) });
    const St = loadPage({ api: stApi, uiLang: "en" }).page;
    Object.assign(St.S, { open: await wire(S.openProject(stDir)), screen: "project", section: "cards", lang: "en" });
    const waitsNow = async (n) => { for (let i = 0; i < 300 && !(St.S.regSince && St.S.regSince.total === n); i++) await new Promise((r) => setTimeout(r, 20)); return St.S.regSince ? [St.S.regSince.total, St.S.regSince.cards.size] : null; };
    St.paint(); St.__get("regSinceOf")();
    const stWas = await waitsNow(2);
    St.S.chg = Object.assign(JSON.parse(JSON.stringify(await S.changesSince(stDir))), { dir: St.S.open.dir });
    const gone = await St.chgUndo(St.S.chg.list.filter((e) => e.did && e.did.kind === "replace")[0].n);
    const stNow = await waitsNow(0);
    check(!!stWas && stWas.join() === "2,2" && !gone.err && !!stNow && stNow.join() === "0,0",
      "pr3st an Undo from the Publish window is followed by the Replies page's count of changes to publish and its rows' dots: " + JSON.stringify([stWas, gone.err || null, stNow]));
    /* ---- A LANGUAGE REMOVED, as the Changes list says it ------------------------------------------------------------ */
    const lgDir = (await S.newProject(root, "Tongues", [{ code: "en" }, { code: "pl" }, { code: "uk" }])).dir;
    const lgCat = (await S.addTag(lgDir, "shelf", { en: "Moorings", pl: "Cumowanie", uk: "Причал" })).tag.id;
    await S.addTag(lgDir, "request", { en: "a late boat", pl: "spóźnioną łódź" }, { en: "Late boat", pl: "Spóźniona łódź" });
    for (const t of ["One", "Two"]) await S.addCard(lgDir, lgCat, t, "Hello " + t + ".");
    const lgAt = path.join(lgDir, "draft.json"), lgDraft = JSON.parse(fs.readFileSync(lgAt, "utf8"));
    for (const c of lgDraft.cards) { c.title.pl = "Tytuł"; c.body.pl = "Dzień dobry."; }
    Object.assign(lgDraft, { greet: { en: ["Good morning", "Good afternoon", "Good evening"], pl: ["Dzień dobry", "Dzień dobry", "Dobry wieczór"] },
      stop: { en: ["the"], pl: ["oraz", "albo"] }, notes: { en: "New hours", pl: "Nowe godziny" } });
    fs.writeFileSync(lgAt, JSON.stringify(lgDraft, null, 2) + "\n", "utf8");
    await S.removeLang(lgDir, "pl", { confirm: true });
    const lgApi = { publishPlan: (d) => wire(S.publishPlan(d)), open: (d) => wire(S.openProject(d)), changesSince: (d) => wire(S.changesSince(d)), teams: () => Promise.resolve({ error: null, teams: [] }) };
    const lgN = (await S.changesSince(lgDir)).list.find((e) => e.other && e.other.keys.includes("langs")).n;
    const lgBacks = [];
    for (const lang of ["en", "pl"]) {
      const at = await windowOn({ api: lgApi, opened: await lgApi.open(lgDir), lang });
      const words = Array.from(at.sec("changes").matchAll(new RegExp('<button[^>]*data-act="pr-undo" data-n="' + lgN + '"[^>]*>(.*?)</button>', "g")), (m) => said(m[1]));
      lgBacks.push([words.length, Array.from(new Set(words))]);
    }
    /* a removal the list does not hold, found against the last revision, has no such mark */
    const lgFound = (await windowOn({ api: lgApi, opened: await lgApi.open(lgDir) })).P.__get("prUndoWords")({ elsewhere: true, cards: [],
      other: { keys: ["langs"], was: { langs: [{ code: "en" }, { code: "pl" }] }, now: { langs: [{ code: "en" }] } } });
    check(lgBacks[0][0] >= 6 && lgBacks[0][1].join("|") === "Bring back Polish" && lgBacks[1][0] === lgBacks[0][0] && lgBacks[1][1].join("|") === "Przywróć język polski" && lgFound === "Undo",
      "pr3lb every button of a language's removal says it brings that language back, by its name: " + JSON.stringify([lgBacks, lgFound]));
    const lgPage = (await windowOn({ api: lgApi, opened: await lgApi.open(lgDir) })).P;
    const lgRows = lgPage.__get("prRows")().o.filter((r) => r.e.n === lgN).map((r) => [r.t, r.what, said(r.run.replace(/<[^>]+>/g, ""))]);
    const lgHas = (t, what, words) => lgRows.some((r) => r[0] === t && r[1] === what && r[2] === words);
    check(lgHas("Greetings", "Polish", "Dzień dobry, Dzień dobry, Dobry wieczór") && lgHas("Words that search skips", "Polish", "oraz, albo")
          && lgHas("Note", "Polish", "Nowe godziny") && lgHas("Languages", "", "English, Polish, Ukrainian")
          && lgHas("Category", "Polish · Name", "Cumowanie") && lgHas("Scenarios", "Polish · Name", "Spóźniona łódź")
          && !lgRows.some((r) => /\b(en|pl|uk)\b|\[|\{/.test(r[2])),
      "pr3lc the removal's other rows are words: a heading of their own, the language at the left or first in the label, languages by name: "
      + JSON.stringify(lgRows));

    /* ---- 7. THE ROWS ARE WHAT WOULD REACH THE TEAM ------------------------------------------------------------------- */
    const twoReplies = async (name) => {
      const dir = (await S.newProject(root, name, [{ code: "en", name: "English" }])).dir;
      const shelf = (await S.addTag(dir, "shelf", { en: "General" })).tag.id;
      const refund = (await S.addCard(dir, shelf, "Refund", "Refunds take ten days.")).card.id;
      const seats = (await S.addCard(dir, shelf, "Seats", "Seats are free.")).card.id;
      await setFolder(dir, path.join(SCRATCH, name + "-share"));
      await S.publishProject(dir, { now: "2026-09-01T09:00:00.000Z" });
      return { dir, shelf, refund, seats };
    };
    const changesOn = async (dir, source) => {
      const api = { publishPlan: (d) => wire(S.publishPlan(d)), open: (d) => wire(S.openProject(d)), changesSince: (d) => wire(S.changesSince(d)), teams: () => Promise.resolve({ error: null, teams: [] }) };
      const html = (await windowOn({ api, opened: await api.open(dir), source })).sec("changes");
      return { html: said(html), titles: Array.from(html.matchAll(/<div class="pb-ct"><b>(.*?)<\/b>/g), (m) => said(m[1])),
        undos: Array.from(html.matchAll(/data-act="pr-undo" data-n="(-?\d+)"/g), (m) => +m[1]) };
    };
    const rs = await twoReplies("Restored");
    const first = fs.readdirSync(path.join(rs.dir, "archive")).filter((n) => !n.startsWith(".")).sort()[0];
    await S.saveCard(rs.dir, rs.refund, { body: { en: "Refunds take a week." } });
    await S.publishProject(rs.dir, { now: "2026-09-02T09:00:00.000Z" });
    await S.addCard(rs.dir, rs.shelf, "Lounge", "The lounge is open.");
    await S.saveCard(rs.dir, rs.seats, { body: { en: "Seats cost ten euros." } });
    await S.restoreEdition(rs.dir, first);
    const roll = (await S.changesSince(rs.dir)).list.find((e) => e.did && e.did.kind === "rollback");
    const pb = await twoReplies("Put back");
    await S.saveCard(pb.dir, pb.refund, { title: { en: "Refunds" } });
    await S.saveCard(pb.dir, pb.seats, { body: { en: "Seats are free today." } });
    await S.saveCard(pb.dir, pb.refund, { title: { en: "Refund" } });
    const pbHalf = (source) => changesOn(pb.dir, source);
    const LEGS = {
      pr4a: async (source) => { const got = await changesOn(rs.dir, source);
        return { ok: got.titles.length === 2 && got.titles[1] === "Refund" && got.undos.join() === String(roll.n) && !/Lounge|ten euros/.test(got.html), got }; },
      pr4b: async (source) => { const got = await pbHalf(source); return { ok: got.titles.join() === "Seats", got }; },
    };
    const a = await LEGS.pr4a();
    check(a.ok, "pr4a after a restore the rows are what differs from the last revision, under the restore's own line with the one Undo: " + JSON.stringify(a.got));
    const b = await LEGS.pr4b();
    await S.saveCard(pb.dir, pb.seats, { body: { en: "Seats are free." } });
    const none = await changesOn(pb.dir);
    check(b.ok && !none.titles.length && !none.undos.length && /Nothing has changed since rev 1/.test(none.html),
      "pr4b a reply put back as the last revision holds it has no row, and with none left the window says nothing has changed: " + JSON.stringify([b.got, none]));
    await S.saveCard(pb.dir, pb.seats, { body: { en: "Seats are free today." } });
    /* a restore that moves a reply back and puts another category's replies back in order */
    const or = (await S.newProject(root, "Orders", [{ code: "en", name: "English" }])).dir;
    const orCats = [];
    for (const n of ["Alpha", "Bravo", "Charlie"]) orCats.push((await S.addTag(or, "shelf", { en: n })).tag.id);
    const orIds = [];
    for (const [t, c] of [["One", 0], ["Two", 0], ["Three", 1], ["Four", 1], ["Five", 2]]) orIds.push((await S.addCard(or, orCats[c], t, t + ".")).card.id);
    await setFolder(or, path.join(SCRATCH, "orders-share"));
    await S.publishProject(or, { now: "2026-09-01T09:00:00.000Z" });
    const orFirst = fs.readdirSync(path.join(or, "archive")).filter((n) => !n.startsWith(".")).sort()[0];
    await S.moveCards(or, [orIds[1]], orCats[0], orIds[0]);
    await S.moveCards(or, [orIds[2]], orCats[2]);
    await S.publishProject(or, { now: "2026-09-02T09:00:00.000Z" });
    await S.restoreEdition(or, orFirst);
    LEGS.pr4c = async (source) => {
      const api = { publishPlan: (d) => wire(S.publishPlan(d)), open: (d) => wire(S.openProject(d)), changesSince: (d) => wire(S.changesSince(d)), teams: () => Promise.resolve({ error: null, teams: [] }) };
      const P = (await windowOn({ api, opened: await api.open(or), source })).P;
      const got = P.__get("prRows")().o.filter((r) => /Order of replies/.test(said(r.run.replace(/<[^>]+>/g, "")))).map((r) => r.t);
      return { ok: got.join() === "Alpha", got };
    };
    const c = await LEGS.pr4c();
    check(c.ok, "pr4c after a restore that moved a reply back, a category the move left alone still says its order changed: " + JSON.stringify(c.got));
    /* a title changed and put back beside a text that still differs */
    const pt = await twoReplies("Parts");
    await S.saveCard(pt.dir, pt.refund, { title: { en: "Refunds" } });
    await S.saveCard(pt.dir, pt.refund, { body: { en: "Refunds take a week." } });
    await S.saveCard(pt.dir, pt.refund, { title: { en: "Refund" } });
    LEGS.pr4d = async (source) => {
      const api = { publishPlan: (d) => wire(S.publishPlan(d)), open: (d) => wire(S.openProject(d)), changesSince: (d) => wire(S.changesSince(d)), teams: () => Promise.resolve({ error: null, teams: [] }) };
      const got = (await windowOn({ api, opened: await api.open(pt.dir), source })).P.__get("prRows")().c.map((r) => r.what);
      return { ok: got.join() === "English", got };
    };
    const d = await LEGS.pr4d();
    check(d.ok, "pr4d a title put back as the last revision holds it has no row, though the reply's text still differs: " + JSON.stringify(d.got));
    for (const [mark, leg] of [["pr-net", "pr4a"], ["pr-as-sent", "pr4b"], ["pr-moved-order", "pr4c"], ["pr-part-as-sent", "pr4d"]]) {
      if (PLANTS_OFF) { skip("php " + mark + " planted out turns " + leg + " red (ETIUDA_PLANTS=off)"); continue; }
      const text = fs.readFileSync(path.join(ROOT, "ui/app.js"), "utf8");
      const source = { "ui/app.js": text.split("\n").map((l) => (l.indexOf("plant:" + mark + " ") >= 0 ? ({ "pr-net": "    const net = null;", "pr-moved-order": "        if (touched.size) return;", "pr-part-as-sent": "    const stands = () => false;" }[mark] || "") : l)).join("\n") };
      check(!(await LEGS[leg](source)).ok, "php " + mark + " planted out turns " + leg + " red");
    }
  } catch (e) {
    check(false, "the legs stopped after " + asserted + " checks: " + (e && e.stack || e));
  }

  if (!argv.includes("--keep")) dropScratch(SCRATCH, "publish-press");
  const ok = failed === 0 && asserted + skipped === EXPECTED;
  console.log("#counts checks=" + asserted + " skipped=" + skipped + " failed=" + failed + " expected=" + EXPECTED);
  console.log("RESULT: " + (ok ? "ok" : "FAIL") + " checks=" + asserted + " skipped=" + skipped + " failed=" + failed + " expected=" + EXPECTED);
  process.exit(ok ? 0 : 1);
}

main(process.argv.slice(2)).catch((e) => { console.error(e && e.stack || e); process.exit(2); });
