/* A DESK'S STATISTICS ANSWER, as a desk sends it: one entry a catalog in `catalogs`, sorted by id, and `use`, the catalog it has in use.
 * A leg writes the figures of the one catalog it is about flat, with `catalog` its id and revision, as it reads best; `more` are the
 * entries of the desk's other catalogs, whole, and `use` another catalog in use, or null for none. A helper, no test. */
const OF_CATALOG = ["since", "cards", "intents", "misses", "langs", "pairs"];

export function asSent(flat, more, use) {
  const out = {}, entry = flat.catalog ? { id: flat.catalog.id, rev: flat.catalog.rev } : null;
  for (const k of Object.keys(flat)) {
    if (k === "catalog") continue;
    if (OF_CATALOG.indexOf(k) >= 0) { if (entry) entry[k] = flat[k]; } else out[k] = flat[k];
  }
  out.catalogs = (entry ? [entry] : []).concat(more || []).sort((a, b) => (a.id < b.id ? -1 : 1));
  const now = use === undefined ? flat.catalog : use;
  if (now) out.use = { id: now.id, rev: now.rev };
  return out;
}
