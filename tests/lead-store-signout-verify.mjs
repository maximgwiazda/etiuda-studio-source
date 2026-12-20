/* VERIFY SIGNOUT IN THE PERSON'S STORE (src/lead-store.cjs).
 *
 *     node tests/lead-store-signout-verify.mjs    exit code is the number of failed checks, capped at 63; 78 where it did not complete
 *
 * gate-kind: node
 *
 *   f1 to f5 retired: the store's state is set aside whole with the account's work and nothing is forgotten (tests/lead-store.mjs le23)
 *   f6, f7, f8  the start's sweep of a mirror holding a place in the clear (sweepPlain), stopped by a crash before its first, second and
 *       third step: at that point no channel record names files the mirror lost (which the next start would send as deletions) and no
 *       state names a write the mirror lost (which would leave Sign out counting it owed), and the next start's sweep finishes the job
 *   f9  another computer's place in the clear, as an older build wrote it, delivered by the relay through the io the store hands its channel
 *       (the pinned channel writes with o.io where given, else diskIO(o.mirror, o.write)), never lies in the clear on disk; a sealed place
 *       and any other file are written as delivered
 */
import "./reg-stand-on.mjs";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const nodeRequire = createRequire(import.meta.url);
const NL = "\n";
const EXPECTED = 9;

const { labDir, hex } = await import("./relay-lab.mjs");
const LS = nodeRequire("../src/lead-store.cjs");
const PIN = path.join(ROOT, "engine", "pinned");
const ST = nodeRequire(path.join(PIN, "shell", "sync", "store.cjs"));
const CHAN = nodeRequire(path.join(PIN, "shell", "relay", "channel.cjs"));

const LAB = labDir("lead-store-signout-verify");

let asserted = 0, failed = 0, skipped = 0;
function skip(line) { skipped++; process.stdout.write("  SKIP " + line + "\n"); }
function check(ok, line) {
  asserted++;
  if (ok) process.stdout.write("  ok   " + line + NL);
  else { failed++; process.stdout.write("  FAIL " + line + NL); }
}
const short = (v) => JSON.stringify(v === undefined ? null : v).slice(0, 400);

function makeHarness(tag, opts) {
  const ud = path.join(LAB, tag + "-" + hex(3));
  fs.mkdirSync(ud, { recursive: true });
  const vault = { available: () => true, seal: (t) => Buffer.from("v:" + t), open: (b) => Buffer.from(b).toString().slice(2) };
  let clock = 10000;
  const tick = (ms = 100) => { clock += ms; return clock; };
  let account = {
    rt: hex(16),
    devices: [],
    pub: "a".repeat(64),
    unspent: false,
    digest: "d1",
    adoptOk: true,
    adopted: [],
  };
  const ls = LS.createLeadStore({
    userData: ud,
    vault,
    now: () => clock,
    L: Object.assign({}, ST, {
      storeLook: async (io) => {
        const keys = { k: "1".repeat(64), s: "2".repeat(64), rt: account.rt, url: "https://relay.example/x",
          devices: account.devices.concat([{ id: io.me.id }]), rev: 1 };
        io.keep(keys);
        return { state: "on", keys, store: {} };
      },
    }),
    SY: { storeChannelOptions: (keys, me, cert, mirrorRoot) => ({ rt: keys.rt, mirror: path.join(mirrorRoot, keys.rt), stateFile: path.join(mirrorRoot, keys.rt) + ".json" }),
      storeTeamDoc: () => ({}) },
    C: Object.assign({}, CHAN, {
      createChannel: (o) => (opts && opts.channel ? opts.channel(o, ud) : { program: { loadTeamFile() {} }, start() {}, stop: async () => {}, kick() {} }),
    }),
    core: {},
    request: async () => ({ status: 500, bytes: Buffer.alloc(0) }),
    connect: () => null,
    relayOk: () => false,
    relayUrl: "https://relay.example/x",
    writeFile: (at, text) => fs.writeFileSync(at, text),
    provider: () => "microsoft",
    grant: async () => ({ why: "unreached" }),
    here: async () => ({ pub: account.pub, unspent: account.unspent }),
    rows: async () => account.pub ? { pub: account.pub, digest: account.digest, make: async () => ({ copy: { kind: "x" }, public: account.pub }) } : null,
    adopt: async (place, plan) => { account.adopted.push({ by: place.by, pub: place.pub, gen: place.gen, plan }); return account.adoptOk; },
    host: () => "LAB",
  });
  const statePath = path.join(ud, LS.STATE_NAME);
  const readSaved = () => JSON.parse(fs.readFileSync(statePath, "utf8"));
  const writePlace = (rt, p) => CHAN.diskIO(path.join(ud, LS.MIRROR_DIR, rt)).write(LS.placeRel(p.by), LS.placeText(p, "1".repeat(64)));
  const readPlace = (rt, id) => {
    const b = CHAN.diskIO(path.join(ud, LS.MIRROR_DIR, rt)).read(LS.placeRel(id));
    return b ? LS.placeRead(b.toString("utf8"), id, "1".repeat(64)) : null;
  };
  return {
    ud, ls, tick, readSaved, writePlace, readPlace,
    setAccount(next) { account = Object.assign({}, account, next); },
    getAccount() { return account; },
  };
}

/* f6-f8: a mirror an older build left, its place in the clear, with the channel's record beside it and a state naming what was written
   there; the sweep is stopped by a throw before its step `k`, then the next start sweeps it whole. */
function checkSweepCrash(k, id) {
  const ud = path.join(LAB, "sweep-" + id + "-" + hex(3)), rt = hex(16), me = "k-" + hex(8), m = path.join(ud, LS.MIRROR_DIR, rt);
  const placeAt = path.join(m, "desks", me, LS.PLACE_NAME), stateAt = path.join(ud, LS.STATE_NAME);
  fs.mkdirSync(path.dirname(placeAt), { recursive: true });
  fs.writeFileSync(placeAt, JSON.stringify({ kind: LS.PLACE_KIND, format: 2, by: me, t: 1, gen: 1, pub: "a".repeat(64), copy: { kind: "x" }, host: "", opened: 0 }));
  fs.writeFileSync(path.join(m, "desks", me, "catalogs.json"), "{}");
  fs.writeFileSync(m + ".json", JSON.stringify({ sent: { [LS.placeRel(me)]: { sha: "s" }, ["desks/" + me + "/catalogs.json"]: { sha: "s" } } }));
  fs.writeFileSync(stateAt, JSON.stringify({ keys: "x", wrote: { digest: "d", rt, sha: "s" }, cat: { rt } }));
  const seen = () => {
    let st = {};
    try { st = JSON.parse(fs.readFileSync(stateAt, "utf8")); } catch { st = {}; }
    let clear = false;
    try { clear = LS.placePlain(fs.readFileSync(placeAt, "utf8")); } catch { clear = false; }
    return { record: fs.existsSync(m + ".json"), mirror: fs.existsSync(m), clear, named: !!(st.wrote && st.wrote.rt === rt) || !!(st.cat && st.cat.rt === rt) };
  };
  let n = 0;
  const crash = () => { if (n++ === k) throw new Error("crash"); };
  try { LS.sweepPlain(ud, (f, t) => { crash(); fs.writeFileSync(f, t); }, (at) => { crash(); fs.rmSync(at, { recursive: true, force: true }); }); }
  catch (e) { if (!e || e.message !== "crash") throw e; }
  const at = seen();
  LS.sweepPlain(ud);
  const after = seen();
  const safe = !(at.record && !at.mirror) && !(at.named && !at.clear);
  check(safe && !after.record && !after.mirror && !after.named,
    id + " the start's sweep stopped by a crash before its step " + (k + 1) + ": no record of files the mirror lost, no state naming a write it "
    + "lost, and the next start's sweep finishes: " + short({ at, after }));
}

/* f9: what the relay delivers, written as the pinned channel writes it. */
async function checkF9() {
  let opts = null;
  const h = makeHarness("f9", { channel: (o) => { opts = o; return { program: { loadTeamFile() {} }, start() {}, kick() {}, idle: async () => {}, stop: async () => {} }; } });
  await h.ls.look(true);
  const io = opts && (opts.io || CHAN.diskIO(opts.mirror, opts.write)); /* channel.cjs createChannel's own choice */
  const other = "k-" + hex(8), other2 = "k-" + hex(8), marker = "f9-clear-" + hex(6);
  const clearText = JSON.stringify({ kind: LS.PLACE_KIND, format: 2, by: other, t: 1, gen: 1, pub: "a".repeat(64), copy: { kind: "x", der: marker }, host: "", opened: 0 });
  io.write(LS.placeRel(other), clearText);
  io.write(LS.placeRel(other2), Buffer.from(clearText.split(other).join(other2), "utf8"));
  io.write("desks/" + other + "/catalogs.json", "{}");
  const sealed = LS.placeText({ by: other, t: 2, gen: 1, pub: "a".repeat(64), copy: { kind: "x" }, host: "" }, "1".repeat(64));
  const other3 = "k-" + hex(8);
  io.write(LS.placeRel(other3), LS.placeText({ by: other3, t: 2, gen: 1, pub: "a".repeat(64), copy: { kind: "x" }, host: "" }, "1".repeat(64)));
  const hits = [];
  const walk = (d) => { let l = []; try { l = fs.readdirSync(d, { withFileTypes: true }); } catch { return; }
    for (const e of l) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (fs.readFileSync(p, "utf8").indexOf(marker) >= 0) hits.push(path.relative(h.ud, p)); } };
  walk(h.ud);
  const m = opts ? opts.mirror : "";
  check(!!opts && hits.length === 0 && fs.existsSync(path.join(m, "desks", other, "catalogs.json")) && !!h.readPlace(h.getAccount().rt, other3) && !!sealed,
    "f9 another computer's place in the clear delivered by the relay never lies in the clear on disk; a sealed place and another file are written: "
    + short({ channel: !!opts, hits, other: fs.existsSync(path.join(m, "desks", other, "catalogs.json")), sealed: !!h.readPlace(h.getAccount().rt, other3) }));
  h.ls.stop();
}

async function main() {
  try {
    for (const id of ["f1", "f2", "f3", "f4", "f5"]) skip(id + " retired: the store's state is set aside whole with the account's work, and nothing is forgotten");
    checkSweepCrash(0, "f6");
    checkSweepCrash(1, "f7");
    checkSweepCrash(2, "f8");
    await checkF9();
  } catch (e) {
    check(false, "lead-store-signout-verify threw: " + (e && e.stack ? e.stack.split("\n").slice(0, 5).join(" / ") : e));
  }
  process.stdout.write("#counts checks=" + asserted + " skipped=" + skipped + " failed=" + failed + " expected=" + EXPECTED + NL);
  if (asserted + skipped !== EXPECTED) {
    process.stdout.write("SUITE DID NOT COMPLETE: " + (asserted + skipped) + " of " + EXPECTED + " checks ran" + NL);
    return 78;
  }
  process.stdout.write("lead-store-signout-verify  " + asserted + " assertion(s), " + skipped + " skipped, " + failed + " failure(s)" + NL);
  return Math.min(failed, 63);
}

main().then((c) => process.exit(c), (e) => { process.stderr.write(String(e && e.stack || e) + NL); process.exit(2); });
