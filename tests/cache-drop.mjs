/* THE ONE WAY A HARNESS DROPS require.cache ENTRIES OF THE SHELL OR src/ BETWEEN TWO LOADS OF THE SHELL.
 *
 * Not a gate; tests/esm-link-drop.mjs is its leg.
 *
 * AN ENTRY WHOSE loaded IS FALSE IS NEVER DROPPED. Node's ES loader, linking a CommonJS file an ES module imports, puts
 * that file's Module in require.cache with loaded false, and when it later runs the file it asserts the cache still
 * holds that same object (ERR_INTERNAL_ASSERTION otherwise). The shell's lazy import() of src/ runs in the background
 * across harness loads, so a drop between the link and the run trips it. Why the rule is sound: require sets loaded
 * before it returns and removes the entry if the file throws, so from a harness's own code a false loaded means only a
 * link still waiting to run (or a load on the stack now). Once run, the ES graph keeps its own Module and never reads
 * the cache for that file again, so the next drop takes it; a require before then runs the waiting Module itself.
 *
 *     import { cacheMark, dropSince, dropEntry, dropWhere } from "./cache-drop.mjs";
 */
import { createRequire } from "node:module";

const cache = createRequire(import.meta.url).cache;

/** The keys in the cache now; dropSince(mark) later drops what was loaded after it. */
export function cacheMark() {
  return new Set(Object.keys(cache));
}

/** Drops each named file's entry, unless an ES import has linked it and not yet run it. */
export function dropEntry(...files) {
  for (const f of files) if (cache[f] && cache[f].loaded) delete cache[f];
}

/** Drops every entry whose key the test accepts. */
export function dropWhere(test) {
  for (const k of Object.keys(cache)) if (test(k)) dropEntry(k);
}

/** Drops the named files and every entry added since the mark. */
export function dropSince(mark, ...files) {
  dropEntry(...files);
  dropWhere((k) => !mark.has(k));
}
