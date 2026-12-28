/* A TEAM LEADER'S STUDIO IN THEIR OWN STORE (src/lead-store.cjs).
 *
 *     node tests/lead-store.mjs        exit code is the number of failed checks, capped at 63; 78 where it did not complete
 *
 * gate-kind: node
 *
 * THE CRITERION: a team leader signs in to Studio on a second computer, or a new one, and has their signing key and every team after
 * sign-in, with nothing typed and nothing chosen; only a seated team leader gets them, on a computer they signed in on in the browser; a Studio
 * not handed them stays signed in and works on its computer alone, saying so.
 *
 * WHAT RUNS, AND WHAT IS STOOD IN: the licence service is its real Worker over tests/d1-stand-in.mjs, as tests/invite-e2e.mjs runs it,
 * under the pinned relay's test root; Studio is shell/main.js loaded with no window, twice and more, one profile each, as invite-e2e
 * loads it; the relay is the pinned engine's in memory (tests/relay-lab.mjs); a desk of the team is the pinned channel layer; the
 * provider's token address is stood in here. Nothing reaches a host. Studio's sign-in is the client's own signIn, as invite-e2e signs
 * in; the browser's step is tests/sign-in.mjs's.
 *
 *   lp2  a place's file reads back as written and is refused under another computer's id or another kind
 *   lp3  the best place is the highest generation, then one with teams, then the latest; what a computer does with it: write (none), rows (the same key),
 *        adopt (none here, one made here and never signed with, or an older generation), apart (one that signed, the same
 *        generation; or one of a later generation here)
 *   lp6  a key to be taken and not taken (the adoption failed) writes nothing of this computer's own key to the store, so no other
 *        computer takes it for the person's
 *   ls1  store/studio hands a seated team leader's Studio a store grant and a store certificate naming its own key at the store,
 *        which the relay's rules accept for that key
 *   ls2  a key bound to nobody, and a team leader whose lead seat the licence owner freed, are refused "signin": no certificate, no session
 *   ls3  a store kept for another person is refused "store"
 *   le1  computer A, signed in, makes both copies, each with its keys kept by the service: the leader's, holding A's signing key
 *        and team and no catalog, and the person's; and they hold everything A carries (heldAll)
 *   le2  computer B, the same account signed in on a fresh profile with a key made at activation, has after its look A's signing key
 *        in place of its own (copied aside), the team and its key, and its sign-in renewed under that key; nothing typed or chosen
 *   lc1  B, its catalogs folder empty, has after its look A's catalog: project.json, the draft as A last saved it and A's latest
 *        edition, byte for byte; nothing typed, chosen or imported
 *   lc2  a card added on A reaches B's draft
 *   le3  B publishes an edition to that team from the catalog it received, and a desk on the team, holding the team key, takes it
 *   le4  A's look then holds the notice of a new computer: its system, as the service lists it, and when it was handed the keys
 *   le5  (moved: "a fresh key made on A (Set this key aside) goes to the store a generation on; B's next look takes it in the old one's
 *        place"; Set this key aside has no screen now) Forget my other computers on A: a fresh key, A's sign-in renewed under it, A's
 *        team handed to it at the relay, which then refuses the old key a lead session, and a desk on the team takes A's next edition
 *   le10 B, offline while A forgot it, next online: signs out, and once Studio starts again holds nothing of the person (no signing key,
 *        no team, no store), its catalogs' folder untouched
 *   le11 B signed in again afterwards: the fresh key and the team come back from the account
 *   le12 (moved: was a Sign out that waited for the account) two changes the account has not got, and the account reached: Sign out signs out at
 *        the press, and its keys and teams are set aside for the account
 *   lc6  A and B each change the catalog before they meet (B off line): the later write stands in place on both, and the version that
 *        gave way is kept on both as a catalog of its own, named for the computer that wrote it
 *   lc3  only the latest edition travels: a fresh Studio B2 holds the catalog with B's later edition alone, while A holds both
 *   lc7  a catalog missing from B2's folder without Remove (moved away by hand) is no removal: B2's place still names it, and A keeps it
 *   lc14 a removal from another computer takes a catalog only where Remove would: none whose team folder sits inside it, at any depth
 *   lt7  a team's file counts as a team's folder inside the catalog, deeper than the walk reads too
 *   lt8  while a review's decision or a publish runs on a catalog, the merge neither lands into it nor removes it, and does both after
 *   lt9  the worker thread names a catalog busy while a verb that may write it runs, and not for a verb that only reads
 *   lt10 to lt17  a draft that does not read as a catalog is never sent or landed: the store's good copy is put back with the damaged
 *        bytes kept beside it, newer and older edits included, both computers, a write under way, a later format, no draft at all
 *   lt18 to lt20  that catalog is held under a revision published here and while the agreed bytes are not read; edits made here since
 *        then are kept and named once
 *   lt21 a published revision whose catalog.ec does not parse never travels, is written over with the store's copy, and the sends stop
 *   lt22 a catalog that had outgrown what travels, then damaged, is held
 *   lt23 the fields of a catalog's record that are its computer's own neither travel nor are taken
 *   lt24 of two changes to one catalog the later stands in place, though the earlier was merged after it; lt25 and so does work done after a removal
 *   lt26 the page is told of every catalog another computer's work landed in, made or removed here
 *   lt27 a catalog written while its removal waits to go to the recycle bin stays, and so does one a verb is writing by then
 *   le13 (moved: was "... and the door says it was cleared", then "... its catalogs included"): signed out and in again on the same
 *        computer, every file of every catalog is exactly as it was, byte for byte over the whole catalogs folder, while nothing
 *        of the person's stood here but in their own folder, the door is its ordinary one, and the sign-in gets the key and the team back
 *   lc16 Sign out writes nothing to a synced catalogs folder (RootHold needed), not even a change waiting at the account, and the next
 *        start clears nothing there
 *   le20 to le22 an account with no store ever made: its work waits byte for byte, another account signing in there meets none of it, and it
 *        is back at its own sign-in
 *   le23 to le30 everything that is the account's goes aside and comes back, the key's generation included; the account's later changes and
 *        what only this computer held are both there after it; a teams file that does not read, or is damaged while being read (le62); another account's folder with no store; a team
 *        that will not land; two keys on one account (le28), and an older key
 *        replaced by the account's (le31); an administrator with no seat; work with no account recorded
 *   le32 a return cut short, and a sign-in over it, writes no place without the teams; le33 a switch of account takes the open editors' typing aside with the person, a page that does not hand it over holding it, le33k typing kept while it is typed outlives Studio ended with no close, and a Sign out keeps the waiting import alone; le36 is made once, le37 and never brings back a window closed to the tray; le34 a
 *        set-aside key that no longer opens lets its owner in; le35 work with no account known is set aside under no account's name; le38 a
 *        computer taken off the account's list and signed in again sends its whole place again; le39 one newly on the list tells the relay its
 *        whole place is there only once it is
 *   lp14 the key's generation is kept with the key though a team beside it did not land; lp15 at rest, a look under way opens nothing
 *   kw1  the move itself, stopped part way and undone; kw2 every name the shell keeps is the account's or said not to be; kw3 a settings
 *        file held or not parsing stops the move with nothing moved
 *   le14 (moved: was a question asked first) off line with a change not on the account: Sign out asks nothing, signs out and the work is set aside
 *   lc5  (moved: was "... and those it holds are gone") signed out off line: started again, every file of every catalog as it was
 *   lc8  another account on the same Windows login: the first account's catalogs are not listed, do not open, stay as they were and never
 *        reach the second account's store; one the second account makes and opens travels as theirs
 *   lc15 a catalog marked to no account is listed, and its first open marks it to the account that opens it
 *   lc17 a catalog marked to nobody that another account's own record of its synced catalogs here names is that account's: not listed, not
 *        opened, left as it is and never sent to the account signed in
 *   lc9  Remove of a second folder of one id sends no removal; Remove of another account's catalog is refused; Remove of the catalog does
 *   le15 the person's store off by machine policy (Managed, PersonalStore off), or refused by the account's organisation: Sign out signs
 *        out at once and keeps the key and the team here, set aside for the account
 *   le16 missing signing key here on Sign out keeps teams and signs out silently, set aside for the account
 *   le17 no keyring on Sign out keeps the key and teams silently, set aside for the account
 *   le18 admin session (no store) on Sign out keeps the key and teams silently, set aside for the account
 *   le19 PersonalStore company on a managed computer: store/studio carries company, so the store binds to the licence and a second
 *        Studio joins it
 *   lp9  forgottenBy: a place that names this computer, after its latest sign-in, forgets it; one that does not name it, or forgot
 *        before it signed in, does not; othersOf lists the other computers newest first, a Studio by its name, a desk as a desk
 *   lp10 retired (one Sign out): "NonPersistent is read from the key's own values, a switch, as the desk reads it"; Studio reads no
 *        NonPersistent now
 *   lp11 the store's copy of the key is plain inside the store's seal (no passphrase): it reads back as the same key with its teams'
 *        keys, and a copy whose private half is another key's is refused
 *   le6  the same account on another computer, its lead seat freed: the look is refused at the service, no session opens, and no key or
 *        team of the store reaches it, though the store stands and its folder answers
 *   le7  a computer signed in on more than an hour ago, and one signed in before it had a key of its own: both stay signed in with their own
 *        signing key and Account says a sign-in is needed; after one in the browser the first has the account's key and team
 *   le8  two Studios of one person write the team file at once: the relay takes one and refuses the other as stale, which gives way and
 *        catches up, and the team file stands, signed, at one revision on both and at the desk (run before le5, while both lead the team)
 *   lp8  PersonalStore is read from the key's own values as the desk reads it; a store machine policy turns off asks nothing of the
 *        service or the relay
 *   le9  SYNC OFF, AND THE LEADER LEADS FROM A SECOND COMPUTER: PersonalStore off on a managed computer, the same account signed in there has
 *        the signing key and the team, writes the team's file as its leader and may make a team, and no catalog reaches it
 *   le41 THE UNFINISHED COPY IS NOT "NO TEAMS": the service records a team whose keys no copy holds yet, with no row and then with a row and
 *        nothing behind it: another computer says so, makes no row and no team and writes no place; it finishes by itself once they come
 *   le43 THE HAND-OVER STOPPED HALFWAY LOSES NOTHING: the leader's part stays in the former copy while the relay has not taken the leader's
 *        own, a new computer takes it from there meanwhile, and it leaves once the leader's own holds it, the key's generation with it
 *   le44 NO TEAM BEFORE BOTH HOLD THE KEY: refused, with nothing made, while the service does not answer or the relay does not, at the first
 *        team and at each later one, and made once both confirm; off line, past the service's limit and unconfirmed each in its own words; an
 *        ended copy is made anew by a new team's check alone; and Account asks for a sign-in while either copy waits for one
 *   le45 KEYS REPLACED ON ANOTHER COMPUTER: said as that, for a sign-in in the browser; a catalog not yet sent stands, and reaches the other
 *        computer after it. Of two computers making the first keys at once, the second keeps none of its own
 *   THE KEYS REPLACED from here (src/replace-keys.cjs):
 *   le56 STOPPED before and after each step and between two teams: every start goes on with the same new key, and one key held here leads each team
 *   le46 halfway, a team its former key still leads is named and written to from here
 *   le47 done: both teams and both copies under new keys, the other computer signed out once, the former key refused by the service and the relay
 *   le49 a team's own key is made new once its desks have taken the handover, at thirty days at the latest
 *   le57 no team's key is given to the service under the former key, and a new team is made here as before
 *   le48 a computer signed in afterwards has the new key, the teams and the catalog
 *   le50 the computer lost between two teams: another finishes from the copy, which names every team at every instant of a handover
 *   THE COMPUTER LOST IN THE MIDDLE OF HANDING ITS TEAM OVER, the relay having the new key: another finishes it from the copy, and a desk new to the team
 *        opens the catalog. le63 before anything the new key signs was sent; le64 signed and nothing of it sent, a copy written since; le65 the
 *        team's file sent and its catalog not, with no copy written since, and le67 with one, written after the replacement ended with the catalog never taken; le68 the relay's list without the catalog and the head, le69 a catalog connected and never published, le70 a catalog damaged on its way; le66 a stranger's team file, and one from before the team's key last changed, are not taken
 *   THE KEYS REPLACED AGAIN BEFORE THE LAST HANDOVER WAS SENT, and the computer then lost: another finishes the chain from the copy, for a desk that follows
 *        any of its keys. le79 twice, nothing sent; le80 the relay not yet having the second new key; le81 and le82 a team file sent and its catalog not, at
 *        the first or the second; le83 three times; le84 another's key leading meanwhile; le85 closed in the middle; le86 a computer with the copy from between
 *   A COMPUTER THAT COMES BACK after another replaced the keys and was lost: le87 its own handover unsent and nothing of the other's sent, le90 the other's sent;
 *        le88 and le91 its own replacement or its handover's record left from a key no longer in place; le89 two teams refused, neither waiting for the other
 *   le92 and le93 a team handed on as often as a team can be keeps its key and the relay is asked nothing, here and from the copy; le94 the relay refuses the
 *        grant of the computer that finishes; le95 a team handed on from a key kept nowhere names no earlier one
 *   le96 a team whose handover fails here once the relay has the new key holds up no other; le97 and le98 a copy the channel keeps apart stays on this
 *        computer, and opens here, when the keys are replaced and when the team's own key is made new; le99 nor does the team's head name it,
 *        and le100 it is not taken for a catalog that has not arrived
 *   le101 what another computer sent while this one was closed is here soon after Studio opens, and what it sent while this one was off line soon
 *        after the network is back, before the first licence check
 *   le55 a former key named freed after the new key's certificate was issued: no team is handed over until a newer certificate is here
 *   le51 a team another computer's key leads is named before the press and taken up with its members
 *   le52 a team on another licence that runs keeps its key, which stays here and in the copy; le54 that key's seat and grant are kept current;
 *        le53 the licence ended, a second press brings the team over and lets the key go
 *   le58 the person's own copy and their organisation's both in new stores, whichever is in use here; le59 a policy that turns copies off here
 *        leaves both and the answer names them; le60 a copy turned off everywhere stays off; le61 one let go before it began is said as not made
 *   PLANTS in a scratch copy (tests/plant-copy.mjs), each turning its leg red, the checkout unchanged after: ls-best (lp3),
 *        ls-own-later (lp3), ls-fresh-over (lp3), rk-seat-since (le55), rk-row-midway, rk-formers-back, rk-row-lead and rk-copy-formers (le50),
 *        rk-older-file (le66), rk-row-unsent and rk-let-unsent (le64), rk-all-sent (le67), rk-box-copy (le65), rk-row-before, rk-copy-before, rk-mark-before, rk-formers-before and rk-through (le79), rk-mark-before again (le95), rk-lead-first (le80), rk-back-by (le87), rk-later-own and rk-later-step (le88), rk-record-own (le96, le89), ka-resign (le97), ka-reseal and ka-aside (le98), ka-head and ka-unread (le99), ka-arrived (le100), rk-file-behind (le90), rk-record-old (le91), rk-full-first and handover-full-first (le92), rk-row-full and rk-copy-full (le93), rk-lead-refused (le94), rk-left-out (le68), rk-list-again (le70), rk-rows-unsent and rk-past-key (le67), rk-spared (le52), rk-former-half and rk-former-said (le54), rk-about (le51), rk-again-late and rk-again-desks (le49),
 *        store-studio-signed (ls1), store-studio-seat (ls2), store-studio-owner (ls3), store-studio-cert (ls1), ls-held-sent (le1),
 *        ls-unadopted (lp6), lk-unsent-makes-none and lk-unsent-writes-none (le41), lk-handed-first (le43), lk-team-waits (le44), ls-policy-off (lp8), ls-forgot-ids (lp9), ls-forgot-joined (lp9),
 *        ls-others-newest (lp9), fg-fresh (le5), fg-handover (le5), fg-mark (le10), clear-keys (le13),
 *        clear-names (le13), so-flush (le24), so-sends (le24), so-bound (le14),
 *        ct-land (lc1), ct-stamp (lc2), ct-keep-both (lc6), ct-latest (lc3), ct-held (le12), ct-missing-held (lc7),
 *        ct-local-fields (lt23), ct-saved (lt24), ct-gone-at (lt25), ct-told (lt26), ct-bin-still (lt27), ct-bin-asked (lc14), ls-start-look and ls-online-look (le101),
 *        ct-team-deep (lt7), ct-team-file (lt7), ct-busy (lt8), ct-unread (lt10), st-thread-busy (lt9), ct-trash-team (lc14),
 *        so-writes-none (lc16), ct-theirs-refused (lc8), ct-list-theirs (lc8), ct-mark-open (lc15);
 *        retired with the wait and the question: so-owed-stays, so-wait-held, so-offline-asks, so-keeps, so-store-keeps, so-policy-keeps,
 *        so-nokey-keeps, so-relay-owed, ct-owed, rl-owed-read;
 *        retired with one Sign out: mp-nonpersistent (lp10), so-shared-clears (le14); retired with the catalogs' clear: ct-clear,
 *        ct-clear-held, ct-clear-stamp, ct-history, ct-mark-own, so-history-asks, so-history-cancel, so-wait-history
 *
 * Throwaway keys and invented names and addresses only; no window, no network, no registry. Lab folders are made under scratch/ and left
 * there. LEAD_STORE_ONLY=<check id> runs that check's section up to it and no plants (the plants' child). LEAD_STORE_PLANTS=<mark,
 * mark:leg, ...> runs those plants and no check of its own.
 */
import { scriptedSync } from "./reg-stand-on.mjs";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import http from "node:http";
import module, { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import { cacheMark, dropSince, dropEntry } from "./cache-drop.mjs";
import { setFolder } from "./plain-publish.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SELF = fileURLToPath(import.meta.url);
const nodeRequire = createRequire(import.meta.url);
const NL = "\n";
const ONLY = process.env.LEAD_STORE_ONLY || "";
/* The plants asked for alone; the plants' child, which has ONLY set, takes no notice of it. */
const PICKED = ONLY ? [] : String(process.env.LEAD_STORE_PLANTS || "").split(",").map((x) => x.trim()).filter(Boolean);
const EXPECTED = 298; /* a record's own fields staying here (lt23); a computer that comes back after others replaced the keys, and a chain at its end (le87 to le95), with twelve plants; a torn handover and a copy kept apart (le96 to le100), with eight;  a team handed on again before its last handover was sent (le79 to le86) and its five plants;  le71 to le78, a key that does not open while signed in and after a Sign out, and its way back;  the handover cut in the middle (le63 to le70) and its four plants, and 58 (lp12 among them), plus the catalogs' eleven checks (lc1 to lc16 but lc4 and lc10 to lc13), the travel's own twenty-two (lt1 to lt22) and their twenty-eight plants, what a sign-out sets aside (le20 to le30, kw1 to kw3), and their plants, a teams file damaged while read (le62), a return to the account's list (le38) with its two plants, and the word that the whole place is there (le39) with its three, and every place taken from (le40) with its two, and the plants of what an account switch sets aside (sw-aside-holds, sw-aside-kept, sw-aside-due) in place of sw-saved, and typing kept while it is typed (le33k) */
/* This computer's system, as a sign-in names it to the service. */
const SYSTEM_HERE = { win32: "windows", darwin: "mac", linux: "linux" }[process.platform] || "";
const HOUR = 3600000, DAY = 24 * HOUR;

/* The pin's catalog-v2.js is an ES module in a folder whose package.json says CommonJS; read by its syntax, as tests/invite-e2e.mjs reads it. */
module.registerHooks({
  load(url, context, next) {
    if (/\/engine\/pinned\/src\/modules\/catalog-v2\.js$/.test(url)) {
      const r = next(url, Object.assign({}, context, { format: "module" }));
      return Object.assign({}, r, { format: "module" });
    }
    return next(url, context);
  },
});

/* The sign-in lab names Microsoft's client id, so the shell's provider table offers it, and the service and root the lab's; set before
   src/licence-client.mjs first loads (src/signin-lab.cjs reads it once). */
const MS_CLIENT = "00001111-aaaa-2222-bbbb-3333cccc4444";
const LICENCE_BASE = "https://etiuda.dev/licence/v1/";
const { relayWorld, keyPair, boxPair, agreeWith, deskProgram, deskSeat, settle, until, labDir, read, hex, wait, placeGrant, GRANT_ROOT_PUB, grantKit } =
  await import("./relay-lab.mjs");
const LAB = labDir("lead-store");
const LAB_FILE = path.join(LAB, "signin-lab.json");
fs.writeFileSync(LAB_FILE, JSON.stringify({ service: LICENCE_BASE, clientIds: { microsoft: MS_CLIENT }, root: GRANT_ROOT_PUB }));
process.env.ETIUDA_SIGNIN_LAB = LAB_FILE;

const at = (rel) => pathToFileURL(path.join(ROOT, rel)).href;
const W = await import(at("service/licence/worker.mjs"));
const CORE = await import(at("service/licence/core.mjs"));
const RQ = await import(at("service/licence/requests.mjs"));
const { standInD1 } = await import("./d1-stand-in.mjs");
const L = await import("../src/licence.mjs");
const Client = await import("../src/licence-client.mjs");
const Relay = await import("../src/relay.mjs");
const Engine = await import("../src/engine.mjs");
const K = await import("../src/team-store.mjs");
const Computer = await import("../src/computer-key.mjs");
const Studio = await import("../src/studio.mjs");
const { keyIdFor, makePair, osFile, readKeyFile, unlockKey, signDocument, signatureHolds, openLeadBox, OS_WRAP } = await import("../src/sign.mjs");
const { withChannel, withDesk, writeTeam, heldTeam, withName } = await import("../src/team.mjs");
const { seatEnv, seatState } = await import("./seated.mjs");
const { copyPlants } = await import("./plant-copy.mjs");
const { relayTeamAt } = await import("./relay-team.mjs");
const { onTeamRecord } = await import("./plain-publish.mjs");
const LS = nodeRequire("../src/lead-store.cjs");
const Kept = nodeRequire("../src/kept-work.cjs");
const Travel = nodeRequire("../src/catalog-travel.cjs");
const RootHold = nodeRequire("../src/root-hold.cjs");
const PIN = path.join(ROOT, "engine", "pinned");
const ST = nodeRequire(path.join(PIN, "shell", "sync", "store.cjs"));

let asserted = 0, failed = 0, skipped = 0;
function check(ok, line) {
  asserted++;
  if (ok) process.stdout.write("  ok   " + line + NL);
  else { failed++; process.stdout.write("  FAIL " + line + NL); }
}
function skip(line) { skipped++; process.stdout.write("  SKIP  " + line + NL); }
const sha = (b) => crypto.createHash("sha256").update(b).digest("hex");
const short = (v) => JSON.stringify(v === undefined ? null : v).slice(0, process.env.LEAD_STORE_DEBUG ? 6000 : 260);
const only = (...ids) => (ONLY ? ids.indexOf(ONLY) >= 0 : !PICKED.length);

/* ---- the provider: test RSA keys served as Microsoft's published keys ------------------------------------------------------- */
const SHAPES = JSON.parse(fs.readFileSync(path.join(ROOT, "tests", "fixtures", "signin-token-shapes.json"), "utf8"));
const MS_JWKS = "https://login.microsoftonline.com/common/discovery/v2.0/keys";
const TENANT = "aaaabbbb-0000-cccc-1111-dddd2222eeee";
const msIss = (tid) => "https://login.microsoftonline.com/" + tid + "/v2.0";
const RSA = (() => {
  const { privateKey, publicKey } = crypto.generateKeyPairSync("rsa", { modulusLength: 2048 });
  const jwk = publicKey.export({ format: "jwk" });
  return { kid: "ms-key-1", privateKey, jwk: { kty: "RSA", use: "sig", kid: "ms-key-1", n: jwk.n, e: jwk.e } };
})();
const NOTICES = { to: null }; /* where a case hands the service's notices on to the relay; unanswered else */
const idpFetch = async (url, init) => {
  if (NOTICES.to && /\/t\/[0-9a-f]{32}\/notice$/.test(String(url))) return NOTICES.to(String(url), init);
  if (url === MS_JWKS) return new Response(JSON.stringify({ keys: [Object.assign({}, RSA.jwk, { x5t: RSA.kid, issuer: "https://login.microsoftonline.com/{tenantid}/v2.0" })] }),
    { status: 200, headers: { "content-type": "application/json", "cache-control": "public, max-age=86400" } });
  throw new Error("no stand-in answers " + url);
};
const b64u = (b) => Buffer.from(b).toString("base64url");
function idToken(sub, nonce) {
  const now = Math.floor(Date.now() / 1000), f = { tid: TENANT, sub, oid: "00000000-0000-4000-8000-" + sha(sub).slice(0, 12), nonce };
  const fill = (v) => typeof v !== "string" ? v : v === "{now}" ? now : v === "{now+3600}" ? now + 3600
    : v.replace("{clientId}", MS_CLIENT).replace("{tid}", f.tid).replace("{oid}", f.oid).replace("{sub}", f.sub).replace("{nonce}", f.nonce || "")
      .replace("{hd}", "").replace("{uti}", crypto.randomBytes(16).toString("base64url")).replace("{kid}", RSA.kid);
  const header = Object.fromEntries(Object.entries(SHAPES.microsoft.header).map(([k, v]) => [k, fill(v)]));
  const claims = Object.fromEntries(Object.entries(SHAPES.microsoft.claims).map(([k, v]) => [k, fill(v)]));
  if (!nonce) delete claims.nonce;
  Object.assign(claims, { name: "Quill " + sub, preferred_username: sub + "@quillmoor.example.invalid" });
  const h = b64u(JSON.stringify(header)), p = b64u(JSON.stringify(claims));
  return h + "." + p + "." + b64u(crypto.sign("sha256", Buffer.from(h + "." + p), RSA.privateKey));
}

/* ---- the service: the real Worker over a fresh stand-in D1 ------------------------------------------------------------------- */
const SCHEMA = fs.readFileSync(path.join(ROOT, "service", "licence", "schema.sql"), "utf8");
const SERVICEK = (() => {
  const privateKey = crypto.generateKeyPairSync("ed25519").privateKey;
  const pub = crypto.createPublicKey(privateKey).export({ type: "spki", format: "der" }).subarray(-32).toString("hex");
  return { pub, id: "studio-" + sha(Buffer.from(pub, "hex")).slice(0, 16), der: privateKey.export({ type: "pkcs8", format: "der" }).toString("hex") };
})();
let ipN = 0;
function service() {
  const db = standInD1(SCHEMA), now = Date.now();
  const delegation = L.createTestDelegation({ key: { id: SERVICEK.id, pub: SERVICEK.pub }, may: ["licence", "relay-grant"],
    from: now - 10 * DAY, until: now + 300 * DAY }, grantKit.ROOT.privateKey, grantKit.ROOT.id);
  const svc = CORE.makeService({ rules: W.RULES, roots: [GRANT_ROOT_PUB], clock: () => Date.now(), fetch: idpFetch });
  const env = { DB: db, COMPUTER_KEYS: "off", SERVICE_KEY: SERVICEK.der, DELEGATION: JSON.stringify(delegation), HASH_KEY: crypto.randomBytes(32).toString("hex"),
    PROVIDERS: JSON.stringify([{ id: "microsoft", clientId: MS_CLIENT }]), KEEP_KEYS: JSON.stringify({ now: 1, keys: { "1": hex(32) } }) };
  const personOf = (sub) => crypto.createHmac("sha256", Buffer.from(env.HASH_KEY, "hex")).update("etiuda-licence-person" + NL + msIss(TENANT) + NL + sub).digest("hex");
  const o = {
    db, env, personOf,
    /* Accounts, and signing keys, whose asks for the kept keys the service leaves unanswered (503). */
    busy: new Set(),
    /* The store whose keys the service keeps for `sub` of one kind of copy, "" for none. */
    kept: (sub, kind) => (db.raw.prepare("SELECT rt FROM store_keys WHERE person = ? AND kind = ? AND ended_at = 0").get(personOf(sub), kind) || {}).rt || "",
    async fetch(url, init) {
      if (o.busy.size && String(url) === LICENCE_BASE + "store/keys") {
        const key = JSON.parse(Buffer.from(init.body).toString("utf8")).key, of = db.raw.prepare("SELECT person FROM bindings WHERE lead = ?").get(key);
        if (o.busy.has(key) || (of && [...o.busy].some((s) => personOf(s) === of.person))) return new Response("{}", { status: 503 });
      }
      return svc.fetch(new Request(String(url), { method: init.method, body: init.body,
        headers: Object.assign({ "cf-connecting-ip": "198.51.100." + ((++ipN % 250) + 1) }, init.headers || {}) }), env);
    },
    ask: async (route, bytes) => {
      const res = await o.fetch(LICENCE_BASE + route, { method: "POST", headers: { "content-type": "application/json" }, body: bytes });
      return { status: res.status, bytes: Buffer.from(await res.arrayBuffer()) };
    },
    licence(owner) {
      const id = Number(db.raw.prepare("INSERT INTO licences (key_hash, email_hash, org, seats, updates_until, paid_until, lead_seats, owner) VALUES (?, ?, ?, ?, ?, ?, ?, ?)")
        .run(crypto.randomBytes(32).toString("hex"), "unused", "Quillmoor Works", 4, "2027-11-02", Date.now() + 365 * DAY, 3, personOf(owner)).lastInsertRowid);
      return { id, person: personOf(owner) };
    },
  };
  SERVICES.push(o);
  return o;
}
/* A key's hour of asks emptied, as the hour passing would: this lab looks many times an hour more than a Studio does. */
const SERVICES = [], hourPassed = () => { for (const s of SERVICES) s.db.raw.prepare("DELETE FROM hits WHERE bucket LIKE 'store/%:lead:%'").run(); };

/* ---- the provider's token address ---------------------------------------------------------------------------------------- */
const TOKEN_AT = "https://login.microsoftonline.com/common/oauth2/v2.0/token";
function tokenAnswer(body) {
  const q = new URLSearchParams(Buffer.from(body).toString("utf8")), who = /^refresh-(.+)$/.exec(String(q.get("refresh_token")));
  const json = (status, doc) => ({ status, bytes: Buffer.from(JSON.stringify(doc)) });
  /* A browser sign-in's code names the account that chose itself there and the request's nonce (browserSigns). */
  const code = q.get("grant_type") === "authorization_code" ? String(q.get("code")).split("~") : null;
  if (code && code.length === 2) return json(200, { token_type: "Bearer", scope: "openid profile email offline_access User.Read", expires_in: 3600, access_token: "graph-" + code[0],
    refresh_token: "refresh-" + code[0], id_token: idToken(code[0], code[1]) });
  if (q.get("grant_type") !== "refresh_token" || !who) return json(400, { error: "invalid_grant" });
  const scope = String(q.get("scope") || "");
  return json(200, { token_type: "Bearer", scope, expires_in: 3600, access_token: "graph-" + who[1], refresh_token: "refresh-" + who[1], id_token: idToken(who[1]) });
}

/* The browser a sign-in opens, stood in: the account BROWSER.sub answers each page it is sent to at the loopback, following the window on. */
const BROWSER = { sub: "", then: "", pages: [] };
const pageGet = (url) => new Promise((resolve) => http.get(url, (res) => { res.resume(); res.on("end", () => resolve({ status: res.statusCode, to: String(res.headers.location || "") })); }).on("error", () => resolve({ status: 0, to: "" })));
async function browserSigns(url) {
  for (let at = url; /^https:\/\/login\.microsoftonline\.com\//.test(at);) {
    const q = new URL(at).searchParams, back = q.get("redirect_uri");
    BROWSER.pages.push({ nonce: q.get("nonce"), hint: q.get("login_hint") || "", prompt: q.get("prompt") || "" });
    const r = await pageGet(back + "/?code=" + encodeURIComponent((BROWSER.pages.length > 1 && BROWSER.then ? BROWSER.then : BROWSER.sub) + "~" + q.get("nonce")) + "&state=" + encodeURIComponent(q.get("state")));
    const land = await pageGet(back + r.to);
    at = land.to;
  }
}

/* ---- the shell, loaded with no window -------------------------------------------------------------------------------------- */
const SHELL_VAULT = {
  isEncryptionAvailable: () => true,
  encryptString: (s) => Buffer.from("sealed:" + Buffer.from(String(s), "utf8").reverse().toString("hex"), "utf8"),
  decryptString: (b) => {
    const t = Buffer.from(b).toString("utf8");
    if (!t.startsWith("sealed:")) throw new Error("not sealed here");
    return Buffer.from(t.slice(7), "hex").reverse().toString("utf8");
  },
};
const shellVault = () => ({ available: () => true, seal: (t) => SHELL_VAULT.encryptString(t), open: (b) => SHELL_VAULT.decryptString(b) });
async function labLeadKey() { const pair = await makePair(); return osFile(pair, SHELL_VAULT.encryptString(pair.der)); }
function labSecret(keyFile) {
  const r = readKeyFile(keyFile);
  if (!r || r.kept !== OS_WRAP) throw new Error("the lab's key is kept by the vault");
  return String(SHELL_VAULT.decryptString(Buffer.from(String(r.doc.private), "base64")));
}
/* The Library's list and a catalog's open run for real too, so the legs see what an account lists and what its first open writes. */
const THREAD_VERBS = new Set(["removeMember", "storeCopy", "storeOpen", "handoverTeam", "watchAdmit", "inviteTarget", "teamFacts", "teamKeyBack", "startRelayTeam", "undoRelayTeam", "listProjects", "openProject", "openTabs", "moveEpoch", "endLedTeam", "setTeamName", "setGiven"]);
const thread = async (verb, ...a) => (THREAD_VERBS.has(verb) ? Studio[verb](...a) : {});

async function loadShell(ud, svc, relayT, env0, policyText, opts) {
  const Module = nodeRequire("node:module"), main = path.join(ROOT, "shell", "main.js"), ui = path.join(ROOT, "ui", "index.html");
  const got = { handlers: {}, hears: {}, windows: [], said: [], appOn: {}, exits: 0, sent: [] };
  const bag = (into) => (t, fn) => { (into[t] = into[t] || []).push(fn); };
  class Win {
    constructor() {
      this.wcOn = {}; this.winOn = {};
      this.webContents = { id: 1, on: bag(this.wcOn), once: bag(this.wcOn), send: (ch) => { got.sent.push(ch); }, setWindowOpenHandler() {},
        getURL: () => pathToFileURL(ui).href, reload() {}, forcefullyCrashRenderer() {} };
      got.windows.push(this);
    }
    on(t, fn) { bag(this.winOn)(t, fn); }
    once(t, fn) { bag(this.winOn)(t, fn); }
    isDestroyed() { return false; } isMaximized() { return false; } isMinimized() { return false; }
    close() {} focus() {} restore() {} loadFile() {} show() {} showInactive() {} setMinimumSize() {}
  }
  const wrap = (status, bytes) => ({ status, headers: { get: () => null },
    body: new ReadableStream({ start(c) { if (bytes.length) c.enqueue(new Uint8Array(bytes)); c.close(); } }) });
  const display = { bounds: { x: 0, y: 0, width: 1920, height: 1080 }, workAreaSize: { width: 1920, height: 1032 } };
  const electron = {
    app: { commandLine: { appendSwitch() {}, hasSwitch: () => false, removeSwitch() {} },
      getPath: () => ud, getVersion: () => "0.0.0", getLocale: () => "en-GB",
      requestSingleInstanceLock: () => true, whenReady: () => Promise.resolve(),
      on: (t, fn) => { (got.appOn[t] = got.appOn[t] || []).push(fn); }, quit() {}, exit() { got.exits++; } },
    BrowserWindow: Object.assign(Win, { fromWebContents: () => got.windows[0] || null, getAllWindows: () => got.windows }),
    Menu: { setApplicationMenu() {}, buildFromTemplate: () => ({ popup() {} }) },
    dialog: { showMessageBox: () => Promise.resolve({ response: 0 }), showOpenDialog: () => Promise.resolve({ canceled: true, filePaths: [] }),
      showSaveDialog: () => Promise.resolve({ canceled: true, filePath: "" }) },
    nativeTheme: { themeSource: "system", shouldUseDarkColors: false },
    clipboard: { writeText() {} }, safeStorage: (opts && opts.safeStorage) || SHELL_VAULT,
    screen: { getAllDisplays: () => [display], getPrimaryDisplay: () => display, on() {}, removeListener() {} },
    session: { defaultSession: { setPermissionRequestHandler() {}, setPermissionCheckHandler() {}, setDevicePermissionHandler() {},
      setSpellCheckerLanguages() {}, setSpellCheckerDictionaryDownloadURL() {}, setSpellCheckerEnabled() {} } },
    /* The recycle bin stood in by a folder of the lab, so a removal leaves the catalogs folder as it would. */
    shell: { openPath: () => Promise.resolve(""), openExternal: (u) => { browserSigns(String(u)).catch(() => {}); return Promise.resolve(); }, trashItem: (p) => { fs.renameSync(p, path.join(LAB, "bin-" + hex(6))); return Promise.resolve(); } },
    ipcMain: { handle: (ch, fn) => { got.handlers[ch] = fn; }, on: (ch, fn) => { got.hears[ch] = fn; } },
    net: { fetch: async (url, init) => {
      const u = String(url), method = String(init && init.method), body = init && init.body ? Buffer.from(init.body) : Buffer.alloc(0);
      /* A computer off line reaches nothing: the licence service and the provider are as far as the relay. */
      if (relayT.down) throw new Error("the lab's computer is off line");
      if (u.indexOf(LICENCE_BASE) === 0) {
        const res = await svc.fetch(u, init);
        return wrap(res.status, Buffer.from(await res.arrayBuffer()));
      }
      if (u === TOKEN_AT || /^https:\/\/login\.microsoftonline\.com\/[^/]+\/oauth2\/v2\.0\/token$/.test(u)) { const r = tokenAnswer(body); return wrap(r.status, r.bytes); }
      const r = await relayT.request(method, u, init && init.headers, init && init.body);
      return wrap(r.status, Buffer.from(r.bytes));
    } },
  };
  const quiet = { on() {}, unref() {}, kill() {}, pid: 0, stdout: { on() {} }, stderr: { on() {} }, stdin: { end() {}, write() {} } };
  const cp = { execFileSync: scriptedSync(policyText), execSync: () => "", spawnSync: () => ({ status: 0, stdout: "", stderr: "" }),
    execFile: () => quiet, spawn: () => quiet, exec: () => quiet, fork: () => quiet };
  const env = Object.assign({ STUDIO_NO_PROXY_SERVER: "off", STUDIO_TEST_OFFSCREEN: "1", XDG_CURRENT_DESKTOP: "GNOME" }, env0);
  Object.assign(env, await seatEnv(ud, true, env0, grantKit.ROOT.privateKey), env0);
  const was = {};
  for (const k of Object.keys(env)) { was[k] = process.env[k]; if (env[k] === null) delete process.env[k]; else process.env[k] = env[k]; }
  dropEntry(nodeRequire.resolve(path.join(ROOT, "src", "wire.cjs")));
  const load = Module._load, write = process.stderr.write, before = cacheMark();
  Module._load = function (req) {
    if (req === "electron") return electron;
    if (req === "node:child_process" || req === "child_process") return cp;
    if (/studio-thread\.cjs$/.test(req)) return { call: (verb, ...a) => thread(verb, ...a) };
    return load.apply(this, arguments);
  };
  process.stderr.write = (s) => { const line = String(s); if (/^studio {2}/.test(line)) { got.said.push(line.trim()); return true; } return write.call(process.stderr, s); };
  /* `opts.platform` stands in for process.platform while the shell loads, which is when it decides whether to ask the keyring. */
  const platformWas = Object.getOwnPropertyDescriptor(process, "platform");
  if (opts && opts.platform) Object.defineProperty(process, "platform", { value: opts.platform, configurable: true });
  const restore = () => {
    if (restore.did) return;
    restore.did = true;
    Object.defineProperty(process, "platform", platformWas);
    Module._load = load; process.stderr.write = write;
    dropSince(before);
    for (const k of Object.keys(was)) { if (was[k] === undefined) delete process.env[k]; else process.env[k] = was[k]; }
  };
  let opened = false;
  try {
    dropEntry(main);
    got.mod = nodeRequire(main);
    nodeRequire(path.join(ROOT, "src", "wire.cjs")).relayConnect = relayT.connect;
    for (let i = 0; i < 1250 && !got.windows.length; i++) await wait(20);
    opened = got.windows.length > 0;
  } finally { if (!opened) restore(); }
  /* The shell's module stays loaded for the leg's own calls: its exports are kept, the require hook let go. */
  restore();
  got.win = got.windows[0] || null;
  got.fire = async (t, ...a) => { for (const fn of ((got.win && got.win.winOn[t]) || [])) await fn(...a); };
  got.event = { senderFrame: { parent: null, url: pathToFileURL(ui).href }, sender: got.win && got.win.webContents };
  got.ask = (ch, ...a) => got.handlers[ch](got.event, ...a);
  got.hear = (ch, ...a) => got.hears[ch](got.event, ...a);
  got.done = async () => { for (const fn of got.appOn["will-quit"] || []) { try { await fn(); } catch { /* already gone */ } } };
  return got;
}

/* ---- the computers ---------------------------------------------------------------------------------------------------------- */
const RING = { format: 1, kind: "etiuda-ring", keys: [] };
/* The hash standing for the account `sub`, as the shell's sign-in keeps it (src/licence-client.mjs accountOf): one per account, made by
   whoOf from the lab token itself, so a mark a renewal writes and one written from here agree however slow the runner is. */
const labPerson = (sub) => Client.whoOf(idToken(sub)).slice(0, 32);
/* The signing key a Studio opens for a request, with this computer's own beside it where the folder keeps one. */
const openHere = (ud, keyAt) => {
  const own = Computer.openComputer(Computer.readComputer(path.join(ud, "computer-key.json")), shellVault());
  return Object.assign({}, unlockKey(readKeyFile(keyAt), labSecret(keyAt)), own ? { computer: own } : {});
};
/* Signed in as the shell's own sign-in leaves a Studio, with the refresh token the provider stand-in answers for `sub`. */
async function signedIn(svc, ud, keyAt, sub, o) {
  const own = o && o.noComputer ? null : Computer.makeComputer(shellVault()), seed = crypto.randomBytes(32).toString("hex");
  if (own) fs.writeFileSync(path.join(ud, "computer-key.json"), JSON.stringify(own)); else fs.rmSync(path.join(ud, "computer-key.json"), { force: true });
  const open = openHere(ud, keyAt);
  /* The service keeps a person's three latest computers: the lab's first is one in daily use, seen as each other signs in. */
  svc.db.raw.prepare("UPDATE computers SET seen_at = ? WHERE key = (SELECT key FROM computers WHERE person = ? ORDER BY rowid LIMIT 1)").run(Date.now(), svc.personOf(sub));
  const signed = await Client.signIn(svc.ask, open, "microsoft", idToken(sub, await RQ.signinNonce(own ? own.key : open.public, seed)), Date.now(), seed);
  /* `o.stale`: the sign-in in the browser was more than an hour ago. */
  if (own && o && o.stale) svc.db.raw.prepare("UPDATE computers SET fresh_at = ? WHERE key = ?").run(Date.now() - 2 * HOUR, own.key);
  seatState(path.join(ud, "licence-service.json"), Object.assign({ by: "signin", lead: open.public, provider: "microsoft",
    checked: Date.now(), tried: Date.now(), refreshSealed: Buffer.from(SHELL_VAULT.encryptString("refresh-" + sub)).toString("base64") }, Client.keepWho({}, signed),
    { signinPerson: labPerson(sub) }));
  fs.writeFileSync(path.join(ud, "work-owner.json"), JSON.stringify({ person: labPerson(sub) }));
  return signed;
}
/* Computer A: a team leader's Studio leading one relay team, a desk of the team on its roster holding its wrap, one edition published. */
async function computerA(world, svc, lab, unpublished) {
  const ud = path.join(lab, "a-ud");
  fs.mkdirSync(ud, { recursive: true });
  const keyAt = path.join(ud, "signing-key.json"), lead = await labLeadKey();
  fs.writeFileSync(keyAt, JSON.stringify(lead, null, 1) + NL);
  placeGrant(keyAt, lead.public);
  const pass = labSecret(keyAt), teamsFile = K.teamsFile(ud), vault = shellVault(), rt = Relay.relayId(), teamId = "t-" + hex(8), teamKey = crypto.randomBytes(32);
  K.keepTeamKey(teamsFile, vault, teamId, 1, teamKey);
  const mirror = K.keepRelay(teamsFile, teamId, rt, Relay.RELAY_URL);
  const record = JSON.parse(fs.readFileSync(teamsFile, "utf8"));
  record.teams[teamId].made = { at: 1700000000000, by: "quill.lead@example.test" };
  fs.writeFileSync(teamsFile, JSON.stringify(record));
  fs.mkdirSync(mirror, { recursive: true });
  const made = await Studio.newProject(path.join(lab, "a-projects"), "Quillmoor Desk", [{ code: "en", name: "English" }]);
  const dir = made && made.dir ? made.dir : made;
  const shelf = (await Studio.addTag(dir, "shelf", { en: "Openers" })).tag.id;
  await Studio.addCard(dir, shelf, "Warm opening", "Good morning, and welcome to Quillmoor.");
  setFolder(dir, mirror);
  await relayTeamAt(dir, { key: keyAt, passphrase: pass, teamId, teamKeys: K.teamKeysOf(teamsFile, vault) });
  /* The catalog names its relay team, as one started on the relay does, so each computer it travels to publishes into its own mirror
     (src/team-store.mjs folderHere) whatever folder the shared project.json last recorded. */
  const pj = JSON.parse(fs.readFileSync(path.join(dir, "project.json"), "utf8"));
  fs.writeFileSync(path.join(dir, "project.json"), JSON.stringify(onTeamRecord(pj, teamId, { folder: mirror, relay: { rt, url: Relay.RELAY_URL, lead: lead.public } }), null, 1) + NL);
  const desk = Object.assign(keyPair(true), { box: boxPair() });
  let team = withDesk((await heldTeam(mirror, { key: keyAt })).team, { id: desk.keyId, key: desk.pub, box: desk.box.pub });
  team.roster.find((e) => e.desk.id === desk.keyId).wrap = Engine.hpkeRules().wrapTeamKey(teamKey, desk.box.pub, teamId, 1, desk.keyId);
  const written = (await writeTeam(mirror, withChannel(team, { kind: "relay", rt, url: Relay.RELAY_URL }, RING), { key: keyAt, passphrase: pass })).team;
  K.chooseSealed(teamsFile, teamId, true, mirror, written);
  if (!unpublished) await Studio.publishProject(dir, { notes: "Edition one.", leadKey: keyAt, teamKeys: K.teamKeysOf(teamsFile, vault), key: keyAt, passphrase: pass });
  const signed = await signedIn(svc, ud, keyAt, "quill-lead");
  /* The catalogs folder the shell lists, named in its store as a folder the person chose (the lab's environment is gone once it loads). */
  fs.writeFileSync(path.join(ud, "studio.json"), JSON.stringify({ root: path.join(lab, "a-projects") }));
  const relayT = world.transport("a");
  const shell = await loadShell(ud, svc, relayT, { STUDIO_PROJECTS: path.join(lab, "a-projects"), STUDIO_SIGNING_KEY: keyAt,
    STUDIO_RELAY_ROOT: GRANT_ROOT_PUB, STUDIO_VENDOR_KEY: GRANT_ROOT_PUB, COMPUTERNAME: "LAPTOP-QUILL" });
  return { ud, keyAt, lead, teamsFile, vault, rt, teamId, teamKey, mirror, dir, desk, signed, shell, relayT };
}
/* Another computer of a person: a fresh profile whose key was made at activation and has signed nothing (the store's keyMade). */
async function computerOf(world, svc, lab, name, sub, o) {
  const ud = path.join(lab, name + "-ud");
  fs.mkdirSync(ud, { recursive: true });
  const keyAt = path.join(ud, "signing-key.json"), kept = path.join(ud, "kept-work", labPerson(sub)), returns = fs.existsSync(path.join(kept, "signing-key.json"));
  /* A person whose work waits here from an earlier sign-out signs in under their own key there, as the shell's signInMoves leaves it for the start. */
  const lead = returns ? JSON.parse(fs.readFileSync(path.join(kept, "signing-key.json"), "utf8")) : await labLeadKey();
  if (returns) fs.writeFileSync(path.join(ud, ".work-pending"), JSON.stringify({ away: "", to: labPerson(sub) }));
  else fs.writeFileSync(keyAt, JSON.stringify(lead, null, 1) + NL);
  let store0 = {};
  try { store0 = JSON.parse(fs.readFileSync(path.join(ud, "studio.json"), "utf8")); } catch { store0 = {}; }
  fs.writeFileSync(path.join(ud, "studio.json"), JSON.stringify(Object.assign({}, store0, { keyMade: { pub: lead.public, relay: [], ...(o && o.used ? { used: true } : {}) }, root: path.join(lab, name + "-projects") })));
  const signed = returns ? await signedIn(svc, kept, path.join(kept, "signing-key.json"), sub, o) : await signedIn(svc, ud, keyAt, sub, o);
  /* `o.gen`, the generation of the key it starts with. */
  if (o && o.gen) fs.writeFileSync(path.join(ud, LS.STATE_NAME), JSON.stringify({ gen: o.gen }));
  /* `o.leads` puts a relay team of this key's in its teams file, as a Studio that leads one holds it. */
  if (o && o.leads) { const id = "t-" + hex(8); K.keepTeamKey(K.teamsFile(ud), shellVault(), id, 1, crypto.randomBytes(32)); K.keepRelay(K.teamsFile(ud), id, Relay.relayId(), Relay.RELAY_URL); }
  if (o && o.teamsText) fs.writeFileSync(K.teamsFile(ud), o.teamsText);
  const relayT = world.transport(name + "-" + hex(2));
  const shell = await shellOf(world, svc, lab, name, ud, keyAt, relayT, o && o.policy, o);
  return { ud, keyAt, lead, teamsFile: K.teamsFile(ud), vault: shellVault(), signed, shell, relayT, name, policy: o && o.policy };
}
/* The same computer's Studio started again (as a relaunch starts it), on its own profile and transport. */
function shellOf(world, svc, lab, name, ud, keyAt, relayT, policy, opts) {
  return loadShell(ud, svc, relayT, { STUDIO_PROJECTS: path.join(lab, name + "-projects"), STUDIO_SIGNING_KEY: keyAt,
    STUDIO_RELAY_ROOT: GRANT_ROOT_PUB, STUDIO_VENDOR_KEY: GRANT_ROOT_PUB, ...(opts && opts.env) }, policy, opts);
}
/* What a sign-out must leave nothing of, in a profile: the person's key and every key set aside, the teams and their mirrors, the store, the books. */
const personLeftNames = ["teams.json", "relay", "relay-grant.json", "computer-key.json", LS.STATE_NAME, LS.OWN_NAME, LS.MIRROR_DIR, LS.LEAD_STATE_NAME, LS.LEAD_MIRROR_DIR, "team-revs.json",
  "desk-seats.json", "team-people.json", "typed-addresses.json", "catalog-landed.json", "account-picture.json", "editors-typing.json", "handup-kept", "moves.json", "people-orders.json", "authored"];
function personLeft(ud) {
  let names = [];
  try { names = fs.readdirSync(ud); } catch { names = []; }
  return names.filter((n) => /^signing-key.*\.json$/.test(n) || personLeftNames.indexOf(n) >= 0 || n === Kept.OWNER_NAME);
}
/* Every file of those, by its path and the sha256 of its bytes, and the account's rows of studio.json. */
const ROWS = ["keyMade", "oldSigningKeys", "handover", "handoverEnded", "handoverDone", "freshBox", "keyBackup", "erasedLeft", "adminRefused", "tabs", "placed"];
function workAll(dir) {
  const left = personLeft(dir), out = {};
  for (const [k, v] of Object.entries(filesOf(dir))) if (left.indexOf(k.split("/")[0]) >= 0) out[k] = v;
  const rows = (n) => { try { return JSON.parse(fs.readFileSync(path.join(dir, n), "utf8")); } catch { return {}; } }, doc = Object.assign({}, rows("studio.json"), rows(Kept.FIELDS_NAME));
  for (const k of ROWS) if (doc[k] !== undefined) out["studio.json:" + k] = JSON.stringify(doc[k]);
  return Object.fromEntries(Object.keys(out).sort().map((k) => [k, out[k]]));
}
/* Every file under a catalogs folder by its path and the sha256 of its bytes; the root hold's file, which its own beat rewrites, is no catalog's. */
function filesOf(root) {
  const out = {};
  const walk = (d, rel) => {
    let list = [];
    try { list = fs.readdirSync(d, { withFileTypes: true }); } catch { return; }
    for (const e of list) {
      const r = rel ? rel + "/" + e.name : e.name;
      if (!rel && e.name === RootHold.HOLD_FILE) continue;
      if (e.isDirectory()) walk(path.join(d, e.name), r);
      else out[r] = crypto.createHash("sha256").update(fs.readFileSync(path.join(d, e.name))).digest("hex");
    }
  };
  walk(root, "");
  return Object.fromEntries(Object.keys(out).sort().map((k) => [k, out[k]]));
}
const filesSame = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const filesDiffer = (a, b) => Object.keys(Object.assign({}, a, b)).filter((k) => a[k] !== b[k]).slice(0, 8);
const svcState = (c) => { try { return JSON.parse(fs.readFileSync(path.join(c.ud, "licence-service.json"), "utf8")); } catch { return {}; } };
/* THE CATALOGS (src/catalog-travel.cjs): each catalog folder under `root` by its id, read as a person's Studio lists it. */
function catalogsIn(root) {
  const out = {};
  let names = [];
  try { names = fs.readdirSync(root).sort(); } catch { names = []; }
  for (const n of names) { try { const id = JSON.parse(fs.readFileSync(path.join(root, n, "project.json"), "utf8")).id; if (id && !out[id]) out[id] = path.join(root, n); } catch { /* not a catalog */ } }
  return out;
}
const projectOf = (dir) => { try { const p = JSON.parse(fs.readFileSync(path.join(dir, "project.json"), "utf8")); delete p.opened; return p; } catch { return null; } };
const draftOf = (dir) => { try { return fs.readFileSync(path.join(dir, "draft.json"), "utf8"); } catch { return null; } };
/* A catalog's editions, oldest first by the engine's own order, and one edition's files {name: text}. */
function editionsOf(dir) {
  const older = Engine.editionRules().catalogEditionOlder;
  let eds = [];
  try { eds = fs.readdirSync(path.join(dir, "archive"), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name); } catch { eds = []; }
  return eds.sort((x, y) => (older(x, y) ? -1 : older(y, x) ? 1 : 0));
}
/* summary.json is each computer's own word on what a revision changed, and never travels. */
function editionFiles(dir, ed) {
  const out = {};
  try { for (const n of fs.readdirSync(path.join(dir, "archive", ed)).filter((n) => n !== Travel.SUMMARY_FILE).sort()) out[n] = fs.readFileSync(path.join(dir, "archive", ed, n), "utf8"); } catch { /* none */ }
  return out;
}
const shelfOf = (dir) => { try { return (JSON.parse(draftOf(dir)).tags || []).find((t) => t.kind === "shelf").id; } catch { return ""; } };
const keyPub = (c) => { try { return readKeyFile(c.keyAt).public; } catch { return ""; } };
/* A look, then both copies' tending until `done` holds (each round a look and a wait for the channels). */
async function lookUntil(c, done, rounds) {
  for (let i = 0; i < (rounds || 12); i++) {
    hourPassed();
    await c.shell.mod.leadStoreLook(i === 0);
    await Promise.all([c.shell.mod.leadStoreOf(), c.shell.mod.workStoreOf()].map(async (ls) => { const ch = ls.channel(); if (ch) { ch.kick(); await ch.idle(); await ls.tend(); } }));
    if (await done()) return true;
    await wait(150);
  }
  return false;
}

/* ---- the sections ------------------------------------------------------------------------------------------------------------ */
function pure() {
  const by = "k-" + "1".repeat(16), place = { by, t: 5, gen: 2, pub: "a".repeat(64), copy: { kind: "x" }, host: "LAPTOP-1", opened: 7 };
  const K1 = "c".repeat(64), K2 = "d".repeat(64), text = LS.placeText(place, K1);
  const back = LS.placeRead(text, by, K1);
  /* The copy is sealed under K in the place's own text: the mirror on disk never holds it in the clear, and an older place holding it
     so is not read. */
  const olderPlain = JSON.stringify(Object.assign(JSON.parse(text), { format: 2, copy: place.copy, sealed: undefined }));
  /* Each seal takes a fresh nonce: two seals of the same place under the same K begin with different 12 bytes. */
  const ivOf = (t) => Buffer.from(JSON.parse(t).sealed, "base64").subarray(0, 12).toString("hex");
  const freshIv = ivOf(text) !== ivOf(LS.placeText(place, K1));
  check(!!back && back.gen === 2 && back.host === "LAPTOP-1" && back.opened === 7 && JSON.stringify(back.copy) === JSON.stringify(place.copy)
    && JSON.parse(text).copy === undefined && text.indexOf("\"kind\":\"x\"") < 0 && LS.placeText(place, "") === null
    && LS.placeRead(text, "k-" + "2".repeat(16), K1) === null && LS.placeRead(text, by, K2) === null && LS.placeRead(olderPlain, by, K1) === null
    && LS.placePlain(olderPlain) && !LS.placePlain(text) && freshIv
    && LS.placeRead(text.replace(LS.PLACE_KIND, "x"), by, K1) === null,
    "lp2 a place reads back as written, its copy sealed under K with a fresh nonce each time, and is refused under another id, kind or K, or with its copy in the clear: " + short(back));
  const P = (by2, t, gen, pub) => ({ by: by2, t, gen, pub });
  const a = P("k-a", 10, 1, "1".repeat(64)), b = P("k-b", 20, 1, "2".repeat(64)), c = P("k-c", 5, 2, "3".repeat(64));
  const plans = {
    best: LS.bestOf([a, b]) === b && LS.bestOf([a, b, c]) === c,
    /* At one generation a place that carries teams, written earlier, goes before one that carries none. */
    teams: [[a, b], [b, a]].every((l) => LS.bestOf(l.map((p) => Object.assign({}, p, { copy: { relays: p === a ? [{}] : [] } }))).by === "k-a"),
    write: LS.planOf({ pub: "9".repeat(64) }, null) === "write",
    rows: LS.planOf({ pub: b.pub, gen: 1 }, b) === "rows",
    none: LS.planOf({ pub: "" }, b) === "adopt",
    unspent: LS.planOf({ pub: "9".repeat(64), unspent: true, gen: 1 }, b) === "adopt",
    fresh: LS.planOf({ pub: "9".repeat(64), unspent: false, gen: 1 }, c) === "adopt",
    apart: LS.planOf({ pub: "9".repeat(64), unspent: false, gen: 1 }, b) === "apart",
    later: LS.planOf({ pub: "9".repeat(64), unspent: true, gen: 3 }, c) === "apart",
  };
  check(Object.values(plans).every(Boolean), "lp3 the best place and what a computer does with it: " + short(plans));
  const others = LS.othersOf([{ id: "k-me" }, { id: "k-old" }, { id: "k-desk" }, { id: "k-new" }],
    [{ by: "k-old", host: "OLD" }, { by: "k-new", host: "" }], "k-me", { "k-old": 100, "k-desk": 300, "k-new": 200 });
  const listed = others.map((x) => x.id + ":" + x.kind + ":" + x.host).join(",");
  check(listed === "k-desk:desk:,k-new:studio:,k-old:studio:OLD",
    "lp9 the other computers are listed newest first, a Studio by its name, a desk as a desk: " + short({ listed }));
  /* lp10 retired with one Sign out: Studio reads no NonPersistent now (the shared-computer policy is the desk's). */
}
/* ---- THE CATALOGS' TRAVEL ON ITS OWN (src/catalog-travel.cjs), two computers of one person over a store held in memory -------------- */
async function travelChecks() {
  const SY = nodeRequire(path.join(PIN, "shell", "sync", "sync.cjs"));
  const { writeWhole } = nodeRequire("../src/whole-write.cjs");
  const base = path.join(LAB, "lt-" + hex(3));
  const ids = { A: "k-" + "a".repeat(16), B: "k-" + "b".repeat(16) }, keys = { rt: "lt-store", devices: [{ id: ids.A }, { id: ids.B }] };
  const store = new Map();
  const io = { read: (r) => (store.has(r) ? Buffer.from(store.get(r), "utf8") : null), write: (r, t) => store.set(r, String(t)), list: () => [...store.keys()], remove: (r) => store.delete(r) };
  const sentOf = (r) => (store.has(r) ? { sha: crypto.createHash("sha256").update(Buffer.from(store.get(r), "utf8")).digest("hex") } : null);
  let clock = 1700000000000;
  const computer = (name, o) => {
    const root = path.join(base, name + "-projects"), bin = path.join(base, name + "-bin");
    fs.mkdirSync(root, { recursive: true }); fs.mkdirSync(bin, { recursive: true });
    let st = null;
    const c = { name, root, bin, placed: [], busy: [], landed: [], write: (at, text, was) => writeWhole(at, text, Buffer.isBuffer(was) ? { was } : undefined) };
    c.t = Travel.createCatalogTravel({ SY: Object.assign({}, SY, o && o.SY), me: () => ids[name[0]], host: () => name, hostOf: (id) => (id === ids.A ? "LAPTOP-A" : id === ids.B ? "LAPTOP-B" : ""),
      roots: () => ({ root, placed: c.placed }), older: (a, b) => a < b, stem: (n) => n, sampleId: (o && o.sampleId) || "",
      write: (at, text, was) => c.write(at, text, was),
      trash: async (dir, still) => { if (c.binWait) await c.binWait(dir, still); if (c.binWait && !still()) return false; fs.renameSync(dir, path.join(bin, path.basename(dir) + "-" + hex(3))); return true; },
      mayLand: () => true, account: () => Travel.accountMark("lt-person"), busy: (dir) => c.busy.some((d) => path.resolve(d) === path.resolve(dir)), landed: (dir) => c.landed.push(dir), now: () => (clock += 1000), load: () => st, save: (x) => { st = x; }, seen: () => [], see: () => {} });
    return c;
  };
  const draftText = (id, marks, more) => JSON.stringify(Object.assign({ format: 2, kind: "etiuda-catalog", id, rev: 0, langs: [{ code: "en", label: "English" }],
    commentLang: "en", name: marks.join(" | "), tags: [], cards: [] }, more || {}), null, 1) + NL;
  const cat = (root, folder, id, extra) => {
    const d = path.join(root, folder);
    fs.mkdirSync(d, { recursive: true });
    fs.writeFileSync(path.join(d, "project.json"), JSON.stringify(Object.assign({ id, displayName: folder, draft: "draft.json" }, extra || {}), null, 1) + NL);
    fs.writeFileSync(path.join(d, "draft.json"), draftText(id, [folder]));
    return d;
  };
  const names = (root) => { try { return fs.readdirSync(root).sort(); } catch { return []; } };
  const both = async (A, B, n) => { for (let i = 0; i < (n || 1); i++) { await A.t.tend(io, keys, true); await B.t.tend(io, keys, true); } };
  const idsIn = (root) => names(root).map((n) => { try { return JSON.parse(fs.readFileSync(path.join(root, n, "project.json"), "utf8")).id; } catch { return ""; } });

  /* lt1: Remove of a second folder holding one id is no removal, and a removal asked for a catalog the folder still holds is dropped,
     so the catalog going missing later (moved by hand) never sends it to the other computer's recycle bin. */
  {
    store.clear();
    const A = computer("A1"), B = computer("B1"), X = "lt-cat-x01";
    const x1 = cat(A.root, "X1", X);
    await both(A, B);
    const dup = path.join(A.root, "X1 copy");
    fs.cpSync(x1, dup, { recursive: true });
    const counted = { orig: A.t.counted(x1), dup: A.t.counted(dup) };
    fs.renameSync(dup, path.join(A.bin, "X1 copy"));
    A.t.removed(X);
    await both(A, B);
    fs.renameSync(x1, path.join(base, "A1-moved-away"));
    await both(A, B, 2);
    check(idsIn(B.root).indexOf(X) >= 0 && !names(B.bin).length && counted.orig === X && counted.dup === "",
      "lt1 a second folder of one id removed with Remove, then the catalog itself gone missing without Remove: the other computer keeps it, "
      + "and only the folder the catalog travels as counts as its removal: " + short({ b: names(B.root), bin: names(B.bin), counted }));
  }
  /* lt2: a landing meets a save made after the merge read the catalog: the save stands, and the landing is made again later. */
  {
    store.clear();
    const A = computer("A2"), B = computer("B2"), Y = "lt-cat-y01";
    const y = cat(A.root, "Y", Y);
    await both(A, B);
    const yB = path.join(B.root, names(B.root)[0] || "-");
    fs.writeFileSync(path.join(y, "draft.json"), draftText(Y, ["Y", "from A"]));
    await A.t.tend(io, keys, true);
    const save = draftText(Y, ["Y", "saved on B"]);
    let raced = false;
    B.write = (at, text, was) => {
      if (!raced && path.basename(at) === "draft.json" && path.dirname(at) === yB) { raced = true; fs.writeFileSync(at, save); }
      return writeWhole(at, text, Buffer.isBuffer(was) ? { was } : undefined);
    };
    await B.t.tend(io, keys, true);
    const kept = fs.readFileSync(path.join(yB, "draft.json"), "utf8") === save;
    B.write = (at, text, was) => writeWhole(at, text, Buffer.isBuffer(was) ? { was } : undefined);
    await both(A, B, 3);
    const drafts = names(B.root).map((n) => { try { return fs.readFileSync(path.join(B.root, n, "draft.json"), "utf8"); } catch { return ""; } });
    check(raced && kept && drafts.some((d) => d.indexOf("saved on B") >= 0) && drafts.some((d) => d.indexOf("from A") >= 0) && names(B.root).length === 2
      && JSON.stringify(names(B.root)) === JSON.stringify(names(A.root)),
      "lt2 a landing that meets a save made since the merge read the catalog leaves the save, and both versions stand after the next merges: "
      + short({ raced, kept, a: names(A.root), b: names(B.root) }));
  }
  /* lt3: the sample catalog untouched, which no computer holds an entry for, is neither owed nor held, so a sign-out never waits on it. */
  {
    store.clear();
    const S = "lt-sample-1", A = computer("A3", { sampleId: S }), B = computer("B3", { sampleId: S });
    cat(A.root, "Mine", "lt-cat-m01");
    cat(B.root, "Sample", S);
    await both(A, B, 3);
    const h = B.t.holding(io, keys, sentOf);
    check(h.owed === 0 && !h.held.some((x) => x.id === S),
      "lt3 the sample catalog untouched is neither owed nor held, so a sign-out never waits on it and never clears it: " + short({ owed: h.owed, held: h.held.map((x) => x.id) }));
  }
  /* lt4: a catalog pointed at outside the catalogs folder (often a share) does not travel: never marked, never uploaded, never landed. */
  {
    store.clear();
    const A = computer("A4"), B = computer("B4"), P = "lt-cat-p01";
    const outside = cat(path.join(base, "A4-share"), "Shared", P);
    A.placed = [outside];
    const before = fs.readFileSync(path.join(outside, "project.json"), "utf8");
    await both(A, B, 2);
    const inStore = [...store.keys()].some((k) => k.indexOf(crypto.createHash("sha256").update(Travel.itemOf(P)).digest("hex").slice(0, 32)) >= 0);
    check(fs.readFileSync(path.join(outside, "project.json"), "utf8") === before && !inStore && idsIn(B.root).indexOf(P) < 0,
      "lt4 a catalog pointed at outside the catalogs folder is never marked, uploaded or landed: " + short({ inStore, b: names(B.root) }));
  }
  /* lt5: a name from the store Windows cannot hold (a device name, a trailing dot) is no bundle. */
  {
    const ok = { id: "lt-cat-n01", kind: Travel.BUNDLE_KIND, format: 1, name: "N", project: { id: "lt-cat-n01", draft: "draft.json" }, draft: { name: "draft.json", text: draftText("lt-cat-n01", ["N"]) }, edition: null };
    const withEd = (files, name) => JSON.stringify(Object.assign({}, ok, { edition: { name: name || "rev-1", files } }));
    const r = { plain: !!Travel.bundleRead(JSON.stringify(ok), ok.id), edition: !!Travel.bundleRead(withEd({ "a.ec": "x" }), ok.id),
      device: Travel.bundleRead(withEd({ "aux.ec": "x" }), ok.id) === null, folder: Travel.bundleRead(withEd({ "a.ec": "x" }, "con"), ok.id) === null,
      dot: Travel.bundleRead(withEd({ "a.ec.": "x" }), ok.id) === null };
    check(Object.values(r).every(Boolean), "lt5 a file or folder name from the store that Windows cannot hold is refused: " + short(r));
  }
  /* lt6: a new catalog lands whole under its name, built beside it first; a landing left half made is never read as a catalog. */
  {
    store.clear();
    const A = computer("A6"), B = computer("B6"), Z = "lt-cat-z01";
    cat(A.root, "Zed", Z);
    cat(B.root, Travel.STAGE + "999-left", "lt-cat-z02");
    await both(A, B, 2);
    const listed = B.t.here();
    check(idsIn(B.root).indexOf(Z) >= 0 && names(B.root).filter((n) => n.startsWith(Travel.STAGE)).length === 1 && !Object.keys(listed.items).some((i) => i.indexOf("lt-cat-z02") >= 0),
      "lt6 a new catalog lands whole under its name, and a landing left half made is never read as a catalog: " + short({ b: names(B.root) }));
  }
  /* lt7: a team's file deeper than the walk reads still counts as a team's folder inside the catalog (a walk cut short answers true). */
  {
    const plainCat = cat(base, "Plain7", "lt-cat-p07");
    fs.mkdirSync(path.join(plainCat, "archive", "rev-1"), { recursive: true });
    const deep = cat(base, "Deep7", "lt-cat-d07"), at = path.join(deep, "a", "b", "c", "d", "e", "team");
    fs.mkdirSync(at, { recursive: true });
    fs.writeFileSync(path.join(at, "etiuda-team.json"), "{}" + NL);
    const near = cat(base, "Near7", "lt-cat-n07");
    fs.mkdirSync(path.join(near, "team"), { recursive: true });
    fs.writeFileSync(path.join(near, "team", "etiuda-team.json"), "{}" + NL);
    const r = { plain: Travel.holdsTeam(plainCat) === false, near: Travel.holdsTeam(near) === true, deep: Travel.holdsTeam(deep) === true };
    check(r.plain && r.near && r.deep, "lt7 a team's file counts as a team's folder inside the catalog, deeper than the walk reads too, and a catalog without one holds none: " + short(r));
  }
  /* lt8: while a verb that may write a catalog runs on it here (a review's decision, a publish), the merge neither lands into it nor removes
     it; once that verb is answered, the next merge does both. */
  {
    store.clear();
    const A = computer("A8"), B = computer("B8"), Y = "lt-cat-y01", W = "lt-cat-w01";
    const dirOf = (root, id) => { const n = names(root).find((x) => { try { return JSON.parse(fs.readFileSync(path.join(root, x, "project.json"), "utf8")).id === id; } catch { return false; } }); return n ? path.join(root, n) : ""; };
    const ya = cat(A.root, "Yew", Y), wa = cat(A.root, "Wren", W);
    await both(A, B, 2);
    const yb = dirOf(B.root, Y), wb = dirOf(B.root, W), had = !!yb && !!wb;
    fs.writeFileSync(path.join(ya, "draft.json"), draftText(Y, ["Yew", "changed on A"]));
    fs.renameSync(wa, path.join(A.bin, "Wren"));
    A.t.removed(W);
    B.busy = [yb, wb];
    const before = had ? fs.readFileSync(path.join(yb, "draft.json"), "utf8") : "";
    await both(A, B, 2);
    const stood = had && fs.readFileSync(path.join(yb, "draft.json"), "utf8") === before && fs.existsSync(wb);
    B.busy = [];
    await both(A, B, 2);
    const took = had && fs.readFileSync(path.join(yb, "draft.json"), "utf8").indexOf("changed on A") >= 0 && !fs.existsSync(wb);
    check(had && stood && took, "lt8 while a review's decision or a publish runs on a catalog, the merge neither lands into it nor removes it, and does both once it is answered: "
      + short({ had, stood, took, b: names(B.root) }));
  }
  /* lt9: the worker thread names a catalog busy from a call that may write it until that call is answered, a folder inside it too; a verb
     that only reads makes nothing busy. */
  {
    const T = nodeRequire("../src/studio-thread.cjs");
    const d = path.join(base, "thread-busy"), inner = path.join(d, "inner"), read = path.join(base, "thread-read");
    const writes = T.call("addTag", inner, "shelf", { en: "Busy" }).catch(() => null);
    const reads = T.call("listProposals", read).catch(() => null);
    const during = { inner: T.busy(inner), outer: T.busy(d), other: T.busy(path.join(base, "thread-other")), read: T.busy(read) };
    await writes; await reads;
    const after = T.busy(d);
    check(during.inner && during.outer && !during.other && !during.read && !after,
      "lt9 a catalog is busy while a verb that may write it runs, and not once it is answered or for a verb that only reads: " + short({ during, after }));
  }
  /* lt10 to lt17: A DRAFT THAT DOES NOT READ AS A CATALOG is never sent and never landed; the good copy the store holds is put back, the damaged
     bytes kept beside it. `bad` are the ways a file is left unreadable: cut short, zeros, empty, other bytes, and a JSON that is no catalog. */
  /* Damage of the sound file's own length, written within one tick of the clock, looks the same by size and time: it is dated a second on. */
  const spoil = (file, bytes) => { fs.writeFileSync(file, bytes); const at = new Date(fs.statSync(file).mtimeMs + 1000); fs.utimesSync(file, at, at); };
  const bad = (good) => ({ cut: Buffer.from(good.slice(0, Math.floor(good.length / 2)), "utf8"), zeros: Buffer.alloc(good.length), empty: Buffer.alloc(0),
    noise: Buffer.from([0xff, 0xfe, 0x00, 0x9c, 0x7b, 0x01]), hollow: Buffer.from("{}" + NL, "utf8") });
  const draftAt = (dir) => path.join(dir, "draft.json");
  const read = (dir) => { try { return fs.readFileSync(draftAt(dir), "utf8"); } catch { return null; } };
  const asides = (dir) => names(dir).filter((n) => /^draft\.earlier-.*\.json$/.test(n));
  const asideIs = (dir, bytes) => asides(dir).some((n) => fs.readFileSync(path.join(dir, n)).equals(bytes));
  /* Every draft the store holds, in any computer's place, reads as JSON holding a catalog. */
  const storeSound = () => [...store.entries()].filter(([k]) => k.indexOf("/catalogs/") >= 0).every(([, v]) => {
    try { return JSON.parse(JSON.parse(v).draft.text).kind === "etiuda-catalog"; } catch { return false; } });
  const dirOfId = (root, id) => { const n = names(root).find((x) => { try { return JSON.parse(fs.readFileSync(path.join(root, x, "project.json"), "utf8")).id === id; } catch { return false; } }); return n ? path.join(root, n) : ""; };
  /* A pair of computers holding one catalog, agreed. */
  const pair = async (tag, id) => {
    store.clear();
    const A = computer("A" + tag), B = computer("B" + tag), a = cat(A.root, "Cat", id);
    await both(A, B, 2);
    return { A, B, a, b: dirOfId(B.root, id) };
  };
  /* lt10: damaged on one computer, the other unchanged: nothing damaged is sent, the other keeps its draft, the damaged one gets the good copy
     back with the damaged bytes beside it, and nothing more is set aside at later merges. */
  {
    const r = {};
    let n = 0;
    for (const kind of Object.keys(bad("x"))) {
      const { A, B, a, b } = await pair("10" + kind, "lt-cat-q" + (10 + n++)), good = read(a), broken = bad(good)[kind];
      spoil(draftAt(a), broken);
      await both(A, B, 3);
      r[kind] = read(a) === good && read(b) === good && asides(a).length === 1 && asideIs(a, broken) && !asides(b).length && !names(B.bin).length
        && !names(A.bin).length && storeSound() && names(A.root).length === 1 && names(B.root).length === 1;
    }
    check(Object.values(r).every(Boolean), "lt10 a draft cut short, full of zeros, empty, of other bytes or holding no catalog is never sent: the good copy comes back to that computer and "
      + "the damaged bytes are kept beside it: " + short(r));
  }
  /* lt11: damaged while the other computer has newer edits, and while it has older ones than the damaged computer had sent. */
  {
    const newer = await (async () => {
      const id = "lt-cat-r11", { A, B, a, b } = await pair("11n", id), good = read(a);
      fs.writeFileSync(draftAt(b), draftText(id, ["Cat", "newer on B"]));
      await B.t.tend(io, keys, true);
      const broken = bad(good).cut;
      spoil(draftAt(a), broken);
      await both(A, B, 3);
      return read(a) === read(b) && read(b).indexOf("newer on B") >= 0 && asideIs(a, broken) && !asides(b).length && names(A.root).length === 1 && names(B.root).length === 1;
    })();
    const older = await (async () => {
      const id = "lt-cat-r12", { A, B, a, b } = await pair("11o", id);
      fs.writeFileSync(draftAt(a), draftText(id, ["Cat", "A's newer, sent"]));
      await A.t.tend(io, keys, true);
      const sent = read(a), broken = bad(sent).zeros;
      spoil(draftAt(a), broken);
      await both(A, B, 3);
      return read(a) === sent && read(b) === sent && asideIs(a, broken) && names(A.root).length === 1 && names(B.root).length === 1;
    })();
    /* Both edited before they met, then one damaged: the two versions meet as any conflict does, and both stand. */
    const apart = await (async () => {
      const id = "lt-cat-r13", { A, B, a, b } = await pair("11b", id);
      fs.writeFileSync(draftAt(a), draftText(id, ["Cat", "A's, sent"]));
      await A.t.tend(io, keys, true);
      fs.writeFileSync(draftAt(b), draftText(id, ["Cat", "B's, later"]));
      fs.writeFileSync(draftAt(a), bad(read(a)).cut);
      await both(B, A, 3);
      const all = (root) => names(root).map((n) => read(path.join(root, n)) || "").join();
      return [A, B].every((c) => names(c.root).length === 2 && all(c.root).indexOf("A's, sent") >= 0 && all(c.root).indexOf("B's, later") >= 0) && storeSound();
    })();
    /* Removed on the other computer: the damaged folder goes to the recycle bin, its file with it. */
    const gone = await (async () => {
      const id = "lt-cat-r14", { A, B, a, b } = await pair("11r", id), broken = bad(read(a)).zeros;
      spoil(draftAt(a), broken);
      fs.renameSync(b, path.join(B.bin, "Cat"));
      B.t.removed(id);
      await both(B, A, 3);
      return !names(A.root).length && names(A.bin).length === 1 && fs.readFileSync(draftAt(path.join(A.bin, names(A.bin)[0]))).equals(broken);
    })();
    check(newer && older && apart && gone, "lt11 the other computer's newer edits reach the damaged one, an older copy there never takes the place of newer edits this computer had sent, "
      + "edits on both sides both stand, and a removal there takes the damaged folder to the recycle bin: " + short({ newer, older, apart, gone }));
  }
  /* lt12: damaged on both computers after they agreed: each gets the good copy back from the store. A catalog damaged before the store ever held it
     is not sent and not touched. */
  {
    const id = "lt-cat-s12", { A, B, a, b } = await pair("12", id), good = read(a), ka = bad(good).cut, kb = bad(good).zeros;
    fs.writeFileSync(draftAt(a), ka);
    fs.writeFileSync(draftAt(b), kb);
    await both(A, B, 3);
    const two = read(a) === good && read(b) === good && asideIs(a, ka) && asideIs(b, kb) && storeSound();
    store.clear();
    const C = computer("C12"), D = computer("D12"), c = cat(C.root, "Never", "lt-cat-s13"), kc = bad(read(c)).cut;
    fs.writeFileSync(draftAt(c), kc);
    await both(C, D, 3);
    const never = fs.readFileSync(draftAt(c)).equals(kc) && !asides(c).length && !names(D.root).length && !names(D.bin).length
      && ![...store.keys()].some((k) => k.indexOf("/catalogs/") >= 0) && C.t.counted(c) === "lt-cat-s13";
    check(two && never, "lt12 damaged on both, each gets the good copy back; a catalog damaged before it was ever kept is not sent, not landed elsewhere and stays as it is: "
      + short({ two, never }));
  }
  /* lt13: a damaged file is never recorded as what this computer last had: a landing refused for a while leaves the good copy good on the other computer,
     and a computer with no memory of the store (signed in again) takes the good copy too. */
  {
    const held = await (async () => {
      const id = "lt-cat-t13", { A, B, a, b } = await pair("13", id), good = read(a), broken = bad(good).cut;
      spoil(draftAt(a), broken);
      A.busy = [a];
      await both(A, B, 3);
      const stood = fs.readFileSync(draftAt(a)).equals(broken) && !asides(a).length && read(b) === good && storeSound();
      A.busy = [];
      await both(A, B, 3);
      return stood && read(a) === good && read(b) === good && asideIs(a, broken) && asides(a).length === 1;
    })();
    const forgot = await (async () => {
      const id = "lt-cat-t14", { A, B, a, b } = await pair("14", id), good = read(a), broken = bad(good).empty;
      store.delete(Travel.ledgerRel(ids.A));
      const again = computer("A14");
      spoil(draftAt(a), broken);
      await both(again, B, 3);
      return read(a) === good && read(b) === good && asideIs(a, broken) && names(again.root).length === 1 && !names(again.bin).length;
    })();
    check(held && forgot, "lt13 a damaged file is never taken as what was agreed: with the landing held back, the other computer's copy stays good and this one gets it later; "
      + "a computer with no memory of the store takes the good copy: " + short({ held, forgot }));
  }
  /* lt14: a draft written while the merge is landing into it stands: nothing is put over bytes that changed since the merge read them. */
  {
    const id = "lt-cat-u14", { A, B, a, b } = await pair("15", id), good = read(a), broken = bad(good).cut, saved = draftText(id, ["Cat", "written meanwhile"]);
    spoil(draftAt(a), broken);
    let raced = false;
    A.write = (at, text, was) => {
      if (!raced && at === draftAt(a)) { raced = true; fs.writeFileSync(at, saved); }
      return writeWhole(at, text, Buffer.isBuffer(was) ? { was } : undefined);
    };
    await A.t.tend(io, keys, true);
    const stood = raced && read(a) === saved;
    A.write = (at, text, was) => writeWhole(at, text, Buffer.isBuffer(was) ? { was } : undefined);
    await both(A, B, 3);
    check(stood && read(a) === saved && read(b) === saved, "lt14 a draft written between the merge's read and its landing stands, and travels after: " + short({ raced, stood }));
  }
  /* lt15: a draft of a later format reads but is not understood: it travels as any draft, and one held here is never replaced. */
  {
    const id = "lt-cat-v15", { A, B, a, b } = await pair("16", id), later = draftText(id, ["Cat", "a later Studio's"], { format: 3 });
    fs.writeFileSync(draftAt(a), later);
    await both(A, B, 3);
    const travelled = read(a) === later && read(b) === later && !asides(a).length && !asides(b).length;
    const other = computer("B16");
    await both(A, other, 3);
    check(travelled && read(b) === later && read(a) === later && !asides(b).length,
      "lt15 a later format's draft travels as it is and is never taken for a damaged one, on the computer holding it either: " + short({ travelled }));
  }
  /* lt16: a catalog with no draft file at all is left as it stood: nothing is landed into it and the other computer keeps its copy. */
  {
    const id = "lt-cat-w16", { A, B, a, b } = await pair("17", id), good = read(b);
    fs.renameSync(draftAt(a), path.join(A.bin, "draft-moved.json"));
    await both(A, B, 3);
    check(read(a) === null && !asides(a).length && read(b) === good && names(A.root).length === 1 && !names(B.bin).length && storeSound(),
      "lt16 a catalog whose draft file is gone is left as it stood, and the other computer keeps its copy: " + short({ a: names(a), b: names(b) }));
  }
  /* lt17: a damaged draft another computer's place holds (written by a Studio that sent one) is never landed, and is not recorded as taken. */
  {
    const id = "lt-cat-x17", { A, B, a, b } = await pair("18", id), good = read(b);
    const item = Travel.itemOf(id), rel = Travel.fileRel(ids.A, item), bundle = JSON.parse(store.get(rel)), was = SY.syncRead(store.get(Travel.ledgerRel(ids.A)), ids.A).items[item];
    bundle.draft.text = bundle.draft.text.slice(0, 20);
    const text = JSON.stringify(bundle);
    store.set(rel, text);
    store.set(Travel.ledgerRel(ids.A), SY.syncText(ids.A, { [item]: { h: crypto.createHash("sha256").update(text, "utf8").digest("hex"), by: ids.A, t: (clock += 1000), seen: was.seen } }, {}));
    await B.t.tend(io, keys, true);
    await B.t.tend(io, keys, true);
    const theirs = SY.syncRead(store.get(Travel.ledgerRel(ids.B)), ids.B).items[item];
    check(read(b) === good && !asides(b).length && names(B.root).length === 1 && theirs.h === was.h,
      "lt17 a damaged draft found in another computer's place is not landed and not recorded as taken: " + short({ same: read(b) === good, kept: theirs.h === was.h }));
  }
  const projectAt = (dir) => path.join(dir, "project.json");
  const projectHere = (dir) => JSON.parse(fs.readFileSync(projectAt(dir), "utf8"));
  /* A revision published in `dir`, as a publish leaves it: its folder in the Archive, the draft and project.json stamped. */
  const published = (dir, id, name, mark) => {
    fs.mkdirSync(path.join(dir, "archive", name), { recursive: true });
    fs.writeFileSync(path.join(dir, "archive", name, "catalog.ec"), draftText(id, ["Cat", mark]));
    fs.writeFileSync(draftAt(dir), draftText(id, ["Cat", mark]));
    fs.writeFileSync(projectAt(dir), JSON.stringify(Object.assign(projectHere(dir), { rev: 6, edition: name, edited: "2026-01-06T10:00:00.000Z" }), null, 1) + NL);
  };
  /* lt18: a revision published here since the version agreed: an older draft is never put under it, nor a newer one over it, until the draft reads
     again. The same where this computer keeps no memory of the store. */
  {
    const kept = await (async () => {
      const id = "lt-cat-y18", { A, B, a, b } = await pair("19", id), good = read(b);
      published(a, id, "rev-6", "six");
      const six = read(a), broken = bad(six).cut;
      spoil(draftAt(a), broken);
      await both(A, B, 3);
      const held = fs.readFileSync(draftAt(a)).equals(broken) && read(b) === good && projectHere(b).rev === undefined && storeSound();
      fs.writeFileSync(draftAt(b), draftText(id, ["Cat", "newer on B"]));
      await both(B, A, 3);
      const still = fs.readFileSync(draftAt(a)).equals(broken) && projectHere(a).rev === 6;
      /* The Archive's restore. */
      fs.writeFileSync(draftAt(a), six);
      await both(A, B, 3);
      const all = (root) => names(root).map((n) => read(path.join(root, n)) || "").join();
      return { held, still, sent: [A, B].every((c) => all(c.root).indexOf("six") >= 0) };
    })();
    const forgot = await (async () => {
      const id = "lt-cat-y19", { A, B, a } = await pair("20", id);
      published(a, id, "rev-6", "six");
      const broken = bad(read(a)).cut;
      store.delete(Travel.ledgerRel(ids.A));
      const again = computer("A20");
      spoil(draftAt(a), broken);
      await both(again, B, 3);
      return fs.readFileSync(draftAt(a)).equals(broken) && projectHere(a).rev === 6;
    })();
    check(kept.held && kept.still && kept.sent && forgot, "lt18 with a revision published here since the version agreed, the damaged draft is left, nothing is put under the revision "
      + "or over it and nothing is sent, until the draft is restored: " + short({ kept, forgot }));
  }
  /* lt19: edits made here since the version agreed are not in what comes back: project.json is kept beside the draft, the catalog says which file
     holds the damaged bytes at every open until the line is closed, and the page is told to read it again. With no edits nothing is said. */
  {
    const edit = (dir, id, mark) => {
      fs.writeFileSync(draftAt(dir), draftText(id, ["Cat", mark]));
      fs.writeFileSync(projectAt(dir), JSON.stringify(Object.assign(projectHere(dir), { edited: "2026-01-07T10:00:00.000Z" }), null, 1) + NL);
    };
    const projectsKept = (dir) => names(dir).filter((n) => /^project\.earlier-.*\.json$/.test(n));
    const lost = await (async () => {
      const id = "lt-cat-z19", { A, B, a } = await pair("21", id), good = read(a);
      edit(a, id, "not yet sent");
      const broken = bad(read(a)).cut;
      spoil(draftAt(a), broken);
      await both(A, B, 3);
      const said = projectHere(a).lost, copy = projectsKept(a);
      const first = await Studio.openProject(a), second = await Studio.openProject(a);
      if (Studio.lostRead) await Studio.lostRead(a);
      const third = await Studio.openProject(a);
      return read(a) === good && asides(a).length === 1 && said === asides(a)[0] && copy.length === 1
        && JSON.parse(fs.readFileSync(path.join(a, copy[0]), "utf8")).edited === "2026-01-07T10:00:00.000Z"
        && first.lostIn === path.join(a, said) && second.lostIn === first.lostIn && third.lostIn === undefined && projectHere(a).lost === undefined && A.landed.length === 1 && path.resolve(A.landed[0]) === path.resolve(a);
    })();
    const newer = await (async () => {
      const id = "lt-cat-z20", { A, B, a, b } = await pair("22", id);
      edit(a, id, "not yet sent");
      const broken = bad(read(a)).cut;
      fs.writeFileSync(draftAt(b), draftText(id, ["Cat", "newer on B"]));
      await B.t.tend(io, keys, true);
      spoil(draftAt(a), broken);
      await both(A, B, 3);
      return read(a) === read(b) && projectHere(a).lost === asides(a)[0] && projectsKept(a).length === 1 && A.landed.length === 1 && projectHere(b).lost === undefined;
    })();
    const none = await (async () => {
      const id = "lt-cat-z21", { A, B, a } = await pair("23", id), good = read(a);
      fs.writeFileSync(draftAt(a), bad(good).cut);
      await both(A, B, 3);
      return read(a) === good && projectHere(a).lost === undefined && !projectsKept(a).length && A.landed.length === 1;
    })();
    check(lost && newer && none, "lt19 edits since the version agreed are kept and named until the line is closed, and none is said where there were none; the page is told either way: "
      + short({ lost, newer, none }));
  }
  /* lt20: the agreed bytes not read at one merge: the catalog is held for it, so another computer's older copy never takes their place, here or in the store. */
  {
    const id = "lt-cat-q20", { A, B, a, b } = await pair("24", id), old = read(b);
    fs.writeFileSync(draftAt(a), draftText(id, ["Cat", "A's newer, sent"]));
    await A.t.tend(io, keys, true);
    const sent = read(a), broken = bad(sent).cut, mine = Travel.fileRel(ids.A, Travel.itemOf(id)), placed = store.get(mine);
    spoil(draftAt(a), broken);
    await A.t.tend(Object.assign({}, io, { read: (r) => (r === mine ? null : io.read(r)) }), keys, true);
    const held = fs.readFileSync(draftAt(a)).equals(broken) && store.get(mine) === placed;
    await both(A, B, 3);
    check(held && read(a) === sent && read(b) === sent, "lt20 one failed read of the store holds the catalog: the older copy elsewhere is not landed, and the newer one comes back after: "
      + short({ held, a: read(a) === sent, b: read(b) === sent, old: read(a) === old }));
  }
  /* lt21: a published revision whose catalog.ec does not parse never travels, the store's sound copy replaces it where it lies with the damaged bytes
     kept beside the catalog, and the two computers stop sending. `sends` counts the merges that wrote this computer's place again. */
  {
    const sends = async (A, B, rounds) => { let n = 0; for (let i = 0; i < rounds; i++) { n += (await A.t.tend(io, keys, true)) ? 1 : 0; n += (await B.t.tend(io, keys, true)) ? 1 : 0; } return n; };
    const ecAt = (dir) => path.join(dir, "archive", "rev-6", "catalog.ec");
    const ec = (dir) => { try { return fs.readFileSync(ecAt(dir)); } catch { return null; } };
    const keptEc = (dir) => names(dir).filter((n) => /^rev-6\.catalog\.earlier-.*\.ec$/.test(n));
    const soundEds = () => [...store.entries()].filter(([k]) => k.indexOf("/catalogs/") >= 0).every(([, v]) => {
      const e = JSON.parse(v).edition;
      try { return !e || JSON.parse(e.files["catalog.ec"]).kind === "etiuda-catalog"; } catch { return false; } });
    const agreed = {};
    let n = 0;
    for (const kind of ["cut", "zeros", "noise"]) {
      const id = "lt-cat-e2" + n++, { A, B, a, b } = await pair("25" + kind, id);
      published(a, id, "rev-6", "six");
      await both(A, B, 3);
      const good = ec(a), broken = bad(good.toString("utf8"))[kind];
      spoil(ecAt(a), broken);
      const first = await sends(A, B, 3), later = await sends(A, B, 4);
      agreed[kind] = later === 0 && !!ec(a) && ec(a).equals(good) && ec(b).equals(good) && soundEds()
        && keptEc(a).length === 1 && fs.readFileSync(path.join(a, keptEc(a)[0])).equals(broken) && !keptEc(b).length && first <= 2;
    }
    const never = await (async () => {
      const id = "lt-cat-e29", { A, B, a, b } = await pair("26", id);
      published(a, id, "rev-6", "six");
      spoil(ecAt(a), bad(ec(a).toString("utf8")).zeros);
      await sends(A, B, 3);
      const later = await sends(A, B, 4);
      return later === 0 && ec(b) === null && read(b) === read(a) && soundEds();
    })();
    const busy = await (async () => {
      const id = "lt-cat-e30", { A, B, a, b } = await pair("28", id);
      published(a, id, "rev-6", "six");
      await both(A, B, 3);
      const good = ec(a);
      fs.writeFileSync(ecAt(a), good.subarray(0, 20));
      A.busy.push(a);
      const waiting = await sends(A, B, 3), untouched = ec(a).length === 20;
      A.busy.length = 0;
      await sends(A, B, 3);
      return waiting === 0 && untouched && ec(a).equals(good) && ec(b).equals(good);
    })();
    check(Object.values(agreed).every(Boolean) && never && busy, "lt21 a published revision whose catalog.ec does not parse is not sent, a sound copy from the store replaces it where it lies, "
      + "and the computers stop sending: " + short({ agreed, never, busy }));
  }
  /* lt22: a catalog that outgrew the size that travels and was then damaged is held: the older, smaller copy is not put back over it. */
  {
    store.clear();
    const small = { SY: { CATALOG_MAX: 1500 } }, A = computer("A27", small), B = computer("B27", small), id = "lt-cat-g27";
    const a = cat(A.root, "Cat", id);
    await both(A, B, 2);
    const b = dirOfId(B.root, id), old = read(b), grown = draftText(id, ["Cat", "x".repeat(3000)]), mine = Travel.fileRel(ids.A, Travel.itemOf(id));
    fs.writeFileSync(draftAt(a), grown);
    await both(A, B, 2);
    const placed = store.get(mine), broken = bad(grown).cut;
    fs.writeFileSync(draftAt(a), broken);
    await both(A, B, 3);
    check(!!placed && fs.readFileSync(draftAt(a)).equals(broken) && !asides(a).length && read(b) === old && store.get(mine) === placed,
      "lt22 a catalog that outgrew what travels, then damaged, is held and no older copy is put back: " + short({ a: asides(a), same: fs.readFileSync(draftAt(a)).equals(broken) }));
  }
  /* lt23: a catalog's record holds this computer's own fields too, which neither travel nor are taken. */
  {
    store.clear();
    const A = computer("A28"), B = computer("B28"), F = "lt-cat-f28";
    const own = (who) => ({ folder: who + "-share", place: who + "-place", lost: who + ".damaged", publishing: who + "-edition", dated: { was: who, by: who }, others: [{ who }] });
    const record = (d) => JSON.parse(fs.readFileSync(path.join(d, "project.json"), "utf8"));
    const held = (d) => { const p = record(d); return JSON.stringify(Object.keys(own("")).map((k) => (p[k] === undefined ? null : p[k]))); };
    const keep = (d, more) => fs.writeFileSync(path.join(d, "project.json"), JSON.stringify(Object.assign(record(d), more), null, 1) + NL);
    const a = cat(A.root, "F", F, own("a"));
    await both(A, B);
    const b = dirOfId(B.root, F), landed = held(b);
    keep(b, own("b"));
    keep(a, { displayName: "F renamed" });
    await both(A, B, 2);
    check(landed === JSON.stringify(Object.keys(own("")).map(() => null)) && held(b) === JSON.stringify(Object.values(own("b"))) && record(b).displayName === "F renamed" && held(a) === JSON.stringify(Object.values(own("a"))),
      "lt23 the folder, place, mend, unfinished publish and others of a catalog's record stay on their own computer, through its first landing and a later one: " + short({ landed, b: held(b), a: held(a), name: record(b).displayName }));
  }
  /* lt24: both computers changed a catalog, and the one that changed it first merges last (its Studio was closed on the change): the later change stands in place on
     both, by the date each record gives it, whatever the draft's file says. */
  for (const how of ["earlier", "later"]) {
    store.clear();
    const A = computer("A29" + how), B = computer("B29" + how), W = "lt-cat-w29-" + how;
    const a = cat(A.root, "W", W);
    await both(A, B);
    const b = dirOfId(B.root, W), edit = (d, words) => {
      const when = (clock += 3600000), p = path.join(d, "project.json");
      fs.writeFileSync(path.join(d, "draft.json"), draftText(W, [words]));
      fs.writeFileSync(p, JSON.stringify(Object.assign(JSON.parse(fs.readFileSync(p, "utf8")), { lastChange: new Date(when).toISOString() }), null, 1) + NL);
      const file = (how === "later") === (d === a) ? clock + 7200000 : when - 7200000;
      fs.utimesSync(path.join(d, "draft.json"), file / 1000, file / 1000);
    };
    edit(a, "the earlier change");
    edit(b, "the later change");
    clock += 60000;
    await B.t.tend(io, keys, true);
    clock += 3600000;
    await both(A, B, 2);
    const said = (r) => names(r).map((n) => n + ": " + JSON.parse(fs.readFileSync(path.join(r, n, "draft.json"), "utf8")).name);
    const want = JSON.stringify(["W: the later change", "W (LAPTOP-A): the earlier change"]);
    check(JSON.stringify(said(A.root)) === want && JSON.stringify(said(B.root)) === want,
      "lt24 a change made first and merged last gives way to the later one on both computers, kept beside it under its computer's name (the file of the first dated "
      + how + "): " + short({ a: said(A.root), b: said(B.root) }));
  }
  /* lt25: a catalog removed on one computer and worked on afterwards on the other, the removal merged last: the work stands on both. */
  {
    store.clear();
    const A = computer("A30"), B = computer("B30"), Q = "lt-cat-q30";
    const a = cat(A.root, "Q", Q);
    await both(A, B);
    const b = dirOfId(B.root, Q);
    A.t.removed(Q);
    fs.renameSync(a, path.join(A.bin, "Q"));
    const when = (clock += 3600000) - 60000;
    fs.writeFileSync(path.join(b, "draft.json"), draftText(Q, ["worked on since"]));
    fs.writeFileSync(path.join(b, "project.json"), JSON.stringify(Object.assign(JSON.parse(fs.readFileSync(path.join(b, "project.json"), "utf8")), { lastChange: new Date(when).toISOString() }), null, 1) + NL);
    await B.t.tend(io, keys, true);
    clock += 3600000;
    await both(A, B, 2);
    const has = (r) => names(r).map((n) => JSON.parse(fs.readFileSync(path.join(r, n, "draft.json"), "utf8")).name);
    check(has(A.root).join() === "worked on since" && has(B.root).join() === "worked on since" && !names(B.bin).length,
      "lt25 a removal made before the other computer's work and merged after it takes that work from neither: " + short({ a: has(A.root), b: has(B.root), bin: names(B.bin) }));
  }
  /* lt26: the page is told of every catalog another computer's work was written into, made or removed here, and of nothing else. */
  {
    store.clear();
    const A = computer("A31"), B = computer("B31"), V = "lt-cat-v31", at = (c, list) => c.landed.splice(0).map((d) => path.basename(d)).sort().join() === list;
    const a = cat(A.root, "V", V);
    await both(A, B);
    const first = at(B, "V") && at(A, "");
    fs.writeFileSync(path.join(a, "draft.json"), draftText(V, ["on A"]));
    await both(A, B);
    const later = at(B, "V") && at(A, "");
    fs.writeFileSync(path.join(a, "draft.json"), draftText(V, ["both on A"]));
    fs.writeFileSync(path.join(dirOfId(B.root, V), "draft.json"), draftText(V, ["both on B"]));
    await both(A, B, 2);
    const kept = names(A.root).filter((n) => n !== "V"), clash = kept.length === 1 && at(B, kept[0]) && at(A, [kept[0], "V"].sort().join());
    await both(A, B); /* the copy kept on both agreed */
    A.landed.length = B.landed.length = 0;
    A.t.removed(V);
    fs.renameSync(a, path.join(A.bin, "V"));
    await both(A, B);
    const gone = at(B, "V") && at(A, "");
    await both(A, B);
    check(first && later && clash && gone && at(A, "") && at(B, ""), "lt26 each catalog landed, landed over, kept beside another or removed here by another computer is told, and nothing else is: "
      + short({ first, later, clash, gone, kept }));
  }
  /* lt27: a removal is asked again just before the bin, what the team check waited for being long enough for a save or a publish. */
  {
    store.clear();
    const A = computer("A32"), B = computer("B32"), out = {};
    for (const how of ["written", "busy", "neither"]) {
      const N = "lt-cat-n32-" + how, a = cat(A.root, how, N);
      await both(A, B);
      const b = dirOfId(B.root, N);
      A.t.removed(N);
      fs.renameSync(a, path.join(A.bin, how));
      B.binWait = async () => { if (how === "written") fs.writeFileSync(path.join(b, "draft.json"), draftText(N, ["saved meanwhile"])); if (how === "busy") B.busy.push(b); };
      await A.t.tend(io, keys, true); await B.t.tend(io, keys, true);
      out[how] = fs.existsSync(b);
      B.binWait = null; B.busy.length = 0;
      store.clear();
    }
    check(out.written && out.busy && !out.neither, "lt27 a catalog written, or being written, while its removal waits stays out of the recycle bin, and one left alone goes: " + short(out));
  }
}
/* lp11: the copy the store carries, made and read back. */
async function copyCheck() {
  const at0 = path.join(LAB, "lp11-key-" + hex(3) + ".json"), at1 = path.join(LAB, "lp11-other-" + hex(3) + ".json");
  fs.writeFileSync(at0, JSON.stringify(await labLeadKey()));
  fs.writeFileSync(at1, JSON.stringify(await labLeadKey()));
  const team = "t-" + hex(8), rt = Relay.relayId(), teamKey = crypto.randomBytes(32);
  const record = { at: 1700000000000, by: "quill.lead@example.test" };
  const made = Studio.storeCopy(at0, labSecret(at0), { relays: [{ team, rt, epoch: 1, url: Relay.RELAY_URL, recovery: {}, made: record }], epochs: [{ team, epoch: 1, key: teamKey }] });
  const back = Studio.storeOpen(made.copy);
  const other = Studio.storeCopy(at1, labSecret(at1), {}).copy;
  let refused = false;
  try { Studio.storeOpen(Object.assign({}, made.copy, { der: other.der })); } catch { refused = true; }
  const text = JSON.stringify(made.copy);
  check(back.public === readKeyFile(at0).public && back.der === made.copy.der && !!back.relays && Buffer.from(back.relays[0].key).equals(teamKey)
    && !/pass/i.test(Object.keys(made.copy).join(",")) && !/"wrap"/.test(text) && refused && short(back.relays[0].made) === short(record),
    "lp11 the store's copy is the key and its teams' keys, plain inside the store's seal, read back whole; a copy whose private half is another key's is refused: "
    + short({ same: back.public === readKeyFile(at0).public, teamKey: !!back.relays, fields: Object.keys(made.copy), refused }));
}
/* lp6: a key to be taken and not taken writes nothing of this computer's own (a Studio over stand-ins: a store that is on, another
   Studio's place in the mirror, an adoption that fails). */
async function unadoptedCheck() {
  const ud = path.join(LAB, "lp6-" + hex(3));
  fs.mkdirSync(ud, { recursive: true });
  const CHAN = nodeRequire(path.join(PIN, "shell", "relay", "channel.cjs"));
  const vault = { available: () => true, seal: (t) => Buffer.from("v:" + t), open: (b) => Buffer.from(b).toString().slice(2) };
  const other = "k-" + "7".repeat(16), rt = hex(16), mine = "9".repeat(64);
  let adopted = 0;
  const ls = LS.createLeadStore({ userData: ud, vault, now: Date.now, L: Object.assign({}, ST, {
    storeLook: async (io) => ({ state: "on", keys: { k: "1".repeat(64), s: "2".repeat(64), rt, url: "https://relay.example/x", devices: [{ id: other }, { id: io.me.id }], rev: 1 }, store: {} }) }),
    SY: { storeChannelOptions: () => ({}), storeTeamDoc: () => ({}) },
    C: Object.assign({}, CHAN, { createChannel: () => ({ program: { loadTeamFile() {} }, start() {}, stop: async () => {}, kick() {} }) }), core: {},
    request: async () => ({ status: 500, bytes: Buffer.alloc(0) }), connect: () => null, relayOk: () => false, relayUrl: "https://relay.example/x",
    writeFile: (at, text) => fs.writeFileSync(at, text), provider: () => "microsoft",
    grant: async () => ({ why: "unreached" }), here: async () => ({ pub: mine, unspent: true }),
    rows: async () => ({ pub: mine, digest: "d", make: async () => ({ copy: { kind: "x" }, public: mine }) }),
    adopt: async () => { adopted++; return false; }, host: () => "LAB" });
  CHAN.diskIO(path.join(ud, LS.MIRROR_DIR, rt)).write(LS.placeRel(other), LS.placeText({ by: other, t: 5, gen: 1, pub: "4".repeat(64), copy: { kind: "x" }, host: "" }, "1".repeat(64)));
  await ls.look(true);
  const plan = await ls.tend();
  const own = CHAN.diskIO(path.join(ud, LS.MIRROR_DIR, rt)).read(LS.placeRel(ls.me().id));
  ls.stop();
  check(plan === "unadopted" && adopted === 1 && own === null, "lp6 a key to be taken and not taken writes nothing of this computer's own to the store: " + short({ plan, adopted, ownWritten: own !== null }));
}
/* lp14, lp15: a store over stand-ins whose look answers when told, and whose account holds a place of a later generation. */
async function genAndRestChecks() {
  const CHAN = nodeRequire(path.join(PIN, "shell", "relay", "channel.cjs")), other = "k-" + "7".repeat(16), theirs = "4".repeat(64);
  const vault = { available: () => true, seal: (t) => Buffer.from("v:" + t), open: (b) => Buffer.from(b).toString().slice(2) };
  const made = (tag, o) => {
    const ud = path.join(LAB, tag + "-" + hex(3)), rt = hex(16), h = { ud, pub: "9".repeat(64), gate: null, adopts: [] };
    fs.mkdirSync(ud, { recursive: true });
    h.ls = LS.createLeadStore({ userData: ud, vault, now: Date.now, L: Object.assign({}, ST, {
      storeLook: async (io) => { if (h.gate) await h.gate; return { state: "on", keys: { k: "1".repeat(64), s: "2".repeat(64), rt, url: "https://relay.example/x", devices: [{ id: other }, { id: io.me.id }], rev: 1 }, store: {} }; } }),
      SY: { storeChannelOptions: () => ({}), storeTeamDoc: () => ({}) },
      C: Object.assign({}, CHAN, { createChannel: () => ({ program: { loadTeamFile() {} }, start() {}, stop: async () => {}, kick() {} }) }), core: {},
      request: async () => ({ status: 500, bytes: Buffer.alloc(0) }), connect: () => null, relayOk: () => false, relayUrl: "https://relay.example/x",
      writeFile: (at, text) => fs.writeFileSync(at, text), provider: () => "microsoft",
      grant: async () => ({ why: "unreached" }), here: async () => ({ pub: h.pub, unspent: true }),
      rows: async () => ({ pub: h.pub, digest: "d", make: async () => ({ copy: { kind: "x" }, public: h.pub }) }),
      adopt: async (p, plan) => { h.adopts.push(plan); if (plan === "adopt") h.pub = p.pub; return o.lands(h.adopts.length); }, host: () => "LAB" });
    CHAN.diskIO(path.join(ud, LS.MIRROR_DIR, rt)).write(LS.placeRel(other), LS.placeText({ by: other, t: 5, gen: 3, pub: theirs, copy: { kind: "x" }, host: "" }, "1".repeat(64)));
    h.own = () => { const b = CHAN.diskIO(path.join(ud, LS.MIRROR_DIR, rt)).read(LS.placeRel(h.ls.me().id)); return b ? LS.placeRead(b.toString("utf8"), h.ls.me().id, "1".repeat(64)) : null; };
    return h;
  };
  /* The key lands and a team beside it does not, then all of it; and a Studio that ended between the key and its generation. */
  const half = made("lp14", { lands: (n) => (n === 1 ? "key" : true) });
  await half.ls.look(true);
  const first = await half.ls.tend(), genFirst = half.ls.state().gen, opened = half.ls.state().opened > 0, none = half.own();
  await half.ls.tend();
  const then = half.own();
  const ended = made("lp14b", { lands: () => true });
  ended.pub = theirs;
  await ended.ls.look(true);
  await ended.ls.tend();
  const after = ended.own();
  half.ls.stop(); ended.ls.stop();
  check(first === "unadopted" && genFirst === 3 && opened && none === null && !!then && then.gen === 3 && then.pub === theirs && !!after && after.gen === 3,
    "lp14 the account's key taken while a team beside it did not land: the key's generation is kept with it, and this computer's place is written at it, after a stop between the two as well: "
    + short({ first, genFirst, opened, wroteFirst: !!none, then: then && then.gen, after: after && after.gen }));
  if (ONLY === "lp14") return;
  /* A look under way as another account signs in. */
  const quiet = made("lp15", { lands: () => true });
  let open = null;
  quiet.gate = new Promise((r) => { open = r; });
  const under = quiet.ls.look(true);
  await wait(20);
  quiet.ls.rest();
  open();
  await under;
  const ran = quiet.ls.running(), wrote = quiet.own();
  await quiet.ls.look(false);
  const again = quiet.ls.running();
  quiet.ls.stop();
  check(!ran && wrote === null && again, "lp15 the store at rest, a look already under way opens no channel and writes nothing, and the next look runs it: " + short({ ran, wrote: !!wrote, again }));
}
/* lp8: PersonalStore read as the desk reads it, and a copy turned off by policy asks nothing of the service or the relay. */
async function policyChecks() {
  const KEY = "HKEY_LOCAL_MACHINE\\SOFTWARE\\Policies\\Etiuda";
  const text = (v) => KEY + "\r\n    Managed    REG_DWORD    0x1\r\n" + (v ? "    PersonalStore    REG_SZ    " + v + "\r\n" : "") + KEY + "\\Teams\r\n    PersonalStore    REG_SZ    on\r\n";
  const read = { off: LS.personalStoreFrom(text("off")), on: LS.personalStoreFrom(text("on")), unset: LS.personalStoreFrom(text("")) };
  const asked = [];
  const ud = path.join(LAB, "lp8-" + hex(3));
  fs.mkdirSync(ud, { recursive: true });
  const vault = { available: () => true, seal: (t) => Buffer.from("v:" + t), open: (b) => Buffer.from(b).toString().slice(2) };
  const ls = LS.createLeadStore({ userData: ud, vault, now: Date.now, L: Object.assign({}, ST, { storeLook: async () => { asked.push("look"); return { state: "unavailable", why: "offline" }; } }),
    SY: {}, C: {}, core: {}, request: async () => { asked.push("relay"); return { status: 500, bytes: Buffer.alloc(0) }; }, connect: () => null, relayOk: () => false,
    relayUrl: "https://relay.example/x", writeFile: (at, t) => fs.writeFileSync(at, t), keeper: () => { asked.push("keeper"); return null; },
    provider: () => "microsoft", grant: async () => { asked.push("grant"); return { why: "unreached" }; },
    host: () => "LAB",
    policy: () => ST.storePolicy(true, read.off, false) });
  const look = await ls.look(true);
  check(read.off === "off" && read.on === "on" && read.unset === undefined && look.state === "off" && asked.length === 0,
    "lp8 PersonalStore is read from the key's own values as the desk reads it, and a store policy turns off asks nothing of the service or the relay: "
    + short({ read, look, asked }));
}
async function serviceChecks() {
  const svc = service(), lic = svc.licence("quill-owner");
  const key = await labLeadKey(), at0 = path.join(LAB, "svc-key.json");
  fs.writeFileSync(at0, JSON.stringify(key));
  const svcUd = path.join(LAB, "svc-ud-" + hex(3));
  fs.mkdirSync(svcUd, { recursive: true });
  const signed = await signedIn(svc, svcUd, at0, "quill-owner"), open = openHere(svcUd, at0);
  const desk = keyPair(true), rt = Relay.relayId(), S = ST.pubOf(crypto.randomBytes(32).toString("hex"));
  const got = await Client.storeStudio(svc.ask, open, { desk: desk.pub, rt, store: S }, Date.now());
  const core = Engine.relayRules().core;
  const why = got.store ? core.storeCertWhy(got.store, desk.pub, Date.now(), [GRANT_ROOT_PUB]) : "none";
  check(!!signed && signed.ok === true && !!got.grant && got.grant.lead === S && !!got.store && got.store.desk === desk.pub && why === null,
    "ls1 a seated team leader's Studio is handed the store grant for S and a store certificate for its own key at the store, which the relay's rules accept: "
    + short({ signed: signed && signed.ok, why: got.why, grant: !!got.grant, certWhy: why }));
  if (ONLY === "ls1") return;
  const stranger = unlockKey(readKeyFile(at0), labSecret(at0));
  const nobody = Object.assign({}, stranger, (() => { const p = crypto.generateKeyPairSync("ed25519"); return { privateKey: p.privateKey, public: p.publicKey.export({ type: "spki", format: "der" }).subarray(-32).toString("hex") }; })());
  const unbound = await Client.storeStudio(svc.ask, nobody, { desk: keyPair(true).pub, rt: Relay.relayId(), store: S }, Date.now());
  /* The team leader's one seat, found by the person the Studio's key is bound to, freed and then put back as it was. */
  const mine = svc.db.raw.prepare("SELECT s.person AS person, s.proved_at AS proved_at FROM seats s JOIN bindings b ON b.person = s.person WHERE b.lead = ?").get(open.public);
  const freedRows = mine ? svc.db.raw.prepare("UPDATE seats SET proved_at = 0 WHERE person = ?").run(mine.person).changes : 0;
  const freed = await Client.storeStudio(svc.ask, open, { desk: desk.pub, rt, store: S }, Date.now());
  if (mine) svc.db.raw.prepare("UPDATE seats SET proved_at = ? WHERE person = ?").run(mine.proved_at, mine.person);
  check(unbound.why === "signin" && !unbound.store && freedRows === 1 && freed.why === "signin" && !freed.store,
    "ls2 a key bound to nobody, and a team leader whose one seat was freed, are refused \"signin\" and handed no certificate: " + short({ unbound, freedRows, freed }));
  if (ONLY === "ls2") return;
  svc.db.raw.prepare("UPDATE stores SET person = ? WHERE rt = ?").run(sha("someone else"), rt);
  const theirs = await Client.storeStudio(svc.ask, open, { desk: desk.pub, rt, store: S }, Date.now());
  check(theirs.why === "store" && !theirs.store, "ls3 a store kept for another person is refused \"store\": " + short(theirs));
  if (ONLY === "ls3") return;
  const rtE = Relay.relayId(), madeE = await Client.storeStudio(svc.ask, open, { desk: desk.pub, rt: rtE, store: S, company: true }, Date.now());
  svc.db.raw.prepare("UPDATE stores SET ended_at = ? WHERE rt IN (?, ?)").run(Date.now(), rtE, rt);
  const endedSame = await Client.storeStudio(svc.ask, open, { desk: desk.pub, rt: rtE, store: S, company: true }, Date.now());
  const endedKind = await Client.storeStudio(svc.ask, open, { desk: desk.pub, rt: rtE, store: S }, Date.now());
  const endedOtherS = await Client.storeStudio(svc.ask, open, { desk: desk.pub, rt: rtE, store: ST.pubOf(crypto.randomBytes(32).toString("hex")), company: true }, Date.now());
  const endedTheirs = await Client.storeStudio(svc.ask, open, { desk: desk.pub, rt, store: S }, Date.now());
  check(!!madeE.store && endedSame.why === "ended" && !endedSame.store && endedKind.why === "store" && endedOtherS.why === "store" && endedTheirs.why === "store",
    "ls4 an ended store of the same person, S and licence is refused \"ended\", while another kind, S or person stays \"store\": "
    + short({ made: !!madeE.store, endedSame, endedKind, endedOtherS, endedTheirs }));
  void lic;
}

/* The two computers and their desk. */
async function computers() {
  const world = await relayWorld(), svc = service(), lab = path.join(LAB, "e2e-" + hex(3));
  fs.mkdirSync(lab, { recursive: true });
  svc.licence("quill-lead");
  const shells = [], desks = [];
  try {
    const A = await computerA(world, svc, lab);
    shells.push(A.shell);
    const lsA = () => A.shell.mod.leadStoreOf();
    const aHeld = await lookUntil(A, async () => { const s = await A.shell.mod.leadStoreShown(); return !!s && s.held === true; }, 16);
    const lead1 = svc.kept("quill-lead", "lead"), own1 = svc.kept("quill-lead", "own"), wsA = A.shell.mod.workStoreOf();
    const aPlace = lsA().places().find((p) => p.by === lsA().me().id) || null;
    const aRow = aPlace ? JSON.stringify(aPlace.copy).length > 0 : false;
    const leadFiles = Object.keys(filesOf(path.join(A.ud, LS.LEAD_MIRROR_DIR))).filter((n) => n.indexOf("/desks/") > 0).map((n) => n.split("/").pop());
    const apart1 = !!lead1 && !!own1 && lead1 !== own1 && lsA().keys().rt === lead1 && wsA.keys().rt === own1 && leadFiles.join() === LS.PLACE_NAME && !wsA.places().length;
    check(apart1 && lsA().now().state === "on" && !!aPlace && aPlace.pub === A.lead.public && aPlace.gen === 1 && aRow && aHeld,
      "le1 computer A makes both copies, their keys kept by the service: the leader's with A's place in it and no catalog, the person's with no key in it, and they hold all it carries: "
      + short({ apart1, leadFiles, look: lsA().now(), place: aPlace && { gen: aPlace.gen, pub: aPlace.pub === A.lead.public }, held: aHeld }));
    if (ONLY === "le1") return;

    const B = await computerOf(world, svc, lab, "b", "quill-lead");
    shells.push(B.shell);
    const bAdopted = await lookUntil(B, async () => keyPub(B) === A.lead.public && !!K.keptTeam(B.teamsFile, A.teamId) && svcState(B).lead === A.lead.public, 20);
    const bKeys = (() => { try { return K.teamKeysOf(B.teamsFile, B.vault); } catch { return {}; } })();
    const aside = fs.readdirSync(B.ud).filter((n) => /^signing-key\.replaced-/.test(n));
    const bMade = (K.keptTeam(B.teamsFile, A.teamId) || {}).made || {};
    check(bAdopted && !!bKeys[A.teamId] && Buffer.from(bKeys[A.teamId][1]).equals(A.teamKey) && aside.length === 1
      && bMade.at === 1700000000000 && bMade.by === "quill.lead@example.test",
      "le2 computer B, signed in with the same account, has A's signing key in place of its own (copied aside), the team, its key and the record of its making, and its sign-in under that key: "
      + short({ adopted: bAdopted, key: keyPub(B) === A.lead.public, team: !!K.keptTeam(B.teamsFile, A.teamId), teamKey: !!bKeys[A.teamId], aside, lead: svcState(B).lead === A.lead.public, made: bMade }));
    if (ONLY === "le2") return;

    /* THE CATALOGS TRAVEL: B's catalogs folder was empty, and nothing is typed, chosen or imported there. */
    const catId = (projectOf(A.dir) || {}).id, bRoot = path.join(lab, "b-projects");
    const bGot = await lookUntil(B, async () => { const d = catalogsIn(bRoot)[catId]; return !!d && draftOf(d) === draftOf(A.dir); }, 20);
    const bCat = catalogsIn(bRoot)[catId] || "";
    const aEds = editionsOf(A.dir), bEds = bCat ? editionsOf(bCat) : [];
    const sameEdition = aEds.length === 1 && bEds.length === 1 && bEds[0] === aEds[0] && JSON.stringify(editionFiles(bCat, bEds[0])) === JSON.stringify(editionFiles(A.dir, aEds[0]));
    const travelling = (d) => Travel.travellingOf(projectOf(d));
    const rowAt = (d) => ((projectOf(d) || {}).teams || [])[0] || {};
    const ownKept = !!bCat && (projectOf(bCat) || {}).folder === null && !("place" in (projectOf(bCat) || {})) && rowAt(bCat).team === A.teamId && !("folder" in rowAt(bCat)) && !("sent" in rowAt(bCat)) && !!rowAt(A.dir).folder;
    check(bGot && !!bCat && JSON.stringify(travelling(bCat)) === JSON.stringify(travelling(A.dir)) && ownKept && draftOf(bCat) === draftOf(A.dir) && sameEdition,
      "lc1 B, its catalogs folder empty, has A's catalog after its look: project.json, the draft as A last saved it and A's latest edition, byte for byte: "
      + short({ got: bGot, folder: bCat && path.basename(bCat), editions: [aEds, bEds], project: JSON.stringify(projectOf(bCat)) === JSON.stringify(projectOf(A.dir)), same: sameEdition }));
    if (ONLY === "lc1") return;

    await Studio.addCard(A.dir, shelfOf(A.dir), "Second opening", "Good afternoon from the first computer.");
    const edited = draftOf(A.dir);
    const bEdit = await until(async () => { await lookUntil(A, async () => true, 1); await lookUntil(B, async () => true, 1); return draftOf(bCat) === edited; }, 30000);
    check(bEdit && !!edited && edited.indexOf("Second opening") >= 0, "lc2 a card added on A reaches B's draft: " + short({ arrived: bEdit }));
    if (ONLY === "lc2") return;

    /* B publishes, from the catalog it received. */
    const bMirror = K.relayMirror(B.teamsFile, (K.keptTeam(B.teamsFile, A.teamId).relay || {}).rt || A.rt);
    const teamThere = await until(async () => { await B.shell.fire("focus"); try { return !!(await heldTeam(bMirror, { key: B.keyAt })).team; } catch { return false; } }, 20000);
    const bDir = bCat;
    const pubB = await Studio.publishProject(bDir, { notes: "Edition two, from B.", teamsFile: B.teamsFile, leadKey: B.keyAt, teamKeys: K.teamKeysOf(B.teamsFile, B.vault), key: B.keyAt,
      passphrase: labSecret(B.keyAt) }).catch((e) => ({ error: String(e && e.message) }));
    /* The desk holds the team key as its wrap gave it (the wrap's own path is tests/relay-studio.mjs's) and a seat certificate on A's
       licence, as a real desk on the team receives from the service: what is judged here is that the leader's edition from B is taken,
       signed by the leader's key and sealed under the team's. */
    const D = deskProgram(world, lab, "desk", A.desk, { channel: { rt: A.rt, url: Relay.RELAY_URL, pin: () => ({ teamId: A.teamId, rt: A.rt, lead: { keyId: A.lead.keyId, public: A.lead.public } }),
      keyFor: (e) => (e === 1 ? A.teamKey : null), sealEpoch: () => 1, agree: agreeWith(A.desk.box),
      seat: deskSeat(A.desk.pub, { clock: () => world.R.clock.now, licence: svcState(A).licenceRef }) } });
    desks.push(D);
    D.ch.start();
    /* The edition is the catalog file B's publish wrote into its mirror; the desk takes it only signed by the leader's key, from the
       leader's place, sealed under a key the desk holds. */
    const ecName = fs.readdirSync(A.mirror).find((n) => /\.ec$/.test(n)) || "";
    const bEc = read(bMirror, ecName), aEc = read(A.mirror, ecName);
    const took = await until(async () => { await A.shell.fire("focus"); await B.shell.fire("focus"); await settle(D.ch); return !!bEc && read(D.mirror, ecName) === bEc; }, 30000);
    check(teamThere && !!pubB && !pubB.error && !!ecName && !!bEc && bEc !== aEc && took, "le3 B publishes to the team and a desk on the team, holding the team's key, takes B's edition: "
      + short({ teamThere, published: pubB && (pubB.error || "ok"), file: ecName, newEdition: !!bEc && bEc !== aEc, took, said: D.said.slice(-3), online: D.ch.online(), files: (() => { try { return fs.readdirSync(D.mirror); } catch { return null; } })(), relay: S2(world, A.rt) }));
    if (ONLY === "le3") return;

    const aNotice = await lookUntil(A, async () => { const s = await A.shell.mod.leadStoreShown(); return !!s && !!s.notice; }, 12);
    const shown = await A.shell.mod.leadStoreShown();
    check(aNotice && !!shown.notice && shown.notice.system === SYSTEM_HERE && Number.isFinite(shown.notice.at),
      "le4 A then holds the notice that a new computer signed in, with its system and when: " + short(shown && shown.notice && { system: shown.notice.system, at: shown.notice.at }));
    if (ONLY === "le4") return;

    /* Both of the person's Studios rename the team at once; each writes the team file through its own relay sync. */
    /* A team file that moved on between this read and the write (the other computer's rename already taken in) is read again, as a
       person's second press would: the write is refused locally, never signed over the newer one. */
    const named = async (c, name) => {
      const mirror = K.relayMirror(c.teamsFile, A.rt);
      for (let i = 0; ; i++) {
        const t = (await heldTeam(mirror, { key: c.keyAt })).team;
        try { await writeTeam(mirror, withName(t, name), { key: c.keyAt, passphrase: labSecret(c.keyAt) }); return t.rev; }
        catch (e) { if (i >= 3 || !/moved on since it was read/.test(String(e && e.message))) throw e; }
      }
    };
    const revA = await named(A, "Quillmoor from A"), revB = await named(B, "Quillmoor from B");
    const teamOf = async (c) => { try { return (await heldTeam(K.relayMirror(c.teamsFile, A.rt), { key: c.keyAt })).team; } catch { return null; } };
    const deskTeam = () => { try { return JSON.parse(read(path.join(lab, "desk"), world.C.TEAM_NAME)); } catch { return null; } };
    const agreed = await until(async () => {
      await A.shell.fire("focus"); await B.shell.fire("focus"); await settle(D.ch);
      const a = await teamOf(A), b = await teamOf(B), d = deskTeam();
      /* The names too: the Studio that gives way already holds its own write at the same later rev until it catches up. */
      return !!a && !!b && !!d && a.rev === b.rev && b.rev === d.rev && a.rev > Math.max(revA, revB) && a.name === b.name && b.name === d.name;
    }, 25000);
    const a2 = await teamOf(A), b2 = await teamOf(B), d2 = deskTeam();
    check(agreed && !!a2 && a2.name === b2.name && d2 && d2.name === a2.name, "le8 two Studios of one person write the team file at once: the relay takes one, the other gives way and catches up, "
      + "and the team file stands signed at one later revision on both and at the desk: " + short({ agreed, revs: [a2 && a2.rev, b2 && b2.rev, d2 && d2.rev], names: [a2 && a2.name, b2 && b2.name, d2 && d2.name] }));
    if (ONLY === "le8") return;

    /* Both computers change the catalog before they meet: A's change reaches the account while B is off line, then B's. */
    await lookUntil(B, async () => editionsOf(A.dir).length === 2 && draftOf(A.dir) === draftOf(bCat), 12);
    B.relayT.down = true;
    await Studio.addCard(A.dir, shelfOf(A.dir), "From the first", "Written on the first computer.");
    await lookUntil(A, async () => ((await A.shell.mod.leadStoreShown()) || {}).held === true, 12);
    await Studio.addCard(bCat, shelfOf(bCat), "From the second", "Written on the second computer.");
    await wait(50);
    B.relayT.down = false;
    /* On a computer: the original in place with the second computer's change, and the first's version kept beside it. */
    const bothKept = (root) => {
      const all = catalogsIn(root), orig = all[catId] ? draftOf(all[catId]) : "";
      const kept = Object.keys(all).filter((id) => id !== catId).map((id) => ({ id, draft: draftOf(all[id]) || "", name: path.basename(all[id]) }))
        .find((k) => k.draft.indexOf("From the first") >= 0 && k.draft.indexOf("From the second") < 0) || null;
      return { held: !!orig && orig.indexOf("From the second") >= 0 && orig.indexOf("From the first") < 0, kept };
    };
    const settledBoth = await until(async () => {
      await lookUntil(A, async () => true, 1); await lookUntil(B, async () => true, 1);
      const a = bothKept(path.dirname(A.dir)), b = bothKept(bRoot);
      return a.held && b.held && !!a.kept && !!b.kept;
    }, 40000);
    const aKept = bothKept(path.dirname(A.dir)), bKept = bothKept(bRoot);
    check(settledBoth && !!aKept.kept && !!bKept.kept && aKept.kept.id === bKept.kept.id && aKept.kept.name.indexOf(" (") > 0,
      "lc6 A and B each change the catalog before they meet: the later write stands in place on both, and the version that gave way is kept on both "
      + "as a catalog of its own, named for the computer that wrote it: " + short({ settled: settledBoth, a: aKept, b: bKept }));
    if (ONLY === "lc6") return;


    /* RETIRED (Item 7): le5 (Forget my other computers on A) and le10 (B offline while A forgot it, next online clears). */
    const freshPub = A.lead.public;
    await B.shell.done();
    const B2 = await computerOf(world, svc, lab, "b2", "quill-lead");
    shells.push(B2.shell);
    const bBack = await lookUntil(B2, async () => keyPub(B2) === freshPub && !!K.keptTeam(B2.teamsFile, A.teamId), 20);
    const b2Keys = (() => { try { return K.teamKeysOf(B2.teamsFile, B2.vault); } catch { return {}; } })();
    check(bBack && !!b2Keys[A.teamId] && Buffer.from(b2Keys[A.teamId][1]).equals(A.teamKey),
      "le11 a fresh Studio B2 signed in afterwards gets the store's key and the team back from the account: " + short({ back: bBack, teamKey: !!b2Keys[A.teamId] }));
    if (ONLY === "le11") return;
    const b2Root = path.join(lab, "b2-projects"), aLatest = editionsOf(A.dir).slice(-1)[0] || "";
    const b2Got = await lookUntil(B2, async () => { const d = catalogsIn(b2Root)[catId]; return !!d && editionsOf(d).length > 0 && draftOf(d) === draftOf(A.dir); }, 20);
    const b2Cat = catalogsIn(b2Root)[catId] || "", b2Eds = b2Cat ? editionsOf(b2Cat) : [];
    check(b2Got && editionsOf(A.dir).length === 2 && b2Eds.length === 1 && b2Eds[0] === aLatest
      && JSON.stringify(editionFiles(b2Cat, aLatest)) === JSON.stringify(editionFiles(A.dir, aLatest)),
      "lc3 only the latest edition travels: a fresh Studio B2 holds the catalog with the later edition alone, while A holds both: "
      + short({ got: b2Got, a: editionsOf(A.dir), b2: b2Eds }));
    if (ONLY === "lc3") return;
    /* A catalog missing from the folder without Remove (moved away by hand, another folder chosen, a share not reached) is no removal. */
    const b2Away = path.join(lab, "b2-moved");
    fs.renameSync(b2Cat, b2Away);
    await lookUntil(B2, async () => false, 2);
    const lsB2 = B2.shell.mod.workStoreOf();
    const b2Named = (() => { try { return JSON.parse(fs.readFileSync(path.join(B2.ud, LS.MIRROR_DIR, lsB2.keys().rt, "desks", lsB2.me().id, "catalogs.json"), "utf8")).items["f:" + catId + ".ec"] || null; } catch { return null; } })();
    check(!!b2Named && b2Named.h !== null && !!catalogsIn(path.dirname(A.dir))[catId],
      "lc7 a catalog missing from B2's folder without Remove is no removal: B2's place still names it, and A keeps it: " + short({ named: b2Named && { h: !!b2Named.h, by: b2Named.by } }));
    if (ONLY === "lc7") return;
    await B2.shell.done();

    /* A team key at the next number this computer holds for A's team (an earlier computer's change may have reached it through the store). */
    const nextEpoch = (c) => { let held = {}; try { held = K.teamKeysOf(c.teamsFile, c.vault)[A.teamId] || {}; } catch { held = {}; }
      return Math.max(0, ...Object.keys(held).map(Number).filter(Number.isInteger)) + 1; };
    /* ONE SIGN OUT (moved: was a shared computer, SharedComputer with Managed): a computer with no policy, signed in, and its store on. */
    /* S's catalogs folder is a synced one (under OneDrive), which RootHold names as needed. */
    const sName = path.join("OneDrive", "s");
    const S = await computerOf(world, svc, lab, sName, "quill-lead");
    shells.push(S.shell);
    const sIn = await lookUntil(S, async () => keyPub(S) === freshPub && !!K.keptTeam(S.teamsFile, A.teamId) && ((await S.shell.mod.leadStoreShown()) || {}).held === true, 20);
    const sRoot = path.join(lab, sName + "-projects"), sHad = Object.keys(catalogsIn(sRoot));
    const sMade = await Studio.newProject(sRoot, "Quillmoor Local", [{ code: "en", name: "English" }]);
    const sDraft = sMade && sMade.dir ? sMade.dir : sMade, sLocalId = (projectOf(sDraft) || {}).id;
    /* A change the account has not got: the relay takes no upload from S, and S holds a team key its place does not carry yet. */
    S.relayT.answer = async (m, u, h) => (String(m).toUpperCase() !== "GET" && h && h["etiuda-blob"] ? { status: 503, header: () => null, bytes: Buffer.from("{}") } : null);
    const sCatShown = await lookUntil(S, async () => ((await S.shell.mod.leadStoreShown()) || {}).held === true, 2);
    K.keepTeamKey(S.teamsFile, S.vault, A.teamId, nextEpoch(S), crypto.randomBytes(32));
    const sShown = await lookUntil(S, async () => ((await S.shell.mod.leadStoreShown()) || {}).held === true, 2);
    /* Another computer of the person makes a catalog, which reaches the account while S is off line. */
    S.relayT.down = true;
    const aWaitMade = await Studio.newProject(path.dirname(A.dir), "Quillmoor While Waiting", [{ code: "en", name: "English" }]);
    const aWaitId = (projectOf(aWaitMade && aWaitMade.dir ? aWaitMade.dir : aWaitMade) || {}).id;
    /* The key's hour of store/studio emptied: the looks so far stand one short of it, and a slow machine's extra round would be refused. */
    svc.db.raw.prepare("DELETE FROM hits WHERE bucket LIKE 'store/studio:lead:%'").run();
    const aWaitUp = await lookUntil(A, async () => ((await A.shell.mod.leadStoreShown()) || {}).held === true, 12);
    const sBefore = filesOf(sRoot);
    S.relayT.down = false;
    const sOut = await S.shell.ask("studio:licence-signout");
    S.relayT.answer = null;
    check(sIn && sHad.length === 2 && !sCatShown && !sShown && aWaitUp && !!sOut && !sOut.error && !sOut.signOut && svcState(S).by !== "signin" && fs.existsSync(path.join(S.ud, ".work-pending")),
      "le12 two changes the account has not got (the key's rows and a new catalog): Sign out waits for nothing and signs out at the press, the work to be set aside: "
      + short({ in: sIn, had: sHad.length, held: [sCatShown, sShown], by: svcState(S).by || null }));
    if (ONLY === "le12") return;

    /* The key's hour of store/studio emptied, as the hour passing would: this lab looks many times an hour more than a Studio does. */
    svc.db.raw.prepare("DELETE FROM hits WHERE bucket LIKE 'store/studio:lead:%'").run();
    await S.shell.done();
    const sWork = workAll(S.ud), sEpochs = Object.keys(K.teamKeysOf(S.teamsFile, S.vault)[A.teamId] || {});
    S.shell = await shellOf(world, svc, lab, sName, S.ud, S.keyAt, S.relayT);
    shells.push(S.shell);
    const sLeft = personLeft(S.ud), sAside = workAll(path.join(S.ud, "kept-work", labPerson("quill-lead"))), sGone = filesDiffer(sWork, sAside), sLic = await S.shell.ask("studio:licence");
    const sOutFiles = filesOf(sRoot);
    await S.shell.done();
    const Sb = await computerOf(world, svc, lab, sName, "quill-lead");
    shells.push(Sb.shell);
    const sBack = await lookUntil(Sb, async () => keyPub(Sb) === freshPub && !!K.keptTeam(Sb.teamsFile, A.teamId) && !!catalogsIn(sRoot)[aWaitId], 20);
    await lookUntil(Sb, async () => false, 3);
    /* Every file the catalogs folder held as the sign-out was pressed; the catalog made on the other computer meanwhile lands beside them. */
    const sInAll = filesOf(sRoot), sInFiles = Object.fromEntries(Object.keys(sBefore).map((k) => [k, sInAll[k]]));
    const sBackEpochs = Object.keys(K.teamKeysOf(Sb.teamsFile, Sb.vault)[A.teamId] || {}), sEpochsBack = sEpochs.length > 1 && sEpochs.every((e) => sBackEpochs.indexOf(e) >= 0);
    const aWaitLanded = !!aWaitId && !!catalogsIn(sRoot)[aWaitId];
    /* Moved: was `sLic.cleared === true`, the door's line after clearing; the door is now its ordinary one, and the answer carries no such field.
       Moved: was "its catalogs included ... and the catalogs back"; Sign out removes nothing from the catalogs folder. */
    check(!sLeft.length && Object.keys(sWork).length > 5 && filesSame(sWork, sAside) && sEpochsBack && !!sLic && sLic.by !== "signin" && !("cleared" in sLic) && !!sLocalId && sBack && Object.keys(sBefore).length > 4
      && filesSame(sBefore, sOutFiles) && filesSame(sBefore, sInFiles),
      "le13 signed out and in again on the same computer: every file of every catalog is exactly as it was, byte for byte over the whole catalogs folder, "
      + "while nothing of the person's stood in Studio's folder, all of it waiting whole in their own, the door is its ordinary one, and the sign-in gets the key, the team and every team key back: "
      + short({ left: sLeft, aside: sGone, epochs: sEpochsBack, by: sLic && sLic.by, files: Object.keys(sBefore).length, out: filesDiffer(sBefore, sOutFiles), in: filesDiffer(sBefore, sInFiles), back: sBack }));
    if (ONLY === "le13") return;
    /* lc16: S's catalogs folder is a synced one (RootHold needed). Another computer's catalog reaches the account while this one is off line, so
       the sign-out's own look is the first to meet it, with the account reached: nothing is written there, nor at the next start. */
    const lsS = Sb.shell.mod.workStoreOf(), sRt = lsS.keys().rt, aId = lsA().me().id;
    const sMet = () => { try { return !!JSON.parse(fs.readFileSync(path.join(Sb.ud, LS.MIRROR_DIR, sRt, "desks", aId, "catalogs.json"), "utf8")).items["f:" + aLateId + ".ec"]; } catch { return false; } };
    Sb.relayT.down = true;
    const aLateMade = await Studio.newProject(path.dirname(A.dir), "Quillmoor Late", [{ code: "en", name: "English" }]);
    const aLateId = (projectOf(aLateMade && aLateMade.dir ? aLateMade.dir : aLateMade) || {}).id;
    await lookUntil(A, async () => ((await A.shell.mod.leadStoreShown()) || {}).held === true, 12);
    const sQuiet = filesOf(sRoot), sMetBefore = sMet();
    Sb.relayT.down = false;
    await Sb.shell.ask("studio:licence-signout");
    const sMetNow = sMet(), sPressed = filesOf(sRoot);
    await Sb.shell.done();
    const Sc = await shellOf(world, svc, lab, sName, Sb.ud, Sb.keyAt, Sb.relayT);
    shells.push(Sc);
    const sStarted = filesOf(sRoot);
    check(RootHold.needed(sRoot) && !sMetBefore && sMetNow && filesSame(sQuiet, sPressed) && filesSame(sQuiet, sStarted) && aWaitLanded,
      "lc16 Sign out writes nothing to a synced catalogs folder, not even a catalog it meets at the account as it signs out, nor does the next start; "
      + "one sent while signed out lands at the next sign-in: " + short({ synced: RootHold.needed(sRoot), met: [sMetBefore, sMetNow], pressed: filesDiffer(sQuiet, sPressed), started: filesDiffer(sQuiet, sStarted), landed: aWaitLanded }));
    if (ONLY === "lc16") return;

    await Sc.done();

    /* OFF LINE with a change not on the account (moved: was a non-persistent desktop, NonPersistent). */
    /* Every computer of the person signs its store look with the one key they share, which a sign-out no longer ends while another holds
       it, and this lab looks many times an hour more than a Studio does: the key's hour of store/studio is emptied, as the hour passing would. */
    svc.db.raw.prepare("DELETE FROM hits WHERE bucket LIKE 'store/studio:lead:%'").run();
    const T = await computerOf(world, svc, lab, "t", "quill-lead");
    shells.push(T.shell);
    const tIn = await lookUntil(T, async () => keyPub(T) === freshPub && ((await T.shell.mod.leadStoreShown()) || {}).held === true, 20);
    T.relayT.down = true;
    const tRoot = path.join(lab, "t-projects"), tHad = Object.keys(catalogsIn(tRoot));
    /* Each catalog's mark as T holds it, what T's sign-in reads, and what the open of a fresh catalog answers; said only on a red, below. */
    const marksIn = () => Object.values(catalogsIn(tRoot)).map((d) => [path.basename(d), (projectOf(d) || {}).account || ""]);
    const probe = { hadMarks: marksIn(), by: svcState(T).by, person: svcState(T).signinPerson === labPerson("quill-lead"), holds: (() => { try { return T.shell.mod.holdBlocks(tRoot); } catch (e) { return "threw " + String(e && e.message).slice(0, 80); } })() };
    const tMade = await Studio.newProject(tRoot, "Quillmoor Offline", [{ code: "en", name: "English" }]);
    const tOffline = tMade && tMade.dir ? tMade.dir : tMade, tOfflineId = (projectOf(tOffline) || {}).id;
    const tOpened = await T.shell.ask("studio:open", tOffline);
    probe.open = tOpened && tOpened.error ? "error " + String(tOpened.error).slice(0, 160) : tOpened ? { account: tOpened.account || "", keys: Object.keys(tOpened).slice(0, 12).join(",") } : String(tOpened);
    probe.offlineMark = (projectOf(tOffline) || {}).account || "";
    K.keepTeamKey(T.teamsFile, T.vault, A.teamId, nextEpoch(T), crypto.randomBytes(32));
    /* The relay takes the calls and never answers them. */
    T.relayT.down = false;
    T.relayT.answer = () => new Promise(() => {});
    const tBefore = filesOf(tRoot), tAt = Date.now();
    const tOut = await T.shell.ask("studio:licence-signout"), tTook = Date.now() - tAt;
    check(tIn && !!tOut && !tOut.error && !tOut.signOut && svcState(T).by !== "signin" && fs.existsSync(path.join(T.ud, ".work-pending")) && tTook < 25000,
      /* Moved: was "... signs out and clears", then a question asked first. */
      "le14 off line with a change not on the account: Sign out asks nothing, signs out and has the work set aside, a relay that never answers held to its bound: "
      + short({ in: tIn, by: svcState(T).by || null, seconds: Math.round(tTook / 1000) }));
    if (ONLY === "le14") return;
    T.relayT.answer = null; T.relayT.down = true;
    await T.shell.done();
    T.shell = await shellOf(world, svc, lab, "t", T.ud, T.keyAt, T.relayT);
    shells.push(T.shell);
    const tLeft = catalogsIn(tRoot), tAfter = filesOf(tRoot);
    check(tHad.length >= 3 && !!tOfflineId && Object.keys(tLeft).length === tHad.length + 1 && Object.keys(tBefore).length > 4 && filesSame(tBefore, tAfter),
      "lc5 signed out off line without the changes: started again, every catalog stays, every file byte for byte as it was: "
      + short({ had: tHad.length, left: Object.keys(tLeft).length, files: Object.keys(tBefore).length, differ: filesDiffer(tBefore, tAfter) }));
    if (ONLY === "lc5") return;

    /* ONE COMPUTER, TWO PEOPLE: T, signed out, holds the catalog the person's account never got; a catalog is made there while nobody is
       signed in, and one stands there naming the person's account, as one landed from their store does. Another person signs in on T:
       none of the three reaches the other person's store and each stays as it was, while a catalog they make there travels as theirs. */
    const madeIn = async (name) => { const m = await Studio.newProject(tRoot, name, [{ code: "en", name: "English" }]); return m && m.dir ? m.dir : m; };
    const tBetween = await madeIn("Quillmoor Between"), tMarked = await madeIn("Quillmoor Marked");
    const quillMark = Travel.accountMark(labPerson("quill-lead")), otherMark = Travel.accountMark(labPerson("quill-other"));
    fs.writeFileSync(path.join(tMarked, "project.json"), JSON.stringify(Object.assign(JSON.parse(fs.readFileSync(path.join(tMarked, "project.json"), "utf8")),
      { account: quillMark }), null, 1) + NL);
    const bytesOf = (d) => { try { return fs.readFileSync(path.join(d, "project.json"), "utf8") + NL + draftOf(d); } catch { return null; } };
    const others = [tLeft[tOfflineId], tBetween, tMarked], othersWere = others.map(bytesOf);
    await T.shell.done();
    svc.licence("quill-other");
    const O = await computerOf(world, svc, lab, "t", "quill-other");
    shells.push(O.shell);
    const lsO = () => O.shell.mod.workStoreOf();
    const oIn = await lookUntil(O, async () => ((await O.shell.mod.leadStoreShown()) || {}).held === true, 40);
    const listedIds = async () => { const l = await O.shell.ask("studio:projects"); return (l && Array.isArray(l.projects) ? l.projects : []).map((p) => p.id); };
    const oListed = await listedIds(), theirsOpen = await O.shell.ask("studio:open", tMarked);
    const quillIds = Object.entries(catalogsIn(tRoot)).filter(([, d]) => (projectOf(d) || {}).account === quillMark).map(([id]) => id);
    const betweenId = (projectOf(tBetween) || {}).id, betweenWas = (projectOf(tBetween) || {}).account;
    const oFresh = await madeIn("Elsewhere Fresh"), oFreshId = (projectOf(oFresh) || {}).id;
    await O.shell.ask("studio:open", oFresh);
    const oNamed = () => { try { return JSON.parse(fs.readFileSync(path.join(O.ud, LS.MIRROR_DIR, lsO().keys().rt, "desks", lsO().me().id, "catalogs.json"), "utf8")).items || {}; } catch { return {}; } };
    const oTravels = await lookUntil(O, async () => !!oNamed()["f:" + oFreshId + ".ec"], 20);
    const oHas = oNamed(), oRt = lsO().keys() ? lsO().keys().rt : "";
    const keptOut = others.every((d, i) => !!d && !oHas["f:" + (projectOf(d) || {}).id + ".ec"] && bytesOf(d) === othersWere[i]);
    const oMark = (projectOf(oFresh) || {}).account;
    const seesNone = quillIds.length >= 3 && quillIds.every((id) => oListed.indexOf(id) < 0) && !!theirsOpen && !!theirsOpen.error;
    check(oIn && oTravels && keptOut && seesNone && !!oRt && oMark === otherMark && oMark !== quillMark,
      "lc8 another account signs in on the same Windows login: the first account's catalogs are not listed, do not open, stay byte for byte as they were "
      + "and never reach the second account's store, nor does one made while nobody was signed in; one the second account makes and opens travels as theirs: "
      + short({ in: oIn, look: lsO().now(), running: lsO().running(), travels: oTravels, keptOut, theirs: quillIds.length, listed: oListed.length, seen: quillIds.filter((id) => oListed.indexOf(id) >= 0),
        opened: theirsOpen && (theirsOpen.error ? "refused" : "opened"), marked: oMark === otherMark }));
    /* A red here has never reproduced off the hosted runner, so when the first account holds fewer than three catalogs the run says
       what each catalog was marked, what the sign-in read and what the open answered. */
    if (quillIds.length < 3) console.log("  lc8 names its red " + JSON.stringify(Object.assign({}, probe, { quill: quillMark.slice(0, 8), other: otherMark.slice(0, 8),
      hadMarks: probe.hadMarks.map(([n, m]) => n + "=" + m.slice(0, 8)), offlineMark: probe.offlineMark.slice(0, 8), now: marksIn().map(([n, m]) => n + "=" + m.slice(0, 8)) })));
    if (ONLY === "lc8") return;

    /* lc15: a catalog marked to no account (made while nobody was signed in) is listed, and its first open marks it to the account that opens it. */
    const betweenOpen = await O.shell.ask("studio:open", tBetween), betweenNow = (projectOf(tBetween) || {}).account;
    check(!!betweenId && oListed.indexOf(betweenId) >= 0 && !betweenWas && !!betweenOpen && !betweenOpen.error && betweenNow === otherMark,
      "lc15 a catalog marked to no account is listed, and its first open marks it to the account that opens it: "
      + short({ listed: oListed.indexOf(betweenId) >= 0, was: betweenWas || null, now: betweenNow === otherMark ? "this account" : betweenNow || null }));
    if (ONLY === "lc15") return;

    /* lc17: the first account's synced catalog with its mark taken away, after this account's first merge here has listed what it found:
       the first account's record, set aside with its work, still names it. */
    const quillKnows = (() => { try { return JSON.parse(fs.readFileSync(path.join(O.ud, Kept.KEPT_DIR, labPerson("quill-lead"), LS.STATE_NAME), "utf8")).cat.ledger; } catch { return {}; } })();
    const lostId = quillIds.find((id) => quillKnows["f:" + id + ".ec"] && quillKnows["f:" + id + ".ec"].h) || "", lost = lostId ? catalogsIn(tRoot)[lostId] : "";
    const lostWas = lost ? fs.readFileSync(path.join(lost, "project.json"), "utf8") : "";
    if (lost) { const p = JSON.parse(lostWas); delete p.account; fs.writeFileSync(path.join(lost, "project.json"), JSON.stringify(p, null, 1) + NL); }
    const lostBytes = lost ? bytesOf(lost) : null, lostListed = (await listedIds()).indexOf(lostId) >= 0;
    const lostOpen = lost ? await O.shell.ask("studio:open", lost) : null;
    const lostSent = await lookUntil(O, async () => !!oNamed()["f:" + lostId + ".ec"], 3);
    check(!!lostId && !lostListed && !!lostOpen && !!lostOpen.error && !lostSent && bytesOf(lost) === lostBytes,
      "lc17 a catalog marked to nobody that another account's record here names is that account's: not listed, not opened, left as it is and never sent to this account's store: "
      + short({ found: !!lostId, listed: lostListed, opened: !!lostOpen && !lostOpen.error, sent: lostSent, same: !!lost && bytesOf(lost) === lostBytes }));
    if (lost) fs.writeFileSync(path.join(lost, "project.json"), lostWas);
    if (ONLY === "lc17") return;

    /* lc9: Remove of a second folder of a catalog's id, or of another account's catalog, is no removal of the catalog; Remove of the
       catalog itself is. Read at once from the store's state, before any merge takes it. */
    const removing = () => { const c = lsO().state().cat; return c && Array.isArray(c.removing) ? c.removing : []; };
    const freshItem = "f:" + oFreshId + ".ec", markedItem = "f:" + (projectOf(tMarked) || {}).id + ".ec";
    const oDup = path.join(tRoot, path.basename(oFresh) + " copy");
    fs.cpSync(oFresh, oDup, { recursive: true });
    const dupOut = await O.shell.ask("studio:project-remove", oDup);
    const afterDup = removing().slice();
    const markedOut = await O.shell.ask("studio:project-remove", tMarked);
    const afterMarked = removing().slice();
    const freshOut = await O.shell.ask("studio:project-remove", oFresh);
    const afterFresh = removing().slice();
    check(!!dupOut && dupOut.removed === true && afterDup.indexOf(freshItem) < 0 && !!markedOut && markedOut.removed !== true && fs.existsSync(tMarked)
      && afterMarked.indexOf(markedItem) < 0 && !!freshOut && freshOut.removed === true && afterFresh.indexOf(freshItem) >= 0,
      "lc9 Remove of a second folder of a catalog's id sends no removal, Remove of another account's catalog is refused and sends none, and Remove of the catalog itself sends one: "
      + short({ dup: afterDup, marked: afterMarked, fresh: afterFresh }));
    if (ONLY === "lc9") return;

    /* lc14: a catalog removed on another computer goes to the recycle bin here only where Remove would take it: not one whose own team
       folder sits inside it (its team's file not yet written), nor one holding a team's file deeper than the walk reads. */
    const troot = path.join(lab, "trash-projects");
    const tmade = async (name) => { const m = await Studio.newProject(troot, name, [{ code: "en", name: "English" }]); return m && m.dir ? m.dir : m; };
    const tPlain = await tmade("Trash Plain"), tFolder = await tmade("Trash Folder"), tDeep = await tmade("Trash Deep");
    const tTeam = path.join(tFolder, "desk", "team");
    fs.mkdirSync(tTeam, { recursive: true });
    fs.writeFileSync(path.join(tFolder, "project.json"), JSON.stringify(Object.assign({}, projectOf(tFolder), { folder: tTeam }), null, 2) + NL);
    const tFile = path.join(tDeep, "a", "b", "c", "d", "e", "team");
    fs.mkdirSync(tFile, { recursive: true });
    fs.writeFileSync(path.join(tFile, "etiuda-team.json"), "{}" + NL);
    const tr = { plain: await O.shell.mod.catalogTrashable(tPlain), folder: await O.shell.mod.catalogTrashable(tFolder), deep: await O.shell.mod.catalogTrashable(tDeep) };
    const bin = O.shell.mod.leadStoreCatalogs(Engine), tOwn = path.join(tRoot, "Trash Own");
    fs.cpSync(tPlain, tOwn, { recursive: true });
    tr.moved = [await bin.trash(tOwn, () => false), fs.existsSync(tOwn), await bin.trash(tOwn, () => true), fs.existsSync(tOwn)].join();
    check(tr.plain === true && tr.folder === false && tr.deep === false && tr.moved === "false,true,true,false",
      "lc14 a removal from another computer takes a catalog only where Remove would: none whose team folder sits inside it, at any depth, and none that is no longer as it was read: " + short(tr));
    if (ONLY === "lc14") return;

    await O.shell.done();

    /* The checks of computers that sign in with keys of their own, last, so the person's three keys at the service are still the ones
       Forget my other computers met (the service keeps a person's latest three). */
    /* A team leader whose one seat was freed signs in on another computer: the copy stands, and still nothing reaches it.
       The seat is found by the person N's key is bound to, and put back as it was. */
    const N = await computerOf(world, svc, lab, "n", "quill-lead");
    shells.push(N.shell);
    const seatN = svc.db.raw.prepare("SELECT s.person AS person, s.proved_at AS proved_at FROM seats s JOIN bindings b ON b.person = s.person WHERE b.lead = ?").get(N.lead.public);
    const freedN = seatN ? svc.db.raw.prepare("UPDATE seats SET proved_at = 0 WHERE person = ?").run(seatN.person).changes : 0;
    await lookUntil(N, async () => false, 3);
    if (seatN) svc.db.raw.prepare("UPDATE seats SET proved_at = ? WHERE person = ?").run(seatN.proved_at, seatN.person);
    const lsN = N.shell.mod.leadStoreOf();
    check(freedN === 1 && !!lsN.now() && lsN.now().state === "paused" && lsN.now().why === "signin" && !lsN.running() && keyPub(N) === N.lead.public && !K.relayTeams(N.teamsFile).length,
      "le6 a team leader whose one seat was freed signs in on another computer: the service refuses the store, no session opens, and no key or team of the store"
      + " reaches it: " + short({ freedN, look: lsN.now(), running: lsN.running(), ownKey: keyPub(N) === N.lead.public, teams: K.relayTeams(N.teamsFile).length }));
    if (ONLY === "le6") return;

    const C = await computerOf(world, svc, lab, "c", "quill-lead", { stale: true });
    shells.push(C.shell);
    await lookUntil(C, async () => false, 2);
    const staleSaid = await C.shell.mod.leadStoreShown(), staleOwn = keyPub(C) === C.lead.public;
    const E = await computerOf(world, svc, lab, "e", "quill-lead", { noComputer: true });
    shells.push(E.shell);
    await lookUntil(E, async () => false, 2);
    const noneSaid = await E.shell.mod.leadStoreShown(), eLic = await E.shell.ask("studio:licence");
    BROWSER.sub = "quill-lead"; BROWSER.then = ""; BROWSER.pages = [];
    const cIn = await C.shell.ask("studio:licence-signin", "microsoft");
    const cTook = await lookUntil(C, async () => keyPub(C) === freshPub && !!K.keptTeam(C.teamsFile, A.teamId), 20), cSaid = await C.shell.mod.leadStoreShown();
    check(!!staleSaid && staleSaid.line === "signin" && staleOwn && !!noneSaid && noneSaid.line === "signin" && eLic && eLic.by === "signin" && keyPub(E) === E.lead.public
      && !!cIn && !cIn.error && cTook && !cSaid.line,
      "le7 a sign-in older than an hour, and one from before the computer had a key of its own: both stay signed in with their own signing key and Account says a sign-in is needed, "
      + "after which the account's key and team are here: " + short({ lines: [staleSaid && staleSaid.line, noneSaid && noneSaid.line, cSaid && cSaid.line], staleOwn, by: eLic && eLic.by, in: cIn && cIn.error, cTook }));
    if (ONLY === "le7") return;

    /* SYNC OFF, AND THE LEADER LEADS FROM A SECOND COMPUTER: P, managed, PersonalStore off; Q, the same policy and another account, which leads
       no team. */
    const OFF = "HKEY_LOCAL_MACHINE\\SOFTWARE\\Policies\\Etiuda\r\n    Managed    REG_DWORD    0x1\r\n    PersonalStore    REG_SZ    off\r\n";
    const P = await computerOf(world, svc, lab, "p", "quill-lead", { policy: OFF });
    shells.push(P.shell);
    const pTook = await lookUntil(P, async () => keyPub(P) === freshPub && !!K.keptTeam(P.teamsFile, A.teamId) && ((await P.shell.mod.leadStoreShown()) || {}).held === true, 20);
    const pMirror = pTook ? K.relayMirror(P.teamsFile, A.rt) : "";
    const pTeam = pTook && await until(async () => { await P.shell.fire("focus"); try { return !!(await heldTeam(pMirror, { key: P.keyAt })).team; } catch { return false; } }, 20000);
    if (pTeam) await named(P, "Quillmoor from P");
    const pLeads = pTeam && await until(async () => { await P.shell.fire("focus"); await A.shell.fire("focus"); return ((await teamOf(A)) || {}).name === "Quillmoor from P"; }, 25000);
    const pWhy = await P.shell.mod.leadStoreOf().confirmed();
    svc.licence("quill-idle");
    const Q = await computerOf(world, svc, lab, "q", "quill-idle", { policy: OFF });
    shells.push(Q.shell);
    await lookUntil(Q, async () => false, 1);
    const pSaid = await P.shell.mod.leadStoreShown(), qSaid = await Q.shell.mod.leadStoreShown(), pWork = P.shell.mod.workStoreOf().now().state;
    const pCats = Object.keys(catalogsIn(path.join(lab, "p-projects"))).length;
    check(pTook && pLeads && pWhy === "" && pWork === "off" && pCats === 0 && !!pSaid && pSaid.stays === true && !pSaid.line && !!qSaid && qSaid.stays === false,
      "le9 sync off by policy on the person's second computer: signed in there, it has the signing key and the team, writes the team's file as its leader, which the first computer takes, and may make a team,"
      + " while no catalog comes; the policy's line is said only where it leads a team: " + short({ pTook, pTeam, pLeads, pWhy, pWork, pCats, stays: [pSaid && pSaid.stays, qSaid && qSaid.stays] }));
    if (ONLY === "le9") return;

    /* le15: where the account holds none of it, Sign out keeps it. P, PersonalStore off by policy, with a catalog of its own; E, never
       handed the copies' keys. */
    const pMade = await Studio.newProject(path.join(lab, "p-projects"), "Quillmoor Policy", [{ code: "en", name: "English" }]);
    const pCat = pMade && pMade.dir ? pMade.dir : pMade, pCatId = (projectOf(pCat) || {}).id;
    await lookUntil(P, async () => false, 1);
    await lookUntil(A, async () => false, 2);
    const pOut = await P.shell.ask("studio:licence-signout");
    const eOut = await E.shell.ask("studio:licence-signout");
    const kept15 = (c, out, pub) => !!out && !out.error && !out.signOut && svcState(c).by !== "signin" && fs.existsSync(path.join(c.ud, ".work-pending"))
      && keyPub(c) === pub;
    const pStays = !!pCatId && !!catalogsIn(path.join(lab, "p-projects"))[pCatId] && !catalogsIn(path.dirname(A.dir))[pCatId];
    check(kept15(P, pOut, freshPub) && K.relayTeams(P.teamsFile).length > 0 && pStays && kept15(E, eOut, E.lead.public),
      "le15 sync off by machine policy, or the copies' keys never handed here: Sign out signs out at once and keeps the key, the team and the "
      + "catalogs here, set aside for the account, and no catalog of the policy's computer reaches the account: " + short({ catalogStays: pStays, policy: [pOut && (pOut.error || pOut.signOut || pOut.by), svcState(P).by, fs.existsSync(path.join(P.ud, ".work-pending")), keyPub(P) === freshPub],
        unhanded: [eOut && (eOut.error || eOut.signOut || eOut.by), svcState(E).by, fs.existsSync(path.join(E.ud, ".work-pending")), keyPub(E) === E.lead.public] }));
    if (ONLY === "le15") return;

    /* le16: missing signing key on this computer signs out silently and keeps teams, set aside for the account. */
    const K0 = await computerOf(world, svc, lab, "k", "quill-lead", { leads: true });
    shells.push(K0.shell);
    fs.rmSync(K0.keyAt, { force: true });
    const kOut = await K0.shell.ask("studio:licence-signout");
    check(!!kOut && !kOut.error && !kOut.signOut
      && svcState(K0).by !== "signin" && fs.existsSync(path.join(K0.ud, ".work-pending")) && K.relayTeams(K0.teamsFile).length > 0,
      "le16 missing signing key here on Sign out keeps teams and signs out silently, set aside for the account: "
      + short({ by: svcState(K0).by, aside: fs.existsSync(path.join(K0.ud, ".work-pending")), teams: K.relayTeams(K0.teamsFile).length }));
    if (ONLY === "le16") return;

    /* le17: no keyring available on Sign out keeps key and teams silently, set aside for the account. */
    const NO_KEYRING = { isEncryptionAvailable: () => false, encryptString: () => { throw new Error("no keyring"); }, decryptString: () => { throw new Error("no keyring"); } };
    const Kr = await computerOf(world, svc, lab, "kr", "quill-lead", { leads: true, safeStorage: NO_KEYRING, platform: "win32" });
    shells.push(Kr.shell);
    await lookUntil(Kr, async () => false, 2);
    const krShown = await Kr.shell.mod.leadStoreShown();
    /* The same with the platform Linux: the line is the keyring's. On Windows, which this computer is, it is Windows' own. */
    const Kl = await computerOf(world, svc, lab, "kl", "quill-lead", { safeStorage: NO_KEYRING, platform: "linux" });
    shells.push(Kl.shell);
    await lookUntil(Kl, async () => false, 2);
    const klShown = await Kl.shell.mod.leadStoreShown();
    const krOut = await Kr.shell.ask("studio:licence-signout");
    check(!!krShown && krShown.line === "windows-seal" && !!klShown && klShown.line === "keyring" && !!krOut && !krOut.error && !krOut.signOut && svcState(Kr).by !== "signin"
      && fs.existsSync(path.join(Kr.ud, ".work-pending")) && keyPub(Kr) === Kr.lead.public && K.relayTeams(Kr.teamsFile).length > 0,
      "le17 no keyring: Account's store line says so (the keyring's on Linux, Windows' own on Windows), not a blocked step, and Sign out keeps the key and teams silently, set aside for the account: "
      + short({ line: [krShown && krShown.line, klShown && klShown.line], by: svcState(Kr).by, aside: fs.existsSync(path.join(Kr.ud, ".work-pending")), key: keyPub(Kr) === Kr.lead.public }));
    if (ONLY === "le17") return;

    /* le18: admin session (no store) on Sign out keeps key and teams silently, set aside for the account. */
    const Ad = await computerOf(world, svc, lab, "ad", "quill-lead", { leads: true });
    shells.push(Ad.shell);
    fs.writeFileSync(path.join(Ad.ud, "licence-service.json"), JSON.stringify(Object.assign({}, svcState(Ad), { by: "admin", admin: true })));
    const adOut = await Ad.shell.ask("studio:licence-signout");
    check(!!adOut && !adOut.error && !adOut.signOut && svcState(Ad).by !== "admin"
      && fs.existsSync(path.join(Ad.ud, ".work-pending")) && keyPub(Ad) === Ad.lead.public && K.relayTeams(Ad.teamsFile).length > 0,
      "le18 admin session (no store) on Sign out keeps the key and teams silently, set aside for the account: "
      + short({ by: svcState(Ad).by, aside: fs.existsSync(path.join(Ad.ud, ".work-pending")), key: keyPub(Ad) === Ad.lead.public }));
    if (ONLY === "le18") return;
  } finally {
    for (const d of desks) { try { await d.ch.stop(); } catch { /* not started */ } }
    for (const s of shells) { try { await s.done(); } catch { /* already gone */ } }
  }
}

async function companyCheck() {
  const world = await relayWorld(), svc = service(), lab = path.join(LAB, "co-" + hex(3));
  fs.mkdirSync(lab, { recursive: true });
  const lic = svc.licence("quill-co");
  const COMP = "HKEY_LOCAL_MACHINE\\SOFTWARE\\Policies\\Etiuda\r\n    Managed    REG_DWORD    0x1\r\n    PersonalStore    REG_SZ    company\r\n";
  const shells = [];
  try {
    const CO = await computerOf(world, svc, lab, "co1", "quill-co", { policy: COMP });
    shells.push(CO.shell);
    const on1 = await lookUntil(CO, async () => CO.shell.mod.workStoreOf().now().state === "on", 16);
    const coRt = svc.kept("quill-co", "company"), row = coRt ? svc.db.raw.prepare("SELECT licence FROM stores WHERE rt = ?").get(coRt) : null;
    const CO2 = await computerOf(world, svc, lab, "co2", "quill-co", { policy: COMP });
    shells.push(CO2.shell);
    const on2 = await lookUntil(CO2, async () => CO2.shell.mod.workStoreOf().now().state === "on", 16);
    check(on1 && !!row && row.licence === lic.id && on2,
      "le19 PersonalStore company on a managed computer sends company on store/studio so the store binds to the licence and a second Studio joins it: "
      + short({ on1, row, licId: lic.id, on2, s1: CO.shell.mod.workStoreOf().now(), s2: CO2.shell.mod.workStoreOf().now() }));
  } finally {
    for (const s of shells) { try { await s.done(); } catch { /* already gone */ } }
  }
}

/* kw1: the move itself (src/kept-work.cjs), over plain files: one that will not move puts all of it back, and a stop part way goes on at the
   next start without taking the account come in for the one gone. */
function keptWorkChecks() {
  const ud = path.join(LAB, "kw-" + hex(3)), P1 = "1".repeat(32), P2 = "2".repeat(32), at = (...n) => path.join(ud, ...n);
  fs.mkdirSync(at("relay"), { recursive: true });
  const put = (f, t) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, t); }, read = (f) => { try { return fs.readFileSync(f, "utf8"); } catch { return null; } };
  const NAMES = new Set(["teams.json", "relay", "team-revs.json"]), STATE = ["licence-service.json", "signin-token.json"];
  const mover = () => Kept.workMover({ ud, names: (n) => NAMES.has(n) || /^signing-key.*\.json$/.test(n), fields: ["handover"], state: STATE,
    read: () => { const t = read(at("studio.json")); return t ? JSON.parse(t) : null; }, write: (d) => put(at("studio.json"), JSON.stringify(d)) });
  const one = { "signing-key.json": "k1", "teams.json": "t1", "relay/a.json": "m1", "work-owner.json": JSON.stringify({ person: P1 }), "licence-service.json": "s1", "signin-token.json": "x1" };
  for (const n of Object.keys(one)) put(at(n), one[n]);
  put(at("studio.json"), JSON.stringify({ root: "r", handover: { team: "t" } }));
  for (const [n, t] of [["signing-key.json", "k2"], ["work-owner.json", JSON.stringify({ person: P2 })], ["licence-service.json", "s2"]]) put(at("kept-work", P2, n), t);
  const here = () => Object.keys(one).every((n) => read(at(n)) === one[n]);
  const rename = fs.renameSync, failing = (name, dir) => { fs.renameSync = (a, b) => { if (path.basename(a) === name && (!dir || path.dirname(b) === dir)) throw Object.assign(new Error("held"), { code: "EPERM" }); return rename(a, b); }; };
  let undone = false, resumed = false, back = false, stopped = false;
  try {
    Kept.moveAtNextStart(ud, P1, P2);
    failing("teams.json");
    mover().settle();
    undone = here() && !fs.existsSync(at(".work-pending")) && JSON.parse(read(at("studio.json"))).handover.team === "t" && read(at("kept-work", P2, "signing-key.json")) === "k2";
    /* The second account's key stops its coming in: at the next start it goes on. */
    Kept.moveAtNextStart(ud, P1, P2);
    failing("signing-key.json", ud);
    mover().settle();
    const half = read(at("signing-key.json")) === null && read(at("licence-service.json")) === "s1" && fs.existsSync(at(".work-pending"));
    fs.renameSync = rename;
    mover().settle();
    resumed = half && read(at("signing-key.json")) === "k2" && read(at("licence-service.json")) === "s2" && read(at("signin-token.json")) === null && !fs.existsSync(at("teams.json"))
      && read(at("kept-work", P1, "signing-key.json")) === "k1" && read(at("kept-work", P1, "relay", "a.json")) === "m1" && JSON.parse(read(at("studio.json"))).handover === undefined;
    /* Stopped as the rows leave studio.json: the folder already holds them and the owner's record still stands here, so the next start goes on. */
    Kept.moveAtNextStart(ud, P2, P1);
    put(at("studio.json"), JSON.stringify({ root: "r", handover: { team: "t2" } }));
    const cutAt = ud + "-cut";
    let stopOk = false;
    Kept.workMover({ ud, names: (n) => NAMES.has(n) || /^signing-key.*\.json$/.test(n), fields: ["handover"], state: STATE, read: () => JSON.parse(read(at("studio.json"))),
      write: (d) => { put(at("studio.json"), JSON.stringify(d)); if (!stopOk) { stopOk = fs.existsSync(at("work-owner.json")) && /t2/.test(read(at("kept-work", P2, "studio-fields.json")) || ""); fs.cpSync(ud, cutAt, { recursive: true }); } } }).settle();
    const cut = (...n) => path.join(cutAt, ...n);
    Kept.workMover({ ud: cutAt, names: (n) => NAMES.has(n) || /^signing-key.*\.json$/.test(n), fields: ["handover"], state: STATE, read: () => JSON.parse(read(cut("studio.json"))), write: (d) => put(cut("studio.json"), JSON.stringify(d)) }).settle();
    stopped = stopOk && /t2/.test(read(cut("kept-work", P2, "studio-fields.json")) || "") && JSON.parse(read(cut("studio.json"))).handover.team === "t" && read(cut("signing-key.json")) === "k1" && read(cut("kept-work", P2, "signing-key.json")) === "k2";
    back = ["signing-key.json", "teams.json", "relay/a.json", "work-owner.json"].every((n) => read(at(n)) === one[n]) && JSON.parse(read(at("studio.json"))).handover.team === "t"
      && read(at("kept-work", P2, "signing-key.json")) === "k2" && !fs.existsSync(at("kept-work", P1));
  } finally { fs.renameSync = rename; }
  check(undone && resumed && stopped && back, "kw1 one account's work changes places with another's whole: a file that will not move puts everything back with nobody signed in, a stop part way is finished at the "
    + "next start, its rows in Studio's settings included, and the first account's comes back as it was: " + short({ undone, resumed, stopped, back }));
}
/* kw3: a sign-out's move that meets Studio's settings file standing and not reading, held by another program or not parsing, stops with
   nothing moved: the rows that file holds (the open tabs, the catalogs pointed at) are never left behind for the next account. The shell reads
   it for the move through src/saved-format.cjs readWhole. */
function unreadSettingsCheck() {
  const Saved = nodeRequire("../src/saved-format.cjs"), P1 = "3".repeat(32);
  const wired = /read: \(\) => Saved\.readWhole\(at\)/.test(fs.readFileSync(path.join(ROOT, "shell", "main.js"), "utf8"));
  const read = (f) => { try { return fs.readFileSync(f, "utf8"); } catch { return null; } };
  const readFile = fs.readFileSync, got = {};
  for (const how of ["held", "broken"]) {
    const ud = path.join(LAB, "kw3-" + how + "-" + hex(3)), at = (...n) => path.join(ud, ...n);
    fs.mkdirSync(at("relay"), { recursive: true });
    const files = { "signing-key.json": "k1", "teams.json": "t1", "relay/a.json": "m1", "work-owner.json": JSON.stringify({ person: P1 }),
      "studio.json": how === "broken" ? "{\"tabs\":{\"open\":[\"far\"]},\"placed\":{\"c1\":\"far\"}" : JSON.stringify({ tabs: { open: ["far"] }, placed: { c1: "far" } }) };
    for (const n of Object.keys(files)) fs.writeFileSync(at(n), files[n]);
    Kept.moveAtNextStart(ud, P1, "");
    if (how === "held") fs.readFileSync = function (f, ...rest) { if (path.resolve(String(f)) === at("studio.json")) throw Object.assign(new Error("held"), { code: "EBUSY" }); return readFile.call(fs, f, ...rest); };
    let moved;
    try {
      moved = Kept.workMover({ ud, names: (n) => ["teams.json", "relay"].indexOf(n) >= 0 || /^signing-key.*\.json$/.test(n), fields: ["tabs", "placed"],
        state: ["licence-service.json"], read: () => Saved.readWhole(at("studio.json")),
        write: (d) => fs.writeFileSync(at("studio.json"), JSON.stringify(d)) }).settle();
    } catch (e) { moved = "threw " + (e && e.message); }
    finally { fs.readFileSync = readFile; }
    got[how] = moved === false && Object.keys(files).every((n) => read(at(n)) === files[n]) && !fs.existsSync(at("kept-work", P1, "work-owner.json"))
      && !fs.existsSync(at("kept-work", P1, Kept.FIELDS_NAME)) ? true : { moved, left: Object.keys(files).filter((n) => read(at(n)) !== files[n]) };
  }
  check(wired && got.held === true && got.broken === true, "kw3 a sign-out's move that meets Studio's settings file held or not parsing stops with nothing moved, so what that file holds "
    + "is never left behind for the next account: " + short({ wired, got }));
}
/* kw2: every file the shell names in Studio's own folder, and every row it puts into studio.json by name, is either the account's, and so set
   aside, or on this list of what is not: a name added to neither is a name a sign-out would leave for the next person. */
function workListCheck() {
  const mod = fs.readFileSync(path.join(ROOT, "shell", "main.js"), "utf8"), named = new Set(), rows = new Set();
  const consts = Object.fromEntries([...mod.matchAll(/^const ([A-Z_]+) = "([^"]+)"/gm)].map((m) => [m[1], m[2]]));
  for (const m of mod.matchAll(/path\.join\((?:ud|app\.getPath\("userData"\)),\s*(?:"([^"]+)"|([A-Z_]{3,})\b)/g)) named.add(m[1] || consts[m[2]] || m[2]);
  for (const m of mod.matchAll(/readStore\(\), \{ (\w+)/g)) rows.add(m[1]);
  const list = /const WORK_NAMES = \[([\s\S]*?)\];\r?\nconst WORK_FIELDS = \[([^\]]*)\]/.exec(mod) || ["", "", ""];
  const names = [...list[1].matchAll(/"([^"]+)"/g)].map((m) => m[1]).concat(["STATE_NAME", "OWN_NAME", "MIRROR_DIR", "LEAD_STATE_NAME", "LEAD_MIRROR_DIR"].filter((k) => list[1].indexOf("leadStoreLib." + k) >= 0).map((k) => LS[k]));
  const fields = [...list[2].matchAll(/"([^"]+)"/g)].map((m) => m[1]);
  const STAYS = ["Dictionaries", "studio.json", "licence-service.json", "signin-token.json", "ai-service.json", "ai-key.json", "ai-key-managed.json", "updates" /* the downloaded setup, this computer's */, "key-end-owed-", ".reset-pending",
    consts.WORK_NAME, "tray-trace.txt", "signing-key.json",
    "people-pictures" /* a copy of what the service holds, removed at a sign-out, at another account and at a start with nobody signed in */], ROW_STAYS = ["adminLicence",
    "offersEnding" /* each row names its own account, and only that account ends what it names */];
  const loose = [...named].filter((n) => names.indexOf(n) < 0 && STAYS.indexOf(n) < 0), looseRows = [...rows].filter((k) => fields.indexOf(k) < 0 && ROW_STAYS.indexOf(k) < 0);
  const left = personLeftNames.filter((n) => names.indexOf(n) < 0), lost = ROWS.filter((k) => fields.indexOf(k) < 0);
  check(named.size > 12 && rows.size > 3 && !loose.length && !looseRows.length && !left.length && !lost.length,
    "kw2 every file and row the shell keeps is the account's, and set aside with it, or named as not: " + short({ files: named.size, rows: rows.size, loose, looseRows, left, lost }));
}
/* WHAT A SIGN-OUT LEAVES: nothing is deleted, and no account meets another's work. */
const WORK_FILES = ["signing-key.json", "teams.json", "relay-grant.json"];
const fileSha = (at) => { try { return crypto.createHash("sha256").update(fs.readFileSync(at)).digest("hex"); } catch { return null; } };
const workOf = (dir) => Object.assign(Object.fromEntries(WORK_FILES.map((n) => [n, fileSha(path.join(dir, n))])),
  Object.fromEntries(Object.entries(filesOf(path.join(dir, "relay"))).map(([k, v]) => ["relay/" + k, v])));
const keptDir = (c, sub) => path.join(c.ud, "kept-work", labPerson(sub));
const workSame = (a, b) => { const gone = Object.keys(a).filter((k) => b[k] !== a[k]); return { ok: WORK_FILES.every((n) => a[n]) && Object.keys(a).length > WORK_FILES.length + 2 && !gone.length, gone }; };
async function workWorld(svcSubs) {
  const world = await relayWorld(), svc = service(), lab = path.join(LAB, "work-" + hex(3)), shells = [];
  fs.mkdirSync(lab, { recursive: true });
  for (const s of svcSubs) svc.licence(s);
  const again = async (c, name, between, env) => {
    await c.shell.done();
    if (between) between();
    c.shell = await shellOf(world, svc, lab, name, c.ud, c.keyAt, c.relayT || world.transport(name + "-" + hex(2)), undefined, env ? { env } : undefined);
    shells.push(c.shell);
  };
  /* A sign-in as a person makes it: Studio's own press, the browser and the service, then the start it ends in where it has one. */
  const signs = async (c, name, sub, then) => {
    BROWSER.sub = sub; BROWSER.then = then || ""; BROWSER.pages = [];
    const said = await c.shell.ask("studio:licence-signin", "microsoft").catch((e) => ({ threw: String(e && e.message) }));
    if (fs.existsSync(path.join(c.ud, ".work-pending"))) await again(c, name);
    return { error: said && (said.error || said.threw) || null, by: svcState(c).by || null, person: svcState(c).signinPerson === labPerson(sub), pages: BROWSER.pages.length };
  };
  const done = async () => { for (const s of shells) { try { await s.done(); } catch { /* already gone */ } } };
  return { world, svc, lab, shells, again, signs, done };
}
/* What the teams' outboxes still owe the relay: the writes in each relay team's mirror that its relay has not taken, as the pinned channel counts them. */
function relayOwed(teamsFile, leadPub) {
  const C = Engine.relayRules().channel;
  let n = 0;
  for (const t of K.relayTeams(teamsFile)) {
    if (t.taken || t.revoked) continue;
    const disk = C.diskIO(t.folder), io = { root: disk.root, read: (rel) => disk.read(rel), list: () => disk.list(),
      write() { throw new Error("read only"); }, remove() { throw new Error("read only"); } };
    if (!io.list().length) continue;
    let saved = null;
    try { saved = JSON.parse(fs.readFileSync(t.folder + ".json", "utf8")); } catch { saved = null; }
    const pub = t.lead || String(leadPub || "");
    const pin = /^[0-9a-f]{64}$/.test(pub) ? { teamId: t.team, rt: t.rt, lead: { keyId: keyIdFor(pub), public: pub } } : null;
    const prog = C.createProgram({ io, load: () => saved, pin, say: () => {}, save: () => {} });
    /* A mirror no channel ever pinned has sent nothing: each of its files is owed. */
    if (!prog.pinned()) { n += io.list().length; continue; }
    n += prog.owed({ place: "root" }, null).length;
  }
  return n;
}
const heldNow = (c) => async () => { await c.shell.fire("focus"); return ((await c.shell.mod.leadStoreShown()) || {}).held === true && (await relayOwed(c.teamsFile, keyPub(c))) === 0; };
const marksOf = (c) => [".work-pending"].filter((n) => fs.existsSync(path.join(c.ud, n)));
async function neverStored() {
  const w = await workWorld(["quill-lead", "quill-other"]);
  w.svc.busy.add("quill-lead");
  try {
    /* le20: the service has never answered for the account's keys, so no copy was ever made. */
    const A = await computerA(w.world, w.svc, w.lab);
    w.shells.push(A.shell);
    await lookUntil(A, async () => false, 2);
    const stores = () => w.svc.db.raw.prepare("SELECT COUNT(*) AS n FROM stores").get().n;
    const none = stores();
    let was = null;
    const out = await A.shell.ask("studio:licence-signout"), marks = marksOf(A);
    /* Read as the Studio that signed out left them: its last sync may still have noted something in the teams file. */
    await w.again(A, "a", () => { was = workOf(A.ud); });
    const aside = workSame(was, workOf(keptDir(A, "quill-lead"))), left = personLeft(A.ud);
    check(none === 0 && !!out && !out.error && svcState(A).by !== "signin"
      && marks.join() === ".work-pending" && aside.ok && !left.length,
      "le20 no store was ever made for the account: Sign out asks nothing, signs out and deletes nothing; started again, the signing key, the teams, the grant and "
      + "every file of the team's relay folder wait for the account byte for byte: " + short({ stores: none, marks, files: Object.keys(was).length, gone: aside.gone, left }));
    if (ONLY === "le20") return;

    /* le21: another account signs in on this computer, and out again with everything on its own account. First with yet another account
       chosen where the window is sent on for that account's own key: refused, with nothing changed. */
    const mixed = await w.signs(A, "a", "quill-other", "quill-lead"), mixedOk = !!mixed.error && mixed.pages === 2 && !mixed.by && !marksOf(A).length;
    const oIn = await w.signs(A, "a", "quill-other");
    const oHeld = await lookUntil(A, heldNow(A), 20), oPub = keyPub(A), oKey = w.svc.kept("quill-other", "lead");
    const ls = A.shell.mod.leadStoreOf(), mine = oHeld ? ls.places().find((p) => p.by === ls.me().id) : null;
    const oTeams = K.relayTeams(A.teamsFile).length, oOut = await A.shell.ask("studio:licence-signout"), oMarks = marksOf(A);
    await w.again(A, "a");
    const still = workSame(was, workOf(keptDir(A, "quill-lead")));
    check(mixedOk && !oIn.error && oIn.by === "signin" && oIn.person && oHeld && !!oKey && !!oPub && oPub !== A.lead.public && !!mine && mine.pub === oPub && !(mine.copy.relays || []).length && !oTeams
      && !!oOut && !oOut.signOut && oMarks.join() === ".work-pending" && still.ok && !personLeft(A.ud).length,
      "le21 another account signs in there: under a key of its own, with none of the first account's teams here or in its store, and its own sign-out leaves the "
      + "first account's work waiting byte for byte: " + short({ mixed, in: oIn, held: oHeld, ownKey: oPub !== A.lead.public, teams: oTeams, marks: oMarks, gone: still.gone }));
    if (ONLY === "le21") return;

    /* le22: the first account signs in again there, and the service answers. */
    w.svc.busy.delete("quill-lead");
    const back = await w.signs(A, "a", "quill-lead");
    const here = workOf(A.ud), same = ["signing-key.json", "teams.json"].every((n) => here[n] === was[n]) || keyPub(A) === A.lead.public;
    const held = await lookUntil(A, async () => ((await A.shell.mod.leadStoreShown()) || {}).held === true, 20);
    const ls2 = A.shell.mod.leadStoreOf(), own = held ? ls2.places().find((p) => p.by === ls2.me().id) : null;
    const relays = own && Array.isArray(own.copy.relays) ? own.copy.relays.map((r) => r.team) : [];
    const pub = !keyPub(A) ? { error: "no key here" } : await Studio.publishProject(A.dir, { notes: "Edition two.", leadKey: A.keyAt, teamKeys: K.teamKeysOf(A.teamsFile, A.vault), key: A.keyAt, passphrase: labSecret(A.keyAt) })
      .catch((e) => ({ error: String(e && e.message) }));
    const owed = relayOwed(A.teamsFile, A.lead.public);
    const sent = await until(async () => { await A.shell.fire("focus"); await wait(250); return relayOwed(A.teamsFile, A.lead.public) === 0; }, 30000);
    const bound = w.svc.db.raw.prepare("SELECT person FROM bindings WHERE lead = ?").get(A.lead.public);
    check(!back.error && back.by === "signin" && back.person && same && held && keyPub(A) === A.lead.public && !!own && own.pub === A.lead.public && relays.indexOf(A.teamId) >= 0
      && !!K.keptTeam(A.teamsFile, A.teamId) && !pub.error && owed > 0 && sent === true && !!bound && !fs.existsSync(keptDir(A, "quill-lead")),
      "le22 the first account signs in there again: its key and team are back, its store is made and carries both, and the team's relay takes its next edition under that key: "
      + short({ back, held, key: keyPub(A) === A.lead.public, relays: relays.length, published: !pub.error, owed, sent, bound: !!bound }));
  } finally { await w.done(); }
}
async function heldAndShort() {
  const w = await workWorld(["quill-lead", "quill-other"]);
  try {
    const A = await computerA(w.world, w.svc, w.lab);
    w.shells.push(A.shell);
    const held = await lookUntil(A, heldNow(A), 30);
    const at = (n) => path.join(A.ud, n);
    /* le23: everything the account may have here at once, with a key two generations on: Sign out sets all of it aside, and its sign-in here
       brings it back. A handover under way is among it: its record and the old key that has still to finish it. */
    const ls23 = A.shell.mod.leadStoreOf();
    ls23.note("gen", 3);
    await lookUntil(A, heldNow(A), 20);
    const put = (n, v) => { fs.mkdirSync(path.dirname(at(n)), { recursive: true }); fs.writeFileSync(at(n), typeof v === "string" ? v : JSON.stringify(v)); };
    const keyText = fs.readFileSync(A.keyAt, "utf8"), store = () => JSON.parse(fs.readFileSync(at("studio.json"), "utf8"));
    put("signing-key.old-k1.json", keyText); put("signing-key.replaced-k2.json", keyText);
    put("moves.json", { format: 1, moves: {} }); put("handup-kept/m1/a.ec/project.json", "{}"); put("authored/t-1/lamps.json", { catalog: "lamps", kept: [] }); put("catalog-landed.json", { folders: {} });
    put("typed-addresses.json", { lead: {}, desk: { h1: { address: "a@quillmoor.example.invalid" } }, coadmin: {} });
    put("studio.json", Object.assign(store(), { oldSigningKeys: [{ file: at("signing-key.old-k1.json"), keyId: "k1", public: "ab".repeat(32), when: "2020-01-01" }],
      handover: { team: "t-none" }, handoverEnded: { team: "t-1" }, handoverDone: { team: "t-2" }, keyBackup: { pub: "cd".repeat(32) } }));
    /* Work recorded as another account's: the store is not looked at. And Reset Studio keeps every account's. */
    const owner = fs.readFileSync(at("work-owner.json"));
    put("work-owner.json", { person: labPerson("quill-other") });
    const unlooked = (await A.shell.mod.leadStoreLook(false)) === null;
    fs.writeFileSync(at("work-owner.json"), owner);
    const resetKeeps = ["kept-work", "work-owner.json", ".work-pending"].every((n) => A.shell.mod.isResetStudioKept(n));
    const gone23 = await A.shell.ask("studio:licence-signout");
    let all = null;
    await w.again(A, "a", () => { all = workAll(A.ud); });
    const kept23 = workAll(keptDir(A, "quill-lead")), empty = personLeft(A.ud), rowsLeft = ROWS.filter((k) => store()[k] !== undefined);
    const full = ["signing-key.old-k1.json", "signing-key.replaced-k2.json", "moves.json", "handup-kept/m1/a.ec/project.json", "authored/t-1/lamps.json", "typed-addresses.json", "catalog-landed.json", "teams.json", LS.STATE_NAME]
      .concat(["oldSigningKeys", "handover", "handoverEnded", "handoverDone", "keyBackup"].map((k) => "studio.json:" + k)).filter((n) => !all[n]);
    const t23 = Date.now(), back23 = await w.signs(A, "a", "quill-lead");
    await A.shell.mod.leadStoreLook(false);
    const joined23 = A.shell.mod.leadStoreOf().state().joined >= t23;
    const on23 = await lookUntil(A, heldNow(A), 20), st23 = A.shell.mod.leadStoreOf().state(), now23 = workAll(A.ud);
    const same23 = ["signing-key.json", "signing-key.old-k1.json", "signing-key.replaced-k2.json", "handup-kept/m1/a.ec/project.json", "authored/t-1/lamps.json", "studio.json:oldSigningKeys", "studio.json:handoverEnded", "studio.json:keyBackup"].filter((n) => now23[n] !== all[n]);
    check(held && unlooked && resetKeeps && !!gone23 && !gone23.error && !full.length && filesSame(all, kept23) && !empty.length && !rowsLeft.length && !back23.error && on23 && !same23.length && st23.gen === 3 && joined23,
      "le23 Sign out sets aside everything that is the account's, byte for byte, older keys, a handover under way and the rows in Studio's settings included, and leaves none of it; its sign-in there brings it back, "
      + "the key's generation as it was and this computer joined again. Work recorded as another account's is never looked at for this one's store, and Reset Studio keeps it: "
      + short({ held, unlooked, resetKeeps, missing: full, differ: filesDiffer(all, kept23), empty, rowsLeft, back23, on23, same23, gen: st23.gen, joined: joined23 }));
    if (ONLY === "le23") return;

    /* le24: while A is signed out, another computer of the person changes the account; A's own folder holds a team key no other has. */
    const G = await computerOf(w.world, w.svc, w.lab, "g", "quill-lead");
    w.shells.push(G.shell);
    const gIn = await lookUntil(G, async () => keyPub(G) === A.lead.public && !!K.keptTeam(G.teamsFile, A.teamId) && (await heldNow(G)()), 20);
    const idA = A.shell.mod.leadStoreOf().me().id, holdsA = () => G.shell.mod.leadStoreOf().holders(A.lead.public).indexOf(idA) >= 0;
    const before = await lookUntil(G, async () => holdsA(), 12);
    const epochsOf = (c) => Object.keys(K.teamKeysOf(c.teamsFile, c.vault)[A.teamId] || {});
    /* New at the press, with nothing sent of it yet, and an edit the page has not saved. */
    K.keepTeamKey(A.teamsFile, A.vault, A.teamId, 7, crypto.randomBytes(32));
    const page = A.shell.win.webContents, runs = page.executeJavaScript, flushed = [], catId = (projectOf(A.dir) || {}).id, typed = "Saved by the page at the press.";
    page.executeJavaScript = async (src, ...a) => {
      if (!/STUDIO_HOLD\.flush/.test(String(src))) return runs.call(page, src, ...a);
      flushed.push(svcState(A).by);
      await Studio.addCard(A.dir, shelfOf(A.dir), "Typed at the press", typed);
      return true;
    };
    /* The person's copy is slow to answer, so what was saved at the press reaches it only where the sign-out waits for that. */
    const workRt = A.shell.mod.workStoreOf().keys().rt;
    A.relayT.answer = async (method, url) => { if (String(url).indexOf(workRt + "/since/") >= 0) await wait(1500); return null; };
    await A.shell.ask("studio:licence-signout");
    A.relayT.answer = null;
    await w.again(A, "a");
    const gHas = () => { const d = catalogsIn(path.join(w.lab, "g-projects"))[catId]; return !!d && draftOf(d).indexOf(typed) >= 0; };
    const typedSent = await lookUntil(G, async () => gHas(), 12);
    const marked = await lookUntil(G, async () => !holdsA(), 12), sentAtPress = await lookUntil(G, async () => epochsOf(G).indexOf("7") >= 0, 12);
    K.keepTeamKey(path.join(keptDir(A, "quill-lead"), "teams.json"), A.vault, A.teamId, 8, crypto.randomBytes(32));
    K.keepTeamKey(G.teamsFile, G.vault, A.teamId, 9, crypto.randomBytes(32));
    const gHeld = await lookUntil(G, heldNow(G), 20);
    const back24 = await w.signs(A, "a", "quill-lead");
    const both = await lookUntil(A, async () => ["8", "9"].every((e) => epochsOf(A).indexOf(e) >= 0), 20);
    const holdsAgain = await lookUntil(G, async () => { await A.shell.fire("focus"); return holdsA() && epochsOf(G).indexOf("8") >= 0; }, 20);
    check(gIn && before && marked && flushed.join() === "signin" && typedSent && sentAtPress && gHeld && !back24.error && both && holdsAgain,
      "le24 Sign out has the page save its edits first and sends the account what it has not got. The account changed elsewhere while its work waited here: after the sign-in here the account's change and what only this computer held are both there, the other computer takes the latter, "
      + "and it counts this computer as holding the key again: " + short({ gIn, before, marked, flushed, typedSent, sentAtPress, gHeld, back24, both, epochs: epochsOf(A), holdsAgain }));
    if (ONLY === "le24") return;

    /* le62: the teams file damaged while the place's rows are being read: the reader of the names kept for its people, between the first
       asking and the digest, is where the file is spoilt. */
    {
      const ls = A.shell.mod.leadStoreOf(), placeAt = () => path.join(A.ud, LS.LEAD_MIRROR_DIR, ls.keys().rt, LS.placeRel(ls.me().id));
      await ls.tend().catch(() => {});
      const good = fs.readFileSync(A.teamsFile), place = fileSha(placeAt()), names = path.join(A.ud, "team-people.json"), real = fs.readFileSync;
      let hit = false;
      fs.readFileSync = function (at, ...rest) {
        if (!hit && String(at) === names && / leadStoreRowsNow /.test(new Error().stack)) { hit = true; fs.writeFileSync(A.teamsFile, "{ not a teams file"); }
        return real.call(this, at, ...rest);
      };
      try { for (let i = 0; i < 5 && !hit; i++) await ls.tend().catch(() => {}); } finally { fs.readFileSync = real; }
      const placeSame = !!place && fileSha(placeAt()) === place;
      fs.writeFileSync(A.teamsFile, good);
      check(hit && placeSame, "le62 a teams file damaged while the account's place is being made: the place stays as it was written, never one without the team keys: "
        + short({ hit, placeSame }));
      if (ONLY === "le62") return;
    }

    /* le25: a teams file that does not read. */
    const ls = A.shell.mod.leadStoreOf(), placeAt = () => path.join(A.ud, LS.LEAD_MIRROR_DIR, ls.keys().rt, LS.placeRel(ls.me().id));
    const good = fs.readFileSync(A.teamsFile), place = fileSha(placeAt()), bad = "{ not a teams file";
    fs.writeFileSync(A.teamsFile, bad);
    await ls.tend().catch(() => {});
    const placeSame = !!place && fileSha(placeAt()) === place;
    const out = await A.shell.ask("studio:licence-signout"), marks = marksOf(A);
    await w.again(A, "a");
    const dir = keptDir(A, "quill-lead"), kept = (() => { try { return fs.readFileSync(path.join(dir, "teams.json"), "utf8"); } catch { return null; } })();
    check(placeSame && !!out && !out.error && !out.signOut && marks.join() === ".work-pending" && kept === bad && fs.existsSync(path.join(dir, "signing-key.json")),
      "le25 a teams file that does not read: the account's place stays as it was written, and Sign out sets the file aside as it is: "
      + short({ placeSame, marks, kept: kept === bad }));
    if (ONLY === "le25") return;

    /* le26: Use another account, with no sign-out, on a Studio whose copies are on; the other account has none yet. */
    fs.writeFileSync(path.join(dir, "teams.json"), good);
    const back = await w.signs(A, "a", "quill-lead");
    /* Two catalogs open in tabs, and one pointed at outside the catalogs folder. */
    const second = await Studio.newProject(path.dirname(A.dir), "Quillmoor Second", [{ code: "en", name: "English" }]), dir2 = second && second.dir ? second.dir : second;
    const far = await Studio.newProject(path.join(w.lab, "a-far"), "Quillmoor Pointed", [{ code: "en", name: "English" }]), dirFar = far && far.dir ? far.dir : far;
    const idFar = JSON.parse(fs.readFileSync(path.join(dirFar, "project.json"), "utf8")).id;
    const names26 = ["Quillmoor Second", "Quillmoor Pointed", path.basename(A.dir)], said26 = () => { const t = fs.readFileSync(at("studio.json"), "utf8"); return names26.filter((n) => t.indexOf(n) >= 0); };
    put("studio.json", Object.assign(store(), { placed: { [idFar]: dirFar } }));
    await A.shell.ask("studio:tabs", { open: [{ dir: A.dir, name: path.basename(A.dir), rev: 1 }, { dir: dir2, name: "Quillmoor Second", rev: 0 }], on: dir2 });
    const tabsOf = async () => { const h = await A.shell.ask("studio:host"); return h && h.tabs ? { open: h.tabs.open.map((t) => t.dir), away: h.tabs.away.length, on: h.tabs.on } : null; };
    const tabsWere = await tabsOf(), saidWere = said26().length;
    const backHeld = await lookUntil(A, heldNow(A), 20), was = workOf(A.ud), rtA = w.svc.kept("quill-lead", "lead");
    const other = await w.signs(A, "a", "quill-other");
    const on = await lookUntil(A, async () => A.shell.mod.leadStoreOf().now() && A.shell.mod.leadStoreOf().now().state === "on", 20);
    const keyO = w.svc.kept("quill-other", "lead"), aside = workSame(Object.assign({}, was, { "relay-grant.json": workOf(keptDir(A, "quill-lead"))["relay-grant.json"] }), workOf(keptDir(A, "quill-lead")));
    const lsO = A.shell.mod.leadStoreOf(), theirs = on ? lsO.places().filter((p) => p.pub === A.lead.public).length : -1;
    const tabsO = await tabsOf(), saidO = said26();
    await A.shell.ask("studio:tabs", { open: [{ dir: dir2, name: "Elsewhere tab", rev: 0 }], on: dir2 });
    const home = await w.signs(A, "a", "quill-lead"), tabsBack = await tabsOf(), placedBack = short(store().placed) === short({ [idFar]: dirFar });
    const tabsOk = !!tabsWere && tabsWere.open.length === 2 && saidWere === 3 && !!tabsO && !tabsO.open.length && !tabsO.away && !saidO.length && short(tabsBack) === short(tabsWere) && placedBack;
    const homeKey = keyPub(A) === A.lead.public && !!K.keptTeam(A.teamsFile, A.teamId);
    check(!back.error && backHeld && !other.error && other.person && other.pages >= 2 && on && !!keyO && keyO !== rtA && theirs === 0 && aside.ok && !home.error && homeKey && tabsOk,
      "le26 Use another account, which has no copy yet: that account gets a store of its own and none of the first one's keys, whose work is set aside whole and is back when it signs in, the catalogs in its tabs and the folder it pointed at included, with no name of them shown meanwhile: "
      + short({ tabsOk, tabsWere, tabsO, saidO, tabsBack, placedBack, back, backHeld, other, on, ownStore: !!keyO && keyO !== rtA, theirs, gone: aside.gone, home, homeKey }));
    if (ONLY === "le26") return;

    /* le27: a computer that cannot keep the teams the account's place carries. */
    const D = await computerOf(w.world, w.svc, w.lab, "d", "quill-lead", { teamsText: bad });
    w.shells.push(D.shell);
    const lsD = () => D.shell.mod.leadStoreOf();
    const planD = () => lsD().tend().catch(() => null);
    const refused = await lookUntil(D, async () => (await planD()) === "unadopted", 12);
    const untaken = refused && !lsD().state().took && !lsD().places().some((p) => p.by === lsD().me().id);
    fs.unlinkSync(D.teamsFile);
    const landed = await lookUntil(D, async () => !!K.keptTeam(D.teamsFile, A.teamId) && lsD().places().some((p) => p.by === lsD().me().id), 20);
    check(untaken && landed, "le27 the account's place whose team will not land here is not marked taken and nothing is written over it; it is taken once the team can be kept: "
      + short({ refused, untaken, landed }));
    if (ONLY === "le27") return;

    /* le31: a computer whose own key has signed and leads a team, of an older generation than the account's. */
    const H = await computerOf(w.world, w.svc, w.lab, "h", "quill-lead", { leads: true, used: true });
    w.shells.push(H.shell);
    const hTeam = K.relayTeams(H.teamsFile).map((t) => t.team).join(), took31 = await lookUntil(H, async () => keyPub(H) !== H.lead.public && !!K.keptTeam(H.teamsFile, A.teamId), 20);
    const heldOld = (dir) => fs.readdirSync(dir).some((n) => /^signing-key\.replaced-.*\.json$/.test(n) && (readKeyFile(path.join(dir, n)) || {}).public === H.lead.public) && !!K.keptTeam(path.join(dir, "teams.json"), hTeam);
    const hHere = took31 && heldOld(H.ud), lsH = H.shell.mod.leadStoreOf(), chH = lsH.channel();
    await H.shell.ask("studio:licence-signout");
    /* The sign-out waits for its store only so long, and both Studios run in this process: the first one's last write ends before the next starts. */
    await Promise.all([chH ? chH.stop() : null, lsH.leave()]);
    await w.again(H, "h");
    const hAside = fs.existsSync(keptDir(H, "quill-lead")) && heldOld(keptDir(H, "quill-lead")) && !personLeft(H.ud).length;
    check(took31 && hHere && hAside, "le31 the account's newer key taken in place of one that has signed and leads a team: the older key and its team stay beside it, and are set aside with it for the same account: "
      + short({ took: took31, here: hHere, aside: hAside, dir: (() => { try { return fs.readdirSync(keptDir(H, "quill-lead")); } catch { return null; } })(), left: personLeft(H.ud), marks: marksOf(H) }));
    if (ONLY === "le31") return;

    /* le28: another computer of the account whose own key has signed: two keys stand on the account, and a sign-in takes one of them. */
    await lookUntil(A, heldNow(A), 20);
    const C = await computerOf(w.world, w.svc, w.lab, "c", "quill-lead", { leads: true, used: true, gen: 3 });
    w.shells.push(C.shell);
    const lsC = () => C.shell.mod.leadStoreOf(), isApart = async () => (await lsC().tend().catch(() => null)) === "apart" && ((await C.shell.mod.leadStoreShown()) || {}).teams === "apart" && !lsC().places().some((p) => p.by === lsC().me().id);
    const apart = await lookUntil(C, isApart, 20), cTeams = K.relayTeams(C.teamsFile).map((t) => t.team).sort().join();
    const cOut = await C.shell.ask("studio:licence-signout"), cMarks = marksOf(C);
    await w.again(C, "c");
    const cNone = !personLeft(C.ud).length, cIn = await w.signs(C, "c", "quill-lead"), stillApart = await lookUntil(C, isApart, 20);
    check(apart && !!cTeams && !!cOut && !cOut.signOut && cMarks.join() === ".work-pending" && cNone && !cIn.error && stillApart && keyPub(C) === C.lead.public && K.relayTeams(C.teamsFile).map((t) => t.team).sort().join() === cTeams,
      "le28 two signing keys that have both signed on one account: Sign out sets this computer's own aside with its teams, and at the next sign-in here both are back and still stand apart, which Studio says, writing nothing of its own over the other's: " + short({ apart, cMarks, cNone, cIn, stillApart, teams: cTeams.split(",").length }));
    if (ONLY === "le28") return;

    /* le29: an administrator with no seat who led a team here. */
    const S = await computerOf(w.world, w.svc, w.lab, "e", "quill-lead", { leads: true, used: true });
    w.shells.push(S.shell);
    const bare = Object.assign({}, svcState(S), { signinSeatless: true });
    delete bare.seatCerts; /* no seat, so no certificate */
    fs.writeFileSync(path.join(S.ud, "licence-service.json"), JSON.stringify(bare));
    w.svc.busy.add("quill-lead");
    await lookUntil(S, async () => false, 1);
    const sOut = await S.shell.ask("studio:licence-signout");
    w.svc.busy.delete("quill-lead");
    check(!!sOut && !sOut.error && !sOut.signOut && svcState(S).by !== "signin" && marksOf(S).join() === ".work-pending",
      "le29 an administrator with no seat who led a team here: Sign out has the key and the team set aside: " + short({ marks: marksOf(S) }));
    if (ONLY === "le29") return;

    /* le30: work with no account recorded with it, as an earlier Studio left it, and an end owed to its key; the account signs in. */
    const F = await computerOf(w.world, w.svc, w.lab, "f", "quill-other", { used: true });
    w.shells.push(F.shell);
    await F.shell.done();
    for (const n of ["work-owner.json", "licence-service.json", LS.STATE_NAME, LS.LEAD_STATE_NAME]) fs.rmSync(path.join(F.ud, n), { force: true });
    for (const n of [LS.MIRROR_DIR, LS.LEAD_MIRROR_DIR]) fs.rmSync(path.join(F.ud, n), { recursive: true, force: true });
    w.svc.db.raw.prepare("DELETE FROM store_keys WHERE person = ?").run(w.svc.personOf("quill-other"));
    const owedAt = path.join(F.ud, "key-end-owed-" + F.lead.public.slice(0, 16) + ".json");
    fs.copyFileSync(F.keyAt, owedAt);
    await w.again(F, "f");
    const fIn = await w.signs(F, "f", "quill-other");
    const fHeld = await lookUntil(F, heldNow(F), 20), fOwner = Kept.ownerOf(F.ud);
    check(!fIn.error && fIn.person && keyPub(F) === F.lead.public && fHeld && !!fOwner && fOwner.person === labPerson("quill-other") && !fs.existsSync(owedAt),
      "le30 work that stood here with no account recorded is taken by the account that signs in, under its key, whose owed end is dropped: "
      + short({ fIn, sameKey: keyPub(F) === F.lead.public, fHeld, owner: !!fOwner, owedLeft: fs.existsSync(owedAt) }));
  } finally { await w.done(); }
}

/* le32 to le37: a switch of account with the person's editors open, and work in a state a stop, a damaged key or an earlier Studio left. */
async function switchAndRepair() {
  const w = await workWorld(["quill-lead", "quill-other"]);
  process.env.STUDIO_TEST_RESET_RELAUNCH = "1";
  try {
    const A = await computerA(w.world, w.svc, w.lab);
    w.shells.push(A.shell);
    const at = (...n) => path.join(A.ud, ...n), held = await lookUntil(A, heldNow(A), 30), home = keptDir(A, "quill-lead"), other = keptDir(A, "quill-other");
    const leads = () => keyPub(A) === A.lead.public && !!K.keptTeam(A.teamsFile, A.teamId);
    /* le32: the account's teams file does not come back with the rest of its work. Held by another program, everything that came is put back.
       Then a failure that is not a held file leaves the return half made, as a quit part way would, and it signs in again before Studio starts again. */
    await A.shell.ask("studio:licence-signout");
    await w.again(A, "a");
    BROWSER.sub = "quill-lead"; BROWSER.then = ""; BROWSER.pages = [];
    await A.shell.ask("studio:licence-signin", "microsoft");
    const rename = fs.renameSync;
    const stopped = async (code) => {
      fs.renameSync = (a, b) => { if (path.basename(String(a)) === "teams.json" && path.dirname(String(b)) === path.resolve(A.ud)) throw Object.assign(new Error("stopped"), { code }); return rename(a, b); };
      try { await w.again(A, "a"); } finally { fs.renameSync = rename; }
    };
    await stopped("EPERM");
    const back32 = !fs.existsSync(A.teamsFile) && fs.existsSync(path.join(home, "teams.json")) && svcState(A).by !== "signin" && !marksOf(A).includes(".work-pending")
      && (await A.shell.ask("studio:host")).switchUnmade === true && (await A.shell.ask("studio:host")).switchUnmadeNobody === true;
    await A.shell.ask("studio:account-switch", "again");
    await stopped("EIO");
    const cut = keyPub(A) === A.lead.public && !fs.existsSync(A.teamsFile) && fs.existsSync(path.join(home, "teams.json"));
    const in32 = await A.shell.ask("studio:licence-signin", "microsoft"), short32 = !fs.existsSync(A.teamsFile) && svcState(A).by === "signin";
    const looked = await A.shell.mod.leadStoreLook(true), wrote32 = !!A.shell.mod.leadStoreOf().state().wrote;
    await w.again(A, "a");
    const whole = await lookUntil(A, async () => leads() && (await heldNow(A)()), 20);
    /* With nobody signed in, Try again only finishes the sign-in the notice is about: no browser, and that account is in. */
    await A.shell.ask("studio:licence-signout");
    await w.again(A, "a");
    BROWSER.pages = [];
    await A.shell.ask("studio:licence-signin", "microsoft");
    await stopped("EPERM");
    const asked = BROWSER.pages.length;
    await A.shell.ask("studio:account-switch", "again");
    await w.again(A, "a");
    const finishes = asked === 1 && BROWSER.pages.length === 1 && svcState(A).by === "signin" && leads() && !marksOf(A).includes(".work-pending")
      && (await lookUntil(A, heldNow(A), 20)); /* the store running again, as the checks below find it */
    check(finishes && held && back32 && cut && !!in32 && !in32.error && short32 && looked === null && !wrote32 && whole,
      "le32 a return a held file stops is put back whole and said; one cut short with the teams still in the account's folder, and a sign-in over it: the store is not looked at and no "
      + "place is written without them; the next start brings them, and then it is: " + short({ finishes, held, back32, cut, in: in32 && in32.error, short32, looked, wrote32, whole }));
    if (ONLY === "le32") return;

    /* le33: another account signs in while an editor here holds changes not saved. The page hands its typing to the shell (STUDIO_HOLD.aside)
       and Studio starts again by itself; the typing goes aside with this person's work, the next account is handed none of it, a quit and
       start between changes nothing, and this person signed in again is handed it, once. A page that does not hand it over holds the switch,
       neither store looked at, and left alone it changes nothing. */
    const editing = (on) => { A.shell.hear("studio:window", on ? "unsaved" : "saved"); };
    const signs = async (sub) => { BROWSER.sub = sub; BROWSER.then = ""; BROWSER.pages = []; return A.shell.ask("studio:licence-signin", "microsoft"); };
    const pending = () => fs.existsSync(at(".work-pending")), mine = () => svcState(A).signinPerson === labPerson("quill-lead") && leads();
    const TYPED = [{ dir: "catalog", w: { kind: "card", id: "c-typed", hold: { card: { title: { en: "Berth typed aside" } }, base: {}, patch: {} } } }];
    const typedIn = (v) => JSON.stringify(v === undefined ? null : v).indexOf("Berth typed aside") >= 0, fileTyped = (f) => keptText(f).indexOf("Berth typed aside") >= 0;
    /* the record as Studio reads it: opened where it is sealed, as it stands where it is not */
    const keptText = (f) => { try { const b = fs.readFileSync(f); try { return SHELL_VAULT.decryptString(b); } catch { return b.toString("utf8"); } } catch { return ""; } };
    const pageAnswers = (flush, aside) => { A.shell.win.webContents.executeJavaScript = async (src) => (/\.flush\b/.test(String(src)) ? flush : /\.aside\b/.test(String(src)) ? aside : true); };
    const handed = async () => { const h = await A.shell.ask("studio:host"); return h && h.editorsAside; };
    const ranBefore = A.shell.mod.leadStoreOf().running();
    editing(true); pageAnswers(true, "no answer");
    const said = await signs("quill-other");
    await wait(1900);
    const waits = A.shell.exits === 0 && pending() && mine() && !!said && !said.error && !fileTyped(at("editors-typing.json"));
    const rests = ranBefore && !A.shell.mod.leadStoreOf().running() && (await A.shell.mod.leadStoreLook(true)) === null;
    const stayed = await A.shell.ask("studio:account-switch", "stay"), left = !fs.existsSync(path.join(other, "licence-service.json")) && !fs.existsSync(path.join(other, "signin-token.json"));
    const stays = !!stayed && !pending() && left && mine() && A.shell.exits === 0 && (await lookUntil(A, heldNow(A), 20));
    pageAnswers(true, TYPED);
    await signs("quill-other");
    const went = await until(async () => A.shell.exits === 1, 5000), stored = fileTyped(at("editors-typing.json")) && !fileTyped(at("studio.json"));
    await w.again(A, "a");
    const forB = await handed(), aside = fileTyped(path.join(home, "editors-typing.json")) && !fileTyped(at("editors-typing.json")), inB = svcState(A).signinPerson === labPerson("quill-other");
    await w.again(A, "a");
    const forB2 = await handed();
    await signs("quill-lead");
    const back = await until(async () => A.shell.exits === 1, 5000);
    await w.again(A, "a");
    let forA = null;
    await lookUntil(A, async () => { forA = forA || (await handed()); return !!forA; }, 20);
    /* handed at each start until the page says what it gave back: nothing left, the file goes */
    const kept = typedIn(await handed()), told = await A.shell.ask("studio:editors-aside", []), once = kept && !!told && told.kept === 0 && !typedIn(await handed());
    check(waits && rests && stays && went && stored && !typedIn(forB) && aside && inB && !typedIn(forB2) && back && typedIn(forA) && once && mine(),
      "le33 another account signs in while an editor holds unsaved changes: the page's typing goes to its file and Studio starts again; it goes aside with this person's work, "
      + "the next account is handed none of it, before or after a quit, and this person back is handed it until their page says it was given back; a page that does not hand it over holds the switch, neither store asked, "
      + "and left alone it changes nothing: " + short({ waits, rests, stays, went, stored, forB: typedIn(forB), aside, inB, forB2: typedIn(forB2), back, forA: typedIn(forA), once, mine: mine() }));
    /* The same while it is typed: a Studio ended with no close and started again hands it over, and so is one put by with it; a Sign out,
       whose question said that it is lost, leaves none of the editors', here or in the person's folder; a waiting import goes aside with them. */
    const IMPORT = { dir: "catalog", im: { text: "Pasted import words" } }, HELD = TYPED.concat([IMPORT]);
    const imported = (v) => JSON.stringify(v === undefined ? null : v).indexOf(IMPORT.im.text) >= 0, fileImports = (f) => keptText(f).indexOf(IMPORT.im.text) >= 0;
    const sentKept = await A.shell.ask("studio:editors-kept", HELD), kept33 = !!sentKept && sentKept.kept === true && fileTyped(at("editors-typing.json"));
    const onDisk = fs.readFileSync(at("editors-typing.json")), sealed33 = onDisk.indexOf("Berth typed aside") < 0 && onDisk.indexOf(IMPORT.im.text) < 0;
    fs.writeFileSync(at("editors-typing.unread.json"), "Berth typed aside, cut sho");
    await w.again(A, "a");
    let killed = null;
    await lookUntil(A, async () => { killed = killed || (await handed()); return !!killed; }, 20);
    const inEditors = await A.shell.ask("studio:editors-aside", [], HELD), stillKept = !!inEditors && inEditors.kept === 0 && fileTyped(at("editors-typing.json"));
    await A.shell.ask("studio:licence-signout");
    const outGone = !fileTyped(at("editors-typing.json")) && fileImports(at("editors-typing.json"));
    await w.again(A, "a");
    const awayToo = !fs.existsSync(at("editors-typing.unread.json")) && fileTyped(path.join(home, "editors-typing.unread.json")), noneAside = !fileTyped(path.join(home, "editors-typing.json"));
    const importAside = fileImports(path.join(home, "editors-typing.json")) && !imported(await handed());
    await signs("quill-lead");
    await w.again(A, "a");
    const backIn = await lookUntil(A, async () => mine() && (await heldNow(A)()), 20), handedBack = await handed(), noneBack = !typedIn(handedBack), importBack = imported(handedBack);
    check(kept33 && sealed33 && typedIn(killed) && stillKept && outGone && awayToo && noneAside && importAside && backIn && noneBack && importBack,
      "le33k typing kept while it is typed is sealed on the disk, is handed over by a Studio ended with no close, and stays kept while the editors hold it; Sign out leaves none of the editors', keeps a waiting import for that person alone, and a record put by goes aside with its person: "
      + short({ kept33, sealed33, killed: typedIn(killed), stillKept, outGone, awayToo, noneAside, importAside, backIn, noneBack, importBack }));
    if (ONLY === "le33") return;

    /* le36: a switch held by a save the page could not make, and the page's Restart: Studio starts again once, the typing handed over. */
    editing(true); pageAnswers(false, TYPED);
    await signs("quill-other");
    await wait(1900);
    const heldBack = A.shell.exits === 0 && pending();
    const goes = A.shell.ask("studio:account-switch", "go");
    editing(false);
    await goes;
    const one = await until(async () => A.shell.exits > 0, 5000);
    await wait(400);
    check(heldBack && one && A.shell.exits === 1 && fileTyped(at("editors-typing.json")), "le36 Restart over a switch a refused save held starts Studio again once, the editors' typing kept: " + short({ heldBack, one, exits: A.shell.exits }));
    await w.again(A, "a");
    await signs("quill-lead");
    await until(async () => A.shell.exits === 1, 5000);
    await w.again(A, "a");
    await lookUntil(A, async () => !!(await handed()), 20);
    if (ONLY === "le36") return;

    /* le37: closed to the tray before the switch lands, and made once the window is shown again. This shell has no tray, so the window is
       left as a hide to it leaves it (goAway, `etiudaAway`). */
    A.shell.win.etiudaAway = true;
    await signs("quill-other");
    await wait(1900);
    const hid = A.shell.exits === 0 && pending() && mine();
    (A.shell.win.winOn.show || []).forEach((fn) => fn());
    const opened = await until(async () => A.shell.exits === 1, 5000);
    await w.again(A, "a");
    const other37 = svcState(A).signinPerson === labPerson("quill-other");
    await signs("quill-lead");
    await until(async () => A.shell.exits === 1, 5000);
    await w.again(A, "a");
    check(hid && opened && other37 && mine(), "le37 a window closed to the tray while a switch waits stays closed; the switch is made when it is next opened: " + short({ hid, opened, other: other37, mine: mine() }));
    if (ONLY === "le37") return;

    /* le34: the key set aside no longer opens. */
    await lookUntil(A, heldNow(A), 20);
    await A.shell.ask("studio:licence-signout");
    await w.again(A, "a");
    const keyAside = path.join(home, "signing-key.json"), bad = JSON.stringify(Object.assign(JSON.parse(fs.readFileSync(keyAside, "utf8")), { private: Buffer.from("not a sealed key").toString("base64") }));
    fs.writeFileSync(keyAside, bad);
    const in34 = await w.signs(A, "a", "quill-lead");
    const oldKept = fs.readdirSync(A.ud).some((n) => /^signing-key\.unopened-\d+\.json$/.test(n) && fs.readFileSync(at(n), "utf8") === bad);
    const teams34 = await lookUntil(A, async () => leads() && (await heldNow(A)()), 20);
    check(!in34.error && in34.person && oldKept && teams34, "le34 a signing key set aside that no longer opens: its owner signs in, the old file is kept beside, and the key and the teams come back from the account: "
      + short({ in: in34, oldKept, teams: teams34 }));
    if (ONLY === "le34") return;

    /* le71: signed in, and what the system sealed here no longer opens: the signing key, this Studio's key at the store and the team's key. */
    await lookUntil(A, heldNow(A), 20);
    const shutOne = (n, change) => { const doc = JSON.parse(fs.readFileSync(at(n), "utf8")); change(doc, Buffer.from("sealed by another system").toString("base64")); const text = JSON.stringify(doc); fs.writeFileSync(at(n), text); return text; };
    await w.again(A, "a", () => {
      shutOne("signing-key.json", (d, x) => { d.private = x; });
      shutOne("lead-store-key.json", (d, x) => { d.private = x; });
      shutOne("teams.json", (d, x) => { for (const t of Object.values(d.teams)) for (const n of Object.keys(t.keys || {})) t.keys[n] = x; });
    });
    const dead = fs.readFileSync(at("signing-key.json"), "utf8"), deadOwn = fs.readFileSync(at("lead-store-key.json"), "utf8");
    const aside71 = (stem, text) => fs.readdirSync(A.ud).some((n) => new RegExp("^" + stem + "\\.unopened-\\d+\\.json$").test(n) && fs.readFileSync(at(n), "utf8") === text);
    const other71 = await w.signs(A, "a", "quill-other");
    const stood = fs.readFileSync(at("signing-key.json"), "utf8") === dead && !aside71("signing-key", dead) && svcState(A).signinPerson === labPerson("quill-lead");
    check(/that was another account/.test(String(other71.error)) && stood, "le71 a key here that does not open refuses another account's sign-in as that, and nothing is changed: " + short({ said: other71.error, stood }));
    const in71 = await w.signs(A, "a", "quill-lead");
    const oneKey = () => Object.values(K.teamKeysOf(A.teamsFile, shellVault())[A.teamId] || {}).length === 1;
    const teams71 = await lookUntil(A, async () => leads() && oneKey() && (await heldNow(A)()), 20);
    const kept71 = aside71("signing-key", dead) && aside71("lead-store-key", deadOwn);
    check(!in71.error && in71.person && kept71 && teams71, "le72 signed in with a signing key that does not open, the same account's sign-in is let through: the held file is kept beside, and the key, the team and its key come back from the account: "
      + short({ said: in71.error, kept: kept71, teams: teams71, pub: keyPub(A) === A.lead.public, key: oneKey() }));
    if (ONLY === "le71") return;

    /* le73: the same met after a Sign out, on what waits in the person's folder. */
    await lookUntil(A, heldNow(A), 20);
    await A.shell.ask("studio:licence-signout");
    await w.again(A, "a");
    const inHome = (n) => path.relative(A.ud, path.join(home, n)), old73 = Buffer.from("sealed before the sign-out").toString("base64");
    const shut73 = ["signing-key.json", "lead-store-key.json"].map((n) => shutOne(inHome(n), (d) => { d.private = old73; }));
    shutOne(inHome("teams.json"), (d) => { for (const t of Object.values(d.teams)) for (const n of Object.keys(t.keys || {})) t.keys[n] = old73; });
    const in73 = await w.signs(A, "a", "quill-lead");
    const teams73 = await lookUntil(A, async () => leads() && oneKey() && (await heldNow(A)()), 20);
    const found73 = (stem, text) => [A.ud, home].some((dir) => fs.existsSync(dir) && fs.readdirSync(dir).some((n) => new RegExp("^" + stem + "\\.unopened-\\d+\\.json$").test(n) && fs.readFileSync(path.join(dir, n), "utf8") === text));
    const kept73 = found73("signing-key", shut73[0]) && found73("lead-store-key", shut73[1]);
    check(!in73.error && in73.person && kept73 && teams73, "le73 signed out, and what waits for the person no longer opens: their sign-in sets it aside, and the key, the team and its key come back from the account: "
      + short({ said: in73.error, kept: kept73, teams: teams73, pub: keyPub(A) === A.lead.public, key: oneKey() }));
    if (ONLY === "le73") return;

    /* le35: signed in by a Studio that recorded no account with the work. */
    fs.rmSync(at("work-owner.json"), { force: true });
    const st = svcState(A);
    delete st.signinPerson;
    seatState(at("licence-service.json"), st);
    await A.shell.ask("studio:licence-signout");
    await w.again(A, "a");
    const left35 = personLeft(A.ud), stays35 = fs.existsSync(at("kept-work", "unowned", "teams.json")) && fs.existsSync(at("kept-work", "unowned", "signing-key.json"));
    const in35 = await w.signs(A, "a", "quill-other");
    check(!left35.length && stays35 && !in35.error && in35.person && keyPub(A) !== A.lead.public && !K.relayTeams(A.teamsFile).length,
      "le35 work with no account known at the sign-out is set aside whole under no account's name, and the next person to sign in meets none of it: " + short({ left: left35, stays: stays35, in: in35, teams: K.relayTeams(A.teamsFile).length }));
  } finally { delete process.env.STUDIO_TEST_RESET_RELAUNCH; await w.done(); }
}

/* A computer's files let go, and a computer taken off, in the relay's rows as its core does both at the list's limit. */
function offTheList(w, rows) {
  const letGo = (id) => { for (const [k, m] of rows.list("blob:")) if (m && m.writer === id) { rows.del(k); rows.del("seq:" + String(m.seq).padStart(16, "0")); rows.put("held:" + m.id, m); } };
  const takenOff = (id) => {
    rows.put("gone:" + id, Object.assign({}, rows.get("dev:" + id), { at: w.world.R.clock.now, ord: (rows.get("ord") || 0) + 1, cap: true }));
    rows.del("dev:" + id);
    letGo(id);
    for (const [k, s] of rows.list("ses:")) if (s && s.key === id) rows.put(k, Object.assign({}, s, { removed: true }));
    rows.put("listrev", (rows.get("listrev") || 0) + 1);
  };
  return { letGo, takenOff };
}
/* le39: the pinned relay's own mark on a computer newly on the list, and the computer's word that takes it off. Stood in: each file refused,
   the word refused (503), and a relay without the route (404). */
async function saysWhole() {
  const w = await workWorld(["quill-lead"]);
  const r = { rt: "none", whole: "ok", blobsDown: true, said: [], full: () => false }, plainT = w.world.transport;
  const says = (status, value) => ({ status, header: () => null, bytes: Buffer.from(JSON.stringify(value)), socket: null });
  w.world.transport = (name) => {
    const t = plainT(name);
    t.answer = async (method, url, headers, body) => {
      if (r.blobsDown && method === "PUT" && /\/b\/[0-9a-f]{32}$/.test(String(url))) return says(503, { error: "unavailable" });
      if (method !== "POST" || !/\/t\/[0-9a-f]{32}\/whole$/.test(String(url))) return null;
      if (String(url).indexOf(r.rt) < 0) return null;
      r.said.push(r.full());
      return r.whole === "down" ? says(503, { error: "unavailable" }) : r.whole === "none" ? says(404, { error: "missing" }) : null;
    };
    return t;
  };
  try {
    const A = await computerA(w.world, w.svc, w.lab);
    w.shells.push(A.shell);
    await A.shell.mod.leadStoreLook(true);
    /* The channel's cycles with no look between them: the service answers one key's store/studio twenty times an hour. */
    const ls = A.shell.mod.workStoreOf(), turns = async (done, n) => {
      for (let i = 0; i < n; i++) { const ch = ls.channel(); if (ch) { ch.kick(); await ch.idle(); await ls.tend(); } if (done()) return true; await wait(100); }
      return false;
    };
    await turns(() => false, 4);
    const rt = r.rt = ls.keys().rt, id = ls.me().id, rows = w.world.store(rt), { takenOff } = offTheList(w, rows);
    const mine = path.join(A.ud, LS.MIRROR_DIR, rt, "desks", id), here = () => Object.keys(filesOf(mine)).length, served = () => w.world.blobsBy(rt, id).filter((m) => !m.del).length;
    const marked = () => (rows.get("dev:" + id) || {}).back === true, word = () => (ls.state().away || {}).word || "", note = () => ({ said: r.said.length, word: word(), back: marked(), served: served(), here: here() });
    r.full = () => here() > 2 && served() >= here();
    /* Newly listed, its files refused: nothing said. Taken, the word refused: said again only after a later cycle, and owed until it is taken. */
    const out = { unsent: note() };
    r.blobsDown = false; r.whole = "down";
    await turns(() => r.said.length > 0, 20);
    const once = r.said.length;
    for (let i = 0; i < 3; i++) await ls.tend();
    out.refused = Object.assign(note(), { beats: r.said.length - once });
    r.whole = "ok";
    await turns(() => !word(), 20);
    out.said = note();
    const had = served(), settledAt = r.said.length;
    await turns(() => false, 2);
    out.quiet = r.said.length - settledAt;
    /* Taken off and listed again, a catalog its place names missing here and from the place: everything else goes, and the word waits for it. */
    const aside = path.join(w.lab, "catalog-aside");
    const off = async () => { takenOff(id); ls.channel().kick(); return until(async () => !ls.running(), 8000); };
    const on = () => A.shell.mod.leadStoreLook(true);
    out.off = await off();
    fs.renameSync(A.dir, aside);
    for (const n of fs.readdirSync(path.join(mine, Travel.PLACE_DIR))) fs.unlinkSync(path.join(mine, Travel.PLACE_DIR, n));
    await on();
    await turns(() => false, 6);
    out.lacking = Object.assign(note(), { more: r.said.length - settledAt });
    fs.renameSync(aside, A.dir);
    await turns(() => !word(), 20);
    out.again = Object.assign(note(), { more: r.said.length - settledAt });
    /* A relay without the route is done at its first answer. */
    const before = r.said.length;
    r.whole = "none";
    out.offOnce = await off();
    await on();
    await turns(() => !word() && served() >= had, 20);
    await turns(() => false, 2);
    out.older = Object.assign(note(), { more: r.said.length - before });
    out.allFull = r.said.length > 0 && r.said.every(Boolean);
    const ok = out.unsent.said === 0 && out.unsent.back && out.unsent.word === "owed" && out.refused.said > 0 && out.refused.beats === 0 && out.refused.word === "owed" && !out.said.word && !out.said.back && out.quiet === 0
      && out.off && out.lacking.more === 0 && out.lacking.back && out.lacking.word === "owed" && out.lacking.served > 0 && out.again.more === 1 && !out.again.word && !out.again.back && out.again.served >= had
      && out.offOnce && out.older.more === 1 && !out.older.word && out.older.served >= had && out.allFull;
    check(ok, "le39 a Studio newly on the account's list says its whole place is at the relay only once it is, each file sent and each catalog it names in place, and again after a later cycle where that was not taken; one taken off"
      + " and listed again sends everything first; a relay without the route is done: " + short(Object.assign({ ok }, out)));
  } finally { await w.done(); }
}
/* le38: a computer taken off the store's list while signed out, as the relay takes one off at the list's limit (the pinned relay/core.cjs
   storeWithdraw: its row gone, its files held and served to nobody), then signed in there again, and the other computer taken off after it. */
async function backOnTheList() {
  const w = await workWorld(["quill-lead"]);
  /* The first computer's word that its whole place is there is refused until it has signed out, so it leaves with that still owed. */
  const plainT = w.world.transport, word = { refused: true };
  w.world.transport = (name) => {
    const t = plainT(name);
    t.answer = async (method, url) => (word.refused && method === "POST" && /\/t\/[0-9a-f]{32}\/whole$/.test(String(url)) ? says503() : null);
    w.world.transport = plainT;
    return t;
  };
  try {
    const A = await computerA(w.world, w.svc, w.lab);
    w.shells.push(A.shell);
    const heldA = await lookUntil(A, heldNow(A), 30), rt = A.shell.mod.leadStoreOf().keys().rt, rows = w.world.store(rt), item = Object.keys(catalogsIn(path.dirname(A.dir)))[0];
    const { letGo, takenOff } = offTheList(w, rows);
    const G = await computerOf(w.world, w.svc, w.lab, "g", "quill-lead");
    w.shells.push(G.shell);
    const heldG = await lookUntil(G, async () => !!catalogsIn(path.join(w.lab, "g-projects"))[item] && (await heldNow(G)()), 20);
    const idOf = (c) => c.shell.mod.leadStoreOf().me().id, idA = idOf(A), files = () => w.world.blobsBy(rt, idA).filter((m) => !m.del).length, had = files();
    /* The person's copy too, whose catalogs no sign-in writes anew: only the word that A was taken off has them sent again. */
    const workRt = A.shell.mod.workStoreOf().keys().rt, work = offTheList(w, w.world.store(workRt)), filesW = () => w.world.blobsBy(workRt, idA).filter((m) => !m.del).length, hadW = filesW();
    const wordOf = (s) => ((s.state().away) || {}).word || "", owed = wordOf(A.shell.mod.leadStoreOf()) === "owed" && wordOf(A.shell.mod.workStoreOf()) === "owed";
    await A.shell.ask("studio:licence-signout");
    word.refused = false;
    await w.again(A, "a");
    const outSeen = await lookUntil(G, async () => G.shell.mod.leadStoreOf().holders(A.lead.public).indexOf(idA) < 0, 12);
    takenOff(idA);
    work.takenOff(idA);
    const none = files() + filesW(), back = await w.signs(A, "a", "quill-lead"), noted = () => A.shell.mod.leadStoreOf().state().away || null;
    const heldBack = await lookUntil(A, async () => (await heldNow(A)()) && !noted() && !wordOf(A.shell.mod.workStoreOf()), 20), sent = files(), left = noted(), sentW = filesW();
    /* G is taken off while its Studio runs and stays on: told at its channel, and not enrolled again by itself. */
    const lsG = G.shell.mod.leadStoreOf(), idG = idOf(G);
    takenOff(idG);
    lsG.channel().kick();
    const told = await until(async () => { const n = lsG.now(); return !lsG.running() && !!n && n.why === "capped"; }, 5000);
    await lsG.tend();
    const offG = { told, left: (lsG.state().away || {}).word || "", held: await lsG.heldAll(), listed: !!rows.get("dev:" + idG) };
    await G.shell.done();
    /* A long time away: the channel's whole list names none of A's files, and drops them from its mirror (the pinned channel's reconcile). */
    const lsA = A.shell.mod.leadStoreOf(), prog = lsA.channel().program, placeA = LS.placeRel(idA), inMirror = () => fs.existsSync(path.join(A.ud, LS.LEAD_MIRROR_DIR, rt, placeA));
    await lsA.channel().idle();
    letGo(idA);
    prog.reconcile([{ seq: prog.state().seq + 1, meta: { id: hex(16) } }]);
    const dropped = !inMirror(), again = await lookUntil(A, async () => inMirror() && !!prog.state().sent[placeA] && files() >= had, 8);
    const N = await computerOf(w.world, w.svc, w.lab, "n", "quill-lead");
    w.shells.push(N.shell);
    const found = async () => ({ key: keyPub(N) === A.lead.public, team: !!K.keptTeam(N.teamsFile, A.teamId), catalog: !!catalogsIn(path.join(w.lab, "n-projects"))[item] });
    await lookUntil(N, async () => Object.values(await found()).every(Boolean), 12);
    const has = await found();
    check(heldA && heldG && owed && had > 0 && hadW > 1 && none === 0 && !back.error && heldBack && outSeen && sent >= had && sentW >= hadW && !left && dropped && again && told && offG.left === "left" && !offG.held && !offG.listed && has.key && has.team && has.catalog,
      "le38 a computer taken off the account's list while signed out and signed in there again sends its whole place again, so with the other computer gone a new one finds the key, the team and the catalog; a running"
      + " Studio taken off stops its channel, counts nothing as held and does not enrol again by itself; and a place"
      + " dropped from the mirror after a long time away is written and sent again: "
      + short({ has, dropped, again, outSeen, offG, owed, had, hadW, sentW, none, sent, left, heldA, heldG, heldBack, back: back.error }));
  } finally { await w.done(); }
}

/* le40: EVERY READABLE PLACE UNDER THE ACCOUNT'S KEY IS TAKEN FROM, NOT THE LATEST WRITTEN ALONE. Three computers of one leader. A takes a
   person off its team, which makes key 2, starts to lead a second team, and closes; D, which was off line, then writes its place later
   without either and closes. B, off line meanwhile and not answered by the team's own relay, so the places are its only source, has both,
   and the key 1 it held stays. */
async function everyPlace() {
  const w = await workWorld(["quill-lead"]);
  try {
    const A = await computerA(w.world, w.svc, w.lab);
    w.shells.push(A.shell);
    /* A team B ends before the others write again: their places still carry it, and it does not come back to B. */
    const ended = "t-" + hex(8);
    K.keepTeamKey(A.teamsFile, A.vault, ended, 1, crypto.randomBytes(32));
    K.keepRelay(A.teamsFile, ended, Relay.relayId(), Relay.RELAY_URL);
    await lookUntil(A, heldNow(A), 30);
    const keysOf = (c) => { try { return K.teamKeysOf(c.teamsFile, c.vault)[A.teamId] || {}; } catch { return {}; } };
    const joined = async (name) => {
      const c = await computerOf(w.world, w.svc, w.lab, name, "quill-lead");
      w.shells.push(c.shell);
      const got = await lookUntil(c, async () => keyPub(c) === A.lead.public && !!keysOf(c)[1] && !!K.keptTeam(c.teamsFile, ended) && ((await c.shell.mod.leadStoreShown()) || {}).held === true, 30);
      return Object.assign(c, { got });
    };
    const D = await joined("d"), B = await joined("b");
    const noTeam = async (method, url) => (String(url).indexOf(A.rt) >= 0 ? { status: 503, bytes: Buffer.from("{}"), header: () => null } : null);
    B.relayT.answer = noTeam;
    B.relayT.down = true;
    D.relayT.down = true;
    const hadEnded = !!K.keptTeam(B.teamsFile, ended);
    K.endTeam(B.teamsFile, ended);
    const key1 = Buffer.from(keysOf(B)[1] || ""), off = await A.shell.ask("studio:member-remove", A.dir, A.teamId, A.desk.keyId, true);
    const second = "t-" + hex(8);
    K.keepTeamKey(A.teamsFile, A.vault, second, 1, crypto.randomBytes(32));
    K.keepRelay(A.teamsFile, second, Relay.relayId(), Relay.RELAY_URL);
    const placeBy = (c, id) => c.shell.mod.leadStoreOf().places().find((p) => p.by === id) || { t: 0 }, placeOf = (c, of) => placeBy(c, of.shell.mod.leadStoreOf().me().id);
    const wasB = placeOf(A, A).t;
    const aSent = await lookUntil(A, async () => placeOf(A, A).t > wasB && (await heldNow(A)()), 20), aAt = placeOf(A, A).t, idA = A.shell.mod.leadStoreOf().me().id, key2 = Buffer.from(keysOf(A)[2] || "");
    await A.shell.done();
    /* D's place, written while off line and later than A's, goes up; nothing more of the relay is answered to D, and it closes. */
    const own = "t-" + hex(8);
    K.keepTeamKey(D.teamsFile, D.vault, own, 1, crypto.randomBytes(32));
    K.keepRelay(D.teamsFile, own, Relay.relayId(), Relay.RELAY_URL);
    await D.shell.mod.leadStoreOf().tend();
    const storeRt = D.shell.mod.leadStoreOf().keys().rt, idD = D.shell.mod.leadStoreOf().me().id, dAt = placeOf(D, D).t;
    let put = 0;
    D.relayT.answer = async (method, url, headers, body) => {
      if (String(url).indexOf(storeRt) < 0 || /\/since\//.test(String(url)) && put) return { status: 503, bytes: Buffer.from("{}"), header: () => null };
      if (method !== "PUT") return null;
      const answer = D.relayT.answer;
      D.relayT.answer = null;
      const r = await D.relayT.request(method, url, headers, body);
      put++;
      D.relayT.answer = answer;
      return r;
    };
    D.relayT.down = false;
    D.shell.mod.leadStoreOf().channel().kick();
    await D.shell.mod.leadStoreOf().channel().idle();
    D.relayT.down = true;
    const dLacks = !keysOf(D)[2] || !K.keptTeam(D.teamsFile, second);
    await D.shell.done();
    B.relayT.down = false;
    const seen = await lookUntil(B, async () => placeBy(B, idD).t === dAt && placeBy(B, idA).t === aAt, 20);
    await lookUntil(B, async () => !!keysOf(B)[2] && !!K.keptTeam(B.teamsFile, second) && !!K.keptTeam(B.teamsFile, own), 6);
    const has = { key2: key2.length === 32 && Buffer.from(keysOf(B)[2] || "").equals(key2), key1: key1.length === 32 && Buffer.from(keysOf(B)[1] || "").equals(key1),
      second: !!K.keptTeam(B.teamsFile, second), ownOfD: !!K.keptTeam(B.teamsFile, own), signing: keyPub(B) === A.lead.public,
      endedStays: hadEnded && !K.keptTeam(B.teamsFile, ended) };
    /* A team let go here since A's place was taken stays gone: a place is taken once for each time it was written. */
    K.forgetTeam(B.teamsFile, second);
    await B.shell.mod.leadStoreOf().tend();
    has.takenOnce = !K.keptTeam(B.teamsFile, second);
    check(D.got && B.got && !!off && off.removed === A.desk.keyId && aSent && dAt > aAt && put > 0 && seen && Object.values(has).every(Boolean),
      "le40 three computers of one leader: the one that took a person off made key 2 and leads a second team, another then wrote its place later without them and closed, and the third has the key, the team and"
      + " what the later place carries, its own key 1 as it was, a team ended there does not come back, and a place already taken is not taken again: " + short({ has, joined: [D.got, B.got], off: off && (off.error || off.removed || "none"), aSent, later: dAt > aAt, put, seen, dLacks }));
  } finally { await w.done(); }
}

/* A team the service records as led by `sub`. */
function teamRecorded(svc, sub, team, rt) {
  const lic = svc.db.raw.prepare("SELECT id FROM licences WHERE owner = ?").get(svc.personOf(sub));
  svc.db.raw.prepare("INSERT INTO teams (team, rt, url, person, licence, at) VALUES (?, ?, ?, ?, ?, ?)").run(team, rt, Relay.RELAY_URL, svc.personOf(sub), lic.id, Date.now());
}
const says503 = () => ({ status: 503, header: () => null, bytes: Buffer.from("{}") });
/* The relay taking no file but of the stores `but`. */
const filesRefused = (but) => async (m, u, h) => (String(m).toUpperCase() !== "GET" && h && h["etiuda-blob"] && but.every((rt) => String(u).indexOf("/t/" + rt + "/") < 0) ? says503() : null);
const newTeam = async (c, name) => {
  const was = K.relayTeams(c.teamsFile).length, r = await c.shell.ask("studio:team-new", name);
  return { said: (r && r.error) || "", created: !!r && r.created === true, more: K.relayTeams(c.teamsFile).length - was };
};
const UNSENT_SAID = "This account leads teams, but their keys have not reached this computer.";
/* le41: A leads a team the service records. Its keys have not left A: first with no row at the service, then with a row and nothing at the relay. */
async function unfinishedCopy() {
  const w = await workWorld(["quill-lead"]);
  try {
    const A = await computerA(w.world, w.svc, w.lab);
    w.shells.push(A.shell);
    w.svc.busy.add(A.lead.public);
    teamRecorded(w.svc, "quill-lead", A.teamId, A.rt);
    const N = await computerOf(w.world, w.svc, w.lab, "n", "quill-lead");
    w.shells.push(N.shell);
    placeGrant(N.keyAt, N.lead.public);
    const lsN = () => N.shell.mod.leadStoreOf(), says = async () => ((await N.shell.mod.leadStoreShown()) || {}).teams;
    const seen = async () => ({ says: await says(), row: !!w.svc.kept("quill-lead", "lead"), places: lsN().keys() ? w.world.blobsBy(lsN().keys().rt, lsN().me().id).length : 0, press: await newTeam(N, "Quillmoor New") });
    const told = (s) => s.says === "unsent" && s.places === 0 && !s.press.created && s.press.more === 0 && s.press.said.indexOf(UNSENT_SAID) === 0;
    await lookUntil(N, async () => false, 2);
    const noRow = await seen();
    A.relayT.answer = filesRefused([A.rt]);
    w.svc.busy.delete(A.lead.public);
    await lookUntil(A, async () => false, 2);
    await lookUntil(N, async () => false, 2);
    const empty = await seen(), own = keyPub(N) === N.lead.public;
    A.relayT.answer = null;
    const sent = await lookUntil(A, heldNow(A), 20);
    const came = await lookUntil(N, async () => keyPub(N) === A.lead.public && !!K.keptTeam(N.teamsFile, A.teamId) && (await says()) === "", 20);
    check(told(noRow) && !noRow.row && told(empty) && empty.row && own && sent && came,
      "le41 teams the service records and no copy holds yet are never taken for none: another computer says their keys have not reached it, makes no row, no team and no place of its own, with no row at the service and "
      + "with one and nothing behind it; once they are sent it has them with nothing pressed: " + short({ noRow, empty, own, sent, came }));
  } finally { await w.done(); }
}
/* le43: A as a Studio from before the two copies left it: its key and teams in its place of the one copy, at the key's second generation. */
async function handOver() {
  const w = await workWorld(["quill-lead"]);
  try {
    const A = await computerA(w.world, w.svc, w.lab);
    w.shells.push(A.shell);
    const held = await lookUntil(A, heldNow(A), 30), lead = A.shell.mod.leadStoreOf(), work = A.shell.mod.workStoreOf(), id = lead.me().id, keys = work.keys();
    const mine = held ? lead.places().find((p) => p.by === id) : null, formerAt = path.join(A.ud, LS.MIRROR_DIR, keys.rt, LS.placeRel(id));
    await A.shell.done();
    await Promise.all([lead.leave(), work.leave()]);
    for (const n of [LS.LEAD_STATE_NAME, LS.LEAD_MIRROR_DIR]) fs.rmSync(path.join(A.ud, n), { recursive: true, force: true });
    for (const q of ["DELETE FROM store_keys WHERE kind = 'lead'", "DELETE FROM stores WHERE kind = 'lead'"]) w.svc.db.raw.prepare(q).run();
    const stAt = path.join(A.ud, LS.STATE_NAME);
    fs.writeFileSync(stAt, JSON.stringify(Object.assign(JSON.parse(fs.readFileSync(stAt, "utf8")), { gen: 2 })));
    fs.writeFileSync(formerAt, LS.placeText(Object.assign({}, mine, { t: Date.now(), gen: 2 }), keys.k));
    const former = () => { let t = ""; try { t = fs.readFileSync(formerAt, "utf8"); } catch { t = ""; } return { full: !!LS.placeRead(t, id, keys.k), bare: !!LS.bareRead(t, id) }; };
    A.relayT.answer = filesRefused([A.rt, keys.rt]);
    A.shell = await shellOf(w.world, w.svc, w.lab, "a", A.ud, A.keyAt, A.relayT);
    w.shells.push(A.shell);
    await lookUntil(A, async () => false, 4);
    const half = Object.assign(former(), { row: !!w.svc.kept("quill-lead", "lead"), held: ((await A.shell.mod.leadStoreShown()) || {}).held });
    await A.shell.done();
    const B = await computerOf(w.world, w.svc, w.lab, "b", "quill-lead");
    w.shells.push(B.shell);
    const bTook = await lookUntil(B, async () => keyPub(B) === A.lead.public && !!K.keptTeam(B.teamsFile, A.teamId), 20);
    A.relayT.answer = null;
    A.shell = await shellOf(w.world, w.svc, w.lab, "a", A.ud, A.keyAt, A.relayT);
    w.shells.push(A.shell);
    const done = await lookUntil(A, async () => former().bare && (await heldNow(A)()), 20), now = A.shell.mod.leadStoreOf().places().find((p) => p.by === id) || null;
    const whole = !!now && now.gen === 2 && now.pub === A.lead.public && LS.carriesAll(now.copy, mine.copy);
    const bKeeps = await lookUntil(B, async () => keyPub(B) === A.lead.public && !!K.keptTeam(B.teamsFile, A.teamId) && (await heldNow(B)()), 20);
    check(held && half.full && half.row && half.held === false && bTook && done && whole && bKeeps,
      "le43 the leader's part leaves the former copy only once the leader's own holds it: stopped with the own copy's keys kept and nothing yet at the relay, it stands where it was and another computer takes the key and the team from there; "
      + "then it goes over whole, the key's generation with it: " + short({ held, half, bTook, done, whole, gen: now && now.gen, bKeeps }));
  } finally { await w.done(); }
}
/* le44: the press that makes a team, with the service silent on the keys, then the relay silent on the leader's copy, then both answering; and again. */
async function teamWaits() {
  const w = await workWorld(["quill-lead", "quill-new"]);
  try {
    const A = await computerA(w.world, w.svc, w.lab);
    w.shells.push(A.shell);
    const held = await lookUntil(A, heldNow(A), 30), rt = held ? A.shell.mod.leadStoreOf().keys().rt : "none";
    const quiet = (r) => !r.created && r.more === 0 && r.said === "No team was made, because Etiuda's servers have not yet confirmed this computer's signing key. Try again in a few minutes.";
    hourPassed();
    w.svc.busy.add("quill-lead");
    const service = await newTeam(A, "Quillmoor One");
    w.svc.busy.delete("quill-lead");
    A.relayT.answer = async (m, u) => (String(u).indexOf("/t/" + rt + "/") >= 0 ? says503() : null);
    const relay = await newTeam(A, "Quillmoor One");
    A.relayT.answer = null;
    A.relayT.down = true;
    const offline = (await newTeam(A, "Quillmoor One")).said;
    A.relayT.down = false;
    w.svc.db.raw.prepare("INSERT INTO hits (bucket, slot, n) VALUES (?, ?, 60) ON CONFLICT (bucket, slot) DO UPDATE SET n = 60").run("store/keys:lead:" + A.lead.public, Math.floor(Date.now() / HOUR));
    const limited = (await newTeam(A, "Quillmoor One")).said;
    hourPassed();
    const words = offline === "No team was made, because this computer could not reach Etiuda's servers. Try again once it is online."
      && limited === "No team was made, because Etiuda's servers have not yet confirmed this computer's signing key. Try again in an hour.";
    const both = await newTeam(A, "Quillmoor One");
    w.svc.busy.add("quill-lead");
    const again = await newTeam(A, "Quillmoor Two");
    w.svc.busy.delete("quill-lead");
    const carried = await lookUntil(A, async () => { const ls = A.shell.mod.leadStoreOf(), p = ls.places().find((x) => x.by === ls.me().id); return !!p && (p.copy.relays || []).length === 2 && (await ls.heldAll()); }, 12);
    /* A person with no team whose leader's copy was ended: no look makes it anew, and a new team does. */
    const C = await computerOf(w.world, w.svc, w.lab, "c", "quill-new"), row = () => !!w.svc.kept("quill-new", "lead");
    w.shells.push(C.shell);
    const first = await lookUntil(C, async () => row() && (await heldNow(C)()), 20), rtC = first ? C.shell.mod.leadStoreOf().keys().rt : "none";
    w.svc.db.raw.prepare("UPDATE store_keys SET ended_at = ?, sealed = '' WHERE rt = ?").run(Date.now(), rtC);
    w.svc.db.raw.prepare("UPDATE stores SET ended_at = ? WHERE rt = ?").run(Date.now(), rtC);
    await C.shell.done();
    C.shell = await shellOf(w.world, w.svc, w.lab, "c", C.ud, C.keyAt, C.relayT);
    w.shells.push(C.shell);
    /* Looks of a running Studio, none of them a sign-in's own. */
    hourPassed();
    for (let i = 0; i < 3; i++) await C.shell.mod.leadStoreLook(false);
    const rests = first && !row() && C.shell.mod.leadStoreOf().now().state === "ended", asked = await C.shell.mod.leadStoreOf().confirmed(), anew = row();
    /* And one ended while the channel runs, which the service still names by its store. */
    const lsC = C.shell.mod.leadStoreOf(), rtN = lsC.running() ? lsC.keys().rt : "none";
    w.svc.db.raw.prepare("UPDATE store_keys SET ended_at = ?, sealed = '' WHERE rt = ?").run(Date.now(), rtN);
    w.svc.db.raw.prepare("UPDATE stores SET ended_at = ? WHERE rt = ?").run(Date.now(), rtN);
    const ranOn = rtN !== "none" && !row() && lsC.running(), askedOn = await lsC.confirmed(), anewOn = row() && lsC.keys().rt !== rtN;
    /* Account's line where one copy waits for a sign-in and the other does not. */
    const copies = [lsC, C.shell.mod.workStoreOf()], nows = copies.map((s) => s.now), on = { state: "on", why: "" }, waits = { state: "paused", why: "browser" };
    const lineOf = async (...said) => { copies.forEach((s, i) => { s.now = () => said[i]; }); return (await C.shell.mod.leadStoreShown()).line; };
    const lines = [await lineOf({ state: "paused", why: "unreached" }, waits), await lineOf(waits, on), await lineOf(on, waits), await lineOf(on, on)].join();
    copies.forEach((s, i) => { s.now = nows[i]; });
    /* Each other reason's own sentence, and the bubble's sign-in (why "signin-again") with the one a sign-in mends. */
    const lsA = A.shell.mod.leadStoreOf(), askedA = lsA.confirmed, reasons = [];
    for (const why of ["apart", "browser", "replaced", "gone"]) {
      lsA.confirmed = async () => why;
      const r = await A.shell.ask("studio:team-new", "Quillmoor Three");
      reasons.push([String(r.error || "").slice(0, 40), (r.said && r.said.why) || "", r.created === true]);
    }
    lsA.confirmed = askedA;
    const ownWords = JSON.stringify(reasons) === JSON.stringify([["No team was made. This account's teams a", "", false],
      ["No team was made. This computer's signin", "signin-again", false], ["No team was made. This account's keys we", "signin-again", false], ["No team was made. Etiuda's servers no lo", "", false]]);
    check(held && quiet(service) && quiet(relay) && words && ownWords && lines === "signin,signin,signin," && both.created && both.more === 1 && quiet(again) && carried && rests && asked === "" && anew && ranOn && askedOn === "" && anewOn,
      "le44 a new team is refused and nothing is made while the service does not confirm the key, or the relay does not, at the first team and at the next; with both confirming it is made and its key goes to the copy; a copy that was ended is made anew by a new team's check and by no look: "
      + short({ held, service, relay, both, again, carried, rests, asked, anew, ranOn, askedOn, anewOn, words: words || [offline, limited], lines, reasons: ownWords || reasons }));
  } finally { await w.done(); }
}
/* ---- the keys replaced (src/replace-keys.cjs) ---- */
const CUT = (at) => ({ STUDIO_TEST_REPLACE_CUT: at });
const storeNow = (c) => { try { return JSON.parse(fs.readFileSync(path.join(c.ud, "studio.json"), "utf8")); } catch { return {}; } };
/* The key files a profile holds, each opened with its seat's certificate: the one in place, the one waiting and the former ones. */
function keysIn(c) {
  const under = (d) => { try { return fs.readdirSync(path.join(c.ud, d)).map((n) => path.join(c.ud, d, n, "signing-key.json")); } catch { return []; } };
  return [c.keyAt, path.join(c.ud, "next-key", "signing-key.json")].concat(under("former-keys")).filter((p) => fs.existsSync(p))
    .map((p) => Object.assign({}, unlockKey(readKeyFile(p), labSecret(p)), { seat: seatBeside(path.dirname(p)) }));
}
function seatBeside(dir) {
  for (const n of ["seat.json", "licence-service.json"]) { try { const d = JSON.parse(fs.readFileSync(path.join(dir, n), "utf8")), s = n === "seat.json" ? d : d.seatCerts; if (s) return s.lead || s.studio || null; } catch { /* the next */ } }
  return null;
}
/* The keys held at `c` that the relay takes as the leader of `rt`, by their public halves. */
async function leadsAt(c, rt) {
  const out = [];
  for (const open of keysIn(c)) if (await Relay.leadSession({ request: c.relayT.request, url: Relay.RELAY_URL, rt, open, seat: () => open.seat })) out.push(open.public);
  return out;
}
const teamHeld = async (c, team) => { const row = K.relayTeams(c.teamsFile).find((r) => r.team === team), key = row && keysFileOf(c, row.lead); return row ? (await heldTeam(row.folder, { key })).team : null; };
function keysFileOf(c, pub) { const p = path.join(c.ud, "former-keys", String(pub).slice(0, 32), "signing-key.json"); return pub && pub !== keyPub(c) && fs.existsSync(p) ? p : c.keyAt; }
/* How many times the service was asked to end the other computers. */
function endsCounted(svc) {
  const c = { n: 0 }, go = svc.fetch;
  svc.fetch = async (url, init) => { if (String(url) === LICENCE_BASE + "keys/end" && JSON.parse(Buffer.from(init.body).toString("utf8")).key === "others") c.n++; return go(url, init); };
  return c;
}
const pressed = async (c, sub) => { BROWSER.sub = sub || "quill-lead"; BROWSER.then = ""; BROWSER.pages = []; return c.shell.ask("studio:keys-replace").catch((e) => ({ error: String(e && e.message) })); };
/* Goes on until the record is gone, as the starts, the looks and the syncs of a day would. */
const replacedWhole = (c, ms) => until(async () => { hourPassed(); if (!c.shell.mod.replacingNow()) return true; await c.shell.mod.replaceGoes(); return false; }, ms || 40000);
/* le50: the computer that pressed is lost between the first team and the second; another, signed in afterwards, finishes from the copy. */
async function keysLost() {
  const w = await workWorld(["quill-lead"]);
  try {
    const A = await computerA(w.world, w.svc, w.lab);
    w.shells.push(A.shell);
    await lookUntil(A, heldNow(A), 30);
    await newTeam(A, "Quillmoor Second");
    const two = K.relayTeams(A.teamsFile).find((r) => r.team !== A.teamId), was = keyPub(A);
    await lookUntil(A, heldNow(A), 20);
    await w.again(A, "a", null, CUT("teams.1"));
    const said = await pressed(A), cut = await until(async () => A.shell.mod.replaceRunNow().stopped(), 40000), half = [await leadsAt(A, A.rt), await leadsAt(A, two.rt)].map((l) => (l[0] === was ? "was" : "next"));
    const next = keyPub(A), first = half[0] === "next" ? A.teamId : two.team;
    /* The instant of a handover in which the file is the new key's and the row still the former's, and the one the other way about: the copy names both teams. */
    const named = async () => (await A.shell.mod.relayRows()).map((r) => r.team).sort().join(), both = [A.teamId, two.team].sort().join(), mids = [await named()];
    for (const [team, lead, back] of [[first, was, ""], [first === two.team ? A.teamId : two.team, "", was]]) { K.markRelay(A.teamsFile, team, { lead }); mids.push(await named()); K.markRelay(A.teamsFile, team, { lead: back }); }
    const carried = mids.every((m) => m === both);
    /* Lost between two teams: the first one's file, signed by the new key, has gone up. */
    const up = await until(async () => { await A.shell.mod.relaySync(); await A.shell.mod.relaySync(); return (await relayOwed(A.teamsFile, next)) === 0; }, 15000);
    await A.shell.done();
    const C = await computerOf(w.world, w.svc, w.lab, "c", "quill-lead");
    w.shells.push(C.shell);
    const took = await lookUntil(C, async () => keyPub(C) === next && !!K.keptTeam(C.teamsFile, A.teamId) && !!K.keptTeam(C.teamsFile, two.team), 20);
    const done = await until(async () => { hourPassed(); await C.shell.mod.replaceGoes(); await C.shell.mod.relaySync(); return !C.shell.mod.replacingNow() && !C.shell.mod.formersNow().length; }, 40000);
    const ends = [await leadsAt(C, A.rt), await leadsAt(C, two.rt)].map((l) => l.join());
    let teams = [];
    await until(async () => { hourPassed(); await C.shell.mod.relaySync(); teams = [await teamHeld(C, A.teamId), await teamHeld(C, two.team)]; return teams.every((t) => t && t.lead.public === next); }, 15000);
    /* The key each team's newest file is sealed under came with the copy too, whichever team was handed over first. */
    const keysC = K.teamKeysOf(C.teamsFile, C.vault), keyed = [A.teamId, two.team].map((id, i) => !!teams[i] && !!(keysC[id] || {})[teams[i].epoch]);
    check(carried && up && keyed.every(Boolean) && !said.error && cut && half.slice().sort().join() === "next,was" && took && done && ends.every((l) => l === next) && teams.every((t) => t && t.lead.public === next),
      "le50 the computer lost between two teams: the former key is in the copy, so another computer has both and hands the second team over, its people and catalogs as they were: "
      + short({ carried, up, keyed, said: said.error || "", cut, half, took, done, ends: ends.map((l) => l === next), teams: teams.map((t) => t && (t.lead.public === next ? "next" : t.lead.public === was ? "was" : "?")), rows: K.relayTeams(C.teamsFile).map((r) => (r.lead === next ? "next" : r.lead === was ? "was" : r.lead)), r: C.shell.mod.replacingNow(), formers: C.shell.mod.formersNow().length, said2: C.shell.said.slice(-5) }));
  } finally { await w.done(); }
}
/* The live files at the root of the relay team `rt`, each opened under `keys` by whichever of `leads` wrote it: {path, writer, body, id, rec, ct}. */
const TEAM_FILE = Engine.relayRules().channel.TEAM_NAME, HEAD_FILE = Engine.relayRules().channel.HEAD_NAME || Relay.HEAD_NAME;
function openedBlob(rt, keys, leads, m, ct) {
  const lead = leads.find((l) => keyIdFor(l) === m.writer);
  return lead ? Engine.relayRules().blob.openBlob({ relayTeamId: rt, epoch: m.epoch, teamKey: keys[m.epoch], trust: { lead: { keyId: m.writer, public: lead }, desks: [] }, counters: {},
    blob: { id: m.id, epoch: m.epoch, supersedes: m.supersedes == null ? null : m.supersedes, writerKeyId: m.writer, counter: m.counter, nonce: m.nonce, signature: m.sig, ciphertext: Buffer.from(ct || []) } }) : { ok: false };
}
function rootFiles(world, rt, keys, leads) {
  const out = [];
  for (const [k] of world.entries(rt)) {
    if (!k.startsWith("blob:")) continue;
    const { rec, ct } = world.recordOf(rt, k.slice(5)), r = ct && !rec.del ? openedBlob(rt, keys, leads, Object.assign({}, rec, { id: k.slice(5) }), ct) : { ok: false };
    if (r.ok && r.path.indexOf("/") < 0) out.push({ path: r.path, writer: rec.writer, body: r.body, id: k.slice(5), rec, ct });
  }
  return out;
}
/* The team file the relay holds changed for another blob, as a hostile relay or one set back would serve it. */
function rootSwapped(world, rt, from, to) {
  const s = world.store(rt), gone = (id) => { s.del("seq:" + String(s.get("blob:" + id).seq).padStart(16, "0")); s.del("blob:" + id); };
  gone(from.id);
  /* One that stood goes back to its own place in the list, any other comes last. */
  if (to.back) { s.put("blob:" + to.id, to.rec); s.put("seq:" + String(to.rec.seq).padStart(16, "0"), to.id); }
  else world.inject(rt, Object.assign({}, to.rec, { id: to.id }), to.ct);
}
/* THE KEYS REPLACED AND THE COMPUTER LOST IN THE MIDDLE OF HANDING ITS ONE TEAM OVER: the relay has the new key as its lead, and then
   "nothing", the computer is off line from that answer on; "catalog", from the first catalog it sends, which is not taken; "files", it goes on and the
   relay takes none of the team's files, or "catalogs", none of its catalogs. `before(A)` runs before the press. The computer is stopped at the end and never comes back. */
async function halfHanded(w, stop, before, unpublished) {
  const A = await computerA(w.world, w.svc, w.lab, unpublished);
  w.shells.push(A.shell);
  await lookUntil(A, heldNow(A), 30);
  if (before) await before(A);
  const was = keyPub(A), go = A.relayT.request, seen = { led: false, refused: 0, copies: 0 }, keysNow = () => K.teamKeysOf(A.teamsFile, A.vault)[A.teamId], catalogs = (await teamHeld(A, A.teamId)).catalogs.slice();
  A.relayT.request = async (method, url, headers, body) => {
    if (seen.led && method === "PUT" && String(url).indexOf("/t/" + A.rt + "/b/") > 0) {
      const m = JSON.parse(Buffer.from(headers["etiuda-blob"], "base64url").toString("utf8")), r = openedBlob(A.rt, keysNow(), [keyPub(A)], m, body);
      if (stop === "files" || (stop.startsWith("catalog") && r.ok && /\.ec$/.test(r.path))) { seen.refused++; if (stop === "catalog") A.relayT.down = true; return { status: 403, header: () => null, bytes: Buffer.from("{}") }; }
    }
    /* No copy of its own is written after the handover either. */
    if (seen.led && stop === "catalog" && method === "PUT" && String(url).indexOf("/t/" + A.rt + "/") < 0) { seen.copies++; return { status: 503, header: () => null, bytes: Buffer.from("{}") }; }
    const r = await go(method, url, headers, body);
    if (method === "POST" && String(url).endsWith("/t/" + A.rt + "/lead") && r.status === 200) { seen.led = true; if (stop === "nothing") A.relayT.down = true; }
    return r;
  };
  const said = await pressed(A), next = async () => (A.shell.mod.replacingNow() || {}).next || keyPub(A);
  const led = await until(async () => { hourPassed(); if (seen.led) return true; await A.shell.mod.replaceGoes(); return seen.led; }, 40000), nextPub = await next();
  let ended = true;
  if (stop === "catalog") await until(async () => seen.refused > 0, 30000);
  else if (stop !== "nothing") {
    /* As far as it goes of itself, and its copy written after that. */
    await until(async () => { hourPassed(); await A.shell.mod.replaceGoes(); await A.shell.mod.relaySync(); const r = A.shell.mod.replacingNow(); return !r || r.step === "doors"; }, 30000);
    /* The replacement over all the same, and the team's key then made new on its thirty-first day. */
    if (stop === "catalogs") {
      ended = !A.shell.mod.replacingNow() && A.shell.mod.formersNow().length === 1 && (await A.shell.ask("studio:licence")).replacing.done === true;
      const waits = async () => (await A.shell.ask("studio:licence")).replacing.waits.map((x) => x.team === A.teamId && x.why).join();
      ended = ended && (await waits()) === "refused";
      /* Off line meanwhile, or the relay's next answer says the licence runs. */
      A.relayT.down = true;
      await A.shell.mod.relaySync();
      K.markRelay(A.teamsFile, A.teamId, { lapse: { state: "read-only", until: Date.now() - 40 * DAY, readOnly: Date.now() - DAY, swept: null, at: Date.now() } });
      ended = ended && (await waits()) === "licence";
      K.markRelay(A.teamsFile, A.teamId, { lapse: null });
      A.relayT.down = false;
      const at = storeNow(A);
      fs.writeFileSync(path.join(A.ud, "studio.json"), JSON.stringify(Object.assign(at, { keyAgain: { [A.teamId]: { at: Date.now() - 31 * DAY, epoch: 1 } } })));
      ended = (await until(async () => { hourPassed(); await A.shell.mod.relaySync(); return ((await teamHeld(A, A.teamId)) || {}).epoch === 2; }, 15000)) && ended;
      await until(async () => { hourPassed(); await A.shell.mod.relaySync(); return rootFiles(w.world, A.rt, keysNow(), [nextPub]).some((f) => f.path === TEAM_FILE && f.rec.epoch === 2); }, 15000);
    }
    await lookUntil(A, async () => A.shell.mod.leadStoreOf().heldAll(), 12);
  }
  await A.shell.done();
  A.relayT.down = true;
  const keys = keysNow(), files = rootFiles(w.world, A.rt, keys, [was, nextPub]), byOf = (test) => files.filter((f) => test(f.path)).map((f) => (f.writer === keyIdFor(nextPub) ? "next" : "was")).join();
  return { A, was, next: nextPub, keys, catalogs, ended, ok: !said.error && led && ended && nextPub !== was, left: { team: byOf((p) => p === TEAM_FILE), catalog: byOf((p) => /\.ec$/.test(p)), refused: seen.refused, copies: seen.copies, ended } };
}
/* Another computer of the person, signed in afterwards, and what it makes of the replacement. */
async function goesOn(w, h, C) {
  const took = await lookUntil(C, async () => keyPub(C) === h.next && !!K.keptTeam(C.teamsFile, h.A.teamId), 20);
  const done = await until(async () => { hourPassed(); await C.shell.mod.replaceGoes(); await C.shell.mod.relaySync(); return !C.shell.mod.replacingNow() && !C.shell.mod.formersNow().length; }, 40000);
  const team = await teamHeld(C, h.A.teamId), read = readKeyFile(C.keyAt), box = openLeadBox(read, unlockKey(read, labSecret(C.keyAt)));
  return { box: !!team && !!box && team.lead.box === box.public, took, done, leads: (await leadsAt(C, h.A.rt)).join() === h.next, by: !!team && team.lead.public === h.next, people: !!team && team.roster.some((e) => e.desk.id === h.A.desk.keyId),
    catalogs: !!team && h.catalogs.length === 1 && team.catalogs.join() === h.catalogs.join() };
}
/* A desk new to the team, which follows the leader there is now and has nothing yet: whether it opens the catalog as that leader's. */
async function newDeskOpens(w, h, C, follows) {
  const A = h.A, keys = K.teamKeysOf(C.teamsFile, C.vault)[A.teamId] || {};
  const D = deskProgram(w.world, w.lab, "desk-" + hex(3), A.desk, { channel: { rt: A.rt, url: Relay.RELAY_URL, pin: () => ({ teamId: A.teamId, rt: A.rt, lead: { keyId: keyIdFor(follows || h.next), public: follows || h.next } }),
    keyFor: (e) => keys[e] || null, sealEpoch: () => 1, agree: agreeWith(A.desk.box), seat: deskSeat(A.desk.pub, { clock: () => w.world.R.clock.now, licence: svcState(C).licenceRef }) } });
  D.ch.start();
  let found = "";
  try {
    await until(async () => { await settle(D.ch); found = (() => { try { return fs.readdirSync(D.mirror).filter((n) => /\.ec$/.test(n) ).join(); } catch { return ""; } })(); return !!found && !!read(D.mirror, HEAD_FILE); }, 15000);
    const doc = JSON.parse(read(D.mirror, found)), seal = Engine.sealRules(), cat = doc.kind === seal.SEALED_KIND ? JSON.parse(seal.openSealed(keys[doc.epoch], doc)) : doc, head = JSON.parse(read(D.mirror, HEAD_FILE) || "{}");
    return { opens: cat.id === h.catalogs[0] && signatureHolds(cat, h.next), named: (head.editions || []).some((e) => e.catalog === cat.id) };
  } catch (e) { return { opens: false, found, why: String(e && e.message), said: D.said.slice(-3) }; } finally { await D.ch.stop(); }
}
/* THE KEYS REPLACED SEVERAL TIMES, NONE OF THE HANDOVERS ALL SENT, AND THE COMPUTER THEN LOST. `stops`, one a press: "files", the relay takes none of
   the team's files from its handover on; "catalogs", its team file and none of its catalogs; "copy", cut once the copy names the new key, before the
   team is handed. As halfHanded answers, with `pubs` the signing keys in their order. */
async function handedAgain(w, stops, between) {
  const A = await computerA(w.world, w.svc, w.lab);
  w.shells.push(A.shell);
  await lookUntil(A, heldNow(A), 30);
  const pubs = [keyPub(A)], go = A.relayT.request, seen = { led: 0, stop: "", refused: 0 }, keysNow = () => K.teamKeysOf(A.teamsFile, A.vault)[A.teamId], catalogs = (await teamHeld(A, A.teamId)).catalogs.slice();
  A.relayT.request = async (method, url, headers, body) => {
    if (seen.led && method === "PUT" && String(url).indexOf("/t/" + A.rt + "/b/") > 0) {
      const m = JSON.parse(Buffer.from(headers["etiuda-blob"], "base64url").toString("utf8")), r = openedBlob(A.rt, keysNow(), pubs.concat(keyPub(A)), m, body);
      if (seen.stop === "files" || (r.ok && /\.ec$/.test(r.path))) { seen.refused++; return { status: 403, header: () => null, bytes: Buffer.from("{}") }; }
    }
    const r = await go(method, url, headers, body);
    if (method === "POST" && String(url).endsWith("/t/" + A.rt + "/lead") && r.status === 200) seen.led++;
    return r;
  };
  let ok = true;
  for (const stop of stops) {
    if (stop === "copy") await w.again(A, "a", null, CUT("copy"));
    else seen.stop = stop;
    const led = seen.led, said = await pressed(A);
    ok = ok && !said.error && (stop === "copy" ? await until(async () => A.shell.mod.replaceRunNow().stopped(), 40000)
      : await until(async () => { hourPassed(); await A.shell.mod.replaceGoes(); await A.shell.mod.relaySync(); return seen.led > led && !A.shell.mod.replacingNow(); }, 40000));
    if (stop !== "copy") await lookUntil(A, async () => A.shell.mod.leadStoreOf().heldAll(), 12);
    pubs.push(keyPub(A));
    if (between) await between(A, pubs);
  }
  await A.shell.done();
  A.relayT.down = true;
  const keys = keysNow(), files = rootFiles(w.world, A.rt, keys, pubs), byOf = (test) => files.filter((f) => test(f.path)).map((f) => pubs.findIndex((p) => keyIdFor(p) === f.writer)).join();
  return { A, was: pubs[0], next: pubs[pubs.length - 1], pubs, keys, catalogs, ok: ok && new Set(pubs).size === stops.length + 1,
    left: { team: byOf((p) => p === TEAM_FILE), catalog: byOf((p) => /\.ec$/.test(p)), lead: pubs.indexOf(w.world.store(A.rt).get("team").lead.pub), refused: seen.refused } };
}
/* le79 to le83: another computer finishes the chain of keys, for a desk that follows any key of it. `left`, by the keys' order: whose the team file and the
   catalog at the relay are, and which key leads there. */
async function handedChain(id, stops, left, what) {
  const w = await workWorld(["quill-lead"]);
  try {
    const h = await handedAgain(w, stops), C = await computerOf(w.world, w.svc, w.lab, "c", "quill-lead");
    w.shells.push(C.shell);
    const cut = h.ok && [h.left.team, h.left.catalog, h.left.lead].join() === left.join(), got = await goesOn(w, h, C), desks = [];
    for (const pub of h.pubs) desks.push(await newDeskOpens(w, h, C, pub));
    const waits = (await C.shell.ask("studio:licence")).replacing.waits.map((x) => x.why).join();
    check(cut && Object.values(got).every(Boolean) && desks.every((d) => d.opens && d.named), id + " " + what + ": another computer signed in afterwards leads the team, with its people and its catalog, and a desk following any of the keys opens the catalog: "
      + short({ cut, left: h.left, got, desks, waits, r: C.shell.mod.replacingNow(), formers: C.shell.mod.formersNow().length, log: C.shell.said.slice(-6) }));
  } finally { await w.done(); }
}
/* le85: the computer that goes on closed once it has signed the chain's first step and before the relay hears of it. */
async function chainCut() {
  const w = await workWorld(["quill-lead"]);
  try {
    const h = await handedAgain(w, ["files", "files"]), C = await computerOf(w.world, w.svc, w.lab, "c", "quill-lead"), go = C.relayT.request, mirror = K.relayMirror(C.teamsFile, h.A.rt), leadAt = () => { try { return JSON.parse(read(mirror, TEAM_FILE)).lead.public; } catch { return ""; } };
    w.shells.push(C.shell);
    C.relayT.request = async (...a) => { if (leadAt() === h.pubs[1]) C.relayT.down = true; return go(...a); };
    await lookUntil(C, async () => keyPub(C) === h.next && !!K.keptTeam(C.teamsFile, h.A.teamId), 20);
    const cut = await until(async () => { hourPassed(); await C.shell.mod.replaceGoes(); return C.relayT.down === true; }, 40000);
    await C.shell.mod.replaceGoes();
    const row = (await C.shell.mod.relayRows())[0] || {}, names = [leadAt(), row.lead, (row.before || []).join()].map((p) => h.pubs.indexOf(p)).join(), sent = rootFiles(w.world, h.A.rt, h.keys, h.pubs.slice(1)).length;
    C.relayT.request = go;
    C.relayT.down = false;
    await w.again(C, "c");
    const got = await goesOn(w, h, C), desks = [];
    for (const pub of h.pubs) desks.push(await newDeskOpens(w, h, C, pub));
    check(h.ok && cut && names === "1,1,0" && sent === 0 && Object.values(got).every(Boolean) && desks.every((d) => d.opens && d.named),
      "le85 closed in the middle of the chain, its copy still names every key, nothing was sent, and the next start finishes it: " + short({ ok: h.ok, cut, names, sent, got, desks, r: C.shell.mod.replacingNow(), log: C.shell.said.slice(-6) }));
  } finally { await w.done(); }
}
/* le86: a second computer that took the copy after the first replacement and could not finish it, then signed in again after the second. */
async function chainBehind() {
  const w = await workWorld(["quill-lead"]);
  try {
    let E = null, behind = false, go = null;
    const h = await handedAgain(w, ["files", "files"], async (A, pubs) => {
      if (E) return;
      E = await computerOf(w.world, w.svc, w.lab, "e", "quill-lead");
      w.shells.push(E.shell);
      /* A sign-in in the browser, whose renewal the service then answers. */
      await w.signs(E, "e", "quill-lead");
      go = E.relayT.request;
      E.relayT.request = async (m, u, ...a) => (String(u).indexOf("/t/" + A.rt + "/") >= 0 ? { status: 503, header: () => null, bytes: Buffer.from("{}") } : go(m, u, ...a));
      behind = await lookUntil(E, async () => keyPub(E) === pubs[1] && (K.relayTeams(E.teamsFile).find((r) => r.team === A.teamId) || {}).lead === pubs[0], 20);
    });
    E.relayT.request = go;
    /* Its licence check hears that it was signed out. */
    await E.shell.ask("studio:licence-check").catch(() => {});
    const out = svcState(E).signinOut === "ended", back = await w.signs(E, "e", "quill-lead"), got = await goesOn(w, h, E), desks = [];
    for (const pub of h.pubs) desks.push(await newDeskOpens(w, h, E, pub));
    check(h.ok && behind && out && !back.error && Object.values(got).every(Boolean) && desks.every((d) => d.opens && d.named),
      "le86 another computer left with the copy from between the two replacements signs in again: it takes the second new key and every key before it, and finishes: " + short({ ok: h.ok, left: h.left, behind, out, back, got, desks, r: E.shell.mod.replacingNow(), formers: E.shell.mod.formersNow().length, log: E.shell.said.slice(-6) }));
  } finally { await w.done(); }
}
/* Computer C with the lost computer's team, all it owed finished, and `ends()` for its replacement ended. */
async function chainNext(w, h) {
  const C = await computerOf(w.world, w.svc, w.lab, "c", "quill-lead");
  w.shells.push(C.shell);
  return { C, ends: () => until(async () => { hourPassed(); await C.shell.mod.replaceGoes(); await C.shell.mod.relaySync(); return !C.shell.mod.replacingNow(); }, 40000),
    took: () => lookUntil(C, async () => keyPub(C) === h.next && !!K.keptTeam(C.teamsFile, h.A.teamId), 20) };
}
const rowOf = (c, team, pubs) => { const r = K.relayTeams(c.teamsFile).find((x) => x.team === team) || { handedBefore: [] }; return [r.lead, r.handedBy, r.handedBefore.join()].map((p) => (p.length > 64 ? p.split(",").map((x) => pubs.indexOf(x)).join("+") : p ? pubs.indexOf(p) : "-")).join(); };
/* A computer lost before, started and signed in again. */
async function comesBack(w, A) {
  A.relayT.down = false;
  A.relayT.request = w.world.transport("a2").request;
  await w.again(A, "a");
  await A.shell.ask("studio:licence-check").catch(() => {});
  return w.signs(A, "a", "quill-lead");
}
/* le87 and le90: the first computer, its own handover unsent, comes back after another took its copy, replaced the keys once and again up to the copy, and was
   lost. The relay has the key before the last, which the first computer never had in place. `sent`: whether the other's files were taken. */
async function chainReturns(id, sent) {
  const w = await workWorld(["quill-lead"]);
  try {
    const h = await handedAgain(w, ["files"]), A = h.A, { C, ends, took } = await chainNext(w, h), go = C.relayT.request, pubs = h.pubs.slice();
    if (!sent) C.relayT.request = async (m, u, ...a) => (m === "PUT" && String(u).indexOf("/t/" + A.rt + "/b/") > 0 ? { status: 403, header: () => null, bytes: Buffer.from("{}") } : go(m, u, ...a));
    await w.signs(C, "c", "quill-lead");
    let ok = (await took()) && (await ends());
    await pressed(C);
    ok = (await ends()) && ok;
    pubs.push(keyPub(C));
    await lookUntil(C, async () => C.shell.mod.leadStoreOf().heldAll(), 12);
    await w.again(C, "c", null, CUT("copy"));
    await pressed(C);
    ok = (await until(async () => C.shell.mod.replaceRunNow().stopped(), 40000)) && ok;
    pubs.push(keyPub(C));
    await C.shell.done();
    C.relayT.down = true;
    const left = [pubs.indexOf(w.world.store(A.rt).get("team").lead.pub), rowOf(A, A.teamId, pubs)].join(), back = await comesBack(w, A), h2 = Object.assign({}, h, { next: pubs[3], pubs }), got = await goesOn(w, h2, A), desks = [];
    for (const pub of pubs) desks.push(await newDeskOpens(w, h2, A, pub));
    check(h.ok && ok && left === "2,1,0,-" && !back.error && Object.values(got).every(Boolean) && desks.every((d) => d.opens && d.named),
      id + " a computer with its own handover unsent signs in again after another replaced the keys twice, " + (sent ? "everything sent the first time" : "nothing sent") + ", and was lost: it finishes for a desk that follows any of the keys: "
        + short({ ok: h.ok && ok, left, back, got, desks, row: rowOf(A, A.teamId, pubs), r: A.shell.mod.replacingNow(), ho: (storeNow(A).handover || {}).step, log: A.shell.said.slice(-6) }));
  } finally { await w.done(); }
}
/* le88 and le91: the relay's answer to the first computer's handover never came, so its record stands, and another computer finished that handover.
   `again`: that one then replaced the keys again and was lost, "copy" once the copy was written, "files" once the relay had the new key, so what the
   first computer had begun is for a key no longer in place. */
async function recordReturns(id, again) {
  const w = await workWorld(["quill-lead"]);
  try {
    const A = await computerA(w.world, w.svc, w.lab), go = A.relayT.request;
    w.shells.push(A.shell);
    await lookUntil(A, heldNow(A), 30);
    const pubs = [keyPub(A)], keys = K.teamKeysOf(A.teamsFile, A.vault)[A.teamId], catalogs = (await teamHeld(A, A.teamId)).catalogs.slice();
    A.relayT.request = async (m, u, ...a) => (m === "POST" && String(u).endsWith("/t/" + A.rt + "/lead") ? { status: 0, header: () => null, bytes: Buffer.alloc(0) } : go(m, u, ...a));
    await pressed(A);
    let ok = await until(async () => { hourPassed(); await A.shell.mod.replaceGoes(); return (storeNow(A).handover || {}).step === "(ii)"; }, 40000);
    pubs.push(keyPub(A));
    await A.shell.done();
    A.relayT.down = true;
    const h = { A, was: pubs[0], next: pubs[1], pubs, keys, catalogs }, { C, ends, took } = await chainNext(w, h);
    await w.signs(C, "c", "quill-lead");
    ok = (await took()) && (await ends()) && ok;
    await until(async () => { hourPassed(); await C.shell.mod.relaySync(); return C.shell.mod.formersNow().length === 0; }, 20000);
    await lookUntil(C, async () => C.shell.mod.leadStoreOf().heldAll(), 12);
    if (again === "copy") await w.again(C, "c", null, CUT("copy"));
    const cGo = C.relayT.request;
    if (again === "files") C.relayT.request = async (m, u, ...a) => (m === "PUT" && String(u).indexOf("/t/" + A.rt + "/b/") > 0 ? { status: 403, header: () => null, bytes: Buffer.from("{}") } : cGo(m, u, ...a));
    await pressed(C);
    ok = (again === "copy" ? await until(async () => C.shell.mod.replaceRunNow().stopped(), 40000) : await ends()) && ok;
    if (again === "files") await lookUntil(C, async () => C.shell.mod.leadStoreOf().heldAll(), 12);
    pubs.push(keyPub(C));
    await C.shell.done();
    C.relayT.down = true;
    /* A handover from a key set aside by hand, not a replacement's own: only the copy taken lets go of its record. */
    if (again === "files") { const cur = storeNow(A); cur.handover.oldKeyFile = path.join(A.ud, "aside.json"); fs.writeFileSync(path.join(A.ud, "studio.json"), JSON.stringify(cur)); }
    const record = (storeNow(A).handover || {}).newPub === pubs[1], back = await comesBack(w, A);
    const h2 = Object.assign({}, h, { was: pubs[1], next: pubs[2], pubs }), got = await goesOn(w, h2, A), desk = await newDeskOpens(w, h2, A);
    check(ok && record && !back.error && new Set(pubs).size === 3 && Object.values(got).every(Boolean) && desk.opens && desk.named,
      id + " what was begun for a key replaced since on another computer holds nothing up: the first computer signs in again and finishes the later replacement, " + (again === "copy" ? "stopped after its copy: " : "its files not sent: ")
        + short({ ok, record, back, got, desk, row: rowOf(A, A.teamId, pubs), r: A.shell.mod.replacingNow(), ho: storeNow(A).handover && [storeNow(A).handover.step, pubs.indexOf(storeNow(A).handover.newPub)], log: A.shell.said.slice(-6) }));
  } finally { await w.done(); }
}
/* le89: two teams another's key leads at the relay when they are to be handed. Once either is this person's again it is handed, whatever the other waits for. */
async function refusedApart() {
  const w = await workWorld(["quill-lead"]);
  try {
    const A = await computerA(w.world, w.svc, w.lab);
    w.shells.push(A.shell);
    await lookUntil(A, heldNow(A), 30);
    await newTeam(A, "Quillmoor Second");
    await lookUntil(A, heldNow(A), 20);
    const was = keyPub(A), other = await makePair(), rts = K.relayTeams(A.teamsFile).map((r) => r.rt), rows = rts.map((rt) => w.world.store(rt)), teams = rows.map((r) => r.get("team")), leadOf = (i) => rows[i].get("team").lead.pub;
    const go = A.relayT.request, n = { asked: 0 };
    A.relayT.request = async (m, u, ...a) => { const r = await go(m, u, ...a); if (m === "POST" && /\/lead$/.test(String(u)) && r.status >= 400) n.asked++; return r; };
    rows.forEach((r, i) => r.put("team", Object.assign({}, teams[i], { lead: { keyId: other.keyId, pub: other.public } })));
    const said = await pressed(A), both = await until(async () => A.shell.mod.replacingNow() && A.shell.mod.replacingNow().waits === "later" && n.asked > 1, 40000);
    /* The one its last refused handover was not of. */
    const held = (storeNow(A).handover || {}).rt, i = rts.findIndex((rt) => rt !== held);
    rows[i].put("team", teams[i]);
    const next = keyPub(A), one = await until(async () => { hourPassed(); await A.shell.mod.replaceGoes(); return leadOf(i) === next; }, 15000), waits = leadOf(1 - i) === other.public;
    rows[1 - i].put("team", teams[1 - i]);
    const end = await replacedWhole(A);
    check(!said.error && both && held && next !== was && one && waits && end && leadOf(1 - i) === next,
      "le89 two teams the relay would not hand over: the one that can be again is handed at once, and does not wait for the other: " + short({ both, held: !!held, one, waits, end, r: A.shell.mod.replacingNow(), n, log: A.shell.said.slice(-6) }));
  } finally { await w.done(); }
}
/* A team whose file was handed on `times` times already, the last to computer A's key, all of it sent. */
async function handedTimes(A, times) {
  const row = K.relayTeams(A.teamsFile)[0], open = unlockKey(readKeyFile(A.keyAt), labSecret(A.keyAt)), blob = Engine.relayRules().blob, doc = JSON.parse(read(row.folder, TEAM_FILE)), pairs = [];
  for (let i = 0; i < times; i++) pairs.push(await makePair());
  const ends = pairs.concat(open), named = (p) => ({ keyId: p.keyId, public: p.public });
  doc.handover = pairs.map((p, i) => {
    const step = { format: 1, kind: "etiuda-team-handover", team: A.teamId, from: named(p), to: named(ends[i + 1]), sig: { alg: "Ed25519", keyId: p.keyId, value: "" } };
    step.sig.value = crypto.sign(null, blob.handoverSignedBytes(step), crypto.createPrivateKey({ key: Buffer.from(p.der, "hex"), format: "der", type: "pkcs8" })).toString("hex");
    return step;
  });
  delete doc.sig;
  doc.rev = (doc.rev || 0) + 1;
  fs.writeFileSync(path.join(row.folder, TEAM_FILE), JSON.stringify(await signDocument(doc, open), null, 1) + "\n");
  return lookUntil(A, heldNow(A), 20);
}
/* le92 and le93: the keys replaced once more than a team's chain takes, finished on the computer it was pressed on, or on another after a loss at the copy, where
   the last handover the chain took was never sent, so no file the relay has tells how long it is. */
async function chainFull(id, lost) {
  const w = await workWorld(["quill-lead"]);
  try {
    const A = await computerA(w.world, w.svc, w.lab);
    w.shells.push(A.shell);
    await lookUntil(A, heldNow(A), 30);
    let up = await handedTimes(A, lost ? 7 : 8);
    if (lost) {
      const go = A.relayT.request;
      A.relayT.request = async (m, u, ...a) => (m === "PUT" && String(u).indexOf("/t/" + A.rt + "/b/") > 0 ? { status: 403, header: () => null, bytes: Buffer.from("{}") } : go(m, u, ...a));
      up = !(await pressed(A)).error && (await until(async () => { hourPassed(); await A.shell.mod.replaceGoes(); await A.shell.mod.relaySync(); return !A.shell.mod.replacingNow(); }, 40000)) && up;
      await lookUntil(A, async () => A.shell.mod.leadStoreOf().heldAll(), 12);
    }
    const was = keyPub(A), steps = ((await teamHeld(A, A.teamId)) || { handover: [] }).handover.length, n = { lead: 0 };
    if (lost) await w.again(A, "a", null, CUT("copy"));
    const counted = (c) => { const go = c.relayT.request; c.relayT.request = async (m, u, ...a) => { if (m === "POST" && /\/lead$/.test(String(u))) n.lead++; return go(m, u, ...a); }; };
    counted(A);
    const said = await pressed(A);
    let C = A;
    if (lost) {
      await until(async () => A.shell.mod.replaceRunNow().stopped(), 40000);
      await A.shell.done();
      A.relayT.down = true;
      C = await computerOf(w.world, w.svc, w.lab, "c", "quill-lead");
      w.shells.push(C.shell);
      counted(C);
      await lookUntil(C, async () => keyPub(C) === keyPub(A) && !!K.keptTeam(C.teamsFile, A.teamId), 20);
    }
    const ended = await until(async () => { hourPassed(); await C.shell.mod.replaceGoes(); return keyPub(C) !== was && !C.shell.mod.replacingNow(); }, 40000);
    const kept = (await C.shell.ask("studio:licence")).replacing.kept.map((k) => [k.team === A.teamId, k.why].join()).join(), leads = w.world.store(A.rt).get("team").lead.pub === was;
    /* A handover asked for in any other way meets the same limit, said, before the relay hears of it. */
    const press = lost ? null : await (async (r) => C.shell.mod.runHandover(r.folder, "other-hands", { team: r.team, folder: r.folder }))(K.relayTeams(C.teamsFile)[0]).then(() => "", (e) => String((e && e.said && (e.said.text || e.said.said)) || (e && e.message) || e));
    check(up && steps === 8 && !said.error && ended && kept === "true,full" && leads && n.lead === 0 && (lost || (/^This team has been handed to a new key 8 times/.test(press) && !storeNow(C).handover)),
      id + " a team handed on as often as a team can be keeps its key and its place at the relay, which is asked nothing, and Account names it" + (lost ? ", on a computer that has it from the copy alone: " : ": ")
        + short({ up, steps, said: said.error || "", ended, kept, leads, n, press, r: C.shell.mod.replacingNow(), log: C.shell.said.slice(-6) }));
  } finally { await w.done(); }
}
/* le95: a team with a handover still unsent, handed on from a key that was set aside and is not kept as a former one. The relay's answer is the leg's own. */
async function handedUnkept() {
  const w = await workWorld(["quill-lead"]);
  try {
    let got = null;
    await handedAgain(w, ["files"], async (A, pubs) => {
      const pair = await makePair(), aside = path.join(A.ud, "aside.json"), go = A.relayT.request, was = rowOf(A, A.teamId, pubs), row = K.relayTeams(A.teamsFile)[0];
      fs.copyFileSync(A.keyAt, aside);
      fs.writeFileSync(A.keyAt, JSON.stringify(osFile(pair, SHELL_VAULT.encryptString(pair.der))));
      const cur = storeNow(A);
      fs.writeFileSync(path.join(A.ud, "studio.json"), JSON.stringify(Object.assign(cur, { oldSigningKeys: (cur.oldSigningKeys || []).concat({ file: aside, public: pubs[1] }) })));
      A.relayT.request = async (m, u, ...a) => (m === "POST" && /\/lead$/.test(String(u)) ? { status: 200, header: () => null, bytes: Buffer.from(JSON.stringify({ ok: true })) } : { status: 0, header: () => null, bytes: Buffer.alloc(0) });
      const said = await A.shell.mod.runHandover(row.folder, "other-hands", { team: row.team, folder: row.folder }).then(() => "", (e) => String((e && e.message) || e));
      got = { was, said, now: rowOf(A, A.teamId, pubs.concat(pair.public)) };
      A.relayT.request = go;
    });
    check(!!got && got.was === "1,0,-" && got.said === "" && got.now === "2,-,-", "le95 a team handed on from a key kept nowhere names no earlier one either, so nothing holds an old key back for good: " + short(got));
  } finally { await w.done(); }
}
/* le94: the relay refuses the new key's grant to the computer that finishes. */
async function chainRefused() {
  const w = await workWorld(["quill-lead"]);
  try {
    const h = await handedAgain(w, ["files", "copy"]), C = await computerOf(w.world, w.svc, w.lab, "c", "quill-lead"), go = C.relayT.request, n = { lead: 0 };
    w.shells.push(C.shell);
    C.relayT.request = async (m, u, ...a) => {
      if (m !== "POST" || !String(u).endsWith("/t/" + h.A.rt + "/lead")) return go(m, u, ...a);
      n.lead++;
      return { status: 403, header: () => null, bytes: Buffer.from(JSON.stringify({ error: "bad-grant" })) };
    };
    const took = await lookUntil(C, async () => keyPub(C) === h.next && !!K.keptTeam(C.teamsFile, h.A.teamId), 20), ended = await until(async () => { hourPassed(); await C.shell.mod.replaceGoes(); return !C.shell.mod.replacingNow(); }, 30000);
    const kept = (await C.shell.ask("studio:licence")).replacing.kept.map((k) => [k.team === h.A.teamId, k.why].join()).join(), formers = C.shell.mod.formersNow().length;
    check(h.ok && took && ended && kept === "true,licence" && n.lead === 2 && formers === 2,
      "le94 the relay refuses the grant of the computer that goes on: asked once more with a fresh one, the team then keeps its key, named with why, and every key of it is still held: " + short({ ok: h.ok, took, ended, kept, n, formers, r: C.shell.mod.replacingNow(), log: C.shell.said.slice(-6) }));
  } finally { await w.done(); }
}
/* le96: two teams, one of which cannot be finished: its file is damaged here as the relay takes the new key, the other's relay not answering just then. */
async function tornApart() {
  const w = await workWorld(["quill-lead"]);
  try {
    const A = await computerA(w.world, w.svc, w.lab);
    w.shells.push(A.shell);
    await lookUntil(A, heldNow(A), 30);
    await newTeam(A, "Quillmoor Second");
    await lookUntil(A, heldNow(A), 20);
    const rows = K.relayTeams(A.teamsFile), order = [], go = A.relayT.request, was = keyPub(A);
    let away = true, torn = 0;
    A.relayT.request = async (m, u, ...a) => {
      const rt = m === "POST" ? (/\/t\/([0-9a-f]{32})\/lead$/.exec(String(u)) || [])[1] : "";
      if (rt && order.indexOf(rt) < 0) order.push(rt);
      if (rt && rt === order[0] && away) return { status: 503, header: () => null, bytes: Buffer.from("{}") };
      const r = await go(m, u, ...a);
      if (rt && rt === order[1] && r.status === 200 && !torn++) fs.writeFileSync(path.join(rows.find((x) => x.rt === rt).folder, TEAM_FILE), "{");
      return r;
    };
    const said = await pressed(A), broke = await until(async () => torn > 0, 40000);
    for (let i = 0; i < 2; i++) { hourPassed(); await A.shell.mod.replaceGoes(); }
    away = false;
    const next = keyPub(A), leads = (i) => w.world.store(order[i]).get("team").lead.pub === next;
    const handed = await until(async () => { hourPassed(); await A.shell.mod.replaceGoes(); await A.shell.mod.relaySync(); return leads(0); }, 20000);
    check(!said.error && broke && next !== was && handed && leads(1), "le96 a team whose handover fails here after the relay has the new key holds up no other: " + short({ said: said.error, broke, handed, torn: leads(1), ho: (storeNow(A).handover || {}).step, log: A.shell.said.slice(-4) }));
  } finally { await w.done(); }
}
/* Computer A with a copy of its catalog the channel kept apart (channel.cjs keepApart): the same bytes beside it, or with `ahead` a revision three higher, stopped by their hash. `there()` names the
   files at the relay, `stays()` whether the copy is on this computer as it was, still listed as kept apart, and opens with the team's keys held here. */
async function keptCopy(w, ahead) {
  const A = await computerA(w.world, w.svc, w.lab);
  w.shells.push(A.shell);
  await lookUntil(A, heldNow(A), 30);
  await A.shell.done();
  const row = K.relayTeams(A.teamsFile)[0], C = Engine.relayRules().channel, ec = fs.readdirSync(row.folder).find((n) => /\.ec$/.test(n)), copy = ec.replace(/\.ec$/, " (conflicted copy 2026-12-01).ec");
  const st = JSON.parse(fs.readFileSync(row.folder + ".json", "utf8")), pubs = [keyPub(A)], keys = () => K.teamKeysOf(A.teamsFile, A.vault)[A.teamId];
  let bytes = fs.readFileSync(path.join(row.folder, ec));
  if (ahead) {
    const seal = Engine.sealRules(), was = JSON.parse(bytes), sealed = was.kind === seal.SEALED_KIND, cat = sealed ? JSON.parse(seal.openSealed(keys()[was.epoch], was)) : was;
    delete cat.sig;
    cat.rev += 3;
    const doc = await signDocument(cat, unlockKey(readKeyFile(A.keyAt), labSecret(A.keyAt)));
    bytes = Buffer.from(JSON.stringify(sealed ? seal.sealCatalog(keys()[was.epoch], A.teamId, was.epoch, JSON.stringify(doc)) : doc));
  }
  fs.writeFileSync(path.join(row.folder, copy), bytes);
  st.refused = Object.assign({}, st.refused, { [C.pathKey(copy)]: { sha: crypto.createHash("sha256").update(bytes).digest("hex"), why: "kept-apart" } });
  fs.writeFileSync(row.folder + ".json", JSON.stringify(st));
  await w.again(A, "a");
  const synced = async () => { for (let i = 0; i < 4; i++) { hourPassed(); await A.shell.mod.relaySync(); await wait(300); } };
  return { A, row, copy, ec, pubs, keys, synced, there: () => rootFiles(w.world, A.rt, keys(), pubs).map((f) => f.path).filter((p) => /\.ec$/.test(p)).join(),
    stays: () => {
      const at = path.join(row.folder, copy), now = fs.existsSync(at) ? fs.readFileSync(at) : Buffer.alloc(0), doc = now.length ? JSON.parse(now) : {}, seal = Engine.sealRules();
      const cat = doc.kind === seal.SEALED_KIND ? JSON.parse(seal.openSealed(keys()[doc.epoch], doc) || "{}") : doc, stop = JSON.parse(fs.readFileSync(row.folder + ".json", "utf8")).refused[C.pathKey(copy)];
      return { same: now.equals(bytes), listed: !!stop && stop.why === "kept-apart" && stop.sha === crypto.createHash("sha256").update(now).digest("hex"), opens: !!cat.id };
    } };
}
/* le97: the keys replaced with such a copy here. le98: the team's own key made new, and one of its keys set aside for another. */
async function copyHandedOn() {
  const w = await workWorld(["quill-lead"]);
  try {
    const x = await keptCopy(w), A = x.A;
    await x.synced();
    const before = x.there(), said = await pressed(A), end = await replacedWhole(A);
    x.pubs.push(keyPub(A));
    await x.synced();
    const after = x.there(), stays = x.stays(), desk = await newDeskOpens(w, { A, next: x.pubs[1], catalogs: (await teamHeld(A, A.teamId)).catalogs }, A);
    check(!said.error && end && before === x.ec && after === x.ec && Object.values(stays).every(Boolean) && desk.opens && desk.named,
      "le97 a copy of a catalog kept apart stays on this computer when the keys are replaced: no desk gets it, and it opens here and is named as before: " + short({ said: said.error, end, before, after, stays, desk }));
  } finally { await w.done(); }
}
/* le99: such a copy with a higher revision than the team's catalog, and a record of the channel's that does not read. */
async function copyNotNamed() {
  const w = await workWorld(["quill-lead"]);
  try {
    const x = await keptCopy(w, true), A = x.A, at = x.row.folder + ".json", headRevs = () => JSON.parse(read(x.row.folder, HEAD_FILE)).editions.map((e) => e.rev).join();
    const was = headRevs();
    await x.synced();
    const named = headRevs(), there = x.there(), stays = x.stays();
    await A.shell.done();
    const { catalogFiles } = await import("../src/kept-apart.mjs"), whole = fs.readFileSync(at), lists = () => catalogFiles(x.row.folder).includes(x.copy), got = [lists()];
    for (const text of ["{", "null", "{\"refused\":{}}"]) { fs.writeFileSync(at, text); got.push(lists()); }
    fs.renameSync(at, at + ".aside");
    got.push(lists());
    fs.renameSync(at + ".aside", at);
    fs.writeFileSync(at, whole);
    check(was !== "" && named === was && there === x.ec && Object.values(stays).every(Boolean) && got.join() === "false,false,false,false,true",
      "le99 a copy of a catalog kept apart is not named in the team's head, though its revision is the higher, and is left alone where the record that stops it does not read: " + short({ was, named, there, stays, got }));
  } finally { await w.done(); }
}
async function copyResealed() {
  const w = await workWorld(["quill-lead"]);
  try {
    const x = await keptCopy(w), A = x.A;
    await x.synced();
    const before = x.there();
    fs.writeFileSync(path.join(A.ud, "studio.json"), JSON.stringify(Object.assign(storeNow(A), { keyAgain: { [A.teamId]: { at: Date.now() - 31 * DAY, epoch: 1 } } })));
    const moved = await until(async () => { hourPassed(); await A.shell.mod.relaySync(); return ((await teamHeld(A, A.teamId)) || {}).epoch === 2; }, 20000);
    await x.synced();
    const after = x.there(), stays = x.stays(), real = JSON.parse(read(x.row.folder, x.ec)).epoch === 2;
    const { resealAside } = await import("../src/studio.mjs"), aside = resealAside(x.row.folder, A.teamId, 1, x.keys()[1], crypto.randomBytes(32)).resealed.join(), still = x.stays();
    check(moved && real && before === x.ec && after === x.ec && [stays, still].every((s) => Object.values(s).every(Boolean)) && aside === "",
      "le98 a copy of a catalog kept apart stays on this computer when the team's own key is made new or one is set aside: the catalog alone is sealed again: " + short({ moved, real, before, after, stays, aside, still }));
  } finally { await w.done(); }
}
/* le84: the same loss, the team led at the relay by somebody else's key when the next computer comes. */
async function chainTaken() {
  const w = await workWorld(["quill-lead"]);
  try {
    const h = await handedAgain(w, ["files", "files"]), A = h.A, rows = w.world.store(A.rt), team = rows.get("team"), other = await makePair(), count = () => rootFiles(w.world, A.rt, h.keys, h.pubs).map((f) => f.id).sort().join(), before = count();
    rows.put("team", Object.assign({}, team, { lead: { keyId: other.keyId, pub: other.public } }));
    const C = await computerOf(w.world, w.svc, w.lab, "c", "quill-lead");
    w.shells.push(C.shell);
    const took = await lookUntil(C, async () => keyPub(C) === h.next && !!K.keptTeam(C.teamsFile, A.teamId), 20);
    for (let i = 0; i < 3; i++) { hourPassed(); await C.shell.mod.replaceGoes(); await C.shell.mod.relaySync(); }
    const kept = { files: count() === before, lead: rows.get("team").lead.pub === other.public, signed: !(await heldTeam(K.relayMirror(C.teamsFile, A.rt), { key: C.keyAt })).team };
    rows.put("team", team);
    const got = await goesOn(w, h, C);
    check(h.ok && took && Object.values(kept).every(Boolean) && Object.values(got).every(Boolean),
      "le84 a team another's key leads at the relay meanwhile: nothing of it is signed or sent and no key is let go, so once it is this person's again it is finished: " + short({ ok: h.ok, left: h.left, took, kept, got, r: C.shell.mod.replacingNow(), formers: C.shell.mod.formersNow().length, log: C.shell.said.slice(-6) }));
  } finally { await w.done(); }
}
/* le63 to le65: the three places a handover is cut in, each finished by a computer that signs in afterwards. */
async function handedHalf(id, stop, left, what) {
  const w = await workWorld(["quill-lead"]);
  try {
    const h = await halfHanded(w, stop), C = await computerOf(w.world, w.svc, w.lab, "c", "quill-lead");
    w.shells.push(C.shell);
    const cut = h.ok && h.left.team === left[0] && h.left.catalog === left[1], got = await goesOn(w, h, C), desk = await newDeskOpens(w, h, C);
    check(cut && Object.values(got).every(Boolean) && desk.opens && desk.named, id + " " + what + ": another computer signed in afterwards leads the team, with its people and its catalog, the file signed by the new key and naming the box held there, "
      + "and a desk new to the team opens the catalog: " + short({ cut, left: h.left, got, desk, r: C.shell.mod.replacingNow(), formers: C.shell.mod.formersNow().length, log: C.shell.said.slice(-6) }));
  } finally { await w.done(); }
}
/* le68 and le70: the relay's list served without the catalog and the head, and the catalog damaged once on its way. le69: a team whose one catalog was
   connected and never published, which has neither. le100: the list without the catalog alone, a copy of it the channel kept apart standing here. */
async function handedServed(id, kind) {
  const w = await workWorld(["quill-lead"]);
  try {
    const h = await halfHanded(w, "nothing", null, kind === "unpublished"), A = h.A, files = rootFiles(w.world, A.rt, h.keys, [h.was, h.next]), idOf = (test) => (files.find((f) => test(f.path)) || {}).id;
    const cat = idOf((p) => /\.ec$/.test(p)), head = idOf((p) => p === HEAD_FILE), C = await computerOf(w.world, w.svc, w.lab, "c", "quill-lead"), go = C.relayT.request, n = { cut: 0, bad: 0 };
    w.shells.push(C.shell);
    let on = true;
    C.relayT.request = async (m, u, hd, b) => {
      const r = await go(m, u, hd, b);
      if (kind === "damaged" && !n.bad && m === "GET" && String(u).endsWith("/b/" + cat)) { n.bad++; const x = Buffer.from(r.bytes); x[x.length - 1] ^= 1; return { status: r.status, header: (k) => r.header(k), bytes: x }; }
      if ((kind === "left-out" || kind === "beside") && on && m === "GET" && String(u).includes("/t/" + A.rt + "/since/") && r.status === 200) {
        n.cut++;
        return { status: 200, header: (k) => r.header(k), bytes: Buffer.from(JSON.stringify(JSON.parse(Buffer.from(r.bytes).toString("utf8")).filter((e) => !(e && e.meta && (kind === "beside" ? [cat] : [cat, head]).includes(e.meta.id))))) };
      }
      return r;
    };
    const r = { cut: h.ok && (kind === "unpublished" ? !cat && !head : !!cat && !!head) };
    if (kind === "left-out" || kind === "beside") {
      await lookUntil(C, async () => keyPub(C) === h.next && !!K.keptTeam(C.teamsFile, A.teamId), 20);
      await until(async () => { hourPassed(); await C.shell.mod.replaceGoes(); return n.cut > 1; }, 30000);
      if (kind === "beside") {
        await C.shell.done();
        const at = K.relayTeams(C.teamsFile)[0].folder, copy = "quillmoor-desk (conflicted copy 2026-12-01).ec", body = Buffer.from(files.find((f) => f.id === cat).body), st = JSON.parse(fs.readFileSync(at + ".json", "utf8"));
        fs.writeFileSync(path.join(at, copy), body);
        st.refused = Object.assign({}, st.refused, { [Engine.relayRules().channel.pathKey(copy)]: { sha: crypto.createHash("sha256").update(body).digest("hex"), why: "kept-apart" } });
        fs.writeFileSync(at + ".json", JSON.stringify(st));
        await w.again(C, "c");
      }
      for (let i = 0; i < 2; i++) { hourPassed(); await C.shell.mod.replaceGoes(); await C.shell.mod.relaySync(); }
      r.waits = (C.shell.mod.replacingNow() || {}).step === "teams" && C.shell.mod.formersNow().length === 1 && !rootFiles(w.world, A.rt, h.keys, [h.next]).length;
      const said = async () => (await C.shell.ask("studio:licence")).replacing.waits.map((x) => x.team === A.teamId && x.why).join();
      r.said = (await said()) === "file";
      on = false;
    }
    const got = await goesOn(w, h, C), desk = kind === "unpublished" ? { opens: true, named: true } : await newDeskOpens(w, h, C);
    if (kind === "damaged") r.bad = n.bad === 1;
    check(Object.values(r).every(Boolean) && Object.values(got).every(Boolean) && desk.opens && desk.named, id + (kind === "left-out" ? " a list from the relay with neither the catalog nor the head the lost computer had sent is not taken for the whole: the team waits, Account naming it, nothing of it signed, and is finished once they are served: "
      : kind === "beside" ? " a copy of the catalog kept apart is not taken for the catalog, which has not arrived: the team waits, nothing of it signed, and is finished once it is served: "
      : kind === "damaged" ? " a catalog damaged on its way is asked for again, and the team is finished with it: " : " a team whose catalog was connected and never published is finished without it: ") + short({ r, n, got, desk, now: C.shell.mod.replacingNow(), log: C.shell.said.slice(-6) }));
  } finally { await w.done(); }
}
/* le66: the same loss, the relay then serving a team file signed by a key held nowhere here, and one the former key signed before the team's key last changed. */
async function handedNotTaken() {
  const w = await workWorld(["quill-lead"]);
  try {
    let older = null;
    const h = await halfHanded(w, "nothing", async (A) => {
      const pub = keyPub(A), team = () => rootFiles(w.world, A.rt, K.teamKeysOf(A.teamsFile, A.vault)[A.teamId], [pub]).find((f) => f.path === TEAM_FILE);
      older = team();
      fs.writeFileSync(path.join(A.ud, "studio.json"), JSON.stringify(Object.assign(storeNow(A), { keyAgain: { [A.teamId]: { at: Date.now() - 31 * DAY, epoch: 1 } } })));
      await until(async () => { hourPassed(); await A.shell.mod.relaySync(); return ((await teamHeld(A, A.teamId)) || {}).epoch === 2 && (await relayOwed(A.teamsFile, pub)) === 0; }, 20000);
      await lookUntil(A, heldNow(A), 20);
    });
    const A = h.A, now = () => rootFiles(w.world, A.rt, h.keys, [h.was, h.next]).find((f) => f.path === TEAM_FILE), true2 = now();
    /* A stranger's: this team's file under a lead of their own, sealed with the team's key. */
    const pair = await makePair(), at = path.join(w.lab, "stranger.json");
    fs.writeFileSync(at, JSON.stringify(osFile(pair, SHELL_VAULT.encryptString(pair.der))));
    const open = unlockKey(readKeyFile(at), labSecret(at)), doc = await signDocument(Object.assign(JSON.parse(true2.body), { lead: { keyId: open.keyId, public: open.public } }), open);
    const b = Engine.relayRules().blob.seal({ relayTeamId: A.rt, epoch: 2, teamKey: h.keys[2], writer: { keyId: open.keyId, privateKey: open.privateKey }, path: TEAM_FILE, body: JSON.stringify(doc), counter: Date.now(), place: "root", kind: "file", supersedes: null, id: null });
    const strange = { id: b.id, rec: { v: 1, supersedes: null, epoch: b.epoch, writer: b.writerKeyId, counter: b.counter, del: false, sig: b.signature, nonce: b.nonce, place: "root" }, ct: b.ciphertext };
    rootSwapped(w.world, A.rt, true2, strange);
    const C = await computerOf(w.world, w.svc, w.lab, "c", "quill-lead");
    w.shells.push(C.shell);
    const took = await lookUntil(C, async () => keyPub(C) === h.next && !!K.keptTeam(C.teamsFile, A.teamId), 20);
    const tries = async () => { for (let i = 0; i < 3; i++) { hourPassed(); await C.shell.mod.replaceGoes(); await C.shell.mod.relaySync(); } };
    /* Nothing of the team is signed by the new key, here or at the relay, and the replacement waits. */
    const unsigned = async () => ({ here: !((await teamHeld(C, A.teamId)) || {}).handover && !fs.readdirSync(K.relayMirror(C.teamsFile, A.rt)).some((n) => n === TEAM_FILE && JSON.parse(read(K.relayMirror(C.teamsFile, A.rt), n)).lead.public === h.next),
      there: rootFiles(w.world, A.rt, h.keys, [h.next]).length === 0, waits: (C.shell.mod.replacingNow() || {}).step === "teams", former: C.shell.mod.formersNow().length === 1 });
    await tries();
    const stranger = await unsigned();
    rootSwapped(w.world, A.rt, strange, older);
    await tries();
    const old = await unsigned(), log = C.shell.said.slice(-4);
    await C.shell.done();
    rootSwapped(w.world, A.rt, older, Object.assign({ back: true }, true2));
    const E = await computerOf(w.world, w.svc, w.lab, "e", "quill-lead");
    w.shells.push(E.shell);
    const got = await goesOn(w, h, E);
    check(h.ok && !!older && older.rec.epoch === 1 && true2.rec.epoch === 2 && took && Object.values(stranger).every(Boolean) && Object.values(old).every(Boolean) && Object.values(got).every(Boolean),
      "le66 a team file signed by a key not held here, and one the former key signed before the team's key last changed, are not taken: nothing is signed and the team waits; from the file that stands the next computer goes on: "
      + short({ ok: h.ok, left: h.left, epochs: [older && older.rec.epoch, true2.rec.epoch], took, stranger, old, got, log, last: C.shell.said.slice(-3) }));
  } finally { await w.done(); }
}
/* le55: a team whose door the service does not keep, so its former key is named freed as the last other computer under it is ended, after the new key's certificate
   was issued. The relay hears of it before the handover by the service's own notice, which waits here until the relay is there to take it. The new key, its
   team's door kept nowhere either, is named freed by nothing the replacement then does. */
async function keysFreed() {
  const w = await workWorld(["quill-lead"]);
  try {
    const A = await computerA(w.world, w.svc, w.lab);
    w.shells.push(A.shell);
    await lookUntil(A, heldNow(A), 30);
    const was = keyPub(A), db = w.svc.db.raw, B = await computerOf(w.world, w.svc, w.lab, "b", "quill-lead");
    w.shells.push(B.shell);
    const bLed = await lookUntil(B, async () => keyPub(B) === was, 20);
    await B.shell.done();
    db.exec("CREATE TRIGGER no_doors BEFORE INSERT ON doors BEGIN SELECT RAISE(IGNORE); END; DELETE FROM doors");
    await w.again(A, "a", null, CUT("others"));
    const said = await pressed(A), cut = await until(async () => A.shell.mod.replaceRunNow().stopped(), 40000), next = (A.shell.mod.replacingNow() || {}).next;
    const freed = db.prepare("SELECT at, licence FROM freed_desks WHERE desk_key = ?").get(was), certWas = (seatBeside(path.join(A.ud, "next-key")) || {}).issued;
    const due = db.prepare("UPDATE freed_notices SET next_at = 0 WHERE rt = ? AND desk_key = ?").run(A.rt, was).changes === 1;
    const told = [];
    NOTICES.to = async (url, init) => { const r = await A.relayT.request("POST", url, init.headers, Buffer.from(init.body)); told.push(r.status); return new Response(r.bytes, { status: r.status }); };
    await w.svc.ask("keys/list", Buffer.from("{}"));
    /* No renewal comes through for a while, so nothing but the act's own can bring the newer certificate. */
    const go = w.svc.fetch, held = { n: 0, on: true };
    w.svc.fetch = async (url, init) => (held.on && String(url) === LICENCE_BASE + "signin/renew" ? (held.n++, new Response("{}", { status: 503 })) : go(url, init));
    /* The handovers the relay is asked for, counted there: the shell's `said` holds only what it printed while it loaded. */
    const from = A.relayT.log.length, handovers = () => A.relayT.log.slice(from).filter((l) => l === "POST lead").length;
    await w.again(A, "a", null, CUT("none"));
    const asks = await until(async () => { hourPassed(); await A.shell.mod.replaceGoes(); const r = A.shell.mod.replacingNow(); return held.n > 0 && (!r || (r.step === "teams" && r.waits === "later")); }, 20000);
    const waited = { step: (A.shell.mod.replacingNow() || {}).step, asked: handovers() };
    held.on = false;
    const done = await replacedWhole(A), asked = handovers(), certIs = (seatBeside(A.ud) || {}).issued, team = await teamHeld(A, A.teamId), leads = (await leadsAt(A, A.rt)).join();
    const spared = !db.prepare("SELECT 1 AS n FROM freed_desks WHERE desk_key = ?").get(next);
    check(bLed && !said.error && cut && next !== was && !!freed && due && spared && told.length > 0 && told.every((x) => x === 200) && asks && waited.step === "teams" && waited.asked === 0 && certWas < freed.at && certIs >= freed.at && done && asked === 1 && leads === next && !!team && team.lead.public === next && !storeNow(A).formerKeys,
      "le55 the former key named freed after the new key's certificate was issued: no team is handed over until the certificate is renewed, and the relay then takes it at once, the new key freed by nothing after: "
      + short({ bLed, said: said.error || "", cut, due, spared, told, asks, waited, gap: freed ? [certWas - freed.at, certIs - freed.at] : "", freed: !!freed, before: !!freed && certWas < freed.at, after: !!freed && certIs >= freed.at, done, asked, leads: leads === next }));
  } finally { NOTICES.to = null; await w.done(); }
}
/* le51: two computers of one account, each with a signing key of its own and a team under it. */
async function keysTaken() {
  const w = await workWorld(["quill-lead"]);
  try {
    const A = await computerA(w.world, w.svc, w.lab);
    w.shells.push(A.shell);
    await lookUntil(A, heldNow(A), 30);
    const D = await computerOf(w.world, w.svc, w.lab, "d", "quill-lead", { leads: true, used: true, gen: 3 });
    w.shells.push(D.shell);
    placeGrant(D.keyAt, D.lead.public);
    await lookUntil(D, async () => ((await D.shell.mod.leadStoreShown()) || {}).teams === "apart", 20);
    const north = await newTeam(D, "Quillmoor North"), theirs = K.relayTeams(D.teamsFile).find((r) => ((K.keptTeam(D.teamsFile, r.team) || {}).file || {}).name === "Quillmoor North");
    const db = w.svc.db.raw, door = await until(async () => { hourPassed(); await D.shell.mod.relaySync(); return !!theirs && !!db.prepare("SELECT team FROM doors WHERE team = ?").get(theirs.team); }, 15000);
    const lic = db.prepare("SELECT id FROM licences").get().id, me = w.svc.personOf("quill-lead"), member = w.svc.personOf("quill-member");
    if (theirs) db.prepare("INSERT INTO admitted_by (licence, person, lead, team) VALUES (?, ?, ?, ?)").run(lic, member, me, theirs.team);
    const about = await A.shell.ask("studio:keys-replace-about"), said = await pressed(A), done = await replacedWhole(A), next = keyPub(A);
    const row = db.prepare("SELECT team FROM admitted_by WHERE person = ?").get(member) || {}, at = K.relayTeams(A.teamsFile).find((r) => r.team === row.team), leads = at ? await leadsAt(A, at.rt) : [];
    const gone = theirs ? db.prepare("SELECT ended_at FROM teams WHERE team = ?").get(theirs.team) : null, here = db.prepare("SELECT COUNT(*) AS n FROM computers WHERE person = ? AND ended_at = 0").get(me).n;
    check(north.created && door && about && about.known === true && about.apart.length === 1 && !said.error && done && !!at && leads.join() === next && !!gone && gone.ended_at > 0 && here === 1 && K.relayTeams(A.teamsFile).length === 2,
      "le51 a team led from another computer is named before the press, and after it stands under the new key here with its members, the other computer signed out: "
      + short({ north, door, about, said: said.error || "", done, member: !!at, leads: leads.map((l) => l === next), gone, here, teams: K.relayTeams(A.teamsFile).length, r: A.shell.mod.replacingNow(), log: A.shell.said.slice(-5) }));
  } finally { await w.done(); }
}
/* le52: the team with the catalog on record under a licence of another's that runs; then that licence ended, and the keys replaced again. */
async function keysSpared() {
  const w = await workWorld(["quill-lead", "quill-other"]);
  try {
    const A = await computerA(w.world, w.svc, w.lab), db = w.svc.db.raw;
    w.shells.push(A.shell);
    await lookUntil(A, heldNow(A), 30);
    await newTeam(A, "Quillmoor Second");
    await lookUntil(A, heldNow(A), 20);
    const two = K.relayTeams(A.teamsFile).find((r) => r.team !== A.teamId), other = db.prepare("SELECT id FROM licences WHERE owner = ?").get(w.svc.personOf("quill-other")).id, was = keyPub(A);
    if (!db.prepare("SELECT team FROM teams WHERE team = ?").get(A.teamId)) teamRecorded(w.svc, "quill-lead", A.teamId, A.rt);
    db.prepare("UPDATE teams SET licence = ? WHERE team = ?").run(other, A.teamId);
    const said1 = await pressed(A), done1 = await replacedWhole(A), next = keyPub(A), shown = ((await A.shell.ask("studio:licence")) || {}).replacing;
    for (let i = 0; i < 2; i++) { hourPassed(); await A.shell.mod.relaySync(); }
    const kept = { formers: A.shell.mod.formersNow().map((f) => f.pub === was), leads: [await leadsAt(A, A.rt), await leadsAt(A, two.rt)].map((l) => (l[0] === was ? "was" : l[0] === next ? "next" : "none")),
      door: !!db.prepare("SELECT team FROM doors WHERE team = ? AND lead = ?").get(A.teamId, was) };
    const carried = await lookUntil(A, async () => { const ls = A.shell.mod.leadStoreOf(), p = ls.places().find((x) => x.by === ls.me().id); return !!p && (p.copy.formers || []).length === 1 && (p.copy.formers[0].spared || {})[A.teamId] === "licence"; }, 12);
    check(!said1.error && done1 && next !== was && kept.formers.join() === "true" && kept.leads.join() === "was,next" && kept.door && carried && shown && shown.state === "" && shown.kept.length === 1,
      "le52 a team on another licence that runs keeps its key and is named: that key stays here and in the copy with the team it leads, its door stands, and the rest is done: " + short({ said: said1.error || "", done1, kept, carried, shown, r: A.shell.mod.replacingNow() }));
    /* The former key's certificate and grant gone, as on a computer that took the key from the copy, or run down. */
    const fDir = path.join(A.ud, "former-keys", was.slice(0, 32)), certOf = () => { try { const s = JSON.parse(fs.readFileSync(path.join(fDir, "seat.json"), "utf8")); return (s.lead || s.studio).desk; } catch { return ""; } };
    const grantOf = () => { try { return JSON.parse(fs.readFileSync(path.join(fDir, "relay-grant.json"), "utf8")).lead; } catch { return ""; } };
    const had = [certOf() === was, grantOf() === was];
    for (const n of ["seat.json", "relay-grant.json"]) fs.renameSync(path.join(fDir, n), path.join(w.lab, "gone-" + n));
    /* No team of the key in place has a door, and the network goes as soon as the former key's sign-in is renewed. */
    const proofs = () => db.prepare("SELECT COUNT(*) AS n FROM admin_proofs WHERE lead = ? AND proved_at > 0").get(next).n, proved = proofs(), go = w.svc.fetch, cut = { renewed: 0, on: false };
    db.exec("CREATE TRIGGER no_doors BEFORE INSERT ON doors BEGIN SELECT RAISE(IGNORE); END");
    db.prepare("DELETE FROM doors WHERE lead = ?").run(next);
    w.svc.fetch = async (url, init) => { if (cut.on) throw new TypeError("fetch failed"); const r = await go(url, init);
      if (String(url) === LICENCE_BASE + "signin/renew" && JSON.parse(Buffer.from(init.body).toString("utf8")).lead === was && r.status === 200) { cut.renewed++; cut.on = true; } return r; };
    const fresh = await until(async () => { hourPassed(); await A.shell.mod.relaySync(); return certOf() === was && grantOf() === was; }, 20000);
    const stays = { lead: db.prepare("SELECT lead FROM computers WHERE person = ? AND ended_at = 0").all(w.svc.personOf("quill-lead")).every((r) => r.lead === next), bound: !!db.prepare("SELECT lead FROM bindings WHERE lead = ?").get(next),
      freed: !!db.prepare("SELECT 1 AS n FROM freed_desks WHERE desk_key = ?").get(next), proof: proved === 1 && proofs() === 1, cut: cut.renewed === 1 && cut.on };
    w.svc.fetch = go;
    db.exec("DROP TRIGGER no_doors");
    const asks = await Client.myTeams(w.svc.ask, openHere(A.ud, A.keyAt), Date.now()), turned = db.prepare("SELECT lead FROM computers WHERE person = ? AND ended_at = 0").all(w.svc.personOf("quill-lead")).map((r) => r.lead === next);
    const both = [await leadsAt(A, A.rt), await leadsAt(A, two.rt)].map((l) => (l[0] === was ? "was" : l[0] === next ? "next" : "none"));
    check(had.every(Boolean) && fresh && JSON.stringify(stays) === '{"lead":true,"bound":true,"freed":false,"proof":true,"cut":true}' && asks.ok === true && turned.join() === "true" && both.join() === "was,next",
      "le54 a former key that still leads a team is given its seat's certificate and its grant anew, and the key in place, none of whose teams has a door, stands at the service as before though the network goes right after: " + short({ had, fresh, stays, asks: asks.ok || asks.reason, turned, both }));
    db.prepare("UPDATE licences SET paid_until = ?, updates_until = ? WHERE id = ?").run(Date.now() - 60 * DAY, "2020-01-01", other);
    const said2 = await pressed(A), done2 = await replacedWhole(A), third = keyPub(A);
    await until(async () => { hourPassed(); await A.shell.mod.relaySync(); return !A.shell.mod.formersNow().length; }, 15000);
    const ends = [await leadsAt(A, A.rt), await leadsAt(A, two.rt)].map((l) => l.join() === third), held = await teamHeld(A, A.teamId), pj = projectOf(A.dir) || {};
    const pub = await Studio.publishProject(A.dir, { notes: "Edition two.", leadKey: A.keyAt, teamKeys: K.teamKeysOf(A.teamsFile, A.vault), key: A.keyAt, passphrase: labSecret(A.keyAt) }).catch((e) => ({ error: String(e && e.message) }));
    const up = await until(async () => { hourPassed(); await A.shell.mod.relaySync(); return (await relayOwed(A.teamsFile, keyPub(A))) === 0; }, 15000);
    const after = ((await A.shell.ask("studio:licence")) || {}).replacing;
    check(!said2.error && done2 && third !== next && third !== was && ends.every(Boolean) && !!held && held.catalogs.length === 1 && (pj.teams || []).map((r) => r.team).join() === A.teamId && held.roster.some((e) => e.desk.id === A.desk.keyId) && !pub.error && up
      && !A.shell.mod.formersNow().length && after && !after.kept.length,
      "le53 once that licence has ended, a second press makes a further key and the team comes over as it is, its people and its catalog, which is published from here; no former key is left: "
      + short({ said: said2.error || "", done2, ends, catalogs: held && held.catalogs.length, pub: pub.error || "", up, formers: A.shell.mod.formersNow().length, after, log: A.shell.said.slice(-5) }));
  } finally { await w.done(); }
}
/* le56: a leader of two teams, signed in on a second computer too, stopped before and after each step and between the two teams, each time started again. */
async function keysMadeNew() {
  const w = await workWorld(["quill-lead"]);
  try {
    const A = await computerA(w.world, w.svc, w.lab);
    w.shells.push(A.shell);
    await lookUntil(A, heldNow(A), 30);
    const second = await newTeam(A, "Quillmoor Second"), two = K.relayTeams(A.teamsFile).find((r) => r.team !== A.teamId);
    await lookUntil(A, heldNow(A), 20);
    for (const r of [{ team: A.teamId, rt: A.rt }, two]) if (!w.svc.db.raw.prepare("SELECT team FROM teams WHERE team = ?").get(r.team)) teamRecorded(w.svc, "quill-lead", r.team, r.rt);
    const B = await computerOf(w.world, w.svc, w.lab, "b", "quill-lead");
    w.shells.push(B.shell);
    const bLed = await lookUntil(B, async () => keyPub(B) === A.lead.public && !!K.keptTeam(B.teamsFile, A.teamId), 20);
    const was = keyPub(A), rows0 = { lead: w.svc.kept("quill-lead", "lead"), own: w.svc.kept("quill-lead", "own") }, box0 = JSON.stringify(readKeyFile(A.keyAt).doc.box);
    const ended = endsCounted(w.svc);
    const cuts = ["others.before", "others", "keys.before", "keys", "copy.before", "copy", "teams.1", "teams.before", "teams", "work.before", "work", "doors.before", "none"];
    const seen = [], bad = [];
    let next = "", took = null, led = null;
    /* Each team's key as it is given to the service from the press on: under which key, and whether it was taken. */
    const given = [], go = w.svc.fetch;
    w.svc.fetch = async (url, init) => {
      const res = await go(url, init);
      if (took && String(url) === LICENCE_BASE + "team/key") { const b = JSON.parse(Buffer.from(init.body).toString("utf8")); given.push({ lead: b.lead, team: b.team, epoch: b.epoch, ok: res.status === 200 }); }
      return res;
    };
    for (const cut of cuts) {
      hourPassed();
      await w.again(A, "a", null, CUT(cut));
      if (!took) {
        took = await pressed(A);
      }
      const run = A.shell.mod.replaceRunNow();
      const there = await until(async () => { hourPassed(); if (cut === "none" ? !A.shell.mod.replacingNow() : run.stopped()) return true; await A.shell.mod.replaceGoes(); return false; }, 40000);
      const r = A.shell.mod.replacingNow(), pubs = keysIn(A).map((k) => k.public);
      next = next || (r && r.next) || "";
      const leads = [await leadsAt(A, A.rt), await leadsAt(A, two.rt)], line = ((await A.shell.mod.leadStoreShown()) || {}).line;
      seen.push([cut, r ? r.step : "over", leads.map((l) => l.map((p) => (p === was ? "was" : p === next ? "next" : "?")).join("+")).join(" ")].join(": "));
      /* At every stop: one new key and never another, and each team led by exactly one key, which is held here. */
      if (!there || !next || (r && r.next !== next) || pubs.some((p) => p !== was && p !== next) || leads.some((l) => l.length !== 1) || line === "replaced") bad.push({ cut, line, there, r, n: pubs.length, said: A.shell.said.slice(-4) });
      if (cut === "copy") {
        /* Halfway: the team is led and written to from here as before, under the key that still leads it. */
        const named = await A.shell.ask("studio:team-name", A.dir, "Quillmoor Renamed").catch((e) => ({ threw: String(e && e.message) }));
        const up = await until(async () => { await A.shell.mod.relaySync(); return (await relayOwed(A.teamsFile, keyPub(A))) === 0; }, 15000), held = await teamHeld(A, A.teamId);
        led = { error: named && (named.error || named.threw) || "", up, name: held && held.name, by: held && held.lead.public === was };
      }
      if (bad.length) break;
    }
    check(second.created && bLed && took && !took.error && !bad.length,
      "le56 the keys replaced, stopped before and after each step and between two teams: each start goes on with the same new key, and at every stop one key held here leads each team: "
      + short({ second, bLed, took: took && (took.error || "taken"), bad, seen }));
    check(!!led && !led.error && led.up && led.name === "Quillmoor Renamed" && led.by, "le46 halfway, a team its former key still leads is named from here and the relay has it: " + short(led));
    await lookUntil(A, heldNow(A), 20);
    const rows1 = { lead: w.svc.kept("quill-lead", "lead"), own: w.svc.kept("quill-lead", "own") }, st = storeNow(A), teams = [await teamHeld(A, A.teamId), await teamHeld(A, two.team)];
    const bSees = w.svc.db.raw.prepare("SELECT COUNT(*) AS n FROM computers WHERE person = ? AND ended_at = 0").get(w.svc.personOf("quill-lead")).n;
    const old = w.svc.db.raw.prepare("SELECT lead FROM bindings WHERE lead = ?").get(was) || null;
    const oldOpen = Object.assign(openHere(B.ud, B.keyAt), { seat: seatBeside(B.ud) }), oldAsk = await Client.myTeams(w.svc.ask, oldOpen, Date.now());
    const oldRefused = { was: oldOpen.public === was, service: oldAsk.ok !== true && oldAsk.reason, relay: !(await Relay.leadSession({ request: A.relayT.request, url: Relay.RELAY_URL, rt: A.rt, open: oldOpen, seat: () => oldOpen.seat })) };
    check(keyPub(A) === next && next !== was && rows1.lead && rows1.lead !== rows0.lead && rows1.own && rows1.own !== rows0.own && teams.every((t) => t && t.lead.public === next) && teams[0].roster.some((e) => e.desk.id === A.desk.keyId)
      && JSON.stringify(readKeyFile(A.keyAt).doc.box) !== box0 && !st.replacing && !st.formerKeys && !fs.existsSync(path.join(A.ud, "next-key", "signing-key.json")) && bSees === 1 && !old
      && oldRefused.service && oldRefused.relay && ended.n === 2,
      "le47 done: both teams under the new key with their people, both copies in stores of their own, the other computer signed out and, once the service had confirmed it, not asked for again; the former key let go here, and refused by the service and the relay: "
      + short({ key: keyPub(A) === next, rows: [rows0, rows1], teams: teams.map((t) => t && t.lead.public === next), replacing: st.replacing, formers: (st.formerKeys || []).length, computers: bSees, old, oldRefused, ended: ended.n }));
    /* The team's own key: made new at once where no desk has to take the handover first, for a desk that has not only once its time has run out. */
    const epochs = async () => [((await teamHeld(A, A.teamId)) || {}).epoch, ((await teamHeld(A, two.team)) || {}).epoch], synced = async () => { hourPassed(); await A.shell.mod.relaySync(); return (await relayOwed(A.teamsFile, keyPub(A))) === 0; };
    const first = await until(async () => (await synced()) && (await epochs())[1] === 2 && !(storeNow(A).keyAgain || {})[two.team], 15000), waited = await epochs(), owed = (storeNow(A).keyAgain || {})[A.teamId];
    if (owed) fs.writeFileSync(path.join(A.ud, "studio.json"), JSON.stringify(Object.assign(storeNow(A), { keyAgain: { [A.teamId]: { at: owed.at - 31 * DAY, epoch: owed.epoch } } })));
    const late = await until(async () => (await synced()) && (await epochs())[0] === 2 && !storeNow(A).keyAgain, 15000), t1 = await teamHeld(A, A.teamId), entry = t1 && t1.roster.find((e) => e.desk.id === A.desk.keyId);
    let opens = false;
    try { opens = Buffer.from(Engine.hpkeRules().unwrapTeamKey(A.desk.box.priv, entry.wrap, A.teamId, 2, A.desk.keyId)).equals(Buffer.from(K.teamKeysOf(A.teamsFile, A.vault)[A.teamId][2])); } catch (e) { opens = String(e && e.message); }
    check(first && waited[0] === 1 && !!owed && late && !!entry && opens === true, "le49 each team's own key is made new after its handover, at once for a team no desk is on, at thirty days for one whose desk has not been heard from, and the desk is given it: "
      + short({ first, waited, owed, late, epochs: await epochs(), opens }));
    /* The other team's desk is nobody's in this lab, so its list is held back. */
    const held2 = () => (w.svc.db.raw.prepare("SELECT epoch FROM team_keys WHERE team = ?").get(two.team) || {}).epoch === 2;
    await until(async () => (await synced()) && held2(), 15000);
    const third = await newTeam(A, "Quillmoor Third");
    check(given.length > 0 && given.every((g) => g.lead === next) && held2() && third.created && !third.said, "le57 from the press on no team's key is given to the service under the former key, and a team's new key is held there under the new one; a new team is made here as before: "
      + short({ given: given.map((g) => [g.lead === next ? "next" : g.lead === was ? "was" : "?", g.epoch, g.ok].join()), held: held2(), third }));
    const C = await computerOf(w.world, w.svc, w.lab, "c", "quill-lead");
    w.shells.push(C.shell);
    const cLeads = await lookUntil(C, async () => keyPub(C) === next && !!K.keptTeam(C.teamsFile, A.teamId) && !!K.keptTeam(C.teamsFile, two.team), 20);
    const catId = (projectOf(A.dir) || {}).id, cCat = await lookUntil(C, async () => !!catalogsIn(path.join(w.lab, "c-projects"))[catId], 20);
    check(cLeads && cCat, "le48 a computer signed in afterwards has the new key, both teams and the catalog from the new copies: " + short({ cLeads, cCat }));
  } finally { await w.done(); }
}

/* le58: the keys replaced from a computer on the person's own copy while a managed one of theirs keeps the organisation's, and from one whose policy turns
   copies off (le59); and by a person who had turned their copy off everywhere (le60). */
const POLICY = (v) => "HKEY_LOCAL_MACHINE\\SOFTWARE\\Policies\\Etiuda\r\n    Managed    REG_DWORD    0x1\r\n    PersonalStore    REG_SZ    " + v + "\r\n";
async function keysOfBothCopies() {
  const w = await workWorld(["quill-lead", "quill-race"]), db = w.svc.db.raw, kinds = ["own", "company"], rowsOf = (sub) => kinds.map((k) => w.svc.kept(sub, k));
  const visited = (c) => fs.readdirSync(c.ud).filter((n) => /^visited-/.test(n)), leadRow = () => w.svc.kept("quill-lead", "lead"), openAt = (rt) => !!db.prepare("SELECT rt FROM stores WHERE rt = ? AND ended_at = 0").get(rt);
  try {
    const A = await computerA(w.world, w.svc, w.lab), M = await computerOf(w.world, w.svc, w.lab, "m", "quill-lead", { policy: POLICY("company") });
    w.shells.push(A.shell, M.shell);
    const made = await Studio.newProject(path.join(w.lab, "m-projects"), "Quillmoor Company", [{ code: "en", name: "English" }]), dir = made && made.dir ? made.dir : made, id = (projectOf(dir) || {}).id;
    const held = (await lookUntil(A, heldNow(A), 30)) && (await lookUntil(M, heldNow(M), 30)), was = rowsOf("quill-lead");
    /* The service does not answer the organisation's row being changed until it is told to. */
    const go = w.svc.fetch, no = { on: true, n: 0 };
    w.svc.fetch = async (url, init) => {
      const b = /store\/keys$/.test(String(url)) ? JSON.parse(Buffer.from(init.body).toString("utf8")) : {};
      if (no.on && b.act === "replace" && b.kind === "company") { no.n++; throw new Error("not answered"); }
      return go(url, init);
    };
    const said = await pressed(A), stands = await until(async () => { hourPassed(); if (no.n || !A.shell.mod.replacingNow()) return true; await A.shell.mod.replaceGoes(); return false; }, 40000);
    const next = () => { try { return JSON.parse(fs.readFileSync(path.join(A.ud, "visited-company.json"), "utf8")).anew.rt; } catch { return ""; } };
    const half = { asked: no.n > 0, row: rowsOf("quill-lead")[1] === was[1], open: openAt(was[1]), step: (A.shell.mod.replacingNow() || {}).step, next: next() };
    no.on = false;
    await w.again(A, "a");
    const done = await replacedWhole(A), now = rowsOf("quill-lead"), ended = was.map((rt) => !openAt(rt)), apart = !catalogsIn(path.dirname(A.dir))[id], left = visited(A);
    /* A's place says the replacement is over before the next computer reads it. */
    await lookUntil(A, heldNow(A), 20);
    const N = await computerOf(w.world, w.svc, w.lab, "n", "quill-lead", { policy: POLICY("company") });
    w.shells.push(N.shell);
    const carried = await lookUntil(N, async () => !!catalogsIn(path.join(w.lab, "n-projects"))[id], 20), all = { same: !!half.next && now[1] === half.next, both: now.every((rt, i) => !!rt && rt !== was[i]) };
    check(held && was.every(Boolean) && !said.error && stands && half.asked && half.row && half.open && half.step === "work" && done && all.same && all.both && ended.every(Boolean) && apart && !left.length && carried,
      "le58 the person's own copy and their organisation's are both in new stores: the one not in use here under keys the service hands over, its former store standing until the new one is whole and named; a start goes on with the same one; its catalog reaches"
      + " the organisation's next computer and not the folder here, where nothing of it is left: " + short({ held, was, said: said.error || "", stands, half, done, now, ended, apart, left, carried, log: A.shell.said.slice(-4) }));
    const O = await computerOf(w.world, w.svc, w.lab, "o", "quill-lead", { policy: POLICY("off") });
    w.shells.push(O.shell);
    await lookUntil(O, async () => keyPub(O) === keyPub(A), 20);
    const lead0 = leadRow(), said2 = await pressed(O), done2 = await replacedWhole(O), shown = ((await O.shell.ask("studio:licence")) || {}).replacing || {};
    /* The person's own copy deleted on another computer, then the organisation's replaced there: each is learnt from the service at a look. */
    const standing = async () => ((((await O.shell.ask("studio:licence")) || {}).replacing || {}).copies || []).join();
    hourPassed(); await O.shell.mod.leadStoreLook(false);
    const rows2 = JSON.stringify(rowsOf("quill-lead")), learnt = [await standing()];
    db.prepare("UPDATE store_keys SET ended_at = ?, sealed = '' WHERE rt = ?").run(Date.now(), now[0]);
    hourPassed(); await O.shell.mod.leadStoreLook(false); learnt.push(await standing());
    db.prepare("UPDATE store_keys SET rt = ? WHERE rt = ?").run(hex(16), now[1]);
    hourPassed(); await O.shell.mod.leadStoreLook(false); learnt.push(await standing());
    check(!said2.error && done2 && leadRow() && leadRow() !== lead0 && rows2 === JSON.stringify(now) && !visited(O).length && JSON.stringify(shown.copies) === JSON.stringify(kinds) && learnt.join(";") === "own,company;company;",
      "le59 where policy turns copies of the work off on this computer, the rest is replaced and ends, both stand as they were, and the answer names them, each until the service says it was ended or replaced elsewhere: " + short({ learnt, said: said2.error || "", done2, lead: [lead0, leadRow()], rows: rowsOf("quill-lead"), shown }));
    const E = await computerOf(w.world, w.svc, w.lab, "e", "quill-race");
    w.shells.push(E.shell);
    const on = await lookUntil(E, heldNow(E), 20), rt = w.svc.kept("quill-race", "own");
    for (const q of ["UPDATE store_keys SET ended_at = ?, sealed = '' WHERE rt = ?", "UPDATE stores SET ended_at = ? WHERE rt = ?"]) db.prepare(q).run(Date.now(), rt);
    const creates = [];
    w.svc.fetch = async (url, init) => { const b = /store\/keys$/.test(String(url)) ? JSON.parse(Buffer.from(init.body).toString("utf8")) : {}; if (b.act === "create" && b.kind !== "lead") creates.push(b.kind); return go(url, init); };
    const said3 = await pressed(E, "quill-race"), done3 = await replacedWhole(E), off = (E.shell.mod.workStoreOf().now() || {}).state;
    check(on && !!rt && !said3.error && done3 && !creates.length && !w.svc.kept("quill-race", "own") && off === "ended",
      "le60 a copy the person turned off everywhere stays off when the keys are replaced: its row is read first, and none is made over it: " + short({ on, rt, said: said3.error || "", done3, creates, own: w.svc.kept("quill-race", "own"), off }));
    /* The service answers that the sign-in is no longer fresh, with nothing replaced yet. */
    const late = { on: true }, wasKey = keyPub(E), shownOf = async () => ((await E.shell.ask("studio:licence")) || {}).replacing || {};
    w.svc.fetch = async (url, init) => (late.on && String(url) === LICENCE_BASE + "keys/end" && JSON.parse(Buffer.from(init.body).toString("utf8")).key === "others"
      ? new Response(JSON.stringify({ ok: false, reason: "fresh" }), { status: 403 }) : go(url, init));
    const said4 = await pressed(E, "quill-race");
    await until(async () => !E.shell.mod.replacingNow(), 10000);
    const missed = [(await shownOf()).missed, keyPub(E) === wasKey];
    await w.again(E, "e");
    missed.push((await shownOf()).missed);
    late.on = false;
    const said5 = await pressed(E, "quill-race"), done5 = await replacedWhole(E), over = await shownOf();
    check(!said4.error && missed.every((x) => x === true) && !said5.error && done5 && over.done === true && over.missed === false && keyPub(E) !== wasKey,
      "le61 a replacement let go because the others were not signed out in time is said as not made, after a start too, until one succeeds: " + short({ said: [said4.error || "", said5.error || ""], missed, done5, over }));
  } finally { await w.done(); }
}

/* A key file, or every team key of a teams file, rewritten as sealed by something this computer no longer opens. */
function sealedElsewhere(at, mark) {
  const doc = JSON.parse(fs.readFileSync(at, "utf8")), x = Buffer.from(mark).toString("base64");
  if (doc.teams) { for (const t of Object.values(doc.teams)) for (const n of Object.keys(t.keys || {})) t.keys[n] = x; } else doc.private = x;
  fs.writeFileSync(at, JSON.stringify(doc));
}
/* le74 to le78: the former key given back whatever runs first or whatever is wrong with the key file, no key judged on a file that would not be read, and what is set aside going
   with its owner. One computer, so the
   account's copy holds the former key in that computer's own place alone. */
async function standingIn() {
  const w = await workWorld(["quill-lead"]);
  try {
    const A = await computerA(w.world, w.svc, w.lab);
    w.shells.push(A.shell);
    const at = (n) => path.join(A.ud, n), held = await lookUntil(A, heldNow(A), 30);
    const leads = () => keyPub(A) === A.lead.public && !!K.keptTeam(A.teamsFile, A.teamId);
    const oneKey = () => Object.values(K.teamKeysOf(A.teamsFile, shellVault())[A.teamId] || {}).length === 1;
    const back = () => lookUntil(A, async () => leads() && oneKey() && (await heldNow(A)()), 20);
    const copied = () => A.shell.mod.leadStoreOf().places().some((p) => p.pub === A.lead.public);
    const shut = (mark) => w.again(A, "a", () => { sealedElsewhere(at("signing-key.json"), mark); sealedElsewhere(A.teamsFile, mark); });

    await shut("sealed elsewhere, le74");
    const go = w.svc.fetch;
    let away = true;
    w.svc.fetch = async (url, init) => { if (away && /\/store\//.test(String(url))) throw new Error("the lab holds the copy back"); return go(url, init); };
    const in74 = await w.signs(A, "a", "quill-lead");
    const watched = await until(async () => { await A.shell.fire("focus"); return (storeNow(A).keyMade || {}).used === true; }, 15000);
    const waited = keyPub(A) !== A.lead.public;
    away = false;
    const got74 = await back();
    check(held && !in74.error && watched && waited && got74 && copied(), "le74 the key that stands in has signed before the account's copy is first looked at: the former key and the team still come back, and the copy still holds it: "
      + short({ held, said: in74.error, watched, waited, back: got74, copied: copied() }));
    if (ONLY === "le74") return;

    await shut("sealed elsewhere, le75");
    const rename = fs.renameSync, was = (storeNow(A).keyMade || {}).pub || "";
    let first = "", cut = false;
    fs.renameSync = (a, b) => {
      const to = path.resolve(String(b));
      let made = "";
      if (to === path.resolve(at("studio.json"))) try { made = (JSON.parse(fs.readFileSync(a, "utf8")).keyMade || {}).pub || ""; } catch { made = ""; }
      const kind = to === path.resolve(at("signing-key.json")) ? "key" : made && made !== was ? "store" : "";
      if (kind && first && kind !== first && !cut) { cut = true; throw new Error("the lab stops Studio between the two writes"); }
      if (kind && !first) first = kind;
      return rename(a, b);
    };
    try { await w.signs(A, "a", "quill-lead"); } finally { fs.renameSync = rename; }
    await w.again(A, "a");
    const in75 = await w.signs(A, "a", "quill-lead");
    const got75 = await back();
    const aside75 = fs.readdirSync(A.ud).filter((n) => /^signing-key\.unopened-\d+\.json$/.test(n)).map((n) => fs.readFileSync(at(n), "utf8"));
    check(new Set(aside75).size === aside75.length && cut && !in75.error && got75 && copied(), "le75 a stop between the record of the new key and the key's own write, then a new start: the next sign-in brings the former key and the team back: "
      + short({ cut, said: in75.error, back: got75, copied: copied(), aside: aside75.length, distinct: new Set(aside75).size }));
    if (ONLY === "le75") return;

    await lookUntil(A, heldNow(A), 20);
    const torn = Buffer.from([0x7b, 0x22, 0xff, 0xfe, 0x00]);
    await w.again(A, "a", () => fs.writeFileSync(at("signing-key.json"), torn));
    /* The lab's trial is a licence the root signed, which works whatever the key is: set aside, the door rests on the seat alone. */
    let door = {};
    await until(async () => {
      if (fs.existsSync(at("etiuda-studio-license.js"))) fs.renameSync(at("etiuda-studio-license.js"), at("licence.aside"));
      door = ((await A.shell.ask("studio:licence")) || {}).licence || {};
      return door.status === "none";
    }, 5000);
    const in78 = await w.signs(A, "a", "quill-lead");
    const got78 = await back();
    const kept78 = fs.readdirSync(A.ud).some((n) => /^signing-key\.unopened-\d+\.json$/.test(n) && fs.readFileSync(at(n)).equals(torn));
    check(door.status === "none" && door.unseated === "key" && !in78.error && got78 && copied() && kept78, "le78 a signing key file that is damaged: the door names the key, its owner signs in again, the former key comes back and the file is kept byte for byte beside: "
      + short({ status: door.status, door: door.unseated, said: in78.error, back: got78, copied: copied(), kept: kept78 }));
    if (ONLY === "le78") return;

    await lookUntil(A, heldNow(A), 20);
    await w.again(A, "a", () => sealedElsewhere(at("signing-key.json"), "sealed elsewhere, le76"));
    const teamsWas = fs.readFileSync(A.teamsFile, "utf8"), keyWas = fs.readFileSync(at("signing-key.json"), "utf8"), read = fs.readFileSync, fetch76 = w.svc.fetch;
    /* One reading of the teams file, with each time it is asked again, from the moment the service has taken the sign-in. */
    let refuse = 0, refused = 0;
    w.svc.fetch = async (url, init) => { const res = await fetch76(url, init); if (/\/signin$/.test(String(url))) refuse = 10; return res; };
    fs.readFileSync = (p, ...rest) => {
      if (refuse > 0 && path.resolve(String(p)) === path.resolve(A.teamsFile)) { refuse--; refused++; throw Object.assign(new Error("held"), { code: "EPERM" }); }
      return read(p, ...rest);
    };
    let in76 = null;
    try { in76 = await w.signs(A, "a", "quill-lead"); } finally { fs.readFileSync = read; w.svc.fetch = fetch76; }
    const still = fs.readFileSync(A.teamsFile, "utf8") === teamsWas && fs.readFileSync(at("signing-key.json"), "utf8") === keyWas;
    check(refused === 10 && !!in76.error && still, "le76 a first reading of the teams file that fails and a second that does not moves no key: "
      + short({ refused, said: in76.error, still }));
    if (ONLY === "le76") return;
    const setAside = "lead-store-key.unopened-7.json";
    await A.shell.ask("studio:licence-signout");
    fs.writeFileSync(at(setAside), "{}");
    await w.again(A, "a");
    const went = !fs.existsSync(at(setAside)) && fs.existsSync(path.join(keptDir(A, "quill-lead"), setAside));
    check(went, "le77 a store key set aside goes with its owner's work at a Sign out: " + short({ went }));
  } finally { await w.done(); }
}

/* le101: what another computer sent while this one was closed is here soon after Studio opens, and what it sent while this one was off line soon after
   the network is back: no look is asked for by the leg, and the first licence check, a minute in, has not run. */
async function openedAgain() {
  const w = await workWorld(["quill-lead"]);
  try {
    const A = await computerA(w.world, w.svc, w.lab);
    w.shells.push(A.shell);
    await lookUntil(A, heldNow(A), 20);
    const B = await computerOf(w.world, w.svc, w.lab, "b", "quill-lead");
    w.shells.push(B.shell);
    const facts = (dir) => { try { return JSON.parse(draftOf(dir)).facts || ""; } catch { return ""; } }, rootB = path.join(w.lab, "b-projects"), idA = projectOf(A.dir).id;
    const here = () => { const d = catalogsIn(rootB)[idA]; return d ? facts(d) : null; };
    const first = await lookUntil(B, async () => here() !== null, 20);
    const sends = async (words) => { await Studio.saveFacts(A.dir, words); return lookUntil(A, async () => { const ch = A.shell.mod.workStoreOf().channel(); return !!ch && (await heldNow(A)()); }, 6); };
    await B.shell.done();
    await sends("Written while B was closed.");
    hourPassed();
    const at = Date.now(), again = async () => { await w.again(B, "b"); for (const fn of B.shell.win.wcOn["did-finish-load"] || []) fn(); };
    await again();
    const opened = await until(() => here() === "Written while B was closed.", 25000), tookMs = Date.now() - at;
    await B.shell.done();
    await sends("Written while B was off line.");
    hourPassed();
    B.relayT.down = true;
    await again();
    await wait(3000);
    const off = here();
    B.relayT.down = false;
    hourPassed();
    if (B.shell.hears["studio:online"]) B.shell.hear("studio:online");
    const back = await until(() => here() === "Written while B was off line.", 25000);
    check(first && opened && off === "Written while B was closed." && back, "le101 what another computer sent while this one was closed is here soon after Studio opens, and what it sent while this one was off line "
      + "soon after the network is back, before the first licence check: " + short({ first, opened, tookMs, off, back, here: here() }));
  } finally { await w.done(); }
}

/* le45: the keys of the catalogs' copy replaced on one computer while the other is off line with a catalog not yet sent; and two computers making the first keys at once. */
async function keysReplaced() {
  const w = await workWorld(["quill-lead", "quill-race"]);
  try {
    const A = await computerA(w.world, w.svc, w.lab), C = await computerOf(w.world, w.svc, w.lab, "c", "quill-lead");
    w.shells.push(A.shell, C.shell);
    const both = (await lookUntil(A, heldNow(A), 30)) && (await lookUntil(C, heldNow(C), 30)), was = w.svc.kept("quill-lead", "own"), lineOf = async (c) => ((await c.shell.mod.leadStoreShown()) || {}).line;
    C.relayT.down = true;
    const made = await Studio.newProject(path.join(w.lab, "c-projects"), "Quillmoor Unsent", [{ code: "en", name: "English" }]), dir = made && made.dir ? made.dir : made, id = (projectOf(dir) || {}).id;
    for (const q of ["UPDATE store_keys SET ended_at = ?, sealed = '' WHERE rt = ?", "UPDATE stores SET ended_at = ? WHERE rt = ?"]) w.svc.db.raw.prepare(q).run(Date.now(), was);
    hourPassed();
    await A.shell.mod.leadStoreLook(true);
    const now = w.svc.kept("quill-lead", "own"), other = !!now && now !== was;
    w.svc.db.raw.prepare("UPDATE computers SET fresh_at = ? WHERE key = ?").run(Date.now() - 2 * HOUR, JSON.parse(fs.readFileSync(path.join(C.ud, "computer-key.json"), "utf8")).key);
    C.relayT.down = false;
    hourPassed();
    await C.shell.mod.leadStoreLook(false);
    const said = [await lineOf(C), await lineOf(A)].join(), stands = !!projectOf(dir);
    const back = await w.signs(C, "c", "quill-lead"), cOn = await lookUntil(C, heldNow(C), 20);
    const listed = (root) => { try { return fs.readdirSync(root).some((n) => (projectOf(path.join(root, n)) || {}).id === id); } catch { return false; } };
    const sent = !!id && await lookUntil(A, async () => listed(path.dirname(A.dir)), 20), after = await lineOf(C);
    /* E's row lands between D's reading of none and D's writing. D's sign-in is older than the hour, so the keys stay back. */
    const D = await computerOf(w.world, w.svc, w.lab, "d", "quill-race", { stale: true }), E = await computerOf(w.world, w.svc, w.lab, "e", "quill-race");
    w.shells.push(D.shell, E.shell);
    const fetch0 = w.svc.fetch;
    let raced = 0;
    w.svc.fetch = async (url, init) => {
      const b = /store\/keys$/.test(String(url)) ? JSON.parse(Buffer.from(init.body).toString("utf8")) : {};
      if (b.act === "create" && !raced++) await E.shell.mod.workStoreOf().look(true);
      return fetch0(url, init);
    };
    const look1 = await D.shell.mod.workStoreOf().look(false), look2 = await D.shell.mod.workStoreOf().look(false), kept = !!D.shell.mod.workStoreOf().state().keys;
    w.svc.fetch = fetch0;
    const race = [look1, look2].map((l) => l && l.why).join() === "browser,browser" && !kept && raced === 2 && !!w.svc.kept("quill-race", "own");
    check(both && other && said === "replaced," && stands && !back.error && cOn && sent && after === "" && race,
      "le45 keys replaced on another computer are said as that, for a sign-in in the browser, and a catalog not yet sent stands and reaches the other computer after it; of two computers making the first keys at once"
      + " the one that comes second keeps none of its own: " + short({ both, other, said, stands, back, cOn, sent, after, looks: [look1, look2], kept, raced }));
  } finally { await w.done(); }
}

async function main() {
  try {
    if (only("lp2", "lp3", "lp9")) pure();
    if (only("lt1", "lt2", "lt3", "lt4", "lt5", "lt6", "lt7", "lt8", "lt9", "lt10", "lt11", "lt12", "lt13", "lt14", "lt15", "lt16", "lt17", "lt18", "lt19", "lt20", "lt21", "lt22", "lt23", "lt24", "lt25", "lt26", "lt27")) await travelChecks();
    if (only("lp11")) await copyCheck();
    if (only("lp6")) await unadoptedCheck();
    if (only("lp14", "lp15")) await genAndRestChecks();
    if (only("kw1")) keptWorkChecks();
    if (only("kw2")) workListCheck();
    if (only("kw3")) unreadSettingsCheck();
    if (only("lp8")) await policyChecks();
    if (only("ls1", "ls2", "ls3", "ls4")) await serviceChecks();
    if (only("le1", "le2", "lc1", "lc2", "le3", "le4", "le6", "le7", "le8", "lc6", "le9", "le11", "lc3", "lc7", "le12", "le13", "le14", "lc5", "lc8", "lc15", "lc17", "lc9", "lc14", "le15", "le16", "le17", "le18", "lc16")) await computers();
    if (only("le19")) await companyCheck();
    if (only("le20", "le21", "le22")) await neverStored();
    if (only("le23", "le24", "le62", "le25", "le26", "le27", "le31", "le28", "le29", "le30")) await heldAndShort();
    if (only("le32", "le33", "le36", "le37", "le34", "le71", "le73", "le35")) await switchAndRepair();
    if (only("le74", "le75", "le76", "le77", "le78")) await standingIn();
    if (only("le38")) await backOnTheList();
    if (only("le39")) await saysWhole();
    if (only("le40")) await everyPlace();
    if (only("le41")) await unfinishedCopy();
    if (only("le43")) await handOver();
    if (only("le44")) await teamWaits();
    if (only("le45")) await keysReplaced();
    if (only("le101")) await openedAgain();
    if (only("le56", "le46", "le47", "le48", "le49", "le57")) await keysMadeNew();
    if (only("le58", "le59", "le60", "le61")) await keysOfBothCopies();
    if (only("le50")) await keysLost();
    if (only("le63")) await handedHalf("le63", "nothing", ["was", "was"], "the computer lost once the relay had the new key as the team's and before anything it signs was sent");
    if (only("le64")) await handedHalf("le64", "files", ["was", "was"], "the computer lost with the team signed anew and nothing of it sent, its copy written since");
    if (only("le65")) await handedHalf("le65", "catalog", ["next", "was"], "the computer lost with the team's file sent and its catalog not, its copy from before the handover");
    if (only("le67")) await handedHalf("le67", "catalogs", ["next", "was"], "the same once the replacement had ended there with the catalog never taken, as Account says, and the team's key made new since");
    if (only("le68")) await handedServed("le68", "left-out");
    if (only("le69")) await handedServed("le69", "unpublished");
    if (only("le70")) await handedServed("le70", "damaged");
    if (only("le66")) await handedNotTaken();
    if (only("le79")) await handedChain("le79", ["files", "files"], ["0", "0", 2], "the keys replaced twice and nothing of either handover sent");
    if (only("le80")) await handedChain("le80", ["files", "copy"], ["0", "0", 1], "the same, the second replacement stopped once its copy was written and before the relay had the second new key");
    if (only("le81")) await handedChain("le81", ["catalogs", "files"], ["1", "0", 2], "the first new key's team file sent and its catalog not, then nothing of the second's");
    if (only("le82")) await handedChain("le82", ["files", "catalogs"], ["2", "0", 2], "nothing of the first sent, then the second new key's team file and not its catalog");
    if (only("le83")) await handedChain("le83", ["files", "files", "files"], ["0", "0", 3], "the keys replaced three times and nothing of any handover sent");
    if (only("le84")) await chainTaken();
    if (only("le85")) await chainCut();
    if (only("le86")) await chainBehind();
    if (only("le87")) await chainReturns("le87", false);
    if (only("le88")) await recordReturns("le88", "copy");
    if (only("le89")) await refusedApart();
    if (only("le90")) await chainReturns("le90", true);
    if (only("le91")) await recordReturns("le91", "files");
    if (only("le92")) await chainFull("le92", false);
    if (only("le93")) await chainFull("le93", true);
    if (only("le94")) await chainRefused();
    if (only("le95")) await handedUnkept();
    if (only("le96")) await tornApart();
    if (only("le97")) await copyHandedOn();
    if (only("le98")) await copyResealed();
    if (only("le99")) await copyNotNamed();
    if (only("le100")) await handedServed("le100", "beside");
    if (only("le55")) await keysFreed();
    if (only("le51")) await keysTaken();
    if (only("le52", "le54", "le53")) await keysSpared();
  } catch (e) {
    check(false, "lead-store threw: " + (e && e.stack ? e.stack.split("\n").slice(0, 5).join(" / ") : e));
  }
  if (!ONLY) {
    const LSF = "src/lead-store.cjs", SV = "service/licence/core.mjs", LC = "src/licence-client.mjs", SH = "shell/main.js", CT = "src/catalog-travel.cjs";
    const plants = [
      { mark: "ls-best", leg: "lp3", rel: LSF, line: "    if (!best || p.t > best.t) best = p;" },
      { mark: "ls-own-later", leg: "lp3", rel: LSF, line: "" },
      { mark: "ls-every-place", leg: "le40", rel: LSF, line: "" },
      { mark: "ls-ended-here", leg: "le40", rel: SH, line: "    const open = (rows) => rows;" },
      { mark: "ls-fresh-over", leg: "lp3", rel: LSF, line: "" },
      { mark: "store-studio-signed", leg: "ls1", rel: SV, line: "      const no = answer(403, { ok: false, reason: \"signature\" });" },
      { mark: "store-studio-cert", leg: "ls1", rel: SV, line: "      const store = null;" },
      { mark: "store-studio-seat", leg: "ls2", rel: SV, line: "      seated = !!seat;" },
      { mark: "store-studio-owner", leg: "ls3", rel: SV, line: "" },
      { mark: "store-studio-ended", leg: "ls4", rel: SV, line: "      if (kept.ended_at > 0) return answer(403, { ok: false, reason: \"store\" });" },
      { mark: "store-studio-ended-client", leg: "ls4", rel: LC, line: "  if (a.ok !== true && (a.reason === \"signin\" || a.reason === \"store\" || a.reason === \"stale\")) return { why: a.reason };" },
      { mark: "ls-held-sent", leg: "le1", rel: LSF, line: "    return false;" },
      { mark: "ls-unadopted", leg: "lp6", rel: LSF, line: "" },
      { mark: "lk-unsent-makes-none", leg: "le41", rel: LSF, line: "" },
      { mark: "lk-unsent-writes-none", leg: "le41", rel: LSF, line: "" },
      { mark: "lk-handed-first", leg: "le43", rel: LSF, line: "" },
      { mark: "lk-team-waits", leg: "le44", rel: SH, line: "    const waits = \"\";" },
      { mark: "ls-policy-off", leg: "lp8", rel: LSF, line: "" },
      { mark: "ls-others-newest", leg: "lp9", rel: LSF, line: "  return out;" },
      { mark: "so-flush", leg: "le24", rel: SH, line: "" },
      { mark: "so-sends", leg: "le24", rel: SH, line: "" },
      { mark: "so-bound", leg: "le14", rel: SH, line: "  })(), 600000);" },
      { mark: "ct-land", leg: "lc1", rel: CT, line: "        home = dir || root;" },
      { mark: "ct-stamp", leg: "lc2", rel: CT, line: "  return dir;" },
      { mark: "ct-keep-both", leg: "lc6", rel: CT, line: "          const home = at || root;" },
      { mark: "ct-missing-held", leg: "lc7", rel: CT, line: "" },
      { mark: "ct-latest", leg: "lc3", rel: CT, line: "  const last = eds.length ? eds[0] : \"\";" },
      { mark: "ct-held", leg: "le12", rel: CT, line: "      const ok = true;" },
      { mark: "ct-foreign", leg: "lc8", rel: CT, line: "" },
      { mark: "ct-unmarked-seen", leg: "lc8", rel: CT, line: "" },
      { mark: "ct-kept-name", leg: "lt2", rel: CT, line: "          const k = keptBundle(b, c.by, c.t, c.by === o.me() ? o.host() : o.hostOf(c.by));" },
      { mark: "ct-removing-drop", leg: "lt1", rel: CT, line: "    const removing = Array.isArray(state.removing) ? state.removing : [];" },
      { mark: "ct-land-was", leg: "lt2", rel: CT, line: "  o.write(draftAt, b.draft.text);" },
      { mark: "ct-untouched", leg: "lt3", rel: CT, line: "" },
      { mark: "ct-placed", leg: "lt4", rel: CT, line: "  const here = (names, who) => catalogsHere(o.roots().root, o.roots().placed, { older: o.older, max, sampleId: o.sampleId, cache }, names, who);" },
      { mark: "ct-device", leg: "lt5", rel: CT, line: "    for (const n of Object.keys(b.edition.files)) if (!plainName(n) || typeof b.edition.files[n] !== \"string\") return null;" },
      { mark: "ct-local-fields", leg: "lt23", rel: CT, line: "const LOCAL_FIELDS = [\"opened\", \"account\"];" },
      { mark: "ct-removed-counted", leg: "lc9", rel: SH, line: "  const id = (() => { try { return String(JSON.parse(fs.readFileSync(path.join(gone, \"project.json\"), \"utf8\")).id || \"\"); } catch { return \"\"; } })();" },
      { mark: "ct-team-file", leg: "lt7", rel: CT, line: "" },
      { mark: "ct-team-deep", leg: "lt7", rel: CT, line: "      if (d.isDirectory() && depth >= TEAM_DEPTH) continue;" },
      { mark: "ct-busy", leg: "lt8", rel: CT, line: "" },
      { mark: "ct-saved", leg: "lt24", rel: CT, line: "    const saved = (item) => (local.dirs[item] ? undefined : goneAt(item));" },
      { mark: "ct-gone-at", leg: "lt25", rel: CT, line: "    const gone = plain(state.removedAt) ? state.removedAt : {}, goneAt = () => undefined;" },
      { mark: "ls-start-look", leg: "le101", rel: SH, line: "" },
      { mark: "ls-online-look", leg: "le101", rel: SH, line: "" },
      { mark: "ct-told", leg: "lt26", rel: CT, line: "    const tell = () => {};" },
      { mark: "ct-bin-still", leg: "lt27", rel: CT, line: "    const still = () => true;" },
      { mark: "ct-bin-asked", leg: "lc14", rel: SH, line: "      if (linked) return false;" },
      { mark: "ct-unread", leg: "lt10", rel: CT, line: "" },
      { mark: "st-thread-busy", leg: "lt9", rel: "src/studio-thread.cjs", line: "" },
      { mark: "ct-trash-team", leg: "lc14", rel: SH, line: "  return true;" },
      { mark: "so-writes-none", leg: "lc16", rel: SH, line: "    mayLand: () => !holdBlocks(projectsRoot())," },
      { mark: "ct-theirs-refused", leg: "lc8", rel: SH, line: "" },
      { mark: "ct-list-theirs", leg: "lc8", rel: "src/studio.mjs", line: "      && false) continue;" },
      { mark: "ct-mark-open", leg: "lc15", rel: SH, line: "  const mark = \"\";" },
      { mark: "kw-sign-out", leg: "le20", rel: SH, line: "" },
      { mark: "kw-keys", leg: "le20", rel: SH, line: "  return Kept.workMover({ ud, names: (n) => WORK_NAMES.indexOf(n) >= 0, fields: WORK_FIELDS," },
      { mark: "kw-fields", leg: "kw2", rel: SH, line: "const WORK_FIELDS = [\"keyMade\", \"oldSigningKeys\", \"handover\", \"handoverEnded\", \"handoverDone\", \"freshBox\", \"keyBackup\", \"erasedLeft\", \"adminRefused\", \"tabs\", \"placed\", \"tour\"];" },
      { mark: "kw-store-leaves", leg: "le24", rel: SH, line: "" },
      { mark: "ls-signin-fresh", leg: "le23", rel: LSF, line: "    const fresh = asked;" },
      { mark: "ls-leave-writes-again", leg: "le24", rel: LSF, line: "" },
      { mark: "kw-owned", leg: "le30", rel: SH, line: "" },
      { mark: "ls-key-gen", leg: "lp14", rel: LSF, line: "" },
      { mark: "ls-gen-caught-up", leg: "lp14", rel: LSF, line: "" },
      { mark: "ls-own-former", leg: "le34", rel: LSF, line: "    const own = null, former = false;" },
      { mark: "ls-rest-look", leg: "lp15", rel: LSF, line: "" },
      { mark: "ls-away-left", leg: "le38", rel: LSF, line: "" },
      { mark: "ls-on-removed", leg: "le38", rel: LSF, line: "" },
      { mark: "ls-new-owes", leg: "le39", rel: LSF, line: "" },
      { mark: "ls-whole-full", leg: "le39", rel: LSF, line: "" },
      { mark: "ls-whole-older", leg: "le39", rel: LSF, line: "      return r.ok ? { ok: true, rev: plain(r.json) ? r.json.rev : undefined } : r;" },
      { mark: "kw-fields-first", leg: "kw1", rel: "src/kept-work.cjs", line: "        if (n === OWNER_NAME && Object.keys(fields).length && (move(path.join(ud, n), path.join(dir, n)), true)) {" },
      { mark: "kw-look-waits", leg: "le32", rel: SH, line: "" },
      { mark: "kw-key-aside", leg: "le34", rel: SH, line: "    throw R.refuse(\"Not sent. This Studio cannot sign on this computer. Sign in again to restore signing.\");" },
      { mark: "kw-unowned", leg: "le35", rel: SH, line: "  if (!who) return; Kept.moveAtNextStart(path.resolve(app.getPath(\"userData\")), who, \"\");" },
      { mark: "sw-held", leg: "le37", rel: SH, line: "  const mine = accountSwitch, held = () => accountSwitch !== mine;" },
      { mark: "sw-away", leg: "le37", rel: SH, line: "const windowAway = () => false;" },
      { mark: "sw-goes", leg: "le33", rel: SH, line: "  const t = setTimeout(() => {}, SIGNIN_LAND_MS);" },
      { mark: "sw-rest", leg: "le33", rel: SH, line: "" },
      { mark: "sw-go", leg: "le36", rel: SH, line: "" },
      { mark: "sw-aside-holds", leg: "le33", rel: SH, line: "  if (!Array.isArray(list)) return true;" },
      { mark: "sw-aside-kept", leg: "le33", rel: SH, line: "" },
      { mark: "sw-aside-due", leg: "le33", rel: "src/typing-kept.cjs", line: "" },
      { mark: "sw-stay", leg: "le33", rel: SH, line: "" },
      { mark: "kw-settle", leg: "le20", rel: SH, line: "" },
      { mark: "kw-own-key", leg: "le21", rel: LC, line: "    if (false) {" },
      { mark: "kw-same-account", leg: "le21", rel: LC, line: "      if (false) {" },
      { mark: "kw-other-account", leg: "le26", rel: SH, line: "  } else return { open: await leadReady(R), home: \"\" };" },
      { mark: "kw-kept-key", leg: "le22", rel: SH, line: "  if (false) {" },
      { mark: "kw-look-own", leg: "le23", rel: SH, line: "" },
      { mark: "reset-keep-aside", leg: "le23", rel: SH, line: "" },
      { mark: "ls-rows-read", leg: "le62", rel: SH, line: "" },
      { mark: "kw-no-look", leg: "le22", rel: SH, line: "" },
      { mark: "ls-landed", leg: "le27", rel: SH, line: "  return true;" },
      { mark: "ls-rows-unadopted", leg: "le27", rel: LSF, line: "" },
      { mark: "kw-end-dropped", leg: "le30", rel: SH, line: "" },
      { mark: "kw-away", leg: "kw1", rel: "src/kept-work.cjs", line: "" },
      { mark: "rk-seat-since", leg: "le55", rel: SH, line: "" },
      { mark: "rk-row-midway", leg: "le50", rel: SH, line: "      break;" },
      { mark: "rk-formers-back", leg: "le50", rel: SH, line: "" },
      { mark: "rk-row-lead", leg: "le50", rel: SH, line: "" },
      { mark: "rk-copy-formers", leg: "le50", rel: "src/studio.mjs", line: "" },
      { mark: "rk-older-file", leg: "le66", rel: SH, line: "" },
      { mark: "rk-row-unsent", leg: "le64", rel: SH, line: "    if (former) row.lead = former.pub;" },
      { mark: "rk-let-unsent", leg: "le64", rel: SH, line: "" },
      { mark: "rk-all-sent", leg: "le67", rel: "src/relay.mjs", line: "" },
      { mark: "rk-box-copy", leg: "le65", rel: SH, line: "" },
      { mark: "rk-row-before", leg: "le79", rel: SH, line: "" },
      { mark: "rk-copy-before", leg: "le79", rel: "src/studio.mjs", line: "" },
      { mark: "rk-mark-before", leg: "le79", rel: SH, line: "  K.markRelay(at, team, { lead: to, handedBy: by });" },
      { mark: "rk-mark-before", leg: "le95", rel: SH, line: "  K.markRelay(at, team, { lead: to, handedBy: by, handedBefore: handedOwed(row, from) });" },
      { mark: "rk-formers-before", leg: "le79", rel: SH, line: "    const led = rows.some((r) => r.lead === f.public);" },
      { mark: "rk-back-by", leg: "le87", rel: SH, line: "    if (r.lead && known.indexOf(r.lead) >= 0 && w.lead !== pair.public && w.lead !== r.lead) K.markRelay(tf, w.team, { lead: r.lead, handedBefore: r.before || [], onRelay: r.onRelay || null });" },
      { mark: "rk-file-behind", leg: "le90", rel: SH, line: "  const bare = held && !Rl.mirrorLead(was.folder);" },
      { mark: "rk-later-own", leg: "le88", rel: SH, line: "  const own = replacingNow(), past = false;" },
      { mark: "rk-later-step", leg: "le88", rel: "src/replace-keys.cjs", line: "" },
      { mark: "rk-record-own", leg: "le96", rel: SH, line: "  const ho = readStore().handover, own = false;" },
      { mark: "rk-record-own", leg: "le89", rel: SH, line: "  const ho = readStore().handover, own = false;" },
      { mark: "ka-resign", leg: "le97", rel: "src/studio.mjs", line: "    try { ecFiles = fs.readdirSync(folder).filter((n) => /\\.ec$/i.test(n)).sort(); } catch { ecFiles = []; }" },
      { mark: "ka-reseal", leg: "le98", rel: "src/studio.mjs", line: "    if (!ent.isFile() || !/\\.ec$/i.test(ent.name)) continue;" },
      { mark: "ka-head", leg: "le99", rel: "src/relay.mjs", line: "  try { names = fs.readdirSync(folder).filter((n) => /\\.ec$/i.test(n)).sort(); } catch { names = []; }" },
      { mark: "ka-unread", leg: "le99", rel: "src/kept-apart.mjs", line: "  } catch { return names; }" },
      { mark: "ka-arrived", leg: "le100", rel: "src/relay.mjs", line: "    const here = fs.readdirSync(t.folder).filter((n) => /\\.ec$/i.test(n)).map((n) => catalogIn(t.folder, n, o.keys)).filter(Boolean);" },
      { mark: "ka-aside", leg: "le98", rel: "src/studio.mjs", line: "    if (!ent.isFile() || !/\\.ec$/i.test(ent.name)) continue;" },
      { mark: "rk-record-old", leg: "le91", rel: SH, line: "" },
      { mark: "rk-full-first", leg: "le92", rel: SH, line: "" },
      { mark: "handover-full-first", leg: "le92", rel: SH, line: "" },
      { mark: "rk-row-full", leg: "le93", rel: SH, line: "" },
      { mark: "rk-copy-full", leg: "le93", rel: "src/studio.mjs", line: "" },
      { mark: "rk-lead-refused", leg: "le94", rel: SH, line: "" },
      { mark: "rk-through", leg: "le79", rel: SH, line: "" },
      { mark: "rk-lead-first", leg: "le80", rel: SH, line: "      if (false) {" },
      { mark: "rk-left-out", leg: "le68", rel: "src/relay.mjs", line: "" },
      { mark: "rk-list-again", leg: "le70", rel: "src/relay.mjs", line: "" },
      { mark: "rk-rows-unsent", leg: "le67", rel: SH, line: "  return Object.assign({}, formers.length ? { formers } : {}, again ? { again } : {}, r && [\"copy\", \"teams\", \"work\", \"doors\"].indexOf(r.step) >= 0 ? { replacing: { copies: r.copies || {} } } : {});" },
      { mark: "rk-past-key", leg: "le67", rel: "src/studio.mjs", line: "" },
      { mark: "rk-spared", leg: "le52", rel: SH, line: "" },
      { mark: "rk-former-half", leg: "le54", rel: SH, line: "    continue;" },
      { mark: "rk-former-said", leg: "le54", rel: SH, line: "    const key = await keyOpenAt(f.file), open = key ? Object.assign({}, key, await computerHere()) : null;" },
      { mark: "rk-about", leg: "le51", rel: SH, line: "  return { known: true, apart: [] };" },
      { mark: "rk-again-late", leg: "le49", rel: "src/replace-keys.cjs", line: "" },
      { mark: "rk-again-desks", leg: "le49", rel: "src/replace-keys.cjs", line: "  return \"now\";" },
      { mark: "ls-grant-company", leg: "le19", rel: SH, line: "  return (await licenceClient()).storeStudio(wire.licenceRequest, open, { desk: extra.desk, rt, store: sPub, replace: extra.replace === true }, Date.now());" },
    ];
    const named = (p) => [p.mark, p.mark + ":" + p.leg];
    for (const w of PICKED) if (!plants.some((p) => named(p).indexOf(w) >= 0)) check(false, "no plant is named " + w);
    copyPlants({ root: ROOT, self: SELF, label: "lead-store", onlyVar: "LEAD_STORE_ONLY", timeout: 300000, check, skip,
      plants: PICKED.length ? plants.filter((p) => named(p).some((n) => PICKED.indexOf(n) >= 0)) : plants });
  }
  process.stdout.write("#counts checks=" + asserted + " skipped=" + skipped + " failed=" + failed + " expected=" + EXPECTED + NL);
  if (!ONLY && !PICKED.length && asserted + skipped !== EXPECTED) {
    process.stdout.write("SUITE DID NOT COMPLETE: " + (asserted + skipped) + " of " + EXPECTED + " checks ran" + NL);
    return 78;
  }
  process.stdout.write("lead-store  " + asserted + " assertion(s), " + skipped + " skipped, " + failed + " failure(s)" + NL);
  return Math.min(failed, 63);
}

main().then((c) => process.exit(c), (e) => { process.stderr.write(String(e && e.stack || e) + NL); process.exit(2); });
/* What the relay keeps for a team, briefly, for a failure's line. */
function S2(world, rt) { return world.entries(rt).map(([k, v]) => k.startsWith("blob:") ? "blob " + v.place + " " + (v.path || "") : k).slice(0, 30); }
