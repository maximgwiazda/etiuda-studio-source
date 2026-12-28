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
 * au10  a copy of the leader's own is made of an accepted catalog alone: not once it is stopped or over, by this computer, the team's file or the
 *       licence service, and not of a revision that does not open or that neither the author's key nor the leader's own signed
 * au12  a file another program holds, a copy half gone and a copy half written: each is said or mended, and never makes a second copy
 * au11  the copy is a new catalog, never published, with nothing of the author's in it, numbered where its name is taken; a second press opens it
 * au8   a revision sent once with this computer's clock ahead keeps no later one back: the next try takes the number after the server's
 * au13  what the leader reads it from is laid out from the team's own folder: whose it is and whether that is over, each revision found by its hash;
 *       the leader's own catalog never is, and no other folder is taken for one
 * au14  what the leader answers about one stands in the team's signed file for their other computer: added, taken back where it was undone, never put
 *       back by the other one, held back while its Undo stands, naming no desk and no change, and gone with the catalog and with the leader
 * au15  what goes to the author is written from a list: the change and the note, never whose they were or how many asked; sealed for that author,
 *       that permission and that item, it opens for no other, and what is not such an item is not read
 * au20  a copy of the catalog the channel keeps apart on this computer is never the revision that stands, so a stop signs over the team's file alone
 */
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import * as Engine from "../src/engine.mjs";
import * as A from "../src/authored.mjs";
import { authoredHomes } from "../src/authored-home.mjs";
import P from "../src/authored-place.cjs";
import * as Studio from "../src/studio.mjs";
import { signCatalog } from "../src/sign.mjs";
import * as Pass from "../src/authored-pass.mjs";
import * as Said from "../src/authored-answers.mjs";
import * as Passed from "../src/authored-passed.mjs";
import { readPassedIn, stateOf } from "../src/passed-store.mjs";
import { settledSetOf, readFlagStore, flagKeep, flagsAnswered, flagDigest } from "../src/flags.mjs";
import { editsAgain, newTeam, withAnswers, withAuthors, withCatalog, withHandover, withoutCatalog } from "../src/team.mjs";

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

const ud = fs.mkdtempSync(path.join(os.tmpdir(), "authored-home-")), tf = path.join(ud, "teams.json"), mirror = path.join(ud, "mirror"), OWN = "99992222-3333-4444-8555-666677778888";
fs.mkdirSync(mirror);
const puts = async (id, rev, k, name) => { const d = await signCatalog({ id, rev, name, date: "2026-12-0" + rev, cards: [] }, { privateKey: k.privateKey, keyId: k.keyId }); fs.writeFileSync(path.join(mirror, id + ".ec"), JSON.stringify(d)); return d; };
const laid = (authors, more) => authoredHomes({ teamsFile: tf, teams: [{ team: TEAM, folder: mirror, rt: RT, url: "https://relay.example/v1", file: team(1, authors) }], teamKeys: {}, offers: [{ ...offer, author: "Ida Reed" }], own: [], ...more });
const one1 = await puts(CAT, 1, author, "Harbour"); await puts(OWN, 1, leader, "Mine");
const at1 = laid(rows), two2 = await puts(CAT, 2, author, "Harbour"), at2 = laid(rows), over2 = laid([], { offers: [{ ...offer, author: "Ida Reed", ended: 9, by: "author" }] }), held = laid(rows, { own: [CAT] }), sig = (d) => Engine.deskRules().signedSha(d);
check(at1.length === 1 && at1[0].id === CAT && at1[0].author === "Ida Reed" && at1[0].ended === "" && at2[0].rev === 2 && at2[0].dir === at1[0].dir && over2[0].ended === "author" && !held.length
  && P.baseHeld(at1[0].dir, sig(one1)).rev === 1 && P.baseHeld(at1[0].dir, sig(two2)).rev === 2 && P.baseHeld(at1[0].dir, "sha256:../../teams") === null, "au13 the leader reads it with its author, how it stands and each revision by its hash, and never a catalog of their own", [at1, at2, over2, held]);
const home = at1[0].dir, cwd0 = process.cwd(), plain0 = path.join(ud, "authored", TEAM, "plain-folder");
fs.mkdirSync(plain0); fs.writeFileSync(path.join(plain0, "project.json"), JSON.stringify({ id: "plain-folder" }));
const refused = { "another folder": ud, "a folder below it": path.join(home, "archive"), "one with no author": plain0, "its record under another root": path.join(mirror, "authored", TEAM, CAT), "a relative path": path.relative(ud, home), "nothing": "" };
process.chdir(ud); /* so the relative path names the very folder, whatever drive the checkout is on */
const let_ = Object.entries(refused).filter(([, d]) => P.authoredAt(tf, d)).map((x) => x[0]);
process.chdir(cwd0);
check(P.authoredAt(tf, home).catalog === CAT && !let_.length, "au13 no other folder is taken for one: " + Object.keys(refused).join(", "), let_);
fs.rmSync(ud, { recursive: true, force: true });
/* ---- a copy of the leader's own ---- */
{
  const lab = fs.mkdtempSync(path.join(os.tmpdir(), "authored-copy-")), teams = path.join(lab, "teams.json"), folder = path.join(lab, "mirror"), root = path.join(lab, "projects"), F = await Engine.format();
  fs.mkdirSync(folder); fs.mkdirSync(root);
  const body = { format: F.FORMAT, kind: F.KIND, id: CAT, rev: 7, date: "2026-12-20", langs: [{ code: "en", label: "English" }], commentLang: "en", tags: [], cards: [], minEngine: "1.0.0", name: "Harbour lamps",
    notes: { en: "A note of the author's" }, answered: [{ f: "a".repeat(32), o: "changed" }], flags: [], grew: { sha: "s" }, desk: { id: "k-1" } };
  body.hash = F.contentHash(body);
  const by = async (k, doc) => JSON.stringify(await signCatalog(doc || body, { privateKey: k.privateKey, keyId: k.keyId })), good = await by(author), file = path.join(folder, rows[0].file);
  const book = { catalog: CAT, offer: offer.offer, name: "Harbour lamps", author: "Marta Quill", kept: [] }, doc = team(1, rows), yes = { rt: RT, folder, keys: { 1: key1 }, offers: [offer], own: leader.public };
  const may = (more, b, text, tm) => { A.writeBook(teams, TEAM, Object.assign({}, book, b)); fs.writeFileSync(file, text === undefined ? good : text); return A.copyable(teams, tm === undefined ? doc : tm, CAT, Object.assign({}, yes, more)); };
  const S = Engine.sealRules(), took = may(), sealed = may({}, {}, JSON.stringify(S.sealCatalog(key1, TEAM, 1, good))), quiet = may({ offers: null }), older = may({ offers: [] }), mineNow = may({}, {}, await by(leader));
  check(took.ok && took.rev === 7 && took.name === "Harbour lamps" && took.catalog === CAT && took.team === TEAM && took.text === good && sealed.ok && sealed.text === good && quiet.ok && older.ok && mineNow.ok,
    "au10 an accepted catalog may be copied, sealed or not, with the service silent too, and where the leader's own signature stands on it", [took, sealed, quiet, older, mineNow].map((x) => x.why || "ok"));
  const no = { "stopped here": may({}, { done: true }), "over by itself": may({}, { ended: { at: 1, by: "author" } }), "over at the service": may({ offers: [{ ...offer, ended: 9, by: "admin" }] }), "not accepted": may({ offers: [{ ...offer, accepted: 0 }] }),
    "no permission in the team's file": may({}, {}, good, team(1)), "another offer's permission": may({}, { offer: rnd(16).toString("hex") }) };
  A.dropBook(teams, TEAM, CAT); no["nothing accepted here"] = A.copyable(teams, doc, CAT, yes);
  check(Object.values(no).every((x) => x.ok === false && x.why === "offer"), "au10 none is made: " + Object.keys(no).join(", "), no);
  const turned = JSON.parse(good); turned.commentLang = "pl";
  const un = { "damaged": may({}, {}, good.slice(0, 80)), "the team's file does not read": may({}, {}, good, null) };
  fs.unlinkSync(file); un["no revision yet"] = A.copyable(teams, doc, CAT, yes);
  check(Object.values(un).every((x) => x.ok === false && x.why === "unread"), "au10 nor of what is not a revision this leader accepted: " + Object.keys(un).join(", "), un);

  const strange = { "changed after signing": may({}, {}, JSON.stringify(turned)), "signed by another key": may({}, {}, await by(other)) };
  check(Object.values(strange).every((x) => x.ok === false && x.why === "signed"), "au10 and one that opens under neither's signature is said as that: " + Object.keys(strange).join(", "), strange);
  /* The leader's own new key left the permission behind, and the next sync signs it again. */
  const moving = may({}, { ask }, good, team(1)), gone = may({ offers: [{ ...offer, key: other.public }] }, { ask }, good, team(1));
  check(moving.ok && gone.why === "offer", "au10 while the leader's new key has not signed the permission again, the accepted offer is enough, for the key it was accepted with", [moving, gone]);
  /** What `fn` answers while the system refuses `verb` on `file`. */
  const refusing = async (verb, file, fn) => { const real = fs[verb]; fs[verb] = (p, ...a) => { if (typeof p === "string" && file(path.resolve(p))) throw Object.assign(new Error("EBUSY"), { code: "EBUSY", path: p }); return real(p, ...a); };
    try { return await fn(); } catch (e) { return e.code || String(e.message); } finally { fs[verb] = real; } };
  may(); const heldNow = await refusing("readFileSync", (p) => p === path.resolve(file), () => A.copyable(teams, doc, CAT, yes));
  check(heldNow === "EBUSY", "au12 a revision another program holds is refused as held, and not as one that is not there", heldNow);

  await Studio.newProject(root, "Harbour lamps", [{ code: "en", label: "English" }]);
  const made = await Studio.takeBase(took, { root }), draft = JSON.parse(fs.readFileSync(path.join(made.dir, "draft.json"), "utf8")), rec = JSON.parse(fs.readFileSync(path.join(made.dir, "project.json"), "utf8"));
  check(draft.id !== CAT && rec.id === draft.id && draft.rev === 0 && rec.rev === 0 && !rec.edition && !rec.folder && !(rec.teams || []).length && draft.hash === F.contentHash(draft) && made.name === "Harbour lamps 2"
    && JSON.stringify(rec.base) === JSON.stringify({ from: CAT, team: TEAM, rev: 7 }), "au11 the copy is a catalog of its own, never published, on no team, and its record says what it was made from", [made.name, rec]);
  const left = ["sig", "date", "notes", "answered", "flags", "grew", "desk", "name"].filter((k) => k in draft), told = [author.keyId, author.public, "Marta", TEAM, CAT, offer.offer].filter((w) => JSON.stringify(draft).includes(w));
  check(!left.length && !told.length, "au11 nothing of the author's, the team's or the offer's is in it", [left, told]);
  const again = await Studio.takeBase(Object.assign({}, took, { rev: 8 }), { root });
  check(again.dir === made.dir && fs.readdirSync(root).length === 2, "au11 a second press opens the copy already made", [again.dir, fs.readdirSync(root)]);
  const rooms = () => fs.readdirSync(root).length, busy = await refusing("readFileSync", (p) => p === path.join(made.dir, "project.json"), () => Studio.takeBase(took, { root }));
  check(busy === "EBUSY" && rooms() === 2, "au12 while another program holds the copy's record no second copy is made", [busy, rooms()]);
  const full = await refusing("writeFileSync", (p) => /[\\/]draft\.json$/.test(p), () => Studio.takeBase(Object.assign({}, took, { catalog: "99992222-3333-4444-8555-666677778888" }), { root }));
  check(full === "EBUSY" && rooms() === 2, "au12 a copy that could not be written leaves no folder behind", [full, rooms()]);
  fs.renameSync(path.join(made.dir, "draft.json"), path.join(lab, "draft away"));
  const anew = await Studio.takeBase(took, { root }).catch((e) => ({ dir: String(e.message) }));
  check(anew.dir !== made.dir && fs.existsSync(path.join(anew.dir, "draft.json")), "au12 a copy whose draft is gone is made again", anew.dir);
  fs.rmSync(anew.dir, { recursive: true, force: true }); fs.renameSync(path.join(lab, "draft away"), path.join(made.dir, "draft.json"));
  fs.writeFileSync(path.join(made.dir, "project.json"), JSON.stringify(Object.assign(rec, { account: "another" })));
  const mineToo = await Studio.takeBase(took, { root, account: "this one" });
  check(mineToo.dir !== made.dir && JSON.parse(fs.readFileSync(path.join(mineToo.dir, "project.json"), "utf8")).account === "this one", "au11 a copy another account made in the same folder is not opened for this one", mineToo.dir);
  fs.rmSync(lab, { recursive: true, force: true });
}

{
  const at = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "authored-held-")), "teams.json");
  A.writeBook(at, TEAM, { catalog: CAT, offer: offer.offer, name: "", author: "", kept: [] });
  const folder = path.join(path.dirname(at), "authored", TEAM);
  const held = (name, file) => {
    const real = fs[name];
    fs[name] = (p, ...a) => { if (path.resolve(String(p)) === file) throw Object.assign(new Error("EBUSY"), { code: "EBUSY", path: file }); return real(p, ...a); };
    try { return A.booksOf(at, TEAM).length; } catch (e) { return e.code; } finally { fs[name] = real; }
  };
  const got = [held("readFileSync", path.join(folder, CAT + ".json")), held("readdirSync", folder), A.booksOf(at, TEAM).length, A.booksOf(at, "t-" + "0".repeat(16)).length];
  check(JSON.stringify(got) === JSON.stringify(["EBUSY", "EBUSY", 1, 0]),
    "au-held a team's list of catalogs written by others is never short while a record of it cannot be read: it says so, to the page and the server's pass; absent, it is empty", got);
}

/* ---- what the leader answered ---- */
{
  const lab = fs.mkdtempSync(path.join(os.tmpdir(), "authored-said-")), T0 = Date.parse("2026-12-20T10:00:00Z"), ago = (m) => new Date(T0 - m * 60000).toISOString(), f1 = "1".repeat(64), f2 = "2".repeat(64);
  const one = path.join(lab, "one"), two = path.join(lab, "two"), D1 = "k-" + "a".repeat(16), key = Said.answersKey(leader, TEAM, CAT), mineKey = { key, by: leader.keyId };
  const carry = (flags, rows, whole) => ({ whole: whole !== false, flags: new Set(flags), changes: rows.map((k) => [D1, k, "fp1"]) }), both = carry([f1, f2], ["card:c:body.en", "card:c:title.en"]);
  for (const h of [one, two]) fs.mkdirSync(h);
  const writes = (h, decided, flags) => {
    fs.writeFileSync(path.join(h, "review-log.json"), JSON.stringify({ kind: "etiuda-studio-review-log", reviews: flags.map(([f, m]) => ({ at: ago(m), flagKept: { card: "c", f: [f] } })), decided: decided.map(([k, m]) => ({ key: k, decision: "reject", fingerprint: "fp1", desk: D1, at: ago(m) })) }));
    fs.writeFileSync(path.join(h, "flags.json"), JSON.stringify({ kind: "etiuda-studio-flags", schema: 1, answered: flags.map(([f]) => ({ f, o: "kept", left: 13 })) }));
  };
  let file = [];
  const pass = (h, at, seen, lead) => { const r = Said.answersNow(file, h, CAT, lead || mineKey, at || T0, seen || both); file = r.rows; return Said.keepAnswers(h, r.kept); };
  writes(one, [["card:c:body.en", 5], ["card:c:title.en", 0.5]], [[f1, 5], [f2, 0.5]]);
  pass(one); const heldBack = file.length, moved = pass(two), there = Said.answeredElsewhere(two);
  check(heldBack === 2 && moved && there.flags.join() === f1 && settledSetOf(readFlagStore(two)).has(f1) && there.aside(D1, "card:c:body.en", "fp1") && !there.aside(D1, "card:c:body.en", "fp2") && !there.aside("k-" + "b".repeat(16), "card:c:body.en", "fp1"),
    "au14 the other computer has the flag as answered and that very change as put aside, and a later wording of it waits", [file, there.flags]);
  check(!there.aside(D1, "card:c:title.en", "fp1") && !file.some((r) => r.f === f2), "au14 an answer a minute old at most stays here, while it can still be undone", file);
  pass(one, T0 + 120000); const all4 = file.length; pass(two, T0 + 120000); pass(two, T0 + 120000);
  check(all4 === 4 && file.length === 4 && !/k-|card|title|fp1/.test(JSON.stringify(file)), "au14 then it goes, once, and the team's file names no desk and no change", file);
  writes(one, [["card:c:body.en", 5]], [[f2, 0.5]]); pass(one, T0 + 120000); const undone = file.length; pass(two, T0 + 120000); pass(one, T0 + 120000);
  check(undone === 2 && file.length === 2 && Said.answeredElsewhere(two).flags.join() === f2 && !Said.answeredElsewhere(two).aside(D1, "card:c:title.en", "fp1"), "au14 what was undone waits again on both, and the other computer does not put it back", file);
  /* Both put one change aside and one takes it back: the later act by its time stands on both. */
  const R = "card:c:body.en", takesBack = (h, m) => { writes(h, [], []); const at = path.join(h, "review-log.json"), log = JSON.parse(fs.readFileSync(at, "utf8")); log.undone = [{ key: R, desk: D1, fingerprint: "fp1", at: ago(m) }]; fs.writeFileSync(at, JSON.stringify(log)); };
  const asideOn = () => [one, two].map((h) => Said.answeredElsewhere(h).aside(D1, R, "fp1")), was = file;
  file = []; for (const h of [one, two]) for (const n of fs.readdirSync(h)) fs.rmSync(path.join(h, n));
  writes(one, [[R, 5]], []); writes(two, [[R, 4]], []); pass(one); pass(two); pass(one);
  takesBack(one, -1); pass(one, T0 + 120000); pass(two, T0 + 120000); pass(one, T0 + 180000); pass(two, T0 + 180000);
  const back = [...asideOn(), Said.answeredElsewhere(two).undone(D1, R, "fp1", ago(4)), file.length, !!file[0].u];
  writes(two, [[R, -5]], []); pass(two, T0 + 600000); pass(one, T0 + 660000); pass(two, T0 + 720000);
  const anewer = [...asideOn(), Said.answeredElsewhere(two).undone(D1, R, "fp1", ago(-5)), file.length, !!file[0].u];
  check(back.join() === "false,false,true,1,true" && anewer.join() === "true,false,false,1,false", "au14 of one computer's Undo and the other's answer about the same change, the later by its time stands on both", [back, anewer, file]);
  /* Put aside, undone, then passed on and answered by its author: the answer is the later act, though the Undo is remembered on both computers. */
  const clear = () => { file = []; for (const h of [one, two]) for (const n of fs.readdirSync(h)) fs.rmSync(path.join(h, n)); };
  clear(); writes(one, [[R, 5]], []); pass(one); pass(two); takesBack(one, -1); pass(one, T0 + 120000); pass(two, T0 + 120000);
  const sends = (said) => fs.writeFileSync(path.join(one, "passed.json"), JSON.stringify({ items: [Object.assign({ id: "c".repeat(32), offer: "o", sha: "s", sent: true, at: T0, rows: [{ desk: D1, key: R, fingerprint: "fp1" }] }, said ? { said } : {})] }));
  sends(""); pass(one, T0 + 180000); pass(two, T0 + 180000); sends("no"); pass(one, T0 + 240000); pass(two, T0 + 240000); pass(one, T0 + 300000);
  check(file.length === 1 && !file[0].u && !file[0].p && Said.answeredElsewhere(two).aside(D1, R, "fp1"), "au14 an author's answer to a change once undone stands, on both of the leader's computers", file);
  /* What an Undo heard from the other computer changes is told to the page, and both kinds of date are kept for the acts to come. */
  clear(); writes(two, [[R, 5]], []); pass(two); takesBack(one, -8); pass(one, T0 + 480000);
  const toldOf = pass(two, T0 + 240000);
  check(toldOf === true, "au14 a change put aside here and undone on the other computer is told to the open page", [toldOf, file]);
  clear(); writes(one, [[R, 5]], []); pass(one); pass(two); takesBack(one, -8); pass(one, T0 + 480000); pass(two, T0 + 240000);
  const acted = Said.actAt && Date.parse(Said.actAt(two, { decided: [] })(D1, R, "fp1", ago(-4)));
  check(acted === T0 + 480001, "au14 and an act there is dated after it, though that computer never put the change aside and its clock reads earlier", [acted, fs.readFileSync(path.join(two, "answers.json"), "utf8")]);
  file = was; for (const h of [one, two]) for (const n of fs.readdirSync(h)) fs.rmSync(path.join(h, n));
  writes(one, [["card:c:body.en", 5]], [[f2, 0.5]]); pass(one, T0 + 120000); pass(two, T0 + 120000);
  check(Said.answersKey(other, TEAM, CAT) !== key && Said.answersKey(leader, TEAM, OWN) !== key, "au14 the changes put aside are named by a key of this leader's, this team's and this catalog's");

  const base = withCatalog(newTeam({ id: TEAM, catalogs: [], lead: leader, sealed: true }), CAT), mine = withAnswers(base, file), met = editsAgain(base, mine, withAnswers(base, [{ catalog: CAT, f: "3".repeat(64), o: "kept" }])).team;
  const next = withHandover(mine, { format: 1, kind: "etiuda-team-handover", team: TEAM, from: half(leader), to: half(other), sig: { alg: "Ed25519", keyId: leader.keyId, value: "00" } }, half(other));
  check(mine.answers.length === 2 && met.answers.length === 3, "au14 answered on two computers at once, the file has both", met && met.answers);
  check(next.answers === undefined && withoutCatalog(mine, CAT).answers === undefined && withAnswers(base, []).answers === undefined, "au14 and a new leader, or a team without the catalog, has none of them", [next.answers, withoutCatalog(mine, CAT).answers]);

  /* A desk away while many answers follow. */
  const many = Array.from({ length: 900 }, (_, i) => i.toString(16).padStart(64, "0")), HOUR = 3600000, fresh = () => { for (const h of [one, two]) for (const n of fs.readdirSync(h)) fs.rmSync(path.join(h, n), { recursive: true }); file = []; };
  const first = many[0], away = carry(many, ["card:c:body.en"]), read = carry(many.slice(0, 1), []);
  fresh(); writes(one, [["card:c:body.en", 5]], many.map((f) => [f, 5])); pass(one, T0, away); pass(two, T0, away);
  check(file.length === 901 && file.some((r) => r.f === first), "au14 a desk away while 900 answers follow still finds the first", file.length);
  const later = T0 + 5 * HOUR, shut = carry([first], [], false);
  pass(two, later, shut); pass(two, later + 2 * HOUR, shut); const kept901 = file.length;
  pass(two, later + 3 * HOUR, read); const waited = file.length; pass(two, later + 4.5 * HOUR, read); pass(one, later + 5 * HOUR, read);
  check(kept901 === 901, "au14 while one desk's file cannot be read, none leaves", kept901);
  check(waited === 901 && file.length === 1 && file[0].f === first, "au14 an hour after no desk carries what it answers, each leaves, and the one still carried stays, on both computers", [waited, file.length]);
  pass(one, later + 6 * HOUR, carry([first], ["card:c:body.en"]));
  check(file.length === 2 && file.some((r) => r.n), "au14 a change put aside that comes back is put aside still", file);

  /* The leader's own new key. */
  fresh(); writes(one, [["card:c:body.en", 5]], [[f1, 5]]); pass(one); pass(two);
  const own = withHandover(withAnswers(base, file), { format: 1, kind: "etiuda-team-handover", team: TEAM, from: half(leader), to: half(other), sig: { alg: "Ed25519", keyId: leader.keyId, value: "00" } }, half(other), true);
  const nextLead = { key: Said.answersKey(other, TEAM, CAT), by: other.keyId }, named = file.find((r) => r.n).n, third = path.join(lab, "three"); fs.mkdirSync(third);
  file = own.answers.slice(); pass(third, T0 + HOUR, both, nextLead); pass(third, T0 + 9 * HOUR, both, nextLead);
  check(file.length === 2 && file.find((r) => r.n).k === leader.keyId && Said.answeredElsewhere(third).flags.join() === f1, "au14 the same leader under a new key: the flag's answer stands for its desk, and a computer without the former key leaves the change's name as it is", file);
  pass(two, T0 + 10 * HOUR, both, nextLead); const anew = file.find((r) => r.n); pass(third, T0 + 11 * HOUR, both, nextLead);
  check(anew && !anew.k && anew.n !== named && Said.answeredElsewhere(third).aside(D1, "card:c:body.en", "fp1") && Said.answeredElsewhere(two).aside(D1, "card:c:body.en", "fp1"), "au14 one that has it names the change again, so it stays put aside on every computer of theirs", file);
  fresh(); writes(one, [["card:c:body.en", 5]], []); Said.keepFormer(third, leader.keyId, key); pass(one); file = file.map((r) => ({ ...r, k: leader.keyId }));
  fs.rmSync(path.join(third, "answers.json")); Said.keepFormer(third, leader.keyId, key); pass(third, T0, both, nextLead);
  check(Said.answeredElsewhere(third).aside(D1, "card:c:body.en", "fp1") && !file[0].k, "au14 the computer the new key is made on keeps the former one's names readable, though it never took them down", file);
  Said.setAsideAnswers(one, leader.keyId); file = []; pass(one, T0, both, nextLead);
  check(!file.length && fs.existsSync(path.join(one, "before-" + leader.keyId, "review-log.json")), "au14 another person's own answers begin with none of the former leader's", file);

  /* A record that is there and does not read. */
  fresh(); writes(one, [["card:c:body.en", 5]], [[f1, 5]]); pass(one); const damaged = {};
  for (const n of ["review-log.json", "flags.json", "passed.json"]) {
    const at = path.join(one, n), was = fs.existsSync(at) ? fs.readFileSync(at) : null; fs.writeFileSync(at, '{"decided": [');
    try { pass(one); damaged[n] = file.length; } catch { /* the one answer wanted */ }
    if (was) fs.writeFileSync(at, was); else fs.rmSync(at);
  }
  check(!Object.keys(damaged).length && file.length === 2, "au14 a damaged record of what was answered here takes nothing back from the team", damaged);
  fs.rmSync(lab, { recursive: true, force: true });
}

/* ---- what goes to the author ---- */
{
  const mineBox = crypto.generateKeyPairSync("x25519"), theirs = crypto.generateKeyPairSync("x25519"), by = { rt: RT, id: offer.offer, author: { box: rawPub(mineBox.publicKey) } }, id1 = rnd(16).toString("hex");
  const WHO = "k-" + "c".repeat(16), telling = { from: { desk: WHO, card: "c-secret-origin" }, changedAt: "2026-12-20T10:00:00.000Z", commits: 7, k: 3, by: "Ola Marsh", ext: { desk: WHO } };
  const added = { scope: "card", op: "add", id: "c-new", key: "card+:c-new", fingerprint: "abc", from: undefined, desk: WHO, to: { id: "c-new", shelf: "s1", title: { en: "New" }, body: { en: "Text" }, ...telling } };
  const word = { scope: "card", op: "change", id: "c-1", path: "body.en", from: "Old", to: "New words", key: "card:c-1:body.en", desk: WHO, count: 3 };
  const item = Pass.changesItem(CAT, [word, added], { rev: 2, sha: "sha256:" + "d".repeat(64), desk: WHO }), flagged = Pass.flagItem(CAT, { card: "c-1", lang: "en", seen: "e".repeat(64), note: "The time is wrong", r: "f".repeat(32), f: "1".repeat(64), desk: WHO, deskName: "Ola Marsh", count: 4 }, { rev: 2 });
  const said = JSON.stringify([item, flagged]);
  check(item.changes.length === 2 && item.changes[0].to === "New words" && item.changes[1].to.body.en === "Text" && flagged.flag.note === "The time is wrong" && flagged.flag.lang === "en" && !/k-c|Ola|secret|changedAt|commits|count|f{32}|1{64}|fingerprint|"r"/.test(said),
    "au15 the change, a flag's language and note go, and nothing of whose they were, when or how many", said);
  check(Pass.changesItem(CAT, [{ scope: "header", op: "change", id: null, path: "name", to: "x" }], {}) === null && Pass.changesItem(CAT, [{ ...word, path: "from.desk", to: WHO }], {}) === null && Pass.changesItem(CAT, [{ ...word, path: "ext.x", to: 1 }], {}) === null && Pass.changesItem(CAT, [], {}) === null,
    "au15 a change of what is not on the list does not go at all");
  const facts = Pass.changesItem(CAT, [{ scope: "header", op: "change", id: null, path: "facts", from: "Old", to: "Desk hours", desk: WHO }, { scope: "tag", op: "change", id: "s1", path: "hue", to: 3 }], { rev: 2 });
  check(!!facts && Pass.holds({ facts: "Desk hours", tags: [{ id: "s1", hue: 3 }] }, facts, await Engine.format()) && !Pass.holds({ facts: "Desk hours", tags: [] }, facts, await Engine.format()) && !Pass.holds({ facts: "Desk hours.", tags: [{ id: "s1", hue: 3 }] }, facts, await Engine.format()), "au15 the quick facts and a category's colour go, and a revision answers by itself only where it holds them word for word", facts);
  const sealed = Pass.sealItem(item, by, id1), open1 = Pass.openItem(sealed, by, id1, CAT, mineBox.privateKey);
  const shut = { "another box": Pass.openItem(sealed, by, id1, CAT, theirs.privateKey), "another permission": Pass.openItem(sealed, { ...by, id: rnd(16).toString("hex") }, id1, CAT, mineBox.privateKey), "another number": Pass.openItem(sealed, by, rnd(16).toString("hex"), CAT, mineBox.privateKey), "another catalog": Pass.openItem(sealed, by, id1, OWN, mineBox.privateKey), "a cut text": Pass.openItem(sealed.slice(0, -4), by, id1, CAT, mineBox.privateKey), "nothing": Pass.openItem("", by, id1, CAT, mineBox.privateKey) };
  check(JSON.stringify(open1) === JSON.stringify(item) && !Buffer.from(sealed, "base64url").includes("New words") && Object.values(shut).every((x) => x === null), "au15 it opens for that author, under that permission, number and catalog, and not with " + Object.keys(shut).join(", "), Object.keys(shut).filter((k) => shut[k]));
  const big = Pass.changesItem(CAT, [{ ...word, to: "x".repeat(Pass.ITEM_MAX) }], {}), own = Pass.changesItem(CAT, [{ ...word, to: "x".repeat(Pass.ITEM_MAX - 400) }], {});
  check(Pass.sealItem(big, by, id1) === null && Pass.sealItem(own, by, id1).length <= Math.ceil(64 * 1024 * 4 / 3), "au15 one too large for the server is not sealed, and the largest sealed is one it takes");
  check(Pass.itemRead(JSON.stringify({ ...item, changes: [{ ...item.changes[1], to: { id: "c-new", ...telling } }] }), CAT).changes[0].to.from === undefined && Pass.itemRead("{", CAT) === null && Pass.itemRead(JSON.stringify({ ...item, kind: "other" }), CAT) === null, "au15 what arrives is held to the same list before anything reads it");
}

const at0 = (home) => { const f = path.join(home, "passed.json"), v = JSON.parse(fs.readFileSync(f, "utf8")); fs.writeFileSync(f, JSON.stringify(Object.assign(v, { list: [] }))); };
const same16 = (a, b) => JSON.stringify(a) === JSON.stringify(b);
/* ---- what the author's Studio takes in, and answers ---- */
{
  const lab = fs.mkdtempSync(path.join(os.tmpdir(), "authored-in-")), F = await Engine.format(), home = path.join(lab, "Harbour lamps"), O = offer.offer, box = "a".repeat(64), from = { team: TEAM, label: "Harbour team", leader: "Iga Northfield" };
  const card = (id, en) => ({ id, shelf: "s1", title: { en: "Title " + id }, body: { en }, bodyShape: "plain" });
  const body = (rev, cards) => { const d = { format: F.FORMAT, kind: F.KIND, id: CAT, rev, date: "2026-12-2" + rev, langs: [{ code: "en", label: "English" }], commentLang: "en", tags: [{ id: "s1", kind: "shelf", label: { en: "Opening" } }], cards, minEngine: "1.0.0" }; d.hash = F.contentHash(d); return d; };
  const lay = (d) => { fs.mkdirSync(path.join(home, "archive", d.date), { recursive: true }); fs.writeFileSync(path.join(home, "archive", d.date, "catalog.ec"), JSON.stringify(d)); fs.writeFileSync(path.join(home, "draft.json"), JSON.stringify(d)); fs.writeFileSync(path.join(home, "project.json"), JSON.stringify({ id: CAT, draft: "draft.json", rev: d.rev, edition: d.date, langs: d.langs })); };
  const rev1 = body(1, [card("c-1", "Thank you."), card("c-2", "Good day.")]), base = { rev: 1, sha: Pass.sumOf(rev1, F) }, n = (c) => c.repeat(32);
  lay(rev1);
  const change = (id, to, more) => Object.assign(Pass.changesItem(CAT, [Object.assign({ scope: "card", op: "change", id, path: "body.en", to }, more)], base), { to: box }), flag = (id) => Object.assign(Pass.flagItem(CAT, { card: id, lang: "en", seen: "e".repeat(64), note: "Wrong" }, base), { to: box });
  const got = (id, item, s) => ({ id, sha: s || Passed.sumOfText(id), item }), inbox = () => (fs.existsSync(path.join(home, "inbox")) ? fs.readdirSync(path.join(home, "inbox")).sort() : []), here = (...ids) => ({ here: ids, told: [], got: [] });
  const strange = change("c-1", "x"); strange.changes[0].path = "body.__proto__.x";
  const late = change("c-1", "y"); late.base = { rev: 9, sha: "sha256:" + "0".repeat(64) };
  await Passed.tookFrom(home, O, { here: [n("1"), n("2"), n("3"), n("4"), n("5")], told: [], got: [got(n("4"), strange), got(n("5"), late), got(n("1"), change("c-1", "Thank you for writing.")), got(n("2"), flag("c-2")), got(n("3"), flag("c-1"))] }, from);
  const list = await Studio.listProposals(home, {}), row1 = list.proposals[0];
  check(inbox().join() === "passed-" + n("1") + ".ec" && readPassedIn(home).items.map((x) => x.id[0]).join("") === "123" && list.proposals.length === 1 && row1.pending === 1 && row1.passedIn.leader === "Iga Northfield" && row1.team.name === "Harbour team" && !row1.desk,
    "au16 what an author can read waits in Review as that leader's; one that makes no catalog, or was made from a revision not here, waits for the next look and holds none of the others back", [inbox(), list.proposals]);
  const due = async () => (await Passed.dueTo(home, O, RT, Date.now() + 120000)).answers.map((a) => a.id[0]).join("");
  check((await due()) === "", "au16 nothing is answered while it waits");
  const nearly = body(2, [card("c-1", "Thank you for writing!"), card("c-2", "Good day.")]); lay(nearly);
  const near = await due(), exact = body(3, [card("c-1", "Thank you for writing.")]); lay(exact);
  const now = await due(), said = Object.fromEntries(readPassedIn(home).items.map((x) => [x.id[0], x.said || ""]));
  check(near === "" && now === "12" && same16(said, { 1: "yes", 2: "yes", 3: "" }), "au16 a revision answers a change by itself only where it holds the very words, and a flag once the reply is gone", [near, now, said]);
  await Passed.tookFrom(home, O, { here: [n("1"), n("2"), n("3")], told: [n("1"), n("2")], got: [] }, from);
  const kept = readPassedIn(home).items;
  check(!inbox().length && kept.filter((x) => x.told).length === 2 && kept.filter((x) => x.told).every((x) => !x.item && !x.answer && x.sha), "au16 answered, the text goes and the number and hash stay, so the same item is known again", kept);
  await Passed.tookFrom(home, O, { ...here(n("1"), n("3")), got: [got(n("1"), change("c-1", "Thank you for writing."))] }, from);
  const replay = [inbox().length, readPassedIn(home).items.filter((x) => x.told).length];
  await Passed.tookFrom(home, O, here(), from); const back = readPassedIn(home).items.map((x) => x.id[0]).join("");
  await Passed.tookFrom(home, O, { ...here(n("6")), got: [got(n("6"), change("c-1", "Hello."))] }, from); const with6 = inbox().length;
  await Passed.tookFrom(home, O, { ...here(n("1"), n("6")), got: [got(n("1"), change("c-1", "Once more."), "another text")] }, from); const anew = inbox().length;
  const over = Passed.endedOf(home, []), after = [inbox().length, readPassedIn(home).items.map((x) => x.id[0]).sort().join(""), readPassedIn(home).items.filter((x) => x.item || x.to || x.answer).length];
  check(same16(replay, [0, 2]) && back === "123" && with6 === 1 && anew === 2 && over === true && same16(after, [0, "1236", 0]), "au16 one handed over again after its answer is not shown, and the same passed on anew is, one the leader took back leaves, and so does everything once the permission is over", [replay, back, with6, anew, over, after]);
  await Passed.tookFrom(home, O, { ...here(n("7")), got: [got(n("7"), flag("c-1"))] }, from);
  const left = flagKeep(home, { card: "c-1", f: [flagDigest(n("7"))] }, { by: "Marta Quill" }), young = (await Passed.dueTo(home, O, RT, Date.now() + 30000)).answers.length, old = (await Passed.dueTo(home, O, RT, Date.now() + 61000)).answers.length;
  check(left.settled === 1 && young === 0 && old === 1 && readPassedIn(home).items.find((x) => x.id === n("7")).said === "no" && !flagsAnswered(home, {}).length, "au16 a flag left as it is is answered once its Undo has passed, and the author's own next revision says nothing of it", [left, young, old, flagsAnswered(home, {})]);
  const yes = Pass.sealAnswer("yes", Pass.replyBox(key1, n("1")).public, RT, O, n("1"), "s"), no = Pass.sealAnswer("no", Pass.replyBox(key1, n("1")).public, RT, O, n("1"), "s");
  check(yes.length === no.length && Pass.openAnswer(yes, key1, RT, O, n("1"), "s") === "yes" && Pass.openAnswer(no, key1, RT, O, n("1"), "s") === "no" && [[key1, n("2"), "s"], [key1, n("1"), "t"], ["f".repeat(64), n("1"), "s"]].every(([k, i, s]) => Pass.openAnswer(yes, k, RT, O, i, s) === ""),
    "au16 a yes and a no are of one length, and either opens for that leader's key, item and text alone", [yes.length, no.length]);
  await Passed.tookFrom(home, O, { ...here(n("7"), n("8"), n("9")), got: [got(n("8"), change("c-2", "Good evening.")), got(n("9"), change("c-1", "Thanks."))] }, from);
  /* The author has since removed the second reply, so the change to it is shown as a reply to bring back. */
  const answer = (id, key, d) => Studio.decideProposal(home, path.join(home, "inbox", "passed-" + id + ".ec"), { [key]: d }, "Iga Northfield", "", {});
  await answer(n("8"), "card+:c-2", "reject"); await answer(n("9"), "card:c-1:body.en", "accept");
  const owes = async (ms) => (await Passed.dueTo(home, O, RT, Date.now() + ms)).answers.map((a) => a.id[0]).filter((c) => c !== "7").sort().join(""), early = await owes(30000), later = await owes(61000), what = readPassedIn(home).items.filter((x) => /^[89]/.test(x.id)).map((x) => x.id[0] + x.said).sort().join();
  check(early === "" && later === "89" && what === "8no,9yes", "au16 a change the author decides is answered once its Undo has passed, and not before", [early, later, what]);
  const day = 24 * 3600 * 1000, shown = (days) => { const s = stateOf({ items: [{ id: n("a"), sent: true, said: "no", at: 1, saidAt: Date.now() - days * day }], list: [] }, n("a")); return s.state + (s.old ? " old" : ""); };
  check(shown(6) === "no" && shown(8) === "no old", "au16 an answer is shown to the leader for seven days", [shown(6), shown(8)]);
  const reply = { scope: "card", op: "add", id: "c-9", to: { id: "c-9", shelf: "s-new", body: { en: "x" } } }, tag = (i) => ({ scope: "tag", op: "add", id: i, to: { id: i } }), brought = Passed.withBrought([reply], [tag("s-other"), reply, tag("s-new")]).map((x) => x.id).join();
  check(brought === "s-new,c-9", "au16 a new reply goes with the new category it stands in, and with no other", brought);
  /* What the leader's other computer passed on, once answered, is this one's too: `rows` as the team's file names them. */
  const there = path.join(lab, "leader"), who = "k-" + "d".repeat(16), at = (list) => { fs.mkdirSync(there, { recursive: true }); fs.writeFileSync(path.join(there, "passed.json"), JSON.stringify({ kind: "etiuda-studio-passed", schema: 1, items: [], list })); };
  at([{ id: n("a"), at: 1, until: 9, said: "yes" }, { id: n("b"), at: 1, until: 9, said: "no" }, { id: n("c"), at: 1, until: 9 }]);
  Passed.adopted(there, CAT, [{ catalog: CAT, n: Said.nameOf(key1, who, "card:c-1:body.en", "fp"), p: n("a") }, { catalog: CAT, f: "2".repeat(64), o: "passed", p: n("b") }, { catalog: CAT, f: "3".repeat(64), o: "passed", p: n("c") }], key1, { changes: [[who, "card:c-1:body.en", "fp"], [who, "card:c-2:body.en", "fp"]] });
  at0(there); const mine = Said.answeredElsewhere(there), stands = [mine.passed(who, "card:c-1:body.en", "fp"), mine.passed(who, "card:c-2:body.en", "fp"), mine.flag("2".repeat(64))].map((x) => (x ? x.state : ""));
  check(same16(stands, ["yes", "", "no"]), "au16 an answer to what the leader's other computer passed on stands on this one after the server has let it go", stands);
  const many = Array.from({ length: 5 }, (_, i) => ({ id: String(i), ct: "x".repeat(80 * 1024) }));
  check(Passed.cut(many).map((l) => l.length).join() === "2,2,1", "au16 what is passed on goes in as many calls as its bytes need", Passed.cut(many).map((l) => l.length));
  fs.rmSync(lab, { recursive: true, force: true });
}

/* ---- each passed-on item by itself ---- */
{
  const lab = fs.mkdtempSync(path.join(os.tmpdir(), "authored-own-")), F = await Engine.format(), home = path.join(lab, "Harbour lamps"), O = offer.offer, box = "a".repeat(64), n = (c) => c.repeat(32), HOUR = 3600 * 1000;
  const from = { team: TEAM, label: "Harbour team", leader: "Iga Northfield" }, also = { team: "t-" + "9".repeat(16), label: "Pier team", leader: "Ola Marsh" };
  const card = (id, en) => ({ id, shelf: "s1", title: { en: "Title " + id }, body: { en }, bodyShape: "plain" }), WAS = [card("c-1", "Thank you."), card("c-2", "Good day."), card("c-3", "Goodbye.")];
  const body = (cards) => { const d = { format: F.FORMAT, kind: F.KIND, id: CAT, rev: 1, date: "2026-12-21", langs: [{ code: "en", label: "English" }], commentLang: "en", tags: [{ id: "s1", kind: "shelf", label: { en: "Opening" } }], cards, minEngine: "1.0.0" }; d.hash = F.contentHash(d); return d; };
  const rev1 = body(WAS), base = { rev: 1, sha: Pass.sumOf(rev1, F) };
  const lay = () => { fs.rmSync(home, { recursive: true, force: true }); fs.mkdirSync(path.join(home, "archive", rev1.date), { recursive: true }); fs.writeFileSync(path.join(home, "archive", rev1.date, "catalog.ec"), JSON.stringify(rev1)); fs.writeFileSync(path.join(home, "draft.json"), JSON.stringify(rev1)); fs.writeFileSync(path.join(home, "project.json"), JSON.stringify({ id: CAT, draft: "draft.json", rev: 1, edition: rev1.date, langs: rev1.langs })); };
  const changes = (...of) => Object.assign(Pass.changesItem(CAT, of.map(([id, to]) => ({ scope: "card", op: "change", id, path: "body.en", to })), base), { to: box });
  const fileAt = (id) => path.join(home, "inbox", "passed-" + id + ".ec"), took = (id, item, sha, who, offerId) => Passed.tookFrom(home, offerId || O, { here: [id], told: [], got: [{ id, sha: sha || Passed.sumOfText(id), item }] }, who || from);
  const waits = async (id) => { const p = (await Studio.listProposals(home, {})).proposals.find((x) => path.basename(x.file) === path.basename(fileAt(id))); return p ? p.pending : 0; };
  const decide = (id, answers) => Studio.decideProposal(home, fileAt(id), answers, "Iga Northfield", "", {}), K = (id) => "card:" + id + ":body.en";
  const answers = async (offerId) => Object.fromEntries((await Passed.dueTo(home, offerId || O, RT, Date.now() + HOUR)).answers.map((a) => [a.id[0], a])), saidOf = (id) => (readPassedIn(home).items.find((x) => x.id === id) || {}).said || "";

  lay(); const T2 = rnd(16).toString("hex");
  await took(n("1"), changes(["c-1", "Hello."])); await decide(n("1"), { [K("c-1")]: "reject" });
  await took(n("2"), changes(["c-1", "Hello."]), null, also, T2);
  const other = await waits(n("2")); await answers(); await answers(T2);
  check(other === 1 && saidOf(n("1")) === "no" && saidOf(n("2")) === "", "au17 a change the author rejected waits again where another leader passes the same one on, and is answered to the first alone", [other, saidOf(n("1")), saidOf(n("2"))]);

  /* What the agent wrote over goes with it, so the author's Review holds the row as the leader's did. */
  const heldAs = async (more) => { lay(); const had = changes(["c-1", "Hello."]); await took(n("1"), Pass.itemRead(JSON.stringify(Object.assign(Pass.changesItem(CAT, [Object.assign({ scope: "card", op: "change", id: "c-1", path: "body.en", to: "Hello." }, more)], had.base), { to: had.to })), CAT));
    return (await Studio.openProposal(home, fileAt(n("1")))).changes.map((c) => c.why || "").join(); };
  const held17 = [await heldAs({ over: "Earlier words." }), await heldAs({ over: null }), await heldAs({})];
  check(same16(held17, ["older", "unknown", ""]), "au17 a change written over an earlier text is held at the author's too, one not known is said so, and any other is not", held17);

  lay(); await took(n("1"), changes(["c-1", "Hello."])); await decide(n("1"), { [K("c-1")]: "accept" });
  await took(n("1"), changes(["c-1", "Hello."]), "b".repeat(64));
  const asked = await waits(n("1")), first = (await answers())[1];
  await Passed.tookFrom(home, O, { here: [n("1")], told: [n("1")], got: [] }, from); await took(n("1"), changes(["c-1", "Hello."]), "9".repeat(64));
  const later1 = [await waits(n("1")), ((await answers())[1] || {}).sha === "9".repeat(64), saidOf(n("1"))];
  await took(n("1"), changes(["c-1", "Hello there."]), "c".repeat(64));
  const reworded = await waits(n("1")), none = (await answers())[1];
  check(asked === 0 && first && first.sha === "b".repeat(64) && same16(later1, [0, true, "yes"]) && saidOf(n("1")) === "" && reworded === 1 && !none, "au17 passed on again in the same words, what the author decided is the answer to that text too, with no second question, and other words are asked", [asked, first && first.sha, later1, reworded, none]);

  lay(); await took(n("1"), changes(["c-1", "Hello."])); await decide(n("1"), { [K("c-1")]: "accept" });
  const draft = JSON.parse(fs.readFileSync(path.join(home, "draft.json"), "utf8")); draft.cards[0].body.en = "Thank you."; fs.writeFileSync(path.join(home, "draft.json"), JSON.stringify(draft));
  const sent = (await answers())[1], waitsAgain = await waits(n("1")); await decide(n("1"), { [K("c-1")]: "accept" });
  check(!sent && waitsAgain === 1 && !!(await answers())[1] && saidOf(n("1")) === "yes", "au17 no yes is sent for a change the draft no longer holds: it waits again, and is answered once it does", [sent, waitsAgain, saidOf(n("1"))]);

  lay(); await took(n("1"), changes(["c-1", "Hello."], ["c-2", "Good evening."])); await decide(n("1"), { [K("c-1")]: "accept", [K("c-2")]: "reject" });
  const part = (await answers())[1], lens = ["yes", "no", "part"].map((w) => Pass.sealAnswer(w, Pass.replyBox(key1, n("1")).public, RT, O, n("1"), "s")), opened = lens.map((x) => Pass.openAnswer(x, key1, RT, O, n("1"), "s"));
  check(!!part && saidOf(n("1")) === "part" && same16(opened, ["yes", "no", "part"]) && new Set(lens.map((x) => x.length)).size === 1, "au17 one accepted and one rejected is said to be accepted in part, in a sealed answer of the same length", [saidOf(n("1")), opened, lens.map((x) => x.length)]);

  /* Both accepted, and one of them undone on the list of changes: that one alone is asked again, and the other counts on. */
  const oneBack = {};
  for (const [then, want] of [["reject", "part"], ["accept", "yes"]]) {
    lay(); await took(n("1"), changes(["c-1", "Hello."], ["c-2", "Good evening."])); await decide(n("1"), { [K("c-1")]: "accept", [K("c-2")]: "accept" });
    const at = path.join(home, "draft.json"), d = JSON.parse(fs.readFileSync(at, "utf8")); d.cards[0].body.en = "Thank you."; fs.writeFileSync(at, JSON.stringify(d));
    const early = !!(await answers())[1], asks = (await Studio.openProposal(home, fileAt(n("1")), {})).changes.filter((c) => !c.decided).map((c) => c.key).join();
    await decide(n("1"), { [K("c-1")]: then }); await answers(); oneBack[then] = !early && asks === K("c-1") && saidOf(n("1")) === want ? "" : [early, asks, saidOf(n("1"))];
  }
  check(Object.values(oneBack).every((x) => x === ""), "au18 of two rows accepted, one undone is asked again by itself, and the one that stands still counts", oneBack);

  /* Half decided, then taken back and passed on again in the same words. */
  const halves = {};
  for (const [first, then, want] of [["accept", "reject", "part"], ["reject", "accept", "part"], ["accept", "accept", "yes"], ["reject", "reject", "no"]]) {
    lay(); const two = changes(["c-1", "Hello."], ["c-2", "Good evening."]); await took(n("1"), two); await decide(n("1"), { [K("c-1")]: first });
    await Passed.tookFrom(home, O, { here: [], told: [], got: [] }, from); await took(n("1"), two, "6".repeat(64));
    const asks = (await Studio.openProposal(home, fileAt(n("1")), {})).changes.filter((c) => !c.decided).map((c) => c.key).join(), early = !!(await answers())[1];
    if (fs.existsSync(fileAt(n("1")))) await decide(n("1"), { [K("c-2")]: then });
    await answers(); halves[first + " " + then] = asks === K("c-2") && !early && saidOf(n("1")) === want ? "" : [asks, early, saidOf(n("1"))];
  }
  check(Object.values(halves).every((x) => x === ""), "au18 half decided and passed on again, only the rows left over are asked, nothing is answered before they are, and the rows decided first count", halves);

  /* Both decided, the first undone: its row is open again, whether the text goes before or after that Undo. */
  const reopen = [];
  for (const goneFirst of [false, true]) {
    lay(); const two = changes(["c-1", "Hello."], ["c-2", "Good evening."]), gone = () => Passed.tookFrom(home, O, { here: [], told: [], got: [] }, from); await took(n("1"), two);
    const first = await decide(n("1"), { [K("c-1")]: "reject" }); await decide(n("1"), { [K("c-2")]: "reject" });
    if (goneFirst) await gone(); await Studio.undoAnswer(home, first.answer, {}); if (!goneFirst) await gone();
    await took(n("1"), two, "5".repeat(64)); reopen.push([await waits(n("1")), !!(await answers())[1]]);
  }
  check(same16(reopen, [[1, false], [1, false]]), "au18 a row whose answer was undone is asked again when the text is passed on again", reopen);

  const edit = (f) => { const at = path.join(home, "draft.json"), d = JSON.parse(fs.readFileSync(at, "utf8")); f(d); fs.writeFileSync(at, JSON.stringify(d)); }, own = {};
  const kinds = { "a reply's text": [changes(["c-1", "Hello."]), (d, v) => { d.cards[0].body.en = v; }, "Thank you."], "a category's name": [Object.assign(Pass.changesItem(CAT, [{ scope: "tag", op: "change", id: "s1", path: "label.en", to: "Hello." }], base), { to: box }), (d, v) => { d.tags[0].label.en = v; }, "Opening"],
    "the quick facts": [Object.assign(Pass.changesItem(CAT, [{ scope: "header", op: "change", id: null, path: "facts", to: "Hello." }], base), { to: box }), (d, v) => { if (v === undefined) delete d.facts; else d.facts = v; }, undefined] };
  for (const [what, [item, set, was]] of Object.entries(kinds)) for (const back of [false, true]) {
    lay(); await took(n("1"), item); const keys = (await Studio.openProposal(home, fileAt(n("1")), {})).changes.map((c) => c.key);
    await decide(n("1"), Object.fromEntries(keys.map((k) => [k, "accept"]))); edit((d) => set(d, back ? was : "Hello, and welcome.")); await answers();
    own[what + (back ? " put back" : " improved")] = back ? saidOf(n("1")) === "" && (await waits(n("1"))) === 1 : saidOf(n("1")) === "yes" && (await waits(n("1"))) === 0;
  }
  check(Object.values(own).every(Boolean), "au18 accepted and then improved by the author the answer is yes, and only a draft back at what stood before is asked again", own);

  lay(); edit((d) => { d.tags = [{ id: "s2", kind: "shelf", label: { en: "Other" } }]; d.cards.forEach((c) => { c.shelf = "s2"; }); });
  await took(n("1"), kinds["a category's name"][0]); await decide(n("1"), { "tag+:s1": "accept" }); await answers();
  check(saidOf(n("1")) === "yes" && (await waits(n("1"))) === 0, "au18 a change to a category the author had removed, accepted, is answered without a publish", [saidOf(n("1")), await waits(n("1"))]);
  lay(); edit((d) => { d.tags = [{ id: "s2", kind: "shelf", label: { en: "Other" } }]; d.cards.forEach((c) => { c.shelf = "s2"; }); });
  await took(n("1"), kinds["a category's name"][0]); await decide(n("1"), { "tag+:s1": "accept" });
  const next = path.join(home, "archive", rev1.date + "-2"); fs.mkdirSync(next); fs.copyFileSync(path.join(home, "draft.json"), path.join(next, "catalog.ec")); edit((d) => { d.tags = d.tags.filter((t) => t.id !== "s1"); }); await answers();
  check(saidOf(n("1")) === "yes" && (await waits(n("1"))) === 0, "au18 a category accepted, published and then removed again by the author is answered yes", [saidOf(n("1")), await waits(n("1"))]);

  lay(); await took(n("1"), changes(["c-1", "Hello."])); await Passed.tookFrom(home, O, { here: [], told: [], got: [] }, from);
  const left = [fs.existsSync(fileAt(n("1"))), readPassedIn(home).items.map((x) => [x.gone === true, !!x.item])];
  await took(n("1"), changes(["c-1", "Hello."])); const shown = await waits(n("1")); await took(n("1"), changes(["c-1", "Hello."]), "d".repeat(64));
  check(same16(left, [false, [[true, false]]]) && shown === 0 && (await waits(n("1"))) === 1, "au17 the server showing again a text the leader took back is not believed, and the leader passing it on again is", [left, shown]);

  lay(); await took(n("1"), changes(["c-1", "Hello."])); const did = await decide(n("1"), { [K("c-1")]: "accept" });
  await Passed.tookFrom(home, O, { here: [], told: [], got: [] }, from); const undone = await Studio.undoAnswer(home, did.answer, {});
  check(undone.undone === true && undone.withdrawn === true && !fs.existsSync(fileAt(n("1"))) && JSON.parse(fs.readFileSync(path.join(home, "draft.json"), "utf8")).cards[0].body.en === "Thank you.", "au17 an answer undone after the leader took the text back restores the draft, leaves nothing waiting and says so", undone);

  lay(); const deep = JSON.stringify({ ...changes(["c-1", "x"]), changes: [{ scope: "card", op: "add", id: "c-9", to: { id: "c-9", shelf: "s1", title: { en: "x" }, body: { en: "x" }, steps: 0 } }] }).replace('"steps":0', '"steps":' + "[".repeat(20000) + "]".repeat(20000));
  const read = [deep, JSON.stringify({ ...changes(["c-1", "x".repeat(Pass.ITEM_MAX)]) }), JSON.stringify(changes(["c-1", "[[[ {{{ \\\" ".repeat(40)]))].map((t) => { try { return !!Pass.itemRead(t, CAT); } catch (e) { return String(e); } });
  const bad = Object.assign(changes(["c-1", "x"]), { changes: 5 });
  await Passed.tookFrom(home, O, { here: [n("1"), n("2")], told: [], got: [{ id: n("1"), sha: "e".repeat(64), item: bad }, { id: n("2"), sha: "f".repeat(64), item: changes(["c-1", "Hello."]) }] }, from);
  check(same16(read, [false, false, true]) && (await waits(n("2"))) === 1, "au17 a text nested past any reply or over its size is refused before it is copied, brackets in words are not nesting, and one bad text stops none of the others", read);

  lay(); fs.writeFileSync(path.join(home, "passed-in.json"), '{"items": ['); const damaged = await Studio.listProposals(home, {}); fs.rmSync(path.join(home, "passed-in.json"));
  check(same16(damaged.passedUnread, ["passed-in.json"]) && (await Studio.listProposals(home, {})).passedUnread === undefined, "au17 a record of what was passed on that does not read is named to Review, and one that is not there is not", damaged.passedUnread);

  const homes = ["bad", "sound"].map((x) => ({ catalog: x, home: path.join(lab, x) })), told = [], got = { id: n("4"), offer: O, sha: "s", sent: true, at: 1, until: 9 };
  homes.forEach((h) => { fs.mkdirSync(h.home, { recursive: true }); fs.writeFileSync(path.join(h.home, "passed.json"), h.catalog === "bad" ? '{"items": [' : JSON.stringify({ kind: "etiuda-studio-passed", schema: 1, items: [got], list: [] })); });
  const each = Passed.heardEach(homes, [{ id: n("4"), offer: O, sha: "s", at: 1, until: 9, said: "yes" }], [{ id: O, catalog: "sound" }], Date.now(), (h) => told.push(h.catalog));
  check(each === true && same16(told, ["bad"]) && JSON.parse(fs.readFileSync(path.join(homes[1].home, "passed.json"), "utf8")).items[0].said === "yes" && fs.readFileSync(path.join(homes[0].home, "passed.json"), "utf8") === '{"items": [', "au17 a leader's record that does not read is left as it is and told, and the catalog after it hears its answer", [each, told]);

  const bare = Pass.flagItem(CAT, { card: "c-1", lang: "en", seen: "e".repeat(64), note: "Wrong" });
  check(!!bare && !("base" in bare) && !!Pass.itemRead(JSON.stringify(bare), CAT) && Pass.itemRead(JSON.stringify({ ...changes(["c-1", "x"]), base: undefined }), CAT) === null, "au17 a flag names no revision and is read without one, a change is not", bare);
  check(Passed.cut(Array.from({ length: 120 }, (_, i) => ({ id: String(i), ct: "x" }))).map((l) => l.length).join() === "50,50,20", "au17 what is passed on goes in as many calls as its number needs too");

  /* The leader's list: an answer kept past its permission, or given under the key before this one. */
  const C = Engine.relayRules().core, lead = open(), later = open(), writer = open(), stranger = open(), sign = (k, b) => crypto.sign(null, b, k.privateKey).toString("hex"), id = n("a"), sha = "s".repeat(64);
  const rowBy = (l, a, keyOf) => { const said = Pass.sealAnswer("no", Pass.replyBox(keyOf, id).public, RT, O, id, sha); return { id, offer: O, sha, at: 1, until: 9, by: sign(l, C.passedItemBytes(RT, O, id, sha)), said, sig: sign(a, C.passedAnswerBytes(RT, O, id, sha, said)) }; };
  const kept = new Map([[id, { offer: O, lead: lead.public, author: writer.public, seed: Pass.replySeed(key1, id), catalog: CAT }]]), say = (row, authors, pub, know) => Passed.listOf([row], authors, RT, pub, () => key2, know).map((x) => x.said || (x.unread ? "unread" : "")).join();
  const stands = [{ id: O, public: writer.public, catalog: CAT }], heardAs = { over: say(rowBy(lead, writer, key1), [], lead.public, kept), "a new key": say(rowBy(lead, writer, key1), stands, later.public, kept), "keys nobody here knew": say(rowBy(stranger, stranger, key1), [], lead.public, kept), "no record": say(rowBy(lead, writer, key1), [], lead.public, new Map()), "a stranger's answer": say(rowBy(lead, stranger, key1), [], lead.public, kept) };
  check(same16(Object.values(heardAs), ["no", "no", "", "", "unread"]), "au17 an answer is heard after its permission is over and after the leader's key is replaced, held to the keys this computer kept and never to the server's", heardAs);
  const there = path.join(lab, "leader"), day = 24 * HOUR, NOW = Date.now(), backOf = (more) => { fs.mkdirSync(there, { recursive: true }); fs.writeFileSync(path.join(there, "passed.json"), JSON.stringify({ kind: "etiuda-studio-passed", schema: 1, items: [Object.assign({ id, offer: O, sha, sent: true, at: NOW - 40 * day, seen: NOW - day, until: NOW - 1 }, more)], list: [] })); Passed.heard(there, [], O, NOW); return JSON.parse(fs.readFileSync(path.join(there, "passed.json"), "utf8")).items[0].back; };
  check(same16([backOf({}), backOf({ seen: NOW - 40 * day }), backOf({ unread: true })], [true, "late", "late"]), "au17 what left the server says nobody answered it only where an answer would still have been there to read", [backOf({}), backOf({ seen: NOW - 40 * day }), backOf({ unread: true })]);
  /* The leader's records on two computers, and the server handing back an answer to a text that is no more. */
  const L = [path.join(lab, "one"), path.join(lab, "two")], by = { rt: RT, id: O, lead: lead.public, author: { box: rawPub(crypto.generateKeyPairSync("x25519").publicKey), public: writer.public } }, it = [{ id, item: Pass.flagItem(CAT, { card: "c-1", lang: "en", seen: "e".repeat(64), note: "Wrong" }), card: "c-1", f: ["2".repeat(64)] }];
  const press = (h) => { fs.mkdirSync(h, { recursive: true }); return Passed.prepared(h, it, by, key1, Date.now()).send[0].sha; }, rowIs = (sha, said) => [{ id, offer: O, sha, at: 1, until: Date.now() + 30 * day, ...(said ? { said } : {}) }], state = (h) => { const s = JSON.parse(fs.readFileSync(path.join(h, "passed.json"), "utf8")); return (stateOf({ items: s.items, list: s.list || [] }, id) || {}).state || ""; };
  const sha1 = press(L[0]); Passed.heard(L[0], rowIs(sha1), O, Date.now()); press(L[1]); Passed.heard(L[1], rowIs(sha1), O, Date.now()); const beside = state(L[1]); Passed.heard(L[1], rowIs(sha1, "yes"), O, Date.now());
  check(beside === "with" && state(L[1]) === "yes", "au18 a press on the second computer for a row the first passed on takes the first one's text, and hears its answer", [beside, state(L[1])]);
  Passed.takenBack(L[0], [id]); const sha2 = press(L[0]); Passed.heard(L[0], rowIs(sha2), O, Date.now()); Passed.heard(L[0], rowIs(sha1, "no"), O, Date.now()); const old1 = state(L[0]); Passed.heard(L[0], rowIs(sha2, "yes"), O, Date.now());
  check(sha1 !== sha2 && old1 === "with" && state(L[0]) === "yes", "au18 a genuine answer to the text that was taken back says nothing of the same words passed on again, and the one to that text does", [old1, state(L[0])]);
  /* The first one's sending landed and its answer was lost; the second took it back, and the first presses again. */
  const M = ["three", "four", "five"].map((x) => path.join(lab, x)), lost1 = press(M[0]); press(M[1]); Passed.heard(M[1], rowIs(lost1), O, Date.now()); Passed.takenBack(M[1], [id]);
  const lost2 = press(M[0]); for (const h of M.slice(0, 2)) { Passed.heard(h, rowIs(lost2), O, Date.now()); Passed.heard(h, rowIs(lost2, "yes"), O, Date.now()); }
  check(lost1 !== lost2 && same16(M.slice(0, 2).map(state), ["yes", "yes"]), "au18 a press whose sending was never heard of goes again as a new text, so the computer that took the first one back hears its answer", [lost1 === lost2, ...M.slice(0, 2).map(state)]);
  press(M[2]); for (const [x, y] of [["a"], ["b"], ["a", "no"]]) Passed.heard(M[2], rowIs(x.repeat(64), y), O, Date.now());
  check(state(M[2]) === "with", "au18 a text replaced by another of this leader's while this computer looked on is answered no more", state(M[2]));
  Passed.heard(there, [], "", Date.now()); const ends = () => { fs.writeFileSync(path.join(there, "passed.json"), JSON.stringify({ kind: "etiuda-studio-passed", schema: 1, items: [{ id, offer: O, sha, sent: true, at: Date.now(), seen: Date.now(), until: Date.now() + day }], list: [] })); Passed.heard(there, [], "", Date.now()); return JSON.parse(fs.readFileSync(path.join(there, "passed.json"), "utf8")).items[0].back; };
  check(ends() === "late", "au18 what came back with its permission does not say that no answer was given", ends());
  /* The catalog removed while its server was still asked. */
  const away = path.join(lab, "Removed meanwhile");
  const wrote = [await Passed.tookFrom(away, O, { here: [n("1"), n("2")], told: [], got: [{ id: n("1"), sha: "1".repeat(64), item: changes(["c-1", "Hello."]) }, { id: n("2"), sha: "2".repeat(64), item: Object.assign(Pass.flagItem(CAT, { card: "c-1", lang: "en", seen: "e".repeat(64), note: "" }), { to: box }) }] }, from), fs.existsSync(away)];
  check(same16(wrote, [false, false]), "au19 a server's answer that comes after the catalog was removed makes its folder again by nothing", wrote);

  /* THE LOOK AND AN ENDING, as the shell runs them, each server and the thread standing in. */
  const text = fs.readFileSync(new URL("../shell/main.js", import.meta.url), "utf8"), wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const body2 = text.slice(text.indexOf("let passedBusy = null;"), text.indexOf("/* An offer said to be over at the licence service")).replace('await import("../src/relay-known.mjs")', "{ relayKnown: () => true }");
  const dueOf = (o) => (o.only || ["A", "B", "C"]).map((x) => ({ dir: "d", offer: x, known: [], answers: o.last ? ["last " + x] : [] }));
  const shell = (slow, due = dueOf) => {
    const log = [], at = new Map(), env = { process, relayClosed: false, offersFresh: true, offersNow: { made: ["A", "B", "C"].map((x) => ({ offer: x, url: "u", team: x })) }, holdBlocks: () => false, projectsRoot: () => "", listOpts: () => ({}), keyFileNow: async () => "", relaySecret: async () => "", leadSeatNow: () => null, wire: {}, offersTell: () => {},
      relayLib: async () => ({ leadOpened: () => ({ open: {}, box: {} }) }), thread: { call: async (verb, root, of, o) => { if (verb === "passedKept") { await wait(30); log.push("back " + of.join()); } return verb === "passedDue" ? due(o || {}) : false; } },
      authoredLib: async () => ({ passedLook: async (o) => { at.set(o.offer, (at.get(o.offer) || 0) + 1); if (at.get(o.offer) > 1) log.push("two at once at " + o.offer); await wait(slow(o.offer)); at.set(o.offer, at.get(o.offer) - 1); log.push(o.offer + (o.answers.length ? " " + o.answers.join() : "")); return { ok: true }; } }) };
    return Object.assign(new Function(...Object.keys(env), body2 + "; return { passedGo, passedEnds };")(...Object.values(env)), { log });
  };
  const two = shell(() => 60), looks = two.passedGo(); await wait(20);
  await Promise.all(["B", "C"].map((x) => two.passedEnds([x], async () => { two.log.push("over " + x); }))); await looks;
  check(["B", "C"].every((x) => two.log.includes(x + " last " + x) && two.log.indexOf(x + " last " + x) < two.log.indexOf("over " + x) && !two.log.includes(x)) && !two.log.some((l) => /two at once/.test(l)), "au19 two offers ended while a look runs each send their last answers first, and the look leaves both to them", two.log);
  const same1 = shell(() => 60), look1 = same1.passedGo(); await wait(20); await same1.passedEnds(["A"], async () => { same1.log.push("over A"); }); await look1;
  check(same1.log.filter((l) => /A$/.test(l) && l !== "over A").join() === "A,A last A" && same1.log.indexOf("A last A") < same1.log.indexOf("over A"), "au19 an offer ended while the look is asking about it waits for that, and is never asked twice at once", same1.log);
  const silent = shell((x) => (x === "A" ? 20000 : 60)), t0 = Date.now(); silent.passedGo(); await wait(20);
  await silent.passedEnds(["B"], async () => { silent.log.push("over B"); }); const spent = Date.now() - t0;
  check(same16(silent.log, ["B last B", "over B"]) && spent < 3000, "au19 another team's silent server holds up no ending", [silent.log, spent]);
  const fails = shell(() => 10), why = await fails.passedEnds(["B"], async () => { throw new Error("no network"); }).then(() => "", (e) => e.message);
  check(why === "no network" && same16(fails.log, ["B last B", "back B"]), "au19 an ending that fails says so, and what was readied for it is put back", [why, fails.log]);

  /* A look begun while an ending is tried, slow at another server: by the time it comes to that offer, its early answer is no answer any more. */
  let early = false, tell = null; const stale = shell((x) => (x === "A" ? 250 : 20), (o) => { if (o.last) early = true; return dueOf(Object.assign({}, o, { last: false })).map((x) => (x.offer === "B" && early ? Object.assign(x, { answers: ["early"] }) : x)); });
  const tried = stale.passedEnds(["B"], () => new Promise((r, no) => { tell = () => no(new Error("no network")); })).catch(() => {}); await wait(100);
  const look2 = stale.passedGo(); await wait(20); early = false; tell(); await tried; await look2;
  check(stale.log.includes("back B") && same16(stale.log.slice(stale.log.indexOf("back B") + 1).filter((l) => l.startsWith("B")), ["B"]), "au19 a look sends what is decided when it comes to an offer, never what was readied for an ending that failed", stale.log);

  /* Two items that go in two calls: the server's list after the first has only that one. */
  const both = path.join(lab, "two calls"), pair = [it[0], { id: n("8"), item: Pass.flagItem(CAT, { card: "c-2", lang: "en", seen: "e".repeat(64), note: "Wrong" }), card: "c-2", f: ["3".repeat(64)] }]; fs.mkdirSync(both);
  const goes = Passed.prepared(both, pair, by, key1, Date.now()).send, rowOf = (x) => ({ id: x.id, offer: O, sha: x.sha, at: 1, until: Date.now() + 30 * day });
  Passed.heard(both, [rowOf(goes[0])], O, Date.now()); const half = [Passed.sentAll(both, [goes[0].id]), Passed.unheardAny(both, [goes[0].id]), Passed.unheardAny(both, [goes[1].id])];
  Passed.heard(both, goes.map(rowOf), O, Date.now());
  check(same16(half, [true, false, true]) && Passed.sentAll(both, pair.map((x) => x.id)) && !Passed.unheardAny(both, pair.map((x) => x.id)), "au19 what goes in two calls has all gone once the server lists both", [half, Passed.sentAll(both, pair.map((x) => x.id))]);

  fs.rmSync(lab, { recursive: true, force: true });
}

{
  const lab = fs.mkdtempSync(path.join(os.tmpdir(), "etiuda-authored-apart-")), at = path.join(lab, "team"), copy = "Harbour (conflicted copy 2026-12-01).ec", put = (n, rev) => { const text = JSON.stringify({ id: CAT, rev }); fs.writeFileSync(path.join(at, n), text); return text; };
  fs.mkdirSync(at);
  put("Harbour.ec", 2);
  const text = put(copy, 3), stop = { sha: crypto.createHash("sha256").update(text).digest("hex"), why: "kept-apart" };
  fs.writeFileSync(at + ".json", JSON.stringify({ kind: "etiuda-relay-channel", v: 1, refused: { [Engine.relayRules().channel.pathKey(copy)]: stop } }));
  const found = A.standing(at, CAT, {}, true), alone = (fs.renameSync(path.join(at, "Harbour.ec"), path.join(lab, "aside")), A.standing(at, CAT, {}, true));
  check(!!found && found.name === "Harbour.ec" && alone === null, "au20 a copy the channel keeps apart is never the catalog that stands, so a stop writes over the team's own file", [found && found.name, alone && alone.name]);
  fs.rmSync(lab, { recursive: true, force: true });
}

console.log("\n  RESULT: " + (failed ? "FAIL " + failed + " of " : "PASS of ") + asserted);
process.exit(Math.min(failed, 63));
