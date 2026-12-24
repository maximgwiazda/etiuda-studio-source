/* DESKS ASKING TO JOIN A TEAM, ON THE LEAD'S SIDE. Board 834, step 12, slice 5.
 *
 *     import { listJoins, admitWaiting, closeRequest } from "./src/join.mjs";
 *
 * NO CODE IS TYPED HERE (board 1017). On the relay a request at the standing door is let in where its certificate names a person
 * this team knows: admitWaiting, the watch's admission. A team is joined over the relay alone.
 *
 * THE OLD REQUEST OF A MEMBER SINCE REMOVED IS NOT AN ASK (board 885, S1). A desk admitted may leave its request
 * in the mirror until it next runs, and once it is off the roster that request would read as asking again. A removal marks
 * it in the file of openings, `removed: true` beside whatever its entry held, so the engine's joinOpening answers the desk
 * exactly as before and listJoins leaves that request out. A request the desk makes anew commits to a new nonce, which no
 * mark names, and is listed, opened and admitted as any request is.
 *
 * THE FILE OF OPENINGS IS THE LEAD'S, SIGNED (board 974, security 7). Every write signs the whole file with the lead's key over
 * the pinned shell's joinsSignedBytes, the bytes a desk's joinOpening checks, so a caller that writes one hands in the opened key
 * (`signer`, {privateKey, keyId}). A file that does not hold under the lead of the team held here says nothing: no refusal, no
 * removal, and none of its entries is carried into the next file signed.
 */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import * as Engine from "./engine.mjs";
import { admitAsked } from "./team.mjs";
import { shownName } from "./invite.mjs";
import { writeWhole, readSound, heldRead, renamePatiently } from "./whole-write.cjs";
import { parsePlain } from "./plain-json.mjs";
import { readWithin, TEAM_READ_MAX } from "./share-read.cjs";


/* A mirror file past the team-file cap counts as absent, and so does one that is damaged or will not parse. A held one throws: it is
   never passed over, nor written anew, as though it were not there. */
const parsed = (bytes) => { try { return parsePlain(bytes.toString("utf8").replace(/^\uFEFF/, "")); } catch { return null; } };
function mirrorRead(file) {
  const bytes = readSound(file, null, false, () => readWithin(file, TEAM_READ_MAX));
  return bytes ? parsed(bytes) : null;
}
const requestPath = (folder, id) => path.join(path.resolve(String(folder || ".")), "desks", id, "join.json");
/* A request as a list reads it, asked once: one that does not read is passed over until the next look. */
function requestOf(folder, id) {
  try { return parsed(readWithin(requestPath(folder, id), TEAM_READ_MAX)); } catch { return null; }
}
function joinsPath(folder) {
  return path.join(path.resolve(String(folder || ".")), Engine.joinRules().JOINS_NAME);
}
const joinsRead = (folder) => mirrorRead(joinsPath(folder));
const SPKI_ED25519 = Buffer.from("302a300506032b6570032100", "hex");
/* The file of openings as read, where the lead of `team` signed it; null for any other file, unsigned or signed by anyone else. */
function joinsHeld(joins, team) {
  const J = Engine.joinRules(), sig = joins && joins.sig, pub = team && team.lead ? String(team.lead.public) : "";
  if (!joins || joins.kind !== J.JOINS_KIND || joins.team !== team.id || !Array.isArray(joins.open) || !sig || sig.alg !== "Ed25519"
    || !/^[0-9a-f]{128}$/.test(String(sig.value)) || !/^[0-9a-f]{64}$/.test(pub)) return null;
  try {
    const key = crypto.createPublicKey({ key: Buffer.concat([SPKI_ED25519, Buffer.from(pub, "hex")]), format: "der", type: "spki" });
    return crypto.verify(null, J.joinsSignedBytes(joins), key, Buffer.from(String(sig.value), "hex")) ? joins : null;
  } catch { return null; }
}
/* Signs and writes the whole file of openings for `team`, its entries `open`. A key that is not the team's lead writes nothing. */
function writeJoins(folder, team, open, signer) {
  const J = Engine.joinRules();
  if (!signer || !signer.privateKey) throw new Error("the file of openings is signed by the team leader, and no key was opened to sign it; nothing was written");
  const doc = { format: 1, kind: J.JOINS_KIND, team: team.id, lead: { keyId: team.lead.keyId, public: team.lead.public }, open: open,
                sig: { alg: "Ed25519", keyId: String(signer.keyId || "") } };
  doc.sig.value = crypto.sign(null, J.joinsSignedBytes(doc), signer.privateKey).toString("hex");
  if (!joinsHeld(doc, team)) throw new Error("the key opened is not the team leader of team " + team.id + "; the file of openings was not written");
  writeWhole(joinsPath(folder), JSON.stringify(doc, null, 1) + "\n");
}
/* Writes this desk's entry in the file of openings, every other desk's for the same team kept from `held`, what joinsHeld answered. */
function putOpening(folder, team, entry, signer, held) {
  writeJoins(folder, team, (held ? held.open.filter(e => e && e.desk !== entry.desk) : []).concat([entry]), signer);
}
/* Whether the file of openings, as joinsHeld answered it, marks this very request (desk and commitment) as a removed member's old one. */
function removedMark(held, id, commit) {
  return !!held && held.open.some(e => !!e && e.desk === id && e.commit === commit && e.removed === true);
}
/* A desk the roster holds a wrap for at the team's epoch, by its id, as the team file holds it and whatever its request names:
   it may write its own request again, naming any door it has read. A roster desk
   with no wrap at this epoch asks as any desk does, so a desk never wrapped is not stranded. */
function wrappedNow(team, id) {
  return (team.roster || []).some(e => e && e.desk && e.desk.id === id && e.wrap && typeof e.wrap === "object" && e.wrap.epoch === team.epoch);
}

/* Every genuine request to join `team` in the folder's desks/ that is still asking: [{id, doc}], by desk id. A desk the roster
   holds a wrap for at this epoch, a request refused here, and the old request of a member since removed, are left out. */
function asking(root, team) {
  const J = Engine.joinRules();
  let ids = [];
  try { ids = fs.readdirSync(path.join(root, "desks")).filter(n => /^k-[0-9a-f]{16}$/.test(n)).sort(); } catch { return []; }
  const out = [], held = team ? joinsHeld(joinsRead(root), team) : null;
  for (const id of ids) {
    const doc = requestOf(root, id);
    if (!doc || !team || doc.team !== team.id || !J.joinGenuine(doc, id) || wrappedNow(team, id)) continue;
    const said = J.joinOpening(held, team.id, id, doc.commit, [team.lead.public]);
    if ((said && said.refused) || removedMark(held, id, doc.commit)) continue;
    out.push({ id, doc });
  }
  return out;
}
/* Requests by the time each says it asked, then by desk id, a request with no readable time last. */
function firstAsked(a, b) {
  const at = r => (typeof r.doc.date === "string" && Number.isFinite(Date.parse(r.doc.date)) ? Date.parse(r.doc.date) : Infinity);
  return at(a) - at(b) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0); /* plant:spend-first-asked */
}
/* A request the relay carried by its session (`bound`, the desk's asked record) goes before one it did not, and only then the time
   the request states, then the desk id. */
function orderWaiting(a, b, bound) {
  const ab = bound(a.id) ? 0 : 1, bb = bound(b.id) ? 0 : 1;
  if (ab !== bb) return ab - bb;
  return firstAsked(a, b);
}
/* What a request says it is, as a label: "desk" where it says nothing, as older desks' requests did before board 885. */
const kindOf = (doc) => (typeof doc.desk.kind === "string" && doc.desk.kind ? doc.desk.kind : "desk");

/** Every genuine request to join `team` in the folder's desks/, newest first, each with where it stands: "asks" (not opened
 *  here), "opened" (waiting for the desk to answer), "ready" (the code can be typed), or "spent" (answered to an opening
 *  this Studio does not hold, so the desk asks again). A desk the roster wraps for at this epoch, a request refused
 *  here, and the old request of a member since removed, are left out. Each row also says what the desk says it is (`kind`). */
function listJoins(folder, team) {
  const root = path.resolve(String(folder || "."));
  /* While the file of openings is held nobody knows which requests it marks, so none is listed, and the listing stands. */
  let waiting = [];
  try { waiting = asking(root, team); } catch (e) { if (!heldRead(e)) throw e; }
  const out = waiting.map(({ id, doc }) => {
    /* THE NAME THE LEAD READS BEFORE LETTING A DESK IN (the read's R4) is the request's own text, so it is shown without the
       characters that turn or hide text, by the rule the desk's reader holds a lead's name to (src/invite.mjs shownName). */
    return { id: id, name: typeof doc.desk.name === "string" ? shownName(doc.desk.name) : "", key: doc.desk.key, asked: String(doc.date || ""),
             kind: kindOf(doc) };
  });
  return out.sort((a, b) => (a.asked < b.asked ? 1 : a.asked > b.asked ? -1 : 0));
}

/* WHICH KINDS AUTOMATIC JOINING LETS IN: desks. A request of any other kind waits for the lead. */
const AUTO_ADMIT_KINDS = ["desk"];
/* How long a request the door served may stay fetched and unfiled before the watch hands it back: a channel cycle files it in seconds. */
const DOOR_FILE_GRACE_MS = 10 * 60 * 1000;

/** The held team with the desks asking to join it that join with nobody pressing anything (board 885, S2), the watch's
 *  admission. A request is let in only where `known(id, doc)` says its desk carries a seat certificate naming a person this
 *  team already admitted (the person's own sign-in, board 980), and its kind is one AUTO_ADMIT_KINDS names ("kind" where it is
 *  not); otherwise it is left, and `refused` lists each request `known` refused, and each other request whose served door id
 *  this computer holds that the pass did not let in ({desk, door}). `skipped` says,
 *  per desk, why it waits; `doors` lists each desk let in at the standing door ({desk, door, box}). `askedDesks` names the desks
 *  whose request the door served, so one whose file never lands is judged too. Nothing is written. */
function admitWaiting(folder, team, teamKey, now, asked, canAdmit, known, askedDesks) {
  const root = path.resolve(String(folder || "."));
  let out = team;
  const admitted = [], skipped = [], doors = [], refused = [];
  const askedOf = (id) => (typeof asked === "function" ? asked(id) : (asked && typeof asked === "object" ? asked[id] : null));
  const bound = (id) => { const r = askedOf(id); return !!r && typeof r === "object" && typeof r.id === "string" && r.id !== ""; };
  for (const { id, doc } of asking(root, team).sort((a, b) => orderWaiting(a, b, bound))) {
    /* A request is asked of `known` before any `canAdmit` a caller gives (the watch gives none since Studio counts no places), so a
       refused door request is handed back to be dropped at once rather than waiting at every pass. */
    /* A request that carries an invitation's proof arrived by a token: it is not known whoever it names, so it waits for the lead. */
    const knownHere = typeof known === "function" && doc.invite === undefined && known(id, doc) === true; /* plant:id-token-none */
    const doorId = typeof doc.door === "string" && /^[0-9a-f]{32}$/.test(doc.door) ? doc.door : "";
    /* THE STANDING DOOR (board 980, A4): on the relay a request is let in only where its certificate names a
       person this team knows, and a request that came by the door and is refused so (a stranger, a removed person, a certificate
       that does not stand) is handed back to be dropped at the relay. With no `known` (no licence reference kept) it waits. */
    const doorRefused = !knownHere; /* plant:rs914-admit */
    if (doorRefused) { /* plant:a4-relay-known */
      /* The id the relay served for the request, where this computer fetched it, stands for the door whatever the desk's own file names
         or leaves out, so a request without one is handed back too; src/relay.mjs dropDoors drops by the served id alone. */
      const rec = askedOf(id), served = rec && typeof rec === "object" && /^[0-9a-f]{32}$/.test(String(rec.door)) ? String(rec.door) : "";
      let viaDoor = !!doorId;
      viaDoor = !!(doorId || served); /* plant:a4-served-door */
      if (viaDoor && typeof known === "function") refused.push({ desk: id, door: doorId || served });
      continue;
    }
    if (typeof canAdmit === "function") {
      const allow = canAdmit(id, doc);
      if (allow !== true) {
        skipped.push({ id: id, why: typeof allow === "string" ? allow : "limit" });
        continue;
      }
    }
    if (AUTO_ADMIT_KINDS.indexOf(kindOf(doc)) < 0) { skipped.push({ id: id, why: "kind" }); continue; }
    out = admitAsked(out, doc, id, teamKey, { door: "auto", asked: askedOf(id) });
    if (doorId) doors.push({ desk: id, door: doorId, box: String(doc.desk.box) });
    admitted.push(id);
  }
  /* EVERY REQUEST THE DOOR SERVED AND THIS PASS DID NOT LET IN is handed back to be dropped, whatever its file says: one naming
     another team, or a signature that fails, is as much a stranger's as one naming nothing, and its slot
     at the relay is held until it is dropped. A roster desk's, and a known person's left for the lead by its kind, stay; so does one
     whose file is not yet in the mirror, for DOOR_FILE_GRACE_MS from its fetch, and past that it is handed back as one that never opens. */
  if (typeof known === "function") {
    const handed = new Set(refused.map((r) => r.desk)), waits = new Set(skipped.filter((x) => x.why === "kind").map((x) => x.id));
    let ids = [];
    try { ids = fs.readdirSync(path.join(root, "desks")).filter((n) => /^k-[0-9a-f]{16}$/.test(n)); } catch { ids = []; }
    ids = Array.from(new Set(ids.concat([].concat(askedDesks || []).map(String).filter((n) => /^k-[0-9a-f]{16}$/.test(n))))).sort();
    const at = typeof now === "string" && Number.isFinite(Date.parse(now)) ? Date.parse(now) : Number.isFinite(now) ? now : Date.now();
    for (const id of ids) {
      if (handed.has(id) || admitted.indexOf(id) >= 0 || waits.has(id) || (out.roster || []).some((e) => e && e.desk && e.desk.id === id)) continue;
      const rec = askedOf(id), served = rec && typeof rec === "object" && /^[0-9a-f]{32}$/.test(String(rec.door)) ? String(rec.door) : "";
      /* The fetch keeps the served id before the channel writes the file, so a desk with no readable request yet waits out the grace. */
      let filed = true;
      filed = requestOf(root, id) !== null; /* plant:a4-served-filed */
      let stale = false;
      stale = !filed && !!served && !(Number.isSafeInteger(rec.at) && at - rec.at < DOOR_FILE_GRACE_MS); /* plant:a4-served-grace */
      if (served && (filed || stale)) refused.push({ desk: id, door: served }); /* plant:a4-served-all */
    }
  }
  return { team: out, admitted, skipped, doors, refused };
}

/** Marks the request to join that desk `id` still has in the mirror, if it has one for this team, as the old request of a
 *  member since removed, keeping whatever its entry in the file of openings held where the lead signed it, the file signed by
 *  `signer`, and forgets any opening held for it.
 *  Answers {at, prev, aside}, what unmarkRequest puts back: the file of openings, its text before (null where there was none) and
 *  where a damaged one was moved; or null where nothing was written. */
function closeRequest(folder, team, id, signer) {
  const J = Engine.joinRules(), doc = mirrorRead(requestPath(folder, String(id)));
  if (!doc || !team || doc.team !== team.id || !J.joinGenuine(doc, String(id))) return null;
  const at = joinsPath(folder);
  let aside = "", over = false;
  /* Read once, so what is put back is what was written over. */
  const bytes = readSound(at, null, (to) => { aside = to; }, () => {
    try { return readWithin(at, TEAM_READ_MAX); } catch (e) { if (e && e.code === "EFBIG") { over = true; return null; } throw e; }
  });
  if (over) return null;
  const held = joinsHeld(bytes ? parsed(bytes) : null, team);
  const same = held ? held.open.find(e => !!e && e.desk === doc.desk.id && e.commit === doc.commit) : null;
  putOpening(folder, team, Object.assign({}, same || { desk: doc.desk.id, commit: doc.commit }, { removed: true }), signer, held);
  return { at, prev: bytes ? bytes.toString("utf8") : null, aside };
}
/* Puts back what closeRequest wrote over. Only where there was no file is the one it wrote removed. */
function unmarkRequest(mark) {
  if (mark.prev !== null) { writeWhole(mark.at, mark.prev); return; }
  fs.rmSync(mark.at, { force: true });
  if (mark.aside) renamePatiently(mark.aside, mark.at);
}

/** The seat document a request to join carries inside it ({format: 2, desk, certificate}, as seat.json holds it), where the request
 *  at desks/<id>/join.json is that desk's own and genuine, or null. A request at the relay's standing door uploads nothing else, so
 *  its certificate rides in it. Nothing is checked here but the request: src/desk-seat.mjs checkSeat judges the certificate. */
function seatAsked(folder, id) {
  const J = Engine.joinRules(), doc = requestOf(folder, String(id));
  if (!doc || !J.joinGenuine(doc, String(id)) || !doc.seat || typeof doc.seat !== "object" || Array.isArray(doc.seat)) return null;
  return doc.seat;
}

export { listJoins, admitWaiting, closeRequest, unmarkRequest, seatAsked, AUTO_ADMIT_KINDS };
