/* A CATALOG OFFERED TO A TEAM LED BY SOMEBODY ELSE, over the licence service's own code and schema: who may offer, answer and stop, what each is
 * answered, and every end that tells the team's relay by itself.
 *
 *     node tests/catalog-offers.mjs       Node builtins only, no window, no network.
 */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import module from "node:module";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
/* The pinned page's modules are written for a bundler: read here as modules. */
module.registerHooks({ load: (url, ctx, next) => (url.includes("/engine/pinned/src/") ? { format: "module", source: fs.readFileSync(fileURLToPath(url)), shortCircuit: true } : next(url, ctx)) });
const { standInD1 } = await import("./d1-stand-in.mjs"), { grantKit, GRANT_ROOT_PUB } = await import("./relay-lab.mjs"), L = await import("../src/licence.mjs"), Q = await import("../service/licence/requests.mjs");
const { serviceWith } = await import("../service/licence/worker.mjs"), { eraseStatements } = await import("../service/licence/erase.mjs");
let asserted = 0, failed = 0;
function check(ok, line, got) {
  asserted++;
  if (ok) console.log("  ok   " + line);
  else { failed++; console.log("  FAIL " + line + (got === undefined ? "" : " (" + JSON.stringify(got).slice(0, 700) + ")")); }
}
const DAY = 86400000, hex = (n) => crypto.randomBytes(n).toString("hex"), sha = (v) => crypto.createHash("sha256").update(v).digest("hex");
const RELAY = "https://etiuda.dev/relay/v1", BASE = "https://etiuda.dev/licence/v1/", CATALOG = "harbour-lamps";
const keyPair = () => { const k = crypto.generateKeyPairSync("ed25519"); return { pub: k.publicKey.export({ type: "spki", format: "der" }).subarray(-32).toString("hex"), key: k.privateKey }; };

/* ---- the lab: one licence, its owner, two team leaders with a team each, and a leader on another licence ---- */
async function world() {
  let now = Date.UTC(2026, 10, 16, 9);
  const service = keyPair(), der = service.key.export({ type: "pkcs8", format: "der" }).toString("hex"), told = [], w = { told, relayDown: false };
  const db = standInD1(fs.readFileSync(path.join(ROOT, "service", "licence", "schema.sql"), "utf8"));
  const delegation = L.createTestDelegation({ key: { id: "studio-" + sha(Buffer.from(service.pub, "hex")).slice(0, 16), pub: service.pub }, may: ["licence", "relay-grant"], from: now - DAY, until: now + 300 * DAY },
    grantKit.ROOT.privateKey, grantKit.ROOT.id);
  const env = { DB: db, COMPUTER_KEYS: "off", SERVICE_KEY: der, DELEGATION: JSON.stringify(delegation), HASH_KEY: hex(32), PROVIDERS: JSON.stringify([{ id: "microsoft", clientId: "00001111-aaaa-2222-bbbb-3333cccc4444" }]),
    KEEP_KEYS: JSON.stringify({ now: 1, keys: { 1: hex(32) } }) };
  const svc = serviceWith({ roots: [GRANT_ROOT_PUB], clock: () => now, fetch: async (url, init) => {
    if (w.relayDown) throw new Error("the relay does not answer");
    told.push({ url: String(url), notice: JSON.parse(init.body).notice });
    return new Response("{\"ok\":true}", { status: 200 });
  } });
  const run = (sql, ...v) => db.raw.prepare(sql).run(...v), one = (sql, ...v) => db.raw.prepare(sql).get(...v);
  const licence = (owner) => Number(run("INSERT INTO licences (key_hash, email_hash, org, seats, updates_until, paid_until, owner) VALUES (?, 'x', 'Quillmoor Works', 20, '2027-11-02', ?, ?)", hex(32), now + 365 * DAY, owner).lastInsertRowid);
  const person = (name, lic, leads) => {
    const p = Object.assign(keyPair(), { name, person: hex(32), licence: lic, box: hex(32) });
    run("INSERT INTO persons (person, provider, code, made, name, address, signed_at) VALUES (?, 'microsoft', ?, ?, ?, ?, ?)", p.person, hex(8), now, name, name.toLowerCase().replace(/ /g, ".") + "@example.com", now);
    p.sit = (l) => {
      run("INSERT OR REPLACE INTO seats (person, licence, provider, org, seated_at, seen_at, proved_at) VALUES (?, ?, 'microsoft', 'o', ?, ?, ?)", p.person, l, now, now, now);
      run("INSERT OR REPLACE INTO bindings (lead, licence, bound_at, seen_at, person, proved_at) VALUES (?, ?, ?, ?, ?, ?)", p.pub, l, now, now, p.person, now);
      if (leads) run("INSERT OR REPLACE INTO lead_names (licence, person, named_by, at) VALUES (?, ?, ?, ?)", l, p.person, p.person, now);
      return p;
    };
    return lic ? p.sit(lic) : p;
  };
  const team = (p) => {
    const t = { id: "t-" + hex(8), rt: hex(16), lead: p };
    run("INSERT INTO teams (team, rt, url, person, licence, at) VALUES (?, ?, ?, ?, ?, ?)", t.id, t.rt, RELAY, p.person, p.licence, now);
    run("INSERT INTO doors (licence, lead, team, rt, url, key_id, box, at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)", p.licence, p.pub, t.id, t.rt, RELAY, "k", hex(32), now);
    return t;
  };
  const call = async (p, route, bytesOf, fields, licenceRef) => {
    const o = Object.assign({}, fields, { lead: p.pub, t: ++now }), signed = bytesOf(licenceRef ? Object.assign({ licence: licenceRef }, o) : o);
    const body = Object.assign(o, { sig: crypto.sign(null, Buffer.from(signed), p.key).toString("hex") }, licenceRef ? { licence: licenceRef } : {});
    const r = await svc.fetch(new Request(BASE + route, { method: "POST", body: JSON.stringify(body), headers: { "content-type": "application/json", "cf-connecting-ip": "198.51.100.7" } }), env);
    return Object.assign({ status: r.status }, await r.json());
  };
  Object.assign(w, { db, env, svc, run, one, licence, person, team, call, pass: (ms) => { now += ms; },
    list: (p, ref) => call(p, "catalog/offers", Q.catalogOffersBytes, {}, ref),
    offer: (p, t, o) => call(p, "catalog/offer", Q.catalogOfferBytes, Object.assign({ catalog: CATALOG, name: "Harbour lamps", team: t.id, box: p.box }, o)),
    also: (p, id, t, ref) => call(p, "catalog/offer", Q.catalogOfferAlsoBytes, { offer: id, team: t.id }, ref),
    say: (p, id, say) => call(p, "catalog/answer", Q.catalogAnswerBytes, { offer: id, say }),
    stop: (p, id, ref) => call(p, "catalog/stop", ref ? Q.catalogStopAllBytes : Q.catalogStopBytes, { offer: id }, ref),
    ends: () => told.filter((x) => x.notice.what === "author-end").map((x) => x.notice.rt + "/" + x.notice.id) });
  w.olga = w.person("Olga Reed", 0, false);
  w.lic = w.licence(w.olga.person);
  w.olga.licence = w.lic; w.olga.sit(w.lic);
  w.anna = w.person("Anna Quill", w.lic, true); w.boris = w.person("Boris Lind", w.lic, true); w.cora = w.person("Cora Vane", w.lic, false);
  const far = w.person("Dana Holm", 0, true);
  w.dana = far; far.licence = w.licence(far.person); far.sit(far.licence);
  w.A = w.team(w.anna); w.B = w.team(w.boris); w.B2 = w.team(w.boris); w.D = w.team(w.dana);
  w.ref = (await w.call(w.olga, "check", Q.checkBytes, {})).ref;
  return w;
}
const row = (w, id) => w.one("SELECT * FROM catalog_offers WHERE id = ?", id);

{
  const w = await world();
  const made = await w.offer(w.anna, w.B), again = await w.offer(w.anna, w.B), A = await w.list(w.anna), B = await w.list(w.boris), C = await w.list(w.cora), D = await w.list(w.dana);
  check(made.ok && again.offer === made.offer && A.made.length === 1 && A.made[0].leader === "Boris Lind" && A.made[0].name === "Harbour lamps" && !A.made[0].rt && !A.got.length && !A.all
    && B.got.length === 1 && B.got[0].key === w.anna.pub && B.got[0].box === w.anna.box && B.got[0].author === "Anna Quill" && !B.made.length,
    "1 a catalog offered once stands once: its author reads the team and its leader, and that leader who offers it and with what key; no relay is named to the author before the yes", { made, A, B });
  check(A.teams.length === 2 && A.teams.every((t) => t.leader === "Boris Lind") && C.status === 404 && D.ok && !D.teams.length && !D.got.length && !D.made.length
    && !JSON.stringify([A, B]).includes("example.com") && !JSON.stringify(A).includes(w.boris.pub),
    "2 the teams offered are the licence's of other leaders; a person who leads nothing is answered nothing, another licence's leader nothing of this one, and no address or leader's key is told", { A: A.teams, C, D });
  check(!String(row(w, made.offer).sealed).includes("Harbour") && w.one("SELECT COUNT(*) AS n FROM catalog_offers").n === 1, "3 the catalog's name is held sealed");
  const wrong = { own: (await w.offer(w.anna, w.A)).reason, far: (await w.offer(w.anna, w.D)).reason, none: (await w.offer(w.anna, { id: "t-" + hex(8) })).reason, plain: (await w.offer(w.cora, w.B)).reason,
    other: (await w.offer(w.boris, w.A, { catalog: "x" })).reason };
  check(wrong.own === "team" && wrong.far === "team" && wrong.none === "team" && wrong.plain === "no-seat" && wrong.other === "malformed",
    "4 a team of one's own, of another licence, and an unknown one take no offer, nor does anyone but a team leader make one", wrong);
  const taken = await w.offer(w.olga, w.B);
  check(taken.reason === "offered", "5 a catalog another author has offered that team is not taken over by a second author", taken);
  const bad = { author: (await w.say(w.anna, made.offer, "accept")).reason, owner: (await w.say(w.olga, made.offer, "accept")).reason, far: (await w.say(w.dana, made.offer, "accept")).reason, plain: (await w.say(w.cora, made.offer, "accept")).reason };
  check(bad.author === "offer" && bad.owner === "offer" && bad.far === "offer" && bad.plain === "no-seat" && row(w, made.offer).accepted_at === 0,
    "6 nobody but that team's leader accepts: not the author, not the licence's owner, not another licence's leader", bad);
  const yes = await w.say(w.boris, made.offer, "accept"), A2 = await w.list(w.anna);
  check(yes.ok && A2.made[0].accepted > 0 && A2.made[0].rt === w.B.rt && A2.made[0].url === RELAY && !w.ends().length, "7 accepted, the author learns the team's relay and nothing else", { yes, A2: A2.made });
  const strangers = { far: (await w.stop(w.dana, made.offer)).reason, owner: (await w.stop(w.olga, made.offer)).reason };
  check(strangers.far === "offer" && strangers.owner === "offer" && row(w, made.offer).ended_at === 0, "8 one offer is stopped by its author or that leader alone", strangers);
  const stopped = await w.stop(w.boris, made.offer), B2 = await w.list(w.boris), late = await w.say(w.boris, made.offer, "accept");
  check(stopped.ok && B2.got[0].by === "leader" && B2.got[0].ended > 0 && late.reason === "offer" && w.ends().join() === w.B.rt + "/" + made.offer,
    "9 stopped by the leader, it is over, cannot be accepted again, and the team's relay is told by its id", { B2: B2.got, late, ends: w.ends() });
  const second = await w.offer(w.anna, w.B), no = await w.say(w.boris, second.offer, "decline"), third = await w.offer(w.anna, w.B);
  await w.say(w.boris, third.offer, "accept");
  const byAuthor = await w.stop(w.anna, third.offer);
  check(no.ok && row(w, second.offer).ended_by === "declined" && third.offer !== second.offer && byAuthor.ok && row(w, third.offer).ended_by === "author" && w.ends().length === 2 && w.ends()[1] === w.B.rt + "/" + third.offer,
    "10 a declined offer tells no relay and may be made again; one its author stops is told", w.ends());
}
{
  const w = await world(), first = await w.offer(w.anna, w.B);
  await w.say(w.boris, first.offer, "accept");
  const noRef = await w.call(w.olga, "catalog/offer", Q.catalogOfferAlsoBytes, { offer: first.offer, team: w.B2.id }), notAdmin = await w.also(w.boris, first.offer, w.B2, w.ref), more = await w.also(w.olga, first.offer, w.B2, w.ref);
  const B = await w.list(w.boris), all = await w.list(w.olga, w.ref), plain = await w.list(w.boris, w.ref);
  check(noRef.reason === "malformed" && notAdmin.reason === "no-seat" && more.ok && B.got.some((x) => x.offer === more.offer && x.via === "admin" && x.author === "Anna Quill" && x.key === w.anna.pub && !x.accepted)
    && all.all.length === 2 && plain.all === undefined && !JSON.stringify(all.all).includes(w.anna.pub),
    "11 an administrator offers a catalog its author has offered before to one team more, still the author's to publish and that leader's to accept; only an administrator reads every offer", { noRef, notAdmin, more, plain: plain.all });
  await w.say(w.boris, more.offer, "accept");
  const denied = await w.stop(w.boris, first.offer, w.ref), over = await w.stop(w.olga, first.offer, w.ref);
  check(denied.reason === "no-seat" && over.ok && [first.offer, more.offer].every((id) => row(w, id).ended_by === "admin") && w.ends().sort().join() === [w.B.rt + "/" + first.offer, w.B2.rt + "/" + more.offer].sort().join(),
    "12 an administrator stops the catalog on every team at once, and each team's relay is told", { denied, over, ends: w.ends() });
}
{
  const ended = async (act) => { const w = await world(), o = await w.offer(w.anna, w.B), open = await w.offer(w.anna, w.B2); await w.say(w.boris, o.offer, "accept"); await act(w); await w.list(w.boris);
    return { by: row(w, o.offer) && row(w, o.offer).ended_by, open: row(w, open.offer) && row(w, open.offer).ended_by, told: w.ends().join() === w.B.rt + "/" + o.offer }; };
  const freed = await ended((w) => w.run("INSERT INTO freed_desks (licence, desk_key, at, until) VALUES (?, ?, ?, ?)", w.lic, w.anna.pub, Date.UTC(2026, 10, 16, 10), Date.UTC(2026, 11, 16)));
  check(freed.by === "key" && freed.open === "key" && freed.told, "13 the author's key freed, by a removal or a key replaced, ends every offer of it and tells the relay", freed);
  const unbound = await ended((w) => w.run("DELETE FROM bindings WHERE lead = ?", w.anna.pub));
  check(unbound.by === "key" && unbound.told, "14 a key bound to nobody any more ends its offers", unbound);
  const led = await ended((w) => w.run("UPDATE teams SET person = ? WHERE team = ?", w.olga.person, w.B.id));
  check(led.by === "team" && led.open === null && led.told, "15 a team given another leader ends what its former leader accepted, and the other team's offer stands", led);
  const gone = await ended((w) => w.run("UPDATE teams SET ended_at = 1 WHERE team = ?", w.B.id));
  check(gone.by === "team" && gone.told, "16 a team ended ends its offers", gone);
  const unnamed = await ended((w) => w.run("DELETE FROM lead_names WHERE person = ?", w.anna.person)), owner = await ended((w) => { w.run("UPDATE licences SET owner = ? WHERE id = ?", w.anna.person, w.lic); w.run("DELETE FROM lead_names WHERE person = ?", w.anna.person); });
  const entra = (roles) => ended((w) => { w.run("UPDATE licences SET seat_source = 'entra' WHERE id = ?", w.lic); w.run("UPDATE persons SET roles = 3 WHERE person = ?", w.anna.person); w.run("UPDATE persons SET roles = ? WHERE person = ?", roles, w.anna.person); });
  const lost = await entra(1), none = await entra(null), stays = await entra(2);
  check(unnamed.by === "role" && unnamed.open === "role" && unnamed.told && owner.by === null, "21 an author who is a team leader no more has every offer ended and the relay told, and an owner, who leads without being named, none", { unnamed, owner });
  check(lost.by === "role" && lost.told && none.by === "role" && stays.by === null, "22 the same where the role is Entra's and a sign-in no longer carries it", { lost, none, stays });
  const own = await (async () => { const w = await world(), o = await w.offer(w.anna, w.B); await w.say(w.boris, o.offer, "accept");
    w.db.raw.exec("DROP TRIGGER catalog_offers_role"); w.run("DELETE FROM lead_names WHERE person IN (?, ?)", w.anna.person, w.boris.person);
    const read = await w.list(w.anna), led = await w.stop(w.boris, o.offer), far = await w.stop(w.cora, o.offer), mine = await w.stop(w.anna, o.offer), also = await w.also(w.olga, o.offer, w.B2, w.ref);
    return { read: (read.made || []).map((x) => x.offer).join() === o.offer && !read.teams.length && !read.got.length, led: led.reason, far: far.reason, mine: mine.ok, by: row(w, o.offer).ended_by, also: also.reason }; })();
  check(own.read && own.led === "offer" && own.far === "offer" && own.mine === true && own.by === "author" && own.also === "offer", "23 an author reads and ends their own offer by its key without the role, nobody else does, and no administrator offers it again", own);
  const said = await (async () => { const w = await world(), o = await w.offer(w.anna, w.B), more = await w.also(w.olga, o.offer, w.B2, w.ref), name = w.one("SELECT name FROM persons WHERE person = ?", w.olga.person).name;
    const by = async () => { const a = (await w.list(w.anna)).made; return [a.find((x) => x.offer === o.offer).again, a.find((x) => x.offer === more.offer).again]; }, before = await by(), leader = JSON.stringify((await w.list(w.boris)).got);
    await w.db.batch(eraseStatements({ person: (q) => q(w.olga.person), addressKey: null, now: Date.UTC(2026, 10, 16, 10), keyUntil: Date.UTC(2026, 11, 16) }).map((s) => w.db.prepare(s.sql).bind(...s.values)));
    return { name, before, after: await by(), kept: w.one("SELECT COUNT(*) AS n FROM catalog_offers WHERE offered_by IS NOT NULL").n, leader: leader.includes('"again"') }; })();
  check(!!said.name && said.before[0] === undefined && said.before[1] === said.name && said.after[1] === null && said.kept === 0 && !said.leader, "24 the author is told which administrator offered their catalog again, by name, until that administrator is erased", said);
  const erased = await (async () => { const w = await world(), o = await w.offer(w.anna, w.B); await w.say(w.boris, o.offer, "accept");
    await w.db.batch(eraseStatements({ person: (q) => q(w.anna.person), addressKey: null, now: Date.UTC(2026, 10, 16, 10), keyUntil: Date.UTC(2026, 11, 16) }).map((s) => w.db.prepare(s.sql).bind(...s.values))); await w.list(w.boris);
    return { left: w.one("SELECT COUNT(*) AS n FROM catalog_offers").n, told: w.ends() }; })();
  check(erased.left === 0 && erased.told.length === 1, "17 an author erased leaves no offer, and the relay is told", erased);
  const after = await (async () => { const w = await world(), o = await w.offer(w.anna, w.B), more = await w.also(w.olga, o.offer, w.B2, w.ref);
    w.run("DELETE FROM bindings WHERE lead = ?", w.anna.pub);
    const kept = w.one("SELECT COUNT(*) AS n FROM catalog_offers").n, erase = (p) => w.db.batch(eraseStatements({ person: (q) => q(p.person), addressKey: null, now: Date.UTC(2026, 10, 16, 10), keyUntil: Date.UTC(2026, 11, 16) }).map((s) => w.db.prepare(s.sql).bind(...s.values)));
    await erase(w.olga); const stands = w.one("SELECT COUNT(*) AS n FROM catalog_offers").n; await erase(w.anna);
    return { made: more.ok, kept, stands, left: w.one("SELECT COUNT(*) AS n FROM catalog_offers").n }; })();
  check(after.made && after.kept === 2 && after.stands === 2 && after.left === 0, "20 nor any made under a key they have released since, one an administrator made again among them, which that administrator's erasure leaves", after);
}
{
  const w = await world(), o = await w.offer(w.anna, w.B);
  w.run("UPDATE seats SET proved_at = 0 WHERE person = ?", w.anna.person);
  const unseated = await w.say(w.boris, o.offer, "accept");
  w.run("UPDATE seats SET licence = ? WHERE person = ?", w.dana.licence, w.anna.person); w.run("UPDATE seats SET proved_at = seen_at WHERE person = ?", w.anna.person); w.run("UPDATE bindings SET licence = ? WHERE lead = ?", w.dana.licence, w.anna.pub);
  const elsewhere = await w.say(w.boris, o.offer, "accept");
  check(unseated.reason === "offer" && elsewhere.reason === "offer", "18 an offer of an author with no place on the licence, or on another licence, is not accepted", { unseated, elsewhere });
}
{
  const w = await world(), o = await w.offer(w.anna, w.B);
  await w.say(w.boris, o.offer, "accept");
  w.relayDown = true; await w.stop(w.boris, o.offer);
  const queued = w.one("SELECT COUNT(*) AS n FROM author_ends WHERE tries = 1").n;
  w.relayDown = false; w.pass(2 * 60000); await w.list(w.boris);
  check(queued === 1 && w.ends().length === 1 && w.one("SELECT COUNT(*) AS n FROM author_ends").n === 0, "19 a relay that does not answer is told again until it takes the notice, and then no more", { queued, ends: w.ends() });
}
{
  /* The room for offers: one author's own, and the whole licence's, each with a reason that blames no team. */
  const fill = (w, p, n) => { w.db.raw.exec("BEGIN"); for (let i = 0; i < n; i++) w.run("INSERT INTO catalog_offers (id, licence, catalog, sealed, sealed_by, author, author_person, box, team, via, at) VALUES (?, ?, ?, 'x', 1, ?, ?, ?, ?, 'author', 1)",
    hex(16), w.lic, "filler", p.pub, p.person, p.box, "t-" + hex(8)); w.db.raw.exec("COMMIT"); };
  const w = await world(), first = await w.offer(w.anna, w.B);
  fill(w, w.anna, 998);
  const last = await w.offer(w.anna, w.B, { catalog: "harbour-nets" }), over = await w.offer(w.anna, w.B2), also = await w.also(w.olga, first.offer, w.B2, w.ref), same = await w.offer(w.anna, w.B), wrong = await w.offer(w.anna, w.A), other = await w.offer(w.boris, w.A);
  await w.stop(w.anna, last.offer);
  const again = await w.offer(w.anna, w.B2);
  check(last.ok && over.status === 409 && over.reason === "offers-full" && also.reason === "offers-full" && same.offer === first.offer && wrong.reason === "team" && other.ok && again.ok,
    "25 one author has room for 1,000 standing offers, an administrator's offer of their catalog counted: the next is refused for want of room, one that stands is answered as before, a wrong team is still the team's, another author offers on, and one stopped makes room", { last, over, also, same: same.offer === first.offer, wrong, other, again });
  const v = await world();
  fill(v, v.olga, 1000); fill(v, v.cora, 1000); fill(v, v.anna, 999);
  const fits = await v.offer(v.boris, v.A), full = await v.offer(v.boris, v.A, { catalog: "harbour-nets" }), taken = await v.offer(v.olga, v.A), team = await v.offer(v.boris, v.B);
  check(fits.ok && full.status === 409 && full.reason === "offers-full" && taken.reason === "offered" && team.reason === "team",
    "26 a licence whose room is taken says so to every author, never that the team is at fault, and another author's catalog on that team is still said as such", { fits, full, taken, team });
}
console.log((failed ? "RESULT: FAIL " + failed : "RESULT: PASS") + " of " + asserted);
process.exit(Math.min(failed, 63));
