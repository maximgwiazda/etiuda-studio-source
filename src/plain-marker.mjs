/* A REPLY OF ONE TEXT HOLDS NO MARKER LINE: the desks' reader refuses a whole catalog for one, so each road that writes a reply's text
 * asks here first. What a marker is comes from the pinned engine alone (`R`, src/engine.mjs bodyRules); any other line in square
 * brackets is text. A line the reply held before is no new fault: the catalog opens, and Checks names the reply. */

/** The marker line that writing `card` over `was` (null for a new reply) would put in a reply of one text, "" where none. `typed` is a
 *  text a person has before them, where a line it held already counts too. */
export function plainMarkerIn(R, card, was, typed) {
  const shaped = (c) => !!c && (c.bodyShape === "steps" || c.bodyShape === "alts");
  for (const l of Object.keys((card && card.body) || {})) {
    const now = String(card.body[l] || ""), old = was && !shaped(was) ? String((was.body || {})[l] || "") : "";
    if (now === old || !R.v2PlainMarker(shaped(card), now)) continue;
    const held = typed ? [] : R.v2BracketLines(old, true);
    const line = R.v2BracketLines(now, true).find((s) => held.indexOf(s) < 0);
    if (line) return line;
  }
  return "";
}
/** The first reply of `cards` that would gain such a line over `before`: {card, line}, or null. */
export function plainMarkerAmong(R, before, cards) {
  const was = new Map((before || []).map((c) => [String(c && c.id), c]));
  for (const card of cards || []) {
    const line = plainMarkerIn(R, card, was.get(String(card && card.id)) || null);
    if (line) return { card, line };
  }
  return null;
}
/* Where the person has the reply before them, the desk's own sentence. */
export const MARKER_HERE = "The line {LINE} marks a step or an alternative, and this reply is a single text. Change or remove that line.";
/* Where the text comes from elsewhere or many replies change at once, a sentence for each act; `other` is for any act with none of its own.
   A catalog file has no line a person could change and import again. A proposal's opens with the reply: Review puts "Not applied:" before it. */
export const MARKER_THERE = {
  replace: "Nothing was replaced. In the reply “{TITLE}”, the line {LINE} would mark a step or an alternative, but that reply is a single text. Change the replacement text, or leave that reply out.",
  restore: "Nothing was restored. In the reply “{TITLE}”, the line {LINE} would mark a step or an alternative, but that reply is a single text.",
  sheet: "Nothing was imported. In the reply “{TITLE}”, the line {LINE} would mark a step or an alternative, but that reply is a single text. Change or remove that line in the spreadsheet, then import it again.",
  file: "The catalog was not created. In the reply “{TITLE}”, the line {LINE} would mark a step or an alternative, but that reply is a single text. Change or remove that line in the file, then import it again.",
  catalog: "The catalog was not created. In the reply “{TITLE}”, the line {LINE} would mark a step or an alternative, but that reply is a single text.",
  paste: "The catalog was not created. In the reply “{TITLE}”, the line {LINE} would mark a step or an alternative, but that reply is a single text. Change or remove that line in the text, then import it again.",
  proposal: "In the reply “{TITLE}”, the line {LINE} would mark a step or an alternative, but that reply is a single text. The proposal is still waiting.",
  proposals: "In the reply “{TITLE}”, the line {LINE} would mark a step or an alternative, but that reply is a single text. The proposals are still waiting.",
  other: "Nothing was changed. In the reply “{TITLE}”, the line {LINE} would mark a step or an alternative, but that reply is a single text.",
};
/* A reply that holds one already, at Publish: no desk opens the catalog, so no note publishes over it (src/placeholders.mjs noteless). */
export const MARKER_HELD = "The line {LINE} in the reply “{TITLE}” marks a step or an alternative, but that reply is a single text. No desk could open the catalog, so it cannot go out with a note. Change or remove that line.";
const HELD_LINE = /^card (\S+) \(([^()]+)\): bodyShape is plain and the body carries \d+ marker\(s\)$/;
/** The pinned reader's line about such a reply of `doc`, said for Publish with the marker line and the reply: {frame, vars}, or null for any other line. */
export function heldMarkerSaid(rules, doc, line) {
  const m = HELD_LINE.exec(String(line)), card = m && ((doc && doc.cards) || []).find((c) => c && c.id === m[1]);
  return card ? { frame: MARKER_HELD, vars: { LINE: rules().v2PlainMarker(false, (card.body || {})[m[2]]), TITLE: replyName(doc, card) } } : null;
}
/** A reply by the name Studio's lists show for it: its title in the first of the catalog's languages that has one, else its id. */
export function replyName(doc, card) {
  const t = (card && card.title) || {}, codes = ((doc && doc.langs) || []).map((x) => x && x.code).concat(Object.keys(t));
  const l = codes.find((c) => typeof t[c] === "string" && t[c].trim());
  return l ? t[l].trim() : String((card && card.id) || "");
}
