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
 */
import "./reg-stand-on.mjs";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const nodeRequire = createRequire(import.meta.url);
const NL = "\n";
const EXPECTED = 4;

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

function makeHarness(tag) {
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
    SY: { storeChannelOptions: () => ({}), storeTeamDoc: () => ({}) },
    C: Object.assign({}, CHAN, {
      createChannel: () => ({ program: { loadTeamFile() {} }, start() {}, stop: async () => {}, kick() {} }),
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
