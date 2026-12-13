/* The licence's privacy clause held to what the service and the shells send. Not a gate until mended or ruled: a red leg here
 * is a finding. Each leg has a control that must be green whatever the finding is, so a red is the candidate and not the harness.
 *
 *   P1  The clause's list of what a pass carries, and nothing more: its form (kind, format, sig, via), lead, issued, until, paid;
 *       licence or seats.licence; freed or seats.freed, each exactly {key, at}; seats.live; seats.release; and, on a store grant,
 *       the person's `mark` in place of their seat code. The passes are the relay grants (grantFor in service/licence/core.mjs)
 *       and a store grant (store/studio); the leg reads every field of each, nested ones included, over the D1 stand-in, no network.
 *       P1r holds each field beyond the form to its reader in the pinned relay, P1g the relay's field lists to the readers' fields, and
 *       P1f the relay to refusing any other field.
 *   P2  The seat certificate held the same way to its own form's list, the person named by the mark and never by the code.
 *   P5  Studio's privacy paragraph against the engine's, which carries the exception for the customer's own AI service.
 *       Its candidate is counted not run while the clause waits on the owner's signature; its controls still run.
 *
 * The helpers below are copied from tests/licence-service.mjs, which runs its whole suite on import.
 *   node tests/privacy-sends.mjs
 */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import module from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import { standInD1 } from "./d1-stand-in.mjs";
import { readPin, engineRepo, readPinnedOrBuilt } from "../tools/engine-fetch.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const SERVICE = path.join(ROOT, "service", "licence");
const NL = "\n";

let asserted = 0, failed = 0, notRun = 0;
function check(cond, line) {
  asserted++;
  if (cond) process.stdout.write("  ok   " + line + NL);
  else { failed++; process.stderr.write("  FAIL " + line + NL); }
}

/* The pin's catalog-v2.js is an ES module in a folder whose package.json says CommonJS. */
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
const C = await import(pathToFileURL(path.join(SERVICE, "core.mjs")).href);
const RQ = await import(pathToFileURL(path.join(SERVICE, "requests.mjs")).href);
const AT = await import(pathToFileURL(path.join(SERVICE, "scripts", "attach-seats.mjs")).href);
const L = await import("../src/licence.mjs");
const SCHEMA = fs.readFileSync(path.join(SERVICE, "schema.sql"), "utf8");
const SHAPES = JSON.parse(fs.readFileSync(path.join(HERE, "fixtures", "signin-token-shapes.json"), "utf8"));

/* ---- keys, tokens, the world (copied from tests/licence-service.mjs) ------------------------------------------------ */

const HOUR = 3600000, DAY = 24 * HOUR;
const T0 = Date.UTC(2026, 10, 2, 9, 0, 0);
const sha = b => crypto.createHash("sha256").update(b).digest("hex");
function keyFrom(privateKey) {
  const pub = crypto.createPublicKey(privateKey).export({ type: "spki", format: "der" }).subarray(-32).toString("hex");
  return { pub, id: "studio-" + sha(Buffer.from(pub, "hex")).slice(0, 16), privateKey,
    der: privateKey.export({ type: "pkcs8", format: "der" }).toString("hex"),
    sign: bytes => crypto.sign(null, Buffer.from(bytes), privateKey).toString("hex") };
}
const newKey = () => keyFrom(crypto.generateKeyPairSync("ed25519").privateKey);
const ROOTK = newKey(), SERVICEK = newKey();
const DELEGATION = L.createTestDelegation({ key: { id: SERVICEK.id, pub: SERVICEK.pub }, may: ["licence", "relay-grant"],
  from: T0 - 10 * DAY, until: T0 + 300 * DAY }, ROOTK.privateKey, "etiuda-root-test");
const HASHK = crypto.randomBytes(32).toString("hex");
const hmac = (key, kind, value) => crypto.createHmac("sha256", Buffer.from(key, "hex"))
  .update(Buffer.concat([Buffer.from(kind + NL, "utf8"), Buffer.from(value, "utf8")])).digest("hex");

const MS = "microsoft", GOOG = "google";
const MS_JWKS = "https://login.microsoftonline.com/common/discovery/v2.0/keys", GOOGLE_JWKS = "https://www.googleapis.com/oauth2/v3/certs";
const MS_CLIENT = "00001111-aaaa-2222-bbbb-3333cccc4444", GOOGLE_CLIENT = "123456789012-a1b2c3d4e5f6g7h8.apps.googleusercontent.com";
const TENANT_A = "aaaabbbb-0000-cccc-1111-dddd2222eeee";
const MS_SERVICE = "55556666-cccc-7777-dddd-8888eeee9999";
const TEST_PROVIDERS = JSON.stringify([{ id: MS, clientId: MS_CLIENT, service: MS_SERVICE }, { id: GOOG, clientId: GOOGLE_CLIENT }]);
const msIss = tid => "https://login.microsoftonline.com/" + tid + "/v2.0";

function rsaKey(kid) {
  const { privateKey, publicKey } = crypto.generateKeyPairSync("rsa", { modulusLength: 2048 });
  const jwk = publicKey.export({ format: "jwk" });
  return { kid, privateKey, jwk: { kty: "RSA", use: "sig", kid, n: jwk.n, e: jwk.e } };
}
const RSA = { ms1: rsaKey("ms-key-1"), g1: rsaKey("g-key-1") };
function standInIdp() {
  const respond = (doc, maxAge) => new Response(JSON.stringify(doc), { status: 200,
    headers: { "content-type": "application/json", "cache-control": "public, max-age=" + maxAge } });
  return { fetch: async (url, init) => {
    if (!init || init.redirect !== "manual") throw new Error("the keys are fetched with redirect: manual");
    if (url === MS_JWKS) return respond({ keys: [Object.assign({}, RSA.ms1.jwk, { x5t: RSA.ms1.kid, issuer: "https://login.microsoftonline.com/{tenantid}/v2.0" })] }, 86400);
    if (url === GOOGLE_JWKS) return respond({ keys: [Object.assign({ alg: "RS256" }, RSA.g1.jwk)] }, 21600);
    throw new Error("no stand-in answers " + url);
  } };
}
const b64u = b => Buffer.from(b).toString("base64url");
function jwt(key, header, claims) {
  const h = b64u(JSON.stringify(header)), p = b64u(JSON.stringify(claims));
  return h + "." + p + "." + b64u(crypto.sign("sha256", Buffer.from(h + "." + p), key.privateKey));
}
function shaped(kind, w, f, over) {
  const now = Math.floor(w.clock.now / 1000);
  const fill = v => typeof v !== "string" ? v : v === "{now}" ? now : v === "{now+3600}" ? now + 3600
    : v.replace("{clientId}", f.clientId).replace("{tid}", f.tid || "").replace("{oid}", f.oid || "").replace("{sub}", f.sub)
      .replace("{nonce}", f.nonce || "").replace("{hd}", f.hd || "").replace("{uti}", crypto.randomBytes(16).toString("base64url"))
      .replace("{kid}", f.kid);
  const header = Object.fromEntries(Object.entries(SHAPES[kind].header).map(([k, v]) => [k, fill(v)]));
  const claims = Object.fromEntries(Object.entries(SHAPES[kind].claims).map(([k, v]) => [k, fill(v)]));
  if (!f.nonce) delete claims.nonce;
  if (kind === "google" && !f.hd) delete claims.hd;
  for (const [k, v] of Object.entries(over || {})) { if (v === undefined) delete claims[k]; else claims[k] = v; }
  return { header, claims };
}
const oidOf = sub => { const h = sha("oid\n" + sub); return [h.slice(0, 8), h.slice(8, 12), h.slice(12, 16), h.slice(16, 20), h.slice(20, 32)].join("-"); };
function msToken(w, o) {
  const key = RSA.ms1;
  const s = shaped("microsoft", w, { clientId: MS_CLIENT, tid: TENANT_A, oid: oidOf(o.sub), sub: o.sub, kid: key.kid });
  return jwt(key, s.header, s.claims);
}
function googleToken(w, o) {
  const key = RSA.g1;
  const s = shaped("google", w, { clientId: GOOGLE_CLIENT, sub: o.sub, kid: key.kid });
  return jwt(key, s.header, s.claims);
}
function msAccess(w, o) {
  const now = Math.floor(w.clock.now / 1000), key = RSA.ms1;
  const claims = { aud: MS_SERVICE, iss: msIss(TENANT_A), iat: now, nbf: now, exp: now + 3600, azp: MS_CLIENT, azpacr: "0", oid: oidOf(o.sub), scp: "Licence.Use",
    sub: sha("access-sub\n" + oidOf(o.sub)).slice(0, 43), tid: TENANT_A, uti: crypto.randomBytes(16).toString("base64url"), ver: "2.0", roles: o.roles };
  return jwt(key, { typ: "JWT", alg: "RS256", kid: key.kid }, claims);
}
const nonceFor = (lead, seed) => crypto.createHash("sha256").update("etiuda-licence-signin-nonce\n" + lead + "\n" + seed).digest("hex");
const seedFor = lead => crypto.createHash("sha256").update("seed\n" + lead).digest("hex");
function boundFor(w, lead, idToken) {
  const [h, p, s] = idToken.split(".");
  const header = JSON.parse(Buffer.from(h, "base64url").toString("utf8")), claims = JSON.parse(Buffer.from(p, "base64url").toString("utf8"));
  const key = Object.values(RSA).find(k => crypto.verify("sha256", Buffer.from(h + "." + p), crypto.createPublicKey({ key: k.jwk, format: "jwk" }), Buffer.from(s, "base64url")));
  const seed = seedFor(lead.pub);
  return { idToken: jwt(key, header, Object.assign(claims, { nonce: nonceFor(lead.pub, seed) })), seed };
}
function signinBody(w, lead, provider, idToken0, o) {
  const opts = o || {}, t = opts.t || w.clock.now;
  const { idToken, seed } = boundFor(w, lead, idToken0);
  const bytes = opts.access !== undefined
    ? RQ.signinManagedBytes({ provider, tokenHash: sha(idToken), accessHash: sha(opts.access), lead: lead.pub, t, member: undefined, seed, platform: undefined })
    : RQ.signinBytes({ provider, tokenHash: sha(idToken), lead: lead.pub, t, member: undefined, seed, platform: undefined });
  const body = { provider, idToken, lead: lead.pub, t, sig: lead.sign(bytes), seed };
  if (opts.access !== undefined) body.accessToken = opts.access;
  return body;
}

let ipN = 0;
const freshIp = () => "203.0.113." + ((++ipN % 250) + 1) + "-" + ipN;
function world() {
  const clock = { now: T0 };
  const db = standInD1(SCHEMA);
  const idp = standInIdp();
  const service = C.makeService({ rules: W.RULES, roots: [ROOTK.pub], clock: () => clock.now, fetch: (url, init) => idp.fetch(url, init) });
  const env = { DB: db, SERVICE_KEY: SERVICEK.der, DELEGATION: JSON.stringify(DELEGATION), HASH_KEY: HASHK, PROVIDERS: TEST_PROVIDERS };
  return { clock, db, env, service, hashKey: HASHK,
    async call(route, body) {
      const init = { method: "POST", headers: { "content-type": "application/json", "cf-connecting-ip": freshIp() }, body: JSON.stringify(body) };
      const res = await service.fetch(new Request("https://licence.test/licence/v1/" + route, init), env);
      const text = await res.text();
      let parsed = null;
      try { parsed = text ? JSON.parse(text) : null; } catch { parsed = null; }
      return { status: res.status, text, body: parsed };
    } };
}
const signin = (w, lead, provider, idToken, o) => w.call("signin", signinBody(w, lead, provider, idToken, o));
function checkBody(w, lead, t) { return { lead: lead.pub, t, sig: lead.sign(RQ.checkBytes({ lead: lead.pub, t, proofs: undefined })) }; }
async function attach(w, o) {
  /* One kind of seat: the order's seats are the lead seats and desk seats it once named apart. */
  const q = Object.assign({ provider: MS, org: "Acme Tools", seats: 5 }, o);
  q.orgKeyed = hmac(w.hashKey, "etiuda-licence-org", MS + NL + TENANT_A.toLowerCase());
  const r = await AT.makeAttachSql(q, w.clock.now);
  w.db.raw.exec(r.sql);
  return r;
}
const freedRow = (w, lic, key, at) => w.db.raw.prepare("INSERT INTO freed_desks (licence, desk_key, at) VALUES (?, ?, ?)").run(lic, key, at);
const deskKey = label => crypto.createHash("sha256").update("desk\n" + label).digest("hex");

/* A licence with its owner signed in, attached for tenant A; `entra` makes its seats follow Entra (the seat-counted pass). */
async function licenceOf(label, entra) {
  const w = world(), owner = newKey();
  const own = await signin(w, owner, MS, msToken(w, { sub: label + "-owner" }));
  const lic = await attach(w, Object.assign({ tenant: TENANT_A, order: "INV-" + label, owner: own.body.me }, entra ? { entraRoles: true } : {}));
  const id = w.db.raw.prepare("SELECT id FROM licences WHERE owner IS NOT NULL ORDER BY id DESC").get().id;
  return { w, owner, id, lic, entra: !!entra };
}
async function grantOf(f, label) {
  f.w.clock.now += 10;
  /* The seat-counted licence admits a lead by its Entra role; the ordinary one is led by its owner, signed in again. */
  const lead = f.entra ? newKey() : f.owner;
  const idt = msToken(f.w, { sub: label + (f.entra ? "-lead" : "-owner") });
  const s = await signin(f.w, lead, MS, idt, f.entra ? { access: msAccess(f.w, { sub: label + "-lead", roles: ["Etiuda.Lead"] }) } : {});
  freedRow(f.w, f.id, deskKey(label + "-desk"), f.w.clock.now - HOUR);
  f.w.clock.now += 10;
  const r = await f.w.call("check", checkBody(f.w, lead, f.w.clock.now));
  return { lead, signin: s, check: r, grant: r.body && r.body.grant };
}

/* ---- P1: what the signed pass carries beyond what the clause names ---------------------------------------------------- */

const FORM = ["kind", "format", "lead", "issued", "until", "paid", "sig", "via"];
/* The pass's fields beyond its form and the four facts, each kept only because the relay reads it to decide who gets in: `reads`, the
   text by which the pinned relay/core.cjs takes it from the grant, and `decides`, the planted line where what it took admits or refuses
   (the engine's relay legs bite each plant), which must hold `on`. The allowance below is built from this list alone, so a field allowed
   is a field read. */
const READERS = {
  "licence": { reads: "grant.licence", decides: "grant-licence-kept", on: "licence: grant.licence" },
  "freed": { reads: "freedLive(grant.freed)", decides: "freed-ordinary-read", on: "all.freed.find(" },
  "seats.licence": { reads: "grant.seats.licence", decides: "seat-cert", on: "[seats.licence]" },
  "seats.live": { reads: "grant.seats.live", decides: "seats-live-kept", on: "was.live > live" },
  "seats.freed": { reads: "grant.seats.freed", decides: "seats-freed-kept", on: "grant.seats.freed.map(" },
  "seats.release": { reads: "grant.seats.release === true", decides: "seats-release", on: "store.put(\"seatsOff\"" },
  "mark": { reads: "grant.mark", decides: "store-code-fits", on: "storeMark(team.secret, grant.mark)" },
};
const READ = Object.keys(READERS);
/* Why reader `r` is not in relay/core.cjs's text `core`, or null where it is: the text taken, and its decision planted on one line that
   holds its anchor. */
function readerWhy(core, r) {
  if (!core.includes(r.reads)) return "no " + r.reads;
  const lines = core.split(NL).filter(l => l.includes("/* plant:" + r.decides + " */"));
  if (lines.length !== 1) return "plant:" + r.decides + " on " + lines.length + " lines";
  return lines[0].includes(r.on) ? null : "plant:" + r.decides + " without " + r.on;
}
/* The relay's own field lists, read from relay/core.cjs's text, as paths beyond the form: GRANT_FIELDS's top level, the seats' fields
   (SEATS_FIELDS, its freed, RELEASE_FIELDS) and STORE_GRANT_FIELDS. Null where a list is not found. */
function relayPaths(core) {
  const list = name => { const m = new RegExp("\\b" + name + " = (\\[[^\\]]*\\])").exec(core); try { return m ? JSON.parse(m[1]) : null; } catch { return null; } };
  const grant = list("GRANT_FIELDS"), store = list("STORE_GRANT_FIELDS"), held = list("SEATS_FIELDS"), release = list("RELEASE_FIELDS");
  if (!grant || !store || !held || !release) return null;
  const seats = held.concat(core.includes("SEATS_FIELDS.concat([\"freed\"])") ? ["freed"] : [], release);
  return [...new Set(grant.filter(k => !FORM.includes(k) && k !== "seats").concat(seats.map(k => "seats." + k), store.filter(k => !FORM.includes(k))))].sort();
}
/* Where the relay's lists and READERS differ, each way, or "" where they are one list. */
function listsWhy(core) {
  const relay = relayPaths(core);
  if (!relay) return "the relay's field lists not found";
  const ours = READ.slice().sort();
  const onlyRelay = relay.filter(p => !ours.includes(p)), onlyOurs = ours.filter(p => !relay.includes(p));
  return onlyRelay.length || onlyOurs.length ? "the relay takes unread " + (onlyRelay.join(", ") || "none") + "; read but not taken " + (onlyOurs.join(", ") || "none") : "";
}
const keysOf = o => Object.keys(o).sort();
const shape = v => v === null ? "null" : Array.isArray(v) ? "[" + (v.length ? shape(v[0]) : "") + "]"
  : typeof v === "object" ? "{" + Object.keys(v).sort().map(k => k + ":" + shape(v[k])).join(",") + "}" : typeof v;
/* Every field of pass `g` outside the clause's list, by path, with its shape: the list is exhaustive, so a field added later, or the
   code beside or in place of the mark, is named here. sig and via are the pass's own form and are not opened. */
function outside(g, read) {
  const out = [], name = (p, v) => out.push(p + " " + shape(v)), paths = read || READ;
  const store = g.kind === "etiuda-store-grant";
  const top = FORM.concat(store ? paths.filter(p => p === "mark") : paths.filter(p => p !== "mark" && !p.includes(".")).concat(["seats"]));
  const seatsOf = keys => keys.filter(k => paths.includes("seats." + k));
  const freedList = (p, list) => Array.isArray(list) ? list.forEach((e, i) => e && typeof e === "object" && !Array.isArray(e)
    ? keysOf(e).filter(k => k !== "key" && k !== "at").forEach(k => name(p + "[" + i + "]." + k, e[k])) : name(p + "[" + i + "]", e)) : name(p, list);
  for (const k of keysOf(g)) {
    if (!top.includes(k)) { name(k, g[k]); continue; }
    if (k === "freed") freedList("freed", g.freed);
    if (k === "seats") {
      const st = g.seats;
      if (!st || typeof st !== "object" || Array.isArray(st)) { name("seats", st); continue; }
      const allowed = "release" in st ? seatsOf(["licence", "release"]) : seatsOf(["licence", "live", "freed"]);
      for (const sk of keysOf(st)) {
        if (!allowed.includes(sk)) name("seats." + sk, st[sk]);
        else if (sk === "freed") freedList("seats.freed", st.freed);
      }
    }
  }
  return out;
}
/* A store grant as a lead's Studio asks it (store/studio), from the owner of the ordinary licence, signed in a moment before. */
async function storeGrantOf(f) {
  const desk = newKey(), S = newKey(), rt = sha("p1-store-rt").slice(0, 32), t = f.w.clock.now + 10;
  const r = await f.w.call("store/studio", { lead: f.owner.pub, desk: desk.pub, rt, store: S.pub, t,
    sig: f.owner.sign(RQ.storeStudioBytes({ lead: f.owner.pub, desk: desk.pub, rt, store: S.pub, t })) });
  return { S, res: r, grant: r.body && r.body.grant, cert: r.body && r.body.store };
}

{
  const seatCounted = await licenceOf("p1e", true);
  const a = await grantOf(seatCounted, "p1e");
  const plain = await licenceOf("p1o", false);
  const b = await grantOf(plain, "p1o");
  const st = await storeGrantOf(plain);

  /* CONTROL: both are real signed passes the pinned relay's own rules take, issued to the key that asked, and the seat-counted
     one carries a freed desk (the desk whose row the leg wrote), so the leg looked at the grants the clause speaks of. */
  const taken = (g, lead, now) => W.RULES.grantWhy(g, lead.pub, now, [ROOTK.pub]) === null;
  check(a.check.status === 200 && !!a.grant && taken(a.grant, a.lead, seatCounted.w.clock.now) && a.grant.lead === a.lead.pub
    && a.grant.kind === "etiuda-relay-grant" && !!a.grant.seats && Array.isArray(a.grant.seats.freed) && a.grant.seats.freed.length === 1,
    "P1c1 the seat-counted pass is a real grant the relay's rules take, to the asking lead, naming the one desk freed: " + a.check.status
    + " " + (a.grant ? keysOf(a.grant).join() : "no grant"));
  check(b.check.status === 200 && !!b.grant && taken(b.grant, b.lead, plain.w.clock.now) && b.grant.lead === b.lead.pub
    && b.grant.kind === "etiuda-relay-grant" && !b.grant.seats,
    "P1c2 the ordinary pass is a real grant the relay's rules take, to the asking lead: " + b.check.status + " " + (b.grant ? keysOf(b.grant).join() : "no grant"));
  /* CONTROL: the store grant is one the relay's rules take, for the store key S the Studio named. */
  check(st.res.status === 200 && !!st.grant && st.grant.kind === "etiuda-store-grant" && taken(st.grant, st.S, plain.w.clock.now),
    "P1c4 the store grant is a real grant the relay's rules take, to the store's key: " + st.res.status + " "
    + (st.grant ? keysOf(st.grant).join() : JSON.stringify(st.res.body)));
  /* CONTROL: the promised fields are all there, the public key being the lead's. */
  check([a.grant, b.grant, st.grant].every(g => !!g && FORM.every(k => k in g)),
    "P1c3 each pass carries the eight fields of its form: " + [a.grant, b.grant, st.grant].map(g => g ? FORM.filter(k => k in g).length : "none").join(" "));

  /* THE CANDIDATE: every field of every pass is on the clause's list. Red when the service signs more, naming each field by path. */
  const lines = [["seat-counted", a.grant], ["ordinary", b.grant], ["store", st.grant]]
    .map(([n, g]) => n + " outside " + (g ? outside(g).join("; ") || "none" : "no grant"));
  check([a.grant, b.grant, st.grant].every(g => !!g && outside(g).length === 0),
    "P1 a pass carries only the clause's fields: " + lines.join(" | "));

  /* The store's person is named by the service's keyed hash of their seat code: the code is in neither the store grant nor its
     certificate, and the mark is that hash, so the relay is never sent the code. */
  const code = (plain.w.db.raw.prepare("SELECT code FROM stores WHERE rt = ?").get(sha("p1-store-rt").slice(0, 32)) || {}).code;
  const want = code ? hmac(HASHK, "etiuda-licence-store-mark", code) : "";
  check(!!code && !!st.grant && !!st.cert && st.grant.mark === want && st.cert.mark === want
    && !JSON.stringify(st.grant).includes(code) && !JSON.stringify(st.cert).includes(code),
    "P1m the store grant and certificate name the person by the service's keyed mark of their code, never the code: "
    + (code ? "code kept" : "no store row") + ", grant mark " + (st.grant && st.grant.mark === want ? "matches" : "differs")
    + ", certificate mark " + (st.cert && st.cert.mark === want ? "matches" : "differs"));

  /* P2, THE SEAT CERTIFICATE the relay reads at a hello and a door: every field on its own form's list (kind, format, licence, desk,
     person, mark, issued, until, via, sig, and the marks pooled, deskOnly, member, lead where true), so the code, in the mark's place or
     beside it, or a field added later, is named. The certificates are those the two sign-ins above were handed: the same issue
     (certificateFor) a desk's comes from. */
  const CERT_FORM = ["kind", "format", "licence", "desk", "person", "mark", "issued", "until", "via", "sig", "pooled", "deskOnly", "member", "lead"];
  const certs = [["seat-counted", a.signin], ["ordinary", b.signin]].flatMap(([n, r]) => {
    const all = r && r.body && r.body.certificates && typeof r.body.certificates === "object" ? r.body.certificates : {};
    return Object.keys(all).sort().map(k => [n + " " + k, all[k]]);
  });
  /* CONTROL: both sign-ins were handed certificates of the seat certificate's kind, the seat-counted one its lead's. */
  check(certs.length >= 2 && certs.every(([, c]) => !!c && c.kind === "etiuda-seat-certificate") && certs.some(([n]) => n === "seat-counted lead"),
    "P2c the sign-ins were handed seat certificates: " + certs.map(([n]) => n).join(", "));
  const certOut = c => keysOf(c).filter(k => !CERT_FORM.includes(k)).map(k => k + " " + shape(c[k]));
  check(certs.length >= 2 && certs.every(([, c]) => !!c && certOut(c).length === 0 && /^[0-9a-f]{64}$/.test(String(c.mark))),
    "P2 a seat certificate carries only its form's fields, the person named by the mark: "
    + certs.map(([n, c]) => n + " outside " + (certOut(c).join("; ") || "none") + (c && /^[0-9a-f]{64}$/.test(String(c.mark)) ? "" : ", no mark")).join(" | "));

  /* P1r, THE READERS: each field the clause allows beyond the pass's form is read by the pinned relay where it decides who gets in, so
     the allowance holds no field kept for nothing. The relay is the one the pin names, as the service signs against it. */
  const core = (() => { try { return readPinnedOrBuilt(engineRepo().dir, readPin(path.join(ROOT, "tools", "engine-pin")).pin,
    path.join(ROOT, "engine", "pinned"), "relay/core.cjs").toString("utf8"); } catch { return ""; } })();
  /* CONTROL: the relay's text was read, and it is the relay whose grantWhy the passes above went through. */
  check(core.includes("function grantWhy(") && core.includes("function createCore("), "P1rc the pinned relay/core.cjs was read: " + core.length + " characters");
  const unread = READ.map(p => [p, readerWhy(core, READERS[p])]).filter(([, why]) => why !== null);
  check(core.length > 0 && unread.length === 0, "P1r each field the pass carries beyond its form is read by the relay where it decides who gets in ("
    + READ.length + " fields): " + (unread.map(([p, why]) => p + " " + why).join("; ") || "all read"));
  /* P1g: the relay's own lists of the fields it takes are READERS' fields, each way, so a field the relay comes to take has a reader named
     here before any pass carries it. */
  const lw = listsWhy(core);
  check(core.length > 0 && lw === "", "P1g the relay's GRANT_FIELDS, seats' fields and STORE_GRANT_FIELDS are the readers' fields, each way: "
    + (lw || READ.length + " fields"));
  /* P1f: the relay takes no field beyond the list, so the service cannot sign one in unread: each pass with one more field is refused by
     its fields, before its signature is looked at. */
  const more = [["seat-counted", a.grant, a.lead, seatCounted.w.clock.now], ["ordinary", b.grant, b.lead, plain.w.clock.now], ["store", st.grant, st.S, plain.w.clock.now]]
    .map(([n, g, k, now]) => [n, g ? W.RULES.grantWhy(Object.assign({}, g, { team: "x" }), k.pub, now, [ROOTK.pub]) : "no grant"]);
  check(more.every(([, why]) => why === "fields"), "P1f the relay refuses a pass with a field beyond the list, by its fields: "
    + more.map(([n, why]) => n + " " + why).join(", "));

  /* THE PLANTS: the reader check and the allowance each bite, in memory, one field at a time. */
  if (process.env.ETIUDA_PLANTS === "off") process.stdout.write("  skip P1r plants (ETIUDA_PLANTS=off)" + NL);
  else {
    const bit = READ.map(p => {
      const r = READERS[p];
      const noRead = core.split(r.reads).join("grant.unread");
      const noDecide = core.split(NL).filter(l => !l.includes("/* plant:" + r.decides + " */")).join(NL);
      const unallowed = [a.grant, b.grant, st.grant].some(g => !!g && outside(g, READ.filter(q => q !== p)).some(x => x.startsWith(p + " ") || x.startsWith(p + "[")));
      return [p, readerWhy(noRead, r) !== null, readerWhy(noDecide, r) !== null, unallowed];
    });
    const widened = core.replace(/^(const GRANT_FIELDS = \[[^\]]*)\]/m, '$1, "team"]');
    const narrowed = core.replace(/^(const GRANT_FIELDS = \[[^\]]*), "licence"\]/m, '$1]');
    check(widened !== core && /unread team/.test(listsWhy(widened)) && narrowed !== core && /not taken licence/.test(listsWhy(narrowed)),
      "P1g plants: a field added to GRANT_FIELDS, or one READERS names taken out of it, turns P1g red: " + listsWhy(widened) + " | " + listsWhy(narrowed));
    check(bit.every(([, x, y]) => x && y), "P1r plants: a reader's text taken out, or its decision's line, turns P1r red for that field: "
      + bit.filter(([, x, y]) => !(x && y)).map(([p]) => p).join(", ") + (bit.every(([, x, y]) => x && y) ? "each of " + bit.length : " did not bite"));
    /* A field the passes above do not carry (release, here no released team) cannot be dropped from a pass they saw, so it is named and not counted. */
    const carried = bit.filter(([, , , u]) => u).map(([p]) => p), absent = bit.filter(([, , , u]) => !u).map(([p]) => p);
    check(carried.length >= READ.length - 1 && absent.every(p => p === "seats.release"),
      "P1 plant: a field taken off the readers' list is named outside on a pass that carries it: " + carried.join(", ")
      + (absent.length ? "; not carried by these passes: " + absent.join(", ") : ""));
  }
}

/* ---- P5: Studio's privacy paragraph against the engine's --------------------------------------------------------------- */

const flat = t => t.replace(/\s+/g, " ").trim();
const privacyOf = t => { const m = /(?:^|\n)\s*(Privacy\.[\s\S]*?)(?:\n\s*\n|$)/.exec(t); return m ? flat(m[1]) : ""; };
const studio = privacyOf(fs.readFileSync(path.join(ROOT, "packaging", "license_en.txt"), "utf8"));
let engine = "";
{
  const repo = engineRepo();
  const pin = readPin(path.join(ROOT, "tools", "engine-pin")).pin;
  engine = privacyOf(readPinnedOrBuilt(repo.dir, pin, path.join(ROOT, "engine", "pinned"), "shell/license_en.txt").toString("utf8"));
}
const AI = /\bAI service\b/;
/* The engine's wording that carries the exception, as it stands, and whether Studio's paragraph holds it. */
const exception = (/except to an AI service[\s\S]*?turned off\./.exec(engine) || [""])[0];

/* CONTROLS: both paragraphs were found and are the same clause (each holds the pass sentence), and the engine's names the exception. */
check(studio.startsWith("Privacy.") && engine.startsWith("Privacy.") && studio.includes("learns only the team leader's public key") && engine.includes("learns only the team leader's public key"),
  "P5c1 both paragraphs were found and are the same clause: " + studio.length + " and " + engine.length + " characters");
check(AI.test(engine) && exception.length > 0, "P5c2 the engine's paragraph names the AI service exception");
/* THE CANDIDATE: Studio's names it as the engine's does. Held back, counted not run and never passed, until the clause is signed. */
const P5_HELD = "waiting on the owner's signature of the Studio licence clause";
if (P5_HELD) { notRun++; process.stdout.write("  NOT RUN P5 Studio's privacy paragraph names the AI service exception as the engine's does ("
  + P5_HELD + "); Studio's paragraph names it now: " + AI.test(studio) + NL); }
else check(AI.test(studio),
  "P5 Studio's privacy paragraph names the AI service exception as the engine's does; the engine's words Studio's paragraph lacks ("
  + exception.split(/\s+/).length + " words): " + JSON.stringify(exception));

process.stdout.write(NL + "privacy-sends  " + asserted + " assertion(s), " + failed + " failure(s), " + notRun + " not run" + NL);
process.stdout.write("#counts checks=" + asserted + " failures=" + failed + " notRun=" + notRun + NL);
process.exit(Math.min(failed, 77));
