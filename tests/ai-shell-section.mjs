/* SHELL/MAIN.JS'S AI SECTION, RUN AS IT STANDS for the legs that press its channels with no Electron and no network
 * (tests/ai-surfaces.mjs, tests/ai-line.mjs): import { aiShellSection }. It runs from the section's head to the quiet check's in a
 * context holding what it names: the real src/customer-ai.mjs and src/refusal.mjs, src/studio.mjs's verbs as the thread runs them, a
 * user data folder in `scratch`, a stand-in seal for the key, Group Policy read as `policyFn` says, and a door that records every
 * request in `sent` and answers as the leg asks. `root` is the folder whose direct children are the catalogs, `chosen.file` the one
 * file the person picked. Not a gate. */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const MAIN_TEXT = fs.readFileSync(path.join(ROOT, "shell", "main.js"), "utf8");
const SECTION = ["/* THE CUSTOMER'S OWN AI SERVICE (board 992;", "/* THE QUIET CHECK."];
const requireHere = createRequire(import.meta.url);

export function aiShellSection({ root, scratch, chosen, Studio, policyFn, mainOverride }) {
  const src = typeof mainOverride === "string" ? mainOverride : MAIN_TEXT;
  const at = src.indexOf(SECTION[0]), end = src.indexOf(SECTION[1], at);
  if (at < 0 || end < 0) throw new Error("ai-shell-section: the AI section of shell/main.js has moved");
  const handlers = {}, sent = [];
  let answerWith = () => ({ status: 200, bytes: Buffer.from("{}") });
  const userData = fs.mkdtempSync(path.join(scratch, "ud-"));
  const sentEvents = [];
  const box = {
    console, Buffer, Date, JSON, Object, Array, String, Number, Promise, URL, process,
    ROOT, path, fs, aiSending: 0, /* the update's count of jobs under way, declared beside the update */
    require: (p) => (/ai-policy\.cjs$/.test(String(p)) ? { aiPolicyText: () => (typeof policyFn === "function" ? policyFn() : ""), aiPolicyUnread: () => "" } : requireHere(p)),
    lazy: (file) => { let m = null; return async () => m || (m = await import(pathToFileURL(path.join(ROOT, "src", file)).href)); },
    app: { getPath: () => userData },
    ...requireHere(path.join(ROOT, "src", "whole-write.cjs")), /* whole: the section names its readers as well as its writer */
    vault: { available: () => true, seal: (t) => Buffer.from(String(t), "utf8").reverse(), open: (b) => Buffer.from(b).reverse().toString("utf8") },
    answer: (channel, fn) => { handlers[channel] = fn; },
    guard: async (fn) => { try { return Object.assign({ error: null }, await fn()); } catch (e) { return { error: e && e.message ? e.message : String(e), said: (e && e.said) || null }; } },
    wire: { customerAiRequest: async (endpoint, route, headers, body) => {
      const b = Buffer.from(body).toString("utf8");
      sent.push({ to: endpoint + route, headers, body: b });
      return answerWith(b);
    } },
    thread: { call: async (verb, ...a) => Studio[verb](...a) },
    /* the import's picker (src/chosen.cjs): only the file a leg says was chosen */
    chosen: { took: (kind, f) => kind === "import" && !!chosen.file && f === chosen.file,
      every: (kind, f) => kind === "import" && !!chosen.file && f === chosen.file },
    /* shell/main.js's own guard for a catalog's folder (the second wall, review 26), defined before the section: a direct child of
       the projects root, which here is the leg's `root`. The wall's own leg is tests/ipc-wall.mjs. */
    projectDir: (d) => {
      const home = path.resolve(String(d == null ? "" : d));
      if (!d || path.dirname(home) !== path.resolve(root)) throw new Error("That catalog is not one Studio lists.");
      return home;
    },
    /* shell/main.js's own guard for a list, defined after the section */
    LIST: (a) => (Array.isArray(a) ? a.map(String) : []),
    /* shell/main.js's signed-in account's full name, defined after the section: here nobody is signed in, so "" as the shell answers then */
    accountFullName: () => "",
    theWindow: { isDestroyed: () => false, webContents: { send: (ch, ...args) => { sentEvents.push({ ch, args }); } } },
  };
  box.refusal = box.lazy("refusal.mjs");
  vm.createContext(box);
  vm.runInContext(src.slice(at, end), box, { filename: "shell/main.js (the AI section)" });
  return { handlers, sent, answer: (fn) => { answerWith = fn; }, userData, sentEvents, theWindow: box.theWindow };
}
