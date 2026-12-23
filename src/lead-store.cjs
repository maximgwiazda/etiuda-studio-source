"use strict";
/* A TEAM LEADER'S STUDIO IN THE COPIES KEPT WITH THEIR ACCOUNT, two of them (shell/main.js), each a store as the desk keeps one (the pinned
   engine's shell/sync/store.cjs and sync.cjs), with a content key K, a lead key S and a relay team of its own. The licence service keeps the
   keys of each and hands them to a computer its person has just signed in on in the browser, so nothing is typed and nothing chosen.
   THE LEADER'S OWN COPY (kind "lead") holds the signing key, the teams, their keys and the books of people, whatever sync or a policy
   says, never a catalog; no desk is handed its keys. THE PERSON'S OR THE ORGANISATION'S COPY (kind "own" or "company"), which their
   desks keep too, holds the catalogs where sync is on.
   A Studio joins each as one more of the person's computers, under a key of its own (ownKey), and keeps one file in its own place there,
   desks/<its id>/studio.json, which desks never follow: in the leader's copy what that copy holds, sealed under K alone; in the other
   this computer's name.

   Driven through what its caller passes in (createLeadStore's `o`), so legs run it over stand-ins. */
const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const Travel = require("./catalog-travel.cjs");
const { refusedRead, unreadAs, unreadOf, readOwn } = require("./whole-write.cjs");

const SPKI = Buffer.from("302a300506032b6570032100", "hex"), PKCS8 = Buffer.from("302e020100300506032b657004220420", "hex");
const HEX64 = /^[0-9a-f]{64}$/, ID_RE = /^k-[0-9a-f]{16}$/, ANY_ID = /^[0-9A-Za-z._-]{1,80}$/;
const sha = (b) => crypto.createHash("sha256").update(b).digest("hex");
const plain = (v) => !!v && typeof v === "object" && !Array.isArray(v);
const idOf = (pub) => "k-" + sha(Buffer.from(String(pub), "hex")).slice(0, 16);

/* ---- this Studio's own key at the store: one per computer, apart from the signing key, so adopting another computer's signing key
   changes nothing of who this computer is at the store. Its private half kept sealed by the system (vault). ---- */
const OWN_KIND = "etiuda-studio-store-key";
const ownShaped = (doc) => plain(doc) && doc.kind === OWN_KIND && doc.format === 1 && HEX64.test(String(doc.pub)) && typeof doc.private === "string";
/* Whether `file` is a store key that does not open here: read once, a refused read thrown, never taken for a key that is lost. */
function ownKeyShut(file, vault) {
  let doc = null;
  try { doc = JSON.parse(readOwn(file, "utf8")); } catch (e) { if (refusedRead(e)) throw e; }
  if (!ownShaped(doc)) return false;
  try { return !HEX64.test(String(vault.open(Buffer.from(doc.private, "base64")))); } catch { return true; }
}
function ownKey(file, vault) {
  let doc = null;
  try { doc = JSON.parse(fs.readFileSync(file, "utf8")); } catch { doc = null; }
  if (ownShaped(doc)) {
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
   sealed under the store's content key K (placeSealKey), `host` this computer's name for the list of others, `opened` when this Studio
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
/* A place where only the work travels: the computer's name and no key, which a Studio from before the two copies reads as no place. */
const BARE_FORMAT = 4;
const placeBare = (p) => JSON.stringify({ kind: PLACE_KIND, format: BARE_FORMAT, by: p.by, t: p.t, host: HOST_RE.test(String(p.host || "")) ? String(p.host) : "" });
function bareRead(text, by) {
  let j = null;
  try { j = typeof text === "string" && text.length <= PLACE_MAX ? JSON.parse(text) : null; } catch { j = null; }
  return plain(j) && j.kind === PLACE_KIND && j.format === BARE_FORMAT && j.by === by ? { by, host: HOST_RE.test(String(j.host || "")) ? String(j.host) : "" } : null;
}
/* Whether the copy `now` holds every item of the copy `was`: the same key, each team at its place on the relay, each team key
   and each person and computer the books name. */
function carriesAll(now, was) {
  const list = (c, k) => (Array.isArray(c[k]) ? c[k] : []), part = (c, k) => (plain(c.people) && plain(c.people[k]) ? c.people[k] : {});
  const names = (a, b) => Object.keys(plain(b) ? b : {}).every((k) => plain(a) && Object.prototype.hasOwnProperty.call(a, k));
  return now.public === was.public
    && list(was, "relays").every((r) => list(now, "relays").some((x) => x.team === r.team && x.rt === r.rt))
    && list(was, "epochs").every((r) => list(now, "epochs").some((x) => x.team === r.team && x.epoch === r.epoch && x.key === r.key)) /* plant:lk-every-item */
    && Object.keys(part(was, "people")).every((id) => names(part(now, "people")[id], part(was, "people")[id]))
    && Object.keys(part(was, "seats")).every((id) => names((part(now, "seats")[id] || {}).desks, part(was, "seats")[id].desks));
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
/* The place every Studio is to follow: the highest generation, then one whose copy carries teams before one that carries none (a sign-out
   writes its place again, so the latest may lead nothing), then the latest written. Null where none reads. */
function bestOf(places) {
  let best = null;
  const leads = (p) => (p.copy && Array.isArray(p.copy.relays) && p.copy.relays.length ? 1 : 0);
  const after = (p, q) => p.gen - q.gen || leads(p) - leads(q) || p.t - q.t || (p.by > q.by ? 1 : -1);
  for (const p of Array.isArray(places) ? places : []) {
    if (!p) continue;
    if (!best || after(p, best) > 0) best = p; /* plant:ls-best */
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
      return { ok: false, why: j && typeof j.error === "string" ? j.error.slice(0, 40) : "relay", status: res.status };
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
      /* Each computer's latest enrolment, signed by S with its time: when it was last seen (othersOf); and `back`, the relay's own mark on one
         newly listed that has not said its whole place is there. */
      if (typeof o.seen === "function") o.seen(j.keys.filter((e) => plain(e) && typeof e.id === "string" && ANY_ID.test(e.id) && Number.isSafeInteger(e.t)).map((e) => ({ id: e.id, t: e.t, back: e.back === true })));
      return { ok: true, rev: j.rev, keys: j.keys };
    },
    /* This Studio's word that the relay holds its whole place, by its own key over the relay's bytes (relay/core.cjs wholeBytes): {ok, rev}. A
       relay without the route (404) has nothing to be told. */
    async whole(keys) {
      const u = at(keys);
      if (!u) return { ok: false, why: "relay" };
      const t = o.now(), bytes = Buffer.from("etiuda-relay-store-whole\n" + keys.rt + "\n" + t + "\n" + me.id, "utf8");
      const r = await post(u + "/t/" + keys.rt + "/whole", { key: me.id, pub: me.pub, t, sig: me.sign(bytes) });
      return r.ok ? { ok: true, rev: plain(r.json) ? r.json.rev : undefined } : r.status === 404 ? { ok: true } : r; /* plant:ls-whole-older */
    },
  };
}

/* THE ACCOUNTS WHOSE CATALOGS THIS COMPUTER HAS HELD, kept in `file`: seen() the marks, null while the system will not let the record be
   read, and then nothing is added to it; see(mark) adds one. */
function seenRecord(file, writeFile) {
  const seen = () => {
    try { const d = JSON.parse(readOwn(file, "utf8")); return plain(d) && Array.isArray(d.seen) ? d.seen.filter((m) => typeof m === "string") : []; }
    catch (e) { return refusedRead(e) ? null : []; }
  };
  const see = (mark) => {
    const was = seen();
    if (!was || was.indexOf(mark) >= 0) return;
    try { fs.mkdirSync(path.dirname(file), { recursive: true }); writeFile(file, JSON.stringify({ seen: was.concat([mark]) })); } catch { /* written at the next merge */ }
  };
  return { seen, see };
}

/* ---- one Studio's part in one copy ---------------------------------------------------------------------------------------
   `o`: userData; vault {available, seal, open}; now(); L, SY, C, core (the pinned store.cjs, sync.cjs, channel.cjs and relay/core.cjs);
   request(method, url, headers, body) and connect the relay's, relayOk(url), relayUrl, writeFile(at, text); provider() the signed-in
   provider's id or ""; keeper(kind) the row of a kind of copy at the licence service (store.cjs keeper); grant(rt, sPub, extra) its
   store/studio answer; host() this computer's name; told() is called whenever what the page shows changes; offList(), where given, looks
   again once the relay took this Studio off; names {state, mirror} its own files under userData, where they are not lead-store.json and
   lead-store/. The own key userData/lead-store-key.json is one for both copies.
   The leader's own copy is given `kind` "lead"; here() this computer's signing key {pub, unspent}, pub "" for none; rows() {pub, digest,
   make()} the place's payload now, make() answering {copy, public} when it is written, or null where there is no key to carry;
   adopt(place, plan), which takes a place (true where it took it); lacking() what the licence service records of the person's teams beside
   those led here: "none" not led here, "some", "all", or "unreached"; older() the places of the other copy, from before there were two;
   and first() the state it starts with, the key's generation kept beside that copy.
   The other is given policy(), the machine's word on sync; catalogs, what src/catalog-travel.cjs asks of this computer's catalogs folder
   (its roots, older, stem, sampleId, write, trash, mayLand, account and busy); and handed(place), whether the leader's copy holds every
   item of the part this computer's place there still carries. The accounts whose catalogs this computer has held are kept in
   userData/catalog-accounts.json, which a sign-out leaves. */
const REMOVED = ["capped", "taken-off"]; /* the relay's words for a computer it took off the list (the pinned store.cjs) */
const STATE_NAME = "lead-store.json", OWN_NAME = "lead-store-key.json", MIRROR_DIR = "lead-store", SEEN_NAME = "catalog-accounts.json";
const LEAD_STATE_NAME = "lead-copy.json", LEAD_MIRROR_DIR = "lead-copy";
/* The copies of the work, and where one not in use here keeps its state and its mirror while its keys are made anew (`o.visit`). */
const WORK_KINDS = ["own", "company"], visitNames = (kind) => ({ state: "visited-" + kind + ".json", mirror: "visited-" + kind });
function createLeadStore(o) {
  const names = o.names || { state: STATE_NAME, mirror: MIRROR_DIR }, carries = typeof o.rows === "function";
  const stateFile = path.join(o.userData, names.state), mirrorRoot = path.join(o.userData, names.mirror);
  let st = readState(), ch = null, chRt = "", chRev = -1, certNow = null, keysNow = null, lookNow = null, busy = null, after = Promise.resolve();
  /* The store this Studio's channel has reached at least once (a first merge of the catalogs waits for it). */
  let reachedRt = "";
  /* This Studio's own entry as the relay last listed it, `back` while it waits for the word that the whole place is there; the list revision that word
     was taken at; the cycles that reached the relay, counted, the one the word last went after, and whether it is out. */
  let mineOn = { rt: "", back: false }, said = { rt: "", rev: -1 }, cycles = 0, triedAt = -1, saying = false;
  function readState() {
    let s = null, failed = null;
    try { s = JSON.parse(readOwn(stateFile, "utf8")); } catch (e) { failed = e; }
    if (!plain(s)) s = {};
    return unreadAs(s.gen === undefined && typeof o.first === "function" ? Object.assign({}, o.first(), s) : s, failed);
  }
  /* A state the system would not let be read is read again at the next act; false while it still will not, and then nothing is asked or kept. */
  function stateRead() {
    if (unreadOf(st)) st = readState();
    return !unreadOf(st);
  }
  function save() {
    if (unreadOf(st)) return;
    try { fs.mkdirSync(o.userData, { recursive: true }); o.writeFile(stateFile, JSON.stringify(st)); } catch { /* kept in memory; written at the next change */ }
  }
  const me = () => ownKey(path.join(o.userData, OWN_NAME), o.vault);
  /* THIS STUDIO TAKEN OFF STORE `rt`'S LIST OWES ITS WHOLE PLACE, the relay having let its files go with it: st.away says "left" from before it
     can enrol again, "owed" once the channel's record owes each file again (placeAgain), and nothing once the relay has them all and, where it
     marks this Studio's entry, has been told so (placeWhole). A Studio just added owes the same word.
     It is the store's, so a sign-out sets it aside with the rest. */
  const away = (rt) => (plain(st.away) && st.away.rt === rt ? st.away.word : "");
  function awayKept(rt, word) {
    if (away(rt) === word) return;
    if (word) st.away = { rt, word }; else delete st.away;
    /* Nothing that came before counts as a cycle since the return. */
    if (word === "left") reachedRt = "";
    save();
  }
  /* This Studio's entry as a look read it. Marked with no word kept: nothing sent to that store before means it is new, and anything sent was let go
     with an earlier place. A list read before the word was taken still shows the mark and says nothing. */
  function listedNow(rt, rev, back) {
    mineOn = { rt, back: back && !(said.rt === rt && rev <= said.rev) };
    if (mineOn.back && !away(rt)) awayKept(rt, sentBefore(rt) ? "left" : "owed"); /* plant:ls-new-owes */
  }
  /* Whether the channel's record shows a file of this Studio's place sent to store `rt`, or cannot be read. */
  function sentBefore(rt) {
    const key = me();
    let s = null;
    try { s = JSON.parse(fs.readFileSync(path.join(mirrorRoot, rt) + ".json", "utf8")); } catch (e) { return !(e && e.code === "ENOENT"); }
    return !!key && plain(s) && plain(s.sent) && Object.keys(s.sent).some((k) => k.startsWith(placeOf(key.id)) && plain(s.sent[k]) && !s.sent[k].del);
  }
  /* The relay took this Studio off while it ran: the channel stops, what it holds stays, and one look says why. That look enrols again only
     under a policy holding the store on; else only a sign-in does. */
  function offList(rt) {
    if (chRt !== rt) return;
    awayKept(rt, "left");
    stop();
    if (typeof o.offList === "function") o.offList();
  }
  /* The relay's calls of a look. An enrolment as the person's own act, or a policy's, passes over a removal, so it is asked first as every
     other look asks, which hears of one. */
  function callsNoting(key, seen) {
    const calls = relayCalls(Object.assign({}, o, { seen }), key);
    return Object.assign({}, calls, { async enrol(keys, cert, on) {
      const r = await calls.enrol(keys, cert, false), off = !r.ok && REMOVED.indexOf(r.why) >= 0;
      if (off) awayKept(keys.rt, "left"); /* plant:ls-away-left */
      return on === true && (r.ok || off) ? calls.enrol(keys, cert, true) : r;
    } });
  }
  function local() {
    if (!st.keys) return null;
    try { return o.L.keyRead(String(o.vault.open(Buffer.from(st.keys, "base64")))); } catch { return null; }
  }
  /* Null: the keys made here lost to another computer's, and are let go. */
  function keep(keys) {
    if (!keys) { delete st.keys; save(); return; }
    try { st.keys = Buffer.from(o.vault.seal(o.L.keyText(keys))).toString("base64"); save(); } catch { /* the licence service holds them */ }
  }
  /* WHAT STANDS BETWEEN THE PERSON'S TEAMS AND THIS COMPUTER: "unsent" where the licence service records teams whose keys are in no place of
     this copy, "apart" where this computer leads with another key than the copy's, "" else. */
  let standing = "", looks = 0, lack = { look: -1, word: "" };
  async function lacking() {
    if (typeof o.lacking !== "function") return "none";
    if (lack.look !== looks || lack.word === "unreached") lack = { look: looks, word: String(await Promise.resolve(o.lacking()).catch(() => "unreached")) };
    return lack.word;
  }
  /* THE LEADER'S ROW IS MADE only by a computer leading a team the licence service records, or where it records none: keys made over teams led from
     elsewhere would be a copy that looks finished and holds none of them. An ended row, which only a person with no team can have,
     stays ended until a sign-in in the browser or a new team here (`anew`), and is as none then. */
  function keeperOf(kind, anew) {
    if (typeof o.keeper !== "function") return null;
    const k = o.keeper(kind);
    /* Keys being made anew (anew): until the service's row names the new store, every look is of that store, whose keys are kept here. */
    if (plain(st.anew) && st.anew.rt) {
      return Object.assign({}, k, { async read() {
        const r = await k.read(), mine = r.ok ? local() : null;
        return mine && mine.rt === st.anew.rt ? { ok: true, rev: r.rev, rt: mine.rt, ended: false, keys: mine, sealed: false } : r.ok ? { ok: false, why: "unreached" } : r;
      } });
    }
    if (kind !== "lead") return k;
    return Object.assign({}, k, {
      async read() {
        const r = await k.read();
        if (!r.ok || !r.ended || !anew) return r; /* plant:lk-ended-rests */
        const mine = local();
        if (mine && mine.rt === r.rt) { delete st.keys; save(); }
        return { ok: true, rev: r.rev, rt: "", ended: false, keys: null, sealed: false };
      },
      async create(keys) {
        const word = await lacking();
        if (word === "unreached") return { ok: false, why: word };
        if (word === "all") return { ok: false, why: "unsent" }; /* plant:lk-unsent-makes-none */
        const put = await k.create(keys);
        if (put.ok) { st.mine = keys.rt; save(); }
        return put;
      },
    });
  }
  /* One look: the row read, the store adopted, made or kept, this Studio enrolled; then the channel runs while it is on. `fresh` a
     sign-in's own look, which enrols this Studio as the person's own act. Answers the look ({state, why}). Looks run one at a time. */
  let rests = 0;
  function look(fresh, anew) {
    const run = after.then(() => lookOnce(fresh === true, anew === true));
    after = run.catch(() => {});
    return run;
  }
  async function lookOnce(asked, anew) {
    if (!stateRead()) return settle({ state: "unavailable", why: "unread" });
    /* A sign-in whose account's work had to be brought back first looks at the store only after Studio starts again (`signin`). */
    const fresh = asked || st.signin === true, began = rests; /* plant:ls-signin-fresh */
    const provider = o.provider(), key = me();
    if (!provider || !key) return settle({ state: "unavailable", why: provider ? "keyring" : "signin" });
    /* Machine policy, as the desk reads it (store.cjs storePolicy): off, nothing is asked of the service or the relay for this copy. */
    const pol = typeof o.policy === "function" ? o.policy() : { on: true, company: false, held: false };
    if (!pol || pol.on !== true) { stop(); return settle({ state: "off", why: "policy" }); } /* plant:ls-policy-off */
    looks++;
    let seen = null;
    const kind = o.kind || (pol.company === true ? "company" : "own");
    anewOf(kind);
    const io = { keeper: keeperOf(kind, anew || fresh), local, keep, grant: (rt, sPub, extra) => o.grant(rt, sPub, Object.assign({ desk: key.pub }, extra, kind === "lead" ? { kind } : { company: kind === "company" })),
      relay: callsNoting(key, (list) => { seen = list; }), me: { id: key.id, pub: key.pub, desk: key.id }, url: o.relayUrl, rand: (n) => crypto.randomBytes(n),
      fresh, made: st.made || "", removed: st.removed || "", listed: st.listed || "", heldOn: pol.held === true && pol.on === true };
    const got = await o.L.storeLook(io);
    if (rests !== began) return lookNow; /* plant:ls-rest-look */
    st.made = (got.state === "paused" || got.state === "unavailable") && got.made === true && got.keys ? got.keys.rt : got.state === "on" ? "" : st.made || "";
    st.removed = got.state === "paused" && typeof got.removed === "string" ? got.removed : got.state === "on" ? "" : st.removed || "";
    if (got.state === "on" && typeof got.listed === "string") st.listed = got.listed;
    if (got.state === "on" && !st.since) st.since = o.now();
    /* A sign-in's own look marks when this Studio last joined, which a Forget pressed before it does not reach (forgottenBy). */
    if (got.state === "on" && fresh) { st.joined = o.now(); delete st.signin; }
    if (got.state === "on" && seen) {
      const on = new Set((got.keys.devices || []).map((d) => d.id)), at = {};
      for (const e of seen) if (on.has(e.id)) at[e.id] = Math.max(Number(at[e.id]) || 0, e.t);
      st.seenAt = at;
      listedNow(got.keys.rt, got.keys.rev, seen.some((e) => e.id === key.id && e.back === true));
    }
    save();
    if (kind === "lead" && got.why === "unsent") standing = "unsent";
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
    try {
      ch = o.C.createChannel(Object.assign(o.SY.storeChannelOptions(got.keys, { id: key.id, pub: key.pub, privateKey: key.privateKey }, () => certNow, mirrorRoot, o.L.pubOf),
        { io: mirrorIO(rt), write: o.writeFile, request: o.request, connect: o.connect, say: (line) => { if (typeof o.say === "function") o.say(line); },
          onRemoved: () => offList(rt), /* plant:ls-on-removed */
          onHere: () => { if (chRt === rt) { reachedRt = rt; cycles++; tend().catch(() => {}); } } }, o.channelExtra || {}));
      chRt = rt; chRev = got.keys.rev;
      ch.program.loadTeamFile(o.SY.storeTeamDoc(got.keys, o.L.pubOf, o.C.signedBytes));
      ch.start();
    } catch (e) {
      /* The channel makes none while another program holds its record: nothing is kept, and the next look makes it. */
      if (!e || !e.held) throw e;
      stop();
    }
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
  /* The name of computer `id`, as its place here says it; "" where none does. */
  function hostOf(id) {
    const b = keysNow ? o.C.diskIO(path.join(mirrorRoot, keysNow.rt)).read(placeRel(id)) : null, text = b ? b.toString("utf8") : "";
    const p = b ? bareRead(text, id) || placeRead(text, id, keysNow.k) : null;
    return p ? p.host : "";
  }
  /* After a cycle reached the relay: the best place taken where it is to be, then this Studio's own place written where what it carries
     changed. One at a time. */
  function tend() {
    if (busy) return busy;
    const reached = reachedRt;
    busy = tendOnce().then((plan) => catalogsOnce().then(() => placeAgain(plan, reached)).then(() => plan)).finally(() => { busy = null; });
    return busy;
  }
  /* THE CATALOGS (src/catalog-travel.cjs), merged into the mirror after the place, and the channel kicked where this Studio's part of
     them changed. Their state is kept beside the store's own (st.cat); the accounts seen here (SEEN_NAME) outlast a sign-out, so the
     next account's Studio knows another's catalogs may be here. */
  const { seen, see } = seenRecord(path.join(o.userData, SEEN_NAME), o.writeFile);
  const travel = o.catalogs ? Travel.createCatalogTravel(Object.assign({}, o.catalogs, { SY: o.SY, now: o.now, host: o.host,
    me: () => { const k = me(); return k ? k.id : ""; },
    hostOf,
    /* A merge still running when the person signs out writes nothing back: the state is the store's it was made for, or none. */
    load: () => st.cat, save: (s) => { if (!keysNow || !plain(s) || s.rt !== keysNow.rt) return; st.cat = s; save(); }, seen, see })) : null;
  async function catalogsOnce() {
    if (!travel || !keysNow || !ch) return false;
    const changed = await travel.tend(o.C.diskIO(path.join(mirrorRoot, keysNow.rt), o.writeFile), keysNow, reachedRt === keysNow.rt);
    if (changed && ch) ch.kick();
    if (changed && typeof o.told === "function") o.told();
    return changed;
  }
  /* Once a cycle since the return has reached the relay and what it brought is merged, so what goes again is what this Studio holds now. Nothing
     goes while a key or a team of the account's is still to be taken. */
  async function placeAgain(plan, reached) {
    if (!keysNow || !ch || reached !== keysNow.rt || reachedRt !== reached || plan === "unadopted") return;
    const rt = keysNow.rt, key = me(), word = away(rt);
    if (!key || !word) return;
    /* Read again after the wait: a look may have heard meanwhile that this Studio is off the list once more. */
    if (word === "owed") { if (await heldAll() && away(rt) === word && placeSent(rt, key.id)) placeWhole(rt); return; }
    const sent = ch.program.state().sent;
    /* A file of its own it took back from the relay is owed too, which the channel's resend alone passes over. */
    for (const rel of Object.keys(sent)) if (rel.startsWith(placeOf(key.id))) delete sent[rel].taken;
    ch.program.resendEpoch(1);
    awayKept(rt, "owed");
    ch.kick();
  }
  const placeOf = (id) => "desks/" + id + "/";
  /* Whether the relay has acknowledged each file of this Studio's place as it stands in the mirror, and each removal. */
  function placeSent(rt, id) {
    const io = o.C.diskIO(path.join(mirrorRoot, rt)), names = io.list(), sent = sentAll();
    if (Array.isArray(names.unread) && names.unread.length) return false;
    const here = names.filter((rel) => rel.startsWith(placeOf(id))), of = (rel) => sent[o.C.pathKey(rel)];
    const there = new Set(here.map((rel) => o.C.pathKey(rel)));
    return here.length > 0 && here.every((rel) => { const s = of(rel), b = io.read(rel); return !!s && !s.del && s.owe !== true && !!b && s.sha === sha(b); })
      && Object.keys(sent).every((k) => !k.startsWith(placeOf(id)) || sent[k].del || there.has(k));
  }
  /* Whether each catalog this Studio's ledger names has its bytes in its place: one missing from this computer and from the place has not. */
  function placeFull(rt, id) {
    const io = o.C.diskIO(path.join(mirrorRoot, rt)), b = io.read(Travel.ledgerRel(id));
    if (!b) return true;
    const doc = o.SY.syncRead(b.toString("utf8"), id);
    return !!doc && Object.keys(doc.items).every((i) => {
      if (doc.items[i].h === null) return true;
      const f = io.read(Travel.fileRel(id, i));
      return !!f && sha(f) === doc.items[i].h;
    });
  }
  /* The relay has this Studio's whole place, catalogs included, and is told so where it marks this Studio's entry. Not taken, the word stays owed and
     goes after a later cycle. */
  function placeWhole(rt) {
    const key = me(), mine = ch;
    if (!(mineOn.rt === rt && mineOn.back)) { awayKept(rt, ""); return; }
    if (!key || saying || cycles === triedAt) return;
    if (!placeFull(rt, key.id)) return; /* plant:ls-whole-full */
    saying = true; triedAt = cycles;
    relayCalls(o, key).whole(keysNow).catch(() => ({ ok: false })).then((r) => {
      saying = false;
      if (!r.ok || ch !== mine || chRt !== rt || away(rt) !== "owed") return;
      if (Number.isSafeInteger(r.rev)) said = { rt, rev: r.rev };
      mineOn = { rt, back: false };
      awayKept(rt, "");
    });
  }
  /* The channel's record of what the relay took, by the mirror's path; empty while this Studio is off the list or only just back on it, since what
     the record shows sent then is at the relay no more. */
  function sentAll() {
    if (!keysNow || away(keysNow.rt) === "left") return {};
    let s = null;
    try { s = JSON.parse(fs.readFileSync(path.join(mirrorRoot, keysNow.rt) + ".json", "utf8")); } catch { s = null; }
    return s && plain(s.sent) ? s.sent : {};
  }
  /* The channel's own record of what reached the relay, by a path of the mirror. */
  function sentOf() {
    const sent = sentAll();
    return (rel) => { const k = o.C.pathKey(rel); return Object.prototype.hasOwnProperty.call(sent, k) ? sent[k] : null; };
  }
  /* What the store holds of the catalogs here ({held, owed, big}, src/catalog-travel.cjs holding), by the mirror of the store last
     reached, whether its channel runs now or not; none held before any store was reached in this run. */
  function catalogsHeld() {
    if (!travel) return { held: [], owed: 0, big: 0 };
    if (!keysNow) { const r = travel.here(); return { held: [], owed: Object.keys(r.items).filter((i) => r.pristine.indexOf(i) < 0).length, big: 0 }; }
    return travel.holding(o.C.diskIO(path.join(mirrorRoot, keysNow.rt)), keysNow, sentOf());
  }
  /* THE ROWS OF EVERY OTHER READABLE PLACE under the signing key `pub`, the latest written first: the computer that wrote last need not have
     read what the others added. What is held here stays. A place is taken once for each time it was written; one that does not land is
     asked again at the next tending and holds nothing up, its rows still standing in the store. */
  async function othersTaken(places, pub) {
    const done = plain(st.tookOf) ? st.tookOf : {};
    for (const p of places.filter((x) => !!pub && x.pub === pub && done[x.by] !== x.t).sort((a, b) => b.t - a.t)) {
      let got = false;
      try { got = await o.adopt(p, "rows"); } catch { got = false; }
      if (got === true) { st.tookOf = Object.assign({}, st.tookOf, { [p.by]: p.t }); save(); } /* plant:ls-every-place */
    }
  }
  /* Every place taken from again: a key here was set aside, and another computer's place may carry the one that stands. */
  function retake() { stateRead(); st.took = ""; st.tookOf = {}; save(); return tend(); }
  async function tendOnce() {
    if (!keysNow || !ch) return null;
    const key = me();
    if (!key) return null;
    /* The signing key here is the new one: it is written into no store whose keys another computer holds. */
    if (carries && plain(st.anew) && !st.anew.rt) return "anew";
    if (!carries) { await plate(disk()); return "plate"; }
    /* A computer's place in the other copy, from before there were two, stands until it has one here. */
    const now = places(), all = now.concat((typeof o.older === "function" ? o.older() : []).filter((p) => !now.some((x) => x.by === p.by))), others = all.filter((p) => p.by !== key.id); /* plant:lk-older */
    const here = await o.here();
    /* This computer's own place carries another key than the one made here and never signed with: the key here stopped opening and was made
       anew, and the place may be the account's only copy of the former one, which is taken back rather than written over. */
    const own = all.find((p) => p.by === key.id), former = !!own && !!here && here.unspent === true && own.pub !== here.pub; /* plant:ls-own-former */
    const best = former ? own : bestOf(others);
    const gen = Number.isSafeInteger(st.gen) && st.gen > 0 ? st.gen : 1;
    const plan = planOf(Object.assign({ gen }, here), best);
    /* The same key with a later generation beside it: Studio ended between taking the key and recording its generation. */
    if (plan === "rows" && best.gen > gen) { st.gen = best.gen; save(); } /* plant:ls-gen-caught-up */
    /* NOTHING IN THE COPY, AND IT IS NOT "NO TEAMS": where the licence service records teams not led here, the computer that made the row has them
       to send, and this one writes nothing of its own over that. */
    if (!best && !now.length && st.mine !== keysNow.rt) {
      const word = await lacking();
      if (word === "some" || word === "all") standing = "unsent";
      if (word !== "none") { if (typeof o.told === "function") o.told(); return "unsent"; } /* plant:lk-unsent-writes-none */
    }
    /* Another key that leads no team stands in nobody's way: this computer's own is written beside it, and taken there. */
    standing = plan === "apart" && !!here && !!here.pub && best.gen >= gen && Array.isArray(best.copy.relays) && best.copy.relays.length > 0 ? "apart" : "";
    const mark = best ? best.by + ":" + best.t : "";
    let took = false;
    if ((plan === "adopt" || plan === "rows") && st.took !== mark) {
      let got = false;
      try { got = await o.adopt(best, plan); } catch { got = false; }
      took = got === true;
      /* The key's generation goes with the key, whether or not the teams beside it landed ("key"): a place written under it at an older one
         would not be given way to by a computer still holding the former key. */
      if (plan === "adopt" && (took || got === "key")) { st.gen = best.gen; st.opened = o.now(); save(); } /* plant:ls-key-gen */
      if (took) { st.took = mark; st.tookOf = Object.assign({}, st.tookOf, { [best.by]: best.t }); save(); }
    }
    /* A key to be taken and not taken: nothing of this computer's own is written, so no other computer takes it for the person's. Nor over
       a place whose teams did not all land here: one written later without them would be the one every computer follows. */
    if (plan === "adopt" && !took) { if (typeof o.told === "function") o.told(); return "unadopted"; } /* plant:ls-unadopted */
    await othersTaken(others.filter((p) => p !== best), plan === "adopt" || plan === "rows" ? best.pub : (here && here.pub) || "");
    if (plan === "rows" && st.took !== mark) { if (typeof o.told === "function") o.told(); return "unadopted"; } /* plant:ls-rows-unadopted */
    if (plan === "apart" && st.apart !== mark) { st.apart = mark; save(); }
    if (standing) { if (typeof o.told === "function") o.told(); return plan; } /* plant:lk-apart-writes-none */
    await write();
    if (typeof o.told === "function") o.told();
    return plan;
  }
  const disk = () => o.C.diskIO(path.join(mirrorRoot, keysNow.rt), o.writeFile);
  /* WHERE ONLY THE WORK TRAVELS, this computer's place says its name. One still carrying the leader's part, from before the leader had a copy of
     their own, stays as it was written until that copy holds each item of it; one that does not read stays too, as it may hold that part. */
  async function plate(io) {
    const key = me(), rel = placeRel(key.id), b = io.read(rel), text = b ? b.toString("utf8") : "", bare = b ? bareRead(text, key.id) : null;
    const was = b && !bare ? placeRead(text, key.id, keysNow.k) : null;
    if (b && !bare && !was) return;
    if (was && (await Promise.resolve(typeof o.handed === "function" && o.handed(was)).catch(() => false)) !== true) return; /* plant:lk-handed-first */
    if ((bare && bare.host === String(o.host() || "")) || !keysNow || !ch) return;
    io.write(rel, placeBare({ by: key.id, t: o.now(), host: o.host() }));
    ch.kick();
  }
  /* Whether the relay holds, in this computer's place of this copy, every item of the place `was` of the other. */
  async function holds(was) {
    if (!keysNow || !ch || !(await placeHeld())) return false;
    const key = me(), mine = key ? places().find((p) => p.by === key.id) : null;
    return !!mine && mine.pub === was.pub && carriesAll(mine.copy, was.copy);
  }
  /* WHY NO TEAM MAY BE MADE YET, "" where the licence service holds this copy's keys and the relay this computer's signing key in it, both
     asked now: "unsent" or "apart" as `standing`, else the reason of the look, the service or the relay. */
  async function confirmed() {
    if (lookNow && lookNow.state === "ended") await look(false, true);
    if (!ch || !keysNow) return standing || (lookNow && lookNow.why) || "unreached";
    let row = await keeperOf("lead").read();
    const other = () => row.ended || row.rt !== keysNow.rt;
    /* Ended, though the service still names its store, or another store's by now: looked at once more, an ended one made anew. */
    if (row.ok && other()) {
      await look(false, row.ended);
      if (!ch || !keysNow) return standing || (lookNow && lookNow.why) || "unreached";
      row = await keeperOf("lead").read();
    }
    if (!row.ok) return row.why; /* plant:lk-service-asked */
    if (other()) return "moved"; /* plant:lk-row-stands */
    for (let i = 0; i < 4 && ch; i++) {
      const from = cycles;
      ch.kick(); await ch.idle();
      if (cycles === from) return "relay"; /* plant:lk-relay-asked */
      await tend();
      if (standing) return standing;
      if (await placeHeld()) return ""; /* plant:lk-place-held */
    }
    return "relay";
  }
  /* What this Studio's place carries, as one digest: the rows, the key's generation and when it was taken. */
  function digestOf(rows) {
    const gen = Number.isSafeInteger(st.gen) && st.gen > 0 ? st.gen : 1;
    return sha(rows.digest + "\n" + gen + "\n" + (st.opened || 0));
  }
  /* This Studio's own place, written where what it carries changed since the last write, or where the mirror no longer holds what was written: the
     channel drops it after a long time away (the pinned channel.cjs reconcile). */
  async function write() {
    if (!keysNow || !ch) return false;
    /* What this Studio holds does not read: the place stays as it was written, never one without it. */
    let rows = null;
    try { rows = await o.rows(); } catch { return false; }
    const key = me();
    if (!key || !rows) return false;
    const gen = Number.isSafeInteger(st.gen) && st.gen > 0 ? st.gen : 1;
    const digest = digestOf(rows), io = o.C.diskIO(path.join(mirrorRoot, keysNow.rt), o.writeFile), was = io.read(placeRel(key.id));
    if (st.wrote && st.wrote.digest === digest && st.wrote.rt === keysNow.rt && !!was && sha(was) === st.wrote.sha) return false;
    const made = await rows.make();
    if (!made || !plain(made.copy) || made.public !== rows.pub) return false;
    const text = placeText({ by: key.id, t: o.now(), gen, pub: rows.pub, copy: made.copy, host: o.host(), opened: st.opened || 0 }, keysNow.k);
    if (!text) return false;
    io.write(placeRel(key.id), text);
    st.wrote = { digest, rt: keysNow.rt, sha: sha(Buffer.from(text, "utf8")) };
    save();
    ch.kick();
    return true;
  }
  /* A fresh signing key made here over another (src: setKeyAsideAndMakeNew): one generation past every one seen, so every Studio reading
     the store takes it in the old one's place (R8 (d)). */
  function freshKey() {
    stateRead();
    const seen = places().reduce((m, p) => Math.max(m, p.gen), Number.isSafeInteger(st.gen) ? st.gen : 1);
    st.gen = seen + 1; st.opened = 0;
    save();
    return tend();
  }
  /* THE KEYS OF THIS COPY MADE ANEW, in a store of its own: new keys, kept here before anything is made with them; what the former store's
     mirror holds, carried into this Studio's own place of the new one; that place taken by the relay whole; and only then the service's row
     changed for it, which ends the former store. Cut off anywhere, the next call goes on with the same keys. "" once done, else why not yet:
     "browser" where the service asks for a sign-in in the browser. `only`: the store whose keys are meant; another standing there was made since. A copy never made, or turned off, has no keys to make anew.
     A copy not in use here (`o.visit`) is let go once that is done, what it held here with it: nothing of it ever meets this computer's work. */
  /* Keys being made for the other kind of copy than the one now meant, the policy having changed meanwhile: let go, so one copy's work never goes into
     the other's. Both rows name their former stores still, and the step begins again. */
  function anewOf(kind) {
    if (!plain(st.anew) || !st.anew.rt || st.anew.kind === kind) return;
    delete st.anew; delete st.keys; st.made = "";
    save();
  }
  function anewAsked() { if (stateRead() && !plain(st.anew)) { st.anew = { asked: true }; save(); } }
  function anew(only) {
    const run = after.then(() => anewOnce(only));
    after = run.catch(() => {});
    return run;
  }
  async function anewDone(ended) {
    delete st.anew; save();
    if (o.visit === true) {
      await leave();
      for (const n of [names.mirror, names.state]) fs.rmSync(path.join(o.userData, n), { recursive: true, force: true });
      return "";
    }
    /* A copy the person turned off everywhere stays off; the leader's own is made again by the sign-in this follows. */
    await lookOnce(ended !== true || o.kind === "lead");
    return "";
  }
  async function anewOnce(only) {
    if (!stateRead()) return "unreached"; /* a making anew already begun is in the state, and is not begun twice */
    const pol = typeof o.policy === "function" ? o.policy() : { on: true, company: false };
    if (!pol || pol.on !== true) { if (st.anew) { delete st.anew; save(); } return ""; }
    if (!o.provider() || !me()) return "unreached";
    const kind = o.kind || (pol.company === true ? "company" : "own");
    anewOf(kind);
    if (!plain(st.anew) || !st.anew.rt) {
      const row = await o.keeper(kind).read();
      if (!row.ok) return row.why;
      if (row.ended || !row.rt || (only && row.rt !== only)) return anewDone(row.ended);
      const why = await anewBegun(row, kind);
      if (why) return why;
    }
    await lookOnce(true);
    if (!ch || !keysNow || keysNow.rt !== st.anew.rt) return (lookNow && lookNow.why) || "unreached";
    for (let i = 0; i < 4 && ch; i++) {
      ch.kick(); await ch.idle(); await tend();
      if (await anewHeld()) break;
    }
    if (!(await anewHeld())) return "relay";
    for (let i = 0; i < 2; i++) {
      const put = await o.keeper(kind).replace(local(), st.anew.base);
      if (put.ok) return anewDone();
      if (put.why !== "moved") return put.why;
      /* An answer lost, the row naming this store already, or the row changed meanwhile by another computer of the person's. */
      const row = await o.keeper(kind).read();
      if (!row.ok) return row.why;
      if (row.ended) return anewDone(true);
      if (row.rt === st.anew.rt) return anewDone();
      st.anew = Object.assign({}, st.anew, { base: row.rev }); save();
    }
    return "moved";
  }
  /* What the relay has to hold before the row changes: this Studio's place as it carries it now and, where work travels, every file put there. */
  async function anewHeld() {
    const key = me();
    if (!keysNow || !key || reachedRt !== keysNow.rt) return false;
    return carries ? placeHeld() : placeSent(keysNow.rt, key.id) && placeFull(keysNow.rt, key.id);
  }
  async function anewBegun(row, kind) {
    const key = me();
    /* The former store caught up first, so the mirror holds what the other computers put there. */
    await lookOnce(true);
    /* The relay holds the leader's copy no more: nothing is there to carry, and the new one is filled from here. */
    const gone = o.kind === "lead" && !!lookNow && lookNow.why === "gone";
    if (!gone) {
      if (!ch || !keysNow || keysNow.rt !== row.rt) return (lookNow && lookNow.why) || "unreached";
      ch.kick(); await ch.idle(); await tend();
      if (reachedRt !== row.rt) return "relay";
    }
    if (carries && !gone) {
      for (const p of places().filter((x) => x.by !== key.id)) if ((await Promise.resolve(o.anewFrom(p)).catch(() => false)) === false) return "unreached";
    }
    const keys = Object.assign(o.L.freshKeys((n) => crypto.randomBytes(n), o.relayUrl), { kind }), cat = plain(st.cat) ? st.cat : null;
    let carry = null;
    if (!carries) carry = carriedOver(o.SY, o.C.diskIO(path.join(mirrorRoot, row.rt)), (keysNow.devices || []).map((d) => d.id), key.id, o.now());
    fs.mkdirSync(path.join(mirrorRoot, keys.rt), { recursive: true });
    const to = o.C.diskIO(path.join(mirrorRoot, keys.rt), o.writeFile);
    for (const rel of Object.keys(carry ? carry.files : {})) to.write(rel, carry.files[rel]);
    let sealed = "";
    try { sealed = Buffer.from(o.vault.seal(o.L.keyText(keys))).toString("base64"); } catch { return "keyring"; }
    const gen = places().reduce((m, p) => Math.max(m, p.gen), Number.isSafeInteger(st.gen) ? st.gen : 1);
    stop();
    st = Object.assign({}, st, { anew: { rt: keys.rt, kind, base: row.rev, from: row.rt }, keys: sealed, made: keys.rt, mine: keys.rt, took: "", tookOf: {} },
      carries ? { gen: gen + 1, opened: 0 } : {},
      /* The catalogs' state goes on as it is where it knows every one the former store held; else the first merge reads them from the place. */
      cat ? { cat: carry && carry.known(cat.ledger) ? Object.assign({}, cat, { rt: keys.rt }) : { rt: keys.rt, ledger: {}, kept: Array.isArray(cat.kept) ? cat.kept : [], names: cat.names || {}, pre: Array.isArray(cat.pre) ? cat.pre : [] } } : {});
    delete st.wrote; delete st.away;
    save();
    keysNow = null; reachedRt = "";
    return "";
  }
  /* WHETHER THE STORE HOLDS EVERYTHING this Studio carries (Account says so): its place
     and every catalog here (catalogsHeld). */
  async function heldAll() {
    if (!(await placeHeld())) return false;
    return catalogsHeld().owed === 0;
  }
  /* Its place written for the rows it holds now, and the relay's acknowledgement of exactly those bytes, as the channel's own record
     keeps it. */
  async function placeHeld() {
    if (!keysNow) return false;
    if (!carries) {
      const key = me(), b = key ? disk().read(placeRel(key.id)) : null, s = key ? sentOf()(placeRel(key.id)) : null;
      return !!b && !!s && !s.del && s.sha === sha(b) && s.owe !== true;
    }
    if (!st.wrote || st.wrote.rt !== keysNow.rt) return false;
    const rows = await o.rows();
    if (!rows) return false;
    if (digestOf(rows) !== st.wrote.digest) return false;
    return acked();
  }
  /* The relay's acknowledgement of exactly the bytes last written as this Studio's place, as the channel's own record keeps it. */
  function acked() {
    const key = me(), sent = key ? sentOf()(placeRel(key.id)) : null;
    return !!sent && !sent.del && sent.sha === st.wrote.sha && sent.owe !== true; /* plant:ls-held-sent */
  }
  function others() {
    const key = me();
    return keysNow && key ? othersOf(keysNow.devices, places(), key.id, st.seenAt) : [];
  }
  /* AT A SIGN-OUT the store's state is set aside with the person's work (src/kept-work.cjs) as it stands, the key's generation in it, but for
     the record of the place last written: signOutMark marked that place, and the return writes it again as a computer holding the key.
     Nothing writes into it afterwards. Answers once a channel or a merge still running has ended. */
  function leave() {
    stateRead();
    const old = ch, merging = busy;
    rest();
    lookNow = null;
    delete st.wrote; /* plant:ls-leave-writes-again */
    save();
    return Promise.all([old ? old.stop().catch(() => {}) : null, merging ? merging.catch(() => {}) : null]);
  }
  /* Nothing more is sent or taken until the next look, a look already under way included: another account has signed in, and the work here waits
     to be set aside. */
  function rest() {
    rests++;
    stop();
    keysNow = null; certNow = null; reachedRt = ""; standing = "";
  }
  /* THE OTHER COMPUTERS STILL HOLDING THE SIGNING KEY `pub`, by their ids at the store: each place another computer wrote carrying that
     key and not marked signed out, read from the mirror as the channel last brought it, under K kept here; where this run reached the
     store, only the computers its roster names. A computer that signed out keeping everything, its store off, never marks its place, and
     holds the key still. Read before leave(). */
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
    /* The place last written, so the merge after this cycle does not write it again as holding the key. */
    if (st.wrote) { st.wrote = Object.assign({}, st.wrote, { sha: sha(Buffer.from(text, "utf8")) }); save(); }
    const run = ch;
    run.kick();
    await new Promise((resolve) => {
      const t = setTimeout(resolve, Number(ms) > 0 ? Number(ms) : 6000);
      if (t.unref) t.unref();
      run.idle().then(() => { clearTimeout(t); resolve(); }, () => { clearTimeout(t); resolve(); });
    });
    return true;
  }
  /* A fact of this Studio's own kept beside the store's (who was handed the copy's keys). */
  function note(k, v) { stateRead(); st[k] = v; save(); }
  /* A catalog the person removed with Remove (src/catalog-travel.cjs removed); the id of the catalog a folder here travels as (counted);
     the names of the catalogs too large to travel (bigNames). */
  function catalogRemoved(id) { if (travel) travel.removed(id); }
  function catalogCounted(dir) { return travel ? travel.counted(dir) : ""; }
  function catalogsBig() { return travel && keysNow ? travel.bigNames() : []; }
  return { look, anew, anewAsked, tend, holds, confirmed, standing: () => standing, retake, write, freshKey, holders, signOutMark, note, heldAll, catalogsHeld, catalogRemoved, catalogCounted, catalogsBig, others, leave, rest, stop, places,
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
   the teams file, the relay and the licence service. `writeFile(at, text)` writes the state whole. Answers the stores whose mirrors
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

/* WHAT EVERY COMPUTER PUT IN A STORE, AS ONE COMPUTER'S PLACE OF ANOTHER: the desks' items and the Studios' catalogs, each merged over all the places
   the mirror `io` holds, by the rule the desks merge with, so what only an absent computer had put there is not left behind. {files: {rel:
   text}, known(ledger): whether the catalogs' `ledger` has each of them}. An item whose bytes are in no place is left to the computer that names it. */
function carriedOver(SY, io, ids, me, now) {
  const files = {}, catalogs = {};
  const merged = (relOf, fileOf) => {
    const docs = [];
    for (const id of new Set(ids.concat([me]))) { const b = io.read(relOf(id)), d = b ? SY.syncRead(b.toString("utf8"), id) : null; if (d) docs.push(d); }
    if (!docs.length) return null;
    const textOf = (by, item, h) => {
      for (const id of new Set([by].concat(ids, [me]))) { const b = io.read(fileOf(id, item)), t = b ? b.toString("utf8") : null; if (t !== null && (h === undefined || sha(t) === h)) return t; }
      return null;
    };
    const r = SY.mergeOnce({ me, now, state: { ledger: {}, kept: [] }, local: {}, held: [], pristine: [], theirs: docs.filter((d) => d.by !== me), own: docs.find((d) => d.by === me) || null, fileOf: textOf });
    const ledger = {};
    for (const item of Object.keys(r.state.ledger)) {
      const e = r.state.ledger[item];
      if (e.h !== null && !Object.prototype.hasOwnProperty.call(r.after, item)) continue;
      ledger[item] = e;
      if (e.h !== null && item.startsWith("f:")) files[fileOf(me, item)] = r.after[item];
    }
    files[relOf(me)] = SY.syncText(me, ledger, r.after);
    return ledger;
  };
  merged(SY.syncRel, SY.fileRel);
  Object.assign(catalogs, merged(Travel.ledgerRel, Travel.fileRel) || {});
  return { files, known: (ledger) => plain(ledger) && Object.keys(catalogs).every((i) => { const a = ledger[i], e = catalogs[i]; return !!a && (a.t > e.t || (a.t === e.t && a.by === e.by)); }) };
}

module.exports = { carriedOver, OWN_KIND, ownKey, ownKeyShut, PLACE_NAME, PLACE_KIND, placeRel, placeText, placeRead, placePlain, placeBare, bareRead, carriesAll, bestOf, planOf, personalStoreFrom,
  othersOf,
  relayCalls, createLeadStore, mirrorGone, sweepPlain, seenRecord, STATE_NAME, OWN_NAME, MIRROR_DIR, SEEN_NAME, LEAD_STATE_NAME, LEAD_MIRROR_DIR, WORK_KINDS, visitNames };
