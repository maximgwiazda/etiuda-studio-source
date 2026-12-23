/* SEATS, LEADS AND CAPACITY: FIVE CLAIMED FAULTS, EACH ASSERTED AS ITS CORRECT BEHAVIOUR.
 *
 *     ETIUDA_PLANTS=off node tests/licence-seat-faults.mjs
 *
 * service/licence/core.mjs runs over the pinned engine's forms (worker.mjs RULES) against the stand-in D1 (tests/d1-stand-in.mjs), with
 * Google's keys and Paddle's API faked as tests/licence-paddle.mjs fakes them. Each leg states what the service should do; it is red
 * only where the claimed fault is real.
 *
 *   F4  a team leader whose seat a reduction leaves outside the seats in force (the staying rule keeps the owner's alone), seen within
 *       the grace, is refused the relay grant and the seat list; the owner beside them keeps both
 *   F5  a desk seated for A, then signed in by B (whose desk trial is used up, so no certificate) with no sign-out between: a store grant
 *       asked by that desk names nobody of A's and ends none of A's stores
 *   F6  an interactive desk sign-in held between its choice of licence and its seat write, while the owner turns organisation-wide desks
 *       off and withdraws the person by name: no certificate, the seat stays released
 *   F7  three invoiced seats ending tomorrow beside a year's subscription for three, the owner seated: past the invoice's end, three
 *       colleagues signing in get two certificates and one wait
 *   F12 a purchase of one seat with organisation-wide desks on: a colleague signing in before the owner does not take the owner's
 *       seat; the owner is seated on the paid licence and the colleague waits
 *
 * The race in F6 is made certain, not likely: the world's D1 batch is wrapped so the sign-in's seat batch waits on a promise the leg
 * releases once the withdrawal has landed. No timer decides the order.
 *
 * Each mend has a plant (PLANTS) that puts its fault back in a scratch copy of the service and must turn its leg red; with
 * ETIUDA_PLANTS=off only each plant's lines are checked to be found.
 *
 * Exit: the number of failed checks.
 */
import crypto from "node:crypto";
import fs from "node:fs";
import module from "node:module";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { standInD1 } from "./d1-stand-in.mjs";
import { clearScratch, dropScratch } from "./scratch.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const SERVICE = path.join(ROOT, "service", "licence");
const NL = "\n";

module.registerHooks({
  load(url, context, next) {
    if (/\/engine\/pinned\/src\/modules\/catalog-v2\.js$/.test(url)) {
      const r = next(url, Object.assign({}, context, { format: "module" }));
      return Object.assign({}, r, { format: "module" });
    }
    return next(url, context);
  },
});
const W = await import(pathToFileURL(path.join(SERVICE, "worker.mjs")).href);
const RQ = await import(pathToFileURL(path.join(SERVICE, "requests.mjs")).href);
/* The service the legs run over: the tree's, or a plant's scratch copy (judgePlants). */
let AT = await import(pathToFileURL(path.join(SERVICE, "scripts", "attach-seats.mjs")).href);
let CORE = await import(pathToFileURL(path.join(SERVICE, "core.mjs")).href);
let { inForceCol } = await import(pathToFileURL(path.join(SERVICE, "pay.mjs")).href);
const L = await import("../src/licence.mjs");
let SCHEMA = fs.readFileSync(path.join(SERVICE, "schema.sql"), "utf8");

let asserted = 0, failed = 0, sink = null;
function check(cond, line) {
  if (sink) return sink(cond, line);
  asserted++;
  if (cond) process.stdout.write("  ok   " + line + NL);
  else { failed++; process.stderr.write("  FAIL " + line + NL); }
}

/* ---- keys, the provider, the catalogue, as tests/licence-paddle.mjs makes them --------------------------------------- */

const HOUR = 3600000, DAY = 24 * HOUR, GRACE = 14 * DAY;
const T0 = Date.UTC(2026, 10, 14, 9, 0, 0);
const sha = b => crypto.createHash("sha256").update(b).digest("hex");
function edKey() {
  const { privateKey } = crypto.generateKeyPairSync("ed25519");
  const pub = crypto.createPublicKey(privateKey).export({ type: "spki", format: "der" }).subarray(-32).toString("hex");
  return { pub, privateKey, der: privateKey.export({ type: "pkcs8", format: "der" }).toString("hex"),
    sign: bytes => crypto.sign(null, Buffer.from(bytes), privateKey).toString("hex") };
}
const ROOTK = edKey(), SERVICEK = edKey();
SERVICEK.id = "studio-" + sha(Buffer.from(SERVICEK.pub, "hex")).slice(0, 16);
const delegation = () => L.createTestDelegation({ key: { id: SERVICEK.id, pub: SERVICEK.pub }, may: ["licence", "relay-grant"],
  from: T0 - 10 * DAY, until: T0 + 300 * DAY }, ROOTK.privateKey, "etiuda-root-test");
const HASHK = crypto.randomBytes(32).toString("hex");
const hmacHex = (kind, value) => crypto.createHmac("sha256", Buffer.from(HASHK, "hex")).update(kind + NL + value).digest("hex");
const personOf = sub => hmacHex("etiuda-licence-person", "https://accounts.google.com" + NL + sub);
/* The pseudonym person/withdraw names a person by on licence `id` (core.mjs personOutOf). */
const personOut = (id, person) => hmacHex("etiuda-licence-person-out", id + NL + person);
const ORG_ACME = hmacHex("etiuda-licence-org", "google" + NL + "acme.example");
/* A person's own desk trial already had, so a full licence is a wait for them rather than fourteen days of their own (core.mjs ownTrialFirst). */
const deskTrialHad = (w, sub) => {
  const person = personOf(sub);
  w.db.raw.prepare("INSERT INTO licences (key_hash, email_hash, org, seats, updates_until, paid_until, refunded, trial_ends, trial_unit, owner, desk_only) "
    + "VALUES (?, 'signin:', 'Trial', 1, '2026-01-01', 0, 0, ?, ?, ?, 1)").run("signin:had:" + sub, w.clock.now - 1, "desk:" + person, person);
};

const GOOGLE_CLIENT = "123456789012-a1b2c3d4e5f6g7h8.apps.googleusercontent.com";
const GOOGLE_JWKS = "https://www.googleapis.com/oauth2/v3/certs";
const RSA = (() => { const k = crypto.generateKeyPairSync("rsa", { modulusLength: 2048 }); return { privateKey: k.privateKey, kid: "g-seat-1",
  jwk: Object.assign(k.publicKey.export({ format: "jwk" }), { kid: "g-seat-1", alg: "RS256", use: "sig" }) }; })();
const b64u = b => Buffer.from(b).toString("base64url");
function googleToken(clock, sub, nonce, hd) {
  const now = Math.floor(clock.now / 1000);
  const claims = { iss: "https://accounts.google.com", azp: GOOGLE_CLIENT, aud: GOOGLE_CLIENT, sub, iat: now, exp: now + 3600, nonce };
  if (hd) claims.hd = hd;
  const h = b64u(JSON.stringify({ alg: "RS256", kid: RSA.kid, typ: "JWT" })), p = b64u(JSON.stringify(claims));
  return h + "." + p + "." + b64u(crypto.sign("sha256", Buffer.from(h + "." + p), RSA.privateKey));
}

const pid = prefix => prefix + "_" + crypto.randomBytes(20).toString("hex").replace(/[^a-z0-9]/g, "").slice(0, 26).padEnd(26, "0");
const PRICE = { leadMonth: pid("pri"), leadYear: pid("pri"), deskMonth: pid("pri"), deskYear: pid("pri"), oneMonth: pid("pri"), oneYear: pid("pri") };
const PRICES = { [PRICE.leadMonth]: "seat", [PRICE.leadYear]: "seat", [PRICE.deskMonth]: "seat", [PRICE.deskYear]: "seat",
  [PRICE.oneMonth]: "seat", [PRICE.oneYear]: "seat" };
const CYCLE = p => (p === PRICE.leadMonth || p === PRICE.deskMonth || p === PRICE.oneMonth ? { interval: "month", frequency: 1 } : { interval: "year", frequency: 1 });
const SECRET = "pdl_ntfset_01jfakesecretforthelegsonly_" + crypto.randomBytes(12).toString("hex");
const API_KEY = "pdl_sdbx_apikey_01jfakelegkey_" + crypto.randomBytes(12).toString("hex");
const SANDBOX = "https://sandbox-api.paddle.com";

function fakePaddle() {
  const st = { txns: new Map(), subs: new Map(), adjs: new Map() };
  const json = (status, doc) => new Response(JSON.stringify(doc), { status, headers: { "content-type": "application/json" } });
  st.answer = async (url, init) => {
    if (init.redirect !== "manual" || init.method !== "GET" || (init.headers || {}).authorization !== "Bearer " + API_KEY) return json(403, { error: { code: "forbidden" } });
    const u = new URL(url);
    let m;
    if ((m = /^\/transactions\/(txn_[a-z0-9]{26})$/.exec(u.pathname))) return st.txns.has(m[1]) ? json(200, { data: st.txns.get(m[1]), meta: {} }) : json(404, { error: {} });
    if ((m = /^\/subscriptions\/(sub_[a-z0-9]{26})$/.exec(u.pathname))) return st.subs.has(m[1]) ? json(200, { data: st.subs.get(m[1]), meta: {} }) : json(404, { error: {} });
    if (u.pathname === "/adjustments") {
      const t = u.searchParams.get("transaction_id"), id = u.searchParams.get("id");
      return json(200, { data: [...st.adjs.values()].filter(a => (t ? a.transaction_id === t : a.id === id)), meta: {} });
    }
    return json(404, { error: {} });
  };
  return st;
}

/* ---- a world --------------------------------------------------------------------------------------------------------- */

let ipN = 0, tick = 0;
function world() {
  const clock = { now: T0 };
  const db = standInD1(SCHEMA);
  const paddle = fakePaddle();
  const fetch = async (url, init) => {
    if (url === GOOGLE_JWKS) return new Response(JSON.stringify({ keys: [RSA.jwk] }), { status: 200, headers: { "content-type": "application/json", "cache-control": "max-age=3600" } });
    if (String(url).startsWith(SANDBOX + "/")) return paddle.answer(url, init);
    /* A relay notice (a store ended): taken, so the service's own bookkeeping after it runs as on Cloudflare. */
    return new Response(JSON.stringify({ ok: true }), { status: 200, headers: { "content-type": "application/json" } });
  };
  const service = CORE.makeService({ rules: W.RULES, roots: [ROOTK.pub], clock: () => clock.now, fetch, paddleTimeoutMs: 150 });
  const env = { DB: db, COMPUTER_KEYS: "off", SERVICE_KEY: SERVICEK.der, DELEGATION: JSON.stringify(delegation()), HASH_KEY: HASHK,
    PROVIDERS: JSON.stringify([{ id: "google", clientId: GOOGLE_CLIENT }]), PADDLE_WEBHOOK_SECRET: SECRET, PADDLE_API_KEY: API_KEY,
    PADDLE_ENV: "sandbox", PADDLE_PRICES: JSON.stringify(PRICES), PAY_PROVIDERS: "paddle" };
  const w = { clock, db, paddle, env };
  w.call = async (route, body) => {
    const res = await service.fetch(new Request("https://licence.test/licence/v1/" + route, { method: "POST",
      headers: { "content-type": "application/json", "cf-connecting-ip": "198.51.100." + (++ipN % 250) + "-" + ipN }, body: JSON.stringify(body) }), env);
    const text = await res.text();
    let parsed = null; try { parsed = JSON.parse(text); } catch { parsed = null; }
    return { status: res.status, body: parsed };
  };
  w.post = async raw => {
    const text = JSON.stringify(raw), ts = Math.floor(clock.now / 1000);
    const h1 = crypto.createHmac("sha256", SECRET).update(ts + ":" + text).digest("hex");
    const res = await service.fetch(new Request("https://licence.test/licence/v1/pay/paddle", { method: "POST",
      headers: { "content-type": "application/json", "paddle-signature": "ts=" + ts + ";h1=" + h1 }, body: text }), env);
    await res.text();
    return { status: res.status };
  };
  w.licence = id => db.raw.prepare("SELECT * FROM licences WHERE id = ?").get(id);
  w.paidOf = person => db.raw.prepare("SELECT * FROM licences WHERE owner = ? AND trial_ends IS NULL ORDER BY id").all(person);
  w.deskSeat = person => db.raw.prepare("SELECT licence, seen_at, proved_at FROM seats WHERE person = ?").get(person) || null;
  /* THE PAUSE: the next batch `match` accepts waits until release(); `reached` resolves when it starts waiting. One at a time. */
  const realBatch = db.batch.bind(db);
  let trap = null;
  db.batch = async stmts => {
    if (trap && trap.match(stmts)) { const t = trap; trap = null; t.hit(); await t.gate; }
    return realBatch(stmts);
  };
  w.pauseBatch = match => {
    let hit, release;
    const reached = new Promise(r => { hit = r; }), gate = new Promise(r => { release = r; });
    trap = { match, hit, gate };
    return { reached, release, armed: () => trap !== null };
  };
  return w;
}

/* ---- people and payments, as tests/licence-paddle.mjs drives them ------------------------------------------------------ */

async function signin(w, sub, hd, lead0) {
  const lead = lead0 || edKey(), seed = crypto.randomBytes(32).toString("hex"), t = w.clock.now + (++tick);
  const idToken = googleToken(w.clock, sub, await RQ.signinNonce(lead.pub, seed), hd);
  const r = await w.call("signin", { provider: "google", idToken, lead: lead.pub, t, seed,
    sig: lead.sign(RQ.signinBytes({ provider: "google", tokenHash: await RQ.tokenHash(idToken), lead: lead.pub, t })) });
  const me = r.body && r.body.me;
  const p = me ? w.db.raw.prepare("SELECT person FROM persons WHERE code = ?").get(me) : null;
  return { lead, me, person: p && p.person, body: r.body, status: r.status };
}
async function deskSignin(w, sub, hd, desk) {
  const seed = crypto.randomBytes(32).toString("hex"), t = w.clock.now + (++tick);
  const idToken = googleToken(w.clock, sub, await RQ.signinNonce(desk.pub, seed), hd);
  return w.call("signin/desk", { provider: "google", idToken, desk: desk.pub, t, seed,
    sig: desk.sign(RQ.signinDeskBytes({ provider: "google", tokenHash: await RQ.tokenHash(idToken), desk: desk.pub, t })) });
}
/* An act on a route that names its licence names the asking key's own, by its public reference (the service's NAMES_LICENCE). */
const NAMES_LICENCE = new Set(["person/admit", "person/list", "seat/list", "person/search", "team/list", "coadmin/add", "coadmin/remove", "person/remove",
  "owner/transfer", "owner/transfer/cancel", "lapse/dismiss", "seat/free", "seat/stay", "lead/make", "lead/stop", "licence/set", "ask/refuse",
  "invite", "invite/withdraw", "team/leader", "move/team"]);
const refOfKey = (w, lead) => { const r = w.db.raw.prepare("SELECT licence FROM bindings WHERE lead = ?").get(lead.pub);
  return r && r.licence !== null ? hmacHex("etiuda-licence-ref", String(r.licence)).slice(0, 32) : undefined; };
const callSigned = (w, route, lead, fields, bytesFn) => {
  const t = w.clock.now + (++tick), licence = NAMES_LICENCE.has(route) ? refOfKey(w, lead) : undefined;
  const body = Object.assign({ lead: lead.pub, t }, fields, licence === undefined ? {} : { licence });
  return w.call(route, Object.assign(body, { sig: lead.sign(bytesFn(body)) }));
};
const quietCheck = (w, lead) => callSigned(w, "check", lead, {}, RQ.checkBytes);
const licenceHolds = async doc => !!doc && (await L.verifyLicence(doc, { trustedKey: ROOTK.pub })).valid === true;
async function attachByHand(w, code, o) {
  const made = await AT.makeAttachSql(Object.assign({ owner: code, org: "Acme by invoice", provider: "google", domain: "acme.example", orgKeyed: ORG_ACME,
    seats: 3, order: "INV-" + (++tick) }, o || {}), w.clock.now);
  w.db.raw.exec(made.sql);
  return w.db.raw.prepare("SELECT id FROM licences WHERE key_hash = ?").get(made.tag) || w.db.raw.prepare(
    "SELECT l.id AS id FROM admits a JOIN licences l ON l.id = a.licence WHERE a.org = ? AND l.trial_ends IS NULL").get(ORG_ACME);
}
const iso = ms => new Date(ms).toISOString();
const itemsOf = items => items.map(([price, quantity]) => ({ status: "active", quantity, price: { id: price, billing_cycle: CYCLE(price) } }));
function subscription(w, code, items) {
  const s = { id: pid("sub"), status: "active", custom_data: { etiuda_code: code }, items: itemsOf(items), scheduled_change: null };
  w.paddle.subs.set(s.id, s);
  return s;
}
function transaction(w, sub, ends) {
  const t = { id: pid("txn"), status: "completed", origin: "web", subscription_id: sub.id, custom_data: Object.assign({}, sub.custom_data),
    billing_period: { starts_at: iso(ends - 30 * DAY), ends_at: iso(ends) }, items: sub.items.map(i => ({ price: i.price, quantity: i.quantity })) };
  w.paddle.txns.set(t.id, t);
  return t;
}
const event = (type, data) => ({ event_id: pid("evt"), event_type: type, occurred_at: iso(T0), notification_id: pid("ntf"), data });
const paid = (w, t) => w.post(event("transaction.completed", { id: t.id, status: "completed", subscription_id: t.subscription_id }));
async function buy(w, sub0, items, o) {
  const opts = o || {};
  const buyer = opts.buyer || await signin(w, sub0, "acme.example");
  const sub = subscription(w, buyer.me, items);
  const txn = transaction(w, sub, opts.ends || T0 + 365 * DAY);
  const r = await paid(w, txn);
  return { buyer, sub, txn, r };
}
const renewOwner = (w, sub, hd, lead) => signin(w, sub, hd, lead);
const brief = r => [r.status, r.body && (r.body.reason || (r.body.certificate ? "certificate" : r.body.grant ? "grant" : "ok"))].join(" ");

/* ---- the legs ---------------------------------------------------------------------------------------------------------- */

async function legs() {
  const leg = async (name, fn) => { try { await fn(); } catch (e) { check(false, name + " threw: " + (e && e.stack || e).toString().split(NL).slice(0, 3).join(" | ")); } };

  /* F4, under the one seat: the lead seat is gone and leading is a role, so a former lead is a leader whose seat a reduction leaves outside
     the seats in force (the staying rule keeps the owner's alone), last seen well within the grace. The owner beside them is the control. */
  await leg("F4", async () => {
    const w = world();
    const o = await buy(w, "f4-owner", [[PRICE.leadMonth, 2]], { ends: T0 + 10 * DAY });
    const lic = w.paidOf(o.buyer.person)[0] || {};
    const on = await callSigned(w, "licence/set", o.buyer.lead, { orgDesks: true }, RQ.licenceSetBytes);
    const x = await signin(w, "f4-leader", "acme.example");
    const made = await callSigned(w, "lead/make", o.buyer.lead, { person: personOut(lic.id, x.person) }, RQ.leadMakeBytes);
    w.clock.now = T0 + DAY;
    await renewOwner(w, "f4-owner", "acme.example", o.buyer.lead);
    await renewOwner(w, "f4-leader", "acme.example", x.lead);
    w.clock.now = T0 + 20 * DAY;
    o.sub.status = "canceled";
    await w.post(event("subscription.canceled", { id: o.sub.id }));
    await paid(w, transaction(w, subscription(w, o.buyer.me, [[PRICE.deskMonth, 1]]), T0 + 74 * DAY));
    w.clock.now = T0 + 28 * DAY;
    const inForce = (w.db.raw.prepare("SELECT " + inForceCol("seats", "l.id", String(w.clock.now), "l") + " AS n FROM licences l WHERE l.id = ?").get(lic.id) || {}).n;
    const seat = w.db.raw.prepare("SELECT licence, seen_at FROM seats WHERE person = ?").get(x.person) || {};
    const leader = !!w.db.raw.prepare("SELECT 1 FROM lead_names WHERE licence = ? AND person = ?").get(lic.id, x.person);
    const grant = await callSigned(w, "grant", x.lead, { proof: x.lead.pub }, RQ.grantFetchBytes);
    const list = await callSigned(w, "seat/list", x.lead, {}, RQ.seatListBytes);
    const q = await quietCheck(w, x.lead), qb = q.body || {};
    const ownGrant = await callSigned(w, "grant", o.buyer.lead, { proof: o.buyer.lead.pub }, RQ.grantFetchBytes);
    const ownList = await callSigned(w, "seat/list", o.buyer.lead, {}, RQ.seatListBytes);
    const state = { pay: o.r.status, orgOn: on.status, make: made.status, leader, onLicence: seat.licence === lic.id, inForce,
      leaderSeenDaysAgo: seat.seen_at ? (w.clock.now - seat.seen_at) / DAY : null, licencePaidDaysLeft: (w.licence(lic.id).paid_until - w.clock.now) / DAY,
      grant: brief(grant), seatList: list.status, check: { status: q.status, licence: !!qb.licence, grant: !!qb.grant, released: qb.released },
      ownerGrant: brief(ownGrant), ownerSeatList: ownList.status };
    check(o.r.status === 200 && on.status === 200 && made.status === 200 && leader && seat.licence === lic.id && inForce === 1
      && ownGrant.status === 200 && !!(ownGrant.body && ownGrant.body.grant) && ownList.status === 200,
      "F4 setup and control: a leader seated beside the owner, the licence reduced to one seat in force, the owner keeps the grant and the seat list: " + JSON.stringify(state));
    check(grant.status !== 200 && !(grant.body && grant.body.grant),
      "F4a a leader whose seat is no longer in force (the reduction keeps the owner's alone), last seen within the grace, is refused the relay grant: " + JSON.stringify(state));
    check(list.status !== 200,
      "F4b the same leader is refused the seat list: " + JSON.stringify(state));
  });

  /* F5: one desk key, two accounts, no sign-out between. */
  await leg("F5", async () => {
    const w = world();
    const desk = edKey();
    const A = "f5-a", B = "f5-b";
    deskTrialHad(w, B);
    const a = await deskSignin(w, A, "acme.example", desk);
    const pa = personOf(A), codeA = a.body && a.body.code;
    const rt = n => sha("seat-faults-rt\n" + n).slice(0, 32);
    const storeGrant = (rtv, S, o) => {
      const t = w.clock.now + (++tick), replace = !!(o && o.replace);
      const body = { desk: desk.pub, rt: rtv, lead: S.pub, t, sig: desk.sign(RQ.storeGrantBytes({ desk: desk.pub, rt: rtv, lead: S.pub, t, company: false, replace })) };
      if (replace) body.replace = true;
      return w.call("store/grant", body);
    };
    const S1 = edKey(), mine = await storeGrant(rt("a"), S1);
    w.clock.now += 10 * 60 * 1000;
    const b = await deskSignin(w, B, "acme.example", desk);
    w.clock.now += 60 * 1000;
    const storesA = () => w.db.raw.prepare("SELECT rt, ended_at FROM stores WHERE person = ? ORDER BY rt").all(pa).map(r => r.rt.slice(0, 6) + ":" + r.ended_at);
    const before = JSON.stringify(storesA());
    const S2 = edKey(), after = await storeGrant(rt("b"), S2, { replace: true });
    const ab = after.body || {};
    const state = { a: brief(a), aStore: brief(mine), b: brief(b), bCert: !!(b.body && b.body.certificate), grant: brief(after),
      grantCode: ab.grant ? (ab.grant.code === codeA ? "A's code" : "other") : null, storesOfABefore: JSON.parse(before), storesOfAAfter: storesA() };
    check(a.status === 200 && !!(a.body && a.body.certificate) && mine.status === 200 && b.status === 200 && !(b.body && b.body.certificate),
      "F5 setup: A seated with a certificate and a store; B signed in on the same desk, no certificate: " + JSON.stringify(state));
    check(!(ab.grant && ab.grant.code === codeA) && !(ab.store && ab.store.code === codeA),
      "F5a a store grant asked by the desk after B's sign-in names nothing of A's: " + JSON.stringify(state));
    check(JSON.stringify(storesA().filter(s => s.startsWith(rt("a").slice(0, 6)))) === JSON.stringify(JSON.parse(before)) && storesA().length === 1,
      "F5b and no store of A's changes, none ended and none made: " + JSON.stringify(state));
  });

  /* F6: the sign-in's seat batch held while the owner turns organisation-wide desks off and withdraws the person. */
  await leg("F6", async () => {
    const w = world();
    const o = await buy(w, "f6-owner", [[PRICE.leadYear, 1], [PRICE.deskYear, 3]]);
    const lic = w.paidOf(o.buyer.person)[0];
    const on = await callSigned(w, "licence/set", o.buyer.lead, { orgDesks: true }, RQ.licenceSetBytes);
    const desk = edKey(), X = "f6-colleague", px = personOf(X);
    const first = await deskSignin(w, X, "acme.example", desk);
    w.clock.now += HOUR;
    const off = await callSigned(w, "licence/set", o.buyer.lead, { orgDesks: false }, RQ.licenceSetBytes);
    const named = !!w.db.raw.prepare("SELECT 1 FROM admits WHERE licence = ? AND org = ?").get(lic.id, "person:" + px);
    w.clock.now += HOUR;
    const pause = w.pauseBatch(stmts => stmts.some(s => /^INSERT INTO seats \(person, licence/.test(s.sql) && s.values.includes(px)));
    const inFlight = deskSignin(w, X, "acme.example", desk);
    await pause.reached;
    const withdrawn = await callSigned(w, "person/withdraw", o.buyer.lead, { person: personOut(lic.id, px) }, RQ.personWithdrawBytes);
    const between = w.deskSeat(px), admitted = !!w.db.raw.prepare("SELECT 1 FROM admits WHERE licence = ? AND org = ?").get(lic.id, "person:" + px);
    pause.release();
    const r = await inFlight;
    const seat = w.deskSeat(px);
    const state = { orgOn: on.status, first: brief(first), orgOff: off.status, namedAfterOff: named, withdraw: brief(withdrawn),
      seatBetween: between && { proved: between.proved_at }, admittedBetween: admitted, resumed: brief(r), seatAfter: seat && { licence: seat.licence === lic.id ? "the licence" : seat.licence, proved: seat.proved_at > 0 } };
    check(on.status === 200 && !!(first.body && first.body.certificate) && off.status === 200 && named && withdrawn.status === 200
      && !!between && between.proved_at === 0 && !admitted,
      "F6 setup: X seated by the organisation, kept by name when it was turned off, and withdrawn while the sign-in was held: " + JSON.stringify(state));
    check(!(r.body && r.body.certificate), "F6a the held sign-in, resumed after the withdrawal, is given no certificate: " + JSON.stringify(state));
    check(!!seat && seat.proved_at === 0, "F6b and X's seat stays released: " + JSON.stringify(state));
  });

  /* F7: invoiced desks past their end, its days of grace included, beside a longer subscription. */
  await leg("F7", async () => {
    const w = world();
    const owner = await signin(w, "f7-owner", "acme.example");
    const inv = await attachByHand(w, owner.me, { seats: 3, paidUntil: iso(T0 - 13 * DAY).slice(0, 10), orgDesks: "on" });
    const sub = await buy(w, null, [[PRICE.deskYear, 3]], { buyer: owner, ends: T0 + 365 * DAY });
    await renewOwner(w, "f7-owner", "acme.example", owner.lead);
    const mid = w.licence(inv.id);
    w.clock.now = T0 + 3 * DAY;
    const people = ["f7-one", "f7-two", "f7-three"];
    for (const p of people) deskTrialHad(w, p);
    const got = [];
    for (const p of people) got.push(await deskSignin(w, p, "acme.example", edKey()));
    const inForce = (w.db.raw.prepare("SELECT " + inForceCol("seats", "l.id", String(w.clock.now), "l") + " AS n FROM licences l WHERE l.id = ?").get(inv.id) || {}).n;
    const certs = got.filter(r => r.body && r.body.certificate).length, waits = got.filter(r => r.body && r.body.reason === "waiting").length;
    const lic = w.licence(inv.id);
    const state = { pay: sub.r.status, seatsStored: mid.seats, invoicedUntilDays: (mid.invoiced_until - T0) / DAY, paidUntilDays: (lic.paid_until - T0) / DAY,
      inForceAtDay3: inForce, answers: got.map(brief) };
    check(sub.r.status === 200 && mid.seats === 6, "F7 setup: three invoiced seats and a subscription for three on one licence, the owner seated on it: " + JSON.stringify(state));
    check(certs === 2 && waits === 1, "F7a past the invoice's end, the owner holding one of the three seats in force, three colleagues get two certificates and one wait: " + JSON.stringify(state));
  });

  /* F12: a lead-only purchase, organisation-wide desks on, a colleague first. */
  await leg("F12", async () => {
    const w = world();
    const o = await buy(w, "f12-owner", [[PRICE.leadYear, 1]]);
    const lic = w.paidOf(o.buyer.person)[0];
    const on = await callSigned(w, "licence/set", o.buyer.lead, { orgDesks: true }, RQ.licenceSetBytes);
    deskTrialHad(w, "f12-colleague");
    deskTrialHad(w, "f12-owner");
    const colleague = await deskSignin(w, "f12-colleague", "acme.example", edKey());
    const own = await deskSignin(w, "f12-owner", "acme.example", edKey());
    const cs = w.deskSeat(personOf("f12-colleague")), os = w.deskSeat(o.buyer.person);
    const live = s => !!s && s.licence === lic.id && s.proved_at > 0 && s.seen_at > 0;
    const state = { pay: o.r.status, seats: lic.seats, orgOn: on.status, colleague: brief(colleague), colleagueSeated: live(cs),
      owner: brief(own), ownerSeated: live(os) };
    check(o.r.status === 200 && on.status === 200 && lic.seats === 1, "F12 setup: a licence of one seat, organisation-wide desks on: " + JSON.stringify(state));
    check(!!(own.body && own.body.certificate) && live(os), "F12a the owner, signing in after a colleague, keeps the seat their purchase includes: " + JSON.stringify(state));
    check(!(colleague.body && colleague.body.certificate) && !live(cs), "F12b the colleague needs a purchased seat and is not seated on the owner's: " + JSON.stringify(state));
  });
}

/* ---- the plants: each mend planted out in a scratch copy of the service turns its own leg red ------------------------------------- */

const PLANTS_OFF = process.env.ETIUDA_PLANTS === "off";
const SCRATCH = path.join(ROOT, "scratch", "licence-seat-faults-legs");
const PLANT_FILES = ["core.mjs", "requests.mjs", "schema.sql", "pay.mjs", "pay-paddle.mjs", "pay-stripe.mjs", "attach.mjs", "erase.mjs", "keep.mjs", "mail.mjs", "scripts/attach-seats.mjs"];
/* One plant a mend: each puts back the fault its leg names. */
const PLANTS = [
  { name: "seat-holds-staying", reds: ["F4a", "F4b"], subs: [["core.mjs", "\"(\" + s + \".person IN (\" + stayingPersons(s + \".licence\", NOW, \"(CASE l.seat_source WHEN 'entra' THEN \" + FRESH_ENTRA\n    + \" ELSE \" + FRESH + \" END)\") + \") OR l.owner = \" + s + \".person \" /* plant:seat-holds-staying */",
    "\"(\" + s + \".seen_at > \" + NOW + \" - l.grace_days * \" + D + \" OR l.owner = \" + s + \".person \""]] },
  { name: "store-grant-last-signer", reds: ["F5a", "F5b"], marks: [["core.mjs", "/* plant:store-grant-last-signer */", ""]] },
  { name: "seat-admitted-gate", reds: ["F6a", "F6b"], marks: [["core.mjs", "/* plant:seat-admitted-gate */", ""]] },
  { name: "wait-admitted", reds: ["F6b"], marks: [["core.mjs", "/* plant:wait-admitted */", ""]] },
  { name: "pay-invoiced-passed", reds: ["F7a"], subs: [["pay.mjs", "const invoicedPassed = (col, licExpr, nowExpr, rowPrefix) => {", "const invoicedPassed = () => \"0\", unplanted = (col, licExpr, nowExpr, rowPrefix) => {"]] },
];
/* A plant's files as text, its marks and subs applied in order, each found exactly once or it throws naming it. */
function plantedTexts(p) {
  const texts = Object.fromEntries(PLANT_FILES.map(f => [f, fs.readFileSync(path.join(SERVICE, f), "utf8")]));
  for (const [file, mark, line] of p.marks || []) {
    const lines = texts[file].split("\n"), hits = lines.map((l, i) => (l.indexOf(mark) >= 0 ? i : -1)).filter(i => i >= 0);
    if (hits.length !== 1) throw new Error("plant " + p.name + ": the mark " + mark + " is on " + hits.length + " lines of " + file + ", not one");
    lines[hits[0]] = line;
    texts[file] = lines.join("\n");
  }
  for (const [file, from, to] of p.subs || []) {
    const n = texts[file].split(from).length - 1;
    if (n !== 1) throw new Error("plant " + p.name + ": the text it changes is in " + file + " " + n + " times, not once: " + from.slice(0, 60));
    texts[file] = texts[file].split(from).join(to);
  }
  return texts;
}
/* The service over a plant's texts in its own scratch folder; the attach script's target.mjs is the real one. */
async function plantedModules(p) {
  const dir = path.join(SCRATCH, "plant-" + p.name), texts = plantedTexts(p);
  fs.mkdirSync(path.join(dir, "scripts"), { recursive: true });
  const target = JSON.stringify(pathToFileURL(path.join(SERVICE, "scripts", "target.mjs")).href);
  for (const f of PLANT_FILES) fs.writeFileSync(path.join(dir, f), f === "scripts/attach-seats.mjs" ? texts[f].split('from "./target.mjs"').join("from " + target) : texts[f]);
  const at = f => import(pathToFileURL(path.join(dir, f)).href);
  return { core: await at("core.mjs"), pay: await at("pay.mjs"), AT: await at("scripts/attach-seats.mjs"), schema: texts["schema.sql"] };
}
/* Every plant judged once, after the legs, and counted apart from them: plants on, each planted alone turns its reds red and breaks nothing;
   with ETIUDA_PLANTS=off, each one's lines are found once and nothing is planted. The planted legs print nothing of their own. */
let plantsJudged = 0, plantsFailed = 0;
function plantCheck(cond, line) {
  plantsJudged++;
  if (cond) process.stdout.write("  ok   " + line + NL);
  else { plantsFailed++; process.stderr.write("  FAIL " + line + NL); }
}
async function judgePlants(runLegs) {
  if (!PLANTS_OFF) clearScratch(SCRATCH);
  for (const p of PLANTS) {
    if (PLANTS_OFF) {
      let why = "";
      try { plantedTexts(p); } catch (e) { why = e.message; }
      plantCheck(!why, "PL plant " + p.name + " finds each line it changes once (ETIUDA_PLANTS=off, nothing planted)" + (why ? ": " + why : ""));
      continue;
    }
    const seen = [];
    try { await runLegs(await plantedModules(p), (cond, line) => { if (!cond) seen.push(String(line).split(" ")[0]); }); }
    catch (e) { seen.push("broken: " + e.message); }
    plantCheck(p.reds.every(id => seen.includes(id)) && !seen.some(s => s.startsWith("broken")),
      "PL plant " + p.name + " turns " + p.reds.join(" and ") + " red: " + JSON.stringify(seen));
  }
  if (!PLANTS_OFF) dropScratch(SCRATCH, "licence-seat-faults");
}

const realFetch = globalThis.fetch;
globalThis.fetch = async () => { throw new Error("no leg reaches the network"); };
try { await legs(); } finally { globalThis.fetch = realFetch; }
const real = { AT, CORE, inForceCol, SCHEMA };
await judgePlants(async (mods, ck) => {
  AT = mods.AT; CORE = mods.core; inForceCol = mods.pay.inForceCol; SCHEMA = mods.schema; sink = ck;
  globalThis.fetch = async () => { throw new Error("no leg reaches the network"); };
  try { await legs(); } finally { ({ AT, CORE, inForceCol, SCHEMA } = real); sink = null; globalThis.fetch = realFetch; }
});
process.stdout.write("#counts checks=" + asserted + " failed=" + failed + " plants=" + plantsJudged + " plants-failed=" + plantsFailed + NL);
process.exitCode = Math.min(failed + plantsFailed, 77);
