/* THE FILES' WORKER (service/files/worker.mjs): the private bucket of release files, served read only at etiuda.dev/files/* and,
 * for a Test Service build, at etiuda.dev/files-staging/*.
 *
 *     node tests/files-worker.mjs
 *
 * The Worker is handed a stand-in bucket that answers as R2 does (head, get with an offset, a throw past the end) and keeps every
 * call, so what was read is seen as well as what was answered. tests/files-workerd.mjs runs the same Worker in workerd.
 *
 *   fw1  a file of the live folder is served whole, with its length and the headers a download needs
 *   fw2  the staging folder is served the same way, a -test.N version included
 *   fw3  the wall: a live deployment never reads the staging folder, a staging one never the live folder
 *   fw4  anything but the one path shape, over https, by GET or HEAD, is a bare 404 that reads nothing
 *   fw5  "bytes=N-" answers 206 with the rest of the file, its Content-Range and its length
 *   fw6  from the end or past it answers 416 with the size
 *   fw7  any other Range answers the whole file; an If-Range that is not the file's tag does too
 *   fw8  HEAD answers the headers and the length with no body, and reads no body from the bucket
 *   fw9  a file that is not there is a bare 404, asked whole, in part or by HEAD
 *   fw10 a bucket that fails is a bare 503, and a deployment with no folder named answers 404
 *   fw11 nothing is written to the console and nothing is redirected
 *   fw12 wrangler.toml: two environments on their own routes and folders, nothing logged, staging's bucket in the EU, and live's left unnamed in a form
 *        wrangler refuses
 *
 * A plant in a scratch copy proves the wall (ETIUDA_PLANTS=off skips it). Node only. It does not launch the program.
 */
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { copyPlants } from "./plant-copy.mjs";

const SELF = fileURLToPath(import.meta.url);
const ROOT = path.resolve(path.dirname(SELF), "..");
const ONLY = process.env.FILES_WORKER_ONLY || "";

let checks = 0, fails = 0, skipped = 0, ran = 0;
function check(cond, line) {
  checks++;
  if (!cond) fails++;
  process.stdout.write((cond ? "  ok   " : "  FAIL ") + line + "\n");
}
const skip = (line) => { skipped++; process.stdout.write("  NOT RUN " + line + "\n"); };
const LEGS = [];
const leg = (id, fn) => LEGS.push([id, fn]);

async function load() { return (await import(pathToFileURL(path.join(ROOT, "service", "files", "worker.mjs")).href)).default; }

function bucketOf(files, o = {}) {
  const calls = [];
  const meta = (bytes) => ({ size: bytes.length, httpEtag: '"' + crypto.createHash("md5").update(bytes).digest("hex") + '"' });
  const fail = () => { if (o.broken) throw new Error("internal error (10001)"); };
  return {
    calls,
    async head(key) { calls.push(["head", key]); fail(); return Object.prototype.hasOwnProperty.call(files, key) ? meta(files[key]) : null; },
    async get(key, opts) {
      calls.push(["get", key, opts && opts.range ? opts.range.offset : null]);
      fail();
      if (!Object.prototype.hasOwnProperty.call(files, key)) return null;
      const bytes = files[key];
      const from = opts && opts.range ? opts.range.offset : 0;
      if (from >= bytes.length && opts && opts.range) throw new Error("get: The requested range is not satisfiable (10039)");
      return Object.assign(meta(bytes), { body: new Blob([bytes.subarray(from)]).stream() });
    },
  };
}

const SETUP = crypto.randomBytes(5000), TRIAL = crypto.randomBytes(1234);
const FILES = {
  "files/desk/2.0.1/Etiuda-2.0.1-Setup.exe": SETUP,
  "files/studio/0.2.0/etiuda-studio_0.2.0_amd64.deb": SETUP,
  "files/studio/0.2.0/Etiuda-Studio-0.2.0-x86_64.AppImage": SETUP,
  "files-staging/desk/2.0.0-test.1/Etiuda-Test-Setup.exe": TRIAL,
  "files-staging/desk/2.0.1/Etiuda-2.0.1-Setup.exe": TRIAL,
};
const LIVE_PATH = "/files/desk/2.0.1/Etiuda-2.0.1-Setup.exe";
const STAGING_PATH = "/files-staging/desk/2.0.0-test.1/Etiuda-Test-Setup.exe";

async function ask(prefix, pathname, o = {}) {
  const worker = await load();
  const bucket = o.bucket || bucketOf(FILES);
  const env = { FILES: bucket };
  if (prefix !== null) env.FILES_PREFIX = prefix;
  const res = await worker.fetch(new Request((o.origin || "https://etiuda.dev") + pathname, { method: o.method || "GET", headers: o.headers || {} }), env);
  return { status: res.status, h: (n) => res.headers.get(n), body: Buffer.from(await res.arrayBuffer()), bucket };
}
const bare = (r, status = 404) => r.status === status && r.body.length === 0 && r.h("cache-control") === "no-store"
  && !r.h("content-disposition") && !r.h("location") && !r.h("etag");
const wholeOf = (r, bytes, name) => r.status === 200 && r.body.equals(bytes) && r.h("content-length") === String(bytes.length)
  && r.h("content-type") === "application/octet-stream" && r.h("x-content-type-options") === "nosniff"
  && r.h("content-disposition") === 'attachment; filename="' + name + '"'
  && r.h("cache-control") === "public, max-age=31536000, immutable, no-transform"
  && r.h("accept-ranges") === "bytes" && /^"[0-9a-f]+"$/.test(r.h("etag") || "") && !r.h("content-range");

leg("fw1", async () => {
  const a = await ask("files/", LIVE_PATH);
  const b = await ask("files/", "/files/studio/0.2.0/etiuda-studio_0.2.0_amd64.deb");
  const c = await ask("files/", "/files/studio/0.2.0/Etiuda-Studio-0.2.0-x86_64.AppImage");
  check(wholeOf(a, SETUP, "Etiuda-2.0.1-Setup.exe") && wholeOf(b, SETUP, "etiuda-studio_0.2.0_amd64.deb")
    && wholeOf(c, SETUP, "Etiuda-Studio-0.2.0-x86_64.AppImage")
    && a.bucket.calls.length === 1 && a.bucket.calls[0][1] === LIVE_PATH.slice(1),
    "fw1 the live folder serves a .exe, a .deb and an .AppImage whole: 200, the length, application/octet-stream, nosniff, attachment with the name,"
    + " immutable, ranges accepted, a tag (" + a.status + " " + b.status + " " + c.status + ")");
});

leg("fw2", async () => {
  const a = await ask("files-staging/", STAGING_PATH), b = await ask("files-staging/", "/files-staging/desk/2.0.1/Etiuda-2.0.1-Setup.exe");
  check(wholeOf(a, TRIAL, "Etiuda-Test-Setup.exe") && wholeOf(b, TRIAL, "Etiuda-2.0.1-Setup.exe"),
    "fw2 the staging folder serves a -test.N version and a plain one (" + a.status + " " + b.status + ")");
});

leg("fw3", async () => {
  const liveOnStaging = await ask("files-staging/", LIVE_PATH);
  const stagingOnLive = await ask("files/", STAGING_PATH);
  const sameName = await ask("files/", "/files-staging/desk/2.0.1/Etiuda-2.0.1-Setup.exe");
  const climbed = await ask("files-staging/", "/files-staging/../files/desk/2.0.1/Etiuda-2.0.1-Setup.exe");
  const all = [liveOnStaging, stagingOnLive, sameName, climbed];
  check(all.every((r) => bare(r) && r.bucket.calls.length === 0),
    "fw3 a staging deployment never reads files/ and a live one never files-staging/, by a path that climbs out too ("
    + all.map((r) => r.status + "/" + r.bucket.calls.length).join(" ") + ")");
});

leg("fw4", async () => {
  const paths = ["/", "/files", "/files/", "/files/desk", "/files/desk/", "/files/desk/2.0.1/", "/files/desk/2.0.1",
    "/files/other/2.0.1/Etiuda-2.0.1-Setup.exe", "/files/desk/2.0/Etiuda-2.0.1-Setup.exe", "/files/desk/02.0.1/Etiuda-2.0.1-Setup.exe",
    "/files/desk/2.0.0-test.1/Etiuda-Test-Setup.exe", "/files/desk/2.0.1/x/Etiuda-2.0.1-Setup.exe", "/files/desk/2.0.1/.hidden.exe",
    "/files/desk/2.0.1/Etiuda-2.0.1-Setup.zip", "/files/desk/2.0.1/Etiuda-2.0.1-Setup.EXE", "/files/desk/2.0.1/Etiuda%202.exe",
    "/files/desk/2.0.1%2FEtiuda-2.0.1-Setup.exe", "/files/desk/2.0.1/" + "a".repeat(121) + ".exe", "/Files/desk/2.0.1/Etiuda-2.0.1-Setup.exe",
    LIVE_PATH + "/", LIVE_PATH + "?v=1", LIVE_PATH + "?"];
  const got = [];
  for (const p of paths) {
    const r = await ask("files/", p);
    if (p === LIVE_PATH + "?") continue; /* an empty query is no query */
    if (!(bare(r) && r.bucket.calls.length === 0)) got.push(p + " " + r.status);
  }
  for (const m of ["POST", "PUT", "DELETE", "PATCH", "OPTIONS"]) {
    const r = await ask("files/", LIVE_PATH, { method: m });
    if (!(bare(r) && r.bucket.calls.length === 0)) got.push(m + " " + r.status);
  }
  const plain = await ask("files/", LIVE_PATH, { origin: "http://etiuda.dev" });
  if (!(bare(plain) && plain.bucket.calls.length === 0)) got.push("http " + plain.status);
  const testOnStaging = await ask("files-staging/", "/files-staging/desk/2.0.0-test.0/Etiuda-Test-Setup.exe");
  if (!(bare(testOnStaging) && testOnStaging.bucket.calls.length === 0)) got.push("-test.0 " + testOnStaging.status);
  check(got.length === 0, "fw4 every other path, a query, another method and plain http are a bare 404 that reads nothing"
    + (got.length ? ": " + got.join(", ") : " (" + (paths.length + 6) + " asked)"));
});

leg("fw5", async () => {
  const rows = [];
  for (const from of [0, 1, 4000, SETUP.length - 1]) {
    const r = await ask("files/", LIVE_PATH, { headers: { range: "bytes=" + from + "-" } });
    rows.push(r.status === 206 && r.body.equals(SETUP.subarray(from)) && r.h("content-length") === String(SETUP.length - from)
      && r.h("content-range") === "bytes " + from + "-" + (SETUP.length - 1) + "/" + SETUP.length
      && r.h("content-disposition") === 'attachment; filename="Etiuda-2.0.1-Setup.exe"'
      && r.h("content-type") === "application/octet-stream" && r.bucket.calls.some((c) => c[0] === "get" && c[2] === from));
  }
  check(rows.every(Boolean), "fw5 bytes=N- answers 206 with exactly the rest, its Content-Range and length, read from the bucket at N ("
    + rows.join(" ") + ")");
});

leg("fw6", async () => {
  const a = await ask("files/", LIVE_PATH, { headers: { range: "bytes=" + SETUP.length + "-" } });
  const b = await ask("files/", LIVE_PATH, { headers: { range: "bytes=999999999999-" } });
  check([a, b].every((r) => r.status === 416 && r.body.length === 0 && r.h("content-range") === "bytes */" + SETUP.length
    && r.h("cache-control") === "no-store" && !r.bucket.calls.some((c) => c[0] === "get")),
    "fw6 from the end and past it answer 416 with the size and read no body (" + a.status + " " + b.status + ")");
});

leg("fw7", async () => {
  const other = [];
  for (const range of ["bytes=0-99", "bytes=-100", "bytes=0-1,5-9", "bytes=5-4", "items=0-", "bytes=abc-", "bytes= 5-"]) {
    const r = await ask("files/", LIVE_PATH, { headers: { range } });
    other.push(wholeOf(r, SETUP, "Etiuda-2.0.1-Setup.exe"));
  }
  const tag = (await ask("files/", LIVE_PATH)).h("etag");
  const same = await ask("files/", LIVE_PATH, { headers: { range: "bytes=10-", "if-range": tag } });
  const stale = await ask("files/", LIVE_PATH, { headers: { range: "bytes=10-", "if-range": '"0000"' } });
  check(other.every(Boolean) && same.status === 206 && same.body.equals(SETUP.subarray(10)) && wholeOf(stale, SETUP, "Etiuda-2.0.1-Setup.exe"),
    "fw7 a Range of any other shape answers the whole file (" + other.filter(Boolean).length + " of " + other.length + "), an If-Range of the file's tag"
    + " resumes and another does not (" + same.status + " " + stale.status + ")");
});

leg("fw8", async () => {
  const a = await ask("files/", LIVE_PATH, { method: "HEAD" });
  const b = await ask("files/", LIVE_PATH, { method: "HEAD", headers: { range: "bytes=10-" } });
  check([a, b].every((r) => r.status === 200 && r.body.length === 0 && r.h("content-length") === String(SETUP.length)
    && r.h("accept-ranges") === "bytes" && !r.h("content-range") && r.bucket.calls.every((c) => c[0] === "head")),
    "fw8 HEAD answers 200 with the headers and the length, no body, and reads none from the bucket (" + a.status + " " + b.status + ")");
});

leg("fw9", async () => {
  const gone = "/files/desk/2.0.2/Etiuda-2.0.2-Setup.exe";
  const rows = [await ask("files/", gone), await ask("files/", gone, { method: "HEAD" }), await ask("files/", gone, { headers: { range: "bytes=5-" } })];
  check(rows.every((r) => bare(r) && r.bucket.calls.length === 1), "fw9 a file that is not there is a bare 404, whole, by HEAD and in part ("
    + rows.map((r) => r.status).join(" ") + ")");
});

leg("fw10", async () => {
  const broken = [await ask("files/", LIVE_PATH, { bucket: bucketOf(FILES, { broken: true }) }),
    await ask("files/", LIVE_PATH, { bucket: bucketOf(FILES, { broken: true }), headers: { range: "bytes=5-" } })];
  const unnamed = [await ask(null, LIVE_PATH), await ask("", LIVE_PATH), await ask("files", LIVE_PATH), await ask("toString", LIVE_PATH)];
  const worker = await load();
  const unbound = await worker.fetch(new Request("https://etiuda.dev" + LIVE_PATH), { FILES_PREFIX: "files/" });
  check(broken.every((r) => bare(r, 503)) && unnamed.every((r) => bare(r) && r.bucket.calls.length === 0) && unbound.status === 404,
    "fw10 a bucket that fails is a bare 503 (" + broken.map((r) => r.status).join(" ") + "); no folder named, or no bucket bound, is a 404 ("
    + unnamed.map((r) => r.status).join(" ") + " " + unbound.status + ")");
});

leg("fw11", async () => {
  const said = [], kept = {};
  for (const k of ["log", "info", "warn", "error", "debug", "trace"]) { kept[k] = console[k]; console[k] = (...a) => said.push(k + " " + a.join(" ")); }
  const seen = [];
  try {
    for (const [p, o] of [[LIVE_PATH, {}], [LIVE_PATH, { headers: { range: "bytes=1-" } }], ["/files/", {}], ["/files/desk", {}],
      [LIVE_PATH, { bucket: bucketOf(FILES, { broken: true }) }]]) seen.push((await ask("files/", p, o)).status);
  } finally { Object.assign(console, kept); }
  const text = fs.readFileSync(path.join(ROOT, "service", "files", "worker.mjs"), "utf8");
  check(said.length === 0 && seen.every((s) => s < 300 || s >= 400) && !/console\.|\.redirect\(|\.list\(|cf-connecting-ip|user-agent/i.test(text),
    "fw11 nothing is written to the console, no answer is a redirect, and the Worker never lists or reads who asks (" + seen.join(" ") + ")");
});

leg("fw12", async () => {
  const toml = fs.readFileSync(path.join(ROOT, "service", "files", "wrangler.toml"), "utf8");
  const lines = toml.split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith("#"));
  const tables = {};
  let at = "";
  for (const l of lines) {
    if (l.startsWith("[")) { at = l.replace(/^\[+|\]+$/g, ""); tables[at] = tables[at] || {}; continue; }
    const m = /^([A-Za-z_]+)\s*=\s*(.*)$/.exec(l);
    if (m) (tables[at] = tables[at] || {})[m[1]] = m[2];
  }
  const bad = [];
  const want = (cond, what) => { if (!cond) bad.push(what); };
  const top = tables[""] || {};
  want(top.main === '"worker.mjs"' && top.workers_dev === "false" && !top.routes, "the top level has a route or a workers.dev address");
  want((tables.observability || {}).enabled === "false", "observability is not off");
  want(!/account_id|_key\b|secret/i.test(lines.join("\n")), "an account id or a secret is written");
  for (const [env, prefix] of [["staging", "files-staging/"], ["live", "files/"]]) {
    const t = tables["env." + env] || {}, b = tables["env." + env + ".r2_buckets"] || {};
    want(t.routes === '[{ pattern = "etiuda.dev/' + prefix + '*", zone_name = "etiuda.dev" }]', env + "'s route");
    want(t.vars === '{ FILES_PREFIX = "' + prefix + '" }', env + "'s folder");
    const name = (/^"(.*)"$/.exec(b.bucket_name || "") || [])[1] || "";
    const named = env === "staging" ? name === "etiuda-files-staging" && b.jurisdiction === '"eu"' : name !== "" && !/^[a-z0-9][a-z0-9-]{1,61}[a-z0-9]$/.test(name);
    want(b.binding === '"FILES"' && named, env + "'s bucket: " + name);
  }
  const names = [top.name, (tables["env.staging"] || {}).name, (tables["env.live"] || {}).name];
  want(new Set(names).size === 3 && names.every(Boolean), "the three deployments share a name");
  check(bad.length === 0, "fw12 wrangler.toml: staging and live each on its own route and folder under a name of its own, no request log, no id or secret,"
    + " staging's bucket kept in the EU, and live's left as a blank wrangler refuses" + (bad.length ? ": " + bad.join("; ") : ""));
});

for (const [id, fn] of LEGS) {
  if (ONLY && id !== ONLY) continue;
  ran++;
  try { await fn(); } catch (e) { check(false, id + " threw: " + String((e && e.stack) || e).split("\n").slice(0, 2).join(" ")); }
}

const PLANTS = [
  { mark: "files-wall", leg: "fw3", rel: "service/files/worker.mjs",
    line: '  const folder = new URL(request.url).pathname.split("/")[1] + "/";' },
];
if (!ONLY) copyPlants({ root: ROOT, self: SELF, label: "files-worker", onlyVar: "FILES_WORKER_ONLY", check, skip, plants: PLANTS });
const EXPECTED = ONLY ? ran : LEGS.length + PLANTS.length + 1;
check(checks + skipped === EXPECTED && ran === (ONLY ? 1 : LEGS.length),
  "fw0 every leg ran: " + (checks + skipped) + " of " + EXPECTED + (skipped ? ", " + skipped + " skipped" : ""));
process.stdout.write("#counts checks=" + checks + " skipped=" + skipped + " failed=" + fails + " expected=" + (EXPECTED + 1) + "\n");
process.exitCode = fails ? 1 : 0;
