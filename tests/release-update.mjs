/* ONE COMMAND PUTS A VERSION OUT (tools/release-update.mjs): the files into the private bucket, read back over the public address,
 * and only then the signed note as the licence service's Worker secret, so no note ever points at nothing.
 *
 *     node tests/release-update.mjs
 *
 * Nothing leaves this machine. One local server stands in for every address the command asks (the command is handed where each
 * one lives): the public files, served by service/files/worker.mjs itself over a bucket in memory; the bucket's S3 address, which
 * checks each signature by its own reckoning; Cloudflare's token check; the release page; the note's route, which answers what the
 * stand-in wrangler keeps. The keyring is an in-memory reader and the note's reader a stand-in, both handed in.
 *
 *   ru1  the signature the command signs an upload with is AWS Signature Version 4, held to AWS's published S3 example
 *   ru2  a live release sends each file, reads it back, puts the note and reads it back byte for byte
 *   ru3  the note goes last: after every file's read back and the page, and a page that does not answer 200 leaves no note
 *   ru4  run again, nothing is sent or put a second time
 *   ru5  a file already there with other bytes stops it before anything is sent
 *   ru6  a file that reads back other than it was signed stops it, and no note is put
 *   ru7  files that are not the note's (size, hash, a kind missing or extra) stop it with nothing written
 *   ru8  the wall: a note the reader refuses, a file address in the other service's folder, and a configuration of the other
 *        service each stop it with nothing written
 *   ru9  a test release goes to the staging folder and the staging Worker, and asks no page
 *   ru10 a live release and a live withdrawal need their word on the command line, and do nothing without it
 *   ru11 --dry-run reads and writes nothing
 *   ru12 --withdraw takes the note away and leaves the files; with none there it says so
 *   ru13 a note the pinned reader would not keep after the served one stops it before anything is sent
 *   ru14 a Worker that is not deployed, an unnamed bucket, a token Cloudflare does not confirm and a note's address that fails
 *        each stop it with nothing written
 *   ru15 an upload the bucket refuses, a put wrangler refuses and a note that is never served each stop it, saying what stands
 *   ru16 the token is in wrangler's environment alone: in no output, argument or file name, never the passphrase, and no
 *        CLOUDFLARE_ENV
 *   ru17 a mistyped or missing option stops it with nothing asked; the command line says its usage
 *   ru18 with a note tools/sign.mjs signed under a throwaway key and the pinned reader itself: released byte for byte; a
 *        configuration naming the other Worker, a served note this one does not follow and one that came while the files went
 *        each stop it with no put
 *
 * Plants in a scratch copy prove the path wall, the hash read back and the order (ETIUDA_PLANTS=off skips them).
 * Node only. It does not launch the program.
 */
import crypto from "node:crypto";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import { copyPlants } from "./plant-copy.mjs";
import { clearScratch, dropScratch } from "./scratch.mjs";

const SELF = fileURLToPath(import.meta.url);
const ROOT = path.resolve(path.dirname(SELF), "..");
const SCRATCH = path.join(ROOT, "scratch", "release-update");
const TOOL = path.join(ROOT, "tools", "release-update.mjs");
const ONLY = process.env.RELEASE_UPDATE_ONLY || "";

let checks = 0, fails = 0, skipped = 0, ran = 0;
function check(cond, line) {
  checks++;
  if (!cond) fails++;
  process.stdout.write((cond ? "  ok   " : "  FAIL ") + line + "\n");
}
const skip = (line) => { skipped++; process.stdout.write("  NOT RUN " + line + "\n"); };
const LEGS = [];
const leg = (id, fn) => LEGS.push([id, fn]);

const sha = (b) => crypto.createHash("sha256").update(b).digest("hex");
const hmac = (key, text) => crypto.createHmac("sha256", key).update(text).digest();
const put = (p, data) => { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, data); return p; };

clearScratch(SCRATCH);

/* ---- the values, made here and nowhere else --------------------------------------------------------------------------- */
const TOKEN = "cf-" + crypto.randomBytes(20).toString("hex"), TOKEN_ID = crypto.randomBytes(16).toString("hex");
const ACCOUNT = crypto.randomBytes(16).toString("hex"), PASSPHRASE = "planted passphrase " + crypto.randomBytes(6).toString("hex");
const BYTES = { win: crypto.randomBytes(3 * 1024 * 1024 + 11), deb: crypto.randomBytes(40000), appimage: crypto.randomBytes(50000) };
const NAMES = { win: "Etiuda-2.0.1-Setup.exe", deb: "etiuda_2.0.1_amd64.deb", appimage: "Etiuda-2.0.1-x86_64.AppImage" };
const LOCAL = {};
for (const k of Object.keys(BYTES)) LOCAL[k] = put(path.join(SCRATCH, "built", NAMES[k]), BYTES[k]);
const BUCKET = "files-stand-in";
const FILES_TOML = put(path.join(SCRATCH, "files.toml"),
  fs.readFileSync(path.join(ROOT, "service", "files", "wrangler.toml"), "utf8").replace(/^bucket_name = ".*"$/gm, 'bucket_name = "' + BUCKET + '"'));
const LIVE_TOML = put(path.join(SCRATCH, "licence-live.toml"), 'name = "etiuda-licence"\nmain = "worker.mjs"\n[vars]\nAPI_PREFIX = "/licence/v1/"\n');
const STAGING_TOML = path.join(ROOT, "service", "licence", "wrangler.toml");
const PAGE = "https://etiuda.dev/new/2.0.1/";

function noteOf(o = {}) {
  const app = o.app || "desk", service = o.service || "live", version = o.version || "2.0.1";
  const folder = service === "live" ? "files" : "files-staging";
  const files = (o.kinds || ["win", "deb", "appimage"]).map((k) => Object.assign({ for: k,
    url: "https://etiuda.dev/" + folder + "/" + app + "/" + version + "/" + NAMES[k], size: BYTES[k].length, sha256: sha(BYTES[k]) },
  (o.file || {})[k]));
  return JSON.stringify({ kind: "etiuda-update-note", format: 2, app, service, serial: o.serial || 5, version, released: "2026-03-01",
    page: o.page || (service === "live" ? PAGE : "https://etiuda.dev/"), files, sig: { alg: "ed25519", keyId: "stand-in", value: "ab".repeat(64) } }) + "\n";
}
let notes = 0;
const noteFile = (text) => put(path.join(SCRATCH, "notes", "note-" + (++notes) + ".json"), text);
/* The stand-in reader: what a real one answers, for the two fields a caller asks of it. */
function reader(body, want) {
  let n;
  try { n = JSON.parse(Buffer.from(body).toString("utf8")); } catch { return { why: "json" }; }
  if (n.app !== want.app) return { why: "app" };
  if (n.service !== want.service) return { why: "service" };
  return { note: n };
}

/* ---- the stand-in wrangler -------------------------------------------------------------------------------------------- */
const STANDIN = put(path.join(SCRATCH, "stand-ins", "wrangler.cjs"), [
  'const fs = require("node:fs"), crypto = require("node:crypto");',
  "const argv = process.argv.slice(2), at = process.env.STANDIN_STATE;",
  'const state = JSON.parse(fs.readFileSync(at, "utf8"));',
  'const config = argv[argv.indexOf("--config") + 1];',
  'const name = /^name\\s*=\\s*"([^"]+)"/m.exec(fs.readFileSync(config, "utf8"))[1];',
  'const stdin = argv[1] === "put" ? fs.readFileSync(0, "utf8") : "";',
  "const cf = process.env.CLOUDFLARE_API_TOKEN;",
  'state.calls.push({ argv, stdin, name, cf: cf ? crypto.createHash("sha256").update(cf).digest("hex") : null,',
  "  account: process.env.CLOUDFLARE_ACCOUNT_ID || null, metrics: process.env.WRANGLER_SEND_METRICS, pass: !!process.env.STUDIO_KEY_PASSPHRASE,",
  "  env: process.env.CLOUDFLARE_ENV || null });",
  'const save = () => fs.writeFileSync(at, JSON.stringify(state));',
  'const out = (code, so, se) => { save(); if (so) process.stdout.write(so); if (se) process.stderr.write(se); process.exit(code); };',
  "const worker = state.workers[name];",
  'if (!worker) out(1, "", "Worker \\"" + name + "\\" not found\\n");',
  'if (argv[1] === "list") out(0, JSON.stringify(Object.keys(worker).map((n) => ({ name: n, type: "secret_text" }))));',
  'if (state.refuse === argv[1]) out(1, "", "a refusal of the stand-in, token " + cf + "\\n");',
  'if (argv[1] === "put") { worker[argv[2]] = stdin.trimEnd(); fs.appendFileSync(process.env.STANDIN_LOG, "NOTE PUT " + name + " " + argv[2] + "\\n"); out(0, "ok\\n"); }',
  'if (argv[1] === "delete") { if (!(argv[2] in worker)) out(1, "", "no such secret\\n"); delete worker[argv[2]]; fs.appendFileSync(process.env.STANDIN_LOG, "NOTE DELETE " + name + " " + argv[2] + "\\n"); out(0, "ok\\n"); }',
  'out(1, "", "not a command of the stand-in\\n");', ""].join("\n"));

/* ---- the stand-in addresses ------------------------------------------------------------------------------------------- */
let W = null;
async function filesWorker() { return (await import(pathToFileURL(path.join(ROOT, "service", "files", "worker.mjs")).href)).default; }
const stored = () => ({
  async head(key) { return W.bucket.has(key) ? { size: W.bucket.get(key).length, httpEtag: '"' + sha(W.bucket.get(key)).slice(0, 32) + '"' } : null; },
  async get(key) {
    if (!W.bucket.has(key)) return null;
    const bytes = Buffer.from(W.bucket.get(key));
    if (W.mangle === key) bytes[bytes.length - 1] ^= 1;
    return { size: bytes.length, httpEtag: '"' + sha(bytes).slice(0, 32) + '"', body: new Blob([bytes]).stream() };
  },
});
const stateNow = () => JSON.parse(fs.readFileSync(W.state, "utf8"));

function signed(req, body) {
  const m = /^AWS4-HMAC-SHA256 Credential=([^/]+)\/(\d{8})\/auto\/s3\/aws4_request, SignedHeaders=([a-z0-9;-]+), Signature=([0-9a-f]{64})$/
    .exec(req.headers.authorization || "");
  if (!m || m[1] !== TOKEN_ID) return false;
  const [, , day, names, signature] = m, time = req.headers["x-amz-date"] || "";
  if (!time.startsWith(day) || req.headers["x-amz-content-sha256"] !== sha(body)) return false;
  const canonical = [req.method, req.url, "", names.split(";").map((n) => n + ":" + String(req.headers[n]).trim() + "\n").join(""), names,
    req.headers["x-amz-content-sha256"]].join("\n");
  const toSign = ["AWS4-HMAC-SHA256", time, day + "/auto/s3/aws4_request", sha(canonical)].join("\n");
  const key = hmac(hmac(hmac(hmac("AWS4" + sha(TOKEN), day), "auto"), "s3"), "aws4_request");
  return hmac(key, toSign).toString("hex") === signature && ["content-type", "host", "if-none-match"].every((n) => names.split(";").includes(n));
}

const server = http.createServer(async (req, res) => {
  const host = req.headers.host, url = req.url;
  const send = (status, body, headers) => { res.writeHead(status, headers || {}); res.end(body); };
  const got = [];
  for await (const d of req) got.push(d);
  const body = Buffer.concat(got);
  W.log(req.method + " " + host + url);
  if (host === "api.cloudflare.com") {
    const ok = req.headers.authorization === "Bearer " + TOKEN && url === "/client/v4/user/tokens/verify" && !W.tokenDead;
    return send(ok ? 200 : 401, JSON.stringify(ok ? { success: true, result: { id: TOKEN_ID, status: "active" } } : { success: false }));
  }
  /* The Test Service's bucket is kept in the EU and answers at that address alone; live's has no jurisdiction named yet. */
  if (host === ACCOUNT + (/^\/[^/]+\/files-staging\//.test(url) ? ".eu" : "") + ".r2.cloudflarestorage.com") {
    const key = url.slice(("/" + BUCKET + "/").length);
    if (req.method !== "PUT" || !url.startsWith("/" + BUCKET + "/") || !signed(req, body)) return send(403, "<Error><Code>SignatureDoesNotMatch</Code></Error>");
    if (W.putStatus) return send(W.putStatus, "<Error><Code>AccessDenied</Code></Error>");
    if (req.headers["if-none-match"] === "*" && W.bucket.has(key)) return send(412, "<Error><Code>PreconditionFailed</Code></Error>");
    if (req.headers["content-length"] !== String(body.length)) return send(400, "<Error><Code>IncompleteBody</Code></Error>");
    W.bucket.set(key, body);
    W.log("STORED " + key);
    return send(200);
  }
  if (host !== "etiuda.dev") return send(421);
  if (url.startsWith("/files/") || url.startsWith("/files-staging/")) {
    if (W.noRoute) return send(404, "the site's own page");
    const worker = await filesWorker();
    const answer = await worker.fetch(new Request("https://etiuda.dev" + url, { method: req.method }),
      { FILES: stored(), FILES_PREFIX: url.split("/")[1] + "/" });
    res.writeHead(answer.status, Object.fromEntries(answer.headers));
    return res.end(Buffer.from(await answer.arrayBuffer()));
  }
  const note = /^\/(licence|licence-staging)\/v1\/note\/(desk|studio)$/.exec(url);
  if (note) {
    if (W.noteStatus) return send(W.noteStatus);
    const worker = stateNow().workers[note[1] === "licence" ? "etiuda-licence" : "etiuda-licence-staging"] || {};
    const text = worker[note[2] === "desk" ? "NOTE_DESK" : "NOTE_STUDIO"];
    return text && !W.noteStuck ? send(200, text) : send(404, '{"ok":false}');
  }
  if (url.startsWith("/new/")) {
    if (W.atPage) W.atPage();
    return send(url === "/new/2.0.1/" ? W.page : 404, "page");
  }
  return send(404);
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const PORT = server.address().port;
const at = (url) => { const u = new URL(url); return "http://127.0.0.1:" + PORT + u.pathname + u.search; };

let worlds = 0;
function world(o = {}) {
  const dir = path.join(SCRATCH, "worlds", String(++worlds));
  const state = put(path.join(dir, "state.json"), JSON.stringify({ calls: [], refuse: o.refuse || null,
    workers: o.workers || { "etiuda-licence": {}, "etiuda-licence-staging": {} } }));
  const logAt = put(path.join(dir, "log.txt"), "");
  W = Object.assign({ state, logAt, bucket: new Map(), page: 200, output: [],
    log: (line) => fs.appendFileSync(logAt, line + "\n"),
  }, o);
  /* Each world reads its own record, so it can still be asked once a later one stands. */
  const lines = () => fs.readFileSync(logAt, "utf8").split("\n").filter(Boolean);
  const read = () => JSON.parse(fs.readFileSync(state, "utf8"));
  Object.assign(W, {
    lines,
    calls: () => read().calls,
    puts: () => lines().filter((l) => l.startsWith("PUT ")).length,
    wrote: () => lines().filter((l) => l.startsWith("PUT ") || l.startsWith("NOTE ")),
    served: (name = "etiuda-licence", secret = "NOTE_DESK") => read().workers[name][secret],
  });
  return W;
}

const RING = { "cf/release": TOKEN };
function argsFor(o = {}) {
  const service = o.service || "live", kinds = o.kinds || ["win", "deb", "appimage"];
  const a = ["--app", o.app || "desk", "--service", service, "--cf-keyring", "cf/release", "--cf-account", ACCOUNT,
    "--wrangler", STANDIN, "--files-config", o.filesConfig || FILES_TOML, "--config", o.config || (service === "live" ? LIVE_TOML : STAGING_TOML)];
  if (!o.withdraw) {
    a.push("--note", o.note || noteFile(noteOf({ service, app: o.app })));
    for (const k of kinds) a.push("--" + k, (o.local || {})[k] || LOCAL[k]);
  } else a.push("--withdraw");
  if (service === "live" && o.confirm !== null) a.push("--confirm", o.confirm || (o.withdraw ? "withdraw-desk" : "desk-2.0.1"));
  return a.concat(o.more || []);
}
async function run(args, o = {}) {
  const { release } = await import(pathToFileURL(TOOL).href);
  const out = [], err = [], reads = [];
  Object.assign(process.env, { STANDIN_STATE: W.state, STANDIN_LOG: W.logAt, STUDIO_KEY_PASSPHRASE: PASSPHRASE });
  const ring = o.ring || RING;
  /* A leg that hands noteRoot runs the pinned reader itself, under that key. */
  const read = o.noteRoot ? { noteRoot: o.noteRoot } : { readNote: reader };
  const code = await release(args, Object.assign(read, { at, out: (l) => out.push(l), err: (l) => err.push(l), sleep: async () => {},
    keyringReader: (s, u) => { reads.push(s + "/" + u); return { status: 0, stdout: ring[s + "/" + u] || "" }; } }));
  const said = { code, out: out.join("\n"), err: err.join("\n"), errors: err.length, reads };
  W.output.push(said.out, said.err);
  if (code !== 0) process.stdout.write("  -- " + said.err.slice(0, 400) + "\n");
  return said;
}
const stopped = (r, why) => r.code === 2 && r.errors === 1 && !r.err.includes("\n") && r.err.startsWith("release  stopped: ") && /Stands: /.test(r.err)
  && (!why || why.test(r.err));
const keyOf = (k, folder = "files") => folder + "/desk/2.0.1/" + NAMES[k];
const all = [];

leg("ru1", async () => {
  const { signV4 } = await import(pathToFileURL(TOOL).href);
  const headers = signV4({ method: "GET", url: "https://examplebucket.s3.amazonaws.com/test.txt", headers: { range: "bytes=0-9" },
    payloadHash: sha(""), keyId: "AKIAIOSFODNN7EXAMPLE", secret: "wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY", region: "us-east-1",
    date: new Date(Date.UTC(2013, 4, 24)) });
  check(headers.authorization === "AWS4-HMAC-SHA256 Credential=AKIAIOSFODNN7EXAMPLE/20130524/us-east-1/s3/aws4_request,"
    + " SignedHeaders=host;range;x-amz-content-sha256;x-amz-date, Signature=f0e8bdb87c964420e857bd35b5d6ed310bd44f0170aba48dd91039c6036bdb41",
    "ru1 the signature over AWS's published S3 example is the one AWS publishes: " + String(headers.authorization).slice(-64));
});

leg("ru2", async () => {
  const w = world(), text = noteOf();
  const r = await run(argsFor({ note: noteFile(text) }));
  const sent = ["win", "deb", "appimage"].every((k) => w.bucket.has(keyOf(k)) && w.bucket.get(keyOf(k)).equals(BYTES[k]));
  const lines = w.lines();
  const readBack = ["win", "deb", "appimage"].every((k) => lines.lastIndexOf("GET etiuda.dev/" + keyOf(k)) > lines.indexOf("STORED " + keyOf(k)));
  const put1 = w.calls().filter((c) => c.argv[1] === "put");
  check(r.code === 0 && sent && w.bucket.size === 3 && readBack && put1.length === 1
    && put1[0].argv.join(" ") === "secret put NOTE_DESK --config " + LIVE_TOML && w.served() === text.trimEnd() && put1[0].stdin === text.trimEnd()
    && lines.lastIndexOf("GET etiuda.dev/licence/v1/note/desk") > lines.indexOf("NOTE PUT etiuda-licence NOTE_DESK"),
    "ru2 a live release sends the three files, reads each back over the public address, puts the note as NOTE_DESK on wrangler's stdin and reads it"
    + " back from the note's address byte for byte (exit " + r.code + ", " + w.bucket.size + " stored, " + put1.length + " put)");
});

leg("ru3", async () => {
  const w = world();
  const r = await run(argsFor());
  const lines = w.lines(), put = lines.findIndex((l) => l.startsWith("NOTE PUT "));
  const before = ["win", "deb", "appimage"].map((k) => lines.indexOf("STORED " + keyOf(k)) >= 0 && lines.lastIndexOf("GET etiuda.dev/" + keyOf(k)) < put)
    .every(Boolean) && lines.indexOf("GET etiuda.dev/new/2.0.1/") >= 0 && lines.indexOf("GET etiuda.dev/new/2.0.1/") < put;
  const w2 = world({ page: 404 });
  const bad = await run(argsFor());
  check(r.code === 0 && put >= 0 && before && stopped(bad, /the release page .* answers 404/) && w2.bucket.size === 3 && !w2.served()
    && !w2.calls().some((c) => c.argv[1] === "put") && /the note was not touched/.test(bad.err),
    "ru3 the note goes last, after every file's read back and the release page; a page that answers 404 leaves the files and no note (exit "
    + r.code + ", " + bad.code + ")");
});

leg("ru4", async () => {
  const w = world(), args = argsFor();
  const first = await run(args);
  const puts = w.puts(), notePuts = w.calls().filter((c) => c.argv[1] === "put").length;
  const again = await run(args);
  check(first.code === 0 && again.code === 0 && puts === 3 && w.puts() === 3 && notePuts === 1 && w.calls().filter((c) => c.argv[1] === "put").length === 1
    && /already/.test(again.out),
    "ru4 run again it sends no file and puts no note a second time (exit " + again.code + ", " + w.puts() + " uploads in both runs)");
});

leg("ru5", async () => {
  const w = world();
  w.bucket.set(keyOf("appimage"), Buffer.from("other bytes under the same name"));
  const r = await run(argsFor());
  check(stopped(r, /other bytes/) && r.err.includes(NAMES.appimage) && w.puts() === 0 && w.bucket.size === 1 && !w.served(),
    "ru5 a file already there with other bytes stops it before any file is sent, and names it (exit " + r.code + ", " + w.puts() + " uploads)");
});

leg("ru6", async () => {
  const w = world({ mangle: keyOf("deb") });
  const r = await run(argsFor());
  check(stopped(r, /read back/) && r.err.includes(NAMES.deb) && !w.served() && !w.calls().some((c) => c.argv[1] === "put")
    && /the note was not touched/.test(r.err) && r.err.includes("not verified: " + NAMES.deb),
    "ru6 a file that reads back other than it was signed stops it and no note is put (exit " + r.code + ")");
});

leg("ru7", async () => {
  const short = put(path.join(SCRATCH, "short", NAMES.win), BYTES.win.subarray(1));
  const other = Buffer.from(BYTES.win); other[0] ^= 1;
  const swapped = put(path.join(SCRATCH, "swapped", NAMES.win), other);
  const rows = [
    ["a shorter file", argsFor({ local: { win: short } }), /bytes, and the note says/],
    ["other bytes", argsFor({ local: { win: swapped } }), /sha256/],
    ["a kind missing", argsFor({ kinds: ["win", "deb"] }), /--appimage/],
    ["a kind the note does not list", argsFor({ note: noteFile(noteOf({ kinds: ["win", "deb"] })) }), /--appimage/],
    ["no such file", argsFor({ local: { win: path.join(SCRATCH, "nowhere.exe") } }), /no file at/],
  ];
  const got = [];
  for (const [name, args, why] of rows) {
    const w = world();
    const r = await run(args);
    if (!(stopped(r, why) && w.wrote().length === 0 && w.bucket.size === 0)) got.push(name);
  }
  check(got.length === 0, "ru7 files that are not the note's stop it with nothing written" + (got.length ? ", not: " + got.join(", ") : " (" + rows.length + " cases)"));
});

leg("ru8", async () => {
  const inStaging = { win: { url: "https://etiuda.dev/files-staging/desk/2.0.1/" + NAMES.win } };
  const inLive = { win: { url: "https://etiuda.dev/files/desk/2.0.1/" + NAMES.win } };
  const rows = [
    ["a test note given as live", argsFor({ note: noteFile(noteOf({ service: "test" })) }), /note is refused: service/],
    ["a studio note given as desk", argsFor({ note: noteFile(noteOf({ app: "studio" })) }), /note is refused: app/],
    ["a live note naming a staging file", argsFor({ note: noteFile(noteOf({ file: inStaging })) }), /not under files\/desk\/2\.0\.1\//],
    ["a test note naming a live file", argsFor({ service: "test", note: noteFile(noteOf({ service: "test", file: inLive })) }), /not under files-staging\/desk\/2\.0\.1\//],
    ["a file address elsewhere", argsFor({ note: noteFile(noteOf({ file: { win: { url: "https://etiuda.dev/files/desk/2.0.1/../../x.exe" } } })) }), /not under/],
    ["live with the staging configuration", argsFor({ config: STAGING_TOML }), /licence-staging/],
    ["test with the live configuration", argsFor({ service: "test", config: LIVE_TOML }), /\/licence\/v1\//],
  ];
  const got = [];
  for (const [name, args, why] of rows) {
    const w = world();
    const r = await run(args);
    if (!(stopped(r, why) && w.wrote().length === 0 && w.bucket.size === 0)) got.push(name + " (" + r.code + ")");
  }
  check(got.length === 0, "ru8 the wall between staging and live: a refused note, a file address in the other folder and a configuration of the other"
    + " service each stop it with nothing written" + (got.length ? ", not: " + got.join(", ") : " (" + rows.length + " cases)"));
});

leg("ru9", async () => {
  const w = world({ page: 500 }), text = noteOf({ service: "test", version: "2.0.1" });
  const r = await run(argsFor({ service: "test", note: noteFile(text) }));
  check(r.code === 0 && ["win", "deb", "appimage"].every((k) => w.bucket.has(keyOf(k, "files-staging"))) && w.bucket.size === 3
    && w.served("etiuda-licence-staging") === text.trimEnd() && !w.served("etiuda-licence")
    && w.lines().includes("GET etiuda.dev/licence-staging/v1/note/desk") && !w.lines().some((l) => /etiuda\.dev\/(new\/|files\/|licence\/)/.test(l) || l === "GET etiuda.dev/"),
    "ru9 a test release goes to files-staging/ and the staging Worker's note, asks no page and touches nothing live (exit " + r.code + ")");
});

leg("ru10", async () => {
  const got = [];
  for (const [name, o, say] of [["no word", { confirm: null }, /--confirm desk-2\.0\.1/], ["another word", { confirm: "desk-2.0.0" }, /--confirm desk-2\.0\.1/],
    ["withdraw, no word", { withdraw: true, confirm: null }, /--confirm withdraw-desk/], ["withdraw, the release's word", { withdraw: true, confirm: "desk-2.0.1" }, /--confirm withdraw-desk/]]) {
    const w = world({ workers: { "etiuda-licence": { NOTE_DESK: "{}" }, "etiuda-licence-staging": {} } });
    const r = await run(argsFor(o));
    if (!(stopped(r, say) && w.wrote().length === 0 && w.bucket.size === 0 && w.served() === "{}")) got.push(name);
  }
  const w = world({ workers: { "etiuda-licence": {}, "etiuda-licence-staging": { NOTE_DESK: "{}" } } });
  const test = await run(argsFor({ service: "test", withdraw: true }));
  check(got.length === 0 && test.code === 0 && !w.served("etiuda-licence-staging"),
    "ru10 a live release and a live withdrawal do nothing without their word, and say which; a test one needs none" + (got.length ? ", not: " + got.join(", ") : ""));
});

leg("ru11", async () => {
  const w = world();
  w.bucket.set(keyOf("deb"), BYTES.deb);
  const r = await run(argsFor({ confirm: null, more: ["--dry-run"] }));
  const wrote = w.wrote().length, calls = w.calls().map((c) => c.argv[1]);
  const w2 = world({ workers: { "etiuda-licence": { NOTE_DESK: "{}" }, "etiuda-licence-staging": {} } });
  const back = await run(argsFor({ withdraw: true, confirm: null, more: ["--dry-run"] }));
  check(r.code === 0 && wrote === 0 && calls.every((c) => c === "list") && r.out.includes("would send " + NAMES.win) && r.out.includes("would put NOTE_DESK")
    && r.out.includes(NAMES.deb + " is already there") && back.code === 0 && w2.wrote().length === 0 && w2.served() === "{}" && /would delete NOTE_DESK/.test(back.out),
    "ru11 --dry-run reads everything, says what it would send, put or delete, and writes nothing (exit " + r.code + " " + back.code + ", " + wrote + " writes)");
});

leg("ru12", async () => {
  const w = world();
  await run(argsFor());
  const r = await run(argsFor({ withdraw: true }));
  const gone = !w.served(), kept = w.bucket.size === 3;
  const del = w.calls().filter((c) => c.argv[1] === "delete");
  const again = await run(argsFor({ withdraw: true }));
  const refused = await run(argsFor({ withdraw: true, more: ["--win", LOCAL.win] }));
  check(r.code === 0 && gone && kept && del.length === 1 && del[0].argv.join(" ") === "secret delete NOTE_DESK --config " + LIVE_TOML
    && again.code === 0 && /no note/.test(again.out) && w.calls().filter((c) => c.argv[1] === "delete").length === 1
    && stopped(refused, /--win/) && w.bucket.size === 3,
    "ru12 --withdraw deletes NOTE_DESK alone and reads the note's address as 404, the files stay; with none there it says so (exit "
    + r.code + " " + again.code + " " + refused.code + ")");
});

leg("ru13", async () => {
  const got = [];
  for (const serial of [5, 6]) {
    const served = noteOf({ serial, version: "2.0.0" }).trimEnd();
    const w = world({ workers: { "etiuda-licence": { NOTE_DESK: served }, "etiuda-licence-staging": {} } });
    const r = await run(argsFor());
    if (!(stopped(r, /serial/) && w.wrote().length === 0 && w.served() === served)) got.push("served " + serial + " (" + r.code + ")");
  }
  const w = world({ workers: { "etiuda-licence": { NOTE_DESK: noteOf({ serial: 4, version: "2.0.0" }).trimEnd() }, "etiuda-licence-staging": {} } });
  const lower = await run(argsFor());
  check(got.length === 0 && lower.code === 0 && JSON.parse(w.served()).serial === 5,
    "ru13 a served note of the same serial or a higher one stops it before anything is sent, and a lower one is replaced" + (got.length ? ", not: " + got.join(", ") : ""));
});

leg("ru14", async () => {
  const unnamed = put(path.join(SCRATCH, "unnamed.toml"), fs.readFileSync(path.join(ROOT, "service", "files", "wrangler.toml"), "utf8"));
  const rows = [
    ["a Worker not deployed", { workers: { "etiuda-licence-staging": {} } }, argsFor(), {}, /wrangler .*not found/],
    ["an unnamed bucket", {}, argsFor({ filesConfig: unnamed }), {}, /names no bucket/],
    ["a token not confirmed", { tokenDead: true }, argsFor(), {}, /token/],
    ["no token in the keyring", {}, argsFor(), { ring: {} }, /empty or missing/],
    ["the note's address unavailable", { noteStatus: 503 }, argsFor(), {}, /answers 503/],
  ];
  const got = [];
  for (const [name, o, args, ro, why] of rows) {
    const w = world(o);
    const r = await run(args, ro);
    if (!(stopped(r, why) && w.wrote().length === 0 && w.bucket.size === 0)) got.push(name);
  }
  check(got.length === 0, "ru14 a Worker not deployed, an unnamed bucket, a token not confirmed or missing and a note's address that fails stop it"
    + " with nothing written" + (got.length ? ", not: " + got.join(", ") : ""));
});

leg("ru15", async () => {
  const denied = world({ putStatus: 403 });
  const a = await run(argsFor());
  const hidden = world({ noRoute: true });
  hidden.bucket.set(keyOf("win"), Buffer.from("put by hand"));
  const b = await run(argsFor());
  const unrouted = world({ noRoute: true });
  const c = await run(argsFor());
  const refused = world({ refuse: "put" });
  const d = await run(argsFor());
  const stuck = world({ noteStuck: true });
  const e = await run(argsFor());
  const undeleted = world({ refuse: "delete", workers: { "etiuda-licence": { NOTE_DESK: "{}" }, "etiuda-licence-staging": {} } });
  const g = await run(argsFor({ withdraw: true }));
  check(stopped(a, /403 AccessDenied/) && denied.bucket.size === 0 && !denied.served()
    && stopped(b, /412|already/) && hidden.bucket.get(keyOf("win")).toString() === "put by hand" && !hidden.served()
    && stopped(c, /read back/) && unrouted.bucket.size === 1 && !unrouted.served() && c.err.includes("not verified: " + NAMES.win)
    && stopped(d, /did not put NOTE_DESK/) && !refused.served() && d.err.includes("verified: " + NAMES.win) && /the note may have been put/.test(d.err)
    && stopped(g, /did not delete NOTE_DESK/) && /may have been deleted/.test(g.err) && undeleted.served() === "{}"
    && stopped(e, /note/) && /the note was put/.test(e.err) && e.err.includes(NAMES.appimage),
    "ru15 an upload refused, a key already taken, a public address that does not serve, a put or a delete wrangler refuses and a note never served"
    + " each stop it in one line that says what stands, which after a call to wrangler is that the note may have changed (exit "
    + [a, b, c, d, e, g].map((x) => x.code).join(" ") + ")");
});

leg("ru16", async () => {
  const w = world();
  process.env.CLOUDFLARE_ENV = "live";
  const ok = await run(argsFor());
  const calls = w.calls();
  const w2 = world({ refuse: "put" });
  const bad = await run(argsFor());
  const texts = [ok.out, ok.err, bad.out, bad.err, JSON.stringify(calls.map((c) => [c.argv, c.stdin])), w.lines().join("\n"), w2.lines().join("\n")];
  const secrets = [TOKEN, sha(TOKEN), TOKEN.slice(-24), PASSPHRASE];
  delete process.env.CLOUDFLARE_ENV;
  check(ok.code === 0 && bad.code === 2 && calls.length >= 2 && calls.every((c) => c.cf === sha(TOKEN) && c.account === ACCOUNT && c.metrics === "false" && !c.pass && c.env === null)
    && texts.every((t) => secrets.every((s) => !t.includes(s))) && ok.reads.join() === "cf/release" && bad.err.includes("<token>"),
    "ru16 each wrangler run has the keyring's token and account in its environment alone, with metrics off, no passphrase and no CLOUDFLARE_ENV; no output, argument"
    + " or address holds the token, a refusal of wrangler's that echoes it included (" + calls.length + " runs)");
});

leg("ru17", async () => {
  const base = argsFor();
  const without = (flag) => { const i = base.indexOf(flag); return base.slice(0, i).concat(base.slice(i + 2)); };
  const rows = [base.concat("--dryrun"), base.concat("extra"), base.concat("--dry-run", "yes"), base.concat("--service", "test"),
    without("--cf-keyring"), without("--cf-account"), without("--app"), without("--note"), without("--service").concat("--service", "prod")];
  const got = [];
  for (const args of rows) {
    const w = world();
    const r = await run(args);
    if (!(stopped(r) && w.lines().length === 0 && w.calls().length === 0 && r.reads.length === 0)) got.push(args.slice(-2).join(" "));
  }
  const cli = spawnSync(process.execPath, [TOOL], { cwd: SCRATCH, encoding: "utf8", windowsHide: true });
  const head = fs.readFileSync(TOOL, "utf8").split("*/")[0];
  check(got.length === 0 && cli.status === 2 && /usage: node tools\/release-update\.mjs/.test(cli.stderr) && head.includes("node tools/release-update.mjs --app"),
    "ru17 an unknown, doubled, valued or missing option stops it with nothing asked and no keyring read, and the command line says its usage"
    + (got.length ? ", not: " + got.join(" | ") : " (" + rows.length + " cases)"));
});

leg("ru18", async () => {
  const dir = path.join(SCRATCH, "signed"), env = Object.assign({}, process.env, { STUDIO_KEY_PASSPHRASE: "a stand-in passphrase for leg ru18" });
  fs.mkdirSync(dir, { recursive: true });
  const sign = (args) => spawnSync(process.execPath, [path.join(ROOT, "tools", "sign.mjs")].concat(args), { cwd: ROOT, env, encoding: "utf8", timeout: 60000, windowsHide: true });
  const key = path.join(dir, "root.json");
  const made = sign(["make", "--out", key, "--key-id", "etiuda-root"]);
  const noteRoot = made.status === 0 ? JSON.parse(fs.readFileSync(key, "utf8")).public : "";
  const signed = (serial, version, service = "live") => {
    const out = path.join(dir, service + "-" + serial + ".json");
    const r = sign(["note", "--root", key, "--app", "desk", "--service", service, "--serial", String(serial), "--version", version, "--released", "2026-03-01",
      "--page", service === "live" ? PAGE : "https://etiuda.dev/", "--win", LOCAL.win, "--deb", LOCAL.deb, "--appimage", LOCAL.appimage, "--out", out]);
    if (r.status !== 0) throw new Error("sign.mjs: " + r.stderr);
    return out;
  };
  const trimmed = (at) => fs.readFileSync(at, "utf8").trimEnd();
  const ours = signed(5, "2.0.1"), older = trimmed(signed(4, "2.0.2")), newer = trimmed(signed(6, "2.0.1"));
  const served = (note) => ({ "etiuda-licence": { NOTE_DESK: note }, "etiuda-licence-staging": {} });
  const puts = (w) => w.calls().filter((c) => c.argv[1] === "put").length;
  const off = [];

  const w = world();
  const good = await run(argsFor({ note: ours }), { noteRoot });
  if (!(good.code === 0 && w.served() === trimmed(ours) && puts(w) === 1)) off.push("the release (" + good.code + ")");

  /* The stand-in wrangler puts under the configuration's own name, so a name let through is a put to that Worker. */
  const misnamed = put(path.join(dir, "misnamed.toml"), 'name = "etiuda-licence"\nmain = "worker.mjs"\n[vars]\nAPI_PREFIX = "/licence-staging/v1/"\n');
  const w1 = world();
  const a = await run(argsFor({ service: "test", note: signed(5, "2.0.1", "test"), config: misnamed }), { noteRoot });
  if (!(stopped(a, /names the Worker etiuda-licence/) && w1.wrote().length === 0 && puts(w1) === 0)) off.push("a test run naming the live Worker (" + a.code + ")");

  const w2 = world({ workers: served(older) });
  const b = await run(argsFor({ note: ours }), { noteRoot });
  if (!(stopped(b, /serial 4 and version 2\.0\.2/) && w2.wrote().length === 0 && w2.served() === older)) off.push("a served note of a higher version (" + b.code + ")");

  const w3 = world();
  w3.atPage = () => { const state = stateNow(); state.workers["etiuda-licence"].NOTE_DESK = newer; fs.writeFileSync(w3.state, JSON.stringify(state)); };
  const c = await run(argsFor({ note: ours }), { noteRoot });
  if (!(stopped(c, /serial 6/) && w3.served() === newer && puts(w3) === 0 && w3.bucket.size === 3 && /the note was not touched/.test(c.err)))
    off.push("a note that came while the files went (" + c.code + ")");

  check(off.length === 0, "ru18 a note sign.mjs signed under a throwaway key, judged by the pinned reader, goes out byte for byte; a configuration naming"
    + " the other Worker, a served note the programs keep over it and one that came while the files went each stop it with no put"
    + (off.length ? ", not: " + off.join(", ") : ""));
});

leg("ru19", async () => {
  const dir = path.join(SCRATCH, "stand-in"), env = Object.assign({}, process.env, { STUDIO_KEY_PASSPHRASE: "a stand-in passphrase for leg ru19" });
  fs.mkdirSync(dir, { recursive: true });
  const sign = (args) => spawnSync(process.execPath, [path.join(ROOT, "tools", "sign.mjs")].concat(args), { cwd: ROOT, env, encoding: "utf8", timeout: 60000, windowsHide: true });
  const keyMade = (name) => {
    const file = path.join(dir, name + ".json");
    const r = sign(["make", "--out", file, "--key-id", "etiuda-root"]);
    if (r.status !== 0) throw new Error("sign.mjs: " + r.stderr);
    return { file, pub: JSON.parse(fs.readFileSync(file, "utf8")).public };
  };
  const vendor = keyMade("vendor"), stand = keyMade("stand");
  const signed = (by, service) => {
    const out = path.join(dir, service + ".json");
    const r = sign(["note", "--root", by.file, "--app", "desk", "--service", service, "--serial", "5", "--version", "2.0.1", "--released", "2026-03-01",
      "--page", service === "live" ? PAGE : "https://etiuda.dev/", "--win", LOCAL.win, "--deb", LOCAL.deb, "--appimage", LOCAL.appimage, "--out", out]);
    if (r.status !== 0) throw new Error("sign.mjs: " + r.stderr);
    return out;
  };
  const test = signed(stand, "test"), live = signed(vendor, "live");
  const w = world();
  const without = await run(argsFor({ service: "test", note: test }), { noteRoot: vendor.pub });
  const w2 = world();
  const given = await run(argsFor({ service: "test", note: test, more: ["--root", stand.pub] }), { noteRoot: vendor.pub });
  const w3 = world();
  const other = await run(argsFor({ note: live, more: ["--root", stand.pub] }), { noteRoot: vendor.pub });
  check(stopped(without, /refused: signature/) && w.wrote().length === 0 && given.code === 0 && w2.served("etiuda-licence-staging") === fs.readFileSync(test, "utf8").trimEnd()
    && stopped(other, /--root goes with --service test alone/) && w3.wrote().length === 0 && w3.lines().length === 0 && other.reads.length === 0,
    "ru19 a test note under a stand-in key goes out with --root alone, and --root with the live service is refused before anything is asked (exit "
    + [without, given, other].map((x) => x.code).join(" ") + ")");
});

for (const [id, fn] of LEGS) {
  if (ONLY && id !== ONLY) continue;
  ran++;
  try { await fn(); } catch (e) { check(false, id + " threw: " + String((e && e.stack) || e).split("\n").slice(0, 3).join(" ")); }
}
server.closeAllConnections();
await new Promise((r) => server.close(r));

const TOOL_REL = "tools/release-update.mjs";
const PLANTS = [
  { mark: "rel-root", leg: "ru19", rel: TOOL_REL, line: "  void 0;" },
  { mark: "rel-wall", leg: "ru8", rel: TOOL_REL, line: '    const folder = String(f.url).split("/")[3] + "/";' },
  { mark: "rel-readback", leg: "ru6", rel: TOOL_REL, line: "      void back;" },
  { mark: "rel-order", leg: "ru3", rel: TOOL_REL, line: "  for (const step of [putNote, sendFiles, askPage]) await step();" },
  { mark: "rel-name", leg: "ru18", rel: TOOL_REL, line: "  void worker;" },
  { mark: "rel-keep", leg: "ru18", rel: TOOL_REL, line: '    if (kept && kept.serial >= note.serial) stop("the service serves a note of serial " + kept.serial);' },
  { mark: "rel-again", leg: "ru18", rel: TOOL_REL, line: "    const noteThere = standsAt(before);" },
];
if (!ONLY) copyPlants({ root: ROOT, self: SELF, label: "release-update", onlyVar: "RELEASE_UPDATE_ONLY", check, skip, plants: PLANTS });
dropScratch(SCRATCH, "release-update");
const EXPECTED = ONLY ? ran : LEGS.length + PLANTS.length + 1;
check(checks + skipped === EXPECTED && ran === (ONLY ? 1 : LEGS.length),
  "ru0 every leg ran: " + (checks + skipped) + " of " + EXPECTED + (skipped ? ", " + skipped + " skipped" : ""));
process.stdout.write("#counts checks=" + checks + " skipped=" + skipped + " failed=" + fails + " expected=" + (EXPECTED + 1) + "\n");
process.exitCode = fails ? 1 : 0;
