"use strict";
/* THE TOUR'S STATE AS THE SHELL KEEPS IT: offered, taken, whether it was running, the step it resumes on (below `steps`), the steps
   shown on the way there, which the bubble counts, and the journal
   number of the change its Save made in the practice catalog and the id of the reply it was made on (the format's id: 3 to 64 of a to z,
   0 to 9 and the hyphen), so the step that takes that change out finds it after a restart, and only where both still name it.
   Read and written through this one function; anything else reads as none. */
function tourOf(v, steps) {
  const o = v && typeof v === "object" ? v : {};
  const at = Number(o.at), change = Number(o.change), reply = typeof o.reply === "string" && /^[a-z0-9-]{3,64}$/.test(o.reply) ? o.reply : "";
  const step = (n) => Number.isInteger(n) && n >= 0 && n < steps;
  return { offered: !!o.offered, taken: !!o.taken, on: !!o.on,
    at: step(at) ? at : 0, trail: Array.isArray(o.trail) ? o.trail.filter(step) : [],
    change: Number.isSafeInteger(change) && change > 0 ? change : 0, reply };
}

module.exports = { tourOf };
