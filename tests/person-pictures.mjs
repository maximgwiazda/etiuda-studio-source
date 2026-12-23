/* A PERSON'S PICTURE AT THE LICENCE SERVICE, over the service's own code and schema: who may send and take off one, what is judged of its bytes,
 * who is answered which, and when it goes.
 *
 *     node tests/person-pictures.mjs       Node builtins only, no window, no network.
 */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import module from "node:module";
import { jpeg } from "./picture-bytes.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
/* The pinned page's modules are written for a bundler: read here as modules. */
module.registerHooks({ load: (url, ctx, next) => (url.includes("/engine/pinned/src/") ? { format: "module", source: fs.readFileSync(fileURLToPath(url)), shortCircuit: true } : next(url, ctx)) });
const { standInD1 } = await import("./d1-stand-in.mjs"), { grantKit, GRANT_ROOT_PUB } = await import("./relay-lab.mjs"), L = await import("../src/licence.mjs"), Q = await import("../service/licence/requests.mjs");
const { serviceWith } = await import("../service/licence/worker.mjs"), { eraseStatements } = await import("../service/licence/erase.mjs"), { purgeRetention, PERSON } = await import("../service/licence/core.mjs");
let asserted = 0, failed = 0;
function check(ok, line, got) {
  asserted++;
  if (ok) console.log("  ok   " + line);
  else { failed++; console.log("  FAIL " + line + (got === undefined ? "" : " (" + JSON.stringify(got).slice(0, 700) + ")")); }
}
const DAY = 86400000, hex = (n) => crypto.randomBytes(n).toString("hex"), sha = (v) => crypto.createHash("sha256").update(v).digest("hex");
const RELAY = "https://etiuda.dev/relay/v1", BASE = "https://etiuda.dev/licence/v1/";
const keyPair = () => { const k = crypto.generateKeyPairSync("ed25519"); return { pub: k.publicKey.export({ type: "spki", format: "der" }).subarray(-32).toString("hex"), key: k.privateKey }; };

/* ---- the lab: one licence, its owner, two team leaders with a team and a member each, a member who leads nothing, a leader on another licence ---- */
async function world() {
  let now = Date.UTC(2026, 10, 16, 9);
  const service = keyPair(), der = service.key.export({ type: "pkcs8", format: "der" }).toString("hex"), w = {};
  const db = standInD1(fs.readFileSync(path.join(ROOT, "service", "licence", "schema.sql"), "utf8"));
  const delegation = L.createTestDelegation({ key: { id: "studio-" + sha(Buffer.from(service.pub, "hex")).slice(0, 16), pub: service.pub }, may: ["licence", "relay-grant"], from: now - DAY, until: now + 300 * DAY },
    grantKit.ROOT.privateKey, grantKit.ROOT.id);
  const env = { DB: db, COMPUTER_KEYS: "off", SERVICE_KEY: der, DELEGATION: JSON.stringify(delegation), HASH_KEY: hex(32), PROVIDERS: JSON.stringify([{ id: "microsoft", clientId: "00001111-aaaa-2222-bbbb-3333cccc4444" }]),
    KEEP_KEYS: JSON.stringify({ now: 1, keys: { 1: hex(32) } }) };
  const svc = serviceWith({ roots: [GRANT_ROOT_PUB], clock: () => now, fetch: async () => new Response("{\"ok\":true}", { status: 200 }) });
  const run = (sql, ...v) => db.raw.prepare(sql).run(...v), one = (sql, ...v) => db.raw.prepare(sql).get(...v);
  const licence = (owner) => Number(run("INSERT INTO licences (key_hash, email_hash, org, seats, updates_until, paid_until, owner) VALUES (?, 'x', 'Quillmoor Works', 20, '2027-11-02', ?, ?)", hex(32), now + 365 * DAY, owner).lastInsertRowid);
  const person = (name) => {
    const p = Object.assign(keyPair(), { name, person: hex(32), desk: keyPair(), signedOn: now });
    run("INSERT INTO persons (person, provider, code, made, name, address, signed_at) VALUES (?, 'microsoft', ?, ?, ?, ?, ?)", p.person, hex(8), now, name, name.toLowerCase().replace(/ /g, ".") + "@example.com", now);
    run("INSERT INTO person_desks (person, desk_key, signed_at, org) VALUES (?, ?, ?, 'o')", p.person, p.desk.pub, now);
    p.sit = (l, leads) => {
      p.licence = l;
      run("INSERT OR REPLACE INTO seats (person, licence, provider, org, seated_at, seen_at, proved_at) VALUES (?, ?, 'microsoft', 'o', ?, ?, ?)", p.person, l, now, now, now);
      run("INSERT OR REPLACE INTO bindings (lead, licence, bound_at, seen_at, person, proved_at) VALUES (?, ?, ?, ?, ?, ?)", p.pub, l, now, now, p.person, now);
      if (leads) run("INSERT OR REPLACE INTO lead_names (licence, person, named_by, at) VALUES (?, ?, ?, ?)", l, p.person, p.person, now);
      return p;
    };
    return p;
  };
  const team = (p) => {
    const t = { id: "t-" + hex(8), rt: hex(16), lead: p };
    run("INSERT INTO teams (team, rt, url, person, licence, at) VALUES (?, ?, ?, ?, ?, ?)", t.id, t.rt, RELAY, p.person, p.licence, now);
    return t;
  };
  const join = (member, lead, t) => {
    member.sit(lead.licence);
    run("INSERT INTO admitted_by (licence, person, lead, team, placed_at, put_at) VALUES (?, ?, ?, ?, ?, ?)", lead.licence, member.person, lead.person, t.id, now, now);
    run("INSERT OR IGNORE INTO admits (licence, provider, org) VALUES (?, 'microsoft', ?)", lead.licence, PERSON + member.person);
  };
  const post = async (route, body) => {
    const r = await svc.fetch(new Request(BASE + route, { method: "POST", body: JSON.stringify(body), headers: { "content-type": "application/json", "cf-connecting-ip": "198.51.100.7" } }), env);
    return Object.assign({ status: r.status }, await r.json());
  };
  const signed = (key, bytes) => crypto.sign(null, Buffer.from(bytes), key).toString("hex");
  /* person/picture from a desk or a Studio key, `bytes` null to take it off. */
  const send = (who, bytes, from = "desk", o) => {
    const pub = from === "desk" ? who.desk.pub : who.pub, key = from === "desk" ? who.desk.key : who.key, t = ++now;
    const body = Object.assign({ from, key: pub, picture: bytes ? Buffer.from(bytes).toString("base64") : "", at: t, t }, o);
    return post("person/picture", Object.assign(body, { sig: signed(key, Q.personPictureBytes({ from: body.from, hash: bytes ? sha(Buffer.from(bytes)) : "-", key: body.key, at: body.at, t })) }));
  };
  /* `ref` names the licence an administrator's act is for, as Studio names it. */
  const call = (who, route, bytesOf, fields, ref) => {
    const o = Object.assign({}, fields, { lead: who.pub, t: ++now });
    const sig = signed(who.key, bytesOf(ref ? Object.assign({ licence: ref }, o) : o));
    return post(route, Object.assign(o, { sig }, ref ? { licence: ref } : {}));
  };
  /* The administration's reads name the licence the asker is on, by the reference a check answers them. */
  const refOf = async (who) => (await call(who, "check", Q.checkBytes, {})).ref;
  const pictures = async (who, view, people) => call(who, "person/pictures", Q.personPicturesBytes, { view, people }, view === "org" ? await refOf(who) : undefined);
  const list = (who) => call(who, "person/list", Q.personListBytes, {});
  const orgPeople = async (who) => call(who, "org/people", Q.orgPeopleBytes, { page: "" }, await refOf(who));
  const erase = (p) => db.batch(eraseStatements({ person: (q) => q(p.person), addressKey: null, now: now, keyUntil: now + 30 * DAY }).map((s) => db.prepare(s.sql).bind(...s.values)));
  Object.assign(w, { db, env, run, one, send, pictures, list, orgPeople, erase, post, signed, join, clock: () => now, pass: (ms) => { now += ms; } });
  w.olga = person("Olga Reed");
  w.lic = licence(w.olga.person);
  w.olga.sit(w.lic);
  w.anna = person("Anna Quill").sit(w.lic, true); w.boris = person("Boris Lind").sit(w.lic, true);
  w.A = team(w.anna); w.B = team(w.boris);
  w.cora = person("Cora Vane"); join(w.cora, w.anna, w.A);
  w.ivan = person("Ivan Moss"); join(w.ivan, w.boris, w.B);
  w.dana = person("Dana Holm"); const far = licence(w.dana.person); w.dana.sit(far, true);
  w.row = (p) => one("SELECT picture, picture_hash FROM persons WHERE person = ?", p.person);
  return w;
}
const PIC = jpeg(), PIC2 = jpeg({ tail: 7 }), hashOf = (b) => sha(Buffer.from(b));
/* The pseudonyms a list names, by name. */
const byName = (answer, name) => (answer.people || []).find((x) => x.name === name) || {};

{
  const w = await world();
  const sent = await w.send(w.cora, PIC), held = w.row(w.cora);
  check(sent.ok === true && sent.kept === true && held.picture === Buffer.from(PIC).toString("base64") && held.picture_hash === hashOf(PIC), "1 a desk signed in sends its person's picture, kept with them as sent, with the SHA-256 of its bytes", { sent, held: !!held.picture });
  const bad = {};
  for (const [name, bytes] of [["png", Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.alloc(40)])], ["wide", jpeg({ width: 97 })], ["tall", jpeg({ height: 128 })],
    ["exif", jpeg({ extra: [0xe1, Buffer.from("Exif\0\0")] })], ["icc", jpeg({ extra: [0xe2, Buffer.from("ICC_PROFILE\0")] })], ["app0", jpeg({ extra: [0xe0, Buffer.from("JFIF\0 and more")] })], ["comment", jpeg({ extra: [0xfe, Buffer.from("hidden")] })], ["long", jpeg({ tail: 8200 })], ["trailing", Buffer.concat([PIC, Buffer.from("tail")])],
    ["cut", PIC.subarray(0, PIC.length - 2)], ["two", jpeg({ frames: 2 })]]) bad[name] = (await w.send(w.cora, bytes)).reason;
  check(Object.values(bad).every((r) => r === "malformed") && w.row(w.cora).picture_hash === hashOf(PIC), "2 nothing but a JPEG of 96 by 96 within 8 KB, with nothing made to ride beside it, is taken, and the one kept stands", bad);
  const unsigned = await w.send(w.cora, PIC2, "desk", { picture: Buffer.from(PIC).toString("base64") });
  const stranger = await w.send({ desk: keyPair() }, PIC2);
  check(unsigned.reason === "signature" && stranger.status === 403 && stranger.reason === "signin" && w.row(w.cora).picture_hash === hashOf(PIC), "3 a picture the signature does not cover, and one from a key no account is signed in on, are refused", { unsigned, stranger });
  const off = await w.send(w.cora, null), gone = w.row(w.cora);
  await w.send(w.cora, PIC);
  w.run("UPDATE person_desks SET signed_at = 0 WHERE desk_key = ?", w.cora.desk.pub);
  const signedOut = await w.send(w.cora, PIC2);
  w.run("UPDATE person_desks SET signed_at = ?, out_at = ? WHERE desk_key = ?", w.clock(), w.clock(), w.cora.desk.pub);
  const everywhere = await w.send(w.cora, PIC2);
  check(off.ok === true && gone.picture === null && gone.picture_hash === null && signedOut.reason === "signin" && everywhere.reason === "signin" && w.row(w.cora).picture_hash === hashOf(PIC),
    "4 none sent takes it off; a desk signed out, or signed out everywhere, sends nothing", { off, gone, signedOut, everywhere });
  const studio = await w.send(w.anna, PIC, "studio");
  w.run("UPDATE bindings SET proved_at = 0 WHERE lead = ?", w.anna.pub);
  w.run("UPDATE seats SET proved_at = 0 WHERE person = ?", w.anna.person);
  const lapsed = await w.send(w.anna, PIC2, "studio"), crossed = await w.send(w.cora, PIC2, "studio");
  check(studio.ok === true && studio.kept === true && lapsed.reason === "signin" && crossed.ok === true && w.row(w.anna).picture_hash === hashOf(PIC),
    "5 a Studio's key sends its own person's picture while its proof stands, and after that nothing", { studio, lapsed, crossed });
}
{
  const w = await world();
  w.run("UPDATE persons SET name = NULL, address = NULL WHERE person = ?", w.cora.person);
  const nameless = await w.send(w.cora, PIC);
  check(nameless.ok === true && nameless.kept === false && w.row(w.cora).picture === null, "6 of a person the service keeps no name and no address of, it keeps no picture, and says so", nameless);
}
{
  const w = await world();
  await w.send(w.cora, PIC); await w.send(w.ivan, PIC2); await w.send(w.boris, PIC);
  const anna = await w.list(w.anna), boris = await w.list(w.boris), org = await w.orgPeople(w.olga);
  check(byName(anna, "Cora Vane").picture === hashOf(PIC) && byName(boris, "Ivan Moss").picture === hashOf(PIC2) && byName(org, "Ivan Moss").picture === hashOf(PIC2) && !("picture" in byName(org, "Anna Quill"))
    && !JSON.stringify([anna, org]).includes(Buffer.from(PIC).toString("base64")), "7 a list says each shown person's picture by its hash alone, and nothing for one without", { anna: anna.people, org: org.people });
  const cora = byName(anna, "Cora Vane").person, ivan = byName(boris, "Ivan Moss").person, ivanOrg = byName(org, "Ivan Moss").person;
  const mine = await w.pictures(w.anna, "team", [cora, ivan]);
  check(mine.ok === true && mine.pictures.length === 1 && mine.pictures[0].person === cora && mine.pictures[0].hash === hashOf(PIC) && mine.pictures[0].picture === Buffer.from(PIC).toString("base64"),
    "8 a leader is answered the pictures of the people their own list shows, and of nobody else though the pseudonym is right", mine);
  const member = await w.pictures(w.cora, "team", [cora, ivan]), orgLead = await w.pictures(w.anna, "org", [ivanOrg]), far = await w.pictures(w.dana, "team", [cora, ivan]), farOrg = await w.pictures(w.dana, "org", [ivanOrg, ivan, cora]);
  check(member.status === 404 && orgLead.status === 404 && far.ok === true && far.pictures.length === 0 && farOrg.status === 200 && farOrg.pictures.length === 0,
    "9 a member who leads nothing, a team leader asking the administration's, and a leader of another licence are answered none", { member, orgLead, far, farOrg });
  const all = await w.pictures(w.olga, "org", [ivanOrg, byName(org, "Boris Lind").person, byName(org, "Cora Vane").person]), guess = await w.pictures(w.olga, "org", [hashOf(PIC), hex(32)]);
  check(all.ok === true && all.pictures.length === 3 && guess.pictures.length === 0, "10 the owner is answered the pictures of the administration's people, and nothing for a hash or a made-up pseudonym", { all: all.pictures && all.pictures.length, guess });
  const shape = [await w.pictures(w.anna, "all", [cora]), await w.pictures(w.anna, "team", []), await w.pictures(w.anna, "team", Array.from({ length: 51 }, () => hex(32))), await w.pictures(w.anna, "team", ["x"])];
  check(shape.every((a) => a.reason === "malformed"), "11 another list's name, no one, more than fifty and what is no pseudonym are refused", shape.map((a) => a.reason));
  w.run("DELETE FROM admitted_by WHERE person = ?", w.cora.person);
  w.run("DELETE FROM admits WHERE org = ?", PERSON + w.cora.person);
  const after = await w.pictures(w.anna, "team", [cora]);
  check(after.ok === true && after.pictures.length === 0, "12 a person taken off is answered to their former leader no longer, the pseudonym kept and all", after);
  w.run("INSERT INTO licence_exclusions (licence, person, at, by) VALUES (?, ?, ?, ?)", w.lic, w.ivan.person, w.clock(), w.olga.person);
  w.run("DELETE FROM lead_names WHERE person = ?", w.boris.person);
  const excluded = await w.pictures(w.olga, "org", [ivanOrg]), demoted = await w.pictures(w.boris, "team", [ivan]);
  check(excluded.ok === true && excluded.pictures.length === 0 && demoted.status === 404, "13 one removed from the licence, and a leader no longer one, likewise", { excluded, demoted });
}
{
  const w = await world();
  await w.send(w.cora, PIC); await w.send(w.ivan, PIC);
  await w.erase(w.cora);
  const erased = w.one("SELECT COUNT(*) AS n FROM persons WHERE person = ?", w.cora.person).n;
  w.run("INSERT INTO pay_subs (provider, sub, licence, person, seats, status, txn, paid_until, updated_at) VALUES ('paddle', 'sub-1', ?, ?, 1, 'active', 'txn-1', ?, ?)", w.lic, w.ivan.person, w.clock() + 100 * DAY, w.clock());
  await w.erase(w.ivan);
  const payer = w.one("SELECT name, picture, picture_hash FROM persons WHERE person = ?", w.ivan.person);
  check(erased === 0 && !!payer && payer.name === null && payer.picture === null && payer.picture_hash === null, "14 erasure takes the picture at once, with the row or from the row kept for a payer", { erased, payer });
}
{
  const w = await world();
  const lone = Object.assign(keyPair(), { person: hex(32), desk: keyPair() });
  w.run("INSERT INTO persons (person, provider, code, made, name, address, signed_at) VALUES (?, 'microsoft', ?, ?, 'Lone One', 'lone@example.com', ?)", lone.person, hex(8), w.clock(), w.clock());
  w.run("INSERT INTO person_desks (person, desk_key, signed_at, org) VALUES (?, ?, ?, 'o')", lone.person, lone.desk.pub, w.clock());
  await w.send(lone, PIC); await w.send(w.cora, PIC);
  await purgeRetention(w.db, w.clock() + 29 * DAY);
  const early = w.one("SELECT name, picture FROM persons WHERE person = ?", lone.person);
  await purgeRetention(w.db, w.clock() + 31 * DAY);
  const late = w.one("SELECT name, picture, picture_hash FROM persons WHERE person = ?", lone.person), kept = w.row(w.cora);
  check(!!early.picture && late.name === null && late.picture === null && late.picture_hash === null && !!kept.picture, "15 the purge that clears the name of someone nobody accepted takes the picture with it, and leaves an accepted person's", { early: !!early.picture, late, kept: !!kept.picture });
}
{
  const w = await world();
  const late = Object.assign(keyPair(), { person: hex(32), desk: keyPair() });
  w.run("INSERT INTO persons (person, provider, code, made, name, address, signed_at) VALUES (?, 'microsoft', ?, ?, 'Nils Harbour', 'nils@example.com', ?)", late.person, hex(8), w.clock(), w.clock());
  w.run("INSERT INTO person_desks (person, desk_key, signed_at, org) VALUES (?, ?, ?, 'o')", late.person, late.desk.pub, w.clock());
  const unseated = await w.send(late, PIC);
  w.pass(31 * DAY);
  w.run("UPDATE seats SET proved_at = ? WHERE person = ?", w.clock(), w.cora.person);
  const renewed = await w.send(w.cora, PIC2), stale = await w.send(late, PIC2);
  check(unseated.kept === true && renewed.ok === true && renewed.kept === true && w.row(w.cora).picture_hash === hashOf(PIC2) && stale.reason === "signin",
    "16 a desk sends within thirty days of its sign-in with no seat, and after them while its person's seat is proved; with neither, nothing", { unseated, renewed, stale });
}
{
  const w = await world();
  const t0 = w.clock();
  const newer = await w.send(w.cora, PIC2, "desk", { at: t0 }), older = await w.send(w.cora, PIC, "desk", { at: t0 - 1000 }), olderOff = await w.send(w.cora, null, "desk", { at: t0 - 1000 });
  const stood = w.row(w.cora).picture_hash === hashOf(PIC2);
  const off = await w.send(w.cora, null, "desk", { at: t0 + 1 }), after = await w.send(w.cora, PIC, "desk", { at: t0 });
  const gone = w.one("SELECT picture, picture_at FROM persons WHERE person = ?", w.cora.person);
  const ahead = await w.send(w.cora, PIC, "desk", { at: w.clock() + 60000 });
  check(newer.kept === true && older.ok === true && older.kept === false && olderOff.kept === false && stood && off.kept === true && after.ok === true && after.kept === false
    && gone.picture === null && gone.picture_at === t0 + 1 && ahead.reason === "malformed", "17 a picture or a removal fetched before the one kept changes nothing and is answered so; a removal keeps its time; a time after the request's own is refused",
    { newer, older, olderOff, stood, off, after, gone, ahead });
}
{
  const w = await world();
  const asks = [];
  for (const source of ["unconfirmed", "org"]) {
    const p = Object.assign(keyPair(), { person: hex(32), desk: keyPair() }), name = "Ask " + source;
    w.run("INSERT INTO persons (person, provider, code, made, name, address, signed_at) VALUES (?, 'microsoft', ?, ?, ?, ?, ?)", p.person, hex(8), w.clock(), name, source + "@example.com", w.clock());
    w.run("INSERT INTO person_desks (person, desk_key, signed_at, org) VALUES (?, ?, ?, 'o')", p.person, p.desk.pub, w.clock());
    await w.send(p, PIC);
    w.run("INSERT INTO asks (id, licence, person, lead, team, key, source, at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)", hex(16), w.lic, p.person, w.anna.person, w.A.id, p.desk.pub, source, w.clock());
  }
  const listed = (await w.list(w.anna)).asks || [];
  for (const a of listed) asks.push([a.name, a.picture || "", a.person]);
  const got = await w.pictures(w.anna, "team", asks.map((a) => a[2]));
  const by = (n) => asks.find((a) => a[0] === n) || [];
  check(asks.length === 2 && by("Ask unconfirmed")[1] === "" && by("Ask org")[1] === hashOf(PIC) && got.pictures.length === 1 && got.pictures[0].person === by("Ask org")[2],
    "18 an unconfirmed ask carries no picture, in the list and in what its pictures answer; a confirmed one does", { asks: asks.map((a) => a.slice(0, 2)), got: got.pictures && got.pictures.length });
}
{
  const marked = (m, text) => [m, Buffer.from(text, "latin1")];
  const dirty = jpeg({ extras: [marked(0xe2, "ICC_PROFILE\0profile"), marked(0xe1, "Exif\0\0where"), marked(0xfe, "a comment"), marked(0xe0, "JFIF\0 a longer one")] });
  const made = Q.pictureNormalise ? Q.pictureNormalise(dirty) : null, bare = jpeg({ extras: [] });
  check(!!made && Buffer.from(made).equals(bare) && Q.pictureShape(made) && !Q.pictureShape(dirty) && Buffer.from(Q.pictureNormalise(bare)).equals(bare),
    "19 normalising keeps what a decoder needs and drops an ICC profile, an Exif block, a comment and a longer APP0, and what it makes is taken", { made: made && made.length, bare: bare.length });
}
console.log((failed ? "RESULT: FAIL "  + failed : "RESULT: PASS") + " of " + asserted);
process.exit(Math.min(failed, 63));
