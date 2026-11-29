/* The pinned engine's text modules, loaded in bare node as the page loads them: intent-text.js (fill), greeting.js, card-model.js and
 * catalog-v2.js, from a scratch copy of engine/pinned/src/modules beside a package.json that says "module", because this package is
 * CommonJS and node will not take an ES module .js from it where it stands. The copy is a temp folder of its own; dropEngineText()
 * removes it.
 *
 *   const ET = await loadEngineText();     // { I, G, M, CV2, dir }
 *   dropEngineText(ET);
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.resolve(HERE, "..", "engine", "pinned", "src", "modules");

export async function loadEngineText() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "engine-text-"));
  const mods = path.join(dir, "modules");
  fs.mkdirSync(mods);
  fs.writeFileSync(path.join(dir, "package.json"), '{"type":"module"}\n');
  for (const f of fs.readdirSync(SRC)) if (f.endsWith(".js")) fs.copyFileSync(path.join(SRC, f), path.join(mods, f));
  const at = (n) => import(pathToFileURL(path.join(mods, n)).href);
  const [I, G, M, CV2] = await Promise.all([at("intent-text.js"), at("greeting.js"), at("card-model.js"), at("catalog-v2.js")]);
  return { I, G, M, CV2, dir };
}

export function dropEngineText(ET) {
  if (ET && ET.dir) fs.rmSync(ET.dir, { recursive: true, force: true });
}
