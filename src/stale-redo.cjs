"use strict";
/* COMPARE AND REDO, the one loop for every writer that read a file, changed it and writes it back with writeWhole's `was`
   (src/whole-write.cjs): a write that found the file changed under it (`stale`) runs `once` again from a fresh read, a little
   apart and by chance with the pause growing, so two writers do not meet for ever, for as long as STALE_MS. A lock that would
   not let go (`locked`, `stuck`), any other fault, or the budget spent is thrown as it came, for the caller to say.
   Its own file, so a stack that names whole-write.cjs is the writer's own compare and nothing else. */
const STALE_MS = 2000, STALE_PAUSE_MAX_MS = 120;
async function redoOnStale(once) {
  const until = Date.now() + STALE_MS;
  for (let ceiling = 8; ; ceiling = Math.min(ceiling * 2, STALE_PAUSE_MAX_MS)) {
    try { return await once(); }
    catch (e) {
      if (!(e && e.stale) || Date.now() >= until) throw e; /* plant:esv-retry */
      await new Promise((r) => setTimeout(r, 1 + Math.floor(Math.random() * ceiling)));
    }
  }
}

module.exports = { redoOnStale, STALE_MS, STALE_PAUSE_MAX_MS };
