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
 *        initial and no picture, the refusal handed back to be remembered; the person's own decline is not asked again, and a request that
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
 *   ap12 the page: the band's button, its panel and Settings' Account draw the picture where there is one, else the initial of the full
 *        name, else the person mark; the card is headed by the full name with "Signed in with ..." under it, or by that line alone; no
 *        provider's mark; Polish the same
 *
 * PLANTED FAULTS, each in a scratch copy (tests/plant-copy.mjs), turn their leg red; the table is at the foot. ETIUDA_PLANTS=off skips
 * that phase and counts each plant as skipped. ACCOUNT_PICTURE_ONLY=<leg> reports that leg alone.
 */
import "./reg-stand-on.mjs";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import crypto from "node:crypto";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import { clearScratch, dropScratch } from "./scratch.mjs";
import { seatEnv } from "./seated.mjs";
import { copyPlants } from "./plant-copy.mjs";
import { loadPage } from "./page-stand-in.mjs";

const SELF = fileURLToPath(import.meta.url);
const ROOT = path.resolve(path.dirname(SELF), "..");
const SCRATCH = path.join(ROOT, "scratch", "account-picture");
const ONLY = process.env.ACCOUNT_PICTURE_ONLY || "";
const EXPECTED = 12 + 28 + 1;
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
  answer = (url, init) => {
    if (url === provider.token) {
      const form = new URLSearchParams(Buffer.from(init.body).toString("utf8"));
      const claims = Object.assign({ iss: provider.id === "microsoft" ? "https://login.microsoftonline.com/" + TID + "/v2.0" : "https://accounts.google.com",
        aud: provider.clientId, sub: "harbour-lamp-person", tid: TID, exp: Math.floor(Date.now() / 1000) + 3600, iat: Math.floor(Date.now() / 1000) }, o.claims || {});
      if (form.get("grant_type") === "authorization_code") claims.nonce = nonce;
      const body = { token_type: "Bearer", id_token: jwt(claims), refresh_token: RAW_REFRESH, access_token: PIC_TOKEN };
      if (o.scope !== undefined) body.scope = o.scope;
      return { status: 200, body: JSON.stringify(body) };
    }
    if (url === GRAPH) return o.graph || { status: 200, body: PNG };
    if (/^https:\/\/lh3\.googleusercontent\.com\//.test(url)) return o.google || { status: 200, body: JPEG };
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
  const parts = { ms: msWith === "openid profile email offline_access User.Read", managed: msManaged === "openid profile email offline_access api://55556666-cccc-7777-dddd-8888eeee9999/Licence.Use",
    google: ggWith === "openid email profile", plain: msWithout === "openid profile email offline_access",
    flow: JSON.stringify(flows.first) === JSON.stringify(["openid profile email offline_access User.Read"]),
    remembered: JSON.stringify(flows.remembered) === JSON.stringify(["openid profile email offline_access"]) };
  return { ok: Object.values(parts).every(Boolean), said: Object.entries(parts).map(([k, v]) => k + "=" + v).join(" ") + " " + JSON.stringify(flows) };
});

/* ---- ap5, the refusal of User.Read --------------------------------------------------------------------------------------- */
await leg("ap5", "Microsoft refusing User.Read sends the window on without it and seats the person with the initial; a decline is not asked again, nor a request without it", async () => {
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
    declined: JSON.stringify(runs.declined.pages) === JSON.stringify([two[0]]) && runs.declined.reason === "signin-cancelled" && !runs.declined.dropped,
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
    const setNonce = standIn(GG, { service: { ok: true }, claims: picture ? { picture, name: NAME } : { name: NAME } });
    asked.length = 0;
    const b = browser(setNonce, (q) => ok(q.get("state")));
    const r = await C.signInFlow(ioOf(b), GG, open, () => Date.now());
    const scopes = b.pages.map(scopeOf);
    asked.length = 0;
    const got = typeof r.picture === "function" ? await r.picture() : "no-picture-asked";
    return { got, scopes, asks: asked.map((x) => x.url + " " + JSON.stringify(x.init.headers)) };
  };
  const named = await run(GPIC), elsewhere = await run("https://evil.test/a/picture.jpg"), none = await run("");
  const parts = {
    named: !!named.got && /^data:image\/jpeg;base64,/.test(named.got.url) && named.got.source === GPIC && JSON.stringify(named.asks) === JSON.stringify([GPIC + " {}"])
      && JSON.stringify(named.scopes) === JSON.stringify(["openid email profile"]),
    elsewhere: elsewhere.got === null && elsewhere.asks.length === 0, none: none.got === "no-picture-asked" && none.asks.length === 0 };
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
  standIn(GG, { renew: { ok: true }, claims: { name: "Ada Nowak", picture: GPIC2 } });
  const st = { by: "signin", provider: "google", lead: open.public, refreshSealed: C.sealRefresh(vaultOn, RAW_REFRESH) };
  const io = { tokenAsk: wire.identityRequest, ask: wire.licenceRequest, seal: (t) => C.sealRefresh(vaultOn, t), unseal: (s) => vaultOn.open(Buffer.from(String(s), "base64")) };
  const after = await C.afterCheck(io, GG, { ok: true, proof: "due" }, st, open, () => Date.now());
  const parts = { full: full.name === NAME && full.picture === GPIC && /^[0-9a-f]{32}$/.test(full.person), parted: parted.name === "Ada Nowak" && parted.person === full.person,
    bare: bare.name === "" && bare.person !== full.person,
    flow: !!r.account && r.account.name === NAME && /^[0-9a-f]{32}$/.test(r.account.person) && !JSON.stringify(r.account).includes(EMAIL),
    service: JSON.stringify(Object.keys(body).sort()) === JSON.stringify(["idToken", "lead", "provider", "seed", "sig", "t"]),
    renewal: after.state.signinName === "Ada Nowak" && /^[0-9a-f]{32}$/.test(after.state.signinPerson) && !!after.account && after.account.picture === GPIC2 };
  return { ok: Object.values(parts).every(Boolean), said: Object.entries(parts).map(([k, v]) => k + "=" + v).join(" ") };
});

/* ---- the shell ---------------------------------------------------------------------------------------------------------- */
let shells = 0;
async function shellOn(o = {}) {
  const ud = path.join(SCRATCH, "profile-" + (++shells));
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
    screen: { getAllDisplays: () => [display], getPrimaryDisplay: () => display, on() {}, removeListener() {} }, session: { defaultSession: {} },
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
  try { delete require.cache[main]; mod = require(main); } finally { Module._load = load; }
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
const ADMIN = { service: { ok: false, reason: "no-role", admin: true }, admin: { ok: true, admin: true, org: "Harbour Lamps", seats: { lead: { held: 1, of: 5 }, desk: { held: 2, of: 20 } } } };
const readJson = (at) => { try { return JSON.parse(fs.readFileSync(at, "utf8")); } catch { return null; } };
let SHELL = null;
{
  try { SHELL = treeWithIds("tree"); } catch (e) { SHELL = null; }
}

await leg("ap9", "a sign-in keeps the account's name and hash, fetches its picture once after the landing and keeps it, answers the page with both; a sign-out forgets all three", async () => {
  const sh = await shellOn({ root: SHELL });
  try {
    await sh.ask("studio:key-make");
    const setNonce = standIn(MS, Object.assign({ scope: "openid profile email offline_access User.Read", claims: { name: NAME, email: EMAIL } }, ADMIN));
    asked.length = 0;
    const { said, pages } = await pressSignIn(sh, "microsoft", setNonce, (q) => ok(q.get("state")));
    const graph = asked.filter((x) => x.url === GRAPH).length;
    const st = readJson(sh.file("licence-service.json")) || {}, pic = readJson(sh.file("account-picture.json"));
    const now = await sh.ask("studio:licence");
    const out = await sh.ask("studio:licence-signout");
    const stOut = readJson(sh.file("licence-service.json")) || {};
    /* A lead's sign-in keeps the account the same way, through the same accountKept the administrator's does (ap8 drives it); the stand-in
       service cannot seat a lead without a licence the root signed, so that branch is held by its text: in licenceAct, after keepWho. */
    const mainText = fs.readFileSync(path.join(ROOT, "shell", "main.js"), "utf8");
    const actAt = mainText.indexOf("async function licenceAct("), actEnd = mainText.indexOf("\n}\n", actAt), act = actAt < 0 ? "" : mainText.slice(actAt, actEnd);
    const leadKept = /Object\.assign\(next, C\.keepWho\(\{\}, a\)\);[\s\S]{0,300}if \(keep && keep\.account\) Object\.assign\(next, C\.accountKept\(\{\}, keep\.account\)\);/.test(act)
      && /delete next\.signinName;\s*delete next\.signinPerson;\s*delete next\.signinNoLicence;\s*if \(way === "signin"\) \{/.test(act);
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
    await sh.ask("studio:key-make");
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
    fs.writeFileSync(sh.file("licence-service.json"), JSON.stringify(stale));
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
    await sh.ask("studio:key-make");
    /* Signed in first (the administrator's path), so the state holds this key and a sealed refresh token. */
    let setNonce = standIn(MS, Object.assign({ scope: "openid profile email offline_access User.Read", claims: { name: NAME } }, ADMIN));
    await pressSignIn(sh, "microsoft", setNonce, (q) => ok(q.get("state")));
    const st = readJson(sh.file("licence-service.json")) || {};
    const mine = (await sh.ask("studio:licence")).picture;
    fs.writeFileSync(sh.file("licence-service.json"), JSON.stringify(Object.assign({}, st, { signinPerson: "0".repeat(32) })));
    const other = (await sh.ask("studio:licence")).picture;
    /* As a lead signed in with Google, its proof due: the renewal's token names the address kept, then another. */
    const google = Object.assign({}, st, { by: "signin", provider: "google", checked: 1, tried: 1 });
    delete google.adminCard;
    fs.writeFileSync(sh.file("licence-service.json"), JSON.stringify(google));
    const gPerson = C.accountOf(jwt({ iss: "https://accounts.google.com", sub: "harbour-lamp-person" })).person;
    fs.writeFileSync(sh.file("licence-service.json"), JSON.stringify(Object.assign({}, google, { signinPerson: gPerson })));
    fs.writeFileSync(sh.file("account-picture.json"), JSON.stringify({ format: 1, person: gPerson, provider: "google", source: GPIC, url: "data:image/png;base64," + PNG.toString("base64") }) + "\n");
    const renewWith = async (picture) => {
      standIn(GG, { claims: { name: NAME, picture }, check: { ok: true, proof: "due" }, renew: { ok: true } });
      asked.length = 0;
      try { await sh.ask("studio:licence-check"); } catch { /* what the check takes after is not this leg's */ }
      fs.writeFileSync(sh.file("licence-service.json"), JSON.stringify(Object.assign({}, readJson(sh.file("licence-service.json")), { checked: 1, tried: 1 })));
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

/* ---- ap12, the page ------------------------------------------------------------------------------------------------------ */
const APP = fs.readFileSync(path.join(ROOT, "ui", "app.js"), "utf8");
const CSS = fs.readFileSync(path.join(ROOT, "ui", "index.html"), "utf8");
const HELD = { licence: { status: "active", org: "Kappa Tools", seats: 2, trial: null, unusable: null }, grant: null, by: "signin", checked: "2026-11-28",
  checkedAt: Date.now() - 60000, unanswered: false, keyChanged: false, hasKey: true, signing: { keyId: "", problem: null }, signIn: ["microsoft", "google"],
  provider: "microsoft", signinAsk: false, signinOwner: false };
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

/* ---- planted faults, each in a scratch copy ------------------------------------------------------------------------ */
if (!ONLY) {
  copyPlants({ root: ROOT, self: SELF, label: "account-picture", onlyVar: "ACCOUNT_PICTURE_ONLY", timeout: 240000,
    check: (okv, line) => check("plants", okv, line), skip, plants: [
      { mark: "st-picture-host", leg: "ap1", rel: "src/wire.cjs", line: "const PICTURE_GOOGLE = /^https:\\/\\/[a-z0-9.-]+\\/[A-Za-z0-9._~\\/=?#-]{1,1024}$/;" },
      { mark: "st-picture-cap", leg: "ap2", rel: "src/wire.cjs", line: '  return bounded("the picture\'s service", "GET", google ? String(given) : PICTURE_GRAPH, google ? {} : { authorization: "Bearer " + String(given) }, null, 0, 0);' },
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
      { mark: "st-av-button", leg: "ap12", rel: "ui/app.js", line: '      if (shown) bandBtn(btn, I("user"), T("Account"));' },
    ] });
}

dropScratch(SCRATCH, "account-picture");
console.log("#counts checks=" + asserted + " failed=" + failed + " expected=" + (ONLY ? 1 : EXPECTED));
if (!ONLY && asserted !== EXPECTED) { console.log("SUITE DID NOT COMPLETE: " + asserted + " of " + EXPECTED + " checks ran"); failed++; }
console.log("account-picture: " + asserted + " assertion(s), " + failed + " failure(s)");
process.exit(Math.min(failed, 63));
