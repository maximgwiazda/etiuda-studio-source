/* THE OPERATOR'S ATTACH AND THE TRIAL RULES, IN NODE.
 *
 *     ETIUDA_PLANTS=off node tests/licence-ops-trials.mjs
 *
 * service/licence/ is run over the pinned engine's forms against the stand-in D1 (tests/d1-stand-in.mjs), with Google's published keys and
 * Paddle's API faked as tests/licence-paddle.mjs fakes them. No wrangler, no network, no Paddle account. Each ASSERT leg's mend has a plant
 * (PLANTS) that puts its fault back in a scratch copy of the service and must turn it red; ETIUDA_PLANTS=off only finds each plant's lines.
 *
 * TWO KINDS OF LEG, told apart by their names.
 *   ASSERT  the behaviour the service should have; a red leg is a fault.
 *   RECORD  what the service does today, written as the assertion, so a green leg says only that the record is still true. A change in
 *           what the service does turns a RECORD leg red, to be read as a decision and not as a fault.
 *
 *   T8   ASSERT  a held monthly subscription released onto a fresh licence with its provider period end and no licence dates, then
 *                cancelled and run out, leaves no paid licence and no grant past that period and its grace
 *   T10  ASSERT  the rendered SQL of one order applied twice attaches once; and a regenerated run of the same order id attaches once
 *   T9   RECORD  a provider trial completed at a total of zero is a paid licence to the trial's end plus the grace, with no collection
 *   T15  RECORD  the trial a sign-in starts, once per person and for both programs: each way a second one is, or is not, started
 *
 * Exit: the number of failed checks.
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
let CORE = await import(pathToFileURL(path.join(SERVICE, "core.mjs")).href);
let AT = await import(pathToFileURL(path.join(SERVICE, "scripts", "attach-seats.mjs")).href);
const L = await import("../src/licence.mjs");
let SCHEMA = fs.readFileSync(path.join(SERVICE, "schema.sql"), "utf8");

let asserted = 0, failed = 0, sink = null;
function ck(cond, line) {
  if (sink) return sink(cond, line);
  asserted++;
  if (cond) process.stdout.write("  ok   " + line + NL);
  else { failed++; process.stderr.write("  FAIL " + line + NL); }
}

/* ---- keys, the provider, the catalogue (as licence-paddle.mjs makes them) ------------------------------------------ */

const HOUR = 3600000, DAY = 24 * HOUR, GRACE = 14 * DAY;
const T0 = Date.UTC(2026, 10, 14, 9, 0, 0);
const sha = b => crypto.createHash("sha256").update(b).digest("hex");
function edKey() {
  const { privateKey } = crypto.generateKeyPairSync("ed25519");
  const pub = crypto.createPublicKey(privateKey).export({ type: "spki", format: "der" }).subarray(-32).toString("hex");
  return { pub, privateKey, id: "studio-" + sha(Buffer.from(pub, "hex")).slice(0, 16),
    der: privateKey.export({ type: "pkcs8", format: "der" }).toString("hex"),
    sign: bytes => crypto.sign(null, Buffer.from(bytes), privateKey).toString("hex") };
}
const ROOTK = edKey(), SERVICEK = edKey();
const delegation = at => L.createTestDelegation({ key: { id: SERVICEK.id, pub: SERVICEK.pub }, may: ["licence", "relay-grant"],
  from: at - 10 * DAY, until: at + 300 * DAY }, ROOTK.privateKey, "etiuda-root-test");
const HASHK = crypto.randomBytes(32).toString("hex");
const hmacHex = (key, kind, value) => crypto.createHmac("sha256", Buffer.from(key, "hex")).update(kind + NL + value).digest("hex");
const ORG_ACME = hmacHex(HASHK, "etiuda-licence-org", "google" + NL + "acme.example");
const personOf = sub => hmacHex(HASHK, "etiuda-licence-person", "https://accounts.google.com" + NL + sub);

const GOOGLE_CLIENT = "123456789012-a1b2c3d4e5f6g7h8.apps.googleusercontent.com";
const GOOGLE_JWKS = "https://www.googleapis.com/oauth2/v3/certs";
const RSA = (() => { const k = crypto.generateKeyPairSync("rsa", { modulusLength: 2048 }); return { privateKey: k.privateKey, kid: "g-ops-1",
  jwk: Object.assign(k.publicKey.export({ format: "jwk" }), { kid: "g-ops-1", alg: "RS256", use: "sig" }) }; })();
const b64u = b => Buffer.from(b).toString("base64url");
function googleToken(clock, sub, nonce, hd, extra) {
  const now = Math.floor(clock.now / 1000);
  const claims = Object.assign({ iss: "https://accounts.google.com", azp: GOOGLE_CLIENT, aud: GOOGLE_CLIENT, sub, iat: now, exp: now + 3600, nonce }, extra || {});
  if (hd) claims.hd = hd;
  const h = b64u(JSON.stringify({ alg: "RS256", kid: RSA.kid, typ: "JWT" })), p = b64u(JSON.stringify(claims));
  return h + "." + p + "." + b64u(crypto.sign("sha256", Buffer.from(h + "." + p), RSA.privateKey));
}

const pid = prefix => prefix + "_" + crypto.randomBytes(20).toString("hex").replace(/[^a-z0-9]/g, "").slice(0, 26).padEnd(26, "0");
const PRICE = { leadMonth: pid("pri"), deskMonth: pid("pri") };
const PRICES = { [PRICE.leadMonth]: "seat", [PRICE.deskMonth]: "seat" };
const CYCLE = { interval: "month", frequency: 1 };
const SECRET = "pdl_ntfset_01jfakesecretforthelegsonly_" + crypto.randomBytes(12).toString("hex");
const API_KEY = "pdl_sdbx_apikey_01jfakelegkey_" + crypto.randomBytes(12).toString("hex");
const SANDBOX = "https://sandbox-api.paddle.com";

function fakePaddle() {
  const st = { txns: new Map(), subs: new Map() };
  const json = (status, doc) => new Response(JSON.stringify(doc), { status, headers: { "content-type": "application/json" } });
  st.answer = async (url, init) => {
    if (init.redirect !== "manual" || init.method !== "GET" || (init.headers || {}).authorization !== "Bearer " + API_KEY) return json(403, { error: { code: "forbidden" } });
    const u = new URL(url);
    let m;
    if ((m = /^\/transactions\/(txn_[a-z0-9]{26})$/.exec(u.pathname))) return st.txns.has(m[1]) ? json(200, { data: st.txns.get(m[1]), meta: {} }) : json(404, { error: {} });
    if ((m = /^\/subscriptions\/(sub_[a-z0-9]{26})$/.exec(u.pathname))) return st.subs.has(m[1]) ? json(200, { data: st.subs.get(m[1]), meta: {} }) : json(404, { error: {} });
    if (u.pathname === "/adjustments") return json(200, { data: [], meta: {} });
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
    throw new Error("no fake answers " + url);
  };
  const service = CORE.makeService({ rules: W.RULES, roots: [ROOTK.pub], clock: () => clock.now, fetch, paddleTimeoutMs: 150 });
  const env = { DB: db, COMPUTER_KEYS: "off", SERVICE_KEY: SERVICEK.der, DELEGATION: JSON.stringify(delegation(T0)), HASH_KEY: HASHK,
    PROVIDERS: JSON.stringify([{ id: "google", clientId: GOOGLE_CLIENT }]), PADDLE_WEBHOOK_SECRET: SECRET, PADDLE_API_KEY: API_KEY,
    PADDLE_ENV: "sandbox", PADDLE_PRICES: JSON.stringify(PRICES), PAY_PROVIDERS: "paddle" };
  const w = { clock, db, paddle, env, service };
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
    return res.status;
  };
  /* The service key's delegation has a bounded life: a leg that moves the clock far issues a new one around the new time. */
  w.redelegate = () => { env.DELEGATION = JSON.stringify(delegation(clock.now)); };
  w.outcome = ev => (db.raw.prepare("SELECT outcome FROM pay_events WHERE event_id = ?").get(ev.event_id) || {}).outcome;
  w.licence = id => db.raw.prepare("SELECT * FROM licences WHERE id = ?").get(id);
  w.paidOf = person => db.raw.prepare("SELECT * FROM licences WHERE owner = ? AND trial_ends IS NULL ORDER BY id").all(person);
  return w;
}

/** A person signs in to Studio with Google: {lead, me, person, status, body}. `extra` adds claims to the token. */
async function signin(w, sub, hd, extra) {
  const lead = edKey(), seed = crypto.randomBytes(32).toString("hex"), t = w.clock.now + (++tick);
  const idToken = googleToken(w.clock, sub, await RQ.signinNonce(lead.pub, seed), hd, extra);
  const r = await w.call("signin", { provider: "google", idToken, lead: lead.pub, t, seed,
    sig: lead.sign(RQ.signinBytes({ provider: "google", tokenHash: await RQ.tokenHash(idToken), lead: lead.pub, t })) });
  const me = r.body && r.body.me;
  const p = me ? w.db.raw.prepare("SELECT person FROM persons WHERE code = ?").get(me) : null;
  return { lead, me, person: p && p.person, status: r.status, body: r.body };
}
/** A desk signs its person in itself. */
async function deskSignin(w, sub, hd) {
  const desk = edKey(), seed = crypto.randomBytes(32).toString("hex"), t = w.clock.now + (++tick);
  const idToken = googleToken(w.clock, sub, await RQ.signinNonce(desk.pub, seed), hd);
  const r = await w.call("signin/desk", { provider: "google", idToken, desk: desk.pub, t, seed,
    sig: desk.sign(RQ.signinDeskBytes({ provider: "google", tokenHash: await RQ.tokenHash(idToken), desk: desk.pub, t })) });
  return { status: r.status, body: r.body };
}
/** The person asking to be erased (person/erase), the token bound to a fresh key. */
async function erase(w, sub, hd) {
  const key = edKey(), seed = crypto.randomBytes(32).toString("hex"), t = w.clock.now + (++tick);
  const idToken = googleToken(w.clock, sub, await RQ.signinNonce(key.pub, seed), hd);
  return w.call("person/erase", { provider: "google", idToken, key: key.pub, seed, t,
    sig: key.sign(RQ.personEraseBytes({ provider: "google", tokenHash: await RQ.tokenHash(idToken), key: key.pub, t })) });
}
/** The same person signing in again on the same Studio key, as a renewal (the seat's proof lapses after 30 days). */
async function renewSignin(w, sub, hd, lead) {
  const seed = crypto.randomBytes(32).toString("hex"), t = w.clock.now + (++tick);
  const idToken = googleToken(w.clock, sub, await RQ.signinNonce(lead.pub, seed), hd);
  return w.call("signin", { provider: "google", idToken, lead: lead.pub, t, seed,
    sig: lead.sign(RQ.signinBytes({ provider: "google", tokenHash: await RQ.tokenHash(idToken), lead: lead.pub, t })) });
}
async function quietCheck(w, lead) {
  const t = w.clock.now + (++tick);
  return w.call("check", { lead: lead.pub, t, sig: lead.sign(RQ.checkBytes({ lead: lead.pub, t })) });
}

/* ---- Paddle's side of a purchase ---------------------------------------------------------------------------------------- */

const iso = ms => new Date(ms).toISOString();
const UNHELD_CODE = "ZZZZ0000ZZZZ0000";
const subscription = (w, code, items, o) => {
  const s = Object.assign({ id: pid("sub"), status: "active", custom_data: { etiuda_code: code },
    items: items.map(([price, quantity]) => ({ status: "active", quantity, price: { id: price, billing_cycle: CYCLE } })), scheduled_change: null }, o || {});
  w.paddle.subs.set(s.id, s);
  return s;
};
const transaction = (w, sub, ends, o) => {
  const t = Object.assign({ id: pid("txn"), status: "completed", origin: "web", subscription_id: sub.id, custom_data: Object.assign({}, sub.custom_data),
    billing_period: { starts_at: iso(ends - 30 * DAY), ends_at: iso(ends) }, items: sub.items.map(i => ({ price: i.price, quantity: i.quantity })) }, o || {});
  w.paddle.txns.set(t.id, t);
  return t;
};
const event = (type, data) => ({ event_id: pid("evt"), event_type: type, occurred_at: iso(T0), notification_id: pid("ntf"), data });
const attachOpts = (code, o) => Object.assign({ owner: code, org: "Acme by invoice", provider: "google", domain: "acme.example", orgKeyed: ORG_ACME,
  seats: 3, order: "INV-OPS-" + (++tick) }, o || {});

async function legs() {
  const leg = async (name, fn) => { try { await fn(); } catch (e) { ck(false, name + " threw: " + (e && e.stack || e).toString().split(NL).slice(0, 3).join(" | ")); } };

  /* ---- T8 ------------------------------------------------------------------------------------------------------------------- */

  await leg("T8", async () => {
    /* A held monthly payment (the buyer's code unknown to the service) is released by the operator onto a fresh licence. */
    const run = async (extra) => {
      const w = world();
      const who = "t8-" + (++tick), b = await signin(w, who, "acme.example");
      const sub = subscription(w, UNHELD_CODE, [[PRICE.leadMonth, 1], [PRICE.deskMonth, 2]]);
      const txn = transaction(w, sub, T0 + 30 * DAY);
      const held = event("transaction.completed", { id: txn.id });
      await w.post(held);
      const made = await AT.makeAttachSql(attachOpts(b.me, Object.assign({ seats: 3, payPeriodEnd: "2026-12-14", paddleSub: sub.id, paddleTxn: txn.id, paddleBuyer: b.me }, extra)), w.clock.now);
      w.db.raw.exec(made.sql);
      const lic = w.paidOf(b.person)[0] || {};
      const row = w.db.raw.prepare("SELECT paid_until, status FROM pay_subs WHERE sub = ?").get(sub.id) || {};
      sub.status = "canceled";
      const cancelStatus = await w.post(event("subscription.canceled", { id: sub.id }));
      const subEnd = row.paid_until;
      w.clock.now = subEnd + GRACE + DAY;
      const again = await renewSignin(w, who, "acme.example", b.lead);
      const check = await quietCheck(w, b.lead);
      const after = w.licence(lic.id) || {};
      return { held: w.outcome(held), cancelStatus, subEnd, licenceEnd: after.paid_until, again: again.body || {}, againStatus: again.status, check: check.body || {}, status: check.status, now: w.clock.now };
    };
    const d = x => Math.round((x - T0) / DAY * 10) / 10;
    const r = await run({});
    const said = x => ({ licence: x.licence ? "handed" : x.licence, grant: x.grant ? "handed" : x.grant, ended: x.ended });
    const none = x => x.licence === null && x.grant === null;
    ck(r.held === "held:unknown-code" && r.cancelStatus === 200 && r.againStatus === 200 && none(r.again) && r.status === 200 && none(r.check),
      "T8a ASSERT a held monthly subscription released with --pay-period-end and no --paid-until, then cancelled and run past its paid end and the 14 days, leaves no licence and no grant at the next sign-in and check: "
      + JSON.stringify({ held: r.held, subscriptionEndsDay: d(r.subEnd), licenceEndsDay: d(r.licenceEnd), nowDay: d(r.now), signin: said(r.again), check: said(r.check) }));
    /* The control: with --paid-until named as well (the licence ends the same day as the subscription), the same course ends the licence, so the leg can be green. */
    const c = await run({ paidUntil: "2026-12-14" });
    ck(c.held === "held:unknown-code" && c.againStatus === 200 && none(c.again) && c.status === 200 && none(c.check),
      "T8b control: the same release with --paid-until named as well leaves no licence and no grant past the paid end and the 14 days: "
      + JSON.stringify({ subscriptionEndsDay: d(c.subEnd), licenceEndsDay: d(c.licenceEnd), nowDay: d(c.now), signin: said(c.again), check: said(c.check) }));
  });

  /* ---- T10 ------------------------------------------------------------------------------------------------------------------ */

  await leg("T10", async () => {
    const setup = async () => {
      const w = world();
      const owner = await signin(w, "t10-" + (++tick), "acme.example");
      const first = await AT.makeAttachSql(attachOpts(owner.me, { seats: 3, paidUntil: "2027-06-30", order: "INV-T10-A" }), w.clock.now);
      w.db.raw.exec(first.sql);
      const lic = w.paidOf(owner.person)[0] || {};
      return { w, owner, lic, first };
    };
    const seatsOf = (w, id) => (w.licence(id) || {}).seats;
    const orders = (w, tag) => w.db.raw.prepare("SELECT COUNT(*) AS n FROM orders WHERE tag = ?").get(tag).n;

    /* a: an order adding two seats to an existing three, its identical SQL applied twice. */
    const a = await setup();
    const add = await AT.makeAttachSql(attachOpts(a.owner.me, { seats: 2, order: "INV-T10-B", run: "run-t10-b" }), a.w.clock.now);
    const before = seatsOf(a.w, a.lic.id);
    a.w.db.raw.exec(add.sql);
    const once = seatsOf(a.w, a.lic.id);
    a.w.db.raw.exec(add.sql);
    const twice = seatsOf(a.w, a.lic.id);
    ck(before === 3 && once === 5 && orders(a.w, add.tag) === 1 && twice === 5,
      "T10a ASSERT the same rendered SQL of an order adding 2 seats to 3, applied twice, records one order and leaves 5 seats: "
      + JSON.stringify({ before, afterFirst: once, afterSecond: twice, orderRows: orders(a.w, add.tag) }));

    /* b: the SQL that made the licence, replayed. */
    const b = await setup();
    const first1 = seatsOf(b.w, b.lic.id);
    b.w.db.raw.exec(b.first.sql);
    const replayed = seatsOf(b.w, b.lic.id);
    ck(first1 === 3 && replayed === 3 && orders(b.w, b.first.tag) === 1,
      "T10b ASSERT the SQL that made a licence of 3 seats, replayed once more, leaves 3 seats and one order: "
      + JSON.stringify({ afterFirst: first1, afterReplay: replayed, orderRows: orders(b.w, b.first.tag) }));

    /* c: the different case the finding names, the same order id regenerated with a fresh run id. */
    const c = await setup();
    const mk = run => AT.makeAttachSql(attachOpts(c.owner.me, { seats: 2, order: "INV-T10-C", run }), c.w.clock.now);
    c.w.db.raw.exec((await mk("run-c-1")).sql);
    c.w.db.raw.exec((await mk("run-c-2")).sql);
    const regen = seatsOf(c.w, c.lic.id);
    ck(regen === 5 && orders(c.w, "attach:INV-T10-C") === 1,
      "T10c control: the same order id regenerated with a fresh run id adds once: " + JSON.stringify({ seats: regen, orderRows: orders(c.w, "attach:INV-T10-C") }));
  });

  /* ---- T9 ------------------------------------------------------------------------------------------------------------------- */

  await leg("T9", async () => {
    const w = world();
    const buyer = await signin(w, "t9-trial", "acme.example");
    const buyerTrial = w.db.raw.prepare("SELECT id, trial_ends FROM licences WHERE trial_ends IS NOT NULL AND owner = ?").get(buyer.person) || {};
    const sub = subscription(w, buyer.me, [[PRICE.leadMonth, 1], [PRICE.deskMonth, 2]], { status: "trialing" });
    sub.items.forEach(i => { i.status = "trialing"; });
    const trialEnds = T0 + 14 * DAY;
    const txn = transaction(w, sub, trialEnds, { details: { totals: { total: "0", grand_total: "0" } } });
    const ev = event("transaction.completed", { id: txn.id });
    const status = await w.post(ev);
    const lic = w.paidOf(buyer.person)[0] || {};
    const trialAfter = (w.licence(buyerTrial.id) || {}).trial_ends;
    const day = x => Math.round((x - T0) / DAY * 10) / 10;
    ck(status === 200 && w.outcome(ev) === "zero-total:no-discount" && lic.seats === 3 && lic.paid_until === trialEnds + GRACE
      && trialAfter <= T0 + 1000,
      "T9a RECORD a zero-total transaction of a trialing subscription is applied at once: a paid licence to the trial's end plus 14 days (day " + day(lic.paid_until) + "), the buyer's own internal trial ended at the same time: "
      + JSON.stringify({ outcome: w.outcome(ev), seats: lic.seats, paidUntilDay: day(lic.paid_until), internalTrialEndedAtDay: day(trialAfter), wasDay: day(buyerTrial.trial_ends) }));

    /* The first collection fails: the provider calls the subscription past due after the trial, and no transaction of money follows. */
    w.clock.now = T0 + 15 * DAY;
    sub.status = "past_due";
    const upd = await w.post(event("subscription.updated", { id: sub.id }));
    const d15 = await quietCheck(w, buyer.lead), b15 = d15.body || {};
    const afterUpd = w.paidOf(buyer.person)[0] || {};
    ck(upd === 200 && d15.status === 200 && !!b15.licence && !!b15.grant && b15.grant.paid === true && afterUpd.paid_until === trialEnds + GRACE && afterUpd.seats === 3,
      "T9b RECORD on day 15 of the 14-day trial, the subscription past due and no collection made, the check still hands the licence and a paid grant, seats unchanged: "
      + JSON.stringify({ update: upd, licence: !!b15.licence, grantPaid: b15.grant && b15.grant.paid, paidUntilDay: day(afterUpd.paid_until), seats: afterUpd.seats }));

    w.clock.now = trialEnds + GRACE;
    const d28 = await quietCheck(w, buyer.lead), b28 = d28.body || {};
    ck(d28.status === 200 && b28.licence === null && b28.grant === null && b28.ended === "expired",
      "T9c RECORD at the trial's end plus 14 days (day 28) the check answers ended \"expired\": " + JSON.stringify({ licence: b28.licence, grant: b28.grant, ended: b28.ended }));
  });

  /* ---- T15 ------------------------------------------------------------------------------------------------------------------ */

  await leg("T15", async () => {
    const RET = CORE.RETENTION_MS || 365 * DAY;
    const trialRows = (w, p) => w.db.raw.prepare("SELECT trial_unit, trial_ends, desk_only FROM licences WHERE trial_unit IN (?, ?) ORDER BY id").all("person:" + p, "desk:" + p);
    const day = ms => Math.round((ms - T0) / DAY);
    /* What a Studio sign-in answered, read at the clock it was made on: a trial running with a grant, a trial had and ended, or a refusal. */
    const kind = (w, r) => (r.status === 200 && r.body && r.body.trial ? (r.body.trial.ends > w.clock.now && !!r.body.grant ? "trial-running" : "trial-had") : r.status + ":" + (r.body && r.body.reason));
    const brief = (w, r) => kind(w, r) + (r.status === 200 && r.body && r.body.trial ? " (ends day " + day(r.body.trial.ends) + ", now day " + day(w.clock.now) + ")" : "");
    /* The state every case starts from: a person who signed in, ran out the fourteen days, and signed in once more. */
    const exhaust = async (w, sub, hd) => {
      const first = await signin(w, sub, hd), firstKind = brief(w, first);
      w.clock.now += 15 * DAY;
      const same = await signin(w, sub, hd);
      return { first, firstKind, same, sameKind: brief(w, same) };
    };
    const started = (w, r) => kind(w, r) === "trial-running" && r.body.trial.ends === w.clock.now + 14 * DAY;

    /* a: the same person again. */
    { const w = world(); const e = await exhaust(w, "t15a", "acme.example");
      ck(e.firstKind.startsWith("trial-running") && kind(w, e.same) === "trial-had" && e.same.body.trial.ends === e.first.body.trial.ends && trialRows(w, personOf("t15a")).length === 1,
        "T15a RECORD the same provider identity signing in again after its fourteen days has the same ended trial, not a new one: " + e.firstKind + " | then " + e.sameKind); }

    /* b: another provider identity of the same human, here a personal Google account (no Workspace domain). */
    { const w = world(); const e = await exhaust(w, "t15b-work", "acme.example");
      const other = await signin(w, "t15b-private", undefined);
      ck(started(w, other) && trialRows(w, personOf("t15b-work")).length === 1 && trialRows(w, personOf("t15b-private")).length === 1,
        "T15b RECORD another provider identity (a personal Google account) after the first ran out starts a full 14-day trial of its own: " + e.sameKind + " | other identity " + brief(w, other)); }

    /* c: another person in the same organisation (same domain). */
    { const w = world(); const e = await exhaust(w, "t15c-one", "acme.example");
      const other = await signin(w, "t15c-two", "acme.example");
      ck(started(w, other) && other.person !== e.first.person,
        "T15c RECORD another person in the same organisation after the first ran out starts a full 14-day trial of their own: " + e.sameKind + " | other person " + brief(w, other)); }

    /* d: the original identity, after the retention purge has removed its trial row. */
    { const w = world(); const e = await exhaust(w, "t15d", "acme.example");
      const ends = e.first.body.trial.ends, p = personOf("t15d");
      w.clock.now = ends + RET - HOUR;
      w.redelegate();
      await CORE.purgeRetention(w.db, w.clock.now);
      const inside = trialRows(w, p).length;
      const hourBefore = await signin(w, "t15d", "acme.example");
      w.clock.now = ends + RET + HOUR;
      w.redelegate();
      await CORE.purgeRetention(w.db, w.clock.now);
      const purged = trialRows(w, p).length;
      const back = await signin(w, "t15d", "acme.example");
      ck(inside === 1 && kind(w, hourBefore) !== "trial-running" && purged === 0 && started(w, back),
        "T15d RECORD the original identity: an hour before the retention purge (" + RET / DAY + " days after the trial ended) it has no new trial, an hour after it starts a full 14-day one: "
        + JSON.stringify({ trialRowsBeforePurge: inside, hourBefore: kind(w, hourBefore), trialRowsAfterPurge: purged, after: brief(w, back) })); }

    /* e: erasing the account while the provider identity stays the same. */
    { const w = world(); await exhaust(w, "t15e", "acme.example");
      const erased = await erase(w, "t15e", "acme.example");
      const rows = trialRows(w, personOf("t15e")).length;
      const again = await signin(w, "t15e", "acme.example");
      ck(erased.status === 200 && rows === 1 && kind(w, again) === "403:no-licence",
        "T15e RECORD erasing the account (the provider identity unchanged) keeps the trial's mark, and signing in again is refused no-licence, no new trial: "
        + JSON.stringify({ erase: erased.status, trialRowsAfterErase: rows, again: brief(w, again) })); }

    /* f: an address changed with the provider identity unchanged. */
    { const w = world(); const e = await exhaust(w, "t15f", "acme.example");
      const changed = await signin(w, "t15f", "acme.example", { email: "new.name@acme.example", email_verified: true });
      ck(kind(w, changed) === "trial-had" && changed.body.trial.ends === e.first.body.trial.ends && trialRows(w, personOf("t15f")).length === 1,
        "T15f RECORD the same provider identity presenting a different address has the same ended trial, not a new one: " + e.sameKind + " | different address " + brief(w, changed)); }

    /* g: one trial for both programs: the desk starts none of its own once the Studio's has run out. */
    { const w = world(); await exhaust(w, "t15g", "acme.example");
      const desk = await deskSignin(w, "t15g", "acme.example");
      const rows = trialRows(w, personOf("t15g"));
      ck(desk.status === 200 && !(desk.body && desk.body.certificate) && rows.length === 1 && !rows.some(r => r.trial_ends > w.clock.now),
        "T15g RECORD after the trial ran out in Studio, the same person's first desk sign-in starts no second trial and is given no certificate: "
        + JSON.stringify({ desk: desk.status, certificate: !!(desk.body && desk.body.certificate), reason: desk.body && desk.body.reason,
          trialRows: rows.map(r => r.trial_unit.split(":")[0] + (r.trial_ends > w.clock.now ? " running" : " ended")) })); }
  });
}

/* ---- the plants: each mend planted out in a scratch copy of the service turns its own leg red ------------------------------------- */

const PLANTS_OFF = process.env.ETIUDA_PLANTS === "off";
const SCRATCH = path.join(ROOT, "scratch", "licence-ops-trials-legs");
const PLANT_FILES = ["core.mjs", "requests.mjs", "schema.sql", "pay.mjs", "pay-paddle.mjs", "pay-stripe.mjs", "attach.mjs", "erase.mjs", "keep.mjs", "mail.mjs", "scripts/attach-seats.mjs"];
/* One plant a mend: each puts back the fault its ASSERT leg names. */
const PLANTS = [
  { name: "attach-fresh-period-end", reds: ["T8a"], marks: [["scripts/attach-seats.mjs", "/* plant:attach-fresh-period-end */", "  const newPaid = paidNamed !== null ? paidNamed : at + YEAR;"]] },
  { name: "attach-replay-once", reds: ["T10a", "T10b"], marks: [["attach.mjs", "/* plant:attach-replay-once */",
    "  const G = q => \"EXISTS (SELECT 1 FROM orders WHERE tag = \" + q(o.tag) + \" AND run = \" + q(o.run) + \")\";"]] },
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
  if (!PLANTS_OFF) dropScratch(SCRATCH, "licence-ops-trials");
}

await legs();
const real = { CORE, AT, SCHEMA };
await judgePlants(async (mods, check) => {
  CORE = mods.core; AT = mods.AT; SCHEMA = mods.schema; sink = check;
  try { await legs(); } finally { ({ CORE, AT, SCHEMA } = real); sink = null; }
});
process.stdout.write(NL + "licence-ops-trials  " + asserted + " assertion(s), " + failed + " failure(s), " + plantsJudged + " plant(s) judged, " + plantsFailed + " failed" + NL);
process.exit(Math.min(failed + plantsFailed, 77));
