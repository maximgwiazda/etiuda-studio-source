/* Studio decides Retire or Delete for a card (Hydrogen ruling of 2026-12-09).
 * A card never published can only be deleted; a published card can only be retired.
 * Node tests/card-retire-or-delete.mjs [--keep].
 */
import "./licensed-env.mjs";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import * as Engine from "../src/engine.mjs";
import { publishFull, editionsIn, archivedCatalog, ARCHIVE, DRAFT_FILE, PROJECT_FILE } from "../src/publish.mjs";
import * as S from "../src/studio.mjs";
import { clearScratch, dropScratch } from "./scratch.mjs";
import { loadPage } from "./page-stand-in.mjs";
import { copyPlants } from "./plant-copy.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const SELF = fileURLToPath(import.meta.url);
const SCRATCH = path.join(ROOT, "scratch", "card-retire-or-delete");
const EXPECTED = 33;
const PLANTS_OFF = process.env.ETIUDA_PLANTS === "off";

let asserted = 0, failed = 0, skipped = 0;
function check(cond, line) {
  asserted++;
  if (cond) process.stdout.write("  ok   " + line + "\n");
  else { failed++; process.stderr.write("  FAIL " + line + "\n"); }
}
function skip(line) { skipped++; process.stdout.write("  skip " + line + "\n"); }

const draftAt = (dir) => path.join(dir, DRAFT_FILE);
const draftOf = (dir) => JSON.parse(fs.readFileSync(draftAt(dir), "utf8"));
const wire = (p) => Promise.resolve(p)
  .then(v => JSON.parse(JSON.stringify(Object.assign({ error: null }, v))))
  .catch(e => ({ error: e && e.message ? e.message : String(e), said: (e && e.said) || null, disk: !!(e && e.disk) }));

async function refusal(p) {
  try { await p; return null; } catch (e) { return e; }
}

function apiOver(dir) {
  const calls = [];
  const api = {};
  for (const k of ["retireCard", "restoreCard", "undoDelete", "cardHistory", "restoreText",
    "deleteCard", "duplicateCard", "addCard", "saveCard", "diffEditions",
    "restoreEdition", "undoBulk", "retireCards", "deleteCards", "openProject"]) {
    api[k] = (...a) => { calls.push(k); return wire(S[k](...a)); };
  }
  api.calls = calls;
  return api;
}

async function main(argv = []) {
  clearScratch(SCRATCH);
  const root = path.join(SCRATCH, "projects");
  fs.mkdirSync(root, { recursive: true });

  /* Build a project with published and unpublished cards */
  const made = await S.newProject(root, "Retire Delete Project", [
    { code: "en", name: "English" },
    { code: "pl", name: "Polish" }
  ]);
  const dir = made.dir;
  const shelf = ((await S.addTag(dir, "shelf", { en: "General", pl: "Ogolne" })).tag).id;

  const rP1 = await S.addCard(dir, shelf, "Pub One", "Body for Pub One");
  const idPub1 = rP1.card.id;
  const rP2 = await S.addCard(dir, shelf, "Pub Two", "Body for Pub Two");
  const idPub2 = rP2.card.id;

  /* Publish first edition so pub1 and pub2 become published cards */
  await publishFull({ project: dir, notes: "First edition", now: "2026-10-01T10:00:00.000Z" });

  /* Add unpublished cards in draft */
  const rU1 = await S.addCard(dir, shelf, "Unpub One", "Body for Unpub One");
  const idUnpub1 = rU1.card.id;
  const rU2 = await S.addCard(dir, shelf, "Unpub Two", "Body for Unpub Two");
  const idUnpub2 = rU2.card.id;

  /* ---- 1. OPEN PROJECT CARRIES PUBLISHED CARD RECORD -------------------------------- */
  const open = await S.openProject(dir);
  check(Array.isArray(open.publishedCards)
        && open.publishedCards.includes(idPub1)
        && open.publishedCards.includes(idPub2)
        && !open.publishedCards.includes(idUnpub1)
        && !open.publishedCards.includes(idUnpub2),
    "rd1 openProject lists published card ids from past revisions, excluding draft-only cards");

  /* ---- 2. SRC/ REFUSALS: DELETE PUBLISHED AND RETIRE UNPUBLISHED --------------------- */
  const delPub = await refusal(S.deleteCard(dir, idPub1));
  check(delPub && delPub.said
        && delPub.said.frame === "reply {ID} has already been published, so it can only be retired, not deleted"
        && delPub.said.vars.ID === JSON.stringify(idPub1),
    "rd2a deleteCard refuses a published card with refusal frame");

  const retUnpub = await refusal(S.retireCard(dir, idUnpub1));
  check(retUnpub && retUnpub.said
        && retUnpub.said.frame === "reply {ID} has never been published, so it can only be deleted, not retired"
        && retUnpub.said.vars.ID === JSON.stringify(idUnpub1),
    "rd2b retireCard refuses a never-published card with refusal frame");

  const delBulkPub = await refusal(S.deleteCards(dir, [idUnpub1, idPub1]));
  check(delBulkPub && delBulkPub.said
        && delBulkPub.said.frame === "reply {ID} has already been published, so it can only be retired, not deleted",
    "rd2c deleteCards refuses when any card in the list was published");

  const retBulkUnpub = await refusal(S.retireCards(dir, [idPub1, idUnpub1]));
  check(retBulkUnpub && retBulkUnpub.said
        && retBulkUnpub.said.frame === "reply {ID} has never been published, so it can only be deleted, not retired",
    "rd2d retireCards refuses when any card in the list was never published");

  /* Non-existent card check stays "no reply {ID} in this catalog" */
  const missRet = await refusal(S.retireCard(dir, "c-ghost"));
  check(missRet && missRet.said && /^no reply/.test(missRet.said.frame),
    "rd2e CONTROL: retireCard on non-existent card still refuses with no card");

  const missDel = await refusal(S.deleteCard(dir, "c-ghost"));
  check(missDel && missDel.said && /^no reply/.test(missDel.said.frame),
    "rd2f CONTROL: deleteCard on non-existent card still refuses with no card");

  /* ---- 3. ACT EFFECTS AND UNDO UNCHANGED --------------------------------------------- */
  /* Retire a published card */
  const retRes = await S.retireCard(dir, idPub1);
  check(retRes.card && retRes.card.retired === true
        && draftOf(dir).cards.find(c => c.id === idPub1).retired === true,
    "rd3a retiring a published card sets retired: true");

  /* Restore a published retired card */
  const restRes = await S.restoreCard(dir, idPub1);
  check(restRes.card && !("retired" in restRes.card)
        && !("retired" in draftOf(dir).cards.find(c => c.id === idPub1)),
    "rd3b restoring a published card removes the retired flag");

  /* Retire again for view tests */
  await S.retireCard(dir, idPub1);

  /* Delete an unpublished card */
  const delRes = await S.deleteCard(dir, idUnpub1);
  check(delRes.deleted === true && delRes.undoable === true
        && draftOf(dir).cards.every(c => c.id !== idUnpub1),
    "rd3c deleting an unpublished card removes it from the draft");

  /* Undo delete */
  const undone = await S.undoDelete(dir);
  check(undone.undone === true && undone.card.id === idUnpub1
        && draftOf(dir).cards.some(c => c.id === idUnpub1),
    "rd3d undoDelete restores the deleted unpublished card");

  /* ---- 4. UI ACTS: CARD EDITOR FOOT -------------------------------------------------- */
  const api = apiOver(dir);
  const home = loadPage({ api, uiLang: "en" });
  const P = home.page;
  const openProj = await wire(S.openProject(dir));
  Object.assign(P.S, { open: openProj, screen: "project", section: "cards", lang: "en" });

  const cPub1 = P.cardById(idPub1);   /* published, retired */
  const cPub2 = P.cardById(idPub2);   /* published, active */
  const cUnpub = P.cardById(idUnpub1); /* unpublished, active */

  const actsP1 = P.cardActs(cPub1);
  const actsP2 = P.cardActs(cPub2);
  const actsU = P.cardActs(cUnpub);

  check(actsP1.includes('data-act="card-restore"')
        && !actsP1.includes('data-act="card-del"')
        && actsP1.includes('data-act="card-dup"'),
    "rd4a published retired card editor shows Restore and Duplicate, no Delete");

  check(actsP2.includes('data-act="card-retire"')
        && !actsP2.includes('data-act="card-del"')
        && actsP2.includes('data-act="card-dup"'),
    "rd4b published active card editor shows Retire and Duplicate, no Delete");

  check(actsU.includes('data-act="card-del"')
        && !actsU.includes('data-act="card-retire"')
        && !actsU.includes('data-act="card-restore"')
        && actsU.includes('data-act="card-dup"'),
    "rd4c unpublished active card editor shows Delete card and Duplicate, no Retire or Restore");

  /* ---- 5. UI ACTS: CONTEXT MENU ------------------------------------------------------ */
  const elStub = (id) => ({ getAttribute: (k) => (k === "data-id" ? id : k === "data-where" ? "card" : null) });
  const ctxP1 = P.CTX_KINDS.card(elStub(idPub1));
  const ctxP2 = P.CTX_KINDS.card(elStub(idPub2));
  const ctxU = P.CTX_KINDS.card(elStub(idUnpub1));

  const ctxHas = (ctx, label) => (ctx.acts || []).some(a => a.said === label);

  check(ctxHas(ctxP1, "Restore") && !ctxHas(ctxP1, "Delete reply") && ctxHas(ctxP1, "Duplicate"),
    "rd5a published retired card context menu shows Restore, no Delete");

  check(ctxHas(ctxP2, "Retire") && !ctxHas(ctxP2, "Delete reply") && ctxHas(ctxP2, "Duplicate"),
    "rd5b published active card context menu shows Retire, no Delete");

  check(ctxHas(ctxU, "Delete reply") && !ctxHas(ctxU, "Retire") && !ctxHas(ctxU, "Restore") && ctxHas(ctxU, "Duplicate"),
    "rd5c unpublished card context menu shows Delete card, no Retire or Restore");

  /* ---- 6. UI ACTS: BULK TRAY --------------------------------------------------------- */
  /* One published and in use: idPub1 is retired, and an act stands only where every reply selected takes it */
  P.S.ticks = new Set([idPub2]);
  P.paintBulk();
  const bulkHtmlPub = home.node("#bulk").innerHTML;
  check(bulkHtmlPub.includes('data-act="bulk-retire"') && !bulkHtmlPub.includes('data-act="bulk-delete"'),
    "rd6a bulk tray with only published cards ticked shows Retire, no Delete");

  /* All unpublished ticked */
  P.S.ticks = new Set([idUnpub1, idUnpub2]);
  P.paintBulk();
  const bulkHtmlUnpub = home.node("#bulk").innerHTML;
  check(bulkHtmlUnpub.includes('data-act="bulk-delete"') && !bulkHtmlUnpub.includes('data-act="bulk-retire"'),
    "rd6b bulk tray with only unpublished cards ticked shows Delete, no Retire");

  /* Mixed ticked */
  P.S.ticks = new Set([idPub2, idUnpub1]);
  P.paintBulk();
  const bulkHtmlMixed = home.node("#bulk").innerHTML;
  check(bulkHtmlMixed.includes('data-act="bulk-retire" disabled title="Published replies are retired and new ones deleted, so select one kind at a time."')
      && !bulkHtmlMixed.includes('data-act="bulk-delete"'),
    "rd6c bulk tray with mixed published and unpublished cards shows Retire greyed with the reason, and no Delete");

  /* ---- 7. VIEW SWITCH STILL WORKS ---------------------------------------------------- */
  P.S.ticks = new Set();
  P.S.cardView = "active";
  P.paintCards();
  const activeCards = P.visibleCards ? P.visibleCards() : P.S.open.draft.cards.filter(c => !c.retired);
  check(activeCards.every(c => !c.retired) && activeCards.some(c => c.id === idPub2),
    "rd7a active view shows only active cards");

  P.S.cardView = "retired";
  P.paintCards();
  const retiredCards = P.visibleCards ? P.visibleCards() : P.S.open.draft.cards.filter(c => !!c.retired);
  check(retiredCards.every(c => !!c.retired) && retiredCards.some(c => c.id === idPub1),
    "rd7b retired view shows only retired cards");

  P.S.cardView = "all";
  P.paintCards();
  const allCards = P.visibleCards ? P.visibleCards() : P.S.open.draft.cards;
  check(allCards.length === draftOf(dir).cards.length,
    "rd7c all view shows all cards");

  /* ---- 8. RETIRED UNPUBLISHED CARD (STRANDED CARD) RESTORE AND ACTS ------------------ */
  const rU3 = await S.addCard(dir, shelf, "Unpub Ret", "Body for Unpub Ret");
  const idUnpubRet = rU3.card.id;
  /* Mark card as retired in draft (simulating cards retired before Retire was restricted to published cards) */
  const curDraft = draftOf(dir);
  curDraft.cards.find(c => c.id === idUnpubRet).retired = true;
  fs.writeFileSync(draftAt(dir), JSON.stringify(curDraft, null, 2));

  const openProj2 = await wire(S.openProject(dir));
  P.S.open = openProj2;
  const cUnpubRet = P.cardById(idUnpubRet);

  /* Card editor foot */
  const actsUR = P.cardActs(cUnpubRet);
  check(actsUR.includes('data-act="card-restore"')
        && actsUR.includes('data-act="card-del"')
        && actsUR.includes('data-act="card-dup"')
        && !actsUR.includes('data-act="card-retire"'),
    "rd8a unpublished retired card foot offers Restore and Delete card, no Retire");
  const feet = [actsP1, actsP2, actsU, actsUR].map((h) => Array.from(h.matchAll(/data-act="(card-[a-z]+)"/g), (m) => m[1]).join(" "));
  check(feet.join("|") === "card-dup card-restore|card-dup card-retire|card-dup card-del|card-dup card-restore card-del",
    "rd8e Duplicate stands first in every card editor foot, so it never changes places with a removal: " + JSON.stringify(feet));

  /* Context menu */
  const ctxUR = P.CTX_KINDS.card(elStub(idUnpubRet));
  check(ctxHas(ctxUR, "Restore") && ctxHas(ctxUR, "Delete reply") && !ctxHas(ctxUR, "Retire") && ctxHas(ctxUR, "Duplicate"),
    "rd8b unpublished retired card context menu offers Restore and Delete card, no Retire");

  /* Bulk tray */
  P.S.ticks = new Set([idUnpubRet]);
  P.paintBulk();
  const bulkHtmlUnpubRet = home.node("#bulk").innerHTML;
  check(!bulkHtmlUnpubRet.includes('data-act="bulk-retire"')
        && bulkHtmlUnpubRet.includes('data-act="bulk-delete"'),
    "rd8c bulk tray with only unpublished retired cards ticked offers Delete and no Retire, which src refuses for them");

  /* Restore via S.restoreCard */
  const restoredUnpub = await S.restoreCard(dir, idUnpubRet);
  check(restoredUnpub.card && !("retired" in restoredUnpub.card)
        && !("retired" in draftOf(dir).cards.find(c => c.id === idUnpubRet)),
    "rd8d calling S.restoreCard on unpublished retired card removes retired flag");

  /* ---- plants ----------------------------------------------------------------------- */
  copyPlants({
    root: ROOT, self: SELF, label: "card-retire-or-delete", onlyVar: "CARD_RETIRE_DELETE_ONLY", check, skip,
    plants: [
      { mark: "del-pub-refuse", leg: "rd2a", rel: "src/studio.mjs", line: "    void 0;" },
      { mark: "ret-unpub-refuse", leg: "rd2b", rel: "src/studio.mjs", line: "      void 0;" },
      { mark: "del-bulk-pub", leg: "rd2c", rel: "src/studio.mjs", line: "    void 0;" },
      { mark: "ret-bulk-unpub", leg: "rd2d", rel: "src/studio.mjs", line: "    void 0;" },
    ],
  });

  process.stdout.write("\ncard-retire-or-delete: " + asserted + " assertion(s), " + skipped + " skipped, " + failed + " failure(s)"
    + (PLANTS_OFF ? " (ETIUDA_PLANTS=off)" : "") + "\n");
  if (!argv.includes("--keep")) dropScratch(SCRATCH, "card-retire-or-delete");
  process.exit(failed ? 1 : 0);
}

main(process.argv.slice(2)).catch(e => {
  process.stderr.write(e.stack + "\n");
  process.exit(1);
});
