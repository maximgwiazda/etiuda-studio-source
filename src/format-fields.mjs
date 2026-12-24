/* THE FORMAT REVISION'S ONE LIST STUDIO'S OWN CODE READS (board 834, step 5). The engine's named
 * card and header keys are read off the pin itself (src/engine.mjs namedFields), so no copy of
 * them is kept here to fall behind it.
 */

/* The header fields that describe a desk's own file and never a catalog's content: where it
   grew from, who it is, and its flags. A review never offers them as a change (src/review.mjs NEVER). */
const DESK_FILE_HEADER = ["grew", "desk", "flags"]; /* plant:flag-header-known */

/* THE TWO MARKS A REPLY NO LONGER HAS. A draft or a file may still hold them; nothing writes them, publishes them or brings
   them in. */
const RETIRED_MARKS = ["allIntents", "intentTop"];
const marked = (c) => !!c && typeof c === "object" && RETIRED_MARKS.some((f) => f in c);
/** `cards` without them: the same list where no card holds one, and anything that is no list as it is. */
function unmarked(cards) {
  if (!Array.isArray(cards) || !cards.some(marked)) return cards;
  return cards.map((c) => {
    if (!marked(c)) return c;
    const out = Object.assign({}, c);
    RETIRED_MARKS.forEach((f) => { delete out[f]; });
    return out;
  });
}

/* A NEXT REPLY LISTED TWICE goes out once, its first entry, which is the one a desk would follow: no desk opens a file that lists it twice. */
const twice = (c) => !!c && Array.isArray(c.next) && new Set(c.next.map((e) => (e && e.to) || e)).size < c.next.length;
/** `cards` with each next reply once: the same list where none is listed twice, and anything that is no list as it is. */
function nextOnce(cards) {
  if (!Array.isArray(cards) || !cards.some(twice)) return cards;
  return cards.map((c) => (twice(c) ? Object.assign({}, c, { next: c.next.filter((e, i) => c.next.findIndex((x) => ((x && x.to) || x) === ((e && e.to) || e)) === i) }) : c));
}

export { DESK_FILE_HEADER, RETIRED_MARKS, unmarked, nextOnce };
