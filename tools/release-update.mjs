/* One command puts a version out for one program and one service, or takes its note away.
 *
 *     node tools/release-update.mjs --app desk|studio --service live|test --note <signed note> [--win <file>] [--deb <file>]
 *                              [--appimage <file>] --cf-keyring <service>/<user> --cf-account <id> [--confirm <word>] [--dry-run]
 *                              [--config <licence wrangler.toml>] [--files-config <files wrangler.toml>] [--wrangler <wrangler.js>]
 *                              [--root <64 hex>]
 *     node tools/release-update.mjs --withdraw --app desk|studio --service live|test --cf-keyring <service>/<user> --cf-account <id>
 *                              [--confirm <word>] [--dry-run] [--config <licence wrangler.toml>] [--wrangler <wrangler.js>]
 *
 * A live service needs --config and, on that run, --confirm <app>-<version>, or withdraw-<app> with --withdraw.
 * --root is the stand-in public key a test build was packed with, taken beside the vendor's and with --service test alone.
 * A note goes to its service's own Worker alone, and only where the pinned note reader's keepNote would take it after the one served.
 */
/* In order: checks; each file sent and read back over its public address; a live note's page; the note last, the served one
   read again just before. It can be run again after any stop: no file is overwritten or deleted. The note is put without its trailing newline, as wrangler stores it. */
/* The keyring's token reaches wrangler in its environment and signs the S3 upload (key id the token's id, secret its SHA-256).
   It is never printed, written or an argument. It needs R2 write and Workers Scripts edit. */
/* Uploads go to the S3 address: `wrangler r2 object put` stops at 315 MB, one S3 PUT takes 5 GiB. */
import crypto from "node:crypto";
import fs from "node:fs";
import http from "node:http";
import https from "node:https";
import path from "node:path";
import { createRequire } from "node:module";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { wranglerArgv, readKeyring } from "./wrangler.mjs";
import { PRODUCTION_WORKER, STAGING_WORKER } from "../service/licence/scripts/target.mjs";

const TREE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SITE = "https://etiuda.dev";
const API = "https://api.cloudflare.com/client/v4/";
const LIVE_PREFIX = "/licence/v1/";
const SERVICES = { live: { folder: "files/", env: "live" }, test: { folder: "files-staging/", env: "staging" } };
const SECRETS = { desk: "NOTE_DESK", studio: "NOTE_STUDIO" };
/* A put under another name writes that Worker, so each service has its one. */
const WORKERS = { live: PRODUCTION_WORKER, test: STAGING_WORKER };
const KINDS = ["win", "deb", "appimage"];
const VALUED = ["app", "service", "note", ...KINDS, "cf-keyring", "cf-account", "confirm", "config", "files-config", "wrangler", "root"];
const FLAGS = ["withdraw", "dry-run"];
const NAME = /^[A-Za-z0-9][A-Za-z0-9._-]{0,119}$/;
const IDLE_MS = 120000, NOTE_TRIES = 30, NOTE_WAIT_MS = 3000;
const USAGE = "usage: node tools/release-update.mjs --app desk|studio --service live|test --note <file> [--win <f>] [--deb <f>]"
  + " [--appimage <f>] --cf-keyring <service>/<user> --cf-account <id> [--confirm <word>] [--dry-run] [--root <64 hex>]   |   --withdraw --app ..."
  + " --service live|test --cf-keyring <service>/<user> --cf-account <id>";

class Stop extends Error {}
const stop = (why) => { throw new Stop(why); };
const sha256 = (data) => crypto.createHash("sha256").update(data).digest("hex");
const hmac = (key, text) => crypto.createHmac("sha256", key).update(text).digest();

/** AWS Signature Version 4 for one request with no query string: `headers` (names in lower case) with host, x-amz-date,
 *  x-amz-content-sha256 and authorization added. */
export function signV4({ method, url, headers, payloadHash, keyId, secret, region, date }) {
  const u = new URL(url);
  const time = date.toISOString().replace(/[-:]|\.[0-9]{3}/g, ""), day = time.slice(0, 8);
  const all = Object.assign({}, headers, { host: u.host, "x-amz-content-sha256": payloadHash, "x-amz-date": time });
  const names = Object.keys(all).sort();
  const canonical = [method, u.pathname, "", names.map((n) => n + ":" + String(all[n]).trim() + "\n").join(""), names.join(";"), payloadHash].join("\n");
  const scope = day + "/" + region + "/s3/aws4_request";
  const key = hmac(hmac(hmac(hmac("AWS4" + secret, day), region), "s3"), "aws4_request");
  const signature = hmac(key, ["AWS4-HMAC-SHA256", time, scope, sha256(canonical)].join("\n")).toString("hex");
  all.authorization = "AWS4-HMAC-SHA256 Credential=" + keyId + "/" + scope + ", SignedHeaders=" + names.join(";") + ", Signature=" + signature;
  return all;
}

/* One request, no redirect followed. The answer's body is hashed as it arrives, and kept where it is at most `keep` bytes.
   `at` (a leg's) says where an address lives; the Host header stays the address's own. */
function request(url, { method = "GET", headers = {}, file = null, keep = 65536, at } = {}) {
  return new Promise((resolve, reject) => {
    const to = new URL(at ? at(url) : url);
    let answered = false, source = null;
    const req = (to.protocol === "http:" ? http : https).request(to, { method, agent: false, headers: Object.assign({ host: new URL(url).host }, headers) }, (res) => {
      answered = true;
      const hash = crypto.createHash("sha256"), kept = [];
      let size = 0;
      res.on("data", (d) => { size += d.length; hash.update(d); if (size <= keep) kept.push(d); });
      res.on("end", () => {
        if (source) source.destroy();
        resolve({ status: res.statusCode, size, sha256: hash.digest("hex"), bytes: size <= keep ? Buffer.concat(kept) : null });
      });
      res.on("error", reject);
      res.on("aborted", () => reject(new Error("the answer from " + url + " was cut off")));
    });
    req.setTimeout(IDLE_MS, () => req.destroy(new Error("no answer from " + url + " for " + IDLE_MS / 1000 + " s")));
    /* A refusal may arrive before the body is all sent; the send then fails, and the answer is what counts. */
    req.on("error", (e) => { if (!answered) reject(new Error("no answer from " + url + " (" + (e.code || e.message) + ")")); });
    if (!file) { req.end(); return; }
    source = fs.createReadStream(file);
    source.on("error", (e) => { req.destroy(); reject(e); });
    source.pipe(req);
  });
}

function hashFile(file) {
  return new Promise((resolve, reject) => {
    const hash = crypto.createHash("sha256");
    fs.createReadStream(file).on("data", (d) => hash.update(d)).on("error", reject).on("end", () => resolve(hash.digest("hex")));
  });
}

function argsOf(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i++) {
    const name = argv[i].startsWith("--") ? argv[i].slice(2) : "";
    if (Object.prototype.hasOwnProperty.call(out, name)) stop("--" + name + " is given twice");
    if (FLAGS.includes(name)) out[name] = true;
    else if (VALUED.includes(name)) {
      if (argv[i + 1] === undefined || argv[i + 1].startsWith("--")) stop("--" + name + " needs a value");
      out[name] = argv[++i];
    } else stop(JSON.stringify(argv[i]) + " is not an option of this command; " + USAGE);
  }
  if (!out.app && !out.service) stop(USAGE);
  if (!Object.prototype.hasOwnProperty.call(SECRETS, out.app)) stop("--app is desk or studio");
  if (!Object.prototype.hasOwnProperty.call(SERVICES, out.service)) stop("--service is live or test");
  if (out.root !== undefined && out.service !== "test") stop("--root goes with --service test alone: a live note is judged under the vendor's key"); /* plant:rel-root */
  if (out.root !== undefined && !/^[0-9a-f]{64}$/.test(out.root)) stop("--root is a public key, 64 hex");
  for (const k of ["cf-keyring", "cf-account"]) if (!out[k]) stop("--" + k + " is required: the Cloudflare token's keyring entry and its account");
  if (!/^[^/\s]+\/[^/\s]+$/.test(out["cf-keyring"])) stop("--cf-keyring is <service>/<user>, the keyring entry holding the Cloudflare token");
  if (!/^[0-9a-f]{32}$/.test(out["cf-account"])) stop("--cf-account is a Cloudflare account id, 32 hex characters");
  for (const k of ["note", "root", ...KINDS]) if (out.withdraw && out[k]) stop("--withdraw takes no --" + k + ": it deletes the note and leaves the files");
  if (!out.withdraw && !out.note) stop("--note is required: the signed note to put out");
  return out;
}

/* The licence Worker a note goes to. The wall between the services: a live note goes to the address the programs ask, a test one never. */
function licenceOf(args) {
  let file = args.config;
  if (!file) {
    if (args.service === "live") stop("--config is required for a live service: the live licence Worker's wrangler.toml");
    file = path.join(TREE, "service", "licence", "wrangler.toml");
  }
  file = path.resolve(file);
  if (!fs.existsSync(file)) stop("there is no wrangler configuration at " + file);
  const text = fs.readFileSync(file, "utf8");
  const prefix = (/^API_PREFIX\s*=\s*"([^"]+)"/m.exec(text) || [])[1] || "";
  if (!/^name\s*=\s*"[^"]+"/m.test(text) || !/^\/[a-z][a-z0-9-]{0,40}\/v1\/$/.test(prefix))
    stop(file + " names no Worker and API_PREFIX, so it is not the licence service's configuration");
  if ((prefix === LIVE_PREFIX) !== (args.service === "live")) stop(file + " answers " + prefix + ", which is not the " + args.service + " service");
  const worker = (/^name\s*=\s*"([^"]+)"/m.exec(text.split(/^\s*\[/m)[0]) || [])[1];
  if (worker !== WORKERS[args.service]) stop(file + " names the Worker " + worker + ", and the " + args.service + " note goes to " + WORKERS[args.service] + " alone"); /* plant:rel-name */
  return { file, note: SITE + prefix + "note/" + args.app };
}

/* The bucket the files' Worker of this service reads, from its own wrangler.toml. */
function bucketOf(args) {
  const file = path.resolve(args["files-config"] || path.join(TREE, "service", "files", "wrangler.toml"));
  if (!fs.existsSync(file)) stop("there is no wrangler configuration at " + file);
  const lines = fs.readFileSync(file, "utf8").split(/\r?\n/).map((l) => l.trim());
  const table = "[[env." + SERVICES[args.service].env + ".r2_buckets]]", found = {};
  for (let i = lines.indexOf(table) + 1; i > 0 && i < lines.length && !lines[i].startsWith("["); i++) {
    const m = /^(bucket_name|jurisdiction)\s*=\s*"([^"]*)"$/.exec(lines[i]);
    if (m) found[m[1]] = m[2];
  }
  if (!/^[a-z0-9][a-z0-9-]{1,61}[a-z0-9]$/.test(found.bucket_name || "")) stop(file + " names no bucket under " + table + " yet");
  if (found.jurisdiction && !/^[a-z]+$/.test(found.jurisdiction)) stop(file + " names a jurisdiction that is not a word");
  return "https://" + args["cf-account"] + (found.jurisdiction ? "." + found.jurisdiction : "") + ".r2.cloudflarestorage.com/" + found.bucket_name + "/";
}

/* The given files against the note's: the same kinds, each the signed size and sha256, each address in this service's own folder. */
async function filesOf(args, note) {
  const listed = Array.isArray(note.files) ? note.files : [];
  for (const k of KINDS) {
    const inNote = listed.some((f) => f.for === k);
    if (inNote && !args[k]) stop("the note lists a file for " + k + " and --" + k + " gives none");
    if (!inNote && args[k]) stop("--" + k + " is given and the note lists no file for " + k);
  }
  const files = [];
  for (const f of listed) {
    const folder = SERVICES[args.service].folder; /* plant:rel-wall */
    const under = folder + args.app + "/" + note.version + "/", start = SITE + "/" + under;
    const name = String(f.url).startsWith(start) ? String(f.url).slice(start.length) : "";
    if (!KINDS.includes(f.for) || !NAME.test(name)) stop("the " + f.for + " file's address is not under " + under);
    const local = path.resolve(args[f.for]);
    if (!fs.existsSync(local) || !fs.statSync(local).isFile()) stop("there is no file at " + local);
    const size = fs.statSync(local).size;
    if (size !== f.size) stop(name + ": the file given has " + size + " bytes, and the note says " + f.size);
    if (await hashFile(local) !== f.sha256) stop(name + ": the file given does not have the sha256 the note says");
    files.push({ name, local, size, sha256: f.sha256, url: f.url, key: String(f.url).slice(SITE.length + 1) });
  }
  if (!files.length) stop("the note lists no file");
  return files;
}

function pinnedNote() {
  const at = path.join(TREE, "engine", "pinned", "shell", "updates", "note.cjs");
  return fs.existsSync(at) ? createRequire(import.meta.url)(at) : null;
}

async function run(args, o, say, ledger, secret) {
  const dry = !!args["dry-run"], live = args.service === "live", name = SECRETS[args.app];
  const licence = licenceOf(args);
  const pinned = pinnedNote();
  const vendor = o.noteRoot || (await import("../src/engine.mjs")).relayRules().core.ROOT_PUB;
  const root = pinned ? pinned.rootsFor(args.service, vendor, args.root) : vendor;
  const reader = o.readNote || (pinned && ((body, want) => pinned.readNote(body, { app: want.app, service: want.service, root })));
  const want = { app: args.app, service: args.service };
  const need = (word) => {
    if (live && !dry && args.confirm !== word) stop("a live " + (args.withdraw ? "withdrawal" : "release") + " needs --confirm " + word + " on this run");
  };
  let text = "", note = null, files = [], bucket = "";
  if (args.withdraw) need("withdraw-" + args.app);
  else {
    if (!pinned) stop("the engine this tree pins has no note reader (engine/pinned/shell/updates/note.cjs)");
    const file = path.resolve(args.note);
    if (!fs.existsSync(file)) stop("there is no note at " + file);
    text = fs.readFileSync(file, "utf8").replace(/\s+$/, ""); /* wrangler trims what it is handed */
    const read = reader(Buffer.from(text, "utf8"), want);
    if (!read.note) stop("the note is refused: " + read.why);
    note = read.note;
    need(args.app + "-" + note.version);
    files = await filesOf(args, note);
    bucket = bucketOf(args);
  }

  const [service, user] = args["cf-keyring"].split("/");
  const got = readKeyring(service, user, o.keyringReader);
  if (got.error) stop(got.error);
  if (!got.value) stop("the keyring entry " + args["cf-keyring"] + " is empty or missing, so there is no Cloudflare token");
  secret.token = got.value;
  const env = Object.assign({}, process.env, { WRANGLER_SEND_METRICS: "false", CLOUDFLARE_API_TOKEN: got.value, CLOUDFLARE_ACCOUNT_ID: args["cf-account"] });
  /* CLOUDFLARE_ENV would pick another environment of the configuration, and so another Worker. */
  for (const k of ["STUDIO_KEY_PASSPHRASE", "CLOUDFLARE_API_KEY", "CLOUDFLARE_EMAIL", "CLOUDFLARE_ENV"]) delete env[k];
  const net = (url, how) => request(url, Object.assign({ at: o.at }, how));
  const wrangler = (command, input, failed, after = []) => {
    const argv = wranglerArgv(command.concat(["--config", licence.file], after), { wrangler: args.wrangler });
    const r = spawnSync(process.execPath, argv, { env, input, encoding: "utf8", stdio: ["pipe", "pipe", "pipe"], windowsHide: true, timeout: 180000 });
    if (r.status !== 0 || r.error) {
      const last = String(r.stderr || r.stdout || "").trim().split(/\r?\n/).filter(Boolean).pop() || "";
      stop(failed + " (" + (r.error ? r.error.code : "exit " + r.status) + (last ? ": " + last.slice(0, 300) : "") + ")");
    }
    return r.stdout;
  };
  /* Asked first: a put to a Worker that is not there would make an empty one. */
  const listed = wrangler(["secret", "list"], "", "wrangler could not list the licence Worker's secrets; deploy it first", ["--format", "json"]);
  let held;
  try { held = JSON.parse(listed.slice(listed.indexOf("["))).map((s) => s.name); } catch { stop("wrangler's list of secrets could not be read"); }
  const served = async () => {
    const r = await net(licence.note);
    if (r.status !== 200 && r.status !== 404) stop("the note's address " + licence.note + " answers " + r.status);
    return r.status === 200 && r.bytes ? r.bytes.toString("utf8") : null;
  };

  if (args.withdraw) {
    if (!held.includes(name)) {
      if (await served() !== null) stop("the Worker holds no " + name + ", and yet " + licence.note + " serves a note");
      say("there is no note to withdraw: the Worker holds no " + name);
      return;
    }
    if (dry) { say("would delete " + name + "; the files stay. Nothing was written."); return; }
    ledger.note = "the note's secret may have been deleted";
    wrangler(["secret", "delete", name], "", "wrangler did not delete " + name);
    ledger.note = "the note's secret was deleted";
    for (let i = 0; i < NOTE_TRIES; i++) {
      if (await served() === null) { ledger.note = "the note was withdrawn"; say("withdrawn: " + licence.note + " answers 404. The files stay."); return; }
      await o.sleep(NOTE_WAIT_MS);
    }
    stop(name + " is deleted and " + licence.note + " still serves a note");
  }

  /* True where the service already serves these bytes, false where this note may replace what it serves; else it stops. A served
     note the reader refuses is one no program takes. */
  const standsAt = (body) => {
    if (body === text) return true;
    const kept = body === null ? null : reader(Buffer.from(body, "utf8"), want).note;
    if (kept && pinned.keepNote(note, kept) !== "taken") stop("the service serves a note of serial " + kept.serial + " and version " + kept.version + ", and no program takes this one after it"); /* plant:rel-keep */
    return false;
  };
  const before = await served();
  standsAt(before);
  /* A file read over its public address: true where it is the signed bytes, false where nothing is there. */
  const there = async (f) => {
    const r = await net(f.url, { keep: 0 });
    if (r.status === 404) return false;
    if (r.status !== 200) stop(f.name + ": " + f.url + " answers " + r.status);
    if (r.size !== f.size || r.sha256 !== f.sha256) stop(f.name + " is already there with other bytes, and a file once put never changes");
    return true;
  };

  const sendFiles = async () => {
    const send = [];
    for (const f of files) {
      if (await there(f)) { ledger.files.set(f.name, "verified"); say(f.name + " is already there, the same bytes"); }
      else send.push(f);
    }
    if (!send.length) return;
    let keys = null;
    for (const at of ["user/tokens/verify", "accounts/" + args["cf-account"] + "/tokens/verify"]) {
      const r = await net(API + at, { headers: { authorization: "Bearer " + got.value } });
      let said = null;
      try { said = JSON.parse(r.bytes.toString("utf8")); } catch { said = null; }
      if (r.status === 200 && said && said.success && said.result && said.result.status === "active" && /^[A-Za-z0-9_-]{8,128}$/.test(said.result.id)) {
        keys = { keyId: said.result.id, secret: sha256(got.value) };
        break;
      }
    }
    if (!keys) stop("Cloudflare does not confirm the keyring's token as an active one");
    for (const f of send) {
      if (dry) { say("would send " + f.name + ", " + f.size + " bytes"); continue; }
      const url = bucket + f.key;
      const headers = signV4({ method: "PUT", url, payloadHash: f.sha256, keyId: keys.keyId, secret: keys.secret, region: "auto", date: new Date(),
        headers: { "content-type": "application/octet-stream", "if-none-match": "*" } });
      headers["content-length"] = String(f.size);
      say("sending " + f.name + ", " + f.size + " bytes");
      const r = await net(url, { method: "PUT", headers, file: f.local });
      if (r.status !== 200) {
        const code = (/<Code>([A-Za-z0-9]{1,60})<\/Code>/.exec(String(r.bytes)) || [])[1] || "";
        stop(f.name + ": the bucket answers " + r.status + (code ? " " + code : "")
          + (r.status === 412 ? ", so an object is there that the public address does not show" : ""));
      }
      ledger.files.set(f.name, "sent");
      const back = await net(f.url, { keep: 0 });
      if (back.status !== 200 || back.size !== f.size || back.sha256 !== f.sha256) stop(f.name + ": the read back of " + f.url + " answers " + back.status + ", not the signed bytes"); /* plant:rel-readback */
      ledger.files.set(f.name, "verified");
      say(f.name + " read back over " + f.url);
    }
  };
  const askPage = async () => {
    if (!live) return;
    const r = await net(note.page);
    if (r.status !== 200) stop("the release page " + note.page + " answers " + r.status);
  };
  const putNote = async () => {
    const noteThere = standsAt(await served()); /* plant:rel-again */
    if (noteThere) { say(name + " is already there: " + licence.note + " serves these bytes"); ledger.note = "the note is served"; return; }
    if (dry) { say("would put " + name + " and read it back over " + licence.note + ". Nothing was written."); return; }
    ledger.note = "the note may have been put";
    wrangler(["secret", "put", name], text, "wrangler did not put " + name);
    ledger.note = "the note was put";
    let last = null;
    for (let i = 0; i < NOTE_TRIES; i++) {
      const r = await net(licence.note);
      if (r.status === 200 && r.bytes && r.bytes.equals(Buffer.from(text, "utf8"))) { say("the note is served at " + licence.note + ", byte for byte"); return; }
      last = r.status;
      await o.sleep(NOTE_WAIT_MS);
    }
    stop("the note's address " + licence.note + " does not serve the bytes put (last answer " + last + ")");
  };

  for (const step of [sendFiles, askPage, putNote]) await step(); /* plant:rel-order */
}

function standing(ledger) {
  const of = (state) => [...ledger.files].filter(([, s]) => s === state).map(([n]) => n);
  const verified = of("verified"), sent = of("sent");
  return "Stands: " + (verified.length ? "verified: " + verified.join(", ") : "no file verified")
    + (sent.length ? "; sent, not verified: " + sent.join(", ") : "") + "; " + ledger.note + ".";
}

/**
 * The command, given its arguments: 0 where it is done, 2 where it stopped, with one line saying why and what stands. `o` hands in
 * what a leg stands in for: out and err (a line each), readNote (body, {app, service}) as {note} or {why}, noteRoot (the key the
 * pinned reader judges under, the vendor's otherwise), keyringReader, at (where an address lives) and sleep.
 */
export async function release(argv, o = {}) {
  const hand = Object.assign({ out: (l) => process.stdout.write(l + "\n"), err: (l) => process.stderr.write(l + "\n"),
    sleep: (ms) => new Promise((r) => setTimeout(r, ms)) }, o);
  const ledger = { files: new Map(), note: "the note was not touched" }, secret = { token: "" };
  const clean = (line) => (secret.token ? String(line).split(secret.token).join("<token>") : String(line)).replace(/[\r\n]+/g, " ");
  try {
    await run(argsOf(argv), hand, (l) => hand.out(clean("release  " + l)), ledger, secret);
    return 0;
  } catch (e) {
    const why = e instanceof Stop ? e.message : "an error: " + ((e && e.message) || e);
    hand.err(clean("release  stopped: " + why.replace(/\.+$/, "") + ". " + standing(ledger)));
    return 2;
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = await release(process.argv.slice(2));
