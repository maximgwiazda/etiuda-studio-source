/* THE SIGNED-IN ACCOUNT'S PICTURE AND FULL NAME, WHERE STUDIO STANDS FOR THE PERSON.
 *
 *     node tests/account-picture.mjs        exit code is the number of failed checks, capped at 63
 *
 * gate-kind: node
 *
 * THE CRITERION: where Studio stands for the person signed in (the band's account button, its panel, Settings' Account), it shows
 * that account's picture where there is one, else its initial, and the account's full name on the account card; no provider's mark.
 * Google's picture is the address its ID token names; Microsoft's comes from Graph with User.Read asked in the first sign-in, and an
 * organisation that refuses User.Read has the sign-in go on without it, keeping the initial, the refusal remembered thirty days on the
 * computer and then asked once more; the picture is read no further than its cap, fetched once, kept on this computer, and forgotten at
 * a sign-out. The desk's half is the engine's (its shell's THE ACCOUNT'S PICTURE); this is Studio's own, by the same rules.
 *
 * NOTHING HERE REACHES A PROVIDER, OPENS A BROWSER OR STARTS STUDIO. Electron's net is replaced as src/wire.cjs loads by a recorder that
 * answers each address from the leg's table; the browser is a function making the GETs a browser would make to the loopback on
 * 127.0.0.1; the shell is shell/main.js under a stub of Electron in a scratch copy of the tree with client ids configured (as
 * tests/sign-in.mjs si81 loads it); the page is ui/app.js on tests/page-stand-in.mjs.
 *
 *   ap1  the picture's door: Google's address on lh3.googleusercontent.com is asked with no header, Microsoft's Graph photo address with
 *        the token alone, each a GET with no redirect followed, nothing cached and no cookie; another host, plain http, a look-alike, a
 *        query, Google with a token, a token that could carry a header, and another provider are refused with nothing sent
 *   ap2  the cap: an answer past PICTURE_MAX is cut where it passes it, the rest never read, and is no picture; one at the cap is taken
 *   ap3  the loopback's onward step: after the reply, the caller's path answered 303 to a provider's page the door admits, held or still
 *        to come; "/" open for one more reply, which lands as the first did; never twice, never to a page the door refuses
 *   ap4  the scope: Microsoft's first request asks User.Read after today's scopes, never on the managed path, never of Google; with the
 *        refusal remembered (io.pictureOff) it asks none
 *   ap5  Microsoft refusing the request for its consent: the same window sent once more without User.Read, the person seated with the
 *        initial and no picture, the refusal handed back to be remembered; the person's own decline asked once more as any refusal is (ap14), and a request that
 *        asked no User.Read is refused as the organisation's, never asked a third time
 *   ap6  Microsoft's picture: Graph asked once, with the User.Read token the sign-in's answer named and nothing else; a 404 is no photo;
 *        bytes that are no image are none; an answer that names no User.Read asks nothing
 *   ap7  Google's picture: the address its token names, asked once with no header; an address on another host asks nothing
 *   ap8  the name: the account's full name from its token (or its given and family names), a hash standing for it, kept by a renewal, and
 *        nothing of it in what goes to the licence service beside the token itself
 *   ap9  the shell: a sign-in keeps the account's name and the hash beside it, fetches the picture once after the browser has landed and
 *        keeps its bytes in account-picture.json, and answers the page with both; a sign-out forgets the name, the hash and the file
 *   ap10 the shell: a refusal of User.Read is remembered by its date through a sign-out, the next sign-in within thirty days asks no User.Read,
 *        one after them asks it once more
 *   ap11 the shell: the picture is handed only for the account it came with; a Google renewal fetches the picture only for an address other
 *        than the one kept
 *   ap14 asking for the picture never costs the sign-in: a refusal of a request that asked User.Read (consent, the consent page declined
 *        AADSTS65004, a pending approval 90094 or 90095, the scope, interaction required, a code no rule names) is asked once more without
 *        it and seats the person with the initial; refused again, the sign-in ends with its own reason; the person turning the whole sign-in
 *        down (access_denied with no consent or approval code, with words or without) is asked nothing more: one page, cancelled
 *   ap15 an account switch: A's picture waits with A's work when B signs in, whether B has a picture or not
 *   ap16 the person's own picture at the licence service: cut square, small, signed, once; taken off or unreadable, taken off; sent again
 *        where the service did not keep it
 *   ap17 the lists' pictures: fetched by pseudonym, checked, kept under the account, pruned with the list, gone at a refusal and a sign-out
 *   ap12 the page: the band's button, its panel and Settings' Account draw the picture where there is one, else the initial of the full
 *        name, else the person mark; the card is headed by the full name with "Signed in with ..." under it, or by that line alone; no
 *        provider's mark; Polish the same
 *   ap13 the sized photo address not answering for a personal account: a 404 or a refusal (400, 403, 501) from Graph's sized address asks the
 *        unsized one once, with the same token alone and the same cap; a 200 from either is the picture; a sized 200 asks nothing more; a
 *        429 or another 5xx leaves what is kept, from either; only a 404 from the unsized address is no photo; never a third request
 *
 * PLANTED FAULTS, each in a scratch copy (tests/plant-copy.mjs), turn their leg red; the table is at the foot. ETIUDA_PLANTS=off skips
 * that phase and counts each plant as skipped. ACCOUNT_PICTURE_ONLY=<leg> reports that leg alone.
 */
import "./reg-stand-on.mjs";
import fs from "node:fs";
import http from "node:http";
import { jpeg } from "./picture-bytes.mjs";
import path from "node:path";
import crypto from "node:crypto";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import { clearScratch, dropScratch } from "./scratch.mjs";
import { seatEnv, keyByShell, seatState } from "./seated.mjs";
import { copyPlants } from "./plant-copy.mjs";
import { loadPage } from "./page-stand-in.mjs";
import { dropEntry } from "./cache-drop.mjs";

const SELF = fileURLToPath(import.meta.url);
const ROOT = path.resolve(path.dirname(SELF), "..");
const SCRATCH = path.join(ROOT, "scratch", "account-picture");
const ONLY = process.env.ACCOUNT_PICTURE_ONLY || "";
const EXPECTED = 20 + 41 + 1 + 6;
const require = createRequire(import.meta.url);

let asserted = 0, failed = 0;
function check(id, ok, line) {
  if (ONLY && id !== ONLY) return;
  asserted++;
  if (ok) console.log("  ok   " + line);
  else { failed++; console.log("  FAIL " + line); }
}
function skip(line) {
  if (ONLY) return;
  asserted++;
  console.log("  SKIP " + line);
}
async function leg(id, line, fn) {
  if (ONLY && id !== ONLY) return;
  let got = null;
  try { got = await fn(); } catch (e) { got = { ok: false, said: "threw: " + String(e && e.stack || e).slice(0, 500) }; }
  check(id, !!got && got.ok === true, id + " " + line + (got && got.said ? ": " + got.said : ""));
}

/* ---- the stand-ins -------------------------------------------------------------------------------------------------- */
const asked = [];
let answer = () => ({ status: 404, body: "{}" });
/* Electron's nativeImage, which reads PNG and JPEG alone: what it makes of a picture is a JPEG that differs with the picture's length,
   one naming BUSY too long at any quality above 55. */
const made = [], sentPictures = [], askedPictures = [];
const nativeImage = { createFromBuffer: (buf) => {
  const reads = buf[0] === 0x89 || (buf[0] === 0xff && buf[1] === 0xd8);
  const img = (size) => ({ isEmpty: () => !reads, getSize: () => size, crop: (r) => { made.push({ crop: r }); return img({ width: r.width, height: r.height }); },
    resize: (r) => { made.push({ resize: r }); return img({ width: r.width, height: r.height }); },
    toJPEG: (q) => jpeg({ tail: buf.includes("BUSY") && q > 55 ? 9000 : 1 + buf.length % 40, extras: [[0xe2, Buffer.from("ICC_PROFILE\0stand-in")]] }) });
  return img({ width: 120, height: 100 });
} };
/* Electron's net: each request recorded; an answer's body is bytes or text, sent in `chunk`-sized pieces, each pulled as the reader
   asks, and `pulled` counts what was handed out. */
let pulled = 0;
const electron = { net: { fetch: async (url, init) => {
  asked.push({ url: String(url), init });
  const a = await answer(String(url), init);
  const bytes = Buffer.isBuffer(a.body) ? a.body : Buffer.from(String(a.body == null ? "" : a.body));
  const chunk = a.chunk || bytes.length || 1;
  let at = 0;
  return { status: a.status, headers: { get: () => null }, body: new ReadableStream({ pull(c) {
    if (at >= bytes.length) { c.close(); return; }
    const piece = bytes.subarray(at, at + chunk); at += piece.length; pulled += piece.length; c.enqueue(new Uint8Array(piece));
  } }) };
} } };
const Module = require("node:module"), load0 = Module._load;
Module._load = function (request) { return request === "electron" ? electron : load0.apply(this, arguments); };
const wire = require(path.join(ROOT, "src", "wire.cjs"));
Module._load = load0;
const C = await import(pathToFileURL(path.join(ROOT, "src", "licence-client.mjs")).href);
const Q = await import(pathToFileURL(path.join(ROOT, "service", "licence", "requests.mjs")).href);
globalThis.fetch = async () => { throw new Error("the runtime's fetch was called"); };

const b64url = (s) => Buffer.from(s).toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const jwt = (claims) => b64url(JSON.stringify({ alg: "RS256", kid: "k1", typ: "JWT" })) + "." + b64url(JSON.stringify(claims)) + "." + b64url("signature");
const NOW = Date.now();
const TID = "3f2a8c1e-5b7d-4e9f-a1c3-0d2e4f6a8b9c";
const MS = Object.assign({}, C.SIGN_IN_PROVIDERS[0], { clientId: "11112222-3333-4444-5555-666677778888" });
const GG = Object.assign({}, C.SIGN_IN_PROVIDERS[1], { clientId: "123456789012-harbourlamps.apps.googleusercontent.com" });
const keys = crypto.generateKeyPairSync("ed25519");
const open = { privateKey: keys.privateKey, public: keys.publicKey.export({ format: "der", type: "spki" }).subarray(-32).toString("hex") };
const RAW_REFRESH = "rt-harbour-lamp-0123456789abcdef-raw-refresh";
const GRAPH = "https://graph.microsoft.com/v1.0/me/photos/96x96/$value";
const GRAPH_PLAIN = "https://graph.microsoft.com/v1.0/me/photo/$value";
const GPIC = "https://lh3.googleusercontent.com/a/ACg8ocHarbourLamp0123=s96-c";
const GPIC2 = "https://lh3.googleusercontent.com/a/ACg8ocHarbourLamp4567=s96-c";
const PIC_TOKEN = "eyJ0eXAiOiJKV1QiLCJub25jZSI6ImhhcmJvdXIifQ.picture-token-0123456789";
const NAME = "Ada Nowak-Harbourlamp", EMAIL = "ada.nowak@harbourlamp.example";
/* A real PNG's first bytes and a tail, which the type judges by its signature. */
const PNG = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.from("IHDR-harbour-lamp-picture")]);
const JPEG = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.from("JFIF-harbour")]);
const vaultOn = { available: () => true, seal: (t) => Buffer.from("SEALED:" + String(t)), open: (b) => String(Buffer.from(b)).slice(7) };

/* The provider's token address, the picture's two hosts and the licence service, as Electron's net answers them. `o.scope` is the
   scope Microsoft's token answer names; `o.claims` adds to the token's. */
function standIn(provider, o = {}) {
  let nonce = "";
  answer = async (url, init) => {
    if (url === provider.token) {
      const form = new URLSearchParams(Buffer.from(init.body).toString("utf8"));
      const claims = Object.assign({ iss: provider.id === "microsoft" ? "https://login.microsoftonline.com/" + TID + "/v2.0" : "https://accounts.google.com",
        aud: provider.clientId, sub: "harbour-lamp-person", tid: TID, exp: Math.floor(Date.now() / 1000) + 3600, iat: Math.floor(Date.now() / 1000) }, o.claims || {});
      if (form.get("grant_type") === "authorization_code") claims.nonce = nonce;
      const body = { token_type: "Bearer", id_token: jwt(claims), refresh_token: o.refresh || RAW_REFRESH, access_token: PIC_TOKEN };
      if (o.scope !== undefined) body.scope = o.scope;
      return { status: 200, body: JSON.stringify(body) };
    }
    if (url === GRAPH) return o.graph || { status: 200, body: PNG };
    if (url === GRAPH_PLAIN) return o.plain || { status: 404, body: "" };
    if (/^https:\/\/lh3\.googleusercontent\.com\//.test(url)) return o.google || { status: 200, body: JPEG };
    if (/\/licence\/v1\/person\/picture$/.test(url)) { sentPictures.push(JSON.parse(Buffer.from(init.body).toString("utf8"))); return { status: 200, body: JSON.stringify(o.sharing || { ok: true, kept: true }) }; }
    if (/\/licence\/v1\/org\/people$/.test(url) && o.net) return { status: 200, body: JSON.stringify(o.net.people()) };
    if (/\/licence\/v1\/person\/list$/.test(url) && o.net && o.net.list) return { status: 200, body: JSON.stringify(o.net.list()) };
    if (/\/licence\/v1\/person\/pictures$/.test(url) && o.net) { const body = JSON.parse(Buffer.from(init.body).toString("utf8")); askedPictures.push(body); return { status: 200, body: JSON.stringify(await o.net.pictures(body)) }; }
    if (/\/licence\/v1\/signin\/renew$/.test(url)) return { status: 200, body: JSON.stringify(o.renew || { ok: true }) };
    if (/\/licence\/v1\/signin$/.test(url)) return { status: 200, body: JSON.stringify(o.service || { ok: true }) };
    if (/\/licence\/v1\/licence\/admin$/.test(url)) return { status: 200, body: JSON.stringify(o.admin || { ok: false, reason: "no-role" }) };
    if (/\/licence\/v1\/check$/.test(url)) return { status: 200, body: JSON.stringify(o.check || { ok: true }) };
    return { status: 404, body: "{}" };
  };
  return (n) => { nonce = n; };
}
const getWhole = (url, ms = 12000) => new Promise((resolve) => {
  const rq = http.get(url, (res) => { let body = ""; res.setEncoding("utf8"); res.on("data", (d) => { body += d; }); res.on("end", () => resolve({ status: res.statusCode, headers: res.headers, body })); });
  rq.on("error", (e) => resolve({ status: e.code || "error", headers: {}, body: "" }));
  rq.setTimeout(ms, () => rq.destroy(Object.assign(new Error("no answer"), { code: "TIMEOUT" })));
});
/* The browser: opens the provider's page through the door, answers with `reply(query of the page, n)` (n counting the pages it has
   been on), and follows the loopback's 303s as a browser does, to the loopback's own path and, where that answers 303 to a provider's
   page, on to that page, whose reply it makes in turn. `pages` lists every provider page it was on. */
function browser(setNonce, reply) {
  const pages = [];
  const visit = async (page) => {
    const q = new URL(page).searchParams;
    pages.push(page);
    if (setNonce) setNonce(q.get("nonce"));
    const r = await getWhole(q.get("redirect_uri") + "/?" + reply(q, pages.length));
    if (r.status !== 303) return;
    const at = await getWhole(q.get("redirect_uri") + String(r.headers.location));
    if (at.status === 303 && wire.identityAuthorize(String(at.headers.location))) await visit(String(at.headers.location));
  };
  const openPage = (url) => { const page = wire.identityAuthorize(url); if (!page) return false; visit(page); return true; };
  return { openPage, pages };
}
const pageFor = (kind) => "<p>" + kind + "</p>";
const ioOf = (b, extra = {}) => Object.assign({ listen: (p, e, c) => wire.identityListen(p, e, c), openPage: b.openPage, tokenAsk: wire.identityRequest,
  ask: wire.licenceRequest, picture: wire.identityPicture, seal: (t) => C.sealRefresh(vaultOn, t), unseal: (s) => vaultOn.open(Buffer.from(String(s), "base64")), page: pageFor }, extra);
const scopeOf = (page) => (new URL(page).searchParams.get("scope") || "");
const ok = (st) => "code=c0de&state=" + encodeURIComponent(st);

clearScratch(SCRATCH);

/* ---- ap1, the picture's door ------------------------------------------------------------------------------------------- */
await leg("ap1", "the picture's door asks Google's address with no header and Graph's with the token alone, a plain GET, and refuses every other shape with nothing sent", async () => {
  standIn(MS);
  asked.length = 0;
  const g = await wire.identityPicture("google", GPIC);
  const m = await wire.identityPicture("microsoft", PIC_TOKEN);
  const two = asked.map((x) => [x.url, JSON.stringify(x.init.headers), x.init.method, x.init.redirect, x.init.cache, x.init.credentials, x.init.body === undefined]);
  const refusedCases = [["google", "https://lh3.googleusercontent.com.evil.test/a/x"], ["google", "http://lh3.googleusercontent.com/a/x"],
    ["google", "https://lh4.googleusercontent.com/a/x"], ["google", "https://lh3.googleusercontent.com/a/x?sz=999"], ["google", "https://lh3.googleusercontent.com/a/x#f"],
    ["google", "https://evil.test/a/x"], ["google", PIC_TOKEN], ["microsoft", "token\r\nx-other: 1"], ["microsoft", ""], ["microsoft", GPIC], ["lab", GPIC], ["github", PIC_TOKEN]];
  const before = asked.length, outcomes = [];
  for (const [p, given] of refusedCases) {
    try { await wire.identityPicture(p, given); outcomes.push("sent"); } catch (e) { outcomes.push(/only at its provider's one address/.test(e.message) ? "refused" : "other"); }
  }
  const good = two.length === 2 && two[0][0] === GPIC && two[0][1] === "{}" && two[1][0] === GRAPH && two[1][1] === JSON.stringify({ authorization: "Bearer " + PIC_TOKEN })
    && two.every((x) => x[2] === "GET" && x[3] === "error" && x[4] === "no-store" && x[5] === "omit" && x[6]) && g.status === 200 && m.status === 200
    && PNG.equals(m.bytes) && JPEG.equals(g.bytes);
  return { ok: good && outcomes.every((x) => x === "refused") && asked.length === before,
    said: JSON.stringify(two.map((x) => x.slice(0, 2))) + " refused:" + outcomes.join(",") + " sent-after:" + (asked.length - before) };
});

/* ---- ap2, the cap ----------------------------------------------------------------------------------------------------- */
await leg("ap2", "an answer past the cap is cut where it passes it, the rest never read, and is no picture; one at the cap is taken", async () => {
  const MAX = wire.PICTURE_MAX, CH = 16384;
  const big = Buffer.concat([JPEG, Buffer.alloc(MAX * 4 - JPEG.length, 7)]);
  standIn(GG, { google: { status: 200, body: big, chunk: CH } });
  pulled = 0;
  let threw = "";
  try { await wire.identityPicture("google", GPIC); } catch (e) { threw = String(e.message); }
  const readPast = pulled;
  pulled = 0;
  const viaClient = await C.pictureFetch({ picture: wire.identityPicture }, "google", GPIC);
  const at = Buffer.concat([JPEG, Buffer.alloc(MAX - JPEG.length, 7)]);
  standIn(GG, { google: { status: 200, body: at, chunk: CH } });
  const taken = await C.pictureFetch({ picture: wire.identityPicture }, "google", GPIC);
  return { ok: /answered more than 262144 bytes/.test(threw) && readPast <= MAX + 2 * CH && readPast < big.length && viaClient === null
    && C.PICTURE_MAX === MAX && !!taken && /^data:image\/jpeg;base64,/.test(taken.url) && Buffer.from(taken.url.split(",")[1], "base64").length === MAX,
    said: "threw:" + JSON.stringify(threw.slice(0, 60)) + " read:" + readPast + "/" + big.length + " client:" + JSON.stringify(viaClient) + " at-cap:" + (taken ? "taken" : "NONE") };
});

/* ---- ap3, the loopback's onward step ------------------------------------------------------------------------------------ */
await leg("ap3", "the loopback sends the window on once to an admitted page, opens / for one more reply and lands it; never twice, never elsewhere", async () => {
  const CLEAN = "/" + "cd".repeat(8);
  let want = "s1";
  const loop = await wire.identityListen((k) => "<p>" + k + "</p>", (q) => new URLSearchParams(q).get("state") === want, CLEAN);
  const base = "http://127.0.0.1:" + loop.port;
  const early = loop.onward("https://login.microsoftonline.com/common/oauth2/v2.0/authorize?state=s2");
  const first = await getWhole(base + "/?error=consent_required&state=s1");
  const q1 = await loop.caught;
  const refusedPage = loop.onward("https://evil.test/authorize?state=s2");
  const held = getWhole(base + CLEAN);
  await new Promise((r) => setTimeout(r, 30));
  want = "s2";
  const page2 = "https://login.microsoftonline.com/common/oauth2/v2.0/authorize?client_id=x&state=s2";
  const next = loop.onward(page2);
  const again = loop.onward(page2);
  const sentOn = await held;
  const stray = await getWhole(base + "/?code=x&state=s1");
  const second = await getWhole(base + "/?code=c0de&state=s2");
  const q2 = next ? await next : "";
  loop.land("seat");
  const landed = await getWhole(base + CLEAN);
  /* The other order: onward before the browser reaches the caller's path; that GET is answered 303 when it comes. */
  const loopB = await wire.identityListen((k) => k, (q) => new URLSearchParams(q).get("state") === "t1" || new URLSearchParams(q).get("state") === "t2", CLEAN);
  const baseB = "http://127.0.0.1:" + loopB.port;
  await getWhole(baseB + "/?error=consent_required&state=t1");
  await loopB.caught;
  const nextB = loopB.onward(page2.replace("s2", "t2"));
  const lateB = await getWhole(baseB + CLEAN);
  loopB.close();
  const closedB = nextB ? await nextB.then(() => "settled", (e) => (e && e.closed ? "closed" : "failed")) : "none";
  const parts = { early: early === null, first: first.status === 303 && first.headers.location === CLEAN && q1 === "?error=consent_required&state=s1",
    refused: refusedPage === null, once: !!next && again === null, sentOn: sentOn.status === 303 && sentOn.headers.location === page2,
    stray: stray.status === 200 && stray.body === "<p>earlier</p>", second: second.status === 303 && second.headers.location === CLEAN && q2 === "?code=c0de&state=s2",
    landed: landed.status === 200 && landed.body === "<p>seat</p>", late: lateB.status === 303 && lateB.headers.location === page2.replace("s2", "t2"), closed: closedB === "closed" };
  return { ok: Object.values(parts).every(Boolean), said: Object.entries(parts).map(([k, v]) => k + "=" + v).join(" ") };
});

/* ---- ap4, the scope ---------------------------------------------------------------------------------------------------- */
await leg("ap4", "Microsoft's first request asks User.Read after today's scopes, never on the managed path or of Google, and none while the refusal is remembered", async () => {
  const msWith = scopeOf((await C.authorizeRequest(MS, 50001, open.public, undefined, "", true)).url);
  const msManaged = scopeOf((await C.authorizeRequest(MS, 50001, open.public, undefined, "api://55556666-cccc-7777-dddd-8888eeee9999/Licence.Use", true)).url);
  const ggWith = scopeOf((await C.authorizeRequest(GG, 50001, open.public, undefined, "", true)).url);
  const msWithout = scopeOf((await C.authorizeRequest(MS, 50001, open.public)).url);
  const flows = {};
  for (const [name, extra] of [["first", {}], ["remembered", { pictureOff: true }]]) {
    const setNonce = standIn(MS, { service: { ok: false, reason: "no-licence" } });
    const b = browser(setNonce, (q) => ok(q.get("state")));
    await C.signInFlow(ioOf(b, extra), MS, open, () => Date.now());
    flows[name] = b.pages.map(scopeOf);
  }
  /* A Managed-policy computer while the provider's service id is empty: managedScope names no service scope, and it still asks no User.Read. */
  const managedFlow = [];
  C.setSigninPolicy({ any: true, managed: true });
  try {
    const setNonce = standIn(MS, { service: { ok: false, reason: "no-licence" } });
    const b = browser(setNonce, (q) => ok(q.get("state")));
    await C.signInFlow(ioOf(b), MS, open, () => Date.now());
    managedFlow.push(...b.pages.map(scopeOf));
  } finally { C.setSigninPolicy(null); }
  const parts = { managedEmpty: JSON.stringify(managedFlow) === JSON.stringify(["openid profile email offline_access"]), ms: msWith === "openid profile email offline_access User.Read", managed: msManaged === "openid profile email offline_access api://55556666-cccc-7777-dddd-8888eeee9999/Licence.Use",
    google: ggWith === "openid email profile", plain: msWithout === "openid profile email offline_access",
    flow: JSON.stringify(flows.first) === JSON.stringify(["openid profile email offline_access User.Read"]),
    remembered: JSON.stringify(flows.remembered) === JSON.stringify(["openid profile email offline_access"]) };
  return { ok: Object.values(parts).every(Boolean), said: Object.entries(parts).map(([k, v]) => k + "=" + v).join(" ") + " " + JSON.stringify(flows) };
});

/* ---- ap5, the refusal of User.Read --------------------------------------------------------------------------------------- */
await leg("ap5", "Microsoft refusing User.Read sends the window on without it and seats the person with the initial; the person's own decline is asked once more as any refusal is, a request without it never", async () => {
  const runs = {};
  const cases = {
    consent: (q, n) => (n === 1 ? "error=consent_required&state=" + encodeURIComponent(q.get("state")) : ok(q.get("state"))),
    admin: (q, n) => (n === 1 ? "error=access_denied&error_description=" + encodeURIComponent("AADSTS90094: Admin consent is required") + "&state=" + encodeURIComponent(q.get("state")) : ok(q.get("state"))),
    scope: (q, n) => (n === 1 ? "error=invalid_scope&error_description=" + encodeURIComponent("The provided value for scope User.Read is not valid") + "&state=" + encodeURIComponent(q.get("state")) : ok(q.get("state"))),
    declined: (q) => "error=access_denied&error_description=AADSTS65004&state=" + encodeURIComponent(q.get("state")),
    twice: (q) => "error=consent_required&state=" + encodeURIComponent(q.get("state")),
  };
  for (const [name, reply] of Object.entries(cases)) {
    const setNonce = standIn(MS, { service: { ok: true }, scope: "openid profile email offline_access" });
    asked.length = 0;
    const b = browser(setNonce, reply);
    const r = await C.signInFlow(ioOf(b), MS, open, () => Date.now());
    runs[name] = { pages: b.pages.map(scopeOf), reason: r.answer.ok === true ? "ok" : r.answer.reason, dropped: r.pictureDropped === true, picture: typeof r.picture,
      graph: asked.filter((x) => x.url === GRAPH).length, name: r.account ? r.account.name : null };
  }
  /* With the refusal remembered (no User.Read asked), a refusal is the organisation's: the window is not sent on again. */
  {
    const setNonceOff = standIn(MS);
    const bOff = browser(setNonceOff, cases.twice);
    const r = await C.signInFlow(ioOf(bOff, { pictureOff: true }), MS, open, () => Date.now());
    runs.off = { pages: bOff.pages.map(scopeOf), reason: r.answer.ok === true ? "ok" : r.answer.reason, dropped: r.pictureDropped === true };
  }
  /* Without onward (a loopback that cannot send the window on), the refusal is the organisation's, as before. */
  const setNonce = standIn(MS);
  const b0 = browser(setNonce, cases.twice);
  const noOnward = await C.signInFlow(ioOf(b0, { listen: async (p, e, c) => { const l = await wire.identityListen(p, e, c); return { port: l.port, caught: l.caught, close: l.close, land: l.land }; } }), MS, open, () => Date.now());
  const two = ["openid profile email offline_access User.Read", "openid profile email offline_access"];
  const sent = (x) => JSON.stringify(x.pages) === JSON.stringify(two) && x.reason === "ok" && x.dropped && x.picture === "undefined" && x.graph === 0;
  const parts = { consent: sent(runs.consent), admin: sent(runs.admin), scope: sent(runs.scope),
    /* Was: the person's own decline (AADSTS65004) is not asked again: one page, signin-cancelled, nothing dropped. Now it is a refusal of the
       picture's request like any other: asked once more without User.Read (ap14 holds every kind); refused the same way again it ends as cancelled. */
    declined: JSON.stringify(runs.declined.pages) === JSON.stringify(two) && runs.declined.reason === "signin-cancelled" && runs.declined.dropped,
    twice: JSON.stringify(runs.twice.pages) === JSON.stringify(two) && runs.twice.reason === "signin-org" && runs.twice.dropped,
    noOnward: noOnward.answer.reason === "signin-org" && noOnward.pictureDropped !== true,
    off: JSON.stringify(runs.off.pages) === JSON.stringify([two[1]]) && runs.off.reason === "signin-org" && !runs.off.dropped };
  return { ok: Object.values(parts).every(Boolean), said: Object.entries(parts).map(([k, v]) => k + "=" + v).join(" ") + " " + JSON.stringify(runs) };
});

/* ---- ap6, Microsoft's picture ------------------------------------------------------------------------------------------- */
await leg("ap6", "Microsoft's picture: Graph asked once with the sign-in's User.Read token alone; 404 no photo; no image none; no User.Read named, nothing asked", async () => {
  const run = async (o) => {
    const setNonce = standIn(MS, Object.assign({ service: { ok: true } }, o));
    const b = browser(setNonce, (q) => ok(q.get("state")));
    const r = await C.signInFlow(ioOf(b), MS, open, () => Date.now());
    asked.length = 0;
    const got = typeof r.picture === "function" ? await r.picture() : "no-picture-asked";
    return { r, got, graph: asked.filter((x) => x.url === GRAPH).map((x) => JSON.stringify(x.init.headers)), all: asked.map((x) => x.url) };
  };
  const named = await run({ scope: "openid profile email offline_access https://graph.microsoft.com/User.Read" });
  const none = await run({ scope: "openid profile User.Read email", graph: { status: 404, body: "" } });
  const notImage = await run({ scope: "User.Read openid", graph: { status: 200, body: "<html>not a picture</html>" } });
  const unnamed = await run({ scope: "openid profile email offline_access" });
  const parts = {
    named: !!named.got && /^data:image\/png;base64,/.test(named.got.url) && Buffer.from(named.got.url.split(",")[1], "base64").equals(PNG) && named.got.source === "graph"
      && JSON.stringify(named.graph) === JSON.stringify([JSON.stringify({ authorization: "Bearer " + PIC_TOKEN })]) && named.all.length === 1,
    none: !!none.got && none.got.none === true, notImage: notImage.got === null,
    unnamed: unnamed.got === "no-picture-asked" && unnamed.all.length === 0,
    hidden: !JSON.stringify(named.r).includes(PIC_TOKEN) };
  return { ok: Object.values(parts).every(Boolean), said: Object.entries(parts).map(([k, v]) => k + "=" + v).join(" ") };
});

/* ---- ap7, Google's picture ---------------------------------------------------------------------------------------------- */
await leg("ap7", "Google's picture: the address its token names, asked once with no header; another host asks nothing", async () => {
  const run = async (picture) => {
    const setNonce = standIn(GG, { service: { ok: true }, claims: picture ? { picture, name: NAME } : picture === "" ? { name: NAME } : {} });
    asked.length = 0;
    const b = browser(setNonce, (q) => ok(q.get("state")));
    const r = await C.signInFlow(ioOf(b), GG, open, () => Date.now());
    const scopes = b.pages.map(scopeOf);
    asked.length = 0;
    const got = typeof r.picture === "function" ? await r.picture() : "no-picture-asked";
    return { got, scopes, asks: asked.map((x) => x.url + " " + JSON.stringify(x.init.headers)) };
  };
  const named = await run(GPIC), elsewhere = await run("https://evil.test/a/picture.jpg"), none = await run(""), bare = await run(null);
  const parts = {
    named: !!named.got && /^data:image\/jpeg;base64,/.test(named.got.url) && named.got.source === GPIC && JSON.stringify(named.asks) === JSON.stringify([GPIC + " {}"])
      && JSON.stringify(named.scopes) === JSON.stringify(["openid email profile"]),
    elsewhere: elsewhere.got === null && elsewhere.asks.length === 0, none: !!none.got && none.got.none === true && none.asks.length === 0, bare: bare.got === "no-picture-asked" && bare.asks.length === 0 };
  return { ok: Object.values(parts).every(Boolean), said: Object.entries(parts).map(([k, v]) => k + "=" + v).join(" ") + " " + JSON.stringify(named.asks) };
});

/* ---- ap8, the account's name --------------------------------------------------------------------------------------------- */
await leg("ap8", "the account's full name and a hash for it, from its token, kept by a renewal; nothing beside the token goes to the service", async () => {
  const full = C.accountOf(jwt({ iss: "https://accounts.google.com", sub: "s1", name: "  " + NAME + "\u0007 ", given_name: "Ada", picture: GPIC }));
  const parted = C.accountOf(jwt({ iss: "https://accounts.google.com", sub: "s1", given_name: "Ada", family_name: "Nowak" }));
  const bare = C.accountOf(jwt({ iss: "https://accounts.google.com", sub: "s2" }));
  /* A sign-in: the account handed back, and the signin request carrying the token and nothing named. */
  const setNonce = standIn(MS, { service: { ok: true }, claims: { name: NAME, email: EMAIL } });
  asked.length = 0;
  const b = browser(setNonce, (q) => ok(q.get("state")));
  const r = await C.signInFlow(ioOf(b), MS, open, () => Date.now());
  const sent = asked.find((x) => /\/signin$/.test(x.url));
  const body = sent ? JSON.parse(Buffer.from(sent.init.body).toString("utf8")) : {};
  /* A renewal keeps the name of the refreshed token, and hands its account on for the picture. */
  standIn(GG, { renew: { ok: true }, claims: { name: "Ada Nowak", email: EMAIL, picture: GPIC2 } });
  const st = { by: "signin", provider: "google", lead: open.public, refreshSealed: C.sealRefresh(vaultOn, RAW_REFRESH) };
  const io = { tokenAsk: wire.identityRequest, ask: wire.licenceRequest, seal: (t) => C.sealRefresh(vaultOn, t), unseal: (s) => vaultOn.open(Buffer.from(String(s), "base64")) };
  const after = await C.afterCheck(io, GG, { ok: true, proof: "due" }, st, open, () => Date.now());
  const parts = { full: full.name === NAME && full.picture === GPIC && /^[0-9a-f]{32}$/.test(full.person), parted: parted.name === "Ada Nowak" && parted.person === full.person,
    bare: bare.name === "" && bare.person !== full.person,
    flow: !!r.account && r.account.name === NAME && /^[0-9a-f]{32}$/.test(r.account.person) && !JSON.stringify(r.account).includes(EMAIL),
    /* MOVED (a key's own proof): the body names this computer's platform, signed, and still nothing of the person. */
    service: JSON.stringify(Object.keys(body).sort()) === JSON.stringify(["idToken", "lead", "platform", "provider", "seed", "sig", "t"]) && body.platform === C.PLATFORM,
    renewal: after.state.signinName === "Ada Nowak" && /^[0-9a-f]{32}$/.test(after.state.signinPerson) && !!after.account && after.account.picture === GPIC2,
    /* the address is kept for the teams this Studio makes, sealed and never plain */
    address: io.unseal(after.state.signinAddress || "") === EMAIL && !JSON.stringify(after.state).includes(EMAIL) };
  return { ok: Object.values(parts).every(Boolean), said: Object.entries(parts).map(([k, v]) => k + "=" + v).join(" ") };
});

/* ---- the shell ---------------------------------------------------------------------------------------------------------- */
let shells = 0;
async function shellOn(o = {}) {
  const ud = o.ud || path.join(SCRATCH, "profile-" + (++shells));
  fs.mkdirSync(ud, { recursive: true });
  const seated = await seatEnv(ud, true, {});
  const handlers = {}, opened = [];
  class Win {
    constructor() { this.webContents = { id: 1, on() {}, once() {}, send() {}, setWindowOpenHandler() {}, getURL: () => "", reload() {} }; }
    on() {} once() {} isDestroyed() { return false; } isMaximized() { return false; } isMinimized() { return false; }
    close() {} focus() {} restore() {} loadFile() {} show() {} showInactive() {} setMinimumSize() {}
  }
  const display = { bounds: { x: 0, y: 0, width: 1920, height: 1080 }, workAreaSize: { width: 1920, height: 1032 } };
  const stub = Object.assign({}, electron, {
    app: { commandLine: { appendSwitch() {}, hasSwitch: () => false, removeSwitch() {} }, getPath: () => ud, getVersion: () => "0.0.0",
      getLocale: () => "en-GB", requestSingleInstanceLock: () => true, whenReady: () => new Promise(() => {}), on() {}, quit() {}, exit() {}, isPackaged: false },
    BrowserWindow: Object.assign(Win, { fromWebContents: () => null, getAllWindows: () => [] }),
    Menu: { setApplicationMenu() {}, buildFromTemplate: () => ({ popup() {} }) }, dialog: {},
    nativeTheme: { themeSource: "system", shouldUseDarkColors: false }, clipboard: { writeText() {} },
    safeStorage: { isEncryptionAvailable: () => true, encryptString: (s) => Buffer.from(s), decryptString: (b) => String(b) },
    screen: { getAllDisplays: () => [display], getPrimaryDisplay: () => display, on() {}, removeListener() {} }, session: { defaultSession: {} }, nativeImage,
    shell: { openExternal: async (u) => { opened.push(String(u)); }, openPath: async () => "", trashItem: async () => {} },
    ipcMain: { handle: (ch, fn) => { handlers[ch] = fn; }, on() {} },
  });
  const extra = Object.assign({ ETIUDA_SIGNIN_PREVIEW: null, STUDIO_PROJECTS: path.join(SCRATCH, "projects") }, seated);
  const was = { o: process.env.STUDIO_TEST_OFFSCREEN, p: process.env.STUDIO_NO_PROXY_SERVER };
  for (const k of Object.keys(extra)) was["env:" + k] = process.env[k];
  process.env.STUDIO_TEST_OFFSCREEN = "1"; process.env.STUDIO_NO_PROXY_SERVER = "off";
  for (const [k, v] of Object.entries(extra)) { if (v === null) delete process.env[k]; else process.env[k] = v; }
  const main = path.join(o.root, "shell", "main.js"), load = Module._load;
  Module._load = function (req) {
    if (req === "electron") return stub;
    if (/studio-thread\.cjs$/.test(req)) return { call: () => Promise.resolve({}) };
    return load.apply(this, arguments);
  };
  let mod = null;
  try { dropEntry(main); mod = keyByShell(require(main), ud); } finally { Module._load = load; }
  const ev = { senderFrame: { parent: null, url: pathToFileURL(path.join(o.root, "ui", "index.html")).href }, sender: undefined };
  const ask = async (ch, ...a) => { if (!handlers[ch]) throw new Error("no channel " + ch); return handlers[ch](ev, ...a); };
  const file = (name) => path.join(ud, name);
  const done = () => { for (const [k, v] of [["STUDIO_TEST_OFFSCREEN", was.o], ["STUDIO_NO_PROXY_SERVER", was.p], ...Object.keys(extra).map((k) => [k, was["env:" + k]])]) {
    if (v === undefined) delete process.env[k]; else process.env[k] = v; } };
  return { ud, ask, file, opened, done, mod };
}
/* A scratch copy of the tree as shellOn loads it, its src/licence-client.mjs holding both providers' client ids. */
function treeWithIds(name) {
  const tree = path.join(SCRATCH, name);
  for (const d of ["shell", "src", "ui", path.join("service", "licence"), path.join("engine", "pinned")]) fs.cpSync(path.join(ROOT, d), path.join(tree, d), { recursive: true });
  fs.copyFileSync(path.join(ROOT, "package.json"), path.join(tree, "package.json"));
  const at = path.join(tree, "src", "licence-client.mjs"), text = fs.readFileSync(at, "utf8"), ids = { microsoft: MS.clientId, google: GG.clientId };
  const re = /(Object\.freeze\(\{ id: "(microsoft|google)", issuer: "[^"]*", clientId: )"[^"]*"/g;
  if ((text.match(re) || []).length !== 2) throw new Error("the providers' table has moved");
  fs.writeFileSync(at, text.replace(re, (m, head, id) => head + JSON.stringify(ids[id])));
  return tree;
}
/* A press of the shell's sign-in, the browser stood in: `reply(q, n)` answers each provider page; the press's answer and the pages. */
async function pressSignIn(sh, provider, setNonce, reply) {
  const seen = sh.opened.length;
  const press = sh.ask("studio:licence-signin", provider);
  for (let i = 0; i < 300 && sh.opened.length === seen; i++) await new Promise((r) => setTimeout(r, 10));
  const b = browser(setNonce, reply);
  if (sh.opened[seen]) b.openPage(sh.opened[seen]);
  let said = null;
  try { said = await press; } catch (e) { said = { threw: String(e && e.message) }; }
  return { said, pages: b.pages };
}
/* The administrator's sign-in (decision 49): the one path a stand-in service can seat without a licence the root signed. */
const ADMIN = { service: { ok: false, reason: "no-role", admin: true }, admin: { ok: true, admin: true, org: "Harbour Lamps", seats: { held: 3, of: 25 } } };
const readJson = (at) => { try { return JSON.parse(fs.readFileSync(at, "utf8")); } catch { return null; } };
let SHELL = null;
{
  try { SHELL = treeWithIds("tree"); } catch (e) { SHELL = null; }
}

await leg("ap9", "a sign-in keeps the account's name and hash, fetches its picture once after the landing and keeps it, answers the page with both; a sign-out forgets all three", async () => {
  const sh = await shellOn({ root: SHELL });
  try {
    await sh.mod.makeKey();
    const setNonce = standIn(MS, Object.assign({ scope: "openid profile email offline_access User.Read", claims: { name: NAME, email: EMAIL } }, ADMIN));
    asked.length = 0;
    const { said, pages } = await pressSignIn(sh, "microsoft", setNonce, (q) => ok(q.get("state")));
    const graph = asked.filter((x) => x.url === GRAPH).length;
    const st = readJson(sh.file("licence-service.json")) || {}, pic = readJson(sh.file("account-picture.json"));
    const now = await sh.ask("studio:licence");
    const out = await sh.ask("studio:licence-signout");
    const stOut = readJson(sh.file("licence-service.json")) || {};
    /* A lead's sign-in keeps the account the same way, through the same accountKept the administrator's does (ap8 drives it); the stand-in
       service cannot seat a lead without a licence the root signed, so that branch is held by its text: in licenceAct, after keepWho.
       The sign-in's own marks are cleared first, a seatless administrator's among them. */
    const mainText = fs.readFileSync(path.join(ROOT, "shell", "main.js"), "utf8");
    const actAt = mainText.indexOf("async function licenceAct("), actEnd = mainText.indexOf("\n}\n", actAt), act = actAt < 0 ? "" : mainText.slice(actAt, actEnd);
    const leadKept = /Object\.assign\(next, C\.keepWho\(\{\}, a\)\);[\s\S]{0,300}if \(keep && keep\.account\) Object\.assign\(next, C\.accountKept\(\{\}, keep\.account\)\);/.test(act)
      && /delete next\.signinName;\s*delete next\.signinPerson;\s*delete next\.signinNoLicence;\s*delete next\.signinSeatless;\s*if \(way === "signin"\) \{/.test(act);
    const parts = { leadKept, scope: pages.length === 1 && scopeOf(pages[0]).endsWith(" User.Read"), taken: !!said && said.by === "admin" && said.accountName === NAME,
      answered: !!said && typeof said.picture === "string" && /^data:image\/png;base64,/.test(said.picture), graphOnce: graph === 1,
      kept: st.signinName === NAME && /^[0-9a-f]{32}$/.test(st.signinPerson || "") && !JSON.stringify(st).includes(EMAIL),
      file: !!pic && pic.format === 1 && pic.person === st.signinPerson && pic.provider === "microsoft" && pic.source === "graph" && pic.url === said.picture,
      now: now.accountName === NAME && now.picture === said.picture,
      out: out.accountName === "" && out.picture === "" && stOut.signinName === undefined && stOut.signinPerson === undefined && !fs.existsSync(sh.file("account-picture.json")) };
    return { ok: Object.values(parts).every(Boolean), said: Object.entries(parts).map(([k, v]) => k + "=" + v).join(" ") + (said && said.threw ? " threw:" + said.threw : "") };
  } finally { sh.done(); }
});

await leg("ap10", "a refusal of User.Read is remembered by its date through a sign-out; the next sign-in within thirty days asks none, one after them asks it again", async () => {
  const sh = await shellOn({ root: SHELL });
  try {
    await sh.mod.makeKey();
    let setNonce = standIn(MS, Object.assign({ scope: "openid profile email offline_access", claims: { name: NAME } }, ADMIN));
    const t0 = Date.now();
    const refused = await pressSignIn(sh, "microsoft", setNonce, (q, n) => (n === 1 ? "error=consent_required&state=" + encodeURIComponent(q.get("state")) : ok(q.get("state"))));
    const off1 = (readJson(sh.file("licence-service.json")) || {}).pictureOff;
    await sh.ask("studio:licence-signout");
    const offOut = (readJson(sh.file("licence-service.json")) || {}).pictureOff;
    setNonce = standIn(MS, Object.assign({ scope: "openid profile email offline_access", claims: { name: NAME } }, ADMIN));
    const within = await pressSignIn(sh, "microsoft", setNonce, (q) => ok(q.get("state")));
    await sh.ask("studio:licence-signout");
    const stale = Object.assign({}, readJson(sh.file("licence-service.json")), { pictureOff: Date.now() - 31 * 86400000 });
    seatState(sh.file("licence-service.json"), stale);
    setNonce = standIn(MS, Object.assign({ scope: "openid profile email offline_access User.Read", claims: { name: NAME } }, ADMIN));
    const after = await pressSignIn(sh, "microsoft", setNonce, (q) => ok(q.get("state")));
    const parts = { refused: refused.pages.length === 2 && scopeOf(refused.pages[0]).endsWith(" User.Read") && !/User\.Read/.test(scopeOf(refused.pages[1])) && !!refused.said && refused.said.by === "admin",
      dated: Number.isSafeInteger(off1) && off1 >= t0 && off1 <= Date.now(), kept: offOut === off1,
      within: within.pages.length === 1 && !/User\.Read/.test(scopeOf(within.pages[0])) && !!within.said && within.said.by === "admin",
      after: after.pages.length === 1 && scopeOf(after.pages[0]).endsWith(" User.Read") };
    return { ok: Object.values(parts).every(Boolean), said: Object.entries(parts).map(([k, v]) => k + "=" + v).join(" ") + " " + JSON.stringify([refused.pages, within.pages, after.pages].map((p) => p.map(scopeOf))) };
  } finally { sh.done(); }
});

await leg("ap11", "the picture is handed only for the account it came with; a Google renewal fetches it only for an address other than the one kept", async () => {
  const sh = await shellOn({ root: SHELL });
  try {
    await sh.mod.makeKey();
    /* Signed in first (the administrator's path), so the state holds this key and a sealed refresh token. */
    let setNonce = standIn(MS, Object.assign({ scope: "openid profile email offline_access User.Read", claims: { name: NAME } }, ADMIN));
    await pressSignIn(sh, "microsoft", setNonce, (q) => ok(q.get("state")));
    const st = readJson(sh.file("licence-service.json")) || {};
    const mine = (await sh.ask("studio:licence")).picture;
    seatState(sh.file("licence-service.json"), Object.assign({}, st, { signinPerson: "0".repeat(32) }));
    const other = (await sh.ask("studio:licence")).picture;
    /* As a lead signed in with Google, its proof due: the renewal's token names the address kept, then another. */
    const google = Object.assign({}, st, { by: "signin", provider: "google", checked: 1, tried: 1 });
    delete google.adminCard;
    seatState(sh.file("licence-service.json"), google);
    const gPerson = C.accountOf(jwt({ iss: "https://accounts.google.com", sub: "harbour-lamp-person" })).person;
    seatState(sh.file("licence-service.json"), Object.assign({}, google, { signinPerson: gPerson }));
    fs.writeFileSync(sh.file("account-picture.json"), JSON.stringify({ format: 1, person: gPerson, provider: "google", source: GPIC, url: "data:image/png;base64," + PNG.toString("base64") }) + "\n");
    const renewWith = async (picture) => {
      standIn(GG, { claims: { name: NAME, picture }, check: { ok: true, proof: "due" }, renew: { ok: true } });
      asked.length = 0;
      try { await sh.ask("studio:licence-check"); } catch { /* what the check takes after is not this leg's */ }
      seatState(sh.file("licence-service.json"), Object.assign({}, readJson(sh.file("licence-service.json")), { checked: 1, tried: 1 }));
      return asked.filter((x) => /googleusercontent/.test(x.url)).map((x) => x.url);
    };
    const same = await renewWith(GPIC);
    const fresh = await renewWith(GPIC2);
    const kept = readJson(sh.file("account-picture.json"));
    const parts = { mine: /^data:image\/png;base64,/.test(mine || ""), other: other === "", same: same.length === 0,
      fresh: JSON.stringify(fresh) === JSON.stringify([GPIC2]) && !!kept && kept.source === GPIC2 && /^data:image\/jpeg;base64,/.test(kept.url) };
    return { ok: Object.values(parts).every(Boolean), said: Object.entries(parts).map(([k, v]) => k + "=" + v).join(" ") + " same:" + JSON.stringify(same) + " fresh:" + JSON.stringify(fresh) };
  } finally { sh.done(); }
});

/* ---- ap14, asking for the picture never costs the sign-in ----------------------------------------------------------------- */
await leg("ap14", "a refusal of the request that asked User.Read that is not the person's own no is asked once more without it and seats the person with the initial; refused again it ends with its own reason; the person's own cancel shows no second prompt", async () => {
  const kind = (error, said) => (q) => "error=" + error + (said === undefined ? "" : "&error_description=" + encodeURIComponent(said)) + "&state=" + encodeURIComponent(q.get("state"));
  const KINDS = {
    consent: kind("consent_required", "AADSTS65001: The user or administrator has not consented to use the application."),
    cancel: kind("access_denied", "AADSTS65004: User declined to consent to access the app."),
    pending: kind("access_denied", "AADSTS90094: Need admin approval. The administrator has denied consent."),
    pendingOther: kind("access_denied", "AADSTS90095: Admin consent is required to continue."),
    interaction: kind("interaction_required", "AADSTS16000: The user must choose an account."),
    scope: kind("invalid_scope", "AADSTS70011: The provided value for the input parameter scope is not valid. User.Read"),
    unnamed: kind("something_new", "AADSTS999999: A refusal no rule here names."),
  };
  /* The person's own no at the account step: access_denied with no consent or approval code. The browser is not opened at them again. */
  const OWN = { bare: kind("access_denied"), words: kind("access_denied", "The user cancelled the sign-in.") };
  const two = ["openid profile email offline_access User.Read", "openid profile email offline_access"];
  const runs = {};
  for (const [name, refuse] of Object.entries(KINDS)) {
    const setNonce = standIn(MS, { service: { ok: true }, scope: "openid profile email offline_access" });
    const b = browser(setNonce, (q, n) => (n === 1 ? refuse(q) : ok(q.get("state"))));
    const r = await C.signInFlow(ioOf(b), MS, open, () => Date.now());
    runs[name] = { pages: b.pages.map(scopeOf), reason: r.answer.ok === true ? "ok" : r.answer.reason, dropped: r.pictureDropped === true, picture: typeof r.picture };
  }
  const again = {};
  for (const name of ["cancel", "unnamed"]) {
    const setNonce = standIn(MS, { service: { ok: true } });
    const b = browser(setNonce, (q) => KINDS[name](q));
    const r = await C.signInFlow(ioOf(b), MS, open, () => Date.now());
    again[name] = { pages: b.pages.map(scopeOf), reason: r.answer.ok === true ? "ok" : r.answer.reason };
  }
  const own = {};
  for (const [name, refuse] of Object.entries(OWN)) {
    const setNonce = standIn(MS, { service: { ok: true } });
    const b = browser(setNonce, (q) => refuse(q));
    const r = await C.signInFlow(ioOf(b), MS, open, () => Date.now());
    own[name] = { pages: b.pages.map(scopeOf), reason: r.answer.ok === true ? "ok" : r.answer.reason, dropped: r.pictureDropped === true };
  }
  const seated = (x) => JSON.stringify(x.pages) === JSON.stringify(two) && x.reason === "ok" && x.dropped && x.picture === "undefined";
  const parts = Object.assign(Object.fromEntries(Object.keys(KINDS).map((n) => [n, seated(runs[n])])),
    { cancelAgain: JSON.stringify(again.cancel.pages) === JSON.stringify(two) && again.cancel.reason === "signin-cancelled",
    unnamedAgain: JSON.stringify(again.unnamed.pages) === JSON.stringify(two) && again.unnamed.reason === "signin-refused" },
    Object.fromEntries(Object.keys(OWN).map((n) => ["own-" + n, JSON.stringify(own[n].pages) === JSON.stringify([two[0]]) && own[n].reason === "signin-cancelled" && !own[n].dropped])));
  return { ok: Object.values(parts).every(Boolean), said: Object.entries(parts).map(([k, v]) => k + "=" + v).join(" ") + " " + JSON.stringify(Object.assign({}, runs, { again, own })) };
});

/* ---- ap15, an account switch --------------------------------------------------------------------------------------------- */
await leg("ap15", "when another account signs in, the last account's picture is shown no more and waits with that account's work, with a picture for the new one or none", async () => {
  const sh = await shellOn({ root: SHELL });
  try {
    await sh.mod.makeKey();
    let setNonce = standIn(MS, Object.assign({ scope: "openid profile email offline_access User.Read", claims: { name: NAME } }, ADMIN));
    await pressSignIn(sh, "microsoft", setNonce, (q) => ok(q.get("state")));
    const first = readJson(sh.file("account-picture.json"));
    /* B's token names no User.Read, so nothing is asked for a picture of B's: A's must still go. */
    setNonce = standIn(MS, Object.assign({ scope: "openid profile email offline_access", claims: { name: "Bea Harbourlamp", sub: "another-person" } }, ADMIN));
    const b = await pressSignIn(sh, "microsoft", setNonce, (q) => ok(q.get("state")));
    /* Moved for work set aside by account (src/kept-work.cjs): old, B was seated at once and A's picture file deleted; new, the two change
       places at the start the sign-in ends in, and A's picture waits with the rest of A's. */
    const torn = "teams.json.damaged-1766000000000", other = "notes.json.damaged-1766000000000";
    for (const n of [torn, other]) fs.writeFileSync(sh.file(n), "{ torn");
    const ends = !!b.said && b.said.restarts === true, waits = (readJson(sh.file("licence-service.json")) || {}).signinPerson === (first || {}).person;
    sh.mod.workMoverOf(path.dirname(sh.file("x"))).settle();
    const st = readJson(sh.file("licence-service.json")) || {};
    const left = readJson(sh.file("account-picture.json"));
    const said = await sh.ask("studio:licence"), shown = said.picture;
    const parts = { first: !!first, ends, waits, switched: said.by === "admin" && said.accountName === "Bea Harbourlamp",
      dropped: left === null && !fs.existsSync(sh.file("account-picture.json")), aside: !!first && !!readJson(sh.file(path.join("kept-work", first.person, "account-picture.json"))),
      damaged: !!first && !fs.existsSync(sh.file(torn)) && fs.existsSync(sh.file(path.join("kept-work", first.person, torn))) && fs.existsSync(sh.file(other)),
      shown: shown === "", person: /^[0-9a-f]{32}$/.test(st.signinPerson || "") && (!first || st.signinPerson !== first.person) };
    return { ok: Object.values(parts).every(Boolean), said: Object.entries(parts).map(([k, v]) => k + "=" + v).join(" ") + (b.said && b.said.threw ? " threw:" + b.said.threw : "") };
  } finally { sh.done(); }
});

/* ---- ap12, the page ------------------------------------------------------------------------------------------------------ */
const APP = fs.readFileSync(path.join(ROOT, "ui", "app.js"), "utf8");
const CSS = fs.readFileSync(path.join(ROOT, "ui", "index.html"), "utf8");
const HELD = { licence: { status: "active", org: "Kappa Tools", seats: 2, trial: null }, grant: null, by: "signin", checked: "2026-11-28",
  checkedAt: Date.now() - 60000, unanswered: false, keyChanged: false, hasKey: true, signing: { keyId: "", problem: null }, signIn: ["microsoft", "google"],
  provider: "microsoft", signinAsk: false, signinOwner: false };
/* ---- ap21, a switch a held file stopped ----------------------------------------------------------------------------------- */
await leg("ap21", "a change of account that a held file stopped at the start is said, with the account unchanged, and Try again makes the same change with no second sign-in", async () => {
  const sh = await shellOn({ root: SHELL }), rename = fs.renameSync;
  try {
    await sh.mod.makeKey();
    let setNonce = standIn(MS, Object.assign({ scope: "openid profile email offline_access User.Read", claims: { name: NAME } }, ADMIN));
    await pressSignIn(sh, "microsoft", setNonce, (q) => ok(q.get("state")));
    const first = readJson(sh.file("licence-service.json")) || {};
    setNonce = standIn(MS, Object.assign({ scope: "openid profile email offline_access", claims: { name: "Bea Harbourlamp", sub: "another-person" } }, ADMIN));
    await pressSignIn(sh, "microsoft", setNonce, (q) => ok(q.get("state")));
    const ud = path.dirname(sh.file("x")), mark = sh.file(".work-pending"), asked = readJson(mark) || {};
    fs.renameSync = (a, b) => { if (path.basename(String(a)) === "signing-key.json" && path.dirname(String(a)) === ud) throw Object.assign(new Error("held"), { code: "EBUSY" }); return rename(a, b); };
    sh.mod.workMoverOf(ud).settle();
    fs.renameSync = rename;
    const host = await sh.ask("studio:host"), stayed = (readJson(sh.file("licence-service.json")) || {}).signinPerson === first.signinPerson && !fs.existsSync(mark);
    const again = await sh.ask("studio:account-switch", "again"), marked = readJson(mark) || {};
    sh.mod.workMoverOf(ud).settle();
    const after = await sh.ask("studio:licence"), twice = await sh.ask("studio:account-switch", "again");
    const pages = {};
    for (const lang of ["en", "pl"]) {
      const pressed = [];
      const api = { signing: () => Promise.resolve({ error: null, signing: { keyId: "", problem: null } }), accountSwitch: (act) => { pressed.push(act); return Promise.resolve({ error: null, went: true }); } };
      const home = loadPage({ api, uiLang: lang, source: APP }), P = home.page;
      P.S.host = { version: "0.1.0", tour: { offered: true }, langs: [], signing: { keyId: "", problem: null }, signIn: ["microsoft"], signinDoor: false };
      P.S.screen = "projects";
      P.__get("switchUnmadeAsk")({ switchUnmade: true });
      const html = P.S.cover === "switch-unmade" ? P.__get("switchUnmadeCoverHtml")() : "";
      await (P.ACTS["switch-again"] || (async () => {}))();
      pages[lang] = html.replace(/&#39;/g, "'").indexOf(lang === "en" ? "<h2>The account was not changed: another program is using a file in Studio's folder.</h2>" : "<h2>Konto nie zostało zmienione: inny program używa pliku w\u00a0folderze Studia.</h2>") === 0
        && html.indexOf(lang === "en" ? "Close that program, then try again." : "Należy zamknąć ten program i\u00a0spróbować ponownie.") > 0
        && html.indexOf('data-act="switch-again">' + (lang === "en" ? "Try again" : "Spróbuj ponownie") + "<") > 0 && pressed.join() === "again" && P.S.cover === null;
      P.__get("switchUnmadeAsk")({ switchUnmade: true, switchUnmadeNobody: true });
      const out = P.__get("switchUnmadeCoverHtml")().replace(/&#39;/g, "'");
      pages[lang + "Nobody"] = out.indexOf(lang === "en" ? "<h2>The sign-in was not completed: another program is using a file in Studio's folder.</h2>" : "<h2>Logowanie nie zostało ukończone: inny program używa pliku w\u00a0folderze Studia.</h2>") === 0
        && out.indexOf(lang === "en" ? "Close that program, then try again." : "Należy zamknąć ten program i\u00a0spróbować ponownie.") > 0 && out.indexOf('data-act="switch-again"') > 0 && out.indexOf('data-act="cover-close"') > 0;
    }
    const parts = { asked: !!asked.to && asked.away === first.signinPerson, said: host.switchUnmade === true && host.switchUnmadeNobody === false, stayed, went: again.went === true && marked.to === asked.to && marked.away === asked.away,
      changed: (readJson(sh.file("licence-service.json")) || {}).signinPerson === asked.to && after.accountName === "Bea Harbourlamp", once: twice.went === false,
      en: pages.en, pl: pages.pl, enNobody: pages.enNobody, plNobody: pages.plNobody };
    return { ok: Object.values(parts).every(Boolean), said: Object.entries(parts).map(([k, v]) => k + "=" + v).join(" ") };
  } finally { fs.renameSync = rename; sh.done(); }
});

/* ---- ap22, the ends of a stopped switch ----------------------------------------------------------------------------------- */
await leg("ap22", "a held settings file or a held file of the incoming account is told of too, the account set aside coming back whole; Try again that fails keeps the notice; Close ends the waiting sign-in and nothing else; the notice waits its turn", async () => {
  const sh = await shellOn({ root: SHELL }), rename = fs.renameSync, read = fs.readFileSync, write = fs.writeFileSync;
  const busy = () => { throw Object.assign(new Error("held"), { code: "EBUSY" }); };
  try {
    await sh.mod.makeKey();
    let setNonce = standIn(MS, Object.assign({ scope: "openid profile email offline_access User.Read", claims: { name: NAME } }, ADMIN));
    await pressSignIn(sh, "microsoft", setNonce, (q) => ok(q.get("state")));
    const a = (readJson(sh.file("licence-service.json")) || {}).signinPerson;
    setNonce = standIn(MS, Object.assign({ scope: "openid profile email offline_access", claims: { name: "Bea Harbourlamp", sub: "another-person" } }, ADMIN));
    await pressSignIn(sh, "microsoft", setNonce, (q) => ok(q.get("state")));
    const ud = path.dirname(sh.file("x")), mark = sh.file(".work-pending"), b = (readJson(mark) || {}).to, home = sh.file(path.join("kept-work", b));
    const theirs = (n) => { try { return read(path.join(home, n), "utf8"); } catch { return null; } };
    const mine = () => { try { return read(sh.file("signing-key.json"), "utf8"); } catch { return null; } };
    const keyA = mine(), keyB = theirs("signing-key.json"), stateB = theirs("licence-service.json");
    const token = () => { try { return read(sh.file("signin-token.json"), "utf8"); } catch { return null; } };
    const tokenA = token(), tokenB = theirs("signin-token.json");
    const still = async () => mine() === keyA && token() === tokenA && theirs("signin-token.json") === tokenB && (readJson(sh.file("work-owner.json")) || {}).person === a && !fs.existsSync(mark)
      && (readJson(sh.file("licence-service.json")) || {}).signinPerson === a && theirs("signing-key.json") === keyB && theirs("licence-service.json") === stateB
      && (await sh.ask("studio:host")).switchUnmade === true;
    const studio = sh.file("studio.json");
    write(studio, JSON.stringify(Object.assign(readJson(studio) || {}, { tabs: { open: ["far"] } })));
    fs.readFileSync = (f, ...r) => (String(f) === studio ? busy() : read(f, ...r));
    sh.mod.workMoverOf(ud).settle();
    fs.readFileSync = read;
    const settings = await still();
    /* A file of the work, then the last one of the sign-in's state, with the account's own state already written over. */
    let wayIn = !!tokenA && !!tokenB;
    for (const held of ["signing-key.json", "signin-token.json"]) {
      await sh.ask("studio:account-switch", "again");
      fs.renameSync = (from, to) => (String(from) === path.join(home, held) ? busy() : rename(from, to));
      sh.mod.workMoverOf(ud).settle();
      fs.renameSync = rename;
      wayIn = (await still()) && JSON.stringify((readJson(studio) || {}).tabs) === JSON.stringify({ open: ["far"] }) && wayIn;
    }
    fs.writeFileSync = (f, ...r) => (String(f) === mark ? busy() : write(f, ...r));
    const failed = await sh.ask("studio:account-switch", "again");
    fs.writeFileSync = write;
    const kept = !!failed.error && (await still()), went = (await sh.ask("studio:account-switch", "again")).went === true;
    fs.renameSync = (from, to) => (String(from) === path.join(ud, "signing-key.json") ? busy() : rename(from, to));
    sh.mod.workMoverOf(ud).settle();
    fs.renameSync = rename;
    await sh.ask("studio:account-switch", "close");
    const closed = theirs("licence-service.json") === null && theirs("signin-token.json") === null && theirs("signing-key.json") === keyB && mine() === keyA
      && (await sh.ask("studio:host")).switchUnmade === false && (await sh.ask("studio:account-switch", "again")).went === false;
    /* The page: the answer is read, Close is told to the shell, and another notice up first gives way to this one. */
    const page = (answers) => {
      const pressed = [];
      const api = { signing: () => Promise.resolve({ error: null, signing: { keyId: "", problem: null } }), resetAgain: () => Promise.resolve({ ok: true }),
        accountSwitch: (act) => { pressed.push(act); return Promise.resolve(answers); } };
      const loaded = loadPage({ api, uiLang: "en", source: APP }), P = loaded.page;
      P.S.host = { version: "0.1.0", tour: { offered: true }, langs: [], signing: { keyId: "", problem: null }, signIn: ["microsoft"], signinDoor: false };
      P.S.screen = "projects";
      return { P, pressed, ask: (h) => P.__get("switchUnmadeAsk")(h) };
    };
    const stands = async (answers) => { const g = page(answers); g.ask({ switchUnmade: true }); await g.P.ACTS["switch-again"](); return g.P.S.cover === "switch-unmade"; };
    const error = await stands({ error: "no" }), none = !(await stands({ error: null, went: false }));
    const c = page({ error: null }); c.ask({ switchUnmade: true }); c.P.ACTS["cover-close"]();
    const told = c.pressed.join() === "close" && c.P.S.cover === null;
    const waits = async (cover, act) => {
      const g = page({ error: null }); g.P.S.cover = cover; g.ask({ switchUnmade: true });
      const first = g.P.S.cover === cover; await g.P.ACTS[act]();
      return first && g.P.S.cover === "switch-unmade" && g.pressed.length === 0;
    };
    const after = (await waits("saved-newer", "cover-close")) && (await waits("reset-unfinished", "reset-unfinished-again")) && (await waits("reset-unfinished", "reset-unfinished-stop"));
    const parts = { settings, wayIn, kept, went, closed, error, none, told, after };
    return { ok: !!keyA && !!keyB && !!stateB && Object.values(parts).every(Boolean), said: Object.entries(parts).map(([k, v]) => k + "=" + v).join(" ") };
  } finally { fs.renameSync = rename; fs.readFileSync = read; fs.writeFileSync = write; sh.done(); }
});

/* ---- ap23, what the notice was about, gone or half moved ------------------------------------------------------------------- */
await leg("ap23", "a Close a held file stops is finished at the next start and never takes a newer sign-in; the notice ends with its sign-in; a change a held file leaves half made is said while the former account still stands", async () => {
  const sh = await shellOn({ root: SHELL }), rename = fs.renameSync, remove = fs.rmSync;
  const busy = () => { throw Object.assign(new Error("held"), { code: "EBUSY" }); };
  try {
    await sh.mod.makeKey();
    const signIn = (sub, name) => {
      const setNonce = standIn(MS, Object.assign({ scope: "openid profile email offline_access", claims: Object.assign({ name }, sub ? { sub } : {}) }, ADMIN));
      return pressSignIn(sh, "microsoft", setNonce, (q) => ok(q.get("state")));
    };
    const asA = () => signIn("", NAME), asB = () => signIn("another-person", "Bea Harbourlamp"), asC = () => signIn("third-person", "Cal Fernsby");
    const ud = path.dirname(sh.file("x")), mark = sh.file(".work-pending"), state = () => (readJson(sh.file("licence-service.json")) || {}).signinPerson;
    const settle = () => sh.mod.workMoverOf(ud).settle(), ask = (act) => sh.ask("studio:account-switch", act), told = async () => (await sh.ask("studio:host")).switchUnmade;
    const held = (...paths) => { fs.renameSync = (f, t) => (paths.some((p) => (Array.isArray(p) ? String(f) === p[0] && String(t) === p[1] : String(f) === p)) ? busy() : rename(f, t)); settle(); fs.renameSync = rename; };
    await asA();
    const a = state();
    await asB();
    const b = (readJson(mark) || {}).to, home = sh.file(path.join("kept-work", b));
    const theirs = (n) => fs.existsSync(path.join(home, n)), stopped = () => held(sh.file("signing-key.json"));
    const closeHeld = async () => {
      fs.rmSync = (f, ...r) => (String(f) === path.join(home, "signin-token.json") ? busy() : remove(f, ...r));
      const said = await ask("close");
      fs.rmSync = remove;
      return said;
    };
    stopped();
    const closed = await closeHeld(), left = theirs("signin-token.json");
    settle();
    const finished = !closed.error && left && !theirs("signin-token.json") && !theirs("licence-service.json") && theirs("signing-key.json") && state() === a;
    await asB(); stopped(); await closeHeld(); await asB(); settle();
    const newerAfterHeld = state() === b;
    await asA(); settle(); await asB(); stopped();
    const stood = await told();
    await asB();
    const ended = stood === true && (await told()) === false;
    await ask("close");
    const newerKept = theirs("licence-service.json") && (readJson(mark) || {}).to === b;
    settle();
    const newer = ended && newerKept && state() === b;
    await asA(); settle(); await asB(); stopped();
    await asC();
    const third = (await told()) === false && !theirs("licence-service.json") && (readJson(mark) || {}).to !== b;
    settle();
    await asA(); settle(); await asB(); stopped();
    fs.rmSync(path.join(home, "licence-service.json"));
    const missing = (await told()) === false && (await ask("again")).went === false;
    await asB();
    /* Half made: B's key held on the way in and its owner's record on the way out again. */
    held(path.join(home, "signing-key.json"), [sh.file("work-owner.json"), path.join(home, "work-owner.json")]);
    const half = (await told()) === true && fs.existsSync(mark) && state() === a;
    await ask("close");
    const pending = theirs("licence-service.json") && fs.existsSync(mark);
    held(path.join(home, "signing-key.json"));
    const again = (await told()) === true && fs.existsSync(mark) && state() === a;
    await ask("close");
    held(path.join(home, "signin-token.json"));
    const changed = (await told()) === false && fs.existsSync(mark) && state() === b;
    settle();
    const done = !fs.existsSync(mark) && state() === b && fs.existsSync(sh.file(path.join("kept-work", a, "signing-key.json")));
    const parts = { finished, newerAfterHeld, newer, third, missing, half, pending, again, changed, done };
    return { ok: !!a && !!b && Object.values(parts).every(Boolean), said: Object.entries(parts).map(([k, v]) => k + "=" + v).join(" ") };
  } finally { fs.renameSync = rename; fs.rmSync = remove; sh.done(); }
});

/* ---- ap24, the newer sign-in stands ------------------------------------------------------------------------------------------ */
await leg("ap24", "signing in again over a half made return keeps the newer token at the next start, and a newer sign-in, or Sign out, leaves no older one waiting in any account's folder", async () => {
  let sh = await shellOn({ root: SHELL });
  const rename = fs.renameSync;
  /* The start Studio makes: a new shell on the same profile, which settles the move asked for as it loads. */
  const start = async () => { sh.done(); sh = await shellOn({ root: SHELL, ud: sh.ud }); };
  try {
    await sh.mod.makeKey();
    const signIn = (sub, name, refresh) => {
      const setNonce = standIn(MS, Object.assign({ scope: "openid profile email offline_access", claims: Object.assign({ name }, sub ? { sub } : {}), refresh }, ADMIN));
      return pressSignIn(sh, "microsoft", setNonce, (q) => ok(q.get("state")));
    };
    const mark = sh.file(".work-pending");
    const read = (at) => { try { return fs.readFileSync(at, "utf8"); } catch { return null; } };
    const waiting = () => fs.readdirSync(sh.file("kept-work"), { withFileTypes: true }).filter((e) => e.isDirectory())
      .flatMap((e) => ["licence-service.json", "signin-token.json"].filter((n) => fs.existsSync(sh.file(path.join("kept-work", e.name, n)))));
    await signIn("", NAME);
    await signIn("another-person", "Bea Harbourlamp", "older-refresh");
    const b = (readJson(mark) || {}).to, home = sh.file(path.join("kept-work", b)), older = read(path.join(home, "signin-token.json"));
    /* The return stops after the key has come, on a failure that is not a held file, as a quit part way would leave it. */
    fs.writeFileSync(path.join(home, "typed-addresses.json"), "[]");
    fs.renameSync = (f, t) => { if (String(f) === path.join(home, "typed-addresses.json")) throw Object.assign(new Error("stopped"), { code: "EIO" }); return rename(f, t); };
    await start();
    fs.renameSync = rename;
    const half = fs.existsSync(mark) && !!older && read(path.join(home, "signin-token.json")) === older;
    await signIn("another-person", "Bea Harbourlamp", "newer-refresh");
    const newer = read(sh.file("signin-token.json")), here = !!newer && newer !== older;
    await start();
    const stands = read(sh.file("signin-token.json")) === newer && (readJson(sh.file("licence-service.json")) || {}).signinPerson === b;
    const gone = waiting().length === 0;
    /* One left by a change never answered, in a third account's folder. */
    const stray = () => { const at = sh.file(path.join("kept-work", "c".repeat(32))); fs.mkdirSync(at, { recursive: true }); for (const n of ["licence-service.json", "signin-token.json"]) fs.writeFileSync(path.join(at, n), "{}\n"); };
    stray();
    await signIn("another-person", "Bea Harbourlamp", "newest-refresh");
    const signIns = waiting().length === 0;
    stray();
    await sh.ask("studio:licence-signout");
    const signOuts = waiting().length === 0;
    const parts = { half, here, stands, gone, signIns, signOuts };
    return { ok: Object.values(parts).every(Boolean), said: Object.entries(parts).map(([k, v]) => k + "=" + v).join(" ") };
  } finally { fs.renameSync = rename; sh.done(); }
});

/* ---- ap25 and ap26, a mark left standing ------------------------------------------------------------------------------------- */
/** A profile where A is signed in and a change to B stopped at its start on `name` of B's, on a failure that is no held file, so the mark
 *  stands. `start` is Studio's next start on the profile. */
async function stoppedChange() {
  const rename = fs.renameSync;
  const s = { sh: await shellOn({ root: SHELL }) };
  s.start = async () => { s.sh.done(); s.sh = await shellOn({ root: SHELL, ud: s.sh.ud }); };
  s.signIn = (sub, name, refresh) => {
    const setNonce = standIn(MS, Object.assign({ scope: "openid profile email offline_access", claims: Object.assign({ name }, sub ? { sub } : {}), refresh }, ADMIN));
    return pressSignIn(s.sh, "microsoft", setNonce, (q) => ok(q.get("state")));
  };
  s.read = (at) => { try { return fs.readFileSync(at, "utf8"); } catch { return null; } };
  s.person = () => (readJson(s.sh.file("licence-service.json")) || {}).signinPerson;
  s.failing = async (name) => {
    await s.signIn("another-person", "Bea Harbourlamp", "b-refresh");
    s.b = (readJson(s.sh.file(".work-pending")) || {}).to;
    s.home = s.sh.file(path.join("kept-work", s.b));
    s.theirs = { key: s.read(path.join(s.home, "signing-key.json")), token: s.read(path.join(s.home, "signin-token.json")) };
    fs.renameSync = (f, t) => { if (String(f) === path.join(s.home, name)) throw Object.assign(new Error("stopped"), { code: "EIO" }); return rename(f, t); };
    try { await s.start(); } finally { fs.renameSync = rename; }
  };
  await s.sh.mod.makeKey();
  await s.signIn("", NAME, "a-refresh");
  s.a = s.person();
  return s;
}
await leg("ap25", "a sign-in or a Sign out that ends the sign-in a standing mark waits for drops the mark, so a quit before the next one is written brings no work in under another's sign-in", async () => {
  const write = fs.writeFileSync;
  /* The quit: the next mark is never written. */
  const run = async (act) => {
    const s = await stoppedChange();
    try {
      const mark = s.sh.file(".work-pending");
      await s.failing("work-owner.json");
      const stood = fs.existsSync(mark) && !!s.theirs.key && s.person() === s.a;
      fs.writeFileSync = (f, ...r) => { if (String(f) === mark) throw Object.assign(new Error("quit"), { code: "EIO" }); return write(f, ...r); };
      try { await act(s); } finally { fs.writeFileSync = write; }
      await s.start();
      return stood && s.read(s.sh.file("signing-key.json")) !== s.theirs.key && s.read(path.join(s.home, "signing-key.json")) === s.theirs.key && !fs.existsSync(mark);
    } finally { fs.writeFileSync = write; s.sh.done(); }
  };
  const signIn = await run((s) => s.signIn("third-person", "Cal Fernsby", "c-refresh"));
  const signOut = await run((s) => s.sh.ask("studio:licence-signout"));
  const parts = { signIn, signOut };
  return { ok: Object.values(parts).every(Boolean), said: Object.entries(parts).map(([k, v]) => k + "=" + v).join(" ") };
});
await leg("ap26", "a token a stopped return left behind is kept for the account in place when another's sign-in waits, and comes to it after Stay", async () => {
  const s = await stoppedChange();
  try {
    const token = () => s.read(s.sh.file("signin-token.json"));
    const was = token();
    await s.failing("signin-token.json");
    const half = s.person() === s.b && token() === was && !!s.theirs.token && s.read(path.join(s.home, "signin-token.json")) === s.theirs.token;
    await s.signIn("third-person", "Cal Fernsby", "c-refresh");
    const kept = s.read(path.join(s.home, "signin-token.json")) === s.theirs.token;
    await s.sh.ask("studio:account-switch", "stay");
    await s.start();
    const came = s.person() === s.b && token() === s.theirs.token && !fs.existsSync(path.join(s.home, "signin-token.json"));
    const parts = { half, kept, came };
    return { ok: Object.values(parts).every(Boolean), said: Object.entries(parts).map(([k, v]) => k + "=" + v).join(" ") };
  } finally { s.sh.done(); }
});

async function pageWith(held, lang) {
  const api = { signing: () => Promise.resolve({ error: null, signing: { keyId: "", problem: null } }),
    licence: () => Promise.resolve(Object.assign({ error: null }, JSON.parse(JSON.stringify(held)))),
    licenceSeats: () => Promise.resolve({ error: null, seats: [], counts: null }), seatNames: () => Promise.resolve({ error: null, names: {} }) };
  const home = loadPage({ api, uiLang: lang || "en", source: APP });
  const P = home.page, get = (n) => { try { return P.__get(n); } catch { return null; } };
  P.S.host = { version: "0.1.0", tour: { offered: true }, langs: [], signing: { keyId: "", problem: null }, signIn: held.signIn, signinDoor: false };
  P.S.screen = "projects";
  await get("signInLoad")();
  P.paint();
  get("paintAcctPop")();
  const button = home.node("#btnAcct").innerHTML;
  P.S.acctPop = true;
  get("paintAcctPop")();
  const panel = home.node("#acctPop").innerHTML;
  P.S.screen = "settings"; P.S.sx = { sec: "account", q: "" };
  const card = get("settingsPageHtml")();
  return { button, panel, card };
}
/* ---- the picture at the licence service ------------------------------------------------------------------------------- */
const sha = (v) => crypto.createHash("sha256").update(v).digest("hex");
const verified = (body) => crypto.verify(null, Buffer.from(Q.personPictureBytes({ from: body.from, hash: body.picture ? sha(Buffer.from(body.picture, "base64")) : "-", key: body.key, at: body.at, t: body.t })),
  crypto.createPublicKey({ key: Buffer.concat([Buffer.from("302a300506032b6570032100", "hex"), Buffer.from(body.key, "hex")]), format: "der", type: "spki" }), Buffer.from(body.sig, "hex"));
const until = async (when) => { for (let i = 0; i < 300 && !when(); i++) await new Promise((r) => setTimeout(r, 10)); return when(); };
const png = (tail) => Buffer.concat([PNG, Buffer.from(tail)]);
/* One administrator's sign-in with Microsoft's photo answered `graph`, and the share it starts waited out. */
async function signedWith(sh, graph, o = {}) {
  const setNonce = standIn(MS, Object.assign({ scope: "openid profile email offline_access User.Read", claims: { name: NAME, email: EMAIL }, graph }, ADMIN, o));
  const { said } = await pressSignIn(sh, "microsoft", setNonce, (q) => ok(q.get("state")));
  await new Promise((r) => setTimeout(r, 100));
  await sh.mod.pictureShared();
  return said;
}
const lastSent = () => sentPictures[sentPictures.length - 1] || {};
const stateOf = (sh) => readJson(sh.file("licence-service.json")) || {};

await leg("ap16", "what a look has just found goes to the service normalised, cut square and small, timed and signed; a failed look sends nothing; taken off the account or unreadable it is taken off; what was answered is not sent again, a refusal waits a day, and what did not arrive is looked for again", async () => {
  const sh = await shellOn({ root: SHELL });
  try {
    await sh.mod.makeKey();
    sentPictures.length = 0; made.length = 0;
    await signedWith(sh, { status: 200, body: PNG });
    const first = lastSent(), clean = jpeg({ tail: 1 + PNG.length % 40 });
    const sent = sentPictures.length === 1 && first.from === "studio" && first.picture === clean.toString("base64") && first.at > 0 && first.at <= first.t && verified(first);
    const cut = JSON.stringify(made.slice(0, 2)) === JSON.stringify([{ crop: { x: 10, y: 0, width: 100, height: 100 } }, { resize: { width: 96, height: 96, quality: "best" } }]);
    const noted = stateOf(sh).pictureSent === first.key + ":" + sha(clean);
    await signedWith(sh, { status: 503, body: "" });
    const failed = sentPictures.length === 1 && stateOf(sh).pictureSent === undefined && !!readJson(sh.file("account-picture.json"));
    await signedWith(sh, { status: 404, body: "" });
    const gone = sentPictures.length === 2 && lastSent().picture === "" && verified(lastSent()) && stateOf(sh).pictureSent === first.key + ":none" && readJson(sh.file("account-picture.json")) === null;
    await signedWith(sh, { status: 200, body: Buffer.from("GIF89a-harbour-lamp") });
    const unreadable = sentPictures.length === 3 && lastSent().picture === "";
    await signedWith(sh, { status: 200, body: png("BUSY") });
    const smaller = sentPictures.length === 4 && Buffer.from(lastSent().picture, "base64").length <= 8192 && Buffer.from(lastSent().picture, "base64").length > 0;
    await signedWith(sh, { status: 200, body: png("x") }, { sharing: { ok: true, kept: false } });
    const settled = sentPictures.length === 5 && stateOf(sh).pictureSent === first.key + ":" + sha(Buffer.from(lastSent().picture, "base64"));
    const source = () => (readJson(sh.file("account-picture.json")) || {}).source;
    await signedWith(sh, { status: 200, body: png("xy") }, { sharing: { ok: false, reason: "signin" } });
    const waits = sentPictures.length === 6 && !!stateOf(sh).pictureWait && stateOf(sh).pictureWait.until > Date.now() + 23 * 3600000 && stateOf(sh).pictureSent === undefined && source() !== "";
    await signedWith(sh, { status: 200, body: png("xy") }, { sharing: { ok: false, reason: "unavailable" } });
    const again = sentPictures.length === 7 && stateOf(sh).pictureWait === undefined && stateOf(sh).pictureSent === undefined && source() === "";
    await sh.ask("studio:licence-signout");
    const out = stateOf(sh).pictureSent === undefined && stateOf(sh).pictureWait === undefined;
    const parts = { sent, cut, noted, failed, gone, unreadable, smaller, settled, waits, again, out };
    return { ok: Object.values(parts).every(Boolean), said: Object.entries(parts).map(([k, v]) => k + "=" + v).join(" ") };
  } finally { sh.done(); }
});

/* ---- ap18, Google's account with no picture -------------------------------------------------------------------------------- */
await leg("ap18", "Google's token at a sign-in naming the account and no picture takes the picture off; one naming neither takes nothing off, and a renewal's never does", async () => {
  const sh = await shellOn({ root: SHELL });
  try {
    await sh.mod.makeKey();
    sentPictures.length = 0;
    const signed = async (claims) => {
      const setNonce = standIn(GG, Object.assign({ claims }, ADMIN));
      await pressSignIn(sh, "google", setNonce, (q) => ok(q.get("state")));
      await new Promise((r) => setTimeout(r, 100));
      await sh.mod.pictureShared();
    };
    await signed({ name: NAME, picture: GPIC });
    const had = sentPictures.length === 1 && !!lastSent().picture && !!readJson(sh.file("account-picture.json"));
    await signed({});
    const silent = sentPictures.length === 1 && !!readJson(sh.file("account-picture.json"));
    const st = stateOf(sh);
    seatState(sh.file("licence-service.json"), Object.assign(st, { by: "signin", checked: 1, tried: 1 }));
    standIn(GG, { claims: { name: NAME }, check: { ok: true, proof: "due" }, renew: { ok: true } });
    try { await sh.ask("studio:licence-check"); } catch { /* what the check takes after is not this leg's */ }
    await sh.mod.pictureShared();
    const renewal = sentPictures.length === 1 && !!readJson(sh.file("account-picture.json"));
    await signed({ name: NAME });
    const off = sentPictures.length === 2 && lastSent().picture === "" && verified(lastSent()) && readJson(sh.file("account-picture.json")) === null;
    const parts = { had, silent, renewal, off };
    return { ok: Object.values(parts).every(Boolean), said: Object.entries(parts).map(([k, v]) => k + "=" + v).join(" ") };
  } finally { sh.done(); }
});

/* ---- ap19, a picture another program holds ---------------------------------------------------------------------------------- */
await leg("ap19", "a picture's delete refused: the sign-out goes on, the key's end asked and the work set aside, and the next start removes what stayed", async () => {
  const sh = await shellOn({ root: SHELL });
  const real = fs.rmSync;
  try {
    await sh.mod.makeKey();
    await signedWith(sh, { status: 200, body: PNG });
    const st = stateOf(sh), at = path.join(sh.file("people-pictures"), st.signinPerson, "org", "a".repeat(64) + "-" + "b".repeat(64) + ".jpg");
    fs.mkdirSync(path.dirname(at), { recursive: true });
    fs.writeFileSync(at, "held");
    seatState(sh.file("licence-service.json"), Object.assign(st, { by: "signin", signinOwner: true }));
    /* A state file another program holds says nothing of who is signed in: a sweep then takes nothing. */
    const read = fs.readFileSync;
    fs.readFileSync = (p, ...a) => { if (/licence-service\.json$/.test(String(p))) throw Object.assign(new Error("EBUSY: held"), { code: "EBUSY" }); return read(p, ...a); };
    try { sh.mod.pictureSweep(); } finally { fs.readFileSync = read; }
    const unread = fs.existsSync(at) && fs.existsSync(sh.file("account-picture.json"));
    const refused = [];
    fs.rmSync = (p, o) => { if (/\.jpg$|account-picture\.json$/.test(String(p))) { refused.push(String(p)); throw Object.assign(new Error("EPERM: held"), { code: "EPERM" }); } return real(p, o); };
    asked.length = 0;
    let threw = "";
    try { await sh.ask("studio:licence-signout"); } catch (e) { threw = String(e.message); }
    const ended = asked.some((x) => /\/keys\/end$/.test(x.url)), aside = fs.existsSync(sh.file(".work-pending")), out = !stateOf(sh).by;
    const stayed = fs.existsSync(at) && refused.length >= 2;
    fs.rmSync = real;
    sh.mod.pictureSweep();
    const swept = !fs.existsSync(at) && !fs.existsSync(sh.file("account-picture.json"));
    const parts = { unread, went: threw === "", ended, aside, out, stayed, swept };
    return { ok: Object.values(parts).every(Boolean), said: Object.entries(parts).map(([k, v]) => k + "=" + v).join(" ") + " " + threw };
  } finally { fs.rmSync = real; sh.done(); }
});

/* ---- ap20, another account's picture at the switch --------------------------------------------------------------------------- */
await leg("ap20", "another account signing in has its picture sent under its own key, whatever the work waits for", async () => {
  const sh = await shellOn({ root: SHELL });
  try {
    await sh.mod.makeKey();
    sentPictures.length = 0;
    await signedWith(sh, { status: 200, body: PNG });
    const a = lastSent();
    const setNonce = standIn(MS, Object.assign({ scope: "openid profile email offline_access User.Read", claims: { name: "Bea Harbourlamp", sub: "another-person" }, graph: { status: 200, body: png("second") } }, ADMIN));
    const b = await pressSignIn(sh, "microsoft", setNonce, (q) => ok(q.get("state")));
    await new Promise((r) => setTimeout(r, 200));
    const last = lastSent();
    const parts = { switched: !!b.said && b.said.restarts === true, sent: sentPictures.length === 2 && last.picture !== a.picture && !!last.picture, own: last.key !== a.key && verified(last) };
    return { ok: Object.values(parts).every(Boolean), said: Object.entries(parts).map(([k, v]) => k + "=" + v).join(" ") };
  } finally { sh.done(); }
});

await leg("ap17", "a list's pictures are fetched by pseudonym, checked, kept in the profile under the account, and go with the person, the list and the sign-out", async () => {
  const sh = await shellOn({ root: SHELL });
  try {
    await sh.mod.makeKey();
    const A = "a".repeat(64), B = "b".repeat(64), one = jpeg(), two = jpeg({ tail: 9 });
    const person = (p, name, pic) => Object.assign({ person: p, name, address: null, seat: "held", proved: "2026-11-16", teams: [] }, pic ? { picture: sha(pic) } : {});
    let people = [person(A, "Ada Lamp", one), person(B, "Bo Lamp")], served = { [A]: one }, refused = false;
    const net = { list: () => { listsAsked++; return { ok: true, people: [{ person: A, signedIn: "2026-11-16", name: "Ada Lamp", picture: sha(one) }] }; },
      people: () => (refused ? { ok: false, reason: "refused" } : { ok: true, people }),
      pictures: async (body) => { if (during) { const then = during; during = null; await then(); } return { ok: true, pictures: body.people.filter((p) => served[p]).map((p) => ({ person: p, hash: sha(people.find((x) => x.person === p) && served[p]), picture: served[p].toString("base64") })) }; } };
    let during = null, listsAsked = 0;
    askedPictures.length = 0;
    await signedWith(sh, { status: 404, body: "" }, { net });
    const root = sh.file("people-pictures"), account = stateOf(sh).signinPerson;
    const files = () => (fs.existsSync(path.join(root, account, "org")) ? fs.readdirSync(path.join(root, account, "org")) : []);
    const stale = path.join(root, "f".repeat(32), "org");
    fs.mkdirSync(stale, { recursive: true });
    /* The Administration page is an owner's or a co-administrator's; the stand-in can seat neither, so the seat is written as one. */
    seatState(sh.file("licence-service.json"), Object.assign(stateOf(sh), { by: "signin", signinOwner: true }));
    const listed = await sh.ask("studio:licence-people");
    const carried = listed.people && listed.people[0].picture === sha(one) && !("picture" in listed.people[1]) && !fs.existsSync(path.dirname(stale));
    const got = await sh.ask("studio:people-pictures", "org");
    const fetched = JSON.stringify(got.pictures) === JSON.stringify({ [A]: "data:image/jpeg;base64," + one.toString("base64") })
      && askedPictures.length === 1 && askedPictures[0].view === "org" && askedPictures[0].people.join() === A && files().join() === A + "-" + sha(one) + ".jpg";
    const kept = await sh.ask("studio:people-pictures", "org");
    const cached = askedPictures.length === 1 && Object.keys(kept.pictures).join() === A;
    let reads = 0;
    const read = fs.readFileSync;
    fs.readFileSync = (p, ...a) => { if (/\.jpg$/.test(String(p))) reads++; return read(p, ...a); };
    let same = null;
    try { same = await sh.ask("studio:people-pictures", "org", got.digest); } finally { fs.readFileSync = read; }
    const once = !!same && same.same === true && same.pictures === undefined && reads === 1;
    /* Each view of its own list: the leaders' one is read for the asking where nothing has read it, once, and its picture fetched for that view. */
    const listsBefore = listsAsked, other = await sh.ask("studio:people-pictures", "team"), asked = listsAsked - listsBefore;
    await sh.ask("studio:people-pictures", "team");
    const apart = Object.keys(other.pictures).join() === A && asked === 1 && listsAsked - listsBefore === 1 && askedPictures.length === 2 && askedPictures[1].view === "team";
    people = [person(A, "Ada Lamp", two)]; served = { [A]: Buffer.from(PNG) };
    await sh.ask("studio:licence-people");
    const changed = files().length === 0;
    const bad = await sh.ask("studio:people-pictures", "org");
    const judged = JSON.stringify(bad.pictures) === "{}" && files().length === 0;
    served = { [A]: two };
    during = () => sh.ask("studio:licence-people");
    const late = await sh.ask("studio:people-pictures", "org");
    const superseded = late.pictures === null;
    await sh.ask("studio:people-pictures", "org");
    const renewed = files().join() === A + "-" + sha(two) + ".jpg";
    people = [person(B, "Bo Lamp")];
    await sh.ask("studio:licence-people");
    const left = files().length === 0 && JSON.stringify((await sh.ask("studio:people-pictures", "org")).pictures) === "{}";
    people = [person(A, "Ada Lamp", two)];
    await sh.ask("studio:licence-people");
    await sh.ask("studio:people-pictures", "org");
    refused = true;
    await sh.ask("studio:licence-people");
    const barred = files().length === 0;
    refused = false;
    await sh.ask("studio:licence-people");
    await sh.ask("studio:people-pictures", "org");
    const there = files().length === 1;
    /* An account that no longer administers keeps none of the organisation's pictures. */
    seatState(sh.file("licence-service.json"), Object.assign(stateOf(sh), { signinOwner: false, signinAdministers: [] }));
    const unheldState = stateOf(sh);
    delete unheldState.adminCard;
    seatState(sh.file("licence-service.json"), unheldState);
    const no = await sh.ask("studio:licence-people");
    const unheld = no.reason === "refused" && files().length === 0;
    seatState(sh.file("licence-service.json"), Object.assign(stateOf(sh), { signinOwner: true }));
    await sh.ask("studio:licence-signout");
    const out = !fs.existsSync(root) && JSON.stringify((await sh.ask("studio:people-pictures", "org")).pictures || {}) === "{}";
    const lead = await C.listPeople(async () => ({ status: 200, bytes: Buffer.from(JSON.stringify({ ok: true, people: [{ person: A, signedIn: "2026-11-16", name: "Ada Lamp", picture: sha(one) }],
      asks: [{ ask: "0".repeat(32), person: B, name: "Bo Lamp", picture: sha(two) }] })) }), open, NOW);
    const rows = lead.ok === true && lead.people[0].picture === sha(one) && lead.asks[0].picture === sha(two);
    const parts = { carried, fetched, cached, once, apart, changed, judged, superseded, renewed, left, barred, there, unheld, out, rows };
    return { ok: Object.values(parts).every(Boolean), said: Object.entries(parts).map(([k, v]) => k + "=" + v).join(" ") };
  } finally { sh.done(); }
});

await leg("ap12", "the button, the panel and Account draw the picture, else the initial, else the person mark; the card is headed by the full name over Signed in with; no provider's mark; Polish too", async () => {
  const PIC = "data:image/png;base64," + PNG.toString("base64");
  const withPic = await pageWith(Object.assign({}, HELD, { accountName: NAME, picture: PIC }));
  const named = await pageWith(Object.assign({}, HELD, { accountName: NAME, picture: "" }));
  const bare = await pageWith(Object.assign({}, HELD));
  const pl = await pageWith(Object.assign({}, HELD, { accountName: NAME, picture: PIC }), "pl");
  const badPic = await pageWith(Object.assign({}, HELD, { accountName: NAME, picture: "https://evil.test/p.png" }));
  const img = '<img src="' + PIC + '" alt="">';
  const head = (h) => { const m = /<div class="si-id"[^>]*>[\s\S]*?<b[^>]*>([^<]*)<\/b>(?:<span[^>]*>[^<]*<\/span>)?(?:<small[^>]*>([^<]*)<\/small>)?/.exec(h); return m ? [m[1], m[2] || ""] : null; };
  const avOf = (h) => { const m = /<span class="si-av[^"]*"[^>]*>([\s\S]*?)<\/span>/.exec(h); return m ? m[0] : ""; };
  const logo = (h) => /#f25022|#4285F4|sgn-lg|class="lg/.test(h);
  const parts = {
    buttonPic: /class="si-av s pic"/.test(withPic.button) && withPic.button.includes(img),
    panelPic: withPic.panel.includes(img) && /class="si-av pic"/.test(avOf(withPic.panel)),
    cardPic: avOf(withPic.card.slice(withPic.card.indexOf('data-signin-account'))).includes(img),
    buttonInitial: /<span class="si-av s" aria-hidden="true">A<\/span>/.test(named.button),
    cardInitial: />A<\/span>/.test(avOf(named.card.slice(named.card.indexOf('data-signin-account')))) && />A<\/span>/.test(avOf(named.panel)),
    bareMark: /<span class="si-av s"[^>]*><svg/.test(bare.button) && /<svg/.test(avOf(bare.panel)),
    headName: JSON.stringify(head(named.panel)) === JSON.stringify([NAME, "Signed in with Microsoft"])
      && JSON.stringify(head(named.card.slice(named.card.indexOf('data-signin-account') - 80))) === JSON.stringify([NAME, "Signed in with Microsoft"]),
    headBare: JSON.stringify(head(bare.panel)) === JSON.stringify(["Signed in with Microsoft", ""]),
    noLogo: ![withPic.button, withPic.panel, avOf(withPic.card), named.button].some(logo),
    polish: pl.button.includes(img) && head(pl.panel) && head(pl.panel)[0] === NAME && head(pl.panel)[1] !== "" && head(pl.panel)[1] !== "Signed in with Microsoft",
    badPic: !badPic.button.includes("evil.test") && />A<\/span>/.test(badPic.button),
    css: /\.si-av\.pic img\{width:100%;height:100%;border-radius:50%;object-fit:cover;display:block\}/.test(CSS) && /\.si-av\.s\{width:22px;height:22px\}/.test(CSS) };
  return { ok: Object.values(parts).every(Boolean), said: Object.entries(parts).map(([k, v]) => k + "=" + v).join(" ") + " pl:" + JSON.stringify(head(pl.panel)) };
});

/* ---- ap13, the sized address not answering ------------------------------------------------------------------------------- */
await leg("ap13", "Graph's sized photo address answering 404 or a refusal asks the unsized one once, with the token alone and the cap; only its 404 is no photo; a 429 or 5xx leaves what is kept; never a third request", async () => {
  const MAX = wire.PICTURE_MAX, CH = 16384;
  const HEAD = JSON.stringify({ authorization: "Bearer " + PIC_TOKEN });
  const run = async (o) => {
    standIn(MS, o);
    asked.length = 0;
    pulled = 0;
    const got = await C.pictureFetch({ picture: wire.identityPicture }, "microsoft", PIC_TOKEN);
    return { got, urls: asked.map((x) => x.url), heads: asked.map((x) => JSON.stringify(x.init.headers)), pulled };
  };
  const status = (n) => ({ status: n, body: "{}" });
  const image = (r, bytes) => !!r.got && /^data:image\//.test(r.got.url) && Buffer.from(r.got.url.split(",")[1], "base64").equals(bytes) && r.got.source === "graph";
  const twice = (r) => JSON.stringify(r.urls) === JSON.stringify([GRAPH, GRAPH_PLAIN]) && r.heads.every((h) => h === HEAD);
  const once = (r) => JSON.stringify(r.urls) === JSON.stringify([GRAPH]);
  const after404 = await run({ graph: status(404), plain: { status: 200, body: JPEG } });
  const refused = {};
  for (const code of [400, 403, 501]) refused[code] = await run({ graph: status(code), plain: { status: 200, body: JPEG } });
  const sized = await run({ graph: { status: 200, body: PNG }, plain: { status: 200, body: JPEG } });
  const bothNone = await run({ graph: status(404), plain: status(404) });
  const transientSized = {};
  for (const code of [429, 500, 503]) transientSized[code] = await run({ graph: status(code), plain: { status: 200, body: JPEG } });
  const transientPlain = {};
  for (const code of [429, 500, 503]) transientPlain[code] = await run({ graph: status(404), plain: status(code) });
  const refusedBoth = await run({ graph: status(403), plain: status(403) });
  const big = Buffer.concat([JPEG, Buffer.alloc(MAX * 4 - JPEG.length, 7)]);
  const cap = await run({ graph: { status: 404, body: "" }, plain: { status: 200, body: big, chunk: CH } });
  const atCap = await run({ graph: status(404), plain: { status: 200, body: Buffer.concat([JPEG, Buffer.alloc(MAX - JPEG.length, 7)]), chunk: CH } });
  standIn(MS, {});
  asked.length = 0;
  const door = await wire.identityPicture("microsoft", PIC_TOKEN, true);
  const doorAt = asked.map((x) => [x.url, JSON.stringify(x.init.headers), x.init.method, x.init.redirect, x.init.cache, x.init.credentials]);
  const parts = {
    after404: twice(after404) && image(after404, JPEG),
    refused: [400, 403, 501].every((c) => twice(refused[c]) && image(refused[c], JPEG)),
    sized200: once(sized) && image(sized, PNG),
    bothNone: twice(bothNone) && !!bothNone.got && bothNone.got.none === true,
    transientSized: [429, 500, 503].every((c) => once(transientSized[c]) && transientSized[c].got === null),
    transientPlain: [429, 500, 503].every((c) => twice(transientPlain[c]) && transientPlain[c].got === null),
    refusedBoth: twice(refusedBoth) && refusedBoth.got === null,
    cap: twice(cap) && cap.got === null && cap.pulled <= MAX + 2 * CH && cap.pulled < big.length && !!atCap.got,
    door: door.status === 404 && doorAt.length === 1 && doorAt[0][0] === GRAPH_PLAIN && doorAt[0][1] === HEAD && doorAt[0][2] === "GET" && doorAt[0][3] === "error"
      && doorAt[0][4] === "no-store" && doorAt[0][5] === "omit",
  };
  return { ok: Object.values(parts).every(Boolean), said: Object.entries(parts).map(([k, v]) => k + "=" + v).join(" ") };
});

/* ---- planted faults, each in a scratch copy ------------------------------------------------------------------------ */
if (!ONLY) {
  copyPlants({ root: ROOT, self: SELF, label: "account-picture", onlyVar: "ACCOUNT_PICTURE_ONLY", timeout: 240000,
    check: (okv, line) => check("plants", okv, line), skip, plants: [
      { mark: "st-picture-host", leg: "ap1", rel: "src/wire.cjs", line: "const PICTURE_GOOGLE = /^https:\\/\\/[a-z0-9.-]+\\/[A-Za-z0-9._~\\/=?#-]{1,1024}$/;" },
      { mark: "st-picture-cap", leg: "ap2", rel: "src/wire.cjs", line: '  return bounded("the picture\'s service", "GET", google ? String(given) : plain === true ? PICTURE_GRAPH_PLAIN : PICTURE_GRAPH, google ? {} : { authorization: "Bearer " + String(given) }, null, 0, 0);' },
      { mark: "st-onward-send", leg: "ap3", rel: "src/wire.cjs", line: "      void onwardTo;" },
      { mark: "st-onward-once", leg: "ap3", rel: "src/wire.cjs", line: "        if (!taken || landed) return null;" },
      { mark: "st-picture-scope", leg: "ap4", rel: "src/licence-client.mjs", line: '  const withPicture = picture === true ? " " + PICTURE_SCOPE : "";' },
      { mark: "st-picture-off-asked", leg: "ap4", rel: "src/licence-client.mjs", line: '  const askPicture = provider.id === "microsoft" && !extra;' },
      { mark: "st-picture-retry", leg: "ap5", rel: "src/licence-client.mjs", line: "    if (false) {" },
      { mark: "st-picture-retry-once", leg: "ap5", rel: "src/licence-client.mjs", line: "  void PICTURE_SCOPE;" },
      { mark: "st-picture-token", leg: "ap6", rel: "src/licence-client.mjs", line: "      const account = accountOf(got.idToken), token = askPicture && !dropped ? String(JSON.parse(Buffer.from(res.bytes).toString()).access_token || \"\") : \"\";" },
      { mark: "st-picture-none", leg: "ap6", rel: "src/licence-client.mjs", line: "  void res.status;" },
      { mark: "st-picture-type", leg: "ap6", rel: "src/licence-client.mjs", line: '  const type = bytes ? "png" : "";' },
      { mark: "st-account-name", leg: "ap8", rel: "src/licence-client.mjs", line: "  const name = plain(c.name).slice(0, NAME_MAX);" },
      { mark: "st-renew-account", leg: "ap8", rel: "src/licence-client.mjs", line: "  void accountOf;" },
      { mark: "st-account-kept-admin", leg: "ap9", rel: "shell/main.js", line: "    writeServiceState(next);" },
      { mark: "st-account-kept-lead", leg: "ap9", rel: "shell/main.js", line: "    void keep;" },
      { mark: "st-account-name-handed", leg: "ap9", rel: "shell/main.js", line: '    accountName: "",' },
      { mark: "st-picture-signin", leg: "ap9", rel: "shell/main.js", line: "    if (false) {" },
      { mark: "st-picture-signout", leg: "ap9", rel: "shell/main.js", line: "  void pictureKeep;" },
      { mark: "st-picture-forget", leg: "ap9", rel: "shell/main.js", line: "  if (!kept) return;" },
      { mark: "st-picture-off-keep", leg: "ap10", rel: "shell/main.js", line: "    void r.pictureDropped;" },
      { mark: "st-picture-off-read", leg: "ap10", rel: "shell/main.js", line: "  io.pictureOff = Number.isSafeInteger(st0.pictureOff) && st0.pictureOff > 0;" },
      { mark: "st-picture-who", leg: "ap11", rel: "shell/main.js", line: '  return k && (s.by === "signin" || s.by === "admin") ? k.url : "";' },
      { mark: "st-picture-new-only", leg: "ap11", rel: "shell/main.js", line: "  void k;" },
      { mark: "st-picture-renew", leg: "ap11", rel: "shell/main.js", line: "  void after.account;" },
      { mark: "st-av-picture", leg: "ap12", rel: "ui/app.js", line: '    const pic = "";' },
      { mark: "st-av-initial", leg: "ap12", rel: "ui/app.js", line: "    return '<span class=\"' + c + '\" aria-hidden=\"true\">' + I(\"user\") + \"</span>\";" },
      { mark: "st-account-name-card", leg: "ap12", rel: "ui/app.js", line: "  const acctWho = (said) => [said, \"\"];" },
      { mark: "st-picture-fallback", leg: "ap13", rel: "src/licence-client.mjs", line: "    void res;" }, /* the unsized address never asked */
      { mark: "st-picture-fallback", leg: "ap13", rel: "src/licence-client.mjs", line: "    if (res && provider === \"microsoft\" && res.status !== 200 && (res.status < 500 || res.status === 501)) res = await io.picture(provider, given, true);" }, /* a 429 asks the unsized address */
      { mark: "st-picture-fallback", leg: "ap13", rel: "src/licence-client.mjs", line: "    if (res && provider === \"microsoft\" && res.status !== 200 && res.status !== 429) res = await io.picture(provider, given, true);" }, /* a 5xx asks the unsized address */
      { mark: "st-picture-fallback", leg: "ap13", rel: "src/licence-client.mjs", line: "    if (res && provider === \"microsoft\" && res.status !== 200 && res.status !== 429 && res.status < 500) res = await io.picture(provider, given, true);" }, /* a 501 read as transient */
      { mark: "st-picture-fallback", leg: "ap13", rel: "src/licence-client.mjs", line: "    if (res && provider === \"microsoft\" && res.status !== 429 && (res.status < 500 || res.status === 501)) res = await io.picture(provider, given, true);" }, /* a sized 200 asks the unsized address as well */
      { mark: "st-picture-fallback", leg: "ap13", rel: "src/licence-client.mjs", line: "    if (res && provider === \"microsoft\" && res.status !== 200 && res.status !== 429 && (res.status < 500 || res.status === 501)) res = await io.picture(provider, given, true); if (res && res.status === 404) res = await io.picture(provider, given, true);" }, /* a third request after the unsized 404 */
      { mark: "st-picture-plain", leg: "ap13", rel: "src/wire.cjs", line: '  return bounded("the picture\'s service", "GET", google ? String(given) : PICTURE_GRAPH, google ? {} : { authorization: "Bearer " + String(given) }, null, 0, PICTURE_MAX);' },
      { mark: "st-picture-retry-any", leg: "ap14", rel: "src/licence-client.mjs", line: "  return sameText(q.get(\"state\") || \"\", pending.state) && (q.get(\"error\") === \"consent_required\" || (q.get(\"error\") === \"invalid_scope\" && /User\\.Read/.test(String(q.get(\"error_description\") || \"\"))) || CONSENT_CODES.test(String(q.get(\"error_description\") || \"\")));" }, /* only the named consent codes asked again, the consent page declined and an unnamed code not */
      { mark: "st-picture-retry-any", leg: "ap14", rel: "src/licence-client.mjs", line: "  return sameText(q.get(\"state\") || \"\", pending.state) && !!q.get(\"error\");" }, /* the person's own plain cancel asked again, so the browser opens at them a second time */
      { mark: "st-picture-retry-any", leg: "ap14", rel: "src/licence-client.mjs", line: "  return sameText(q.get(\"state\") || \"\", pending.state) && !!q.get(\"error\") && !DECLINED_CODE.test(String(q.get(\"error_description\") || \"\"));" }, /* the consent page declined not asked again */
      { mark: "st-picture-retry-any", leg: "ap14", rel: "src/licence-client.mjs", line: "  return sameText(q.get(\"state\") || \"\", pending.state) && !!q.get(\"error\") && !(q.get(\"error\") === \"access_denied\" && !DECLINED_CODE.test(String(q.get(\"error_description\") || \"\")));" }, /* an administrator's pending approval read as the person's cancel */
      { mark: "st-picture-retry-any", leg: "ap14", rel: "src/licence-client.mjs", line: "  return false;" }, /* no refusal asked again */
      { mark: "st-picture-managed", leg: "ap4", rel: "src/licence-client.mjs", line: "  const askPicture = provider.id === \"microsoft\" && !extra && io.pictureOff !== true;" }, /* a Managed-policy computer with no service id asks User.Read */
      { mark: "st-av-button", leg: "ap12", rel: "ui/app.js", line: '      if (shown) bandBtn(btn, I("user"), T("Account"));' },
    ] });
}

dropScratch(SCRATCH, "account-picture");
console.log("#counts checks=" + asserted + " failed=" + failed + " expected=" + (ONLY ? 1 : EXPECTED));
if (!ONLY && asserted !== EXPECTED) { console.log("SUITE DID NOT COMPLETE: " + asserted + " of " + EXPECTED + " checks ran"); failed++; }
console.log("account-picture: " + asserted + " assertion(s), " + failed + " failure(s)");
process.exit(Math.min(failed, 63));
