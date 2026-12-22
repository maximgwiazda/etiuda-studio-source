/* WHO MAY WRITE A CATALOG ON A TEAM LED BY SOMEBODY ELSE, as Studio decides it on both sides (src/authored.mjs).
 *
 *     node tests/authored.mjs
 *
 * gate-kind: node
 *
 * au1   a permission is signed for the one offer this leader accepted on this computer, once the licence service says it is accepted, and for no
 *       other: none unasked, none waiting, none whose key, box or catalog the service has changed since
 * au2   one stands while its offer does, under its own id through a change of the team's key, and goes once the offer, or the team's server, ends it
 * au3   a handover leaves every permission behind
 * au4   an author's Studio seals to nothing but a permission that a leader of the team signed for its own key, box, team and offer
 * au5   a stop goes back to the revision before, and never to one a desk would refuse under the leader's name
 * au6   the catalog's file carries its name, and two of one name have files of their own
 * au7   a revision whose number that team already has from another computer is not sent over it; one the server took, its answer lost, is known as sent;
 *       and where no permission stands nothing is sent
 * au9   what the server refused is never told as a server that cannot be reached: each refusal that can last has its own word
 * au8   a revision sent once with this computer's clock ahead keeps no later one back: the next try takes the number after the server's
 */
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import * as Engine from "../src/engine.mjs";
import * as A from "../src/authored.mjs";
import { signCatalog } from "../src/sign.mjs";
import { newTeam, withAuthors, withHandover } from "../src/team.mjs";

let asserted = 0, failed = 0;
const check = (ok, line, got) => { asserted++; if (ok) console.log("  ok   " + line); else { failed++; console.log("  FAIL " + line + (got === undefined ? "" : ": " + JSON.stringify(got).slice(0, 600))); } };
const B = Engine.relayRules().blob, rnd = (n) => crypto.randomBytes(n), rawPub = (k) => k.export({ format: "der", type: "spki" }).subarray(-32).toString("hex");
const open = () => { const k = crypto.generateKeyPairSync("ed25519"), pub = rawPub(k.publicKey); return { keyId: "studio-" + crypto.createHash("sha256").update(Buffer.from(pub, "hex")).digest("hex").slice(0, 16), public: pub, privateKey: k.privateKey }; };
const box = () => rawPub(crypto.generateKeyPairSync("x25519").publicKey);
const RT = rnd(16).toString("hex"), TEAM = "t-" + rnd(8).toString("hex"), leader = open(), author = open(), other = open(), abox = box(), CAT = "11112222-3333-4444-8555-666677778888";
const offer = { offer: rnd(16).toString("hex"), catalog: CAT, name: "Harbour: Lamps / day", team: TEAM, key: author.public, box: abox, accepted: 5, ended: 0, by: null };
const ask = { offer: offer.offer, catalog: CAT, name: offer.name, key: offer.key, box: offer.box }, key1 = rnd(32), key2 = rnd(32);
const team = (epoch, authors) => ({ id: TEAM, epoch, lead: { keyId: leader.keyId, public: leader.public }, ...(authors ? { authors } : {}) });
const now = (t, o) => A.permissionsNow(t, Object.assign({ rt: RT, teamKey: t.epoch === 1 ? key1 : key2, open: leader, t: Date.now(), offers: [offer], asks: [ask] }, o));

const made = now(team(1)), rows = made.rows || [];
check(rows.length === 1 && rows[0].catalog === CAT && B.authorGenuine(rows[0].by, leader.public) && rows[0].by.author.public === author.public && rows[0].by.team === TEAM, "au1 the offer accepted here is signed for, naming its one key, catalog and team", made);
const none = { "nothing accepted on this computer": { asks: [] }, "still waiting at the service": { offers: [{ ...offer, accepted: 0 }] }, "the service not heard yet": { offers: null }, "another key there now": { offers: [{ ...offer, key: other.public }] },
  "another box": { offers: [{ ...offer, box: box() }] }, "another catalog": { offers: [{ ...offer, catalog: "99992222-3333-4444-8555-666677778888" }] }, "another offer accepted": { offers: [{ ...offer, offer: rnd(16).toString("hex") }] }, "ended": { offers: [{ ...offer, ended: 9, by: "author" }] } };
const signed = Object.entries(none).filter(([, o]) => now(team(1), o).rows !== null).map((x) => x[0]);
check(!signed.length, "au1 and nothing is signed otherwise: " + Object.keys(none).join(", "), signed);

const moved = now(team(2, rows), { asks: [] }), again = now(team(2, moved.rows || []), { asks: [] });
check(moved.rows && moved.rows[0].by.id === offer.offer && moved.rows[0].by.epoch === 2 && moved.rows[0].file === rows[0].file && moved.rows[0].by.box !== rows[0].by.box && again.rows === null, "au2 a new team key has it signed again, under its own id, and once", moved);
const over = now(team(1, rows), { offers: [{ ...offer, ended: 9, by: "admin" }] }), told = now(team(1, rows), { endedThere: [offer.offer], asks: [] }), quiet = now(team(1, rows), { offers: null }), before = now(team(1, rows), { offers: [], asks: [] });
check(over.rows && !over.rows.length && over.ended[0].by === "admin" && told.rows && !told.rows.length && quiet.rows === null, "au2 it goes with its offer or by the team's server's word, and stands while the service is silent", { over, told, quiet });
check(before.rows === null && !before.ended.length, "au2 a list from before the offer was made ends nothing: only an offer it has as over is over", before);

const stopped = now(team(1, rows), { doneHere: [offer.offer] }), known = now(team(1), { endedThere: [offer.offer] });
check(stopped.rows && !stopped.rows.length && !stopped.ended.length && known.rows === null, "au2 one this computer has stopped is taken out though the service still has it as accepted, and one the team's server has as over is not signed again", { stopped, known });

const had = withAuthors(newTeam({ id: TEAM, catalogs: [], lead: leader, sealed: true }), rows, [CAT]), half = (k) => ({ keyId: k.keyId, public: k.public });
const given = withHandover(had, { format: 1, kind: "etiuda-team-handover", team: TEAM, from: half(leader), to: half(other), sig: { alg: "Ed25519", keyId: leader.keyId, value: "00" } }, half(other));
check(had.authors.length === 1 && given.lead.public === other.public && given.authors === undefined, "au3 the team file a handover makes names no author", given);

const mine = { rt: RT, catalog: CAT, offer: offer.offer, team: TEAM, leads: [leader.public], open: author, box: { public: abox } }, row = (by) => [{ by, cur: null, last: null, rev: 0, at: 0 }], good = rows[0].by;
const forged = (more, by) => { const x = A.permission({ ...ask, ...more }, { rt: RT, teamKey: key1, team: TEAM, epoch: 1, open: by || leader, t: Date.now() }); return x && x.by; };
const bad = { "signed by nobody the licence names": forged({}, other), "for another key": forged({ key: other.public }), "for another box": forged({ box: box() }), "of another offer": forged({ offer: rnd(16).toString("hex") }), "changed after signing": { ...good, box: box() } };
const took = Object.entries(bad).filter(([, by]) => !by || A.rowFor(row(by), mine)).map((x) => x[0]);
check(!!A.rowFor(row(good), mine) && !took.length && !A.rowFor(row(good), { ...mine, team: "t-" + "0".repeat(16) }), "au4 the leader's own permission is taken, and none " + Object.keys(bad).join(", "), took);

const kept = (rev, lead) => ({ rev, edition: "e" + rev, sig: "s" + rev + (lead ? "l" : ""), lead: !!lead, sealed: "" }), here = (k) => ({ doc: { rev: k.rev, date: k.edition, sig: { value: k.sig } } });
const plain = [kept(4), kept(5), kept(6)], high = [kept(9, true), kept(2), kept(3)], one = [kept(1)];
check(A.choices({ kept: plain }, here(plain[2])).back.rev === 5 && A.choices({ kept: high }, here(high[2])).back.rev === 9 && A.choices({ kept: one }, here(one[0])).back === null,
  "au5 the one before goes back, the leader's own where that has the higher number, and none where there is none", [A.choices({ kept: high }, here(high[2]))]);

const low = A.choices({ kept: high }, here(high[2])), own = A.choices({ kept: [kept(5, true), kept(7, true)] }, here(kept(7, true)));
check(low.keep === false && A.choices({ kept: plain }, here(plain[2])).keep === true && own.back === null && own.keep === true, "au5 nor is the present one kept under the leader's name below the leader's own number", { low, own });
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "authored-")), books = path.join(dir, "teams.json"), revision = (rev) => JSON.stringify({ id: CAT, rev, date: "e" + rev, sig: { value: "s" + rev } });
A.writeBook(books, TEAM, { catalog: CAT, offer: offer.offer, name: "", author: "", kept: [] });
for (const [rev, lead] of [[49, true], [50, true], [1], [2], [3], [4], [5]]) A.keepRevision(books, TEAM, CAT, revision(rev), "x", lead === true);
const stays = A.readBook(books, TEAM, CAT).kept.map((k) => k.rev);
fs.rmSync(dir, { recursive: true, force: true });
check(stays.join() === "50,3,4,5", "au5 the leader's highest revision is kept however many the author sends after it", stays);

check(rows[0].file === "Harbour Lamps day " + CAT + ".ec" && A.authorFile("11112222-aaaa-4444-8555-666677778888", offer.name) !== rows[0].file && A.authorFile("99992222-3333-4444-8555-666677778888", offer.name) !== rows[0].file && A.authorFile(CAT, "../..\\x\u202e").indexOf("..") < 0, "au6 the file is named by the catalog, with the whole of its id, so no two ever share one", rows[0].file);

const text = JSON.stringify(await signCatalog({ id: CAT, rev: 4, name: "Harbour" }, { privateKey: author.privateKey, keyId: author.keyId })), pair = crypto.generateKeyPairSync("x25519"), real = rawPub(pair.publicKey);
const by7 = forged({ box: real }), agree = (peer) => crypto.diffieHellman({ privateKey: pair.privateKey, publicKey: crypto.createPublicKey({ key: Buffer.concat([Buffer.from("302a300506032b656e032100", "hex"), Buffer.from(peer, "hex")]), format: "der", type: "spki" }) });
async function sends(line, taken, no, doc) {
  const puts = [], answer = (status, json) => ({ status, bytes: Buffer.from(JSON.stringify(json)) });
  const request = async (method, url, headers) => {
    if (/\/hello$/.test(url)) return no && no.hello ? answer(403, { error: no.hello }) : answer(200, { challenge: "ab".repeat(16) });
    if (/\/session$/.test(url)) return answer(200, { session: "cd".repeat(32), authors: line ? [{ by: by7, cur: null, last: null, rev: 0, at: 0, ...line }] : [] });
    puts.push(JSON.parse(Buffer.from(headers["etiuda-blob"], "base64url"))); const p = puts[puts.length - 1]; if (no && no.gone) throw new Error("no answer"); if (no && no.put) return answer(403, { error: no.put }); return taken && p.counter <= taken ? answer(409, { error: "replay-counter", floor: taken }) : answer(200, {});
  };
  const r = await A.sendAuthored({ ...mine, name: offer.name, box: { public: real }, url: "https://relay.example/v1", text: doc || text, agree, request, clock: () => 1000 });
  return { r, puts };
}
const free = await sends({ rev: 3 }), beaten = await sends({ rev: 4 }), lost = await sends({ rev: 4, last: free.puts[0] && free.puts[0].id }), shut = await sends(null);
check(free.r.ok && free.puts.length === 1 && free.puts[0].place === "author:" + by7.slot && beaten.r.why === "other" && !beaten.puts.length && lost.r.ok && !lost.puts.length && shut.r.why === "leader" && !shut.puts.length,
  "au7 another computer's revision is not written over, a lost answer is known as sent, and without a permission nothing goes", [free, beaten, lost, shut]);

const ahead = await sends({ rev: 3, at: 900 }, 7200000);
check(ahead.r.ok && ahead.puts.length === 2 && ahead.puts[1].counter === 7200001, "au8 a server that has a higher number from this key is sent the one after it", ahead);

const whys = {}, tall = JSON.stringify(await signCatalog({ id: CAT, rev: 10004, name: "Harbour" }, { privateKey: author.privateKey, keyId: author.keyId }));
for (const [name, no] of [["team-lapsed", { hello: "team-lapsed" }], ["revoked", { hello: "revoked" }], ["seat-lapsed", { put: "seat-lapsed" }], ["blob-size", { put: "blob-size" }], ["team-size", { put: "team-size" }], ["rate", { put: "rate" }], ["epoch", { put: "epoch" }], ["no answer", { gone: true }]]) whys[name] = (await sends({ rev: 3 }, 0, no)).r.why;
const jump = await sends({ rev: 3 }, 0, null, tall);
check(JSON.stringify(whys) === JSON.stringify({ "team-lapsed": "licence", revoked: "licence", "seat-lapsed": "seat", "blob-size": "size", "team-size": "full", rate: "refused", epoch: "leader", "no answer": "server" }) && jump.r.why === "number" && !jump.puts.length,
  "au9 each refusal says what it is, and only a server that did not answer is one that cannot be reached", [whys, jump]);

console.log("\n  RESULT: " + (failed ? "FAIL " + failed + " of " : "PASS of ") + asserted);
process.exit(Math.min(failed, 63));
