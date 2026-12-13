"use strict";
/* A TEAM LEADER'S STUDIO IN THEIR OWN STORE. The person's store is the desk's (the pinned engine's shell/sync/store.cjs and
   sync.cjs): its content key K and lead key S in the person's own Microsoft or Google folder, made by the first computer and read
   by every later one, its files sealed under K at the relay. A Studio joins it as one more of the person's computers, under a key of
   its own (ownKey), and keeps one file in its own place, desks/<its id>/studio.json, which desks never follow: the leader's signing
   key and team rows, as the key's backup copy carries them, so a Studio signed in on another computer has them after sign-in with
   nothing typed and nothing chosen. Reading the store needs K (the folder, through the account) and a store session, which the
   licence service hands only to a Studio whose person holds a lead seat (store/studio). THE STORE ALONE GUARDS THE TEAM LEADER'S
   SIGNING KEY: whoever holds both the person's cloud folder and a lead-seat session holds it, so the place carries it sealed under K
   alone, with no passphrase of its own.

   Driven through what its caller passes in (createLeadStore's `o`), so legs run it over stand-ins. */
const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const Travel = require("./catalog-travel.cjs");

/* The folder's own scope at each provider, the desk's (its shell's SIGNIN_FOLDER_SCOPES; tests/lead-store.mjs holds the two equal).
   Microsoft's is never asked beside the managed path's service scope, since one token answers one resource. */
const FOLDER_SCOPES = Object.freeze({ microsoft: "Files.ReadWrite.AppFolder", google: "https://www.googleapis.com/auth/drive.appdata" });
function folderScope(id, access) {
  if (id === "microsoft" && access) return "";
  return Object.prototype.hasOwnProperty.call(FOLDER_SCOPES, String(id)) ? FOLDER_SCOPES[String(id)] : "";
}

const SPKI = Buffer.from("302a300506032b6570032100", "hex"), PKCS8 = Buffer.from("302e020100300506032b657004220420", "hex");
const HEX64 = /^[0-9a-f]{64}$/, ID_RE = /^k-[0-9a-f]{16}$/, ANY_ID = /^[0-9A-Za-z._-]{1,80}$/;
const sha = (b) => crypto.createHash("sha256").update(b).digest("hex");
const plain = (v) => !!v && typeof v === "object" && !Array.isArray(v);
const idOf = (pub) => "k-" + sha(Buffer.from(String(pub), "hex")).slice(0, 16);

/* ---- this Studio's own key at the store: one per computer, apart from the signing key, so adopting another computer's signing key
   changes nothing of who this computer is at the store. Its private half kept sealed by the system (vault). ---- */
const OWN_KIND = "etiuda-studio-store-key";
function ownKey(file, vault) {
  let doc = null;
  try { doc = JSON.parse(fs.readFileSync(file, "utf8")); } catch { doc = null; }
  if (plain(doc) && doc.kind === OWN_KIND && doc.format === 1 && HEX64.test(String(doc.pub)) && typeof doc.private === "string") {
    try {
      const seed = String(vault.open(Buffer.from(doc.private, "base64")));
      if (HEX64.test(seed)) return keyOf(seed, doc.pub);
    } catch { return null; }
    return null;
  }
  if (doc !== null || fs.existsSync(file)) return null; /* a file there that is not this one is never written over */
  if (!vault || typeof vault.available !== "function" || !vault.available()) return null;
  const seed = crypto.randomBytes(32).toString("hex");
  const pub = pubOfSeed(seed);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const text = JSON.stringify({ kind: OWN_KIND, format: 1, pub, private: Buffer.from(vault.seal(seed)).toString("base64") });
  const tmp = file + "." + crypto.randomBytes(4).toString("hex") + ".tmp";
  fs.writeFileSync(tmp, text, { mode: 0o600 });
  fs.renameSync(tmp, file);
  return keyOf(seed, pub);
}
function pubOfSeed(seed) {
  return crypto.createPublicKey(crypto.createPrivateKey({ key: Buffer.concat([PKCS8, Buffer.from(seed, "hex")]), format: "der", type: "pkcs8" }))
    .export({ type: "spki", format: "der" }).subarray(SPKI.length).toString("hex");
}
function keyOf(seed, pub) {
  const privateKey = crypto.createPrivateKey({ key: Buffer.concat([PKCS8, Buffer.from(seed, "hex")]), format: "der", type: "pkcs8" });
  return { id: idOf(pub), pub, privateKey, sign: (bytes) => crypto.sign(null, Buffer.from(bytes), privateKey).toString("hex") };
}

/* ---- the place's file ---------------------------------------------------------------------------------------------------
   {kind, format, by, t, gen, pub, sealed, host, opened}: `by` the Studio's id at the store, `t` when written, `gen` the signing
   key's generation (a key made fresh over another counts one past every generation seen, so it stands over the old one wherever it
   is read), `pub` the signing key's public half, `sealed` the key itself with the rows that lead its teams (src/studio.mjs storeCopy)
   sealed under the store's content key K (placeSealKey), `host` this computer's name for the notice, `opened` when this Studio
   took the key from the store, 0 where it made it, and `out` when this computer signed out, 0 while it holds the key (holders). The channel's mirror on disk holds the place as written, so the copy is sealed
   here and not only at the upload: no file of the mirror holds a key in the clear, and the mirror reads only with K, which this
   computer keeps sealed by the system. */
const PLACE_NAME = "studio.json";
const PLACE_KIND = "etiuda-studio-place";
const PLACE_MAX = 4 * 1024 * 1024, PLACE_FORMAT = 3;
const PLACE_SEAL_INFO = "etiuda-studio-place-copy";
const HOST_RE = /^[^\u0000-\u001f\u007f]{1,64}$/;
const placeRel = (id) => "desks/" + id + "/" + PLACE_NAME;
const PLACE_REL_RE = /^desks\/[^/]+\/studio\.json$/i;
/* The key a place's copy is sealed under: HKDF-SHA256 of K, bound to the place's writer, so every computer holding K opens it. */
function placeSealKey(k, by) {
  if (!HEX64.test(String(k))) return null;
  return Buffer.from(crypto.hkdfSync("sha256", Buffer.from(String(k), "hex"), Buffer.alloc(0), PLACE_SEAL_INFO + "\n" + String(by), 32));
}
const placeAad = (by, pub) => Buffer.from([PLACE_KIND, String(by), String(pub)].join("\n"), "utf8");
/* The place's text, its copy sealed under K (`k`, hex); null where there is no K to seal it under. */
function placeText(p, k) {
  const key = placeSealKey(k, p.by);
  if (!key) return null;
  const iv = crypto.randomBytes(12), c = crypto.createCipheriv("aes-256-gcm", key, iv);
  c.setAAD(placeAad(p.by, p.pub));
  const ct = Buffer.concat([c.update(Buffer.from(JSON.stringify(p.copy), "utf8")), c.final()]);
  return JSON.stringify({ kind: PLACE_KIND, format: PLACE_FORMAT, by: p.by, t: p.t, gen: p.gen, pub: p.pub,
    sealed: Buffer.concat([iv, ct, c.getAuthTag()]).toString("base64"),
    host: HOST_RE.test(String(p.host || "")) ? String(p.host) : "", opened: Number.isSafeInteger(p.opened) && p.opened > 0 ? p.opened : 0,
    out: Number.isSafeInteger(p.out) && p.out > 0 ? p.out : 0 });
}
/* A place read and its copy opened under K (`k`), or null: another writer, another shape, an older format holding its copy in the
   clear, or a seal K does not open. */
function placeRead(text, by, k) {
  let j = null;
  try { j = typeof text === "string" && text.length <= PLACE_MAX ? JSON.parse(text) : null; } catch { j = null; }
  if (!plain(j) || j.kind !== PLACE_KIND || j.format !== PLACE_FORMAT || j.by !== by || !ID_RE.test(String(j.by)) || !Number.isSafeInteger(j.t) || j.t < 0
    || !Number.isSafeInteger(j.gen) || j.gen < 1 || !HEX64.test(String(j.pub)) || typeof j.sealed !== "string") return null;
  const key = placeSealKey(k, j.by);
  if (!key) return null;
  let copy = null;
  try {
    const b = Buffer.from(j.sealed, "base64");
    if (b.length < 12 + 16) return null;
    const d = crypto.createDecipheriv("aes-256-gcm", key, b.subarray(0, 12));
    d.setAAD(placeAad(j.by, j.pub));
    d.setAuthTag(b.subarray(b.length - 16));
    copy = JSON.parse(Buffer.concat([d.update(b.subarray(12, b.length - 16)), d.final()]).toString("utf8"));
  } catch { return null; }
  if (!plain(copy)) return null;
  return { by: j.by, t: j.t, gen: j.gen, pub: j.pub, copy, host: HOST_RE.test(String(j.host || "")) ? String(j.host) : "",
    opened: Number.isSafeInteger(j.opened) && j.opened > 0 ? j.opened : 0, out: Number.isSafeInteger(j.out) && j.out > 0 ? j.out : 0 };
}
/* Whether a file's text is a place that holds its copy in the clear, as an older build wrote it. */
function placePlain(text) {
  let j = null;
  try { j = JSON.parse(text); } catch { return false; }
  return plain(j) && j.kind === PLACE_KIND && j.copy !== undefined;
}
/* THE PERSON'S OTHER COMPUTERS, as Account lists them: every computer on the store's roster but this one, newest first, each with
   when it was last seen (its latest enrolment at the relay, which every look makes) and, for a Studio, the name its place carries.
   A computer whose place no Studio wrote is a desk. [{id, kind: "studio" or "desk", host, seen}]. */
function othersOf(devices, places, me, seenAt) {
  const out = [];
  for (const d of Array.isArray(devices) ? devices : []) {
    if (!d || d.id === me) continue;
    const p = (Array.isArray(places) ? places : []).find((x) => x && x.by === d.id) || null;
    const seen = plain(seenAt) && Number.isSafeInteger(seenAt[d.id]) ? seenAt[d.id] : 0;
    out.push({ id: d.id, kind: p ? "studio" : "desk", host: p ? p.host : "", seen });
  }
  return out.sort((a, b) => b.seen - a.seen); /* plant:ls-others-newest */
}
/* The place every Studio is to follow: the highest generation, then the latest written. Null where none reads. */
function bestOf(places) {
  let best = null;
  for (const p of Array.isArray(places) ? places : []) {
    if (!p) continue;
    if (!best || p.gen > best.gen || (p.gen === best.gen && (p.t > best.t || (p.t === best.t && p.by > best.by)))) best = p; /* plant:ls-best */
  }
  return best;
}
/* What this computer does with the best place, `here` its own signing key {pub, unspent, gen}: "write" (no place reads: its own is the
   store's first), "rows" (the same key: the teams that place carries and this one lacks are taken), "adopt" (another key, taken: this
   computer holds none, or one it made and never signed with, or one of an older generation), or "apart" (another key, and this
   computer's own is of a later generation, or has signed and is of the same one: this one is not replaced). */
function planOf(here, best) {
  if (!best) return "write";
  const h = here || {}, gen = Number.isSafeInteger(h.gen) ? h.gen : 1;
  if (h.unread === true) return "apart";
  if (h.pub && h.pub === best.pub) return "rows";
  /* A key made fresh here stands over the older one every other place carries: they take it, never the other way. */
  if (best.gen < gen) return "apart"; /* plant:ls-own-later */
  if (!h.pub || h.unspent === true) return "adopt";
  if (best.gen > gen) return "adopt"; /* plant:ls-fresh-over */
  return "apart";
}
/* The notice for this computer (R8 section 3): each other Studio that took this very key from the store after this computer joined it,
   and after the last such notice was seen here. [{by, host, at}], latest first. */
/* THE MACHINE POLICY PersonalStore (the desk's, read beside its six managed values, src/managed-policy.cjs): its REG_SZ value among the
   key's own values in reg query's text of HKLM\SOFTWARE\Policies\Etiuda, or undefined where unset. Pure. */
function personalStoreFrom(text) {
  let own = false, value;
  for (const line of String(text || "").split(/\r?\n/)) {
    if (/^HKEY_/i.test(line)) { own = /^HKEY_LOCAL_MACHINE\\SOFTWARE\\Policies\\Etiuda$/i.test(line.trim()); continue; }
    const m = own ? /^ {4}(\S(?:.*?\S)?) {4}(REG_[A-Z_]+)(?: {4}(.*))?$/.exec(line) : null;
    if (m && m[1].toLowerCase() === "personalstore" && m[2] === "REG_SZ" && String(m[3] || "").trim()) value = String(m[3]).trim();
  }
  return value;
}
function noticesOf(places, me, pub, since, seen) {
  const out = [];
  for (const p of Array.isArray(places) ? places : []) {
    if (!p || p.by === me || p.pub !== pub || !(p.opened > 0)) continue;
    if (p.opened <= (Number(since) || 0)) continue; /* plant:ls-notice-since */
    if (plain(seen) && Number(seen[p.by]) >= p.opened) continue;
    out.push({ by: p.by, host: p.host, at: p.opened });
  }
  return out.sort((a, b) => b.at - a.at);
}

/* ---- the store's relay, by the relay's own routes and bytes, as the desk's shell calls them (relay/core.cjs create2Bytes; store.cjs
   enrolBytes) ---- */
function relayCalls(o, me) {
  const at = (keys) => (o.relayOk(keys.url) ? String(keys.url).replace(/\/$/, "") : "");
  const leadSign = (seed, bytes) => crypto.sign(null, bytes, crypto.createPrivateKey({ key: Buffer.concat([PKCS8, Buffer.from(String(seed), "hex")]), format: "der", type: "pkcs8" })).toString("hex");
  async function post(url, body) {
    try {
      const res = await o.request("POST", url, { "content-type": "application/json" }, Buffer.from(JSON.stringify(body), "utf8"));
      let j = null;
      try { j = JSON.parse(Buffer.from(res.bytes).toString("utf8")); } catch { j = null; }
      if (res.status === 200) return { ok: true, json: j };
      return { ok: false, why: j && typeof j.error === "string" ? j.error.slice(0, 40) : "relay" };
    } catch { return { ok: false, why: "relay" }; }
  }
  return {
    async create(keys, grant) {
      const u = at(keys);
      if (!u) return { ok: false, why: "relay" };
      const sPub = o.L.pubOf(keys.s), t = o.now();
      return post(u + "/teams", { rt: keys.rt, lead: { keyId: sPub, pub: sPub }, t, grant, sig: leadSign(keys.s, o.core.create2Bytes(keys.rt, sPub, t, grant)) });
    },
    async renew(keys, grant) {
      const u = at(keys);
      return u ? post(u + "/t/" + keys.rt + "/grant", { grant }) : { ok: false, why: "relay" };
    },
    async enrol(keys, cert, on) {
      const u = at(keys);
      if (!u) return { ok: false, why: "relay" };
      const t = o.now(), key = { id: me.id, pub: me.pub, desk: me.id }, bytes = o.L.enrolBytes(keys.rt, t, key, on === true);
      const r = await post(u + "/t/" + keys.rt + "/enrol", Object.assign({ key, t, sig: leadSign(keys.s, bytes), mine: me.sign(bytes), seat: cert }, on === true ? { on: true } : {}));
      if (!r.ok) return r;
      const j = plain(r.json) ? r.json : {};
      if (!Array.isArray(j.keys)) return { ok: false, why: "relay" };
      /* Each computer's latest enrolment, signed by S with its time: when it was last seen (othersOf). */
      if (typeof o.seen === "function") o.seen(j.keys.filter((e) => plain(e) && typeof e.id === "string" && ANY_ID.test(e.id) && Number.isSafeInteger(e.t)).map((e) => ({ id: e.id, t: e.t })));
      return { ok: true, rev: j.rev, keys: j.keys };
    },
  };
}

/* ---- one Studio's part in the store ---------------------------------------------------------------------------------------
   `o`: userData; vault {available, seal, open}; now(); L, SY, C, core (the pinned store.cjs, sync.cjs, channel.cjs and relay/core.cjs);
   request(method, url, headers, body) and connect the relay's, relayOk(url), relayUrl, writeFile(at, text); folderAsk(method, url,
   headers, body) the folder's own door; provider() the signed-in provider's id or ""; token() {token} for the folder or {why};
   grant(rt, sPub, extra) the licence service's store/studio answer; here() this computer's signing key {pub, unspent}, pub "" for none;
   rows() {pub, digest, make()} the place's payload now, make() answering {copy, pass} when it is written, or null where there is no
   key to carry; adopt(place, plan) takes a place
   (answers true where it took it); host() this computer's name; told() is called whenever what the page shows changes; forgotten(place)
   is called once where another Studio of the person forgot this one (Forget my other computers), and this Studio then reads nothing
   more of the store; catalogs, where given, what src/catalog-travel.cjs asks of this computer's catalogs folder (its roots, older,
   stem, sampleId, write, trash, mayLand, account and busy), and the catalogs then travel beside the place.
   The state is userData/lead-store.json, the own key userData/lead-store-key.json, the mirror userData/lead-store/<rt>, and the
   accounts whose catalogs this computer has held userData/catalog-accounts.json, which a sign-out leaves. */
const STATE_NAME = "lead-store.json", OWN_NAME = "lead-store-key.json", MIRROR_DIR = "lead-store", SEEN_NAME = "catalog-accounts.json";
function createLeadStore(o) {
  const stateFile = path.join(o.userData, STATE_NAME), mirrorRoot = path.join(o.userData, MIRROR_DIR);
  let st = readState(), ch = null, chRt = "", chRev = -1, certNow = null, keysNow = null, lookNow = null, busy = null, after = Promise.resolve();
  /* The store this Studio's channel has reached at least once (a first merge of the catalogs waits for it). */
  let reachedRt = "";
  function readState() {
    try { const s = JSON.parse(fs.readFileSync(stateFile, "utf8")); return plain(s) ? s : {}; } catch { return {}; }
  }
  function save() {
    try { fs.mkdirSync(o.userData, { recursive: true }); o.writeFile(stateFile, JSON.stringify(st)); } catch { /* kept in memory; written at the next change */ }
  }
  const me = () => ownKey(path.join(o.userData, OWN_NAME), o.vault);
  function local() {
    if (!st.keys) return null;
    try { return o.L.keyRead(String(o.vault.open(Buffer.from(st.keys, "base64")))); } catch { return null; }
  }
  function keep(keys) {
    try { st.keys = Buffer.from(o.vault.seal(o.L.keyText(keys))).toString("base64"); save(); } catch { /* the folder holds them */ }
  }
  /* One look: the folder read, the store adopted, made or kept, this Studio enrolled; then the channel runs while it is on. `fresh` a
     sign-in's own look, which enrols this Studio as the person's own act. Answers the look ({state, why}). Looks run one at a time. */
  function look(fresh) {
    const run = after.then(() => lookOnce(fresh === true));
    after = run.catch(() => {});
    return run;
  }
  async function lookOnce(fresh) {
    const provider = o.provider(), key = me();
    if (!provider || !key) return settle({ state: "unavailable", why: provider ? "keyring" : "signin" });
    /* Machine policy, as the desk reads it (store.cjs storePolicy): off, nothing is asked of the folder, the service or the relay. */
    const pol = typeof o.policy === "function" ? o.policy() : { on: true, company: false, held: false };
    if (!pol || pol.on !== true) { stop(); return settle({ state: "off", why: "policy" }); } /* plant:ls-policy-off */
    let tok = null;
    const folder = o.L.folderFor(provider, { ask: o.folderAsk, token: () => (tok && tok.token ? tok.token : "") });
    if (folder) {
      tok = await o.token();
      if (!tok || !tok.token) return settle({ state: "unavailable", why: tok && tok.why ? String(tok.why) : "consent" });
    }
    let seen = null;
    const io = { folder, local, keep, grant: (rt, sPub, extra) => o.grant(rt, sPub, Object.assign({ desk: key.pub }, extra, { company: pol.company === true })),
      relay: relayCalls(Object.assign({}, o, { seen: (list) => { seen = list; } }), key), me: { id: key.id, pub: key.pub, desk: key.id }, url: o.relayUrl, rand: (n) => crypto.randomBytes(n),
      fresh, made: st.made || "", removed: st.removed || "", listed: st.listed || "", heldOn: pol.held === true && pol.on === true };
    const got = await o.L.storeLook(io);
    st.made = (got.state === "paused" || got.state === "unavailable") && got.made === true && got.keys ? got.keys.rt : got.state === "on" ? "" : st.made || "";
    st.removed = got.state === "paused" && typeof got.removed === "string" ? got.removed : got.state === "on" ? "" : st.removed || "";
    if (got.state === "on" && typeof got.listed === "string") st.listed = got.listed;
    if (got.state === "on" && !st.since) st.since = o.now();
    /* A sign-in's own look marks when this Studio last joined, which a Forget pressed before it does not reach (forgottenBy). */
    if (got.state === "on" && fresh) st.joined = o.now();
    if (got.state === "on" && seen) {
      const on = new Set((got.keys.devices || []).map((d) => d.id)), at = {};
      for (const e of seen) if (on.has(e.id)) at[e.id] = Math.max(Number(at[e.id]) || 0, e.t);
      st.seenAt = at;
    }
    save();
    if (got.state === "on") turn(got, key); else stop();
    return settle(got);
  }
  function settle(got) {
    lookNow = { state: got.state, why: got.why ? String(got.why) : "" };
    if (typeof o.told === "function") o.told();
    return lookNow;
  }
  function turn(got, key) {
    keysNow = got.keys; certNow = got.store;
    if (ch && chRt === got.keys.rt) {
      if (got.keys.rev !== chRev) { ch.program.loadTeamFile(o.SY.storeTeamDoc(got.keys, o.L.pubOf, o.C.signedBytes)); chRev = got.keys.rev; }
      ch.kick();
      return;
    }
    stop();
    const rt = got.keys.rt;
    fs.mkdirSync(path.join(mirrorRoot, rt), { recursive: true });
    ch = o.C.createChannel(Object.assign(o.SY.storeChannelOptions(got.keys, { id: key.id, pub: key.pub, privateKey: key.privateKey }, () => certNow, mirrorRoot, o.L.pubOf),
      { io: mirrorIO(rt), write: o.writeFile, request: o.request, connect: o.connect, say: (line) => { if (typeof o.say === "function") o.say(line); },
        onHere: () => { if (chRt === rt) { reachedRt = rt; tend().catch(() => {}); } } }, o.channelExtra || {}));
    chRt = rt; chRev = got.keys.rev;
    ch.program.loadTeamFile(o.SY.storeTeamDoc(got.keys, o.L.pubOf, o.C.signedBytes));
    ch.start();
  }
  /* THE MIRROR AS THE CHANNEL WRITES IT: another computer's place holding its copy in the clear, as an older build wrote it, never
     reaches the disk; what was there under its name goes, so nothing stale stands for it. Every other file is written as delivered. */
  function mirrorIO(rt) {
    const base = o.C.diskIO(path.join(mirrorRoot, rt), o.writeFile);
    return Object.assign({}, base, {
      write(rel, body) {
        if (PLACE_REL_RE.test(String(rel)) && placePlain(Buffer.isBuffer(body) ? body.toString("utf8") : String(body))) { base.remove(rel); return; }
        return base.write(rel, body);
      },
    });
  }
  function stop() {
    const old = ch;
    ch = null; chRt = ""; chRev = -1;
    if (old) old.stop().catch(() => {});
  }
  /* The places the mirror holds, of the computers the roster names, this one's included. */
  function places() {
    if (!keysNow) return [];
    const io = o.C.diskIO(path.join(mirrorRoot, keysNow.rt)), out = [];
    for (const d of keysNow.devices || []) {
      const b = io.read(placeRel(d.id)), p = b ? placeRead(b.toString("utf8"), d.id, keysNow.k) : null;
      if (p) out.push(p);
    }
    return out;
  }
  /* After a cycle reached the relay: the best place taken where it is to be, then this Studio's own place written where what it carries
     changed. One at a time. */
  function tend() {
    if (busy) return busy;
    busy = tendOnce().then((plan) => catalogsOnce().then(() => plan)).finally(() => { busy = null; });
    return busy;
  }
  /* THE CATALOGS (src/catalog-travel.cjs), merged into the mirror after the place, and the channel kicked where this Studio's part of
     them changed. Their state is kept beside the store's own (st.cat); the accounts seen here (SEEN_NAME) outlast a sign-out, so the
     next account's Studio knows another's catalogs may be here. */
  const seenFile = path.join(o.userData, SEEN_NAME);
  const seen = () => {
    try { const d = JSON.parse(fs.readFileSync(seenFile, "utf8")); return plain(d) && Array.isArray(d.seen) ? d.seen.filter((m) => typeof m === "string") : []; }
    catch { return []; }
  };
  const travel = o.catalogs ? Travel.createCatalogTravel(Object.assign({}, o.catalogs, { SY: o.SY, now: o.now, host: o.host,
    me: () => { const k = me(); return k ? k.id : ""; },
    hostOf: (id) => { const p = places().find((x) => x.by === id); return p ? p.host : ""; },
    /* A merge still running when the person signs out writes nothing back: the state is the store's it was made for, or none. */
    load: () => st.cat, save: (s) => { if (!keysNow || !plain(s) || s.rt !== keysNow.rt) return; st.cat = s; save(); }, seen,
    see: (mark) => {
      const was = seen();
      if (was.indexOf(mark) >= 0) return;
      try { fs.mkdirSync(o.userData, { recursive: true }); o.writeFile(seenFile, JSON.stringify({ seen: was.concat([mark]) })); } catch { /* written at the next merge */ }
    } })) : null;
  async function catalogsOnce() {
    if (!travel || !keysNow || !ch) return false;
    const changed = await travel.tend(o.C.diskIO(path.join(mirrorRoot, keysNow.rt), o.writeFile), keysNow, reachedRt === keysNow.rt);
    if (changed && ch) ch.kick();
    if (changed && typeof o.told === "function") o.told();
    return changed;
  }
  /* The channel's own record of what reached the relay, by a path of the mirror. */
  function sentOf() {
    let s = null;
    try { s = keysNow ? JSON.parse(fs.readFileSync(path.join(mirrorRoot, keysNow.rt) + ".json", "utf8")) : null; } catch { s = null; }
    const sent = s && plain(s.sent) ? s.sent : {};
    return (rel) => { const k = o.C.pathKey(rel); return Object.prototype.hasOwnProperty.call(sent, k) ? sent[k] : null; };
  }
  /* What the store holds of the catalogs here ({held, owed, big}, src/catalog-travel.cjs holding), by the mirror of the store last
     reached, whether its channel runs now or not; none held before any store was reached in this run. */
  function catalogsHeld() {
    if (!travel) return { held: [], owed: 0, big: 0 };
    if (!keysNow) { const r = travel.here(); return { held: [], owed: Object.keys(r.items).filter((i) => r.pristine.indexOf(i) < 0).length, big: 0 }; }
    return travel.holding(o.C.diskIO(path.join(mirrorRoot, keysNow.rt)), keysNow, sentOf());
  }
  async function tendOnce() {
    if (!keysNow || !ch) return null;
    const key = me();
    if (!key) return null;
    const all = places(), others = all.filter((p) => p.by !== key.id);
    const best = bestOf(others);
    const here = await o.here();
    const gen = Number.isSafeInteger(st.gen) && st.gen > 0 ? st.gen : 1;
    let plan = planOf(Object.assign({ gen }, here), best);
    const mark = best ? best.by + ":" + best.t : "";
    let took = false;
    if ((plan === "adopt" || plan === "rows") && st.took !== mark) {
      try { took = (await o.adopt(best, plan)) === true; } catch { took = false; }
      if (took) {
        if (plan === "adopt") { st.gen = best.gen; st.opened = o.now(); }
        st.took = mark;
        save();
      }
    }
    /* A key to be taken and not taken: nothing of this computer's own is written, so no other computer takes it for the person's. */
    if (plan === "adopt" && !took) { if (typeof o.told === "function") o.told(); return "unadopted"; } /* plant:ls-unadopted */
    if (plan === "apart" && st.apart !== mark) { st.apart = mark; save(); }
    await write();
    if (typeof o.told === "function") o.told();
    return plan;
  }
  /* What this Studio's place carries, as one digest: the rows, the key's generation and when it was taken. */
  function digestOf(rows) {
    const gen = Number.isSafeInteger(st.gen) && st.gen > 0 ? st.gen : 1;
    return sha(rows.digest + "\n" + gen + "\n" + (st.opened || 0));
  }
  /* This Studio's own place, written where what it carries changed since the last write. */
  async function write() {
    if (!keysNow || !ch) return false;
    const key = me(), rows = await o.rows();
    if (!key || !rows) return false;
    const gen = Number.isSafeInteger(st.gen) && st.gen > 0 ? st.gen : 1;
    const digest = digestOf(rows);
    if (st.wrote && st.wrote.digest === digest && st.wrote.rt === keysNow.rt) return false;
    const made = await rows.make();
    if (!made || !plain(made.copy) || made.public !== rows.pub) return false;
    const text = placeText({ by: key.id, t: o.now(), gen, pub: rows.pub, copy: made.copy, host: o.host(), opened: st.opened || 0 }, keysNow.k);
    if (!text) return false;
    o.C.diskIO(path.join(mirrorRoot, keysNow.rt), o.writeFile).write(placeRel(key.id), text);
    st.wrote = { digest, rt: keysNow.rt, sha: sha(Buffer.from(text, "utf8")) };
    save();
    ch.kick();
    return true;
  }
  /* A fresh signing key made here over another (src: setKeyAsideAndMakeNew): one generation past every one seen, so every Studio reading
     the store takes it in the old one's place (R8 (d)). */
  function freshKey() {
    const seen = places().reduce((m, p) => Math.max(m, p.gen), Number.isSafeInteger(st.gen) ? st.gen : 1);
    st.gen = seen + 1; st.opened = 0;
    save();
    return tend();
  }
  /* WHETHER THE STORE HOLDS EVERYTHING this Studio carries (for a wipe on a shared computer, which may wipe only once it does): its place
     and every catalog here (catalogsHeld). */
  async function heldAll() {
    if (!(await placeHeld())) return false;
    return catalogsHeld().owed === 0;
  }
  /* Its place written for the rows it holds now, and the relay's acknowledgement of exactly those bytes, as the channel's own record
     keeps it. */
  async function placeHeld() {
    if (!keysNow || !st.wrote || st.wrote.rt !== keysNow.rt) return false;
    const rows = await o.rows();
    if (!rows) return false;
    if (digestOf(rows) !== st.wrote.digest) return false;
    let s = null;
    try { s = JSON.parse(fs.readFileSync(path.join(mirrorRoot, keysNow.rt) + ".json", "utf8")); } catch { s = null; }
    const key = me(), sent = s && plain(s.sent) && key ? s.sent[o.C.pathKey(placeRel(key.id))] : null;
    return !!sent && !sent.del && sent.sha === st.wrote.sha && sent.owe !== true; /* plant:ls-held-sent */
  }
  /* How many of this Studio's changes have not reached the person's account: its place, where it carries a signing key the store does
     not hold as it stands, and each catalog the store does not hold as it stands. */
  async function owed() {
    let n = catalogsHeld().owed; /* plant:ct-owed */
    if (await placeHeld()) return n;
    let rows = null;
    try { rows = await o.rows(); } catch { rows = null; }
    return n + (rows ? 1 : 0);
  }
  function others() {
    const key = me();
    return keysNow && key ? othersOf(keysNow.devices, places(), key.id, st.seenAt) : [];
  }
  function notices() {
    const key = me(), all = places(), own = key ? all.find((p) => p.by === key.id) : null;
    return own ? noticesOf(all, key.id, own.pub, st.since, st.seen) : [];
  }
  function noticeSeen() {
    const seen = plain(st.seen) ? Object.assign({}, st.seen) : {};
    for (const n of notices()) seen[n.by] = n.at;
    st.seen = seen;
    save();
  }
  /* At a sign-out everything bound to the account leaves this computer with the person (the folder holds the keys for their return):
     the key and its generation, when this Studio joined and took it, the notices seen, and the mirror with the channel's records of
     it, which the relay holds for their return. The next account starts clean. Answers once a channel still running has stopped and
     its mirror is gone too. */
  function forget() {
    const ranRt = chRt, old = ch, merging = busy;
    ch = null; chRt = ""; chRev = -1;
    keysNow = null; certNow = null; lookNow = null;
    reachedRt = "";
    for (const k of ["keys", "made", "removed", "listed", "wrote", "took", "apart", "seenAt", "gen", "opened", "since", "joined", "seen", "cat"]) delete st[k];
    save();
    mirrorGone(o.userData); /* plant:ls-forget-mirror */
    /* A cycle or a merge still running may write into its mirror until it ends: that mirror goes again then, unless a later sign-in
       runs it. */
    return Promise.all([old ? old.stop().catch(() => {}) : null, merging ? merging.catch(() => {}) : null])
      .then(() => { if (ranRt && chRt !== ranRt) mirrorGone(o.userData, ranRt); });
  }
  /* THE OTHER COMPUTERS STILL HOLDING THE SIGNING KEY `pub`, by their ids at the store: each place another computer wrote carrying that
     key and not marked signed out, read from the mirror as the channel last brought it, under K kept here; where this run reached the
     store, only the computers its roster names. A computer that signed out keeping everything, its store off, never marks its place, and
     holds the key still. Read before forget(). */
  function holders(pub) {
    const key = me(), keys = keysNow || local();
    if (!key || !keys || !HEX64.test(String(pub))) return [];
    const roster = keysNow ? new Set((keysNow.devices || []).map((d) => d.id)) : null;
    const io = o.C.diskIO(path.join(mirrorRoot, keys.rt));
    let ids = [];
    try { ids = fs.readdirSync(path.join(mirrorRoot, keys.rt, "desks")); } catch { ids = []; }
    const out = [];
    for (const id of ids) {
      if (id === key.id || !ID_RE.test(id) || (roster && !roster.has(id))) continue;
      const b = io.read(placeRel(id)), p = b ? placeRead(b.toString("utf8"), id, keys.k) : null;
      if (p && p.pub === String(pub) && !(p.out > 0)) out.push(id); /* plant:ls-holders */
    }
    return out;
  }
  /* AT A SIGN-OUT, WHILE THE STORE RUNS: this computer's place written again marked signed out, and sent within `ms`, so the person's
     other computers read that this one no longer holds the key. The place keeps the key for the person's return. Answers whether it
     was written. */
  async function signOutMark(ms) {
    if (!keysNow || !ch) return false;
    const key = me(), own = key ? places().find((p) => p.by === key.id) : null;
    if (!own || own.out > 0) return false;
    const text = placeText(Object.assign({}, own, { t: o.now(), out: o.now() }), keysNow.k);
    if (!text) return false;
    o.C.diskIO(path.join(mirrorRoot, keysNow.rt), o.writeFile).write(placeRel(key.id), text); /* plant:ls-out-mark */
    const run = ch;
    run.kick();
    await new Promise((resolve) => {
      const t = setTimeout(resolve, Number(ms) > 0 ? Number(ms) : 6000);
      if (t.unref) t.unref();
      run.idle().then(() => { clearTimeout(t); resolve(); }, () => { clearTimeout(t); resolve(); });
    });
    return true;
  }
  /* A fact of this Studio's own kept beside the store's (the folder's last answer at a sign-in). */
  function note(k, v) { st[k] = v; save(); }
  /* A catalog the person removed with Remove (src/catalog-travel.cjs removed); the id of the catalog a folder here travels as (counted);
     the names of the catalogs too large to travel (bigNames). */
  function catalogRemoved(id) { if (travel) travel.removed(id); }
  function catalogCounted(dir) { return travel ? travel.counted(dir) : ""; }
  function catalogsBig() { return travel && keysNow ? travel.bigNames() : []; }
  return { look, tend, write, freshKey, holders, signOutMark, note, heldAll, owed, catalogsHeld, catalogRemoved, catalogCounted, catalogsBig, others, notices, noticeSeen, forget, stop, places,
    now: () => lookNow, state: () => st, running: () => !!ch, channel: () => ch, keys: () => keysNow, me };
}

/* THE MIRROR REMOVED: the store's mirror under `userData` and the channel's records beside it, of the store `rt` alone where named.
   Only inside userData/lead-store; the relay holds what it held. Each record goes before its mirror: a record left beside a mirror that
   is gone would have the next start send a deletion for every file it names, while a mirror left with no record is only sent again.
   `remove(at)` removes one entry whole. */
function mirrorGone(userData, rt, remove) {
  const root = path.join(userData, MIRROR_DIR), rm = typeof remove === "function" ? remove : (p) => fs.rmSync(p, { recursive: true, force: true });
  let names = [];
  try { names = fs.readdirSync(root, { withFileTypes: true }); } catch { return; }
  names = names.filter((e) => !rt || e.name === rt || e.name.startsWith(rt + "."));
  for (const e of names.filter((x) => !x.isDirectory()).concat(names.filter((x) => x.isDirectory()))) {
    try { rm(path.join(root, e.name)); } catch (err) { if (!err || !err.code) throw err; /* a file system's refusal: left; the next start or sign-out takes it */ }
  }
}
/* AT EACH START, BEFORE THE STORE RUNS: a mirror that holds a place with its copy in the clear, as an older build wrote it, is removed
   with the channel's records of it, and the store's state forgets what it wrote there and its catalogs' merge, so this Studio's place
   is written again sealed and the channel fetches the rest afresh. The keys stay where they are kept sealed: the signing key file,
   the teams file, the relay and the person's folder. `writeFile(at, text)` writes the state whole. Answers the stores whose mirrors
   went. */
function sweepPlain(userData, writeFile, remove) {
  const root = path.join(userData, MIRROR_DIR), gone = [];
  let names = [];
  try { names = fs.readdirSync(root, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name); } catch { return gone; }
  for (const rt of names) {
    let ids = [];
    try { ids = fs.readdirSync(path.join(root, rt, "desks")); } catch { ids = []; }
    const clear = ids.some((id) => {
      let text = "";
      try { text = fs.readFileSync(path.join(root, rt, "desks", id, PLACE_NAME), "utf8"); } catch { return false; }
      return placePlain(text);
    });
    if (clear) gone.push(rt);
  }
  if (!gone.length) return gone;
  /* The state first, so no state is left naming a write in a mirror that is gone (Sign out would count it owed for good); a state that
     cannot be written leaves every mirror for the next start. */
  const at = path.join(userData, STATE_NAME);
  let s = null;
  try { s = JSON.parse(fs.readFileSync(at, "utf8")); } catch { s = null; }
  if (plain(s) && ((plain(s.wrote) && gone.indexOf(s.wrote.rt) >= 0) || (plain(s.cat) && gone.indexOf(s.cat.rt) >= 0))) {
    if (plain(s.wrote) && gone.indexOf(s.wrote.rt) >= 0) delete s.wrote;
    if (plain(s.cat) && gone.indexOf(s.cat.rt) >= 0) delete s.cat;
    try { (typeof writeFile === "function" ? writeFile : (f, t) => fs.writeFileSync(f, t, { mode: 0o600 }))(at, JSON.stringify(s)); }
    catch (e) { if (!e || !e.code) throw e; return []; }
  }
  for (const rt of gone) mirrorGone(userData, rt, remove);
  return gone;
}

module.exports = { FOLDER_SCOPES, folderScope, OWN_KIND, ownKey, PLACE_NAME, PLACE_KIND, placeRel, placeText, placeRead, placePlain, bestOf, planOf, noticesOf, personalStoreFrom,
  othersOf,
  relayCalls, createLeadStore, mirrorGone, sweepPlain, STATE_NAME, OWN_NAME, MIRROR_DIR, SEEN_NAME };
