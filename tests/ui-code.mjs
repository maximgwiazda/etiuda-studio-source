/* THE PAGE'S CODE AS ui/index.html LOADS IT, for the legs that read, plant in or slice the page by file name.
 *
 *   uiScripts(root)              the scripts ui/index.html loads, in its order, as tree paths ("ui/app.js")
 *   uiCode(root, { except })     their texts joined by a newline: the page's code, whichever file a function sits in
 *   uiTexts(root)                [[rel, text]] for each, in the same order
 *   uiSources(root)              the same as { [rel]: text }
 *   familyOf(root, rel)          the files a plant or a slice named for rel may follow into, rel first; null for any
 *                                file but ui/app.js
 *   textHolder(root, rel, has)   rel where has(rel's text), else the one other file of the family where it holds
 *   textOf(root, rel, has)       that file's text
 *
 * Each throws, naming the files: index.html loading no script, a script that is not on disk, a text in no file of the
 * family, or in more than one; a text is looked for past ui/app.js only where ui/app.js does not hold it. A plant mark
 * is followed by markHolder in tests/plant-copy.mjs, which holds it to one file of the whole family. */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const UI_HEAD = "ui/app.js";
/* The two languages' table: a scan for the words the page's own code asks for leaves it out, since it holds every key. */
export const UI_TABLE = "ui/lang.js";

const norm = (rel) => String(rel).replace(/\\/g, "/").replace(/^\.\//, "");
const read = (root, rel) => fs.readFileSync(path.join(root, rel), "utf8");

export function uiScripts(root = ROOT) {
  const page = path.join(root, "ui", "index.html");
  const html = fs.readFileSync(page, "utf8").replace(/<!--[\s\S]*?-->/g, "");
  const out = [];
  const re = /<script\b[^>]*\bsrc\s*=\s*["']([^"']+)["'][^>]*>/gi;
  for (let m; (m = re.exec(html));) out.push(norm(path.posix.join("ui", m[1])));
  if (!out.length) throw new Error("ui-code: ui/index.html loads no script");
  const missing = out.filter((rel) => !fs.existsSync(path.join(root, rel)));
  if (missing.length) throw new Error("ui-code: ui/index.html loads " + missing.join(", ") + ", not on disk");
  if (out.indexOf(UI_HEAD) < 0) throw new Error("ui-code: ui/index.html does not load " + UI_HEAD);
  return out;
}

export function uiTexts(root = ROOT) {
  return uiScripts(root).map((rel) => [rel, read(root, rel)]);
}

/* { [rel]: text } for each, a stand-in `source` that reads every script from root's tree rather than the stand-in's own. */
export function uiSources(root = ROOT) {
  return Object.fromEntries(uiTexts(root));
}

export function uiCode(root = ROOT, { except } = {}) {
  const skip = new Set((except || []).map(norm));
  for (const rel of skip) if (uiScripts(root).indexOf(rel) < 0) throw new Error("ui-code: " + rel + " is not a script ui/index.html loads");
  return uiTexts(root).filter(([rel]) => !skip.has(rel)).map(([, t]) => t).join("\n");
}

export function familyOf(root, rel) {
  if (norm(rel) !== UI_HEAD) return null;
  const all = uiScripts(root);
  return [UI_HEAD].concat(all.filter((r) => r !== UI_HEAD));
}

function named(holders) {
  return holders.length ? holders.join(", ") : "none";
}

export function textHolder(root, rel, has, what) {
  const fam = familyOf(root, rel);
  if (!fam) return rel;
  const test = typeof has === "function" ? has : (t) => t.indexOf(has) >= 0;
  if (test(read(root, fam[0]))) return fam[0];
  const holders = fam.slice(1).filter((r) => test(read(root, r)));
  if (holders.length !== 1) {
    const label = what || (typeof has === "string" ? JSON.stringify(has.slice(0, 80)) : "the text");
    throw new Error(label + " is not in " + fam[0] + ", and is in " + named(holders) + " of the other files ui/index.html loads, not one");
  }
  return holders[0];
}

export function textOf(root, rel, has, what) {
  return read(root, textHolder(root, rel, has, what));
}
