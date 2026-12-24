/* A PASTE AS THE IMPORT PAGE WRITES IT: the text, cut at the lines its replies begin at before any mark is made, through
 * writeCut. `S` is src/studio.mjs as the leg holds it, `base` the folder the paste is written under. */
import { createRequire } from "node:module";

const Cut = createRequire(import.meta.url)("../ui/cutting.js");

export const pasteAs = (S, text, base) => S.writeCut(text, Cut.view(Cut.doc(text)).cut, "", base || "", "");
