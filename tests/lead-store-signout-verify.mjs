/* VERIFY SIGNOUT IN THE PERSON'S STORE (src/lead-store.cjs).
 *
 *     node tests/lead-store-signout-verify.mjs    exit code is the number of failed checks, capped at 63; 78 where it did not complete
 *
 * gate-kind: node
 *
 *   f1  after forget(), the store's saved state holds nothing of the account signed out (control: all seven fields present before)
 *   f2  after A reaches generation > 1 and signs out, B (key at generation 1) adopts its own key, is not held apart, and writes nothing at A's generation
 *   f3  retired: Forget my other computers is removed, so no computer is marked forgotten
 *   f4  retired: no forgot mark exists to carry
 *   f5  a channel still running at forget() writes into its mirror as it stops: once forget() has answered, neither the mirror nor the
 *       channel's record beside it is left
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
      folderFor: () => null,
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
    folderAsk: async () => ({ status: 500, bytes: Buffer.alloc(0) }),
    provider: () => "microsoft",
    token: async () => ({ token: "t" }),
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

/* f1: after forget(), the store's saved state holds nothing of the account signed out. */
async function checkF1() {
  const h = makeHarness("f1");
  const rtA = hex(16), other1 = "k-" + "1".repeat(16), other2 = "k-" + "2".repeat(16), other3 = "k-" + "3".repeat(16);
  const pubA = "a".repeat(64);
  h.setAccount({ rt: rtA, devices: [{ id: other1 }, { id: other2 }, { id: other3 }], pub: "", unspent: true });
  h.writePlace(rtA, { by: other1, t: h.tick(), gen: 2, pub: pubA, copy: { kind: "x" }, host: "ONE", opened: h.tick() });

  await h.ls.look(true);
  h.tick();
  await h.ls.tend(); /* adopts gen 2 -> sets gen, opened */
  h.setAccount({ pub: pubA, unspent: false });

  h.writePlace(rtA, { by: other2, t: h.tick(), gen: 2, pub: pubA, copy: { kind: "x" }, host: "TWO", opened: h.tick() });
  h.ls.noticeSeen(); /* sets seen */
  h.tick();

  const meId = h.ls.me().id;

  const expectedFields = ["gen", "opened", "since", "seen", "joined"];
  const before = h.readSaved();
  const missingBefore = expectedFields.filter((k) => before[k] === undefined);

  h.ls.forget();
  const after = h.readSaved();
  const leftFields = Object.keys(after);

  check(missingBefore.length === 0 && leftFields.length === 0,
    "f1 after forget(), saved state holds nothing of the account signed out (left: " + JSON.stringify(leftFields) + ", missingBefore: " + JSON.stringify(missingBefore) + ")");
}

/* f5: a channel whose stop() writes desks/x/late.json and its record into the store's mirror before it resolves. */
async function checkF5() {
  let wrote = false;
  const h = makeHarness("f5", { channel: (o, ud) => ({ program: { loadTeamFile() {} }, start() {}, kick() {}, idle: async () => {},
    stop: async () => {
      await new Promise((r) => setTimeout(r, 30));
      const rt = h.getAccount().rt, m = path.join(ud, LS.MIRROR_DIR, rt);
      fs.mkdirSync(path.join(m, "desks", "x"), { recursive: true });
      fs.writeFileSync(path.join(m, "desks", "x", "late.json"), "{}");
      fs.writeFileSync(m + ".json", "{}");
      wrote = true;
    } }) });
  await h.ls.look(true);
  const rt = h.getAccount().rt, m = path.join(h.ud, LS.MIRROR_DIR, rt);
  const had = fs.existsSync(m);
  await h.ls.forget();
  check(had && wrote && !fs.existsSync(m) && !fs.existsSync(m + ".json"),
    "f5 a channel that writes into its mirror as it stops leaves neither the mirror nor its record once forget() has answered: "
    + short({ had, wrote, mirrorLeft: fs.existsSync(m), recordLeft: fs.existsSync(m + ".json") }));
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

/* f2: A reaches generation > 1 and signs out; B with key at generation 1 signs in on same computer. */
async function checkF2() {
  const h = makeHarness("f2");
  const rtA = hex(16), rtB = hex(16), otherB = "k-" + "4".repeat(16);
  const pubA = "a".repeat(64), pubB = "b".repeat(64), unspentB = "c".repeat(64);

  h.setAccount({ rt: rtA, devices: [], pub: pubA, unspent: false, digest: "dA" });
  await h.ls.look(true);
  await h.ls.freshKey(); /* A reaches gen 2 */
  const aGen = h.readSaved().gen;
  h.ls.forget();

  /* B signs in on the same computer with an unspent key, while B's own store holds B's real key at gen 1. */
  h.writePlace(rtB, { by: otherB, t: h.tick(), gen: 1, pub: pubB, copy: { kind: "x" }, host: "B-OTHER", opened: 0 });
  h.setAccount({ rt: rtB, devices: [{ id: otherB }], pub: unspentB, unspent: true, digest: "dB", adopted: [] });
  await h.ls.look(true);
  const plan = await h.ls.tend();
  const bPlace = h.readPlace(rtB, h.ls.me().id);
  const wroteAtAGen = !!bPlace && bPlace.gen === aGen;

  check(aGen > 1 && plan === "adopt" && h.getAccount().adopted.length === 1 && h.getAccount().adopted[0].pub === pubB && !wroteAtAGen,
    "f2 B adopts its own key at gen 1 without being held apart or writing at A's gen: "
    + short({ aGen, plan, adopted: h.getAccount().adopted.map((x) => ({ pub: x.pub.slice(0, 8), gen: x.gen })), wroteGen: bPlace ? bPlace.gen : null }));
}

/* f3: A computer marked forgotten (st.gone) signs out, and the same or another account signs in. */
async function checkF3() {
  const h = makeHarness("f3");
  const rtA = hex(16), rtB = hex(16), otherA = "k-" + "5".repeat(16);
  const pubA = "a".repeat(64), pubB = "b".repeat(64);

  h.setAccount({ rt: rtA, devices: [{ id: otherA }], pub: pubA, unspent: false });
  await h.ls.look(true);
  const meId = h.ls.me().id;
  h.writePlace(rtA, { by: otherA, t: h.tick(), gen: 1, pub: pubA, copy: { kind: "x" }, host: "A-OTHER", opened: 0, forgot: { t: h.tick(), ids: [meId] } });
  await h.ls.tend();
  const controlLook = await h.ls.look(false);

  h.ls.forget();
  h.setAccount({ rt: rtB, devices: [], pub: pubB, unspent: false });
  const res = await h.ls.look(true);

  check(controlLook.state === "unavailable" && controlLook.why === "forgotten" && res.state === "on",
    "f3 forgotten computer signs out and rejoins store on next sign-in: " + short({ control: controlLook, afterSignIn: res }));
}

/* f4: A's forgot mark does not appear in B's place after B's first write. */
async function checkF4() {
  const h = makeHarness("f4");
  const rtA = hex(16), rtB = hex(16), otherA = "k-" + "6".repeat(16);
  const pubA = "a".repeat(64), pubB = "b".repeat(64);

  h.setAccount({ rt: rtA, devices: [{ id: otherA }], pub: pubA, unspent: false, digest: "dA" });
  await h.ls.look(true);
  await h.ls.forgetOthers();
  const aPlace = h.readPlace(rtA, h.ls.me().id);

  h.ls.forget();
  h.setAccount({ rt: rtB, devices: [], pub: pubB, unspent: false, digest: "dB" });
  await h.ls.look(true);
  await h.ls.tend();
  const bPlace = h.readPlace(rtB, h.ls.me().id);

  check(!!aPlace && !!aPlace.forgot && !!bPlace && bPlace.forgot === null,
    "f4 A's forgot mark does not appear in B's place after B's first write: "
    + short({ aHasForgot: !!(aPlace && aPlace.forgot), bForgot: bPlace ? bPlace.forgot : "missing" }));
}

async function main() {
  try {
    await checkF1();
    await checkF2();
    skip("f3 retired: Forget my other computers is removed, so no computer is marked forgotten");
    skip("f4 retired: no forgot mark exists to carry");
    await checkF5();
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
