/* THE PUBLISHING WINDOW, THE PRESS (the designer's press with the designer's map).
 *
 *     node tests/publish-press.mjs [--keep]
 *
 * A real project published through src/studio.mjs, read by publishPlan's strip, and the press painted on
 * tests/page-stand-in.mjs. What it holds: the strip reads every card against the last edition (new, changed, retired,
 * as it was), and before a first edition every card is new; the press says the revision, the edition, the strip's
 * counts, its gates and where the file goes, and turns Polish whole; Publish writes the file and the one note, to the
 * desks by language and to the archive, and the window lands on the new rev with the bubble under its tab, a press
 * finishing the drawing; a refusal leaves the press where it was, ready to press again; warnings, an empty note and desks
 * below the edition ask nothing, and the first publish names the file from the title. Markup, state and files only: the motion and the look are the vendor's.
 */
import "./licensed-env.mjs";
import { licensedOpts } from "./licensed.mjs";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import * as S from "../src/studio.mjs";
import { clearScratch, dropScratch } from "./scratch.mjs";
import { loadPage } from "./page-stand-in.mjs";
import { textHolder } from "./ui-code.mjs";
import { markHolder } from "./plant-copy.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
/* The string table's pairs (ui/lang.js, its PL block): a settled sentence is found by its key, whole or by its opening words,
   and its Polish read beside it, so a change of wording needs no second copy here. */
const TABLE = (() => {
  const t = fs.readFileSync(path.join(ROOT, "ui", "lang.js"), "utf8"), a = t.indexOf("const PL = {"), b = t.indexOf("const PL_FEW = {");
  return new Map([...t.slice(a, b).matchAll(/^ {4}("(?:[^"\\\n]|\\.)*"):\s*\n?\s*("(?:[^"\\]|\\.)*")/gm)].map((m) => [JSON.parse(m[1]), JSON.parse(m[2])]));
})();
const tableSaid = (start, vars) => {
  const k = TABLE.has(start) ? [start] : [...TABLE.keys()].filter((x) => x.startsWith(start));
  if (k.length !== 1) throw new Error("tests/publish-press.mjs: " + k.length + " keys of the table open with " + JSON.stringify(start));
  const fill = (t) => Object.keys(vars || {}).reduce((a, n) => a.split("{" + n + "}").join(vars[n]), t);
  return { en: fill(k[0]), pl: fill(TABLE.get(k[0])) };
};
const SCRATCH = path.join(ROOT, "scratch", "publish-press");
const EXPECTED = 42; /* 32 before, and pr3t, pr3u, pw1, pn1, pn2 and pf1 with the simpler publish window, and pr3v, pr3w, pr2e2 and pr2e3 */

/* ETIUDA_PLANTS=off (a merge's area run) skips the plant legs pr3i, pr3l and pr3n and counts them toward EXPECTED;
   the release profile runs with plants on, so they still run there. */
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
    await S.setPublishFolder(dir, share);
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

    /* ---- 2. THE PRESS, painted ----------------------------------------------------------------------------------- */
    const desks = { value: null };
    const calls = [];
    const licence = await licensedOpts();
    const api = {
      publishPlan: (d) => wire(S.publishPlan(d, licence)),
      desks: () => Promise.resolve(desks.value),
      publish: (d, o) => { calls.push(["publish", o]); return wire(S.publishProject(d, o)); },
      open: (d) => wire(S.openProject(d)),
      projects: () => wire(S.listProjects(root)),
      tabs: () => Promise.resolve({ error: null }),
      proposals: (d) => wire(S.listProposals(d)),
    };
    const home = loadPage({ api, uiLang: "en" });
    const P = home.page;
    const opened = await wire(S.openProject(dir));
    /* A team is the only way to publish: the press opens for a catalog the project's record puts on one. */
    opened.project.sealedTeam = "t-0123456789abcdef";
    Object.assign(P.S, { open: opened, screen: "project", section: "cards", lang: "en", sel: null,
      tabs: [{ dir, name: "Press", rev: 1 }], host: { tour: { offered: true }, langs: S.builtLangs() } });
    await P.ACTS.publish();
    const h = home.node("#dlg").innerHTML;
    const legend = said((/id="pwcLegend">([\s\S]*?)<\/div>/.exec(h) || [])[1]);
    const line = said((/<p class="pwc-line">([\s\S]*?)<\/p>/.exec(h) || [])[1]);
    check(P.S.cover === "publish" && /<h2>Publish Press<\/h2>/.test(h) && said((/aria-label="(rev[^"]*)"/.exec(h) || [])[1]) === "rev 1 becomes rev 2"
          && /^1 new reply 1 reply changed 2 replies retired 1 reply as in rev 1 \(\S+\) 3 replies go out in rev 2 \(\S+\)$/.test(legend)
          && line === "Every desk that reads the folder is offered this revision, and nothing changes for anyone until they accept it.",
      "pr2a the press names the project, the revision it makes, the strip's counts and the line under the title: "
      + JSON.stringify([legend, line]));
    const gates = [...h.matchAll(/<div class="pwc-gate" data-gate="[a-z]+"><span class="g ([a-z]+)"/g)].map(m => m[1]);
    const gateNames = [...h.matchAll(/data-gate="([a-z]+)"/g)].map(m => m[1]).join(",");
    check(gates.length === 5 && gates.every(g => g === "ok") && /5 of 5/.test(said(h)) && !/id="notes"/.test(h)
          && /id="leadNote-en"/.test(h) && /id="leadNote-pl"[^>]* hidden/.test(h) && /data-act="pr-lead" data-v="pl"/.test(h)
          && gateNames === "lint,langs,file,sign,licence",
      "pr2b five gates pass, the signature's among them, and none for the seal or the archive copy; one note box in each language, one shown at a time, and no second box: "
      + gateNames);
    check(!/Plain|Sealed/.test(said(h)) && !/class="kdisc/.test(h) && /<span class="stamp mono" data-stamp>\S+<\/span>/.test(h)
          && !/<span class="k">Revision<\/span>/.test(h),
      "pr2c the press says neither Plain nor Sealed and prints no key; the dated stamp is small print under the rev, not a column of its own (was: a Revision column)");
    desks.value = { team: { sealed: true, epoch: 3, leadPrint: "87ad0879ac3e9ff6", roster: [
      { name: "Ola", admitted: true }, { name: "Jan", admitted: true }, { name: "Ewa", admitted: false }] } };
    await P.ACTS.publish();
    const hs = home.node("#dlg").innerHTML;
    check(!/class="kdisc"|87ad 0879/.test(hs) && said(hs).indexOf("Where it goes 2 team members") >= 0
          && !/epoch/i.test(said(hs))
          && said(hs).indexOf("Sealed for the team, epoch 3: only an admitted desk opens it.") < 0,
      "pr2d sealed, it hides the key print and counts the admitted desks");
    const plan = P.S.plan;
    P.S.plan = Object.assign({}, plan, { lint: Object.assign({}, plan.lint, { errors: 1, rows: [{ severity: "error", why: "Two cards"
      + " carry one title." }] }) });
    const he = P.coverHtml();
    check(/<span class="g stop"/.test(he) && /id="override"/.test(he) && /4 of 5/.test(said(he)) && /Two cards carry one title\./.test(he),
      "pr2e CONTROL: an error stops the lint gate, shows the engine's sentence and asks for the note; four of five pass");
    P.S.plan = Object.assign({}, plan, { lint: Object.assign({}, plan.lint, { errors: 2, rows: [{ severity: "error", why: "Two cards"
      + " carry one title." }, { severity: "error", why: "card c-one (en): {INTENT} is no longer a token. Write {SCENARIO_INSTRUMENTAL} in its place." }] }) });
    const hh = P.coverHtml();
    const footSay = (h) => said((/<div class="foot pwc-foot"><span class="say">([^]*?)<\/span>/.exec(h) || [])[1] || "").trim();
    const OLD_EN = "An old variable cannot be published: Etiuda no longer fills it, so the customer would see it as typed. Mend it in its reply first.";
    const OLD_PL = "Starej zmiennej nie można opublikować: Etiuda już jej nie wypełnia, więc klient zobaczyłby ją dosłownie. Należy ją najpierw poprawić w odpowiedzi.";
    const plHome = loadPage({ api, uiLang: "pl" });
    Object.assign(plHome.page.S, { open: opened, screen: "project", section: "cards", lang: "pl", sel: null, plan: P.S.plan,
      tabs: [{ dir, name: "Press", rev: 1 }], host: { tour: { offered: true }, langs: S.builtLangs() } });
    let hp = "";
    try { hp = plHome.page.coverHtml(); } catch (e) { hp = String(e && e.message); }
    check(/<span class="g stop"/.test(hh) && !/id="override"/.test(hh) && !/needs a note/.test(hh) && !/data-act="do-publish"/.test(hh)
          && /data-act="cover-close"/.test(hh) && said(hh).indexOf(OLD_EN) >= 0 && said(hp).indexOf(OLD_PL) >= 0 && !/data-act="do-publish"/.test(hp)
          && /\{INTENT\} is no longer a token\./.test(hh) && /Two cards carry one title\./.test(hh)
          && footSay(hh) === "Esc goes back to the replies." && footSay(hp) === "Esc wraca do odpowiedzi.",
      "pr2e2 a former scenario token among the errors stops the lint gate with no note offered and no Confirm, the designer's sentence saying why"
      + " in English and Polish, and the foot says only how to go back: " + JSON.stringify({ en: said(hh).indexOf(OLD_EN), pl: said(hp).indexOf(OLD_PL),
        foot: [footSay(hh), footSay(hp)] }));
    P.S.plan = Object.assign({}, plan, { lint: Object.assign({}, plan.lint, { errors: 1, rows: [{ severity: "error",
      why: "tag t-late topic (en): {INTENT} is no longer a token. Write {SCENARIO_INSTRUMENTAL} in its place." }] }) });
    const ht = P.coverHtml();
    const SC_EN = "An old variable cannot be published: Etiuda no longer fills it, so the customer would see it as typed. Mend it in the scenario's nominative or instrumental first.";
    const SC_PL = "Starej zmiennej nie można opublikować: Etiuda już jej nie wypełnia, więc klient zobaczyłby ją dosłownie. Należy ją najpierw poprawić w mianowniku lub narzędniku sytuacji.";
    plHome.page.S.plan = P.S.plan;
    let htp = "";
    try { htp = plHome.page.coverHtml(); } catch (e) { htp = String(e && e.message); }
    check(/<span class="g stop"/.test(ht) && !/id="override"/.test(ht) && !/data-act="do-publish"/.test(ht) && said(ht).indexOf(SC_EN) >= 0
          && said(ht).indexOf(OLD_EN) < 0 && said(htp).indexOf(SC_PL) >= 0 && said(htp).indexOf(OLD_PL) < 0,
      "pr2e3 a former scenario token in a scenario's name stops the lint gate the same way, with no note offered and no Confirm, the designer's"
      + " sentence sending it to the scenario's forms in English and Polish, where a reply's says its reply: " + JSON.stringify({ en: said(ht).indexOf(SC_EN), pl: said(htp).indexOf(SC_PL) }));
    /* THE SIGNATURE'S GATE (key out of sight): hidden when this computer can sign; otherwise one plain line without prints. */
    const signGateHtml = (sg) => { P.S.plan = Object.assign({}, plan, { signing: sg });
      return (/data-gate="sign">([^]*?)<\/div><\/div>/.exec(P.coverHtml()) || [])[1] || ""; };
    const signSaid = (sg) => said(signGateHtml(sg));
    const hOpen = signGateHtml({ keyId: "studio-87ad0879ac3e9ff6", print: "87ad0879ac3e9ff6", opens: true });
    const sShut = signSaid({ keyId: "studio-87ad0879ac3e9ff6", print: "87ad0879ac3e9ff6", opens: false });
    const sNone = signSaid({ keyId: "", print: "", opens: false });
    const sBroken = signSaid({ keyId: "", print: "", opens: false, unreadable: true });
    const unsignedLine = tableSaid("This computer could not sign, so the revision").en;
    check(hOpen === "" && !/Signing unavailable|Unsigned/.test(sShut) === false
          && /Signing unavailable/.test(sShut) && sShut.indexOf(unsignedLine) >= 0 && !/87ad 0879|Unsigned/.test(sShut)
          && /Signing unavailable/.test(sNone) && sNone.indexOf(unsignedLine) >= 0
          && /Signing unavailable/.test(sBroken) && !/There is no signing key yet/.test(sBroken),
      "pr2g the signature's gate hides when signing works, and states failure plainly without prints or Unsigned: "
      + JSON.stringify([hOpen === "", sShut.slice(0, 40), sNone.slice(0, 40)]));
    /* AFTER SIGNED EDITIONS AN UNSIGNED ONE DOES NOT GO: where an earlier edition was signed and signing fails, the gate stops plainly. */
    const signStop = (sg, before) => { P.S.plan = Object.assign({}, plan, { signing: sg, signedBefore: before });
      const h = P.coverHtml();
      return { hasRow: /data-gate="sign"/.test(h),
        said: said((/data-gate="sign">([^]*?)<\/div><\/div>/.exec(h) || [])[1] || ""),
        stop: /data-gate="sign"><span class="g stop"/.test(h), count: (/(\d) of \d/.exec(said(h)) || [])[1] }; };
    const shutKey = { keyId: "studio-87ad0879ac3e9ff6", print: "87ad0879ac3e9ff6", opens: false };
    const stShut = signStop(shutKey, true), stNone = signStop({ keyId: "", print: "", opens: false }, true);
    const stOpen = signStop({ keyId: "studio-87ad0879ac3e9ff6", print: "87ad0879ac3e9ff6", opens: true }, true);
    const stFirst = signStop(shutKey, false);
    const refusedLine = tableSaid("Earlier revisions of this catalog were signed.").en;
    check(stShut.stop && stShut.said.indexOf(refusedLine) >= 0 && !/Restore the key/.test(stShut.said) && stShut.count === "4"
          && stNone.stop && stNone.said.indexOf(refusedLine) >= 0
          && !stOpen.hasRow && !stOpen.stop
          && !stFirst.stop && /could not sign/.test(stFirst.said),
      "pr2s after signed editions, failure stops the signature's gate plainly without restore wording; working signing hides the gate: "
      + JSON.stringify([stShut, stOpen.hasRow, stFirst.stop]));
    P.S.plan = plan;

    const pl = loadPage({ api, uiLang: "pl" });
    pl.sandbox.STUDIO_T.set("pl");
    Object.assign(pl.page.S, { open: opened, screen: "project", section: "cards", lang: "en", uiLang: "pl", plan, planDesks: desks.value,
      cover: "publish" });
    const ph = said(pl.page.coverHtml());
    const english = ["Publish", "Before publishing", "Note for this revision", "What it passes", "What you write", "Where it goes",
      "Rev", "Revision", "Last published", "Second today", "reply", "go out", "Sealed", "admitted", "Change folder",
      "Enter publishes", "of 5", "Every desk that reads the folder is offered this revision",
      "rev "].filter(w => ph.indexOf(w) >= 0);
    check(pl.sandbox.STUDIO_T.ready("publish") && english.length === 0 && /Przed publikacją/.test(ph) && !/Przez co przechodzi/.test(ph)
          && !/Opis wydania/.test(ph) && /5 z 5/.test(ph)
          && /3 odpowiedzi wycofane|2 odpowiedzi wycofane/.test(ph) && /Osoby z zespołu dopuszczone do tego folderu: 2\./.test(ph)
          && ph.indexOf("Notatka do tego wydania") >= 0
          && ph.indexOf("Każde stanowisko, które czyta ten folder, dostanie propozycję tego wydania, a u nikogo nic się nie zmieni, dopóki jej nie przyjmie.") >= 0
          && !/epok/i.test(ph),
      "pr2f the press turns Polish whole, its counted words in their few forms: " + JSON.stringify(english));

    /* ---- 3. PUBLISH: the file, the drawing, the landing ---------------------------------------------------------- */
    home.doc.absent = new Set(["#override"]);
    home.node("#leadNote-en").value = "The courier hours.";
    home.node("#leadNote-pl").value = "Kurier o 15:00.";
    const going = P.ACTS["do-publish"]();
    await new Promise(f => setTimeout(f, 300));
    const busyMid = P.__get("prBusy");
    P.ACTS["cover-close"]();                      /* Escape while it draws finishes the drawing and does not close under it */
    const coverMid = P.S.cover;
    await going;
    const pub = calls.find(c => c[0] === "publish");
    const proj = JSON.parse(fs.readFileSync(path.join(dir, "project.json"), "utf8"));
    /* ONE NOTE, BOTH PLACES: the boxes' words go into the edition by language, and the publish makes the archive's notes of them. */
    const archNote = (() => { try { return fs.readFileSync(path.join(dir, "archive", proj.edition, "notes.md"), "utf8"); } catch { return ""; } })();
    check(busyMid === true && coverMid === "publish" && pub && pub[1].leadNotes && pub[1].leadNotes.en === "The courier hours." && pub[1].leadNotes.pl === "Kurier o 15:00."
          && pub[1].notes === undefined && archNote === "EN: The courier hours.\n\nPL: Kurier o 15:00.\n"
          && proj.rev === 2 && P.S.cover === null && P.S.tabs[0].rev === 2 && P.__get("prBusy") === false,
      "pr3a Publish writes rev 2 with the one note typed, in each language for the desks and the same words in the archive's notes, and the window lands once the drawing is finished: "
      + JSON.stringify([busyMid, coverMid, proj.rev, P.S.cover, P.S.tabs[0].rev, archNote.trim()]));
    check(home.node("#pressed").hidden === false && said(home.node("#pressedTitle").textContent) === "Rev 2 is in the folder."
          && /^Revision \S+\. Team members admitted to this folder:\s2\. 1 more is named/.test(said(home.node("#pressedBody").textContent))
          && /^Rev 2 \(\S+\) is in the folder\.$/.test(said(home.node("#said").textContent)),
      "pr3b the bubble under the tab says the new rev is in the folder and where, and a reader is told: "
      + JSON.stringify([home.node("#pressedTitle").textContent, home.node("#pressedBody").textContent, home.node("#said").textContent, home.node("#pressed").hidden]));
    const bodyWithout = said(home.node("#pressedBody").textContent);
    P.__get("prLanded")({ rev: 2, edition: "2026-10-22", ec: "press.ec", folder: share, syncPending: true }, {}, P.__get("prDeskLine")());
    const bodyWith = said(home.node("#pressedBody").textContent);
    const pubLine = tableSaid("Revision published.").en;
    check(!bodyWithout.includes(pubLine)
          && bodyWith.includes(pubLine),
      "pr3e a publish reply with syncPending shows the pending sentence beside the landed notice, and one without does not: "
      + JSON.stringify([bodyWithout.includes("shortly"), bodyWith.includes("shortly")]));

    /* (a) the press caption says W2's caption, in English and in Polish. MOVED 2026-11-26 with the folder team's branch of the map: was "the press caption on a relay
       team says W2's caption and a folder team's says today's" ("The edition is in the team's folder." / "Wydanie jest już w folderze zespołu."); the caption is one now, the
       relay's, whatever place the page is handed. */
    const relayFolder = path.join(SCRATCH, "relay", "0123456789abcdef0123456789abcdef");
    const capOf = (page, dir) => { try { return page.__get("prPressCap")(dir); } catch { return ""; } };
    const enRelayCap = capOf(P, relayFolder);
    const enFolderCap = capOf(P, share);
    const plRelayCap = capOf(pl.page, relayFolder);
    const w2RelayEn = "Each running desk takes the file once the relay has it and offers it to the person at it; a desk that is closed finds it when it next starts.";
    const w2FolderEn = "The edition is in the team's folder.";
    const w2RelayPl = "Każde włączone stanowisko weźmie plik, gdy tylko dotrze on do przekaźnika, i zaproponuje go osobie, która przy nim pracuje; wyłączone znajdzie go przy następnym uruchomieniu.";
    const w2FolderPl = "Wydanie jest już w folderze zespołu.";
    check(enRelayCap === w2RelayEn && enFolderCap === w2RelayEn && plRelayCap === w2RelayPl,
      "pr3f the press caption says W2's relay caption in English and in Polish, whatever place the page is handed (no folder team's caption is left): "
      + JSON.stringify([enRelayCap === w2RelayEn, enFolderCap === w2RelayEn, plRelayCap === w2RelayPl]));

    /* (b) a publish reply with syncFailed shows the W2 failure sentence in English and Polish, and a sync that outlasts the wait still says today's sentence */
    P.__get("prLanded")({ rev: 2, edition: "2026-10-22", ec: "press.ec", folder: relayFolder, syncFailed: true }, {}, P.__get("prDeskLine")());
    const bodyFailedEn = said(home.node("#pressedBody").textContent);
    pl.page.__get("prLanded")({ rev: 2, edition: "2026-10-22", ec: "press.ec", folder: relayFolder, syncFailed: true }, {}, pl.page.__get("prDeskLine")());
    const bodyFailedPl = said(pl.node("#pressedBody").textContent);
    const { en: failLineEn, pl: failLinePl } = tableSaid("Studio could not connect. The revision is saved");
    check(bodyFailedEn.includes(failLineEn) && !bodyFailedEn.includes("shortly")
          && !bodyFailedEn.includes(w2FolderEn)
          && bodyFailedPl.includes(failLinePl) && !bodyFailedPl.includes("za chwilę")
          && !bodyFailedPl.includes(w2FolderPl)
          && bodyWith.includes(pubLine)
          && !bodyWith.includes(failLineEn),
      "pr3g a publish reply with syncFailed shows the W2 failure sentence in English and Polish, and a sync that outlasts the wait still says today's sentence: "
      + JSON.stringify([bodyFailedEn.includes("could not be reached"), bodyFailedPl.includes("Nie udało się teraz połączyć")]));

    /* (c) pr3o: the rolled-forward sentence is gone with the team file and head a folder publish no longer writes (the folder team's
       removal). A reply that still carries ringHeadLater, as an older shell's would, says nothing of it: the ordinary folder sentence stands.
       plant:w4-ring-head-later (twice: in the page and in this leg's plant, pr3p) stood on that sentence's line, which is gone; plant:w4-ring-head-later the mark stays until the plant guard has a way to retire one. */
    const w4LaterEn = "The edition is in the team's folder. The team's own records could not be brought up to date this time, so they follow with the next publish; nothing needs doing now.";
    const w4LaterPl = "Wydanie jest już w folderze zespołu. Zapisów zespołu nie udało się tym razem zaktualizować, więc zostaną uzupełnione przy następnej publikacji; teraz nic nie trzeba robić.";
    P.__get("prLanded")({ rev: 2, edition: "2026-10-22", ec: "press.ec", folder: share, ringHeadLater: true }, {}, P.__get("prDeskLine")());
    const bodyLaterEn = said(home.node("#pressedBody").textContent);
    pl.page.__get("prLanded")({ rev: 2, edition: "2026-10-22", ec: "press.ec", folder: share, ringHeadLater: true }, {}, pl.page.__get("prDeskLine")());
    const bodyLaterPl = said(pl.node("#pressedBody").textContent);
    P.__get("prLanded")({ rev: 2, edition: "2026-10-22", ec: "press.ec", folder: share }, {}, P.__get("prDeskLine")());
    const bodyOrdEn = said(home.node("#pressedBody").textContent);
    pl.page.__get("prLanded")({ rev: 2, edition: "2026-10-22", ec: "press.ec", folder: share }, {}, pl.page.__get("prDeskLine")());
    const bodyOrdPl = said(pl.node("#pressedBody").textContent);
    check(!bodyLaterEn.includes(w4LaterEn) && !bodyLaterEn.includes("records could not") && !bodyLaterEn.includes(w2FolderEn)
          && !bodyLaterPl.includes(w4LaterPl) && !bodyLaterPl.includes("Zapisów zespołu nie udało się") && !bodyLaterPl.includes(w2FolderPl),
      "pr3o a reply that carries ringHeadLater says nothing of it, in English and Polish, and no folder sentence follows (was: the ordinary folder sentence stood, and before that a rolled-forward publish showed her line): "
      + JSON.stringify([bodyLaterEn.includes("records could not"), bodyLaterPl.includes("Zapisów zespołu nie udało się")]));

    /* (d) review 29, finding 2: a publish that went above a newer edition the folder already held says so, with that rev, in
       English and Polish (the copywriter's words), and an ordinary publish does not. */
    const r2En = "The folder already held revision 5 of this catalog, newer than this project's, so this one went out above it.";
    const r2Pl = "W folderze była już wersja 5 tego katalogu, nowsza niż w tym projekcie, więc to wydanie wyszło z wyższym numerem.";
    P.__get("prLanded")({ rev: 6, edition: "2026-10-22", ec: "press.ec", folder: share, folderNewer: 5 }, {}, P.__get("prDeskLine")());
    const bodyAboveEn = said(home.node("#pressedBody").textContent);
    pl.page.__get("prLanded")({ rev: 6, edition: "2026-10-22", ec: "press.ec", folder: share, folderNewer: 5 }, {}, pl.page.__get("prDeskLine")());
    const bodyAbovePl = said(pl.node("#pressedBody").textContent);
    check(bodyAboveEn.includes(r2En) && bodyAbovePl.includes(r2Pl) && !bodyOrdEn.includes("already held revision") && !bodyOrdPl.includes("była już wersja"),
      "pr3q a publish that went above a newer edition in the folder says the folder held rev 5, in English and Polish, and an ordinary publish"
      + " does not: " + JSON.stringify([bodyAboveEn.includes(r2En), bodyAbovePl.includes(r2Pl)]));

    /* (e) a publish whose edition went out while the catalog's own record could not take it (recordFault) says so in the bubble,
       in English and Polish (the designer's words), and an ordinary publish does not. */
    const recEn = tableSaid("The catalog's own record could not be updated").en, recPl = tableSaid("The catalog's own record could not be updated").pl;
    P.__get("prLanded")({ rev: 2, edition: "2026-10-22", ec: "press.ec", folder: share, recordFault: "EIO" }, {}, P.__get("prDeskLine")());
    const bodyRecEn = said(home.node("#pressedBody").textContent);
    pl.page.__get("prLanded")({ rev: 2, edition: "2026-10-22", ec: "press.ec", folder: share, recordFault: "EIO" }, {}, pl.page.__get("prDeskLine")());
    const bodyRecPl = said(pl.node("#pressedBody").textContent);
    check(!!recEn && !!recPl && bodyRecEn.includes(recEn) && bodyRecPl.includes(recPl) && !bodyOrdEn.includes(recEn) && !bodyOrdPl.includes(recPl),
      "pr3v a publish whose record could not be written says the record lags in the bubble, in English and Polish, and an ordinary publish"
      + " does not: " + JSON.stringify([bodyRecEn.includes(recEn), bodyRecPl.includes(recPl)]));

    /* MOVED 2026-11-26 with the folder team's branch of the map. Was: "a folder map says what that desk wrote back and does not send the edition on, and a relay map still
       names the new edition" (prHeldLine, the key's folderHonest, prFliesToDesks's folder). Now the map has one kind of team: it names the new edition, sends it on, and the
       folder team's lines are gone from the page. */
    let keyRelay = "", flyRelay = null, noFolderBranch = false, mapUses = false, goUses = false, heldWhy = "";
    const gone = (name) => { try { P.__get(name); return false; } catch { return true; } };
    const savedPlan = P.S.plan, savedDesks = P.S.planDesks;
    try {
      P.S.plan = { folder: relayFolder, rev: 1, next: 2, edition: "2026-10-22", was: "2026-09-01", fileName: "press.ec" };
      P.S.planDesks = { team: { sealed: true, roster: [
        { name: "Ola", admitted: true }, { name: "Jan", admitted: true }, { name: "Ewa", admitted: false },
      ] }, uses: [{ name: "Ola", kind: "edition", rev: 1, n: "2026-09-01" }] };
      keyRelay = P.__get("prMapKey")(false);
      flyRelay = P.__get("prFliesToDesks")();
      noFolderBranch = gone("prHeldLine") && gone("prFolderWritten") && String(P.__get("prMapOpts")).indexOf("folderHonest") < 0
        && String(P.__get("deskMap")).indexOf("folderHonest") < 0 && P.__get("prMapOpts")(true).folderHonest === undefined;
      mapUses = String(P.__get("deskMap")).indexOf("prMapParts") >= 0;
      goUses = String(P.__get("prGo")).indexOf("prFliesToDesks") >= 0;
    } catch (e) { heldWhy = e && e.message ? e.message : String(e); }
    finally { P.S.plan = savedPlan; P.S.planDesks = savedDesks; }
    check(keyRelay.indexOf("has the new revision") >= 0 && keyRelay.indexOf("reads this folder") >= 0 && flyRelay === true && noFolderBranch && mapUses && goUses,
      "pr3h the map has one kind of team: its key names the new edition, the chip flies on to the desks, and the folder team's lines (what a desk wrote back, folderHonest, the folder sentence) are gone from the page: "
      + JSON.stringify([keyRelay, flyRelay, noFolderBranch, mapUses, goUses, heldWhy]));

    const appPath = path.join(ROOT, "ui", "app.js");
    const goodApp = fs.readFileSync(appPath);
    const goodHash = crypto.createHash("sha256").update(goodApp).digest("hex");
    const plantOne = (needle, repl, run) => {
      let rel;
      try { rel = textHolder(ROOT, "ui/app.js", needle); } catch { return { red: false, why: "plant missed" }; }
      const text = fs.readFileSync(path.join(ROOT, rel), "utf8");
      const page = loadPage({ api, uiLang: "en", source: { [rel]: text.replace(needle, repl) } });
      let red = false, why = "";
      try { red = run(page.page, page) !== true; }
      catch (e) { red = true; why = e && e.message ? e.message : String(e); }
      const back = crypto.createHash("sha256").update(fs.readFileSync(appPath)).digest("hex");
      if (back !== goodHash) throw new Error("sha256 restore failed");
      return { red, why };
    };
    /* pr3i RETIRED 2026-11-26 with the folder team's branch of the map: removing the folder sentence (plant:f2-folder-written), the still-on-the-desk guard (plant:f2-folder-flies)
       or the written-back line (plant:f2-folder-held) made that claim again. The three lines are gone from the page; their marks stay as comments there. */

    /* The plant of pr3q: the press's sentence for a newer edition in the folder taken out turns it red. */
    if (PLANTS_OFF) {
      skip("pr3r the sentence for a newer edition in the folder planted out turns pr3q red, and the file is unchanged (ETIUDA_PLANTS=off)");
    } else {
      const above = plantOne(
        'const above = r && r.folderNewer ? " " + T("The folder already held revision {N} of this catalog, newer than this project\'s, so this one went out above it.", { N: r.folderNewer }) : ""; /* plant:r2-press */',
        'const above = ""; /* plant:r2-press */',
        (page, box) => {
          page.__get("prLanded")({ rev: 6, edition: "2026-10-22", ec: "press.ec", folder: share, folderNewer: 5 }, {}, "2 teammates admitted read this folder.");
          return said(box.node("#pressedBody").textContent).includes(r2En);
        });
      check(above.red && crypto.createHash("sha256").update(fs.readFileSync(appPath)).digest("hex") === goodHash,
        "pr3r the sentence for a newer edition in the folder planted out turns pr3q red, and the file is unchanged: " + JSON.stringify(above));
    }

    /* The plant of pr3v (pl2-bubble): the bubble's sentence for a record that lags taken out turns it red. */
    if (PLANTS_OFF) {
      skip("pr3w the sentence for a record that lags planted out turns pr3v red, and the file is unchanged (ETIUDA_PLANTS=off)");
    } else {
      const lag = plantOne(
        '+ (r && r.recordFault ? " " + T("The catalog\'s own record could not be updated, so Studio still shows the previous revision and date."',
        '+ (false ? " " + T("The catalog\'s own record could not be updated, so Studio still shows the previous revision and date."',
        (page, box) => {
          page.__get("prLanded")({ rev: 2, edition: "2026-10-22", ec: "press.ec", folder: share, recordFault: "EIO" }, {}, "2 teammates admitted read this folder.");
          return said(box.node("#pressedBody").textContent).includes(recEn);
        });
      check(lag.red && crypto.createHash("sha256").update(fs.readFileSync(appPath)).digest("hex") === goodHash,
        "pr3w the sentence for a record that lags planted out turns pr3v red, and the file is unchanged: " + JSON.stringify(lag));
    }

    /* The plant of pr2s: the cover's reading of an earlier signed edition lifted turns it red. */
    if (PLANTS_OFF) {
      skip("pr2t the cover's reading of an earlier signed edition planted out turns pr2s red, and the file is unchanged (ETIUDA_PLANTS=off)");
    } else {
      const stopped = plantOne(
        "const unsignedRefused = !sg.opens && p.signedBefore === true; /* plant:s1-cover */",
        "const unsignedRefused = false; /* plant:s1-cover */",
        (page) => {
          Object.assign(page.S, { open: opened, screen: "project", section: "cards", lang: "en", uiLang: "en", planDesks: null, cover: "publish",
            plan: Object.assign({}, plan, { signing: shutKey, signedBefore: true }) });
          const h = page.coverHtml();
          return /data-gate="sign"><span class="g stop"/.test(h) && said(h).indexOf(restoreLine) >= 0;
        });
      check(stopped.red && crypto.createHash("sha256").update(fs.readFileSync(appPath)).digest("hex") === goodHash,
        "pr2t the cover's reading of an earlier signed edition planted out turns pr2s red, and the file is unchanged: " + JSON.stringify(stopped));
    }

    /* A publish whose relay sync failed or is pending stops at the relay, leaving every desk unmarked.
       A successful relay sync marks each desk as having the edition. */
    const marksFor = async (reply) => {
      const box = loadPage({ api, uiLang: "en" });
      const page = box.page, doc = box.doc;
      doc.createElementNS = (ns, tag) => doc.createElement(tag);
      const dm = doc.querySelector("#pwcBig .dm");
      dm.clientWidth = 1000; dm.clientHeight = 600;
      page.S.plan = { folder: relayFolder, rev: 1, next: 2, edition: "2026-10-30", fileName: "press.ec", langs: ["en"] };
      page.S.planDesks = { team: { sealed: true, roster: [{ name: "Ola", admitted: true }, { name: "Jan", admitted: true }] } };
      let marks = [], sent = false, finished = false, keysText = "";
      const realDm = page.__get("deskMap");
      page.__set("deskMap", (root, o) => {
        const api = realDm(root, o);
        const kEl = (root.children || []).find((c) => c && c.className === "dm-keys");
        if (kEl) keysText = kEl.innerHTML;
        return {
          ...api,
          send(dur) { sent = true; return api.send(dur); },
          finish() { finished = true; return api.finish(); },
          destroy() {
            const paths = root.children[1] ? root.children[1].children : [];
            marks = paths.map((p) => p.getAttribute("marker-end")).filter(Boolean);
            api.destroy();
          },
        };
      });
      const p = page.__get("prGo")(reply);
      page.__get("prSkip")();
      await p;
      return { marks, sent, finished, flies: page.__get("prFliesToDesks")(reply), keysText };
    };

    const mapFailed = await marksFor({ rev: 2, edition: "2026-10-30", ec: "press.ec", syncFailed: true });
    const mapPending = await marksFor({ rev: 2, edition: "2026-10-30", ec: "press.ec", syncPending: true });
    const mapGood = await marksFor({ rev: 2, edition: "2026-10-30", ec: "press.ec" });

    check(mapFailed.flies === false && mapFailed.marks.length === 0 && !mapFailed.sent && !mapFailed.finished
          && mapGood.flies === true && mapGood.marks.length === 2 && mapGood.sent && mapGood.finished,
      "pr3j a failed sync leaves every desk unmarked on the relay publish map: "
      + JSON.stringify([mapFailed.flies, mapFailed.marks, mapGood.flies, mapGood.marks]));

    check(mapPending.flies === false && mapPending.marks.length === 0 && !mapPending.sent && !mapPending.finished
          && mapGood.flies === true && mapGood.marks.length === 2 && mapGood.sent && mapGood.finished,
      "pr3k a pending sync leaves every desk unmarked on the relay publish map: "
      + JSON.stringify([mapPending.flies, mapPending.marks, mapGood.flies, mapGood.marks]));

    check(mapFailed.keysText.indexOf("has the new revision") < 0
          && mapPending.keysText.indexOf("has the new revision") < 0
          && mapGood.keysText.indexOf("has the new revision") >= 0
          && P.__get("prMapKey")(false, { syncFailed: true }).indexOf("has the new revision") < 0
          && P.__get("prMapKey")(false, { syncPending: true }).indexOf("has the new revision") < 0
          && P.__get("prMapKey")(false).indexOf("has the new revision") >= 0,
      "pr3m a failed or pending sync drops 'has the new revision' from the publish map key: "
      + JSON.stringify([mapFailed.keysText, mapPending.keysText, mapGood.keysText]));

    if (PLANTS_OFF) {
      skip("pr3l removing the failed or pending sync map guard sends the edition to the desks when the relay does not hold it, and the file is unchanged (ETIUDA_PLANTS=off)");
      skip("pr3n removing the failed or pending sync map key guard keeps 'has the new revision' on the map key, and the file is unchanged (ETIUDA_PLANTS=off)");
    } else {
      const syncMapPlant = plantOne(
        "return !(r && (r.syncFailed || r.syncPending)); /* plant:w3-sync-map */",
        "return true; /* plant:w3-sync-map */",
        (page) => page.__get("prFliesToDesks")({ syncFailed: true }) === false
          && page.__get("prFliesToDesks")({ syncPending: true }) === false);
      const treeW3 = crypto.createHash("sha256").update(fs.readFileSync(appPath)).digest("hex");
      check(syncMapPlant.red && treeW3 === goodHash,
        "pr3l removing the failed or pending sync map guard sends the edition to the desks when the relay does not hold it, and the file is unchanged: "
        + JSON.stringify({ syncMap: syncMapPlant.red, why: syncMapPlant.why }));

      const syncKeyPlant = plantOne(
        'if (!(r && (r.syncFailed || r.syncPending))) parts.push(["ln", T("has the new revision")]); /* plant:w3-sync-key */',
        'parts.push(["ln", T("has the new revision")]); /* plant:w3-sync-key */',
        (page) => page.__get("prMapKey")(false, { syncFailed: true }).indexOf("has the new revision") < 0
          && page.__get("prMapKey")(false, { syncPending: true }).indexOf("has the new revision") < 0);
      const treeW3k = crypto.createHash("sha256").update(fs.readFileSync(appPath)).digest("hex");
      check(syncKeyPlant.red && treeW3k === goodHash,
        "pr3n removing the failed or pending sync map key guard keeps 'has the new revision' on the map key, and the file is unchanged: "
        + JSON.stringify({ syncKey: syncKeyPlant.red, why: syncKeyPlant.why }));

    }

    /* a refusal: the folder holds another catalog's file under the name this one would take */
    const other = await S.newProject(root, "Other", [{ code: "en", name: "English" }]);
    await S.setPublishFolder(other.dir, share);
    await S.addCard(other.dir, (await S.addTag(other.dir, "shelf", { en: "General", pl: "Ogólne" })).tag.id, "One", "Hello.");
    const oOpen = await wire(S.openProject(other.dir));
    oOpen.project.sealedTeam = "t-0123456789abcdef";
    Object.assign(P.S, { open: oOpen, tabs: [{ dir: other.dir, name: "Other", rev: 0 }] });
    home.doc.absent = new Set(["#override"]);
    ["en", "pl"].forEach((code) => { home.node("#leadNote-" + code).value = ""; });
    await P.ACTS.publish();
    const firstCover = home.node("#dlg").innerHTML;
    /* The refusal is the shell's, stood in: the file name is no longer typed, so a name taken in the folder cannot be asked for. */
    const realPublish = api.publish;
    api.publish = (d, o) => { calls.push(["publish", o]); return Promise.resolve({ error: "the folder refused the file" }); };
    calls.length = 0;
    await P.ACTS["do-publish"]();
    api.publish = realPublish;
    const refused = home.node("#dlg").innerHTML;
    check(calls.length === 1 && P.S.cover === "publish" && /data-err/.test(refused) && P.__get("prBusy") === false
          && JSON.parse(fs.readFileSync(path.join(other.dir, "project.json"), "utf8")).rev !== 1,
      "pr3c CONTROL: a refused publish leaves the press up with the refusal said in it, nothing written, and the button free: "
      + said((/<div class="pw-refuse" data-err>([\s\S]*?)<\/div>/.exec(refused) || [])[1] || ""));
    const ec = fs.readdirSync(share).filter(n => /\.ec$/.test(n));
    check(ec.length === 1,
      "pr3d the share holds the one catalog published, and the refused one wrote nothing beside it: " + ec.join(","));
    /* THE FIRST PUBLISH NAMES THE FILE FROM THE TITLE, and an empty note publishes: no box for the name, none sent, and the
       file in the share under the title's slug; the archive's notes say none was given. */
    calls.length = 0;
    await P.ACTS["do-publish"]();
    const oProj = JSON.parse(fs.readFileSync(path.join(other.dir, "project.json"), "utf8"));
    const oPub = calls.find(c => c[0] === "publish");
    const oNote = (() => { try { return fs.readFileSync(path.join(other.dir, "archive", oProj.edition, "notes.md"), "utf8"); } catch { return ""; } })();
    check(!/id="fileName"/.test(firstCover) && /data-gate="file">[\s\S]*?<span class="mono">other\.ec<\/span>/.test(firstCover)
          && oPub && oPub[1].fileName === undefined && oProj.fileName === "other.ec" && fs.existsSync(path.join(share, "other.ec")),
      "pr3t the first publish names the file from the catalog's title: the press shows other.ec with no box to type in, sends no name, and the share holds other.ec: "
      + JSON.stringify([oProj.fileName, oPub && oPub[1].fileName]));
    check(oPub && oPub[1].notes === undefined && oPub[1].leadNotes === undefined && oProj.rev === 1 && P.S.cover === null
          && /No notes were given/.test(oNote),
      "pr3u with every note box empty the first press publishes rev 1, sending no note, and the archive's notes say none was given: "
      + JSON.stringify([oPub && oPub[1].notes, oProj.rev, P.S.cover, oNote.trim()]));

    /* ---- 4. TOLD BEFORE IT PUBLISHES, ASKED NOTHING (updates 6; the version policy, point 5) ----------------------------
       The test architect's condition: "Before a publish that raises minEngine above any active desk, or that stamps "newer",
       the lead is warned." The warning is a line beside the press, said before it is pressed; the first press publishes.
       The press is painted from a plan of its own; the shell's publish is a stand-in that records the call and refuses, so
       nothing is written. */
    const pressOf = (src, lang, licence, roster, lint) => {
      const pressed = [];
      const h = loadPage({ api: { publish: (d, o) => { pressed.push(o); return Promise.resolve({ error: "the stand-in publishes nothing" }); } },
        uiLang: lang, source: src });
      if (lang === "pl") h.sandbox.STUDIO_T.set("pl");
      const Q = h.page;
      Object.assign(Q.S, { open: opened, screen: "project", section: "cards", lang: "en", uiLang: lang, cover: "publish",
        plan: Object.assign({}, plan, { licence: licence, lint: Object.assign({}, plan.lint, lint || { errors: 0, rows: [] }) }),
        planDesks: { minEngine: "2.0.0", team: { sealed: true, epoch: 1, leadPrint: "87ad0879ac3e9ff6", roster } } });
      return { h, Q, pressed };
    };
    const ENDED = { status: "active", canPublish: true, org: "Harbour Ltd", seats: 2, devicesEach: 2, updatesUntil: "2026-06-30" };
    const ACTIVE = { status: "active", canPublish: true, org: "Harbour Ltd", seats: 2, devicesEach: 2, updatesUntil: "2027-06-30" };
    const UP = [{ name: "Ola", admitted: true, version: "2.0.0", below: false }];
    const OLD = UP.concat([{ name: "Older lamp", admitted: true, version: "1.9.0", below: true }]);
    /* The foot of the press: from its own div to the press itself, where a line beside the press stands. */
    const footOf = (h) => ((/<div class="foot pwc-foot">([\s\S]*?)<button class="btn solid" data-act="do-publish"/.exec(h) || [])[1] || "");
    const u6a = async (src) => {
      const { h, Q, pressed } = pressOf(src, "en", ENDED, UP);
      await Q.ACTS["do-publish"]();
      return pressed.length === 1 && !/data-older|data-sure/.test(h.node("#dlg").innerHTML);
    };
    const u6b = async (src) => {
      const { Q, pressed } = pressOf(src, "en", ACTIVE, UP);
      const before = Q.coverHtml();
      await Q.ACTS["do-publish"]();
      return pressed.length === 1 && !/data-older/.test(before);
    };
    const p5c = async (src) => {
      const { Q, pressed } = pressOf(src, "en", ACTIVE, OLD);
      const h = Q.coverHtml(), foot = said(footOf(h));
      await Q.ACTS["do-publish"]();
      return /data-older/.test(footOf(h)) && foot.indexOf(tableSaid("This revision needs Etiuda Desk {VERSION}", { VERSION: "2.0.0", NAMES: "Older lamp (1.9.0)" }).en) >= 0
        && foot.indexOf("Ola (") < 0 && foot.indexOf("reported") < 0 && !/data-sure|Publish anyway/.test(h)
        && pressed.length === 1;
    };
    /* p5d: the members admitted that have not reported a version, counted after the line's two sentences (the copywriter,
       f21c8b89), one and more, in English and in Polish; a desk not admitted is not counted. */
    const QUIET = { name: "Quiet lamp", admitted: true, version: "", below: false };
    const p5d = async (src) => {
      const two = OLD.concat([QUIET, Object.assign({}, QUIET, { name: "Second quiet" }), Object.assign({}, QUIET, { name: "Asking", admitted: false })]);
      const lines = [];
      for (const [lang, roster] of [["en", OLD.concat([QUIET])], ["en", two], ["pl", OLD.concat([QUIET])], ["pl", two]]) {
        const { Q } = pressOf(src, lang, ACTIVE, roster);
        lines.push(said(footOf(Q.coverHtml())));
      }
      process.stdout.write("       " + lines.map((a) => a.slice(Math.max(0, a.length - 110))).join(" | ") + "\n");
      return lines[0].indexOf("installed there. 1 desk has not reported its version yet, so it may need a newer Etiuda Desk too.") >= 0
        && lines[1].indexOf("installed there. Desks that have not reported their version yet: 2. Some of them may need a newer Etiuda Desk too.") >= 0
        && lines[2].indexOf("nowsza Etiuda Desk. Jedno stanowisko nie podało jeszcze wersji, więc także ono może potrzebować nowszej Etiudy Desk.") >= 0
        && lines[3].indexOf("nowsza Etiuda Desk. Stanowiska, które nie podały jeszcze wersji: 2. Także one mogą potrzebować nowszej Etiudy Desk.") >= 0;
    };
    /* pw1: warnings ask for nothing: no tick on the press, and the first press publishes over them. */
    const pw1 = async (src) => {
      const { Q, pressed } = pressOf(src, "en", ACTIVE, UP, { errors: 0, warnings: 3, rows: [] });
      const h = Q.coverHtml();
      await Q.ACTS["do-publish"]();
      return /3 findings/.test(said(h)) && !/class="cbx|data-act="warn"|role="checkbox"/.test(h) && pressed.length === 1;
    };
    /* pn1: the one note: typed in two languages, it is sent by language and only so; the archive's words are the publish's. */
    const pn1 = async (src) => {
      const { h, Q, pressed } = pressOf(src, "en", ACTIVE, UP);
      h.node("#leadNote-en").value = " The courier hours. ";
      h.node("#leadNote-pl").value = "Kurier o 15:00.";
      await Q.ACTS["do-publish"]();
      const o = pressed[0] || {};
      return pressed.length === 1 && JSON.stringify(o.leadNotes) === JSON.stringify({ en: "The courier hours.", pl: "Kurier o 15:00." })
        && o.notes === undefined && !("fileName" in o && o.fileName !== undefined);
    };
    /* pn2: with every note box empty the first press publishes, and Enter in the empty note box is that press. */
    const pn2 = async (src) => {
      const { Q, pressed } = pressOf(src, "en", ACTIVE, UP);
      await Q.ACTS["do-publish"]();
      return pressed.length === 1 && pressed[0].notes === undefined && pressed[0].leadNotes === undefined;
    };
    /* pf1: the first publish names the file from the title: the plan's suggestion shown as text, no box, no name sent. */
    const pf1 = async (src) => {
      const { Q, pressed } = pressOf(src, "en", ACTIVE, UP);
      Q.S.plan = Object.assign({}, Q.S.plan, { fileName: "press-room.ec", fileFixed: false });
      const h = Q.coverHtml();
      await Q.ACTS["do-publish"]();
      return /data-gate="file">[\s\S]*?<span class="mono">press-room\.ec<\/span>/.test(h) && !/id="fileName"|<input/.test(h)
        && pressed.length === 1 && pressed[0].fileName === undefined;
    };
    check(await u6a(undefined), "u6a a build released after the licence's updates ended publishes at the first press, as any other does,"
      + " and nothing is said: no mark is stamped any more");
    check(await u6b(undefined), "u6b CONTROL: under a licence whose updates cover the build, and no desk below the edition, no line"
      + " stands beside the press and the first press publishes");
    check(await p5c(undefined), "p5c an edition asking for a newer Etiuda than a member reports is said by a line beside the press, naming"
      + " that member and its version and not the one up to date, and the first press publishes, with no question and no second press");
    check(await p5d(undefined), "p5d the members admitted that have not reported a version are counted in that line, one and two, in"
      + " English and in Polish, in the copywriter's words (red where the count is not said)");
    check(await pw1(undefined), "pw1 warnings ask for nothing: the press counts them, offers no tick, and the first press publishes");
    check(await pn1(undefined), "pn1 one note: typed in English and Polish it goes to the desks by language and, the same words led by"
      + " their codes, to the archive's note");
    check(await pn2(undefined), "pn2 with every note box empty the first press publishes, sending no note");
    check(await pf1(undefined), "pf1 the first publish shows the file name from the title as text, with no box, and sends no name");
    /* u6p: each guard removed from the page's source, or the old ask put back, in a scratch copy, turns its leg red. */
    if (PLANTS_OFF) {
      skip("u6p the plants of p5c, p5d, pw1, pn1, pn2 and pf1 (plants off)");
    } else {
      const { plantsTree, treeSha, dropPlantsTree } = await import("./plants-tree.mjs");
      const before = treeSha(ROOT), copy = plantsTree(ROOT, "publish-press-u6");
      const reds = [];
      try {
        const cut = async (tag, edit, leg) => {
          const rel = markHolder(copy, "ui/app.js", tag);
          const at = path.join(copy, rel), buf = fs.readFileSync(at), want = crypto.createHash("sha256").update(buf).digest("hex");
          const lines = buf.toString("utf8").split("\n"), mark = "plant:" + tag + " ", n = lines.filter((l) => l.indexOf(mark) >= 0).length;
          fs.writeFileSync(at, lines.map((l) => (l.indexOf(mark) >= 0 ? edit(l) : l)).join("\n"));
          const red = n === 1 && !(await leg({ [rel]: fs.readFileSync(at, "utf8") }));
          fs.writeFileSync(at, buf);
          return red && crypto.createHash("sha256").update(fs.readFileSync(at)).digest("hex") === want;
        };
        /* the second press put back where the old ask stood */
        reds.push(await cut("u6-ask", () => "      if (prBelow().length && !S.prAsked) { S.prAsked = true; return; }", p5c));
        reds.push(await cut("p5-below", (l) => l.replace(/=> [^;]*;/, "=> [];"), p5c));
        reds.push(await cut("p5-unreported", (l) => l.replace(/= prRoster\(\)[^;]*;/, "= 0;"), p5d));
        reds.push(await cut("p5-older-line", (l) => l.replace("prOlderHtml()", '""'), p5c));
        /* the warnings' tick put back on the lint gate */
        reds.push(await cut("pw-no-tick", (l) => l.replace(': ""));', ': f.warnings > 0 ? \'<span class="cbx" role="checkbox" data-act="warn"></span>\' : ""));'), pw1));
        /* the note not sent, then an empty note refused */
        reds.push(await cut("pn-one-note", () => '      const sent = undefined;', pn1));
        reds.push(await cut("pn-one-note", (l) => l + " if (!sent) return;", pn2));
        /* the typed name put back */
        reds.push(await cut("pf-title-name", (l) => l.replace("'<span class=\"mono\">' + esc(p.fileName) + \"</span>\"", "'<input class=\"field mono\" id=\"fileName\">'"), pf1));
      } finally { dropPlantsTree(copy, ROOT); }
      reds.push(treeSha(ROOT) === before);
      check(reds.every(Boolean), "u6p the second press put back, the desks below, the unreported count or the line beside the press removed,"
        + " the tick put back, the note not sent, an empty note refused and the typed name put back, each in a scratch copy put back"
        + " by its sha256, turn p5c, p5c, p5d, p5c, pw1, pn1, pn2 and pf1 red, and this checkout is unchanged: " + JSON.stringify(reds));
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
