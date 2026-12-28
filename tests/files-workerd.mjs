/* THE FILES' WORKER IN CLOUDFLARE'S OWN RUNTIME: the length a download declares and the bytes a resume gets are the runtime's
 * doing as much as the Worker's (it sets content-length from the body it is handed), so a stand-in cannot show them.
 *
 *     node tests/files-workerd.mjs
 *
 * service/files/worker.mjs is run by wrangler dev --local, the pinned WRANGLER_VERSION, as the staging environment of the
 * committed wrangler.toml, with only the bucket's blank given a name, over a local R2 that `r2 object put --local` fills.
 * Local only: no Cloudflare account, token or remote.
 *
 *   wd1  a file is served whole: 200, its length declared, the very bytes, the download's headers
 *   wd2  "bytes=N-" answers 206 with the rest, its length declared and its Content-Range
 *   wd3  from the end it answers 416 with the size
 *   wd4  HEAD answers 200 with the length and no body
 *   wd5  a live file in the same bucket is not served by the staging deployment
 *
 * Exit 0 green, the count of failed checks otherwise, 78 where the leg could not run at all (no wrangler).
 */
import crypto from "node:crypto";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { spawn, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { wranglerArgv } from "../tools/wrangler.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SERVICE = path.join(ROOT, "service", "files");
const BUCKET = "files-workerd-leg";
const READY_MS = 120000;

let checks = 0, failed = 0;
function check(ok, line) { checks++; if (!ok) failed++; process.stdout.write((ok ? "  ok   " : "  FAIL ") + line + "\n"); }

function freePort() {
  return new Promise((resolve, reject) => {
    const s = http.createServer();
    s.once("error", reject);
    s.listen(0, "127.0.0.1", () => { const p = s.address().port; s.close(() => resolve(p)); });
  });
}
function ask(port, pathname, o = {}) {
  return new Promise((resolve, reject) => {
    const req = http.request({ host: "127.0.0.1", port, path: pathname, method: o.method || "GET", headers: o.headers || {}, agent: false }, (res) => {
      const got = [];
      res.on("data", (d) => got.push(d));
      res.on("end", () => resolve({ status: res.statusCode, h: res.headers, body: Buffer.concat(got) }));
      res.on("error", reject);
    });
    req.setTimeout(20000, () => req.destroy(new Error("no answer in 20 s")));
    req.on("error", reject);
    req.end();
  });
}
/* Stops wrangler and everything it started (workerd among them) by the PID this leg recorded, and waits for its exit. */
async function killTree(child) {
  if (!child || child.exitCode !== null || child.signalCode !== null) return;
  const gone = new Promise((r) => { child.once("exit", r); setTimeout(r, 10000); });
  if (process.platform === "win32") spawnSync("taskkill", ["/PID", String(child.pid), "/T", "/F"], { stdio: "ignore", windowsHide: true });
  else { try { process.kill(-child.pid, "SIGKILL"); } catch { try { child.kill("SIGKILL"); } catch { /* gone */ } } }
  await gone;
}

async function main() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "files-workerd-"));
  let child = null, log = "";
  try {
    const committed = fs.readFileSync(path.join(SERVICE, "wrangler.toml"), "utf8");
    const toml = committed.replace(/^bucket_name = ".*"$/gm, 'bucket_name = "' + BUCKET + '"')
      .replace(/^main = "worker\.mjs"$/m, () => "main = " + JSON.stringify(path.join(SERVICE, "worker.mjs").replace(/\\/g, "/")));
    const conf = ["--config", path.join(dir, "wrangler.toml"), "--persist-to", path.join(dir, "state")];
    fs.writeFileSync(path.join(dir, "wrangler.toml"), toml);
    const env = Object.assign({}, process.env, { WRANGLER_SEND_METRICS: "false", WRANGLER_LOG_PATH: path.join(dir, "logs"), NO_COLOR: "1" });
    for (const k of ["CLOUDFLARE_API_TOKEN", "CLOUDFLARE_API_KEY", "CLOUDFLARE_EMAIL", "CLOUDFLARE_ACCOUNT_ID"]) delete env[k];

    const bytes = crypto.randomBytes(3 * 1024 * 1024 + 7);
    const staged = "files-staging/desk/2.0.0-test.1/Etiuda-Test-Setup.exe", live = "files/desk/2.0.1/Etiuda-2.0.1-Setup.exe";
    const source = path.join(dir, "setup.bin");
    fs.writeFileSync(source, bytes);
    for (const key of [staged, live]) {
      const put = spawnSync(process.execPath, wranglerArgv(["r2", "object", "put", BUCKET + "/" + key, "--file", source, "--local"].concat(conf)),
        { cwd: dir, env, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], windowsHide: true, timeout: 300000 });
      if (put.status !== 0) {
        process.stdout.write("  FAIL nothing ran: wrangler r2 object put exited " + put.status + "\n"
          + String(put.stderr || put.stdout || put.error || "").split("\n").slice(-8).join("\n") + "\n#counts checks=0 failed=0\n");
        return 78;
      }
    }
    const port = await freePort(), inspector = await freePort();
    child = spawn(process.execPath, wranglerArgv(["dev", "--local", "--env", "staging", "--ip", "127.0.0.1", "--port", String(port),
      "--inspector-port", String(inspector), "--local-upstream", "files.localhost", "--upstream-protocol", "https",
      "--show-interactive-dev-session=false", "--log-level", "warn"].concat(conf)),
      { cwd: dir, env, stdio: ["ignore", "pipe", "pipe"], windowsHide: true, detached: process.platform !== "win32" });
    child.stdout.on("data", (d) => { log += d; });
    child.stderr.on("data", (d) => { log += d; });
    let ready = false;
    for (const until = Date.now() + READY_MS; !ready && Date.now() < until && child.exitCode === null;) {
      try { await ask(port, "/"); ready = true; } catch { await new Promise((r) => setTimeout(r, 250)); }
    }
    if (!ready) {
      process.stdout.write("  FAIL nothing ran: wrangler dev did not answer within " + READY_MS + " ms\n" + log.split("\n").slice(-10).join("\n")
        + "\n#counts checks=0 failed=0\n");
      return 78;
    }

    const at = "/" + staged, size = bytes.length, from = 1048577;
    const whole = await ask(port, at, { headers: { "accept-encoding": "gzip, br" } });
    check(whole.status === 200 && whole.body.equals(bytes) && whole.h["content-length"] === String(size) && !whole.h["content-encoding"]
      && whole.h["content-type"] === "application/octet-stream" && whole.h["content-disposition"] === 'attachment; filename="Etiuda-Test-Setup.exe"'
      && whole.h["accept-ranges"] === "bytes" && !!whole.h.etag,
      "wd1 the file is served whole: " + whole.status + ", content-length " + whole.h["content-length"] + " of " + size + ", " + whole.body.length + " bytes");
    const part = await ask(port, at, { headers: { range: "bytes=" + from + "-", "if-range": String(whole.h.etag) } });
    check(part.status === 206 && part.body.equals(bytes.subarray(from)) && part.h["content-length"] === String(size - from)
      && part.h["content-range"] === "bytes " + from + "-" + (size - 1) + "/" + size,
      "wd2 a resume answers 206 with the rest: " + part.status + ", content-length " + part.h["content-length"] + ", " + part.h["content-range"]);
    const past = await ask(port, at, { headers: { range: "bytes=" + size + "-" } });
    check(past.status === 416 && past.h["content-range"] === "bytes */" + size && past.body.length === 0,
      "wd3 from the end it answers 416: " + past.status + ", " + past.h["content-range"]);
    const head = await ask(port, at, { method: "HEAD" });
    check(head.status === 200 && head.body.length === 0 && head.h["content-length"] === String(size),
      "wd4 HEAD answers the length with no body: " + head.status + ", content-length " + head.h["content-length"]);
    const other = await ask(port, "/" + live);
    check(other.status === 404 && other.body.length === 0, "wd5 the staging deployment serves no live file: " + other.status);
  } finally {
    await killTree(child);
    /* workerd lets go of its local store a moment after its parent's exit, so the leg's own folder is removed with retries. */
    try { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 40, retryDelay: 250 }); }
    catch (e) { process.stdout.write("  note the leg's temporary folder " + dir + " could not be removed: " + e.code + "\n"); }
  }
  process.stdout.write("#counts checks=" + checks + " failed=" + failed + "\n");
  return Math.min(failed, 77);
}

main().then((c) => process.exit(c), (e) => {
  process.stdout.write("  FAIL the leg threw: " + ((e && e.stack) || e) + "\n#counts checks=" + checks + " failed=" + (failed + 1) + "\n");
  process.exit(1);
});
