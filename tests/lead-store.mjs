/* A TEAM LEADER'S STUDIO IN THEIR OWN STORE (src/lead-store.cjs).
 *
 *     node tests/lead-store.mjs        exit code is the number of failed checks, capped at 63; 78 where it did not complete
 *
 * gate-kind: node
 *
 * THE CRITERION: a team leader signs in to Studio on a second computer, or a new one, and has their signing key and every team after
 * sign-in, with nothing typed and nothing chosen; only a seated team leader gets them; a Studio whose folder is refused stays signed in
 * and works on its computer alone, saying so.
 *
 * WHAT RUNS, AND WHAT IS STOOD IN: the licence service is its real Worker over tests/d1-stand-in.mjs, as tests/invite-e2e.mjs runs it,
 * under the pinned relay's test root; Studio is shell/main.js loaded with no window, twice and more, one profile each, as invite-e2e
 * loads it; the relay is the pinned engine's in memory (tests/relay-lab.mjs); a desk of the team is the pinned channel layer; the
 * provider's token address and the account's own folder (OneDrive's App Folder, by Graph's documented answers) are stood in here.
 * Nothing reaches a host. Studio's sign-in is the client's own signIn, as invite-e2e signs in; the browser's step is
 * tests/sign-in.mjs's, and folderAsk's choices are held here by its own stand-ins.
 *
 *   lp1  the folder's scopes are the desk's (its shell's SIGNIN_FOLDER_SCOPES, read from the pin), and src/wire.cjs's folder door
 *        admits the three addresses the pinned store.cjs asks and refuses another host, a dot segment and another method
 *   lp2  a place's file reads back as written and is refused under another computer's id or another kind
 *   lp3  the best place is the highest generation, then the latest; what a computer does with it: write (none), rows (the same key),
 *        adopt (none here, one made here and never signed with, or an older generation), apart (one that signed, the same
 *        generation; or one of a later generation here)
 *   lp4  the notice names another Studio that opened this key after this computer joined, not one before, not this one, not another
 *        key's, and not one seen
 *   lp6  a key to be taken and not taken (the adoption failed) writes nothing of this computer's own key to the store, so no other
 *        computer takes it for the person's
 *   lp5  folderAsk: the organisation's refusal of the folder is "org" with its landing; an answer naming its scopes without the
 *        folder's holds no token
 *   ls1  store/studio hands a seated team leader's Studio a store grant and a store certificate naming its own key at the store,
 *        which the relay's rules accept for that key
 *   ls2  a key bound to nobody, and a team leader whose lead seat the licence owner freed, are refused "signin": no certificate, no session
 *   ls3  a store kept for another person is refused "store"
 *   le1  computer A, signed in, makes the person's store: the key file in the account's folder, A enrolled, A's place written with
 *        its signing key and its team, and the store holding everything A carries (heldAll)
 *   le2  computer B, the same account signed in on a fresh profile with a key made at activation, has after its look A's signing key
 *        in place of its own (copied aside), the team and its key, and its sign-in renewed under that key; nothing typed or chosen
 *   le3  B publishes an edition to that team and a desk on the team, holding the team key, takes it
 *   le4  A's look then holds the notice: B's computer name and when it opened the key
 *   le5  (moved: "a fresh key made on A (Set this key aside) goes to the store a generation on; B's next look takes it in the old one's
 *        place"; Set this key aside has no screen now) Forget my other computers on A: a fresh key, A's sign-in renewed under it, A's
 *        team handed to it at the relay, which then refuses the old key a lead session, and a desk on the team takes A's next edition
 *   le10 B, offline while A forgot it, next online: signs out, and once Studio starts again holds nothing of the person (no signing key,
 *        no team, no store), its catalogs' folder untouched
 *   le11 B signed in again afterwards: the fresh key and the team come back from the account
 *   le12 (moved, one Sign out: was "a shared computer (machine policy SharedComputer): with a change not yet on the account and the
 *        account reached, Sign out and clear signs nobody out and says how many; Sign out once they arrive waits, and signs out by itself
 *        once the change arrives") a computer with no policy, a change not yet on the account and the account reached: Sign out signs
 *        nobody out at once, waits, and signs out by itself once the change arrives, marking the computer for clearing
 *   le13 (moved: was "... and the door says it was cleared") that computer started again holds nothing of the person, its catalogs'
 *        folder untouched, the door its ordinary one; a sign-in there gets the key and the team back from the account
 *   le14 (moved: was "a non-persistent desktop (NonPersistent) offline ...: Sign out, which clears there, signs nobody out") off line with
 *        a change not on the account: Sign out signs nobody out and does not wait; Sign out and lose them signs out and clears
 *   le15 the person's store off by machine policy (Managed, PersonalStore off), or refused by the account's organisation: Sign out signs
 *        out at once and keeps the key and the team here, nothing marked for clearing
 *   le16 missing signing key here on Sign out keeps teams and signs out silently without marking for clearing
 *   le17 no keyring on Sign out keeps the key and teams silently without marking for clearing
 *   le18 admin session (no store) on Sign out keeps the key and teams silently without marking for clearing
 *   le19 PersonalStore company on a managed computer: store/studio carries company, so the store binds to the licence and a second
 *        Studio joins it
 *   lp9  forgottenBy: a place that names this computer, after its latest sign-in, forgets it; one that does not name it, or forgot
 *        before it signed in, does not; othersOf lists the other computers newest first, a Studio by its name, a desk as a desk
 *   lp10 retired (one Sign out): "NonPersistent is read from the key's own values, a switch, as the desk reads it"; Studio reads no
 *        NonPersistent now
 *   lp11 the store's copy of the key is plain inside the store's seal (no passphrase): it reads back as the same key with its teams'
 *        keys, and a copy whose private half is another key's is refused
 *   le6  the same account on another computer, its lead seat freed: the look is refused at the service, no session opens, and no key or
 *        team of the store reaches it, though the store stands and its folder answers
 *   le7  a folder the account's organisation refuses (Graph's 403): Studio stays signed in, Account says the organisation's line; a
 *        folder the provider will not give a token for: the blocked step's line
 *   le8  two Studios of one person write the team file at once: the relay takes one and refuses the other as stale, which gives way and
 *        catches up, and the team file stands, signed, at one revision on both and at the desk (run before le5, while both lead the team)
 *   lp7  the folder's wait has a way out: Open the browser again opens the folder's own page, and Cancel (the loopback closed) ends the
 *        wait at once, the sign-in standing without the folder
 *   lp8  PersonalStore is read from the key's own values as the desk reads it; a store machine policy turns off asks nothing of the
 *        folder, the service or the relay
 *   le9  PersonalStore off on a managed computer: Studio stays signed in with its own key, asks the folder nothing, and says the
 *        policy's two lines only on a Studio that leads a team (run before le5)
 *   PLANTS in a scratch copy (tests/plant-copy.mjs), each turning its leg red, the checkout unchanged after: ls-best (lp3),
 *        ls-own-later (lp3), ls-fresh-over (lp3), ls-notice-since (lp4), ls-folder-org (lp5), ls-folder-lacks (lp5),
 *        store-studio-signed (ls1), store-studio-seat (ls2), store-studio-owner (ls3), store-studio-cert (ls1), ls-held-sent (le1),
 *        ls-unadopted (lp6), ls-folder-opened (lp7), ls-policy-off (lp8), ls-forgot-ids (lp9), ls-forgot-joined (lp9),
 *        ls-others-newest (lp9), fg-fresh (le5), fg-handover (le5), fg-mark (le10), clear-keys (le13),
 *        clear-names (le13), so-owed-stays (le12), so-wait-held (le12), so-offline-asks (le14), so-keeps (le15), so-store-keeps (le15);
 *        retired with one Sign out: mp-nonpersistent (lp10), so-shared-clears (le14)
 *
 * Throwaway keys and invented names and addresses only; no window, no network, no registry. Lab folders are made under scratch/ and left
 * there. LEAD_STORE_ONLY=<check id> runs that check's section up to it and no plants (the plants' child).
 */
import "./reg-stand-on.mjs";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import os from "node:os";
import module, { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SELF = fileURLToPath(import.meta.url);
const nodeRequire = createRequire(import.meta.url);
const NL = "\n";
const ONLY = process.env.LEAD_STORE_ONLY || "";
const EXPECTED = 59; /* 54 on Forget my other computers retired, plus ls4, le19 and the plants store-studio-ended, store-studio-ended-client and ls-grant-company */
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
const LAB = labDir("lead-store");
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
const { withChannel, withDesk, writeTeam, heldTeam, withName } = await import("../src/team.mjs");
const { seatEnv } = await import("./seated.mjs");
const { licensedOpts } = await import("./licensed.mjs");
const { copyPlants } = await import("./plant-copy.mjs");
const { olderFolderTeam } = await import("./older-folder-team.mjs");
const LS = nodeRequire("../src/lead-store.cjs");
const PIN = path.join(ROOT, "engine", "pinned");
const ST = nodeRequire(path.join(PIN, "shell", "sync", "store.cjs"));

let asserted = 0, failed = 0, skipped = 0;
function check(ok, line) {
  asserted++;
  if (ok) process.stdout.write("  ok   " + line + NL);
  else { failed++; process.stdout.write("  FAIL " + line + NL); }
}
function skip(line) { skipped++; process.stdout.write("  SKIP  " + line + NL); }
const sha = (b) => crypto.createHash("sha256").update(b).digest("hex");
const short = (v) => JSON.stringify(v === undefined ? null : v).slice(0, process.env.LEAD_STORE_DEBUG ? 6000 : 260);
const only = (...ids) => !ONLY || ids.indexOf(ONLY) >= 0;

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
const THREAD_VERBS = new Set(["storeCopy", "storeOpen", "handoverTeam", "watchAdmit", "inviteTarget", "teamFacts", "teamKeyBack"]);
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
    shell: { openPath: () => Promise.resolve(""), trashItem: () => Promise.resolve() },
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
  delete nodeRequire.cache[nodeRequire.resolve(path.join(ROOT, "src", "wire.cjs"))];
  const load = Module._load, write = process.stderr.write, before = new Set(Object.keys(nodeRequire.cache));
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
    for (const k of Object.keys(nodeRequire.cache)) if (!before.has(k)) delete nodeRequire.cache[k];
    for (const k of Object.keys(was)) { if (was[k] === undefined) delete process.env[k]; else process.env[k] = was[k]; }
  };
  let opened = false;
  try {
    delete nodeRequire.cache[main];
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
/* Signed in as the shell's own sign-in leaves a Studio, with the refresh token the provider stand-in answers for `sub`. */
async function signedIn(svc, ud, keyAt, sub) {
  const open = unlockKey(readKeyFile(keyAt), labSecret(keyAt)), seed = crypto.randomBytes(32).toString("hex");
  const signed = await Client.signIn(svc.ask, open, "microsoft", idToken(sub, await RQ.signinNonce(open.public, seed)), Date.now(), seed);
  fs.writeFileSync(path.join(ud, "licence-service.json"), JSON.stringify(Object.assign({ by: "signin", lead: open.public, provider: "microsoft",
    checked: Date.now(), tried: Date.now(), refreshSealed: Buffer.from(SHELL_VAULT.encryptString("refresh-" + sub)).toString("base64") }, Client.keepWho({}, signed))));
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
  const desk = Object.assign(keyPair(true), { box: boxPair() });
  let team = withDesk((await heldTeam(mirror, { key: keyAt })).team, { id: desk.keyId, key: desk.pub, box: desk.box.pub });
  team.roster.find((e) => e.desk.id === desk.keyId).wrap = Engine.hpkeRules().wrapTeamKey(teamKey, desk.box.pub, teamId, 1, desk.keyId);
  const written = (await writeTeam(mirror, withChannel(team, { kind: "relay", rt, url: Relay.RELAY_URL }, RING), { key: keyAt, passphrase: pass })).team;
  K.chooseSealed(teamsFile, teamId, true, mirror, written);
  await Studio.publishProject(dir, { notes: "Edition one.", leadKey: keyAt, teamKeys: K.teamKeysOf(teamsFile, vault), key: keyAt, passphrase: pass, ...(await licensedOpts()) });
  const signed = await signedIn(svc, ud, keyAt, "quill-lead");
  const shell = await loadShell(ud, svc, world.transport("a"), { STUDIO_PROJECTS: path.join(lab, "a-projects"), STUDIO_SIGNING_KEY: keyAt,
    STUDIO_RELAY_ROOT: GRANT_ROOT_PUB, STUDIO_VENDOR_KEY: GRANT_ROOT_PUB, COMPUTERNAME: "LAPTOP-QUILL" });
  return { ud, keyAt, lead, teamsFile, vault, rt, teamId, teamKey, mirror, dir, desk, signed, shell };
}
/* Another computer of a person: a fresh profile whose key was made at activation and has signed nothing (the store's keyMade). */
async function computerOf(world, svc, lab, name, sub, o) {
  const ud = path.join(lab, name + "-ud");
  fs.mkdirSync(ud, { recursive: true });
  const keyAt = path.join(ud, "signing-key.json"), lead = await labLeadKey();
  fs.writeFileSync(keyAt, JSON.stringify(lead, null, 1) + NL);
  let store0 = {};
  try { store0 = JSON.parse(fs.readFileSync(path.join(ud, "studio.json"), "utf8")); } catch { store0 = {}; }
  fs.writeFileSync(path.join(ud, "studio.json"), JSON.stringify(Object.assign({}, store0, { keyMade: { pub: lead.public, relay: [] } })));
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
/* What clearing must leave nothing of, in a profile: the person's key and every key set aside, the teams and their mirrors, the store. */
function personLeft(ud) {
  let names = [];
  try { names = fs.readdirSync(ud); } catch { names = []; }
  return names.filter((n) => /^signing-key.*\.json$/.test(n) || ["teams.json", "relay", "relay-grant.json", "member-key.json", LS.STATE_NAME, LS.OWN_NAME, LS.MIRROR_DIR,
    "desk-seats.json", "team-people.json"].indexOf(n) >= 0);
}
const svcState = (c) => { try { return JSON.parse(fs.readFileSync(path.join(c.ud, "licence-service.json"), "utf8")); } catch { return {}; } };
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

/* ---- the sections ------------------------------------------------------------------------------------------------------------ */
function pure() {
  const deskMain = fs.readFileSync(path.join(PIN, "shell", "main.js"), "utf8");
  const m = /const SIGNIN_FOLDER_SCOPES = Object\.freeze\((\{[^}]*\})\)/.exec(deskMain);
  const deskScopes = m ? JSON.parse(m[1].replace(/([{,]\s*)(\w+):/g, "$1\"$2\":")) : null;
  const W2 = nodeRequire("../src/wire.cjs");
  const at3 = [ST.GRAPH, ST.DRIVE, ST.DRIVE_UPLOAD];
  check(!!deskScopes && JSON.stringify(deskScopes) === JSON.stringify(LS.FOLDER_SCOPES) && JSON.stringify(W2.FOLDER_AT) === JSON.stringify(at3)
    && Client.FOLDER_SCOPES === undefined && LS.folderScope("microsoft", "x") === "" && LS.folderScope("google", "x") === LS.FOLDER_SCOPES.google,
    "lp1 the folder's scopes are the desk's, and the folder door's three addresses are the pinned store.cjs's: " + short({ deskScopes, door: W2.FOLDER_AT }));
  const refusals = [["GET", "https://graph.microsoft.com/v1.0/me/photo/$value"], ["GET", ST.GRAPH + "/../drive"], ["DELETE", ST.GRAPH + ":/" + ST.KEY_FILE + ":/content"],
    ["GET", "https://www.googleapis.com/drive/v3/about"]];
  return Promise.all(refusals.map(([mth, u]) => W2.folderRequest(mth, u, {}, null).then(() => false, () => true))).then((refused) => {
    check(refused.every(Boolean), "lp1b the folder door refuses another address, a dot segment, another method and another Drive route before sending: " + short(refused));
    const by = "k-" + "1".repeat(16), place = { by, t: 5, gen: 2, pub: "a".repeat(64), copy: { kind: "x" }, host: "LAPTOP-1", opened: 7 };
    const back = LS.placeRead(LS.placeText(place), by);
    check(!!back && back.gen === 2 && back.host === "LAPTOP-1" && back.opened === 7 && LS.placeRead(LS.placeText(place), "k-" + "2".repeat(16)) === null
      && LS.placeRead(LS.placeText(place).replace(LS.PLACE_KIND, "x"), by) === null, "lp2 a place reads back as written and is refused under another id or kind: " + short(back));
    const P = (by2, t, gen, pub) => ({ by: by2, t, gen, pub });
    const a = P("k-a", 10, 1, "1".repeat(64)), b = P("k-b", 20, 1, "2".repeat(64)), c = P("k-c", 5, 2, "3".repeat(64));
    const plans = {
      best: LS.bestOf([a, b]) === b && LS.bestOf([a, b, c]) === c,
      write: LS.planOf({ pub: "9".repeat(64) }, null) === "write",
      rows: LS.planOf({ pub: b.pub, gen: 1 }, b) === "rows",
      none: LS.planOf({ pub: "" }, b) === "adopt",
      unspent: LS.planOf({ pub: "9".repeat(64), unspent: true, gen: 1 }, b) === "adopt",
      fresh: LS.planOf({ pub: "9".repeat(64), unspent: false, gen: 1 }, c) === "adopt",
      apart: LS.planOf({ pub: "9".repeat(64), unspent: false, gen: 1 }, b) === "apart",
      later: LS.planOf({ pub: "9".repeat(64), unspent: true, gen: 3 }, c) === "apart",
    };
    check(Object.values(plans).every(Boolean), "lp3 the best place and what a computer does with it: " + short(plans));
    const pl = [{ by: "k-me", pub: "x", opened: 0 }, { by: "k-old", pub: "x", opened: 100, host: "OLD" }, { by: "k-new", pub: "x", opened: 300, host: "NEW" },
      { by: "k-other", pub: "y", opened: 400, host: "OTHER" }, { by: "k-seen", pub: "x", opened: 350, host: "SEEN" }];
    const n = LS.noticesOf(pl, "k-me", "x", 200, { "k-seen": 350 });
    check(n.length === 1 && n[0].by === "k-new" && n[0].host === "NEW" && n[0].at === 300, "lp4 the notice names only another Studio that opened this key since this one joined: " + short(n));
    const others = LS.othersOf([{ id: "k-me" }, { id: "k-old" }, { id: "k-desk" }, { id: "k-new" }],
      [{ by: "k-old", host: "OLD" }, { by: "k-new", host: "" }], "k-me", { "k-old": 100, "k-desk": 300, "k-new": 200 });
    const listed = others.map((x) => x.id + ":" + x.kind + ":" + x.host).join(",");
    check(listed === "k-desk:desk:,k-new:studio:,k-old:studio:OLD",
      "lp9 the other computers are listed newest first, a Studio by its name, a desk as a desk: " + short({ listed }));
    /* lp10 retired with one Sign out: Studio reads no NonPersistent now (the shared-computer policy is the desk's). */
  });
}
/* lp11: the copy the store carries, made and read back. */
async function copyCheck() {
  const at0 = path.join(LAB, "lp11-key-" + hex(3) + ".json"), at1 = path.join(LAB, "lp11-other-" + hex(3) + ".json");
  fs.writeFileSync(at0, JSON.stringify(await labLeadKey()));
  fs.writeFileSync(at1, JSON.stringify(await labLeadKey()));
  const team = "t-" + hex(8), rt = Relay.relayId(), teamKey = crypto.randomBytes(32);
  const made = Studio.storeCopy(at0, labSecret(at0), { relays: [{ team, rt, epoch: 1, url: Relay.RELAY_URL, recovery: {} }], epochs: [{ team, epoch: 1, key: teamKey }] });
  const back = Studio.storeOpen(made.copy);
  const other = Studio.storeCopy(at1, labSecret(at1), {}).copy;
  let refused = false;
  try { Studio.storeOpen(Object.assign({}, made.copy, { der: other.der })); } catch { refused = true; }
  const text = JSON.stringify(made.copy);
  check(back.public === readKeyFile(at0).public && back.der === made.copy.der && !!back.relays && Buffer.from(back.relays[0].key).equals(teamKey)
    && !/pass/i.test(Object.keys(made.copy).join(",")) && !/"wrap"/.test(text) && refused,
    "lp11 the store's copy is the key and its teams' keys, plain inside the store's seal, read back whole; a copy whose private half is another key's is refused: "
    + short({ same: back.public === readKeyFile(at0).public, teamKey: !!back.relays, fields: Object.keys(made.copy), refused }));
}
/* lp6: a key to be taken and not taken writes nothing of this computer's own (a Studio over stand-ins: a store that is on, another
   Studio's place in the mirror, an adoption that fails). */
async function unadoptedCheck() {
  const ud = path.join(LAB, "lp6-" + hex(3));
  fs.mkdirSync(ud, { recursive: true });
  const CHAN = nodeRequire(path.join(PIN, "shell", "relay", "channel.cjs"));
  const vault = { available: () => true, seal: (t) => Buffer.from("v:" + t), open: (b) => Buffer.from(b).toString().slice(2) };
  const other = "k-" + "7".repeat(16), rt = hex(16), mine = "9".repeat(64);
  let adopted = 0;
  const ls = LS.createLeadStore({ userData: ud, vault, now: Date.now, L: Object.assign({}, ST, { folderFor: () => null,
    storeLook: async (io) => ({ state: "on", keys: { k: "1".repeat(64), s: "2".repeat(64), rt, url: "https://relay.example/x", devices: [{ id: other }, { id: io.me.id }], rev: 1 }, store: {} }) }),
    SY: { storeChannelOptions: () => ({}), storeTeamDoc: () => ({}) },
    C: Object.assign({}, CHAN, { createChannel: () => ({ program: { loadTeamFile() {} }, start() {}, stop: async () => {}, kick() {} }) }), core: {},
    request: async () => ({ status: 500, bytes: Buffer.alloc(0) }), connect: () => null, relayOk: () => false, relayUrl: "https://relay.example/x",
    writeFile: (at, text) => fs.writeFileSync(at, text), folderAsk: async () => ({ status: 500, bytes: Buffer.alloc(0) }), provider: () => "microsoft",
    token: async () => ({ token: "t" }), grant: async () => ({ why: "unreached" }), here: async () => ({ pub: mine, unspent: true }),
    rows: async () => ({ pub: mine, digest: "d", make: async () => ({ copy: { kind: "x" }, public: mine }) }),
    adopt: async () => { adopted++; return false; }, host: () => "LAB" });
  CHAN.diskIO(path.join(ud, LS.MIRROR_DIR, rt)).write(LS.placeRel(other), LS.placeText({ by: other, t: 5, gen: 1, pub: "4".repeat(64), copy: { kind: "x" }, host: "" }));
  await ls.look(true);
  const plan = await ls.tend();
  const own = CHAN.diskIO(path.join(ud, LS.MIRROR_DIR, rt)).read(LS.placeRel(ls.me().id));
  ls.stop();
  check(plan === "unadopted" && adopted === 1 && own === null, "lp6 a key to be taken and not taken writes nothing of this computer's own to the store: " + short({ plan, adopted, ownWritten: own !== null }));
}
/* lp7: the folder's wait has a way out: the page Open the browser again opens is the folder's own, and Cancel (the loopback closed)
   ends the wait with the sign-in standing and no folder. lp8: PersonalStore read as the desk reads it, and a store turned off by policy
   asks nothing of the folder, the service or the relay. */
async function waitAndPolicyChecks() {
  const provider = Client.providerOf("microsoft"), opened = [];
  const cancelled = { port: 4321, onward: () => Promise.reject(Object.assign(new Error("closed"), { closed: true })) };
  const io = { tokenAsk: async () => ({ status: 400, bytes: Buffer.from(JSON.stringify({ error: "invalid_grant" })) }), rand: crypto.randomBytes, opened: (u) => opened.push(u) };
  const t0 = Date.now();
  const out = await Client.folderAsk(io, provider, cancelled, idToken("quill-wait"), "refresh-quill-wait", "a".repeat(64), Date.now);
  const page = opened.length === 1 ? new URL(opened[0]) : null;
  check(out.why === "ungiven" && !out.token && Date.now() - t0 < 5000 && !!page && page.host === "login.microsoftonline.com"
    && String(page.searchParams.get("scope") || "").split(" ").indexOf(LS.FOLDER_SCOPES.microsoft) >= 0,
    "lp7 the folder's wait has a way out: Open the browser again opens the folder's own page, and Cancel ends the wait, the sign-in standing: "
    + short({ why: out.why, ms: Date.now() - t0, page: page && page.host, folderScope: !!page && String(page.searchParams.get("scope")).indexOf("AppFolder") >= 0 }));
  const KEY = "HKEY_LOCAL_MACHINE\\SOFTWARE\\Policies\\Etiuda";
  const text = (v) => KEY + "\r\n    Managed    REG_DWORD    0x1\r\n" + (v ? "    PersonalStore    REG_SZ    " + v + "\r\n" : "") + KEY + "\\Teams\r\n    PersonalStore    REG_SZ    on\r\n";
  const read = { off: LS.personalStoreFrom(text("off")), on: LS.personalStoreFrom(text("on")), unset: LS.personalStoreFrom(text("")) };
  const asked = [];
  const ud = path.join(LAB, "lp8-" + hex(3));
  fs.mkdirSync(ud, { recursive: true });
  const vault = { available: () => true, seal: (t) => Buffer.from("v:" + t), open: (b) => Buffer.from(b).toString().slice(2) };
  const ls = LS.createLeadStore({ userData: ud, vault, now: Date.now, L: Object.assign({}, ST, { storeLook: async () => { asked.push("look"); return { state: "unavailable", why: "offline" }; } }),
    SY: {}, C: {}, core: {}, request: async () => { asked.push("relay"); return { status: 500, bytes: Buffer.alloc(0) }; }, connect: () => null, relayOk: () => false,
    relayUrl: "https://relay.example/x", writeFile: (at, t) => fs.writeFileSync(at, t), folderAsk: async () => { asked.push("folder"); return { status: 500, bytes: Buffer.alloc(0) }; },
    provider: () => "microsoft", token: async () => { asked.push("token"); return { token: "t" }; }, grant: async () => { asked.push("grant"); return { why: "unreached" }; },
    here: async () => ({ pub: "" }), rows: async () => null, adopt: async () => false, host: () => "LAB",
    policy: () => ST.storePolicy(true, read.off, false) });
  const look = await ls.look(true);
  check(read.off === "off" && read.on === "on" && read.unset === undefined && look.state === "off" && asked.length === 0,
    "lp8 PersonalStore is read from the key's own values as the desk reads it, and a store policy turns off asks nothing of the folder, the service or the relay: "
    + short({ read, look, asked }));
}
async function folderAskCheck() {
  const provider = Client.providerOf("microsoft");
  const loop = (query) => ({ port: 4321, onward: () => Promise.resolve(query) });
  const io = (res) => ({ tokenAsk: async () => res, rand: crypto.randomBytes });
  const refusedRes = { status: 400, bytes: Buffer.from(JSON.stringify({ error: "invalid_grant" })) };
  /* The organisation's refusal: the loopback brings back the request's own state with consent_required. */
  let pending = null;
  const orgLoop = { port: 4321, onward: (url) => { pending = new URL(url).searchParams.get("state"); return Promise.resolve("?state=" + encodeURIComponent(pending) + "&error=consent_required"); } };
  const org = await Client.folderAsk(io(refusedRes), provider, orgLoop, idToken("quill-folder"), "refresh-quill-folder", "a".repeat(64), Date.now);
  const lacking = Client.folderTokenOf({ status: 200, bytes: Buffer.from(JSON.stringify({ access_token: "t", scope: "openid profile", expires_in: 60 })) }, provider, 0);
  const having = Client.folderTokenOf({ status: 200, bytes: Buffer.from(JSON.stringify({ access_token: "t", scope: "openid " + LS.FOLDER_SCOPES.microsoft, expires_in: 60 })) }, provider, 0);
  check(!!provider && org.why === "org" && org.landing === "folderorg" && !org.token && lacking.token === "" && having.token === "t",
    "lp5 the organisation's refusal of the folder is \"org\" with its landing, and an answer without the folder's scope holds no token: " + short({ org, lacking, having: !!having.token }));
  void loop;
}
async function serviceChecks() {
  const svc = service(), lic = svc.licence("quill-owner");
  const key = await labLeadKey(), at0 = path.join(LAB, "svc-key.json");
  fs.writeFileSync(at0, JSON.stringify(key));
  const open = unlockKey(readKeyFile(at0), labSecret(at0));
  const svcUd = path.join(LAB, "svc-ud-" + hex(3));
  fs.mkdirSync(svcUd, { recursive: true });
  const signed = await signedIn(svc, svcUd, at0, "quill-owner");
  const desk = keyPair(true), rt = Relay.relayId(), S = ST.pubOf(crypto.randomBytes(32).toString("hex"));
  const got = await Client.storeStudio(svc.ask, open, { desk: desk.pub, rt, store: S }, Date.now());
  const core = Engine.relayRules().core;
  const why = got.store ? core.storeCertWhy(got.store, desk.pub, Date.now(), [GRANT_ROOT_PUB]) : "none";
  check(!!signed && signed.ok === true && !!got.grant && got.grant.lead === S && !!got.store && got.store.desk === desk.pub && why === null,
    "ls1 a seated team leader's Studio is handed the store grant for S and a store certificate for its own key at the store, which the relay's rules accept: "
    + short({ signed: signed && signed.ok, why: got.why, grant: !!got.grant, certWhy: why }));
  if (ONLY === "ls1") return;
  const stranger = unlockKey(readKeyFile(at0), labSecret(at0));
  const nobody = Object.assign({}, stranger, (() => { const p = crypto.generateKeyPairSync("ed25519"); return { privateKey: p.privateKey, public: p.publicKey.export({ type: "spki", format: "der" }).subarray(-32).toString("hex") }; })());
  const unbound = await Client.storeStudio(svc.ask, nobody, { desk: keyPair(true).pub, rt: Relay.relayId(), store: S }, Date.now());
  svc.db.raw.prepare("UPDATE seats SET proved_at = 0 WHERE kind = 'lead'").run();
  const freed = await Client.storeStudio(svc.ask, open, { desk: desk.pub, rt, store: S }, Date.now());
  svc.db.raw.prepare("UPDATE seats SET proved_at = ? WHERE kind = 'lead'").run(Date.now());
  check(unbound.why === "signin" && !unbound.store && freed.why === "signin" && !freed.store,
    "ls2 a key bound to nobody, and a team leader whose lead seat was freed, are refused \"signin\" and handed no certificate: " + short({ unbound, freed }));
  if (ONLY === "ls2") return;
  svc.db.raw.prepare("UPDATE stores SET person = ? WHERE rt = ?").run(sha("someone else"), rt);
  const theirs = await Client.storeStudio(svc.ask, open, { desk: desk.pub, rt, store: S }, Date.now());
  check(theirs.why === "store" && !theirs.store, "ls3 a store kept for another person is refused \"store\": " + short(theirs));
  if (ONLY === "ls3") return;
  const rtE = Relay.relayId(), madeE = await Client.storeStudio(svc.ask, open, { desk: desk.pub, rt: rtE, store: S, company: true }, Date.now());
  svc.db.raw.prepare("UPDATE stores SET ended_at = ? WHERE rt IN (?, ?)").run(Date.now(), rtE, rt);
  const endedSame = await Client.storeStudio(svc.ask, open, { desk: desk.pub, rt: rtE, store: S, company: true }, Date.now());
  const endedKind = await Client.storeStudio(svc.ask, open, { desk: desk.pub, rt: rtE, store: S }, Date.now());
  const endedOtherS = await Client.storeStudio(svc.ask, open, { desk: desk.pub, rt: rtE, store: ST.pubOf(crypto.randomBytes(32).toString("hex")), company: true }, Date.now());
  const endedTheirs = await Client.storeStudio(svc.ask, open, { desk: desk.pub, rt, store: S }, Date.now());
  check(!!madeE.store && endedSame.why === "ended" && !endedSame.store && endedKind.why === "store" && endedOtherS.why === "store" && endedTheirs.why === "store",
    "ls4 an ended store of the same person, S and licence is refused \"ended\", while another kind, S or person stays \"store\": "
    + short({ made: !!madeE.store, endedSame, endedKind, endedOtherS, endedTheirs }));
  void lic;
}

/* The two computers and their desk. */
async function computers() {
  const world = await relayWorld(), svc = service(), lab = path.join(LAB, "e2e-" + hex(3));
  fs.mkdirSync(lab, { recursive: true });
  svc.licence("quill-lead");
  const shells = [], desks = [];
  try {
    const A = await computerA(world, svc, lab);
    shells.push(A.shell);
    const lsA = () => A.shell.mod.leadStoreOf();
    const aHeld = await lookUntil(A, async () => { const s = await A.shell.mod.leadStoreShown(); return !!s && s.held === true; }, 16);
    const folderKey = ST.keyRead(FOLDER.files.get("quill-lead") || "");
    const aPlace = lsA().places().find((p) => p.by === lsA().me().id) || null;
    const aRow = aPlace ? JSON.stringify(aPlace.copy).length > 0 : false;
    check(!!folderKey && lsA().now().state === "on" && !!aPlace && aPlace.pub === A.lead.public && aPlace.gen === 1 && aRow && aHeld,
      "le1 computer A makes the person's store: the key file in the folder, A on, its place carrying its signing key, and the store holding all it carries: "
      + short({ folder: !!folderKey, look: lsA().now(), place: aPlace && { gen: aPlace.gen, pub: aPlace.pub === A.lead.public }, held: aHeld }));
    if (ONLY === "le1") return;

    const B = await computerOf(world, svc, lab, "b", "quill-lead");
    shells.push(B.shell);
    const bAdopted = await lookUntil(B, async () => keyPub(B) === A.lead.public && !!K.keptTeam(B.teamsFile, A.teamId) && svcState(B).lead === A.lead.public, 20);
    const bKeys = (() => { try { return K.teamKeysOf(B.teamsFile, B.vault); } catch { return {}; } })();
    const aside = fs.readdirSync(B.ud).filter((n) => /^signing-key\.replaced-/.test(n));
    check(bAdopted && !!bKeys[A.teamId] && Buffer.from(bKeys[A.teamId][1]).equals(A.teamKey) && aside.length === 1,
      "le2 computer B, signed in with the same account, has A's signing key in place of its own (copied aside), the team and its key, and its sign-in under that key: "
      + short({ adopted: bAdopted, key: keyPub(B) === A.lead.public, team: !!K.keptTeam(B.teamsFile, A.teamId), teamKey: !!bKeys[A.teamId], aside, lead: svcState(B).lead === A.lead.public }));
    if (ONLY === "le2") return;

    /* B publishes. Its projects are not carried yet (B2): the project is A's folder, as a synced Documents folder would hold it. */
    const bMirror = K.relayMirror(B.teamsFile, (K.keptTeam(B.teamsFile, A.teamId).relay || {}).rt || A.rt);
    const teamThere = await until(async () => { await B.shell.fire("focus"); try { return !!(await heldTeam(bMirror, { key: B.keyAt })).team; } catch { return false; } }, 20000);
    const bDir = path.join(lab, "b-projects", path.basename(A.dir));
    fs.cpSync(A.dir, bDir, { recursive: true });
    Studio.setPublishFolder(bDir, bMirror);
    const pubB = await Studio.publishProject(bDir, { notes: "Edition two, from B.", leadKey: B.keyAt, teamKeys: K.teamKeysOf(B.teamsFile, B.vault), key: B.keyAt,
      passphrase: labSecret(B.keyAt), ...(await licensedOpts()) }).catch((e) => ({ error: String(e && e.message) }));
    /* The desk holds the team key as its wrap gave it (the wrap's own path is tests/relay-studio.mjs's) and a seat certificate on A's
       licence, as a real desk on the team receives from the service: what is judged here is that the leader's edition from B is taken,
       signed by the leader's key and sealed under the team's. */
    const D = deskProgram(world, lab, "desk", A.desk, { channel: { rt: A.rt, url: Relay.RELAY_URL, pin: () => ({ teamId: A.teamId, rt: A.rt, lead: { keyId: A.lead.keyId, public: A.lead.public } }),
      keyFor: (e) => (e === 1 ? A.teamKey : null), sealEpoch: () => 1, agree: agreeWith(A.desk.box),
      seat: deskSeat(A.desk.pub, { clock: () => world.R.clock.now, licence: svcState(A).licenceRef }) } });
    desks.push(D);
    D.ch.start();
    /* The edition is the catalog file B's publish wrote into its mirror; the desk takes it only signed by the leader's key, from the
       leader's place, sealed under a key the desk holds. */
    const ecName = fs.readdirSync(A.mirror).find((n) => /\.ec$/.test(n)) || "";
    const bEc = read(bMirror, ecName), aEc = read(A.mirror, ecName);
    const took = await until(async () => { await A.shell.fire("focus"); await B.shell.fire("focus"); await settle(D.ch); return !!bEc && read(D.mirror, ecName) === bEc; }, 30000);
    check(teamThere && !!pubB && !pubB.error && !!ecName && !!bEc && bEc !== aEc && took, "le3 B publishes to the team and a desk on the team, holding the team's key, takes B's edition: "
      + short({ teamThere, published: pubB && (pubB.error || "ok"), file: ecName, newEdition: !!bEc && bEc !== aEc, took, said: D.said.slice(-3), online: D.ch.online(), files: (() => { try { return fs.readdirSync(D.mirror); } catch { return null; } })(), relay: S2(world, A.rt) }));
    if (ONLY === "le3") return;

    const aNotice = await lookUntil(A, async () => { const s = await A.shell.mod.leadStoreShown(); return !!s && !!s.notice; }, 12);
    const shown = await A.shell.mod.leadStoreShown();
    check(aNotice && !!shown.notice && shown.notice.host === os.hostname() && Number.isFinite(shown.notice.at),
      "le4 A then holds the notice that another computer opened the key, with that computer's name and when: " + short(shown && shown.notice && { named: shown.notice.host === os.hostname(), at: shown.notice.at }));
    if (ONLY === "le4") return;

    /* Both of the person's Studios rename the team at once; each writes the team file through its own relay sync. */
    const named = async (c, name) => {
      const mirror = K.relayMirror(c.teamsFile, A.rt);
      const t = (await heldTeam(mirror, { key: c.keyAt })).team;
      await writeTeam(mirror, withName(t, name), { key: c.keyAt, passphrase: labSecret(c.keyAt) });
      return t.rev;
    };
    const revA = await named(A, "Quillmoor from A"), revB = await named(B, "Quillmoor from B");
    const teamOf = async (c) => { try { return (await heldTeam(K.relayMirror(c.teamsFile, A.rt), { key: c.keyAt })).team; } catch { return null; } };
    const deskTeam = () => { try { return JSON.parse(read(path.join(lab, "desk"), world.C.TEAM_NAME)); } catch { return null; } };
    const agreed = await until(async () => {
      await A.shell.fire("focus"); await B.shell.fire("focus"); await settle(D.ch);
      const a = await teamOf(A), b = await teamOf(B), d = deskTeam();
      /* The names too: the Studio that gives way already holds its own write at the same later rev until it catches up. */
      return !!a && !!b && !!d && a.rev === b.rev && b.rev === d.rev && a.rev > Math.max(revA, revB) && a.name === b.name && b.name === d.name;
    }, 25000);
    const a2 = await teamOf(A), b2 = await teamOf(B), d2 = deskTeam();
    check(agreed && !!a2 && a2.name === b2.name && d2 && d2.name === a2.name, "le8 two Studios of one person write the team file at once: the relay takes one, the other gives way and catches up, "
      + "and the team file stands signed at one later revision on both and at the desk: " + short({ agreed, revs: [a2 && a2.rev, b2 && b2.rev, d2 && d2.rev], names: [a2 && a2.name, b2 && b2.name, d2 && d2.name] }));
    if (ONLY === "le8") return;


    /* RETIRED (Item 7): le5 (Forget my other computers on A) and le10 (B offline while A forgot it, next online clears). */
    const freshPub = A.lead.public;
    await B.shell.done();
    const B2 = await computerOf(world, svc, lab, "b2", "quill-lead");
    shells.push(B2.shell);
    const bBack = await lookUntil(B2, async () => keyPub(B2) === freshPub && !!K.keptTeam(B2.teamsFile, A.teamId), 20);
    const b2Keys = (() => { try { return K.teamKeysOf(B2.teamsFile, B2.vault); } catch { return {}; } })();
    check(bBack && !!b2Keys[A.teamId] && Buffer.from(b2Keys[A.teamId][1]).equals(A.teamKey),
      "le11 a fresh Studio B2 signed in afterwards gets the store's key and the team back from the account: " + short({ back: bBack, teamKey: !!b2Keys[A.teamId] }));
    if (ONLY === "le11") return;
    await B2.shell.done();

    /* A team key at the next number this computer holds for A's team (an earlier computer's change may have reached it through the store). */
    const nextEpoch = (c) => { let held = {}; try { held = K.teamKeysOf(c.teamsFile, c.vault)[A.teamId] || {}; } catch { held = {}; }
      return Math.max(0, ...Object.keys(held).map(Number).filter(Number.isInteger)) + 1; };
    /* ONE SIGN OUT (moved: was a shared computer, SharedComputer with Managed): a computer with no policy, signed in, and its store on. */
    const S = await computerOf(world, svc, lab, "s", "quill-lead");
    shells.push(S.shell);
    const sIn = await lookUntil(S, async () => keyPub(S) === freshPub && !!K.keptTeam(S.teamsFile, A.teamId) && ((await S.shell.mod.leadStoreShown()) || {}).held === true, 20);
    const sMade = await Studio.newProject(path.join(lab, "s-projects"), "Quillmoor Local", [{ code: "en", name: "English" }]);
    const sDraft = sMade && sMade.dir ? sMade.dir : sMade;
    /* A change the account has not got: the relay takes no upload from S, and S holds a team key its place does not carry yet. */
    S.relayT.answer = async (m, u, h) => (h && h["etiuda-blob"] ? { status: 503, header: () => null, bytes: Buffer.from("{}") } : null);
    K.keepTeamKey(S.teamsFile, S.vault, A.teamId, nextEpoch(S), crypto.randomBytes(32));
    const sState = await S.shell.ask("studio:licence-signout", "state");
    /* Moved: was "clear", which signed nobody out, then "wait"; the one Sign out waits by itself. */
    const sOutAsked = await S.shell.ask("studio:licence-signout");
    const sWaited = svcState(S).by === "signin" && !!sOutAsked && !!sOutAsked.signOut && sOutAsked.signOut.owed === 1 && !!sOutAsked.signOutWaiting
      && !fs.existsSync(path.join(S.ud, ".clear-pending"));
    S.relayT.answer = null;
    /* Signed out, and marked: the mark is written after the sign-out's own steps (the doors told), so both are waited for. */
    const sOut = await until(async () => svcState(S).by !== "signin" && fs.existsSync(path.join(S.ud, ".clear-pending")), 45000);
    check(sIn && !!sState && sState.keeps === false && sState.owed === 1 && sState.reach === "" && sWaited && sOut && fs.existsSync(path.join(S.ud, ".clear-pending")),
      "le12 a change not on the account, the account reached: Sign out signs nobody out at once and waits, and signs out by itself once the change arrives, "
      + "marking the computer for clearing: " + short({ in: sIn, state: sState, waited: sWaited, out: sOut }));
    if (ONLY === "le12") return;

    await S.shell.done();
    S.shell = await shellOf(world, svc, lab, "s", S.ud, S.keyAt, S.relayT);
    shells.push(S.shell);
    const sLeft = personLeft(S.ud), sLic = await S.shell.ask("studio:licence");
    const sDraftStays = !!sDraft && fs.existsSync(path.join(sDraft, "project.json"));
    await S.shell.done();
    const Sb = await computerOf(world, svc, lab, "s", "quill-lead");
    shells.push(Sb.shell);
    const sBack = await lookUntil(Sb, async () => keyPub(Sb) === freshPub && !!K.keptTeam(Sb.teamsFile, A.teamId), 20);
    /* Moved: was `sLic.cleared === true`, the door's line after clearing; the door is now its ordinary one, and the answer carries no such field. */
    check(!sLeft.length && !!sLic && sLic.by !== "signin" && !("cleared" in sLic) && sDraftStays && sBack,
      "le13 the computer started again holds nothing of the person, its own draft stays, the door is its ordinary one, and a sign-in there gets the key "
      + "and the team back: " + short({ left: sLeft, by: sLic && sLic.by, cleared: sLic && sLic.cleared, draft: sDraftStays, back: sBack }));
    if (ONLY === "le13") return;
    await Sb.shell.done();

    /* OFF LINE with a change not on the account (moved: was a non-persistent desktop, NonPersistent). */
    const T = await computerOf(world, svc, lab, "t", "quill-lead");
    shells.push(T.shell);
    const tIn = await lookUntil(T, async () => keyPub(T) === freshPub && ((await T.shell.mod.leadStoreShown()) || {}).held === true, 20);
    T.relayT.down = true;
    K.keepTeamKey(T.teamsFile, T.vault, A.teamId, nextEpoch(T), crypto.randomBytes(32));
    const tState = await T.shell.ask("studio:licence-signout", "state");
    const tOut = await T.shell.ask("studio:licence-signout");
    const tStayed = svcState(T).by === "signin" && !!tOut && !!tOut.signOut && !tOut.signOutWaiting && !fs.existsSync(path.join(T.ud, ".clear-pending"));
    const tLose = await T.shell.ask("studio:licence-signout", "lose");
    check(tIn && !!tState && tState.keeps === false && tState.owed === 1 && tState.reach === "offline" && tStayed
      && !!tLose && !tLose.error && svcState(T).by !== "signin" && fs.existsSync(path.join(T.ud, ".clear-pending")),
      "le14 off line with a change not on the account: Sign out signs nobody out and does not wait; Sign out and lose them signs out and clears: "
      + short({ in: tIn, state: tState, stayed: tStayed, lost: svcState(T).by !== "signin" }));
    if (ONLY === "le14") return;

    /* The checks of computers that sign in with keys of their own, last, so the person's three keys at the service are still the ones
       Forget my other computers met (the service keeps a person's latest three). */
    /* A team leader whose lead seat was freed signs in on another computer: the store stands, its folder answers, and still nothing reaches it. */
    const N = await computerOf(world, svc, lab, "n", "quill-lead");
    shells.push(N.shell);
    svc.db.raw.prepare("UPDATE seats SET proved_at = 0 WHERE kind = 'lead'").run();
    await lookUntil(N, async () => false, 3);
    svc.db.raw.prepare("UPDATE seats SET proved_at = ? WHERE kind = 'lead'").run(Date.now());
    const lsN = N.shell.mod.leadStoreOf();
    check(!!lsN.now() && lsN.now().state === "paused" && lsN.now().why === "signin" && !lsN.running() && keyPub(N) === N.lead.public && !K.relayTeams(N.teamsFile).length,
      "le6 a team leader whose lead seat was freed signs in on another computer: the service refuses the store, no session opens, and no key or team of the store"
      + " reaches it: " + short({ look: lsN.now(), running: lsN.running(), ownKey: keyPub(N) === N.lead.public, teams: K.relayTeams(N.teamsFile).length }));
    if (ONLY === "le6") return;

    FOLDER.refuse.add("quill-lead");
    const C = await computerOf(world, svc, lab, "c", "quill-lead");
    shells.push(C.shell);
    await lookUntil(C, async () => false, 2);
    const orgSaid = await C.shell.mod.leadStoreShown(), cLic = await C.shell.ask("studio:licence");
    FOLDER.refuse.delete("quill-lead");
    FOLDER.noToken.add("quill-lead");
    const E = await computerOf(world, svc, lab, "e", "quill-lead");
    shells.push(E.shell);
    await lookUntil(E, async () => false, 2);
    const blockedSaid = await E.shell.mod.leadStoreShown(), eLic = await E.shell.ask("studio:licence");
    FOLDER.noToken.delete("quill-lead");
    check(!!orgSaid && orgSaid.line === "org" && !!blockedSaid && blockedSaid.line === "blocked" && cLic && cLic.by === "signin" && eLic && eLic.by === "signin"
      && keyPub(C) === C.lead.public && keyPub(E) === E.lead.public,
      "le7 the folder refused by the organisation, and a blocked step: Studio stays signed in with its own key, and Account says which: "
      + short({ org: orgSaid, blocked: blockedSaid, by: [cLic && cLic.by, eLic && eLic.by] }));
    if (ONLY === "le7") return;

    /* A managed computer whose PersonalStore policy is off: Studio stays signed in with its own key, asks the folder nothing, and says the
       policy's two lines only on a Studio that leads a team. */
    const OFF = "HKEY_LOCAL_MACHINE\\SOFTWARE\\Policies\\Etiuda\r\n    Managed    REG_DWORD    0x1\r\n    PersonalStore    REG_SZ    off\r\n";
    const askedBefore = FOLDER.asked.length;
    const P = await computerOf(world, svc, lab, "p", "quill-lead", { policy: OFF, leads: true });
    shells.push(P.shell);
    await lookUntil(P, async () => false, 1);
    const Q = await computerOf(world, svc, lab, "q", "quill-lead", { policy: OFF });
    shells.push(Q.shell);
    await lookUntil(Q, async () => false, 1);
    const pSaid = await P.shell.mod.leadStoreShown(), qSaid = await Q.shell.mod.leadStoreShown(), pLic = await P.shell.ask("studio:licence");
    check(!!pSaid && pSaid.stays === true && !!qSaid && qSaid.stays === false && P.shell.mod.leadStoreOf().now().state === "off" && FOLDER.asked.length === askedBefore
      && keyPub(P) === P.lead.public && !pSaid.line && pLic && pLic.by === "signin",
      "le9 PersonalStore off on a managed computer: Studio stays signed in with its own key, asks the folder nothing, and says the policy's lines only where it"
      + " leads a team: " + short({ leads: pSaid, none: qSaid, look: P.shell.mod.leadStoreOf().now(), folderAsked: FOLDER.asked.length - askedBefore, by: pLic && pLic.by }));
    if (ONLY === "le9") return;

    /* le15: where the account holds none of it, Sign out keeps it. P, PersonalStore off by policy; C, the folder refused by the account's
       organisation (refused again here, so its look at the sign-out meets the same refusal). */
    const pOut = await P.shell.ask("studio:licence-signout");
    FOLDER.refuse.add("quill-lead");
    const cOut = await C.shell.ask("studio:licence-signout");
    FOLDER.refuse.delete("quill-lead");
    const kept15 = (c, out) => !!out && !out.error && !out.signOut && svcState(c).by !== "signin" && !fs.existsSync(path.join(c.ud, ".clear-pending"))
      && keyPub(c) === c.lead.public;
    check(kept15(P, pOut) && K.relayTeams(P.teamsFile).length > 0 && kept15(C, cOut),
      "le15 the store off by machine policy, or refused by the account's organisation: Sign out signs out at once and keeps the key and the team here, "
      + "nothing marked for clearing: " + short({ policy: [pOut && (pOut.error || pOut.signOut || pOut.by), svcState(P).by, fs.existsSync(path.join(P.ud, ".clear-pending")), keyPub(P) === P.lead.public],
        refused: [cOut && (cOut.error || cOut.signOut || cOut.by), svcState(C).by, fs.existsSync(path.join(C.ud, ".clear-pending")), keyPub(C) === C.lead.public] }));
    if (ONLY === "le15") return;

    /* le16: missing signing key on this computer signs out silently without marking .clear-pending and keeps teams. */
    const K0 = await computerOf(world, svc, lab, "k", "quill-lead", { leads: true });
    shells.push(K0.shell);
    fs.rmSync(K0.keyAt, { force: true });
    const kState = await K0.shell.ask("studio:licence-signout", "state");
    const kOut = await K0.shell.ask("studio:licence-signout");
    check(!!kState && kState.keeps === true && kState.owed === 0 && !!kOut && !kOut.error && !kOut.signOut
      && svcState(K0).by !== "signin" && !fs.existsSync(path.join(K0.ud, ".clear-pending")) && K.relayTeams(K0.teamsFile).length > 0,
      "le16 missing signing key here on Sign out keeps teams and signs out silently without marking for clearing: "
      + short({ kState, by: svcState(K0).by, clearMark: fs.existsSync(path.join(K0.ud, ".clear-pending")), teams: K.relayTeams(K0.teamsFile).length }));
    if (ONLY === "le16") return;

    /* le17: no keyring available on Sign out keeps key and teams silently without marking .clear-pending. */
    const NO_KEYRING = { isEncryptionAvailable: () => false, encryptString: () => { throw new Error("no keyring"); }, decryptString: () => { throw new Error("no keyring"); } };
    const Kr = await computerOf(world, svc, lab, "kr", "quill-lead", { leads: true, safeStorage: NO_KEYRING });
    shells.push(Kr.shell);
    const krOut = await Kr.shell.ask("studio:licence-signout");
    check(!!krOut && !krOut.error && !krOut.signOut && svcState(Kr).by !== "signin"
      && !fs.existsSync(path.join(Kr.ud, ".clear-pending")) && keyPub(Kr) === Kr.lead.public && K.relayTeams(Kr.teamsFile).length > 0,
      "le17 no keyring on Sign out keeps the key and teams silently without marking for clearing: "
      + short({ by: svcState(Kr).by, clearMark: fs.existsSync(path.join(Kr.ud, ".clear-pending")), key: keyPub(Kr) === Kr.lead.public }));
    if (ONLY === "le17") return;

    /* le18: admin session (no store) on Sign out keeps key and teams silently without marking .clear-pending. */
    const Ad = await computerOf(world, svc, lab, "ad", "quill-lead", { leads: true });
    shells.push(Ad.shell);
    fs.writeFileSync(path.join(Ad.ud, "licence-service.json"), JSON.stringify(Object.assign({}, svcState(Ad), { by: "admin", admin: true })));
    const adOut = await Ad.shell.ask("studio:licence-signout");
    check(!!adOut && !adOut.error && !adOut.signOut && svcState(Ad).by !== "admin"
      && !fs.existsSync(path.join(Ad.ud, ".clear-pending")) && keyPub(Ad) === Ad.lead.public && K.relayTeams(Ad.teamsFile).length > 0,
      "le18 admin session (no store) on Sign out keeps the key and teams silently without marking for clearing: "
      + short({ by: svcState(Ad).by, clearMark: fs.existsSync(path.join(Ad.ud, ".clear-pending")), key: keyPub(Ad) === Ad.lead.public }));
    if (ONLY === "le18") return;
  } finally {
    for (const d of desks) { try { await d.ch.stop(); } catch { /* not started */ } }
    for (const s of shells) { try { await s.done(); } catch { /* already gone */ } }
  }
}

async function companyCheck() {
  const world = await relayWorld(), svc = service(), lab = path.join(LAB, "co-" + hex(3));
  fs.mkdirSync(lab, { recursive: true });
  const lic = svc.licence("quill-co");
  const COMP = "HKEY_LOCAL_MACHINE\\SOFTWARE\\Policies\\Etiuda\r\n    Managed    REG_DWORD    0x1\r\n    PersonalStore    REG_SZ    company\r\n";
  const shells = [];
  try {
    const CO = await computerOf(world, svc, lab, "co1", "quill-co", { policy: COMP });
    shells.push(CO.shell);
    const on1 = await lookUntil(CO, async () => CO.shell.mod.leadStoreOf().now().state === "on", 16);
    const folderKey = ST.keyRead(FOLDER.files.get("quill-co") || "");
    const row = folderKey ? svc.db.raw.prepare("SELECT licence FROM stores WHERE rt = ?").get(folderKey.rt) : null;
    const CO2 = await computerOf(world, svc, lab, "co2", "quill-co", { policy: COMP });
    shells.push(CO2.shell);
    const on2 = await lookUntil(CO2, async () => CO2.shell.mod.leadStoreOf().now().state === "on", 16);
    check(on1 && !!row && row.licence === lic.id && on2,
      "le19 PersonalStore company on a managed computer sends company on store/studio so the store binds to the licence and a second Studio joins it: "
      + short({ on1, row, licId: lic.id, on2, s1: CO.shell.mod.leadStoreOf().now(), s2: CO2.shell.mod.leadStoreOf().now() }));
  } finally {
    for (const s of shells) { try { await s.done(); } catch { /* already gone */ } }
  }
}

async function main() {
  try {
    if (only("lp1", "lp1b", "lp2", "lp3", "lp4", "lp9")) await pure();
    if (only("lp11")) await copyCheck();
    if (only("lp5")) await folderAskCheck();
    if (only("lp6")) await unadoptedCheck();
    if (only("lp7", "lp8")) await waitAndPolicyChecks();
    if (only("ls1", "ls2", "ls3", "ls4")) await serviceChecks();
    if (only("le1", "le2", "le3", "le4", "le6", "le7", "le8", "le9", "le11", "le12", "le13", "le14", "le15", "le16", "le17", "le18")) await computers();
    if (only("le19")) await companyCheck();
  } catch (e) {
    check(false, "lead-store threw: " + (e && e.stack ? e.stack.split("\n").slice(0, 5).join(" / ") : e));
  }
  if (!ONLY) {
    const LSF = "src/lead-store.cjs", SV = "service/licence/core.mjs", LC = "src/licence-client.mjs", SH = "shell/main.js";
    copyPlants({ root: ROOT, self: SELF, label: "lead-store", onlyVar: "LEAD_STORE_ONLY", timeout: 300000, check, skip, plants: [
      { mark: "ls-best", leg: "lp3", rel: LSF, line: "    if (!best || p.t > best.t) best = p;" },
      { mark: "ls-own-later", leg: "lp3", rel: LSF, line: "" },
      { mark: "ls-fresh-over", leg: "lp3", rel: LSF, line: "" },
      { mark: "ls-notice-since", leg: "lp4", rel: LSF, line: "" },
      { mark: "ls-folder-org", leg: "lp5", rel: LC, line: "    return { token: \"\", why: \"ungiven\" };" },
      { mark: "ls-folder-lacks", leg: "lp5", rel: LC, line: "  const lacks = false;" },
      { mark: "store-studio-signed", leg: "ls1", rel: SV, line: "      const no = answer(403, { ok: false, reason: \"signature\" });" },
      { mark: "store-studio-cert", leg: "ls1", rel: SV, line: "      const store = null;" },
      { mark: "store-studio-seat", leg: "ls2", rel: SV, line: "      seated = !!seat;" },
      { mark: "store-studio-owner", leg: "ls3", rel: SV, line: "" },
      { mark: "store-studio-ended", leg: "ls4", rel: SV, line: "      if (kept.ended_at > 0) return answer(403, { ok: false, reason: \"store\" });" },
      { mark: "store-studio-ended-client", leg: "ls4", rel: LC, line: "  if (a.ok !== true && (a.reason === \"signin\" || a.reason === \"store\" || a.reason === \"stale\")) return { why: a.reason };" },
      { mark: "ls-held-sent", leg: "le1", rel: LSF, line: "    return false;" },
      { mark: "ls-unadopted", leg: "lp6", rel: LSF, line: "" },
      { mark: "ls-folder-opened", leg: "lp7", rel: LC, line: "" },
      { mark: "ls-policy-off", leg: "lp8", rel: LSF, line: "" },
      { mark: "ls-others-newest", leg: "lp9", rel: LSF, line: "  return out;" },
      { mark: "so-owed-stays", leg: "le12", rel: SH, line: "  if (false) {" },
      { mark: "so-wait-held", leg: "le12", rel: SH, line: "" },
      { mark: "clear-keys", leg: "le13", rel: SH, line: "" },
      { mark: "clear-names", leg: "le13", rel: SH, line: "" },
      { mark: "so-offline-asks", leg: "le14", rel: SH, line: "    signOutWaitStart();" },
      { mark: "so-keeps", leg: "le15", rel: SH, line: "" },
      { mark: "so-nokey-keeps", leg: "le16", rel: SH, line: "" },
      { mark: "so-store-keeps", leg: "le15", rel: SH, line: "" },
      { mark: "ls-grant-company", leg: "le19", rel: SH, line: "  return (await licenceClient()).storeStudio(wire.licenceRequest, open, { desk: extra.desk, rt, store: sPub, replace: extra.replace === true }, Date.now());" },
    ] });
  }
  process.stdout.write("#counts checks=" + asserted + " skipped=" + skipped + " failed=" + failed + " expected=" + EXPECTED + NL);
  if (!ONLY && asserted + skipped !== EXPECTED) {
    process.stdout.write("SUITE DID NOT COMPLETE: " + (asserted + skipped) + " of " + EXPECTED + " checks ran" + NL);
    return 78;
  }
  process.stdout.write("lead-store  " + asserted + " assertion(s), " + skipped + " skipped, " + failed + " failure(s)" + NL);
  return Math.min(failed, 63);
}

main().then((c) => process.exit(c), (e) => { process.stderr.write(String(e && e.stack || e) + NL); process.exit(2); });
/* What the relay keeps for a team, briefly, for a failure's line. */
function S2(world, rt) { return world.entries(rt).map(([k, v]) => k.startsWith("blob:") ? "blob " + v.place + " " + (v.path || "") : k).slice(0, 30); }
