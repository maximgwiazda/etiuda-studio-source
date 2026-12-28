/* ONE WRITER OF project.json, for the saves (src/studio.mjs) and the publish (src/publish.mjs): the record is made from the file as it stands
   at the write, so nothing another act or another Studio put in it meanwhile is written back as it was. */
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { writeWhole, BUSY } from "./whole-write.cjs";
import { jsonText as json } from "./plain-json.mjs";
const { dateChange } = createRequire(import.meta.url)("./catalog-travel.cjs");
const { STALE_MS, STALE_PAUSE_MAX_MS } = createRequire(import.meta.url)("./stale-redo.cjs");
const PROJECT_FILE = "project.json";

/* A READ THAT MET THE OTHER STUDIO'S RENAME IS ASKED AGAIN BRIEFLY. A file another Studio is renaming over can be refused to a reader with
   EPERM, EBUSY or EACCES on Windows for a moment (the rename's own retry, whole-write.cjs, is for the same three), and the draft and the
   project file are read with no lock. Any other fault, and one that outlasts READ_BUSY_MS, is thrown as it came. */
const READ_BUSY_MS = 400;
export const napSync = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
export function readPatiently(read) {
  const until = Date.now() + READ_BUSY_MS;
  for (;;) {
    try { return read(); }
    catch (e) {
      if (!e || BUSY.indexOf(e.code) < 0 || Date.now() >= until) throw e; /* plant:esv-read-busy */
      napSync(5);
    }
  }
}

/* THE STAMP EVERY SAVE LEAVES ON project.json (draft, id, edited, and the card save's watched numbers) IS MADE FROM THE FILE AS IT
   STANDS AT THE WRITE, AND WRITTEN ONLY WHILE IT STILL DOES. Both Studios rewrite this file on every save, and each wrote the whole
   project it had read when its save began, so a field the other Studio set in between (a finding left, a promise not made, a
   folder) was put back as it was. `make` is given the project read now and answers the one to write; where the file is not there
   (a draft with no project.json yet) or cannot be read, `base` is used as it always was. The other Studio's write between the read and
   the rename makes the compare refuse and the stamp is made again, for STALE_MS; a lock that will not let go, or a budget spent, falls
   back to the plain write (stuck and busy included, as locked), since the draft is already written by now and a refusal would tell the
   page it was not, and a repeat of the save would add its card twice. It answers the project it wrote. `o.still`: an act of Studio's own, which dates
   no change (src/catalog-travel.cjs dateChange). */
export function stampProject(home, base, make, o) {
  const at = path.join(home, PROJECT_FILE);
  const until = Date.now() + STALE_MS;
  for (let ceiling = 8; ; ceiling = Math.min(ceiling * 2, STALE_PAUSE_MAX_MS)) {
    let was = null, cur = base;
    try {
      was = readPatiently(() => fs.readFileSync(at));
      cur = JSON.parse(was.toString("utf8").replace(/^\uFEFF/, ""));
    } catch { was = null; cur = base; }
    const next = dateChange(was ? cur : null, make(cur), o);
    try { writeWhole(at, json(next), was ? { was } : undefined); return next; } /* plant:esv-project-was */
    catch (e) {
      const gone = !!e && (e.locked || e.stuck || BUSY.indexOf(e.code) >= 0); /* a lock that will not let go, one that cannot be broken, a refusal that lasted the wait */
      if (!(e && (e.stale || gone))) throw e; /* plant:esv-stamp-busy */
      if (gone || Date.now() >= until) { writeWhole(at, json(next)); return next; }
      napSync(1 + Math.floor(Math.random() * ceiling));
    }
  }
}
