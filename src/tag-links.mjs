/* WHAT HOLDS A CATEGORY, A SCENARIO OR A REPLY, AND WHAT THEIR GOING TAKES OFF. One home for Studio's own delete and for a removal
   accepted in Review (src/review.mjs applyChanges). */
import { refusalOf, counted } from "./refusal.mjs";

function primaryOf(draft) { return ((((draft || {}).langs || [])[0] || {}).code) || "en"; }

const variablesOf = (draft) => (draft.variables && Array.isArray(draft.variables.list) ? draft.variables.list : []);

/* AN INTENT IS NAMED BY ITS TOPIC AND THEN ITS CLAUSE as the desk names it; a category by its label. */
function tagWords(tag, lang, primary) {
  const pick = (bag) => String((bag || {})[lang] || (bag || {})[primary] || "");
  return tag && tag.kind === "request" ? (pick(tag.topic) || pick(tag.clause)) : pick(tag && tag.label); /* plant:c1018-tag-words */
}

/** Every card that names this tag, by the format's own two rules. */
function cardsUsing(draft, tag) {
  const primary = primaryOf(draft);
  return (draft.cards || [])
    .filter(c => tag.kind === "shelf" ? c.shelf === tag.id
                                      : (c.requests || []).indexOf(tag.id) >= 0)
    .map(c => ({ id: c.id, title: String((c.title || {})[primary] || c.id) }));
}

/** The names of the variables whose rules ask for this scenario (the `intent` fact), none for a category. */
function variablesUsing(draft, tag) {
  if (tag.kind !== "request") return [];
  const asks = (c) => c && c.fact === "intent" && (Array.isArray(c.value) ? c.value : [c.value]).some(v => String(v) === tag.id);
  return variablesOf(draft).filter(d => d && Array.isArray(d.rules) && d.rules.some(r => r && Array.isArray(r.when) && r.when.some(asks)))
    .map(d => String(d.name));
}

/** The refusal of a category some reply is in, or of a scenario some variable's rule asks for; null where nothing holds it. A reply
 *  linked to a scenario does not: the deletion takes the link off (unlinkTags). */
function tagInUse(draft, tag) {
  const used = tag.kind === "shelf" ? cardsUsing(draft, tag) : [], vars = variablesUsing(draft, tag);
  if (!used.length && !vars.length) return null;
  const name = tagWords(tag, primaryOf(draft), primaryOf(draft)) || tag.id;
  if (tag.kind !== "shelf") return Object.assign({ refused: "in use", tag: { id: tag.id, kind: tag.kind, name }, cards: used, variables: vars },
    refusalOf("The scenario “{TAG}” was not deleted, because rules of these variables use it: {VARIABLES}. Remove it from those rules first.", { TAG: name, VARIABLES: vars.join(", ") }));
  /* N is the bare number, which the Polish sentence takes after a colon. */
  return Object.assign({ refused: "in use", tag: { id: tag.id, kind: tag.kind, name },
    cards: used },
    refusalOf("The category “{TAG}” holds {CARDS}. Move or delete them first.",
      { TAG: name, CARDS: counted(used.length, "{N} reply", "{N} replies"), N: used.length }));
}

/** The scenarios named taken off every reply linked to them; answers how many replies changed. A reply left with none loses the key, as
 *  one that never had any. */
function unlinkTags(draft, ids) {
  const gone = new Set(ids);
  let n = 0;
  (draft.cards || []).forEach((c) => {
    if (!c || !Array.isArray(c.requests) || !c.requests.some((id) => gone.has(id))) return;
    const left = c.requests.filter((id) => !gone.has(id));
    if (left.length) c.requests = left; else delete c.requests;
    n++;
  });
  return n;
}

/* A DELETED CARD LEAVES NO LINK TO IT BEHIND. A card's `next` names the cards that
 * may follow it, so once a card is gone every entry whose `to` is that card names nothing, and the pinned lint
 * calls it an error. The entries are dropped from the cards that held them, and a `next` left empty is taken
 * off the card, as the importer never writes an empty one. The answer is each card as it was before, whole, so
 * Undo can put it back with its keys in their order; a card no one linked to is not touched at all. Only
 * `next` is read: a `next` that is not a list is the lint's to say and is left as it is. */
function dropLinksTo(draft, goneIds) {
  const before = [];
  (draft.cards || []).forEach((card) => {
    if (!card || !Array.isArray(card.next)) return;
    const kept = card.next.filter(n => !(n && goneIds.has(n.to)));
    if (kept.length === card.next.length) return;
    before.push(JSON.parse(JSON.stringify(card)));
    if (kept.length) card.next = kept; else delete card.next;
  });
  return before;
}

export { primaryOf, variablesOf, tagWords, cardsUsing, variablesUsing, tagInUse, unlinkTags, dropLinksTo };
