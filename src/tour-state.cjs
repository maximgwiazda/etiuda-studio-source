"use strict";
/* THE TOUR'S STATE AS THE SHELL KEEPS IT: offered, taken, whether it was running, the step it resumes on (below `steps`), and the journal
   number of the change its Save made in the practice catalog and the id of the reply it was made on (the format's id: 3 to 64 of a to z,
   0 to 9 and the hyphen), so the step that takes that change out finds it after a restart, and only where both still name it.
   Read and written through this one function; anything else reads as none. */
function tourOf(v, steps) {
  const o = v && typeof v === "object" ? v : {};
  const at = Number(o.at), change = Number(o.change), reply = typeof o.reply === "string" && /^[a-z0-9-]{3,64}$/.test(o.reply) ? o.reply : "";
  return { offered: !!o.offered, taken: !!o.taken, on: !!o.on,
    at: Number.isInteger(at) && at >= 0 && at < steps ? at : 0,
    change: Number.isSafeInteger(change) && change > 0 ? change : 0, reply };
}

module.exports = { tourOf };
