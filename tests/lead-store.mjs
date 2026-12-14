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
 *   lc1  B, its catalogs folder empty, has after its look A's catalog: project.json, the draft as A last saved it and A's latest
 *        edition, byte for byte; nothing typed, chosen or imported
 *   lc2  a card added on A reaches B's draft
 *   le3  B publishes an edition to that team from the catalog it received, and a desk on the team, holding the team key, takes it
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
 *        nobody out at once, waits, and signs out by itself once the change arrives, marking the computer for clearing its keys and teams
 *   lc6  A and B each change the catalog before they meet (B off line): the later write stands in place on both, and the version that
 *        gave way is kept on both as a catalog of its own, named for the computer that wrote it
 *   lc3  only the latest edition travels: a fresh Studio B2 holds the catalog with B's later edition alone, while A holds both
 *   lc7  a catalog missing from B2's folder without Remove (moved away by hand) is no removal: B2's place still names it, and A keeps it
 *   lc14 a removal from another computer takes a catalog only where Remove would: none whose team folder sits inside it, at any depth
 *   lt7  a team's file counts as a team's folder inside the catalog, deeper than the walk reads too
 *   lt8  while a review's decision or a publish runs on a catalog, the merge neither lands into it nor removes it, and does both after
 *   lt9  the worker thread names a catalog busy while a verb that may write it runs, and not for a verb that only reads
 *   le13 (moved: was "... and the door says it was cleared", then "... its catalogs included"): signed out and in again on the same
 *        computer, every file of every catalog is exactly as it was, byte for byte over the whole catalogs folder, while the person's keys
 *        and teams were cleared, the door is its ordinary one, and the sign-in gets the key and the team back
 *   lc16 Sign out writes nothing to a synced catalogs folder (RootHold needed), not even a change waiting at the account, and the next
 *        start clears nothing there
 *   le14 (moved: was "a non-persistent desktop (NonPersistent) offline ...: Sign out, which clears there, signs nobody out") off line with
 *        a change not on the account: Sign out signs nobody out and does not wait; Sign out and lose them signs out and clears
 *   lc5  (moved: was "... and those it holds are gone") signed out off line: started again, every file of every catalog as it was
 *   lc8  another account on the same Windows login: the first account's catalogs are not listed, do not open, stay as they were and never
 *        reach the second account's store; one the second account makes and opens travels as theirs
 *   lc15 a catalog marked to no account is listed, and its first open marks it to the account that opens it
 *   lc9  Remove of a second folder of one id sends no removal; Remove of another account's catalog is refused; Remove of the catalog does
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
 *        clear-names (le13), so-owed-stays (le12), so-wait-held (le12), so-offline-asks (le14), so-keeps (le15), so-store-keeps (le15),
 *        ct-land (lc1), ct-stamp (lc2), ct-keep-both (lc6), ct-latest (lc3), ct-held (le12), ct-owed (le12), ct-missing-held (lc7),
 *        so-policy-keeps (le15), ct-team-deep (lt7), ct-team-file (lt7), ct-busy (lt8), st-thread-busy (lt9), ct-trash-team (lc14),
 *        so-writes-none (lc16), ct-theirs-refused (lc8), ct-list-theirs (lc8), ct-mark-open (lc15);
 *        retired with one Sign out: mp-nonpersistent (lp10), so-shared-clears (le14); retired with the catalogs' clear: ct-clear,
 *        ct-clear-held, ct-clear-stamp, ct-history, ct-mark-own, so-history-asks, so-history-cancel, so-wait-history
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
import { cacheMark, dropSince, dropEntry } from "./cache-drop.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SELF = fileURLToPath(import.meta.url);
const nodeRequire = createRequire(import.meta.url);
const NL = "\n";
const ONLY = process.env.LEAD_STORE_ONLY || "";
const EXPECTED = 106; /* 59, plus the catalogs' eleven checks (lc1 to lc16 but lc4 and lc10 to lc13), the travel's own nine (lt1 to lt9) and their twenty-seven plants */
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
const Travel = nodeRequire("../src/catalog-travel.cjs");
const RootHold = nodeRequire("../src/root-hold.cjs");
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
  /* `opts.platform` stands in for process.platform while the shell loads, which is when it decides whether to ask the keyring. */
  const platformWas = Object.getOwnPropertyDescriptor(process, "platform");
  if (opts && opts.platform) Object.defineProperty(process, "platform", { value: opts.platform, configurable: true });
  const restore = () => {
    if (restore.did) return;
    restore.did = true;
    Object.defineProperty(process, "platform", platformWas);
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
/* The hash standing for the account `sub`, as the shell's sign-in keeps it (src/licence-client.mjs accountOf): one per account, made by
   whoOf from the lab token itself, so a mark a renewal writes and one written from here agree however slow the runner is. */
const labPerson = (sub) => Client.whoOf(idToken(sub)).slice(0, 32);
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
/* What clearing must leave nothing of, in a profile: the person's key and every key set aside, the teams and their mirrors, the store. */
function personLeft(ud) {
  let names = [];
  try { names = fs.readdirSync(ud); } catch { names = []; }
  return names.filter((n) => /^signing-key.*\.json$/.test(n) || ["teams.json", "relay", "relay-grant.json", "member-key.json", LS.STATE_NAME, LS.OWN_NAME, LS.MIRROR_DIR,
    "desk-seats.json", "team-people.json"].indexOf(n) >= 0);
}
/* Every file under a catalogs folder by its path and the sha256 of its bytes; the root hold's file, which its own beat rewrites, is no catalog's. */
function filesOf(root) {
  const out = {};
  const walk = (d, rel) => {
    let list = [];
    try { list = fs.readdirSync(d, { withFileTypes: true }); } catch { return; }
    for (const e of list) {
      const r = rel ? rel + "/" + e.name : e.name;
      if (!rel && e.name === RootHold.HOLD_FILE) continue;
      if (e.isDirectory()) walk(path.join(d, e.name), r);
      else out[r] = crypto.createHash("sha256").update(fs.readFileSync(path.join(d, e.name))).digest("hex");
    }
  };
  walk(root, "");
  return Object.fromEntries(Object.keys(out).sort().map((k) => [k, out[k]]));
}
const filesSame = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const filesDiffer = (a, b) => Object.keys(Object.assign({}, a, b)).filter((k) => a[k] !== b[k]).slice(0, 8);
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
const draftOf = (dir) => { try { return fs.readFileSync(path.join(dir, "draft.json"), "utf8"); } catch { return null; } };
/* A catalog's editions, oldest first by the engine's own order, and one edition's files {name: text}. */
function editionsOf(dir) {
  const older = Engine.editionRules().catalogEditionOlder;
  let eds = [];
  try { eds = fs.readdirSync(path.join(dir, "archive"), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name); } catch { eds = []; }
  return eds.sort((x, y) => (older(x, y) ? -1 : older(y, x) ? 1 : 0));
}
function editionFiles(dir, ed) {
  const out = {};
  try { for (const n of fs.readdirSync(path.join(dir, "archive", ed)).sort()) out[n] = fs.readFileSync(path.join(dir, "archive", ed, n), "utf8"); } catch { /* none */ }
  return out;
}
const shelfOf = (dir) => { try { return (JSON.parse(draftOf(dir)).tags || []).find((t) => t.kind === "shelf").id; } catch { return ""; } };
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
    const K1 = "c".repeat(64), K2 = "d".repeat(64), text = LS.placeText(place, K1);
    const back = LS.placeRead(text, by, K1);
    /* The copy is sealed under K in the place's own text: the mirror on disk never holds it in the clear, and an older place holding it
       so is not read. */
    const olderPlain = JSON.stringify(Object.assign(JSON.parse(text), { format: 2, copy: place.copy, sealed: undefined }));
    /* Each seal takes a fresh nonce: two seals of the same place under the same K begin with different 12 bytes. */
    const ivOf = (t) => Buffer.from(JSON.parse(t).sealed, "base64").subarray(0, 12).toString("hex");
    const freshIv = ivOf(text) !== ivOf(LS.placeText(place, K1));
    check(!!back && back.gen === 2 && back.host === "LAPTOP-1" && back.opened === 7 && JSON.stringify(back.copy) === JSON.stringify(place.copy)
      && JSON.parse(text).copy === undefined && text.indexOf("\"kind\":\"x\"") < 0 && LS.placeText(place, "") === null
      && LS.placeRead(text, "k-" + "2".repeat(16), K1) === null && LS.placeRead(text, by, K2) === null && LS.placeRead(olderPlain, by, K1) === null
      && LS.placePlain(olderPlain) && !LS.placePlain(text) && freshIv
      && LS.placeRead(text.replace(LS.PLACE_KIND, "x"), by, K1) === null,
      "lp2 a place reads back as written, its copy sealed under K with a fresh nonce each time, and is refused under another id, kind or K, or with its copy in the clear: " + short(back));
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
/* ---- THE CATALOGS' TRAVEL ON ITS OWN (src/catalog-travel.cjs), two computers of one person over a store held in memory -------------- */
async function travelChecks() {
  const SY = nodeRequire(path.join(PIN, "shell", "sync", "sync.cjs"));
  const { writeWhole } = nodeRequire("../src/whole-write.cjs");
  const base = path.join(LAB, "lt-" + hex(3));
  const ids = { A: "k-" + "a".repeat(16), B: "k-" + "b".repeat(16) }, keys = { rt: "lt-store", devices: [{ id: ids.A }, { id: ids.B }] };
  const store = new Map();
  const io = { read: (r) => (store.has(r) ? Buffer.from(store.get(r), "utf8") : null), write: (r, t) => store.set(r, String(t)), list: () => [...store.keys()], remove: (r) => store.delete(r) };
  const sentOf = (r) => (store.has(r) ? { sha: crypto.createHash("sha256").update(Buffer.from(store.get(r), "utf8")).digest("hex") } : null);
  let clock = 1700000000000;
  const computer = (name, o) => {
    const root = path.join(base, name + "-projects"), bin = path.join(base, name + "-bin");
    fs.mkdirSync(root, { recursive: true }); fs.mkdirSync(bin, { recursive: true });
    let st = null;
    const c = { name, root, bin, placed: [], busy: [], write: (at, text, was) => writeWhole(at, text, Buffer.isBuffer(was) ? { was } : undefined) };
    c.t = Travel.createCatalogTravel({ SY: Object.assign({}, SY, o && o.SY), me: () => ids[name[0]], host: () => name, hostOf: (id) => (id === ids.A ? "LAPTOP-A" : id === ids.B ? "LAPTOP-B" : ""),
      roots: () => ({ root, placed: c.placed }), older: (a, b) => a < b, stem: (n) => n, sampleId: (o && o.sampleId) || "",
      write: (at, text, was) => c.write(at, text, was),
      trash: async (dir) => { fs.renameSync(dir, path.join(bin, path.basename(dir) + "-" + hex(3))); return true; },
      mayLand: () => true, account: () => Travel.accountMark("lt-person"), busy: (dir) => c.busy.some((d) => path.resolve(d) === path.resolve(dir)), now: () => (clock += 1000), load: () => st, save: (x) => { st = x; }, seen: () => [], see: () => {} });
    return c;
  };
  const cat = (root, folder, id, extra) => {
    const d = path.join(root, folder);
    fs.mkdirSync(d, { recursive: true });
    fs.writeFileSync(path.join(d, "project.json"), JSON.stringify(Object.assign({ id, displayName: folder, draft: "draft.json" }, extra || {}), null, 1) + NL);
    fs.writeFileSync(path.join(d, "draft.json"), JSON.stringify({ id, cards: [folder] }, null, 1) + NL);
    return d;
  };
  const names = (root) => { try { return fs.readdirSync(root).sort(); } catch { return []; } };
  const both = async (A, B, n) => { for (let i = 0; i < (n || 1); i++) { await A.t.tend(io, keys, true); await B.t.tend(io, keys, true); } };
  const idsIn = (root) => names(root).map((n) => { try { return JSON.parse(fs.readFileSync(path.join(root, n, "project.json"), "utf8")).id; } catch { return ""; } });

  /* lt1: Remove of a second folder holding one id is no removal, and a removal asked for a catalog the folder still holds is dropped,
     so the catalog going missing later (moved by hand) never sends it to the other computer's recycle bin. */
  {
    store.clear();
    const A = computer("A1"), B = computer("B1"), X = "lt-cat-x01";
    const x1 = cat(A.root, "X1", X);
    await both(A, B);
    const dup = path.join(A.root, "X1 copy");
    fs.cpSync(x1, dup, { recursive: true });
    const counted = { orig: A.t.counted(x1), dup: A.t.counted(dup) };
    fs.renameSync(dup, path.join(A.bin, "X1 copy"));
    A.t.removed(X);
    await both(A, B);
    fs.renameSync(x1, path.join(base, "A1-moved-away"));
    await both(A, B, 2);
    check(idsIn(B.root).indexOf(X) >= 0 && !names(B.bin).length && counted.orig === X && counted.dup === "",
      "lt1 a second folder of one id removed with Remove, then the catalog itself gone missing without Remove: the other computer keeps it, "
      + "and only the folder the catalog travels as counts as its removal: " + short({ b: names(B.root), bin: names(B.bin), counted }));
  }
  /* lt2: a landing meets a save made after the merge read the catalog: the save stands, and the landing is made again later. */
  {
    store.clear();
    const A = computer("A2"), B = computer("B2"), Y = "lt-cat-y01";
    const y = cat(A.root, "Y", Y);
    await both(A, B);
    const yB = path.join(B.root, names(B.root)[0] || "-");
    fs.writeFileSync(path.join(y, "draft.json"), JSON.stringify({ id: Y, cards: ["Y", "from A"] }, null, 1) + NL);
    await A.t.tend(io, keys, true);
    const save = JSON.stringify({ id: Y, cards: ["Y", "saved on B"] }, null, 1) + NL;
    let raced = false;
    B.write = (at, text, was) => {
      if (!raced && path.basename(at) === "draft.json" && path.dirname(at) === yB) { raced = true; fs.writeFileSync(at, save); }
      return writeWhole(at, text, Buffer.isBuffer(was) ? { was } : undefined);
    };
    await B.t.tend(io, keys, true);
    const kept = fs.readFileSync(path.join(yB, "draft.json"), "utf8") === save;
    B.write = (at, text, was) => writeWhole(at, text, Buffer.isBuffer(was) ? { was } : undefined);
    await both(A, B, 3);
    const drafts = names(B.root).map((n) => { try { return fs.readFileSync(path.join(B.root, n, "draft.json"), "utf8"); } catch { return ""; } });
    check(raced && kept && drafts.some((d) => d.indexOf("saved on B") >= 0) && drafts.some((d) => d.indexOf("from A") >= 0) && names(B.root).length === 2
      && JSON.stringify(names(B.root)) === JSON.stringify(names(A.root)),
      "lt2 a landing that meets a save made since the merge read the catalog leaves the save, and both versions stand after the next merges: "
      + short({ raced, kept, a: names(A.root), b: names(B.root) }));
  }
  /* lt3: the sample catalog untouched, which no computer holds an entry for, is neither owed nor held, so a sign-out never waits on it. */
  {
    store.clear();
    const S = "lt-sample-1", A = computer("A3", { sampleId: S }), B = computer("B3", { sampleId: S });
    cat(A.root, "Mine", "lt-cat-m01");
    cat(B.root, "Sample", S);
    await both(A, B, 3);
    const h = B.t.holding(io, keys, sentOf);
    check(h.owed === 0 && !h.held.some((x) => x.id === S),
      "lt3 the sample catalog untouched is neither owed nor held, so a sign-out never waits on it and never clears it: " + short({ owed: h.owed, held: h.held.map((x) => x.id) }));
  }
  /* lt4: a catalog pointed at outside the catalogs folder (often a share) does not travel: never marked, never uploaded, never landed. */
  {
    store.clear();
    const A = computer("A4"), B = computer("B4"), P = "lt-cat-p01";
    const outside = cat(path.join(base, "A4-share"), "Shared", P);
    A.placed = [outside];
    const before = fs.readFileSync(path.join(outside, "project.json"), "utf8");
    await both(A, B, 2);
    const inStore = [...store.keys()].some((k) => k.indexOf(crypto.createHash("sha256").update(Travel.itemOf(P)).digest("hex").slice(0, 32)) >= 0);
    check(fs.readFileSync(path.join(outside, "project.json"), "utf8") === before && !inStore && idsIn(B.root).indexOf(P) < 0,
      "lt4 a catalog pointed at outside the catalogs folder is never marked, uploaded or landed: " + short({ inStore, b: names(B.root) }));
  }
  /* lt5: a name from the store Windows cannot hold (a device name, a trailing dot) is no bundle. */
  {
    const ok = { id: "lt-cat-n01", kind: Travel.BUNDLE_KIND, format: 1, name: "N", project: { id: "lt-cat-n01", draft: "draft.json" }, draft: { name: "draft.json", text: "{}" }, edition: null };
    const withEd = (files, name) => JSON.stringify(Object.assign({}, ok, { edition: { name: name || "rev-1", files } }));
    const r = { plain: !!Travel.bundleRead(JSON.stringify(ok), ok.id), edition: !!Travel.bundleRead(withEd({ "a.ec": "x" }), ok.id),
      device: Travel.bundleRead(withEd({ "aux.ec": "x" }), ok.id) === null, folder: Travel.bundleRead(withEd({ "a.ec": "x" }, "con"), ok.id) === null,
      dot: Travel.bundleRead(withEd({ "a.ec.": "x" }), ok.id) === null };
    check(Object.values(r).every(Boolean), "lt5 a file or folder name from the store that Windows cannot hold is refused: " + short(r));
  }
  /* lt6: a new catalog lands whole under its name, built beside it first; a landing left half made is never read as a catalog. */
  {
    store.clear();
    const A = computer("A6"), B = computer("B6"), Z = "lt-cat-z01";
    cat(A.root, "Zed", Z);
    cat(B.root, Travel.STAGE + "999-left", "lt-cat-z02");
    await both(A, B, 2);
    const listed = B.t.here();
    check(idsIn(B.root).indexOf(Z) >= 0 && names(B.root).filter((n) => n.startsWith(Travel.STAGE)).length === 1 && !Object.keys(listed.items).some((i) => i.indexOf("lt-cat-z02") >= 0),
      "lt6 a new catalog lands whole under its name, and a landing left half made is never read as a catalog: " + short({ b: names(B.root) }));
  }
  /* lt7: a team's file deeper than the walk reads still counts as a team's folder inside the catalog (a walk cut short answers true). */
  {
    const plainCat = cat(base, "Plain7", "lt-cat-p07");
    fs.mkdirSync(path.join(plainCat, "archive", "rev-1"), { recursive: true });
    const deep = cat(base, "Deep7", "lt-cat-d07"), at = path.join(deep, "a", "b", "c", "d", "e", "team");
    fs.mkdirSync(at, { recursive: true });
    fs.writeFileSync(path.join(at, "etiuda-team.json"), "{}" + NL);
    const near = cat(base, "Near7", "lt-cat-n07");
    fs.mkdirSync(path.join(near, "team"), { recursive: true });
    fs.writeFileSync(path.join(near, "team", "etiuda-team.json"), "{}" + NL);
    const r = { plain: Travel.holdsTeam(plainCat) === false, near: Travel.holdsTeam(near) === true, deep: Travel.holdsTeam(deep) === true };
    check(r.plain && r.near && r.deep, "lt7 a team's file counts as a team's folder inside the catalog, deeper than the walk reads too, and a catalog without one holds none: " + short(r));
  }
  /* lt8: while a verb that may write a catalog runs on it here (a review's decision, a publish), the merge neither lands into it nor removes
     it; once that verb is answered, the next merge does both. */
  {
    store.clear();
    const A = computer("A8"), B = computer("B8"), Y = "lt-cat-y01", W = "lt-cat-w01";
    const dirOf = (root, id) => { const n = names(root).find((x) => { try { return JSON.parse(fs.readFileSync(path.join(root, x, "project.json"), "utf8")).id === id; } catch { return false; } }); return n ? path.join(root, n) : ""; };
    const ya = cat(A.root, "Yew", Y), wa = cat(A.root, "Wren", W);
    await both(A, B, 2);
    const yb = dirOf(B.root, Y), wb = dirOf(B.root, W), had = !!yb && !!wb;
    fs.writeFileSync(path.join(ya, "draft.json"), JSON.stringify({ id: Y, cards: ["Yew", "changed on A"] }, null, 1) + NL);
    fs.renameSync(wa, path.join(A.bin, "Wren"));
    A.t.removed(W);
    B.busy = [yb, wb];
    const before = had ? fs.readFileSync(path.join(yb, "draft.json"), "utf8") : "";
    await both(A, B, 2);
    const stood = had && fs.readFileSync(path.join(yb, "draft.json"), "utf8") === before && fs.existsSync(wb);
    B.busy = [];
    await both(A, B, 2);
    const took = had && fs.readFileSync(path.join(yb, "draft.json"), "utf8").indexOf("changed on A") >= 0 && !fs.existsSync(wb);
    check(had && stood && took, "lt8 while a review's decision or a publish runs on a catalog, the merge neither lands into it nor removes it, and does both once it is answered: "
      + short({ had, stood, took, b: names(B.root) }));
  }
  /* lt9: the worker thread names a catalog busy from a call that may write it until that call is answered, a folder inside it too; a verb
     that only reads makes nothing busy. */
  {
    const T = nodeRequire("../src/studio-thread.cjs");
    const d = path.join(base, "thread-busy"), inner = path.join(d, "inner"), read = path.join(base, "thread-read");
    const writes = T.call("addTag", inner, "shelf", { en: "Busy" }).catch(() => null);
    const reads = T.call("listProposals", read).catch(() => null);
    const during = { inner: T.busy(inner), outer: T.busy(d), other: T.busy(path.join(base, "thread-other")), read: T.busy(read) };
    await writes; await reads;
    const after = T.busy(d);
    check(during.inner && during.outer && !during.other && !during.read && !after,
      "lt9 a catalog is busy while a verb that may write it runs, and not once it is answered or for a verb that only reads: " + short({ during, after }));
  }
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
  CHAN.diskIO(path.join(ud, LS.MIRROR_DIR, rt)).write(LS.placeRel(other), LS.placeText({ by: other, t: 5, gen: 1, pub: "4".repeat(64), copy: { kind: "x" }, host: "" }, "1".repeat(64)));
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
  /* The team leader's one seat, found by the person the Studio's key is bound to, freed and then put back as it was. */
  const mine = svc.db.raw.prepare("SELECT s.person AS person, s.proved_at AS proved_at FROM seats s JOIN bindings b ON b.person = s.person WHERE b.lead = ?").get(open.public);
  const freedRows = mine ? svc.db.raw.prepare("UPDATE seats SET proved_at = 0 WHERE person = ?").run(mine.person).changes : 0;
  const freed = await Client.storeStudio(svc.ask, open, { desk: desk.pub, rt, store: S }, Date.now());
  if (mine) svc.db.raw.prepare("UPDATE seats SET proved_at = ? WHERE person = ?").run(mine.proved_at, mine.person);
  check(unbound.why === "signin" && !unbound.store && freedRows === 1 && freed.why === "signin" && !freed.store,
    "ls2 a key bound to nobody, and a team leader whose one seat was freed, are refused \"signin\" and handed no certificate: " + short({ unbound, freedRows, freed }));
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

    /* THE CATALOGS TRAVEL: B's catalogs folder was empty, and nothing is typed, chosen or imported there. */
    const catId = (projectOf(A.dir) || {}).id, bRoot = path.join(lab, "b-projects");
    const bGot = await lookUntil(B, async () => { const d = catalogsIn(bRoot)[catId]; return !!d && draftOf(d) === draftOf(A.dir); }, 20);
    const bCat = catalogsIn(bRoot)[catId] || "";
    const aEds = editionsOf(A.dir), bEds = bCat ? editionsOf(bCat) : [];
    const sameEdition = aEds.length === 1 && bEds.length === 1 && bEds[0] === aEds[0] && JSON.stringify(editionFiles(bCat, bEds[0])) === JSON.stringify(editionFiles(A.dir, aEds[0]));
    const travelling = (d) => { const p = projectOf(d); if (p) for (const k of Travel.LOCAL_FIELDS) delete p[k]; return p; };
    const ownKept = !!bCat && (projectOf(bCat) || {}).folder === null && !("place" in (projectOf(bCat) || {})) && !!(projectOf(A.dir) || {}).folder;
    check(bGot && !!bCat && JSON.stringify(travelling(bCat)) === JSON.stringify(travelling(A.dir)) && ownKept && draftOf(bCat) === draftOf(A.dir) && sameEdition,
      "lc1 B, its catalogs folder empty, has A's catalog after its look: project.json, the draft as A last saved it and A's latest edition, byte for byte: "
      + short({ got: bGot, folder: bCat && path.basename(bCat), editions: [aEds, bEds], project: JSON.stringify(projectOf(bCat)) === JSON.stringify(projectOf(A.dir)), same: sameEdition }));
    if (ONLY === "lc1") return;

    await Studio.addCard(A.dir, shelfOf(A.dir), "Second opening", "Good afternoon from the first computer.");
    const edited = draftOf(A.dir);
    const bEdit = await until(async () => { await lookUntil(A, async () => true, 1); await lookUntil(B, async () => true, 1); return draftOf(bCat) === edited; }, 30000);
    check(bEdit && !!edited && edited.indexOf("Second opening") >= 0, "lc2 a card added on A reaches B's draft: " + short({ arrived: bEdit }));
    if (ONLY === "lc2") return;

    /* B publishes, from the catalog it received. */
    const bMirror = K.relayMirror(B.teamsFile, (K.keptTeam(B.teamsFile, A.teamId).relay || {}).rt || A.rt);
    const teamThere = await until(async () => { await B.shell.fire("focus"); try { return !!(await heldTeam(bMirror, { key: B.keyAt })).team; } catch { return false; } }, 20000);
    const bDir = bCat;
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
    /* A team file that moved on between this read and the write (the other computer's rename already taken in) is read again, as a
       person's second press would: the write is refused locally, never signed over the newer one. */
    const named = async (c, name) => {
      const mirror = K.relayMirror(c.teamsFile, A.rt);
      for (let i = 0; ; i++) {
        const t = (await heldTeam(mirror, { key: c.keyAt })).team;
        try { await writeTeam(mirror, withName(t, name), { key: c.keyAt, passphrase: labSecret(c.keyAt) }); return t.rev; }
        catch (e) { if (i >= 3 || !/moved on since it was read/.test(String(e && e.message))) throw e; }
      }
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

    /* Both computers change the catalog before they meet: A's change reaches the account while B is off line, then B's. */
    await lookUntil(B, async () => editionsOf(A.dir).length === 2 && draftOf(A.dir) === draftOf(bCat), 12);
    B.relayT.down = true;
    await Studio.addCard(A.dir, shelfOf(A.dir), "From the first", "Written on the first computer.");
    await lookUntil(A, async () => ((await A.shell.mod.leadStoreShown()) || {}).held === true, 12);
    await Studio.addCard(bCat, shelfOf(bCat), "From the second", "Written on the second computer.");
    await wait(50);
    B.relayT.down = false;
    /* On a computer: the original in place with the second computer's change, and the first's version kept beside it. */
    const bothKept = (root) => {
      const all = catalogsIn(root), orig = all[catId] ? draftOf(all[catId]) : "";
      const kept = Object.keys(all).filter((id) => id !== catId).map((id) => ({ id, draft: draftOf(all[id]) || "", name: path.basename(all[id]) }))
        .find((k) => k.draft.indexOf("From the first") >= 0 && k.draft.indexOf("From the second") < 0) || null;
      return { held: !!orig && orig.indexOf("From the second") >= 0 && orig.indexOf("From the first") < 0, kept };
    };
    const settledBoth = await until(async () => {
      await lookUntil(A, async () => true, 1); await lookUntil(B, async () => true, 1);
      const a = bothKept(path.dirname(A.dir)), b = bothKept(bRoot);
      return a.held && b.held && !!a.kept && !!b.kept;
    }, 40000);
    const aKept = bothKept(path.dirname(A.dir)), bKept = bothKept(bRoot);
    check(settledBoth && !!aKept.kept && !!bKept.kept && aKept.kept.id === bKept.kept.id && aKept.kept.name.indexOf(" (") > 0,
      "lc6 A and B each change the catalog before they meet: the later write stands in place on both, and the version that gave way is kept on both "
      + "as a catalog of its own, named for the computer that wrote it: " + short({ settled: settledBoth, a: aKept, b: bKept }));
    if (ONLY === "lc6") return;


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
    const b2Root = path.join(lab, "b2-projects"), aLatest = editionsOf(A.dir).slice(-1)[0] || "";
    const b2Got = await lookUntil(B2, async () => { const d = catalogsIn(b2Root)[catId]; return !!d && editionsOf(d).length > 0 && draftOf(d) === draftOf(A.dir); }, 20);
    const b2Cat = catalogsIn(b2Root)[catId] || "", b2Eds = b2Cat ? editionsOf(b2Cat) : [];
    check(b2Got && editionsOf(A.dir).length === 2 && b2Eds.length === 1 && b2Eds[0] === aLatest
      && JSON.stringify(editionFiles(b2Cat, aLatest)) === JSON.stringify(editionFiles(A.dir, aLatest)),
      "lc3 only the latest edition travels: a fresh Studio B2 holds the catalog with the later edition alone, while A holds both: "
      + short({ got: b2Got, a: editionsOf(A.dir), b2: b2Eds }));
    if (ONLY === "lc3") return;
    /* A catalog missing from the folder without Remove (moved away by hand, another folder chosen, a share not reached) is no removal. */
    const b2Away = path.join(lab, "b2-moved");
    fs.renameSync(b2Cat, b2Away);
    await lookUntil(B2, async () => false, 2);
    const lsB2 = B2.shell.mod.leadStoreOf();
    const b2Named = (() => { try { return JSON.parse(fs.readFileSync(path.join(B2.ud, LS.MIRROR_DIR, lsB2.keys().rt, "desks", lsB2.me().id, "catalogs.json"), "utf8")).items["f:" + catId + ".ec"] || null; } catch { return null; } })();
    check(!!b2Named && b2Named.h !== null && !!catalogsIn(path.dirname(A.dir))[catId],
      "lc7 a catalog missing from B2's folder without Remove is no removal: B2's place still names it, and A keeps it: " + short({ named: b2Named && { h: !!b2Named.h, by: b2Named.by } }));
    if (ONLY === "lc7") return;
    await B2.shell.done();

    /* A team key at the next number this computer holds for A's team (an earlier computer's change may have reached it through the store). */
    const nextEpoch = (c) => { let held = {}; try { held = K.teamKeysOf(c.teamsFile, c.vault)[A.teamId] || {}; } catch { held = {}; }
      return Math.max(0, ...Object.keys(held).map(Number).filter(Number.isInteger)) + 1; };
    /* ONE SIGN OUT (moved: was a shared computer, SharedComputer with Managed): a computer with no policy, signed in, and its store on. */
    /* S's catalogs folder is a synced one (under OneDrive), which RootHold names as needed. */
    const sName = path.join("OneDrive", "s");
    const S = await computerOf(world, svc, lab, sName, "quill-lead");
    shells.push(S.shell);
    const sIn = await lookUntil(S, async () => keyPub(S) === freshPub && !!K.keptTeam(S.teamsFile, A.teamId) && ((await S.shell.mod.leadStoreShown()) || {}).held === true, 20);
    const sRoot = path.join(lab, sName + "-projects"), sHad = Object.keys(catalogsIn(sRoot));
    const sMade = await Studio.newProject(sRoot, "Quillmoor Local", [{ code: "en", name: "English" }]);
    const sDraft = sMade && sMade.dir ? sMade.dir : sMade, sLocalId = (projectOf(sDraft) || {}).id;
    /* A change the account has not got: the relay takes no upload from S, and S holds a team key its place does not carry yet. */
    S.relayT.answer = async (m, u, h) => (String(m).toUpperCase() !== "GET" && h && h["etiuda-blob"] ? { status: 503, header: () => null, bytes: Buffer.from("{}") } : null);
    K.keepTeamKey(S.teamsFile, S.vault, A.teamId, nextEpoch(S), crypto.randomBytes(32));
    const sState = await S.shell.ask("studio:licence-signout", "state");
    /* Moved: was "clear", which signed nobody out, then "wait"; the one Sign out waits by itself. */
    const sBefore = filesOf(sRoot);
    const sOutAsked = await S.shell.ask("studio:licence-signout");
    const sWaited = svcState(S).by === "signin" && !!sOutAsked && !!sOutAsked.signOut && sOutAsked.signOut.owed === 2 && !!sOutAsked.signOutWaiting
      && !fs.existsSync(path.join(S.ud, ".clear-pending"));
    /* While S waits, another computer of the person makes a catalog, which reaches the account; S's merges run on and land nothing (lc16). */
    const aWaitMade = await Studio.newProject(path.dirname(A.dir), "Quillmoor While Waiting", [{ code: "en", name: "English" }]);
    const aWaitId = (projectOf(aWaitMade && aWaitMade.dir ? aWaitMade.dir : aWaitMade) || {}).id;
    await lookUntil(A, async () => ((await A.shell.mod.leadStoreShown()) || {}).held === true, 12);
    const lsS = S.shell.mod.leadStoreOf();
    for (let i = 0; i < 4; i++) { const ch = lsS.channel(); if (ch) { ch.kick(); await ch.idle(); } await lsS.tend(); await wait(150); }
    const sWaitFiles = filesOf(sRoot), sWaitSeen = (() => { try { return lsS.channel() ? true : false; } catch { return false; } })();
    S.relayT.answer = null;
    /* Signed out, and marked: the mark is written after the sign-out's own steps (the doors told), so both are waited for. */
    const sOut = await until(async () => svcState(S).by !== "signin" && fs.existsSync(path.join(S.ud, ".clear-pending")), 45000);
    check(sIn && sHad.length === 2 && !!sState && sState.keeps === false && sState.owed === 2 && sState.reach === "" && sWaited && sOut && fs.existsSync(path.join(S.ud, ".clear-pending")),
      "le12 two changes not on the account (the key's rows and a new catalog), the account reached: Sign out signs nobody out at once and waits, and signs "
      + "out by itself once they arrive, marking the computer for clearing: " + short({ in: sIn, had: sHad.length, state: sState, waited: sWaited, out: sOut }));
    if (ONLY === "le12") return;

    await S.shell.done();
    S.shell = await shellOf(world, svc, lab, sName, S.ud, S.keyAt, S.relayT);
    shells.push(S.shell);
    const sLeft = personLeft(S.ud), sLic = await S.shell.ask("studio:licence");
    const sOutFiles = filesOf(sRoot);
    await S.shell.done();
    const Sb = await computerOf(world, svc, lab, sName, "quill-lead");
    shells.push(Sb.shell);
    const sBack = await lookUntil(Sb, async () => keyPub(Sb) === freshPub && !!K.keptTeam(Sb.teamsFile, A.teamId) && !!catalogsIn(sRoot)[aWaitId], 20);
    await lookUntil(Sb, async () => false, 3);
    /* Every file the catalogs folder held as the sign-out was pressed; the catalog made on the other computer meanwhile lands beside them. */
    const sInAll = filesOf(sRoot), sInFiles = Object.fromEntries(Object.keys(sBefore).map((k) => [k, sInAll[k]]));
    const aWaitLanded = !!aWaitId && !!catalogsIn(sRoot)[aWaitId];
    /* Moved: was `sLic.cleared === true`, the door's line after clearing; the door is now its ordinary one, and the answer carries no such field.
       Moved: was "its catalogs included ... and the catalogs back"; Sign out removes nothing from the catalogs folder. */
    check(!sLeft.length && !!sLic && sLic.by !== "signin" && !("cleared" in sLic) && !!sLocalId && sBack && Object.keys(sBefore).length > 4
      && filesSame(sBefore, sOutFiles) && filesSame(sBefore, sInFiles),
      "le13 signed out and in again on the same computer: every file of every catalog is exactly as it was, byte for byte over the whole catalogs folder, "
      + "while the person's keys and teams were cleared, the door is its ordinary one, and the sign-in gets the key and the team back: "
      + short({ left: sLeft, by: sLic && sLic.by, files: Object.keys(sBefore).length, out: filesDiffer(sBefore, sOutFiles), in: filesDiffer(sBefore, sInFiles), back: sBack }));
    if (ONLY === "le13") return;
    /* lc16: S's catalogs folder is a synced one (RootHold needed): while S waited to sign out, a catalog the other computer made reached the
       account and S's merges ran on, and nothing was written there, nor at the next start; it lands only at the next sign-in. */
    check(RootHold.needed(sRoot) && sWaitSeen && filesSame(sBefore, sWaitFiles) && filesSame(sBefore, sOutFiles) && aWaitLanded,
      "lc16 Sign out writes nothing to a synced catalogs folder, not even a catalog another computer sends while it waits, nor does the next start; "
      + "that catalog lands at the next sign-in: " + short({ synced: RootHold.needed(sRoot), waiting: filesDiffer(sBefore, sWaitFiles), out: filesDiffer(sBefore, sOutFiles), landed: aWaitLanded }));
    if (ONLY === "lc16") return;

    await Sb.shell.done();

    /* OFF LINE with a change not on the account (moved: was a non-persistent desktop, NonPersistent). */
    /* Every computer of the person signs its store look with the one key they share, which a sign-out no longer ends while another holds
       it, and this lab looks many times an hour more than a Studio does: the key's hour of store/studio is emptied, as the hour passing would. */
    svc.db.raw.prepare("DELETE FROM hits WHERE bucket LIKE 'store/studio:lead:%'").run();
    const T = await computerOf(world, svc, lab, "t", "quill-lead");
    shells.push(T.shell);
    const tIn = await lookUntil(T, async () => keyPub(T) === freshPub && ((await T.shell.mod.leadStoreShown()) || {}).held === true, 20);
    T.relayT.down = true;
    const tRoot = path.join(lab, "t-projects"), tHad = Object.keys(catalogsIn(tRoot));
    /* Each catalog's mark as T holds it, what T's sign-in reads, and what the open of a fresh catalog answers; said only on a red, below. */
    const marksIn = () => Object.values(catalogsIn(tRoot)).map((d) => [path.basename(d), (projectOf(d) || {}).account || ""]);
    const probe = { hadMarks: marksIn(), by: svcState(T).by, person: svcState(T).signinPerson === labPerson("quill-lead"), holds: (() => { try { return T.shell.mod.holdBlocks(tRoot); } catch (e) { return "threw " + String(e && e.message).slice(0, 80); } })() };
    const tMade = await Studio.newProject(tRoot, "Quillmoor Offline", [{ code: "en", name: "English" }]);
    const tOffline = tMade && tMade.dir ? tMade.dir : tMade, tOfflineId = (projectOf(tOffline) || {}).id;
    const tOpened = await T.shell.ask("studio:open", tOffline);
    probe.open = tOpened && tOpened.error ? "error " + String(tOpened.error).slice(0, 160) : tOpened ? { account: tOpened.account || "", keys: Object.keys(tOpened).slice(0, 12).join(",") } : String(tOpened);
    probe.offlineMark = (projectOf(tOffline) || {}).account || "";
    K.keepTeamKey(T.teamsFile, T.vault, A.teamId, nextEpoch(T), crypto.randomBytes(32));
    const tState = await T.shell.ask("studio:licence-signout", "state");
    const tOut = await T.shell.ask("studio:licence-signout");
    const tStayed = svcState(T).by === "signin" && !!tOut && !!tOut.signOut && !tOut.signOutWaiting && !fs.existsSync(path.join(T.ud, ".clear-pending"));
    const tBefore = filesOf(tRoot);
    const tLose = await T.shell.ask("studio:licence-signout", "lose");
    check(tIn && !!tState && tState.keeps === false && tState.owed === 2 && tState.reach === "offline" && tStayed
      && !!tLose && !tLose.error && svcState(T).by !== "signin" && fs.existsSync(path.join(T.ud, ".clear-pending")),
      "le14 off line with a change not on the account: Sign out signs nobody out and does not wait; Sign out and lose them signs out and clears: "
      + short({ in: tIn, state: tState, stayed: tStayed, lost: svcState(T).by !== "signin" }));
    if (ONLY === "le14") return;
    await T.shell.done();
    T.shell = await shellOf(world, svc, lab, "t", T.ud, T.keyAt, T.relayT);
    shells.push(T.shell);
    const tLeft = catalogsIn(tRoot), tAfter = filesOf(tRoot);
    check(tHad.length >= 3 && !!tOfflineId && Object.keys(tLeft).length === tHad.length + 1 && Object.keys(tBefore).length > 4 && filesSame(tBefore, tAfter),
      "lc5 signed out off line without the changes: started again, every catalog stays, every file byte for byte as it was: "
      + short({ had: tHad.length, left: Object.keys(tLeft).length, files: Object.keys(tBefore).length, differ: filesDiffer(tBefore, tAfter) }));
    if (ONLY === "lc5") return;

    /* ONE COMPUTER, TWO PEOPLE: T, signed out, holds the catalog the person's account never got; a catalog is made there while nobody is
       signed in, and one stands there naming the person's account, as one landed from their store does. Another person signs in on T:
       none of the three reaches the other person's store and each stays as it was, while a catalog they make there travels as theirs. */
    const madeIn = async (name) => { const m = await Studio.newProject(tRoot, name, [{ code: "en", name: "English" }]); return m && m.dir ? m.dir : m; };
    const tBetween = await madeIn("Quillmoor Between"), tMarked = await madeIn("Quillmoor Marked");
    const quillMark = Travel.accountMark(labPerson("quill-lead")), otherMark = Travel.accountMark(labPerson("quill-other"));
    fs.writeFileSync(path.join(tMarked, "project.json"), JSON.stringify(Object.assign(JSON.parse(fs.readFileSync(path.join(tMarked, "project.json"), "utf8")),
      { account: quillMark }), null, 1) + NL);
    const bytesOf = (d) => { try { return fs.readFileSync(path.join(d, "project.json"), "utf8") + NL + draftOf(d); } catch { return null; } };
    const others = [tLeft[tOfflineId], tBetween, tMarked], othersWere = others.map(bytesOf);
    await T.shell.done();
    svc.licence("quill-other");
    const O = await computerOf(world, svc, lab, "t", "quill-other");
    shells.push(O.shell);
    const lsO = () => O.shell.mod.leadStoreOf();
    const oIn = await lookUntil(O, async () => ((await O.shell.mod.leadStoreShown()) || {}).held === true, 20);
    const listedIds = async () => { const l = await O.shell.ask("studio:projects"); return (l && Array.isArray(l.projects) ? l.projects : []).map((p) => p.id); };
    const oListed = await listedIds(), theirsOpen = await O.shell.ask("studio:open", tMarked);
    const quillIds = Object.entries(catalogsIn(tRoot)).filter(([, d]) => (projectOf(d) || {}).account === quillMark).map(([id]) => id);
    const betweenId = (projectOf(tBetween) || {}).id, betweenWas = (projectOf(tBetween) || {}).account;
    const oFresh = await madeIn("Elsewhere Fresh"), oFreshId = (projectOf(oFresh) || {}).id;
    await O.shell.ask("studio:open", oFresh);
    const oNamed = () => { try { return JSON.parse(fs.readFileSync(path.join(O.ud, LS.MIRROR_DIR, lsO().keys().rt, "desks", lsO().me().id, "catalogs.json"), "utf8")).items || {}; } catch { return {}; } };
    const oTravels = await lookUntil(O, async () => !!oNamed()["f:" + oFreshId + ".ec"], 20);
    const oHas = oNamed(), oRt = lsO().keys() ? lsO().keys().rt : "";
    const keptOut = others.every((d, i) => !!d && !oHas["f:" + (projectOf(d) || {}).id + ".ec"] && bytesOf(d) === othersWere[i]);
    const oMark = (projectOf(oFresh) || {}).account;
    const seesNone = quillIds.length >= 3 && quillIds.every((id) => oListed.indexOf(id) < 0) && !!theirsOpen && !!theirsOpen.error;
    check(oIn && oTravels && keptOut && seesNone && !!oRt && oMark === otherMark && oMark !== quillMark,
      "lc8 another account signs in on the same Windows login: the first account's catalogs are not listed, do not open, stay byte for byte as they were "
      + "and never reach the second account's store, nor does one made while nobody was signed in; one the second account makes and opens travels as theirs: "
      + short({ in: oIn, travels: oTravels, keptOut, theirs: quillIds.length, listed: oListed.length, seen: quillIds.filter((id) => oListed.indexOf(id) >= 0),
        opened: theirsOpen && (theirsOpen.error ? "refused" : "opened"), marked: oMark === otherMark }));
    /* A red here has never reproduced off the hosted runner, so when the first account holds fewer than three catalogs the run says
       what each catalog was marked, what the sign-in read and what the open answered. */
    if (quillIds.length < 3) console.log("  lc8 names its red " + JSON.stringify(Object.assign({}, probe, { quill: quillMark.slice(0, 8), other: otherMark.slice(0, 8),
      hadMarks: probe.hadMarks.map(([n, m]) => n + "=" + m.slice(0, 8)), offlineMark: probe.offlineMark.slice(0, 8), now: marksIn().map(([n, m]) => n + "=" + m.slice(0, 8)) })));
    if (ONLY === "lc8") return;

    /* lc15: a catalog marked to no account (made while nobody was signed in) is listed, and its first open marks it to the account that opens it. */
    const betweenOpen = await O.shell.ask("studio:open", tBetween), betweenNow = (projectOf(tBetween) || {}).account;
    check(!!betweenId && oListed.indexOf(betweenId) >= 0 && !betweenWas && !!betweenOpen && !betweenOpen.error && betweenNow === otherMark,
      "lc15 a catalog marked to no account is listed, and its first open marks it to the account that opens it: "
      + short({ listed: oListed.indexOf(betweenId) >= 0, was: betweenWas || null, now: betweenNow === otherMark ? "this account" : betweenNow || null }));
    if (ONLY === "lc15") return;

    /* lc9: Remove of a second folder of a catalog's id, or of another account's catalog, is no removal of the catalog; Remove of the
       catalog itself is. Read at once from the store's state, before any merge takes it. */
    const removing = () => { const c = lsO().state().cat; return c && Array.isArray(c.removing) ? c.removing : []; };
    const freshItem = "f:" + oFreshId + ".ec", markedItem = "f:" + (projectOf(tMarked) || {}).id + ".ec";
    const oDup = path.join(tRoot, path.basename(oFresh) + " copy");
    fs.cpSync(oFresh, oDup, { recursive: true });
    const dupOut = await O.shell.ask("studio:project-remove", oDup);
    const afterDup = removing().slice();
    const markedOut = await O.shell.ask("studio:project-remove", tMarked);
    const afterMarked = removing().slice();
    const freshOut = await O.shell.ask("studio:project-remove", oFresh);
    const afterFresh = removing().slice();
    check(!!dupOut && dupOut.removed === true && afterDup.indexOf(freshItem) < 0 && !!markedOut && markedOut.removed !== true && fs.existsSync(tMarked)
      && afterMarked.indexOf(markedItem) < 0 && !!freshOut && freshOut.removed === true && afterFresh.indexOf(freshItem) >= 0,
      "lc9 Remove of a second folder of a catalog's id sends no removal, Remove of another account's catalog is refused and sends none, and Remove of the catalog itself sends one: "
      + short({ dup: afterDup, marked: afterMarked, fresh: afterFresh }));
    if (ONLY === "lc9") return;

    /* lc14: a catalog removed on another computer goes to the recycle bin here only where Remove would take it: not one whose own team
       folder sits inside it (its team's file not yet written), nor one holding a team's file deeper than the walk reads. */
    const troot = path.join(lab, "trash-projects");
    const tmade = async (name) => { const m = await Studio.newProject(troot, name, [{ code: "en", name: "English" }]); return m && m.dir ? m.dir : m; };
    const tPlain = await tmade("Trash Plain"), tFolder = await tmade("Trash Folder"), tDeep = await tmade("Trash Deep");
    const tTeam = path.join(tFolder, "desk", "team");
    fs.mkdirSync(tTeam, { recursive: true });
    fs.writeFileSync(path.join(tFolder, "project.json"), JSON.stringify(Object.assign({}, projectOf(tFolder), { folder: tTeam }), null, 2) + NL);
    const tFile = path.join(tDeep, "a", "b", "c", "d", "e", "team");
    fs.mkdirSync(tFile, { recursive: true });
    fs.writeFileSync(path.join(tFile, "etiuda-team.json"), "{}" + NL);
    const tr = { plain: await O.shell.mod.catalogTrashable(tPlain), folder: await O.shell.mod.catalogTrashable(tFolder), deep: await O.shell.mod.catalogTrashable(tDeep) };
    check(tr.plain === true && tr.folder === false && tr.deep === false,
      "lc14 a removal from another computer takes a catalog only where Remove would: none whose team folder sits inside it, at any depth: " + short(tr));
    if (ONLY === "lc14") return;

    await O.shell.done();

    /* The checks of computers that sign in with keys of their own, last, so the person's three keys at the service are still the ones
       Forget my other computers met (the service keeps a person's latest three). */
    /* A team leader whose one seat was freed signs in on another computer: the store stands, its folder answers, and still nothing reaches it.
       The seat is found by the person N's key is bound to, and put back as it was. */
    const N = await computerOf(world, svc, lab, "n", "quill-lead");
    shells.push(N.shell);
    const seatN = svc.db.raw.prepare("SELECT s.person AS person, s.proved_at AS proved_at FROM seats s JOIN bindings b ON b.person = s.person WHERE b.lead = ?").get(N.lead.public);
    const freedN = seatN ? svc.db.raw.prepare("UPDATE seats SET proved_at = 0 WHERE person = ?").run(seatN.person).changes : 0;
    await lookUntil(N, async () => false, 3);
    if (seatN) svc.db.raw.prepare("UPDATE seats SET proved_at = ? WHERE person = ?").run(seatN.proved_at, seatN.person);
    const lsN = N.shell.mod.leadStoreOf();
    check(freedN === 1 && !!lsN.now() && lsN.now().state === "paused" && lsN.now().why === "signin" && !lsN.running() && keyPub(N) === N.lead.public && !K.relayTeams(N.teamsFile).length,
      "le6 a team leader whose one seat was freed signs in on another computer: the service refuses the store, no session opens, and no key or team of the store"
      + " reaches it: " + short({ freedN, look: lsN.now(), running: lsN.running(), ownKey: keyPub(N) === N.lead.public, teams: K.relayTeams(N.teamsFile).length }));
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

    /* le15: where the account holds none of it, Sign out keeps it. P, PersonalStore off by policy, with a catalog of its own; C, the folder
       refused by the account's organisation (refused again here, so its look at the sign-out meets the same refusal). */
    const pMade = await Studio.newProject(path.join(lab, "p-projects"), "Quillmoor Policy", [{ code: "en", name: "English" }]);
    const pCat = pMade && pMade.dir ? pMade.dir : pMade, pCatId = (projectOf(pCat) || {}).id;
    await lookUntil(P, async () => false, 1);
    await lookUntil(A, async () => false, 2);
    const pOut = await P.shell.ask("studio:licence-signout");
    FOLDER.refuse.add("quill-lead");
    const cOut = await C.shell.ask("studio:licence-signout");
    FOLDER.refuse.delete("quill-lead");
    const kept15 = (c, out) => !!out && !out.error && !out.signOut && svcState(c).by !== "signin" && !fs.existsSync(path.join(c.ud, ".clear-pending"))
      && keyPub(c) === c.lead.public;
    const pStays = !!pCatId && !!catalogsIn(path.join(lab, "p-projects"))[pCatId] && !catalogsIn(path.dirname(A.dir))[pCatId];
    check(kept15(P, pOut) && K.relayTeams(P.teamsFile).length > 0 && pStays && kept15(C, cOut),
      "le15 the store off by machine policy, or refused by the account's organisation: Sign out signs out at once and keeps the key, the team and the "
      + "catalogs here, nothing marked for clearing, and no catalog of the policy's computer reaches the account: " + short({ catalogStays: pStays, policy: [pOut && (pOut.error || pOut.signOut || pOut.by), svcState(P).by, fs.existsSync(path.join(P.ud, ".clear-pending")), keyPub(P) === P.lead.public],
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
    const Kr = await computerOf(world, svc, lab, "kr", "quill-lead", { leads: true, safeStorage: NO_KEYRING, platform: "win32" });
    shells.push(Kr.shell);
    await lookUntil(Kr, async () => false, 2);
    const krShown = await Kr.shell.mod.leadStoreShown();
    /* The same with the platform Linux: the line is the keyring's. On Windows, which this computer is, it is Windows' own. */
    const Kl = await computerOf(world, svc, lab, "kl", "quill-lead", { safeStorage: NO_KEYRING, platform: "linux" });
    shells.push(Kl.shell);
    await lookUntil(Kl, async () => false, 2);
    const klShown = await Kl.shell.mod.leadStoreShown();
    const krOut = await Kr.shell.ask("studio:licence-signout");
    check(!!krShown && krShown.line === "windows-seal" && !!klShown && klShown.line === "keyring" && !!krOut && !krOut.error && !krOut.signOut && svcState(Kr).by !== "signin"
      && !fs.existsSync(path.join(Kr.ud, ".clear-pending")) && keyPub(Kr) === Kr.lead.public && K.relayTeams(Kr.teamsFile).length > 0,
      "le17 no keyring: Account's store line says so (the keyring's on Linux, Windows' own on Windows), not a blocked step, and Sign out keeps the key and teams silently without marking for clearing: "
      + short({ line: [krShown && krShown.line, klShown && klShown.line], by: svcState(Kr).by, clearMark: fs.existsSync(path.join(Kr.ud, ".clear-pending")), key: keyPub(Kr) === Kr.lead.public }));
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
    if (only("lt1", "lt2", "lt3", "lt4", "lt5", "lt6", "lt7", "lt8", "lt9")) await travelChecks();
    if (only("lp11")) await copyCheck();
    if (only("lp5")) await folderAskCheck();
    if (only("lp6")) await unadoptedCheck();
    if (only("lp7", "lp8")) await waitAndPolicyChecks();
    if (only("ls1", "ls2", "ls3", "ls4")) await serviceChecks();
    if (only("le1", "le2", "lc1", "lc2", "le3", "le4", "le6", "le7", "le8", "lc6", "le9", "le11", "lc3", "lc7", "le12", "le13", "le14", "lc5", "lc8", "lc15", "lc9", "lc14", "le15", "le16", "le17", "le18", "lc16")) await computers();
    if (only("le19")) await companyCheck();
  } catch (e) {
    check(false, "lead-store threw: " + (e && e.stack ? e.stack.split("\n").slice(0, 5).join(" / ") : e));
  }
  if (!ONLY) {
    const LSF = "src/lead-store.cjs", SV = "service/licence/core.mjs", LC = "src/licence-client.mjs", SH = "shell/main.js", CT = "src/catalog-travel.cjs";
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
      { mark: "so-policy-keeps", leg: "le15", rel: SH, line: "  if (readServiceState().by !== \"signin\") return keep;" },
      { mark: "ct-land", leg: "lc1", rel: CT, line: "        const home = dir || root;" },
      { mark: "ct-stamp", leg: "lc2", rel: CT, line: "  return dir;" },
      { mark: "ct-keep-both", leg: "lc6", rel: CT, line: "          const home = at || root;" },
      { mark: "ct-missing-held", leg: "lc7", rel: CT, line: "" },
      { mark: "ct-latest", leg: "lc3", rel: CT, line: "  const last = eds.length ? eds[0] : \"\";" },
      { mark: "ct-held", leg: "le12", rel: CT, line: "      const ok = true;" },
      { mark: "ct-owed", leg: "le12", rel: LSF, line: "    let n = 0;" },
      { mark: "ct-foreign", leg: "lc8", rel: CT, line: "" },
      { mark: "ct-unmarked-seen", leg: "lc8", rel: CT, line: "" },
      { mark: "ct-kept-name", leg: "lt2", rel: CT, line: "          const k = keptBundle(b, c.by, c.t, c.by === o.me() ? o.host() : o.hostOf(c.by));" },
      { mark: "ct-removing-drop", leg: "lt1", rel: CT, line: "    const removing = Array.isArray(state.removing) ? state.removing : [];" },
      { mark: "ct-land-was", leg: "lt2", rel: CT, line: "  o.write(draftAt, b.draft.text);" },
      { mark: "ct-untouched", leg: "lt3", rel: CT, line: "" },
      { mark: "ct-placed", leg: "lt4", rel: CT, line: "  const here = (names, who) => catalogsHere(o.roots().root, o.roots().placed, { older: o.older, max, sampleId: o.sampleId, cache }, names, who);" },
      { mark: "ct-device", leg: "lt5", rel: CT, line: "    for (const n of Object.keys(b.edition.files)) if (!plainName(n) || typeof b.edition.files[n] !== \"string\") return null;" },
      { mark: "ct-local-fields", leg: "lc1", rel: CT, line: "const LOCAL_FIELDS = [\"opened\", \"account\"];" },
      { mark: "ct-removed-counted", leg: "lc9", rel: SH, line: "  const id = (() => { try { return String(JSON.parse(fs.readFileSync(path.join(gone, \"project.json\"), \"utf8\")).id || \"\"); } catch { return \"\"; } })();" },
      { mark: "ct-team-file", leg: "lt7", rel: CT, line: "" },
      { mark: "ct-team-deep", leg: "lt7", rel: CT, line: "      if (d.isDirectory() && depth >= TEAM_DEPTH) continue;" },
      { mark: "ct-busy", leg: "lt8", rel: CT, line: "" },
      { mark: "st-thread-busy", leg: "lt9", rel: "src/studio-thread.cjs", line: "" },
      { mark: "ct-trash-team", leg: "lc14", rel: SH, line: "  return true;" },
      { mark: "so-writes-none", leg: "lc16", rel: SH, line: "    mayLand: () => !holdBlocks(projectsRoot())," },
      { mark: "ct-theirs-refused", leg: "lc8", rel: SH, line: "" },
      { mark: "ct-list-theirs", leg: "lc8", rel: "src/studio.mjs", line: "      && false) continue;" },
      { mark: "ct-mark-open", leg: "lc15", rel: SH, line: "  const mark = \"\";" },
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
