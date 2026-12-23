/* PAYMENT EVENTS IN AN AWKWARD ORDER, THROUGH STRIPE AND PADDLE, IN NODE.
 *
 *     ETIUDA_PLANTS=off node tests/licence-pay-order.mjs
 *
 * service/licence/core.mjs over the pinned engine's forms (worker.mjs RULES), the stand-in D1 and fakes of Stripe's and Paddle's
 * APIs, as tests/licence-stripe.mjs and tests/licence-paddle.mjs drive it. Those files export nothing and run their suites on import,
 * so the smallest part of their worlds is repeated here; the stand-in D1 is imported. No network, no account, no key.
 *
 * Each leg asserts the behaviour a cold review names as correct, so it is red exactly where the fault is real. A control beside
 * it shows the same setup green where the fault's trigger is absent, so a red names the fault and not the setup.
 *
 *   F1  a full refund paused after it reads its subscription, a status update delivered in the gap: the refund, finished and
 *       delivered again, still ends the sole-source licence (F1a the control, no status update)
 *   F2  checkout bound, a dispute lost whole, then the paid invoice: the same end as the invoice first, no paid licence left
 *       (F2a the control, invoice first)
 *   F3  two rises in one period (2 to 3, then 3 to 5 seats) delivered later first: a refund of the first leaves 4, of the second
 *       alone 3 (F3a the control, 5 desks before either refund)
 *   F13 a held Paddle purchase released with the corrected buyer, the provider's metadata left as it was: its renewal applies
 *       (F13a the control, the metadata corrected)
 *
 * No timer orders anything: F1's interleave is a promise the stand-in's read waits on. Each mend has a plant (PLANTS) that puts its
 * fault back in a scratch copy of the service and must turn its leg red; ETIUDA_PLANTS=off only checks each plant's lines are found.
 * Exit: the number of failed checks, 78 when fewer checks ran than EXPECTED.
 */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import module from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import { standInD1 } from "./d1-stand-in.mjs";
import { clearScratch, dropScratch } from "./scratch.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const SERVICE = path.join(ROOT, "service", "licence");
const NL = "\n";
const EXPECTED = 10;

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
const L = await import("../src/licence.mjs");
let K = { core: await import(pathToFileURL(path.join(SERVICE, "core.mjs")).href),
  AT: await import(pathToFileURL(path.join(SERVICE, "scripts", "attach-seats.mjs")).href),
  schema: fs.readFileSync(path.join(SERVICE, "schema.sql"), "utf8") };

let asserted = 0, failed = 0;
function check(cond, line) {
  asserted++;
  if (cond) process.stdout.write("  ok   " + line + NL);
  else { failed++; process.stderr.write("  FAIL " + line + NL); }
}

/* ---- keys ------------------------------------------------------------------------------------------------------------ */

const HOUR = 3600000, DAY = 24 * HOUR, GRACE = 14 * DAY;
const T0 = Date.UTC(2026, 10, 14, 9, 0, 0);
const sha = b => crypto.createHash("sha256").update(b).digest("hex");
function edKey() {
  const { privateKey } = crypto.generateKeyPairSync("ed25519");
  const pub = crypto.createPublicKey(privateKey).export({ type: "spki", format: "der" }).subarray(-32).toString("hex");
  return { pub, id: "studio-" + sha(Buffer.from(pub, "hex")).slice(0, 16), privateKey, der: privateKey.export({ type: "pkcs8", format: "der" }).toString("hex"),
    sign: bytes => crypto.sign(null, Buffer.from(bytes), privateKey).toString("hex") };
}
const ROOTK = edKey(), SERVICEK = edKey();
const DELEGATION = L.createTestDelegation({ key: { id: SERVICEK.id, pub: SERVICEK.pub }, may: ["licence", "relay-grant"],
  from: T0 - 10 * DAY, until: T0 + 300 * DAY }, ROOTK.privateKey, "etiuda-root-test");
const HASHK = crypto.randomBytes(32).toString("hex");
const ORG_ACME = crypto.createHmac("sha256", Buffer.from(HASHK, "hex")).update("etiuda-licence-org" + NL + "google" + NL + "acme.example").digest("hex");
const GOOGLE_CLIENT = "123456789012-a1b2c3d4e5f6g7h8.apps.googleusercontent.com";
const GOOGLE_JWKS = "https://www.googleapis.com/oauth2/v3/certs";
const RSA = (() => { const k = crypto.generateKeyPairSync("rsa", { modulusLength: 2048 }); return { privateKey: k.privateKey, kid: "g-order-1",
  jwk: Object.assign(k.publicKey.export({ format: "jwk" }), { kid: "g-order-1", alg: "RS256", use: "sig" }) }; })();
const b64u = b => Buffer.from(b).toString("base64url");
function googleToken(clock, sub, nonce, hd) {
  const now = Math.floor(clock.now / 1000);
  const claims = { iss: "https://accounts.google.com", azp: GOOGLE_CLIENT, aud: GOOGLE_CLIENT, sub, iat: now, exp: now + 3600, nonce };
  if (hd) claims.hd = hd;
  const h = b64u(JSON.stringify({ alg: "RS256", kid: RSA.kid, typ: "JWT" })), p = b64u(JSON.stringify(claims));
  return h + "." + p + "." + b64u(crypto.sign("sha256", Buffer.from(h + "." + p), RSA.privateKey));
}
const jwks = () => new Response(JSON.stringify({ keys: [RSA.jwk] }), { status: 200, headers: { "content-type": "application/json", "cache-control": "max-age=3600" } });

/* ---- the stand-in D1, with one read that can be paused --------------------------------------------------------------- */

/* The stand-in D1 as it is, but `pauseAfter(re)` makes the next first() whose SQL matches `re` resolve `reached` once it has read,
   and hand its row back only when `release()` is called: a request held between its read and its write, with no timer. */
function pausable(db) {
  let arm = null;
  const wrap = st => Object.assign({}, st, {
    bind: (...vs) => wrap(st.bind(...vs)),
    async first() {
      const row = await st.first();
      if (arm && arm.re.test(st.sql)) { const a = arm; arm = null; a.hit(); await a.gate; }
      return row;
    },
  });
  return {
    prepare: sql => wrap(db.prepare(sql)),
    batch: stmts => db.batch(stmts),
    raw: db.raw,
    get calls() { return db.calls; },
    pair: n => db.pair(n),
    pauseAfter(re) {
      let hit, open;
      const reached = new Promise(r => { hit = r; });
      const gate = new Promise(r => { open = r; });
      arm = { re, hit, gate };
      return { reached, release: () => open() };
    },
  };
}

/* ---- Stripe, faked, and its world ------------------------------------------------------------------------------------ */

const B62 = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
const sid = (prefix, n) => prefix + "_" + Array.from(crypto.randomBytes(n || 24), b => B62[b % 62]).join("");
const S_PRICE = { leadMonth: sid("price"), leadYear: sid("price"), deskMonth: sid("price"), deskYear: sid("price") };
const S_PRICES = { [S_PRICE.leadMonth]: "seat", [S_PRICE.leadYear]: "seat", [S_PRICE.deskMonth]: "seat", [S_PRICE.deskYear]: "seat" };
const S_SECRET = "whsec_" + crypto.randomBytes(24).toString("hex");
const S_KEY = "rk_test_" + sid("x", 40).slice(2);
const S_VERSION = "2025-03-31.basil";
const S_API = "https://api.stripe.com/v1";

function fakeStripe() {
  const st = { sessions: new Map(), invoices: new Map(), subs: new Map(), pays: [], pis: new Map(), pms: new Map(), charges: new Map(), disputes: new Map() };
  const json = (status, doc) => new Response(JSON.stringify(doc), { status, headers: { "content-type": "application/json" } });
  const one = (m, id) => (m.has(id) ? json(200, m.get(id)) : json(404, { error: { type: "invalid_request_error", code: "resource_missing" } }));
  st.answer = async (url, init) => {
    const h = init.headers || {};
    if (init.method !== "GET" || h.authorization !== "Bearer " + S_KEY || h["stripe-version"] !== S_VERSION) return json(403, { error: { type: "permission_error" } });
    const u = new URL(url), p = u.pathname.replace(/^\/v1/, "");
    let m;
    if ((m = /^\/checkout\/sessions\/(cs_[A-Za-z0-9_]+)$/.exec(p))) return one(st.sessions, m[1]);
    if ((m = /^\/invoices\/(in_[A-Za-z0-9]+)$/.exec(p))) return one(st.invoices, m[1]);
    if ((m = /^\/subscriptions\/(sub_[A-Za-z0-9]+)$/.exec(p))) return one(st.subs, m[1]);
    if ((m = /^\/payment_intents\/(pi_[A-Za-z0-9]+)$/.exec(p))) return one(st.pis, m[1]);
    if ((m = /^\/payment_methods\/(pm_[A-Za-z0-9]+)$/.exec(p))) return one(st.pms, m[1]);
    if ((m = /^\/charges\/(ch_[A-Za-z0-9]+)$/.exec(p))) return one(st.charges, m[1]);
    if ((m = /^\/disputes\/(du_[A-Za-z0-9]+)$/.exec(p))) return one(st.disputes, m[1]);
    if (p === "/disputes") {
      const ch = u.searchParams.get("charge");
      return json(200, { object: "list", data: [...st.disputes.values()].filter(d => ch && d.charge === ch), has_more: false });
    }
    if (p === "/charges") {
      const pi = u.searchParams.get("payment_intent");
      return json(200, { object: "list", data: [...st.charges.values()].filter(ch => pi && ch.payment_intent === pi), has_more: false });
    }
    if (p === "/invoice_payments") {
      const inv = u.searchParams.get("invoice"), pi = u.searchParams.get("payment[payment_intent]");
      const data = st.pays.filter(x => (inv ? x.invoice === inv : pi ? x.payment.payment_intent === pi : false));
      return json(200, { object: "list", data, has_more: false });
    }
    return json(404, { error: { type: "invalid_request_error" } });
  };
  return st;
}

let ipN = 0;
function stripeWorld() {
  const clock = { now: T0 };
  const db = pausable(standInD1(K.schema));
  const stripe = fakeStripe();
  const fetch = async (url, init) => {
    if (url === GOOGLE_JWKS) return jwks();
    if (String(url).startsWith(S_API + "/")) return stripe.answer(url, init);
    throw new Error("no fake answers " + url);
  };
  const service = K.core.makeService({ rules: W.RULES, roots: [ROOTK.pub], clock: () => clock.now, fetch, paddleTimeoutMs: 150 });
  const env = { DB: db, SERVICE_KEY: SERVICEK.der, DELEGATION: JSON.stringify(DELEGATION), HASH_KEY: HASHK, STRIPE_WEBHOOK_SECRET: S_SECRET,
    STRIPE_API_KEY: S_KEY, STRIPE_VERSION: S_VERSION, STRIPE_PRICES: JSON.stringify(S_PRICES), STRIPE_MODE: "test", PAY_PROVIDERS: "stripe" };
  const w = { clock, db, stripe };
  w.post = async ev => {
    const text = JSON.stringify(ev), t = Math.floor(clock.now / 1000);
    const v1 = crypto.createHmac("sha256", S_SECRET).update(t + "." + text).digest("hex");
    const res = await service.fetch(new Request("https://licence.test/licence/v1/pay/stripe", { method: "POST",
      headers: { "content-type": "application/json", "stripe-signature": "t=" + t + ",v1=" + v1 }, body: text }), env);
    await res.text();
    return res.status;
  };
  w.outcome = ev => (db.raw.prepare("SELECT outcome FROM pay_events WHERE provider = 'stripe' AND event_id = ?").get(ev.id) || {}).outcome;
  w.licence = id => db.raw.prepare("SELECT * FROM licences WHERE id = ?").get(id) || {};
  w.paidOf = person => db.raw.prepare("SELECT * FROM licences WHERE owner = ? AND trial_ends IS NULL ORDER BY id").all(person);
  w.sub = id => db.raw.prepare("SELECT * FROM pay_subs WHERE provider = 'stripe' AND sub = ?").get(id) || {};
  /** A person the service holds, by a fresh code, with the address their provider gave. */
  w.person = address => {
    const code = Array.from(crypto.randomBytes(16), b => "0123456789ABCDEFGHJKMNPQRSTVWXYZ"[b % 32]).join(""), person = "person-" + sha(code).slice(0, 24);
    db.raw.prepare("INSERT INTO persons (person, provider, code, made, address, vouched, signed_at) VALUES (?, 'google', ?, ?, ?, 1, ?)")
      .run(person, code, clock.now, address || null, clock.now);
    return { code, person };
  };
  return w;
}

const subItems = items => ({ object: "list", has_more: false, data: items.map(([price, quantity]) => ({ id: sid("si"),
  price: { id: price, recurring: { interval: price === S_PRICE.leadMonth || price === S_PRICE.deskMonth ? "month" : "year" } }, quantity })) });
/** An invoice of `sub` paid, its lines the subscription's items now, its period ending `ends`, with its own intent and charge. */
function invoice(w, sub, ends, reason) {
  const lines = sub.items.data.map(it => ({ id: sid("il"), object: "line_item", parent: { type: "subscription_item_details", subscription_item_details: { subscription: sub.id } },
    pricing: { type: "price_details", price_details: { price: it.price.id } }, period: { start: Math.floor((ends - 30 * DAY) / 1000), end: Math.floor(ends / 1000) }, quantity: it.quantity }));
  const inv = { id: sid("in"), object: "invoice", livemode: false, status: "paid", billing_reason: reason, total: 99900, discounts: [],
    parent: { type: "subscription_details", subscription_details: { subscription: sub.id } }, lines: { object: "list", has_more: false, data: lines } };
  w.stripe.invoices.set(inv.id, inv);
  const pm = { id: sid("pm"), object: "payment_method", type: "card", billing_details: { address: { country: "PL" } }, card: { country: "PL" } };
  const pi = { id: sid("pi"), object: "payment_intent", payment_method: pm.id };
  const ch = { id: sid("ch"), object: "charge", livemode: false, amount: inv.total, amount_refunded: 0, refunded: false, payment_intent: pi.id };
  w.stripe.pms.set(pm.id, pm); w.stripe.pis.set(pi.id, pi); w.stripe.charges.set(ch.id, ch);
  w.stripe.pays.push({ id: sid("inpay"), object: "invoice_payment", invoice: inv.id, payment: { type: "payment_intent", payment_intent: pi.id } });
  inv._charge = ch.id;
  return inv;
}
/** A purchase through a Payment Link: subscription, Checkout Session naming `code`, first invoice; nothing notified. */
function checkout(w, code, items, ends, session) {
  const sub = { id: sid("sub"), object: "subscription", status: "active", items: subItems(items) };
  w.stripe.subs.set(sub.id, sub);
  const s = Object.assign({ id: "cs_test_" + sid("x", 40).slice(2), object: "checkout.session", livemode: false, status: "complete", mode: "subscription",
    subscription: sub.id, client_reference_id: code, managed_payments: { enabled: false } }, session || {});
  w.stripe.sessions.set(s.id, s);
  return { sub, session: s, inv: invoice(w, sub, ends || T0 + 365 * DAY, "subscription_create") };
}
const sEvent = (type, id) => ({ id: sid("evt"), object: "event", livemode: false, type, created: Math.floor(T0 / 1000), data: { object: { id } } });
async function stripeBuy(w, items, ends) {
  const buyer = w.person();
  const c = checkout(w, buyer.code, items, ends);
  await w.post(sEvent("checkout.session.completed", c.session.id));
  const e = sEvent("invoice.paid", c.inv.id);
  await w.post(e);
  return Object.assign(c, { buyer, e, id: (w.paidOf(buyer.person)[0] || {}).id });
}
const refundWhole = (w, inv) => { const ch = w.stripe.charges.get(inv._charge); ch.refunded = true; ch.amount_refunded = ch.amount; return sEvent("charge.refunded", ch.id); };

/* ---- Paddle, faked, and its world ------------------------------------------------------------------------------------ */

const pid = prefix => prefix + "_" + crypto.randomBytes(20).toString("hex").replace(/[^a-z0-9]/g, "").slice(0, 26).padEnd(26, "0");
const P_PRICE = { leadMonth: pid("pri"), deskMonth: pid("pri") };
const P_PRICES = { [P_PRICE.leadMonth]: "seat", [P_PRICE.deskMonth]: "seat" };
const P_SECRET = "pdl_ntfset_01jfakesecretforthelegsonly_" + crypto.randomBytes(12).toString("hex");
const P_KEY = "pdl_sdbx_apikey_01jfakelegkey_" + crypto.randomBytes(12).toString("hex");
const SANDBOX = "https://sandbox-api.paddle.com";
/* A sign-in code no person holds: a purchase carrying it is held "unknown-code". */
const UNHELD_CODE = "ZZZZ0000ZZZZ0000";

function fakePaddle() {
  const st = { txns: new Map(), subs: new Map(), adjs: new Map() };
  const json = (status, doc) => new Response(JSON.stringify(doc), { status, headers: { "content-type": "application/json" } });
  st.answer = async (url, init) => {
    if (init.method !== "GET" || (init.headers || {}).authorization !== "Bearer " + P_KEY) return json(403, { error: { code: "forbidden" } });
    const u = new URL(url);
    let m;
    if ((m = /^\/transactions\/(txn_[a-z0-9]{26})$/.exec(u.pathname))) return st.txns.has(m[1]) ? json(200, { data: st.txns.get(m[1]), meta: {} }) : json(404, { error: {} });
    if ((m = /^\/subscriptions\/(sub_[a-z0-9]{26})$/.exec(u.pathname))) return st.subs.has(m[1]) ? json(200, { data: st.subs.get(m[1]), meta: {} }) : json(404, { error: {} });
    if (u.pathname === "/adjustments" && u.searchParams.has("transaction_id")) {
      const t = u.searchParams.get("transaction_id");
      return json(200, { data: [...st.adjs.values()].filter(a => a.transaction_id === t), meta: {} });
    }
    if (u.pathname === "/adjustments") { const id = u.searchParams.get("id"); return json(200, { data: st.adjs.has(id) ? [st.adjs.get(id)] : [], meta: {} }); }
    return json(404, { error: {} });
  };
  return st;
}

let tick = 0;
function paddleWorld() {
  const clock = { now: T0 };
  const db = standInD1(K.schema);
  const paddle = fakePaddle();
  const fetch = async (url, init) => {
    if (url === GOOGLE_JWKS) return jwks();
    if (String(url).startsWith(SANDBOX + "/")) return paddle.answer(url, init);
    throw new Error("no fake answers " + url);
  };
  const service = K.core.makeService({ rules: W.RULES, roots: [ROOTK.pub], clock: () => clock.now, fetch, paddleTimeoutMs: 150 });
  const env = { DB: db, COMPUTER_KEYS: "off", SERVICE_KEY: SERVICEK.der, DELEGATION: JSON.stringify(DELEGATION), HASH_KEY: HASHK,
    PROVIDERS: JSON.stringify([{ id: "google", clientId: GOOGLE_CLIENT }]), PADDLE_WEBHOOK_SECRET: P_SECRET, PADDLE_API_KEY: P_KEY,
    PADDLE_ENV: "sandbox", PADDLE_PRICES: JSON.stringify(P_PRICES), PAY_PROVIDERS: "paddle" };
  const w = { clock, db, paddle };
  w.call = async (route, body) => {
    const res = await service.fetch(new Request("https://licence.test/licence/v1/" + route, { method: "POST",
      headers: { "content-type": "application/json", "cf-connecting-ip": "198.51.100." + (++ipN % 250) + "-" + ipN }, body: JSON.stringify(body) }), env);
    const text = await res.text();
    let parsed = null; try { parsed = JSON.parse(text); } catch { parsed = null; }
    return { status: res.status, body: parsed };
  };
  w.post = async ev => {
    const text = JSON.stringify(ev), ts = Math.floor(clock.now / 1000);
    const h1 = crypto.createHmac("sha256", P_SECRET).update(ts + ":" + text).digest("hex");
    const res = await service.fetch(new Request("https://licence.test/licence/v1/pay/paddle", { method: "POST",
      headers: { "content-type": "application/json", "paddle-signature": "ts=" + ts + ";h1=" + h1 }, body: text }), env);
    await res.text();
    return res.status;
  };
  w.outcome = ev => (db.raw.prepare("SELECT outcome FROM pay_events WHERE event_id = ?").get(ev.event_id) || {}).outcome;
  w.licence = id => db.raw.prepare("SELECT * FROM licences WHERE id = ?").get(id) || {};
  w.paidOf = person => db.raw.prepare("SELECT * FROM licences WHERE owner = ? AND trial_ends IS NULL ORDER BY id").all(person);
  return w;
}
/** A person signs in to Studio with Google: {me, person}, holding their own trial. */
async function signin(w, sub, hd) {
  const lead = edKey(), seed = crypto.randomBytes(32).toString("hex"), t = w.clock.now + (++tick);
  const idToken = googleToken(w.clock, sub, await RQ.signinNonce(lead.pub, seed), hd);
  const r = await w.call("signin", { provider: "google", idToken, lead: lead.pub, t, seed,
    sig: lead.sign(RQ.signinBytes({ provider: "google", tokenHash: await RQ.tokenHash(idToken), lead: lead.pub, t })) });
  const me = r.body && r.body.me;
  const p = me ? w.db.raw.prepare("SELECT person FROM persons WHERE code = ?").get(me) : null;
  return { me, person: p && p.person };
}
const iso = ms => new Date(ms).toISOString();
const pItems = items => items.map(([price, quantity]) => ({ status: "active", quantity, price: { id: price, billing_cycle: { interval: "month", frequency: 1 } } }));
function pSubscription(w, code, items) {
  const s = { id: pid("sub"), status: "active", custom_data: { etiuda_code: code }, items: pItems(items), scheduled_change: null };
  w.paddle.subs.set(s.id, s);
  return s;
}
function pTransaction(w, sub, ends, o) {
  const t = Object.assign({ id: pid("txn"), status: "completed", origin: "web", subscription_id: sub.id, custom_data: Object.assign({}, sub.custom_data),
    billing_period: { starts_at: iso(ends - 30 * DAY), ends_at: iso(ends) }, items: sub.items.map(i => ({ price: i.price, quantity: i.quantity })) }, o || {});
  w.paddle.txns.set(t.id, t);
  return t;
}
const pEvent = (type, data, at) => ({ event_id: pid("evt"), event_type: type, occurred_at: iso(at || T0), notification_id: pid("ntf"), data });

/* ---- the legs ------------------------------------------------------------------------------------------------------- */

async function legs(ck) {
  const leg = async (name, fn) => { try { await fn(); } catch (e) { ck(false, name + " threw: " + (e && e.stack || e).toString().split(NL).slice(0, 3).join(" | ")); } };
  const REFUND_READ = /^SELECT licence, txn, status, seats, paid_until, updated_at FROM pay_subs /;

  await leg("F1", async () => {
    const run = async interleave => {
      const w = stripeWorld();
      const p = await stripeBuy(w, [[S_PRICE.leadYear, 1], [S_PRICE.deskYear, 3]]);
      w.clock.now = T0 + HOUR;
      const re = refundWhole(w, p.inv);
      let mid = null, rs = null;
      if (interleave) {
        const pause = w.db.pauseAfter(REFUND_READ);
        const inflight = w.post(re);
        await pause.reached;
        const before = w.sub(p.sub.id).updated_at;
        const se = sEvent("customer.subscription.updated", p.sub.id);
        rs = await w.post(se);
        mid = { status: w.outcome(se), updatedAt: [before, w.sub(p.sub.id).updated_at] };
        pause.release();
        await inflight;
      } else await w.post(re);
      const first = w.outcome(re), again = await w.post(re);
      return { bought: !!p.id && w.outcome(p.e) === "applied", first, again, refunded: w.licence(p.id).refunded, rs, mid };
    };
    const a = await run(false);
    ck(a.bought && a.refunded === 1, "F1a control: a full refund delivered alone ends the sole-source licence: " + JSON.stringify(a));
    const b = await run(true);
    ck(b.bought && b.refunded === 1, "F1b a full refund paused after its read, a status update applied in the gap, then finished and delivered again, "
      + "still ends the sole-source licence (or stays retryable until it does): " + JSON.stringify(b));
  });

  await leg("F2", async () => {
    const run = async disputeFirst => {
      const w = stripeWorld();
      const buyer = w.person();
      const c = checkout(w, buyer.code, [[S_PRICE.leadYear, 1], [S_PRICE.deskYear, 3]]);
      const ch = w.stripe.charges.get(c.inv._charge);
      const du = { id: sid("du"), object: "dispute", status: "lost", charge: ch.id, amount: ch.amount };
      await w.post(sEvent("checkout.session.completed", c.session.id));
      const pe = sEvent("invoice.paid", c.inv.id), de = sEvent("charge.dispute.closed", du.id);
      /* The dispute exists at Stripe, and marks its charge disputed, from the moment it is lost: after the invoice in the one order, before it in the other. */
      const lose = () => { w.stripe.disputes.set(du.id, du); ch.disputed = true; };
      for (const e of disputeFirst ? [de, pe] : [pe, de]) { if (e === de) lose(); await w.post(e); }
      const paid = w.paidOf(buyer.person);
      return { payment: w.outcome(pe), dispute: w.outcome(de), chargeRefundedFlag: ch.refunded, live: paid.filter(l => l.refunded === 0).length, paid: paid.length };
    };
    const a = await run(false);
    ck(a.payment === "applied" && a.dispute === "applied" && a.paid === 1 && a.live === 0,
      "F2a control: invoice paid, then a dispute lost whole, leaves no paid licence in force: " + JSON.stringify(a));
    const b = await run(true);
    ck(b.live === 0 && b.live === a.live, "F2b a dispute lost whole delivered before its invoice (the charge's refunded flag still false) leaves, "
      + "as the other order does, no paid licence in force: " + JSON.stringify({ invoiceFirst: a, disputeFirst: b }));
  });

  await leg("F3", async () => {
    const setup = async () => {
      const w = stripeWorld();
      const p = await stripeBuy(w, [[S_PRICE.deskMonth, 2]], T0 + 30 * DAY);
      p.sub.items = subItems([[S_PRICE.deskMonth, 3]]);
      const r1 = invoice(w, p.sub, T0 + 30 * DAY, "subscription_update");
      p.sub.items = subItems([[S_PRICE.deskMonth, 5]]);
      const r2 = invoice(w, p.sub, T0 + 30 * DAY, "subscription_update");
      const e2 = sEvent("invoice.paid", r2.id), e1 = sEvent("invoice.paid", r1.id);
      await w.post(e2); await w.post(e1);
      const parts = w.db.raw.prepare("SELECT tag, desk_added FROM orders WHERE sub = ? AND part_of IS NOT NULL").all(p.sub.id)
        .map(o => (o.tag.endsWith(r1.id) ? "r1" : o.tag.endsWith(r2.id) ? "r2" : "period") + ":" + o.desk_added);
      return { w, p, r1, r2, risen: w.licence(p.id).seats, outs: [w.outcome(e2), w.outcome(e1)], parts };
    };
    const refund = async (s, inv) => { const e = refundWhole(s.w, inv); await s.w.post(e); return { outcome: s.w.outcome(e), desks: s.w.licence(s.p.id).seats }; };
    const a = await setup();
    ck(a.risen === 5 && a.outs.every(o => o === "applied"), "F3a control: rises to 3 then 5 desks, the later delivered first, leave 5 desks: "
      + JSON.stringify({ desks: a.risen, outcomes: a.outs, desksAdded: a.parts }));
    const ra = await refund(a, a.r1);
    ck(ra.desks === 4, "F3b a full refund of the first rise (2 to 3) takes off its 1 desk, leaving 4: " + JSON.stringify(Object.assign(ra, { desksAdded: a.parts })));
    const b = await setup();
    const rb = await refund(b, b.r2);
    ck(rb.desks === 3, "F3c a full refund of the second rise alone (3 to 5) takes off its 2 desks, leaving 3: " + JSON.stringify(Object.assign(rb, { desksAdded: b.parts })));
  });

  await leg("F13", async () => {
    const run = async corrected => {
      const w = paddleWorld();
      const b = await signin(w, "f13-b" + (corrected ? "-c" : ""), "acme.example");
      const sub = pSubscription(w, UNHELD_CODE, [[P_PRICE.leadMonth, 1], [P_PRICE.deskMonth, 2]]);
      const txn = pTransaction(w, sub, T0 + 30 * DAY);
      const he = pEvent("transaction.completed", { id: txn.id });
      await w.post(he);
      const made = await K.AT.makeAttachSql({ owner: b.me, org: "Acme by release", provider: "google", domain: "acme.example", orgKeyed: ORG_ACME,
        seats: 3, order: "REL-" + (++tick), payPeriodEnd: "2026-12-14", paddleSub: sub.id, paddleTxn: txn.id, paddleBuyer: b.me }, w.clock.now);
      w.db.raw.exec(made.sql);
      if (corrected) sub.custom_data = { etiuda_code: b.me };
      const lic = (w.paidOf(b.person)[0] || {});
      w.clock.now = T0 + 30 * DAY;
      const ren = pTransaction(w, sub, T0 + 60 * DAY, { origin: "subscription_recurring" });
      const re = pEvent("transaction.completed", { id: ren.id }, w.clock.now);
      const st = await w.post(re);
      /* The subscription's own paid date, not the licence's: the release may date the licence further than the period it paid. */
      const row = w.db.raw.prepare("SELECT paid_until FROM pay_subs WHERE provider = 'paddle' AND sub = ?").get(sub.id) || {};
      return { held: w.outcome(he), released: !!lic.id, renewal: [st, w.outcome(re)], extended: row.paid_until === T0 + 60 * DAY + GRACE };
    };
    const a = await run(true);
    ck(a.held === "held:unknown-code" && a.released && a.renewal[1] === "applied" && a.extended,
      "F13a control: a held purchase released to its buyer, the provider's code then corrected, renews: " + JSON.stringify(a));
    const b = await run(false);
    ck(b.held === "held:unknown-code" && b.released && b.renewal[1] === "applied" && b.extended,
      "F13b a held purchase released to its buyer with the provider's code left as it was still renews on the release's binding: " + JSON.stringify(b));
  });
}

/* ---- the plants: each mend planted out in a scratch copy of the service turns its own leg red ------------------------------------- */

const PLANTS_OFF = process.env.ETIUDA_PLANTS === "off";
const SCRATCH = path.join(ROOT, "scratch", "licence-pay-order-legs");
const PLANT_FILES = ["core.mjs", "requests.mjs", "schema.sql", "pay.mjs", "pay-paddle.mjs", "pay-stripe.mjs", "attach.mjs", "erase.mjs", "keep.mjs", "mail.mjs", "scripts/attach-seats.mjs"];
/* One plant a mend: each puts back the fault its leg names. */
const PLANTS = [
  { name: "pay-refund-changed", reds: ["F1b"], subs: [["pay.mjs", "THEN 'once' ELSE NULL END\")])); /* plant:pay-refund-changed */", "THEN 'once' ELSE 'held:changed' END\")]));"]] },
  { name: "stripe-dispute-lost-payment", reds: ["F2b"], marks: [["pay-stripe.mjs", "/* plant:stripe-dispute-lost-payment */", ""]] },
  { name: "pay-refund-own-count", reds: ["F3b", "F3c"], marks: [["pay.mjs", "/* plant:pay-refund-own-count */", "      if (false) {"]] },
  { name: "pay-rise-own-count", reds: ["F3b", "F3c"], marks: [["pay.mjs", "/* plant:pay-rise-own-count */", "        + \"\""]] },
  { name: "paddle-release-binding", reds: ["F13b"], marks: [["pay-paddle.mjs", "/* plant:paddle-release-binding */", "    const code = cd.etiuda_code;"]] },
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
  if (!PLANTS_OFF) dropScratch(SCRATCH, "licence-pay-order");
}

async function main() {
  const realFetch = globalThis.fetch;
  let net = 0;
  globalThis.fetch = async () => { net++; throw new Error("no leg reaches the network"); };
  try { await legs(check); } finally { globalThis.fetch = realFetch; }
  check(net === 0, "F0 no leg reached the network: " + net);
  await judgePlants(async (mods, ck) => {
    const real = K;
    K = mods;
    globalThis.fetch = async () => { throw new Error("no leg reaches the network"); };
    try { await legs(ck); } finally { K = real; globalThis.fetch = realFetch; }
  });
  process.stdout.write("#counts checks=" + asserted + " skipped=0 failed=" + failed + " expected=" + EXPECTED + " plants=" + plantsJudged + " plants-failed=" + plantsFailed + NL);
  if (asserted !== EXPECTED) {
    process.stderr.write("SUITE DID NOT COMPLETE: " + asserted + " of " + EXPECTED + " checks ran" + NL);
    return 78;
  }
  process.stdout.write(NL + "licence-pay-order  " + asserted + " assertion(s), " + failed + " failure(s), " + plantsJudged + " plant(s) judged, " + plantsFailed + " failed" + NL);
  return Math.min(failed + plantsFailed, 77);
}

main().then(c => process.exit(c), e => { process.stderr.write(String(e && e.stack || e) + NL); process.exit(2); });
