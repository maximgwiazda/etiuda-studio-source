#!/usr/bin/env node
/* KEEP_KEYS, THE SECRET THE KEPT KEYS ARE SEALED UNDER (keep.mjs), MADE OR CHANGED. Where the Worker holds none and no row is sealed it is made. Where
 * it holds one, a new key is put beside it, every row is sealed again under the new one and checked, and only then is the old key dropped.
 *
 * A WORKER'S SECRETS BELONG TO ITS VERSION: ONCE THIS HAS CHANGED THE KEY, NOBODY MAY ROLL BACK TO A VERSION OF THE WORKER FROM BEFORE THE CHANGE. That
 * version holds the old key alone, and every row would be shut to it. Go forward to a new version instead.
 *
 * A secret cannot be read back, so no run ever holds the old key, and a run that stops keeps none: run the same command again and it goes on from what
 * the Worker answers. The steps, each only once a walk over every row (admin/keep) has opened all of them and found none under an earlier version:
 *   1. KEEP_KEYS_NEXT is put with a new key, and the rows are sealed again under it; KEEP_KEYS, the old key, stays.
 *   2. KEEP_KEYS is put with another new key, and the rows are sealed again under that; KEEP_KEYS_NEXT stays.
 *   3. KEEP_KEYS_NEXT is deleted.
 * A row that opens under no key held stops it, with nothing dropped. Nobody has to sign in again and nothing stops meanwhile, but for a request in the
 * seconds a secret takes to reach every copy of the Worker, which is answered unavailable and asked again by the program.
 * Every key is drawn here, handed to wrangler on its stdin and forgotten: never printed, never an argument, never a file.
 *
 *     node service/licence/scripts/keep-keys.mjs --root <root key file> [--passphrase-file <f>] [--config <wrangler.toml>] [--env <name>]
 *          [--production | --staging] [--wrangler <wrangler.js>] [--execute]
 *
 * Without --execute it names the Worker and the steps, asks nothing and changes nothing. The service asked is the one the configuration's route names.
 */
import child_process from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { adminKeepBytes } from "../requests.mjs";
import { wranglerArgv } from "../../../tools/wrangler.mjs";
import { consumeTargetArg, formatTargetLine, resolveTarget } from "./target.mjs";

const SETTLE_MS = 60000, ASK_MS = 5000, ASKS_MAX = 60, WALKS_MAX = 20;
const NO_ROLLBACK = "Do not roll the Worker back to a version from before this change: it holds the old key alone, and the kept keys would not open. Go forward to a new version instead.";

/** One walk over every sealed row by the service's admin/keep, signed by the root: {now, held, next, opened, shut, under}. `o.fetch` stands in for the network. */
export async function walkKept(o) {
  let after = "", opened = 0, shut = 0, t = 0;
  for (;;) {
    t = Math.max(t + 1, o.now ? o.now() : Date.now());
    const res = await (o.fetch || globalThis.fetch)(o.service + "admin/keep", { method: "POST", redirect: "error", headers: { "content-type": "application/json" },
      body: JSON.stringify({ after, t, sig: crypto.sign(null, Buffer.from(adminKeepBytes({ after, t })), o.rootKey).toString("hex") }) });
    let a = null;
    try { a = await res.json(); } catch { a = null; }
    if (!a || a.ok !== true || !Array.isArray(a.held) || !Array.isArray(a.next) || !a.under) throw new Error("admin/keep did not answer (" + res.status + ")");
    opened += a.opened; shut += a.shut;
    if (a.after === null) return { now: a.now, held: a.held, next: a.next, opened, shut, under: a.under };
    after = a.after;
  }
}

/** The change itself. `o`: walk() as walkKept, names() the Worker's secrets' names, put(name, value), drop(name), wait(ms) and say(line). */
export async function changeKeep(o) {
  const draw = v => JSON.stringify({ now: v, keys: { [v]: crypto.randomBytes(32).toString("hex") } });
  const rows = w => Object.values(w.under).reduce((n, x) => n + x, 0);
  /* Asked until the Worker that answers holds the versions put. */
  const until = async (held, what) => { for (let i = 0; i < ASKS_MAX; i++) { const w = await o.walk(); if (held(w)) return w; await o.wait(ASK_MS); }
    throw new Error("the Worker does not show " + what + " yet; run this command again, nothing was dropped"); };
  /* Every row opened and under version `v`, read again once no copy of the Worker from before can still be writing. */
  const settled = async v => {
    let calm = false;
    for (let i = 0; i < WALKS_MAX; i++) {
      const w = await o.walk();
      if (w.shut > 0) throw new Error(w.shut + " kept row(s) open under no key the Worker holds; nothing was dropped, and nothing may be until they do");
      if (w.now === v && Object.keys(w.under).every(x => Number(x) === v)) { if (calm) return w; calm = true; } else calm = false;
      await o.wait(calm ? SETTLE_MS : ASK_MS);
    }
    throw new Error("the kept rows are not all under version " + v + " yet; run this command again, nothing was dropped");
  };
  const names = await o.names();
  let w = await o.walk();
  if (!w.held.length) {
    if (names.includes("KEEP_KEYS")) throw new Error("the Worker holds a KEEP_KEYS it cannot read; nothing was put");
    if (rows(w) > 0) throw new Error("the Worker holds no KEEP_KEYS and " + rows(w) + " kept row(s) are sealed, which a new one would not open; nothing was put. Go forward to a version of the Worker that holds it");
    await o.put("KEEP_KEYS", draw(1));
    await until(x => x.held.includes(1), "KEEP_KEYS");
    o.say("KEEP_KEYS made, version 1. No row was sealed before it.");
    return { made: 1 };
  }
  if (!w.next.length) {
    if (names.includes("KEEP_KEYS_NEXT")) throw new Error("the Worker holds a KEEP_KEYS_NEXT it cannot read; nothing was put");
    const v = Math.max(...w.held) + 1;
    o.say(rows(w) + " kept row(s), under version " + Math.max(...w.held) + ". " + NO_ROLLBACK);
    await o.put("KEEP_KEYS_NEXT", draw(v));
    w = await until(x => x.next.includes(v), "KEEP_KEYS_NEXT");
  } else o.say("a change is under way: going on with it. " + NO_ROLLBACK);
  if (Math.max(...w.next) > Math.max(...w.held)) {
    const v = Math.max(...w.next), last = v + 1;
    o.say((await settled(v)).opened + " kept row(s) opened, all under version " + v + ". The old key is dropped now.");
    await o.put("KEEP_KEYS", draw(last));
    w = await until(x => x.held.includes(last), "the new KEEP_KEYS");
  }
  const v = Math.max(...w.held), done = await settled(v);
  await o.drop("KEEP_KEYS_NEXT");
  await until(x => !x.next.length && x.held.includes(v), "KEEP_KEYS alone");
  o.say("KEEP_KEYS changed: " + done.opened + " kept row(s) opened, all under version " + v + ". " + NO_ROLLBACK);
  return { changed: v };
}

/** The service's address a configuration's route names. */
export function serviceOf(config) {
  const m = /pattern\s*=\s*"([a-z0-9.-]+\/[a-z][a-z0-9-]{0,40}\/v1\/)\*"/.exec(fs.readFileSync(config, "utf8"));
  if (!m) throw new Error("the configuration at " + config + " names no route of the licence service");
  return "https://" + m[1];
}

async function main() {
  const args = process.argv.slice(2), o = { execute: false };
  const value = (i, name) => { if (i + 1 >= args.length) throw new Error(name + " needs a value"); return args[i + 1]; };
  for (let i = 0; i < args.length; i++) {
    const a = args[i], consumed = consumeTargetArg(args, i, o);
    if (consumed !== -1) { i = consumed; continue; }
    if (a === "--root") { o.root = value(i, a); i++; }
    else if (a === "--passphrase-file") { o.passphraseFile = value(i, a); i++; }
    else if (a === "--wrangler") { o.wrangler = value(i, a); i++; }
    else if (a === "--execute") o.execute = true;
    else throw new Error("not an argument of keep-keys: " + a);
  }
  const target = resolveTarget(o);
  if (!target.config) throw new Error("--production needs --config, the production Worker's wrangler.toml");
  const service = serviceOf(target.config);
  console.log(formatTargetLine(target) + " service=" + service);
  if (!o.execute || o.plan) {
    console.log("with --execute: KEEP_KEYS is made where the Worker holds none and no row is sealed; else a new key is put beside it, every kept row is sealed again and checked, and the old key is dropped. " + NO_ROLLBACK);
    return;
  }
  const { openRoot } = await import("./attach-seats.mjs"), rootKey = await openRoot(o);
  const env = Object.assign({}, process.env, { WRANGLER_SEND_METRICS: "false" });
  delete env.STUDIO_KEY_PASSPHRASE;
  const at = ["--config", target.config].concat(target.env ? ["--env", target.env] : []);
  const wrangler = (rest, input, out) => {
    const r = child_process.spawnSync(process.execPath, wranglerArgv(["secret"].concat(rest, at), { wrangler: o.wrangler }),
      { input: input === undefined ? "" : input, stdio: ["pipe", out ? "pipe" : "inherit", "inherit"], encoding: "utf8", env, windowsHide: true });
    if (r.status !== 0) throw new Error("wrangler did not " + rest[0] + " " + (rest[1] && rest[0] !== "list" ? rest[1] : "the secrets") + " (" + (r.error ? r.error.code : "exit " + r.status) + "); run this command again, it goes on from what the Worker holds");
    return String(r.stdout || "");
  };
  await changeKeep({ walk: () => walkKept({ service, rootKey }), wait: ms => new Promise(f => setTimeout(f, ms)), say: line => console.log(line),
    names: async () => { const text = wrangler(["list", "--format", "json"], undefined, true); return JSON.parse(text.slice(text.indexOf("["))).map(x => x.name); },
    put: async (name, secret) => { wrangler(["put", name], secret); }, drop: async name => { wrangler(["delete", name]); } });
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  main().catch(err => {
    console.error(err.message || err);
    process.exit(1);
  });
}
