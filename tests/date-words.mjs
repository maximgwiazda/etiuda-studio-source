/* A DATE AS A SCREEN SAYS IT, for a leg to compare with: "21 Dec", "21 gru"; the year follows where it is not this year. Written out
 * here, never taken from ui/lang.js, so the leg is not its own oracle. Spaces are plain; a leg that reads no-break spaces passes nb.
 * Not a gate. */
const EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const PL = ["sty", "lut", "mar", "kwi", "maj", "cze", "lip", "sie", "wrz", "paź", "lis", "gru"];

export function dayWords(iso, pl, nb) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso));
  if (!m) throw new Error("not a day: " + iso);
  const sp = nb ? "\u00a0" : " ";
  return +m[3] + sp + (pl ? PL : EN)[+m[2] - 1] + (+m[1] === new Date().getFullYear() ? "" : sp + m[1]);
}
