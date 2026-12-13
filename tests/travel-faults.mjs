/* CANDIDATE FAULTS OF THE CATALOGS' AND KEYS' TRAVEL WITH THE ACCOUNT, ONE LEG EACH, RED WHERE THE CANDIDATE IS REAL.
 *
 *     node tests/travel-faults.mjs        exit code is the number of failed checks, capped at 63; 78 where it did not complete
 *
 * gate-kind: node
 *
 * Each leg asserts the behaviour the rulebook asks for, so it is red only where the fault stands; a control beside it on the same
 * setup is green. The world is tests/lead-store.mjs's, copied here because importing that file runs its suite: the licence service's
 * real Worker over tests/d1-stand-in.mjs, the pinned relay in memory (tests/relay-lab.mjs), the account's folder and the provider stood
 * in, and Studio as shell/main.js loaded with no window, one scratch profile per computer.
 *
 *   s3c  control: signed in with the store on, the signing key file, the teams file and the store's state hold the signing key's private
 *        part and the team key only sealed
 *   s3i  signed in with the store on, no plain file under Studio's data folder holds the signing key's private part or the team key
 *   s3   a computer whose look reached "on", restarted under PersonalStore off, signs out keeping everything: no plain file under its data
 *        folder holds either (shell/main.js signOutNow(false) calls the store's forget(), which removes its mirror)
 *   s3m  that sign-out leaves no mirror of the person's store
 *   s3s  an older build's place in the store's mirror holding either in the clear is gone after the next start; a sealed place and the
 *        signing key file stay
 *   s1c  control: a catalog the store has not taken is counted by Sign out's state (owed)
 *   s1   an edition published while the team's relay refuses it, the person's store reached: after Sign out and the next start, the
 *        edition still waits in the team's outbox (or Sign out counted it and did not clear)
 *   s5c  control: before sign-out, a team file older than one this Studio wrote is refused under the revision floor
 *   s5   after a sign-out that clears and the same account's sign-in on the same computer, that older team file is still refused, the
 *        relay serving its current team file; a relay that serves the older one first is not stood in here
 *   k1   computer C, holding the signing key computer A made, signs out: the key stands at the licence service and A's next look at the
 *        store is on (shell/main.js keyEndedAtSignOut ended the key every computer of the person shares)
 *   k2   then A, the last computer holding the key, signs out: the key is ended
 *   k3   the owner's Sign out everywhere ends the shared key at once, both computers holding it
 *   PLANTS in a scratch copy (tests/plant-copy.mjs), each turning its leg red, the checkout unchanged after: ls-sweep-start (s3s),
 *        ls-forget-mirror (s3m), so-relay-owed (s1), so-key-shared (k1), ls-holders (k1), ls-out-mark (k2); ETIUDA_PLANTS=off skips them
 *   s6   skipped: whether a catalog marked to no account travels with the first account signed in here is a product question
 *
 * Throwaway keys and invented names only; no window, no network, no registry. Lab folders are made under scratch/ and left there.
 */
import "./reg-stand-on.mjs";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import os from "node:os";
import module, { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import { cacheMark, dropSince, dropEntry } from "./cache-drop.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SELF = fileURLToPath(import.meta.url);
/* Set by the plants' child (tests/plant-copy.mjs): no plants of its own, and no count of the whole. */
const ONLY = process.env.TRAVEL_FAULTS_ONLY || "";
const nodeRequire = createRequire(import.meta.url);
const NL = "\n";
const EXPECTED = 20;
const HOUR = 3600000, DAY = 24 * HOUR;

/* The pin's catalog-v2.js is an ES module in a folder whose package.json says CommonJS; read by its syntax, as tests/invite-e2e.mjs reads it. */
module.registerHooks({
  load(url, context, next) {
    if (/\/engine\/pinned\/src\/modules\/catalog-v2\.js$/.test(url)) {
      const r = next(url, Object.assign({}, context, { format: "module" }));
      return Object.assign({}, r, { format: "module" });
    }
    return next(url, context);
  },
});

/* The sign-in lab names Microsoft's client id, so the shell's provider table offers it, and the service and root the lab's; set before
   src/licence-client.mjs first loads (src/signin-lab.cjs reads it once). */
const MS_CLIENT = "00001111-aaaa-2222-bbbb-3333cccc4444";
const LICENCE_BASE = "https://etiuda.dev/licence/v1/";
const { relayWorld, keyPair, boxPair, agreeWith, deskProgram, deskSeat, settle, until, labDir, read, hex, wait, placeGrant, GRANT_ROOT_PUB, grantKit } =
  await import("./relay-lab.mjs");
const LAB = labDir("travel-faults");
const LAB_FILE = path.join(LAB, "signin-lab.json");
fs.writeFileSync(LAB_FILE, JSON.stringify({ service: LICENCE_BASE, clientIds: { microsoft: MS_CLIENT }, root: GRANT_ROOT_PUB }));
process.env.ETIUDA_SIGNIN_LAB = LAB_FILE;

const at = (rel) => pathToFileURL(path.join(ROOT, rel)).href;
const W = await import(at("service/licence/worker.mjs"));
const CORE = await import(at("service/licence/core.mjs"));
const RQ = await import(at("service/licence/requests.mjs"));
const { standInD1 } = await import("./d1-stand-in.mjs");
const L = await import("../src/licence.mjs");
const Client = await import("../src/licence-client.mjs");
const Relay = await import("../src/relay.mjs");
const Engine = await import("../src/engine.mjs");
const K = await import("../src/team-store.mjs");
const Studio = await import("../src/studio.mjs");
const { makePair, osFile, readKeyFile, unlockKey, OS_WRAP } = await import("../src/sign.mjs");
const { withChannel, withDesk, writeTeam, heldTeam, withName, revFloor } = await import("../src/team.mjs");
const { seatEnv } = await import("./seated.mjs");
const { licensedOpts } = await import("./licensed.mjs");
const { olderFolderTeam } = await import("./older-folder-team.mjs");
const { copyPlants } = await import("./plant-copy.mjs");
const LS = nodeRequire("../src/lead-store.cjs");
const PIN = path.join(ROOT, "engine", "pinned");
const ST = nodeRequire(path.join(PIN, "shell", "sync", "store.cjs"));
const CHAN = nodeRequire(path.join(PIN, "shell", "relay", "channel.cjs"));

let asserted = 0, failed = 0, skipped = 0;
function check(ok, line) {
  asserted++;
  if (ok) process.stdout.write("  ok   " + line + NL);
  else { failed++; process.stdout.write("  FAIL " + line + NL); }
}
function skip(line) { skipped++; process.stdout.write("  SKIP  " + line + NL); }
const sha = (b) => crypto.createHash("sha256").update(b).digest("hex");
const short = (v) => JSON.stringify(v === undefined ? null : v).slice(0, 700);

/* ---- the provider: test RSA keys served as Microsoft's published keys ------------------------------------------------------- */
const SHAPES = JSON.parse(fs.readFileSync(path.join(ROOT, "tests", "fixtures", "signin-token-shapes.json"), "utf8"));
const MS_JWKS = "https://login.microsoftonline.com/common/discovery/v2.0/keys";
const TENANT = "aaaabbbb-0000-cccc-1111-dddd2222eeee";
const msIss = (tid) => "https://login.microsoftonline.com/" + tid + "/v2.0";
const RSA = (() => {
  const { privateKey, publicKey } = crypto.generateKeyPairSync("rsa", { modulusLength: 2048 });
  const jwk = publicKey.export({ format: "jwk" });
  return { kid: "ms-key-1", privateKey, jwk: { kty: "RSA", use: "sig", kid: "ms-key-1", n: jwk.n, e: jwk.e } };
})();
const idpFetch = async (url) => {
  if (url === MS_JWKS) return new Response(JSON.stringify({ keys: [Object.assign({}, RSA.jwk, { x5t: RSA.kid, issuer: "https://login.microsoftonline.com/{tenantid}/v2.0" })] }),
    { status: 200, headers: { "content-type": "application/json", "cache-control": "public, max-age=86400" } });
  throw new Error("no stand-in answers " + url);
};
const b64u = (b) => Buffer.from(b).toString("base64url");
function idToken(sub, nonce) {
  const now = Math.floor(Date.now() / 1000), f = { tid: TENANT, sub, oid: "00000000-0000-4000-8000-" + sha(sub).slice(0, 12), nonce };
  const fill = (v) => typeof v !== "string" ? v : v === "{now}" ? now : v === "{now+3600}" ? now + 3600
    : v.replace("{clientId}", MS_CLIENT).replace("{tid}", f.tid).replace("{oid}", f.oid).replace("{sub}", f.sub).replace("{nonce}", f.nonce || "")
      .replace("{hd}", "").replace("{uti}", crypto.randomBytes(16).toString("base64url")).replace("{kid}", RSA.kid);
  const header = Object.fromEntries(Object.entries(SHAPES.microsoft.header).map(([k, v]) => [k, fill(v)]));
  const claims = Object.fromEntries(Object.entries(SHAPES.microsoft.claims).map(([k, v]) => [k, fill(v)]));
  if (!nonce) delete claims.nonce;
  Object.assign(claims, { name: "Quill " + sub, preferred_username: sub + "@quillmoor.example.invalid" });
  const h = b64u(JSON.stringify(header)), p = b64u(JSON.stringify(claims));
  return h + "." + p + "." + b64u(crypto.sign("sha256", Buffer.from(h + "." + p), RSA.privateKey));
}

/* ---- the service: the real Worker over a fresh stand-in D1 ------------------------------------------------------------------- */
const SCHEMA = fs.readFileSync(path.join(ROOT, "service", "licence", "schema.sql"), "utf8");
const SERVICEK = (() => {
  const privateKey = crypto.generateKeyPairSync("ed25519").privateKey;
  const pub = crypto.createPublicKey(privateKey).export({ type: "spki", format: "der" }).subarray(-32).toString("hex");
  return { pub, id: "studio-" + sha(Buffer.from(pub, "hex")).slice(0, 16), der: privateKey.export({ type: "pkcs8", format: "der" }).toString("hex") };
})();
let ipN = 0;
function service() {
  const db = standInD1(SCHEMA), now = Date.now();
  const delegation = L.createTestDelegation({ key: { id: SERVICEK.id, pub: SERVICEK.pub }, may: ["licence", "relay-grant"],
    from: now - 10 * DAY, until: now + 300 * DAY }, grantKit.ROOT.privateKey, grantKit.ROOT.id);
  const svc = CORE.makeService({ rules: W.RULES, roots: [GRANT_ROOT_PUB], clock: () => Date.now(), fetch: idpFetch });
  const env = { DB: db, SERVICE_KEY: SERVICEK.der, DELEGATION: JSON.stringify(delegation), HASH_KEY: crypto.randomBytes(32).toString("hex"),
    PROVIDERS: JSON.stringify([{ id: "microsoft", clientId: MS_CLIENT }]) };
  const o = {
    db, env,
    async fetch(url, init) {
      return svc.fetch(new Request(String(url), { method: init.method, body: init.body,
        headers: Object.assign({ "cf-connecting-ip": "198.51.100." + ((++ipN % 250) + 1) }, init.headers || {}) }), env);
    },
    ask: async (route, bytes) => {
      const res = await o.fetch(LICENCE_BASE + route, { method: "POST", headers: { "content-type": "application/json" }, body: bytes });
      return { status: res.status, bytes: Buffer.from(await res.arrayBuffer()) };
    },
    licence(owner) {
      const personOf = (sub) => crypto.createHmac("sha256", Buffer.from(env.HASH_KEY, "hex")).update("etiuda-licence-person" + NL + msIss(TENANT) + NL + sub).digest("hex");
      const id = Number(db.raw.prepare("INSERT INTO licences (key_hash, email_hash, org, seats, updates_until, paid_until, lead_seats, owner) VALUES (?, ?, ?, ?, ?, ?, ?, ?)")
        .run(crypto.randomBytes(32).toString("hex"), "unused", "Quillmoor Works", 4, "2027-11-02", Date.now() + 365 * DAY, 3, personOf(owner)).lastInsertRowid);
      return { id, person: personOf(owner) };
    },
  };
  return o;
}

/* ---- the account's folder and the provider's token address, stood in per account ------------------------------------------- */
const FOLDER = { files: new Map(), refuse: new Set(), noToken: new Set(), asked: [] };
const GRAPH_ROOT = "https://graph.microsoft.com/v1.0/me/drive/special/approot";
function folderAnswer(method, u, headers, body) {
  const auth = String((headers && (headers.authorization || headers.Authorization)) || "");
  const who = /^Bearer folder-(.+)$/.exec(auth);
  FOLDER.asked.push(method + " " + u.split("?")[0]);
  const json = (status, doc) => ({ status, bytes: Buffer.from(JSON.stringify(doc)) });
  if (!who) return json(401, { error: { code: "InvalidAuthenticationToken" } });
  if (FOLDER.refuse.has(who[1])) return json(403, { error: { code: "accessDenied" } });
  const file = GRAPH_ROOT + ":/" + ST.KEY_FILE + ":/content";
  if (method === "GET" && u === GRAPH_ROOT) return json(200, { id: "approot" });
  if (method === "GET" && u === file) { const t = FOLDER.files.get(who[1]); return t === undefined ? json(404, { error: { code: "itemNotFound" } }) : { status: 200, bytes: Buffer.from(t) }; }
  if (method === "PUT" && u.split("?")[0] === file) {
    if (/conflictBehavior=fail/.test(u) && FOLDER.files.has(who[1])) return json(409, { error: { code: "nameAlreadyExists" } });
    FOLDER.files.set(who[1], Buffer.from(body).toString("utf8"));
    return json(201, { id: "f" });
  }
  return json(400, { error: { code: "invalidRequest" } });
}
const TOKEN_AT = "https://login.microsoftonline.com/common/oauth2/v2.0/token";
function tokenAnswer(body) {
  const q = new URLSearchParams(Buffer.from(body).toString("utf8")), who = /^refresh-(.+)$/.exec(String(q.get("refresh_token")));
  const json = (status, doc) => ({ status, bytes: Buffer.from(JSON.stringify(doc)) });
  if (q.get("grant_type") !== "refresh_token" || !who) return json(400, { error: "invalid_grant" });
  const scope = String(q.get("scope") || ""), folder = scope.split(" ").indexOf(LS.FOLDER_SCOPES.microsoft) >= 0;
  if (folder && FOLDER.noToken.has(who[1])) return json(400, { error: "invalid_grant", error_description: "AADSTS65001: The user or administrator has not consented." });
  return json(200, { token_type: "Bearer", scope, expires_in: 3600, access_token: folder ? "folder-" + who[1] : "graph-" + who[1], refresh_token: "refresh-" + who[1], id_token: idToken(who[1]) });
}

/* ---- the shell, loaded with no window -------------------------------------------------------------------------------------- */
const SHELL_VAULT = {
  isEncryptionAvailable: () => true,
  encryptString: (s) => Buffer.from("sealed:" + Buffer.from(String(s), "utf8").reverse().toString("hex"), "utf8"),
  decryptString: (b) => {
    const t = Buffer.from(b).toString("utf8");
    if (!t.startsWith("sealed:")) throw new Error("not sealed here");
    return Buffer.from(t.slice(7), "hex").reverse().toString("utf8");
  },
};
const shellVault = () => ({ available: () => true, seal: (t) => SHELL_VAULT.encryptString(t), open: (b) => SHELL_VAULT.decryptString(b) });
async function labLeadKey() { const pair = await makePair(); return osFile(pair, SHELL_VAULT.encryptString(pair.der)); }
function labSecret(keyFile) {
  const r = readKeyFile(keyFile);
  if (!r || r.kept !== OS_WRAP) throw new Error("the lab's key is kept by the vault");
  return String(SHELL_VAULT.decryptString(Buffer.from(String(r.doc.private), "base64")));
}
/* The Library's list and a catalog's open run for real too, so the legs see what an account lists and what its first open writes. */
const THREAD_VERBS = new Set(["storeCopy", "storeOpen", "handoverTeam", "watchAdmit", "inviteTarget", "teamFacts", "teamKeyBack", "listProjects", "openProject"]);
const thread = async (verb, ...a) => (THREAD_VERBS.has(verb) ? Studio[verb](...a) : {});

async function loadShell(ud, svc, relayT, env0, policyText, opts) {
  const Module = nodeRequire("node:module"), main = path.join(ROOT, "shell", "main.js"), ui = path.join(ROOT, "ui", "index.html");
  const got = { handlers: {}, windows: [], said: [], appOn: {} };
  const bag = (into) => (t, fn) => { (into[t] = into[t] || []).push(fn); };
  class Win {
    constructor() {
      this.wcOn = {}; this.winOn = {};
      this.webContents = { id: 1, on: bag(this.wcOn), once: bag(this.wcOn), send() {}, setWindowOpenHandler() {},
        getURL: () => pathToFileURL(ui).href, reload() {}, forcefullyCrashRenderer() {} };
      got.windows.push(this);
    }
    on(t, fn) { bag(this.winOn)(t, fn); }
    once(t, fn) { bag(this.winOn)(t, fn); }
    isDestroyed() { return false; } isMaximized() { return false; } isMinimized() { return false; }
    close() {} focus() {} restore() {} loadFile() {} show() {} showInactive() {} setMinimumSize() {}
  }
  const wrap = (status, bytes) => ({ status, headers: { get: () => null },
    body: new ReadableStream({ start(c) { if (bytes.length) c.enqueue(new Uint8Array(bytes)); c.close(); } }) });
  const display = { bounds: { x: 0, y: 0, width: 1920, height: 1080 }, workAreaSize: { width: 1920, height: 1032 } };
  const electron = {
    app: { commandLine: { appendSwitch() {}, hasSwitch: () => false, removeSwitch() {} },
      getPath: () => ud, getVersion: () => "0.0.0", getLocale: () => "en-GB",
      requestSingleInstanceLock: () => true, whenReady: () => Promise.resolve(),
      on: (t, fn) => { (got.appOn[t] = got.appOn[t] || []).push(fn); }, quit() {}, exit() {} },
    BrowserWindow: Object.assign(Win, { fromWebContents: () => got.windows[0] || null, getAllWindows: () => got.windows }),
    Menu: { setApplicationMenu() {}, buildFromTemplate: () => ({ popup() {} }) },
    dialog: { showMessageBox: () => Promise.resolve({ response: 0 }), showOpenDialog: () => Promise.resolve({ canceled: true, filePaths: [] }),
      showSaveDialog: () => Promise.resolve({ canceled: true, filePath: "" }) },
    nativeTheme: { themeSource: "system", shouldUseDarkColors: false },
    clipboard: { writeText() {} }, safeStorage: (opts && opts.safeStorage) || SHELL_VAULT,
    screen: { getAllDisplays: () => [display], getPrimaryDisplay: () => display, on() {}, removeListener() {} },
    session: { defaultSession: { setPermissionRequestHandler() {}, setPermissionCheckHandler() {}, setDevicePermissionHandler() {},
      setSpellCheckerLanguages() {}, setSpellCheckerDictionaryDownloadURL() {}, setSpellCheckerEnabled() {} } },
    /* The recycle bin stood in by a folder of the lab, so a removal leaves the catalogs folder as it would. */
    shell: { openPath: () => Promise.resolve(""), trashItem: (p) => { fs.renameSync(p, path.join(LAB, "bin-" + hex(6))); return Promise.resolve(); } },
    ipcMain: { handle: (ch, fn) => { got.handlers[ch] = fn; }, on() {} },
    net: { fetch: async (url, init) => {
      const u = String(url), method = String(init && init.method), body = init && init.body ? Buffer.from(init.body) : Buffer.alloc(0);
      /* A computer off line reaches nothing: the licence service, the folder and the provider are as far as the relay. */
      if (relayT.down) throw new Error("the lab's computer is off line");
      if (u.indexOf(LICENCE_BASE) === 0) {
        const res = await svc.fetch(u, init);
        return wrap(res.status, Buffer.from(await res.arrayBuffer()));
      }
      if (u.indexOf("https://graph.microsoft.com/v1.0/me/drive/") === 0) { const r = folderAnswer(method, u, init && init.headers, body); return wrap(r.status, r.bytes); }
      if (u === TOKEN_AT || /^https:\/\/login\.microsoftonline\.com\/[^/]+\/oauth2\/v2\.0\/token$/.test(u)) { const r = tokenAnswer(body); return wrap(r.status, r.bytes); }
      const r = await relayT.request(method, u, init && init.headers, init && init.body);
      return wrap(r.status, Buffer.from(r.bytes));
    } },
  };
  const quiet = { on() {}, unref() {}, kill() {}, pid: 0, stdout: { on() {} }, stderr: { on() {} }, stdin: { end() {}, write() {} } };
  const cp = { execFileSync: (file, args) => (/reg\.exe$/i.test(String(file)) && Array.isArray(args) && args[1] === "HKLM\\SOFTWARE\\Policies\\Etiuda" ? String(policyText || "") : ""), execSync: () => "", spawnSync: () => ({ status: 0, stdout: "", stderr: "" }),
    execFile: () => quiet, spawn: () => quiet, exec: () => quiet, fork: () => quiet };
  const env = Object.assign({ STUDIO_NO_PROXY_SERVER: "off", STUDIO_TEST_OFFSCREEN: "1", XDG_CURRENT_DESKTOP: "GNOME" }, env0);
  Object.assign(env, await seatEnv(ud, true, env0, grantKit.ROOT.privateKey), env0);
  const was = {};
  for (const k of Object.keys(env)) { was[k] = process.env[k]; if (env[k] === null) delete process.env[k]; else process.env[k] = env[k]; }
  dropEntry(nodeRequire.resolve(path.join(ROOT, "src", "wire.cjs")));
  const load = Module._load, write = process.stderr.write, before = cacheMark();
  Module._load = function (req) {
    if (req === "electron") return electron;
    if (req === "node:child_process" || req === "child_process") return cp;
    if (/studio-thread\.cjs$/.test(req)) return { call: (verb, ...a) => thread(verb, ...a) };
    return load.apply(this, arguments);
  };
  process.stderr.write = (s) => { const line = String(s); if (/^studio {2}/.test(line)) { got.said.push(line.trim()); return true; } return write.call(process.stderr, s); };
  const restore = () => {
    if (restore.did) return;
    restore.did = true;
    Module._load = load; process.stderr.write = write;
    dropSince(before);
    for (const k of Object.keys(was)) { if (was[k] === undefined) delete process.env[k]; else process.env[k] = was[k]; }
  };
  let opened = false;
  try {
    dropEntry(main);
    got.mod = nodeRequire(main);
    nodeRequire(path.join(ROOT, "src", "wire.cjs")).relayConnect = relayT.connect;
    for (let i = 0; i < 1250 && !got.windows.length; i++) await wait(20);
    opened = got.windows.length > 0;
  } finally { if (!opened) restore(); }
  /* The shell's module stays loaded for the leg's own calls: its exports are kept, the require hook let go. */
  restore();
  got.win = got.windows[0] || null;
  got.fire = async (t, ...a) => { for (const fn of ((got.win && got.win.winOn[t]) || [])) await fn(...a); };
  got.event = { senderFrame: { parent: null, url: pathToFileURL(ui).href }, sender: got.win && got.win.webContents };
  got.ask = (ch, ...a) => got.handlers[ch](got.event, ...a);
  got.done = async () => { for (const fn of got.appOn["will-quit"] || []) { try { await fn(); } catch { /* already gone */ } } };
  return got;
}

/* ---- the computers ---------------------------------------------------------------------------------------------------------- */
const RING = { format: 1, kind: "etiuda-ring", keys: [] };
/* The hash standing for the account `sub`, as the shell's sign-in keeps it (src/licence-client.mjs accountOf): one per account. */
const labPerson = (sub) => crypto.createHash("sha256").update("lab-issuer" + NL + String(sub)).digest("hex").slice(0, 32);
/* Signed in as the shell's own sign-in leaves a Studio, with the refresh token the provider stand-in answers for `sub`. */
async function signedIn(svc, ud, keyAt, sub) {
  const open = unlockKey(readKeyFile(keyAt), labSecret(keyAt)), seed = crypto.randomBytes(32).toString("hex");
  const signed = await Client.signIn(svc.ask, open, "microsoft", idToken(sub, await RQ.signinNonce(open.public, seed)), Date.now(), seed);
  fs.writeFileSync(path.join(ud, "licence-service.json"), JSON.stringify(Object.assign({ by: "signin", lead: open.public, provider: "microsoft",
    checked: Date.now(), tried: Date.now(), refreshSealed: Buffer.from(SHELL_VAULT.encryptString("refresh-" + sub)).toString("base64") }, Client.keepWho({}, signed),
    { signinPerson: labPerson(sub) })));
  return signed;
}
/* Computer A: a team leader's Studio leading one relay team, a desk of the team on its roster holding its wrap, one edition published. */
async function computerA(world, svc, lab) {
  const ud = path.join(lab, "a-ud");
  fs.mkdirSync(ud, { recursive: true });
  const keyAt = path.join(ud, "signing-key.json"), lead = await labLeadKey();
  fs.writeFileSync(keyAt, JSON.stringify(lead, null, 1) + NL);
  placeGrant(keyAt, lead.public);
  const pass = labSecret(keyAt), teamsFile = K.teamsFile(ud), vault = shellVault(), rt = Relay.relayId(), teamId = "t-" + hex(8), teamKey = crypto.randomBytes(32);
  K.keepTeamKey(teamsFile, vault, teamId, 1, teamKey);
  const mirror = K.keepRelay(teamsFile, teamId, rt, Relay.RELAY_URL);
  fs.mkdirSync(mirror, { recursive: true });
  const made = await Studio.newProject(path.join(lab, "a-projects"), "Quillmoor Desk", [{ code: "en", name: "English" }]);
  const dir = made && made.dir ? made.dir : made;
  const shelf = (await Studio.addTag(dir, "shelf", { en: "Openers" })).tag.id;
  await Studio.addCard(dir, shelf, "Warm opening", "Good morning, and welcome to Quillmoor.");
  Studio.setPublishFolder(dir, mirror);
  await olderFolderTeam(dir, { relay: true, key: keyAt, passphrase: pass, teamId, teamKeys: K.teamKeysOf(teamsFile, vault) });
  /* The catalog names its relay team, as one started on the relay does, so each computer it travels to publishes into its own mirror
     (src/team-store.mjs folderHere) whatever folder the shared project.json last recorded. */
  const pj = JSON.parse(fs.readFileSync(path.join(dir, "project.json"), "utf8"));
  fs.writeFileSync(path.join(dir, "project.json"), JSON.stringify(Object.assign(pj, { relay: { rt, url: Relay.RELAY_URL, lead: lead.public } }), null, 1) + NL);
  const desk = Object.assign(keyPair(true), { box: boxPair() });
  let team = withDesk((await heldTeam(mirror, { key: keyAt })).team, { id: desk.keyId, key: desk.pub, box: desk.box.pub });
  team.roster.find((e) => e.desk.id === desk.keyId).wrap = Engine.hpkeRules().wrapTeamKey(teamKey, desk.box.pub, teamId, 1, desk.keyId);
  const written = (await writeTeam(mirror, withChannel(team, { kind: "relay", rt, url: Relay.RELAY_URL }, RING), { key: keyAt, passphrase: pass })).team;
  K.chooseSealed(teamsFile, teamId, true, mirror, written);
  await Studio.publishProject(dir, { notes: "Edition one.", leadKey: keyAt, teamKeys: K.teamKeysOf(teamsFile, vault), key: keyAt, passphrase: pass, ...(await licensedOpts()) });
  const signed = await signedIn(svc, ud, keyAt, "quill-lead");
  /* The catalogs folder the shell lists, named in its store as a folder the person chose (the lab's environment is gone once it loads). */
  fs.writeFileSync(path.join(ud, "studio.json"), JSON.stringify({ root: path.join(lab, "a-projects") }));
  const relayT = world.transport("a");
  const shell = await loadShell(ud, svc, relayT, { STUDIO_PROJECTS: path.join(lab, "a-projects"), STUDIO_SIGNING_KEY: keyAt,
    STUDIO_RELAY_ROOT: GRANT_ROOT_PUB, STUDIO_VENDOR_KEY: GRANT_ROOT_PUB, COMPUTERNAME: "LAPTOP-QUILL" });
  return { ud, keyAt, lead, teamsFile, vault, rt, teamId, teamKey, mirror, dir, desk, signed, shell, relayT };
}
/* Another computer of a person: a fresh profile whose key was made at activation and has signed nothing (the store's keyMade). */
async function computerOf(world, svc, lab, name, sub, o) {
  const ud = path.join(lab, name + "-ud");
  fs.mkdirSync(ud, { recursive: true });
  const keyAt = path.join(ud, "signing-key.json"), lead = await labLeadKey();
  fs.writeFileSync(keyAt, JSON.stringify(lead, null, 1) + NL);
  let store0 = {};
  try { store0 = JSON.parse(fs.readFileSync(path.join(ud, "studio.json"), "utf8")); } catch { store0 = {}; }
  fs.writeFileSync(path.join(ud, "studio.json"), JSON.stringify(Object.assign({}, store0, { keyMade: { pub: lead.public, relay: [] }, root: path.join(lab, name + "-projects") })));
  const signed = await signedIn(svc, ud, keyAt, sub);
  /* `o.leads` puts a relay team of this key's in its teams file, as a Studio that leads one holds it. */
  if (o && o.leads) { const id = "t-" + hex(8); K.keepTeamKey(K.teamsFile(ud), shellVault(), id, 1, crypto.randomBytes(32)); K.keepRelay(K.teamsFile(ud), id, Relay.relayId(), Relay.RELAY_URL); }
  const relayT = world.transport(name + "-" + hex(2));
  const shell = await shellOf(world, svc, lab, name, ud, keyAt, relayT, o && o.policy, o);
  return { ud, keyAt, lead, teamsFile: K.teamsFile(ud), vault: shellVault(), signed, shell, relayT, name, policy: o && o.policy };
}
/* The same computer's Studio started again (as a relaunch starts it), on its own profile and transport. */
function shellOf(world, svc, lab, name, ud, keyAt, relayT, policy, opts) {
  return loadShell(ud, svc, relayT, { STUDIO_PROJECTS: path.join(lab, name + "-projects"), STUDIO_SIGNING_KEY: keyAt,
    STUDIO_RELAY_ROOT: GRANT_ROOT_PUB, STUDIO_VENDOR_KEY: GRANT_ROOT_PUB }, policy, opts);
}
const svcState = (c) => { try { return JSON.parse(fs.readFileSync(path.join(c.ud, "licence-service.json"), "utf8")); } catch { return {}; } };
/* THE CATALOGS (src/catalog-travel.cjs): each catalog folder under `root` by its id, read as a person's Studio lists it. */
function catalogsIn(root) {
  const out = {};
  let names = [];
  try { names = fs.readdirSync(root).sort(); } catch { names = []; }
  for (const n of names) { try { const id = JSON.parse(fs.readFileSync(path.join(root, n, "project.json"), "utf8")).id; if (id && !out[id]) out[id] = path.join(root, n); } catch { /* not a catalog */ } }
  return out;
}
const projectOf = (dir) => { try { const p = JSON.parse(fs.readFileSync(path.join(dir, "project.json"), "utf8")); delete p.opened; return p; } catch { return null; } };
const keyPub = (c) => { try { return readKeyFile(c.keyAt).public; } catch { return ""; } };
/* A look, then the store's tending until `done` holds (each round a look and a wait for the channel). */
async function lookUntil(c, done, rounds) {
  for (let i = 0; i < (rounds || 12); i++) {
    await c.shell.mod.leadStoreLook(i === 0);
    const ls = c.shell.mod.leadStoreOf(), ch = ls.channel();
    if (ch) { ch.kick(); await ch.idle(); await ls.tend(); }
    if (await done()) return true;
    await wait(150);
  }
  return false;
}

/* ---- what the legs read --------------------------------------------------------------------------------------------------- */
/* A secret in every plain form a file could hold it, as hex, base64 and base64url, and its last 32 bytes raw: for the signing key, its
   PKCS#8 DER and the seed those bytes are; for a team key, the key itself. */
function formsOf(hexText) {
  const all = Buffer.from(hexText, "hex"), seedB = all.subarray(-32), seed = seedB.toString("hex");
  return { text: [hexText, seed, all.toString("base64"), seedB.toString("base64"), all.toString("base64url"), seedB.toString("base64url")], seed: seedB };
}
function fieldsOf(text, forms) {
  let j = null;
  try { j = JSON.parse(text); } catch { return ["(not JSON)"]; }
  const out = [];
  const go = (v, at) => {
    if (typeof v === "string") { if (forms.some((f) => v.indexOf(f) >= 0)) out.push(at || "(whole)"); }
    else if (v && typeof v === "object") for (const k of Object.keys(v)) go(v[k], at ? at + "." + k : k);
  };
  go(j, "");
  return out;
}
/* Every file under `root` holding the private part in a plain form, by its path under root and the JSON fields that hold it. */
function clearHits(root, forms) {
  const out = [];
  const walk = (d) => {
    let list = [];
    try { list = fs.readdirSync(d, { withFileTypes: true }); } catch { return; }
    for (const e of list) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) { walk(p); continue; }
      const b = fs.readFileSync(p), t = b.toString("utf8");
      if (forms.text.some((f) => t.indexOf(f) >= 0) || b.indexOf(forms.seed) >= 0)
        out.push({ file: path.relative(root, p).split(path.sep).join("/"), fields: fieldsOf(t, forms.text) });
    }
  };
  walk(root);
  return out;
}
/* Every file under a mirror by its path and sha256. */
function mirrorFiles(mirror) {
  const out = {};
  const walk = (d, rel) => {
    let list = [];
    try { list = fs.readdirSync(d, { withFileTypes: true }); } catch { return; }
    for (const e of list) {
      const r = rel ? rel + "/" + e.name : e.name;
      if (e.isDirectory()) walk(path.join(d, e.name), r);
      else out[r] = sha(fs.readFileSync(path.join(d, e.name)));
    }
  };
  walk(mirror, "");
  return out;
}
/* The channel's own record of what the relay acknowledged, by a mirror path: {sha, owe} or null. */
function sentAt(mirror, rel) {
  let s = null;
  try { s = JSON.parse(fs.readFileSync(mirror + ".json", "utf8")); } catch { s = null; }
  const sent = s && s.sent && typeof s.sent === "object" ? s.sent : {}, k = CHAN.pathKey(rel);
  return Object.prototype.hasOwnProperty.call(sent, k) ? sent[k] : null;
}
const acked = (mirror, rel, h) => { const r = sentAt(mirror, rel); return !!r && r.owe !== true && r.del !== true && r.sha === h; };
const refused503 = () => ({ status: 503, header: () => null, bytes: Buffer.from("{}") });
const OFF = "HKEY_LOCAL_MACHINE\\SOFTWARE\\Policies\\Etiuda\r\n    Managed    REG_DWORD    0x1\r\n    PersonalStore    REG_SZ    off\r\n";

/* ---- the legs ---------------------------------------------------------------------------------------------------------------- */
async function legs() {
  const world = await relayWorld(), svc = service(), lab = path.join(LAB, "e2e-" + hex(3));
  fs.mkdirSync(lab, { recursive: true });
  svc.licence("quill-lead");
  const shells = [];
  try {
    const A = await computerA(world, svc, lab);
    shells.push(A.shell);
    const lsA = () => A.shell.mod.leadStoreOf();
    const shownHeld = async (c) => ((await c.shell.mod.leadStoreShown()) || {}).held === true;
    const aHeld = await lookUntil(A, () => shownHeld(A), 16);
    const forms = formsOf(labSecret(A.keyAt)), teamForms = formsOf(A.teamKey.toString("hex"));

    /* s3c, s3i: A signed in, its store on and holding its place. */
    const aHits = clearHits(A.ud, forms), aTeamHits = clearHits(A.ud, teamForms);
    const sealedNames = ["signing-key.json", "teams.json", LS.STATE_NAME, LS.OWN_NAME];
    const sealedThere = sealedNames.filter((n) => fs.existsSync(path.join(A.ud, n)));
    check(aHeld && lsA().now().state === "on" && sealedThere.length === 4 && readKeyFile(A.keyAt).kept === OS_WRAP
      && !aHits.concat(aTeamHits).some((h) => sealedNames.indexOf(h.file) >= 0),
      "s3c control: signed in with the store on, the signing key file, the teams file and the store's state hold the signing key's private part "
      + "and the team key only sealed: "
      + short({ held: aHeld, look: lsA().now(), files: sealedThere, kept: readKeyFile(A.keyAt).kept }));
    check(aHeld && aHits.length === 0 && aTeamHits.length === 0,
      "s3i signed in with the store on, no plain file under Studio's data folder holds the signing key's private part or the team key: "
      + short({ key: aHits, teamKey: aTeamHits }));

    /* s5c: A writes its team again (a higher rev, acknowledged by the relay); the file it replaced is refused under the floor. */
    const TF = Engine.teamRules().V2_TEAM_FILE;
    const teamOld = fs.readFileSync(path.join(A.mirror, TF));
    const cur = (await heldTeam(A.mirror, { key: A.keyAt })).team;
    await writeTeam(A.mirror, withName(cur, "Quillmoor Second"), { key: A.keyAt, passphrase: labSecret(A.keyAt) });
    const teamNewSha = sha(fs.readFileSync(path.join(A.mirror, TF)));
    const teamUp = await until(async () => { await A.shell.fire("focus"); await wait(200); return acked(A.mirror, TF, teamNewSha); }, 30000);
    const floorBefore = revFloor(A.keyAt, A.teamId);
    const probeBefore = path.join(lab, "probe-before");
    fs.mkdirSync(probeBefore, { recursive: true });
    fs.writeFileSync(path.join(probeBefore, TF), teamOld);
    const before = await heldTeam(probeBefore, { key: A.keyAt });
    check(teamUp && !!floorBefore && !before.team && before.older === true,
      "s5c control: before sign-out, a team file older than one this Studio wrote is refused under the floor: "
      + short({ up: teamUp, floor: floorBefore, team: !!before.team, older: before.older === true }));

    /* s1c: a catalog the store has not taken is counted by Sign out's state. */
    const storeRt = lsA().keys().rt;
    A.relayT.answer = async (m, u, h) => (String(m).toUpperCase() !== "GET" && String(u).indexOf("/t/" + storeRt + "/") >= 0 && h && h["etiuda-blob"] ? refused503() : null);
    const cMade = await Studio.newProject(path.dirname(A.dir), "Quillmoor Counted", [{ code: "en", name: "English" }]);
    const cState = await A.shell.ask("studio:licence-signout", "state");
    A.relayT.answer = null;
    const cHeld = await lookUntil(A, () => shownHeld(A), 20);
    check(!!cMade && !!cState && cState.keeps === false && cState.owed >= 1 && cState.reach === "" && cHeld,
      "s1c control: a catalog the store has not taken is counted by Sign out's state, and reaches the store after: " + short({ state: cState, heldAfter: cHeld }));

    /* s1: the team's relay refuses every call, the store answers; A publishes, the store takes the catalog's change; then Sign out. */
    A.relayT.answer = async (m, u) => (String(u).indexOf("/t/" + A.rt + "/") >= 0 ? refused503() : null);
    const mirrorWas = mirrorFiles(A.mirror);
    const pub2 = await Studio.publishProject(A.dir, { notes: "Edition two.", leadKey: A.keyAt, teamKeys: K.teamKeysOf(A.teamsFile, A.vault), key: A.keyAt,
      passphrase: labSecret(A.keyAt), ...(await licensedOpts()) }).catch((e) => ({ error: String(e && e.message) }));
    for (let i = 0; i < 3; i++) { await A.shell.fire("focus"); await wait(300); }
    const mirrorNow = mirrorFiles(A.mirror);
    const outbox = Object.keys(mirrorNow).filter((r) => mirrorWas[r] !== mirrorNow[r] && !acked(A.mirror, r, mirrorNow[r]));
    const pHeld = await lookUntil(A, () => shownHeld(A), 20);
    const pState = await A.shell.ask("studio:licence-signout", "state");
    const pOut = await A.shell.ask("studio:licence-signout");
    /* A sign-out that counted the outbox waits and marks nothing: no wait for a mark that cannot come. */
    const marked = pState.owed > 0 ? false : await until(async () => svcState(A).by !== "signin" && fs.existsSync(path.join(A.ud, ".clear-pending")), 45000);
    await A.shell.done();
    A.shell = await shellOf(world, svc, lab, "a", A.ud, A.keyAt, A.relayT);
    shells.push(A.shell);
    const mirrorAfter = mirrorFiles(A.mirror), revsCleared = !fs.existsSync(path.join(A.ud, "team-revs.json"));
    const lost = outbox.filter((r) => mirrorAfter[r] !== mirrorNow[r]);
    check(!pub2.error && outbox.length > 0 && lost.length === 0,
      "s1 an edition waiting in the team's outbox, the store reached: after Sign out and the next start the outbox still holds it: "
      + short({ published: !pub2.error, outbox, storeHeld: pHeld, state: pState, signedOut: svcState(A).by !== "signin", marked, lost,
        mirrorLeft: fs.existsSync(A.mirror) }));
    /* Where the sign-out waited, the relay answers again, the outbox reaches it, and the sign-out that clears goes ahead, so s5 meets
       the computer it is about. */
    A.relayT.answer = null;
    let clearedLater = false;
    if (!marked && !lost.length) {
      await until(async () => { await A.shell.fire("focus"); await wait(300); return outbox.every((r) => acked(A.mirror, r, mirrorNow[r])); }, 30000);
      await A.shell.ask("studio:licence-signout");
      await until(async () => svcState(A).by !== "signin" && fs.existsSync(path.join(A.ud, ".clear-pending")), 45000);
      await A.shell.done();
      A.shell = await shellOf(world, svc, lab, "a", A.ud, A.keyAt, A.relayT);
      shells.push(A.shell);
      clearedLater = !fs.existsSync(path.join(A.ud, "team-revs.json")) && !fs.existsSync(A.mirror);
    }
    await A.shell.done();

    /* s5: the same account signs in on the same computer again and holds its key and team; the older team file is put to it. */
    const A2 = await computerOf(world, svc, lab, "a", "quill-lead");
    shells.push(A2.shell);
    const a2Back = await lookUntil(A2, async () => keyPub(A2) === A.lead.public && !!K.keptTeam(A2.teamsFile, A.teamId), 20);
    const floorAfter = revFloor(A2.keyAt, A.teamId);
    const probeAfter = path.join(lab, "probe-after");
    fs.mkdirSync(probeAfter, { recursive: true });
    fs.writeFileSync(path.join(probeAfter, TF), teamOld);
    const after = await heldTeam(probeAfter, { key: A2.keyAt });
    check(a2Back && !after.team && after.older === true,
      "s5 after a sign-out that clears and the same account's sign-in again (the relay serving its current team file), the older team file is "
      + "still refused: " + short({ back: a2Back, revsCleared: revsCleared || clearedLater, floorBefore, floorAfter, accepted: !!after.team, older: after.older === true, reason: after.reason }));

    /* s3, run last: B's sign-out ends at the licence service the signing key B took from A (signOutNow, keyEndedAtSignOut).
       B joins the person's store, taking A's key, then starts again under PersonalStore off, and signs out keeping everything. */
    const B = await computerOf(world, svc, lab, "b", "quill-lead");
    shells.push(B.shell);
    const lsB = () => B.shell.mod.leadStoreOf();
    const bOn = await lookUntil(B, async () => keyPub(B) === A.lead.public && !!K.keptTeam(B.teamsFile, A.teamId)
      && lsB().places().some((p) => p.by === lsB().me().id && p.pub === A.lead.public) && (await shownHeld(B)), 20);
    const bLook = lsB().now(), bRt = lsB().keys() ? lsB().keys().rt : "";
    await B.shell.done();
    B.shell = await shellOf(world, svc, lab, "b", B.ud, B.keyAt, B.relayT, OFF);
    shells.push(B.shell);
    await B.shell.mod.leadStoreLook(false);
    const bOff = lsB().now();
    const bState = await B.shell.ask("studio:licence-signout", "state");
    const bOut = await B.shell.ask("studio:licence-signout");
    const bKept = !!bOut && !bOut.error && svcState(B).by !== "signin" && !fs.existsSync(path.join(B.ud, ".clear-pending")) && keyPub(B) === A.lead.public;
    const bHits = clearHits(B.ud, forms), bTeamHits = clearHits(B.ud, teamForms);
    check(bOn && bKept && bHits.length === 0 && bTeamHits.length === 0,
      "s3 a look reached on, PersonalStore turned off, Sign out kept everything: no plain file under Studio's data folder holds the signing key's "
      + "private part or the team key: " + short({ on: bOn, look: bLook, off: bOff, state: bState, kept: bKept, key: bHits.map((h) => h.file.split("/").slice(-2).join("/") + " " + h.fields), teamKey: bTeamHits.map((h) => h.file.split("/").slice(-2).join("/") + " " + h.fields) }));
    const bMirror = bRt ? path.join(B.ud, LS.MIRROR_DIR, bRt) : "";
    check(!!bRt && bKept && !fs.existsSync(bMirror) && !fs.existsSync(bMirror + ".json"),
      "s3m a sign-out that keeps everything leaves no mirror of the person's store: " + short({ rt: !!bRt, kept: bKept, mirrorLeft: !!bMirror && fs.existsSync(bMirror) }));
    await B.shell.done();

    /* s3s: an older build's place, its copy in the clear, planted in B's store mirror beside a sealed one in another store's; the next
       start removes the clear one and its channel record, and leaves the sealed one and the signing key file. */
    const oldRt = hex(16), keptRt = hex(16), oldBy = "k-" + hex(8), keptBy = "k-" + hex(8);
    const oldAt = path.join(B.ud, LS.MIRROR_DIR, oldRt, "desks", oldBy, LS.PLACE_NAME), keptAt = path.join(B.ud, LS.MIRROR_DIR, keptRt, "desks", keptBy, LS.PLACE_NAME);
    fs.mkdirSync(path.dirname(oldAt), { recursive: true });
    fs.mkdirSync(path.dirname(keptAt), { recursive: true });
    fs.writeFileSync(oldAt, JSON.stringify({ kind: LS.PLACE_KIND, format: 2, by: oldBy, t: Date.now(), gen: 1, pub: A.lead.public,
      copy: { kind: "etiuda-studio-key-carried", format: 1, public: A.lead.public, der: labSecret(A.keyAt), epochs: [{ team: A.teamId, epoch: 1, key: A.teamKey.toString("hex") }] }, host: "", opened: 0 }));
    fs.writeFileSync(path.join(B.ud, LS.MIRROR_DIR, oldRt + ".json"), "{}");
    fs.writeFileSync(keptAt, LS.placeText({ by: keptBy, t: Date.now(), gen: 1, pub: A.lead.public, copy: { kind: "x" }, host: "" }, hex(32)));
    const planted = clearHits(B.ud, forms).length > 0 && clearHits(B.ud, teamForms).length > 0;
    B.shell = await shellOf(world, svc, lab, "b", B.ud, B.keyAt, B.relayT, OFF);
    shells.push(B.shell);
    const sHits = clearHits(B.ud, forms), sTeamHits = clearHits(B.ud, teamForms);
    check(planted && sHits.length === 0 && sTeamHits.length === 0 && !fs.existsSync(oldAt) && !fs.existsSync(path.join(B.ud, LS.MIRROR_DIR, oldRt + ".json"))
      && fs.existsSync(keptAt) && keyPub(B) === A.lead.public && readKeyFile(B.keyAt).kept === OS_WRAP,
      "s3s an older build's place holding the keys in the clear in the store's mirror is gone after the next start, a sealed place and the "
      + "sealed signing key file stay: " + short({ planted, key: sHits.map((h) => h.file), teamKey: sTeamHits.map((h) => h.file), oldLeft: fs.existsSync(oldAt),
        sealedKept: fs.existsSync(keptAt), keyKept: keyPub(B) === A.lead.public }));
    await B.shell.done();

    skip("s6 a catalog marked to no account travels with the first account signed in here (src/catalog-travel.cjs catalogsHere): a product question, not a leg");
  } finally {
    for (const s of shells) { try { await s.done(); } catch { /* already gone */ } }
  }
}

/* ---- THE SHARED SIGNING KEY: one computer's sign-out ends that computer's part only --------------------------------------- */
/* A world of its own: computer A leading its team, computer C of the same person having taken A's signing key from the store. */
async function sharingPair(tag) {
  const world = await relayWorld(), svc = service(), lab = path.join(LAB, tag + "-" + hex(3));
  fs.mkdirSync(lab, { recursive: true });
  const lic = svc.licence("quill-lead");
  const A = await computerA(world, svc, lab);
  const shownHeld = async (c) => ((await c.shell.mod.leadStoreShown()) || {}).held === true;
  const aHeld = await lookUntil(A, () => shownHeld(A), 16);
  const C = await computerOf(world, svc, lab, "c", "quill-lead");
  const lsC = () => C.shell.mod.leadStoreOf();
  const cOn = await lookUntil(C, async () => keyPub(C) === A.lead.public && !!K.keptTeam(C.teamsFile, A.teamId)
    && lsC().places().some((p) => p.by === lsC().me().id && p.pub === A.lead.public) && (await shownHeld(C)), 20);
  /* A reads C's place, so each holds the other's. */
  const aSees = await lookUntil(A, async () => A.shell.mod.leadStoreOf().places().some((p) => p.by === lsC().me().id), 12);
  return { world, svc, lab, lic, A, C, ready: aHeld && cOn && aSees };
}
/* What the licence service holds of a signing key: its binding, whether it is named freed, the notices to its teams' relays, its doors. */
function keyAtService(svc, pub) {
  const one = (q) => svc.db.raw.prepare(q).get(pub);
  return { bound: !!one("SELECT lead FROM bindings WHERE lead = ?"), freed: !!one("SELECT desk_key FROM freed_desks WHERE desk_key = ?"),
    notices: one("SELECT COUNT(*) AS n FROM freed_notices WHERE desk_key = ?").n, doors: one("SELECT COUNT(*) AS n FROM doors WHERE lead = ?").n };
}
async function signedOutHere(c) {
  await c.shell.ask("studio:licence-signout");
  return until(async () => svcState(c).by !== "signin", 45000);
}
async function keyLegs() {
  const shells = [];
  try {
    /* k1, k2: C signs out, then A, the last computer holding the key. */
    const P = await sharingPair("k12");
    shells.push(P.A.shell, P.C.shell);
    const before = keyAtService(P.svc, P.A.lead.public);
    const cOut = await signedOutHere(P.C);
    const cAfter = keyAtService(P.svc, P.A.lead.public);
    await P.A.shell.mod.leadStoreLook(false);
    const aLook = P.A.shell.mod.leadStoreOf().now();
    /* A's relay team after C's sign-out: one sync, and what the relay answered it. */
    const said0 = P.A.shell.said.length;
    for (let i = 0; i < 2; i++) { await P.A.shell.fire("focus"); await wait(300); }
    const aRelay = P.A.shell.said.slice(said0).filter((l) => /relay of team/.test(l)).map((l) => l.slice(0, 160));
    check(P.ready && cOut && before.bound && cAfter.bound && !cAfter.freed && cAfter.notices === 0 && !!aLook && aLook.state === "on",
      "k1 computer C, holding the signing key A made, signs out: the key stands at the licence service and A's next look at the store is on: "
      + short({ ready: P.ready, cOut, before, after: cAfter, aLook, aRelay }));
    const aOut = await signedOutHere(P.A);
    const aAfter = keyAtService(P.svc, P.A.lead.public);
    check(P.ready && cOut && aOut && !aAfter.bound && aAfter.freed,
      "k2 then A, the last computer holding the key, signs out: the key is ended at the licence service: " + short({ aOut, after: aAfter }));
    await P.A.shell.done(); await P.C.shell.done();

    /* k3: the owner's Sign out everywhere ends the key at once, though both computers hold it. */
    const Q2 = await sharingPair("k3");
    shells.push(Q2.A.shell, Q2.C.shell);
    const open = unlockKey(readKeyFile(Q2.A.keyAt), labSecret(Q2.A.keyAt)), t = Date.now();
    const persons = [crypto.createHmac("sha256", Buffer.from(Q2.svc.env.HASH_KEY, "hex")).update("etiuda-licence-person-out" + NL + Q2.lic.id + NL + Q2.lic.person).digest("hex")];
    /* The owner's act names its licence by its public reference, signed as the bytes' last line. */
    const licence = crypto.createHmac("sha256", Buffer.from(Q2.svc.env.HASH_KEY, "hex")).update("etiuda-licence-ref" + NL + Q2.lic.id).digest("hex").slice(0, 32);
    const sig = crypto.sign(null, Buffer.from(RQ.personSignoutBytes({ persons, lead: open.public, t, licence })), open.privateKey).toString("hex");
    const ev = await Q2.svc.ask("person/signout", Buffer.from(JSON.stringify({ persons, lead: open.public, t, licence, sig })));
    const evAfter = keyAtService(Q2.svc, Q2.A.lead.public);
    await Q2.A.shell.mod.leadStoreLook(false);
    const evLook = Q2.A.shell.mod.leadStoreOf().now();
    check(Q2.ready && ev.status === 200 && evAfter.freed && !!evLook && evLook.state !== "on",
      "k3 Sign out everywhere ends the shared key at once, both computers still holding it: A's next look at the store is not on: "
      + short({ ready: Q2.ready, status: ev.status, after: evAfter, look: evLook }));
  } finally {
    for (const s of shells) { try { await s.done(); } catch { /* already gone */ } }
  }
}

async function main() {
  try { await legs(); }
  catch (e) { check(false, "travel-faults threw: " + (e && e.stack ? e.stack.split("\n").slice(0, 5).join(" / ") : e)); }
  try { await keyLegs(); }
  catch (e) { check(false, "travel-faults' key legs threw: " + (e && e.stack ? e.stack.split("\n").slice(0, 5).join(" / ") : e)); }
  /* The plants' child runs every leg (the legs share one world), and its plant's leg is judged by name. */
  if (!ONLY) {
    copyPlants({ root: ROOT, self: SELF, label: "travel-faults", onlyVar: "TRAVEL_FAULTS_ONLY", timeout: 300000, check, skip, plants: [
      { mark: "ls-sweep-start", leg: "s3s", rel: "shell/main.js", line: "" },
      { mark: "ls-forget-mirror", leg: "s3m", rel: "src/lead-store.cjs", line: "" },
      { mark: "so-relay-owed", leg: "s1", rel: "shell/main.js", line: "" },
      { mark: "so-key-shared", leg: "k1", rel: "shell/main.js", line: "" },
      { mark: "ls-holders", leg: "k1", rel: "src/lead-store.cjs", line: "" },
      { mark: "ls-out-mark", leg: "k2", rel: "src/lead-store.cjs", line: "" },
    ] });
  }
  process.stdout.write("#counts checks=" + asserted + " skipped=" + skipped + " failed=" + failed + " expected=" + EXPECTED + NL);
  if (!ONLY && asserted + skipped !== EXPECTED) {
    process.stdout.write("SUITE DID NOT COMPLETE: " + (asserted + skipped) + " of " + EXPECTED + " checks ran" + NL);
    return 78;
  }
  process.stdout.write("travel-faults  " + asserted + " assertion(s), " + skipped + " skipped, " + failed + " failure(s)" + NL);
  return Math.min(failed, 63);
}

main().then((c) => process.exit(c), (e) => { process.stderr.write(String(e && e.stack || e) + NL); process.exit(2); });
