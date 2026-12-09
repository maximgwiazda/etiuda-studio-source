/* A LEAD AND A DESK MEET THROUGH THE RELAY (board 900, relay slice 1, step 6).
 *
 *     node tests/relay-e2e.mjs        exit code is the number of failed checks, capped at 63; 78 where it did not complete
 *
 * Studio as it runs, its own verbs over its own files: a team on the relay kept by src/team-store.mjs, and the relay kept in step by
 * src/relay.mjs's runner. The relay is the pinned engine's, in memory (tests/relay-lab.mjs).
 *
 * RETIRED with the hand-carried link: the first scenario, re1 to re9 (the pinned desk joining by the relay invitation Studio made, and
 * what it then read and sent), and the second, re10 to re31 (board 922, the lead's answer to a desk that asked by a relay invitation:
 * refused, joined, the invitation's drop held a week, owed answers). Studio makes no invitation now, so no desk asks by one. What the
 * first scenario held past the invitation stands in tests/relay-studio.mjs over the pinned channel layer: the team file and edition
 * reaching a desk (rs12), the head (rsm9a), a desk's own files back (rs2u, rs2a), a forged, replayed or misplaced blob dropped and
 * said (rs2d), an epoch move a desk offline reaches through lead.box (rs7, with the plant rs-agree), and a known person's desk let in
 * at the door, answered joined and enrolled (rsA4, rsA4shell); tests/invite-e2e.mjs holds the door end to end against the service.
 * The pinned desk's own shell joining a Studio team has no leg here until it is driven through its sign-in Join. re6 now closes
 * the third scenario.
 *
 * RELAY FINDING 1, STUDIO'S LEAD HALF (a third scenario, devices(); the test architect's condition): two lead
 * channels on one key, A and B, B behind on the team file with a list it has not enrolled:
 *   re32 B catches up before it posts /devices: its one list is read from A's newest file, carries that file's epoch and rev
 *        signed, is taken, and the relay's roster stays whole
 *   re33 with B's catch-up withheld (the since list answered 503), its list from the older file is refused replay-rev and the
 *        roster stays whole; B catches up and posts once more, from the newest file, and that list is taken
 *   re34 with the catch-up withheld through the retry, both lists are refused replay-rev, the roster stays whole, and B says it as
 *        the relay's out-of-step refusals are said on the Desks screen; the next sync, its catch-up served, posts and is taken
 *   re35 to re38 PLANTS: the catch-up lifted (re32), the list's file left out (re34), the retry lifted (re33), the out-of-step
 *        line lifted (re34); each file comes back by sha256
 *   re6  no registry question reached the machine and no call left the lab
 *
 * Throwaway keys and invented words only; machine policy is a stand-in that answers every registry question as unset; no
 * window, no host. The lab folder under scratch/ is left in place.
 *
 * Plants are written in a scratch copy (tests/plants-tree.mjs). This checkout's tracked files are only read.
 * RELAY_E2E_HOLD=1 is the kill switch: it writes the first plant into that copy, says WINDOW, and waits. */
process.removeAllListeners("warning");
process.on("warning", () => {});

import { regStand } from "./reg-stand-on.mjs";
import "./scrypt-once.mjs";
import { licensedOpts } from "./licensed.mjs";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import * as Engine from "../src/engine.mjs";
import * as K from "../src/team-store.mjs";
import * as Studio from "../src/studio.mjs";
import { makeKeyFile } from "../src/sign.mjs";
import { heldTeam, newTeam, withChannel, withDesk, writeTeam } from "../src/team.mjs";
import { relayWorld, makeVault, keyPair, boxPair, agreeWith, deskProgram, settle, until, labDir, put, read, hex, sha, wait, placeGrant, GRANT_ROOTS, GRANT_ROOT_PUB, deskCert } from "./relay-lab.mjs";
import { olderFolderTeam } from "./older-folder-team.mjs"; /* a team at the relay mirror is made by the fixture, not by Studio's Sealed switch, which writes no team at a folder (the folder team's removal) */

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SELF = fileURLToPath(import.meta.url);
const nodeRequire = createRequire(import.meta.url);
/* The module this step adds, asked for on its own, so a tree without it says so in a leg rather than not at all. */
const Relay = await import("../src/relay.mjs").catch((e) => ({ missing: String(e && e.message || e) }));
const PASS = "lantern-quay-passphrase";
/* RELAY_E2E_ONLY: "" runs every plant and then the scenario; "devices" (relay finding 1) is the scenario alone, as its plants'
   children run it. */
const MODE = process.env.RELAY_E2E_ONLY || "";
/* 40 as it stood, less the first scenario's seven checks and its three plants (re5, re8a, re8b) and the second's eight and its
   fourteen plants (re14 to re19, re24 to re31), all retired with the hand-carried link; re6 moves to the third scenario: 4 checks
   there, its four plants and the checkout sha256 after the plants phase. */
const EXPECTED = 9, EXPECTED_DEVICES = 4;

/* Each plant is one source line taken out; the leg it names must go red in a child run against the planted tree. */
const PLANTS = [
  /* re5, re8a, re8b and re14 to re31 retired with the first two scenarios (the hand-carried link); rs-agree is planted at relay-studio rs7. */
  { name: "re35", leg: "re32", only: "devices", file: "src/relay.mjs", mark: "df-catch", says: "no catch-up before the list is posted",
    line: "      ;" },
  { name: "re36", leg: "re34", only: "devices", file: "src/relay.mjs", mark: "df-from", says: "the list posted without the team file it was read from",
    line: "  const f = undefined;" },
  { name: "re37", leg: "re33", only: "devices", file: "src/relay.mjs", mark: "df-retry", says: "a list refused replay-rev neither caught up nor posted again",
    line: "      if (false) {" },
  { name: "re38", leg: "re34", only: "devices", file: "src/relay.mjs", mark: "df-said", says: "a list refused twice not said where the relay's out-of-step refusals are",
    line: "        ;" },
];

/* THE RELAY MAKES A TEAM ONLY UNDER A GRANT (board 935, slice G3): the lead of each leg holds one, placed beside its key file by the lab's root. */
const granted = (keyAt, pub) => placeGrant(keyAt, pub);

let asserted = 0, failed = 0;
function check(ok, line) {
  asserted++;
  if (ok) console.log("  ok   " + line);
  else { failed++; console.log("  FAIL " + line); }
}

/* Machine policy and the proxy as unset: every reg call is answered by the shared stand-in (tests/reg-stand-on.mjs, imported first)
   as reg.exe answers a key that is not there, and counted; nothing reaches the machine's registry. This leg had a stand-in of its
   own until 2026-11-17: its wrappers did not carry the mark the pinned desk's guard asks for, so at a pin with the engine's managed
   floor the desk's policy read was refused, the desk waited, and it took no invitation. */

/* The desk: the pinned shell/main.js in bare node from a copy of the pinned shell/, its relay reached through the lab. Since the relay's
   seat wall (engine fold 119) a desk holds a seat certificate, so each desk signs in first, as the engine's own tests/relay-channel.mjs
   seats its desks: the pinned sign-in lab (ETIUDA_SIGNIN_LAB, read at the shell's start) names the lab's root, its provider and service
   answer here, and the service's certificate is the lab's (tests/relay-lab.mjs deskCert) at the relay's clock. Loading is async. */
function deskLoader(world, lab) {
  const APP = path.join(lab, "app");
  const signinLab = path.join(lab, "signin-lab.json");
  fs.writeFileSync(signinLab, JSON.stringify({ service: "http://127.0.0.1:1/", root: GRANT_ROOT_PUB,
    provider: { id: "lab", clientId: "lab-client", scope: "openid", authorize: "http://127.0.0.1:1/auth", token: "http://127.0.0.1:1/token", issuer: "http://127.0.0.1:1" } }), "utf8");
  const nonces = new Map(), backs = [];
  /* The desk shell's own clock, which a leg may move on as it moves the relay's and Studio's (re7: a computer whose clock has moved).
     The shell reads Date through the stand-in below, the real clock plus `skew`; nothing else about the shell is touched. */
  const deskClock = { skew: 0 };
  class DeskDate extends Date {
    constructor(...a) { if (a.length) super(...a); else super(Date.now() + deskClock.skew); }
    static now() { return Date.now() + deskClock.skew; }
  }
  const labShell = { openExternal(url) {
    const u = new URL(String(url));
    if (u.origin + u.pathname !== "http://127.0.0.1:1/auth") return Promise.reject(new Error("unexpected external url"));
    const code = "lab-code-" + hex(8);
    nonces.set(code, u.searchParams.get("nonce"));
    backs.push(fetch(u.searchParams.get("redirect_uri") + "/?state=" + encodeURIComponent(u.searchParams.get("state")) + "&code=" + encodeURIComponent(code),
      { redirect: "follow" }).then((r) => r.arrayBuffer()).catch(() => {}));
    return Promise.resolve();
  } };
  const answerJson = (o) => Promise.resolve(new Response(JSON.stringify(o), { status: 200, headers: { "content-type": "application/json" } }));
  function labFetch(url, init) {
    const u = String(url);
    if (!u.startsWith("http://127.0.0.1:1/")) return null;
    if (u.endsWith("/token")) {
      const code = new URLSearchParams(Buffer.from(init && init.body ? init.body : "").toString("utf8")).get("code") || "";
      const nonce = nonces.get(code), now = Math.floor((Date.now() + deskClock.skew) / 1000); /* the provider answers by the desk's clock, so a token is not past its end */
      nonces.delete(code);
      const claims = Object.assign({ iss: "http://127.0.0.1:1", aud: "lab-client", sub: "sub-1", iat: now, exp: now + 3600 }, nonce ? { nonce } : {});
      return answerJson({ token_type: "Bearer", expires_in: 3600, refresh_token: "rt-1", id_token: Buffer.from(JSON.stringify({ alg: "none" })).toString("base64url") + "."
        + Buffer.from(JSON.stringify(claims)).toString("base64url") + ".sig" });
    }
    if (u.endsWith("/signin/desk")) {
      const ask = JSON.parse(Buffer.from(init.body).toString("utf8"));
      return answerJson({ ok: true, code: "ABCDEFGHJKMNPQRS", certificate: deskCert(ask.desk, Math.max(1, world.R.clock.now)) });
    }
    return null;
  }
  const directSession = { defaultSession: new Proxy({ resolveProxy: () => Promise.resolve("DIRECT") }, { get: (o, k) => (k in o ? o[k] : inert) }) };
  fs.cpSync(path.join(ROOT, "engine", "pinned", "shell"), path.join(APP, "shell"), { recursive: true });
  const SRC = fs.readFileSync(path.join(APP, "shell", "main.js"), "utf8");
  const EXPOSE = ["readCatalog", "catalogFolder", "relayRun", "heedTeam"];
  const noop = () => {};
  const inert = new Proxy(function () {}, { get: () => inert, set: () => true, apply: () => undefined });
  const FRAME = { parent: null, url: "file:///C:/lab/engine/etiuda.html" };
  const eventFor = () => ({ sender: { id: 1, once: noop }, senderFrame: FRAME, returnValue: undefined });
  const t = world.transport("desk");
  globalThis.WebSocket = class {
    constructor(url, opts) {
      this.readyState = 1;
      this.h = t.connect(url, (opts && opts.headers) || {}, {
        message: (m) => { if (this.onmessage) this.onmessage({ data: m }); },
        close: () => { this.readyState = 3; if (this.onclose) this.onclose(); },
      });
      if (!this.h) setImmediate(() => { this.readyState = 3; if (this.onclose) this.onclose(); });
    }
    send() {}
    close() { if (this.h) this.h.close(); }
  };
  const load = async function (name) {
    const ud = path.join(lab, name);
    fs.mkdirSync(ud, { recursive: true });
    if (!fs.existsSync(path.join(ud, "desk.json")))
      fs.writeFileSync(path.join(ud, "desk.json"), JSON.stringify({ kind: "etiuda-desk", schema: 1, keys: { eCatalogFolder: path.join(lab, name + "-share"), eUiLang: "en" } }), "utf8");
    fs.mkdirSync(path.join(lab, name + "-share"), { recursive: true });
    const said = [], on = {}, invoke = {};
    const quiet = { log: (s) => said.push(String(s)), error: (s) => said.push("ERR " + String(s)), warn: noop, info: noop };
    const safeStorage = {
      isEncryptionAvailable: () => true,
      encryptString: (s) => Buffer.from(Buffer.from(String(s), "utf8").map((b) => b ^ 0x5a)),
      decryptString: (b) => Buffer.from(Buffer.from(b).map((x) => x ^ 0x5a)).toString("utf8"),
    };
    const net = { fetch: (url, init) => { const signin = labFetch(url, init); if (signin) return signin;
      t.log.push(init.method + " " + url); if (t.down) return Promise.reject(new Error("down")); return world.relayFetch(url, init); } };
    const electron = {
      app: { getPath: () => ud, setPath: noop, requestSingleInstanceLock: () => false, quit: noop, on: noop,
        getVersion: () => "0.0.0", whenReady: () => new Promise(noop), commandLine: { appendSwitch: noop } },
      ipcMain: { on: (ch, fn) => { on[ch] = fn; }, handle: (ch, fn) => { invoke[ch] = fn; } },
      BrowserWindow: inert, Menu: inert, dialog: inert, net, protocol: inert, session: directSession, shell: labShell,
      screen: inert, systemPreferences: inert, nativeTheme: { themeSource: "system" }, safeStorage, powerMonitor: inert,
    };
    const wasLab = process.env.ETIUDA_SIGNIN_LAB;
    process.env.ETIUDA_SIGNIN_LAB = signinLab;
    let api = null;
    try {
      api = new Function("require", "__dirname", "__filename", "module", "exports", "console", "Date",
        SRC + "\nreturn { " + EXPOSE.join(", ") + " };")(
        (n) => (n === "electron" ? electron : nodeRequire(n)),
        path.join(APP, "shell"), path.join(APP, "shell", "main.js"), { exports: {} }, {}, quiet, DeskDate);
    } finally { if (wasLab === undefined) delete process.env.ETIUDA_SIGNIN_LAB; else process.env.ETIUDA_SIGNIN_LAB = wasLab; }
    const ask = (ch, ...args) => Promise.resolve(invoke[ch](eventFor(), ...args));
    const sync = (ch, ...args) => { const ev = eventFor(); if (on[ch]) on[ch](ev, ...args); return ev.returnValue; };
    const envelope = () => JSON.parse(fs.readFileSync(path.join(ud, "desk.json"), "utf8"));
    const kick = async () => { const ch = api.relayRun(); if (ch) { ch.kick(); await ch.idle(); } return ch; };
    /* The sign-in, as a person makes it: the desk's seat is held once the service's answer is taken. */
    sync("etiuda:signin-click", "lab");
    const view = await ask("etiuda:signin", "lab");
    while (backs.length) await Promise.allSettled(backs.splice(0));
    if (!view || view.signedIn !== "lab" || (view.seat !== "held" && view.seat !== "lapsed")) throw new Error("the lab sign-in did not seat desk " + name + ": " + JSON.stringify(view));
    return { api, ask, sync, said, ud, envelope, kick, t };
  };
  load.clock = deskClock;
  return load;
}
const revOf = (text) => { try { return JSON.parse(text).rev; } catch { return null; } };

/* RETIRED with the hand-carried link: main(), the first scenario (re1 to re9), and answers(), the second (re10 to re31). */

/* RELAY FINDING 1, STUDIO'S LEAD HALF (a third scenario, devices(), on a relay and a team of its own): two Studios on one lead
   key, A and B, each with its own teams file and mirror, the key file copied as a second computer of the lead holds it. A moves
   the roster on while B is away; B, back with an older team file in its mirror and a list it has not enrolled, is the Studio that
   could cut desks off. The relay's roster is read from its own store (dev: and gone: rows). */
async function devices() {
  const world = await relayWorld(), lab = labDir("relay-e2e-devices");
  const udA = path.join(lab, "a-ud"), udB = path.join(lab, "b-ud");
  fs.mkdirSync(udA, { recursive: true }); fs.mkdirSync(udB, { recursive: true });
  const keyA = path.join(udA, "studio-key.json"), keyB = path.join(udB, "studio-key.json");
  const lead = await makeKeyFile({ passphrase: PASS });
  fs.writeFileSync(keyA, JSON.stringify(lead, null, 1) + "\n");
  fs.copyFileSync(keyA, keyB);
  granted(keyA, lead.public); granted(keyB, lead.public);
  const vault = makeVault(), teamId = "t-" + hex(8), rt = Relay.relayId(), key1 = crypto.randomBytes(32);
  const fileA = K.teamsFile(udA), fileB = K.teamsFile(udB);
  K.keepTeamKey(fileA, vault, teamId, 1, key1); K.keepTeamKey(fileB, vault, teamId, 1, key1);
  const mirrorA = K.keepRelay(fileA, teamId, rt, Relay.RELAY_URL), mirrorB = K.keepRelay(fileB, teamId, rt, Relay.RELAY_URL);
  fs.mkdirSync(mirrorA, { recursive: true }); fs.mkdirSync(mirrorB, { recursive: true });
  const desks = [1, 2, 3, 4, 5, 6].map(() => Object.assign(keyPair(true), { box: boxPair() }));
  let team = newTeam({ id: teamId, catalogs: ["quay-lamps"], lead: { keyId: lead.keyId, public: lead.public }, sealed: true, exportsSealed: true });
  team = withChannel(withDesk(team, { id: desks[0].keyId, key: desks[0].pub, box: desks[0].box.pub }),
    { kind: "relay", rt, url: Relay.RELAY_URL }, { format: 1, kind: "etiuda-ring", keys: [] });
  await writeTeam(mirrorA, team, { key: keyA, passphrase: PASS });
  /* A adds the next desk to its roster: a new team file, its rev the one A's list is read from. */
  const addOnA = async (d) => {
    const h = (await heldTeam(mirrorA, { key: keyA })).team;
    return (await writeTeam(mirrorA, withDesk(h, { id: d.keyId, key: d.pub, box: d.box.pub }), { key: keyA, passphrase: PASS })).team;
  };
  const tA = world.transport("studio-a"), tB = world.transport("studio-b"), saidB = [];
  /* B's own /devices posts from `from` on in its transport's record, each body read back with the relay's answer to it. */
  const postsB = (from) => tB.sent.slice(from).filter((s) => s.indexOf("POST ") === 0 && /\/t\/[0-9a-f]{32}\/devices\n/.test(s))
    .map((s) => { try { return JSON.parse(s.slice(s.lastIndexOf("\n{") + 1)); } catch { return null; } });
  const answersB = [];
  const rawB = tB.request;
  tB.request = async (method, url, headers, body) => {
    const res = await rawB(method, url, headers, body);
    if (method === "POST" && /\/devices$/.test(String(url))) {
      let error = "";
      try { error = JSON.parse(Buffer.from(res.bytes || []).toString("utf8")).error || ""; } catch { error = ""; }
      answersB.push({ status: res.status, error });
    }
    return res;
  };
  /* The catch-up lifted: the relay's since list answered 503 to B, until `upTo` posts of B's /devices are made. */
  let withhold = -1;
  tB.answer = async (method, url) => {
    if (withhold < 0 || method !== "GET" || !/\/since\/\d+$/.test(String(url))) return null;
    if (answersB.length >= withhold) return null;
    return { status: 503, header: () => null, bytes: Buffer.from(JSON.stringify({ error: "unavailable" }), "utf8") };
  };
  const runnerA = Relay.relayRunner({ roots: GRANT_ROOTS, teamsFile: fileA, vault, keyFile: keyA, secret: () => PASS,
    request: tA.request, connect: tA.connect, watch: false, pollMs: 1e9 });
  const runnerB = Relay.relayRunner({ roots: GRANT_ROOTS, teamsFile: fileB, vault, keyFile: keyB, secret: () => PASS,
    request: tB.request, connect: tB.connect, watch: false, pollMs: 1e9, say: (l) => saidB.push(l) });
  const syncA = async () => { await runnerA.sync(); await runnerA.idle(); };
  const syncB = async () => { await runnerB.sync(); await runnerB.idle(); };
  const roster = () => {
    const s = world.store(rt);
    return desks.map((d) => (s && s.get("dev:" + d.keyId) ? "on" : s && s.get("gone:" + d.keyId) ? "gone" : "-")).join(",");
  };
  const rowB = () => K.relayTeams(fileB).find((w) => w.team === teamId) || {};
  const fromOf = (p) => (p && p.from ? p.from.epoch + "/" + p.from.rev : "none");
  try {
    /* A makes the team on the relay with one desk; B, a second computer of the lead, reads it and goes away before its next sync. */
    await syncA();
    await syncB();
    const atB = await heldTeam(mirrorB, { key: keyB });
    await runnerB.stop();
    /* ---- re32: A moves on while B is away; B, back, catches up before it posts ---- */
    const rev2 = (await addOnA(desks[1])).rev;
    await syncA();
    const before32 = roster(), mark32 = tB.sent.length, ans32 = answersB.length;
    await syncB();
    const p32 = postsB(mark32), a32 = answersB.slice(ans32), after32 = roster();
    const mirror32 = (await heldTeam(mirrorB, { key: keyB })).team;
    check(!!atB.team && atB.team.rev < rev2 && before32 === "on,on,-,-,-,-" && p32.length === 1 && !!p32[0] && fromOf(p32[0]) === "1/" + rev2
      && p32[0].keys.length === 2 && a32.length === 1 && a32[0].status === 200 && after32 === "on,on,-,-,-,-" && !!mirror32 && mirror32.rev === rev2,
      "re32 a Studio behind on the team file catches up before it posts /devices: B read rev " + (atB.team ? atB.team.rev : "none")
      + " before A wrote rev " + rev2 + ", and back it posts " + p32.length + " list(s), from " + fromOf(p32[0]) + " with "
      + (p32[0] ? p32[0].keys.length : 0) + " desk(s), answered " + a32.map((a) => a.status + (a.error ? " " + a.error : "")).join(", ")
      + "; the relay's roster " + before32 + " then " + after32);

    /* ---- re33: B fetches a newer file without enrolling it and goes away; A moves on again; back, B's catch-up is withheld once ---- */
    const rev3 = (await addOnA(desks[2])).rev;
    await syncA();
    { const ch = runnerB.channel(teamId); if (ch) { ch.kick(); await ch.idle(); } }
    await runnerB.stop();
    const behind33 = (await heldTeam(mirrorB, { key: keyB })).team;
    const rev4 = (await addOnA(desks[3])).rev;
    await syncA();
    const mark33 = tB.sent.length, ans33 = answersB.length;
    withhold = ans33 + 1;
    await syncB();
    withhold = -1;
    const p33 = postsB(mark33), a33 = answersB.slice(ans33), after33 = roster();
    const enrolled33 = rowB().enrolled === sha(JSON.stringify(Relay.devicesOf((await heldTeam(mirrorB, { key: keyB })).team)));
    check(!!behind33 && behind33.rev === rev3 && p33.length === 2 && fromOf(p33[0]) === "1/" + rev3 && a33.length === 2
      && a33[0].error === "replay-rev" && fromOf(p33[1]) === "1/" + rev4 && p33[1].keys.length === 4 && a33[1].status === 200
      && after33 === "on,on,on,on,-,-" && enrolled33,
      "re33 with B's catch-up withheld, its list from the older file (" + fromOf(p33[0]) + ") is refused "
      + (a33[0] ? a33[0].status + " " + a33[0].error : "not posted") + " and the relay's roster stays whole, " + after33
      + "; B catches up and posts once more, from " + fromOf(p33[1]) + " with " + (p33[1] ? p33[1].keys.length : 0) + " desk(s), answered "
      + (a33[1] ? a33[1].status : "nothing") + ", and keeps it as enrolled " + enrolled33);

    /* ---- re34: the same with the catch-up withheld through the retry: refused twice, the roster whole, and said ---- */
    const rev5 = (await addOnA(desks[4])).rev;
    await syncA();
    { const ch = runnerB.channel(teamId); if (ch) { ch.kick(); await ch.idle(); } }
    await runnerB.stop();
    const rev6 = (await addOnA(desks[5])).rev;
    await syncA();
    const mark34 = tB.sent.length, ans34 = answersB.length, said34 = saidB.length;
    withhold = Infinity;
    await syncB();
    withhold = -1;
    const p34 = postsB(mark34), a34 = answersB.slice(ans34), after34 = roster(), note34 = rowB().syncNote;
    const saidLine = saidB.slice(said34).some((l) => l.indexOf(world.B.REASONS["replay-rev"]) >= 0);
    await syncB();
    const healed = roster(), p34b = postsB(mark34).slice(p34.length);
    check(p34.length === 2 && a34.length === 2 && a34.every((a) => a.error === "replay-rev") && fromOf(p34[0]) === "1/" + rev5
      && fromOf(p34[1]) === "1/" + rev5 && after34 === "on,on,on,on,on,on" && note34 === "out-of-step" && saidLine
      && p34b.length === 1 && fromOf(p34b[0]) === "1/" + rev6 && healed === "on,on,on,on,on,on",
      "re34 with B's catch-up withheld through its retry, both lists from rev " + rev5 + " are refused ("
      + a34.map((a) => a.status + " " + a.error).join(", ") + ") and the relay's roster stays whole, " + after34
      + "; B says it where it says the relay was not kept in step (" + (note34 || "no line") + ", said " + saidLine
      + "), and the next sync, its catch-up served, posts from " + fromOf(p34b[0]) + ": " + healed);
  } finally {
    await runnerA.stop();
    await runnerB.stop();
  }
  check(regStand.held() && world.foreign.length === 0, "re6 no registry question reached the machine (" + regStand.said() + ") and"
    + " no call left the lab (" + world.foreign.length + ")");
}

/* One plant, in `tree` (a scratch copy), never in this checkout. `hold` waits after the write
   so a kill during the wait runs no restore and still leaves this checkout untouched. */
/* How long each plant child took in this process, by the scenario it runs, read by plantOne() to size the next child's timeout. */
const childMs = {};
function plantOne(tree, p, hold) {
  const at = path.join(tree, p.file), was = fs.readFileSync(at), want = sha(was);
  const lines = was.toString("utf8").split("\n");
  const hits = lines.map((l, i) => (l.indexOf("/* plant:" + p.mark + " */") >= 0 ? i : -1)).filter((i) => i >= 0);
  let red = false, back = false, out = "";
  if (hits.length === 1) {
    lines[hits[0]] = p.line;
    fs.writeFileSync(at, lines.join("\n"));
    try {
      if (hold) {
        const flag = process.env.RELAY_E2E_HOLD_FLAG || "";
        if (flag) fs.appendFileSync(flag, "WINDOW\n");
        process.stdout.write("WINDOW\n");
        Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 120000);
        red = true;
      } else {
        const childScript = path.join(tree, "tests", "relay-e2e.mjs");
        const env = Object.assign({}, process.env, { RELAY_E2E_ONLY: p.only || "1" });
        delete env.RELAY_E2E_HOLD;
        delete env.RELAY_E2E_HOLD_FLAG;
        /* THE CHILD'S TIMEOUT FOLLOWS THE SCENARIO'S OWN MEASURED TIME, not one figure for all. re5 and re8a take 197 to 231 s alone
           and timed out under lock contention at a flat 240 s (MACHINE, 2026-11-23). The bound is three times the longest this process
           measured for a child of the same scenario, and never under 240 s; the first child of a scenario has no measure yet and
           gets 720 s, three times the slowest first child seen alone (re5, 231 s). A timeout is still no verdict (red stays false, so the check fails), never a pass. */
        const key = env.RELAY_E2E_ONLY, started = Date.now();
        const timeout = childMs[key] ? Math.max(240000, 3 * childMs[key]) : 720000;
        const r = spawnSync(process.execPath, [childScript], { cwd: tree, encoding: "utf8", timeout, env });
        childMs[key] = Math.max(childMs[key] || 0, Date.now() - started);
        out = (r.stdout || "").split("\n").filter((l) => l.indexOf("FAIL " + p.leg) >= 0).join(" ").slice(0, 240);
        red = (r.stdout || "").indexOf("FAIL " + p.leg) >= 0;
      }
    } finally { fs.writeFileSync(at, was); }
    back = sha(fs.readFileSync(at)) === want;
  }
  return { hits: hits.length, red, back, out };
}

async function withPlantCopy(label, fn) {
  const plants = await import("./plants-tree.mjs");
  const before = plants.treeSha(ROOT);
  let tree = null;
  try {
    tree = plants.plantsTree(ROOT, label);
    await fn(tree, before);
  } finally {
    plants.dropPlantsTree(tree, ROOT);
  }
}

try {
  if (process.env.RELAY_E2E_HOLD === "1") {
    await withPlantCopy("relay-e2e-hold", async (tree) => {
      const flag = process.env.RELAY_E2E_HOLD_FLAG || "";
      if (flag) fs.writeFileSync(flag, "COPY " + tree + "\n");
      process.stdout.write("PLANT-COPY " + tree + "\n");
      plantOne(tree, PLANTS[0], true);
    });
  } else {
    if (!MODE) {
      if (process.env.ETIUDA_PLANTS === "off") {
        console.log("relay-e2e: plants skipped (ETIUDA_PLANTS=off)");
      } else {
        /* The plants first, each in a child of the scratch copy, so the green run below is this process's own. */
        await withPlantCopy("relay-e2e", async (tree, before) => {
          const { treeSha } = await import("./plants-tree.mjs");
          for (const p of PLANTS) {
            const r = plantOne(tree, p, false);
            check(r.hits === 1 && r.red && r.back, p.name + " PLANT: " + p.says + ", so " + p.leg + " goes red (" + (r.red ? "red" : "STILL GREEN")
              + "), and " + p.file + " comes back by sha256 " + r.back + (r.out ? ": " + r.out : ""));
          }
          const held = treeSha(ROOT) === before;
          check(held, "the checkout's sha256 over src/, shell/ and ui/ is unchanged after the plants phase");
        });
      }
    }
    if (!MODE || MODE === "devices") await devices();
  }
} catch (e) {
  check(false, "harness: " + (e && e.stack ? e.stack.split("\n").slice(0, 4).join(" / ") : e));
}
/* The hold waits inside the copy, then this process drops the copy and stops. It is not the suite. */
if (process.env.RELAY_E2E_HOLD === "1") {
  console.log("#counts checks=" + asserted + " failed=" + failed + " expected=0");
  console.log(failed ? "  RESULT: FAIL " + failed + " of " + asserted : "  RESULT: ok hold");
  process.exit(failed ? 1 : 0);
}
const want = MODE === "devices" ? EXPECTED_DEVICES : EXPECTED;
const skipCount = process.env.ETIUDA_PLANTS === "off" ? PLANTS.length + 1 : 0;
console.log("#counts checks=" + asserted + " failed=" + failed + (skipCount ? " skipped=" + skipCount : "") + " expected=" + want);
if (asserted + skipCount < want) { console.log("SUITE DID NOT COMPLETE: " + asserted + " of " + want + " checks ran"); process.exit(78); }
console.log(failed ? "  RESULT: FAIL " + failed + " of " + asserted : "  RESULT: ok " + asserted + " check(s)");
process.exit(Math.min(failed, 63));
