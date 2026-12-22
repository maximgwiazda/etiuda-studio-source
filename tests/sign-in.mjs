/* ONE SIGN-IN PATH IN STUDIO (board 980, stage 2).
 *
 *     node tests/sign-in.mjs        exit code is the number of failed checks, capped at 63
 *
 * gate-kind: node
 *
 * THE CRITERION, agreed: "Sign-in as the only way to hold a paid seat,
 * with Microsoft and Google first": a lead signs in with the work account their organisation already has, in the system's own
 * browser, with PKCE, a state and a nonce, the code caught at a loopback on 127.0.0.1, exchanged through Studio's one door
 * (src/wire.cjs), and the ID token taken to the licence service's `signin` route; the refresh token is kept only sealed.
 *
 * NOTHING HERE REACHES A PROVIDER, OPENS A BROWSER OR STARTS STUDIO. The browser is stood in by a function that reads the page's
 * address and makes the one GET a browser would make to the loopback, at 127.0.0.1 on this machine; the providers' token
 * addresses and the licence service are stood in by Electron's net, replaced as src/wire.cjs loads, which records every
 * address asked; the runtime's own fetch is replaced by one that fails the leg if it is ever called.
 *
 *   si1  the page's address carries PKCE (S256, the challenge the SHA-256 of the verifier), a state, a nonce, the client id,
 *        an openid scope and a loopback redirect at the port the listener got, for each provider; the three secrets are fresh,
 *        and the nonce is bound to the key that will sign (requests.mjs signinNonce of the lead and a fresh seed; the join)
 *   si2  a reply whose state is not this sign-in's is refused before anything else of it is read, and in the whole flow it is
 *        ignored, the sign-in waiting with no token request and nothing sent to the licence service until it is closed
 *   si3  the loopback listens on 127.0.0.1 alone, answers another path 404 without being spent, answers a stray GET of "/" with
 *        no state and one with another state and keeps waiting, ends on the reply carrying its state with the page it was
 *        handed, and is then closed: a second GET finds nothing there; one never answered closes when asked, and its wait
 *        fails; a whole sign-in waits through both strays and completes on the real reply (decision 15 item 4, finding 5)
 *   si4  the token request goes through the door alone: the whole flow asks Electron's net for the provider's token address
 *        (and, where the tree holds stage 1's signinBytes, the licence service's signin route) and nothing else, never the
 *        runtime's fetch; the form carries the code, the verifier and the redirect, and no secret
 *   si5  the door refuses any other host, plain http, a port, a user, a query on the token address, a fragment, a dot segment
 *        and a form past its bound, before anything is sent; the page for the browser is admitted at the fixed hosts alone
 *   si6  the refresh token is kept only sealed: what the flow hands back is the seal, the raw token is in no line written to
 *        the console or the process's streams during the flow, nor in the page the browser was shown, and the shell's licenceNow,
 *        what the page is handed, names no refresh token
 *   si7  where the system cannot seal (Linux's basic_text, or no keyring), no refresh token is kept, and the next renewal asks
 *        the lead to sign in (renewSignIn "signin-ask" with nothing sent); a key made again asks the lead (planFor "ask"), the
 *        sign-in being bound to its key; a renewal exchanges the sealed token with Microsoft's scopes and posts the refreshed
 *        token, which carries no nonce, to signin/renew signed over signinRenewBytes with no seed, the rotated token sealed in
 *        its place; the service's refusal keeps the seal, a provider that no longer takes the token forgets it
 *   si8  an ID token is read before it goes on: another audience, another issuer, an expired one, a missing or other nonce are
 *        refused; Microsoft's issuer is its tenant's, from the token's own tid; Google's both forms are taken
 *   si9  the signin request is stage 1's interface with the join's seed: provider, idToken, lead, t, seed and the lead's
 *        signature over requests.mjs signinBytes with tokenHash the SHA-256 of the token; in the whole flow the seed sent makes,
 *        with this key, the nonce the token carries
 *   si10 as shipped no client id is configured and nothing is offered; with providers configured they are offered in order; the
 *        shipped configuration holds no secret
 *   si11 the door (ui/app.js on tests/page-stand-in.mjs): one provider's own button per provider offered; a press hands the shell
 *        the provider's name alone, the door says where to finish while it waits, and after a sign-in it is gone for good and
 *        Account says who signed in with; in Polish the words are the table's
 *   si12 a browser that will not open (a false answer or a rejection) is said at once, the loopback closed, nothing asked; the
 *        shell awaits the opening (the join)
 *   si13 Cancel ends a sign-in under way: the shell's stop closes the loopback, the flow ends as cancelled at once, and the
 *        door paints no refusal for it (the join; the door since A5)
 *   si14 the scopes: the first sign-in asks Microsoft openid profile email offline_access and Google openid email profile with no
 *        consent page forced; a renewal asks Microsoft openid profile email offline_access (it asked of nobody the email before)
 *   si15 a check's proof "due" renews quietly and its answer is taken; a failed renewal changes nothing (decision 15 item 1)
 *   si16 a check's "signin" renews, or forgets the seal and asks the lead; a provider not reached forgets nothing; the shell's
 *        check runs afterCheck before taking anything and moves no licence file, so the lead's catalogs stay open
 *   si17 each answer's me and owner are kept; the shell hands the page no code, and Account and the Licence cover draw no code row
 *        and no Copy for one (moved for board 1017; decision 15 (b))
 *   si18 the owner's seats listed (seat/list) and freed (seat/free, no kind with one seat) through the two channels, in Account, each by
 *        name and address and never a code (moved for board 1017): a Free acts at once, the row saying so by the name the service
 *        gave and the count dropping, a refusal said on the row with its Free kept; anyone else is shown none (decision 15 (b))
 *   si19 a sign-in and a sign-out are held, page and shell, while a newer Studio's saved data stand
 *   si20 an ID token's audience is read as the service reads it: the client id, or a list of exactly that one
 *   si21 the owner's seat list in Account says once, visibly and always, what a Free does, no Free carrying a title; says why the count stands one
 *        over only when it does; no code row nor its title (moved for board 1017); English and Polish (stage H2 (b) and (c))
 *   si22 with no client ids configured Studio shows no sign-in control at all, no door, Account section, rail line or band button
 *        among them, nor the Team screen's list of people, Admit by sign-in code or a paid act's sentence, asks nothing of the
 *        licence at the start, and its Licence cover draws no way in and no empty form, for a fresh Studio or one activated
 *        before sign-in (the condition 5, decision 18; board 980, stage 4)
 *   si23 the door stands in place of Overview only with a provider configured, for a Studio nobody signed in to whose door was not
 *        closed; Not now closes it for good through the shell's store, and the rail's Sign in opens it again (decision 19)
 *   si24 a Studio opened with Not now: the shell gates nothing new, its pause's sentence carries the way to sign in beside it, which
 *        opens the door (decision 16); the page's own paid-act lines are si32's
 *   si25 Settings' Account, first in the list: not signed in, signed in and the service not reached, the last with no amber; signed
 *        in, Sign out is its one act, and Sign out exists nowhere else
 *   si26 Sign out, in the shell itself: what it forgets of licence-service.json and that it keeps the licence file, the relay
 *        grant, desk-seats.json and the names; a key that never held a door sends nothing (si74 the other case), and the page then shows
 *        Studio not signed in
 *   si27 a provider's button in Account starts a sign-in; Account says where to finish, and Open the browser again opens the same
 *        page through the same door
 *   si28 nothing from the provider is shown: a token's name and addresses reach neither what the flow keeps, nor the shell's
 *        answer to the page, nor any place the page draws the sign-in
 *   si29 no name is kept beside a code any more: the seat-name channels and lead-seat-names.json are gone, a field left sends
 *        nothing, and typed addresses are kept in typed-addresses.json beside the service's handles and in no request (moved for board 1017)
 *   si30 no sign-in state opens a cover, speaks in the status line or draws a dialog, toast, notice or refusal box; each failure
 *        is the heading of the place that asked
 *   si31 "not allowed" is two states, each its own sentence: the provider's organisation-consent refusal at the loopback, apart from
 *        the person cancelling, and the service's no-licence or full; each the door's heading and line (decision 20 (b))
 *   si32 a paid act on a Studio nobody signed in to, with a provider configured: one sentence and Sign in where Publish stood on the
 *        Team screen, and as the whole of Statistics (read not at all) and of Proposals (decision 16; the handoff's section 3)
 *   si33 the lead's list of people who signed in, in the Roster between Asking to join and Members, only for a signed-in lead with
 *        someone to show, newest first (the handoff's section 6) (A4, the standing door);
 *        the admitted row says the copywriter's relay case
 *   si34 its Admit sends the row's pseudonym alone and acts at once with no confirmation, the row then admitted, refused or not
 *        reached; nothing is kept beside a code (moved for board 1017)
 *   si35 the client's person/list and person/admit, signed by the lead over requests.mjs's bytes, carrying no name
 *   si36 the shell's two channels: an admission recorded beside the team for the watch, the list without those admitted, no name sent;
 *        Remove marks the person removed, listed again, and Admit writes them afresh
 *   si37 Admit by sign-in code is gone, field, act and words; Invite by email address stands in its place, in Polish too (moved for
 *        board 1017; decision 20 (c))
 *   si38 nothing from the provider and no dialog, toast or notice on the new places
 *   si39 board 993: the Team screen's tables inside the Roster at every width Studio supports, no word broken (a node budget over
 *        the drawn table and ui/index.html's rules; no window opens here)
 *   si40 the shell's own watch hands a team with no live invitation to watchAdmit for a signed-in
 *        lead alone, and an admission by code looks at the team at once
 *   si41 Remove marks removed the person of a desk whose seat the lead freed first, or whose certificate ran out (finding 4)
 *   si42 Remove of a desk whose person the lead admitted by code withdraws that admission at the service once, not awaited, owed
 *        and asked again at the next look until answered; Free never withdraws (decision 22)
 *   si44 MOVED (B1b): Account draws no Carry on from another computer and names no backup copy (was: "Account's Carry on from another
 *        computer (A6, the first step): offered only signed in with no signing key; its press is the Signing key row's own restore ...")
 *   si45, si46, si47 RETIRED (B1b) with Carry on from another computer: the passphrase, the restored row's count, the second step
 *   si48 the sign-in preview is off by default: ETIUDA_SIGNIN_PREVIEW absent, or anything but "1", and the shell offers what it offers
 *        today and no surface carries the preview's line
 *   si49 inert with real ids: a configured tree, started with the variable, offers both and no preview; a scratch tree whose
 *        Microsoft entry alone has a client id, started with the variable, offers that one alone
 *        and no preview; a press of the other is refused as not offered
 *   si50 in the preview a press of either provider opens no browser, starts no loopback, sends nothing and writes no file (the shell
 *        under its Electron stub, Not now included), answering that sign-in is not set up yet
 *   si51 visibly a preview: the line in the screen itself on the door, the rail's foot, Account and each paid act's sentence, and the
 *        press's line as the place's heading; Polish too
 *   si52 tools/signin-preview.cmd is outside electron-builder's files, and starts the installed Studio, per-user first, then
 *        all-users, with the variable set for it alone (its statements read, never run)
 *   si53 the preview's line as the product designer placed it: "Preview only." in the ink at 600, the rest at the caption's weight;
 *        on the door in the right panel before the providers' caption, nothing in the left column; in Account at the card's measure
 *   si54 with three to six corner discs the Team screen's panes stand one above the other below 2008, 2062, 2116 and 2170px
 *   si55 the preview's press says it once, with an ordinary Back, and nothing stopped: no amber, What happens as before
 * DECISION 27 (the test: "Remove does what a lead would expect of the word, and nothing happens unseen"):
 *   si56 Remove takes a person out of that team alone while they are in another of this lead's teams, by code or by a desk there,
 *        and withdraws this lead's admission only when they are left in none
 *   si57 Remove of a signed-in desk takes every desk of its person on that team off it, a desk not signed in alone; the
 *        confirmation's facts (removalShown) count the computers and say whether the admission goes
 *   si57r that Remove takes every computer of the person off whatever fails on the way: a removal that landed with a reseal owed
 *        goes on to the next computer, one whose removal fails is reported and the next still tried, and the reply counts those left;
 *        a read of the roster again that rejects, or answers no roster, after a landed removal still has the next computer tried
 *   si58 the confirmation is drawn and says which it will be: the computers, the admission withdrawn or kept, the owner told a
 *        co-lead's lead seat is freed, a desk not signed in leaving alone
 * DECISION 29 (b):
 *   si59 a lead who is not the owner pressing Remove on a co-lead's desk (seat/list naming their code) takes nothing off the team,
 *        writes nothing, sends no withdrawal, and the cover holds the one line that the co-lead stays; the owner's Remove still works
 * THE SIGN-IN FOLLOW-UPS (the chief of staff's Ubuntu walk, items 1, 2 and 4; the product designer's handoff, section 8):
 *   si67 with a browser call that resolves and opens nothing, the page that pressed is handed the provider's page as the browser is,
 *        the loopback still waiting; Cancel ends it as before; no line written carries the link
 *   si68 the link block stands last in the waiting state on the door and in Account, from the shell's link, and nowhere outside a
 *        wait or in the preview's pressed state; Copy copies the link; Polish too
 *   si69 the link block as the designer placed it: the line in the preview line's form, the field 6 px under it, never wrapping, 16 px
 *        and 460 px on the door, 12 px and 560 px in Account, no box; a click selects all
 *   si70 tools/signin-preview.sh is outside electron-builder's files: the .deb's program unless an AppImage is named, --where starts
 *        nothing, one exec with the variable for that start alone (read, never run)
 *   si71 where the system seals nothing for real, licenceNow says so and Account, signed in, says in one line that the sign-in is
 *        not kept; nothing where it does
 *   si73 the doors the relay runner hands reach the licence service as door/set under the lead's key, each door as handed and
 *        signed over doorSetBytes, the service's answer handed back; the shell hands the runner that setter (board 980, the
 *        door-finding)
 * HYDROGEN'S REVIEW OF 2026-11-12, findings 4 and 5 (the triage):
 *   si73e a team ended here is told to the licence service under the lead's key, and asked again at a later look until it is taken
 *   si74 a lead whose key held a standing door signs out: the closing of its teams' doors goes to the licence service at once, under the lead's
 *        key; refused, the sign-out stands and Account says the service was not told (4 (c))
 *   si75 MOVED (B1b) from the key's backup copy to the person's store: the store's copy carries team-people.json and desk-seats.json;
 *        taken elsewhere it fills what that computer lacks (was: "the key's backup copy carries team-people.json and desk-seats.json,
 *        sealed; a restore elsewhere fills what that computer lacks")
 *        and keeps what it has, so Remove there knows the lead's own admission (4 (b))
 *   si76 Remove of a person on the licence through their organisation or another lead says their seat stays (4 (a))
 *   si77 the shell refuses statistics, the proposal calls and publishing to a team as the page's paidWaits does, with its sentence (5)
 *   si78 every landing the browser is shown after a sign-in, English and Polish: the copywriter's words in the designer's variant A,
 *        one response that fetches nothing, its policy naming its one style element by hash; a refusal's landing by its reason
 *   si79 the loopback answers the sign-in's own reply 303 to a path of its own, holds that path's one GET until landed, serves it
 *        once and closes; strays are answered and the wait goes on
 *   si80 nothing landed within LOOPBACK_LAND_MS: the held GET is the neutral page and the loopback closes
 *   si81 the shell's press, on a configured tree, lands the loopback with how the sign-in ended
 *   si82 Free seat as decision 46 allows: offered to a co-lead only for a person it admitted by code, to the owner for every desk; a
 *        press for anyone else sends nothing and names the owner; the service's not-yours is said the same and the book kept
 *   si83 a lead whose own seat lapsed presses Free seat, of a desk or a lead seat, and is told so (the service's 403 not-lead); the
 *        book keeps the desk seated
 *   si84 a team is its lead's own (decision 47, held for a ruling), the client: the seat list's leaders, teams, the one count and the
 *        switch kept; lead/name and licence/set signed over their bytes; people's "added" kept; the ask and the switch kept by keepWho
 *   si85 the page: the owner's naming list, the switch, the question asked once as the card under the identity, a colleague's ask, Polish whole
 *   si86 the shell: the switch the owner's alone, asked once per licence (the naming gone with one seat)
 *   si87 an administrator of a licence whose seats follow Entra (decision 49), the client: the role is the service's word alone (section
 *        11.11), never a token's claim; signin's no-role beside admin is followed by a refreshed token's licence/admin with no seed, whose
 *        card is taken only where it says admin; Check now the same; no-role and managed read as themselves (three plants, each red)
 *   si88 the shell: the administrator's state kept, handed and forgotten as a sign-in's is, Check now by licence/admin, the two
 *        refusals in the copywriter's words, a paid act waiting (four plants, each red)
 *   si89 the page: the administrator's Account as the product designer's pictures draw it, nothing to author, buy, try or administer,
 *        the over line only with desks waiting, Polish whole (three plants on the page's source, each red)
 *   si90 a managed tenant's person who also bought a licence of their own (decision 49): the client keeps the cause
 *        each answer gives and clears it on one without; the Seat row says which licence they use and why, English and Polish (a plant)
 *   si95 as shipped no client id is configured and nothing is offered; a configured table offers what it configures, in order (with plants)
 * BOARD 1017 (the ruling; no code on any screen, a member invited by address):
 *   si104 and si105 retired with one seat (the owner's naming field and its rows went with the naming)
 *   si106 the Team roster: Invite by email address, on a relay team alone, where Admit by sign-in code stood; no invitation link beside it;
 *        the invitation and the unvouched Join waiting under it
 *   si107 no code on any of Studio's screens, even handed one by an older shell
 *   si108 the shell, the owner's side, against a stubbed service; si109 the member's side, a relay team's confirm and the desk's
 *        knock at that team's door; the shown time of a waiting ask against the service's own lifetime
 *   si110 a work account's verified domain beside the candidate on the Team page; si111 retired with one seat (the named person's Accept)
 *   si112 a team with no relay row in the teams file is invited by nobody, and a team-less Join shows on no team's roster
 *   si113 the refusals of Invite, Withdraw, Confirm and Decline each end in their own words, only Admit's in nobody admitted
 *   si114 a sign-out clears the pseudonym maps of the signed-out account
 *   si115 retired with one seat (lead/withdraw and lead/confirm gone)
 *   si116 (board 1017, fold 95's B) the client keeps a list row's team and seated; si117 the shell's people screen keeps a Join on its relay
 *        team, drops one missing or seated false, and takes a removed person back only by a list asked after the service answered the removal
 *   si118 the client keeps every row past 500 that names a team (600 members); si119 withdrawPerson with a team signs it; si120 Remove of a
 *        person still in another of the lead's teams, on a relay team, takes them off that team at the service and marks when it answered
 *   si121 Remove's words say, before the press, that such a person is taken off this team only (the condition, 2026-11-22)
 *   si122 on a relay team a licence withdrawal is joined by the team's unplace; si123 the unplace goes after the relay removal has landed; si124 an unsure
 *        Join elsewhere does not keep the admission (the test architect's read of ff35a9e5, findings 3, 2 and 5)
 *   si125 a removal the thread refuses sends no unplace and owes none; si127 a
 *        service that never answers holds Remove for the unplace's three seconds at most, and Remove does wait for it (the test architect's read of the relay door, D)
 *   si128 a removal that waits (refused as a fork, the relay not holding the move) tells the service of nothing and owes nothing; the person stays as they were
 *   si130 a lapsed renewal that meets a busy provider or a passing refusal of the service keeps the seal; a lost token still asks the lead
 *        (the sign-in bug hunt, finding 11)
 *   si133 a withdrawal an Entra licence answers "managed" is settled, and the unplaces behind it are sent
 *   si132 a sign-out made while a quiet renewal waits on the provider stands when it comes back (the sign-in bug hunt, finding 20)
 *   si131 a clock an hour or more ahead is said as the clock ("stale", the copywriter's sentence), and a renewal meeting it keeps the seal
 *   si134 the page, one Sign out: the press asks the shell once and opens nothing where the person is signed out; off line with changes
 *        not on the account, the bubble asking to sign out before they reach the account, Cancel the default and Confirm plain; waiting,
 *        no bubble and the card's line with Sign out held; Forget my other computers lists the other Studios only, newest first, by name or
 *        Another Studio, the day written with no year in this year, the copywriter's lede and the sign-in line before the press; the
 *        Computers row only where another Studio is listed; English and Polish (five plants on the page's source, each red)
 *        (the sign-in bug hunt, findings 18 and 5)
 *   si145 a lead seat freed, and an admission withdrawn by the pass, are each followed by a check at once, so a grant listing the freed
 *        desk goes to the relay without waiting twelve hours; a Free answered while a check is out is followed by one more after it
 *        (three plants)
 *   (si148's request to join a team as a teammate, and si149, its page's half, retired with the hand-carried link: Studio sends no request
 *        to join and its lead's Team screen offers none; tests/follow.mjs jr1 holds every way in gone)
 *   si129 a sign-in answered that the paid licence has ended is taken: the sign-in, the person's code and the end kept, the cover reading the
 *        licence as ended, Buy to the order page with the person's own code; a refusal keeps nothing (the sign-in bug hunt, finding 3)
 *
 * si44 to si47's controls (a fault planted in the worktree, the named leg red, restored) are in the lead engineer's report of
 * 2026-11-12 on A6.
 *
 * Its controls, each one fault planted in a scratch copy and the named leg red, are in the lead engineer's report
 * (board 980, stage 2); this file carries no plant marks. Its shell legs write only under scratch/sign-in-legs, removed at the end.
 */
import "./reg-stand-on.mjs";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import crypto from "node:crypto";
import os from "node:os";
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import { clearScratch, dropScratch } from "./scratch.mjs";
import { seatEnv } from "./seated.mjs";
import { textHolder, uiCode, uiSources, uiTexts, UI_TABLE } from "./ui-code.mjs";
import { dropEntry } from "./cache-drop.mjs";
import { dayWords } from "./date-words.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
/* The string table's pairs (ui/lang.js, its PL block): a settled sentence is found by its key, whole or by its opening words,
   and its Polish read beside it, so a change of wording needs no second copy here. */
const TABLE = (() => {
  const t = fs.readFileSync(path.join(ROOT, "ui", "lang.js"), "utf8"), a = t.indexOf("const PL = {"), b = t.indexOf("const PL_FEW = {");
  return new Map([...t.slice(a, b).matchAll(/^ {4}("(?:[^"\\\n]|\\.)*"):\s*\n?\s*("(?:[^"\\]|\\.)*")/gm)].map((m) => [JSON.parse(m[1]), JSON.parse(m[2])]));
})();
const tableSaid = (start, vars) => {
  const k = TABLE.has(start) ? [start] : [...TABLE.keys()].filter((x) => x.startsWith(start));
  if (k.length !== 1) throw new Error("tests/sign-in.mjs: " + k.length + " keys of the table open with " + JSON.stringify(start));
  const fill = (t) => Object.keys(vars || {}).reduce((a, n) => a.split("{" + n + "}").join(vars[n]), t);
  return { en: fill(k[0]), pl: fill(TABLE.get(k[0])) };
};
const require = createRequire(import.meta.url);

let asserted = 0, failed = 0;
function check(ok, line) {
  asserted++;
  if (ok) console.log("  ok   " + line);
  else { failed++; console.log("  FAIL " + line); }
}

/* ---- the stand-ins -------------------------------------------------------------------------------------------------- */

/* Electron's net, recording each address; `answer(url, init)` answers {status, body}. */
const asked = [];
let answer = () => ({ status: 404, body: "{}" });
const electron = { net: { fetch: async (url, init) => {
  asked.push({ url: String(url), init });
  const a = await answer(String(url), init);
  const bytes = new TextEncoder().encode(a.body);
  return { status: a.status, headers: { get: () => null }, body: new ReadableStream({ start(c) { c.enqueue(bytes); c.close(); } }) };
} } };
const Module = require("node:module"), load = Module._load;
Module._load = function (request) { return request === "electron" ? electron : load.apply(this, arguments); };
const wire = require(path.join(ROOT, "src", "wire.cjs"));
Module._load = load;
const C = await import(pathToFileURL(path.join(ROOT, "src", "licence-client.mjs")).href);
const Q = await import(pathToFileURL(path.join(ROOT, "service", "licence", "requests.mjs")).href);

/* The runtime's own fetch fails the leg if anything calls it. */
let runtimeFetches = 0;
globalThis.fetch = async () => { runtimeFetches++; throw new Error("the runtime's fetch was called"); };

const b64url = (s) => Buffer.from(s).toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const jwt = (claims) => b64url(JSON.stringify({ alg: "RS256", kid: "k1", typ: "JWT" })) + "." + b64url(JSON.stringify(claims)) + "." + b64url("signature");
const NOW = Date.UTC(2026, 10, 11, 21, 0, 0);
const TID = "3f2a8c1e-5b7d-4e9f-a1c3-0d2e4f6a8b9c";
const MS = Object.assign({}, C.SIGN_IN_PROVIDERS[0], { clientId: "11112222-3333-4444-5555-666677778888" });
const GG = Object.assign({}, C.SIGN_IN_PROVIDERS[1], { clientId: "123456789012-harbourlamps.apps.googleusercontent.com" });
const LIST = [MS, GG];
const keys = crypto.generateKeyPairSync("ed25519");
const open = { privateKey: keys.privateKey, public: keys.publicKey.export({ format: "der", type: "spki" }).subarray(-32).toString("hex") };
const RAW_REFRESH = "rt-harbour-lamp-0123456789abcdef-raw-refresh";
/* THE STUDIO'S OWN SEAT CERTIFICATE, as the service now answers it beside a lead's sign-in and renewal (review xi;;
   the chief of staff's yes to certificates.studio): the stand-in service hands one for this Studio's key, of the certificate's shape, so these
   legs read the contract as it stands. Its signature is the real service's to make (tests/licence-studio.mjs lsx1, on the real Worker). */
const STUDIO_CERT = { kind: "etiuda-seat-certificate", format: 1, licence: "c".repeat(32), desk: open.public, person: "d".repeat(64), mark: "4d".repeat(32),
  issued: NOW - 60000, until: NOW + 30 * 86400000, via: { kind: "etiuda-delegation" }, sig: { alg: "Ed25519", keyId: "licence-service", value: "e".repeat(128) } };
let studioTaken = null, renewTaken = null;
const vaultOn = { available: () => true, seal: (t) => Buffer.from("SEALED:" + Buffer.from(String(t)).reverse().toString("hex")), open: (b) => Buffer.from(String(Buffer.from(b)).slice(7), "hex").reverse().toString() };
/* Linux's basic_text: safeStorage still "seals", under a key written into Chromium itself, and the shell's vault says it is
   not available (shell/main.js noKeyring; tests/shell-guards.mjs 10 holds that), so a seal made anyway would be readable. */
const vaultBasic = { available: () => false, seal: (t) => Buffer.from("BASIC:" + String(t)), open: (b) => String(Buffer.from(b)).slice(6) };

/* The browser: reads the page's address, remembers it, and makes the one GET a browser makes to the redirect. */
function browser(reply) {
  const seen = { url: "", page: "", status: 0 };
  const openPage = (url) => {
    const page = wire.identityAuthorize(url);
    if (!page) return false;
    seen.url = page;
    const q = new URL(page).searchParams;
    const back = reply(q);
    http.get(q.get("redirect_uri") + "/" + back, (res) => {
      let body = ""; seen.status = res.statusCode;
      res.on("data", (d) => { body += d; }); res.on("end", () => { seen.page = body; });
    }).on("error", () => {});
    return true;
  };
  return { openPage, seen };
}
/* The provider's token address and the licence service, as Electron's net answers them. */
function standIn(provider, opts = {}) {
  let nonce = "";
  const setNonce = (n) => { nonce = n; };
  answer = (url, init) => {
    if (url === provider.token) {
      const form = new URLSearchParams(Buffer.from(init.body).toString("utf8"));
      if (form.get("grant_type") === "refresh_token" && opts.refuseRefresh) return { status: 400, body: JSON.stringify({ error: "invalid_grant" }) };
      const claims = { iss: provider.id === "microsoft" ? "https://login.microsoftonline.com/" + TID + "/v2.0" : "https://accounts.google.com",
        aud: provider.clientId, sub: "harbour-lamp-person", tid: TID, oid: "9a8b7c6d-5e4f-4a3b-8c2d-1e0f9a8b7c6d", exp: Math.floor(NOW / 1000) + 3600,
        iat: Math.floor(NOW / 1000) };
      Object.assign(claims, opts.claims || {});
      if (form.get("grant_type") === "authorization_code") claims.nonce = opts.nonce || nonce;
      return { status: 200, body: JSON.stringify({ token_type: "Bearer", id_token: jwt(claims), refresh_token: opts.rotated || RAW_REFRESH, access_token: "opaque" }) };
    }
    if (/\/licence\/v1\/signin\/renew$/.test(url)) return { status: 200, body: JSON.stringify(opts.renew || { ok: false, reason: "token" }) };
    if (/\/licence\/v1\/signin$/.test(url)) return { status: 200, body: JSON.stringify(opts.service || { ok: false, reason: "no-licence" }) };
    return { status: 404, body: "{}" };
  };
  return setNonce;
}
const pageFor = (kind) => kind === "seat" ? "<p>signed in, close this tab</p>" : "<p>did not finish</p>";
/* A loopback path of the shape the flow makes ("/" and 16 hex). */
const CLEAN = "/" + "ab".repeat(8);
function io(b, extra = {}) {
  return Object.assign({ listen: (p, e, c) => wire.identityListen(p, e, c), openPage: b.openPage, tokenAsk: wire.identityRequest, ask: wire.licenceRequest,
    seal: (t) => C.sealRefresh(vaultOn, t), unseal: (s) => vaultOn.open(Buffer.from(String(s), "base64")), page: pageFor }, extra);
}
const getStatus = (url) => new Promise((resolve) => {
  http.get(url, (res) => { res.resume(); res.on("end", () => resolve(res.statusCode)); }).on("error", (e) => resolve(e.code || "error"));
});

/* ---- si1 ------------------------------------------------------------------------------------------------------------ */
{
  const results = [];
  for (const p of LIST) {
    const a = await C.authorizeRequest(p, 54321, open.public), b = await C.authorizeRequest(p, 54321, open.public);
    const u = new URL(a.url), q = u.searchParams;
    const challenge = crypto.createHash("sha256").update(a.verifier).digest("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    /* The nonce is bound to the key that will sign (the join): requests.mjs signinNonce of the lead and the seed sent beside. */
    const bound = /^[0-9a-f]{64}$/.test(a.seed) && a.nonce === await Q.signinNonce(open.public, a.seed) && a.nonce !== await Q.signinNonce("ab".repeat(32), a.seed);
    results.push(p.id + ":" + [u.origin + u.pathname === p.authorize, q.get("client_id") === p.clientId, q.get("response_type") === "code",
      q.get("code_challenge_method") === "S256", q.get("code_challenge") === challenge, /^[A-Za-z0-9_-]{43}$/.test(a.verifier),
      q.get("state") === a.state && a.state.length >= 43, q.get("nonce") === a.nonce && a.nonce.length >= 43,
      q.get("redirect_uri") === "http://127.0.0.1:54321" && a.redirect === "http://127.0.0.1:54321", (q.get("scope") || "").split(" ")[0] === "openid",
      a.state !== b.state && a.nonce !== b.nonce && a.verifier !== b.verifier && a.seed !== b.seed, !q.has("client_secret"), wire.identityAuthorize(a.url) === a.url, bound].map(Number).join(""));
  }
  check(results.every((r) => /^[a-z]+:1{14}$/.test(r)), "si1 the page's address carries PKCE S256, a state, a nonce bound to the signing key by a fresh seed, the client id, an openid scope and the loopback redirect, fresh each time, and the door admits it: " + results.join(" "));
}

/* ---- si2 ------------------------------------------------------------------------------------------------------------ */
{
  const pending = await C.authorizeRequest(MS, 50000, open.public);
  const wrong = C.loopbackAnswer("?code=c0de&state=" + "x".repeat(43), pending);
  const none = C.loopbackAnswer("?code=c0de", pending);
  const errorWrong = C.loopbackAnswer("?error=access_denied&state=other", pending);
  const right = C.loopbackAnswer("?code=c0de&state=" + pending.state, pending);
  const cancelled = C.loopbackAnswer("?error=access_denied&state=" + pending.state, pending);
  asked.length = 0;
  standIn(MS);
  const b = browser((q) => "?code=c0de&state=" + encodeURIComponent("not-" + q.get("state")));
  /* The reply with another state is ignored and the sign-in keeps waiting (si3); closed after it, it ends as cancelled. */
  let loopNow = null;
  const flow = C.signInFlow(io(b, { listen: async (p, e, c) => { loopNow = await wire.identityListen(p, e, c); return loopNow; } }), MS, open, () => NOW);
  for (let i = 0; i < 100 && !b.seen.status; i++) await new Promise((res) => setTimeout(res, 10));
  if (loopNow) loopNow.close();
  const r = await flow;
  check(wrong.reason === "signin-state" && none.reason === "signin-state" && errorWrong.reason === "signin-state" && right.ok && right.code === "c0de"
    && cancelled.reason === "signin-cancelled" && r.answer.reason === "signin-cancelled" && b.seen.status === 200 && asked.length === 0 && r.refreshSealed === "",
    "si2 a reply with another state, or none, is refused before its code or its error is read, and the flow then asks nothing of the provider or the service: "
    + [wrong.reason, none.reason, errorWrong.reason, right.ok ? "right:ok" : "right:" + right.reason, cancelled.reason, "flow:" + r.answer.reason, "asked:" + asked.length].join(" "));
}

/* ---- si3, the loopback listens until the sign-in's own reply (decision 15 item 4, finding 5) ---------------------------- */
{
  const getPage = (url) => new Promise((resolve) => {
    http.get(url, (res) => { let body = ""; res.on("data", (d) => { body += d; }); res.on("end", () => resolve({ status: res.statusCode, body, type: res.headers["content-type"], cache: res.headers["cache-control"], location: res.headers.location })); })
      .on("error", (e) => resolve({ status: e.code }));
  });
  const pages = [];
  const loop = await wire.identityListen((q) => { pages.push(q); return "<p>handed page</p>"; }, (q) => new URLSearchParams(q).get("state") === "s1", CLEAN);
  const base = "http://127.0.0.1:" + loop.port;
  let settled = "waiting";
  loop.caught.then((q) => { settled = "caught"; }, () => { settled = "failed"; });
  const other = await getStatus(base + "/favicon.ico");
  const post = await new Promise((resolve) => { const rq = http.request(base + "/?code=a", { method: "POST" }, (res) => { res.resume(); res.on("end", () => resolve(res.statusCode)); }); rq.on("error", (e) => resolve(e.code)); rq.end(); });
  /* A stray GET of "/" with no state, and one with another state, are each answered and leave the loopback waiting. */
  const bare = await getPage(base + "/");
  const wrong = await getPage(base + "/?code=stray&state=s2");
  await new Promise((r) => setTimeout(r, 30));
  const afterStrays = settled;
  const first = await getPage(base + "/?code=c0de&state=s1");
  const got = await loop.caught.catch((e) => "failed:" + e.message);
  loop.land("seat");
  const landed = await getPage(base + CLEAN);
  await new Promise((r) => setTimeout(r, 50));
  const second = await getStatus(base + "/?code=again&state=s1");
  /* A loopback the browser never came back to closes when asked, and its wait fails. */
  const idle = await wire.identityListen(() => "x", () => true, CLEAN);
  const idleBase = "http://127.0.0.1:" + idle.port;
  idle.close();
  const idleWait = await idle.caught.then(() => "settled", () => "failed");
  await new Promise((r) => setTimeout(r, 50));
  const idleAfter = await getStatus(idleBase + "/?code=late");
  /* It listens on the loopback interface alone: the same port asked on another of this machine's addresses finds nothing. */
  const ext = Object.values((await import("node:os")).networkInterfaces()).flat().find((n) => n && n.family === "IPv4" && !n.internal);
  const third = await wire.identityListen(() => "x", () => true, CLEAN);
  const elsewhere = ext ? await getStatus("http://" + ext.address + ":" + third.port + "/?code=x") : "no-other-address";
  third.close(); await third.caught.catch(() => {});
  /* The whole sign-in, its browser sending the two strays first: it waits through both, nothing is asked meanwhile, and the
     real reply then completes it (the service's answer reached). */
  const setNonce = standIn(MS, { service: { ok: false, reason: "no-licence" } });
  asked.length = 0;
  const strays = [];
  const b = { openPage: (url) => {
    const page = wire.identityAuthorize(url);
    if (!page) return false;
    const q = new URL(page).searchParams, redirect = q.get("redirect_uri");
    setNonce(q.get("nonce"));
    (async () => {
      strays.push(await getPage(redirect + "/"));
      strays.push(await getPage(redirect + "/?code=stray&state=" + "x".repeat(43)));
      await new Promise((r) => setTimeout(r, 30));
      strays.push(asked.length);
      strays.push(await getPage(redirect + "/?code=c0de&state=" + encodeURIComponent(q.get("state"))));
    })();
    return true;
  } };
  const flow = await C.signInFlow(io(b), MS, open, () => NOW);
  const flowStrays = strays.slice(0, 2).map((s) => s.status + ":" + (s.body === pageFor("earlier") ? "unfinished-page" : s.body)).join(",");
  check(other === 404 && post === 404 && bare.status === 200 && wrong.status === 200 && afterStrays === "waiting"
    && first.status === 303 && first.location === CLEAN && first.body === "" && /no-store/.test(first.cache || "")
    && landed.status === 200 && landed.body === "<p>handed page</p>" && /text\/html/.test(landed.type || "") && /no-store/.test(landed.cache || "")
    && got === "?code=c0de&state=s1" && pages.length === 3 && second === "ECONNREFUSED" && idleWait === "failed" && idleAfter === "ECONNREFUSED"
    && (elsewhere === "ECONNREFUSED" || elsewhere === "no-other-address" || elsewhere === "EADDRNOTAVAIL")
    && flowStrays === "200:unfinished-page,200:unfinished-page" && strays[2] === 0 && flow.answer.reason === "signin-no-licence",
    "si3 the loopback answers another path or verb 404, answers a stray GET of / with no state and one with another state and keeps"
    + " waiting, ends on the reply carrying its state, answering it 303 to the path it was given, and hands back its query; landed, that"
    + " path is the page it was handed, and it is then closed; an unanswered one closes when asked;"
    + " nothing listens on another address; a whole sign-in waits through both strays, asks nothing meanwhile, and completes on the real reply: "
    + [other, post, bare.status, wrong.status, "after-strays:" + afterStrays, first.status, landed.status, JSON.stringify(got), "pages:" + pages.length, second, idleWait, idleAfter,
      elsewhere, "flow-strays:" + flowStrays, "asked-meanwhile:" + strays[2], "flow:" + flow.answer.reason].join(" "));
}

/* ---- si4 and si6 ------------------------------------------------------------------------------------------------------ */
{
  const written = [];
  const outW = process.stdout.write.bind(process.stdout), errW = process.stderr.write.bind(process.stderr);
  const log = console.log, warn = console.warn, error = console.error;
  const results = [];
  for (const p of LIST) {
    asked.length = 0;
    runtimeFetches = 0;
    const setNonce = standIn(p, { service: { ok: false, reason: "no-licence" } });
    const b = browser((q) => { setNonce(q.get("nonce")); return "?code=c0de-" + p.id + "&state=" + encodeURIComponent(q.get("state")); });
    process.stdout.write = (s, ...a) => { written.push(String(s)); return outW(s, ...a); };
    process.stderr.write = (s, ...a) => { written.push(String(s)); return errW(s, ...a); };
    console.log = (...a) => written.push(a.join(" ")); console.warn = console.log; console.error = console.log;
    let r = null;
    try { r = await C.signInFlow(io(b), p, open, () => NOW); }
    finally { process.stdout.write = outW; process.stderr.write = errW; console.log = log; console.warn = warn; console.error = error; }
    await new Promise((res) => setTimeout(res, 50));
    const tokenAsks = asked.filter((x) => x.url === p.token);
    const form = tokenAsks[0] ? new URLSearchParams(Buffer.from(tokenAsks[0].init.body).toString("utf8")) : new URLSearchParams();
    const wantUrls = typeof Q.signinBytes === "function" ? [p.token, "https://etiuda.dev/licence/v1/signin"] : [p.token];
    results.push({ p: p.id, r, b, form, urls: asked.map((x) => x.url), wantUrls, init: tokenAsks[0] ? tokenAsks[0].init : null });
  }
  const si4 = results.map((x) => x.p + ":" + [JSON.stringify(x.urls) === JSON.stringify(x.wantUrls), x.form.get("grant_type") === "authorization_code",
    x.form.get("code") === "c0de-" + x.p, !!x.form.get("code_verifier") && x.form.get("redirect_uri") === new URL(x.b.seen.url).searchParams.get("redirect_uri"),
    x.form.get("client_id") === LIST.find((p) => p.id === x.p).clientId, !x.form.has("client_secret"),
    !!x.init && x.init.redirect === "error" && x.init.method === "POST"].map(Number).join(""));
  check(results.length === 2 && si4.every((s) => /:1{7}$/.test(s)) && runtimeFetches === 0,
    "si4 the token request goes through the door alone, to the provider's token address (then the licence service's signin where stage 1's bytes are in the tree:"
    + " " + (typeof Q.signinBytes === "function" ? "they are" : "not yet, so nothing is sent there") + "), with the code, the verifier and the redirect, no secret, no redirect followed,"
    + " never the runtime's fetch: " + si4.join(" ") + " runtime:" + runtimeFetches + " | " + results.map((x) => x.urls.join(",")).join(" | "));
  /* si6: the seal is handed back only once the service took the sign-in; here the stand-in service refused, so nothing. Run
     once more with a service that takes it, and read what came back, what was written and the page the browser showed. */
  const sealedNone = results.every((x) => x.r.refreshSealed === "");
  /* Where stage 1's bytes are in the tree, a sign-in the service takes hands back the seal, and the seal opens to the token. */
  let takenSeal = "not-run";
  if (typeof Q.signinBytes === "function") {
    const setNonce = standIn(MS, { service: { ok: true, certificates: { studio: STUDIO_CERT } } });
    const b = browser((q) => { setNonce(q.get("nonce")); return "?code=c0de&state=" + encodeURIComponent(q.get("state")); });
    const r = await C.signInFlow(io(b), MS, open, () => NOW);
    studioTaken = C.keepWho({ by: "signin" }, r.answer);
    takenSeal = r.answer.ok === true && r.refreshSealed && vaultOn.open(Buffer.from(r.refreshSealed, "base64")) === RAW_REFRESH
      && r.refreshSealed.indexOf(RAW_REFRESH) < 0 ? "sealed-on-take" : "WRONG";
  }
  const leaked = written.some((s) => s.indexOf(RAW_REFRESH) >= 0) || results.some((x) => x.b.seen.page.indexOf(RAW_REFRESH) >= 0);
  const sealedTaken = C.sealRefresh(vaultOn, RAW_REFRESH);
  const mainText = fs.readFileSync(path.join(ROOT, "shell", "main.js"), "utf8");
  const nowAt = mainText.indexOf("async function licenceNow()"), nowEnd = mainText.indexOf("\n}\n", nowAt);
  const licenceNowBody = nowAt < 0 ? "" : mainText.slice(nowAt, nowEnd);
  const pageText = uiCode(ROOT) + fs.readFileSync(path.join(ROOT, "shell", "preload.js"), "utf8");
  check(sealedNone && takenSeal !== "WRONG" && !leaked && sealedTaken !== "" && sealedTaken.indexOf(RAW_REFRESH) < 0 && Buffer.from(sealedTaken, "base64").toString().indexOf(RAW_REFRESH) < 0
    && vaultOn.open(Buffer.from(sealedTaken, "base64")) === RAW_REFRESH && licenceNowBody.length > 200 && !/refresh/i.test(licenceNowBody)
    && !/refreshSealed|refresh_token/.test(pageText) && /seal: \(token\) => C\.sealRefresh\(vault, token\)/.test(mainText),
    "si6 the refresh token is kept only sealed and only once the service took the sign-in, is in no line written during the flow nor in the browser's page,"
    + " and neither licenceNow (what the page is handed) nor the page and its bridge name it: " + [sealedNone ? "none-kept-on-refusal" : "KEPT", "taken:" + takenSeal, leaked ? "LEAKED" : "not-written",
      sealedTaken.indexOf(RAW_REFRESH) < 0 ? "sealed" : "RAW", "licenceNow:" + (/refresh/i.test(licenceNowBody) ? "NAMES-IT" : "silent")].join(" "));
}

/* ---- si5 ------------------------------------------------------------------------------------------------------------ */
{
  const refused = ["https://login.example.com/common/oauth2/v2.0/token", "http://login.microsoftonline.com/common/oauth2/v2.0/token",
    "https://login.microsoftonline.com:8443/common/oauth2/v2.0/token", "https://user@login.microsoftonline.com/common/oauth2/v2.0/token",
    "https://login.microsoftonline.com/common/oauth2/v2.0/token?x=1", "https://login.microsoftonline.com/common/oauth2/v2.0/token#f",
    "https://login.microsoftonline.com/common/../evil/token", "https://login.microsoftonline.com/common/%2e%2e/evil/token",
    "https://LOGIN.microsoftonline.com/common/oauth2/v2.0/token", "https://login.microsoftonline.com.evil.test/token", "https://etiuda.dev/licence/v1/check"];
  asked.length = 0;
  const got = [];
  for (const u of refused) {
    try { await wire.identityRequest(u, Buffer.from("a=b")); got.push("sent"); } catch (e) { got.push(/only at its token address/.test(e.message) ? "refused" : "other"); }
  }
  let big = "";
  try { await wire.identityRequest(MS.token, Buffer.alloc(16385, 97)); big = "sent"; } catch (e) { big = /only at its token address/.test(e.message) ? "refused" : "other"; }
  let notBytes = "";
  try { await wire.identityRequest(MS.token, "a=b"); notBytes = "sent"; } catch (e) { notBytes = /only at its token address/.test(e.message) ? "refused" : "other"; }
  const sentBefore = asked.length;
  answer = () => ({ status: 200, body: "{}" });
  let good = "";
  try { await wire.identityRequest(GG.token, Buffer.from("a=b")); good = asked.length === 1 && asked[0].url === GG.token ? "sent" : "other"; } catch (e) { good = "refused"; }
  const pages = ["https://evil.test/o/oauth2/v2/auth?x=1", "http://accounts.google.com/o/oauth2/v2/auth?x=1", "https://accounts.google.com:444/o/oauth2/v2/auth?x=1",
    "https://accounts.google.com/o/oauth2/v2/auth?x=1#y", "javascript:alert(1)", "file:///C:/Windows/notepad.exe"].map((u) => wire.identityAuthorize(u));
  const goodPage = wire.identityAuthorize("https://accounts.google.com/o/oauth2/v2/auth?client_id=x&state=y");
  check(got.every((g) => g === "refused") && big === "refused" && notBytes === "refused" && sentBefore === 0 && good === "sent"
    && pages.every((p) => p === "") && goodPage !== "",
    "si5 the door refuses another host, http, a port, a user, a query, a fragment, a dot segment plain or %2e, a host not in canonical form, a look-alike host,"
    + " the licence address and a form past its bound, sending nothing, and sends to a provider's token address; the browser is handed only a page at the fixed hosts: "
    + got.join(",") + " big:" + big + " string:" + notBytes + " sent-before:" + sentBefore + " good:" + good + " pages:" + pages.map((p) => p ? "OPEN" : "-").join(""));
}

/* ---- si7, the quiet renewal through signin/renew (decision 15 item 1) ------------------------------------------------- */
{
  const ioWith = (vault, extra) => Object.assign({ tokenAsk: wire.identityRequest, ask: wire.licenceRequest, seal: (t) => C.sealRefresh(vault, t),
    unseal: (s) => (vault === vaultBasic ? vault.open(s) : vault.open(Buffer.from(String(s), "base64"))) }, extra || {});
  const basicSeal = C.sealRefresh(vaultBasic, RAW_REFRESH);
  const plannedBasic = C.planFor({ by: "signin", lead: "old-key", checked: 1, tried: 1 }, "new-key", NOW);
  asked.length = 0;
  const renewBasic = await C.renewSignIn(ioWith(vaultBasic), MS, open, basicSeal, () => NOW);
  const askedBasic = asked.length;
  const keptSeal = C.sealRefresh(vaultOn, RAW_REFRESH);
  /* A sign-in is bound to the key that signed it, so a key made again is the lead's to sign in, seal or no seal (the join). */
  const plannedKept = C.planFor({ by: "signin", lead: "old-key", checked: 1, tried: 1, refreshSealed: keptSeal }, "new-key", NOW);
  /* The refreshed token, which carries no nonce, goes to signin/renew signed by this key over signinRenewBytes, with no seed. */
  asked.length = 0;
  standIn(MS, { rotated: "rt-rotated-in-0123456789", renew: { ok: false, reason: "full" } });
  const renew = await C.renewSignIn(ioWith(vaultOn), MS, open, keptSeal, () => NOW);
  const form = asked[0] ? new URLSearchParams(Buffer.from(asked[0].init.body).toString("utf8")) : new URLSearchParams();
  const body = asked[1] ? JSON.parse(Buffer.from(asked[1].init.body).toString("utf8")) : {};
  const tokenHash = body.idToken ? crypto.createHash("sha256").update(body.idToken).digest("hex") : "";
  const pub = crypto.createPublicKey({ key: Buffer.concat([Buffer.from("302a300506032b6570032100", "hex"), Buffer.from(open.public, "hex")]), format: "der", type: "spki" });
  const verifies = typeof Q.signinRenewBytes === "function" && !!body.sig
    && crypto.verify(null, Buffer.from(Q.signinRenewBytes({ provider: "microsoft", tokenHash, lead: open.public, t: NOW, platform: C.PLATFORM })), pub, Buffer.from(body.sig, "hex"));
  const claims = body.idToken ? JSON.parse(Buffer.from(body.idToken.split(".")[1], "base64url").toString("utf8")) : {};
  const rotated = renew.refreshSealed ? vaultOn.open(Buffer.from(renew.refreshSealed, "base64")) : "";
  const renewAsked = asked.map((x) => x.url);
  /* The service refusing the renewal keeps the seal (afterCheck decides); the provider no longer taking it forgets it. */
  standIn(MS, { renew: { ok: false, reason: "token" } });
  const unbound = await C.renewSignIn(ioWith(vaultOn), MS, open, keptSeal, () => NOW);
  standIn(MS, { refuseRefresh: true });
  asked.length = 0;
  const gone = await C.renewSignIn(ioWith(vaultOn), MS, open, keptSeal, () => NOW);
  const goneAsked = asked.length;
  standIn(MS, { renew: { ok: true, me: "7K3M9QX2RT8VW4ZA", owner: true, certificates: { studio: STUDIO_CERT } } });
  const took = await C.renewSignIn(ioWith(vaultOn), MS, open, keptSeal, () => NOW);
  renewTaken = C.keepWho({ by: "signin" }, took.answer);
  check(basicSeal === "" && plannedBasic === "ask" && renewBasic.answer.reason === "signin-ask" && askedBasic === 0 && plannedKept === "ask"
    && renewAsked.length === 2 && renewAsked[0] === MS.token && /\/licence\/v1\/signin\/renew$/.test(renewAsked[1])
    && form.get("grant_type") === "refresh_token" && form.get("refresh_token") === RAW_REFRESH && form.get("scope") === "openid profile email offline_access" && !form.has("client_secret")
    && JSON.stringify(Object.keys(body).sort()) === JSON.stringify(["idToken", "lead", "platform", "provider", "sig", "t"]) && body.platform === C.PLATFORM && body.provider === "microsoft" && body.lead === open.public
    && body.t === NOW && verifies && claims.nonce === undefined && rotated === "rt-rotated-in-0123456789" && renew.answer.reason === "signin-full"
    && unbound.answer.reason === "signin-token" && unbound.refreshSealed === keptSeal && gone.answer.reason === "signin-ask" && gone.refreshSealed === "" && goneAsked === 1
    && took.answer.ok === true && took.answer.me === "7K3M9QX2RT8VW4ZA",
    "si7 basic_text keeps no refresh token and the next renewal asks the lead (nothing sent); a key made again asks the lead; a renewal exchanges the"
    + " sealed token with Microsoft's scopes and posts the nonce-less token to signin/renew, signed over signinRenewBytes, no seed, sealing the rotated token;"
    + " the service's refusal keeps the seal, a provider that no longer takes it forgets it: " + [JSON.stringify(basicSeal), plannedBasic, renewBasic.answer.reason,
      "asked:" + askedBasic, plannedKept, renewAsked.map((u) => u.replace(/^https:\/\/[^/]+/, "")).join(","), form.get("scope"), Object.keys(body).sort().join(","),
      verifies ? "verifies" : "DOES-NOT-VERIFY", rotated ? "rotated-sealed" : "no-rotation", renew.answer.reason, unbound.answer.reason, gone.answer.reason, took.answer.ok].join(" "));
}

/* ---- si7c: the Studio's own certificate, as the stand-in service now answers it ----------------------------------- */
check(!!studioTaken && !!studioTaken.seatCerts && !!studioTaken.seatCerts.studio && studioTaken.seatCerts.studio.desk === open.public
  && !!renewTaken && !!renewTaken.seatCerts && !!renewTaken.seatCerts.studio && renewTaken.seatCerts.studio.desk === open.public,
  "si7c the stand-in service's sign-in and renewal answer the Studio's own seat certificate for this key (review xi), and the client keeps"
  + " it, on which the gate rests: " + JSON.stringify([studioTaken && Object.keys(studioTaken.seatCerts || {}), renewTaken && Object.keys(renewTaken.seatCerts || {})]));

/* ---- si8 ------------------------------------------------------------------------------------------------------------ */
{
  const pending = { nonce: "n-0123456789abcdef0123456789abcdef0123456789a" };
  const base = { aud: MS.clientId, iss: "https://login.microsoftonline.com/" + TID + "/v2.0", tid: TID, sub: "s", exp: Math.floor(NOW / 1000) + 3600, nonce: pending.nonce };
  const res = (claims, status = 200, extra = {}) => ({ status, bytes: Buffer.from(JSON.stringify(Object.assign({ id_token: jwt(claims), refresh_token: "r" }, extra))) });
  const cases = {
    good: C.tokensOf(res(base), MS, pending, NOW).ok,
    audience: C.tokensOf(res(Object.assign({}, base, { aud: "00000003-0000-0000-c000-000000000000" })), MS, pending, NOW).reason,
    issuer: C.tokensOf(res(Object.assign({}, base, { iss: "https://login.microsoftonline.com/" + "0".repeat(8) + "-0000-0000-0000-" + "0".repeat(12) + "/v2.0" })), MS, pending, NOW).reason,
    template: C.tokensOf(res(Object.assign({}, base, { iss: "https://login.microsoftonline.com/{tenantid}/v2.0", tid: "{tenantid}" })), MS, pending, NOW).reason,
    expired: C.tokensOf(res(Object.assign({}, base, { exp: Math.floor(NOW / 1000) - 3600 })), MS, pending, NOW).reason,
    noNonce: C.tokensOf(res(Object.assign({}, base, { nonce: undefined })), MS, pending, NOW).reason,
    otherNonce: C.tokensOf(res(Object.assign({}, base, { nonce: "other" })), MS, pending, NOW).reason,
    refreshNoNonce: C.tokensOf(res(Object.assign({}, base, { nonce: undefined })), MS, null, NOW).ok,
    googleFull: C.tokensOf(res({ aud: GG.clientId, iss: "https://accounts.google.com", sub: "g", exp: base.exp, nonce: pending.nonce }), GG, pending, NOW).ok,
    googleBare: C.tokensOf(res({ aud: GG.clientId, iss: "accounts.google.com", sub: "g", exp: base.exp, nonce: pending.nonce }), GG, pending, NOW).ok,
    googleAsMs: C.tokensOf(res({ aud: GG.clientId, iss: "https://accounts.google.com", sub: "g", exp: base.exp, nonce: pending.nonce }), MS, pending, NOW).reason,
    refused: C.tokensOf({ status: 400, bytes: Buffer.from('{"error":"invalid_grant"}') }, MS, pending, NOW).reason,
    noToken: C.tokensOf({ status: 200, bytes: Buffer.from('{"access_token":"a"}') }, MS, pending, NOW).reason,
  };
  /* Moved for the sign-in bug hunt's finding 18: an expired token read here is a clock out of step, "stale" (was: expired=signin-token). */
  check(cases.good === true && cases.audience === "signin-token" && cases.issuer === "signin-token" && cases.template === "signin-token" && cases.expired === "stale"
    && cases.noNonce === "signin-token" && cases.otherNonce === "signin-token" && cases.refreshNoNonce === true && cases.googleFull === true && cases.googleBare === true
    && cases.googleAsMs === "signin-token" && cases.refused === "signin-expired" && cases.noToken === "signin-refused",
    "si8 an ID token is read before it goes on: " + Object.entries(cases).map(([k, v]) => k + "=" + v).join(" "));
}

/* ---- si9 ------------------------------------------------------------------------------------------------------------ */
{
  const sent = [];
  const ask = async (route, bytes) => { sent.push({ route, body: JSON.parse(Buffer.from(bytes).toString("utf8")) }); return { status: 200, bytes: Buffer.from('{"ok":false,"reason":"full"}') }; };
  const token = jwt({ aud: MS.clientId, sub: "s" }), seed = "7a".repeat(32);
  const a = await C.signIn(ask, open, "microsoft", token, NOW, seed);
  const b = sent[0] ? sent[0].body : {};
  const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
  const pub = crypto.createPublicKey({ key: Buffer.concat([Buffer.from("302a300506032b6570032100", "hex"), Buffer.from(open.public, "hex")]), format: "der", type: "spki" });
  /* The seed is inside the signed bytes, their last line (review 2's finding 12): the signature holds over those and not over the seedless ones. */
  const verifies = !!b.sig && crypto.verify(null, Buffer.from(Q.signinBytes({ provider: "microsoft", tokenHash, lead: open.public, t: NOW, seed, platform: C.PLATFORM })), pub, Buffer.from(b.sig, "hex"))
    && !crypto.verify(null, Buffer.from(Q.signinBytes({ provider: "microsoft", tokenHash, lead: open.public, t: NOW })), pub, Buffer.from(b.sig, "hex"));
  /* The whole flow's request: the seed sent beside the token is the one whose nonce the token carries, made from this key. */
  const setNonce = standIn(MS, { service: { ok: false, reason: "no-licence" } });
  const br = browser((q) => { setNonce(q.get("nonce")); return "?code=c0de&state=" + encodeURIComponent(q.get("state")); });
  asked.length = 0;
  await C.signInFlow(io(br), MS, open, () => NOW);
  const sentIn = asked.find((x) => /\/signin$/.test(x.url));
  const flowBody = sentIn ? JSON.parse(Buffer.from(sentIn.init.body).toString("utf8")) : {};
  const claims = flowBody.idToken ? JSON.parse(Buffer.from(flowBody.idToken.split(".")[1], "base64url").toString("utf8")) : {};
  const flowBound = !!flowBody.seed && claims.nonce === await Q.signinNonce(open.public, flowBody.seed);
  check(sent.length === 1 && sent[0].route === "signin" && JSON.stringify(Object.keys(b).sort()) === JSON.stringify(["idToken", "lead", "platform", "provider", "seed", "sig", "t"]) && b.platform === C.PLATFORM
    && b.provider === "microsoft" && b.idToken === token && b.lead === open.public && b.t === NOW && b.seed === seed && verifies && a.reason === "signin-full" && flowBound,
    "si9 the signin request is stage 1's interface with the join's seed, signed over signinBytes with the token's SHA-256, and in the whole flow the seed sent"
    + " makes, with this key, the nonce the token carries: " + [sent.length, sent[0] && sent[0].route, Object.keys(b).sort().join(","), verifies ? "verifies" : "DOES-NOT-VERIFY",
      a.reason, flowBound ? "flow-bound" : "FLOW-NOT-BOUND"].join(" "));
}

/* ---- si10 ----------------------------------------------------------------------------------------------------------- */
{
  const shipped = C.signInProviders();
  const none = C.signInProviders([Object.assign({}, MS, { clientId: "" }), Object.assign({}, GG, { clientId: "" })]);
  const some = C.signInProviders(LIST).map((p) => p.id);
  const hostsHeld = C.SIGN_IN_PROVIDERS.every((p) => wire.IDENTITY_HOSTS.indexOf(new URL(p.authorize).hostname) >= 0 && wire.IDENTITY_HOSTS.indexOf(new URL(p.token).hostname) >= 0);
  check(none.length === 0 && some.join(",") === "microsoft,google" && C.providerOf("google", LIST) === GG && C.providerOf("other", LIST) === null
    && shipped.length === 0 && C.SIGN_IN_PROVIDERS.length === 2 && C.SIGN_IN_PROVIDERS.map((p) => p.id).join() === "microsoft,google"
    && C.SIGN_IN_PROVIDERS.every((p) => p.clientId === "") && C.providerOf("microsoft") === null
    && C.SIGN_IN_PROVIDERS.every((p) => p.clientSecret === "") && hostsHeld && C.SIGN_IN_PROVIDERS.every((p) => Object.isFrozen(p)),
    "si10 as shipped no client id is configured and nothing is offered; with both configured both are, each provider's addresses are at"
    + " the door's hosts, and the configuration holds no secret:"
    + " shipped offers " + (shipped.map((p) => p.id).join(",") || "none") + "; configured " + some.join(","));
}

/* ---- the page's sign-in on tests/page-stand-in.mjs: the door, Settings' Account, the rail and the band (board 980) -------- */
const { loadPage: pageOn } = await import("./page-stand-in.mjs");
const APP = fs.readFileSync(path.join(ROOT, "ui", "app.js"), "utf8");
const PAGE = uiCode(ROOT);
/* A page plant in memory: { [file]: text } for the script ui/index.html loads that holds `from`, once, or null. */
const pagePlanted = (from, to) => {
  let at;
  try { at = textHolder(ROOT, "ui/app.js", from); } catch { return null; }
  const text = fs.readFileSync(path.join(ROOT, at), "utf8");
  return text.split(from).length !== 2 ? null : { [at]: text.replace(from, () => to) };
};
/* The page's code that a stand-in `source` stands for: a string in ui/app.js's place, or { [file]: text }, the rest from disk. */
const pageOf = (source) => {
  const given = typeof source === "string" ? { "ui/app.js": source } : (source || {});
  return uiTexts(ROOT).map(([rel, t]) => (given[rel] != null ? given[rel] : t)).join("\n");
};
/* A leg that throws on a tree without what it reads fails as itself rather than ending the file. */
async function leg(name, fn) {
  try { await fn(); } catch (e) { check(false, name + " could not run: " + String(e && e.message || e).split("\n")[0]); }
}
const tick = () => new Promise((r) => setTimeout(r, 0));
const plainText = (h) => String(h || "").replace(/<svg[\s\S]*?<\/svg>/g, " ").replace(/<[^>]*>/g, " ").replace(/&#39;/g, "'")
  .replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/\s+/g, " ");
const OFFERED = ["microsoft", "google"];
const SIGNED_CODE = "7K3M9QX2RT8VW4ZA", OTHER_CODE = "ZZZZ0000YYYY1111", FREE_CODE = "MNPQRSTV23456789";
/** Whether any of this file's sign-in codes is in `h`, in any spacing or case (board 1017: none is on a screen). Its own list, since the legs
 *  that read it run before some of the constants are made. */
function codeIn(h) {
  const flat = String(h || "").replace(/\s+/g, "").toUpperCase();
  return ["7K3M9QX2RT8VW4ZA", "ZZZZ0000YYYY1111", "MNPQRSTV23456789", "7K3MQ9TV2XRBHN4W", "D9FA4KXM7RWC3TPB", "PQRS2345TVWX6789"]
    .some((c) => flat.indexOf(c) >= 0);
}
const HELD0 = { licence: { status: "none", trial: null, unusable: null }, grant: null, by: null, checked: null, keyChanged: false, hasKey: true,
  signing: { keyId: "", problem: null }, signIn: OFFERED, provider: null, signinAsk: false, signinCode: null, signinOwner: false };
/* A Studio that works on a licence the root signed by hand, nobody signed in: the one Studio where the rail's foot, Account's signed-out
   form and the way in beside a paused act are drawn, since one that does not work shows its door alone. */
const HAND = Object.assign({}, HELD0, { works: true, licence: { status: "active", org: "Kappa Tools", seats: 2, trial: null, unusable: null } });
const SIGNED = Object.assign({}, HELD0, { licence: { status: "active", org: "Kappa Tools", seats: 2, trial: null, unusable: null }, by: "signin",
  provider: "microsoft", signinCode: SIGNED_CODE, signinOwner: false, checked: "2026-11-11", checkedAt: Date.UTC(2026, 10, 11, 13, 2), unanswered: false });
/** Studio's page over `held`, what studio:licence answers, started as boot starts it: who is signed in read first where sign-in is
 *  offered, then the first paint on Overview. Every channel call is kept in `calls` as "name" or "name:arg,arg". */
async function studio(held, o = {}) {
  const calls = [];
  const api = { signing: () => Promise.resolve({ error: null, signing: { keyId: "", problem: null } }),
    licence: () => Promise.resolve(Object.assign({ error: null }, JSON.parse(JSON.stringify(held)))),
    signinDoorClose: () => Promise.resolve({ error: null, closed: true }),
    licenceSeats: () => Promise.resolve({ error: null, seats: [], counts: null }),
    seatNames: () => Promise.resolve({ error: null, names: {} }),
    copy: () => Promise.resolve({ copied: true }) };
  Object.assign(api, o.api || {});
  for (const k of Object.keys(api)) { const fn = api[k]; api[k] = (...a) => { calls.push(k + (a.length ? ":" + a.map(String).join(",") : "")); return fn(...a); }; }
  const home = pageOn({ api, uiLang: o.lang || "en", source: o.source || APP });
  const P = home.page;
  const get = (n) => { try { return P.__get(n); } catch { return null; } };
  P.S.host = Object.assign({ version: "0.1.0", tour: { offered: true }, langs: [], signing: { keyId: "", problem: null },
    signIn: Array.isArray(held.signIn) ? held.signIn : [], signinDoor: false }, o.host || {});
  P.S.screen = "projects";
  if (get("signInLoad")) await get("signInLoad")();
  P.paint();
  const sx = () => { P.S.screen = "settings"; P.S.sx = { sec: "account", q: "" }; const f = get("settingsPageHtml"); return f ? f() : ""; };
  const home2 = () => { P.S.screen = "projects"; P.paint(); return home.node("#main").innerHTML; };
  const press = (act, attrs) => (P.ACTS[act] ? P.ACTS[act]({ getAttribute: (k) => (attrs && attrs[k] !== undefined ? attrs[k] : null) })
    : Promise.resolve("no act " + act));
  return { P, home, calls, get, main: () => home.node("#main").innerHTML, rail: () => home.node("#rail").innerHTML, sx, home2, press };
}
/* The shell itself, shell/main.js under a stub of Electron as tests/licence-studio.mjs loads it: no window, and Electron's net is
   this file's own recorder, so any request it made would be in `asked`. Its profile is a fresh folder of its own. */
const A5_SCRATCH = path.join(ROOT, "scratch", "sign-in-legs");
let shells = 0;
clearScratch(A5_SCRATCH);
async function shellOn(o = {}) {
  const Module = require("node:module"), ud = path.join(A5_SCRATCH, "profile-" + (++shells));
  fs.mkdirSync(ud, { recursive: true });
  /* A Studio that works, as a lead's does (the gate refuses every closed channel of one that does not): signed in under a trial a
     throwaway root signed. `o.stopped` leaves the profile bare, and a leg that writes licence-service.json itself puts its own state. */
  const seated = o.stopped === true ? {} : await seatEnv(ud, true, o.env);
  const handlers = {}, opened = [];
  class Win {
    constructor() { this.webContents = { id: 1, on() {}, once() {}, send() {}, setWindowOpenHandler() {}, getURL: () => "", reload() {} }; }
    on() {} once() {} isDestroyed() { return false; } isMaximized() { return false; } isMinimized() { return false; }
    close() {} focus() {} restore() {} loadFile() {} show() {} showInactive() {} setMinimumSize() {}
  }
  const display = { bounds: { x: 0, y: 0, width: 1920, height: 1080 }, workAreaSize: { width: 1920, height: 1032 } };
  const stub = Object.assign({}, electron, {
    app: { commandLine: { appendSwitch() {}, hasSwitch: () => false, removeSwitch() {} }, getPath: () => ud, getVersion: () => "0.0.0",
      getLocale: () => "en-GB", requestSingleInstanceLock: () => true, whenReady: () => new Promise(() => {}), on() {}, quit() {}, exit() {}, isPackaged: false },
    BrowserWindow: Object.assign(Win, { fromWebContents: () => null, getAllWindows: () => [] }),
    Menu: { setApplicationMenu() {}, buildFromTemplate: () => ({ popup() {} }) }, dialog: {},
    nativeTheme: { themeSource: "system", shouldUseDarkColors: false }, clipboard: { writeText() {} },
    safeStorage: o.storage || { isEncryptionAvailable: () => true, encryptString: (s) => Buffer.from(s), decryptString: (b) => String(b) },
    screen: { getAllDisplays: () => [display], getPrimaryDisplay: () => display, on() {}, removeListener() {} }, session: { defaultSession: {} },
    shell: { openExternal: async (u) => { opened.push(String(u)); }, openPath: async () => "", trashItem: async () => {} },
    ipcMain: { handle: (ch, fn) => { handlers[ch] = fn; }, on() {} },
  });
  /* `o.env` sets more variables for the shell's start alone (null removes one), and `o.root` loads another tree's shell.
     The legs' catalog is TEAM_DIR, a child of that folder. A directory the page names is read only when it is a child of
     the projects root, so the root is that folder unless a leg names another. */
  const extra = Object.assign({ ETIUDA_SIGNIN_PREVIEW: null, STUDIO_PROJECTS: path.dirname(TEAM_DIR) }, seated, o.env || {});
  const was = { o: process.env.STUDIO_TEST_OFFSCREEN, p: process.env.STUDIO_NO_PROXY_SERVER };
  for (const k of Object.keys(extra)) was["env:" + k] = process.env[k];
  process.env.STUDIO_TEST_OFFSCREEN = "1"; process.env.STUDIO_NO_PROXY_SERVER = "off";
  for (const [k, v] of Object.entries(extra)) { if (v === null) delete process.env[k]; else process.env[k] = v; }
  const root = o.root || ROOT, main = path.join(root, "shell", "main.js"), load = Module._load;
  Module._load = function (req) {
    if (req === "electron") return stub;
    if (/studio-thread\.cjs$/.test(req)) return { call: o.thread || (() => Promise.resolve({})) };
    return load.apply(this, arguments);
  };
  let mod = null;
  try { dropEntry(main); mod = require(main); } finally { Module._load = load; }
  /* `o.sender` stands for the asking page's webContents (e.sender), `o.storage` for safeStorage. */
  const ev ={ senderFrame: { parent: null, url: pathToFileURL(path.join(root, "ui", "index.html")).href }, sender: o.sender };
  const ask = async (ch, ...a) => { if (!handlers[ch]) throw new Error("no channel " + ch); return handlers[ch](ev, ...a); };
  const file = (name) => path.join(ud, name);
  const done = () => { for (const [k, v] of [["STUDIO_TEST_OFFSCREEN", was.o], ["STUDIO_NO_PROXY_SERVER", was.p],
    ...Object.keys(extra).map((k) => [k, was["env:" + k]])]) {
    if (v === undefined) delete process.env[k]; else process.env[k] = v; } };
  return { ud, ask, file, opened, handlers, done, mod };
}

/** A scratch copy of the tree as shellOn loads it, its src/licence-client.mjs holding Microsoft's client id `ms` and Google's `g` in
 *  place of the shipped (empty) ones: {tree, planted}, planted false where the table does not hold both once. */
function treeWithIds(name, ms, g) {
  const tree = path.join(A5_SCRATCH, name);
  for (const d of ["shell", "src", "ui", path.join("service", "licence"), path.join("engine", "pinned")]) fs.cpSync(path.join(ROOT, d), path.join(tree, d), { recursive: true });
  fs.copyFileSync(path.join(ROOT, "package.json"), path.join(tree, "package.json"));
  const at = path.join(tree, "src", "licence-client.mjs"), text = fs.readFileSync(at, "utf8"), ids = { microsoft: ms, google: g };
  const re = /(Object\.freeze\(\{ id: "(microsoft|google)", issuer: "[^"]*", clientId: )"[^"]*"/g;
  const planted = (text.match(re) || []).length === 2;
  if (planted) fs.writeFileSync(at, text.replace(re, (m, head, id) => head + JSON.stringify(ids[id])));
  return { tree, planted };
}

/* ---- si11, the door's sign-in ---------------------------------------------------------------------------------------- */
await leg("si11", async () => {
  let release = null;
  const answered = Object.assign({ error: null }, SIGNED);
  const s = await studio(HELD0, { api: { licenceSignIn: () => new Promise((r) => { release = () => r(answered); }) } });
  const before = s.main();
  const pressed = s.press("lic-signin", { "data-v": "microsoft" });
  await tick();
  const waiting = s.main();
  if (release) release();
  await pressed;
  const after = s.main(), acct = s.sx();
  const pl = await studio(HELD0, { lang: "pl" });
  const plText = plainText(pl.main());
  const parts = {
    door: /data-signin-door/.test(before) && /data-act="lic-signin" data-v="microsoft"[^>]*>[\s\S]*?<span>Sign in with Microsoft<\/span>/.test(before)
      && /data-act="lic-signin" data-v="google"[^>]*>[\s\S]*?<span>Sign in with Google<\/span>/.test(before) && !/data-act="door-later"/.test(before),
    nameAlone: JSON.stringify(s.calls.filter((c) => /^licenceSignIn/.test(c))) === '["licenceSignIn:microsoft"]',
    /* Moved for the sign-in screens' redesign: the waiting moment is the right column's heading, its line and the browser's three steps
       (was: "Waiting for Microsoft; Studio carries on by itself" and the left column's steps marked done and now). */
    waits: plainText(waiting).indexOf("Finish signing in in the browser") >= 0 && plainText(waiting).indexOf(tableSaid("Studio completes the sign-in once").en) >= 0
      && /<div class="r">[\s\S]*<ol class="si-steps"><li>The browser opens the sign-in page\.<\/li><li>The account is chosen there\.<\/li><li>/.test(waiting)
      && waiting.indexOf("<li>" + tableSaid("Studio completes the sign-in.").en + "</li></ol>") >= 0,
    after: !/data-signin-door/.test(after) && plainText(acct).indexOf("Signed in with Microsoft") >= 0,
    /* Moved with it (was: "Etiuda Studio zaczyna się od zalogowania." and "Zaloguj się za pomocą konta Microsoft"). */
    polish: plText.indexOf("Logowanie do Etiudy Studio") >= 0 && plText.indexOf("Zaloguj się kontem Microsoft") >= 0
      && !/Sign in|Not now|Nie teraz|What happens/.test(plText),
  };
  check(Object.values(parts).every(Boolean),
    "si11 the door draws one provider's own button per provider offered, a press hands the shell the provider's name alone, the door says where to finish"
    + " while it waits, and after the sign-in the door is gone for good and Account says who signed in with; in Polish its words are the table's: "
    + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" "));
});

/* ---- si135, the tour waits for the sign-in ----------------------------------------------------------------------------- */
/* The automatic offer of the tour is made only once Studio works: on the door its steps would point at parts of the screen that are
   not there yet. The offer is the invite's hidden flag, read on the stand-in before and after the sign-in completes. */
await leg("si135", async () => {
  let release = null;
  const answered = Object.assign({ error: null }, SIGNED);
  const s = await studio(HELD0, { host: { tour: { offered: false, taken: false, at: 0 } },
    api: { licenceSignIn: () => new Promise((r) => { release = () => r(answered); }) } });
  s.P.__set("tourPlace", () => Promise.resolve());
  s.P.S.projects = [{ dir: "C:/studio/Alpha", name: "Alpha" }];
  s.P.paint();
  const invite = s.home.node("#tourInvite");
  const parts = { door: /data-signin-door/.test(s.main()), heldOnDoor: invite.hidden === true };
  const pressed = s.press("lic-signin", { "data-v": "microsoft" });
  await tick();
  s.P.paint();
  parts.heldWaiting = invite.hidden === true;
  if (release) release();
  await pressed;
  s.P.paint();
  parts.offeredAfter = !/data-signin-door/.test(s.main()) && invite.hidden === false;
  check(Object.values(parts).every(Boolean),
    "si135 the tour is offered unasked only once the sign-in is complete: never on the door or while the browser is waited for, and at once after: "
    + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" "));
});

/* ---- si12, a browser that will not open (the join; the test architect's small edit) -------------------------------- */
{
  const runs = {};
  for (const [name, openPage] of [["false", () => false], ["rejects", () => Promise.reject(new Error("no handler for https"))],
    ["resolves-false", async () => false]]) {
    let port = 0;
    asked.length = 0;
    const started = Date.now();
    const r = await C.signInFlow(io({ openPage }, { listen: async (p, e, c) => { const loop = await wire.identityListen(p, e, c); port = loop.port; return loop; } }), MS, open, () => NOW);
    await new Promise((res) => setTimeout(res, 30));
    runs[name] = { reason: r.answer.reason, ms: Date.now() - started, after: await getStatus("http://127.0.0.1:" + port + "/?code=late"), asked: asked.length };
  }
  const mainText = fs.readFileSync(path.join(ROOT, "shell", "main.js"), "utf8");
  check(Object.values(runs).every((x) => x.reason === "signin-browser" && x.ms < 2000 && x.after === "ECONNREFUSED" && x.asked === 0)
    && /async function openSignInPage\(url\) \{[^}]*try \{ await shell\.openExternal\(authorize\); \} catch \{ return false; \}/.test(mainText),
    "si12 a browser that will not open, by a false answer or a rejection, is said at once as signin-browser, the loopback closed and nothing asked; the shell awaits"
    + " the opening and refuses on its rejection: " + Object.entries(runs).map(([k, x]) => k + ":" + x.reason + "/" + x.ms + "ms/" + x.after).join(" "));
}

/* ---- si13, Cancel ends a sign-in under way (the join; the test architect's small edit; the door since board 980's A5) ---- */
await leg("si13", async () => {
  let loopNow = null, port = 0;
  asked.length = 0;
  const started = Date.now();
  const flow = C.signInFlow(io({ openPage: () => true }, { listen: async (p, e, c) => { loopNow = await wire.identityListen(p, e, c); port = loopNow.port; return loopNow; } }), MS, open, () => NOW);
  await new Promise((res) => setTimeout(res, 50));
  loopNow.close();
  const r = await flow;
  const after = await getStatus("http://127.0.0.1:" + port + "/?code=late");
  const flowAsked = asked.length;
  /* The page: the door's Cancel while a sign-in waits asks the shell to stop it, and the cancel it ends in paints no refusal. */
  let release = null;
  const s = await studio(HELD0, { api: {
    licenceSignIn: () => new Promise((res) => { release = () => res({ error: "cancelled", said: { frame: "x", vars: {}, why: "signin-cancelled" } }); }),
    licenceSignInStop: () => { if (release) release(); return Promise.resolve({ error: null, stopped: true }); } } });
  const press = s.press("lic-signin", { "data-v": "microsoft" });
  await tick();
  const waiting = s.main();
  await s.press("signin-stop");
  /* A Cancel that does not stop the sign-in leaves the press waiting: a second is long enough to say so. */
  await Promise.race([press, new Promise((res) => setTimeout(res, 1000))]);
  const back = s.main();
  const mainText = fs.readFileSync(path.join(ROOT, "shell", "main.js"), "utf8");
  const stopAt = mainText.indexOf('answer("studio:licence-signin-stop"');
  const calls = s.calls.filter((c) => /^licenceSignIn/.test(c));
  check(r.answer.reason === "signin-cancelled" && Date.now() - started < 2000 && after === "ECONNREFUSED" && flowAsked === 0
    && /data-act="signin-stop"/.test(waiting) && JSON.stringify(calls) === '["licenceSignIn:microsoft","licenceSignInStop"]'
    && /data-signin-door/.test(back) && !/data-signin-fact/.test(back) && /data-act="lic-signin" data-v="google"/.test(back) && !s.P.S.signing && !s.P.S.signFail
    && stopAt > 0 && /if \(signInLoop\) signInLoop\.close\(\);/.test(mainText.slice(stopAt, stopAt + 300)),
    "si13 Cancel ends a sign-in under way: the loopback closed, the flow ends at once as signin-cancelled with nothing asked, the door's Cancel asks the shell"
    + " to stop it and the cancel paints no refusal, the door back as it was, and the shell's stop closes the loopback: "
    + [r.answer.reason, after, JSON.stringify(calls), /data-signin-door/.test(back) ? "door" : "NO-DOOR"].join(" "));
});

/* ---- si14, the scopes (decision 15 item 6) ------------------------------------------------------------------------- */
{
  const ms = C.SIGN_IN_PROVIDERS.find((p) => p.id === "microsoft"), gg = C.SIGN_IN_PROVIDERS.find((p) => p.id === "google");
  const mq = new URL((await C.authorizeRequest(MS, 54321, open.public)).url).searchParams;
  const gq = new URL((await C.authorizeRequest(GG, 54321, open.public)).url).searchParams;
  /* The first sign-in's own request with the picture asked (signInFlow askPicture; tests/account-picture.mjs ap4). */
  const mqPic = new URL((await C.authorizeRequest(MS, 54321, open.public, undefined, "", true)).url).searchParams;
  const clientText = fs.readFileSync(path.join(ROOT, "src", "licence-client.mjs"), "utf8");
  /* MOVED FOR THE ACCOUNT'S PICTURE. Was: "the first sign-in asks Microsoft for openid profile email offline_access and Google for openid
     email profile with no consent page forced; a renewal asks Microsoft openid profile email offline_access and Google nothing". New: the
     first sign-in asks Microsoft for those and User.Read after them, for the account's picture (off the managed path, and not while a
     refusal of it is remembered); the provider's table, Google's scopes and every renewal are as before. */
  check(ms.scope === "openid profile email offline_access" && ms.refreshScope === "openid profile email offline_access" && C.GOOGLE_HD_NEEDS_EMAIL === undefined
    && gg.scope === "openid email profile" && gg.refreshScope === "" && mq.get("scope") === "openid profile email offline_access" && gq.get("scope") === "openid email profile"
    && mqPic.get("scope") === "openid profile email offline_access User.Read"
    && gq.get("prompt") === "select_account" && gq.get("access_type") === null && !/GOOGLE_HD_NEEDS_EMAIL/.test(clientText),
    "si14 the first sign-in asks Microsoft for openid profile email offline_access, with User.Read after them for the account's picture, and Google for openid email profile with no"
    + " consent page forced; a renewal asks Microsoft openid profile email offline_access and Google nothing: microsoft=" + JSON.stringify(ms.scope) + "/" + JSON.stringify(ms.refreshScope)
    + " first=" + JSON.stringify(mqPic.get("scope"))
    + " google=" + JSON.stringify(gg.scope) + " prompt=" + gq.get("prompt") + " access_type=" + gq.get("access_type"));
}

/* ---- si15 and si16, the check's proof as afterCheck answers it (decision 15 item 1) --------------------------------- */
const CODE1 = "7K3M9QX2RT8VW4ZA", CODE2 = "0123456789ABCDEF", CODE3 = "ZZZZ0000YYYY1111", CODE4 = "MNPQRSTV23456789";
const vaultIo = (extra) => Object.assign({ tokenAsk: wire.identityRequest, ask: wire.licenceRequest, seal: (t) => C.sealRefresh(vaultOn, t),
  unseal: (s) => vaultOn.open(Buffer.from(String(s), "base64")) }, extra || {});
const afterOf = async (a, st, extra) => {
  try { return await C.afterCheck(vaultIo(extra), MS, a, st, open, () => NOW); } catch (e) { return { answer: { ok: false, reason: "threw:" + e.message }, state: null }; }
};
{
  const seal = C.sealRefresh(vaultOn, RAW_REFRESH);
  const st = { by: "signin", provider: "microsoft", lead: open.public, checked: NOW - 1000, tried: NOW - 1000, refreshSealed: seal, signinCode: CODE1, signinOwner: true };
  const due = { ok: true, proof: "due", me: CODE1, owner: true, licence: { kind: "stand-in" } };
  asked.length = 0;
  standIn(MS, { rotated: "rt-rotated-due", renew: { ok: true, me: CODE1, owner: false, licence: { kind: "renewed" } } });
  const renewed = await afterOf(due, st);
  const renewedAsked = asked.map((x) => x.url.replace(/^https:\/\/[^/]+/, ""));
  /* A renewal that fails while the proof is only due changes nothing: the check's own answer is taken, the state as it was. */
  standIn(MS, { refuseRefresh: true });
  const refusedP = await afterOf(due, st);
  standIn(MS, { renew: { ok: false, reason: "token" } });
  const refusedS = await afterOf(due, st);
  /* No proof asked: nothing is sent, and who the answer names is kept. */
  asked.length = 0;
  const plain = await afterOf({ ok: true, me: CODE2, owner: false }, st);
  const plainAsked = asked.length;
  /* A Studio activated by a key is not a sign-in's: its answer is passed through and nothing is sent. */
  const byKey = await afterOf(due, { by: "key", lead: open.public });
  const byKeyAsked = asked.length;
  const same = (x) => !!x.state && JSON.stringify(x.state) === JSON.stringify(st);
  check(renewed.answer.ok === true && renewed.answer.licence && renewed.answer.licence.kind === "renewed" && renewedAsked.join(",") === MS.token.replace(/^https:\/\/[^/]+/, "") + ",/licence/v1/signin/renew"
    && !!renewed.state && vaultOn.open(Buffer.from(renewed.state.refreshSealed, "base64")) === "rt-rotated-due" && renewed.state.signinOwner === false && renewed.state.signinAsk === undefined
    && refusedP.answer === due && same(refusedP) && refusedS.answer === due && same(refusedS)
    && plain.answer.me === CODE2 && plainAsked === 0 && !!plain.state && plain.state.signinCode === CODE2 && plain.state.signinOwner === false && plain.state.refreshSealed === seal
    && byKey.answer === due && byKeyAsked === 0 && !!byKey.state && byKey.state.signinAsk === undefined,
    "si15 a check answering proof \"due\" renews quietly through signin/renew and its answer is taken, the rotated seal and who it names kept; a failed renewal,"
    + " the provider's or the service's, changes nothing and the check's own answer is taken; no proof asked sends nothing; a key's activation is passed through: "
    + [renewed.answer.ok, renewedAsked.join(","), refusedP.answer === due ? "check-taken" : "WRONG:" + refusedP.answer.reason, same(refusedP) ? "unchanged" : "CHANGED",
      refusedS.answer === due ? "check-taken" : "WRONG", same(refusedS) ? "unchanged" : "CHANGED", "plain-asked:" + plainAsked, "by-key-asked:" + byKeyAsked].join(" "));
}
{
  const seal = C.sealRefresh(vaultOn, RAW_REFRESH);
  const st = { by: "signin", provider: "microsoft", lead: open.public, checked: NOW - 1000, tried: NOW - 1000, refreshSealed: seal, signinCode: CODE1, signinOwner: true, signinAsk: true };
  const lapsed = { ok: false, reason: "signin" };
  standIn(MS, { renew: { ok: true, me: CODE1, owner: true, licence: { kind: "renewed" } } });
  const renewed = await afterOf(lapsed, st);
  /* Where the provider or the service will not renew, or no seal is kept, the seal is forgotten and the cover asks the lead. */
  const asksOf = (x) => !!x.state && x.answer.reason === "signin-ask" && x.state.signinAsk === true && x.state.refreshSealed === undefined
    && x.state.by === "signin" && x.state.provider === "microsoft" && x.state.signinCode === CODE1;
  standIn(MS, { refuseRefresh: true });
  const providerNo = await afterOf(lapsed, st);
  standIn(MS, { renew: { ok: false, reason: "signin" } });
  const serviceNo = await afterOf(lapsed, st);
  asked.length = 0;
  const noSeal = await afterOf(lapsed, Object.assign({}, st, { refreshSealed: undefined }));
  const noSealAsked = asked.length;
  /* A provider not reached is asked again at the next check: nothing is forgotten. */
  const unreached = await afterOf(lapsed, st, { tokenAsk: async () => { throw new Error("offline"); } });
  const mainText = fs.readFileSync(path.join(ROOT, "shell", "main.js"), "utf8");
  const stepAt = mainText.indexOf("async function licenceStep("), stepEnd = mainText.indexOf("\n}\n", stepAt);
  const step = stepAt < 0 ? "" : mainText.slice(stepAt, stepEnd);
  const callAt = step.indexOf("C.afterCheck("), refusedAt = step.indexOf("if (!a || a.ok !== true) {"), takeAt = step.indexOf("C.take(");
  check(renewed.answer.ok === true && !!renewed.state && renewed.state.signinAsk === undefined && asksOf(providerNo) && asksOf(serviceNo) && asksOf(noSeal) && noSealAsked === 0
    && unreached.answer.reason === "unreached" && !!unreached.state && unreached.state.refreshSealed === seal
    && callAt > 0 && refusedAt > callAt && takeAt > refusedAt && !/renameSync|unlinkSync|rmSync|licenceFile/.test(step) && mainText.indexOf("async function quietSignIn(") < 0,
    "si16 a check answering \"signin\" renews quietly and clears the ask; where the provider or the service will not, or no seal is kept (nothing sent), the seal"
    + " is forgotten and the cover asks the lead; a provider not reached forgets nothing; the shell's check runs afterCheck before taking anything and moves no"
    + " licence file: " + [renewed.answer.ok, providerNo.answer.reason, serviceNo.answer.reason, noSeal.answer.reason, "no-seal-asked:" + noSealAsked, unreached.answer.reason,
      "order:" + [callAt, refusedAt, takeAt].join("<")].join(" "));
}

/* ---- si17, the sign-in's code kept and shown in Account, in four groups, copied without the spaces (decision 15 (b)) ---- */
await leg("si17", async () => {
  let kept = null, malformed = null, refused = null;
  try {
    kept = C.keepWho({ by: "signin" }, { ok: true, me: CODE1, owner: true });
    malformed = C.keepWho(kept, { ok: true, me: "not-a-code", owner: "yes" });
    refused = C.keepWho(kept, { ok: false, reason: "signin", me: CODE2, owner: false });
  } catch { kept = null; }
  const mainText = fs.readFileSync(path.join(ROOT, "shell", "main.js"), "utf8");
  const actAt = mainText.indexOf("async function licenceAct("), actEnd = mainText.indexOf("\n}\n", actAt), act = mainText.slice(actAt, actEnd);
  const nowAt = mainText.indexOf("async function licenceNow()"), nowEnd = mainText.indexOf("\n}\n", nowAt), now = mainText.slice(nowAt, nowEnd);
  const en = await studio(SIGNED), acct = en.sx();
  const copyAct = typeof en.P.ACTS["lic-code-copy"];
  const pl = await studio(SIGNED, { lang: "pl" }), plText = plainText(pl.sx());
  const none = await studio(HELD0), noneAcct = none.sx();
  /* The Licence cover keeps the licence and the key and no longer draws the sign-in's code. */
  await en.P.ACTS.licence();
  const cover = en.home.node("#dlg").innerHTML;
  const row = (/<div class="sx-row"[^>]*data-signin-code>[\s\S]*?<\/div><\/div>/.exec(acct) || [""])[0];
  check(!!kept && kept.signinCode === CODE1 && kept.signinOwner === true && malformed.signinCode === CODE1 && malformed.signinOwner === true
    && refused.signinCode === CODE1 && refused.signinOwner === true
    && /Object\.assign\(next, C\.keepWho\(\{\}, a\)\);/.test(act) && /delete next\.signinCode;/.test(act) && !/signinCode:/.test(now)
    && !row && copyAct === "undefined" && !/7K3M ?9QX2|lic-code-copy|Your sign-in code/.test(acct)
    && plText.indexOf("Kod logowania") < 0 && plText.indexOf("7K3M 9QX2 RT8V W4ZA") < 0 && !/data-signin-code/.test(noneAcct) && !/data-signin-code/.test(cover),
    /* Moved for board 1017. Old: "Account shows the code in the mono face in four groups of four with a Copy that copies it without the spaces, in
       both languages"; new: the shell keeps the code to itself and hands the page none, and Account draws no code row and no Copy for it. */
    "si17 every answer's me and owner are kept (a malformed one or a refusal's is not), a sign-in keeps them and any other activation clears them;"
    + " the shell hands the page no code, and Account draws no code row and no Copy for one, in both languages (moved for board 1017); nothing is"
    + " drawn without a sign-in, and the Licence cover draws none: "
    + [kept ? kept.signinCode : "NO-keepWho", row ? "row" : "NO-ROW", "copied:" + JSON.stringify(en.calls.filter((c) => /^copy/.test(c))),
      /data-signin-code/.test(cover) ? "ON-COVER" : "off-cover"].join(" "));
});

/* ---- si18, the owner's lead seats, listed and freed, in Account (decision 15 (b)) ------------------------------------- */
await leg("si18", async () => {
  /* MOVED (board 1017, Studio sends no person's code): each seat by its pseudonym, a code the service sends beside it kept nowhere, a row with no pseudonym dropped.
     Was: each seat by its code, a malformed code dropped. One seat: the count is the licence's one {held, of}, and seat/free names no kind. */
  const L1 = "d1".repeat(32), L3 = "d3".repeat(32);
  const clientPart = async (CL) => {
    const sent = [];
    const answers = [{ status: 200, body: { ok: true, seats: [{ code: CODE1, person: L1, seen: "2026-11-11", proved: "2026-11-10", you: true }, { code: CODE2, person: "short", proved: "2026-11-01" },
      { person: L3, seen: "2026-11-09", proved: "2026-11-01", you: false }], counts: { held: 2, of: 3 } } },
      { status: 404, body: { ok: false, reason: "no-seat" } }, { status: 200, body: { ok: true, freed: true } }];
    const ask = async (route, bytes) => { sent.push({ route, body: JSON.parse(Buffer.from(bytes).toString("utf8")) }); const a = answers.shift(); return { status: a.status, bytes: Buffer.from(JSON.stringify(a.body)) }; };
    let listed = null, refusedList = null, freed = null;
    try {
      listed = await CL.seatList(ask, open, NOW);
      refusedList = await CL.seatList(ask, open, NOW + 1);
      freed = await CL.freeSeat(ask, open, L3, NOW + 2);
    } catch { listed = null; }
    const pub = crypto.createPublicKey({ key: Buffer.concat([Buffer.from("302a300506032b6570032100", "hex"), Buffer.from(open.public, "hex")]), format: "der", type: "spki" });
    const b0 = sent[0] ? sent[0].body : {}, b2 = sent[2] ? sent[2].body : {};
    /* MOVED (the seats' list a page at a time): the list is asked from its first page, `page` "" signed beside the lead; was no page. It is signed at the time given and the milliseconds since. */
    const listSigned = typeof Q.seatListBytes === "function" && !!b0.sig && b0.page === "" && b0.t >= NOW && b0.t < NOW + 60000 && crypto.verify(null, Buffer.from(Q.seatListBytes({ lead: open.public, t: b0.t, page: "" })), pub, Buffer.from(b0.sig, "hex"));
    const freeSigned = !!b2.sig && crypto.verify(null, Buffer.from(Q.seatFreeBytes({ person: L3, lead: open.public, t: NOW + 2 })), pub, Buffer.from(b2.sig, "hex"));
    return { listed, refusedList, freed, sent, b0, b2, listSigned, freeSigned,
      ok: !!listed && listed.ok === true && listed.seats.length === 2 && listed.seats[0].person === L1 && listed.seats[0].you === true && listed.seats[1].person === L3
        && JSON.stringify(listed.counts) === '{"held":2,"of":3}' && listed.seats.every((x) => !("code" in x)) && !JSON.stringify(listed).includes(CODE1)
        && refusedList.ok === false && refusedList.reason === "no-seat" && freed.ok === true
        && sent.map((x) => x.route).join(",") === "seat/list,seat/list,seat/free" && JSON.stringify(Object.keys(b0).sort()) === '["lead","page","sig","t"]' && listSigned
        && JSON.stringify(Object.keys(b2).sort()) === '["lead","person","sig","t"]' && b2.person === L3 && freeSigned };
  };
  const cp = await clientPart(C), { listed, sent, listSigned } = cp;
  /* The mutant of the one-seat client: seat/free sent with a kind again. */
  let freeMutant = "skipped";
  if (process.env.ETIUDA_PLANTS !== "off") {
    const t = plantedTree("free-client-kind", [[path.join("src", "licence-client.mjs"),
      'return call(ask, "seat/free", Object.assign({ person: String(person), lead, t, sig:',
      'return call(ask, "seat/free", Object.assign({ kind: "lead", person: String(person), lead, t, sig:']]);
    freeMutant = !t ? "anchor" : (await clientPart(await import(pathToFileURL(path.join(t, "src", "licence-client.mjs")).href + "?free-kind"))).ok === false ? "red" : "held";
  }
  /* Account: the owner sees each lead seat and frees one at once; the row then says it was freed, by the name written beside it,
     and the count drops; a refusal keeps the seat's Free and says what happened on its row; anyone else asks nothing. */
  /* Moved for board 1017: old "each seat by its code, freed by its code, the freed row by the name written beside the code"; new: each seat by the
     person's pseudonym, its name and address shown, freed by the pseudonym (sent as the pseudonym since the code routes go), the freed row by the name the service gave. */
  const S1 = "f1".repeat(32), S3 = "f3".repeat(32), S4 = "f4".repeat(32);
  const SEATS = [{ person: S1, name: "Marta Nowak", seen: "2026-11-11", proved: "2026-11-10", you: true },
    { person: S3, name: "Jan", address: "jan@example.com", seen: "2026-11-09", proved: "2026-11-01", you: false },
    { person: S4, seen: null, proved: null, you: false }];
  const ownerHeld = Object.assign({}, SIGNED, { signinCode: CODE1, signinOwner: true });
  const owner = await studio(ownerHeld, { api: {
    licenceSeats: () => Promise.resolve({ error: null, seats: SEATS, counts: { held: 2, of: 3 } }) } });
  /* MOVED (the designer's notes of 15 December): the seats and Release seat leave Account for Administration's everyone with a seat, where
     Release asks first in the tab's bubble (tests/account-admin-rows.mjs ar6). Account draws none of them, for the owner or anyone else. */
  const before = owner.sx();
  const calls = owner.calls.filter((c) => /^licenceSeat/.test(c));
  const other = await studio(Object.assign({}, ownerHeld, { signinOwner: false }), { api: { licenceSeats: () => Promise.resolve({ error: null, seats: SEATS }) } });
  const otherHtml = other.sx(), otherCalls = other.calls.filter((c) => /^licenceSeats/.test(c));
  const seatless = (h) => !/data-lead-seats|data-act="lic-seat-free"/.test(h) && plainText(h).indexOf("Release seat") < 0 && plainText(h).indexOf("jan@example.com") < 0;
  const pagePart = JSON.stringify(calls) === JSON.stringify(["licenceSeats"]) && seatless(before) && !codeIn(before) && !owner.P.ACTS["lic-seat-free"]
    && otherCalls.length === 0 && seatless(otherHtml);
  const mainText = fs.readFileSync(path.join(ROOT, "shell", "main.js"), "utf8");
  const preload = fs.readFileSync(path.join(ROOT, "shell", "preload.js"), "utf8");
  const seatsAt = mainText.indexOf("async function leadSeatsNow()"), seatsBody = mainText.slice(seatsAt, mainText.indexOf("\n}\n", seatsAt));
  check(cp.ok && (freeMutant === "red" || freeMutant === "skipped")
    && pagePart
    && /answer\("studio:licence-seats"/.test(mainText)
    /* The owner, or an administrator of a licence (administersView), the administrator's card's included, and nobody else, before any key is opened. */
    && /if \(!\(st\.by === "admin" && admin\) && \(st\.by !== "signin" \|\| \(st\.signinOwner !== true && !admin\)\)\) return \{ seats: \[\] \};/.test(seatsBody) && seatsBody.indexOf("signinOwner") < seatsBody.indexOf("leadOpen(")
    && /licenceSeats: \(\) => ipcRenderer\.invoke\("studio:licence-seats"\)/.test(preload),
    "si18 the owner's seats are listed from seat/list (signed over seatListBytes, the licence's one count kept) and one freed by seat/free with no kind (one seat; mutant free-client-kind)"
    + " (MOVED, Studio sends no person's code: each by its pseudonym, a row without one dropped and no code kept, and freed by the pseudonym);"
    + " Account shows no seat and no Release seat (MOVED, the designer's notes of 15 December: Administration's, tests/account-admin-rows.mjs ar6);"
    + " anyone else asks nothing: " + [listed ? listed.seats.map((x) => x.person).join("+") : "NO-seatList", sent.map((s) => s.route).join(","), listSigned ? "list-signed" : "LIST-UNSIGNED",
      "calls:" + JSON.stringify(calls), "other-calls:" + otherCalls.length, pagePart ? "page" : "PAGE-FAILS", "client:" + cp.ok, "mutant:" + freeMutant].join(" "));
});

/* ---- si19, a sign-in held while a newer Studio's data stand ---------------------------------------------- */
{
  const { loadPage } = await import("./page-stand-in.mjs");
  const source = fs.readFileSync(path.join(ROOT, "ui", "app.js"), "utf8");
  const home = loadPage({ api: { signing: () => Promise.resolve({ error: null, signing: { keyId: "", problem: null } }) }, uiLang: "en", source });
  const P = home.page;
  P.S.host = { version: "0.1.0", tour: { offered: true }, langs: [], signing: { keyId: "", problem: null }, savedNewer: { version: "9.9.9" } };
  const held = P.__get("newerHeld");
  const mainText = fs.readFileSync(path.join(ROOT, "shell", "main.js"), "utf8");
  const shellSet = mainText.slice(mainText.indexOf("const HELD_BY_NEWER = new Set("), mainText.indexOf("]);", mainText.indexOf("const HELD_BY_NEWER = new Set(")));
  /* key-make left ui/app.js when the key went out of sight; team-new is the held identity act tested alongside lic-signin. */
  check(held("lic-signin") === true && held("team-new") === true && held("lic-check") === false && shellSet.indexOf('"studio:licence-signin"') > 0
    && held("acct-signout") === true && shellSet.indexOf('"studio:licence-signout"') > 0,
    "si19 while a newer Studio's saved data stand, the page holds a sign-in press and a sign-out as it holds a new team, and the shell holds their"
    + " channels: page "
    + held("lic-signin") + ", shell " + (shellSet.indexOf('"studio:licence-signin"') > 0));
}

/* ---- si20, the audience read as the service reads it ---------------------------------------------------- */
{
  const pending = { nonce: "n-0123456789abcdef0123456789abcdef0123456789a" };
  const base = { iss: "https://login.microsoftonline.com/" + TID + "/v2.0", tid: TID, sub: "s", exp: Math.floor(NOW / 1000) + 3600, nonce: pending.nonce };
  const res = (aud) => ({ status: 200, bytes: Buffer.from(JSON.stringify({ id_token: jwt(Object.assign({}, base, { aud })), refresh_token: "r" })) });
  const read = (aud) => { const r = C.tokensOf(res(aud), MS, pending, NOW); return r.ok ? "ok" : r.reason; };
  const cases = { string: read(MS.clientId), one: read([MS.clientId]), two: read([MS.clientId, "other"]), twoAfter: read(["other", MS.clientId]), other: read(["other"]), empty: read([]) };
  check(cases.string === "ok" && cases.one === "ok" && cases.two === "signin-token" && cases.twoAfter === "signin-token" && cases.other === "signin-token" && cases.empty === "signin-token",
    "si20 an ID token's audience is the client id, or a list of exactly that one, as the service reads it: " + Object.entries(cases).map(([k, v]) => k + "=" + v).join(" "));
}

/* ---- si21, the seat list says what a Free does and why the count can stand one over (stage H2 (b) and (c)) ------------ */
await leg("si21", async () => {
  const { loadPage } = await import("./page-stand-in.mjs");
  const source = fs.readFileSync(path.join(ROOT, "ui", "app.js"), "utf8");
  const FREES = "Releasing a seat is immediate and asks nothing more. That Studio is signed out at its next check; its catalogs and teams stay where they are, and the seat is available to another account.";
  // MOVED (wording): const OVER = "The licence's owner always keeps a lead seat, even when every seat bought is taken, so this list can show one more than were bought.";
  // MOVED (one seat): const OVER = "The licence's owner always keeps a team leader seat, even when every seat bought is taken, so this list can show one more than were bought.";
  const OVER = "More seats are in use than the licence holds. At their next check, the people beyond it lose their seats; those the owner chose on the Team page keep theirs.";
  const CODE_TITLE = "Named in an order paid by invoice, so the licence it pays for comes to this sign-in.";
  const REFUSAL = "That seat is no longer on this licence, or this Studio does not own the licence, so nothing was changed.";
  const proved = [{ person: "f1".repeat(32), seen: "2026-11-11", proved: "2026-11-10", you: true }, { person: "f3".repeat(32), seen: "2026-11-09", proved: "2026-11-01", you: false }];
  const allFreed = [{ person: "f3".repeat(32), seen: null, proved: null, you: false }];
  const ownerHeld = Object.assign({}, SIGNED, { signinCode: CODE1, signinOwner: true });
  const cover = async (seats, counts, lang) => {
    const s = await studio(ownerHeld, { lang: lang || "en", api: { licenceSeats: () => Promise.resolve({ error: null, seats, counts }) } });
    return s.sx();
  };
  const unesc = (h) => String(h).replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&");
  const saidOf = (h, mark) => { const m = new RegExp("<p class=\"si-under\" " + mark + ">([^<]*)</p>").exec(h); return m ? unesc(m[1]) : null; };
  const titles = (h) => Array.from(h.matchAll(/data-act="lic-seat-free"[^>]*title="([^"]*)"/g), (m) => unesc(m[1]));
  /* One seat: the licence's one count {held, of}. */
  const within = await cover(proved, { held: 2, of: 3 });
  const over = await cover(proved, { held: 4, of: 3 });
  const none = await cover(allFreed, { held: 0, of: 3 });
  const pl = await cover(proved, { held: 4, of: 3 }, "pl");

  const mainText = fs.readFileSync(path.join(ROOT, "shell", "main.js"), "utf8"), langText = fs.readFileSync(path.join(ROOT, "ui", "lang.js"), "utf8");
  const plFrees = "Zwolnienie miejsca działa od razu i o nic więcej nie pyta. Tamto Studio zostanie wylogowane przy najbliższym sprawdzeniu; jego katalogi i zespoły zostają na miejscu, a miejsce jest wolne dla innego konta.";
  // MOVED (wording): const plOver = "Osoba, do której należy licencja, zawsze zachowuje miejsce lidera, nawet gdy wszystkie kupione miejsca są zajęte, więc ta lista może pokazywać o jedno więcej, niż kupiono.";
  // MOVED (one seat): the owner keeps a team leader seat
  const plOver = "W użyciu jest więcej miejsc, niż obejmuje licencja. Przy najbliższym sprawdzeniu osoby ponad tę liczbę tracą miejsca; swoje zachowują osoby wybrane przez właściciela na stronie Zespół.";
  /* MOVED (the designer's notes of 15 December): the seat list leaves Account. What a release does is said in Release seat's own bubble, and the
     seats over the count under Administration's seats' bar (tests/account-admin-rows.mjs ar3, ar6); Account says neither, in either language. */
  void titles; void none; void plFrees;
  const parts = {
    notOnAccount: [within, over, pl].every((h) => saidOf(h, "data-seat-free-said") === null && saidOf(h, "data-seat-over") === null)
      && [FREES, OVER, plOver].every((w) => unesc(within + over + pl).indexOf(w) < 0),
    codeGone: !/data-signin-code/.test(within) && unesc(within).indexOf(CODE_TITLE) < 0,
    refusal: mainText.indexOf("\"lead-seat-none\": \"" + REFUSAL + "\"") >= 0 && langText.indexOf("\"" + REFUSAL + "\":") >= 0,
  };
  check(Object.values(parts).every(Boolean),
    "si21 (MOVED, the designer's notes of 15 December) Account says neither what a release does nor the seats over the count, both Administration's now;"
    + " no code row nor its title (moved for board 1017); the refusal said in the shell's words: "
    + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" "));
});

/* The Team screen's fixtures, for si22 and si31 to si39. */
const TEAM_DIR = "C:\\studio\\harbour", TEAM_ID = "t-4e0f7a91c2d3b5e6";
const ADA = "7K3MQ9TV2XRBHN4W", DORA = "D9FA4KXM7RWC3TPB", KIT = "PQRS2345TVWX6789";
const PERSON_ADA = "a1".repeat(32), PERSON_KIT = "c3".repeat(32);
/* What a provider would have known, handed to the page beside each row as a careless shell might: none of it may be drawn. */
const LEAKED = { name: "Ada Lovelace", email: "ada.lovelace@kappa-tools.example", upn: "ada@kappa-tools.example" };
const teamFacts = (o) => Object.assign({ error: null, folder: "C:\\share\\north-quay", mark: null, signing: "k1", file: "ours", reason: "", inside: false,
  keyHeld: true, canKeep: true, restorable: null, requests: [], invites: [], autoAdmit: false, keyOpens: true,
  team: { id: TEAM_ID, epoch: 1, sealed: true, lists: true, exportsSealed: false, relay: true, roster: [
    { id: "k-e5c80a17b2e4d856", name: "Ewa", own: "", key: "e5c80a17b2e4d856", admitted: true, kind: "desk", door: "invitation" },
    { id: "k-7d0355e1c95b7f13", name: "Anna (evenings)", own: "Anna K.", key: "7d0355e1c95b7f13", admitted: true, kind: "desk", door: "auto" }] } }, o || {});
/* Moved for board 1017: the shell hands the page each person by pseudonym, never a code, with the name and address the service keeps once they
   are added; the token's own fields (LEAKED's address and principal name) are never among them. */
const PERSON_DORA = "b2".repeat(32);
const PEOPLE = [{ person: PERSON_ADA, signedIn: "2026-11-11", name: "Ada", address: "ada@example.com", email: LEAKED.email, upn: LEAKED.upn },
  { person: PERSON_DORA, signedIn: "2026-11-09", added: false }];
/** The Team screen of a catalog on a team, over `held` (what studio:licence answers), read on the way in as the section is. */
async function teamOn(held, o = {}) {
  const api = Object.assign({ desks: () => Promise.resolve(JSON.parse(JSON.stringify(o.facts || teamFacts()))),
    peopleList: () => Promise.resolve({ error: null, people: JSON.parse(JSON.stringify(o.people || PEOPLE)) }),
    seatNames: () => Promise.resolve({ error: null, names: o.names || {} }),
    stats: () => Promise.resolve({ error: null, folder: null, head: [], rows: [], refused: [] }),
    proposals: () => Promise.resolve({ error: null, proposals: [] }),
    projects: () => Promise.resolve({ error: null, root: "C:\\studio", projects: [] }) }, o.api || {});
  const s = await studio(held, { lang: o.lang, source: o.source, host: Object.assign({ signinDoor: true }, o.host || {}), api });
  Object.assign(s.P.S, { open: { dir: TEAM_DIR, draft: { langs: [{ code: "en", name: "English" }], cards: [] }, editions: o.editions || [],
    project: { rev: 0 }, counts: { cards: 0, intents: 0, cats: 0 }, lint: { errors: 0, warnings: 0 } }, screen: "projects", home: "team", teamDir: TEAM_DIR, q: "" });
  await s.P.desksLoad();
  return s;
}
const UNSIGNED = Object.assign({}, HELD0), RELAY_AT = "C:\\studio-data\\relay\\" + "0f".repeat(16);

/* ---- si22, with no client ids configured no sign-in control is drawn (the condition 5, decision 18) ------- */
await leg("si22", async () => {
  const { loadPage } = await import("./page-stand-in.mjs");
  const source = fs.readFileSync(path.join(ROOT, "ui", "app.js"), "utf8");
  const mainText = fs.readFileSync(path.join(ROOT, "shell", "main.js"), "utf8");
  /* No client id configured: every provider without one, so nothing is offered, and the shell's cover, started on a copy of the tree
     with no client id (as shipped), hands the page that empty list. */
  const offered = C.signInProviders(C.SIGN_IN_PROVIDERS.map((p) => Object.assign({}, p, { clientId: "" }))).map((p) => p.id);
  const bareTree = treeWithIds("tree-bare-si22", "", "");
  /* The cover and the host take what is offered from one place, signInOffer, whose configured answer is the providers with a client id. */
  const shellOffers = /return \{ signIn: C\.signInProviders\(\)\.map\(\(p\) => p\.id\) \};/.test(mainText)
    && (mainText.match(/^ {2,4}\.\.\.\(await signInOffer\(\)\),$/gm) || []).length === 2;
  /* The cover for a lead never activated and for one activated by key before sign-in, each with what the shell then says: no
     sign-in control of any kind is drawn, no way in and no form, and what is held is still said. */
  const NONE = { licence: { status: "none", trial: null, unusable: null }, grant: null, by: null, checked: null, keyChanged: false, hasKey: true,
    signing: { keyId: "", problem: null }, signIn: offered, provider: null, signinAsk: false, signinCode: null, signinOwner: false };
  const KEYED = Object.assign({}, NONE, { licence: { status: "active", org: "Kappa Tools", seats: 2, trial: null, unusable: null }, by: "key", checked: "2026-11-11",
    signinMoved: true });
  const calls = [];
  const cover = async (held) => {
    const api = { signing: () => Promise.resolve({ error: null, signing: { keyId: "", problem: null } }),
      licence: () => Promise.resolve(Object.assign({ error: null }, JSON.parse(JSON.stringify(held)))),
      licenceSeats: () => { calls.push("seats"); return Promise.resolve({ error: null, seats: [] }); } };
    const home = loadPage({ api, uiLang: "en", source });
    home.page.S.host = { version: "0.1.0", tour: { offered: true }, langs: [], signing: { keyId: "", problem: null } };
    home.page.paint();
    await home.page.ACTS.licence();
    return home.node("#dlg").innerHTML;
  };
  const fresh = await cover(NONE), keyed = await cover(KEYED);
  const SIGN_IN_MARKS = /data-signin|data-act="lic-signin"|data-signin-code|data-lead-seats|data-signin-ask|data-act="lic-seat-free"|data-act="lic-code-copy"/;
  /* A Studio activated by key before sign-in: its check's body is the check's, and an answered check passes through, no provider asked. */
  const sent = [];
  const ask = async (route, bytes) => { sent.push({ route, body: JSON.parse(Buffer.from(bytes).toString("utf8")) }); return { status: 200, bytes: Buffer.from(JSON.stringify({ ok: true, licence: null, grant: null })) }; };
  await C.quietCheck(ask, open, NOW + 1);
  const b1 = sent[0] ? sent[0].body : {};
  const after = await C.afterCheck({ tokenAsk: () => { throw new Error("no provider is asked for a key"); } }, null, { ok: true, licence: null, grant: null },
    { by: "key", lead: open.public }, open, () => NOW);
  const noWayIn = (h) => !/data-lic-signin|data-act="door-open"|<input|class="btn solid"/.test(h);
  const parts = {
    noneOffered: offered.length === 0 && shellOffers && bareTree.planted,
    freshNone: !SIGN_IN_MARKS.test(fresh) && noWayIn(fresh),
    keyedNone: !SIGN_IN_MARKS.test(keyed) && noWayIn(keyed) && keyed.indexOf("Kappa Tools") >= 0,
    noSeatsAsked: calls.indexOf("seats") < 0,
    checkBody: sent.map((s) => s.route).join(",") === "check" && JSON.stringify(Object.keys(b1).sort()) === '["lead","sig","t"]',
    keyCheckUntouched: !!after && after.answer && after.answer.ok === true && JSON.stringify(after.state) === JSON.stringify({ by: "key", lead: open.public }),
  };
  /* And none of the person's own sign-in either (A5): with nothing offered, no door in place of Overview, no Account section in
     Settings, no line at the rail's foot, no band button, no Sign in beside a paused act, and nothing asked of the licence at the
     start; the shell's host hands the page the shipped, empty list. */
  const bare = await studio(NONE, { host: { signIn: offered } });
  const bareHome = bare.main(), bareRail = bare.rail();
  bare.P.S.err = { frame: "The trial ended on {DATE}. Publishing, statistics and proposals are paused until a licence is bought; editing, checks and export stay open. Signing in then brings the licence here.",
    vars: { DATE: "2026-11-01" }, why: "paused" };
  const bareSx = bare.sx();
  const btnAcct = bare.home.node("#btnAcct");
  let hostSaid = null;
  const sh = await shellOn({ root: bareTree.tree });
  try { const h = await sh.ask("studio:host"); hostSaid = h ? JSON.stringify(h.signIn) : null; } finally { sh.done(); }
  /* Nor on the Team screen, Statistics or Proposals: no list of people, no Admit by sign-in code, no paid act's sentence, the first
     publish's line and Publish as today and the statistics read, for a fresh Studio and for one whose record still says signin. */
  const teamScreens = [];
  for (const held of [NONE, Object.assign({}, NONE, { by: "signin", provider: "microsoft", signinCode: SIGNED_CODE })]) {
    const tm = await teamOn(held, { host: { signIn: offered } });
    const team = tm.main();
    tm.P.S.section = "stats"; await tm.get("statsLoad")();
    const stats = tm.main();
    tm.P.S.section = "proposals"; tm.get("paintProposals")();
    teamScreens.push({ team, stats, props: tm.main(), calls: tm.calls });
  }
  Object.assign(parts, {
    /* MOVED 2026-12-02 (the Team page does nothing to a catalog, 2026-12-01 21:10): was "and the first publish's line with Publish as today"
       (/data-first-publish[^>]*>[^<]*<button class="btn solid" data-act="publish">/); Publish is the catalog's own act, in the Library and the catalog. */
    noTeamSignIn: teamScreens.every((x) => !/data-people|data-person-code-row|data-act="person-admit|data-signin-paid|data-act="door-open"/.test(x.team + x.stats + x.props)
      && /data-team-page/.test(x.team) && !/data-first-publish/.test(x.team)
      && x.calls.filter((c) => /^stats/.test(c)).length === 1 && !x.calls.some((c) => /^peopleList|^personAdmit/.test(c))),
    noDoor: !/data-signin-door/.test(bareHome) && !/data-signin-foot/.test(bareRail),
    noAccount: !/data-v="account"/.test(bareSx) && !/data-signin-account|data-act="acct-signout"|Use another account/.test(bareSx),
    noBeside: /data-err/.test(bareSx) && !/data-act="door-open"/.test(bareSx),
    noBand: btnAcct.hidden === true || btnAcct.hidden === undefined || btnAcct.getAttribute("hidden") !== null,
    nothingAskedAtStart: bare.calls.indexOf("licence") < 0,
    hostEmpty: hostSaid === "[]" && shellOffers,
  });
  check(Object.values(parts).every(Boolean),
    "si22 with no client ids configured Studio shows no sign-in control at all (no provider button, code, seats, Free or renewal line, for a fresh Studio or one"
    + " activated by key; no door, Account section, rail line, band button or Sign in beside a pause, no list of people, Admit by sign-in code or paid act's"
    + " sentence on the Team screen, Statistics or Proposals, and nothing asked at the start), its Licence cover no way in and no form, and"
    + " a Studio activated by key before sign-in checks with the check's body and is renewed by nothing: "
    + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" ") + " offered=" + JSON.stringify(offered));
});

/* ---- si23, the door: drawn only with a provider configured, whenever Studio does not work, with no Not now (S-3) ------------- */
await leg("si23", async () => {
  const fresh = await studio(HELD0);
  const door = fresh.main(), doorRail = fresh.rail();
  const closedHost = await studio(HELD0, { host: { signinDoor: true } });
  const signed = await studio(SIGNED);
  const none = await studio(Object.assign({}, HELD0, { signIn: [] }));
  /* The shell still keeps its signinDoor store/channel intact for callers that read it. */
  const sh = await shellOn();
  let first = null, said = null, after = null, store = {};
  try {
    first = (await sh.ask("studio:host")).signinDoor;
    said = await sh.ask("studio:signin-door");
    after = (await sh.ask("studio:host")).signinDoor;
    store = JSON.parse(fs.readFileSync(sh.file("studio.json"), "utf8"));
  } finally { sh.done(); }
  const parts = {
    shown: /data-signin-door/.test(door) && !/data-signin-foot/.test(doorRail),
    noNotNow: !/data-act="door-later"/.test(door) && !fresh.P.ACTS["door-later"],
    alwaysStands: /data-signin-door/.test(closedHost.main()) && !/data-signin-foot/.test(closedHost.rail()),
    signedNoDoor: !/data-signin-door/.test(signed.main()) && !/data-signin-foot/.test(signed.rail()),
    noneNoDoor: !/data-signin-door/.test(none.main()) && !/data-signin-foot/.test(none.rail()),
    shellKeeps: first === false && said && said.closed === true && after === true && store.signinDoor === "closed",
  };
  check(Object.values(parts).every(Boolean),
    "si23 the door stands in place of Overview whenever a provider is configured and Studio does not work, with no Not now and ignoring host.signinDoor; signed in or no provider, none: "
    + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" "));
});

/* ---- si24, no paidWaits or Not now evaluation wording on the door or screens (S-3) ------------------------------------------ */
await leg("si24", async () => {
  const mainText = fs.readFileSync(path.join(ROOT, "shell", "main.js"), "utf8");
  const pauseAt = mainText.indexOf("async function notPaused()"), pause = mainText.slice(pauseAt, mainText.indexOf("\n}\n", pauseAt));
  const PAUSED = { frame: "The trial ended on {DATE}. Publishing, statistics and proposals are paused until a licence is bought; editing, checks and export stay open. Signing in then brings the licence here.",
    vars: { DATE: "2026-11-01" }, why: "paused" };
  const hand = await studio(HAND, { host: { signinDoor: true } });
  hand.P.S.err = PAUSED;
  const beside = hand.sx();
  hand.P.S.err = Object.assign({}, PAUSED, { why: undefined });
  const otherErr = hand.sx();
  const later = await studio(HELD0, { host: { signinDoor: true } });
  const signed = await studio(SIGNED);
  signed.P.S.err = PAUSED;
  const signedSx = signed.sx();
  later.P.S.err = PAUSED;
  later.P.S.screen = "projects";
  await later.press("door-open");
  const doorText = plainText((await studio(HELD0)).main());
  const parts = {
    pauseMarked: pauseAt > 0 && /paused\.said\.why = "paused";/.test(pause) && !/signin|readServiceState|signinDoor/.test(pause),
    nothingNewGated: (mainText.match(/signinDoor/g) || []).length === 4,
    besideThePause: /data-err>[^<]*paused[^<]*<button class="btn sm" data-act="door-open">Sign in<\/button>/.test(beside),
    onlyThePause: !/data-act="door-open"/.test(otherErr) && !/data-act="door-open"/.test(signedSx),
    opensTheDoor: /data-signin-door/.test(later.main()) && !later.P.S.err && !later.P.S.cover,
    /* The door's heading since the sign-in screens' redesign (was: "Etiuda Studio starts with a sign-in."). */
    noEvalLine: doorText.indexOf("Without signing in you can look round") < 0 && doorText.indexOf("Sign in to Etiuda Studio") >= 0,
  };
  check(Object.values(parts).every(Boolean),
    "si24 the door carries S1 wording with no evaluation look-around sentence, and signInBeside stays beside a paused error: "
    + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" "));
});

/* ---- si25, Settings' Account: signed in, not signed in, the service not reached ------------------------------------------ */
await leg("si25", async () => {
  const unsigned = (await studio(HAND, { host: { signinDoor: true } })).sx();
  const signedS = await studio(SIGNED), signed = signedS.sx();
  const offline = (await studio(Object.assign({}, SIGNED, { unanswered: true }))).sx();
  const checking = await studio(SIGNED, { api: { licenceCheck: () => Promise.resolve({ error: "x", said: { frame: "The licence service could not be reached, so nothing was changed. Try again later.", vars: {}, why: "unreached" } }) } });
  await checking.press("acct-check");
  const checked = checking.sx();
  const nav = (/<nav class="sx-nav"[\s\S]*?<\/nav>/.exec(signed) || [""])[0];
  const firstSec = (/data-act="sx-sec" data-v="([a-z]+)"/.exec(nav) || [])[1];
  const t = { unsigned: plainText(unsigned), signed: plainText(signed), offline: plainText(offline), checked: plainText(checked) };
  /* "Use another account" and "Sign out" exist nowhere but Account: not on the door in any state, the rail, the band's panel or the Licence cover. */
  const elsewhere = [];
  const fails = [["unreached", "x"], ["signin-full", "x"], ["signin-refused", "x"], ["signin-token", "x"]];
  for (const [why] of fails) {
    const d = await studio(HELD0, { api: { licenceSignIn: () => Promise.resolve({ error: "x", said: { frame: "The sign-in did not finish, so nothing was changed.", vars: {}, why } }) } });
    await d.press("lic-signin", { "data-v": "microsoft" });
    elsewhere.push(d.main(), d.rail());
  }
  signedS.P.S.screen = "projects"; signedS.P.paint();
  const pop = signedS.get("acctPopHtml") ? signedS.get("acctPopHtml")() : "";
  await signedS.P.ACTS.licence();
  elsewhere.push(signedS.rail(), pop, signedS.home.node("#dlg").innerHTML);
  const parts = {
    first: firstSec === "account",
    unsigned: t.unsigned.indexOf("Not signed in") >= 0 && /class="si-provs row"/.test(unsigned) && /data-v="microsoft"/.test(unsigned) && /data-v="google"/.test(unsigned)
      && t.unsigned.indexOf("Microsoft: a work, school or personal account.") >= 0 && !/data-signin-code|data-row="seat"|data-row="checked"|data-act="acct-signout"/.test(unsigned),
    signed: t.signed.indexOf("Signed in with Microsoft") >= 0 && !/data-other/.test(signed) && /data-act="acct-signout">Sign out</.test(signed)
      // MOVED (wording): && !/data-signin-code/.test(signed) && !codeIn(signed) && t.signed.indexOf("Etiuda Studio, lead seat") >= 0 && /data-act="acct-check"/.test(signed)
      /* MOVED (Account's acts): the last check is shown with no Check now (was: `/data-act="acct-check"/.test(signed)`); Studio checks as it opens. */
      && !/data-signin-code/.test(signed) && !codeIn(signed) && t.signed.indexOf("Seat on a licence this account does not own") >= 0
      && /data-row="checked"/.test(signed) && !/data-act="acct-check"/.test(signed)
      && t.signed.indexOf("service not reached") < 0,
    offline: t.offline.indexOf("Signed in with Microsoft · service not reached just now") >= 0 && /si-av off/.test(offline)
      && t.offline.indexOf("The sign-in service cannot be reached just now. Studio keeps working with the catalogs it has.") >= 0
      && !/si-dot|data-signin-fact/.test(offline),
    checkNowUnreached: t.checked.indexOf("service not reached just now") >= 0 && !/si-dot|data-signin-fact/.test(checked) && !checking.P.S.cover,
    nowhereElse: elsewhere.every((h) => !/Use another account|acct-signout|Sign out/.test(h)),
  };
  check(Object.values(parts).every(Boolean),
    "si25 Account is first in Settings: not signed in, the providers' buttons side by side; signed in, who with, Sign out and no other account's button,"
    + " the seat and the last check with no Check now, and no code (moved for board 1017; old: \"the code\"); the service not reached, said calmly with no amber; and its two acts exist nowhere else: "
    + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" "));
});

/* ---- si26, Sign out: what it forgets and what it keeps -------------------------------------------------------------------- */
await leg("si26", async () => {
  const sh = await shellOn();
  const STATE = { by: "signin", provider: "microsoft", refreshSealed: "c2VhbGVk", signinCode: CODE1, signinOwner: true, signinOrg: TID, signinAsk: true,
    signinSeed: "7a".repeat(32), lead: open.public, checked: NOW, tried: NOW };
  const KEEP = { "etiuda-studio-license.js": "licence bytes as the service signed them\n", "relay-grant.json": "{\"grant\":1}\n",
    "desk-seats.json": "{\"team\":{}}\n", "lead-seat-names.json": "{\"" + CODE3 + "\":\"Jan\"}\n" };
  let answer = null, left = {}, kept = {}, keyBefore = "", keyAfter = "";
  asked.length = 0;
  try {
    fs.writeFileSync(sh.file("licence-service.json"), JSON.stringify(STATE));
    for (const [n, v] of Object.entries(KEEP)) fs.writeFileSync(sh.file(n), v);
    answer = await sh.ask("studio:licence-signout");
    left = JSON.parse(fs.readFileSync(sh.file("licence-service.json"), "utf8"));
    for (const n of Object.keys(KEEP)) kept[n] = fs.existsSync(sh.file(n)) ? fs.readFileSync(sh.file(n), "utf8") : null;
  } finally { sh.done(); }
  const mainText = fs.readFileSync(path.join(ROOT, "shell", "main.js"), "utf8");
  /* MOVED (B1b): the sign-out's body is signOutHere now; both are read. */
  const outAt = mainText.indexOf('answer("studio:licence-signout"'), nowAt = mainText.indexOf("async function signOutHere(");
  const out = mainText.slice(outAt, mainText.indexOf("\n}));", outAt)) + (nowAt > 0 ? mainText.slice(nowAt, mainText.indexOf("\n}\n", nowAt)) : "");
  /* The page: Sign out asks the shell once, and Studio is then not signed in, its rail's foot back and the band's button gone. */
  const s = await studio(SIGNED, { api: { licenceSignOut: () => Promise.resolve(Object.assign({ error: null }, HELD0)) } });
  /* MOVED (B1b): was "Sign out opens its bubble (the product designer's sheet 3), whose Sign out is the press that asks the shell", the
     presses acct-signout then so-out. Moved again (one Sign out): the press asks the shell at once, with no bubble. Here the shell keeps
     what is listed, since no store of the person's holds any of it (a sign-out clears only what the account holds: lead-store le12). */
  /* MOVED (a signed-out Studio shows its door alone): was Account reading "Not signed in"; the press in Settings lands on the door. */
  s.sx(); s.P.paint();
  const fromSettings = s.P.S.screen === "settings" && !/data-signin-door/.test(s.main());
  await s.press("acct-signout");
  const home = s.main();
  const parts = {
    forgets: ["by", "provider", "refreshSealed", "signinCode", "signinOwner", "signinOrg", "signinAsk", "signinSeed"].every((k) => !(k in left)),
    keepsState: left.lead === open.public && left.checked === NOW && left.tried === NOW,
    keepsFiles: Object.entries(KEEP).every(([n, v]) => kept[n] === v),
    /* Moved for board 1017: old "the answer's signinCode null"; new: the answer carries no signinCode at all. */
    answers: !!answer && !answer.error && answer.by === null && answer.provider === null && !("signinCode" in answer),
    sendsNothing: asked.length === 0 && outAt > 0 && !/unlink|rmSync|rename|trashItem|licenceFile|wire\./.test(out),
    page: s.calls.filter((c) => c === "licenceSignOut").length === 1 && fromSettings && s.P.S.screen === "projects" && /data-signin-door/.test(home)
      && s.home.node("#btnAcct").hidden === true,
  };
  check(Object.values(parts).every(Boolean),
    "si26 Sign out forgets how this Studio signed in, the provider, the sealed refresh token, the code, the ownership, the organisation and any ask to sign"
    + " in again, and keeps the licence file, the relay grant, desk-seats.json, the names beside lead seats and the key's state; it sends nothing, and the"
    + " page then shows Studio not signed in: " + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" ") + " left=" + Object.keys(left).join(","));
});

/* ---- si27, a provider's button in Account starts a sign-in ---------------------------------------------------------------- */
/* MOVED (Account's acts): Account's "Use another account" is gone, Sign out its one act; the press is read from Account's providers'
   buttons, drawn while the sign-in asks for the person again. */
await leg("si27", async () => {
  let release = null;
  const s = await studio(Object.assign({}, SIGNED, { signinAsk: true }), { api: { licenceSignIn: () => new Promise((r) => { release = () => r(Object.assign({ error: null }, SIGNED, { signinCode: CODE2 })); }),
    licenceSignInAgain: () => Promise.resolve({ error: null, opened: true }) } });
  const before = s.sx();
  const other = /data-act="lic-signin" data-v="(microsoft)"/.exec(before);
  const pressed = s.press("lic-signin", { "data-v": other ? other[1] : "" });
  await tick();
  const waiting = s.sx();
  await s.press("signin-again");
  if (release) release();
  await pressed;
  const after = plainText(s.sx());
  const mainText = fs.readFileSync(path.join(ROOT, "shell", "main.js"), "utf8");
  const againAt = mainText.indexOf('answer("studio:licence-signin-again"'), again = mainText.slice(againAt, mainText.indexOf("\n}));", againAt));
  const openAt = mainText.indexOf("async function openSignInPage(url)"), opener = mainText.slice(openAt, mainText.indexOf("\n}\n", openAt));
  const parts = {
    starts: !!other && other[1] === "microsoft" && s.calls.filter((c) => /^licenceSignIn:/.test(c)).join() === "licenceSignIn:microsoft",
    waits: plainText(waiting).indexOf("Finish signing in in the browser") >= 0 && /data-act="signin-stop"/.test(waiting) && /data-act="signin-again"/.test(waiting),
    again: s.calls.indexOf("licenceSignInAgain") >= 0 && againAt > 0 && /return \{ opened: await openSignInPage\(signInOpened\) \};/.test(again)
      /* Moved for board 1020: old "three openExternal calls in the shell"; new: four, Buy's (tests/no-model.mjs 5z4) beside the maker's,
         the release page's and this one. */
      && /if \(!signInLoop \|\| !signInOpened\) return \{ opened: false \};/.test(again) && (mainText.match(/openExternal\(/g) || []).length === 4
      && /const authorize = wire\.identityAuthorize\(url\);\n\s*if \(!authorize\) return false;\n\s*signInOpened = url;/.test(opener),
    /* Moved for board 1017: old "the new account's code is then shown"; new: the new sign-in is taken and no code is shown. */
    takes: after.indexOf("0123 4567 89AB CDEF") < 0 && after.indexOf("Signed in with Microsoft") >= 0 && !s.P.S.signing && !s.P.S.cover,
  };
  check(Object.values(parts).every(Boolean),
    "si27 a provider's button in Account starts a sign-in with that provider; Account says where to finish while it waits,"
    + " with Cancel and Open the browser again, which opens only the page the door admitted; the new sign-in is then taken, no code shown: "
    + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" "));
});

/* ---- si28, nothing from the provider in any page text ---------------------------------------------------------------------- */
/* MOVED FOR THE ACCOUNT'S PICTURE. Was: "nothing from the provider is shown: a token carrying a name and addresses goes to the
   licence service as the token, and the flow, what is kept, the shell's answer to the page and every place the page draws the sign-in hold
   none of them, only the provider's name". New: the account's full name and picture are shown, kept under their own fields (signinName,
   accountName, picture; tests/account-picture.mjs ap8, ap9, ap12); the addresses (email, username) are kept and shown nowhere, and a
   name under any other field is still handed on and drawn nowhere, which is what this leg reads. */
await leg("si28", async () => {
  const NAME = "Ada Nowak-Harbourlamp", EMAIL = "ada.nowak@harbourlamp.example", UPN = "anowak@harbourlamp.example";
  const setNonce = standIn(MS, { service: { ok: true, me: CODE1, owner: false, licence: null, grant: null },
    claims: { name: NAME, email: EMAIL, preferred_username: UPN, given_name: "Ada", family_name: "Nowak-Harbourlamp" } });
  const br = browser((q) => { setNonce(q.get("nonce")); return "?code=c0de&state=" + encodeURIComponent(q.get("state")); });
  asked.length = 0;
  const r = await C.signInFlow(io(br), MS, open, () => NOW);
  const sentIn = asked.find((x) => /\/signin$/.test(x.url));
  const tokenCarried = !!sentIn && Buffer.from(JSON.parse(Buffer.from(sentIn.init.body).toString("utf8")).idToken.split(".")[1], "base64url").toString("utf8").indexOf(EMAIL) >= 0;
  const keptState = C.keepWho({ by: "signin", provider: "microsoft" }, r.answer);
  const leaks = (h) => [NAME, EMAIL, UPN, "Harbourlamp", "harbourlamp"].some((x) => String(h).indexOf(x) >= 0);
  /* The shell's answer to the page picks its fields: a state file holding a name and an address hands neither on. */
  const sh = await shellOn();
  let licence = null;
  try {
    fs.writeFileSync(sh.file("licence-service.json"), JSON.stringify({ by: "signin", provider: "microsoft", signinCode: CODE1, name: NAME, email: EMAIL, upn: UPN }));
    licence = await sh.ask("studio:licence");
  } finally { sh.done(); }
  /* The page fed an answer that carries them anyway shows neither, anywhere it draws the sign-in. */
  const fed = Object.assign({}, SIGNED, { signinOwner: true, name: NAME, email: EMAIL, upn: UPN, displayName: NAME, account: EMAIL });
  /* Moved for board 1017: the owner's list shows the name and address the licence service keeps of each lead (its seat/list), and nothing of the
     sign-in's own token; the seat here carries none, so nothing of the token may appear. */
  const s = await studio(fed, { api: { licenceSeats: () => Promise.resolve({ error: null, seats: [{ person: "f1".repeat(32), proved: "2026-11-10", you: true }], counts: null }) } });
  const shown = [s.sx(), s.get("acctPopHtml") ? s.get("acctPopHtml")() : "", (s.P.S.screen = "projects", s.P.paint(), s.main()), s.rail()];
  const unsignedFed = await studio(Object.assign({}, HELD0, { name: NAME, email: EMAIL }));
  shown.push(unsignedFed.main(), unsignedFed.sx());
  const parts = {
    /* Moved with the sentence above: old, nothing of the token in what the flow hands back; new, its full name under account.name alone. */
    flowKeepsNone: r.answer && r.answer.ok === true && tokenCarried && !leaks(JSON.stringify(Object.assign({}, r, { account: undefined })))
      && !!r.account && r.account.name === NAME && !leaks(JSON.stringify(Object.assign({}, r.account, { name: "" }))) && !leaks(JSON.stringify(keptState)),
    shellHandsNone: !!licence && !licence.error && !leaks(JSON.stringify(licence)),
    pageShowsNone: shown.every((h) => !leaks(h)) && shown[0].indexOf("Signed in with Microsoft") >= 0,
  };
  check(Object.values(parts).every(Boolean),
    "si28 nothing from the provider is shown but the account's full name under its own field (tests/account-picture.mjs): a token carrying a name and addresses goes to"
    + " the licence service as the token, the addresses are in nothing kept or shown, and a name under any other field is handed on and drawn nowhere (no code, board 1017): "
    + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" "));
});

/* ---- si29, a name beside a code, kept on this computer and in no request -------------------------------------------------- */
await leg("si29", async () => {
  /* MOVED FOR BOARD 1017. Old: "a name the owner writes beside a lead seat's code is kept in lead-seat-names.json, one line of at most 80
     characters; no request carries it, and the page hands it to that channel alone". New: no name is written beside a code any more (each lead is
     shown by the name and address the service keeps); what this Studio keeps is the address it typed, beside the handle the service answered, in
     typed-addresses.json, on this computer alone: the old channels are gone, no request names the file, and a field left sends nothing. */
  const sh = await shellOn();
  let gone = false;
  try { gone = !sh.handlers["studio:seat-name"] && !sh.handlers["studio:seat-names"]; } finally { sh.done(); }
  const s = await studio(Object.assign({}, SIGNED, { signinOwner: true }), { api: {
    licenceSeats: () => Promise.resolve({ error: null, seats: [{ person: "f1".repeat(32), proved: "2026-11-10", you: true }, { person: "f3".repeat(32), proved: "2026-11-01", named: true }], counts: null }) } });
  s.sx();
  const change = s.home.doc.heard.filter((h) => h.type === "change");
  const target = { value: "Jan", getAttribute: (k) => (k === "data-seat-name" ? CODE3 : null), closest: () => null };
  for (const h of change) { try { h.fn({ target }); } catch { /* another listener's own reading */ } }
  await tick();
  const reqText = ["src/licence-client.mjs", "src/wire.cjs", "service/licence/requests.mjs"].map((x) => fs.readFileSync(path.join(ROOT, x), "utf8")).join("\n");
  const mainText = fs.readFileSync(path.join(ROOT, "shell", "main.js"), "utf8"), preload = fs.readFileSync(path.join(ROOT, "shell", "preload.js"), "utf8");
  const parts = {
    channelsGone: gone && !/seatName/.test(preload) && mainText.indexOf("lead-seat-names.json") < 0,
    typedLocal: (mainText.match(/typedAt\(\)/g) || []).length === 4 && !/typed-addresses|lead-seat-names/.test(reqText),
    pageSends: !s.calls.some((c) => c.indexOf("Jan") >= 0) && s.calls.indexOf("licenceSeats") >= 0,
  };
  check(Object.values(parts).every(Boolean),
    "si29 (moved for board 1017) no name is kept beside a code any more: the seat-name channels and lead-seat-names.json are gone, a field left sends nothing,"
    + " and the addresses this Studio typed are kept in typed-addresses.json beside the service's handles and in no request: "
    + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" "));
});

/* ---- si30, no dialog, toast or notice box in any sign-in state -------------------------------------------------------------- */
await leg("si30", async () => {
  const BOXED = /role="(?:dialog|alertdialog|alert)"|class="[^"]*\b(?:toast|notice|si-note|banner|sec-box|pw-refuse)\b|data-err/;
  const states = [];
  const said = (why) => ({ error: "x", said: { frame: "The sign-in did not finish, so nothing was changed. Try again.", vars: {}, why } });
  for (const why of ["unreached", "signin-full", "signin-refused", "signin-browser", "signin-token"]) {
    const d = await studio(HELD0, { api: { licenceSignIn: () => Promise.resolve(said(why)) } });
    await d.press("lic-signin", { "data-v": "google" });
    states.push(["door " + why, d.main(), d.P.S.cover, d.home.node("#said").textContent]);
    const a = await studio(HAND, { host: { signinDoor: true }, api: { licenceSignIn: () => Promise.resolve(said(why)) } });
    a.sx();
    await a.press("lic-signin", { "data-v": "microsoft" });
    states.push(["account " + why, a.sx(), a.P.S.cover, a.home.node("#said").textContent]);
  }
  let release = null;
  const w = await studio(HELD0, { api: { licenceSignIn: () => new Promise((r) => { release = r; }) } });
  const wp = w.press("lic-signin", { "data-v": "microsoft" });
  await tick();
  states.push(["door waiting", w.main(), w.P.S.cover, ""]);
  if (release) release({ error: "x", said: { frame: "x", vars: {}, why: "signin-cancelled" } });
  await wp;
  for (const [name, held] of [["signed", SIGNED], ["offline", Object.assign({}, SIGNED, { unanswered: true })], ["ask", Object.assign({}, SIGNED, { signinAsk: true })],
    ["owner", Object.assign({}, SIGNED, { signinOwner: true })], ["unsigned", HAND]]) {
    const s = await studio(held, { host: { signinDoor: true }, api: { licenceSeats: () => Promise.resolve({ error: null, seats: [{ code: CODE1, proved: "2026-11-10", you: true }, { code: CODE3, proved: "2026-11-01" }], counts: { lead: { held: 2, of: 3 } } }) } });
    states.push(["account " + name, s.sx(), s.P.S.cover, ""], ["rail " + name, (s.P.S.screen = "project", s.P.S.open = { dir: TEAM_DIR, project: { rev: 0 }, draft: { langs: [], cards: [] }, counts: { cards: 0, intents: 0, cats: 0 }, lint: { errors: 0, warnings: 0 }, editions: [], langs: { rows: [] } }, s.P.paint(), s.rail()), s.P.S.cover, ""],
      ["panel " + name, s.get("acctPopHtml") ? s.get("acctPopHtml")() : "NO-PANEL", s.P.S.cover, ""]);
  }
  const boxed = states.filter(([, h, cover, line]) => BOXED.test(String(h).replace(/<p class="lede">[\s\S]*?<\/p>/g, "")) || !!cover || /did not finish/.test(line || ""));
  const facts = states.filter(([n]) => / (unreached|signin-full|signin-refused)$/.test(n)).every(([, h]) => /data-signin-fact/.test(h));
  check(boxed.length === 0 && facts && states.length === 26 && states.every(([, h]) => h && h !== "NO-PANEL"),
    "si30 no sign-in state opens a cover, says itself in the status line or draws a dialog, a toast, a notice or a refusal box; each failure is the heading"
    + " of the place that asked: " + states.length + " states, boxed " + JSON.stringify(boxed.map((x) => x[0])) + (facts ? "" : " FACTS-NOT-HEADINGS"));
});

/* ---- si31 to si39: the screens' last round (board 980; night decisions 16, 19 and 20; the copywriter's final words), and board
   993's reach on the Team screen. The Team screen is ui/app.js's paintDesks on tests/page-stand-in.mjs over a team this
   Studio leads; the service is stood in by the shapes person/list and person/admit answer. ------------------------------------ */

/* ---- si31, "not allowed" is two states, each its own sentence, and neither is a cancel (decision 20 (b)) ------------- */
await leg("si31", async () => {
  const pending = { state: "st-31" };
  const reason = (q) => C.loopbackAnswer("?state=st-31&" + q, pending).reason;
  const loop = {
    consent: reason("error=consent_required"), policy: reason("error=admin_policy_enforced"),
    denied65001: reason("error=access_denied&error_description=" + encodeURIComponent("AADSTS65001: The user or administrator has not consented")),
    other90094: reason("error=invalid_request&error_description=" + encodeURIComponent("AADSTS90094: Admin consent is required")),
    d65004: reason("error=access_denied&error_description=AADSTS65004"), d90095: reason("error=access_denied&error_description=AADSTS90095"),
    cancel: reason("error=access_denied"), refused: reason("error=server_error"), stranger: C.loopbackAnswer("?state=other&error=consent_required", pending).reason,
  };
  const svc = async (status, body) => C.signIn(async () => ({ status, bytes: Buffer.from(JSON.stringify(body)) }), open, "microsoft", jwt({ sub: "x" }), NOW, "ab".repeat(32));
  const noLicence = (await svc(403, { ok: false, reason: "no-licence" })).reason, full = (await svc(409, { ok: false, reason: "full" })).reason;
  const said = (why, frame) => ({ error: "x", said: { frame, vars: {}, why } });
  const mainText = fs.readFileSync(path.join(ROOT, "shell", "main.js"), "utf8"), langText = fs.readFileSync(path.join(ROOT, "ui", "lang.js"), "utf8");
  const frameOf = (k) => { const m = new RegExp('"' + k + '": "([^"]*)"').exec(mainText); return m ? m[1] : ""; };
  const door = async (why, lang) => {
    const d = await studio(HELD0, { lang, api: { licenceSignIn: () => Promise.resolve(said(why, frameOf(why) || "x")) } });
    await d.press("lic-signin", { "data-v": "microsoft" });
    /* Moved for the sign-in screens' redesign: the door says a refusal as one sentence, its heading and line joined, over both providers'
       buttons, which are the retry (was: the heading and line as h2 and lede, and the left column's step where it stopped, 1 or 2). */
    const h = d.main(), m = /<p class="lede" data-signin-fact>([^<]*)<\/p>/.exec(h);
    return { h, said: m ? plainText(m[1]).trim() : "", provs: /data-act="lic-signin" data-v="microsoft"(?![^>]*disabled)[\s\S]*data-act="lic-signin" data-v="google"(?![^>]*disabled)/.test(h) };
  };
  const org = await door("signin-org"), lic = await door("signin-no-licence"), fl = await door("signin-full"), cn = await door("signin-cancelled");
  const plOrg = await door("signin-org", "pl");
  const parts = {
    loopback: loop.consent === "signin-org" && loop.policy === "signin-org" && loop.denied65001 === "signin-org" && loop.other90094 === "signin-org"
      && loop.d65004 === "signin-cancelled" && loop.d90095 === "signin-org" && loop.cancel === "signin-cancelled" && loop.refused === "signin-refused"
      && loop.stranger === "signin-state",
    service: noLicence === "signin-no-licence" && full === "signin-full",
    orgDrawn: org.said === "This account's organisation has not allowed Etiuda at its sign-in provider. Its IT department can allow it; another account can be used meanwhile."
      && org.provs,
    serviceDrawn: lic.said === "No Etiuda licence has a seat for this account."
      /* Moved for board 1017: the copywriter's line in place of the one before, which named no code but no address either. */
      + " " + tableSaid("Signed in. A licence bought by this account").en
      // MOVED (wording): && lic.provs && fl.said.indexOf("This licence has no free lead seat. ") === 0 && fl.provs,
      && lic.provs && fl.said.indexOf("This licence has no free team leader seat. ") === 0 && fl.provs,
    apart: new Set([org.said, lic.said, fl.said]).size === 3,
    cancelQuiet: !/data-signin-fact/.test(cn.h) && /data-signin-door/.test(cn.h),
    polish: plOrg.said === "Organizacja tego konta nie dopuściła Etiudy u swojego dostawcy logowania. Może to zmienić jej dział IT; do tego czasu można użyć innego konta.",
    shellSays: ["signin-org", "signin-no-licence", "signin-full"].every((k) => frameOf(k) && langText.indexOf('"' + frameOf(k) + '":') >= 0)
      && frameOf("signin-org") !== frameOf("signin-no-licence") && frameOf("signin-org") !== frameOf("signin-cancelled"),
  };
  check(Object.values(parts).every(Boolean),
    "si31 \"not allowed\" is two states with a sentence each: the provider's organisation-consent refusal (consent_required, admin_policy_enforced,"
    + " or a description naming AADSTS65001, 90094 or 90095) is signin-org, apart from a plain cancel, AADSTS65004 (the person declining consent) among the cancels, and the service's no-licence and full are"
    + " the other; each drawn as the door's own heading and line, the org's stopped at the choosing step, a cancel drawing none; Polish too: "
    + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" ")
    + (Object.values(parts).every(Boolean) ? "" : " " + JSON.stringify({ loop, org: [org.said, org.provs], lic: [lic.said, lic.provs], full: [fl.said, fl.provs] })));
});

/* ---- si32, paidWaits evaluation lines removed from Team, Statistics and Proposals (S-3) ------------------------------------ */
await leg("si32", async () => {
  const screens = async (held, o) => {
    const s = await teamOn(held, o);
    s.get("paintTeams")();
    const team = s.main();
    s.P.S.screen = "project"; s.P.S.section = "cards"; s.P.paint();
    const rail = s.rail();
    s.P.S.section = "stats";
    await s.get("statsLoad")();
    const stats = s.main(), statsAsked = s.calls.filter((c) => /^stats/.test(c)).length;
    s.P.S.section = "proposals"; s.P.S.rv = s.P.S.rv || null;
    s.get("paintProposals")();
    const props = s.main();
    return { s, team, rail, stats, props, statsAsked };
  };
  const un = await screens(HAND), signed = await screens(SIGNED);
  const none = await screens(Object.assign({}, UNSIGNED, { signIn: [] }), { host: { signIn: [] } });
  /* MOVED (a signed-out Studio shows its door alone): the screens are drawn by one that works, the door by one that does not. */
  const out = await teamOn(UNSIGNED);
  await out.press("door-open");
  const parts = {
    noPaidWaits: !un.s.get("paidWaits") && !un.s.get("paidHtml") && !/data-signin-paid/.test(un.team + un.stats + un.props),
    /* MOVED 2026-12-02 (21:10): was "teamHasPublish", the first publish's line on the Team page; the page is drawn, signed in or not, with none. */
    teamHasPublish: /data-team-page/.test(un.team) && /data-team-page/.test(signed.team) && !/data-first-publish/.test(un.team + signed.team),
    statsCallsThrough: un.statsAsked === 1 && signed.statsAsked === 1,
    opensDoor: out.P.S.signDoor === "open" && /data-signin-door/.test(out.main()),
    catalogRail: /data-signin-foot[\s\S]*data-act="door-open"/.test(un.rail) && !/data-signin-foot/.test(signed.rail + none.rail),
    notOffered: !/data-signin-paid/.test(none.team + none.stats + none.props) && /data-team-page/.test(none.team),
  };
  check(Object.values(parts).every(Boolean),
    "si32 paidWaits and paidHtml evaluation screens are gone from Team, Statistics and Proposals; door-open still opens the door and the catalog rail keeps the sign-in foot when unsigned: "
    + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" "));
});

/* ---- si33, the lead's list: shown only to a signed-in lead with someone to show, between Asking to join and Members ---------- */
await leg("si33", async () => {
  const s = await teamOn(SIGNED);
  const h = s.main(), t = plainText(h);
  /* MOVED 2026-12-02 (the Team page redrawn; the colleague search's page, where the list goes once the search lands): the list is one row that
     opens under the invitation field, at the head of Team members; was "between Asking to join and Members", each row a .si-prow. */
  const list = h.indexOf("data-people"), byCode = h.indexOf("data-person-invite-row"), members = h.indexOf('data-act="tp-row"');
  const rows = Array.from(h.matchAll(/<div class="wrow" data-person="([^"]+)"/g), (m) => m[1]);
  const empty = await teamOn(SIGNED, { people: [] });
  const unsigned = await teamOn(UNSIGNED);
  const relay = await teamOn(SIGNED, { facts: teamFacts({ folder: RELAY_AT }) });
  const relayHtml = relay.main(), onRelayPage = relay.get("onRelay") ? relay.get("onRelay")(RELAY_AT) : null;
  const relayRows = Array.from(relayHtml.matchAll(/<div class="wrow" data-person="([^"]+)"/g), (m) => m[1]);
  const relayIn = await teamOn(SIGNED, { facts: teamFacts({ folder: RELAY_AT }),
    api: { personAdmit: (...a) => Promise.resolve({ error: null, admitted: a[1] }) } });
  await relayIn.press("person-admit", { "data-v": PERSON_ADA });
  const relayGot = plainText(relayIn.main());
  const pl = await teamOn(SIGNED, { lang: "pl" });
  const plText = plainText(pl.main());
  const parts = {
    placed: byCode > 0 && list > byCode && members > list && !/Asking to join/.test(t),
    rows: JSON.stringify(rows) === JSON.stringify([PERSON_ADA, PERSON_DORA]),
    eachRow: !codeIn(h) && new RegExp('data-person="' + PERSON_ADA + '">[\\s\\S]*?<b>Ada</b><small class="ad">ada@example\\.com</small><small>signed\\sin\\s11\\sNov</small>[\\s\\S]*?<button class="btn sm go" data-act="person-admit" data-v="' + PERSON_ADA + '">[\\s\\S]*?Admit').test(h)
      && new RegExp('data-person="' + PERSON_DORA + '">[\\s\\S]*?signed\\sin\\s9\\sNov</small><span class="tag" data-person-not-added>not added yet</span>[\\s\\S]*?<button class="btn sm" data-act="person-admit" data-v="' + PERSON_DORA + '">[\\s\\S]*?Admit').test(h),
    label: t.indexOf("People of your organisation who signed in") >= 0 && /data-person-invite[^-]/.test(h) && t.indexOf("Admit by sign-in code") < 0,
    askedOnce: s.calls.filter((c) => /^peopleList/.test(c)).length === 1 && s.calls.indexOf("peopleList:" + TEAM_DIR) >= 0,
    emptyNoList: !/data-people/.test(empty.main()) && /data-person-invite-row/.test(empty.main()),
    unsignedNone: !/data-people|data-person-invite-row|data-act="person-admit/.test(unsigned.main()) && !unsigned.calls.some((c) => /^peopleList/.test(c)),
    relayShown: onRelayPage === true && /data-people/.test(relayHtml) && /data-person-invite-row/.test(relayHtml)
      && JSON.stringify(relayRows) === JSON.stringify([PERSON_ADA, PERSON_DORA]) && relay.calls.filter((c) => /^peopleList/.test(c)).length === 1,
    /* MOVED 2026-12-02 (the complication sweep's A): was the admitted row's "Admitted to the licence. On the relay, each new computer Ada uses
       still joins by an invitation."; a colleague admitted joins by their own press on their desk (src/join.mjs lets their certified desk in),
       so the row says only that the person is admitted. */
    relayAdmitted: /data-person-admitted/.test(relayIn.main()) && /\badmitted\b/.test(relayGot) && relayGot.indexOf("still joins by an invitation") < 0
      && relayGot.indexOf("Admitted. The catalog reaches every computer") < 0,
    polish: plText.indexOf("Osoby z organizacji, które się zalogowały") >= 0 && /placeholder="Imię i nazwisko lub adres e-mail"/.test(pl.main())
      && new RegExp('data-act="person-admit" data-v="' + PERSON_ADA + '">[\\s\\S]*?Przyjmij<').test(pl.main()) && plText.indexOf("logowanie 11 lis") >= 0,
  };
  check(Object.values(parts).every(Boolean),
    "si33 the lead's list of people who signed in is drawn as one row that opens under the invitation field, at the head of Team members, for a signed-in lead with"
    + " someone to show, in the order the shell gave (newest first, its Admit the solid one), each row (moved for board 1017: old \"the code in fours, a"
    + " name field kept on this computer\") the name and address the service gave, the day and Admit, never a code; with nobody to show only Invite by"
    + " email address (old: Admit by sign-in code); unsigned nothing, and nothing asked; on a relay team the same, its admitted row the copywriter's relay case: "
    + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" "));
});

/* ---- si34, Admit acts at once; the row says admitted, refused or not reached; the name stays on this computer --------------- */
await leg("si34", async () => {
  const REFUSED = "Admitting people needs this Studio signed in and this catalog shared with a team, so nobody was admitted.";
  const UNREACHED = "The licence service could not be reached, so nothing was changed. Try again later.";
  let answerNext = null;
  const s = await teamOn(SIGNED, { api: {
    personAdmit: (...a) => Promise.resolve(answerNext ? answerNext(...a) : { error: null, admitted: a[1] }) } });
  await s.press("person-admit", { "data-v": PERSON_ADA });
  const admitted = s.main();
  answerNext = () => ({ error: "x", said: { frame: REFUSED, vars: {}, why: "person-lead" } });
  await s.press("person-admit", { "data-v": PERSON_DORA });
  const refused = s.main();
  answerNext = () => ({ error: "x", said: { frame: UNREACHED, vars: {}, why: "unreached" } });
  await s.press("person-admit", { "data-v": PERSON_DORA });
  const unreached = s.main();
  /* Moved for board 1017: no name is typed beside a code any more; a field left sends nothing. */
  const target = { value: "Dora", getAttribute: (k) => (k === "data-seat-name" ? DORA : null), closest: () => null };
  for (const hd of s.home.doc.heard.filter((x) => x.type === "change")) { try { hd.fn({ target }); } catch { /* another listener's own reading */ } }
  await tick();
  const named = s.calls.filter((c) => /Dora|Ada\b/.test(c));
  const unnamed = await teamOn(SIGNED, { api: { personAdmit: (...a) => Promise.resolve({ error: null, admitted: a[1] }) } });
  await unnamed.press("person-admit", { "data-v": PERSON_DORA });
  const rowOf = (h, code) => { const i = h.indexOf('data-person="' + code + '"'); return i < 0 ? "" : h.slice(i, h.indexOf('data-person="', i + 20) > 0 ? h.indexOf('data-person="', i + 20) : h.indexOf("data-person-invite-row", i)); };
  const parts = {
    sent: s.calls.filter((c) => /^personAdmit/.test(c))[0] === "personAdmit:" + TEAM_DIR + "," + PERSON_ADA + ",list",
    noConfirm: !s.P.S.cover && !/role="dialog"/.test(admitted),
    /* MOVED 2026-12-02 (the sweep's A): was the sentence "Admitted to the licence. On the relay, each new computer Ada uses (or this account
       uses) still joins by an invitation."; the admitted row keeps the person and says admitted, with no Admit. */
    admittedRow: /data-person-admitted/.test(rowOf(admitted, PERSON_ADA)) && /Ada[\s\S]*admitted/.test(plainText(rowOf(admitted, PERSON_ADA)))
      && !new RegExp('data-act="person-admit" data-v="' + PERSON_ADA + '"').test(admitted) && plainText(admitted).indexOf("still joins by an invitation") < 0,
    thisAccount: /data-person-admitted/.test(rowOf(unnamed.main(), PERSON_DORA)) && !new RegExp('data-act="person-admit" data-v="' + PERSON_DORA + '"').test(unnamed.main()),
    refusedRow: new RegExp('data-act="person-admit" data-v="' + PERSON_DORA + '"').test(rowOf(refused, PERSON_DORA)) && plainText(rowOf(refused, PERSON_DORA)).indexOf(REFUSED) >= 0,
    unreachedRow: new RegExp('data-act="person-admit" data-v="' + PERSON_DORA + '"').test(rowOf(unreached, PERSON_DORA)) && plainText(rowOf(unreached, PERSON_DORA)).indexOf(UNREACHED) >= 0
      && plainText(rowOf(unreached, PERSON_DORA)).indexOf(REFUSED) < 0,
    nothingNamed: named.length === 0,
  };
  check(Object.values(parts).every(Boolean),
    "si34 Admit sends the row's pseudonym alone (moved for board 1017; old: its code) and acts at once with no confirmation; the row then says admitted by"
    + " the name the service gave (or \"this account\"), or keeps its Admit and says the refusal or that the service was not reached; nothing is written"
    + " beside a code any more (old: a name reached the seat names' channel): "
    + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" "));
});

/* ---- si35, the client's two requests: person/list and person/admit, signed by the lead, carrying no name -------------------- */
await leg("si35", async () => {
  const sent = [];
  let reply = { status: 200, body: { ok: true, people: [] } };
  const ask = async (route, bytes) => { sent.push({ route, body: JSON.parse(Buffer.from(bytes).toString("utf8")) }); return { status: reply.status, bytes: Buffer.from(JSON.stringify(reply.body)) }; };
  const pub = crypto.createPublicKey({ key: Buffer.concat([Buffer.from("302a300506032b6570032100", "hex"), Buffer.from(open.public, "hex")]), format: "der", type: "spki" });
  const verify = (bytes, sig) => crypto.verify(null, Buffer.from(bytes), pub, Buffer.from(String(sig), "hex"));
  /* MOVED (board 1017, Studio sends no person's code): a row with a code beside its pseudonym is kept without the code, and one with no code is kept too.
     Was: a row kept only with a well-formed code. */
  reply = { status: 200, body: { ok: true, people: [{ code: DORA, person: "b2".repeat(32), signedIn: "2026-11-09" }, Object.assign({ code: ADA, person: PERSON_ADA, signedIn: "2026-11-11" }, LEAKED),
    { person: PERSON_KIT, signedIn: "2026-11-10" }, { code: KIT, person: "short", signedIn: "2026-11-10" }] } };
  const listed = await C.listPeople(ask, open, NOW);
  const lb = sent[0] ? sent[0].body : {};
  reply = { status: 200, body: { ok: true, admitted: PERSON_KIT, person: PERSON_KIT } };
  const took = await C.admitPerson(ask, open, PERSON_KIT, NOW + 1);
  const ab = sent[1] ? sent[1].body : {};
  reply = { status: 404, body: { ok: false, reason: "no-seat" } };
  const no = await C.admitPerson(ask, open, PERSON_ADA, NOW + 2);
  const before = sent.length;
  const shape = await C.admitPerson(ask, open, "Ada Lovelace", NOW + 3);
  const codeShape = await C.admitPerson(ask, open, KIT, NOW + 3);
  const afterShape = sent.length;
  reply = { status: 404, body: { ok: false, reason: "no-seat" } };
  const listNo = await C.listPeople(ask, open, NOW + 4);
  const parts = {
    listBody: sent[0] && sent[0].route === "person/list" && JSON.stringify(Object.keys(lb).sort()) === '["lead","sig","t"]' && lb.lead === open.public && lb.t === NOW
      && verify(Q.personListBytes({ lead: open.public, t: NOW }), lb.sig),
    /* Moved for board 1017: old keys code, person and day; new also the name the service gives (an added person's), the token's address and
       principal name never kept. MOVED (board 1017, Studio sends no person's code): newest first by pseudonym, the code kept nowhere, a row without one kept.
       Was: newest first by code, keys code, name, person, signedIn. */
    newestFirst: listed.ok === true && JSON.stringify(listed.people.map((p) => p.person)) === JSON.stringify([PERSON_ADA, PERSON_KIT, "b2".repeat(32)])
      && JSON.stringify(Object.keys(listed.people[0]).sort()) === '["name","person","signedIn"]' && !JSON.stringify(listed).includes(DORA),
    /* MOVED (board 1017, Studio sends no person's code): {person, lead, t, sig} over personAdmitPersonBytes, the pseudonym the list gave.
       Was: person/admit {code, lead, t, sig} over personAdmitBytes, the code typed in any spacing made its 16 symbols. */
    admitBody: sent[1] && sent[1].route === "person/admit" && JSON.stringify(Object.keys(ab).sort()) === '["lead","person","sig","t"]' && ab.person === PERSON_KIT
      && verify(Q.personAdmitPersonBytes({ person: PERSON_KIT, lead: open.public, t: NOW + 1 }), ab.sig),
    admitAnswer: took.ok === true && took.admitted === PERSON_KIT && took.person === PERSON_KIT,
    refusal: no.ok === false && no.reason === "no-seat" && listNo.ok === false && listNo.reason === "no-seat",
    notACode: shape.ok === false && shape.reason === "no-seat" && codeShape.ok === false && codeShape.reason === "no-seat" && afterShape === before,
    noName: !sent.some((x) => /Lovelace|kappa-tools|@/.test(JSON.stringify(x.body))),
  };
  check(Object.values(parts).every(Boolean),
    "si35 listPeople posts person/list {lead, t, sig} over personListBytes and keeps code, person and day, newest first; admitPerson posts person/admit"
    + " {code, lead, t, sig} over personAdmitBytes, the code typed in any spacing or case made its 16 symbols, and something else no code sends nothing;"
    + " (MOVED, Studio sends no person's code: the list keeps person and day and no code, and admitPerson posts {person, lead, t, sig} over"
    + " personAdmitPersonBytes, the pseudonym the list gave, a code or a name sending nothing);"
    + " a refusal passes through; no body carries a name or address: " + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" "));
});

/* ---- si36, the shell's two channels: the admission recorded beside the team, the list without those admitted, no name sent -- */
await leg("si36", async () => {
  const DESK_ADA = "k-ada0ada0ada0ada0";
  const thread = (verb) => Promise.resolve(verb === "teamFacts" ? { team: { id: TEAM_ID, epoch: 1, roster: [{ id: DESK_ADA }] } }
    : verb === "removeMember" ? { removed: true, team: { id: TEAM_ID, epoch: 1 } } : {});
  const sh = await shellOn({ thread });
  const was = answer;
  const bodies = [];
  let admitReply = { ok: true, admitted: ADA, person: PERSON_ADA };
  answer = (url, init) => {
    const body = init && init.body ? JSON.parse(Buffer.from(init.body).toString("utf8")) : null;
    bodies.push({ url, body });
    if (/\/person\/list$/.test(url)) return { status: 200, body: JSON.stringify({ ok: true, people: [
      { code: ADA, person: PERSON_ADA, signedIn: "2026-11-11" }, { code: DORA, person: "b2".repeat(32), signedIn: "2026-11-09" }] }) };
    if (/\/person\/admit$/.test(url)) return { status: admitReply.ok ? 200 : 404, body: JSON.stringify(admitReply) };
    return { status: 404, body: "{}" };
  };
  let unsignedList = null, before = null, took = null, after = null, refusedTyped = null, refusedList = null, kept = null, sentUnsigned = 0, afterRemove = null;
  let listedAgain = null, admittedAgain = null;
  try {
    await sh.mod.makeKey();
    fs.rmSync(sh.file("licence-service.json"), { force: true });
    /* The seat's licence the root signed works for anyone since review xi, so it is set aside for this ask. */
    const seatFile = sh.file("etiuda-studio-license.js"), seatAway = seatFile + ".away";
    if (fs.existsSync(seatFile)) fs.renameSync(seatFile, seatAway);
    unsignedList = await sh.ask("studio:people-list", TEAM_DIR);
    if (fs.existsSync(seatAway)) fs.renameSync(seatAway, seatFile);
    sentUnsigned = bodies.length;
    fs.writeFileSync(sh.file("licence-service.json"), JSON.stringify({ by: "signin", provider: "microsoft", signinCode: CODE1 }));
    before = await sh.ask("studio:people-list", TEAM_DIR);
    took = await sh.ask("studio:person-admit", TEAM_DIR, PERSON_ADA, "list");
    after = await sh.ask("studio:people-list", TEAM_DIR);
    kept = JSON.parse(fs.readFileSync(sh.file("team-people.json"), "utf8"));
    admitReply = { ok: false, reason: "no-seat" };
    refusedTyped = await sh.ask("studio:person-admit", TEAM_DIR, KIT, "typed");
    refusedList = await sh.ask("studio:person-admit", TEAM_DIR, "b2".repeat(32), "list");
    /* Remove in Members undoes the admission: the removed desk's person, as the seat book heard its certificate, is marked removed,
       listed again, and admitted again only by the lead's Admit, which writes the entry afresh. */
    fs.writeFileSync(sh.file("desk-seats.json"), JSON.stringify({ [TEAM_ID]: { desks: { [DESK_ADA]: { state: "seated", seat: PERSON_ADA } } } }));
    await sh.ask("studio:member-remove", TEAM_DIR, TEAM_ID, DESK_ADA, true);
    afterRemove = JSON.parse(fs.readFileSync(sh.file("team-people.json"), "utf8"));
    fs.writeFileSync(sh.file("desk-seats.json"), JSON.stringify({}));
    listedAgain = await sh.ask("studio:people-list", TEAM_DIR);
    admitReply = { ok: true, admitted: ADA, person: PERSON_ADA };
    await sh.ask("studio:person-admit", TEAM_DIR, PERSON_ADA, "list");
    admittedAgain = JSON.parse(fs.readFileSync(sh.file("team-people.json"), "utf8"));
  } finally { answer = was; sh.done(); }
  /* Moved for board 1017: the page is handed pseudonyms and days, never a code. */
  const codes = (r) => (r && Array.isArray(r.people) ? r.people.map((p) => p.person) : null);
  const parts = {
    unsignedAsksNothing: !!unsignedList && !!unsignedList.said && unsignedList.said.why === "stopped" && sentUnsigned === 0,
    listed: JSON.stringify(codes(before)) === JSON.stringify([PERSON_ADA, "b2".repeat(32)]) && before.people.every((p) => JSON.stringify(Object.keys(p).sort()) === '["person","signedIn"]')
      && !codeIn(JSON.stringify(before)),
    /* MOVED (board 1017, Studio sends no person's code): the entry is an admission by pseudonym (via "admit") and carries no code, and the request carried the pseudonym.
       Was: the entry kept the code it was admitted by (code ADA). */
    recorded: !!took && took.admitted === PERSON_ADA && !!kept[TEAM_ID] && !!kept[TEAM_ID][PERSON_ADA] && kept[TEAM_ID][PERSON_ADA].via === "admit"
      && !("code" in kept[TEAM_ID][PERSON_ADA]) && bodies.some((b) => /\/person\/admit$/.test(b.url) && b.body && b.body.person === PERSON_ADA && !("code" in b.body)),
    listedWithout: JSON.stringify(codes(after)) === JSON.stringify(["b2".repeat(32)]),
    /* Moved for board 1017: old "a typed code no account has is refused in its own sentence"; new: nothing is typed, and a code handed in where a
       pseudonym belongs is refused as the list's, nothing sent. */
    typedRefused: !!refusedTyped && refusedTyped.said && refusedTyped.said.why === "person-lead",
    listRefused: !!refusedList && refusedList.said && refusedList.said.why === "person-lead",
    removeUndoes: !!afterRemove && !!afterRemove[TEAM_ID] && !!afterRemove[TEAM_ID][PERSON_ADA] && Number.isFinite(afterRemove[TEAM_ID][PERSON_ADA].removed),
    listedAgain: JSON.stringify(codes(listedAgain)) === JSON.stringify([PERSON_ADA, "b2".repeat(32)]),
    admittedAgain: !!admittedAgain && !!admittedAgain[TEAM_ID] && !!admittedAgain[TEAM_ID][PERSON_ADA] && admittedAgain[TEAM_ID][PERSON_ADA].removed === undefined,
    noName: bodies.length > 0 && !bodies.some((b) => /Lovelace/.test(JSON.stringify(b.body))),
  };
  check(Object.values(parts).every(Boolean),
    "si36 the shell lists the people for a signed-in lead alone (a Studio nobody signed in to refuses the ask as a stop and sends nothing; was: answered an empty list), hands the page pseudonyms and days, records an admission as the"
    + " person's pseudonym under the team in team-people.json and lists them no more, Remove in Members marking them removed, listed again until Admit"
    + " writes them afresh; a refusal is the list's (moved for board 1017: the page hands pseudonyms, never codes, and is handed no code); no request"
    + " carries a name: " + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" ") + " " + JSON.stringify(refusedTyped && refusedTyped.said));
});

/* ---- si37, Admit by sign-in code, the way a personal account reaches a lead (decision 20 (c)) ------------------------ */
await leg("si37", async () => {
  /* MOVED FOR BOARD 1017. Old: "Admit by sign-in code takes the code a person gives, in any spacing or case, through the same admission as the list;
     admitted, the field empties and says so; refused, the code stays; her placeholder, in Polish too". New: there is no Admit by sign-in code; Invite
     by email address stands in its place, the copywriter's placeholder and heading in both languages, and no code field or act is drawn. */
  const s = await teamOn(SIGNED, { people: [] });
  const h = s.main();
  const pl = await teamOn(SIGNED, { lang: "pl", people: [] });
  const plH = pl.main();
  const parts = {
    gone: !/data-person-code|person-admit-code|Admit by sign-in code|the code the person gives/.test(h) && typeof s.P.ACTS["person-admit-code"] === "undefined",
    /* MOVED 2026-12-02 (the design of record's invitation field, the copywriter's words): was the placeholder "a colleague's email address" and the
       heading "Invite by email address" / "Zaproś adresem e-mail". */
    inPlace: /data-person-invite-row/.test(h) && /data-person-invite [^>]*placeholder="Name or email address"/.test(h),
    polish: /placeholder="Imię i nazwisko lub adres e-mail"/.test(plH) && plainText(plH).indexOf("Przyjmij po kodzie logowania") < 0,
  };
  check(Object.values(parts).every(Boolean),
    "si37 (moved for board 1017) Admit by sign-in code is gone, field, act and words; Invite by email address stands in its place with the copywriter's"
    + " placeholder, in Polish too: " + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" "));
});

/* ---- si38, nothing from the provider and no box, on the new places ------------------------------------------------------------ */
await leg("si38", async () => {
  const BOXED = /role="(?:dialog|alertdialog|alert)"|class="[^"]*\b(?:toast|notice|si-note|banner|sec-box|pw-refuse|alert)\b|data-err/;
  const states = [];
  const s = await teamOn(SIGNED, { api: { personAdmit: (...a) => Promise.resolve(a[1] === PERSON_ADA ? { error: null, admitted: a[1] }
    : { error: "x", said: { frame: "Admitting people needs this Studio signed in and this catalog shared with a team, so nobody was admitted.", vars: {}, why: "person-lead" } }) } });
  states.push(["list", s.main(), s.P.S.cover]);
  await s.press("person-admit", { "data-v": PERSON_ADA });
  states.push(["admitted", s.main(), s.P.S.cover]);
  await s.press("person-admit", { "data-v": PERSON_DORA });
  states.push(["refused", s.main(), s.P.S.cover]);
  /* Moved for board 1017: the typed state is Invite by email address's, with what is not an address. */
  s.home.node("#main input[data-person-invite]").value = KIT;
  await s.press("person-invite");
  states.push(["typed refused", s.main(), s.P.S.cover]);
  const un = await teamOn(HAND);
  un.get("paintTeams")();
  states.push(["paid team", un.main(), un.P.S.cover]);
  un.P.S.screen = "project"; un.P.S.section = "stats"; await un.get("statsLoad")();
  states.push(["paid stats", un.main(), un.P.S.cover]);
  /* Moved for board 1017: the name and address the service keeps of an added person are shown by design; the token's own (LEAKED's) never. */
  const leaks = states.filter(([, h]) => /Lovelace|kappa-tools|Microsoft|Google/.test(plainText(h)) || codeIn(h));
  const boxed = states.filter(([, h, cover]) => BOXED.test(String(h)) || !!cover);
  check(leaks.length === 0 && boxed.length === 0 && states.length === 6,
    "si38 on the Team screen's list, its admitted, refused and typed rows and the paid acts, nothing of the sign-in's token, no provider's name and no code"
    + " reaches the page text (moved for board 1017: the service's name and address of an added person are shown), and"
    + " no state opens a cover or draws a dialog, toast, notice or alert: leaks " + JSON.stringify(leaks.map((x) => x[0])) + " boxed " + JSON.stringify(boxed.map((x) => x[0])));
});

/* ---- si39, board 993: the Members table holds every column and act inside its pane at every width, no word broken -----------
   No window opens here, so this is the nearest node check, not a measurement in Chromium: the Team screen as paintDesks draws it,
   English and Polish, every way a teammate came and every seat state; each column's narrowest width is its longest unbreakable run
   (a word, a button whole, a key's disc and one group of four, the code field) at deliberately wide advances (sans 0.6em, mono 0.62em,
   the headings' capitals 0.72em plus their spacing), plus the cell's padding; and the pane's width at each window width is read from
   ui/index.html's own rules: the rail, the gutters, and where .team-cols puts the Roster beside its neighbour. */
await leg("si39", async () => {
  const css = fs.readFileSync(path.join(ROOT, "ui", "index.html"), "utf8");
  const two = /@media \(min-width:(\d+)px\)\{ \.cols\.team-cols\{grid-template-columns:minmax\(0,1fr\) minmax\(0,1fr\)\} \}/.exec(css);
  const one = /\.cols\.team-cols\{grid-template-columns:minmax\(0,1fr\)\}/.test(css);
  const nameRule = /#main table\.desks td:nth-child\(1\)\{([^}]*)\}/.exec(css);
  const breaksName = !nameRule || /break-all|anywhere/.test(nameRule[1]) || /#main table\.desks td:nth-child\(1\),/.test(css);
  const wraps = /#main \.team-cols table\.desks \.ksig,#main \.team-cols table\.desks \.ksig \.mono,#main \.team-cols table\.desks th\{white-space:normal\}/.test(css);
  /* The designer's two edits of 04:42: the key never breaks (its cell nowrap, so it is measured whole below), and two panes only
     from 1900px. */
  /* MOVED 2026-12-01 (the owner's ruling, the Key column goes): was keyWhole, "the key never breaks (its cell nowrap, so it
     is measured whole below)", read from index.html's td.kcell nowrap rule. Now: neither table draws a key, and that rule is gone with the cell. */
  let keyShown = false;
  const keyRuleGone = !/td\.kcell/.test(css);
  const keyWhole = true;
  const SANS = 0.6, MONO = 0.62, PAD = 28;
  const runW = (text, size, k) => text.length * size * k;
  const seatStates = ["seated", "freed", "full", "no-licence", "none"];
  const doors = ["invitation", "auto", "code", "folder", ""];
  const roster = [];
  doors.forEach((door, i) => roster.push({ id: "k-" + String(i).repeat(16), name: ["Anna (evenings)", "Grzegorz Brzęczyszczykiewicz", "Ewa", "Ola", "Jan"][i],
    own: i === 0 ? "Anna K." : "", key: String(i).repeat(16), admitted: i % 2 === 0, kind: "desk", door, version: i === 1 ? "2.0.0" : "", below: i === 1 }));
  const seats = { signedIn: true, desks: Object.fromEntries(roster.map((r, i) => [r.id, { state: seatStates[i % seatStates.length], held: i % 2 === 0 }])) };
  const need = {};
  for (const lang of ["en", "pl"]) {
    const s = await teamOn(SIGNED, { lang, people: [], facts: teamFacts({ seats, requests: [{ id: "k-9b12e0040c71b2e4", name: "Ola", asked: "2026-10-04T09:20:00.000Z", state: "ready", kind: "desk", door: "folder" }],
      team: { id: TEAM_ID, epoch: 1, sealed: true, relay: true, roster } }) });
    const h = s.main();
    for (const [which, tableAt] of [["members", h.indexOf("<table", h.indexOf("data-person-invite-row"))], ["asks", h.indexOf("<table")]]) {
      const table = h.slice(tableAt, h.indexOf("</table>", tableAt));
      if (/class="ksig"|kcell|>Key<|>Klucz</.test(table)) keyShown = true;
      const cols = [];
      for (const row of table.split(/<tr[^>]*>/).slice(1)) {
        Array.from(row.matchAll(/<(th|td)[^>]*>([\s\S]*?)<\/\1>/g)).forEach((m, c) => {
          let cell = m[2].replace(/<svg[\s\S]*?<\/svg>/g, ""), w = 0;
          cell = cell.replace(/<button[^>]*>([\s\S]*?)<\/button>/g, (x, inner) => { w = Math.max(w, runW(plainText(inner).trim(), 12.5, SANS) + 22); return " "; });
          cell = cell.replace(/<span class="ksig">[\s\S]*?<span class="mono">([^<]*)<\/span><\/span>/g, (x, key) => { w = Math.max(w, 22 + 9 + (keyWhole ? runW(key, 14, MONO) : Math.max(...key.split(" ").map((g) => runW(g, 14, MONO))))); return " "; });
          cell = cell.replace(/<input class="code[^>]*>/g, () => { w = Math.max(w, 175); return " "; });
          const head = m[1] === "th";
          for (const word of plainText(cell).split(" ").filter(Boolean)) w = Math.max(w, head ? word.length * (11.5 * 0.72 + 0.6) : runW(word, 13.5, SANS));
          cols[c] = Math.max(cols[c] || 0, w + PAD);
        });
      }
      const sum = cols.reduce((a, b) => a + b, 0);
      need[which] = Math.max(need[which] || 0, sum);
    }
  }
  const at = (W) => {
    const main = W - (W >= 1100 ? 232 : 0) - 2 * 14;
    const pane = two && W >= Number(two[1]) ? (main - 14) / 2 : main;
    return pane - 2 - PAD;
  };
  const widths = [900, 1100, 1280, two ? Number(two[1]) - 1 : 1499, two ? Number(two[1]) : 1500, 1920];
  const short = widths.filter((W) => at(W) < Math.max(need.members, need.asks));
  /* The band's panel says the seat as Account's Seat row does, never the provider again (the designer's edit). */
  const appSrc = uiCode(ROOT, { except: [UI_TABLE] });
  // MOVED (wording): const bandSeat = appSrc.indexOf("{PROVIDER} · lead seat") < 0 && (appSrc.match(/T\("Etiuda Studio, lead seat"\)/g) || []).length >= 2;
  const bandSeat = appSrc.indexOf("{PROVIDER} · team leader seat") < 0 && (appSrc.match(/T\("Seat on this licence"\)/g) || []).length >= 1 && (appSrc.match(/seatValue\(/g) || []).length >= 3;
  check(one && !!two && two[1] === "1900" && !keyShown && keyRuleGone && bandSeat && !breaksName && wraps && short.length === 0,
    "si39 (board 993; a node budget, not a window measure) the Team screen's Members and Asking to join tables need " + Math.round(need.members) + "px and "
    + Math.round(need.asks) + "px at their narrowest, every word whole, and the Roster's content width holds them at " + widths.join(", ") + "px ("
    + widths.map((W) => Math.round(at(W))).join(", ") + "px), the panes side by side only from " + (two ? two[1] : "?") + "px; no break-all on a name:"
    + "; no Key column in either table (was: the key never breaks):"
    + " one=" + one + " two=" + !!two + " keyShown=" + keyShown + " keyRuleGone=" + keyRuleGone + " bandSeat=" + bandSeat + " nameWhole=" + !breaksName + " wraps=" + wraps + " short=" + JSON.stringify(short));
});

/* ---- si40, the shell's own watch asks the thread to let in a known person's desk for a signed-in lead ---- */
await leg("si40", async () => {
  const calls = [];
  const thread = (verb, ...a) => { calls.push([verb].concat(a));
    return Promise.resolve(verb === "teamFacts" ? { team: { id: TEAM_ID, epoch: 1, roster: [] } }
      : verb === "watchAdmit" ? { folder: a[0], team: { id: TEAM_ID, epoch: 1 }, admitted: [], skipped: [], spent: [] } : {}); };
  const sh = await shellOn({ thread });
  const share = path.join(A5_SCRATCH, "share-si40");
  fs.mkdirSync(share, { recursive: true });
  const asks = () => calls.filter((c) => c[0] === "watchAdmit" && path.resolve(String(c[1])) === path.resolve(share));
  const drain = async () => { for (let i = 0; i < 400; i++) { const w = sh.mod.teamWatchNow(); if (w) await w; else { await new Promise((r) => setTimeout(r, 25)); if (!sh.mod.teamWatchNow()) return; } } };
  const was = answer;
  answer = (url) => (/\/person\/admit$/.test(url) ? { status: 200, body: JSON.stringify({ ok: true, admitted: ADA, person: PERSON_ADA }) }
    : /\/person\/list$/.test(url) ? { status: 200, body: JSON.stringify({ ok: true, people: [{ code: ADA, person: PERSON_ADA, signedIn: "2026-11-11" }] }) } : { status: 404, body: "{}" });
  let unsigned = -1, signed = -1, handed = null, beforeAdmit = -1, afterAdmit = -1, took = null;
  try {
    await sh.mod.makeKey();
    fs.writeFileSync(sh.file("teams.json"), JSON.stringify({ format: 1, kind: "etiuda-studio-teams",
      teams: { [TEAM_ID]: { keys: {}, folder: path.resolve(share), relay: { rt: "4d".repeat(16), url: "https://etiuda.dev" } } } }));
    await sh.mod.watchOnce(share); await drain();
    unsigned = asks().length;
    fs.writeFileSync(sh.file("licence-service.json"), JSON.stringify({ by: "signin", provider: "microsoft", signinCode: CODE1, licenceRef: "ab".repeat(16) }));
    await sh.mod.watchOnce(share); await drain();
    signed = asks().length;
    const last = asks().pop();
    handed = last ? last[4] : null;
    /* MOVED (board 1017, Studio sends no person's code): the admission is the list's, sent by the pseudonym it gave; none is typed.
       Was: the admission is the list's, by the pseudonym it gave (the shell sends the code). */
    await sh.ask("studio:people-list", TEAM_DIR);
    beforeAdmit = asks().length;
    took = await sh.ask("studio:person-admit", TEAM_DIR, PERSON_ADA, "list");
    await drain();
    afterAdmit = asks().length;
  } finally {
    answer = was;
    sh.done();
  }
  const parts = {
    unsignedLeft: unsigned === 0,
    signedAsks: signed === 1 && !!handed && handed.userData === sh.ud && handed.seatRef === undefined,
    admitLooks: !!took && took.admitted === PERSON_ADA && afterAdmit === beforeAdmit + 1,
  };
  check(Object.values(parts).every(Boolean),
    "si40 through the shell's own watch (watchOnce, under the stub of Electron): a team with no live invitation is not handed"
    + " to the thread's watchAdmit for a Studio nobody signed in to, and is for a signed-in lead, so a known person's desk or one admitted by code is let in;"
    + " an admission by code looks at the team at once: " + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" ")
    + " " + JSON.stringify([unsigned, signed, beforeAdmit, afterAdmit]));
});

/* ---- si41, Remove forgets an admission whose desk's seat was freed or ran out ------------------------------ */
await leg("si41", async () => {
  const DESK_ADA = "k-ada0ada0ada0ada0", DESK_KIT = "k-c3c3c3c3c3c3c3c3";
  const thread = (verb) => Promise.resolve(verb === "teamFacts" ? { team: { id: TEAM_ID, epoch: 1, roster: [{ id: DESK_ADA }, { id: DESK_KIT }] } }
    : verb === "removeMember" ? { removed: true, team: { id: TEAM_ID, epoch: 1 } } : {});
  const sh = await shellOn({ thread });
  let afterFreed = null, afterRunOut = null;
  try {
    await sh.mod.makeKey();
    fs.writeFileSync(sh.file("licence-service.json"), JSON.stringify({ by: "signin", provider: "microsoft", signinCode: CODE1 }));
    fs.writeFileSync(sh.file("team-people.json"), JSON.stringify({ [TEAM_ID]: { [PERSON_ADA]: { code: ADA, at: 1 }, [PERSON_KIT]: { code: KIT, at: 1 } } }));
    fs.writeFileSync(sh.file("desk-seats.json"), JSON.stringify({ [TEAM_ID]: { desks: {
      [DESK_ADA]: { state: "freed", seat: "", code: "", until: 0, freed: { seat: PERSON_ADA, at: 2 }, last: PERSON_ADA },
      [DESK_KIT]: { state: "expired", seat: "", code: "", until: 0, last: PERSON_KIT } } } }));
    await sh.ask("studio:member-remove", TEAM_DIR, TEAM_ID, DESK_ADA, true);
    afterFreed = JSON.parse(fs.readFileSync(sh.file("team-people.json"), "utf8"));
    await sh.ask("studio:member-remove", TEAM_DIR, TEAM_ID, DESK_KIT, true);
    afterRunOut = JSON.parse(fs.readFileSync(sh.file("team-people.json"), "utf8"));
  } finally { sh.done(); }
  const mine = (all) => (all && all[TEAM_ID]) || {};
  const gone = (e) => !!e && Number.isFinite(e.removed);
  const parts = { freedForgotten: !!afterFreed && gone(mine(afterFreed)[PERSON_ADA]) && !!mine(afterFreed)[PERSON_KIT] && !gone(mine(afterFreed)[PERSON_KIT]),
    runOutForgotten: !!afterRunOut && gone(mine(afterRunOut)[PERSON_KIT]) };
  check(Object.values(parts).every(Boolean),
    "si41 Remove in Members marks removed the person of the removed desk when the lead freed its seat first, or its certificate ran out,"
    + " the seat book still knowing whose the desk was: " + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" "));
});

/* ---- si42, Remove withdraws an admission by code at the service, and Free never does (decision 22) ----------------- */
await leg("si42", async () => {
  const DESK_ADA = "k-ada0ada0ada0ada0", DESK_KIT = "k-c3c3c3c3c3c3c3c3";
  const thread = (verb) => Promise.resolve(verb === "teamFacts" ? { team: { id: TEAM_ID, epoch: 1, roster: [{ id: DESK_ADA }, { id: DESK_KIT }] } }
    : verb === "removeMember" ? { removed: true, team: { id: TEAM_ID, epoch: 1 } } : {});
  const sh = await shellOn({ thread });
  const settle = async () => { for (let i = 0; i < 200; i++) {
    const w = sh.mod.withdrawNow ? sh.mod.withdrawNow() : null;
    if (w) await w; else { await new Promise((r) => setTimeout(r, 10)); if (!(sh.mod.withdrawNow && sh.mod.withdrawNow())) return; } } };
  const was = answer, sent = [];
  let reply = { status: 503, body: '{"ok":false,"reason":"unavailable"}' }, release = null, held = null;
  answer = async (url, init) => {
    const route = String(url).replace(/^.*\/v1\//, "");
    sent.push({ route, body: init && init.body ? JSON.parse(Buffer.from(init.body).toString("utf8")) : null });
    if (route === "person/withdraw") { if (held) await held; return reply; }
    if (route === "seat/free") return { status: 200, body: '{"ok":true,"freed":"desk"}' };
    return { status: 404, body: "{}" };
  };
  const withdraws = () => sent.filter((x) => x.route === "person/withdraw");
  const people = () => JSON.parse(fs.readFileSync(sh.file("team-people.json"), "utf8"))[TEAM_ID] || {};
  let freeSent = -1, freeWithdraws = -1, removed = null, whileHeld = -1, owedAfterMiss = null, afterLook = null, again = -1, body = null, signed = false;
  try {
    await sh.mod.makeKey();
    fs.writeFileSync(sh.file("licence-service.json"), JSON.stringify({ by: "signin", provider: "microsoft", signinCode: CODE1 }));
    fs.writeFileSync(sh.file("team-people.json"), JSON.stringify({ [TEAM_ID]: { [PERSON_ADA]: { code: ADA, at: 1 }, [PERSON_KIT]: { code: KIT, at: 1 } } }));
    fs.writeFileSync(sh.file("desk-seats.json"), JSON.stringify({ [TEAM_ID]: { desks: {
      [DESK_ADA]: { state: "seated", seat: PERSON_ADA, code: ADA, until: NOW + 86400000, last: PERSON_ADA },
      [DESK_KIT]: { state: "seated", seat: PERSON_KIT, code: KIT, until: NOW + 86400000, last: PERSON_KIT } } } }));
    /* Free only releases the seat: seat/free, and no withdrawal. What the Desks screen reads after it is not this leg's. */
    try { await sh.ask("studio:seat-free", TEAM_DIR, DESK_KIT); } catch { /* the stand-in thread answers the screen's read with nothing */ }
    await settle();
    freeSent = sent.filter((x) => x.route === "seat/free").length;
    freeWithdraws = withdraws().length;
    /* Remove returns while the service has not answered, the person marked removed with the withdrawal owed. */
    held = new Promise((r) => { release = r; });
    removed = await sh.ask("studio:member-remove", TEAM_DIR, TEAM_ID, DESK_ADA, true);
    for (let i = 0; i < 200 && withdraws().length === 0; i++) await new Promise((r) => setTimeout(r, 10));
    whileHeld = withdraws().length;
    body = withdraws()[0] ? withdraws()[0].body : null;
    if (body) {
      const pub = crypto.createPublicKey({ key: Buffer.concat([Buffer.from("302a300506032b6570032100", "hex"), Buffer.from(String(body.lead), "hex")]), format: "der", type: "spki" });
      signed = !!Q.personWithdrawBytes && crypto.verify(null, Buffer.from(Q.personWithdrawBytes({ person: body.person, lead: body.lead, t: body.t, removed: body.removed })), pub, Buffer.from(String(body.sig), "hex"));
    }
    held = null;
    if (release) release();
    await settle();
    owedAfterMiss = people()[PERSON_ADA];
    /* The next look asks again, and an answer clears what was owed; a look after that asks nothing. */
    reply = { status: 200, body: '{"ok":true}' };
    try { await sh.mod.watchOnce(); } catch { /* no team is watched here; the look's withdrawal is what is read */ }
    await settle();
    afterLook = people()[PERSON_ADA];
    try { await sh.mod.watchOnce(); } catch { /* as above */ }
    await settle();
    again = withdraws().length;
  } finally {
    if (release) release();
    answer = was;
    sh.done();
  }
  const parts = {
    /* MOVED 2026-12-02 (a desk's Free seat left Studio, si82): the press now has no channel, so it sends nothing at all, and still no withdrawal.
       Was: freeSent === 1. */
    freeNever: freeSent === 0 && freeWithdraws === 0,
    removeOnce: !!removed && removed.removed === true && whileHeld === 1 && !!body && body.person === PERSON_ADA
      && JSON.stringify(Object.keys(body).sort()) === '["lead","person","removed","sig","t"]' && signed,
    /* When the person was taken off, and the same when it is asked again: the service leaves them where they were put on a team since. */
    owedWhen: !!body && Number.isFinite(body.removed) && Math.abs(body.removed - body.t) <= 6 * 60000 && withdraws().every((x) => x.body && x.body.removed === body.removed),
    owedKept: !!owedAfterMiss && Number.isFinite(owedAfterMiss.removed) && owedAfterMiss.withdraw === true,
    nextLook: !!afterLook && Number.isFinite(afterLook.removed) && afterLook.withdraw === undefined && again === 2
      && withdraws().every((x) => x.body && x.body.person === PERSON_ADA),
  };
  check(Object.values(parts).every(Boolean),
    "si42 Remove of a desk whose person the lead admitted by code withdraws the admission at the service once (person/withdraw, the person's"
    + " pseudonym, signed over personWithdrawBytes), without waiting for it; not reached, it stays owed and the next look asks again; Free sends"
    + " seat/free and never a withdrawal: " + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" ") + " " + JSON.stringify([freeSent, freeWithdraws, whileHeld, again]));
});

/* ---- si56 to si58, Remove does what a lead would expect of the word (decision 27) ---------------------------------------------- */
/* The chief of staff's test: "Remove does what a lead would expect of the word, and nothing happens unseen." A signed-in lead with two
   teams, both in its teams file, the person's desks known by the seat book and their admissions by team-people.json, the
   service stood in: (a) the admission is withdrawn only when the person is left in none of this lead's teams. */
const TEAM2_ID = "t-5f1a8b02d3e4c6f7", TEAM2_DIR = "C:\\studio\\quay";
const DESK_ADA1 = "k-ada1ada1ada1ada1", DESK_ADA2 = "k-ada2ada2ada2ada2", DESK_KIT1 = "k-c3c1c3c1c3c1c3c1", DESK_KIT2 = "k-c3c2c3c2c3c2c3c2";
const DESK_DORA = "k-d0d0d0d0d0d0d0d0";
const seatedAs = (person, code) => ({ state: "seated", seat: person, code, until: NOW + 86400000, last: person });
/* `fail`, where given, is asked at each removal (its number from 1, the team, the desk) and answers an Error or nothing. An Error
   with `landed` set stands for a removal whose team file landed and whose reseal then failed: the desk is off the roster and the
   removal rejects as src/studio.mjs removeMember throws, `team` as {id, epoch} and no roster. Any other Error leaves the roster.
   `reread`, where given, answers the first teamFacts after such a landed removal, the shell's read of the roster again: "reject"
   rejects it, "no-roster" answers the team with no roster; every later read answers as usual. */
async function removeWorld(rosters, fail, reread, o = {}) {
  /* `o.names`: a name for a desk on the roster; `o.root`: the tree the shell is read from (a planted one). */
  const roster = (team) => (rosters[team] || []).map((id) => (o.names && o.names[id] ? { id, name: o.names[id] } : { id }));
  const removed = [];
  let rereadDue = false;
  const thread = (verb, dir, a2, a3, a4) => {
    const team = String(dir) === TEAM2_DIR ? TEAM2_ID : TEAM_ID;
    if (verb === "teamFacts" && rereadDue) {
      rereadDue = false;
      if (reread === "reject") return Promise.reject(Object.assign(new Error("EBUSY: resource busy or locked, open 'etiuda-team.json'"), { code: "EBUSY" }));
      return Promise.resolve({ team: { id: team, epoch: 1 + removed.length } });
    }
    if (verb === "teamFacts") return Promise.resolve({ team: { id: team, epoch: 1, roster: roster(team) } });
    if (verb === "removeMember") {
      removed.push([a3, a4]);
      const err = fail ? fail(removed.length, a3, a4) : null;
      if (err && !err.landed) return Promise.reject(err);
      rosters[a3] = (rosters[a3] || []).filter((x) => x !== a4);
      if (err) rereadDue = !!reread;
      if (err) return Promise.reject(Object.assign(err, { removed: a4, team: { id: a3, epoch: 1 + removed.length } }));
      return Promise.resolve({ removed: a4, team: { id: a3, epoch: 1 + removed.length, roster: roster(a3) } });
    }
    return Promise.resolve({});
  };
  /* The teams are on the relay and no relay is reached here: the catch-up counts as run and the move as held (a Remove on a relay team
     waits otherwise, and the service is told only of a removal that stands). Was: a Remove went ahead and told the service at once. */
  const sh = await shellOn(Object.assign({ thread, env: { STUDIO_TEST_RELAY_CAUGHT_UP: "1" } }, o.root ? { root: o.root } : {}));
  const shares = [path.join(A5_SCRATCH, "share-d27-" + shells + "-a"), path.join(A5_SCRATCH, "share-d27-" + shells + "-b")];
  shares.forEach((s) => fs.mkdirSync(s, { recursive: true }));
  await sh.mod.makeKey();
  fs.writeFileSync(sh.file("licence-service.json"), JSON.stringify({ by: "signin", provider: "microsoft", signinCode: CODE1 }));
  fs.writeFileSync(sh.file("teams.json"), JSON.stringify({ format: 1, kind: "etiuda-studio-teams", teams: {
    [TEAM_ID]: { keys: {}, folder: path.resolve(shares[0]), relay: { rt: "4e".repeat(16), url: "https://etiuda.dev" }, autoAdmit: false },
    [TEAM2_ID]: { keys: {}, folder: path.resolve(shares[1]), relay: { rt: "4f".repeat(16), url: "https://etiuda.dev" }, autoAdmit: false } } }));
  const settle = async () => { for (let i = 0; i < 200; i++) {
    const w = sh.mod.withdrawNow ? sh.mod.withdrawNow() : null;
    if (w) await w; else { await new Promise((r) => setTimeout(r, 10)); if (!(sh.mod.withdrawNow && sh.mod.withdrawNow())) return; } } };
  const stop = () => { sh.done(); };
  return { sh, removed, settle, stop, people: () => JSON.parse(fs.readFileSync(sh.file("team-people.json"), "utf8")) };
}
await leg("si56", async () => {
  const was = answer, sent = [];
  answer = async (url, init) => {
    const route = String(url).replace(/^.*\/v1\//, "");
    sent.push({ route, body: init && init.body ? JSON.parse(Buffer.from(init.body).toString("utf8")) : null });
    return route === "person/withdraw" ? { status: 200, body: '{"ok":true}' } : { status: 404, body: "{}" };
  };
  /* The two teams are on the relay, where a Remove also asks the service to take the person off that team alone (the unplace: a
     person/withdraw carrying the team, sent before the relay removal and again by the pass after it). So the withdrawal of the lead's
     admission is the call with no team, and the unplace the call with one. */
  const withdrawn = () => sent.filter((x) => x.route === "person/withdraw" && x.body && x.body.team === undefined).map((x) => x.body.person);
  const unplaced = (team) => sent.filter((x) => x.route === "person/withdraw" && x.body && x.body.team === team).map((x) => x.body.person);
  const w = await removeWorld({ [TEAM_ID]: [DESK_ADA1, DESK_KIT1], [TEAM2_ID]: [DESK_ADA2, DESK_KIT2] });
  let firstTeam = null, afterFirst = null, lastTeam = null, kitOut = null;
  try {
    /* Ada admitted by code to both teams; Kit admitted by code to the first, and on the second by a desk the watch let in. */
    fs.writeFileSync(w.sh.file("team-people.json"), JSON.stringify({ [TEAM_ID]: { [PERSON_ADA]: { code: ADA, at: 1 }, [PERSON_KIT]: { code: KIT, at: 1 } },
      [TEAM2_ID]: { [PERSON_ADA]: { code: ADA, at: 1 } } }));
    fs.writeFileSync(w.sh.file("desk-seats.json"), JSON.stringify({ [TEAM_ID]: { desks: { [DESK_ADA1]: seatedAs(PERSON_ADA, ADA), [DESK_KIT1]: seatedAs(PERSON_KIT, KIT) } },
      [TEAM2_ID]: { desks: { [DESK_ADA2]: seatedAs(PERSON_ADA, ADA), [DESK_KIT2]: seatedAs(PERSON_KIT, KIT) } } }));
    await w.sh.ask("studio:member-remove", TEAM_DIR, TEAM_ID, DESK_ADA1, true);
    await w.settle();
    firstTeam = w.people()[TEAM_ID][PERSON_ADA];
    afterFirst = withdrawn().slice();
    await w.sh.ask("studio:member-remove", TEAM2_DIR, TEAM2_ID, DESK_ADA2, true);
    await w.settle();
    lastTeam = w.people()[TEAM2_ID][PERSON_ADA];
    await w.sh.ask("studio:member-remove", TEAM_DIR, TEAM_ID, DESK_KIT1, true);
    await w.settle();
    kitOut = w.people()[TEAM_ID][PERSON_KIT];
  } finally { answer = was; w.stop(); }
  const gone = (e) => !!e && Number.isFinite(e.removed);
  const parts = {
    stillInAnother: gone(firstTeam) && firstTeam.withdraw === undefined && afterFirst.length === 0,
    leftInNone: gone(lastTeam) && JSON.stringify(withdrawn().slice(0, 1)) === JSON.stringify([PERSON_ADA]),
    byDeskElsewhere: gone(kitOut) && kitOut.withdraw === undefined && withdrawn().filter((p) => p === PERSON_KIT).length === 0,
    /* Moved for the relay: a person left on another team is taken off this one alone at the service. */
    unplacedHere: unplaced(TEAM_ID).includes(PERSON_ADA) && unplaced(TEAM_ID).includes(PERSON_KIT) && unplaced(TEAM2_ID).includes(PERSON_ADA),
  };
  check(Object.values(parts).every(Boolean),
    "si56 Remove takes a person out of that team alone while they are in another of this lead's teams, admitted there by code or on it"
    + " by a desk, and withdraws this lead's admission at the service only when they are left in none, asking it on each Remove to take them off"
    + " that relay team alone: "
    + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" ") + " " + JSON.stringify(withdrawn().map((p) => p.slice(0, 4))));
});
/* (b) Remove of a signed-in desk takes off every desk of its person on that team, and the confirmation's facts count them; a desk
   whose person is not known goes alone. */
await leg("si57", async () => {
  const was = answer;
  answer = async () => ({ status: 404, body: "{}" });
  const w = await removeWorld({ [TEAM_ID]: [DESK_ADA1, DESK_ADA2, DESK_KIT1, DESK_DORA], [TEAM2_ID]: [DESK_KIT2] });
  let shown = null, afterAda = null, afterDora = null;
  try {
    fs.writeFileSync(w.sh.file("team-people.json"), JSON.stringify({ [TEAM_ID]: { [PERSON_ADA]: { code: ADA, at: 1 }, [PERSON_KIT]: { code: KIT, at: 1 } } }));
    fs.writeFileSync(w.sh.file("desk-seats.json"), JSON.stringify({ [TEAM_ID]: { desks: { [DESK_ADA1]: seatedAs(PERSON_ADA, ADA),
      [DESK_ADA2]: { state: "freed", seat: "", code: "", until: 0, freed: { seat: PERSON_ADA, at: 2 }, last: PERSON_ADA },
      [DESK_KIT1]: seatedAs(PERSON_KIT, KIT), [DESK_DORA]: { state: "none", seat: "", code: "", until: 0 } } },
      [TEAM2_ID]: { desks: { [DESK_KIT2]: seatedAs(PERSON_KIT, KIT) } } }));
    shown = w.sh.mod.removalShownNow ? await w.sh.mod.removalShownNow(TEAM_ID, [DESK_ADA1, DESK_ADA2, DESK_KIT1, DESK_DORA].map((id) => ({ id }))) : null;
    await w.sh.ask("studio:member-remove", TEAM_DIR, TEAM_ID, DESK_ADA1, true);
    await w.settle();
    afterAda = w.removed.slice();
    await w.sh.ask("studio:member-remove", TEAM_DIR, TEAM_ID, DESK_DORA, true);
    afterDora = w.removed.slice();
  } finally { answer = was; w.stop(); }
  const parts = {
    /* Moved for board 1017: old facts carried each person's code; new: the code stays in the shell, the page told only whether they lead.
       Moved for MU5: the page is told too whether they are a co-administrator (`admin`, null where no seat list was heard). */
    counted: !!shown && JSON.stringify(shown[DESK_ADA1]) === JSON.stringify({ computers: 2, scope: "licence", lead: null, admin: null })
      && shown[DESK_ADA2] && shown[DESK_ADA2].computers === 2 && !("code" in shown[DESK_ADA2])
      && JSON.stringify(shown[DESK_KIT1]) === JSON.stringify({ computers: 1, scope: "kept", lead: null, admin: null, unplace: true }) && shown[DESK_DORA] === undefined,
    allTheirs: JSON.stringify(afterAda) === JSON.stringify([[TEAM_ID, DESK_ADA1], [TEAM_ID, DESK_ADA2]]),
    aloneUnsigned: !!afterDora && afterDora.length === 3 && JSON.stringify(afterDora[2]) === JSON.stringify([TEAM_ID, DESK_DORA]),
  };
  check(Object.values(parts).every(Boolean),
    "si57 Remove of a signed-in desk takes every desk of its person on that team off it, one removal each, its seat freed or held; a desk"
    + " not signed in goes alone; the confirmation's facts count the person's computers there and say whether this lead's admission goes:"
    + " " + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" ") + " " + JSON.stringify([shown, afterAda, afterDora]).slice(0, 400));
});
/* (b) whatever fails on the way (tau 2 of the review, verified A by the test architect's junior w): a removal whose
   team file landed and whose reseal then failed is a removal, so the person's next computer still comes off; a computer whose own
   removal fails is reported, never a reason to skip the one after it, and the reply says how many are still on the team. */
const DESK_ADA3 = "k-ada3ada3ada3ada3";
const SI57R_PARTIAL = "This team member is still on the team: some of their computers could not be taken off. Still on the team: {N}. Remove tries them again.";
await leg("si57r", async () => {
  const was = answer;
  answer = async () => ({ status: 404, body: "{}" });
  const OWED = "{NAME} is off the team. One catalog, {FILE}, has not yet been sealed again for the team as it now stands. Studio tries again by itself while it is open.";
  const owedErr = () => Object.assign(new Error("EBUSY: resource busy or locked, open 'harbour-lamps.ec'"),
    { code: "EBUSY", landed: true, resealOwed: "harbour-lamps.ec", said: { frame: OWED, vars: { NAME: "Ada", FILE: "harbour-lamps.ec" } } });
  const books = (ids) => {
    const desks = {};
    ids.forEach((id) => { desks[id] = seatedAs(PERSON_ADA, ADA); });
    desks[DESK_KIT1] = seatedAs(PERSON_KIT, KIT);
    return JSON.stringify({ [TEAM_ID]: { desks } });
  };
  const run = async (ids, fail, reread) => {
    const rosters = { [TEAM_ID]: ids.concat([DESK_KIT1]) };
    const w = await removeWorld(rosters, fail, reread);
    try {
      fs.writeFileSync(w.sh.file("team-people.json"), JSON.stringify({ [TEAM_ID]: { [PERSON_ADA]: { code: ADA, at: 1 } } }));
      fs.writeFileSync(w.sh.file("desk-seats.json"), books(ids));
      const r = await w.sh.ask("studio:member-remove", TEAM_DIR, TEAM_ID, ids[0], true);
      await w.settle();
      return { r, removed: w.removed.map((x) => x[1]), left: rosters[TEAM_ID].slice() };
    } finally { w.stop(); }
  };
  let owed = null, partial = null, rereadFails = null, rereadBare = null;
  try {
    /* The first computer's removal lands and its reseal fails; the second's goes through. */
    owed = await run([DESK_ADA1, DESK_ADA2], (n) => (n === 1 ? owedErr() : null));
    /* Three computers: the first lands with a reseal owed, the second's team file is refused (nothing landed), the third goes through. */
    partial = await run([DESK_ADA1, DESK_ADA2, DESK_ADA3], (n) => (n === 1 ? owedErr()
      : n === 2 ? Object.assign(new Error("EBUSY: resource busy or locked, open 'etiuda-team.json'"), { code: "EBUSY" }) : null));
    /* The first computer's removal lands with a reseal owed, and the shell's read of the roster again then rejects, or answers the team
       with no roster: neither can say the second computer is off, so its removal is still tried (the test architect's read of ed5b77ac). */
    rereadFails = await run([DESK_ADA1, DESK_ADA2], (n) => (n === 1 ? owedErr() : null), "reject");
    rereadBare = await run([DESK_ADA1, DESK_ADA2], (n) => (n === 1 ? owedErr() : null), "no-roster");
  } finally { answer = was; }
  const said = partial && partial.r && partial.r.said;
  const parts = {
    bothOff: !!owed && JSON.stringify(owed.removed) === JSON.stringify([DESK_ADA1, DESK_ADA2])
      && JSON.stringify(owed.left) === JSON.stringify([DESK_KIT1]),
    doneSaid: !!owed && !!owed.r && !owed.r.error && !owed.r.stillOn && owed.r.removed === DESK_ADA2,
    nextTried: !!partial && JSON.stringify(partial.removed) === JSON.stringify([DESK_ADA1, DESK_ADA2, DESK_ADA3])
      && JSON.stringify(partial.left) === JSON.stringify([DESK_ADA2, DESK_KIT1]),
    partialSaid: !!partial && !!partial.r && JSON.stringify(partial.r.stillOn) === JSON.stringify([DESK_ADA2]) && !!partial.r.error
      && !!said && said.frame === SI57R_PARTIAL && !!said.vars && said.vars.N === 1,
    rereadFails: !!rereadFails && JSON.stringify(rereadFails.removed) === JSON.stringify([DESK_ADA1, DESK_ADA2])
      && JSON.stringify(rereadFails.left) === JSON.stringify([DESK_KIT1]),
    rereadBare: !!rereadBare && JSON.stringify(rereadBare.removed) === JSON.stringify([DESK_ADA1, DESK_ADA2])
      && JSON.stringify(rereadBare.left) === JSON.stringify([DESK_KIT1]),
  };
  check(Object.values(parts).every(Boolean),
    "si57r Remove of a person takes every computer of theirs off the team whatever fails on the way: a removal that landed with a reseal"
    + " owed goes on to the next, a computer whose removal fails is reported and the next still tried, and the reply says how many"
    + " are still on it: " + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" ") + " "
    + JSON.stringify([owed && owed.removed, owed && owed.left, partial && partial.removed, partial && partial.left,
      partial && partial.r && { stillOn: partial.r.stillOn, said: partial.r.said, error: partial.r.error },
      rereadFails && rereadFails.removed, rereadBare && rereadBare.removed]).slice(0, 700));
});
/* The confirmation is drawn and names which it will be: the computers, the admission withdrawn or kept, the owner's line on a
   co-lead's lead seat, and a desk not signed in leaving alone. */
await leg("si58", async () => {
  const OWNER_SEATS = [{ code: SIGNED_CODE, you: true }, { code: KIT, you: false }];
  const drawn = async (held, removal, member) => {
    const s = await studio(held, { api: { licenceSeats: () => Promise.resolve({ error: null, seats: OWNER_SEATS, counts: null }) } });
    const roster = [{ id: DESK_ADA1, name: "Ada" }, { id: DESK_ADA2, name: "Ada" }, { id: DESK_KIT1, name: "Kit" }, { id: DESK_DORA, name: "Dora" }];
    Object.assign(s.P.S, { open: { dir: TEAM_DIR }, cover: "team", teamWant: "remove", memberGoing: member, memberName: "",
      desks: { team: { id: TEAM_ID, epoch: 1, sealed: true, relay: true, roster }, seats: { signedIn: true, desks: {}, removal } } });
    const f = s.get("teamCoverHtml");
    return f ? plainText(f()) : "";
  };
  /* Moved for board 1017: old each person's code, the owner's page finding a co-lead's among its seats; new: the page is told only whether the
     person holds a lead seat (lead, from the shell's seat list), never their code. */
  const removal = { [DESK_ADA1]: { computers: 2, scope: "licence" }, [DESK_ADA2]: { computers: 2, scope: "licence" },
    [DESK_KIT1]: { computers: 1, scope: "licence" } };
  const ada = await drawn(SIGNED, removal, DESK_ADA1);
  const kept = await drawn(SIGNED, Object.assign({}, removal, { [DESK_KIT1]: { computers: 1, scope: "kept" } }), DESK_KIT1);
  const coLeadOwner = await drawn(Object.assign({}, SIGNED, { signinOwner: true }), Object.assign({}, removal, { [DESK_KIT1]: { computers: 1, scope: "licence", lead: true } }), DESK_KIT1);
  const coLeadNot = await drawn(SIGNED, removal, DESK_KIT1);
  const dora = await drawn(SIGNED, removal, DESK_DORA);
  const parts = {
    computers: ada.indexOf("Ada leaves the team on all their computers in it at once. Computers leaving: 2.") >= 0,
    /* MOVED 2026-12-02 (the complication sweep's F one short confirmation, only the lines that differ from the ordinary
       case): the ordinary removal, one computer and this lead's admission withdrawn, says nothing beyond the name and the act. Was: "Ada is in none
       of this Studio's other teams, so your admission ... is withdrawn too" and "Kit leaves the team on their one computer in it." */
    withdrawn: ada.indexOf("withdrawn") < 0 && ada.indexOf("team leader seat") < 0,
    kept: kept.indexOf("Kit leaves the team on their one computer in it.") < 0 && kept.indexOf("Kit is still in another of this Studio's teams, so your admission of them to the licence stays.") >= 0
      && kept.indexOf("withdrawn") < 0,
    // MOVED (wording): leadSeat: coLeadOwner.indexOf("Kit's lead seat on the licence is freed too.") >= 0 && coLeadNot.indexOf("lead seat") < 0,
    leadSeat: coLeadOwner.indexOf("Kit's team leader seat on the licence becomes available too.") >= 0 && coLeadNot.indexOf("team leader seat") < 0,
    unsigned: dora.indexOf("That desk is not signed in") < 0 && dora.indexOf("computers") < 0 && dora.indexOf(tableSaid("Remove from the team: {NAME}?", { NAME: "Dora" }).en) >= 0, /* MOVED (F): was the line "That desk is not signed in, so only it leaves the team." */
  };
  check(Object.values(parts).every(Boolean),
    "si58 the Remove confirmation says which it will be: how many of the person's computers leave, whether this lead's admission is withdrawn"
    + " or stays, the owner told a co-lead's lead seat is freed, and a desk not signed in leaving alone: "
    + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" ") + " || " + ada.slice(0, 300));
});

/* ---- si59, a lead stays (decision 29 (b)) ------------------------------------------------------------------------------------- */
/* The words: "A lead who is not the owner cannot remove another lead, from the team or the licence: the screen says the
   co-lead stays and that only the licence's owner can take a lead out, and it does nothing else." seat/list names Kit's code as
   holding a lead seat; a Studio that is not the owner presses Remove on Kit's desk, then the owner's does. */
await leg("si59", async () => {
  const LEAD_LINE = tableSaid("This team member holds a team leader seat. Only").en;
  const was = answer, sent = [];
  answer = async (url, init) => {
    const route = String(url).replace(/^.*\/v1\//, "");
    sent.push(route);
    /* MOVED (board 1017, Studio sends no person's code): each seat by its pseudonym beside the code, as the service answers a co-lead now, Kit's found by the pseudonym their
       desk's certificate names. Was: each lead seat by its code alone, Kit's found by the code their desk's certificate carried. */
    /* Each seat marked a leader as the service's leader view marks it: Kit holds a lead seat. */
    if (route === "seat/list") return { status: 200, body: JSON.stringify({ ok: true, seats: [{ code: CODE1, person: "e9".repeat(32), you: true, leader: true }, { code: KIT, person: PERSON_KIT, you: false, leader: true }] }) };
    return route === "person/withdraw" ? { status: 200, body: '{"ok":true}' } : { status: 404, body: "{}" };
  };
  const run = async (owner) => {
    const w = await removeWorld({ [TEAM_ID]: [DESK_KIT1, DESK_ADA1] });
    try {
      fs.writeFileSync(w.sh.file("licence-service.json"), JSON.stringify(Object.assign({ by: "signin", provider: "microsoft", signinCode: CODE1 }, owner ? { signinOwner: true } : {})));
      fs.writeFileSync(w.sh.file("team-people.json"), JSON.stringify({ [TEAM_ID]: { [PERSON_KIT]: { code: KIT, at: 1 } } }));
      fs.writeFileSync(w.sh.file("desk-seats.json"), JSON.stringify({ [TEAM_ID]: { desks: { [DESK_KIT1]: seatedAs(PERSON_KIT, KIT), [DESK_ADA1]: seatedAs(PERSON_ADA, ADA) } } }));
      const before = [fs.readFileSync(w.sh.file("team-people.json"), "utf8"), fs.readFileSync(w.sh.file("desk-seats.json"), "utf8")];
      sent.length = 0;
      const shown = w.sh.mod.removalShownNow ? await w.sh.mod.removalShownNow(TEAM_ID, [{ id: DESK_KIT1 }, { id: DESK_ADA1 }]) : null;
      const r = await w.sh.ask("studio:member-remove", TEAM_DIR, TEAM_ID, DESK_KIT1, true);
      await w.settle();
      const after = [fs.readFileSync(w.sh.file("team-people.json"), "utf8"), fs.readFileSync(w.sh.file("desk-seats.json"), "utf8")];
      return { shown, r, removed: w.removed.slice(), sent: sent.slice(), same: before[0] === after[0] && before[1] === after[1] };
    } finally { w.stop(); }
  };
  let co = null, own = null;
  try { co = await run(false); own = await run(true); } finally { answer = was; }
  const saidOf = (r) => (r && r.said && (r.said.frame || r.said.text)) || (r && r.error) || "";
  /* The page: the one line in the confirmation's place, and no Remove to press; the owner's cover is the confirmation. */
  const drawn = async (held, member) => {
    const s = await studio(held, { api: { licenceSeats: () => Promise.resolve({ error: null, seats: [{ code: KIT, you: false }], counts: null }) } });
    Object.assign(s.P.S, { open: { dir: TEAM_DIR }, cover: "team", teamWant: "remove", memberGoing: member, memberName: "",
      desks: { team: { id: TEAM_ID, epoch: 1, sealed: true, relay: true, roster: [{ id: DESK_KIT1, name: "Kit" }] },
        seats: { signedIn: true, desks: {}, removal: { [DESK_KIT1]: { computers: 1, scope: "licence", code: KIT, lead: true } } } } });
    const f = s.get("teamCoverHtml");
    return f ? f() : "";
  };
  const coPage = await drawn(SIGNED, DESK_KIT1), ownPage = await drawn(Object.assign({}, SIGNED, { signinOwner: true }), DESK_KIT1);
  const parts = {
    known: !!co && !!co.shown && co.shown[DESK_KIT1] && co.shown[DESK_KIT1].lead === true && co.shown[DESK_ADA1].lead === false,
    nothingDone: !!co && !!co.r && !!co.r.error && saidOf(co.r) === LEAD_LINE && co.removed.length === 0 && co.same
      && !co.sent.includes("person/withdraw"),
    ownerWorks: !!own && !!own.r && !own.r.error && JSON.stringify(own.removed) === JSON.stringify([[TEAM_ID, DESK_KIT1]]) && own.sent.includes("person/withdraw"),
    pageLine: plainText(coPage).indexOf(LEAD_LINE) >= 0 && !/data-act="do-member-remove"/.test(coPage) && !/data-removal/.test(coPage),
    // MOVED (wording): ownerPage: /data-act="do-member-remove"/.test(ownPage) && plainText(ownPage).indexOf("Kit's lead seat on the licence is freed too.") >= 0
    ownerPage: /data-act="do-member-remove"/.test(ownPage) && plainText(ownPage).indexOf("Kit's team leader seat on the licence becomes available too.") >= 0
      && plainText(ownPage).indexOf(LEAD_LINE) < 0,
  };
  check(Object.values(parts).every(Boolean),
    "si59 a lead who is not the owner pressing Remove on a co-lead's desk takes nothing off the team, writes nothing and sends no withdrawal,"
    + " and is told the co-lead stays in the confirmation's place; the owner's Remove still takes the co-lead off and withdraws: "
    + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" ") + " " + JSON.stringify([co && saidOf(co.r), co && co.sent, own && own.sent, own && own.r && own.r.error]).slice(0, 400));
});

/* ---- si44 to si47: RETIRED (B1b, the key screens go: Account's Carry on from another computer went with the key's backup copy and its
   restore; the key, the teams and their keys come with the account, tests/lead-store.mjs le2 and le11): si44, "Account offers Carry on from
   another computer only signed in with no signing key ...; its press is the Signing key row's own restore, the same cover and only the
   channels studio:key-restore-pick and studio:key-restore, and then the projects on a share through the Library's own folder pick; a restore
   from the row leaves no guide"; si45, "a wrong passphrase leaves everything as it was ...; the right one restores, and neither asks the
   network anything"; si46, "the restored row in Carry on from another computer says how many relay teams came back with the copy ..."; si47,
   "Carry on from another computer draws its second step from the start, dimmed with no button and no folder; ...". The one check left of
   them: Account draws no Carry on from another computer, signed in with no key or with one. ---------------------------------------------- */
await leg("si44", async () => {
  const none = await studio(SIGNED, { host: { signing: { keyId: "", problem: null } } });
  const kept = await studio(SIGNED, { host: { signing: { keyId: "studio-9a3a782d7f8ff25b", print: "9a3a782d7f8ff25b", kept: "os", problem: null } } });
  const a = none.sx(), b = kept.sx();
  check(!/data-carry-on|acct-carry|Carry on from another computer|backup copy/.test(a + b),
    "si44 MOVED (B1b): Account draws no Carry on from another computer and names no backup copy, signed in with no key or with one");
});

/* ---- si48 to si52, the sign-in preview: the eye on the sign-in screens before any provider has a client id (the chief of staff's yes
   of 2026-11-12 08:44, with his two conditions: one double-click, and "the 'not set up yet' state must be visibly a preview ... and
   it must not survive into anything a customer gets: off by default with a leg, as you say, and the leg also proves the switch does
   nothing in a build where real client ids exist"). The words are the copywriter's. ------------------------------------------------------------------------------------------------------------ */
const PREVIEW_LINE = "Preview only. Sign-in is not set up yet, so nothing here is sent.";
const PREVIEW_PRESSED = "Sign-in is not set up yet, so nothing was sent. This is a preview.";
const PREVIEW_LINE_PL = "Tylko podgląd. Logowanie nie jest jeszcze uruchomione, więc nic stąd nie zostanie wysłane.";
const PREVIEW_PRESSED_PL = "Logowanie nie jest jeszcze uruchomione, więc nic nie wysłano. To tylko podgląd.";
const PREVIEW_HOST = { signinPreview: true };
const PREVIEW_REFUSAL = { error: PREVIEW_PRESSED, said: { frame: PREVIEW_PRESSED, vars: {}, why: "signin-preview" } };
/** The shell's host and licence answers, as [offered, preview] each, under ETIUDA_SIGNIN_PREVIEW `v` (null: absent). */
async function previewAsked(v, o = {}) {
  const sh = await shellOn(Object.assign({ env: { ETIUDA_SIGNIN_PREVIEW: v } }, o));
  try {
    const h = await sh.ask("studio:host"), l = await sh.ask("studio:licence");
    return JSON.stringify([h.signIn, !!h.signinPreview, l.signIn, !!l.signinPreview]);
  } finally { sh.done(); }
}

/* ---- si48, off by default: absent, or anything but "1", the providers offered and every surface are today's ---------------- */
await leg("si48", async () => {
  const shell = {};
  const bareTree = treeWithIds("tree-bare-si48", "", "");
  for (const [name, v] of [["absent", null], ["zero", "0"], ["word", "yes"], ["spaced", " 1"], ["on", "1"]]) shell[name] = await previewAsked(v, { root: bareTree.tree });
  const today = '[[],false,[],false]';
  /* The page with providers configured and no preview: the door, the rail's foot, Account and a paid act, none carrying the line. */
  const fresh = await studio(HELD0);
  const door = fresh.main(), inside = await studio(HAND);
  inside.P.S.screen = "project";
  inside.P.S.open = { dir: TEAM_DIR, project: { rev: 0 }, draft: { langs: [], cards: [] }, counts: { cards: 0, intents: 0, cats: 0 }, lint: { errors: 0, warnings: 0 }, editions: [], langs: { rows: [] } };
  inside.P.paint();
  const rail = inside.rail(), acct = inside.sx();
  const bare = await studio(Object.assign({}, HELD0, { signIn: [] }), { host: { signIn: [] } });
  const off = door + rail + acct + bare.main() + bare.rail() + bare.sx();
  const on = await studio(HELD0, { host: PREVIEW_HOST });
  const parts = {
    shellOff: bareTree.planted && ["absent", "zero", "word", "spaced"].every((k) => shell[k] === today),
    shellOnDiffers: shell.on === '[["microsoft","google"],true,["microsoft","google"],true]',
    pageOff: !/data-signin-preview/.test(off) && plainText(off).indexOf(PREVIEW_LINE) < 0 && /data-signin-door/.test(door) && /data-signin-foot/.test(rail)
      && /data-signin-account/.test(acct),
    pageOnDiffers: /data-signin-preview/.test(on.main()),
  };
  check(Object.values(parts).every(Boolean),
    "si48 the preview is off by default: with ETIUDA_SIGNIN_PREVIEW absent, \"0\", \"yes\" or \" 1\" the shell offers what it offers today and every"
    + " surface is drawn without the preview's line; \"1\" alone turns it on: " + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" ") + " " + JSON.stringify(shell));
});

/* ---- si49, inert with real ids: a tree whose Microsoft entry has a client id, the variable set, offers that one and no preview -- */
await leg("si49", async () => {
  const { tree, planted: once } = treeWithIds("tree-with-id", MS.clientId, "");
  const { tree: bothTree, planted: bothOnce } = treeWithIds("tree-with-both-si49", MS.clientId, GG.clientId);
  const shipped = await previewAsked("1");
  const both = await previewAsked("1", { root: bothTree });
  let host = null, lic = null, pressed = null;
  asked.length = 0;
  const sh = await shellOn({ root: tree, env: { ETIUDA_SIGNIN_PREVIEW: "1" } });
  try {
    host = await sh.ask("studio:host");
    lic = await sh.ask("studio:licence");
    pressed = await sh.ask("studio:licence-signin", "google");
  } finally { sh.done(); }
  const EMPTY = [Object.assign({}, MS, { clientId: "" }), Object.assign({}, GG, { clientId: "" })];
  const pure = [C.signInPreview(true, LIST), C.signInPreview(true, [MS, EMPTY[1]]), C.signInPreview(true, EMPTY), C.signInPreview(false, EMPTY), C.signInPreview("1", EMPTY)];
  const parts = {
    planted: once && bothOnce,
    shipped: shipped === '[["microsoft","google"],true,["microsoft","google"],true]',
    both: both === '[["microsoft","google"],false,["microsoft","google"],false]',
    host: !!host && JSON.stringify(host.signIn) === '["microsoft"]' && !host.signinPreview,
    licence: !!lic && JSON.stringify(lic.signIn) === '["microsoft"]' && !lic.signinPreview,
    press: !!pressed && !!pressed.said && pressed.said.why !== "signin-preview" && pressed.said.frame === "That sign-in provider is not offered by this Studio, so nothing was changed."
      && asked.length === 0,
    pure: JSON.stringify(pure) === "[false,false,true,false,false]",
  };
  check(Object.values(parts).every(Boolean),
    "si49 the switch is inert where a provider has a client id: the tree as shipped, started with ETIUDA_SIGNIN_PREVIEW=1, offers the preview; a tree with"
    + " both client ids, started with ETIUDA_SIGNIN_PREVIEW=1, offers both and no preview; a tree whose Microsoft entry alone carries one, started with ETIUDA_SIGNIN_PREVIEW=1, offers"
    + " Microsoft alone with no preview, and a press of Google is refused as not offered, nothing sent; signInPreview stands only when asked and none is"
    + " configured: " + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" ") + " " + JSON.stringify({ pure, host: host && host.signIn, said: pressed && pressed.said }));
});

/* ---- si50, nothing reaches out: in the preview a press opens no browser, starts no loopback, sends nothing and writes nothing -- */
await leg("si50", async () => {
  const listFiles = (dir) => {
    const out = {};
    const walk = (d) => { for (const n of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, n.name);
      if (n.isDirectory()) walk(p); else { const st = fs.statSync(p); out[path.relative(dir, p)] = st.size + ":" + st.mtimeMs; }
    } };
    walk(dir);
    return JSON.stringify(out);
  };
  const realListen = wire.identityListen;
  let listens = 0, host = null, before = "", after = "", door = null, stop = null, again = null;
  const presses = [];
  const bareTree = treeWithIds("tree-bare-si50", "", "");
  const sh = await shellOn({ root: bareTree.tree, env: { ETIUDA_SIGNIN_PREVIEW: "1" } });
  wire.identityListen = (...a) => { listens++; return realListen(...a); };
  asked.length = 0; runtimeFetches = 0;
  try {
    host = await sh.ask("studio:host");
    await sh.ask("studio:licence");
    before = listFiles(sh.ud);
    for (const id of ["microsoft", "google"]) presses.push(await sh.ask("studio:licence-signin", id));
    door = await sh.ask("studio:signin-door");
    stop = await sh.ask("studio:licence-signin-stop");
    again = await sh.ask("studio:licence-signin-again");
    after = listFiles(sh.ud);
  } finally { wire.identityListen = realListen; sh.done(); }
  const parts = {
    offered: !!host && JSON.stringify(host.signIn) === '["microsoft","google"]' && host.signinPreview === true,
    refused: presses.length === 2 && presses.every((p) => p && p.said && p.said.why === "signin-preview" && p.said.frame === PREVIEW_PRESSED),
    noBrowser: sh.opened.length === 0 && !!again && again.opened === false,
    noLoopback: listens === 0 && !!stop && stop.stopped === false,
    nothingSent: asked.length === 0 && runtimeFetches === 0,
    nothingWritten: before !== "" && before === after && !!door && door.closed === true,
  };
  check(Object.values(parts).every(Boolean),
    "si50 in the preview a press of either provider is answered that sign-in is not set up yet, with no browser opened, no loopback started, no request"
    + " sent and no file written in Studio's folder, Not now included: " + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" ")
    + " " + JSON.stringify({ said: presses.map((p) => p && p.said), listens, asked: asked.length, opened: sh.opened.length }));
});

/* ---- si51, visibly a preview: the line in the screen itself on every sign-in surface drawn, and the press's line in its place -- */
await leg("si51", async () => {
  const has = (h) => /data-signin-preview/.test(h) && plainText(h).indexOf(PREVIEW_LINE) >= 0;
  const d = await studio(HELD0, { host: PREVIEW_HOST, api: { licenceSignIn: () => Promise.resolve(JSON.parse(JSON.stringify(PREVIEW_REFUSAL))) } });
  const door = d.main();
  await d.press("lic-signin", { "data-v": "google" });
  const pressed = d.main();
  const head = (/<h2 data-signin-fact>([^<]*)<\/h2>/.exec(pressed) || [])[1] || "";
  const a = await studio(HAND, { host: Object.assign({ signinDoor: true }, PREVIEW_HOST), api: { licenceSignIn: () => Promise.resolve(JSON.parse(JSON.stringify(PREVIEW_REFUSAL))) } });
  const acct = a.sx();
  await a.press("lic-signin", { "data-v": "microsoft" });
  const acctPressed = a.sx();
  const tm = await teamOn(HAND, { host: PREVIEW_HOST });
  tm.P.S.screen = "project"; tm.P.paint();
  const teamRail = tm.rail();
  const pl = await studio(HELD0, { lang: "pl", host: PREVIEW_HOST, api: { licenceSignIn: () => Promise.resolve(JSON.parse(JSON.stringify(PREVIEW_REFUSAL))) } });
  const plDoor = plainText(pl.main());
  await pl.press("lic-signin", { "data-v": "microsoft" });
  const plHead = plainText((/<h2 data-signin-fact>([^<]*)<\/h2>/.exec(pl.main()) || [])[1] || "").trim();
  const parts = {
    door: has(door) && !/data-signin-preview/.test(pressed),
    pressed: plainText(head).trim() === PREVIEW_PRESSED && plainText(pressed).indexOf("The sign-in did not finish") < 0,
    rail: has(teamRail),
    account: has(acct) && !/data-signin-preview/.test(acctPressed) && /<b data-signin-fact>Sign-in is not set up yet, so nothing was sent\. This is a preview\.<\/b>/.test(acctPressed),
    polish: plDoor.indexOf(PREVIEW_LINE_PL) >= 0 && plHead === PREVIEW_PRESSED_PL && plDoor.indexOf(PREVIEW_LINE) < 0,
  };
  check(Object.values(parts).every(Boolean),
    "si51 the preview is visibly a preview: its line stands in the screen itself on the door, the rail's foot, Account and each paid act's sentence, and a"
    + " press shows the line that nothing was sent as the place's heading; Polish too: " + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" ")
    + " " + JSON.stringify({ head, plHead }));
});

/* ---- si52, not shipped: the double-click is outside the packaged files, and starts the installed Studio with the variable alone -- */
await leg("si52", async () => {
  const { minimatch } = require("minimatch");
  const cfgAt = path.join(ROOT, "electron-builder.js");
  delete require.cache[cfgAt];
  const cfg = require(cfgAt);
  /* electron-builder's files: in order, a pattern including and a "!" pattern excluding what it matches. */
  const shipped = (p) => { let inc = false; for (const pat of cfg.files) { const neg = pat.startsWith("!"); if (minimatch(p, neg ? pat.slice(1) : pat, { dot: true })) inc = !neg; } return inc; };
  const cmdAt = path.join(ROOT, "tools", "signin-preview.cmd");
  const text = fs.existsSync(cmdAt) ? fs.readFileSync(cmdAt, "utf8") : "";
  /* Read, never run: run, it would start the installed Studio. Its statements in this order, the variable set once and only for
     the process it starts (no setx, no registry), and one start. */
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !/^rem\b/i.test(l) && l !== "@echo off");
  const ORDER = ["setlocal", 'set "EXE=%LOCALAPPDATA%\\Programs\\Etiuda Studio\\Etiuda Studio.exe"',
    'if not exist "%EXE%" set "EXE=%ProgramFiles%\\Etiuda Studio\\Etiuda Studio.exe"', 'if not exist "%EXE%" exit /b 1',
    'if /i "%~1"=="--where" exit /b 0', 'set "ETIUDA_SIGNIN_PREVIEW=1"', 'start "" "%EXE%"', "endlocal"];
  const at = ORDER.map((s) => lines.indexOf(s));
  const parts = {
    exists: !!text,
    notShipped: !shipped("tools/signin-preview.cmd"),
    matcherHasTeeth: shipped("src/licence-client.mjs") && shipped("ui/app.js") && shipped("shell/main.js") && !shipped("engine/pinned/shell/main.js") && !shipped("tools/package.mjs"),
    order: at.every((i, k) => i >= 0 && (k === 0 || i > at[k - 1])),
    oneStart: lines.filter((l) => /(^|[&|(]\s*)start\s/i.test(l)).length === 1 && lines.filter((l) => /ETIUDA_SIGNIN_PREVIEW/.test(l)).length === 1
      && !lines.some((l) => /\b(setx|reg)\b/i.test(l)),
  };
  check(Object.values(parts).every(Boolean),
    "si52 tools/signin-preview.cmd is outside electron-builder's files (the matcher includes src, ui and the shell and excludes what the list excludes),"
    + " starts the installed Studio, per-user first, then all-users, and sets ETIUDA_SIGNIN_PREVIEW=1 for that start alone: "
    + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" ") + " " + JSON.stringify(at));
});

/* ---- si53, the preview's line as the product designer placed it (her edits to the built screens, 2026-11-12) -------------- */
await leg("si53", async () => {
  const LINE = /<p class="si-cap si-preview" data-signin-preview><b>Preview only\.<\/b> <span>Sign-in is not set up yet, so nothing here is sent\.<\/span><\/p>/;
  const d = await studio(HELD0, { host: PREVIEW_HOST, api: { licenceSignIn: () => Promise.resolve(JSON.parse(JSON.stringify(PREVIEW_REFUSAL))) } });
  const door = d.main();
  await d.press("lic-signin", { "data-v": "google" });
  const pressed = d.main();
  const a = await studio(HELD0, { host: Object.assign({ signinDoor: true }, PREVIEW_HOST) });
  const acct = a.sx();
  const pl = await studio(HELD0, { lang: "pl", host: PREVIEW_HOST });
  const left = (h) => { const m = /<div class="l">([\s\S]*?)<div class="r">/.exec(h); return m ? m[1] : null; };
  const right = (h) => { const at = h.indexOf('<div class="r">'); return at < 0 ? "" : h.slice(at); };
  const r = right(door), pr = right(pressed);
  const css = fs.readFileSync(path.join(ROOT, "ui", "index.html"), "utf8").replace(/\s+/g, " ");
  const has = (rule) => css.indexOf(rule) >= 0;
  const parts = {
    form: LINE.test(door) && LINE.test(acct)
      && /<b>Tylko podgląd\.<\/b> <span>Logowanie nie jest jeszcze uruchomione, więc nic stąd nie zostanie wysłane\.<\/span>/.test(pl.main()),
    leftEmpty: left(door) !== null && !/data-signin-preview/.test(left(door)) && left(pressed) !== null && !/data-signin-preview/.test(left(pressed)),
    /* Moved for the sign-in screens' redesign: the right column's first run is the buttons and the line under them, so the preview's line
       stands first, over the buttons (was: after the panel's line and before the caption "Microsoft: ...", which stood over the buttons). */
    rightOrder: /^<div class="r"><p class="si-cap si-preview" data-signin-preview>[\s\S]*?<\/p><div class="si-provs">[\s\S]*?<\/div><p class="si-cap">A work, school or personal account\.<\/p>/.test(r)
      && r.indexOf("data-signin-preview") < r.indexOf('class="si-provs'),
    pressedAlone: /<h2 data-signin-fact>[^<]*<\/h2><div class="si-acts"/.test(pr) && !/data-signin-preview/.test(pr),
    acctBeforeButtons: /<div><p class="si-cap si-preview" data-signin-preview>[\s\S]*?<\/p><div class="si-provs row">/.test(acct),
    look: has(".si-cap.si-preview b{color:var(--ink);font-weight:600}") && !/\.si-cap\.si-preview\{[^}]*font-weight:600/.test(css),
    /* Moved with it: first in the column it keeps 10 px below (was: "#main .si-door .r .si-preview + .si-cap{margin:0 0 10px}"). */
    doorSpace: has("#main .si-door .r .lede + .si-cap.si-preview{margin:12px 0 10px}") && has("#main .si-door .r > .si-preview:first-child{margin:0 0 10px}"),
    acctMeasure: has(".sx-row.si-top .si-preview{max-width:none;margin:10px 0 10px}"),
  };
  check(Object.values(parts).every(Boolean),
    "si53 the preview's line is one line in the caption's size, \"Preview only.\" in the ink at 600 and the rest at the caption's own weight; on the door it"
    + " stands in the right panel between its line and the providers' caption (under the heading after a press), 12 px above and 10 px below, nothing in"
    + " the left column; in Account before the buttons at the card's full measure, 10 px below: " + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" "));
});

/* ---- si54, the Team screen's panes stand one above the other to 2008, 2062, 2116 or 2170px where the corner's discs take 186 to 348px - */
await leg("si54", async () => {
  const css = fs.readFileSync(path.join(ROOT, "ui", "index.html"), "utf8").replace(/\s+/g, " ");
  /* The gutter is --disc-room: 186, 240 or 294px with three, four or five discs (Import, Publish and New card always stand; Review and the
     backup disc come and go), against the 78px of the one disc the two-pane split at 1900px was measured with: it needs 108, 162 or 216px
     more window, so the panes stay stacked to 2008, 2062 or 2116px. */
  /* MOVED (board 1018, G, the editors' host): the editors' one button stands in the corner while an editor is minimised, so the corner
     holds six discs at most, 348px, and the panes stay stacked to 2170px as well. Was: three, four or five, to 2116px. */
  const stacked = css.indexOf("@media (min-width:1900px) and (max-width:2007.98px){ body:is([data-discs=\"3\"],[data-discs=\"4\"],[data-discs=\"5\"],[data-discs=\"6\"]) .cols.team-cols{grid-template-columns:minmax(0,1fr)} }") >= 0
    && css.indexOf("@media (min-width:1900px) and (max-width:2061.98px){ body:is([data-discs=\"4\"],[data-discs=\"5\"],[data-discs=\"6\"]) .cols.team-cols{grid-template-columns:minmax(0,1fr)} }") >= 0
    && css.indexOf("@media (min-width:1900px) and (max-width:2115.98px){ body:is([data-discs=\"5\"],[data-discs=\"6\"]) .cols.team-cols{grid-template-columns:minmax(0,1fr)} }") >= 0
    && css.indexOf("@media (min-width:1900px) and (max-width:2169.98px){ body[data-discs=\"6\"] .cols.team-cols{grid-template-columns:minmax(0,1fr)} }") >= 0;
  const rooms = ["3", "4", "5", "6"].map((n) => { const m = new RegExp('body\\[data-discs="' + n + '"\\]\\{--disc-room:(\\d+)px\\}').exec(css); return m ? Number(m[1]) : NaN; });
  const enough = [2008, 2062, 2116, 2170].every((w, i) => 1900 + (rooms[i] - 78) <= w);
  check(stacked && enough, "si54 with three to six corner discs the Team screen's panes stand one above the other below 2008, 2062, 2116 and 2170px, the 1900px split"
    + " being measured with one disc's 78px: stacked=" + stacked + " rooms=" + JSON.stringify(rooms) + " enough=" + enough);
});

/* ---- si55, the preview's press: its heading says it once, its way on is Back, and nothing stopped (the designer's second shots) -- */
await leg("si55", async () => {
  const press = async (lang, host) => {
    const s = await studio(HELD0, { lang, host: Object.assign({}, PREVIEW_HOST, host || {}), api: { licenceSignIn: () => Promise.resolve(JSON.parse(JSON.stringify(PREVIEW_REFUSAL))) } });
    await s.press("lic-signin", { "data-v": "microsoft" });
    return s;
  };
  const d = await press("en"), door = d.main();
  const left = (/<div class="l">([\s\S]*?)<div class="r">/.exec(door) || [])[1] || "";
  const right = door.slice(Math.max(0, door.indexOf('<div class="r">')));
  await d.press("door-open");
  const back = d.main();
  const a = await studio(HAND, { lang: "en", host: Object.assign({ signinDoor: true }, PREVIEW_HOST), api: { licenceSignIn: () => Promise.resolve(JSON.parse(JSON.stringify(PREVIEW_REFUSAL))) } });
  a.sx();
  await a.press("lic-signin", { "data-v": "microsoft" });
  const acct = a.sx();
  const pl = await press("pl"), plMain = pl.main(), plRight = plMain.slice(Math.max(0, plMain.indexOf('<div class="r">')));
  const parts = {
    once: !/data-signin-preview/.test(door) && plainText(door).split("This is a preview.").length === 2,
    back: /<div class="si-acts" style="margin-top:0"><button class="btn sm" data-act="door-open">Back<\/button><\/div>/.test(right) && !/Try again|class="btn sm solid"/.test(right),
    backToChoice: /data-act="lic-signin" data-v="google"/.test(back) && !/data-signin-fact/.test(back) && /data-signin-preview/.test(back),
    /* Moved for the sign-in screens' redesign: the left column holds no steps, only the rule and the press (was: "What happens" with plain
       numbers). */
    nothingStopped: /data-door-rule/.test(left) && /data-act="door-more"/.test(left) && !/si-steps|class="(stop|done|now)"/.test(left) && !/Where it stopped|What happens/.test(left),
    acctOnce: !/data-signin-preview/.test(acct) && !/si-dot/.test(acct) && /<b data-signin-fact>Sign-in is not set up yet, so nothing was sent\. This is a preview\.<\/b>/.test(acct),
    polish: /data-act="door-open">Wstecz<\/button>/.test(plRight),
  };
  check(Object.values(parts).every(Boolean), "si55 the preview's press says it once, in its heading, with no preview line under it, on the door and in Account; its one act is"
    + " an ordinary Back to the providers; the left column stays What happens with plain numbers and Account draws no amber dot, since nothing stopped: "
    + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" "));
});

/* ---- si60 to si66: Google's client secret (board 980, port of desk's ds13) ------------------------------------------- */
const STAND_IN = "stand-in-not-a-secret";
const SECRET_VAR = "ETIUDA_GOOGLE_CLIENT_SECRET";
const formOf = (buf) => new URLSearchParams(buf.toString());

/* si60: The tree holds no secret: the provider table's clientSecret is "" and a configured table offers none */
await leg("si60", async () => {
  const providers = C.SIGN_IN_PROVIDERS || [];
  const ids = providers.map((p) => p.id);
  const tableEmpty = ids.length === 2 && providers.every((p) => Object.prototype.hasOwnProperty.call(p, "clientSecret") && p.clientSecret === "");
  const offered = C.signInProviders(LIST);
  const offeredEmpty = offered.length === 2 && offered.every((p) => p.clientSecret === "");
  check(tableEmpty && offeredEmpty,
    "si60 the tree holds no client secret: every provider's clientSecret is \"\" and a configured table offers none: "
    + JSON.stringify({ tableEmpty, offeredEmpty, providers: providers.map((p) => ({ id: p.id, secret: p.clientSecret })) }));
});

/* si61: Sent only when present: code exchange and refresh carry client_secret with stand-in set, and not without.
   THE STAND-IN LOOPBACK ANSWERS WHEN THE BROWSER HAS BEEN SENT, as si63's does: `caught` settles with the reply the stand-in browser
   made in openPage. It once settled on a 5 ms timer started at listen, which raced signInFlow's work between listen and openPage; under
   load the timer won and the flow saw no code (flowOk=false askedHasSecret=false, 2026-11-22). laggedOk holds it with the browser late. */
await leg("si61", async () => {
  const pending = { redirect: "http://127.0.0.1:50000", verifier: "v".repeat(43) };
  const G_SECRET = Object.assign({}, GG, { clientSecret: STAND_IN });
  const code = formOf(C.codeForm(G_SECRET, pending, "c1")), refresh = formOf(C.refreshForm(G_SECRET, "rt"));
  const plainCode = C.codeForm(GG, pending, "c1").toString(), plainRefresh = C.refreshForm(GG, "rt").toString();
  const emptyCode = C.codeForm(Object.assign({}, GG, { clientSecret: "" }), pending, "c1").toString();
  const wantCode = new URLSearchParams({ client_id: GG.clientId, grant_type: "authorization_code", code: "c1",
    redirect_uri: pending.redirect, code_verifier: pending.verifier }).toString();
  const wantRefresh = new URLSearchParams(Object.assign({ client_id: GG.clientId, grant_type: "refresh_token", refresh_token: "rt" },
    GG.refreshScope ? { scope: GG.refreshScope } : {})).toString();

  const offered = C.signInProviders(LIST, { google: STAND_IN, microsoft: STAND_IN });
  const byTable = C.signInProviders([Object.assign({}, GG, { clientSecret: STAND_IN + "-table" })], { google: STAND_IN });

  /* `lag` delays the stand-in browser by that many ms, standing in for a loaded machine between listen and openPage (si63's
     lesson of 2026-11-13): the flow must come back the same whatever the lag. */
  const flow = async (lag) => {
    let asked = null, authorizeUrl = "", reply = null;
    const io = {
      openPage: async (url) => {
        if (lag) await new Promise((r) => setTimeout(r, lag));
        authorizeUrl = url;
        const q = new URL(url).searchParams;
        io.loopQ = "?state=" + encodeURIComponent(q.get("state")) + "&code=abc";
        if (reply) reply(io.loopQ);
        return true;
      },
      tokenAsk: async (url, form) => {
        asked = formOf(form);
        return { status: 200, bytes: Buffer.from(JSON.stringify({ id_token: jwt({ iss: GG.issuer, aud: GG.clientId, exp: Math.floor(NOW / 1000) + 3600, nonce: io.nonce }) })) };
      },
      listen: async () => {
        const caught = new Promise((a) => { reply = a; });
        return { port: 49999, caught, close: () => {} };
      },
      ask: async () => ({ status: 200, bytes: Buffer.from(JSON.stringify({ ok: true })) }),
      seal: () => "",
      page: () => "",
      rand: (n) => Buffer.alloc(n, 1),
    };
    const pendingReq = await C.authorizeRequest(offered.find((p) => p.id === "google"), 49999, open.public, io.rand);
    io.nonce = pendingReq.nonce;
    const got = await C.signInFlow(io, offered.find((p) => p.id === "google"), open, () => NOW);
    return { got, asked, authorizeUrl };
  };
  const { got, asked, authorizeUrl } = await flow(0);
  const lagged = await flow(30);

  const parts = {
    codeHasSecret: code.get("client_secret") === STAND_IN,
    refreshHasSecret: refresh.get("client_secret") === STAND_IN,
    codeVerifier: code.get("code_verifier") === pending.verifier,
    plainCodeMatch: plainCode === wantCode,
    plainRefreshMatch: plainRefresh === wantRefresh,
    emptyCodeMatch: emptyCode === wantCode,
    googleGetsSecret: offered.find((p) => p.id === "google").clientSecret === STAND_IN,
    msNoSecret: offered.find((p) => p.id === "microsoft").clientSecret === "",
    byTableWins: byTable[0].clientSecret === STAND_IN + "-table",
    flowOk: got.answer && got.answer.ok === true,
    askedHasSecret: !!asked && asked.get("client_secret") === STAND_IN,
    authorizeNoSecret: authorizeUrl.indexOf(STAND_IN) < 0,
    laggedOk: !!lagged.got.answer && lagged.got.answer.ok === true && !!lagged.asked && lagged.asked.get("client_secret") === STAND_IN,
  };
  check(Object.values(parts).every(Boolean),
    "si61 client_secret goes with Google's code exchange and refresh only where a secret is present, and without one every byte is as before: "
    + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" "));
});

/* si62: Package file read: {format: 1, google} gives Google's secret; anything else gives none */
await leg("si62", async () => {
  if (typeof C.signinSecretRead !== "function") {
    check(false, "si62 C.signinSecretRead is not a function");
    return;
  }
  const r = (t) => C.signinSecretRead(t);
  const ok = r(JSON.stringify({ format: 1, google: STAND_IN }));
  const spaced = "has a space", short = "short";
  const parts = {
    file: C.SIGNIN_SECRET_FILE === "signin-secret.json",
    okGoogle: ok.google === STAND_IN,
    okKeys: Object.keys(ok).join() === "google",
    noSpaced: Object.keys(r(JSON.stringify({ format: 1, google: spaced }))).length === 0,
    noShort: Object.keys(r(JSON.stringify({ format: 1, google: short }))).length === 0,
    noFmt2: Object.keys(r(JSON.stringify({ format: 2, google: STAND_IN }))).length === 0,
    noMs: Object.keys(r(JSON.stringify({ format: 1, microsoft: STAND_IN }))).length === 0,
    noEmpty: Object.keys(r("")).length === 0,
    noGarbage: Object.keys(r("not json")).length === 0,
    noArray: Object.keys(r("[]")).length === 0,
    shippedNoSecret: C.SIGN_IN_PROVIDERS.length === 2 && C.SIGN_IN_PROVIDERS.every((p) => p.clientSecret === "") && C.signInProviders().length === 0,
    defaultNoSecret: C.signInProviders(LIST).find((p) => p.id === "google").clientSecret === "",
  };
  check(Object.values(parts).every(Boolean),
    "si62 the package's signin-secret.json gives Google's secret where it is {format: 1, google} of a secret's shape, and nothing else: "
    + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" "));
});

/* si63: Never logged: stand-in secret in token forms and in no log, report, service body or outcome.
   THE STAND-IN LOOPBACK ANSWERS WHEN THE BROWSER HAS BEEN SENT, as a real one does: its `caught` settles with the reply the stand-in
   browser made in openPage. It once settled on a 5 ms timer started at listen, which raced signInFlow's own work between listen and
   openPage (authorizeRequest's keys and signature): on a loaded machine the timer won, the reply was empty, and the flow ended with
   no token form, so si63 went red at random (2 of 6 runs on the fold's tree, 2026-11-13). si63p plants that lag and holds both
   shapes: the timer's red every time, this one green. `lag` delays the stand-in browser by that many ms; `shape` "timer" is the
   old stand-in, kept only for si63p. */
async function si63Run(shape, lag) {
  const said = [], saved = {};
  for (const m of ["log", "error", "warn", "info", "debug"]) {
    saved[m] = console[m];
    console[m] = (...a) => { said.push(a.map(String).join(" ")); };
  }
  const forms = [], posted = [], urls = [];
  let first = null, renewed = null;
  const G_SECRET = Object.assign({}, GG, { clientSecret: STAND_IN });
  try {
    let reply = null;
    const io = {
      listen: async () => {
        let yes; const caught = new Promise((a) => { yes = a; });
        if (shape === "timer") setTimeout(() => yes(io.loopQ), 5);
        else reply = yes;
        return { port: 49998, caught, close: () => {} };
      },
      openPage: async (url) => {
        if (lag) await new Promise((r) => setTimeout(r, lag));
        const q = new URL(url).searchParams;
        io.loopQ = "?state=" + encodeURIComponent(q.get("state")) + "&code=abc";
        io.nonce = q.get("nonce");
        if (reply) reply(io.loopQ);
        return true;
      },
      tokenAsk: async (url, form) => {
        urls.push(url);
        forms.push(form.toString());
        return { status: 200, bytes: Buffer.from(JSON.stringify({ id_token: jwt({ iss: GG.issuer, aud: GG.clientId, exp: Math.floor(NOW / 1000) + 3600, nonce: io.nonce }), refresh_token: "rt-1" })) };
      },
      ask: async (route, bytes) => {
        posted.push(bytes.toString("utf8"));
        return { status: 200, bytes: Buffer.from(JSON.stringify({ ok: true })) };
      },
      seal: (t) => t ? "SEALED:" + t : "",
      unseal: (x) => String(x || "").replace(/^SEALED:/, ""),
      page: () => "",
      rand: (n) => Buffer.alloc(n, 2),
    };
    first = await C.signInFlow(io, G_SECRET, open, () => NOW);
    io.nonce = undefined;
    renewed = await C.renewSignIn(io, G_SECRET, open, "SEALED:rt-1", () => NOW);
  } finally {
    for (const m of Object.keys(saved)) console[m] = saved[m];
  }
  const bodies = posted.map((b) => Object.keys(JSON.parse(b)).sort().join());
  const prints = (fs.readFileSync(path.join(ROOT, "shell", "main.js"), "utf8")
    + fs.readFileSync(path.join(ROOT, "src", "licence-client.mjs"), "utf8")).split("\n")
    .filter((l) => /console\.(log|error|warn|info|debug)\(/.test(l));
  const parts = {
    formsLength: forms.length === 2,
    formsHaveSecret: forms.length === 2 && forms.every((f) => formOf(f).get("client_secret") === STAND_IN),
    urlsGoogleToken: urls.every((u) => u === "https://oauth2.googleapis.com/token"),
    postedLength: posted.length === 2,
    /* MOVED (a key's own proof): each body names this computer's platform, signed. */
    serviceBodiesUnchanged: bodies.join("|") === "idToken,lead,platform,provider,seed,sig,t|idToken,lead,platform,provider,sig,t",
    firstOk: first && first.answer && first.answer.ok === true,
    renewedOk: renewed && renewed.answer && renewed.answer.ok === true,
    printsClean: !prints.some((l) => /client_secret|clientSecret|signinPacked/i.test(l)),
    secretNotLeaked: [said.join("\n"), posted.join("\n"), JSON.stringify(first), JSON.stringify(renewed)].every((t) => t.indexOf(STAND_IN) < 0),
  };
  return parts;
}
await leg("si63", async () => {
  const parts = await si63Run("reply", 0);
  check(Object.values(parts).every(Boolean),
    "si63 the stand-in secret is in the token forms and in no printed line, no licence service body (whose names are unchanged), no kept file, no outcome: "
    + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" "));
});

/* si63p, the plant on si63's race: the stand-in browser 30 ms late, as a loaded machine makes it. The old timer stand-in loses the
   race every time (no token form), and si63's own stand-in, which settles on the reply, still passes. */
await leg("si63p", async () => {
  const timer = await si63Run("timer", 30), replyShape = await si63Run("reply", 30);
  const parts = { timerRed: timer.formsLength === false && timer.firstOk !== true, replyGreen: Object.values(replyShape).every(Boolean) };
  check(Object.values(parts).every(Boolean),
    "si63p a 30 ms lag before the stand-in browser's reply turns the old 5 ms timer stand-in red and leaves si63's reply-settled stand-in green: "
    + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" "));
});

/* si64: The shell reads the package's file once at start, installed, beside the asar, and from no variable, IPC or page */
await leg("si64", async () => {
  const mainText = fs.readFileSync(path.join(ROOT, "shell", "main.js"), "utf8");
  const reads = mainText.split("\n").filter((l) => /SIGNIN_SECRET_FILE/.test(l) && /readFileSync/.test(l));
  const parts = {
    readsOnce: reads.length === 1,
    pattern: reads.length === 1 && /^if \((?:PACKAGED|INSTALLED)\) \{ try \{ signinPacked = signinSecretRead\(fs\.readFileSync\(path\.join\(String\(process\.resourcesPath \|\| ""\), SIGNIN_SECRET_FILE\), "utf8"\)\); \}/.test(reads[0].trim()),
    /* A development tree's one other assignment, from ETIUDA_GOOGLE_CLIENT_SECRET in the else of the packaged read, is
       tests/signin-lab.mjs sl6's (the sign-in lab seam, 2026-11-12); installed, only the file's. */
    assignOnce: (mainText.replace(/^else \{ const lab = require\(path\.join\(ROOT, "src", "signin-lab\.cjs"\)\); const g = lab\.devGoogleSecret\([^\n]*\n/m, "")
      .match(/(?<!let )signinPacked = /g) || []).length === 1,
    noEnvRead: !new RegExp("process\\.env\\b[^\\n]*" + SECRET_VAR).test(mainText),
    noIpc: !/ipcMain\.(on|handle)\([^\n]*secret/i.test(mainText),
  };
  check(Object.values(parts).every(Boolean),
    "si64 the shell reads the package's file once at start, installed, beside the asar, and from no variable, IPC or page: "
    + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" ") + " reads=" + reads.length);
});

/* si65: The package step: writes nothing and says absent without the variable, writes the file and says present with it, never the value; the file is git-ignored and copied only when set */
await leg("si65", async () => {
  let STEP = null;
  try { STEP = require(path.join(ROOT, "tools", "signin-secret.cjs")); } catch { STEP = null; }
  if (!STEP) {
    check(false, "si65 tools/signin-secret.cjs could not be loaded");
    return;
  }
  const lab = fs.mkdtempSync(path.join(os.tmpdir(), "etiuda-studio-signin-secret-"));
  try {
    const out = path.join(lab, "dist"), at = STEP.signinSecretAt(out);
    const absent = STEP.signinSecretStep({}, out);
    const wroteNothing = !fs.existsSync(at) && !fs.existsSync(path.dirname(at));
    const present = STEP.signinSecretStep({ [SECRET_VAR]: STAND_IN }, out);
    const text = fs.existsSync(at) ? fs.readFileSync(at, "utf8") : "";
    let readBack = "";
    try { readBack = JSON.parse(text).google; } catch {}
    const stale = STEP.signinSecretStep({ [SECRET_VAR]: "" }, out);
    const spaced = "has a space";
    let refused = "";
    try { STEP.signinSecretStep({ [SECRET_VAR]: spaced }, out); } catch (e) { refused = String(e && e.message); }
    const res = path.join(lab, "resources");
    fs.mkdirSync(res);
    const sumAbsent = STEP.signinSecretSummary(res);
    fs.writeFileSync(path.join(res, STEP.SIGNIN_SECRET_FILE), text);
    const sumPresent = STEP.signinSecretSummary(res);

    const cfgWith = (v) => {
      const env = Object.assign({}, process.env, { ETIUDA_STUDIO_DIST: out });
      delete env[SECRET_VAR];
      if (v !== null) env[SECRET_VAR] = v;
      const r = spawnSync(process.execPath, ["-e", "const c = require(\"./electron-builder.js\"); process.stdout.write(JSON.stringify([c.win.extraResources, c.linux.extraResources]))"],
        { cwd: ROOT, env, encoding: "utf8" });
      try { return JSON.parse(r.stdout); } catch { return null; }
    };
    const off = cfgWith(null), on = cfgWith(STAND_IN);
    const entry = { from: at, to: STEP.SIGNIN_SECRET_FILE };
    const J = JSON.stringify;
    const ignored = (p) => spawnSync("git", ["check-ignore", "-q", p], { cwd: ROOT }).status === 0;

    const parts = {
      varName: STEP.SIGNIN_SECRET_VAR === SECRET_VAR,
      fileName: STEP.SIGNIN_SECRET_FILE === "signin-secret.json",
      absentStep: absent === "Google sign-in secret: absent",
      wroteNothing,
      presentStep: present === "Google sign-in secret: present",
      readBack: readBack === STAND_IN,
      staleStep: stale === "Google sign-in secret: absent" && !fs.existsSync(at),
      badShapeRefused: !!refused && refused.indexOf(spaced) < 0 && !fs.existsSync(at),
      summaryAbsent: sumAbsent === "Google sign-in secret: absent",
      summaryPresent: sumPresent === "Google sign-in secret: present",
      winMatches: !!off && !!on && J(on[0]) === J(off[0].concat([entry])),
      linuxMatches: !!off && !!on && J(on[1]) === J(off[1].concat([entry])),
      offClean: !J(off).includes(STEP.SIGNIN_SECRET_FILE),
      onClean: !J(on).includes(STAND_IN),
      fileIgnored: ignored("dist/.signin/" + STEP.SIGNIN_SECRET_FILE) || ignored(".signin/" + STEP.SIGNIN_SECRET_FILE),
      toolNotIgnored: !ignored("tools/signin-secret.cjs"),
    };
    check(Object.values(parts).every(Boolean),
      "si65 the package step writes nothing and says absent without the variable, writes the file and says present with it, never the value; the file is git-ignored and copied only when set: "
      + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" "));
  } finally {
    fs.rmSync(lab, { recursive: true, force: true });
  }
});

/* si66: No tracked file carries a client secret's prefix or a client secret written as a value */
await leg("si66", async () => {
  const ls = spawnSync("git", ["ls-files", "-z"], { cwd: ROOT, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  const files = ls.status === 0 ? ls.stdout.split("\0").filter(Boolean) : [];
  const SECRET_SHAPES = [
    new RegExp("GOC" + "SPX-[A-Za-z0-9_-]{8,}"),
    /\b(?:client_secret|clientSecret|ETIUDA_GOOGLE_CLIENT_SECRET)\b["']?\s*[:=]\s*["']([^"'\s]+)["']/g
  ];
  function secretsIn(text) {
    const hits = [];
    if (SECRET_SHAPES[0].test(text)) hits.push("prefix");
    for (const m of text.matchAll(SECRET_SHAPES[1])) {
      if (m[1] !== STAND_IN && m[1] !== "") hits.push("value");
    }
    return hits;
  }
  const found = [];
  for (const f of files) {
    let text = "";
    try { text = fs.readFileSync(path.join(ROOT, f), "latin1"); } catch { continue; }
    if (secretsIn(text).length) found.push(f);
  }
  const q = "\"";
  const controls = [
    ["GOC", "SPX-", "x".repeat(12)].join(""),
    "clientSecret: " + q + "x".repeat(12) + q,
    "client_secret=" + q + "y".repeat(12) + q,
    SECRET_VAR + "=" + q + "z".repeat(12) + q
  ];
  const parts = {
    filesCount: files.length > 100,
    foundNone: found.length === 0,
    controlsFound: controls.every((c) => secretsIn(c).length > 0),
    standInIgnored: secretsIn("clientSecret: " + q + STAND_IN + q).length === 0,
    emptyIgnored: secretsIn("clientSecret: " + q + q).length === 0,
  };
  check(Object.values(parts).every(Boolean),
    "si66 no tracked file carries a client secret's prefix or a client secret written as a value, the search shown to find both: "
    + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" ")
    + (found.length ? " (found in: " + found.join(", ") + ")" : ""));
});

/* ---- si67 to si71: the sign-in follow-ups (the chief of staff's Ubuntu walk; the product designer's handoff, section 8) ----------- */
const LINK_LINE = "Browser did not open? Paste this link into a browser on this computer.";
/* The copywriter's one Polish word changed for the sign-in screens, so the desk says "link" everywhere (was: "Łącze można wkleić ..."). */
// MOVED (wording): const LINK_LINE_PL = "Przeglądarka się nie otworzyła? Link można wkleić w przeglądarkę na tym komputerze.";
const LINK_LINE_PL = "Przeglądarka się nie otworzyła? Odnośnik można wkleić w przeglądarkę na tym komputerze.";
const LINK_URL = "https://login.microsoftonline.com/common/oauth2/v2.0/authorize?client_id=c1&state=s1&nonce=n1";
const UNKEPT_LINE = "No keyring is open on this computer, so the sign-in is not kept and each renewal asks for it again. Installing or unlocking GNOME Keyring or KDE Wallet, then reopening Etiuda Studio, keeps it.";
const UNKEPT_LINE_PL = "Na tym komputerze nie jest otwarty żaden magazyn kluczy, więc logowanie nie jest zachowywane i każde odnowienie wymaga ponownego logowania. Po zainstalowaniu lub odblokowaniu GNOME Keyring albo Portfela KDE i ponownym otwarciu programu logowanie będzie zachowywane.";
const TRAVEL_LINE = "Taking your catalogs, edits and settings to your other computers needs a keyring, and none is open on this computer. Installing or unlocking GNOME Keyring or KDE Wallet, then reopening Etiuda Studio, makes it available.";
const WIN_FIX = "Signing out of Windows and back in, then reopening Etiuda Studio, may clear this.";
const WIN_FIX_PL = "Pomóc może wylogowanie z systemu Windows, ponowne zalogowanie i ponowne otwarcie programu.";
const TRAVEL_WIN = "Your catalogs, edits and settings are not being taken to your other computers: Windows could not seal them for this account. " + WIN_FIX;
const TRAVEL_WIN_PL = "Własne katalogi, zmiany i ustawienia nie są przenoszone na inne komputery: system Windows nie mógł ich zapieczętować dla tego konta. " + WIN_FIX_PL;
/* The sign-in line's own words without its fix sentence: where the store's line follows, one fix sentence stands after the second. */
const count0 = (text, part) => text.split(part).length - 1;
const UNKEPT_WIN = "The sign-in is not kept: Windows could not seal it for this account, so each renewal asks for it again.";
const UNKEPT_WIN_PL = "Logowanie nie jest zachowywane: system Windows nie mógł go zapieczętować dla tego konta, więc każde odnowienie wymaga ponownego logowania.";
const UNKEPT_BARE = "No keyring is open on this computer, so the sign-in is not kept and each renewal asks for it again.";
const UNKEPT_BARE_PL = "Na tym komputerze nie jest otwarty żaden magazyn kluczy, więc logowanie nie jest zachowywane i każde odnowienie wymaga ponownego logowania.";
const KEYRING_FIX = "Installing or unlocking GNOME Keyring or KDE Wallet, then reopening Etiuda Studio, makes it available.";
const KEYRING_FIX_PL = "Po zainstalowaniu lub odblokowaniu GNOME Keyring albo Portfela KDE i ponownym otwarciu programu będzie to możliwe.";
const TRAVEL_LINE_PL = "Przenoszenie własnych katalogów, zmian i ustawień na inne komputery wymaga magazynu kluczy, a na tym komputerze żaden nie jest otwarty. Po zainstalowaniu lub odblokowaniu GNOME Keyring albo Portfela KDE i ponownym otwarciu programu będzie to możliwe.";

/* ---- si67, the shell hands the page that pressed the provider's page as the browser is handed it, and the wait goes on --------- */
await leg("si67", async () => {
  const { tree, planted: once } = treeWithIds("tree-link", MS.clientId, "");
  const sent = [];
  const sender = { isDestroyed: () => false, send: (ch, v) => { sent.push([ch, v]); } };
  const lines = [], keep = {};
  for (const k of ["log", "error", "warn", "info"]) { keep[k] = console[k]; console[k] = (...a) => { lines.push(a.map(String).join(" ")); }; }
  const writes = { o: process.stdout.write, e: process.stderr.write };
  process.stdout.write = (c) => { lines.push(String(c)); return true; };
  process.stderr.write = (c) => { lines.push(String(c)); return true; };
  asked.length = 0; runtimeFetches = 0;
  let settled = false, waited = false, stop = null, ended = null, opened = [];
  const sh = await shellOn({ root: tree, sender });
  try {
    const press = sh.ask("studio:licence-signin", "microsoft");
    press.then(() => { settled = true; }, () => { settled = true; });
    for (let i = 0; i < 100 && !sh.opened.length; i++) await new Promise((r) => setTimeout(r, 20));
    await new Promise((r) => setTimeout(r, 300));
    waited = !settled;
    opened = sh.opened.slice();
    stop = await sh.ask("studio:licence-signin-stop");
    ended = await Promise.race([press, new Promise((r) => setTimeout(() => r("still waiting"), 3000))]);
  } finally {
    sh.done();
    for (const k of Object.keys(keep)) console[k] = keep[k];
    process.stdout.write = writes.o; process.stderr.write = writes.e;
  }
  const url = opened[0] || "", state = url ? new URL(url).searchParams.get("state") : "";
  const wireText = fs.readFileSync(path.join(ROOT, "src", "wire.cjs"), "utf8");
  const parts = {
    planted: once,
    handed: opened.length === 1 && /^https:\/\/login\.microsoftonline\.com\/common\/oauth2\/v2\.0\/authorize\?/.test(url),
    told: JSON.stringify(sent) === JSON.stringify([["studio:signin-link", url]]),
    waits: waited && /const LOOPBACK_WAIT_MS = 300000;/.test(wireText),
    cancel: !!stop && stop.stopped === true && !!ended && typeof ended === "object" && !!ended.said && ended.said.why === "signin-cancelled",
    nothingSent: asked.length === 0 && runtimeFetches === 0,
    neverLogged: !!state && !lines.some((l) => l.indexOf(url) >= 0 || l.indexOf(state) >= 0),
  };
  check(Object.values(parts).every(Boolean),
    "si67 with a browser call that resolves and opens nothing, the page that pressed is handed the provider's page as the browser is (studio:signin-link),"
    + " the loopback still waiting its five minutes; Cancel ends it as cancelled; nothing is asked and no line written carries the link: "
    + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" ") + " " + JSON.stringify({ sent: sent.map((x) => x[0]), opened: opened.length, ended: ended && ended.said ? ended.said.why : ended }));
});

/* ---- si68, the block in the waiting state on the door and in Account, from the shell's link, and nowhere else ---------------- */
await leg("si68", async () => {
  const pending = () => { let release = null; const p = new Promise((r) => { release = () => r({ error: "cancelled", said: { frame: "x", vars: {}, why: "signin-cancelled" } }); }); return { p, release: () => release() }; };
  const field = '<input class="field si-link-f" readonly spellcheck="false" autocomplete="off" data-act="signin-link-select" aria-label="Paste this link into a browser on this computer." value="'
    + LINK_URL.replace(/&/g, "&amp;") + '"><button class="btn sm si-copy" data-act="signin-link-copy">';
  const w1 = pending();
  const d = await studio(HELD0, { api: { licenceSignIn: () => w1.p } });
  const press = d.press("lic-signin", { "data-v": "microsoft" });
  await tick();
  const before = d.main();
  d.get("signInLinkTook")(LINK_URL);
  const door = d.main();
  await d.press("signin-link-copy");
  w1.release(); await press;
  const after = d.main();
  d.get("signInLinkTook")(LINK_URL);
  const outside = d.main();
  const w2 = pending();
  const a = await studio(HAND, { host: { signinDoor: true }, api: { licenceSignIn: () => w2.p } });
  a.sx();
  const aPress = a.press("lic-signin", { "data-v": "google" });
  await tick();
  a.get("signInLinkTook")(LINK_URL);
  const acct = a.sx();
  w2.release(); await aPress;
  const pv = await studio(HELD0, { host: PREVIEW_HOST, api: { licenceSignIn: () => Promise.resolve(JSON.parse(JSON.stringify(PREVIEW_REFUSAL))) } });
  await pv.press("lic-signin", { "data-v": "microsoft" });
  pv.get("signInLinkTook")(LINK_URL);
  const pressed = pv.main();
  const w3 = pending();
  const pl = await studio(HELD0, { lang: "pl", api: { licenceSignIn: () => w3.p } });
  const plPress = pl.press("lic-signin", { "data-v": "microsoft" });
  await tick();
  pl.get("signInLinkTook")(LINK_URL);
  const plDoor = plainText(pl.main()).replace(/&amp;/g, "&");
  w3.release(); await plPress;
  const preload = fs.readFileSync(path.join(ROOT, "shell", "preload.js"), "utf8");
  const parts = {
    notBefore: /data-signin-door/.test(before) && !/data-signin-link/.test(before),
    door: /data-act="signin-stop">Cancel<\/button><\/div><div class="si-link" data-signin-link>/.test(door) && door.indexOf(field) > 0
      && plainText(door).indexOf(LINK_LINE) >= 0,
    copied: d.calls.indexOf("copy:" + LINK_URL) >= 0,
    leaves: !/data-signin-link/.test(after) && !/data-signin-link/.test(outside),
    account: /data-act="signin-stop">Cancel<\/button><\/span><div class="si-link" data-signin-link>/.test(acct) && acct.indexOf(field) > 0,
    notPressed: !/data-signin-link/.test(pressed),
    polish: plDoor.indexOf(LINK_LINE_PL) >= 0,
    wired: /if \(API\.onSignInLink\) API\.onSignInLink\(signInLinkTook\);/.test(PAGE) && /onSignInLink: \(fn\) => ipcRenderer\.on\("studio:signin-link"/.test(preload),
  };
  check(Object.values(parts).every(Boolean),
    "si68 the sign-in link stands last in the waiting state, on the door after its acts and in Account after Cancel, from the shell's link; nowhere"
    + " outside a wait or in the preview's pressed state; its Copy copies the link; Polish too: " + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" "));
});

/* ---- si69, as the product designer placed it --------------------------------------------------------------------------------- */
await leg("si69", async () => {
  const css = fs.readFileSync(path.join(ROOT, "ui", "index.html"), "utf8");
  const rule = (sel) => { const at = css.indexOf("\n" + sel + "{"); return at < 0 ? "" : css.slice(at + sel.length + 2, css.indexOf("}", at)); };
  const s = await studio(HELD0);
  let selected = 0;
  await s.P.ACTS["signin-link-select"]({ select() { selected++; } });
  const html = s.get("signInLinkHtml")({ link: LINK_URL }), none = s.get("signInLinkHtml")({});
  const parts = {
    form: /^<div class="si-link" data-signin-link><p class="si-cap"><b>Browser did not open\?<\/b> <span>Paste this link into a browser on this computer\.<\/span><\/p><div class="si-link-row"><input [^>]*readonly[^>]*><button/.test(html)
      && none === "",
    line: rule(".si-link .si-cap b") === "color:var(--ink);font-weight:600" && /^margin:0;/.test(rule(".si-link .si-cap")),
    field: /margin-top:6px/.test(rule(".si-link-row")) && /flex:1 1 auto;min-width:0/.test(rule("input.field.si-link-f")) && /white-space:nowrap/.test(rule("input.field.si-link-f"))
      && /font:400 12\.5px var\(--mono\)/.test(rule("input.field.si-link-f")) && /color:var\(--dim\)/.test(rule("input.field.si-link-f")),
    door: rule("#main .si-door .r .si-link") === "margin-top:16px;max-width:460px",
    account: rule(".sx-row.si-top .si-link") === "flex:1 1 100%;margin-top:-2px" && /gap:14px 20px/.test(rule(".sx-row.si-top"))
      && rule(".sx-row.si-top input.field.si-link-f") === "max-width:560px",
    noBox: !/color|background|border|box-shadow/.test(rule(".si-link")) && !/<svg|<img/.test(html.replace(/<button[\s\S]*<\/button>/, "")),
    selects: selected === 1,
  };
  check(Object.values(parts).every(Boolean),
    "si69 the sign-in link as the designer placed it: the line in the preview line's form, the field 6 px under it taking the width left, never wrapping,"
    + " mono at the caption's size; 16 px under the door's acts at 460 px, 12 px under Account's with the field at most 560 px; no box; a click selects all: "
    + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" "));
});

/* ---- si70, Linux's preview launcher: not shipped, and starts the installed Studio with the variable alone ------------------- */
await leg("si70", async () => {
  const { minimatch } = require("minimatch");
  const cfgAt = path.join(ROOT, "electron-builder.js");
  delete require.cache[cfgAt];
  const cfg = require(cfgAt);
  const shipped = (p) => { let inc = false; for (const pat of cfg.files) { const neg = pat.startsWith("!"); if (minimatch(p, neg ? pat.slice(1) : pat, { dot: true })) inc = !neg; } return inc; };
  const at = path.join(ROOT, "tools", "signin-preview.sh"), text = fs.existsSync(at) ? fs.readFileSync(at, "utf8") : "";
  const lines = text.split("\n").map((l) => l.trim()).filter((l) => l && !/^#/.test(l));
  const ORDER = ["set -u", 'if [ "${1:-}" = "--where" ]; then where=1; shift; fi', 'exe="${1:-/opt/Etiuda Studio/etiuda-studio}"', 'if [ ! -x "$exe" ]; then', "exit 1",
    'if [ "$where" = 1 ]; then echo "$exe"; exit 0; fi', "if pgrep -x etiuda-studio >/dev/null 2>&1; then", "exit 1", 'ETIUDA_SIGNIN_PREVIEW=1 exec "$exe"'];
  let from = -1;
  const inOrder = ORDER.every((s) => { const i = lines.indexOf(s, from + 1); if (i < 0) return false; from = i; return true; });
  const parts = {
    exists: !!text && /^#!\/bin\/sh\n/.test(text) && text.indexOf("\r") < 0,
    notShipped: !shipped("tools/signin-preview.sh") && shipped("shell/main.js") && !shipped("tools/package.mjs"),
    order: inOrder && lines[lines.length - 1] === 'ETIUDA_SIGNIN_PREVIEW=1 exec "$exe"',
    oneStart: lines.filter((l) => /\bexec\b/.test(l)).length === 1 && lines.filter((l) => /ETIUDA_SIGNIN_PREVIEW/.test(l)).length === 1
      && !lines.some((l) => /\b(export|setx|reg|gsettings|xdg-open)\b/.test(l)),
  };
  check(Object.values(parts).every(Boolean),
    "si70 tools/signin-preview.sh is outside electron-builder's files, starts the installed .deb's Studio unless an AppImage is named, --where printing it"
    + " before anything starts, and sets ETIUDA_SIGNIN_PREVIEW=1 for that one exec alone: " + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" "));
});

/* ---- si71, no keyring: licenceNow says whether the system seals for real, and Account says so in one line ------------------- */
await leg("si71", async () => {
  const shellKeeps = async (storage) => { const sh = await shellOn({ storage }); try { return (await sh.ask("studio:licence")).signinKeeps; } finally { sh.done(); } };
  const real = await shellKeeps(undefined), none = await shellKeeps({ isEncryptionAvailable: () => false, encryptString: (s) => Buffer.from(s), decryptString: (b) => String(b) });
  const acctOf = async (held) => (await studio(held, { host: { signinDoor: true } })).sx();
  const unkept = await acctOf(Object.assign({}, SIGNED, { signinKeeps: false })), kept = await acctOf(Object.assign({}, SIGNED, { signinKeeps: true }));
  const absent = await acctOf(SIGNED), before = await acctOf(Object.assign({}, HELD0, { signinKeeps: false }));
  const unkeptPl = (await studio(Object.assign({}, SIGNED, { signinKeeps: false }), { lang: "pl", host: { signinDoor: true } })).sx();
  const travel = await acctOf(Object.assign({}, SIGNED, { store: { line: "keyring" } }));
  const travelPl = (await studio(Object.assign({}, SIGNED, { store: { line: "keyring" } }), { lang: "pl", host: { signinDoor: true } })).sx();
  const both = async (line, lang) => plainText((await studio(Object.assign({}, SIGNED, { signinKeeps: false, store: { line } }), { lang, host: { signinDoor: true } })).sx());
  const count = (text, part) => text.split(part).length - 1;
  const winAlone = await acctOf(Object.assign({}, SIGNED, { store: { line: "windows-seal" } }));
  const winAlonePl = (await studio(Object.assign({}, SIGNED, { store: { line: "windows-seal" } }), { lang: "pl", host: { signinDoor: true } })).sx();
  const [bothEn, bothPl, winBothEn, winBothPl] = [await both("keyring", "en"), await both("keyring", "pl"), await both("windows-seal", "en"), await both("windows-seal", "pl")];
  /* The Windows sign-in line, the shell's own choice (signinUnkept) read by the page: alone with the Windows fix sentence; meeting the Windows
     travelling line, its cause alone and the fix sentence once, after the second. */
  const winHeld = (store) => Object.assign({}, SIGNED, { signinKeeps: false, signinUnkept: "windows-seal" }, store ? { store } : {});
  const winText = async (store, lang) => plainText((await studio(winHeld(store), { lang, host: { signinDoor: true } })).sx());
  const [wAlone, wAlonePl, wTogether, wTogetherPl] = [await winText(null, "en"), await winText(null, "pl"),
    await winText({ line: "windows-seal" }, "en"), await winText({ line: "windows-seal" }, "pl")];
  const shellSays = async (storage) => { const sh = await shellOn({ storage }); try { return (await sh.ask("studio:licence")).signinUnkept; } finally { sh.done(); } };
  const winUnkept = {
    shell: (await shellSays({ isEncryptionAvailable: () => false, encryptString: (s) => Buffer.from(s), decryptString: (b) => String(b) })) === "windows-seal"
      && (await shellSays(undefined)) === undefined,
    alone: count0(wAlone, UNKEPT_WIN + " " + WIN_FIX) === 1 && count0(wAlonePl, UNKEPT_WIN_PL + " " + WIN_FIX_PL) === 1,
    together: count0(wTogether, WIN_FIX) === 1 && count0(wTogether, UNKEPT_WIN) === 1 && wTogether.indexOf(UNKEPT_WIN) < wTogether.indexOf(TRAVEL_WIN)
      && count0(wTogether, UNKEPT_WIN + " " + WIN_FIX) === 0
      && count0(wTogetherPl, WIN_FIX_PL) === 1 && count0(wTogetherPl, UNKEPT_WIN_PL) === 1 && wTogetherPl.indexOf(UNKEPT_WIN_PL) < wTogetherPl.indexOf(TRAVEL_WIN_PL)
      && count0(wTogetherPl, UNKEPT_WIN_PL + " " + WIN_FIX_PL) === 0,
  };
  const parts = {
    winUnkept: Object.values(winUnkept).every(Boolean),
    shell: real === true && none === false,
    said: /data-signin-unkept/.test(unkept) && plainText(unkept).indexOf(UNKEPT_LINE) >= 0 && plainText(unkeptPl).indexOf(UNKEPT_LINE_PL) >= 0,
    travels: /data-store-line/.test(travel) && plainText(travel).indexOf(TRAVEL_LINE) >= 0 && plainText(travelPl).indexOf(TRAVEL_LINE_PL) >= 0,
    windows: plainText(winAlone).indexOf(TRAVEL_WIN) >= 0 && plainText(winAlonePl).indexOf(TRAVEL_WIN_PL) >= 0,
    /* Two lines together: the sign-in line says its cause alone, the store's line follows with the one fix sentence. */
    once: count(bothEn, KEYRING_FIX) === 1 && count(bothEn, "Installing or unlocking") === 1 && bothEn.indexOf(UNKEPT_BARE) >= 0 && bothEn.indexOf(UNKEPT_BARE) < bothEn.indexOf(TRAVEL_LINE)
        && count(bothPl, KEYRING_FIX_PL) === 1 && count(bothPl, "Po zainstalowaniu lub odblokowaniu") === 1 && bothPl.indexOf(UNKEPT_BARE_PL) >= 0 && bothPl.indexOf(UNKEPT_BARE_PL) < bothPl.indexOf(TRAVEL_LINE_PL.split(" Po ")[0])
        && count(bothEn, "Installing or unlocking GNOME Keyring or KDE Wallet, then reopening Etiuda Studio, keeps it.") === 0
        && count(winBothEn, WIN_FIX) === 1 && count(winBothEn, "Installing or unlocking") === 0 && winBothEn.indexOf(UNKEPT_BARE) >= 0
        && count(winBothPl, WIN_FIX_PL) === 1 && count(winBothPl, "Po zainstalowaniu lub odblokowaniu") === 0 && winBothPl.indexOf(UNKEPT_BARE_PL) >= 0,
    quiet: !/data-signin-unkept/.test(kept) && !/data-signin-unkept/.test(absent) && !/data-signin-unkept/.test(before),
  };
  check(Object.values(parts).every(Boolean),
    "si71 where the system seals nothing for real, licenceNow says signinKeeps false and Account, signed in, says in one line that the sign-in is not kept;"
    + " the Windows sign-in line, picked by the shell, says its own cause and the Windows fix sentence once, after the store's Windows line where one follows; the store's keyring and Windows lines say theirs, and where two meet one fix sentence stands after the second, in both languages;"
    + " nothing where it seals or before a sign-in: " + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" ") + " " + JSON.stringify({ real, none }));
});

/* ---- si72, "Copied" on screen (the product designer's edit to the built block): the code's Copy and the link's are one button,
   its two labels stacked in one cell so it keeps the wider width; a copy the shell took turns it to "Copied" for COPIED_MS, then
   back; one it did not take leaves it; the screen reader's "Copied." as before; Polish "Skopiowano". ------------------------------ */
await leg("si72", async () => {
  /* Moved for board 1017: old "the sign-in code's Copy and the link's"; new: the code's Copy is gone (no code on any screen), and the link's Copy alone
     reads Copied for COPIED_MS, a copy not taken leaving it. */
  const s = await studio(SIGNED, { host: { signinDoor: true } });
  const acct = s.sx();
  const html = s.get("signInCopyBtn")("signin-link-copy");
  const pl = (await studio(SIGNED, { lang: "pl", host: { signinDoor: true } })).get("signInCopyBtn")("signin-link-copy");
  const el = () => { const set = new Set(); return { set, getAttribute: () => null, classList: { add: (c) => set.add(c), remove: (c) => set.delete(c) } }; };
  const refused = el();
  const r = await studio(HELD0, { api: { licenceSignIn: () => new Promise(() => {}), copy: () => Promise.resolve({ copied: false }) } });
  r.press("lic-signin", { "data-v": "microsoft" });
  await tick();
  r.get("signInLinkTook")(LINK_URL);
  await r.P.ACTS["signin-link-copy"](refused);
  const w = await studio(HELD0, { api: { licenceSignIn: () => new Promise(() => {}) } });
  w.press("lic-signin", { "data-v": "microsoft" });
  await tick();
  w.get("signInLinkTook")(LINK_URL);
  const link = el();
  await w.P.ACTS["signin-link-copy"](link);
  const linkDuring = link.set.has("done");
  const said = w.home.node("#said") ? w.home.node("#said").textContent : "";
  await new Promise((res) => setTimeout(res, (s.get("COPIED_MS") || 0) + 80));
  const css = fs.readFileSync(path.join(ROOT, "ui", "index.html"), "utf8");
  const rule = (sel) => { const at = css.indexOf("\n" + sel + "{"); return at < 0 ? null : css.slice(at + sel.length + 2, css.indexOf("}", at)); };
  const BTN = /^<button class="btn sm si-copy" data-act="signin-link-copy"><svg[\s\S]*?<\/svg><span class="si-copy-l"><span>Copy<\/span><span>Copied<\/span><\/span><\/button>$/;
  const parts = {
    button: BTN.test(html) && !/lic-code-copy/.test(acct) && typeof s.P.ACTS["lic-code-copy"] === "undefined" && w.main().indexOf('data-act="signin-link-copy"><svg') > 0
      && /<span class="si-copy-l"><span>Kopiuj<\/span><span>Skopiowano<\/span><\/span>/.test(pl),
    swaps: s.get("COPIED_MS") === 1500 && linkDuring && said === "Copied." && !refused.set.has("done"),
    returns: !link.set.has("done"),
    width: rule(".si-copy-l") === "display:inline-grid;justify-items:center" && rule(".si-copy-l>span") === "grid-area:1/1"
      && rule(".si-copy-l>span+span,.si-copy.done .si-copy-l>span:first-child") === "visibility:hidden" && rule(".si-copy.done .si-copy-l>span+span") === "visibility:visible",
  };
  check(Object.values(parts).every(Boolean),
    "si72 (moved for board 1017: the code's Copy is gone) the link's Copy reads Copied for COPIED_MS after a copy the shell took, then Copy, holding the wider label's width;"
    + " a copy not taken leaves it; the screen reader's Copied. as before; Polish too: " + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" "));
});

/* ---- si73, the doors at the licence service (board 980, the door-finding) ------------------------------------------------- */
await leg("si73", async () => {
  const sh = await shellOn({});
  const was = answer, sent = [];
  answer = async (url, init) => {
    const route = String(url).replace(/^.*\/v1\//, "");
    sent.push({ route, body: init && init.body ? JSON.parse(Buffer.from(init.body).toString("utf8")) : null });
    return route === "door/set" ? { status: 200, body: '{"ok":true,"doors":1}' } : { status: 404, body: "{}" };
  };
  let got = null, signed = false, body = null;
  const door = { team: "t-" + "9b".repeat(8), rt: "7a".repeat(16), url: "https://relay.etiuda.dev", keyId: "", box: "8c".repeat(32) }, shut = "t-" + "4e".repeat(8);
  try {
    await sh.mod.makeKey();
    got = sh.mod.serviceDoorsSet ? await sh.mod.serviceDoorsSet([door], [shut]) : null;
    body = (sent.find((x) => x.route === "door/set") || {}).body || null;
    if (body) {
      const pub = crypto.createPublicKey({ key: Buffer.concat([Buffer.from("302a300506032b6570032100", "hex"), Buffer.from(String(body.lead), "hex")]), format: "der", type: "spki" });
      signed = !!Q.doorSetBytes && crypto.verify(null, Buffer.from(Q.doorSetBytes({ lead: body.lead, t: body.t, doors: body.doors, closed: body.closed })), pub, Buffer.from(String(body.sig), "hex"));
    }
  } finally {
    answer = was;
    sh.done();
  }
  const src = fs.readFileSync(path.join(ROOT, "shell", "main.js"), "utf8");
  const at = src.indexOf("relayRunner = Rl.runnersJoined(Rl.relayRunner(");
  const block = at < 0 ? "" : src.slice(at, src.indexOf("(f) =>", at)); /* the key in place's runner, not a former key's beside it */
  const parts = {
    sent: !!body && JSON.stringify(Object.keys(body).sort()) === '["closed","doors","lead","sig","t"]' && JSON.stringify(body.closed) === JSON.stringify([shut]) && Array.isArray(body.doors) && body.doors.length === 1
      && JSON.stringify(body.doors[0]) === JSON.stringify(door) && signed,
    answered: !!got && got.ok === true && got.doors === 1,
    wired: /\n\s*serviceDoors: \(doors, closed\) => serviceDoorsSet\(doors, closed\),/.test(block),
  };
  check(Object.values(parts).every(Boolean),
    "si73 the runner's doors reach the licence service as door/set under the lead's key, each door as handed and the closed teams by name, signed over doorSetBytes,"
    + " the answer handed back; the shell hands the runner that setter: " + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" "));
});

/* ---- si73e, a team ended here and the licence service ---------------------------------------------------------------------- */
await leg("si73e", async () => {
  const St = await import(pathToFileURL(path.join(ROOT, "src", "studio.mjs")).href), K = await import(pathToFileURL(path.join(ROOT, "src", "team-store.mjs")).href);
  /* No relay stands here, so the team's catch-up is counted as run; End in step with a relay is rsro12's (tests/relay-studio.mjs). */
  const sh = await shellOn({ env: { STUDIO_TEST_RELAY_SYNC: "none", STUDIO_TEST_RELAY_CAUGHT_UP: "1" }, thread: (verb, ...a) => (verb === "endLedTeam" ? St.endLedTeam(...a) : Promise.resolve({})) });
  const was = answer, sent = [], other = "t-" + "5c".repeat(8);
  let up = false, owed = [], after = [], pub = "", out = null, signed = false;
  answer = async (url, init) => {
    if (String(url).replace(/^.*\/v1\//, "") !== "team/end") return { status: 404, body: "{}" };
    sent.push(JSON.parse(Buffer.from(init.body).toString("utf8")));
    return up ? { status: 200, body: '{"ok":true}' } : { status: 503, body: '{"ok":false,"reason":"unreached"}' };
  };
  const said = async (n) => { for (let i = 0; i < 400 && sent.length < n; i++) await new Promise((r) => setTimeout(r, 10)); await new Promise((r) => setImmediate(r)); };
  try {
    await sh.mod.makeKey();
    const key = JSON.parse(fs.readFileSync(sh.file("signing-key.json"), "utf8")), file = sh.file("teams.json"), vault = { available: () => true, seal: (s) => Buffer.from(s), open: (b) => String(b) };
    pub = key.public;
    fs.writeFileSync(sh.file("licence-service.json"), JSON.stringify({ by: "signin", provider: "microsoft", signinCode: CODE1, licenceRef: "5e".repeat(16) }));
    for (const id of [TEAM_ID, other]) {
      K.keepTeamKey(file, vault, id, 1, crypto.randomBytes(32));
      K.chooseSealed(file, id, true, null, { id, epoch: 1, lead: { keyId: key.keyId, public: pub }, catalogs: [], roster: [] });
      K.keepRelay(file, id, crypto.randomBytes(16).toString("hex"), "https://etiuda.dev/relay/v1");
      K.markRelay(file, id, { created: true, door: pub + ":" + "5e".repeat(16) });
    }
    out = await sh.ask("studio:team-end", TEAM_ID);
    await said(1);
    owed = K.endsOwed ? K.endsOwed(file) : [];
    up = true;
    await sh.mod.watchOnce(false);
    await said(2);
    for (let i = 0; i < 200 && K.endsOwed && K.endsOwed(file).length; i++) await new Promise((r) => setTimeout(r, 10));
    after = K.endsOwed ? K.endsOwed(file) : ["none"];
    await sh.mod.watchOnce(false);
    await new Promise((r) => setTimeout(r, 50));
    const b = sent[0];
    if (b) signed = crypto.verify(null, Buffer.from(Q.teamEndBytes({ team: b.team, lead: b.lead, t: b.t })),
      crypto.createPublicKey({ key: Buffer.concat([Buffer.from("302a300506032b6570032100", "hex"), Buffer.from(b.lead, "hex")]), format: "der", type: "spki" }), Buffer.from(b.sig, "hex"));
  } finally { answer = was; sh.done(); }
  const parts = { ended: !!out && out.ended === TEAM_ID, signed, told: sent.length === 2 && sent.every((b) => b.team === TEAM_ID && b.lead === pub),
    owed: JSON.stringify(owed) === JSON.stringify([TEAM_ID]), settled: JSON.stringify(after) === "[]" };
  check(Object.values(parts).every(Boolean),
    "si73e a team ended here is told to the licence service as ended, under the lead's key, no other team named; not reached, it is owed and asked again at"
    + " the next look, then no more: " + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" ") + " sent=" + sent.length);
});

/* ---- si74 to si77, the review of 2026-11-12,
   findings 4 and 5, on the triage ------------------------------------------------------------------------------ */

/* si74, MOVED (a computer's own key): a lead whose key held a standing door signs out and no door is set from here (was: the empty set, door/set,
   before the key's end): the licence service closes the person's doors with their last computer. The key's end alone is sent, signed and with no
   sign-in; not taken, the sign-out stands and the end is owed. */
await leg("si74", async () => {
  const run = async (status) => {
    const sh = await shellOn({ env: { STUDIO_TEST_RELAY_SYNC: "none" } });
    const was = answer, sent = [];
    answer = async (url, init) => {
      const route = String(url).replace(/^.*\/v1\//, "");
      sent.push({ route, body: init && init.body ? JSON.parse(Buffer.from(init.body).toString("utf8")) : null });
      return route === "keys/end" ? { status, body: status === 200 ? '{"ok":true,"ended":true}' : '{"ok":false,"reason":"unreached"}' } : { status: 404, body: "{}" };
    };
    let out = null, left = {}, pub = "";
    try {
      await sh.mod.makeKey();
      pub = JSON.parse(fs.readFileSync(sh.file("signing-key.json"), "utf8")).public || "";
      fs.writeFileSync(sh.file("licence-service.json"), JSON.stringify({ by: "signin", provider: "microsoft", signinCode: CODE1, licenceRef: "5e".repeat(16) }));
      fs.writeFileSync(sh.file("teams.json"), JSON.stringify({ format: 1, kind: "etiuda-studio-teams", teams: { [TEAM_ID]: { relay: {
        rt: "6d".repeat(16), url: "https://etiuda.dev/relay/v1/", created: true, door: pub + ":" + "5e".repeat(16) } } } }) + "\n");
      out = await sh.ask("studio:licence-signout");
      left = JSON.parse(fs.readFileSync(sh.file("licence-service.json"), "utf8"));
    } finally { answer = was; sh.done(); }
    const end = (sent.find((x) => x.route === "keys/end") || {}).body || null;
    const keyOf = (hex) => crypto.createPublicKey({ key: Buffer.concat([Buffer.from("302a300506032b6570032100", "hex"), Buffer.from(String(hex), "hex")]), format: "der", type: "spki" });
    const endSigned = !!end && end.key === pub && end.lead === pub && !("idToken" in end) && !("computer" in end)
      && crypto.verify(null, Buffer.from(Q.keysEndBytes({ key: end.key, lead: end.lead, t: end.t })), keyOf(end.lead), Buffer.from(String(end.sig), "hex"));
    return { out, left, endSigned, routes: sent.map((x) => x.route) };
  };
  const took = await run(200), refused = await run(503);
  const parts = {
    keyAlone: [took, refused].every((r) => r.endSigned && JSON.stringify(r.routes) === '["keys/end"]'),
    signedOut: !("by" in took.left) && !("by" in refused.left) && !!took.out && !took.out.error && took.out.by === null && took.out.keyEndOwed === false,
    owedWhenRefused: !!refused.out && !refused.out.error && refused.out.keyEndOwed === true,
  };
  check(Object.values(parts).every(Boolean),
    "si74 a lead whose key held a standing door signs out by keys/end of that key alone, signed and with no sign-in, and sets no door; refused, the sign-out stands and"
    + " the end is owed: " + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" ") + " routes=" + took.routes.join(","));
});

/* si75, finding 4 (b): the key's backup copy carries the lead's books of people and seats (team-people.json, desk-seats.json), sealed,
   and a restore on another computer brings them back, filling what that computer lacks and keeping what it has; so a Remove there
   knows its own admission (removalShown's scope "licence") and withdraws it at the service. */
await leg("si75", async () => {
  const St = await import(pathToFileURL(path.join(ROOT, "src", "studio.mjs")).href);
  const thread = (verb, ...a) => Promise.resolve().then(() => St[verb](...a));
  const WORDS = "a ferry bell over still water";
  const P = "a1".repeat(32), PQ = "b2".repeat(32), DESK = "k-f4f4f4f4f4f4f4f4";
  const PEOPLE = { [TEAM_ID]: { [P]: { code: ADA, at: NOW }, [PQ]: { code: KIT, at: NOW, removed: NOW + 5 } } };
  const SEATS = { [TEAM_ID]: { desks: { [DESK]: { state: "seated", seat: P, code: ADA, until: NOW + 86400000, last: P } } } };
  /* MOVED (B1b): the first computer's key backup copy (studio:key-backup) is its place in the person's store now: the copy the shell makes
     for it (leadStoreRows' make) and the second computer's adoption of it (leadStoreAdopt), as a store look does. */
  void WORDS;
  const first = await shellOn({ thread });
  let made = null, copyText = "", place = null;
  try {
    fs.writeFileSync(first.file("teams.json"), JSON.stringify({ format: 1, kind: "etiuda-studio-teams", teams: {} }) + "\n");
    await first.mod.makeKey();
    fs.writeFileSync(first.file("team-people.json"), JSON.stringify(PEOPLE));
    fs.writeFileSync(first.file("desk-seats.json"), JSON.stringify(SEATS));
    const rows = await first.mod.leadStoreRows();
    made = rows ? await rows.make() : null;
    if (made && made.copy) { place = { copy: made.copy, pub: made.public }; copyText = JSON.stringify(made.copy); }
  } finally { first.done(); }
  /* The second computer: signed in, no key, and an entry of its own for Kit, made here after the copy, which the restore keeps. */
  const HERE = { [TEAM_ID]: { [PQ]: { code: KIT, at: NOW + 9 } } };
  const second = await shellOn({ thread, env: { STUDIO_TEST_RELAY_SYNC: "none" } });
  const sentWas = answer;
  answer = async () => ({ status: 404, body: "{}" });
  let restored = null, people = {}, seats = {}, removal = null;
  try {
    fs.writeFileSync(second.file("studio.json"), JSON.stringify({ uiLang: "en" }) + "\n");
    fs.writeFileSync(second.file("licence-service.json"), JSON.stringify({ by: "signin", provider: "microsoft", signinCode: CODE1 }) + "\n");
    fs.writeFileSync(second.file("teams.json"), JSON.stringify({ format: 1, kind: "etiuda-studio-teams", teams: {} }) + "\n");
    fs.writeFileSync(second.file("team-people.json"), JSON.stringify(HERE));
    restored = place ? await second.mod.leadStoreAdopt(place, "adopt") : null;
    try { people = JSON.parse(fs.readFileSync(second.file("team-people.json"), "utf8")); } catch { people = {}; }
    try { seats = JSON.parse(fs.readFileSync(second.file("desk-seats.json"), "utf8")); } catch { seats = {}; }
    removal = second.mod.removalShownNow ? await second.mod.removalShownNow(TEAM_ID, [{ id: DESK }]) : null;
  } finally {
    answer = sentWas;
    second.done();
  }
  const parts = {
    /* MOVED (B1b): was "sealed": the copy carried the books sealed under the key; the store's copy carries them plain inside the store's own
       seal under the person's K (tests/lead-store.mjs), so here it carries them at all. */
    sealed: !!made && !!made.copy && !!made.copy.people && copyText.indexOf(P) >= 0,
    restored: restored === true,
    filled: !!people[TEAM_ID] && JSON.stringify(people[TEAM_ID][P]) === JSON.stringify(PEOPLE[TEAM_ID][P])
      /* MOVED (board 1017, Studio sends no person's code): the seat book is read without the code an older Studio kept, so the copy carries
         the entry without it. Was: JSON.stringify(seats[TEAM_ID].desks[DESK]) === JSON.stringify(SEATS[TEAM_ID].desks[DESK]). */
      && !!seats[TEAM_ID] && JSON.stringify(seats[TEAM_ID].desks[DESK]) === JSON.stringify((({ code, ...rest }) => rest)(SEATS[TEAM_ID].desks[DESK])),
    keptHere: !!people[TEAM_ID] && JSON.stringify(people[TEAM_ID][PQ]) === JSON.stringify(HERE[TEAM_ID][PQ]),
    ownAdmission: !!removal && !!removal[DESK] && removal[DESK].scope === "licence" && !("code" in removal[DESK]),
  };
  check(Object.values(parts).every(Boolean),
    "si75 the person's store's copy carries the lead's books of people and seats; taken on another computer they fill what it lacks and keep"
    + " what it has, and Remove there knows the admission as this lead's own: " + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" ")
    + " removal=" + JSON.stringify(removal));
});

/* si76, finding 4 (a): Remove of a person who is on the licence through their organisation or another lead, not by this lead's
   admission (removalShown's scope "team"), says what Remove means there: their seat stays, they leave this team. */
await leg("si76", async () => {
  const drawn = async (lang) => {
    const s = await studio(SIGNED, lang ? { lang } : {});
    const roster = [{ id: DESK_ADA1, name: "Ada" }];
    Object.assign(s.P.S, { open: { dir: TEAM_DIR }, cover: "team", teamWant: "remove", memberGoing: DESK_ADA1, memberName: "",
      desks: { team: { id: TEAM_ID, epoch: 1, sealed: true, relay: true, roster }, seats: { signedIn: true, desks: {}, removal: { [DESK_ADA1]: { computers: 1, scope: "team", code: ADA } } } } });
    const f = s.get("teamCoverHtml");
    return f ? plainText(f()) : "";
  };
  const en = await drawn(""), pl = await drawn("pl");
  const parts = {
    said: en.indexOf(tableSaid("{NAME} holds a seat through their organisation", { NAME: "Ada" }).en) >= 0,
    computers: en.indexOf("Ada leaves the team on their one computer in it.") < 0 && en.indexOf("withdrawn") < 0, /* MOVED (F): the one computer is the ordinary case, not said */
    polish: pl.indexOf(tableSaid("{NAME} holds a seat through their organisation", { NAME: "Ada" }).pl) >= 0,
  };
  check(Object.values(parts).every(Boolean),
    "si76 Remove of a person on the licence through their organisation or another lead says their seat stays and they leave this team; Polish too: "
    + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" ") + " || " + en.slice(0, 300));
});

/* si77, finding 5, now the gate's (sign in first, one 14-day trial, nothing before it): the shell refuses reading
   statistics, the three proposal calls, a flag's answer and publishing, with a catalog that has a team or none, as a stop, nothing reaching
   the thread, for every Studio that does not work: nobody signed in with a provider offered, one offering none, one activated by a purchase
   key; a Studio signed in under a trial answers them. It was: the page's sentences of paidWaits marked as the pause, for a Studio activated
   by no way, with the activated and the provider-less not held. */
await leg("si77", async () => {
  const run = async (env, state, facts, root, stopped) => {
    const calls = [];
    const thread = (verb) => { calls.push(verb); return Promise.resolve(verb === "teamFacts" ? facts : verb === "publishProject" ? { refused: "x" } : {}); };
    const sh = await shellOn({ thread, env, root, stopped });
    const said = {};
    try {
      if (state) fs.writeFileSync(sh.file("licence-service.json"), JSON.stringify(state));
      said.stats = await sh.ask("studio:stats", TEAM_DIR);
      said.proposals = await sh.ask("studio:proposals", TEAM_DIR);
      said.count = await sh.ask("studio:review-count", TEAM_DIR); /* the Overview's count for each card: the same stop as the listing it reads */
      said.open = await sh.ask("studio:proposal-open", TEAM_DIR, "p.json", "en");
      said.decide = await sh.ask("studio:proposal-decide", TEAM_DIR, "p.json", {}, "", null);
      said.flag = await sh.ask("studio:flag-keep", TEAM_DIR, "c1");
      said.publish = await sh.ask("studio:publish", TEAM_DIR, {});
    } finally { sh.done(); }
    return { said, calls };
  };
  const stopped = (r) => !!r && !!r.error && !!r.said && r.said.why === "stopped";
  const allStopped = (x) => Object.values(x.said).every(stopped);
  const READ = /statsFor|listProposals|reviewCounts|openProposal|decideProposal|flagKeep|publishProject/;
  const PREVIEW = { ETIUDA_SIGNIN_PREVIEW: "1" };
  const team = { team: { id: TEAM_ID } };
  const waits = await run(PREVIEW, null, team, undefined, true);
  const noTeam = await run(PREVIEW, null, { team: null }, undefined, true);
  /* With no licence of the root's, which works for anyone since review xi; it was seated with one. */
  const byKey = await run(PREVIEW, { by: "key" }, team, undefined, true);
  /* Offering no provider: a copy of the tree with the shipped client ids taken out. */
  const bareTree = treeWithIds("tree-bare-si77", "", "");
  const offered = await run({}, null, team, bareTree.tree, true);
  const signed = await run(PREVIEW, null, team);
  const parts = {
    stats: stopped(waits.said.stats),
    proposals: ["proposals", "count", "open", "decide"].every((k) => stopped(waits.said[k])),
    flag: stopped(waits.said.flag),
    publish: stopped(waits.said.publish),
    readNothing: !waits.calls.some((v) => READ.test(v)),
    noTeamPublishes: allStopped(noTeam) && noTeam.calls.indexOf("publishProject") < 0,
    activated: allStopped(byKey) && !byKey.calls.some((v) => READ.test(v)),
    noProvider: bareTree.planted && allStopped(offered) && !offered.calls.some((v) => READ.test(v)),
    signedIn: !Object.values(signed.said).some(stopped) && signed.calls.indexOf("statsFor") >= 0 && signed.calls.indexOf("reviewCounts") >= 0,
  };
  check(Object.values(parts).every(Boolean),
    "si77 the shell refuses, as a stop and with nothing read, statistics, the three proposal calls, a flag's answer and publishing for a Studio nobody"
    + " signed in to, with a team or none, for one offering no provider and for one activated before sign-in, and answers them for one signed in under a trial"
    + " (was: refused in the page's wait sentences marked as the pause, a catalog with no team still publishing, and the activated and the provider-less not held): "
    + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" ") + " stats=" + JSON.stringify(waits.said.stats).slice(0, 200));
});

/* ---- si78 to si81, the page the browser lands on (the page the browser lands on is no barebones response page:
   appears upon signing in."): the reply answered 303 to a path of its own, that path held until Studio knows how it ended -------- */
/* The shell's own words for each landing, read from its source: [headline, line, tab] per kind and language, and the foot. The
   page is held to the table it was made from, so a change of wording does not need a second copy here. */
const LAND = (() => {
  const t = fs.readFileSync(path.join(ROOT, "shell", "main.js"), "utf8"), head = "const SIGNIN_PAGE_WORDS = ";
  const i = t.indexOf(head), j = t.indexOf("\n};\n", i);
  return new Function("return " + t.slice(i + head.length, j + 2))();
})();
/* One sentence of the shell's said table, by its key, read from the source. */
const shellSaid = (key) => {
  const m = new RegExp('"?' + key + '"?: "((?:[^"\\\\]|\\\\.)*)"').exec(fs.readFileSync(path.join(ROOT, "shell", "main.js"), "utf8"));
  return m ? JSON.parse('"' + m[1] + '"') : "";
};
const LAND_KINDS = Object.keys(LAND.en).filter((k) => k !== "foot");
/* One GET read whole, {status, headers, body}, or {status: <error code>}; never longer than `ms`. */
const getWhole = (url, ms = 12000) => new Promise((resolve) => {
  const rq = http.get(url, (res) => { let body = ""; res.setEncoding("utf8"); res.on("data", (d) => { body += d; }); res.on("end", () => resolve({ status: res.statusCode, headers: res.headers, body })); });
  rq.on("error", (e) => resolve({ status: e.code || "error", headers: {}, body: "" }));
  rq.setTimeout(ms, () => rq.destroy(Object.assign(new Error("no answer"), { code: "TIMEOUT" })));
});
/* Whether `page` is the landing for `kind` in `lang`: its headline in the h1, its line, its tab title before Studio's name, its foot. */
const landIs = (page, kind, lang) => {
  const w = LAND[lang][kind], t = String(page).replace(/&lt;/g, "<").replace(/&amp;/g, "&");
  return !!w && t.indexOf("<h1>" + w[0] + "</h1>") > 0 && t.indexOf("<p>" + w[1] + "</p>") > 0 && t.indexOf("<title>" + w[2] + " · Etiuda Studio</title>") > 0
    && t.indexOf("<footer>" + LAND[lang].foot + "</footer>") > 0 && t.indexOf('<html lang="' + lang + '">') > 0;
};
/* The policy served beside a page: nothing fetched, framed or run, the page's own style element alone, by its hash. */
const policyHolds = (csp, page) => {
  const m = /<style>([\s\S]*?)<\/style>/.exec(String(page));
  const h = m ? "'sha256-" + crypto.createHash("sha256").update(m[1], "utf8").digest("base64") + "'" : "none";
  return typeof csp === "string" && csp.indexOf("default-src 'none'; style-src " + h + ";") === 0 && !/unsafe|script-src|\*/.test(csp) && /frame-ancestors 'none'/.test(csp);
};
/* One response that fetches nothing: the mark's symbol and its mask once, every id once, the mark drawn twice by reference, the icon
   data: and nothing else that would make the browser ask for anything. */
const fetchesNothing = (page) => {
  const ids = [...page.matchAll(/\sid="([^"]*)"/g)].map((m) => m[1]), once = (re) => (page.match(re) || []).length === 1;
  const refs = [...page.matchAll(/(?:href|xlink:href)="([^"]*)"|url\(([^)]*)\)/g)].map((m) => m[1] || m[2]);
  return once(/<symbol id="m" /g) && once(/<mask /g) && once(/<mask id="[^"]+"/g) && new Set(ids).size === ids.length && (page.match(/<use href="#m"\/>/g) || []).length === 2
    && refs.every((r) => r === "data:," || (r.charAt(0) === "#" && ids.indexOf(r.slice(1)) >= 0)) && once(/<link /g) && once(/<link rel="icon" href="data:,">/g)
    && !/<(script|img|iframe|object|embed|image|audio|video|source|base)\b/i.test(page) && !/\ssrc=|\sstyle=|@import|https?:/i.test(page)
    && page.length > 60000 && page.length < 100000;
};
/* ---- si78, every landing's page: the copywriter's words in both languages, the designer's variant A whole, one response ---------- */
await leg("si78", async () => {
  const sh = await shellOn();
  let mod = null;
  try { mod = sh.mod; } finally { sh.done(); }
  const bad = [];
  for (const lang of ["en", "pl"]) for (const k of LAND_KINDS) {
    const r = mod.signInLandingHtml(k, lang);
    if (!r || !landIs(r.body, k, lang) || !policyHolds(r.policy, r.body) || !fetchesNothing(r.body) || /[‐-―‘-‟… ]/.test(r.body)) bad.push(lang + ":" + k);
  }
  const unknown = mod.signInLandingHtml("nothing-known", "de");
  const kinds = [[{ ok: false, reason: "signin-cancelled" }, "cancelled"], [{ ok: false, reason: "signin-org" }, "org"], [{ ok: false, reason: "signin-no-licence" }, "appfail"],
    [{ ok: false, reason: "signin-full" }, "appfail"], [{ ok: false, reason: "signin-refused" }, "appfail"], [{ ok: false, reason: "signin-expired" }, "appfail"],
    [{ ok: false, reason: "unreached" }, "appfail"], [{ ok: true }, "appfail"], [null, "appfail"]];
  const wrong = kinds.filter(([a, k]) => mod.signInLanding(a) !== k).map(([a, k]) => k + ":" + mod.signInLanding(a));
  const parts = { pages: bad.length === 0 && LAND_KINDS.length === 7, unknown: landIs(unknown.body, "appfail", "en"), kinds: wrong.length === 0 };
  check(Object.values(parts).every(Boolean),
    "si78 every landing in English and Polish is the copywriter's headline, line, tab title and foot in the designer's variant A, one response that fetches"
    + " nothing (the mark's symbol and mask once, drawn twice), its policy naming its one style element by hash; an unknown kind is could-not-finish; a"
    + " refusal lands cancelled, the organisation's or could-not-finish: " + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" ")
    + (bad.length ? " pages " + bad.join(",") : "") + (wrong.length ? " kinds " + wrong.join(",") : ""));
});
/* ---- si79, the loopback alone: 303 to its path, that path held until landed, served once, closed; strays answered ----------- */
await leg("si79", async () => {
  const loop = await wire.identityListen((kind) => "<p>" + kind + "</p>", (q) => new URLSearchParams(q).get("state") === "s9", CLEAN);
  const base = "http://127.0.0.1:" + loop.port;
  let settled = false;
  loop.caught.then(() => { settled = true; }, () => { settled = true; });
  const stray = await getWhole(base + "/?state=other&code=x");
  await new Promise((r) => setTimeout(r, 30));
  const waiting = !settled;
  const back = await getWhole(base + "/?code=c0de-secret&state=s9");
  const got = await loop.caught.catch(() => null);
  const again = await getWhole(base + "/?code=c0de-secret&state=s9"), withQuery = await getWhole(base + CLEAN + "?code=x"), guess = await getWhole(base + "/" + "0".repeat(16));
  let firstDone = false;
  const first = getWhole(base + CLEAN).then((r) => { firstDone = true; return r; });
  await new Promise((r) => setTimeout(r, 80));
  const held = !firstDone;
  const second = await getWhole(base + CLEAN);
  loop.land("cancelled");
  loop.land("seat");
  const one = await first;
  await new Promise((r) => setTimeout(r, 50));
  const after = await getStatus(base + "/?code=late");
  let refused = "";
  await wire.identityListen(() => "x", () => true, "/not-a-path").then(() => { refused = "listened"; }, (e) => { refused = e.message; });
  const at = String(back.headers.location || "");
  const parts = {
    stray: stray.status === 200 && stray.body === "<p>earlier</p>" && waiting && stray.headers["content-security-policy"] === "default-src 'none'",
    redirect: back.status === 303 && at === CLEAN && back.body === "" && at.indexOf("c0de") < 0 && at.indexOf("s9") < 0 && back.headers["cache-control"] === "no-store"
      && back.headers["referrer-policy"] === "no-referrer" && got === "?code=c0de-secret&state=s9",
    others: again.status === 404 && withQuery.status === 404 && guess.status === 404,
    held: held && second.status === 404 && one.status === 200 && one.body === "<p>cancelled</p>" && one.headers["cache-control"] === "no-store",
    closed: after === "ECONNREFUSED", path: /path of its own/.test(refused),
  };
  check(Object.values(parts).every(Boolean),
    "si79 a stray is answered the earlier tab's page and the wait goes on; the reply carrying the state is answered 303 to the path it was given, nothing of"
    + " the code or the state in it; another GET of /, the path with a query or another path is 404; the path's GET is held until landed, a second is 404,"
    + " the first gets the landing once and the loopback closes; a path not of the shape is refused before listening: "
    + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" "));
});
/* ---- si80, the cap: nothing landed in LOOPBACK_LAND_MS, the held GET is answered the neutral page and the loopback closes ------ */
await leg("si80", async () => {
  const loop = await wire.identityListen((kind) => "<p>" + kind + "</p>", (q) => new URLSearchParams(q).get("state") === "s8", CLEAN);
  const base = "http://127.0.0.1:" + loop.port;
  const back = await getWhole(base + "/?code=c&state=s8");
  const t0 = Date.now(), page = await getWhole(base + CLEAN), took = Date.now() - t0;
  loop.land("seat");
  await new Promise((r) => setTimeout(r, 50));
  const after = await getStatus(base + "/?code=late");
  const wireText = fs.readFileSync(path.join(ROOT, "src", "wire.cjs"), "utf8");
  check(back.status === 303 && page.status === 200 && page.body === "<p>back</p>" && took >= 7000 && took < 11000 && after === "ECONNREFUSED"
    && /\nconst LOOPBACK_LAND_MS = 8000;\n/.test(wireText),
    "si80 nothing landed within LOOPBACK_LAND_MS (8 s): the held GET is answered the neutral page, a landing after is nothing and the loopback closes: "
    + [back.status, page.status, page.body, took + "ms", after].join(" "));
});
/* ---- si81, the shell's press lands the loopback: a configured tree, the browser stood in, the provider and the service by net ---- */
await leg("si81", async () => {
  const { tree, planted: once } = treeWithIds("tree-landing", MS.clientId, "");
  const sh = await shellOn({ root: tree });
  const runs = {};
  try {
    await sh.mod.makeKey();
    for (const [name, reply] of [["refused", (st) => "code=c0de&state=" + encodeURIComponent(st)], ["cancelled", (st) => "error=access_denied&state=" + encodeURIComponent(st)],
      ["org", (st) => "error=consent_required&state=" + encodeURIComponent(st)]]) {
      /* The shell reads its own clock, so the token is issued now. */
      const setNonce = standIn(MS, { service: { ok: false, reason: "no-licence" }, claims: { iat: Math.floor(Date.now() / 1000), exp: Math.floor(Date.now() / 1000) + 3600 } });
      const seen = sh.opened.length;
      const press = sh.ask("studio:licence-signin", "microsoft");
      for (let i = 0; i < 200 && sh.opened.length === seen; i++) await new Promise((r) => setTimeout(r, 10));
      const q = new URL(sh.opened[seen] || "https://x.invalid/").searchParams, redirect = q.get("redirect_uri") || "http://127.0.0.1:1";
      setNonce(q.get("nonce"));
      const back = await getWhole(redirect + "/?" + reply(q.get("state") || ""));
      let page = await getWhole(redirect + String(back.headers.location || "/none"));
      /* Moved for the account's picture (tests/account-picture.mjs ap5): Microsoft's first request asks User.Read, so the
         organisation's refusal of it sends the same window on, once, without it; refused again, it lands as before. Was: the
         refusal landed at once. New: the loopback's own path answers 303 to Microsoft's page once more, whose refusal lands. */
      let onward = 0;
      if (page.status === 303 && /^https:\/\/login\.microsoftonline\.com\//.test(String(page.headers.location || ""))) {
        onward = 1;
        const q2 = new URL(String(page.headers.location)).searchParams;
        const back2 = await getWhole(redirect + "/?" + reply(q2.get("state") || ""));
        page = await getWhole(redirect + String(back2.headers.location || "/none"));
      }
      const said = await press;
      runs[name] = { back: back.status, at: String(back.headers.location || ""), page, why: said && said.said ? said.said.why : "", onward };
    }
  } finally { sh.done(); }
  const ok = (r, kind, why) => !!r && r.back === 303 && /^\/[0-9a-f]{16}$/.test(r.at) && r.page.status === 200 && landIs(r.page.body, kind, "en")
    && policyHolds(r.page.headers["content-security-policy"], r.page.body) && r.why === why;
  const mainText = fs.readFileSync(path.join(ROOT, "shell", "main.js"), "utf8");
  const parts = { planted: once, refused: ok(runs.refused, "appfail", "signin-no-licence"), cancelled: ok(runs.cancelled, "cancelled", "signin-cancelled"),
    org: ok(runs.org, "org", "signin-org") && runs.org.onward === 1 && runs.refused.onward === 0 && runs.cancelled.onward === 0,
    /* Moved for the account's picture: old, the taken sign-in's handler was one line, land then return v; new, it lands the seat first,
       then waits a bounded while for the account's picture, then returns v; the refusal's landing is the same line as before; the window between them is now up to 900 characters (was 600) for the line that drops the last account's picture. */
    /* Moved for the person's store (tests/lead-store.mjs): old, a taken sign-in landed the seat; new, the same, then the copies kept
       with the account are looked at; the window is now up to 1300 characters (was 900). */
    /* Moved for a co-administrator with no seat (si160): old, "back" for an administrator's card alone; new, also for a seatless sign-in, under
       a comment saying so. */
    /* Moved for an account whose work is not the work here (tests/lead-store.mjs le21): old, who signed in was read from the state here alone;
       new, from the account's own folder where it waits there; the window is now up to 1900 characters (was 1300). */
    seat: /\}, \(\) => kept, provider\.id\)\.then\(async \(v\) => \{\s*\/\*[^*]*\*\/\s*const home = [^\n]+ : readServiceState\(\);\s*land\(v && \(st\.by === "admin" \|\| st\.signinSeatless === true\) \? "back" \/\* plant:signin-seatless-land \*\/\s*: "seat"\);[\s\S]{0,1900}?return Object\.assign\(v, \{ picture: pictureNow\(readServiceState\(\)\) \}\);\s*\}, \(err\) => \{ land\(signInLanding\(flowed, managedHere\(\)\)\); throw err; \}\)/.test(mainText) };
  check(Object.values(parts).every(Boolean),
    "si81 the shell's press lands the loopback with how the sign-in ended: the service's refusal could-not-finish, the person's Cancel and the organisation's"
    + " refusal at the provider each their own page, under the page's policy, after a 303 to the loopback's own path; a sign-in taken lands the seat: "
    + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" ") + " " + JSON.stringify(Object.fromEntries(Object.entries(runs).map(([k, r]) => [k, [r.back, r.at, r.page.status, r.why]]))));
});

/* ---- si82, RETIRED 2026-12-02 with Free seat (the owner's ruling: "remove. This is exactly the kind of end-of-principal-
   development-stage simplification that I'm after."; the complication sweep's B). It held: "Free seat as decision 46 allows: offered to a lead who
   does not own the licence only for a person it admitted by code, to the owner for every desk; a press for anyone else sends nothing and says the
   owner can free it; a refusal from the service (not-yours) is said the same and leaves the seat book as it was; a co-lead's desk is said as the
   owner's alone to free; the lead's own guest and the owner's press are freed as before". Now: the desk's Free seat is gone from the page, the bridge
   and the shell, Remove being the one act; the lead seats' Free is the Administration page's Release seat. ------------------------------------ */
await leg("si82", async () => {
  const mainText = fs.readFileSync(path.join(ROOT, "shell", "main.js"), "utf8"), preload = fs.readFileSync(path.join(ROOT, "shell", "preload.js"), "utf8");
  const parts = {
    shellGone: mainText.indexOf('answer("studio:seat-free"') < 0 && mainText.indexOf('"studio:seat-free"') < 0,
    bridgeGone: !/\bseatFree:/.test(preload) && PAGE.indexOf("API.seatFree") < 0,
    pageGone: PAGE.indexOf('"seat-free":') < 0 && PAGE.indexOf('data-act="seat-free"') < 0,
    /* MOVED: the lead seats' Free left Account for the Administration page's Release seat (studio:licence-people-act), and its own channel went. */
    leadSeatGone: mainText.indexOf('"studio:licence-seat-free"') < 0 && !/licenceSeatFree:/.test(preload),
  };
  check(Object.values(parts).every(Boolean),
    "si82 Free seat of a desk is gone from the page, the bridge and the shell (Remove is the one act), and so is the lead seats' own Free: "
    + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" "));
});

/* ---- si83, a lead whose own seat lapsed is told the seat was not freed (the test architect's read of 364b2572): the service's
   403 not-lead, about the asker alone, said as such, and the seat book left as it was; the owner's Free of a lead seat the same ---- */
await leg("si83", async () => {
  const DESK_ADA = "k-ada0ada0ada0ada0";
  // MOVED (wording): const LAPSED = "This Studio no longer holds a lead seat on the licence, so nothing was changed. Signing in again, under Account, takes one again where the licence still has one for this account.";
  const LAPSED = shellSaid("not-lead"), SHOWN_83 = "a3".repeat(16);
  const thread = (verb) => Promise.resolve(verb === "teamFacts" ? { team: { id: TEAM_ID, epoch: 1, roster: [{ id: DESK_ADA }] } } : {});
  const scenario = async (root) => {
    const sh = await shellOn({ thread, root });
    const was = answer, sent = [];
    answer = async (url) => {
      const route = String(url).replace(/^.*\/v1\//, "");
      sent.push(route);
      return route === "seat/free" ? { status: 403, body: '{"ok":false,"reason":"not-lead"}' }
        : route === "seat/list" ? { status: 200, body: JSON.stringify({ ok: true, seats: [{ code: CODE3, person: "f3".repeat(32), you: false, named: true }], counts: null }) }
        : { status: 404, body: "{}" };
    };
    const press = async (ch, ...a) => { try { return await sh.ask(ch, ...a); } catch (e) { return { threw: String(e && e.message) }; } };
    const out = {};
    let deskAfter = "";
    try {
      await sh.mod.makeKey();
      /* The Studio still believes it owns the licence (its last check), so nothing stops the press before the service. */
      fs.writeFileSync(sh.file("licence-service.json"), JSON.stringify({ by: "signin", provider: "microsoft", signinCode: CODE1, signinOwner: true,
        signinAdministers: [{ licence: SHOWN_83, name: "Harbour Ltd", role: "owner", held: 1, of: 3 }] }));
      fs.writeFileSync(sh.file("desk-seats.json"), JSON.stringify({ [TEAM_ID]: { desks: {
        [DESK_ADA]: { state: "seated", seat: PERSON_ADA, code: ADA, until: NOW + 86400000, last: PERSON_ADA } } } }));
      /* RETIRED 2026-12-02 with a desk's Free seat (si82): out.desk pressed studio:seat-free for a desk and read the lapsed sentence. */
      const book = (JSON.parse(fs.readFileSync(sh.file("desk-seats.json"), "utf8"))[TEAM_ID] || {}).desks || {};
      deskAfter = book[DESK_ADA].state + (book[DESK_ADA].seat ? "+seat" : "");
      /* Moved for board 1017: the seat is named by the pseudonym the seat list gave; the shell sends its code. */
      await press("studio:licence-seats");
      /* MOVED: Release seat on the Administration page, one part of studio:licence-people-act on the licence shown. */
      const lead = await press("studio:licence-people-act", "release", ["f3".repeat(32)], SHOWN_83);
      out.leadSeat = sent.filter((r) => r === "seat/free").length === 1 && JSON.stringify(lead).includes(LAPSED);
    } finally { answer = was; sh.done(); }
    return { out, deskAfter };
  };
  const { out: real, deskAfter } = await scenario(undefined);
  /* The sentence taken out of the shell's table, in a copy of the tree, turns both parts red (the line read as "not reached"). */
  const PLANTS_OFF = process.env.ETIUDA_PLANTS === "off";
  let planted = PLANTS_OFF ? "skipped" : "";
  if (!PLANTS_OFF) {
    const tree = path.join(A5_SCRATCH, "tree-s46-not-lead");
    for (const d of ["shell", "src", "ui", path.join("service", "licence"), path.join("engine", "pinned")]) fs.cpSync(path.join(ROOT, d), path.join(tree, d), { recursive: true });
    fs.copyFileSync(path.join(ROOT, "package.json"), path.join(tree, "package.json"));
    const at = path.join(tree, "shell", "main.js"), text = fs.readFileSync(at, "utf8");
    const line = '  "not-lead": "' + LAPSED + '", /* plant:s46-not-lead */\n';
    if (text.split(line).length !== 2) planted = "anchor";
    else {
      fs.writeFileSync(at, text.replace(line, () => ""));
      const r = (await scenario(tree)).out;
      planted = r.leadSeat === false ? "red" : "held";
    }
  }
  const parts = Object.assign({}, real, { plant: PLANTS_OFF || planted === "red" });
  check(Object.values(parts).every(Boolean),
    "si83 a lead whose own seat lapsed presses Free seat and is told the seat was not freed (the service's 403 not-lead, said in its own"
    + " sentence), the desk still seated in the book; the owner's Free of a lead seat says the same: "
    + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" ") + " the desk after the press: " + deskAfter + " plant " + planted);
});

/* ---- si90, the sealed refresh token: a file of its own, which Reset and Remove my data take, and Sign out always forgets --------- */
await leg("si90", async () => {
  const TOKEN = "signin-token.json";
  const run = async (root) => {
    const sh = await shellOn(root ? { root } : {});
    const out = {};
    asked.length = 0;
    try {
      fs.writeFileSync(sh.file("licence-service.json"), JSON.stringify({ by: "signin", provider: "microsoft", refreshSealed: "c2VhbGVk", signinCode: CODE1,
        lead: open.public, checked: NOW, tried: NOW }));
      await sh.ask("studio:licence");
      const st = JSON.parse(fs.readFileSync(sh.file("licence-service.json"), "utf8"));
      const tok = fs.existsSync(sh.file(TOKEN)) ? JSON.parse(fs.readFileSync(sh.file(TOKEN), "utf8")) : null;
      out.moved = !("refreshSealed" in st) && st.by === "signin" && !!tok && tok.refreshSealed === "c2VhbGVk";
      await sh.ask("studio:licence-signout");
      out.signedOut = !fs.existsSync(sh.file(TOKEN)) && !("refreshSealed" in JSON.parse(fs.readFileSync(sh.file("licence-service.json"), "utf8")));
      fs.writeFileSync(sh.file("licence-service.json"), JSON.stringify({ by: "key", lead: open.public, checked: NOW, tried: NOW }));
      fs.writeFileSync(sh.file(TOKEN), JSON.stringify({ refreshSealed: "c3RyYXk=" }));
      await sh.ask("studio:licence-signout");
      const after = JSON.parse(fs.readFileSync(sh.file("licence-service.json"), "utf8"));
      out.stray = !fs.existsSync(sh.file(TOKEN)) && after.by === "key";
      const nsh = fs.readFileSync(path.join(root || ROOT, "packaging", "installer-pages.nsh"), "utf8");
      out.keepLists = sh.mod.isResetStudioKept(TOKEN) === false && sh.mod.isResetStudioKept("licence-service.json") === true
        && nsh.indexOf('"' + TOKEN + '"') < 0 && nsh.indexOf('"licence-service.json"') < 0 && nsh.indexOf("!macro studioDataClear") > 0;
      out.sendsNothing = asked.length === 0;
    } finally { sh.done(); }
    return out;
  };
  const real = await run(null);
  const PLANTS_OFF = process.env.ETIUDA_PLANTS === "off";
  const planted = {};
  if (!PLANTS_OFF) {
    for (const [mark, part] of [["token-apart", "moved"], ["signout-token", "stray"]]) {
      const tree = path.join(A5_SCRATCH, "tree-si90-" + mark);
      for (const d of ["shell", "src", "ui", "packaging", path.join("service", "licence"), path.join("engine", "pinned")]) fs.cpSync(path.join(ROOT, d), path.join(tree, d), { recursive: true });
      fs.copyFileSync(path.join(ROOT, "package.json"), path.join(tree, "package.json"));
      const at = path.join(tree, "shell", "main.js"), lines = fs.readFileSync(at, "utf8").split("\n");
      const hits = lines.map((l, i) => (l.indexOf("/* plant:" + mark + " */") >= 0 ? i : -1)).filter((i) => i >= 0);
      if (hits.length !== 1) { planted[mark] = "on " + hits.length + " lines"; continue; }
      lines.splice(hits[0], 1);
      fs.writeFileSync(at, lines.join("\n"));
      planted[mark] = (await run(tree))[part] === false ? "red" : "held";
    }
  }
  const parts = Object.assign({}, real, { plants: PLANTS_OFF || Object.values(planted).every((v) => v === "red") });
  check(Object.values(parts).every(Boolean),
    "si90 the sealed refresh token lives in signin-token.json, moved out of an older licence-service.json at the first read; Sign out removes it,"
    + " and removes a stray one beside a Studio activated by its key, keeping how it was activated; neither Reset's keep list nor the uninstaller's"
    + " names it; Reset keeps licence-service.json and the uninstaller's Remove my data takes it with the rest; nothing is sent: " + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" ")
    + " plants " + JSON.stringify(planted));
});

/* ---- si91, the door's mark carries no line (the product owner's note on the door's left half, 2026-11-15) ---------------------------------- */
await leg("si91", async () => {
  const css = fs.readFileSync(path.join(ROOT, "ui", "index.html"), "utf8");
  /* The door's mark is a span of the class mk, and the import marker's rules draw a wavy swash under .mk as a background image; the door
     must unset that image and the padding it sits in, for the span at rest and under the pointer. The band's mark and the About's head
     (markHtml() outside the door) are not in a .mk, so they are not touched. */
  const holds = (text) => {
    const rule = /\.si-door \.mk,\.si-door \.mk:hover\{([^}]*)\}/.exec(text);
    const own = /'<div class="l"><span class="mk">' \+ markHtml\(\)/.test(PAGE);
    return !!rule && /(^|;)background:none(;|$)/.test(rule[1]) && /(^|;)padding-bottom:0(;|$)/.test(rule[1]) && own;
  };
  const real = holds(css);
  const PLANTS_OFF = process.env.ETIUDA_PLANTS === "off";
  let planted = "NOT RUN";
  if (!PLANTS_OFF) {
    const lines = css.split("\n"), at = lines.findIndex((l) => l.indexOf("/* plant:door-mark-line */") >= 0);
    if (at < 0) planted = "anchor";
    else { lines[at] = ".si-door .mk,.si-door .mk:hover{width:52px;height:52px;color:var(--mark);margin-bottom:26px}"; planted = holds(lines.join("\n")) ? "held" : "red"; }
  } else console.log("  NOT RUN si91 plant: the rule's two declarations taken out turn the check red (ETIUDA_PLANTS=off)");
  check(real && (PLANTS_OFF || planted === "red"), "si91 the door's mark, a span of the class mk, draws no line: the door unsets the marker's swash image and its padding, at rest and under the pointer,"
    + " and the span is the door's own; plant " + planted);
});

/* ---- si84 to si86: a team is its lead's own (board 1000; decision 47, held for a ruling) --------------------- */
await leg("si84", async () => {
  const sent = [];
  const answers = [
    /* MOVED (board 1017, Studio sends no person's code): each row by its pseudonym, a row without one dropped; the naming by code (lead/name) is gone from the client, so its two
       answers are no longer asked for. Was: each row by code, a bad code dropped, and two lead/name answers. */
    /* One seat: every seat on the licence with whether its person leads, their team's size and whether they own it; the one count {held, of}. */
    { ok: true, seats: [{ code: CODE1, person: "a1".repeat(32), seen: "2026-11-11", proved: "2026-11-10", you: true, leader: true, owner: true, team: 4 },
      { code: CODE3, person: "a3".repeat(32), seen: null, proved: null, you: false, leader: false, team: 0 }, { code: CODE4, seen: "2026-11-09" }],
      counts: { held: 1, of: 3 }, orgDesks: false },
    { ok: true, orgDesks: true },
    { ok: true, people: [{ code: CODE3, person: "ab".repeat(32), signedIn: "2026-11-10", added: false }, { person: "cd".repeat(32), signedIn: "2026-11-09" }] },
  ];
  const ask = async (route, bytes) => { sent.push({ route, body: JSON.parse(Buffer.from(bytes).toString("utf8")) }); return { status: 200, bytes: Buffer.from(JSON.stringify(answers.shift())) }; };
  const pub = crypto.createPublicKey({ key: Buffer.concat([Buffer.from("302a300506032b6570032100", "hex"), Buffer.from(open.public, "hex")]), format: "der", type: "spki" });
  const verified = (bytes, sig) => !!sig && crypto.verify(null, Buffer.from(bytes), pub, Buffer.from(sig, "hex"));
  let list = null, set = null, people = null;
  /* The mutant of the one-seat client: whether a seat's person leads, kept as never. */
  let leaderMutant = "skipped";
  if (process.env.ETIUDA_PLANTS !== "off") {
    const t = plantedTree("list-client-leader", [[path.join("src", "licence-client.mjs"), "leader: x.leader === true, team: count(x.team)", "leader: false, team: count(x.team)"]]);
    const M = t ? await import(pathToFileURL(path.join(t, "src", "licence-client.mjs")).href + "?leader") : null;
    const ml = M ? await M.seatList(async () => ({ status: 200, bytes: Buffer.from(JSON.stringify({ ok: true, seats: [{ person: "a1".repeat(32), leader: true, team: 4 }], counts: { held: 1, of: 3 } })) }), open, NOW) : null;
    leaderMutant = !M ? "anchor" : ml && ml.ok === true && ml.seats[0].leader === true ? "held" : "red";
  }
  try {
    list = await C.seatList(ask, open, NOW);
    set = await C.setOrgDesks(ask, open, true, NOW + 3);
    people = await C.listPeople(ask, open, NOW + 4);
  } catch { list = null; }
  const b = (i) => (sent[i] ? sent[i].body : {});
  const parts = {
    /* One seat: no naming and no unnamed seat; each seat says whether its person leads (mutant list-client-leader). */
    list: !!list && list.ok === true && list.orgDesks === false && list.seats.length === 2 && list.seats[0].leader === true && list.seats[0].owner === true
      && list.seats[0].team === 4 && list.seats[1].leader === false && list.seats[1].team === 0 && JSON.stringify(list.counts) === '{"held":1,"of":3}'
      && !("unnamed" in list) && !("namings" in list) && !JSON.stringify(list).includes(CODE1) && (leaderMutant === "red" || leaderMutant === "skipped"),
    /* MOVED (board 1017, Studio sends no person's code): the client has no naming by code at all (nameLead gone; lead/invite and lead/pick are si108's). Was: "lead/name is signed
       over requests.mjs's bytes and carries exactly its fields, a typed code read in any grouping and one not a code sending nothing". */
    name: typeof C.nameLead === "undefined",
    set: !!set && set.ok === true && b(1).orgDesks === true && JSON.stringify(Object.keys(b(1)).sort()) === '["lead","orgDesks","sig","t"]'
      && typeof Q.licenceSetBytes === "function" && verified(Q.licenceSetBytes({ orgDesks: true, lead: open.public, t: NOW + 3 }), b(1).sig),
    added: !!people && people.ok === true && people.people.find((p) => p.person === "ab".repeat(32)).added === false && people.people.find((p) => p.person === "cd".repeat(32)).added === undefined,
    unsent: sent.length === 3 && sent.map((s) => s.route).join() === "seat/list,licence/set,person/list",
    keep: C.keepWho({}, { ok: true, me: CODE1, owner: false, ask: "owner" }).signinAskOwner === true
      && C.keepWho({ signinAskOwner: true }, { ok: true, me: CODE1, owner: false }).signinAskOwner === undefined
      && C.keepWho({}, { ok: true, me: CODE1, owner: true, orgDesks: false }).orgDesks === false
      && C.keepWho({ orgDesks: true }, { ok: true, me: CODE1, owner: false, orgDesks: true }).orgDesks === undefined,
  };
  check(Object.values(parts).every(Boolean),
    "si84 the client: the owner's seat list keeps who leads, each team's size and the one count (one seat), and the switch; lead/name and"
    + " licence/set are each signed over requests.mjs's bytes and carry exactly their fields, a typed code read in any grouping and one not a"
    + " code sending nothing; the list of people keeps whether each is added; an answer's ask and the owner's switch are kept as said"
    + " (MOVED, Studio sends no person's code: every row by pseudonym and no code kept, and no naming by code left in the client, licence/set"
    + " still signed over its bytes): "
    + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" "));
});

await leg("si85", async () => {
  /* The product designer's design (/handoff.md), its words placeholders. */
  /* Moved for board 1017: old seats and colleagues by code, a name written beside a code; new: by the person's pseudonym, with the name and
     address the service gives, a colleague named by pseudonym (lead/pick). */
  const P1 = "f1".repeat(32), P3 = "f3".repeat(32), P2 = "f2".repeat(32), PU = "f4".repeat(32), PV = "f5".repeat(32);
  /* One seat: every seat with who leads, and the licence's one count; no naming, no colleagues to name and no desk count of their own. */
  const SEATS = [{ person: P1, name: "Marta", seen: "2026-11-11", proved: "2026-11-10", you: true, leader: true, owner: true, team: 3 },
    { person: P3, name: "Jan", address: "jan@example.com", seen: "2026-11-09", proved: "2026-11-01", you: false, leader: true, team: 1 },
    { person: P2, seen: null, proved: null, you: false, leader: false }];
  void PU; void PV;
  const COUNTS = (of) => ({ held: 2, of });
  const ownerHeld = Object.assign({}, SIGNED, { signinCode: CODE1, signinOwner: true, orgDesks: false, orgDesksAsk: false });
  const seats = (of) => () => Promise.resolve({ error: null, seats: SEATS, counts: COUNTS(of), orgDesks: false });
  /* MOVED (the designer's notes of 15 December): the seats, each team's size, Release seat, Who may take a seat and its question asked once
     leave Account for Administration (tests/account-admin-rows.mjs ar3, ar4, ar6); Account is the person's: none of them is drawn, asked
     or not, and pressing nothing there asks the switch. */
  const owner = await studio(ownerHeld, { api: { licenceSeats: seats(4) } });
  const before = owner.sx(), text = plainText(before);
  const asking = await studio(Object.assign({}, ownerHeld, { orgDesksAsk: true }), { api: { licenceSeats: seats(4) } });
  const asked = asking.sx();
  const none = (h) => !/data-lead-seats|data-org-desks|si-ask|data-act="lic-seat-free"|data-act="lic-switch"|data-act="switch-pick"|data-act="switch-ask"|data-lead-team-group/.test(h)
    && plainText(h).indexOf("Who may take a seat") < 0 && plainText(h).indexOf("Release seat") < 0;
  const owned = { gone: none(before) && none(asked) && !codeIn(before), seat: text.indexOf("This account's licence") >= 0 && text.indexOf("· owner") < 0,
    asksNothing: !owner.calls.some((c) => /^licenceSwitch/.test(c)) && !asking.calls.some((c) => /^licenceSwitch/.test(c)),
    overview: !/data-switch-ask|si-ask/.test(asking.home2()) };
  /* A colleague on a trial of their own; a named lead's own team, as Your team (the designer's notes of 15 December). */
  const member = await studio(Object.assign({}, SIGNED, { signinCode: CODE3, signinOwner: false, signinAskOwner: true,
    licence: { status: "trial", trial: { until: "2026-11-27", ends: NOW + 14 * 86400000 }, unusable: null } }));
  const memberSx = member.sx();
  const lead = await studio(Object.assign({}, SIGNED, { signinCode: CODE3, signinOwner: false }), { api: {
    licenceTeam: () => Promise.resolve({ error: null, team: 5, owner: CODE1, desks: { held: 18, of: 30 } }) } });
  const leadSx = lead.sx(), leadText = plainText(leadSx);
  const others = {
    member: /data-ask-owner/.test(memberSx) && plainText(memberSx).indexOf("Trial, day ") >= 0 && plainText(memberSx).indexOf("Trial until ") >= 0
      && plainText(memberSx).indexOf("Its owner can name this account a team leader") >= 0
      && !member.calls.some((c) => /^licenceTeam|^licenceSeats/.test(c)),
    lead: /data-acct-team/.test(leadSx) && !codeIn(leadSx) && leadText.indexOf("Seats held: 5") >= 0
      && leadText.indexOf("The licence's owner assigns team leaders. All teams share the licence's seats: 18 of 30 in use.") >= 0 && none(leadSx),
  };
  const pl = await studio(ownerHeld, { lang: "pl", api: { licenceSeats: seats(4) } });
  const plText = plainText(pl.sx());
  const polish = plText.indexOf("Kto może zająć miejsce") < 0 && plText.indexOf(tableSaid("Release seat").pl) < 0 && plText.indexOf("Who may take") < 0
    && plText.indexOf("Licencja tego konta") >= 0 && plText.indexOf("· właściciel") < 0;
  const leadPl = await studio(Object.assign({}, SIGNED, { signinCode: CODE3, signinOwner: false }), { lang: "pl", api: {
    licenceTeam: () => Promise.resolve({ error: null, team: 5, owner: CODE1, desks: { held: 18, of: 30 } }) } });
  const arrived = { poolPl: plainText(leadPl.sx()).replace(/\u00a0/g, " ").indexOf("Liderów zespołów wyznacza właściciel licencji. Wszystkie zespoły korzystają ze wspólnych miejsc licencji: zajęte 18 z 30.") >= 0 };
  const parts = Object.assign({}, owned, others, { polish }, arrived);
  check(Object.values(parts).every(Boolean),
    "si85 Account is the person's (MOVED, the designer's notes of 15 December: the seats, Release seat, Who may take a seat and its question asked once"
    + " are Administration's, tests/account-admin-rows.mjs ar3, ar4, ar6): none of them drawn, asked or not; a colleague's trial and whom to ask;"
    + " a named lead's own team as Your team, the owner assigning team leaders and the licence's seats shared, no code; Polish whole: "
    + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" "));
});

/* One seat: the naming by address (lead/invite) is gone from the client and the service, so its refusal for a full licence is no longer asked. */
const run86 = async (root) => {
  const sh = await shellOn({ root });
  const was = answer, sent = [];
  const out = {};
  try {
    await sh.mod.makeKey();
    const state = (o) => fs.writeFileSync(sh.file("licence-service.json"), JSON.stringify(Object.assign({ by: "signin", provider: "microsoft", signinCode: CODE1 }, o)));
    const REF = "ab".repeat(16);
    answer = async (url, init) => {
      const route = String(url).replace(/^.*\/v1\//, ""), body = init && init.body ? JSON.parse(Buffer.from(init.body).toString("utf8")) : {};
      sent.push({ route, body });
      if (route === "licence/set") return { status: 200, body: JSON.stringify({ ok: true, orgDesks: body.orgDesks }) };
      return { status: 404, body: "{}" };
    };
    /* What the shell sent besides the seat list it reads back after an act. */
    const acts = () => sent.filter((x) => x.route !== "seat/list");
    const refusedOf = async (fn) => { try { const r = await fn(); return r && r.error ? JSON.stringify(r) : ""; } catch (e) { return String(e && e.message || e); } };
    state({ signinOwner: false, orgDesks: true, licenceRef: REF });
    const lead = await sh.ask("studio:licence");
    out.leadNone = lead.orgDesks === null && lead.orgDesksAsk === false
      && (await refusedOf(() => sh.ask("studio:licence-switch", true))).length > 0 && acts().length === 0;
    state({ signinOwner: true, orgDesks: false, licenceRef: REF, signinAskOwner: false });
    const ownerNow = await sh.ask("studio:licence");
    out.ask = ownerNow.orgDesks === false && ownerNow.orgDesksAsk === true;
    const kept = await sh.ask("studio:licence-switch", false);
    out.keptSendsNothing = acts().length === 0 && kept.orgDesksAsk === false && JSON.parse(fs.readFileSync(sh.file("licence-service.json"), "utf8")).orgDesksAsked === REF;
    const on = await sh.ask("studio:licence-switch", true);
    out.on = acts().length === 1 && acts()[0].route === "licence/set" && acts()[0].body.orgDesks === true && on.orgDesks === true;
    state({ signinOwner: false, signinAskOwner: true });
    out.member = (await sh.ask("studio:licence")).signinAskOwner === true;
  } finally { answer = was; sh.done(); }
  return out;
};
await leg("si86", async () => {
  const out = await run86(undefined);
  /* The mutant: the switch no longer the owner's alone. */
  let switchMutant = "skipped";
  if (process.env.ETIUDA_PLANTS !== "off") {
    const t = plantedTree("switch-owner", [[path.join("shell", "main.js"), 'if (st.by !== "signin" || st.signinOwner !== true || typeof on !== "boolean") throw R.refuse(licenceSaid("switch-owner"));',
      'if (st.by !== "signin" || typeof on !== "boolean") throw R.refuse(licenceSaid("switch-owner"));']]);
    switchMutant = !t ? "anchor" : (await run86(t)).leadNone === false ? "red" : "held";
  }
  out.plants = switchMutant === "red" || switchMutant === "skipped";
  check(Object.values(out).every(Boolean),
    "si86 the shell: the switch is the owner's alone, anyone else refused with nothing sent (mutant switch-owner); the switch is asked once per"
    + " licence, kept off sending nothing and on sending licence/set; a colleague's ask passed to the page (one seat: the naming by address and"
    + " its full licence's refusal are gone): " + Object.entries(out).map(([k, v]) => k + "=" + v).join(" ") + " " + switchMutant);
});

/* ---- si87 to si89: the administrator of a licence whose seats follow Microsoft Entra (decision 49, held for a ruling) ---------
   the criterion: "a large company's IT decides, in tools it already uses and without touching each computer, who may use
   Etiuda, in which role and with which account, and an ordinary user on a managed computer is shown nothing to buy, try, switch or
   administer". An administrator holds no seat: Studio asks licence/admin for the licence's card and shows it, and nothing else. */
/* LICENCE/ADMIN'S ANSWERS, MADE BY THE SERVICE ITSELF: the tree's core.mjs (or a planted copy's, `root`) run in process over a stand-in D1,
   as licence-studio drives it, never written by hand, so a change to the answer reaches the client's legs at once. A licence whose seats
   follow Entra, three of its five seats held; the administrator's ID and access tokens from a stand-in provider. `waiting` people signed in
   at a desk of the tenant and not seated are added before the second answer. */
async function adminAnswers(root, waiting) {
  const at = (...p) => pathToFileURL(path.join(root, ...p)).href;
  (await import("node:module")).registerHooks({ load(url, context, next) {
    /* The pin's catalog-v2.js is an ES module in a folder whose package.json says CommonJS, read by its syntax for the Worker's imports. */
    if (/\/engine\/pinned\/src\/modules\/catalog-v2\.js$/.test(url)) return Object.assign({}, next(url, Object.assign({}, context, { format: "module" })), { format: "module" });
    return next(url, context);
  } });
  const [W, CORE, RQ, Lm, D1] = await Promise.all([import(at("service", "licence", "worker.mjs")), import(at("service", "licence", "core.mjs")),
    import(at("service", "licence", "requests.mjs")), import(at("src", "licence.mjs")), import(pathToFileURL(path.join(ROOT, "tests", "d1-stand-in.mjs")).href)]);
  const ed = () => { const privateKey = crypto.generateKeyPairSync("ed25519").privateKey;
    const pub = crypto.createPublicKey(privateKey).export({ type: "spki", format: "der" }).subarray(-32).toString("hex");
    return { privateKey, pub, id: "studio-" + crypto.createHash("sha256").update(Buffer.from(pub, "hex")).digest("hex").slice(0, 16),
      der: privateKey.export({ type: "pkcs8", format: "der" }).toString("hex") }; };
  const rootK = ed(), serviceK = ed(), DAYS = 86400000, now = () => Date.now();
  const delegation = Lm.createTestDelegation({ key: { id: serviceK.id, pub: serviceK.pub }, may: ["licence", "relay-grant"],
    from: now() - 10 * DAYS, until: now() + 300 * DAYS }, rootK.privateKey, "etiuda-root-test");
  const rsa = crypto.generateKeyPairSync("rsa", { modulusLength: 2048 }), jwk = rsa.publicKey.export({ format: "jwk" });
  const JWKS = "https://login.microsoftonline.com/common/discovery/v2.0/keys", CLIENT = "00001111-aaaa-2222-bbbb-3333cccc4444";
  const AUD = "55556666-cccc-7777-dddd-8888eeee9999", TID = "aaaabbbb-0000-cccc-1111-dddd2222eeee", ISS = "https://login.microsoftonline.com/" + TID + "/v2.0";
  const fetchOut = async (url) => { if (url !== JWKS) throw new Error("no stand-in answers " + url);
    return new Response(JSON.stringify({ keys: [{ kty: "RSA", use: "sig", kid: "k1", x5t: "k1", n: jwk.n, e: jwk.e, issuer: "https://login.microsoftonline.com/{tenantid}/v2.0" }] }),
      { status: 200, headers: { "content-type": "application/json", "cache-control": "public, max-age=86400" } }); };
  const jwt = (claims) => { const b = (x) => Buffer.from(JSON.stringify(x)).toString("base64url"), h = b({ typ: "JWT", alg: "RS256", kid: "k1" }) + "." + b(claims);
    return h + "." + crypto.sign("sha256", Buffer.from(h), rsa.privateKey).toString("base64url"); };
  const db = D1.standInD1(fs.readFileSync(path.join(root, "service", "licence", "schema.sql"), "utf8"));
  const hashKey = crypto.randomBytes(32).toString("hex"), hmac = (t) => crypto.createHmac("sha256", Buffer.from(hashKey, "hex")).update(t).digest("hex");
  const env = { DB: db, SERVICE_KEY: serviceK.der, DELEGATION: JSON.stringify(delegation), HASH_KEY: hashKey,
    PROVIDERS: JSON.stringify([{ id: "microsoft", clientId: CLIENT, service: AUD }]) };
  const svc = CORE.makeService({ rules: W.RULES, roots: [rootK.pub], clock: now, fetch: fetchOut });
  const org = hmac("etiuda-licence-org\nmicrosoft\n" + TID), t0 = now();
  const id = Number(db.raw.prepare("INSERT INTO licences (key_hash, email_hash, org, seats, updates_until, paid_until, lead_seats, seat_source, entra_at) VALUES (?, ?, ?, ?, ?, ?, ?, 'entra', ?)")
    .run(crypto.randomBytes(32).toString("hex"), "unused", "Harbour Lamps", 5, "2027-11-30", Date.UTC(2027, 10, 30, 12), 1, t0 - DAYS).lastInsertRowid);
  db.raw.prepare("INSERT INTO admits (licence, provider, org) VALUES (?, ?, ?)").run(id, "microsoft", org);
  for (let i = 0; i < 3; i++) db.raw.prepare("INSERT INTO seats (person, licence, provider, org, seated_at, seen_at, proved_at) VALUES (?, ?, 'microsoft', ?, ?, ?, ?)")
    .run(crypto.randomBytes(32).toString("hex"), id, org, t0 - DAYS, t0, t0);
  const ask = async () => {
    const lead = ed(), seed = crypto.randomBytes(32).toString("hex"), s = Math.floor(now() / 1000), oid = "9a8b7c6d-5e4f-4a3b-8c2d-0123456789ab";
    const base = { iss: ISS, iat: s, nbf: s, exp: s + 3600, oid, tid: TID, ver: "2.0", uti: crypto.randomBytes(16).toString("base64url") };
    const idToken = jwt(Object.assign({}, base, { aud: CLIENT, sub: "card-admin", nonce: await RQ.signinNonce(lead.pub, seed) }));
    const access = jwt(Object.assign({}, base, { aud: AUD, azp: CLIENT, azpacr: "0", scp: "Licence.Use", sub: "access-card-admin", roles: ["Etiuda.Admin"],
      uti: crypto.randomBytes(16).toString("base64url") }));
    const sha = (x) => crypto.createHash("sha256").update(x).digest("hex"), t = now();
    const bytes = RQ.licenceAdminManagedBytes({ provider: "microsoft", tokenHash: sha(idToken), accessHash: sha(access), lead: lead.pub, t, seed });
    const body = { provider: "microsoft", idToken, lead: lead.pub, t, sig: crypto.sign(null, Buffer.from(bytes), lead.privateKey).toString("hex"), seed, accessToken: access };
    const res = await svc.fetch(new Request("https://etiuda.dev/licence/v1/licence/admin", { method: "POST", body: JSON.stringify(body),
      headers: { "content-type": "application/json", "cf-connecting-ip": "198.51.100." + (1 + crypto.randomInt(250)) } }), env);
    return res.json();
  };
  const card = await ask();
  for (let i = 0; i < waiting; i++) db.raw.prepare("INSERT INTO person_desks (person, desk_key, signed_at, org) VALUES (?, ?, ?, ?)")
    .run(crypto.randomBytes(32).toString("hex"), crypto.randomBytes(32).toString("hex"), now(), org);
  return { card, waiting: await ask() };
}
const ADMIN_ANSWERS = await adminAnswers(ROOT, 12);
const ADMIN_CARD = ADMIN_ANSWERS.card, ADMIN_CARD_WAITING = ADMIN_ANSWERS.waiting;
const ROTATED_REFRESH = "rt-harbour-lamp-rotated-0123456789abcdef";
const ROLE_A = "Etiuda.Admin", ROLE_L = "Etiuda.Lead";
/* A copy of the tree for a plant: in each [file, from, to], `from` replaced by `to`; null where a `from` is not there exactly once. */
function plantedTree(name, edits) {
  const tree = path.join(A5_SCRATCH, "tree-" + name);
  for (const d of ["shell", "src", "ui", path.join("service", "licence"), path.join("engine", "pinned")]) fs.cpSync(path.join(ROOT, d), path.join(tree, d), { recursive: true });
  fs.copyFileSync(path.join(ROOT, "package.json"), path.join(tree, "package.json"));
  for (const [named, from, to] of edits) {
    let file;
    try { file = textHolder(tree, named, from); } catch { return null; }
    const at = path.join(tree, file), text = fs.readFileSync(at, "utf8");
    if (text.split(from).length !== 2) return null;
    fs.writeFileSync(at, text.replace(from, () => to));
  }
  return tree;
}
/* The provider's token address and the licence service for an administrator: the code's token carries `roles` and the nonce the
   page was sent, a refreshed one `refreshRoles` and none; licence/admin and signin answer as asked. Every request is kept in `sent`. */
function adminStandIn(o = {}) {
  const sent = [];
  let nonce = "";
  answer = (url, init) => {
    if (url === MS.token) {
      const refresh = new URLSearchParams(Buffer.from(init.body).toString("utf8")).get("grant_type") === "refresh_token";
      sent.push({ route: refresh ? "token:refresh" : "token:code" });
      if (refresh && o.refuseRefresh) return { status: 400, body: JSON.stringify({ error: "invalid_grant" }) };
      const at = Math.floor((o.now ? o.now() : NOW) / 1000);
      const claims = { iss: "https://login.microsoftonline.com/" + TID + "/v2.0", aud: MS.clientId, sub: "harbour-lamp-admin", tid: TID,
        oid: "9a8b7c6d-5e4f-4a3b-8c2d-1e0f9a8b7c6d", exp: at + 3600, iat: at };
      const roles = refresh ? o.refreshRoles : o.roles;
      if (roles) claims.roles = roles;
      if (!refresh) claims.nonce = nonce;
      return { status: 200, body: JSON.stringify({ token_type: "Bearer", id_token: jwt(claims), refresh_token: refresh ? ROTATED_REFRESH : RAW_REFRESH, access_token: "opaque" }) };
    }
    const route = String(url).replace(/^.*\/v1\//, ""), body = init && init.body ? JSON.parse(Buffer.from(init.body).toString("utf8")) : {};
    sent.push({ route, body });
    const a = o[route];
    if (a) return typeof a === "function" ? a(body) : { status: a.ok === true ? 200 : 403, body: JSON.stringify(a) };
    return { status: 404, body: "{}" };
  };
  return { sent, setNonce: (n) => { nonce = n; }, routes: () => sent.map((x) => x.route) };
}
const sealOf = (t) => C.sealRefresh(vaultOn, t);
const sigHolds = (body) => crypto.verify(null, Buffer.from(Q.licenceAdminBytes({ provider: body.provider, tokenHash: crypto.createHash("sha256").update(body.idToken).digest("hex"),
  lead: body.lead, t: body.t, seed: body.seed })), keys.publicKey, Buffer.from(String(body.sig), "hex")); /* a first sign-in's seed signed, a refreshed token's none */

await leg("si87", async () => {
  const scenario = async (CC, card = ADMIN_CARD) => {
    const out = {};
    const flow = async (o) => {
      const st = adminStandIn(o);
      const b = browser((q) => { st.setNonce(q.get("nonce")); return "?code=c0de&state=" + encodeURIComponent(q.get("state")); });
      const r = await CC.signInFlow(io(b), MS, open, () => NOW);
      return { r, st, nonce: new URL(b.seen.url || "https://x.invalid/").searchParams.get("nonce") };
    };
    /* Roles a token carries are never read here (section 11.11: they ride the service's own access token, opaque to a client): a token
       claiming the Administrator's role goes to signin like any other, and only the service's answer sends Studio to the card. */
    const a = await flow({ roles: [ROLE_A], signin: { ok: false, reason: "no-role" }, "licence/admin": card });
    out.idRolesUnread = a.st.routes().join() === "token:code,signin" && a.r.admin !== true && a.r.answer.reason === "signin-no-role";
    /* Lead and Administrator both: a lead's sign-in, as before. */
    const l = await flow({ roles: [ROLE_A, ROLE_L], signin: { ok: false, reason: "no-licence" } });
    out.lead = l.st.routes().join() === "token:code,signin" && l.r.admin !== true;
    /* signin's no-role beside admin: a refreshed token, with no seed, asks for the card; the rotated refresh token is kept. */
    const n = await flow({ refreshRoles: [ROLE_A], signin: { ok: false, reason: "no-role", admin: true }, "licence/admin": card });
    const nb = (n.st.sent.find((x) => x.route === "licence/admin") || {}).body || {};
    out.afterNoRole = n.st.routes().join() === "token:code,signin,token:refresh,licence/admin" && !("seed" in nb) && sigHolds(nb)
      && n.r.admin === true && n.r.answer.card.org === "Harbour Lamps" && n.r.answer.card.seats.of === 5 && n.r.answer.card.seats.held === 3 && n.r.answer.card.waiting === 0 && n.r.org === ""
      && n.r.refreshSealed === sealOf(ROTATED_REFRESH);
    /* A card the service does not say is an administrator's is no card. */
    const u = await flow({ refreshRoles: [ROLE_A], signin: { ok: false, reason: "no-role", admin: true }, "licence/admin": Object.assign({}, card, { admin: undefined }) });
    out.adminSaid = u.r.admin !== true && u.r.answer.ok !== true;
    /* No role at all: the copywriter's refusal, nothing more asked. */
    const z = await flow({ signin: { ok: false, reason: "no-role" } });
    out.noRole = z.r.answer.reason === "signin-no-role" && z.st.routes().join() === "token:code,signin" && z.r.refreshSealed === "";
    /* The Agent role without the Lead's: its own refusal, nothing more asked; with the Administrator's role too, the card is asked as before. */
    const g = await flow({ signin: { ok: false, reason: "no-role", agent: true } });
    out.agentRole = g.r.answer.reason === "signin-agent-role" && g.st.routes().join() === "token:code,signin" && g.r.refreshSealed === "" && g.r.admin !== true;
    const ga = await flow({ refreshRoles: [ROLE_A], signin: { ok: false, reason: "no-role", admin: true, agent: true }, "licence/admin": card });
    out.agentAdmin = ga.st.routes().join() === "token:code,signin,token:refresh,licence/admin" && ga.r.admin === true && ga.r.answer.card.org === "Harbour Lamps";
    /* Check now: the sealed token refreshed and licence/admin asked with no seed; the card kept, the rotated seal with it. */
    const st0 = { by: "admin", provider: "microsoft", lead: open.public, refreshSealed: sealOf(RAW_REFRESH) };
    const ck = adminStandIn({ refreshRoles: [ROLE_A], "licence/admin": ADMIN_CARD_WAITING });
    const c1 = await CC.adminCheck(vaultIo(), MS, st0, open, () => NOW);
    const cb = (ck.sent.find((x) => x.route === "licence/admin") || {}).body || {};
    out.check = ck.routes().join() === "token:refresh,licence/admin" && !("seed" in cb) && c1.answer.ok === true
      && c1.state.adminCard.waiting === 12 && c1.state.refreshSealed === sealOf(ROTATED_REFRESH) && c1.state.by === "admin";
    adminStandIn({ refreshRoles: [], "licence/admin": { ok: false, reason: "no-role" } });
    const c2 = await CC.adminCheck(vaultIo(), MS, st0, open, () => NOW);
    adminStandIn({ refuseRefresh: true });
    const c3 = await CC.adminCheck(vaultIo(), MS, st0, open, () => NOW);
    out.checkRefused = c2.answer.reason === "signin-no-role" && c2.state.refreshSealed && c3.answer.reason === "signin-ask"
      && c3.state.signinAsk === true && !("refreshSealed" in c3.state);
    /* A person, list or seat act on a managed licence: the service's "managed", read as such. */
    adminStandIn({ "seat/free": { ok: false, reason: "managed" } });
    out.managed = (await CC.freeSeat(wire.licenceRequest, open, "ab".repeat(32), NOW)).reason === "managed";
    return out;
  };
  const real = await scenario(C);
  /* Each plant in a copy of the tree turns its part red: an Administrator sent to signin, no-role not said as the copywriter's, and
     signin's no-role beside admin not followed by the card. */
  const PLANTS_87 = [
    ["admin-card-one", "const seats = pool(a && a.seats); /* plant:admin-card-one */", "const seats = pool(a && a.seats && a.seats.lead);", "afterNoRole"],
    ["admin-said", "const card = a.admin === true ? adminCard(a) : null; /* plant:admin-said */", "const card = adminCard(a);", "adminSaid"],
    ["admin-no-role", ', "no-role": "signin-no-role" }); /* plant:admin-no-role */', " });", "noRole"],
    ["admin-after-no-role", 'answer.admin === true && refreshToken) { /* plant:admin-after-no-role */', "answer.admin === 7) {", "afterNoRole"],
    ["agent-role-reason", 'a.agent === true ? "signin-agent-role" : SIGNIN_REFUSED[a.reason] || a.reason); /* plant:agent-role-reason */', 'a.agent === 7 ? "signin-agent-role" : SIGNIN_REFUSED[a.reason] || a.reason);', "agentRole"],
    ["client-agent-carry", "  if (json.agent === true) no.agent = true; /* plant:client-agent-carry */\n", "", "agentRole"],
    ["agent-admin-after", "NO_SEAT_ROLE.includes(answer.reason) && answer.admin === true && refreshToken", 'answer.reason === "signin-no-role" && answer.admin === true && refreshToken', "agentAdmin"],
  ];
  const PLANTS_OFF = process.env.ETIUDA_PLANTS === "off";
  const planted = PLANTS_OFF ? { off: "skipped" } : {};
  for (const [name, from, to, part] of PLANTS_OFF ? [] : PLANTS_87) {
    const tree = plantedTree(name, [[path.join("src", "licence-client.mjs"), from, to]]);
    if (!tree) { planted[name] = "anchor"; continue; }
    const r = await scenario(await import(pathToFileURL(path.join(tree, "src", "licence-client.mjs")).href));
    planted[name] = r[part] === false ? "red" : "held";
  }
  /* The service's own answer changed (its card back in the two kinds' shape): the card a planted core.mjs makes turns the client red. */
  if (!PLANTS_OFF) {
    const tree = plantedTree("admin-svc-two-kinds", [[path.join("service", "licence", "core.mjs"), "seats: await seatCounts(c.db, ent, c.now), waiting: waiting.n,",
      "seats: { desk: await seatCounts(c.db, ent, c.now) }, waiting: { desk: waiting.n },"]]);
    const made = tree ? (await adminAnswers(tree, 0)).card : null;
    planted["admin-svc-two-kinds"] = !made || made.ok !== true ? "anchor" : (await scenario(C, made)).afterNoRole === false ? "red" : "held";
  }
  const parts = Object.assign({}, real, { plants: PLANTS_OFF || Object.values(planted).every((v) => v === "red") });
  check(Object.values(parts).every(Boolean),
    "si87 the client: a token's own roles claim is never read, so it signs in as any token does; Lead and Admin sign in as a lead; signin's"
    + " no-role beside admin is followed by a refreshed token's licence/admin with no seed, signed over licenceAdminBytes, its card taken only"
    + " where the service says admin; no role is signin-no-role, the Agent role without the Lead's signin-agent-role (with the Administrator's too, the card is still asked); Check now refreshes and posts licence/admin with no seed, a provider"
    + " that no longer takes the token asks for a sign-in; managed read as itself: " + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" ")
    + " " + JSON.stringify(planted));
});

await leg("si88", async () => {
  const scenario = async (root) => {
    const sh = await shellOn({ root });
    const out = {}, was = answer;
    try {
      await sh.mod.makeKey();
      /* The seat's licence the root signed works for anyone since review xi: taken out, so the administrator's
         own standing is what is judged. */
      fs.rmSync(sh.file("etiuda-studio-license.js"), { force: true });
      /* The state as the shell's readServiceState shows it: licence-service.json, with the sealed refresh token read from the file of its
         own the shell keeps it in since si90 (signin-token.json), so "kept" and "forgotten" judge the token wherever it is written. */
      const state = () => {
        const s = fs.existsSync(sh.file("licence-service.json")) ? JSON.parse(fs.readFileSync(sh.file("licence-service.json"), "utf8")) : {};
        const t = fs.existsSync(sh.file("signin-token.json")) ? JSON.parse(fs.readFileSync(sh.file("signin-token.json"), "utf8")) : {};
        return typeof t.refreshSealed === "string" ? Object.assign(s, { refreshSealed: t.refreshSealed }) : s;
      };
      /* The press, the browser stood in: the shell reads its own clock, so the tokens are issued now. */
      /* The service, not the token, says this is an administrator: signin's no-role beside admin, then the card by a refreshed token. */
      const st = adminStandIn({ roles: [ROLE_A], refreshRoles: [ROLE_A], now: Date.now, signin: { ok: false, reason: "no-role", admin: true }, "licence/admin": ADMIN_CARD });
      const seen = sh.opened.length;
      const press = sh.ask("studio:licence-signin", "microsoft").catch((e) => ({ threw: String(e && e.message || e) }));
      for (let i = 0; i < 200 && sh.opened.length === seen; i++) await new Promise((r) => setTimeout(r, 10));
      const q = new URL(sh.opened[seen] || "https://x.invalid/").searchParams, redirect = q.get("redirect_uri") || "http://127.0.0.1:1";
      st.setNonce(q.get("nonce"));
      const back = await getWhole(redirect + "/?code=c0de&state=" + encodeURIComponent(q.get("state") || ""));
      const page = await getWhole(redirect + String(back.headers.location || "/none"));
      const v = await press;
      const s1 = state();
      out.signin = st.routes().join() === "token:code,signin,token:refresh,licence/admin" && v.by === "admin" && v.provider === "microsoft" && !!v.admin
        && v.admin.org === "Harbour Lamps" && v.admin.seats.of === 5 && v.admin.seats.held === 3 && !("lead" in v.admin.seats) && v.admin.waiting === 0 && v.admin.paidUntil === "2027-11-30"
        && !!v.took && v.took.admin === "kept" && s1.by === "admin" && typeof s1.refreshSealed === "string" && s1.refreshSealed.length > 0
        && !!s1.adminCard && !("signinCode" in s1) && JSON.stringify(v).indexOf(RAW_REFRESH) < 0 && JSON.stringify(v).indexOf("refreshSealed") < 0;
      out.landing = page.status === 200 && landIs(page.body, "back", "en");
      /* A paid act is refused as a stop for an administrator, who holds no seat and so does not work, as for a Studio nobody signed in to
         (was: it waited for sign-in in the page's sentence). */
      const wait = await sh.ask("studio:proposals", "x").then((x) => JSON.stringify(x), (e) => String(e && e.message || e) + JSON.stringify((e && e.said) || {}));
      out.waits = wait.indexOf('"why":"stopped"') >= 0;
      /* Check now: licence/admin with no seed by a refreshed token, the card replaced. */
      const ck =adminStandIn({ refreshRoles: [ROLE_A], now: Date.now, "licence/admin": ADMIN_CARD_WAITING });
      const v2 = await sh.ask("studio:licence-check").catch((e) => ({ threw: String(e && e.message || e) }));
      const cb = (ck.sent.find((x) => x.route === "licence/admin") || {}).body || {};
      out.check = ck.routes().filter((r) => r !== "door/set").join() === "token:refresh,licence/admin" && !("seed" in cb)
        && !!v2.admin && v2.admin.waiting === 12 && state().adminCard.waiting === 12;
      /* Its refusal in the copywriter's words. */
      adminStandIn({ refreshRoles: [], now: Date.now, "licence/admin": { ok: false, reason: "no-role" } });
      const no = await sh.ask("studio:licence-check").then((x) => JSON.stringify(x), (e) => String(e && e.message || e));
      out.noRoleSaid = no.indexOf("This account has no Etiuda role in its organisation, so it holds no seat. Its IT department assigns the roles.") >= 0;
      /* The Agent role without the Lead's, in the copywriter's words, and no role in its own. */
      adminStandIn({ refreshRoles: [], now: Date.now, "licence/admin": { ok: false, reason: "no-role", agent: true } });
      const ag = await sh.ask("studio:licence-check").then((x) => JSON.stringify(x), (e) => String(e && e.message || e));
      out.agentRoleSaid = ag.indexOf("This account has the Agent role in its organisation, and Studio is for team leaders. The organisation's IT department assigns the Team leader role to its Microsoft accounts.") >= 0
        && ag.indexOf("holds no seat") < 0 && no.indexOf("Agent role") < 0;
      /* Sign out forgets the administrator's sign-in and its card, and ends this computer by its own key, sending nothing else (MOVED: it sent nothing). */
      const so = adminStandIn({});
      const v3 = await sh.ask("studio:licence-signout");
      const s3 = state();
      out.signout = so.sent.length === 1 && so.sent[0].route === "keys/end" && so.sent[0].body.key === so.sent[0].body.computer && v3.by === null && v3.admin === null && v3.provider === null
        && !["by", "provider", "refreshSealed", "adminCard"].some((k) => k in s3);
      /* A person, list or seat act refused on a managed licence: the copywriter's words. */
      fs.writeFileSync(sh.file("licence-service.json"), JSON.stringify({ by: "signin", provider: "microsoft", signinCode: CODE1, signinOwner: true, orgDesks: false }));
      adminStandIn({ "licence/set": { ok: false, reason: "managed" } });
      const m = await sh.ask("studio:licence-switch", true).then((x) => JSON.stringify(x), (e) => String(e && e.message || e));
      out.managedSaid = m.indexOf("Seats on this licence follow the roles the organisation's IT department assigns, so nothing was changed here.") >= 0;
    } finally { answer = was; sh.done(); }
    return out;
  };
  /* A configured tree, as si81's: Microsoft with the stand-in's client id in place of the one it ships with (or none). */
  const lcText = fs.readFileSync(path.join(ROOT, "src", "licence-client.mjs"), "utf8");
  const at0 = lcText.indexOf('Object.freeze({ id: "microsoft", issuer: "'), at1 = at0 < 0 ? -1 : lcText.indexOf('clientId: "', at0), at2 = at1 < 0 ? -1 : lcText.indexOf('",', at1 + 11);
  const anchor = at2 < 0 ? "MICROSOFT ENTRY NOT FOUND" : lcText.slice(at0, at2 + 2);
  const configured = at2 < 0 ? anchor : lcText.slice(at0, at1) + 'clientId: "' + MS.clientId + '",';
  const tree = plantedTree("admin-shell", [[path.join("src", "licence-client.mjs"), anchor, configured]]);
  const real = tree ? await scenario(tree) : { configured: false };
  /* Each plant in a configured copy turns its part red: the card taken as a licence, Check now sent to check, Sign out leaving it. */
  /* plant:admin-waits is no longer proved here: the line it guards (signInWaitsNow's exception for an administrator) is reached by no channel,
     for the gate refuses an administrator's paid act first. The mark stays in shell/main.js, which the plant guard keeps. */
  const PLANTS_88 = [
    ["admin-now-one", "seats: pool(c.seats), waiting: Number(c.waiting) || 0, /* plant:admin-now-one */", "seats: { lead: pool(c.seats) }, waiting: 0,", "signin"],
    ["admin-act", 'if (way === "signin" && a.admin === true && a.card) { /* plant:admin-act */', "if (false) {", "signin"],
    ["admin-step", 'if (st.by === "admin") { /* plant:admin-step */', "if (false) {", "check"],
    ["admin-signout", 'if (st.by === "signin" || st.by === "admin") for (const k of SIGNED_IN_STATE) delete next[k]; /* plant:admin-signout */', 'if (st.by === "signin") for (const k of SIGNED_IN_STATE) delete next[k];', "signout"],
  ];
  const PLANTS_OFF = process.env.ETIUDA_PLANTS === "off";
  const planted = PLANTS_OFF ? { off: "skipped" } : {};
  for (const [name, from, to, part] of PLANTS_OFF ? [] : PLANTS_88) {
    const t = plantedTree(name, [[path.join("shell", "main.js"), from, to], [path.join("src", "licence-client.mjs"), anchor, configured]]);
    if (!t) { planted[name] = "anchor"; continue; }
    const r = await scenario(t);
    planted[name] = r[part] === false ? "red" : "held";
  }
  const parts = Object.assign({}, real, { plants: PLANTS_OFF || Object.values(planted).every((v) => v === "red") });
  check(Object.values(parts).every(Boolean),
    "si88 the shell: an Administrator's sign-in keeps by admin, the provider, the sealed refresh token and the card, hands the page the card and"
    + " no token or seal, takes no seat (signin's no-role beside admin, then licence/admin) and lands the browser on the neutral page; a paid act is refused as a stop (was: waits for sign-in); Check now refreshes and asks licence/admin with"
    + " no seed, its no-role said in the copywriter's words; Sign out forgets it all and ends this computer alone; a managed licence's refusal said in"
    + " her words: " + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" ") + " " + JSON.stringify(planted));
});

await leg("si89", async () => {
  const card = (waiting) => ({ provider: "microsoft", org: "Harbour Lamps", seats: { held: waiting ? 312 : 277, of: 312 },
    waiting, paidUntil: "2027-11-30", updatesUntil: "2027-11-30" });
  const held = (waiting) => Object.assign({}, HELD0, { by: "admin", provider: "microsoft", admin: card(waiting), checked: "2026-11-11",
    checkedAt: Date.UTC(2026, 10, 11, 13, 2), unanswered: false });
  const scenario = async (source) => {
    const out = {};
    const s = await studio(held(0), { source, api: { licenceSignOut: () => Promise.resolve(Object.assign({ error: null }, HELD0)) } });
    const html = s.sx(), text = plainText(html);
    const has = (w) => text.indexOf(w) >= 0;
    out.view = ["Signed in with Microsoft", "Managed by your organisation",
      "Harbour Lamps decides who uses Etiuda Studio here, and with which account. Its IT department can change that.",
      "Sign-in", "Microsoft · work accounts of Harbour Lamps", "Seat", "No seat",
      /* MOVED (Account's acts): "Last checked" with no "Check now" beside it (nothingElse). */
      "This account administers the licence and writes no catalogs, so it holds no seat.", "Last checked", "The licence",
      // MOVED (wording): "Lead seats", "For the people who keep the wording, in Etiuda Studio.", "in use: 9 of 12", "Desk seats", "For the agents, on their desks.",
      // MOVED (one seat): "Team leader seats", "For the people who keep the wording, in Etiuda Studio.", "in use: 9 of 12", "Desk seats", "For the agents, on their desks.", "in use: 268 of 300"
      "Seats", "277 of 312 in use", "Paid until", "Newer versions until", dayWords("2027-11-30", false), "Who holds a seat", "Roles in Microsoft Entra",
      // MOVED (wording): "Agent, Lead and Administrator are assigned in your organisation's Entra, not here. A person taken off there loses the seat within a week at most."].every(has)
      "Agent, Team leader and Administrator roles are assigned in your organisation's Entra. Removing a person there removes their seat within seven days."].every(has)
      && (html.match(/data-locked/g) || []).length === 2 && (text.match(/Set by your organisation/g) || []).length === 2
      && /data-row="signin-by"[\s\S]*?data-row="seat"[\s\S]*?data-row="checked"[\s\S]*?data-admin-licence[\s\S]*?data-row="lic-seats"[\s\S]*?data-row="lic-paid"[\s\S]*?data-row="lic-updates"[\s\S]*?data-row="lic-who"/.test(html);
    /* Nothing to author, buy, try or administer: no code, no Carry on, no owner's or lead's group, no held list, no trial, no Buy. */
    out.nothingElse = !/data-act="acct-check"|data-signin-code|data-carry-on|data-lead-seats|data-unnamed|data-desk-seats|data-org-desks|data-lead-team-group|data-ask-owner|si-ask|data-admin-over/.test(html)
      // MOVED (wording): && !/\bBuy\b|\btrial\b|Payments not yet matched|Carry on|Your sign-in code|Etiuda Studio, lead seat/i.test(text);
      && !/\bBuy\b|\btrial\b|Payments not yet matched|Carry on|Your sign-in code|Etiuda Studio, team leader seat|Seat on this licence|Team leader seats|Desk seats|in use: /i.test(text)
      && (html.match(/data-row="lic-/g) || []).length === 4;
    /* The rest of Studio: door stands with S5 administrator words, no "Not signed in" at the rail's foot. */
    out.waits = !!s.get("studioDoorState") && !s.get("paidWaits") && /data-signin-door/.test(s.home2())
      && plainText(s.home2()).indexOf("This account manages the licence but has no seat on it.") >= 0 && !/data-signin-foot/.test(s.rail());
    /* More assigned than bought: the seats' small line is the fact, with the amber dot, and only then. */
    const o = await studio(held(12), { source });
    const oh = o.sx(), desk = (/data-row="lic-seats"[\s\S]*?<\/div><\/div>/.exec(oh) || [""])[0];
    out.over = /data-admin-over><span class="si-dot"><\/span>/.test(desk) && plainText(desk).indexOf("assigned beyond those bought: 12. They are seated as seats come free.") >= 0
      && plainText(desk).indexOf("312 of 312 in use") >= 0 && plainText(desk).indexOf("For the agents") < 0 && (oh.match(/si-dot/g) || []).length === 1;
    out.noOver = !/si-dot/.test(html);
    /* Polish, whole. */
    const pl = await studio(held(12), { source, lang: "pl" });
    const pt = plainText(pl.sx());
    /* "Zalogowano kontem Microsoft", the door buttons' word (was: "Zalogowano przez Microsoft"). */
    out.polish = ["Zalogowano kontem Microsoft", "Zarządzane przez organizację", "Organizacja Harbour Lamps decyduje, kto korzysta tu z Etiudy Studio i jakim kontem.",
      "Logowanie", "Microsoft · konta służbowe organizacji Harbour Lamps", "Ustawione przez organizację", "Miejsce w licencji", "Bez miejsca w licencji",
      // MOVED (wording): "To konto administruje licencją i nie pisze katalogów, więc nie zajmuje miejsca.", "Licencja", "Miejsca liderów", "zajęte: 9 z 12", "Miejsca dla stanowisk",
      // MOVED (one seat): "Miejsca liderów zespołów", "zajęte: 9 z 12", "Miejsca dla stanowisk"
      "To konto administruje licencją i nie pisze katalogów, więc nie zajmuje miejsca.", "Licencja", "Miejsca", "W użyciu: 312 z 312",
      "przydzielone ponad kupione: 12. Te osoby dostaną miejsce, gdy któreś się zwolni.", "Opłacona do", "Nowsze wersje do", dayWords("2027-11-30", true), "Kto zajmuje miejsce",
      "Role w Microsoft Entra", "Role Agent, Lider zespołu i Administrator przydziela się w Entra organizacji."].every((w) => pt.indexOf(w) >= 0)
      // MOVED (wording): && !/Lead seats|Desk seats|Paid until|Managed by|No seat|in use:/.test(pt);
      && !/Team leader seats|Desk seats|Paid until|Managed by|No seat|in use|Miejsca liderów|Miejsca dla stanowisk|zajęte:/.test(pt);
    /* The sign-in's fact for a token with no Etiuda role, both languages. */
    const fact = s.get("signInFact"), pfact = pl.get("signInFact");
    out.noRole = !!fact && fact({ why: "signin-no-role" }).join(" ") === "This account has no Etiuda role in its organisation, so it holds no seat. Its IT department assigns the roles."
      && !!pfact && pfact({ why: "signin-no-role" }).join(" ") === "To konto nie ma w swojej organizacji żadnej roli w Etiudzie, więc nie zajmuje miejsca w licencji. Role przydziela dział IT organizacji.";
    /* The Agent role without the Team leader's: the copywriter's words, both languages; a token with no role keeps its own. */
    const agentEn = "This account has the Agent role in its organisation, and Studio is for team leaders. The organisation's IT department assigns the Team leader role to its Microsoft accounts.";
    const agentPl = "To konto ma w swojej organizacji rolę Agent, a Studio jest przeznaczone dla liderów zespołów. Rolę Lider zespołu przydziela dział IT organizacji na jej kontach Microsoft.";
    out.agentFact = !!fact && fact({ why: "signin-agent-role" }).join(" ") === agentEn && !!pfact && pfact({ why: "signin-agent-role" }).join(" ") === agentPl
      && fact({ why: "signin-no-role" }).join(" ").indexOf("Agent") < 0;
    /* Sign out: the shell's answer replaces the administrator's state, and Account says nobody is signed in. MOVED (B1b): was "Sign out
       opens its bubble first, whose Sign out (so-out) asks the shell"; moved again (one Sign out): the press asks the shell at once. */
    await s.press("acct-signout");
    const after = plainText(s.sx());
    out.signout = s.calls.indexOf("licenceSignOut") >= 0 && after.indexOf("Not signed in") >= 0 && after.indexOf("The licence") < 0 && after.indexOf("No seat") < 0;
    return out;
  };
  const real = await scenario(undefined);
  /* Each plant on the page's source turns its part red: the over line drawn for none, the administrator's groups not drawn, and the
     paid acts not waiting for an administrator. */
  const PLANTS_89 = [
    ["admin-over", "const over = Number(c.waiting) > 0 ? Number(c.waiting) : 0; /* plant:admin-over */", "const over = Number(c.waiting) + 1;", "noOver"],
    ["admin-seats-one", "const seats = inUse(c.seats); /* plant:admin-seats-one */", "const seats = inUse(c.seats && c.seats.lead);", "view"],
    ["admin-groups", "if (adminIn()) return groups.concat([{ rows: adminRowsHtml() }, adminLicenceGroup()]); /* plant:admin-groups */", "", "view"],
    ["agent-role-fact", 'if (f.why === "signin-agent-role") return [T("This account has the Agent role in its organisation, and Studio is for team leaders."), /* plant:agent-role-fact */', 'if (f.why === "signin-no-role-agent") return [T("This account has the Agent role in its organisation, and Studio is for team leaders."),', "agentFact"],
  ];
  const PLANTS_OFF = process.env.ETIUDA_PLANTS === "off";
  const planted = PLANTS_OFF ? { off: "skipped" } : {};
  for (const [name, from, to, part] of PLANTS_OFF ? [] : PLANTS_89) {
    const pl = pagePlanted(from, to);
    if (!pl) { planted[name] = "anchor"; continue; }
    const r = await scenario(pl);
    planted[name] = r[part] === false ? "red" : "held";
  }
  const parts = Object.assign({}, real, { plants: PLANTS_OFF || Object.values(planted).every((v) => v === "red") });
  check(Object.values(parts).every(Boolean),
    "si89 the page: the administrator's Account as the product designer's pictures draw it, who is signed in and that the organisation decides,"
    + " the sign-in and who holds a seat locked, No seat and why, the last check with no Check now, the licence's seats, dates and roles; nothing to author, buy,"
    + " try or administer, no Carry on and no held list; the paid acts wait and no door stands; more assigned than bought said with the amber"
    + " dot and only then; Polish whole; no role in both languages; Sign out back to Not signed in: "
    + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" ") + " " + JSON.stringify(planted));
});

await leg("si92", async () => {
  const scenario = async (CC) => {
    const k1 = CC.keepWho({ by: "signin" }, { ok: true, managed: true, cause: "own-licence" });
    const k2 = CC.keepWho(k1, { ok: true, managed: true, cause: "assigned" });
    const k3 = CC.keepWho(k2, { ok: true });
    return { keep: k1.signinCause === "own-licence" && k2.signinCause === "assigned" && !("signinCause" in k3) };
  };
  const real = await scenario(C);
  const OWN = "Your organisation's licence follows the roles its IT department assigns, and this account has none, so it keeps its seat on the licence bought before.";
  const ASG = "Your organisation has given this account a role, so it uses the organisation's licence; its seat on the licence bought before is not used meanwhile.";
  const seatOf = (html) => plainText((/<div class="ac-kv" data-acct-cells>[\s\S]*?<\/div><\/div>(?:<p class="ac-n" data-seat-line>[\s\S]*?<\/p>)?/.exec(html) || [""])[0]);
  const own = await studio(Object.assign({}, SIGNED, { signinCause: "own-licence" })), asg = await studio(Object.assign({}, SIGNED, { signinCause: "assigned" }));
  const plain = await studio(SIGNED), pl = await studio(Object.assign({}, SIGNED, { signinCause: "own-licence" }), { lang: "pl" });
  /* Moved: one wording (was: "Held by this account, on up to three computers."). */
  real.page = seatOf(own.sx()).indexOf(OWN) >= 0 && seatOf(asg.sx()).indexOf(ASG) >= 0 && seatOf(plain.sx()).indexOf("Held by this account.") < 0 && seatOf(plain.sx()).indexOf("Seat on a licence this account does not own") >= 0
    && seatOf(pl.sx()).indexOf("zachowuje miejsce w licencji kupionej wcześniej") >= 0;
  const PLANTS_OFF = process.env.ETIUDA_PLANTS === "off";
  let planted = "skipped";
  if (!PLANTS_OFF) {
    const tree = plantedTree("keep-cause", [[path.join("src", "licence-client.mjs"),
      'if (a.managed === true && (a.cause === "own-licence" || a.cause === "assigned")) next.signinCause = a.cause; else delete next.signinCause; /* plant:keep-cause */',
      "delete next.signinCause;"]]);
    planted = !tree ? "anchor" : (await scenario(await import(pathToFileURL(path.join(tree, "src", "licence-client.mjs")).href))).keep === false ? "red" : "held";
  }
  const parts = Object.assign({}, real, { plants: PLANTS_OFF || planted === "red" });
  check(Object.values(parts).every(Boolean),
    "si92 a managed tenant's person who also bought a licence of their own: the client keeps the cause each answer gives and clears it on one"
    + " without; the Seat row says which licence they use and why, in English and Polish, and an ordinary seat's line stands: "
    + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" ") + " plant " + planted);
});

/* ---- si93, a person refused for want of a seat sees their own sign-in code (the licence service's no-licence answer carries it,
   aaedb9d1; the copywriter's words) ------------------------------ */
await leg("si93", async () => {
  const CODE = "7K3M9QX2RT8VW4ZA", SHOWN = "7K3M 9QX2 RT8V W4ZA";
  /* The copywriter's line, read from the table. */
  const { en: NEW_EN, pl: NEW_PL } = tableSaid("Signed in. A licence bought by this account");
  const idTree = (name, edit) => {
    const { tree, planted } = treeWithIds(name, MS.clientId, "");
    if (!planted) return null;
    if (edit) {
      let file;
      try { file = textHolder(tree, edit[0], edit[1]); } catch { return null; }
      const at = path.join(tree, file), text = fs.readFileSync(at, "utf8");
      if (text.split(edit[1]).length !== 2) return null;
      fs.writeFileSync(at, text.replace(edit[1], () => edit[2]));
    }
    return tree;
  };
  /* MOVED FOR BOARD 1017 (no screen shows a code). Old: "the answer's code kept on this one refusal and only in the seat code's shape"; new: the
     answer's code is kept on no refusal, the reason read as before.
     MOVED AGAIN FOR BOARD 1020 (the lead engineer's ruling: after a refusal no-licence, Buy with that answer's code). Old: "kept on no
     refusal"; new: carried on this one refusal, and only in the seat code's shape, for Buy alone (src/buy-path.cjs noLicenceKept); the shell
     still hands the page no code and no screen draws one (the shell and page parts below, unchanged). */
  const clientPart = async (CC) => {
    const svc = async (status, body) => CC.signIn(async () => ({ status, bytes: Buffer.from(JSON.stringify(body)) }), open, "microsoft", jwt({ sub: "x" }), NOW, "ab".repeat(32));
    const good = await svc(403, { ok: false, reason: "no-licence", me: CODE });
    const none = await svc(403, { ok: false, reason: "no-licence" });
    const other = await svc(409, { ok: false, reason: "full", me: CODE });
    const bad = await svc(403, { ok: false, reason: "no-licence", me: CODE.toLowerCase() });
    return good.reason === "signin-no-licence" && good.me === CODE && none.me === undefined && other.me === undefined && bad.me === undefined;
  };
  /* Old: "a press answered no-licence hands the page the code in its refusal, and only a code of that shape"; new: it hands the page no code,
     whatever the answer carried, its sentence the same either way. */
  let shellSeen = null;
  const shellPart = async (root) => {
    const out = {};
    const sh = await shellOn({ root });
    try {
      await sh.mod.makeKey();
      for (const [name, service] of [["with", { ok: false, reason: "no-licence", me: CODE }], ["none", { ok: false, reason: "no-licence" }],
        ["bad", { ok: false, reason: "no-licence", me: CODE.toLowerCase() }]]) {
        const setNonce = standIn(MS, { service, claims: { iat: Math.floor(Date.now() / 1000), exp: Math.floor(Date.now() / 1000) + 3600 } });
        const seen = sh.opened.length;
        const press = sh.ask("studio:licence-signin", "microsoft");
        for (let i = 0; i < 200 && sh.opened.length === seen; i++) await new Promise((r) => setTimeout(r, 10));
        const q = new URL(sh.opened[seen] || "https://x.invalid/").searchParams, redirect = q.get("redirect_uri") || "http://127.0.0.1:1";
        setNonce(q.get("nonce"));
        const back = await getWhole(redirect + "/?code=c0de&state=" + encodeURIComponent(q.get("state") || ""));
        await getWhole(redirect + String(back.headers.location || "/none"));
        out[name] = await press;
      }
    } finally { sh.done(); }
    const said = (r) => (r && r.said) || {};
    shellSeen = Object.fromEntries(Object.entries(out).map(([k, r]) => [k, [said(r).why || (r && r.error) || null, "code" in said(r)]]));
    return said(out.with).why === "signin-no-licence" && !("code" in said(out.with)) && !JSON.stringify(out.with).includes(CODE)
      && said(out.none).why === "signin-no-licence" && !("code" in said(out.none))
      && said(out.bad).why === "signin-no-licence" && !("code" in said(out.bad)) && !JSON.stringify(out.bad).includes(CODE.toLowerCase())
      && said(out.with).frame === said(out.none).frame;
  };
  /* Old: "the second line as the copywriter wrote it with a code, in both languages; as it was without"; new: the copywriter's line
     (words-name-by-address-studio, the one replacing 3586) in both languages, a code handed by an older shell never drawn. */
  const pagePart = async (source) => {
    const mainText = fs.readFileSync(path.join(ROOT, "shell", "main.js"), "utf8");
    const frame = (/"signin-no-licence": "([^"]*)"/.exec(mainText) || [])[1] || "x";
    const door = async (lang, said) => {
      const d = await studio(HELD0, { lang, source, api: { licenceSignIn: () => Promise.resolve({ error: "x", said: Object.assign({ frame, vars: {}, why: "signin-no-licence" }, said) }) } });
      await d.press("lic-signin", { "data-v": "microsoft" });
      /* Moved for the sign-in screens' redesign: the door says the heading and the line as one sentence (was: h2 and lede). */
      const m = /<p class="lede" data-signin-fact>([^<]*)<\/p>/.exec(d.main()), all = m ? plainText(m[1]).trim() : "";
      const head = ["No Etiuda licence has a seat for this account.", "Żadna licencja Etiudy nie ma miejsca dla tego konta."].find((h) => all.indexOf(h + " ") === 0) || "";
      return { head, line: head ? all.slice(head.length + 1) : all };
    };
    const [en, pl, enNone, plNone, enBad] = [await door("en", { code: CODE }), await door("pl", { code: CODE }), await door("en", {}), await door("pl", {}), await door("en", { code: undefined })];
    return en.head === "No Etiuda licence has a seat for this account." && en.line === NEW_EN && en.line.indexOf(SHOWN) < 0
      && pl.head === "Żadna licencja Etiudy nie ma miejsca dla tego konta." && pl.line === NEW_PL && pl.line.indexOf(SHOWN) < 0
      && enNone.line === NEW_EN && plNone.line === NEW_PL && enBad.line === NEW_EN && enNone.head === en.head;
  };
  const real = { client: await clientPart(C), shell: await shellPart(idTree("tree-si93-real")), page: await pagePart(APP) };
  const realSeen = shellSeen;
  /* Each plant in a copy of the tree turns its part red. */
  const PLANTS_OFF = process.env.ETIUDA_PLANTS === "off";
  const planted = PLANTS_OFF ? { off: "skipped" } : {};
  if (!PLANTS_OFF) {
    const cp = (n, e) => idTree("tree-si93-" + n, e);
    /* Each plant puts the code back where it went, and its part turns red. */
    const kept = cp("kept", [path.join("src", "licence-client.mjs"), "  if (json.admin === true) no.admin = true;\n", "  if (json.admin === true) no.admin = true;\n  if (typeof json.me === \"string\") no.me = json.me;\n"]);
    planted.kept = !kept ? "anchor" : (await clientPart(await import(pathToFileURL(path.join(kept, "src", "licence-client.mjs")).href + "?si93kept"))) === false ? "red" : "held";
    /* The shell's plant carries the client's with it, since the shell can hand on only what the client kept. */
    const said = cp("said", [path.join("shell", "main.js"), "    refused.said.why = String((a && a.reason) || \"unreached\");\n", "    refused.said.why = String((a && a.reason) || \"unreached\");\n    if (a && a.me) refused.said.code = a.me;\n"]);
    if (said) { const at = path.join(said, "src", "licence-client.mjs"), t = fs.readFileSync(at, "utf8");
      fs.writeFileSync(at, t.replace("  if (json.admin === true) no.admin = true;\n", () => "  if (json.admin === true) no.admin = true;\n  if (typeof json.me === \"string\") no.me = json.me;\n")); }
    planted.said = !said ? "anchor" : (await shellPart(said)) === false ? "red" : "held";
    const shown = cp("shown", [path.join("ui", "app.js"), "T(" + JSON.stringify(NEW_EN) + ")];",
      "T(" + JSON.stringify(NEW_EN) + ") + (f.said && f.said.code ? \" \" + f.said.code : \"\")];"]);
    planted.shown = !shown ? "anchor" : (await pagePart(uiSources(shown))) === false ? "red" : "held";
  }
  const parts = Object.assign({}, real, { plants: PLANTS_OFF || Object.values(planted).every((v) => v === "red") });
  check(Object.values(parts).every(Boolean),
    "si93 (moved for board 1017, and for board 1020) a person refused for want of a seat is shown no sign-in code: the client carries the answer's code on that refusal alone, in its shape, for Buy; the shell hands"
    + " the page none, and the refusal's second line is the copywriter's line in English and in Polish, a code from an older shell never"
    + " drawn: " + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" ") + " " + JSON.stringify(planted) + " " + JSON.stringify({ shellSeen: realSeen }));
});

/* ---- si94, Review while nobody has signed in: the copywriter's words,
   held here as constants copied byte for byte from her file, which is not in Studio's tree ---------------------------------------------------------- */
await leg("si94", async () => {
  const W = {
    headEn: "Review", headPl: "Do przejrzenia", /* was „Przegląd”, the Overview's word too, until 2026-11-29 */
    sentEn: "Proposals and flags from desks wait for sign-in.", sentPl: "Propozycje i zgłoszenia ze stanowisk czekają na logowanie.",
    propEn: "Taking proposals waits for sign-in.", propPl: "Przyjmowanie propozycji czeka na logowanie.",
    flagEn: "Answering flags waits for sign-in.", flagPl: "Odpowiadanie na zgłoszenia czeka na logowanie.",
    afterEn: "Everything else in this catalog works without it.",
  };
  const langText = fs.readFileSync(path.join(ROOT, "ui", "lang.js"), "utf8");
  const pairIn = (en, pl) => langText.indexOf(JSON.stringify(en) + ":\n      " + JSON.stringify(pl)) >= 0 || langText.indexOf(JSON.stringify(en) + ": " + JSON.stringify(pl)) >= 0;
  /* The page: Review no longer paints a paid-waits placeholder (S-3 removed paidWaits/paidHtml; the gate refuses in the shell). */
  const pagePart = async (source) => {
    const s = await teamOn(UNSIGNED, { source });
    s.P.S.section = "proposals"; s.P.S.rv = s.P.S.rv || null;
    s.get("paintProposals")();
    return !/data-signin-paid/.test(s.main());
  };
  /* The shell: a flag's answer refused with her flag sentence, a proposal's three calls with the unchanged one; the thread is asked of neither. */
  const shellPart = async (root) => {
    const calls = [];
    const thread = (verb) => { calls.push(verb); return Promise.resolve({}); };
    const sh = await shellOn({ thread, env: { ETIUDA_SIGNIN_PREVIEW: "1" }, root, stopped: true });
    const said = {};
    try {
      said.flag = await sh.ask("studio:flag-keep", TEAM_DIR, "c1");
      said.proposals = await sh.ask("studio:proposals", TEAM_DIR);
      said.open = await sh.ask("studio:proposal-open", TEAM_DIR, "p.json", "en");
      said.decide = await sh.ask("studio:proposal-decide", TEAM_DIR, "p.json", {}, "", null);
    } finally { sh.done(); }
    /* Refused as a stop now (the gate); it was refused in her flag sentence and the proposals' sentence marked as the pause. */
    const held = (r) => !!r && !!r.error && !!r.said && r.said.why === "stopped";
    return held(said.flag) && ["proposals", "open", "decide"].every((k) => held(said[k])) && !calls.some((v) => /flagKeep|listProposals|openProposal|decideProposal/.test(v));
  };
  const real = { page: await pagePart(APP), shell: await shellPart(undefined),
    polish: pairIn(W.flagEn, W.flagPl) && pairIn(W.propEn, W.propPl) && /\n    "Review": "Do przejrzenia",/.test(langText) };
  const parts = Object.assign({}, real);
  check(Object.values(parts).every(Boolean),
    "si94 Review no longer draws a paid-waits placeholder (the gate refuses in the shell); the shell still refuses flag and proposals as a stop and the Polish keys remain in ui/lang.js: "
    + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" "));
});

/* ---- si95, as shipped no client id is configured and nothing is offered; a configured table offers what it configures, in order -- */
await leg("si95", async () => {
  const scenario = async (CC, root) => {
    const tableEmpty = Array.isArray(CC.SIGN_IN_PROVIDERS) && CC.SIGN_IN_PROVIDERS.length === 2
      && CC.SIGN_IN_PROVIDERS.every((p) => p.clientId === "" && p.clientSecret === "");
    const shippedOffered = CC.signInProviders().map((p) => p.id);
    const shippedNone = shippedOffered.length === 0 && CC.providerOf("microsoft") === null && CC.providerOf("google") === null
      && CC.PROVIDERS_NOW === CC.SIGN_IN_PROVIDERS;
    const calls = [];
    const thread = (verb) => { calls.push(verb); return Promise.resolve(verb === "teamFacts" ? { team: { id: TEAM_ID } } : verb === "publishProject" ? { refused: "x" } : {}); };
    const sh = await shellOn({ root, thread, stopped: true });
    let shellNone = false, actsNotWaiting = false, hostSignIn = [], licSignIn = [];
    try {
      const h = await sh.ask("studio:host"), l = await sh.ask("studio:licence");
      hostSignIn = h.signIn || [];
      licSignIn = l.signIn || [];
      shellNone = Array.isArray(h.signIn) && h.signIn.length === 0 && !h.signinPreview
        && Array.isArray(l.signIn) && l.signIn.length === 0 && !l.signinPreview;
      const stats = await sh.ask("studio:stats", TEAM_DIR);
      const proposals = await sh.ask("studio:proposals", TEAM_DIR);
      const flag = await sh.ask("studio:flag-keep", TEAM_DIR, "c1");
      const publish = await sh.ask("studio:publish", TEAM_DIR, {});
      /* Nothing offered and nobody signed in: the acts are refused as a stop, never as a wait for a sign-in that cannot be had, and
         nothing reaches the thread (was: not held at all, statistics read). */
      actsNotWaiting = [stats, proposals, flag, publish].every((r) => !!r && !!r.said && r.said.why === "stopped")
        && calls.indexOf("statsFor") < 0;
    } finally { sh.done(); }
    const pageNone = await studio(Object.assign({}, HELD0, { signIn: licSignIn }), { host: { signIn: hostSignIn } });
    const doorStateFn = pageNone.get("studioDoorState");
    const pageQuiet = !/data-signin-door/.test(pageNone.main()) && !/data-signin-foot/.test(pageNone.rail())
      && !/data-signin-account/.test(pageNone.sx()) && !pageNone.get("paidWaits") && !!doorStateFn && doorStateFn().state === "none";
    const both = CC.signInProviders([MS, GG]), reversed = CC.signInProviders([GG, MS]);
    const msOnly = CC.signInProviders([MS, Object.assign({}, GG, { clientId: "" })]);
    const ggOnly = CC.signInProviders([Object.assign({}, MS, { clientId: "" }), GG]);
    const sameShape = (got, base) => got.id === base.id && got.issuer === base.issuer && got.authorize === base.authorize
      && got.token === base.token && got.scope === base.scope && got.refreshScope === base.refreshScope
      && JSON.stringify(got.extra) === JSON.stringify(base.extra);
    const configuredOrder = both.map((p) => p.id).join() === "microsoft,google"
      && reversed.map((p) => p.id).join() === "google,microsoft"
      && msOnly.map((p) => p.id).join() === "microsoft"
      && ggOnly.map((p) => p.id).join() === "google"
      && sameShape(both[0], CC.SIGN_IN_PROVIDERS[0])
      && sameShape(both[1], CC.SIGN_IN_PROVIDERS[1])
      && both[0].clientId === MS.clientId
      && both[1].clientId === GG.clientId;
    return { shippedEmpty: tableEmpty && shippedNone, shellNone, actsNotWaiting, pageQuiet, configuredOrder };
  };
  const real = await scenario(C, ROOT);
  const { tree: cfgTree, planted: cfgPlanted } = treeWithIds("tree-si95-cfg", MS.clientId, GG.clientId);
  const { tree: oneTree, planted: onePlanted } = treeWithIds("tree-si95-one", "", GG.clientId);
  let cfgShell = false;
  if (cfgPlanted && onePlanted) {
    const s2 = await shellOn({ root: cfgTree }), s1 = await shellOn({ root: oneTree });
    try {
      const h2 = await s2.ask("studio:host"), h1 = await s1.ask("studio:host");
      cfgShell = JSON.stringify(h2.signIn) === '["microsoft","google"]' && JSON.stringify(h1.signIn) === '["google"]';
    } finally { s2.done(); s1.done(); }
  }
  const PLANTS_OFF = process.env.ETIUDA_PLANTS === "off";
  const planted = PLANTS_OFF ? { off: "skipped" } : {};
  if (!PLANTS_OFF) {
    const tId = plantedTree("si95-shipped-id", [[path.join("src", "licence-client.mjs"),
      'clientId: "", clientSecret: "", service: "", /* plant:shipped-empty-ms */',
      'clientId: "11112222-3333-4444-5555-666677778888", clientSecret: "", service: "",']]);
    if (!tId) planted.shippedId = "anchor";
    else {
      const rId = await scenario(await import(pathToFileURL(path.join(tId, "src", "licence-client.mjs")).href + "?si95id"), tId);
      planted.shippedId = Object.values(rId).every(Boolean) ? "held" : "red";
    }
    const tFilter = plantedTree("si95-filter", [[path.join("src", "licence-client.mjs"),
      'typeof p.clientId === "string" && p.clientId !== "") /* plant:sign-in-filter */',
      'typeof p.clientId === "string")']]);
    if (!tFilter) planted.filter = "anchor";
    else {
      const rF = await scenario(await import(pathToFileURL(path.join(tFilter, "src", "licence-client.mjs")).href + "?si95flt"), tFilter);
      planted.filter = Object.values(rF).every(Boolean) ? "held" : "red";
    }
  }
  const parts = Object.assign({}, real, { cfgShell, plants: PLANTS_OFF || Object.values(planted).every((v) => v === "red") });
  check(Object.values(parts).every(Boolean),
    "si95 as shipped no client id is configured and nothing is offered, and a Studio nobody signed in to is refused its acts as a stop (was: not held); a configured table offers what it configures, in order: "
    + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" ") + " " + JSON.stringify(planted));
});

/* ---- si96, listPeople keeps reduction and stays (dropping malformed shapes) and seatStay signs seat/stay over Q.seatStayBytes ---- */
await leg("si96", async () => {
  const scenario = async (CL) => {
    const sent = [];
    let reply = { status: 200, body: { ok: true, people: [] } };
    const ask = async (route, bytes) => { sent.push({ route, body: JSON.parse(Buffer.from(bytes).toString("utf8")) }); return { status: reply.status, bytes: Buffer.from(JSON.stringify(reply.body)) }; };
    const pub = crypto.createPublicKey({ key: Buffer.concat([Buffer.from("302a300506032b6570032100", "hex"), Buffer.from(open.public, "hex")]), format: "der", type: "spki" });
    const verify = (bytes, sig) => !!sig && crypto.verify(null, Buffer.from(bytes), pub, Buffer.from(String(sig), "hex"));
    const basePeople = [
      { code: ADA, person: PERSON_ADA, signedIn: "2026-11-11", stays: true },
      { code: DORA, person: "b2".repeat(32), signedIn: "2026-11-09", stays: false },
      { code: KIT, person: PERSON_KIT, signedIn: "2026-11-08", stays: "yes" },
    ];
    reply = { status: 200, body: { ok: true, people: basePeople, reduction: { at: "2026-12-01", seats: 2, seated: 4 } } };
    const good = await CL.listPeople(ask, open, NOW);
    const badSamples = [
      "wrong-type",
      [],
      { at: "2026-12-01", seats: -1, seated: 2 },
      { at: "2026-12-01", seats: 1, seated: -2 },
      { at: "2026-12-01", seats: 1.5, seated: 2 },
      { at: "not-a-day", seats: 1, seated: 2 },
      { at: "2026-02-30", seats: 1, seated: 2 },
    ];
    const dropped = [];
    for (const bad of badSamples) {
      reply = { status: 200, body: { ok: true, people: basePeople, reduction: bad } };
      const r = await CL.listPeople(ask, open, NOW);
      dropped.push(r.ok === true && r.reduction === undefined);
    }
    reply = { status: 200, body: { ok: true, stays: 2 } };
    const staySent = typeof CL.seatStay === "function" ? await CL.seatStay(ask, open, [PERSON_KIT, PERSON_ADA], NOW + 1) : null;
    const sb = sent.find((x) => x.route === "seat/stay");
    const cleared = typeof CL.seatStay === "function" ? await CL.seatStay(ask, open, [], NOW + 2) : null;
    const cb = sent.filter((x) => x.route === "seat/stay")[1];
    const beforeBad = sent.length;
    const badHex = typeof CL.seatStay === "function" ? await CL.seatStay(ask, open, ["not-hex"], NOW + 3) : null;
    const dupHex = typeof CL.seatStay === "function" ? await CL.seatStay(ask, open, [PERSON_ADA, PERSON_ADA], NOW + 4) : null;
    const afterBad = sent.length;
    reply = { status: 409, body: { ok: false, reason: "full" } };
    const refused = typeof CL.seatStay === "function" ? await CL.seatStay(ask, open, [PERSON_ADA], NOW + 5) : null;
    return {
      goodReduction: !!good && good.ok === true && JSON.stringify(good.reduction) === JSON.stringify({ at: "2026-12-01", seats: 2, seated: 4 }),
      staysKept: !!good && good.people[0].stays === true && good.people[1].stays === false && good.people[2].stays === undefined,
      malformedDropped: dropped.length === badSamples.length && dropped.every(Boolean),
      stayBody: !!staySent && staySent.ok === true && !!sb
        && JSON.stringify(sb.body.persons) === JSON.stringify([PERSON_KIT, PERSON_ADA])
        && JSON.stringify(Object.keys(sb.body).sort()) === '["lead","persons","sig","t"]'
        && verify(Q.seatStayBytes({ persons: [PERSON_KIT, PERSON_ADA], lead: open.public, t: NOW + 1 }), sb.body.sig),
      stayClear: !!cleared && cleared.ok === true && !!cb && JSON.stringify(cb.body.persons) === "[]"
        && verify(Q.seatStayBytes({ persons: [], lead: open.public, t: NOW + 2 }), cb.body.sig),
      stayInvalidUnsent: !!badHex && badHex.ok === false && !!dupHex && dupHex.ok === false && afterBad === beforeBad,
      stayRefused: !!refused && refused.ok === false && refused.reason === "full",
    };
  };
  const real = await scenario(C);
  const PLANTS_OFF = process.env.ETIUDA_PLANTS === "off";
  const planted = PLANTS_OFF ? { off: "skipped" } : {};
  const plants = [
    ["seat-team-client-reduction", "if (!validDay(r.at)) return null; /* plant:seat-team-client-reduction */", "if (typeof r.at !== \"string\") return null;", "malformedDropped"],
    ["seat-team-client-stays", "typeof x.stays === \"boolean\" ? { stays: x.stays } : {} /* plant:seat-team-client-stays */", "{}", "staysKept"],
    ["seat-team-client-stay", "Q.seatStayBytes(Object.assign({ persons: list, lead, t }, namedLicence(open))) /* plant:seat-team-client-stay */", "Q.seatStayBytes(Object.assign({ persons: list.slice().sort(), lead, t }, namedLicence(open)))", "stayBody"],
  ];
  for (const [name, from, to, part] of PLANTS_OFF ? [] : plants) {
    const t = plantedTree(name, [[path.join("src", "licence-client.mjs"), from, to]]);
    if (!t) { planted[name] = "anchor"; continue; }
    const r = await scenario(await import(pathToFileURL(path.join(t, "src", "licence-client.mjs")).href + "?" + name));
    planted[name] = r[part] === false ? "red" : "held";
  }
  const parts = Object.assign({}, real, { plants: PLANTS_OFF || Object.values(planted).every((v) => v === "red") });
  check(Object.values(parts).every(Boolean),
    "si96 listPeople keeps well-formed reduction and boolean stays while dropping malformed reduction (type, negative count, bad day) and non-boolean stays;"
    + " seatStay signs seat/stay over Q.seatStayBytes in choice order: " + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" ") + " " + JSON.stringify(planted));
});

/* ---- si97, shell studio:people-list hands {reduction, people[].stays} and studio:seat-stay signs seat/stay and maps refusals ---- */
await leg("si97", async () => {
  const thread = (verb) => Promise.resolve(verb === "teamFacts" ? { team: { id: TEAM_ID, epoch: 1, roster: [] } } : {});
  const scenario = async (root) => {
    const sh = await shellOn({ thread, root });
    const was = answer, sent = [];
    let listReply = { ok: true, people: [
      { code: ADA, person: PERSON_ADA, signedIn: "2026-11-11", stays: true },
      { code: KIT, person: PERSON_KIT, signedIn: "2026-11-10", stays: false },
      { code: DORA, person: "b2".repeat(32), signedIn: "2026-11-09", stays: false },
    ], reduction: { at: "2026-12-01", seats: 1, seated: 2 } };
    let stayReply = { status: 200, body: { ok: true, stays: 1 } };
    answer = async (url, init) => {
      const route = String(url).replace(/^.*\/v1\//, "");
      const body = init && init.body ? JSON.parse(Buffer.from(init.body).toString("utf8")) : {};
      sent.push({ route, body });
      if (route === "person/list") return { status: 200, body: JSON.stringify(listReply) };
      if (route === "seat/stay") return { status: stayReply.status, body: JSON.stringify(stayReply.body) };
      return { status: 404, body: "{}" };
    };
    const out = {};
    try {
      await sh.mod.makeKey();
      /* MOVED (board 1017, Studio sends no person's code): the owner's own row is found by the pseudonym its own seat certificate names (seatCerts.studio).
         Was: found by its code (signinCode). */
      fs.writeFileSync(sh.file("licence-service.json"), JSON.stringify({ by: "signin", provider: "microsoft", signinCode: ADA, signinOwner: true, seatCerts: { studio: { person: PERSON_ADA } } }));
      fs.writeFileSync(sh.file("team-people.json"), JSON.stringify({ [TEAM_ID]: { [PERSON_ADA]: { code: ADA, at: 1 }, [PERSON_KIT]: { code: KIT, at: 1 } } }));
      const listed = await sh.ask("studio:people-list", TEAM_DIR);
      const adaRow = listed && listed.people && listed.people.find((p) => p.person === PERSON_ADA);
      const kitRow = listed && listed.people && listed.people.find((p) => p.person === PERSON_KIT);
      const doraRow = listed && listed.people && listed.people.find((p) => p.person === PERSON_DORA);
      out.listRed = !!listed && JSON.stringify(listed.reduction) === JSON.stringify({ at: "2026-12-01", seats: 1, seated: 2 })
        /* Moved for board 1017: old "no pseudonym on the row" (the page keyed rows by code); new: the row is the pseudonym's, no code, the
           owner's own marked. */
        && !!adaRow && adaRow.stays === true && adaRow.seated === true && adaRow.owner === true && !("code" in adaRow)
        && !!kitRow && kitRow.stays === false && kitRow.seated === true
        && !!doraRow && doraRow.stays === false && doraRow.seated === undefined;
      listReply = { ok: true, people: [{ code: ADA, person: PERSON_ADA, signedIn: "2026-11-11" }, { code: DORA, person: "b2".repeat(32), signedIn: "2026-11-09" }] };
      const plain = await sh.ask("studio:people-list", TEAM_DIR);
      out.noRedFilters = !!plain && plain.reduction === undefined && JSON.stringify(plain.people.map((p) => p.person)) === JSON.stringify([PERSON_DORA]);
      const saved = await sh.ask("studio:seat-stay", TEAM_DIR, [PERSON_KIT, PERSON_ADA]);
      const sb = sent.find((x) => x.route === "seat/stay");
      const pub = crypto.createPublicKey({ key: Buffer.concat([Buffer.from("302a300506032b6570032100", "hex"), Buffer.from(sh.mod ? sh.file("licence-service.json") && sb.body.lead : sb.body.lead, "hex")]), format: "der", type: "spki" });
      out.staySent = !!saved && saved.stays === 1 && !!sb
        && JSON.stringify(sb.body.persons) === JSON.stringify([PERSON_KIT, PERSON_ADA])
        && crypto.verify(null, Buffer.from(Q.seatStayBytes({ persons: [PERSON_KIT, PERSON_ADA], lead: sb.body.lead, t: sb.body.t })), pub, Buffer.from(String(sb.body.sig), "hex"));
      stayReply = { status: 409, body: { ok: false, reason: "full" } };
      const refFull = await sh.ask("studio:seat-stay", TEAM_DIR, [PERSON_ADA]);
      stayReply = { status: 404, body: { ok: false, reason: "no-seat" } };
      const refNone = await sh.ask("studio:seat-stay", TEAM_DIR, [PERSON_ADA]);
      stayReply = { status: 403, body: { ok: false, reason: "not-lead" } };
      const refLead = await sh.ask("studio:seat-stay", TEAM_DIR, [PERSON_ADA]);
      out.refusals = !!refFull && !!refFull.said && refFull.said.frame === "More people are chosen than the licence will have seats for, so nothing was changed."
        && !!refNone && !!refNone.said && refNone.said.frame === "One of the people chosen no longer holds a seat on this licence, so nothing was changed."
        // MOVED (wording): && !!refLead && !!refLead.said && refLead.said.frame.indexOf("no longer holds a lead seat") >= 0;
        && !!refLead && !!refLead.said && refLead.said.frame.indexOf("no longer holds a team leader seat") >= 0;
    } finally { answer = was; sh.done(); }
    return out;
  };
  const real = await scenario(undefined);
  const preload = fs.readFileSync(path.join(ROOT, "shell", "preload.js"), "utf8");
  const preloadOk = /seatStay:\s*\(dir,\s*codes\)\s*=>\s*ipcRenderer\.invoke\("studio:seat-stay",\s*dir,\s*codes\)/.test(preload);
  const PLANTS_OFF = process.env.ETIUDA_PLANTS === "off";
  const planted = PLANTS_OFF ? { off: "skipped" } : {};
  const plants = [
    ["seat-team-shell-list", "return Object.assign({ people: rows, invites, confirms, relay: !!relayId }, red ? { reduction: red } : {}, staysKept.length ? { staysKept } : {}, /* plant:seat-team-shell-list */\n    left.length ? { left } : {}, noSeat.length ? { noSeat } : {});", "return { people: rows, invites, confirms };", "listRed"],
    ["seat-team-shell-stay", "if (!a || a.ok !== true) throw R.refuse(licenceSaid(a && (C.STAY_REFUSED[a.reason] || a.reason))); /* plant:seat-team-shell-stay */", "if (!a || a.ok !== true) throw R.refuse(licenceSaid(\"unreached\"));", "refusals"],
    /* One seat: seat/stay takes no kind, so the shell sends the chosen persons as the client's second argument. */
    ["stay-shell-persons", "const a = await C.seatStay(wire.licenceRequest, open, persons, Date.now()); /* plant:stay-shell-persons */",
      "const a = await C.seatStay(wire.licenceRequest, open, \"desk\", persons, Date.now());", "staySent"],
    /* The code routes go (board 1017): the owner's own row found by the pseudonym its own seat certificate names, no longer by its code. */
    ["cr-shell-own", "st.signinOwner === true && !!ownP && p.person === ownP ? { owner: true } : {}, /* plant:cr-shell-own */", "{},", "listRed"],
  ];
  for (const [name, from, to, part] of PLANTS_OFF ? [] : plants) {
    const t = plantedTree(name, [[path.join("shell", "main.js"), from, to]]);
    if (!t) { planted[name] = "anchor"; continue; }
    const r = await scenario(t);
    planted[name] = r[part] === false ? "red" : "held";
  }
  const parts = Object.assign({}, real, { preloadOk, plants: PLANTS_OFF || Object.values(planted).every((v) => v === "red") });
  check(Object.values(parts).every(Boolean),
    "si97 studio:people-list hands the page {reduction, people[].stays} keeping seated people during a reduction and filtering as before without one;"
    + " studio:seat-stay signs seat/stay for the chosen persons and maps refusals through licenceSaid: "
    + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" ") + " " + JSON.stringify(planted));
});

/* ---- si98, Team screen shows reduction line, staying tags, owner locked staying, co-lead and owner controls and save ---- */
await leg("si98", async () => {
  const OWNER = Object.assign({}, SIGNED, { signinOwner: true, signinCode: ADA });
  const COLEAD = Object.assign({}, SIGNED, { signinOwner: false, signinCode: "ZZZZ0000YYYY1111" });
  const RED = { at: "2026-12-01", seats: 2, seated: 3 };
  const RED_PEOPLE = [
    { person: PERSON_ADA, owner: true, signedIn: "2026-11-11", stays: true, seated: true },
    { person: PERSON_DORA, signedIn: "2026-11-10", stays: true, seated: true },
    { person: PERSON_KIT, signedIn: "2026-11-09", stays: false, seated: true },
  ];
  const scenario = async (source) => {
    const none = await teamOn(OWNER, { source });
    const noneH = none.main();
    let stayReply = { error: null, stays: 1 };
    const own = await teamOn(OWNER, { source, api: {
      peopleList: () => Promise.resolve({ error: null, reduction: RED, people: JSON.parse(JSON.stringify(RED_PEOPLE)) }),
      seatStay: () => Promise.resolve(stayReply),
    } });
    const ownH = own.main();
    const rowOf = (h, code) => { const i = h.indexOf('data-person="' + code + '"'); return i < 0 ? "" : h.slice(i, h.indexOf('data-person="', i + 20) > 0 ? h.indexOf('data-person="', i + 20) : h.indexOf("data-person-invite-row", i)); };
    const adaR = rowOf(ownH, PERSON_ADA), doraR = rowOf(ownH, PERSON_DORA), kitR = rowOf(ownH, PERSON_KIT);
    await own.press("person-stay", { "data-v": PERSON_DORA });
    await own.press("person-stay", { "data-v": PERSON_KIT });
    await own.press("seat-stay-save");
    const savedH = own.main();
    stayReply = { error: "x", said: { frame: "More people are chosen than the licence will have seats for, so nothing was changed.", vars: {} } };
    await own.press("seat-stay-save");
    const refusedH = own.main();
    const co = await teamOn(COLEAD, { source, api: {
      peopleList: () => Promise.resolve({ error: null, reduction: RED, people: JSON.parse(JSON.stringify(RED_PEOPLE.slice(1))) }),
      seatStay: () => Promise.resolve({ error: null, stays: 1 }),
    } });
    const coH = co.main();
    await co.press("person-stay", { "data-v": PERSON_DORA });
    await co.press("seat-stay-save");
    return {
      noReductionNothingNew: !/data-people-reduction|data-person-stays|data-act="person-stay"|data-act="seat-stay-save"/.test(noneH),
      reductionLine: /data-people-reduction/.test(ownH) && plainText(ownH).indexOf("From " + dayWords("2026-12-01", false) + ", seats on this licence: 2. Seated now: 3.") >= 0,
      ownerRowLocked: /data-person-stays/.test(adaR) && !/data-act="person-stay"/.test(adaR) && !/data-act="person-admit"/.test(adaR),
      defaultMarked: /data-person-stays/.test(doraR) && new RegExp('data-act="person-stay"[^>]*data-v="' + PERSON_DORA + '"').test(doraR) && /aria-checked="true"/.test(doraR)
        && !/data-person-stays/.test(kitR) && new RegExp('data-act="person-stay"[^>]*data-v="' + PERSON_KIT + '"').test(kitR) && /aria-checked="false"/.test(kitR),
      savedChoice: own.calls.indexOf("seatStay:" + TEAM_DIR + "," + PERSON_KIT) >= 0 && /data-seat-stay-saved/.test(savedH)
        && /data-person-stays/.test(rowOf(savedH, PERSON_KIT)) && !/data-person-stays/.test(rowOf(savedH, PERSON_DORA)),
      refusalShown: /data-seat-stay-refused/.test(refusedH) && plainText(refusedH).indexOf("More people are chosen than the licence will have seats for, so nothing was changed.") >= 0,
      /* Moved with the owner's ruling on the sign-in bug hunt's finding 9. Old (coLeadCanChange): the co-lead's rows carried the tick and Save
         who stays, and its press saved; new: the co-lead sees the line and each staying row marked, with nothing to press and nothing sent. */
      coLeadSeesOnly: /data-people-reduction/.test(coH) && /data-person-stays/.test(rowOf(coH, PERSON_DORA)) && !/data-act="person-stay"/.test(coH)
        && !/data-act="seat-stay-save"/.test(coH) && !co.calls.some((c) => /^seatStay/.test(c)),
    };
  };
  const real = await scenario(APP);
  const PLANTS_OFF = process.env.ETIUDA_PLANTS === "off";
  const planted = PLANTS_OFF ? { off: "skipped" } : {};
  const plants = [
    /* RE-AIMED 2026-12-02 (the reduction block moved under the Team page's field): the line is built whole and the plant empties it. */
    ["seat-team-ui-line", "const redLine = '<p class=\"n\" data-people-reduction>' /* plant:seat-team-ui-line */", "const redLine = \"\" && '<p class=\"n\" data-people-reduction>'", "reductionLine"],
    ["seat-team-ui-owner", "const isOwner = (p) => p.owner === true; /* plant:seat-team-ui-owner */", "const isOwner = () => false;", "ownerRowLocked"],
    ["seat-team-ui-save", "const r = await API.seatStay(dir, chosen); /* plant:seat-team-ui-save */", "const r = null;", "savedChoice"],
    ["seat-team-ui-colead", "const choosesStays = !!(S.lic && S.lic.signinOwner === true); /* plant:seat-team-ui-colead */", "const choosesStays = true;", "coLeadSeesOnly"],
  ];
  for (const [name, from, to, part] of PLANTS_OFF ? [] : plants) {
    const t = plantedTree(name, [[path.join("ui", "app.js"), from, to]]);
    if (!t) { planted[name] = "anchor"; continue; }
    const r = await scenario(uiSources(t));
    planted[name] = r[part] === false ? "red" : "held";
  }
  const parts = Object.assign({}, real, { plants: PLANTS_OFF || Object.values(planted).every((v) => v === "red") });
  check(Object.values(parts).every(Boolean),
    "si98 Team screen shows reduction line with DATE/COUNT/SEATED only when reduction is present, marks staying rows, keeps owner staying with no control,"
    + " lets the owner toggle and save through seat/stay, and shows a co-lead the result with nothing to press (was: lets owner and co-lead toggle and save): " + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" ") + " " + JSON.stringify(planted));
});

/* ---- si99, listPeople keeps waiting: true and drops any other value (piece d) ---- */
await leg("si99", async () => {
  const scenario = async (CL) => {
    const body = {
      ok: true,
      people: [
        { code: ADA, person: PERSON_ADA, signedIn: "2026-11-11", waiting: true },
        { code: DORA, person: "b2".repeat(32), signedIn: "2026-11-10", waiting: false },
        { code: KIT, person: PERSON_KIT, signedIn: "2026-11-09", waiting: "yes" },
      ],
    };
    const ask = async () => ({ status: 200, bytes: Buffer.from(JSON.stringify(body)) });
    const r = await CL.listPeople(ask, open, NOW);
    return {
      keptTrue: !!r && r.ok === true && r.people[0] && r.people[0].waiting === true,
      droppedOther: !!r && r.ok === true && r.people[1] && !("waiting" in r.people[1]) && r.people[2] && !("waiting" in r.people[2]),
    };
  };
  const real = await scenario(C);
  const PLANTS_OFF = process.env.ETIUDA_PLANTS === "off";
  const planted = PLANTS_OFF ? { off: "skipped" } : {};
  const plants = [
    ["seat-wait-client", "x.waiting === true ? { waiting: true } : {} /* plant:seat-wait-client */", "{}", "keptTrue"],
  ];
  for (const [name, from, to, part] of PLANTS_OFF ? [] : plants) {
    const t = plantedTree(name, [[path.join("src", "licence-client.mjs"), from, to]]);
    if (!t) { planted[name] = "anchor"; continue; }
    const r = await scenario(await import(pathToFileURL(path.join(t, "src", "licence-client.mjs")).href + "?" + name));
    planted[name] = r[part] === false ? "red" : "held";
  }
  const parts = Object.assign({}, real, { plants: PLANTS_OFF || Object.values(planted).every((v) => v === "red") });
  check(Object.values(parts).every(Boolean),
    "si99 listPeople keeps waiting: true and drops any other value: " + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" ") + " " + JSON.stringify(planted));
});

/* ---- si100, shell studio:people-list passes waiting: true through (piece d) ---- */
await leg("si100", async () => {
  const thread = (verb) => Promise.resolve(verb === "teamFacts" ? { team: { id: TEAM_ID, epoch: 1, roster: [] } } : {});
  const scenario = async (root) => {
    const sh = await shellOn({ thread, root });
    const was = answer;
    answer = async (url) => {
      const route = String(url).replace(/^.*\/v1\//, "");
      if (route === "person/list") {
        return {
          status: 200,
          body: JSON.stringify({
            ok: true,
            people: [
              { code: ADA, person: PERSON_ADA, signedIn: "2026-11-11", waiting: true, added: false },
              { code: DORA, person: "b2".repeat(32), signedIn: "2026-11-10", waiting: false },
              { code: KIT, person: PERSON_KIT, signedIn: "2026-11-09", waiting: "yes" },
            ],
          }),
        };
      }
      return { status: 404, body: "{}" };
    };
    try {
      await sh.mod.makeKey();
      fs.writeFileSync(sh.file("licence-service.json"), JSON.stringify({ by: "signin", provider: "microsoft", signinCode: CODE1 }));
      const listed = await sh.ask("studio:people-list", TEAM_DIR);
      const adaRow = listed && listed.people && listed.people.find((p) => p.person === PERSON_ADA);
      const doraRow = listed && listed.people && listed.people.find((p) => p.person === PERSON_DORA);
      const kitRow = listed && listed.people && listed.people.find((p) => p.person === PERSON_KIT);
      return {
        passedTrue: !!adaRow && adaRow.waiting === true && adaRow.added === false,
        droppedOther: !!doraRow && !("waiting" in doraRow) && !!kitRow && !("waiting" in kitRow),
      };
    } finally { answer = was; sh.done(); }
  };
  const real = await scenario(undefined);
  const PLANTS_OFF = process.env.ETIUDA_PLANTS === "off";
  const planted = PLANTS_OFF ? { off: "skipped" } : {};
  const plants = [
    ["seat-wait-shell-list", "p.waiting === true ? { waiting: true } : {} /* plant:seat-wait-shell-list */", "{}", "passedTrue"],
  ];
  for (const [name, from, to, part] of PLANTS_OFF ? [] : plants) {
    const t = plantedTree(name, [[path.join("shell", "main.js"), from, to]]);
    if (!t) { planted[name] = "anchor"; continue; }
    const r = await scenario(t);
    planted[name] = r[part] === false ? "red" : "held";
  }
  const parts = Object.assign({}, real, { plants: PLANTS_OFF || Object.values(planted).every((v) => v === "red") });
  check(Object.values(parts).every(Boolean),
    "si100 studio:people-list passes waiting: true through and drops other values: " + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" ") + " " + JSON.stringify(planted));
});

/* ---- si101, Team screen shows waiting tag per waiting row, both tags when also not added, and keeps Add a seat undrawn while it leads nowhere (piece d) ---- */
await leg("si101", async () => {
  const OWNER = Object.assign({}, SIGNED, { signinOwner: true, signinCode: CODE1 });
  const WAIT_PEOPLE = [
    { person: PERSON_ADA, signedIn: "2026-11-11" },
    { person: PERSON_DORA, signedIn: "2026-11-10", waiting: true, added: false },
    { person: PERSON_KIT, signedIn: "2026-11-09", waiting: true },
  ];
  const rowOf = (h, code) => { const i = h.indexOf('data-person="' + code + '"'); return i < 0 ? "" : h.slice(i, h.indexOf('data-person="', i + 20) > 0 ? h.indexOf('data-person="', i + 20) : h.indexOf("data-person-invite-row", i)); };
  const scenario = async (source) => {
    const none = await teamOn(OWNER, { source });
    const noneH = none.main();
    const wait = await teamOn(OWNER, { source, people: WAIT_PEOPLE });
    const waitH = wait.main();
    const adaR = rowOf(waitH, PERSON_ADA), doraR = rowOf(waitH, PERSON_DORA), kitR = rowOf(waitH, PERSON_KIT);
    return {
      noneNothingNew: !/data-person-waiting|data-seat-add-placeholder|seat-add-placeholder/.test(noneH),
      nonWaitingRowQuiet: !/data-person-waiting/.test(adaR) && !/data-seat-add-placeholder/.test(adaR),
      bothTags: /data-person-not-added/.test(doraR) && /data-person-waiting/.test(doraR) && plainText(doraR).indexOf("waiting for a free seat") >= 0,
      secondRowTagOnly: /data-person-waiting/.test(kitR) && plainText(kitR).indexOf("waiting for a free seat") >= 0,
      noAddWhileNowhere: !/data-seat-add-placeholder|seat-add-placeholder|Add a seat/.test(waitH) && typeof wait.P.ACTS["seat-add-placeholder"] !== "function",
    };
  };
  const real = await scenario(APP);
  const PLANTS_OFF = process.env.ETIUDA_PLANTS === "off";
  const planted = PLANTS_OFF ? { off: "skipped" } : {};
  const plants = [
    ["seat-wait-ui-tag", "const waitTag = p.waiting === true ? '<span class=\"tag\" data-person-waiting>' + esc(T(\"waiting for a free seat\")) + \"</span>\" : \"\"; /* plant:seat-wait-ui-tag */", "const waitTag = \"\";", "bothTags"],
    ["seat-wait-ui-add", "const addSeatCtrl = \"\"; /* plant:seat-wait-ui-add */", "const addSeatCtrl = '<button class=\"btn sm\" data-seat-add-placeholder>Add a seat…</button>';", "noAddWhileNowhere"],
  ];
  for (const [name, from, to, part] of PLANTS_OFF ? [] : plants) {
    const t = plantedTree(name, [[path.join("ui", "app.js"), from, to]]);
    if (!t) { planted[name] = "anchor"; continue; }
    const r = await scenario(uiSources(t));
    planted[name] = r[part] === false ? "red" : "held";
  }
  const parts = Object.assign({}, real, { plants: PLANTS_OFF || Object.values(planted).every((v) => v === "red") });
  check(Object.values(parts).every(Boolean),
    "si101 Team screen shows waiting tag per waiting row, both tags when also not added, and keeps Add a seat undrawn while it leads nowhere: "
    + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" ") + " " + JSON.stringify(planted));
});

/* ---- si102, Save sends the kept choice for chosen persons not shown on screen as well ---- */
await leg("si102", async () => {
  const HIDDEN = "cc".repeat(32);
  const clientScenario = async (CL) => {
    const ask = async () => ({ status: 200, bytes: Buffer.from(JSON.stringify({
      ok: true,
      people: [{ code: ADA, person: PERSON_ADA, signedIn: "2026-11-11", stays: false }],
      reduction: { at: "2026-12-01", seats: 2, seated: 3 },
      staysKept: [HIDDEN, "not-hex", PERSON_ADA, HIDDEN],
    })) });
    const r = await CL.listPeople(ask, open, NOW);
    return { kept: !!r && r.ok === true && Array.isArray(r.staysKept) && JSON.stringify(r.staysKept) === JSON.stringify([HIDDEN]) };
  };
  const shellScenario = async (root) => {
    const thread = (verb) => Promise.resolve(verb === "teamFacts" ? { team: { id: TEAM_ID, epoch: 1, roster: [] } } : {});
    const sh = await shellOn({ thread, root });
    const was = answer, sent = [];
    answer = async (url, init) => {
      const route = String(url).replace(/^.*\/v1\//, "");
      const body = init && init.body ? JSON.parse(Buffer.from(init.body).toString("utf8")) : {};
      sent.push({ route, body });
      if (route === "person/list") return { status: 200, body: JSON.stringify({
        ok: true,
        people: [{ code: KIT, person: PERSON_KIT, signedIn: "2026-11-10", stays: false }],
        reduction: { at: "2026-12-01", seats: 2, seated: 3 },
        staysKept: [HIDDEN],
      }) };
      if (route === "seat/stay") return { status: 200, body: JSON.stringify({ ok: true, stays: 2 }) };
      return { status: 404, body: "{}" };
    };
    try {
      await sh.mod.makeKey();
      fs.writeFileSync(sh.file("licence-service.json"), JSON.stringify({ by: "signin", provider: "microsoft", signinCode: ADA, signinOwner: true }));
      const listed = await sh.ask("studio:people-list", TEAM_DIR);
      const saved = await sh.ask("studio:seat-stay", TEAM_DIR, [HIDDEN, PERSON_KIT]);
      const sb = sent.find((x) => x.route === "seat/stay");
      return {
        shellPassedKept: !!listed && Array.isArray(listed.staysKept) && JSON.stringify(listed.staysKept) === JSON.stringify([HIDDEN]),
        shellSentKept: !!saved && saved.stays === 2 && !!sb && JSON.stringify(sb.body.persons) === JSON.stringify([HIDDEN, PERSON_KIT]),
      };
    } finally { answer = was; sh.done(); }
  };
  const uiScenario = async (source) => {
    const OWNER = Object.assign({}, SIGNED, { signinOwner: true, signinCode: ADA });
    const RED = { at: "2026-12-01", seats: 2, seated: 4 };
    const RED_PEOPLE = [
      { person: PERSON_ADA, owner: true, signedIn: "2026-11-11", stays: true, seated: true },
      { person: PERSON_DORA, signedIn: "2026-11-10", stays: false, seated: true },
      { person: PERSON_KIT, signedIn: "2026-11-09", stays: false, seated: true },
    ];
    let sentStay = null;
    const own = await teamOn(OWNER, { source, api: {
      peopleList: () => Promise.resolve({ error: null, reduction: RED, people: JSON.parse(JSON.stringify(RED_PEOPLE)), staysKept: [HIDDEN] }),
      seatStay: (_dir, codes) => { sentStay = codes; return Promise.resolve({ error: null, stays: codes.length }); },
    } });
    await own.press("person-stay", { "data-v": PERSON_KIT });
    await own.press("seat-stay-save");
    return {
      uiSentKept: Array.isArray(sentStay) && sentStay.indexOf(HIDDEN) >= 0 && sentStay.indexOf(PERSON_KIT) >= 0,
    };
  };
  const real = Object.assign({}, await clientScenario(C), await shellScenario(undefined), await uiScenario(APP));
  const PLANTS_OFF = process.env.ETIUDA_PLANTS === "off";
  const planted = PLANTS_OFF ? { off: "skipped" } : {};
  if (!PLANTS_OFF) {
    const tc = plantedTree("seat-team-client-kept", [[path.join("src", "licence-client.mjs"),
      "const staysKept = reduction ? [...keptSet].filter((p) => !shown.has(p)) : []; /* plant:seat-team-client-kept */",
      "const staysKept = [];"]]);
    if (!tc) planted.client = "anchor";
    else planted.client = (await clientScenario(await import(pathToFileURL(path.join(tc, "src", "licence-client.mjs")).href + "?kept"))).kept === false ? "red" : "held";
    const ts = plantedTree("seat-team-shell-kept", [[path.join("shell", "main.js"),
      "const staysKept = red && Array.isArray(a.staysKept) ? a.staysKept.filter((p) => typeof p === \"string\" && /^[0-9a-f]{64}$/.test(p)) : []; /* plant:seat-team-shell-kept */",
      "const staysKept = [];"]]);
    if (!ts) planted.shell = "anchor";
    else planted.shell = (await shellScenario(ts)).shellPassedKept === false ? "red" : "held";
    /* One seat: seat/stay takes no kind; the kind put back sends no persons, so the kept choice is not sent. */
    const tp = plantedTree("stay-shell-persons", [[path.join("shell", "main.js"),
      "const a = await C.seatStay(wire.licenceRequest, open, persons, Date.now()); /* plant:stay-shell-persons */",
      "const a = await C.seatStay(wire.licenceRequest, open, \"desk\", persons, Date.now());"]]);
    if (!tp) planted.shellPersons = "anchor";
    else planted.shellPersons = (await shellScenario(tp)).shellSentKept === false ? "red" : "held";
    const tu = plantedTree("seat-team-ui-kept", [[path.join("ui", "app.js"),
      "const chosen = kept.concat(shown); /* plant:seat-team-ui-kept */",
      "const chosen = shown;"]]);
    if (!tu) planted.ui = "anchor";
    else planted.ui = (await uiScenario(uiSources(tu))).uiSentKept === false ? "red" : "held";
  }
  const parts = Object.assign({}, real, { plants: PLANTS_OFF || Object.values(planted).every((v) => v === "red") });
  check(Object.values(parts).every(Boolean),
    "si102 Save sends the kept choice for chosen persons not shown on screen as well: "
    + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" ") + " " + JSON.stringify(planted));
});

/* ---- si103, the lowered seat count reads as the copywriter wrote it, in both languages, refusals and the line on the rest included (piece c, d) ---- */
await leg("si103", async () => {
  const OWNER = Object.assign({}, SIGNED, { signinOwner: true, signinCode: ADA });
  const RED = { at: "2026-12-01", seats: 2, seated: 3 };
  const RED_PEOPLE = [
    { person: PERSON_ADA, owner: true, signedIn: "2026-11-11", stays: true, seated: true },
    { person: PERSON_DORA, signedIn: "2026-11-10", stays: true, seated: true },
    { person: PERSON_KIT, signedIn: "2026-11-09", stays: false, seated: true },
  ];
  const WAIT_PEOPLE = [
    { person: PERSON_ADA, signedIn: "2026-11-11" },
    { person: PERSON_DORA, signedIn: "2026-11-10", waiting: true, added: false },
  ];
  const WORDS = {
    en: {
      line: "From {DATE}, seats on this licence: 2. Seated now: 3.",
      stays: "stays", keeps: "Keeps a seat", save: "Save who stays", saved: "Who stays is saved.",
      full: "More people are chosen than the licence will have seats for, so nothing was changed.",
      none: "One of the people chosen no longer holds a seat on this licence, so nothing was changed.",
      waiting: "waiting for a free seat",
      rest: "From {DATE}, the seats of those not chosen are not renewed: each of their desks and Studios works until its last confirmation runs out, then stops.",
      add: "Add a seat…",
    },
    pl: {
      line: "Od {DATE} miejsca w tej licencji: 2. Zajęte teraz: 3.",
      stays: "zostaje", keeps: "Zachowuje miejsce", save: "Zapisz, kto zostaje", saved: "Zapisano, kto zostaje.",
      full: "Wybrano więcej osób, niż licencja będzie mieć miejsc, więc nic nie zostało zmienione.",
      none: "Jedna z wybranych osób nie ma już miejsca w tej licencji, więc nic nie zostało zmienione.",
      waiting: "czeka na wolne miejsce",
      rest: "Od {DATE} miejsca osób niewybranych nie są odnawiane: każde ich stanowisko i Studio działa do wygaśnięcia ostatniego potwierdzenia, a potem się zatrzymuje.",
      add: "Dodaj miejsce…",
    },
  };
  const FRAMES = {
    full: "More people are chosen than the licence will have seats for, so nothing was changed.",
    none: "One of the people chosen no longer holds a seat on this licence, so nothing was changed.",
  };
  const reEsc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const withDate = (tpl) => new RegExp(reEsc(tpl).replace("\\{DATE\\}", "(.{3,12}?)"));
  const rowOf = (h, code) => { const i = h.indexOf('data-person="' + code + '"'); return i < 0 ? "" : h.slice(i, h.indexOf('data-person="', i + 20) > 0 ? h.indexOf('data-person="', i + 20) : h.indexOf("data-person-invite-row", i)); };
  const scenario = async (source, lang) => {
    const W = WORDS[lang];
    let stayReply = { error: null, stays: 1 };
    const own = await teamOn(OWNER, { lang, source, api: {
      peopleList: () => Promise.resolve({ error: null, reduction: RED, people: JSON.parse(JSON.stringify(RED_PEOPLE)) }),
      seatStay: () => Promise.resolve(stayReply),
    } });
    const ownH = own.main(), ownT = plainText(ownH);
    const adaT = plainText(rowOf(ownH, PERSON_ADA)), kitT = plainText(rowOf(ownH, PERSON_KIT));
    await own.press("person-stay", { "data-v": PERSON_KIT });
    await own.press("seat-stay-save");
    const savedT = plainText(own.main());
    stayReply = { error: "x", said: { frame: FRAMES.full, vars: {}, why: "full" } };
    await own.press("seat-stay-save");
    const fullT = plainText(own.main());
    stayReply = { error: "x", said: { frame: FRAMES.none, vars: {}, why: "none" } };
    await own.press("seat-stay-save");
    const noneT = plainText(own.main());
    const none = await teamOn(OWNER, { lang, source });
    const noneH = none.main(), noneNoT = plainText(noneH);
    const wait = await teamOn(OWNER, { lang, source, people: WAIT_PEOPLE });
    const waitH = wait.main();
    const lineM = ownT.match(withDate(W.line)), restM = ownT.match(withDate(W.rest));
    return {
      line: !!lineM,
      stays: adaT.indexOf(W.stays) >= 0,
      keeps: kitT.indexOf(W.keeps) >= 0,
      save: ownT.indexOf(W.save) >= 0,
      saved: savedT.indexOf(W.saved) >= 0,
      full: fullT.indexOf(W.full) >= 0,
      none: noneT.indexOf(W.none) >= 0,
      waiting: plainText(waitH).indexOf(W.waiting) >= 0,
      rest: !!restM && !!lineM && restM[1] === lineM[1] && /data-people-reduction-rest/.test(ownH)
        && ownH.indexOf("data-people-reduction-rest") > ownH.indexOf("data-people-reduction>"),
      restOnlyComing: !/data-people-reduction-rest/.test(noneH) && !withDate(W.rest).test(noneNoT),
      noAdd: !/Add a seat|Dodaj miejsce|data-seat-add-placeholder/.test(ownH + waitH + noneH),
    };
  };
  const en = await scenario(APP, "en"), pl = await scenario(APP, "pl");
  const parts = {};
  for (const k of Object.keys(en)) { parts["en." + k] = en[k]; parts["pl." + k] = pl[k]; }
  const shellText = fs.readFileSync(path.join(ROOT, "shell", "main.js"), "utf8"), langText = fs.readFileSync(path.join(ROOT, "ui", "lang.js"), "utf8");
  parts.shellFrames = shellText.indexOf('"stay-full": "' + FRAMES.full + '"') >= 0 && shellText.indexOf('"stay-none": "' + FRAMES.none + '"') >= 0;
  parts.langRows = [WORDS.pl.line.replace("2.", "{COUNT}.").replace("3.", "{SEATED}."), WORDS.pl.stays, WORDS.pl.keeps, WORDS.pl.save, WORDS.pl.saved, WORDS.pl.full, WORDS.pl.none, WORDS.pl.waiting, WORDS.pl.rest]
    .every((v) => langText.indexOf('"' + v.replace("{DATE}", "{DATE}") + '"') >= 0);
  check(Object.values(parts).every(Boolean),
    "si103 the lowered seat count, the two refusals, the waiting tag and the line on the rest read as the copywriter wrote them in both languages; the line on the rest shows only during a coming reduction; Add a seat stays undrawn: "
    + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" "));
});

/* NB1 retired with one seat: the named person's bubble and Accept went with lead/accept, and the service sends no naming. */

/* ---- BOARD 1017, PIECES 2 AND 3: STUDIO NAMES A LEAD AND INVITES A MEMBER BY EMAIL ADDRESS, AND NO SIGN-IN CODE IS ON ANY SCREEN ------
   decisions 669 and 676 (agreed; the removal agreed); the
   criterion is the chief of staff's reading of the product designer's sheet (name-by-address.png); the words are the copywriter's. The service's routes are core.mjs's (board 1017 piece 1).
   si104 and si105 retired with one seat: the owner's naming field and its waiting and confirm rows went with the naming
   si106 the Team roster: Invite by email address where Admit by sign-in code stood, no invitation link to make, Invite sending the
          address alone, the invitation and the unvouched Join waiting under it with Withdraw, Decline and Confirm and admit, the desk seats
          taken said; the people by name and address, never a code
   si107 no code on any of Studio's screens: Account (owner, lead, a colleague's ask, colleagues to name), the account pop-over, the
          sign-in's refusal and the Team screen draw none, even handed one by an older shell; the page, preload and words hold no place for one
   si108 the shell, the owner's side, against a stubbed service: a naming by address sent as lead/invite and kept by its handle with
          what was typed, the seat list handed with pseudonyms and the typed address and no code, Free by pseudonym sent by code, Confirm and
          Withdraw by handle, a non-address sending nothing, a handle no longer listed forgotten
   si109 the shell, the member's side: an invitation sent with the team's relay id and kept by handle, the list by pseudonym with its
          invitations and its unvouched Joins (a vouched ask not among them), Admit by pseudonym sent by code, Confirm and admit, Decline and
          Withdraw sent as person/admit by ask, ask/refuse and invite/withdraw */
const H_ZOFIA = "1a".repeat(16), H_PIOTR = "2b".repeat(16), H_MAREK = "3c".repeat(16), ASK_PIOTR = "4d".repeat(16);
const P_OWN = "e0".repeat(32), P_JAN = "e1".repeat(32), P_PIOTR = "e2".repeat(32), P_EWA = "e3".repeat(32), P_TOM = "e4".repeat(32), P_OLA = "e5".repeat(32);
const DAY_MS = 86400000, JUST = Date.now() - 120000;
const OWNER_1017 = Object.assign({}, SIGNED, { signinCode: CODE1, signinOwner: true, orgDesks: false, orgDesksAsk: false });
const PIOTR = { person: P_PIOTR, name: "Piotr Zielinski", provider: "microsoft", account: "personal", at: JUST };
/* The owner's seat list as the shell hands it with one seat: every seat, who leads, and the one count. */
const seats1017 = (o = {}) => ({ error: null,
  seats: [{ person: P_OWN, name: "Marta Nowak", address: "marta.nowak@example.com", you: true, leader: true, owner: true, proved: "2026-11-03", seen: "2026-11-03", team: 4 },
    { person: P_JAN, name: "Jan Kowalski", address: "jan.kowalski@example.com", you: false, leader: true, proved: "2026-11-09", seen: "2026-11-09", team: 6 }],
  counts: o.counts || { held: 2, of: 5 }, orgDesks: false });
/** The owner's Account on `source`, the seat list `seats` answered for every act. */
async function owner1017(source, seats, lang) {
  const answerSeats = () => Promise.resolve(JSON.parse(JSON.stringify(seats)));
  return studio(OWNER_1017, { source, lang, host: { signinDoor: true }, api: { licenceSeats: answerSeats } });
}

async function run1017(source) {
  const out = {};
  /* si104, si105 and si111 retired with one seat: the owner's naming field, its waiting and confirm rows and the named person's Accept went
     with lead/invite, lead/pick, lead/confirm, lead/withdraw and lead/accept. */
  /* si106 */
  const peopleAnswer = { error: null, people: [{ person: P_TOM, signedIn: "2026-11-20", added: false }, { person: P_OLA, name: "Ola Nowicka", address: "ola@example.com", signedIn: "2026-11-14" }],
    invites: [{ invite: H_MAREK, address: "marek.nowicki@example.com", at: JUST, until: JUST + 30 * DAY_MS }],
    confirms: [{ ask: ASK_PIOTR, person: P_PIOTR, name: "Piotr Zielinski", address: "piotr.zielinski@example.com", provider: "microsoft", account: "personal", at: JUST }], relay: true };
  const ok = () => Promise.resolve({ error: null });
  const r = await teamOn(Object.assign({}, SIGNED, { signinCode: CODE3 }), { source, api: { peopleList: () => Promise.resolve(JSON.parse(JSON.stringify(peopleAnswer))),
    licenceTeam: () => Promise.resolve({ error: null, team: 2, owner: true, desks: { held: 5, of: 5 } }),
    personInvite: ok, personInviteWithdraw: ok, personConfirm: ok, personDecline: ok } });
  const h = r.main(), ht = plainText(h);
  /* MOVED 2026-12-02 (the Team page redrawn as the design of record draws it, its words the copywriter's register pass): the invitation field
     heads Team members, with "Add people" over its field, Add and Enter inviting; the invitation and the Join to confirm stand in Waiting, beside
     the members, as "invited {DATE} · awaiting acceptance" with Withdraw and "accepted {DATE} · awaiting confirmation" with Admit (filled)
     and Decline. Was: the Roster's "Invite by email address" with its Invite button and "Someone with no address to type?", the waiting rows
     under it ("invited today, ...", "No mail is sent, ...", "Confirm and admit"). */
  const pAt = h.indexOf("data-people"), invAt = h.indexOf("data-person-invite-row"), waitAt = h.indexOf("data-tp-waiting"), memAt = h.indexOf("data-tp-members");
  const conf = (/<div class="wrow" data-person-confirm="4d4d[^"]*"[^>]*>[\s\S]*?<\/div><\/div><\/div>/.exec(h) || [""])[0];
  out.si106a = memAt > 0 && invAt > memAt && pAt > invAt && waitAt > 0 && !/data-person-code-row|Admit by sign-in code|data-seat-name/.test(h)
    && /placeholder="Name or email address"/.test(h) && /data-act="person-invite"[^>]*>Add</.test(h) && />Add people</.test(h) && !/data-act="invite-new"|Invite a team member…/.test(h)
    && /<b>Ola Nowicka<\/b><small class="ad">ola@example\.com<\/small>/.test(h) && /data-person="e4e4[^"]*"/.test(h);
  out.si106b = /class="wrow" data-person-invited="3c3c/.test(h) && /marek\.nowicki@example\.com invited [^·]+ · awaiting acceptance/.test(ht)
    /* MOVED (the copywriter's short line): was "Microsoft does not vouch for this address, so their desk joins only once you confirm
       this is the person you invited. What Microsoft says of the account:" with Name, Signed in with and Account lines. */
    && plainText(conf).indexOf("Address not verified by Microsoft. Account details:") >= 0 && !/does not vouch|Signed in with|What [A-Za-z]* says/.test(plainText(conf))
    && /data-act="person-confirm" data-v="4d4d[^"]*">[\s\S]*?Admit<\/button><button class="btn sm" data-act="person-decline" data-v="4d4d[^"]*">[\s\S]*?Decline</.test(conf)
    && /awaiting confirmation/.test(plainText(conf))
    && ht.indexOf("Every desk seat on this licence is taken, so a person's Join waits until one is free or a seat is added.") >= 0;
  const box = r.home.node("#main input[data-person-invite]");
  box.value = "nonsense";
  await r.P.ACTS["person-invite"]();
  const hinted = plainText(r.main()).indexOf('"nonsense" is not an email address yet') >= 0;
  box.value = " new.member@example.com ";
  await r.P.ACTS["person-invite"]();
  await r.press("person-invite-withdraw", { "data-v": H_MAREK });
  await r.press("person-confirm", { "data-v": ASK_PIOTR });
  await r.press("person-decline", { "data-v": ASK_PIOTR });
  const acts = r.calls.filter((c) => /^person(Invite|Confirm|Decline)/.test(c));
  out.si106c = hinted && JSON.stringify(acts) === JSON.stringify(["personInvite:" + TEAM_DIR + ",new.member@example.com", "personInviteWithdraw:" + TEAM_DIR + "," + H_MAREK,
    "personConfirm:" + TEAM_DIR + "," + ASK_PIOTR, "personDecline:" + TEAM_DIR + "," + ASK_PIOTR]) && r.calls.filter((c) => /^peopleList/.test(c)).length === 5;
  /* si106d: the roster's waiting row for a member invited by address says "waiting for their Join", and Polish says its twin; the old
     "waiting for their next sign-in" is nowhere, on the page or in the words (2026-11-22, was "waiting for their next sign-in"). */
  const rPl = await teamOn(Object.assign({}, SIGNED, { signinCode: CODE3 }), { source, lang: "pl", api: { peopleList: () => Promise.resolve(JSON.parse(JSON.stringify(peopleAnswer))),
    licenceTeam: () => Promise.resolve({ error: null, team: 2, owner: true, desks: { held: 5, of: 5 } }), personInvite: ok, personInviteWithdraw: ok, personConfirm: ok, personDecline: ok } });
  /* MOVED (the copywriter's register pass 21:4x: "waiting for their Join" is "awaiting acceptance"). */
  const joinRow = (x) => (/<div class="wrow" data-person-invited="3c3c[^"]*"[^>]*>[\s\S]*?<small>[^<]*<\/small>/.exec(x) || [""])[0];
  const langSrc = fs.readFileSync(path.join(ROOT, "ui", "lang.js"), "utf8");
  out.si106d = /awaiting acceptance</.test(joinRow(h)) && /oczekuje na przyjęcie zaproszenia</.test(joinRow(rPl.main()))
    && ht.indexOf("waiting for their next sign-in") < 0 && plainText(rPl.main()).indexOf("czeka na najbliższe logowanie tej osoby") < 0
    && pageOf(source).indexOf("waiting for their next sign-in") < 0 && langSrc.indexOf("waiting for their next sign-in") < 0
    /* And the unverified Join's line in Polish, its provider named (the copywriter's short line). */
    && plainText(rPl.main()).indexOf("Adres niepotwierdzony przez Microsoft. Dane konta:") >= 0;
  /* si107: an older shell's code handed to every place, and none drawn */
  const OLD = Object.assign({}, OWNER_1017, { signinCode: CODE1, signinAskOwner: false });
  const o = await owner1017(source, Object.assign(seats1017(), { seats: seats1017().seats.map((x, i) => Object.assign({ code: [CODE2, CODE3][i] }, x)) }));
  const ownerAcct = o.sx();
  o.P.S.acctPop = true; const pop = o.get("acctPopHtml") ? o.get("acctPopHtml")() : "";
  const lead = await studio(Object.assign({}, SIGNED, { signinCode: CODE3, signinOwner: false }), { source, api: { licenceTeam: () => Promise.resolve({ error: null, team: 3, owner: CODE1, desks: { held: 2, of: 9 } }) } });
  const asking = await studio(Object.assign({}, SIGNED, { signinCode: CODE3, signinOwner: false, signinAskOwner: true }), { source });
  const fact = o.get("signInFact") ? o.get("signInFact")({ why: "signin-no-licence", said: { code: CODE1 } }).join(" ") : "";
  const askText = plainText(asking.sx());
  out.si107a = !codeIn(ownerAcct) && !codeIn(pop) && !codeIn(lead.sx()) && !codeIn(asking.sx()) && !codeIn(fact) && !codeIn(h) && ownerAcct.length > 2000 && pop.length > 50
    && askText.indexOf("The licence's owner names it by this account's email address, and this Studio then asks before moving to the organisation's licence. Until then it sees no team but its own.") >= 0;
  void OLD;
  /* si110: a work account's verified domain beside the candidate, and the several flag from the service's counts, on the leader's Team page
     (one seat: the owner's Confirm row went with the naming). */
  const memberAnswer = JSON.parse(JSON.stringify(peopleAnswer));
  memberAnswer.confirms[0] = Object.assign(memberAnswer.confirms[0], { account: "work", domain: "harbour.example", claimants: 2 });
  const mt = await teamOn(Object.assign({}, SIGNED, { signinCode: CODE3 }), { source, api: { peopleList: () => Promise.resolve(JSON.parse(JSON.stringify(memberAnswer))) } });
  const mh = mt.main();
  out.si110 = /<span>harbour\.example<\/span>/.test(mh) && /data-person-several/.test(mh)
    && plainText(mh).indexOf("More than one person accepted this invitation, so confirm only the person you invited.") >= 0
    && !/data-person-several/.test(h);
  return out;
}

await leg("si104", async () => {
  const real = await run1017(APP);
  const has = (k) => real[k] === true;
  check(["si106a", "si106b", "si106c", "si106d"].every(has),
    "si106 the Team page: the invitation field where Admit by sign-in code stood, Invite a teammate in it, the invitation and the unvouched Join in Waiting"
    + " under it in the sheet's order with Withdraw, Decline and Confirm and admit, the desk seats taken said; Invite sends the address alone, trimmed, a"
    + " non-address said and nothing sent; the people by name and address: " + JSON.stringify(["a", "b", "c", "d"].map((x) => real["si106" + x])));
  /* si107's source half: no place for a code in the page, preload or words. */
  const preload = fs.readFileSync(path.join(ROOT, "shell", "preload.js"), "utf8"), lang = fs.readFileSync(path.join(ROOT, "ui", "lang.js"), "utf8");
  const mainText = fs.readFileSync(path.join(ROOT, "shell", "main.js"), "utf8");
  const nowAt = mainText.indexOf("async function licenceNow(");
  const srcClean = !/signinCode|codeShown|lic-code-copy|person-admit-code|data-signin-code|data-person-code|data-lead-name-code|sign-in code|data-seat-name/.test(APP)
    && !/seatName|licenceName:/.test(preload) && !/sign-in code|kod logowania|kodzie logowania/i.test(lang)
    && nowAt > 0 && !/signinCode:/.test(mainText.slice(nowAt, mainText.indexOf("\n}\n", nowAt))) && !/said\.code/.test(mainText);
  check(has("si107a") && srcClean,
    "si107 no code on any of Studio's screens: the owner's Account, a lead's, a colleague's ask, the colleagues to name, the account pop-over, the sign-in's"
    + " refusal and the Team screen draw none even when an older shell hands one, and the colleague's line names the address; the page, preload, words and"
    + " the shell's answer to the page hold no place for one: " + JSON.stringify({ page: real.si107a, source: srcClean }));
  check(has("si110"),
    "si110 a work account's verified domain stands beside the candidate as what its provider says, on the leader's Team page (one seat: the owner's"
    + " Confirm row is gone), and the several flag follows the service's claimants on an invitation, in the copywriter's words: " + real.si110);
  /* Each deciding line changed alone turns its checks red. */
  const PLANTS_1017 = [
    /* One seat: the naming's plants (nba-claimed, nba-wait-row, nba-wait-toast, nba-confirm-colour, nba-pick, nba-not-address, nba-full,
       nba-several) went with it; nba-domain now plants the Team page's own domain line. */
    { name: "nba-domain", reds: ["si110"], from: 'const who = [c.name || "", c.account === "work" && c.domain ? c.domain : ""]', to: 'const who = [c.name || ""]' },
    { name: "nba-claimants", reds: ["si110"], from: "(Number(c.claimants) > 1 ?", to: "(false ?" },
    { name: "nba-invite-address", reds: ["si106c"], from: "if (!addressShaped(typed)) { S.piSaid = { dir, hint: typed.trim() }; paint(); return; }", to: "" },
    { name: "nba-invite-rows", reds: ["si106b"], from: "    S.people.confirms = whole && Array.isArray(r.confirms) ? r.confirms : [];\n", to: "" },
    /* RE-AIMED (the copywriter's register pass: "waiting for their Join" is "awaiting acceptance", in Waiting's row). */
    { name: "nba-join-word", reds: ["si106d"], from: 'T("awaiting acceptance")', to: 'T("waiting for their next sign-in")' },
    { name: "nba-ask-line", reds: ["si107a"], from: 'T("The licence\'s owner names it by this account\'s email address,', to: 'T("The licence\'s owner names it by this account\'s sign-in code,' },
  ];
  for (const p of PLANTS_1017) {
    if (process.env.ETIUDA_PLANTS === "off") { console.log("  skip si104 plant " + p.name + " (ETIUDA_PLANTS=off)"); continue; }
    const pl = pagePlanted(p.from, p.to);
    if (!pl) { check(false, "si104 plant " + p.name + " could not be placed in the page's source"); continue; }
    const got = await run1017(pl);
    check(p.reds.every((id) => got[id] !== true), "si104 plant " + p.name + " turns " + p.reds.join(" and ") + " red: " + JSON.stringify(got));
  }
});

/* The shell under its Electron stub, the licence service stood in: a route's answer by `routes[route]`, every request kept. */
async function shell1017(o, steps) {
  const sh = await shellOn(o);
  const was = answer, sent = [];
  try {
    await sh.mod.makeKey();
    answer = async (url, init) => {
      const route = String(url).replace(/^.*\/v1\//, ""), body = init && init.body ? JSON.parse(Buffer.from(init.body).toString("utf8")) : {};
      sent.push({ route, body });
      const a = o.routes[route];
      if (!a) return { status: 404, body: "{}" };
      const v = typeof a === "function" ? a(body) : a;
      return { status: v.ok === false ? 409 : 200, body: JSON.stringify(v) };
    };
    return await steps(sh, sent);
  } finally { answer = was; sh.done(); }
}
const refusedText = async (fn) => { try { const r = await fn(); return r && r.error ? JSON.stringify(r) : ""; } catch (e) { return String(e && e.message || e); } };

/* One seat: the owner's list is every seat with whether its person leads, and the naming acts (lead/invite, lead/confirm, lead/withdraw,
   lead/pick, lead/accept) are gone from the client and the service; a leader is made by lead/make in Administration. */
const run108 = async (root) => {
  const routes = {
    "seat/list": () => ({ ok: true, seats: [{ code: CODE1, person: P_OWN, name: "Marta Nowak", address: "marta.nowak@example.com", seen: "2026-11-03", proved: "2026-11-03", you: true, leader: true, owner: true, team: 4 },
      { code: CODE2, person: P_JAN, name: "Jan Kowalski", address: "jan.kowalski@example.com", seen: "2026-11-09", proved: "2026-11-09", you: false, leader: true, team: 6 },
      { code: CODE4, person: P_TOM, seen: "2026-11-20", proved: "2026-11-20", you: false, leader: false }],
      counts: { held: 3, of: 20 }, orgDesks: false }),
    "person/list": { ok: true, people: [{ code: CODE3, person: P_EWA, signedIn: "2026-11-20", name: "Ewa Lis", address: "ewa.lis@example.com" }], asks: [], invites: [] },
    "seat/free": { ok: true, people: [{ person: P_JAN, did: "done" }], seats: { held: 2, of: 20 } },
  };
  /* The licence the Administration page shows, which Release seat names. */
  const SHOWN = "a8".repeat(16), owned = [{ licence: SHOWN, name: "Harbour Ltd", role: "owner", held: 3, of: 20 }];
  return shell1017({ routes, root }, async (sh, sent) => {
    const r = {};
    const acts = () => sent.filter((x) => x.route !== "seat/list" && x.route !== "person/list");
    fs.writeFileSync(sh.file("licence-service.json"), JSON.stringify({ by: "signin", provider: "microsoft", signinCode: CODE1, signinOwner: true, orgDesks: false,
      signinAdministers: owned }));
    const lic = await sh.ask("studio:licence");
    r.licence = !("signinCode" in lic) && !JSON.stringify(lic).includes(CODE1);
    const listed = await sh.ask("studio:licence-seats");
    r.list = !!listed && Array.isArray(listed.seats) && listed.seats.length === 3 && listed.seats.every((x) => !("code" in x)) && listed.seats[1].address === "jan.kowalski@example.com"
      && listed.seats[1].leader === true && listed.seats[2].leader === false && JSON.stringify(listed.counts) === '{"held":3,"of":20}'
      && !("people" in listed) && !("namings" in listed) && !codeIn(JSON.stringify(listed));
    /* MOVED: Release seat on the Administration page (studio:licence-people-act), the seat freed by the pseudonym the page named, on the licence
       shown; one seat: seat/free names no kind. */
    await sh.ask("studio:licence-people-act", "release", [P_JAN], SHOWN);
    r.free = !!acts()[0] && acts()[0].route === "seat/free" && !("kind" in acts()[0].body) && JSON.stringify(acts()[0].body.persons) === JSON.stringify([P_JAN])
      && acts()[0].body.licence === SHOWN && !sent.some((x) => JSON.stringify(x.body).includes(CODE2));
    /* Something else than a pseudonym (a code, as an older page might hand over) sends nothing. */
    const nFree = acts().length;
    await refusedText(() => sh.ask("studio:licence-people-act", "release", [CODE2], SHOWN));
    r.freeShape = acts().length === nFree;
    fs.writeFileSync(sh.file("licence-service.json"), JSON.stringify({ by: "signin", provider: "microsoft", signinCode: CODE1, signinOwner: false }));
    const n1 = sent.length;
    const other = await sh.ask("studio:licence-seats");
    r.ownerAlone = (await refusedText(() => sh.ask("studio:licence-people-act", "release", [P_JAN], SHOWN))).length > 0 && !!other && other.seats.length === 0 && sent.length === n1;
    return r;
  });
};
await leg("si108", async () => {
  const out = await run108(ROOT);
  /* Each deciding line of the shell changed alone, in a copy of the tree, turns its part red. */
  const planted = process.env.ETIUDA_PLANTS === "off" ? { off: "skipped" } : {};
  if (!planted.off) for (const [name, from, to, part, file] of [
    /* MOVED (board 1017, Studio sends no person's code): the client drops the code now (src/licence-client.mjs seatList), so the plant keeps it there. Was: the shell's strip,
       `const seats = a.seats.filter((x) => x.person).map(...delete y.code...)` made `const seats = a.seats;`. */
    ["nba-shell-code", "    .map((x) => Object.assign({ seen: day(x.seen),", "    .map((x) => Object.assign({ code: x.code, seen: day(x.seen),", "list", path.join("src", "licence-client.mjs")],
    /* One seat: the naming's plants (nba-shell-typed, nba-shell-confirm, nba-shell-wait) went with the naming acts. MOVED: Release seat is a part
       of studio:licence-people-act, which takes a pseudonym alone; the mutant takes anything. */
    ["people-act-shape", "persons.map((p) => PERSON_ARG(typeof p === \"string\" ? p : \"\"))", "persons.map((p) => String(p))", "freeShape"],
  ]) {
    const t = plantedTree(name, [[file || path.join("shell", "main.js"), from, to]]);
    planted[name] = !t ? "anchor" : !(await run108(t))[part] ? "red" : "held";
  }
  out.plants = !!planted.off || Object.values(planted).every((v) => v === "red");
  out.planted = JSON.stringify(planted);
  check(Object.values(out).every(Boolean),
    "si108 the shell, the owner's side: the licence handed to the page carries no code; the seat list reaches the page with pseudonyms, names,"
    + " addresses, who leads and the one count, and no code (nor the people list the naming field read); Release seat is sent by the pseudonym with no kind on the licence shown,"
    + " a code sending nothing (mutant people-act-shape); anyone but the owner is shown no seat and sends nothing (one seat: the naming acts are gone): " + Object.entries(out).map(([k, v]) => k + "=" + v).join(" "));
});

/* The service's own lifetime of an ask, read from its source, so a shell that shows an ask's date against another one fails here (board 1017, D1). */
const ASK_DAYS_SERVICE = Number((/const ASK_DAYS = (\d+)/.exec(fs.readFileSync(path.join(ROOT, "service", "licence", "core.mjs"), "utf8")) || [])[1]);
const ASK_MADE = Date.now() - 2 * DAY_MS;
/* A relay team's row in the teams file: what makes the shell offer its lead an invitation by address. */
const relayRow = (team, extra) => ({ [team]: Object.assign({ relay: { rt: "6d".repeat(16), url: "https://etiuda.dev/relay/v1/", created: true } }, extra || {}) });
const run109 = async (root) => {
  const thread = (verb) => Promise.resolve(verb === "teamFacts" ? { team: { id: TEAM_ID, epoch: 1, roster: [] } } : {});
  let invites = [{ invite: H_MAREK, team: TEAM_ID, until: Date.now() + 30 * DAY_MS }], joined = [];
  const HOUR_109 = 3600000;
  const routes = {
    "person/list": () => ({ ok: true, people: [{ code: ADA, person: PERSON_ADA, signedIn: "2026-11-11", added: false }].concat(joined),
      asks: [{ ask: ASK_PIOTR, person: P_PIOTR, name: "Piotr Zielinski", address: "piotr.zielinski@example.com", vouched: false, provider: "microsoft", account: "personal",
        source: "unconfirmed", team: TEAM_ID, until: ASK_MADE + ASK_DAYS_SERVICE * DAY_MS },
      { ask: "5e".repeat(16), person: P_OLA, name: "Ola Nowicka", address: "ola@example.com", vouched: true, provider: "google", account: "work", source: "org", team: TEAM_ID, until: Date.now() + 7 * DAY_MS }],
      invites }),
    "invite": { ok: true, invite: H_MAREK, until: Date.now() + 30 * DAY_MS },
    "person/admit": { ok: true, admitted: PERSON_ADA, person: PERSON_ADA }, "ask/refuse": { ok: true }, "invite/withdraw": { ok: true },
  };
  return shell1017({ thread, routes, root }, async (sh, sent) => {
    const r = {};
    /* join/list is the people list's read of another Studio's requests to join, as person/list is its read of the people. */
    const acts = () => sent.filter((x) => x.route !== "person/list" && x.route !== "seat/list" && x.route !== "join/list");
    fs.writeFileSync(sh.file("licence-service.json"), JSON.stringify({ by: "signin", provider: "microsoft", signinCode: CODE1 }));
    fs.writeFileSync(sh.file("teams.json"), JSON.stringify({ format: 1, kind: "etiuda-studio-teams", teams: relayRow(TEAM_ID) }) + "\n");
    await sh.ask("studio:person-invite", TEAM_DIR, " marek.nowicki@example.com ");
    const typed = JSON.parse(fs.readFileSync(sh.file("typed-addresses.json"), "utf8"));
    r.invited = acts().length === 1 && acts()[0].route === "invite" && acts()[0].body.address === "marek.nowicki@example.com" && acts()[0].body.team === TEAM_ID
      && typed.desk[H_MAREK] && typed.desk[H_MAREK].address === "marek.nowicki@example.com" && typed.desk[H_MAREK].team === TEAM_ID;
    const list = await sh.ask("studio:people-list", TEAM_DIR);
    r.list = list.people.length === 1 && list.people[0].person === PERSON_ADA && !("code" in list.people[0]) && !codeIn(JSON.stringify(list))
      && list.invites.length === 1 && list.invites[0].invite === H_MAREK && list.invites[0].address === "marek.nowicki@example.com"
      && list.confirms.length === 1 && list.confirms[0].ask === ASK_PIOTR && list.confirms[0].name === "Piotr Zielinski" && list.confirms[0].account === "personal"
      && list.relay === true && ASK_DAYS_SERVICE === 30 && list.confirms[0].at === ASK_MADE;
    await sh.ask("studio:person-admit", TEAM_DIR, PERSON_ADA, "list");
    /* MOVED (board 1017, Studio sends no person's code): Admit sends the pseudonym itself, no code. Was: Admit sent the code kept for the pseudonym (body.code ADA). */
    r.admit = acts()[1] && acts()[1].route === "person/admit" && acts()[1].body.person === PERSON_ADA && !("code" in acts()[1].body);
    let keptEntry = null;
    try { keptEntry = JSON.parse(fs.readFileSync(sh.file("team-people.json"), "utf8"))[TEAM_ID][PERSON_ADA]; } catch { keptEntry = null; }
    r.kept = !!keptEntry && keptEntry.via === "admit" && !("code" in keptEntry);
    await sh.ask("studio:person-confirm", TEAM_DIR, ASK_PIOTR);
    await sh.ask("studio:person-decline", TEAM_DIR, ASK_PIOTR);
    await sh.ask("studio:person-invite-withdraw", TEAM_DIR, H_MAREK);
    r.acts = acts()[2] && acts()[2].route === "person/admit" && acts()[2].body.ask === ASK_PIOTR && acts()[2].body.team === TEAM_ID && !("code" in acts()[2].body)
      && acts()[3] && acts()[3].route === "ask/refuse" && acts()[3].body.ask === ASK_PIOTR
      && acts()[4] && acts()[4].route === "invite/withdraw" && acts()[4].body.invite === H_MAREK && !("address" in acts()[4].body);
    const n0 = acts().length;
    r.notAddress = (await refusedText(() => sh.ask("studio:person-invite", TEAM_DIR, "nonsense"))).length > 0 && acts().length === n0;
    invites = [];
    await sh.ask("studio:people-list", TEAM_DIR);
    r.forgotten = JSON.stringify(JSON.parse(fs.readFileSync(sh.file("typed-addresses.json"), "utf8")).desk) === "{}";
    /* Someone the service names on the team, with no computer there, is on it to the page; not where a computer was taken off since they were put on it,
       so they can be invited again. */
    const off = Date.now() - HOUR_109, members = async (placed, removed) => {
      fs.writeFileSync(sh.file("team-people.json"), "{}");
      fs.writeFileSync(sh.file("teams.json"), JSON.stringify({ format: 1, kind: "etiuda-studio-teams", teams: relayRow(TEAM_ID, removed ? { removed: { ["k-" + "4".repeat(16)]: { key: "4".repeat(64), at: off, epoch: 2, files: {}, service: off } } } : {}) }) + "\n");
      joined = [{ person: "9a".repeat(32), signedIn: "2026-11-11", added: true, name: "Una Berg", address: "una@example.com", team: TEAM_ID, seated: true, placed }];
      return (await sh.ask("studio:people-list", TEAM_DIR)).members.join(); };
    r.members = [await members(off - 1, false), await members(off - 1, true), await members(off + 1, true)].join("/");
    r.membersRight = r.members === "una@example.com//una@example.com";
    return r;
  });
};
await leg("si109", async () => {
  const out = await run109(ROOT);
  const planted = process.env.ETIUDA_PLANTS === "off" ? { off: "skipped" } : {};
  if (!planted.off) for (const [name, from, to, part] of [
    /* The filter reads `x.source === "unconfirmed" && !!relayId && x.team === relayId`; the plant drops the source test. */
    ["nba-shell-unvouched", "x.source === \"unconfirmed\" && !!relayId && x.team === relayId) /* plant:confirm-shell-asks */", "!!relayId && x.team === relayId)", "list"],
    /* One seat: an ask carries no kind, so the filter reads none; the mutant puts the kind test back and no ask is shown. */
    ["confirm-shell-asks", "x.source === \"unconfirmed\" && !!relayId && x.team === relayId) /* plant:confirm-shell-asks */",
      "x.source === \"unconfirmed\" && x.kind === \"desk\" && !!relayId && x.team === relayId)", "list"],

    ["nba-shell-ask-days", "const ASK_SHOWN_MS = 30 * 86400000;", "const ASK_SHOWN_MS = 7 * 86400000;", "list"],
    /* MOVED (board 1017, Studio sends no person's code): the plant sends a code in the pseudonym's place, and the entry kept beside the team is planted by its own mark.
       Was: the code looked up for the pseudonym made the pseudonym itself, which is now the right act. */
    ["nba-shell-admit", "C.admitPerson(wire.licenceRequest, open, String(person == null ? \"\" : person), Date.now())", "C.admitPerson(wire.licenceRequest, open, \"7K3MQ9TV2XRBHN4W\", Date.now())", "admit"],
    ["cr-shell-kept", "mine[got.person] = { via: \"admit\", at: now, placed: Math.max(wire.serviceTime(now) || 0, ...gone) }; /* plant:cr-shell-kept */", "mine[got.person] = { at: now };", "kept"],
    ["nba-shell-relay", "  const a = await C.invitePerson(wire.licenceRequest, open, typed, relayId, Date.now());", "  const a = await C.invitePerson(wire.licenceRequest, open, typed, undefined, Date.now());", "invited"],
  ]) {
    const t = plantedTree(name, [[path.join("shell", "main.js"), from, to]]);
    planted[name] = !t ? "anchor" : !(await run109(t))[part] ? "red" : "held";
  }
  out.plants = !!planted.off || Object.values(planted).every((v) => v === "red");
  out.planted = JSON.stringify(planted);
  check(Object.values(out).every(Boolean),
    "si109 the shell, the member's side: an invitation is sent with the address alone, trimmed, and the team's relay id, and kept by its handle; the list reaches"
    + " the page by pseudonym with no code, its invitations with the typed address and its unvouched Joins with what the provider says (a vouched ask not among"
    + " them); Admit by pseudonym is sent by code (MOVED, Studio sends no person's code: sent by the pseudonym, kept beside the team as an admission"
    + " with no code); Confirm and admit, Decline and Withdraw go as person/admit by ask, ask/refuse and invite/withdraw by handle;"
    + " a non-address sends nothing; a handle no longer listed is forgotten: " + Object.entries(out).map(([k, v]) => k + "=" + v).join(" "));
});

/* si112 to si114, board 1017 (the test architect's read): a team that shares a folder, the refusals of each press, a sign-out's maps. */
const F1_ID = "t-1f1f1f1f1f1f1f1f", F2_ID = "t-2f2f2f2f2f2f2f2f", R_ID = "t-3a3a3a3a3a3a3a3a";
const F1_DIR = TEAM_DIR, F2_DIR = TEAM_DIR + "-two", R_DIR = TEAM_DIR + "-relay";
const ASK_FREE = "6f".repeat(16), ASK_REL = "7a".repeat(16);
const run112 = async (root) => {
  /* A catalog folder named for a team's id holds no team: a team with no catalog is reached by its id as the place (tib, tests/team-on-its-own.mjs), never through a folder. */
  const thread = (verb, home) => Promise.resolve(verb !== "teamFacts" || path.basename(String(home)) === R_ID ? {}
    : { team: { id: path.resolve(String(home)) === path.resolve(F1_DIR) ? F1_ID : path.resolve(String(home)) === path.resolve(F2_DIR) ? F2_ID : R_ID, epoch: 1, roster: [] } });
  const ask = (id, team) => ({ ask: id, person: P_PIOTR, name: "Piotr Zielinski", address: "piotr.zielinski@example.com", vouched: false, provider: "microsoft", account: "personal",
    source: "unconfirmed", team, until: ASK_MADE + ASK_DAYS_SERVICE * DAY_MS });
  const routes = { "person/list": () => ({ ok: true, people: [], asks: [ask(ASK_FREE, null), ask(ASK_REL, R_ID)], invites: [] }), "invite": { ok: true, invite: H_MAREK, until: Date.now() + 30 * DAY_MS } };
  return shell1017({ thread, routes, root }, async (sh, sent) => {
    const r = {};
    fs.writeFileSync(sh.file("licence-service.json"), JSON.stringify({ by: "signin", provider: "microsoft", signinCode: CODE1 }));
    fs.writeFileSync(sh.file("teams.json"), JSON.stringify({ format: 1, kind: "etiuda-studio-teams", teams: Object.assign({
      [F1_ID]: { keys: {}, folder: path.resolve(F1_DIR) }, [F2_ID]: { keys: {}, folder: path.resolve(F2_DIR) } }, relayRow(R_ID)) }) + "\n");
    const n0 = sent.length;
    const said = await refusedText(() => sh.ask("studio:person-invite", F1_DIR, "new.member@example.com"));
    r.folderInvite = shellSaid("unreached").length > 20 && said.indexOf(shellSaid("unreached")) >= 0 && sent.slice(n0).every((x) => x.route !== "invite");
    const l1 = await sh.ask("studio:people-list", F1_DIR), l2 = await sh.ask("studio:people-list", F2_DIR), lr = await sh.ask("studio:people-list", R_DIR);
    r.relayFlag = l1.relay === false && l2.relay === false && lr.relay === true;
    /* A Join with no team is shown on no team. */
    r.once = l1.confirms.length === 0 && l2.confirms.length === 0;
    r.relayOwn = lr.confirms.length === 1 && lr.confirms[0].ask === ASK_REL && !l1.confirms.some((c) => c.ask === ASK_REL) && !l2.confirms.some((c) => c.ask === ASK_REL);
    await sh.ask("studio:person-invite", R_DIR, "new.member@example.com");
    const inv = sent.filter((x) => x.route === "invite");
    r.relayInvite = inv.length === 1 && inv[0].body.team === R_ID;
    /* A team with no catalog is the place by its id: the invitation and the list are for that team, no catalog read. */
    await sh.ask("studio:person-invite", R_ID, "second.member@example.com");
    const byId = sent.filter((x) => x.route === "invite");
    r.byTeamId = byId.length === 2 && byId[1].body.team === R_ID && byId[1].body.address === "second.member@example.com";
    const lid = await sh.ask("studio:people-list", R_ID);
    r.listByTeamId = lid.relay === true && lid.confirms.length === 1 && lid.confirms[0].ask === ASK_REL;
    return r;
  });
};
await leg("si112", async () => {
  const out = await run112(ROOT);
  const planted = process.env.ETIUDA_PLANTS === "off" ? { off: "skipped" } : {};
  if (!planted.off) for (const [name, from, to, part] of [
    ["nba-folder-invite", '  if (!relayId) throw R.refuse(licenceSaid("unreached")); /* plant:invite-folder */\n', "", "folderInvite"],
    ["nba-relay-row", "return K.relayTeams(await teamsAt()).some((t) => t.team === teamId) ? teamId : null;", "return teamId;", "relayFlag"],
    ["nba-people-place", "  const tp = await teamPlaceOf(home); /* a team with no catalog is named by its own id */\n  if (tp) return tp.team;\n", "", "byTeamId"],
    /* One seat: an ask carries no kind, so the filter reads none; the mutant puts the kind test back and no ask is shown. */
    ["confirm-shell-asks", "x.source === \"unconfirmed\" && !!relayId && x.team === relayId) /* plant:confirm-shell-asks */",
      "x.source === \"unconfirmed\" && x.kind === \"desk\" && !!relayId && x.team === relayId)", "relayOwn"],
  ]) {
    const t = plantedTree(name, [[path.join("shell", "main.js"), from, to]]);
    planted[name] = !t ? "anchor" : !(await run112(t))[part] ? "red" : "held";
  }
  out.plants = !!planted.off || Object.values(planted).every((v) => v === "red");
  out.planted = JSON.stringify(planted);
  check(Object.values(out).every(Boolean),
    "si112 (shell) a team with no relay row in the teams file is not invited by address, nothing is sent and the refusal is the general not-reached line;"
    + " the list says relay or not; a Join with no team shows on none; a relay team shows its own alone and is invited with"
    + " its relay id: " + Object.entries(out).map(([k, v]) => k + "=" + v).join(" "));
});

const run113 = async (root) => {
  const routes = {};
  return shell1017({ routes, root }, async (sh, sent) => {
    const r = {};
    /* Not signed in: each press refuses before anything is sent, in its own ending. */
    const inv = await refusedText(() => sh.ask("studio:person-invite", TEAM_DIR, "new.member@example.com"));
    const wd = await refusedText(() => sh.ask("studio:person-invite-withdraw", TEAM_DIR, H_MAREK));
    const cf = await refusedText(() => sh.ask("studio:person-confirm", TEAM_DIR, ASK_PIOTR));
    const dc = await refusedText(() => sh.ask("studio:person-decline", TEAM_DIR, ASK_PIOTR));
    const ad = await refusedText(() => sh.ask("studio:person-admit", TEAM_DIR, P_TOM, "list"));
    r.invite = inv.indexOf("so nobody was invited.") >= 0; r.withdraw = wd.indexOf("so the invitation still stands.") >= 0;
    r.confirm = cf.indexOf("so nobody was confirmed.") >= 0; r.decline = dc.indexOf("so the request still waits.") >= 0;
    r.admit = ad.indexOf("so nobody was admitted.") >= 0 && [inv, wd, cf, dc].every((t) => t.indexOf("nobody was admitted") < 0);
    /* A handle that is not one: the press's own ending too, before the service is asked. */
    const wb = await refusedText(() => sh.ask("studio:person-invite-withdraw", TEAM_DIR, "zz"));
    const cb = await refusedText(() => sh.ask("studio:person-confirm", TEAM_DIR, "zz"));
    const db = await refusedText(() => sh.ask("studio:person-decline", TEAM_DIR, "zz"));
    r.withdrawBad = wb.indexOf("so the invitation still stands.") >= 0; r.confirmBad = cb.indexOf("so nobody was confirmed.") >= 0;
    r.declineBad = db.indexOf("so the request still waits.") >= 0;
    /* Each refusal names its reason, for the list of what became of several: no team, nobody signed in, an account with no team leader's seat, no signing key. */
    const whys = async () => { const w = []; for (const [act, h] of [["person-invite-withdraw", H_MAREK], ["person-confirm", ASK_PIOTR], ["person-decline", ASK_PIOTR]]) { const a = await sh.ask("studio:" + act, TEAM_DIR, h); w.push(String(a && a.said && a.said.why)); } return w.join(); };
    const all = (w) => [w, w, w].join();
    r.whyNoTeam = (await whys()) === all("no-team"); /* signed in, the catalog on no team */
    fs.writeFileSync(sh.file("licence-service.json"), "{}");
    r.whyNoSignin = (await whys()) === all("no-signin");
    fs.writeFileSync(sh.file("licence-service.json"), JSON.stringify({ by: "admin", provider: "microsoft", signinPerson: "a".repeat(32) }));
    r.whyNotLead = (await whys()) === all("not-lead");
    r.nothingSent = sent.length === 0;
    return r;
  });
};
await leg("si113", async () => {
  const out = await run113(ROOT);
  const planted = process.env.ETIUDA_PLANTS === "off" ? { off: "skipped" } : {};
  if (!planted.off) for (const [name, from, to, part] of [
    ["nba-end-shared", '  const st = readServiceState(), none = "person-lead-" + act;', '  const st = readServiceState(), none = "person-lead";', "invite"],
    ["nba-end-withdraw", 'throw R.refuse(licenceSaid("person-lead-withdraw"));\n  const { open } = await teamActReady(R, project, "withdraw");', 'throw R.refuse(licenceSaid("person-lead"));\n  const { open } = await teamActReady(R, project, "withdraw");', "withdrawBad"],
    ["nba-end-confirm", 'throw R.refuse(licenceSaid("person-lead-confirm"));\n  const { open, relayId }', 'throw R.refuse(licenceSaid("person-lead"));\n  const { open, relayId }', "confirmBad"],
    ["nba-end-decline", 'throw R.refuse(licenceSaid("person-lead-decline"));\n  const { open } = await teamActReady(R, project, "decline");', 'throw R.refuse(licenceSaid("person-lead"));\n  const { open } = await teamActReady(R, project, "decline");', "declineBad"],
  ]) {
    const t = plantedTree(name, [[path.join("shell", "main.js"), from, to]]);
    planted[name] = !t ? "anchor" : !(await run113(t))[part] ? "red" : "held";
  }
  out.plants = !!planted.off || Object.values(planted).every((v) => v === "red");
  out.planted = JSON.stringify(planted);
  check(Object.values(out).every(Boolean),
    "si113 the refusals of Invite, Withdraw, Confirm and Decline each end in their own words (nobody invited, the invitation still stands, nobody confirmed, the request"
    + " still waits) and only Admit's ends in nobody admitted; nothing is sent: " + Object.entries(out).map(([k, v]) => k + "=" + v).join(" "));
});

/* ---- si134, the full licence at admission (the copywriter's ordinary line; no fixed thirty, the owner's ruling):
   the licence service's "full" at Admit and at Confirm and admit is said as every seat taken, the name left for the
   page, which puts the row's own person in it, by name or else by address; never as the service not reached ---- */
const FULL_LINE = "Every seat on the licence is taken, so {NAME} was not invited. The licence's owner can add seats or release one, from the Menu, under Settings, then Account.";
const run134 = async (root) => {
  const routes = { "person/admit": { ok: false, reason: "full" }, "person/list": { ok: true, people: [], asks: [], invites: [] },
    "ask/refuse": { ok: false, reason: "fault" }, "invite/withdraw": { ok: false, reason: "managed" } };
  const thread = (verb) => Promise.resolve(verb === "teamFacts" ? { team: { id: TEAM_ID, epoch: 1, roster: [] } } : {});
  return shell1017({ routes, thread, root }, async (sh) => {
    const r = {};
    fs.writeFileSync(sh.file("licence-service.json"), JSON.stringify({ by: "signin", provider: "microsoft", signinCode: CODE1 }));
    const said = (x) => (x && x.said) || {};
    const ad = await sh.ask("studio:person-admit", TEAM_DIR, PERSON_ADA, "list");
    const cf = await sh.ask("studio:person-confirm", TEAM_DIR, ASK_PIOTR);
    r.admit = !!ad && !!ad.error && said(ad).frame === FULL_LINE && said(ad).why === "seat-full";
    r.confirm = !!cf && !!cf.error && said(cf).frame === FULL_LINE && said(cf).why === "seat-full";
    /* A refusal carries its reason, so an act on several goes on past it; a service out of order is no answer, and ends it. */
    const dc = await sh.ask("studio:person-decline", TEAM_DIR, ASK_PIOTR), wd = await sh.ask("studio:person-invite-withdraw", TEAM_DIR, H_MAREK);
    r.why = said(dc).why === "unreached" && said(wd).why === "managed";
    r.notUnreached = [ad, cf].every((x) => JSON.stringify(x).indexOf("could not be reached") < 0);
    return r;
  });
};
await leg("si134", async () => {
  const out = await run134(ROOT);
  /* The page: Confirm and admit refused full names the person the row shows; Polish says its twin. */
  const fullAnswer = () => Promise.resolve({ error: "full", said: { frame: FULL_LINE, vars: { NAME: "" }, why: "seat-full" } });
  const peopleAnswer = { error: null, people: [{ person: P_OLA, name: "Ola Nowicka", address: "ola@example.com", signedIn: "2026-11-14" }], invites: [],
    confirms: [{ ask: ASK_PIOTR, person: P_PIOTR, name: "Piotr Zielinski", address: "piotr.zielinski@example.com", provider: "microsoft", account: "personal", at: JUST }], relay: true };
  const pageRun = async (source) => { const o = {}; for (const lang of ["en", "pl"]) {
    const p = await teamOn(Object.assign({}, SIGNED, { signinCode: CODE3 }), { lang, source, api: { peopleList: () => Promise.resolve(JSON.parse(JSON.stringify(peopleAnswer))),
      personConfirm: fullAnswer, personAdmit: fullAnswer } });
    await p.press("person-confirm", { "data-v": ASK_PIOTR });
    await p.press("person-admit", { "data-v": P_OLA });
    const t = plainText(p.main());
    o[lang] = lang === "en"
      ? t.indexOf("Every seat on the licence is taken, so Piotr Zielinski was not invited.") >= 0 && t.indexOf("Every seat on the licence is taken, so Ola Nowicka was not invited.") >= 0
      : t.indexOf("nie zaproszono tej osoby (Piotr Zielinski)") >= 0 && t.indexOf("nie zaproszono tej osoby (Ola Nowicka)") >= 0;
  } return o; };
  Object.assign(out, await pageRun(undefined));
  const planted = process.env.ETIUDA_PLANTS === "off" ? { off: "skipped" } : {};
  if (!planted.off) for (const [name, rel, from, to, part] of [
    ["full-admit", path.join("shell", "main.js"), '  if (a && a.ok !== true && a.reason === "full") throw fullSaid(R); /* plant:full-admit */\n', "", "admit"],
    ["full-confirm", path.join("shell", "main.js"), '  if (a && a.ok !== true && a.reason === "full") throw fullSaid(R); /* plant:full-confirm */\n', "", "confirm"],
  ]) {
    const tr = plantedTree(name, [[rel, from, to]]);
    planted[name] = !tr ? "anchor" : !(await run134(tr))[part] ? "red" : "held";
  }
  /* The page's two, on its source: the row's refusal said without the name. */
  if (!planted.off) {
    for (const [name, from, to] of [["full-named-row", "{ [key]: fullNamed(errOf(r), personShown(key)) }); paint(); return; } /* plant:full-named-row */", "{ [key]: errOf(r) }); paint(); return; }"],
      ["full-named-list", "{ said: fullNamed(errOf(r), personShown(key)) } }); /* plant:full-named-list */", "{ said: errOf(r) } });"]]) {
      const pl = pagePlanted(from, to);
      planted[name] = !pl ? "anchor" : !(await pageRun(pl)).en ? "red" : "held";
    }
  }
  out.plants = !!planted.off || Object.values(planted).every((v) => v === "red");
  out.planted = JSON.stringify(planted);
  check(Object.values(out).every(Boolean),
    "si134 the licence service's full at Admit and at Confirm and admit is said as every seat on the licence taken, never as the service not reached,"
    + " and the page names the row's person in it, English and Polish: " + Object.entries(out).map(([k, v]) => k + "=" + v).join(" "));
});

/* ---- si146, the owner's confirm onto a team no active team leader holds: the licence service's "team-unled" at Confirm and admit is said in
   its own sentence, which names what the owner may do instead; never as the service not reached, nor as Confirm's not-signed-in ending ---- */
const UNLED_LINE = "This team has no active team leader, so nobody was confirmed. The request still waits: confirm it from a team that has one, or decline it.";
const run146 = async (root) => {
  const routes = { "person/admit": { ok: false, reason: "team-unled" }, "person/list": { ok: true, people: [], asks: [], invites: [] } };
  const thread = (verb) => Promise.resolve(verb === "teamFacts" ? { team: { id: TEAM_ID, epoch: 1, roster: [] } } : {});
  return shell1017({ routes, thread, root }, async (sh, sent) => {
    fs.writeFileSync(sh.file("licence-service.json"), JSON.stringify({ by: "signin", provider: "microsoft", signinCode: CODE1 }));
    const cf = await sh.ask("studio:person-confirm", TEAM_DIR, ASK_PIOTR), said = (cf && cf.said) || {};
    /* A key file that does not open: the reason says this computer cannot sign, and nothing more is sent. */
    const asks = sent.length;
    fs.writeFileSync(sh.file("signing-key.json"), "{}");
    const ns = await sh.ask("studio:person-confirm", TEAM_DIR, ASK_PIOTR);
    return { noSigning: !!ns && !!ns.said && ns.said.why === "no-signing" && sent.length === asks, asked: sent.some((x) => x.route === "person/admit" || String(x.url || "").indexOf("person/admit") >= 0), sentence: !!cf && !!cf.error && said.frame === UNLED_LINE,
      notUnreached: JSON.stringify(cf).indexOf("could not be reached") < 0 && JSON.stringify(cf).indexOf("needs this Studio signed in") < 0 };
  });
};
await leg("si146", async () => {
  const out = await run146(ROOT);
  const lang = fs.readFileSync(path.join(ROOT, "ui", "lang.js"), "utf8");
  out.polish = lang.indexOf(JSON.stringify(UNLED_LINE) + ":") >= 0;
  const planted = process.env.ETIUDA_PLANTS === "off" ? { off: "skipped" } : {};
  if (!planted.off) {
    const tr = plantedTree("unled-said", [[path.join("shell", "main.js"), '  "team-unled": "' + UNLED_LINE + '",\n', ""]]);
    planted["unled-said"] = !tr ? "anchor" : !(await run146(tr)).sentence ? "red" : "held";
  }
  out.plants = !!planted.off || Object.values(planted).every((v) => v === "red");
  out.planted = JSON.stringify(planted);
  check(Object.values(out).every(Boolean),
    "si146 the licence service's team-unled at Confirm and admit is said in its own sentence, what the owner may do instead included, with its Polish"
    + " twin; never as the service not reached; a computer that cannot sign answers with that reason: " + Object.entries(out).map(([k, v]) => k + "=" + v).join(" "));
});

const run114 = async (root) => {
  const routes = {
    "seat/list": () => ({ ok: true, seats: [{ code: CODE1, person: P_OWN, seen: "2026-11-03", proved: "2026-11-03", you: true, named: true, team: 4 },
      { code: CODE2, person: P_JAN, name: "Jan Kowalski", address: "jan.kowalski@example.com", seen: "2026-11-09", proved: "2026-11-09", you: false, named: true, team: 6 }],
      counts: { lead: { held: 2, of: 4 }, desk: { held: 10, of: 20 } }, unnamed: [], orgDesks: false, namings: [] }),
    "person/list": { ok: true, people: [{ code: ADA, person: PERSON_ADA, signedIn: "2026-11-11" }], asks: [], invites: [] },
    "person/admit": { ok: true, admitted: PERSON_ADA, person: PERSON_ADA }, "seat/free": { ok: true, freed: "lead", seats: { lead: { held: 1, of: 4 } } },
  };
  const thread = (verb) => Promise.resolve(verb === "teamFacts" ? { team: { id: TEAM_ID, epoch: 1, roster: [] } } : {});
  return shell1017({ routes, thread, root }, async (sh, sent) => {
    const r = {};
    const owner = { by: "signin", provider: "microsoft", signinCode: CODE1, signinOwner: true, orgDesks: false };
    fs.writeFileSync(sh.file("licence-service.json"), JSON.stringify(owner));
    await sh.ask("studio:licence-seats");
    await sh.ask("studio:people-list", TEAM_DIR);
    await sh.ask("studio:licence-signout");
    /* Another account signs in on the same Studio, with no restart, and presses on a screen still painted with the earlier account's pseudonyms. */
    fs.writeFileSync(sh.file("licence-service.json"), JSON.stringify(owner));
    const n0 = sent.length;
    await refusedText(() => sh.ask("studio:licence-people-act", "release", [P_JAN], "a1".repeat(16)));
    await refusedText(() => sh.ask("studio:person-admit", TEAM_DIR, PERSON_ADA, "list"));
    const after = sent.slice(n0);
    /* MOVED (board 1017, Studio sends no person's code): the shell keeps no code at all, so whatever a press sends after the new sign-in carries none, the pseudonym judged by the
       service against the new account's own licence. Was: no seat/free with the earlier seat's code and no person/admit with the earlier code,
       since the maps of codes were cleared. */
    r.leadCodes = !after.some((x) => x.route === "seat/free" && JSON.stringify(x.body).includes(CODE2));
    r.codeOfPerson = !after.some((x) => x.route === "person/admit" && ("code" in x.body || JSON.stringify(x.body).includes(ADA)));
    r.sawBefore = sent.slice(0, sent.length - after.length).some((x) => x.route === "person/list");
    return r;
  });
};
await leg("si114", async () => {
  const out = await run114(ROOT);
  const planted = process.env.ETIUDA_PLANTS === "off" ? { off: "skipped" } : {};
  /* RETIRED (board 1017, Studio sends no person's code): the shell holds no code map now; the plants that send a code in a pseudonym's place are
     si108's people-act-shape and si109's nba-shell-admit. Was: two plants taking the clearing of the code maps out of the sign-out
     (nba-signout-leadcodes, nba-signout-codeofperson, on the line marked signout-maps). */
  if (!planted.off) for (const [name, from, to, part] of [
  ]) {
    const t = plantedTree(name, [[path.join("shell", "main.js"), from, to]]);
    planted[name] = !t ? "anchor" : !(await run114(t))[part] ? "red" : "held";
  }
  out.plants = !!planted.off || Object.values(planted).every((v) => v === "red");
  out.planted = JSON.stringify(planted);
  check(Object.values(out).every(Boolean),
    "si114 a sign-out clears the pseudonym maps: after another account signs in on the same Studio, a press on an earlier account's pseudonym sends no seat/free and no"
    + " person/admit with the earlier code (MOVED, Studio sends no person's code: no map is kept, and nothing sent carries a code): " + Object.entries(out).map(([k, v]) => k + "=" + v).join(" "));
});

/* si115 retired with one seat: a refused Withdraw of a naming and Confirm of a candidate (lead/withdraw, lead/confirm) are gone from the client
   and the service, so there is no refusal of theirs to say. */
/* ---- si116 and si117, board 1017's B: the list's team and seat, kept by the client and by the shell for the watch's door -------- */
const JD_OTHER = "t-0f0f0f0f0f0f0f0f";
const run116 = async (CL) => {
  const ask = async () => ({ status: 200, bytes: Buffer.from(JSON.stringify({ ok: true, people: [
    { code: ADA, person: PERSON_ADA, signedIn: "2026-11-21", team: TEAM_ID, seated: true },
    { code: KIT, person: PERSON_KIT, signedIn: "2026-11-20", team: TEAM_ID, seated: "yes" },
    { code: DORA, person: "b2".repeat(32), signedIn: "2026-11-19", team: "not a team", seated: true },
    { code: CODE3, person: "d4".repeat(32), signedIn: "2026-11-18", team: null }] })) });
  const got = await CL.listPeople(ask, open, NOW);
  const by = (p) => (got.people || []).find((x) => x.person === p) || {};
  return { kept: by(PERSON_ADA).team === TEAM_ID && by(PERSON_ADA).seated === true,
    notTrue: by(PERSON_KIT).team === TEAM_ID && by(PERSON_KIT).seated === false,
    bad: !("team" in by("b2".repeat(32))) && !("seated" in by("b2".repeat(32))) && !("team" in by("d4".repeat(32))) && !("seated" in by("d4".repeat(32))) };
};
await leg("si116", async () => {
  const out = await run116(C);
  const planted = process.env.ETIUDA_PLANTS === "off" ? { off: "skipped" } : {};
  if (!planted.off) {
    const t = plantedTree("jd-client-team", [[path.join("src", "licence-client.mjs"),
      'TEAM_RE.test(String(x.team)) ? { team: x.team, seated: x.seated === true } : {} /* plant:jd-client-team */', "{}"]]);
    planted["jd-client-team"] = !t ? "anchor" : !(await run116(await import(pathToFileURL(path.join(t, "src", "licence-client.mjs")).href + "?jd"))).kept ? "red" : "held";
  }
  out.plants = !!planted.off || Object.values(planted).every((v) => v === "red");
  out.planted = JSON.stringify(planted);
  check(Object.values(out).every(Boolean),
    "si116 listPeople keeps each row's team where it is a team id, and beside it seated, true only where the service says true; a malformed or null team"
    + " is kept as neither: " + Object.entries(out).map(([k, v]) => k + "=" + v).join(" "));
});
const run117 = async (root) => {
  const thread = (verb) => Promise.resolve(verb === "teamFacts" ? { team: { id: TEAM_ID, epoch: 1, roster: [] } } : {});
  const P_JO = "e5".repeat(32), P_FEN = "f6".repeat(32), P_OLI = "a7".repeat(32), P_REM = "b8".repeat(32), P_BACK = "c9".repeat(32), P_GONE = "d0".repeat(32);
  const P_LATE = "1e".repeat(32);
  const REMOVED = Date.now() - 60000, ACKED = Date.now() - 30000;
  const routes = { "person/list": () => ({ ok: true, people: [
    { code: ADA, person: P_JO, signedIn: "2026-11-21", added: true, team: TEAM_ID, seated: true },
    { code: CODE2, person: P_REM, signedIn: "2026-11-21", added: true, team: TEAM_ID, seated: true },
    { code: CODE4, person: P_BACK, signedIn: "2026-11-21", added: true, team: TEAM_ID, seated: true },
    { code: CODE3, person: P_LATE, signedIn: "2026-11-21", added: true, team: TEAM_ID, seated: true },
    { code: KIT, person: P_FEN, signedIn: "2026-11-20", added: true, team: TEAM_ID, seated: false },
    { code: DORA, person: P_OLI, signedIn: "2026-11-19", added: true, team: JD_OTHER, seated: true }], asks: [], invites: [] }) };
  return shell1017({ thread, routes, root }, async (sh) => {
    fs.writeFileSync(sh.file("licence-service.json"), JSON.stringify({ by: "signin", provider: "microsoft", signinCode: CODE1 }));
    fs.writeFileSync(sh.file("teams.json"), JSON.stringify({ format: 1, kind: "etiuda-studio-teams", teams: relayRow(TEAM_ID) }) + "\n");
    fs.writeFileSync(sh.file("team-people.json"), JSON.stringify({ [TEAM_ID]: { [P_FEN]: { via: "join", at: 1 }, [P_GONE]: { via: "join", at: 1 },
      [P_REM]: { via: "join", at: 1, removed: REMOVED, unplace: true }, [P_BACK]: { via: "join", at: 1, removed: REMOVED, ackAt: ACKED },
      [P_LATE]: { via: "join", at: 1, removed: REMOVED, ackAt: Date.now() + 60000 } } }));
    await sh.ask("studio:people-list", TEAM_DIR);
    let kept = {};
    try { kept = JSON.parse(fs.readFileSync(sh.file("team-people.json"), "utf8")); } catch { kept = {}; }
    const mine = kept[TEAM_ID] || {};
    return { kept: !!mine[P_JO] && mine[P_JO].via === "join" && !mine[P_FEN] && !mine[P_OLI] && !kept[JD_OTHER],
      absent: !mine[P_GONE],
      removed: !!mine[P_REM] && mine[P_REM].removed === REMOVED && !!mine[P_LATE] && mine[P_LATE].removed === REMOVED
        && !!mine[P_BACK] && !("removed" in mine[P_BACK]) && mine[P_BACK].via === "join" };
  });
};
await leg("si117", async () => {
  const out = await run117(ROOT);
  const planted = process.env.ETIUDA_PLANTS === "off" ? { off: "skipped" } : {};
  if (!planted.off) {
    const t = plantedTree("jd-shell-screen", [[path.join("shell", "main.js"), "  if (await relayIdOf(teamId)) await joinedKept(teamId, a.people, listAt);", "  void joinedKept;"]]);
    planted["jd-shell-screen"] = !t ? "anchor" : !(await run117(t)).kept ? "red" : "held";
    const t2 = plantedTree("jd-shell-pass", [[path.join("shell", "main.js"), "  const next = (await deskSeatLib()).joinedPeople(readTeamPeople(), teamId, people, at); /* plant:jd-shell-pass */", "  const next = null;"]]);
    planted["jd-shell-pass"] = !t2 ? "anchor" : !(await run117(t2)).kept ? "red" : "held";
  }
  out.plants = !!planted.off || Object.values(planted).every((v) => v === "red");
  out.planted = JSON.stringify(planted);
  check(Object.values(out).every(Boolean),
    "si117 the shell's people screen on a relay team keeps in team-people.json each person the list shows added, seated and on this team, as a Join; a kept"
    + " Join now listed seated false, or missing from the list, goes; one on the lead's other team is kept on neither; a person the lead removed stays"
    + " removed while the service has not answered the removal, or answered it after the list was asked, and is taken back by a list asked after the"
    + " service's answer: " + Object.entries(out).map(([k, v]) => k + "=" + v).join(" "));
});

/* ---- si118 to si120, the test architect's read of ec990251: a large lead, and a Remove that holds on the lead's other computer ---- */
const run118 = async (CL) => {
  const code = (i) => Array.from(crypto.createHash("sha256").update("si118\n" + i).digest(), (b) => "0123456789ABCDEFGHJKMNPQRSTVWXYZ"[b & 31]).slice(0, 16).join("");
  const person = (i) => crypto.createHash("sha256").update("si118-person\n" + i).digest("hex");
  const rows = [];
  for (let i = 0; i < 600; i++) rows.push({ code: code(i), person: person(i), signedIn: "2026-11-20", added: true, team: TEAM_ID, seated: true });
  for (let i = 600; i < 650; i++) rows.push({ code: code(i), person: person(i), signedIn: "2026-11-19", added: false, team: null });
  const ask = async () => ({ status: 200, bytes: Buffer.from(JSON.stringify({ ok: true, people: rows })) });
  const got = await CL.listPeople(ask, open, NOW);
  const onTeam = (got.people || []).filter((p) => p.team === TEAM_ID && p.seated === true).length;
  return { all600: onTeam === 600, noTeamCapped: (got.people || []).length === 600 };
};
await leg("si118", async () => {
  const out = await run118(C);
  const planted = process.env.ETIUDA_PLANTS === "off" ? { off: "skipped" } : {};
  if (!planted.off) {
    const t = plantedTree("jd-client-past-500", [[path.join("src", "licence-client.mjs"),
      "const valid = valid0.slice(0, 500).concat(valid0.slice(500).filter((x) => TEAM_RE.test(String(x.team)))); /* plant:jd-client-past-500 */", "const valid = valid0.slice(0, 500);"]]);
    planted["jd-client-past-500"] = !t ? "anchor" : !(await run118(await import(pathToFileURL(path.join(t, "src", "licence-client.mjs")).href + "?si118"))).all600 ? "red" : "held";
  }
  out.plants = !!planted.off || Object.values(planted).every((v) => v === "red");
  out.planted = JSON.stringify(planted);
  check(Object.values(out).every(Boolean),
    "si118 a large lead: of 600 members on a team and 50 rows naming none, listPeople keeps all 600 members, past the first 500, and caps the rest at 500"
    + " in all: " + Object.entries(out).map(([k, v]) => k + "=" + v).join(" "));
});
await leg("si119", async () => {
  const sent = [];
  const ask = async (route, bytes) => { sent.push({ route, body: JSON.parse(Buffer.from(bytes).toString("utf8")) }); return { status: 200, bytes: Buffer.from('{"ok":true}') }; };
  const pub = crypto.createPublicKey({ key: Buffer.concat([Buffer.from("302a300506032b6570032100", "hex"), Buffer.from(open.public, "hex")]), format: "der", type: "spki" });
  const verify = (bytes, sig) => crypto.verify(null, Buffer.from(bytes), pub, Buffer.from(String(sig), "hex"));
  const plain = await C.withdrawPerson(ask, open, PERSON_KIT, NOW);
  const off = await C.withdrawPerson(ask, open, PERSON_KIT, NOW + 1, TEAM_ID);
  const n = sent.length;
  const bad = await C.withdrawPerson(ask, open, PERSON_KIT, NOW + 2, "not a team");
  const late = [await C.withdrawPerson(ask, open, PERSON_KIT, NOW + 3, TEAM_ID, NOW - 9.5), await C.withdrawPerson(ask, open, PERSON_KIT, NOW + 4, undefined, NOW - 9)], l = sent.slice(n).map((x) => x.body);
  const a = sent[0] ? sent[0].body : {}, b = sent[1] ? sent[1].body : {};
  const parts = {
    plain: plain.ok === true && JSON.stringify(Object.keys(a).sort()) === '["lead","person","sig","t"]' && verify(Q.personWithdrawBytes({ person: PERSON_KIT, lead: open.public, t: NOW }), a.sig),
    team: off.ok === true && JSON.stringify(Object.keys(b).sort()) === '["lead","person","sig","t","team"]' && b.team === TEAM_ID
      && verify(Q.personWithdrawBytes({ person: PERSON_KIT, team: TEAM_ID, lead: open.public, t: NOW + 1 }), b.sig)
      && !verify(Q.personWithdrawBytes({ person: PERSON_KIT, lead: open.public, t: NOW + 1 }), b.sig),
    badSendsNothing: bad.ok === false && sent.length === n + 2,
    when: late.every((r) => r.ok === true) && l[0].removed === NOW - 10 && l[1].removed === NOW - 9 && !("team" in l[1])
      && verify(Q.personWithdrawBytes({ person: PERSON_KIT, team: TEAM_ID, lead: open.public, t: NOW + 3, removed: NOW - 10 }), l[0].sig)
      && verify(Q.personWithdrawBytes({ person: PERSON_KIT, lead: open.public, t: NOW + 4, removed: NOW - 9 }), l[1].sig)
      && !verify(Q.personWithdrawBytes({ person: PERSON_KIT, lead: open.public, t: NOW + 4 }), l[1].sig),
  };
  check(Object.values(parts).every(Boolean),
    "si119 withdrawPerson with a relay team's id posts person/withdraw {person, team, lead, t, sig}, the team signed in its own line; without one, the"
    + " body and bytes as before; with when they were taken off, that signed in a line of its own; another team value sends nothing: " + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" "));
});
const run120 = async (root) => {
  const DESK_KIT = "k-c3c3c3c3c3c3c3c3", KIT_TWO = "k-c4c4c4c4c4c4c4c4", OTHER = "t-5a5a5a5a5a5a5a5a", keyOf = (id) => id.slice(2).repeat(4);
  let on = [DESK_KIT, KIT_TWO], epoch = 1;
  const thread = (verb, ...a) => {
    if (verb === "teamFacts") return Promise.resolve({ team: { id: TEAM_ID, epoch, roster: on.map((id) => ({ id, key: keyOf(id) })) } });
    if (verb !== "removeMember") return Promise.resolve({});
    on = on.filter((id) => id !== a[3]);
    epoch += 1;
    return Promise.resolve({ removed: a[3], removedDesk: { id: a[3], key: keyOf(a[3]) }, removedFiles: {}, removedAt: Date.now(), team: { id: TEAM_ID, epoch, roster: on.map((id) => ({ id })) } });
  };
  /* No relay is reached here: the catch-up counts as run, so the Remove goes ahead in step (a removal waits otherwise, the chief of staff's
     ruling). */
  const sh = await shellOn({ thread, root, env: { STUDIO_TEST_RELAY_CAUGHT_UP: "1" } });
  const was = answer, sent = [];
  answer = async (url, init) => {
    const route = String(url).replace(/^.*\/v1\//, "");
    sent.push({ route, body: init && init.body ? JSON.parse(Buffer.from(init.body).toString("utf8")) : null });
    return route === "person/withdraw" ? { status: 200, body: '{"ok":true}' } : { status: 404, body: "{}" };
  };
  const settle = async () => { for (let i = 0; i < 200; i++) {
    const w = sh.mod.withdrawNow ? sh.mod.withdrawNow() : null;
    if (w) await w; else { await new Promise((r) => setTimeout(r, 10)); if (!(sh.mod.withdrawNow && sh.mod.withdrawNow())) return; } } };
  let before = 0, after = null, body = null, teamSends = 0, record = {};
  try {
    await sh.mod.makeKey();
    fs.writeFileSync(sh.file("licence-service.json"), JSON.stringify({ by: "signin", provider: "microsoft", signinCode: CODE1 }));
    fs.writeFileSync(sh.file("teams.json"), JSON.stringify({ format: 1, kind: "etiuda-studio-teams", teams: Object.assign(relayRow(TEAM_ID), relayRow(OTHER, {})) }) + "\n");
    fs.writeFileSync(sh.file("team-people.json"), JSON.stringify({ [TEAM_ID]: { [PERSON_KIT]: { via: "join", at: 1 } }, [OTHER]: { [PERSON_KIT]: { code: KIT, at: 1 } } }));
    fs.writeFileSync(sh.file("desk-seats.json"), JSON.stringify({ [TEAM_ID]: { desks: {
      [DESK_KIT]: { state: "seated", seat: PERSON_KIT, code: KIT, until: NOW + 86400000, last: PERSON_KIT },
      [KIT_TWO]: { state: "seated", seat: PERSON_KIT, code: KIT, until: NOW + 86400000, last: PERSON_KIT } } } }));
    before = Date.now();
    await sh.ask("studio:member-remove", TEAM_DIR, TEAM_ID, DESK_KIT, true);
    await settle();
    try { await sh.mod.watchOnce(); } catch { /* the look's withdrawal is what is read */ }
    await settle();
    after = (JSON.parse(fs.readFileSync(sh.file("team-people.json"), "utf8"))[TEAM_ID] || {})[PERSON_KIT] || null;
    record = JSON.parse(fs.readFileSync(sh.file("teams.json"), "utf8")).teams[TEAM_ID].removed || {};
    const w = sent.filter((x) => x.route === "person/withdraw");
    teamSends = w.filter((x) => x.body && x.body.team === TEAM_ID).length;
    body = w.length ? w[w.length - 1].body : null;
  } finally { answer = was; sh.done(); }
  let signed = false;
  if (body) {
    const pub = crypto.createPublicKey({ key: Buffer.concat([Buffer.from("302a300506032b6570032100", "hex"), Buffer.from(String(body.lead), "hex")]), format: "der", type: "spki" });
    signed = crypto.verify(null, Buffer.from(Q.personWithdrawBytes({ person: body.person, team: body.team, lead: body.lead, t: body.t, removed: body.removed })), pub, Buffer.from(String(body.sig), "hex"));
  }
  /* MOVED twice. The read of ff35a9e5, finding 2: the unplace also went once before the relay removal, so the pass after it was the second
     (teamSends >= 2). The read of the relay door, D: it goes only once the removal has landed, and the pass that sends it is started at once and
     waited on, so that pass is the one send (teamSends >= 1). */
  return { sent: !!body && body.person === PERSON_KIT && body.team === TEAM_ID && signed && teamSends >= 1 && Number.isFinite(body.removed),
    /* Remove takes every computer of theirs, one after another: the record names them with the last, once none of theirs stays on the team. */
    record: !!record[DESK_KIT] && !record[DESK_KIT].person && !!record[KIT_TWO] && record[KIT_TWO].person === PERSON_KIT,
    acked: !!after && Number.isFinite(after.removed) && after.unplace === undefined && after.withdraw === undefined && Number.isFinite(after.ackAt) && after.ackAt >= before };
};
await leg("si120", async () => {
  const out = await run120(ROOT);
  const planted = process.env.ETIUDA_PLANTS === "off" ? { off: "skipped" } : {};
  if (!planted.off) for (const [name, from, to, part] of [
    ["jd-shell-unplace", "  const unplace = !!(await relayIdOf(teamId)); /* plant:jd-shell-unplace */", "  const unplace = false;", "sent"],
    ["jd-shell-unplace-send", "      const a = await C.withdrawPerson(wire.licenceRequest, open, p, Date.now(), id, offWhen([due])); /* plant:jd-shell-unplace-send */", "      const a = await C.withdrawPerson(wire.licenceRequest, open, p, Date.now());", "sent"],
  ]) {
    const t = plantedTree(name, [[path.join("shell", "main.js"), from, to]]);
    planted[name] = !t ? "anchor" : !(await run120(t))[part] ? "red" : "held";
  }
  out.plants = !!planted.off || Object.values(planted).every((v) => v === "red");
  out.planted = JSON.stringify(planted);
  check(Object.values(out).every(Boolean),
    "si120 Remove of a person still in another of the lead's teams, on a relay team, asks the service to take them off that team alone (person/withdraw"
    + " with the team and when, signed), and the answer marks when (ackAt), nothing left owed; the removal record names them with the last of their computers: " + Object.entries(out).map(([k, v]) => k + "=" + v).join(" "));
});

/* ---- si121, the condition 2 on person/withdraw's team: Remove's words say, before the press, which it will be ---- */
const run121 = async (app, root) => {
  const UNPLACE = "Kit is taken off this team only, wherever you lead it from; their place in their other team stays. They come back to this team only by joining it again or by your admitting them.";
  const drawn = async (removal) => {
    const s = await studio(SIGNED, { source: app, api: { licenceSeats: () => Promise.resolve({ error: null, seats: [], counts: null }) } });
    Object.assign(s.P.S, { open: { dir: TEAM_DIR }, cover: "team", teamWant: "remove", memberGoing: DESK_KIT1, memberName: "",
      desks: { team: { id: TEAM_ID, epoch: 1, sealed: true, roster: [{ id: DESK_KIT1, name: "Kit" }] }, seats: { signedIn: true, desks: {}, removal: { [DESK_KIT1]: removal } } } });
    const f = s.get("teamCoverHtml");
    return f ? plainText(f()) : "";
  };
  const relayKept = await drawn({ computers: 1, scope: "kept", unplace: true });
  const folderKept = await drawn({ computers: 1, scope: "kept" });
  const licence = await drawn({ computers: 1, scope: "licence" });
  /* And the shell says which, as forgetAdmitted will do it: on a relay team, a person still in another team is taken off this one (unplace). */
  const OTHER = "t-5a5a5a5a5a5a5a5a";
  const sh = await shellOn({ root });
  let relayShown = null, folderShown = null;
  try {
    fs.writeFileSync(sh.file("licence-service.json"), JSON.stringify({ by: "signin", provider: "microsoft", signinCode: CODE1 }));
    fs.writeFileSync(sh.file("team-people.json"), JSON.stringify({ [TEAM_ID]: { [PERSON_KIT]: { code: KIT, at: 1 } }, [OTHER]: { [PERSON_KIT]: { code: KIT, at: 1 } } }));
    fs.writeFileSync(sh.file("desk-seats.json"), JSON.stringify({ [TEAM_ID]: { desks: { [DESK_KIT1]: { state: "seated", seat: PERSON_KIT, code: KIT, until: NOW + 86400000, last: PERSON_KIT } } } }));
    fs.writeFileSync(sh.file("teams.json"), JSON.stringify({ format: 1, kind: "etiuda-studio-teams", teams: Object.assign(relayRow(TEAM_ID), relayRow(OTHER)) }) + "\n");
    relayShown = sh.mod.removalShownNow ? await sh.mod.removalShownNow(TEAM_ID, [{ id: DESK_KIT1 }]) : null;
    fs.writeFileSync(sh.file("teams.json"), JSON.stringify({ format: 1, kind: "etiuda-studio-teams", teams: relayRow(OTHER) }) + "\n");
    folderShown = sh.mod.removalShownNow ? await sh.mod.removalShownNow(TEAM_ID, [{ id: DESK_KIT1 }]) : null;
  } finally { sh.done(); }
  return {
    relayKeptSays: relayKept.indexOf(UNPLACE) >= 0 && relayKept.indexOf("withdrawn") < 0,
    folderKeptNot: folderKept.indexOf("taken off this team only") < 0,
    licenceNot: licence.indexOf("taken off this team only") < 0 && licence.indexOf("withdrawn") < 0, /* MOVED (F): the ordinary removal says nothing of the admission; was: says withdrawn */
    polish: (() => { const L = fs.readFileSync(path.join(ROOT, "ui", "lang.js"), "utf8"); const k = '{NAME} is taken off this team only, wherever you lead it from; their place in their other team stays. They come back to this team only by joining it again or by your admitting them.'; const at = L.indexOf(JSON.stringify(k));
      return at >= 0 && /^\s*:\s*"[^"]+"/.test(L.slice(at + JSON.stringify(k).length)); })(),
    shellRelay: !!relayShown && !!relayShown[DESK_KIT1] && relayShown[DESK_KIT1].scope === "kept" && relayShown[DESK_KIT1].unplace === true,
    shellFolder: !!folderShown && !!folderShown[DESK_KIT1] && !folderShown[DESK_KIT1].unplace,
  };
};
await leg("si121", async () => {
  const parts = await run121(APP, ROOT);
  const planted = process.env.ETIUDA_PLANTS === "off" ? { off: "skipped" } : {};
  if (!planted.off) {
    const UI_FROM = "    const unplace = rm.scope === \"kept\" && rm.unplace === true /* plant:jd-ui-unplace */";
    const uiPlanted = pagePlanted(UI_FROM, "    const unplace = false");
    planted["jd-ui-unplace"] = !uiPlanted ? "anchor"
      : !(await run121(uiPlanted, ROOT)).relayKeptSays ? "red" : "held";
    const t = plantedTree("jd-shell-says-unplace", [[path.join("shell", "main.js"), "scope === \"kept\" && relay ? { unplace: true } : {}); /* plant:jd-shell-says-unplace */", "{});"]]);
    planted["jd-shell-says-unplace"] = !t ? "anchor" : !(await run121(APP, t)).shellRelay ? "red" : "held";
  }
  parts.plants = !!planted.off || Object.values(planted).every((v) => v === "red");
  parts.planted = JSON.stringify(planted);
  check(Object.values(parts).every(Boolean),
    "si121 before the lead presses Remove, the words say which it will be: on a relay team, a person still in another team is taken off this team only"
    + " (the shell says unplace as forgetAdmitted will do it), in English and Polish; a team with no relay row says nothing of it, and the ordinary removal says"
    + " nothing of the admission: " + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" "));
});

/* ---- si122 to si124, the test architect's read of ff35a9e5: findings 3, 2 and 5 ---------------------------------------------------------- */
/* A Remove on relay team TEAM_ID of Kit's desk, the service and the thread stood in; `people` is team-people.json; the withdrawals sent, in order,
   each with how many removals the thread had been asked for when it went, and Kit's entry after the pass. */
const removeKit = async (root, people, o = {}) => {
  const DESK = "k-c3c3c3c3c3c3c3c3", OTHER = "t-5a5a5a5a5a5a5a5a";
  let removals = 0;
  /* `o.refuses`: the thread refuses the removal as it does for a desk not on the roster or a team file it cannot write (a throw that did not
     land); `o.hangs`: the service never answers a withdrawal; `o.took` and `o.answer` come back filled with how long Remove took and what it said. */
  const thread = (verb) => { if (verb === "removeMember") removals++;
    if (verb === "removeMember" && o.refuses) return Promise.reject(new Error("This member is not on the team's list, so nothing changed."));
    return Promise.resolve(verb === "teamFacts" ? { team: { id: TEAM_ID, epoch: 1, roster: [Object.assign({ id: DESK }, o.name ? { name: o.name } : {})] } } : verb === "removeMember" ? { removed: true, team: { id: TEAM_ID, epoch: 1 } } : {}); };
  /* As run120: the catch-up counts as run, so the Remove goes ahead in step; `o.env` may change that (si128's "race"). */
  const sh = await shellOn({ thread, root, env: Object.assign({ STUDIO_TEST_RELAY_CAUGHT_UP: "1" }, o.env || {}) });
  const was = answer, sent = [];
  answer = async (url, init) => {
    const route = String(url).replace(/^.*\/v1\//, "");
    const body = init && init.body ? JSON.parse(Buffer.from(init.body).toString("utf8")) : null;
    if (route === "person/withdraw") sent.push({ team: body && body.team, person: body && body.person, removals });
    /* `o.admitAfter`: once the passes after the Remove have run, the lead admits that person again from the list (si163b). */
    if (route === "person/admit" && o.admitAfter) { sent.push({ route, person: body && body.person, removals }); return { status: 200, body: JSON.stringify({ ok: true, admitted: body.person, person: body.person }) }; }
    if (route === "person/withdraw" && o.hangs) return new Promise(() => {});
    /* `o.managed`: a licence whose seats follow Entra answers every withdrawal "managed" (si133). */
    if (route === "person/withdraw" && o.managed) return { status: 403, body: '{"ok":false,"reason":"managed"}' };
    /* `o.refusedFor`: the reason the service refuses one person's withdrawal with (si163). */
    if (route === "person/withdraw" && o.refusedFor && body && o.refusedFor[body.person] === "unreached") return { status: 502, body: "<html></html>" };
    if (route === "person/withdraw" && o.refusedFor && body && o.refusedFor[body.person]) return { status: 403, body: JSON.stringify({ ok: false, reason: o.refusedFor[body.person] }) };
    return route === "person/withdraw" ? { status: 200, body: '{"ok":true}' } : { status: 404, body: "{}" };
  };
  const settle = async () => { for (let i = 0; i < 200; i++) {
    const w = sh.mod.withdrawNow ? sh.mod.withdrawNow() : null;
    if (w) await w; else { await new Promise((r) => setTimeout(r, 10)); if (!(sh.mod.withdrawNow && sh.mod.withdrawNow())) return; } } };
  let after = null, scope = null;
  try {
    await sh.mod.makeKey();
    fs.writeFileSync(sh.file("licence-service.json"), JSON.stringify({ by: "signin", provider: "microsoft", signinCode: CODE1 }));
    fs.writeFileSync(sh.file("teams.json"), JSON.stringify({ format: 1, kind: "etiuda-studio-teams", teams: Object.assign(relayRow(TEAM_ID), relayRow(OTHER)) }) + "\n");
    fs.writeFileSync(sh.file("team-people.json"), JSON.stringify(people(OTHER)));
    fs.writeFileSync(sh.file("desk-seats.json"), JSON.stringify({ [TEAM_ID]: { desks: { [DESK]: { state: "seated", seat: PERSON_KIT, code: KIT, until: NOW + 86400000, last: PERSON_KIT } } } }));
    const shown = sh.mod.removalShownNow ? await sh.mod.removalShownNow(TEAM_ID, [{ id: DESK }]) : null;
    scope = shown && shown[DESK] ? shown[DESK].scope : null;
    const began = Date.now();
    const said = await sh.ask("studio:member-remove", TEAM_DIR, TEAM_ID, DESK, true);
    o.took = Date.now() - began;
    o.answer = said;
    if (!o.hangs) {
      await settle();
      try { await sh.mod.watchOnce(); } catch { /* the look's withdrawal is what is read */ }
      await settle();
      if (o.admitAfter) {
        o.admitted = await sh.ask("studio:person-admit", TEAM_DIR, o.admitAfter, "list");
        try { await sh.mod.watchOnce(); } catch { /* the look's withdrawal is what is read */ }
        await settle();
      }
    }
    after = (JSON.parse(fs.readFileSync(sh.file("team-people.json"), "utf8"))[TEAM_ID] || {})[PERSON_KIT] || null;
    o.people = JSON.parse(fs.readFileSync(sh.file("team-people.json"), "utf8"))[TEAM_ID] || {};
    o.peopleAll = JSON.parse(fs.readFileSync(sh.file("team-people.json"), "utf8"));
    /* Two Desks reads that are never painted; then, with `o.ack`, a refusal told after both (o.newer's), and the page's paints of the
       two answers and its acknowledgements (si164). */
    o.told = sh.mod.adminRefusedShown ? sh.mod.adminRefusedShown() : null;
    o.toldAgain = sh.mod.adminRefusedShown ? sh.mod.adminRefusedShown() : null;
    if (o.ack) {
      if (o.newer && sh.mod.adminRefusedTell) sh.mod.adminRefusedTell(o.newer);
      for (const ids of await o.ack([o.told, o.toldAgain])) await sh.ask("studio:admin-refused-seen", ids);
      o.toldAfter = sh.mod.adminRefusedShown ? sh.mod.adminRefusedShown() : null;
    }
  } finally { answer = was; sh.done(); }
  return { sent, after, scope };
};
const plain122 = (OTHER) => ({ [TEAM_ID]: { [PERSON_KIT]: { code: KIT, at: 1 } } });
const run122 = async (root) => {
  const r = await removeKit(root, plain122);
  /* The pass after the removal sends both (the early unplace, si123, is apart). */
  return { both: r.sent.some((x) => x.team === undefined && x.person === PERSON_KIT) && r.sent.some((x) => x.team === TEAM_ID && x.person === PERSON_KIT && x.removals >= 1),
    acked: !!r.after && Number.isFinite(r.after.ackAt) && r.after.withdraw === undefined && r.after.unplace === undefined };
};
await leg("si122", async () => {
  const out = await run122(ROOT);
  const planted = process.env.ETIUDA_PLANTS === "off" ? { off: "skipped" } : {};
  if (!planted.off) {
    /* The deciding line is forgetAdmitted's: the unplace owed on a relay team whether or not the licence withdrawal is. */
    const t = plantedTree("jd-shell-unplace-always", [[path.join("shell", "main.js"), "      unplace ? { unplace: true } : {});", "      unplace && !owed ? { unplace: true } : {});"]]);
    planted["jd-shell-unplace-always"] = !t ? "anchor" : !(await run122(t)).both ? "red" : "held";
  }
  out.plants = !!planted.off || Object.values(planted).every((v) => v === "red");
  out.planted = JSON.stringify(planted);
  check(Object.values(out).every(Boolean),
    "si122 on a relay team, a Remove that withdraws the person from the licence also takes them off the team at the service, so a withdrawal the service"
    + " keeps (an owner, a co-lead) still leaves no placement; both answered, nothing is owed: " + Object.entries(out).map(([k, v]) => k + "=" + v).join(" "));
});
/* MOVED (the test architect's read of the relay door, D). Old: "si123 on a relay team, the person is taken off the team at the service before the relay
   removal is asked for". New: after the removal has landed, never before it, so a removal that does not land (si125) unplaces nobody; that it is
   told before Remove answers, and for how long at most, is si127. */
const run123 = async (root) => {
  const r = await removeKit(root, plain122);
  const first = r.sent.find((x) => x.team === TEAM_ID);
  return { after: !!first && first.removals >= 1, answeredOnce: !!r.after && Number.isFinite(r.after.ackAt) && r.after.unplace === undefined };
};
await leg("si123", async () => {
  const out = await run123(ROOT);
  check(Object.values(out).every(Boolean),
    "si123 on a relay team, the person is taken off the team at the service after the relay removal has landed, and nothing is left owed: " + Object.entries(out).map(([k, v]) => k + "=" + v).join(" "));
});
const run124 = async (root) => {
  const unsure = await removeKit(root, (OTHER) => ({ [TEAM_ID]: { [PERSON_KIT]: { code: KIT, at: 1 } }, [OTHER]: { [PERSON_KIT]: { via: "join", at: 1, unsure: true } } }));
  const sure = await removeKit(root, (OTHER) => ({ [TEAM_ID]: { [PERSON_KIT]: { code: KIT, at: 1 } }, [OTHER]: { [PERSON_KIT]: { via: "join", at: 1 } } }));
  return { unsureIsNoTeam: unsure.scope === "licence" && unsure.sent.some((x) => x.team === undefined), sureIsATeam: sure.scope === "kept" && !sure.sent.some((x) => x.team === undefined) };
};
await leg("si124", async () => {
  const out = await run124(ROOT);
  const planted = process.env.ETIUDA_PLANTS === "off" ? { off: "skipped" } : {};
  if (!planted.off) {
    const t = plantedTree("jd-shell-unsure", [[path.join("shell", "main.js"), "    if (e && typeof e === \"object\" && !Number.isFinite(e.removed) && !(e.via === \"join\" && e.unsure === true)) return true; /* plant:jd-shell-unsure */",
      "    if (e && typeof e === \"object\" && !Number.isFinite(e.removed)) return true;"]]);
    planted["jd-shell-unsure"] = !t ? "anchor" : !(await run124(t)).unsureIsNoTeam ? "red" : "held";
  }
  out.plants = !!planted.off || Object.values(planted).every((v) => v === "red");
  out.planted = JSON.stringify(planted);
  check(Object.values(out).every(Boolean),
    "si124 a Join in another team that no read naming that team has confirmed (unsure) is no team the person is still in: Remove withdraws them from the"
    + " licence, as it does where they are in no other team; a confirmed one still keeps the admission: " + Object.entries(out).map(([k, v]) => k + "=" + v).join(" "));
});

/* ---- si125 and si127, the test architect's read of the relay door (D): an unplace never outlives a failed removal ------------------------- */
/* Kit's entry as the people file held it before the Remove, for the leg below to read back unchanged. */
const KIT_ENTRY = { code: KIT, at: 1 };
const run125 = async (root) => {
  const o = { refuses: true };
  const r = await removeKit(root, plain122, o);
  return { refused: !!(o.answer && o.answer.error), nothingSent: r.sent.length === 0,
    entryKept: !!r.after && JSON.stringify(r.after) === JSON.stringify(KIT_ENTRY) };
};
await leg("si125", async () => {
  const out = await run125(ROOT);
  const planted = process.env.ETIUDA_PLANTS === "off" ? { off: "skipped" } : {};
  if (!planted.off) {
    /* The deciding line is the call before the removal: put back where it was, the person is unplaced although the removal did not land. */
    const t = plantedTree("jd-shell-landed", [[path.join("shell", "main.js"), "    let r;\n    try {\n      r = await thread.call(\"removeMember\"", "    await forgetAdmitted(named, who);\n    await withdrawOwed();\n    let r;\n    try {\n      r = await thread.call(\"removeMember\""]]);
    planted["jd-shell-landed"] = !t ? "anchor" : !(await run125(t)).nothingSent ? "red" : "held";
  }
  out.plants = !!planted.off || Object.values(planted).every((v) => v === "red");
  out.planted = JSON.stringify(planted);
  check(Object.values(out).every(Boolean),
    "si125 on a relay team, a removal the thread refuses (a desk no longer on the roster, a team file that cannot be written) leaves the person"
    + " on the team at the service too: nothing is sent, nothing is owed, Kit's entry as it was: " + Object.entries(out).map(([k, v]) => k + "=" + v).join(" "));
});
/* The ceiling: a service that never answers holds Remove for UNPLACE_WAIT_MS and no longer. */
const run127 = async (root) => {
  const o = { hangs: true };
  await removeKit(root, plain122, o);
  return { waited: o.took >= 2800, notLonger: o.took <= 6000, landed: !!(o.answer && !o.answer.error && o.answer.removed !== false), took: o.took };
};
await leg("si127", async () => {
  const out = await run127(ROOT);
  const planted = process.env.ETIUDA_PLANTS === "off" ? { off: "skipped" } : {};
  if (!planted.off) {
    /* The ceiling is the race against the timer: with a longer timer Remove waits on the service far past three seconds. */
    const t = plantedTree("jd-shell-ceiling", [[path.join("shell", "main.js"), "stop = setTimeout(res, UNPLACE_WAIT_MS); })]); /* plant:jd-shell-first */", "stop = setTimeout(res, 15000); })]); /* plant:jd-shell-first */"]]);
    planted["jd-shell-ceiling"] = !t ? "anchor" : !(await run127(t)).notLonger ? "red" : "held";
    /* And that Remove waits for the unplace at all: with the awaited call taken out, the pass alone tells the service, unawaited. */
    const t2 = plantedTree("jd-shell-first", [[path.join("shell", "main.js"), "      await Promise.race([told, new Promise((res) => { stop = setTimeout(res, UNPLACE_WAIT_MS); })]); /* plant:jd-shell-first */", "      void told;"]]);
    planted["jd-shell-first"] = !t2 ? "anchor" : !(await run127(t2)).waited ? "red" : "held";
  }
  out.plants = !!planted.off || Object.values(planted).every((v) => v === "red");
  out.planted = JSON.stringify(planted);
  check(Object.values(out).filter((v) => typeof v === "boolean").every(Boolean),
    "si127 a service that never answers holds Remove for the unplace's three seconds and no longer, and the removal stands: " + Object.entries(out).map(([k, v]) => k + "=" + v).join(" "));
});

/* ---- si128, fold 100: the unplace and the removal that waits compose --------------------------------------------------------------------- */
/* Main's unplace is told only of a removal that landed; the removals piece's first press on a relay team stands only once the relay holds the
   move. A press the relay refuses (a fork) is a removal that waits, applied again by keysAndRemovals: until then the person is still on the team,
   so the service is told nothing and nothing is owed. The control is si122 and si123, the same press with the move held. */
const run128 = async (root) => {
  const o = { env: { STUDIO_TEST_RELAY_CAUGHT_UP: "race", STUDIO_MOVE_SETTLE_MS: "50" } };
  const r = await removeKit(root, plain122, o);
  return { waits: !!o.answer && o.answer.removed === null && o.answer.pending === "k-c3c3c3c3c3c3c3c3", nothingSent: r.sent.length === 0,
    entryKept: !!r.after && JSON.stringify(r.after) === JSON.stringify(KIT_ENTRY) };
};
await leg("si128", async () => {
  const out = await run128(ROOT);
  const planted = process.env.ETIUDA_PLANTS === "off" ? { off: "skipped" } : {};
  if (!planted.off) {
    /* The deciding line: told whenever the thread says removed, as before the race, the person is unplaced although the removal waits. */
    const t = plantedTree("jd-shell-race", [[path.join("shell", "main.js"), "    if (r && r.removed && !racing) { /* plant:jd-shell-race */", "    if (r && r.removed) {"]]);
    planted["jd-shell-race"] = !t ? "anchor" : !(await run128(t)).nothingSent ? "red" : "held";
  }
  out.plants = !!planted.off || Object.values(planted).every((v) => v === "red");
  out.planted = JSON.stringify(planted);
  check(Object.values(out).filter((v) => typeof v === "boolean").every(Boolean),
    "si128 on a relay team, a removal the relay does not hold (refused as a fork) waits and tells the service of nothing: the reply says it waits, nothing is sent"
    + " and Kit's entry is as it was: " + Object.entries(out).map(([k, v]) => k + "=" + v).join(" "));
});

/* ---- si129, a sign-in answered that the paid licence has ended (the sign-in bug hunt, finding 3) --------------------------------------
   An owner whose paid time has ended signs in afresh (a new computer, after a sign-out or a Reset): the service answers ok with no licence,
   ended "expired" and their buyer facts (service/licence/core.mjs signedIn). The shell took it as nothing it accepts, kept nothing and said
   "untrusted"; now it keeps the sign-in, the person's code and the end, the cover reads the licence as ended and the Studio not working, and
   Buy goes to the order page with the person's own code. The control: a refusal still keeps nothing. */
const ENDED_ANSWER = { ok: true, licence: null, grant: null, ended: "expired", me: CODE1, owner: true, ref: "5e".repeat(16) };
const run129 = async (root, service) => {
  /* No root trusted: a licence an earlier leg's profile left in this process's memory of what was verified is no licence here. */
  const sh = await shellOn({ root, stopped: true, env: { STUDIO_VENDOR_KEY: null } });
  let said = null, st = {};
  try {
    const setNonce = standIn(MS, { service, claims: { iat: Math.floor(Date.now() / 1000), exp: Math.floor(Date.now() / 1000) + 3600 } });
    const seen = sh.opened.length;
    const press = sh.ask("studio:licence-signin", "microsoft").catch((e) => ({ threw: String(e && e.message || e) }));
    for (let i = 0; i < 200 && sh.opened.length === seen; i++) await new Promise((r) => setTimeout(r, 10));
    let q = new URL(sh.opened[seen] || "https://x.invalid/").searchParams;
    const redirect = q.get("redirect_uri") || "http://127.0.0.1:1";
    setNonce(q.get("nonce"));
    let back = await getWhole(redirect + "/?code=c0de&state=" + encodeURIComponent(q.get("state") || ""));
    const page = await getWhole(redirect + String(back.headers.location || "/none"));
    /* Microsoft's first window asks User.Read; a stand-in answer naming none lands as it is. */
    if (page.status === 303 && /^https:\/\/login\.microsoftonline\.com\//.test(String(page.headers.location || ""))) {
      q = new URL(String(page.headers.location)).searchParams;
      back = await getWhole(redirect + "/?code=c0de&state=" + encodeURIComponent(q.get("state") || ""));
      await getWhole(redirect + String(back.headers.location || "/none"));
    }
    said = await press;
    try { st = JSON.parse(fs.readFileSync(sh.file("licence-service.json"), "utf8")); } catch { st = {}; }
  } finally { sh.done(); }
  return { said, st };
};
/* A sign-in run as run129 runs it, then Sign out on the same shell: the browser's landing page, and the keys/end the sign-out sent. */
const run160 = async (root, service) => {
  const sh = await shellOn({ root, stopped: true, env: { STUDIO_VENDOR_KEY: null, STUDIO_TEST_RELAY_SYNC: "none" } });
  let said = null, st = {}, landed = "", out = null, ended = null;
  try {
    const setNonce = standIn(MS, { service, claims: { iat: Math.floor(Date.now() / 1000), exp: Math.floor(Date.now() / 1000) + 3600 } });
    const seen = sh.opened.length;
    const press = sh.ask("studio:licence-signin", "microsoft").catch((e) => ({ threw: String(e && e.message || e) }));
    for (let i = 0; i < 200 && sh.opened.length === seen; i++) await new Promise((r) => setTimeout(r, 10));
    let q = new URL(sh.opened[seen] || "https://x.invalid/").searchParams;
    const redirect = q.get("redirect_uri") || "http://127.0.0.1:1";
    setNonce(q.get("nonce"));
    let back = await getWhole(redirect + "/?code=c0de&state=" + encodeURIComponent(q.get("state") || ""));
    let page = await getWhole(redirect + String(back.headers.location || "/none"));
    if (page.status === 303 && /^https:\/\/login\.microsoftonline\.com\//.test(String(page.headers.location || ""))) {
      q = new URL(String(page.headers.location)).searchParams;
      back = await getWhole(redirect + "/?code=c0de&state=" + encodeURIComponent(q.get("state") || ""));
      page = await getWhole(redirect + String(back.headers.location || "/none"));
    }
    landed = page.body;
    said = await press;
    try { st = JSON.parse(fs.readFileSync(sh.file("licence-service.json"), "utf8")); } catch { st = {}; }
    if (st.by === "signin") {
      const was = answer;
      let pub = "";
      try { pub = JSON.parse(fs.readFileSync(sh.file("signing-key.json"), "utf8")).public || ""; } catch { pub = ""; }
      answer = (url, init) => {
        if (/\/v1\/keys\/end$/.test(String(url))) {
          const b = init && init.body ? JSON.parse(Buffer.from(init.body).toString("utf8")) : {};
          /* MOVED: a Studio signed in under a key of its computer's own ends that computer. */
          ended = b.lead === pub && b.key === b.computer && b.key !== pub;
          return { status: 200, body: '{"ok":true,"ended":true}' };
        }
        return { status: 503, body: '{"ok":false,"reason":"unreached"}' };
      };
      try { out = await sh.ask("studio:licence-signout"); } finally { answer = was; }
    }
  } finally { sh.done(); }
  return { said, st, landed, out, ended };
};
await leg("si129", async () => {
  const { tree, planted: once } = treeWithIds("tree-ended", MS.clientId, "");
  const B = require(path.join(ROOT, "src", "buy-path.cjs"));
  const { said, st } = await run129(tree, ENDED_ANSWER);
  const refused = await run129(tree, { ok: false, reason: "no-licence" });
  const lic = said && said.licence ? said.licence : {};
  const order = B.buyAddress(st, "https://etiuda.dev", false, "en");
  const facts = (r) => ({ error: r.said && (r.said.error || r.said.threw) ? "refused" : "taken", status: r.said && r.said.licence ? r.said.licence.status : null,
    works: r.said ? r.said.works : null, by: r.st.by || null, ended: r.st.signinEnded === true });
  /* The deciding line planted back as it stood: the answer refused as untrusted, nothing kept. */
  let planted = "skipped";
  if (process.env.ETIUDA_PLANTS !== "off") {
    const at = path.join(tree, "shell", "main.js"), text = fs.readFileSync(at, "utf8");
    const from = '  const ended = way === "signin" && got.licence === "ended" && a.ended === C.PAID_ENDED; /* plant:signin-ended-taken */';
    if (text.split(from).length !== 2) planted = "anchor";
    else {
      fs.writeFileSync(at, text.replace(from, () => "  const ended = false; /* plant:signin-ended-taken */"));
      const p = await run129(tree, ENDED_ANSWER);
      fs.writeFileSync(at, text);
      planted = facts(p).error === "refused" && !facts(p).ended ? "red" : "held";
    }
  }
  const parts = { planted: once,
    taken: !!said && !said.error && !said.threw && st.by === "signin" && st.provider === "microsoft" && st.signinCode === CODE1 && st.signinOwner === true && st.signinEnded === true,
    shown: lic.status === "paid-ended" && said.works === false,
    buy: order === "https://etiuda.dev/en/order/team/#code=" + CODE1,
    control: facts(refused).error === "refused" && refused.st.by === undefined && refused.st.signinEnded === undefined,
    plant: planted === "red" || planted === "skipped" };
  check(Object.values(parts).every(Boolean),
    "si129 a sign-in answered that the paid licence has ended is taken: the sign-in, the person's code and the end kept, the cover reading the licence as ended"
    + " (paid-ended) and the Studio not working, and Buy goes to the order page with the person's own code (was: refused as untrusted, nothing kept); a refusal"
    + " still keeps nothing: " + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" ") + " " + JSON.stringify({ ended: facts({ said, st }), refused: facts(refused), planted }));
});

/* ---- si130, a lapsed renewal that meets a passing refusal keeps the seal (the sign-in bug hunt, finding 11) ----------------------------
   The check answers "signin" (the proof lapsed) and the quiet renewal meets a provider that is busy or failing (429, 503 with a JSON body,
   500 with none), or a service that answers too many tries, unavailable, a fault of its own or a clock out of step: the sealed refresh
   token is kept and nothing asks the lead, so the next check renews by itself. The provider's invalid_grant, and the service's token, signin,
   no-licence and full, still forget the seal and ask the lead (the control). */
const run130 = async (CC) => {
  const seal = CC.sealRefresh(vaultOn, RAW_REFRESH);
  const st = { by: "signin", provider: "microsoft", lead: open.public, checked: NOW - 1000, tried: NOW - 1000, refreshSealed: seal, signinCode: CODE1, signinOwner: true };
  const lapsed = { ok: false, reason: "signin" };
  const io130 = (extra) => Object.assign({ tokenAsk: wire.identityRequest, ask: wire.licenceRequest, seal: (t) => CC.sealRefresh(vaultOn, t),
    unseal: (s) => vaultOn.open(Buffer.from(String(s), "base64")) }, extra || {});
  const after = async (extra) => { try { return await CC.afterCheck(io130(extra), MS, lapsed, st, open, () => NOW); } catch (e) { return { answer: { reason: "threw:" + e.message }, state: {} }; } };
  const provider = (status, body) => async () => ({ status, bytes: Buffer.from(body) });
  const kept = (x) => !!x.state && x.state.refreshSealed === seal && x.state.signinAsk !== true;
  const forgot = (x) => !!x.state && x.state.refreshSealed === undefined && x.state.signinAsk === true;
  const out = {};
  out.p429 = kept(await after({ tokenAsk: provider(429, JSON.stringify({ error: "temporarily_unavailable" })) }));
  out.p503 = kept(await after({ tokenAsk: provider(503, JSON.stringify({ error: "temporarily_unavailable", error_description: "busy" })) }));
  out.p500 = kept(await after({ tokenAsk: provider(500, "<html>server error</html>") }));
  out.pGrant = forgot(await after({ tokenAsk: provider(400, JSON.stringify({ error: "invalid_grant" })) }));
  for (const reason of ["slow-down", "unavailable", "fault", "stale"]) {
    standIn(MS, { renew: { ok: false, reason } });
    out["s-" + reason] = kept(await after());
  }
  for (const reason of ["token", "signin", "no-licence", "full"]) {
    standIn(MS, { renew: { ok: false, reason } });
    out["s-" + reason + "-forgot"] = forgot(await after());
  }
  return out;
};
await leg("si130", async () => {
  const out = await run130(C);
  const planted = {};
  if (process.env.ETIUDA_PLANTS !== "off") {
    const plants = [
      ["renew-provider-busy", "  if (res && (res.status === 429 || res.status >= 500)) { /* plant:renew-provider-busy */", "  if (false) { /* plant:renew-provider-busy */", "p503"],
      ["renew-keeps", 'const RENEW_KEEPS = new Set(["unreached", "slow-down", "unavailable", "fault", "stale"]); /* plant:renew-keeps */', 'const RENEW_KEEPS = new Set(["unreached"]); /* plant:renew-keeps */', "s-slow-down"],
    ];
    for (const [mark, from, to, leg130] of plants) {
      const t = plantedTree("st130-" + mark, [[path.join("src", "licence-client.mjs"), from, to]]);
      if (!t) { planted[mark] = "anchor"; continue; }
      const CC = await import(pathToFileURL(path.join(t, "src", "licence-client.mjs")).href);
      planted[mark] = (await run130(CC))[leg130] === false ? "red" : "held";
    }
  }
  const parts = Object.assign({}, out, { plants: Object.values(planted).every((v) => v === "red") });
  check(Object.values(parts).every(Boolean),
    "si130 a lapsed renewal keeps the seal and asks the lead nothing where the provider is busy or failing (429, 503, 500) or the service answers slow-down,"
    + " unavailable, fault or stale; the provider's invalid_grant and the service's token, signin, no-licence and full forget it and ask the lead: "
    + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" ") + " " + JSON.stringify(planted));
});

/* ---- si131, a clock an hour or more fast is said as the clock (the sign-in bug hunt, findings 18 and 5, Studio's half) ---------------------
   A token the provider issues now reads expired on a computer whose clock is an hour or more ahead: the sign-in is answered "stale", which Studio
   says in the copywriter's clock sentence, English and Polish, not "not accepted, write to us"; a renewal meeting it keeps the seal. A clock a
   few minutes ahead takes the token as before (the control). */
const STALE_EN = "This computer's clock is more than five minutes out, so the licence service did not take the request. Nothing changed. Once the clock is right, try again.";
const STALE_PL = "Zegar tego komputera różni się o ponad pięć minut, więc usługa licencji nie przyjęła prośby. Nic nie zmieniono. Gdy zegar będzie ustawiony dobrze, można spróbować ponownie.";
const run131 = async (CC) => {
  const pending = { nonce: "n-131" };
  const tok = (o) => ({ status: 200, bytes: Buffer.from(JSON.stringify({ id_token: jwt(Object.assign({ aud: MS.clientId, iss: "https://login.microsoftonline.com/" + TID + "/v2.0", tid: TID,
    sub: "s131", iat: Math.floor(NOW / 1000), exp: Math.floor(NOW / 1000) + 3600, nonce: pending.nonce }, o || {})), refresh_token: "r" })) });
  const at = (min) => { const g = CC.tokensOf(tok(), MS, pending, NOW + min * 60000); return g.ok ? "ok" : g.reason; };
  const seal = CC.sealRefresh(vaultOn, RAW_REFRESH);
  const renewed = await CC.renewSignIn({ tokenAsk: async () => tok({ nonce: undefined }), ask: wire.licenceRequest, seal: (t) => CC.sealRefresh(vaultOn, t),
    unseal: (x) => vaultOn.open(Buffer.from(String(x), "base64")) }, MS, open, seal, () => NOW + 70 * 60000);
  return { ahead4: at(4), ahead70: at(70), aheadDay: at(24 * 60), renewKept: renewed.refreshSealed === seal && renewed.answer.reason === "stale" };
};
await leg("si131", async () => {
  const out = await run131(C);
  const mainText = fs.readFileSync(path.join(ROOT, "shell", "main.js"), "utf8"), langText = fs.readFileSync(path.join(ROOT, "ui", "lang.js"), "utf8");
  const planted = {};
  if (process.env.ETIUDA_PLANTS !== "off") {
    for (const [mark, from, to, key] of [
      ["token-stale", '  if (!(Number(c.exp) * 1000 > now - SKEW_MS)) return { ok: false, reason: "stale" }; /* plant:token-stale */', '  if (!(Number(c.exp) * 1000 > now - SKEW_MS)) return { ok: false, reason: "signin-token" }; /* plant:token-stale */', "ahead70"],
      ["renew-stale-kept", '    if (got.reason === "unreached" || got.reason === "stale") return { answer: got, refreshSealed: sealed }; /* plant:renew-stale-kept */', '    if (got.reason === "unreached") return { answer: got, refreshSealed: sealed }; /* plant:renew-stale-kept */', "renewKept"]]) {
      const t = plantedTree("st131-" + mark, [[path.join("src", "licence-client.mjs"), from, to]]);
      if (!t) { planted[mark] = "anchor"; continue; }
      const got = (await run131(await import(pathToFileURL(path.join(t, "src", "licence-client.mjs")).href)))[key];
      planted[mark] = got === "stale" || got === true ? "held" : "red";
    }
  }
  const parts = { control: out.ahead4 === "ok", hour: out.ahead70 === "stale", day: out.aheadDay === "stale", renewKept: out.renewKept,
    said: mainText.indexOf("  stale: " + JSON.stringify(STALE_EN) + ",") > 0 && langText.indexOf(JSON.stringify(STALE_EN) + ":\n      " + JSON.stringify(STALE_PL) + ",") > 0,
    plants: Object.values(planted).every((v) => v === "red") };
  check(Object.values(parts).every(Boolean),
    "si131 a clock an hour or a day ahead reads the provider's fresh token as \"stale\", said in the copywriter's clock sentence in English and Polish"
    + " (was: signin-token, \"not accepted, write to us\"); a renewal meeting it keeps the seal; four minutes ahead the token is taken: "
    + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" ") + " " + JSON.stringify(Object.assign({}, out, { planted })));
});

/* ---- si132, a sign-out made while a quiet renewal is in flight stands (the sign-in bug hunt, finding 20) ------------------------------------
   Signed in, the check asks a fresh proof and Studio renews; the provider is slow, and the person signs out meanwhile. When the renewal comes
   back, its state is not written over the sign-out: no sign-in and no sealed token come back. The control: with no sign-out, the renewal's
   rotated token is kept. */
const run132 = async (root, signOut) => {
  const sh = await shellOn({ root, stopped: true, env: { STUDIO_VENDOR_KEY: null } });
  let st = {}, tokenKept = false;
  try {
    const setNonce = standIn(MS, { service: ENDED_ANSWER, claims: { iat: Math.floor(Date.now() / 1000), exp: Math.floor(Date.now() / 1000) + 3600 } });
    const seen = sh.opened.length;
    const press = sh.ask("studio:licence-signin", "microsoft").catch((e) => ({ threw: String(e && e.message || e) }));
    for (let i = 0; i < 200 && sh.opened.length === seen; i++) await new Promise((r) => setTimeout(r, 10));
    let q = new URL(sh.opened[seen] || "https://x.invalid/").searchParams;
    const redirect = q.get("redirect_uri") || "http://127.0.0.1:1";
    setNonce(q.get("nonce"));
    let back = await getWhole(redirect + "/?code=c0de&state=" + encodeURIComponent(q.get("state") || ""));
    const page = await getWhole(redirect + String(back.headers.location || "/none"));
    if (page.status === 303 && /^https:\/\/login\.microsoftonline\.com\//.test(String(page.headers.location || ""))) {
      q = new URL(String(page.headers.location)).searchParams;
      back = await getWhole(redirect + "/?code=c0de&state=" + encodeURIComponent(q.get("state") || ""));
      await getWhole(redirect + String(back.headers.location || "/none"));
    }
    await press;
    /* The renewal: the check asks a proof, the provider answers only once released, the service renews. */
    let release = null;
    const held = new Promise((r) => { release = r; });
    const now = Math.floor(Date.now() / 1000);
    answer = async (url) => {
      if (url === MS.token) {
        await held;
        return { status: 200, body: JSON.stringify({ token_type: "Bearer", refresh_token: "rt-rotated-132",
          id_token: jwt({ iss: "https://login.microsoftonline.com/" + TID + "/v2.0", aud: MS.clientId, sub: "harbour-lamp-person", tid: TID, iat: now, exp: now + 3600 }) }) };
      }
      if (/\/licence\/v1\/check$/.test(url)) return { status: 200, body: JSON.stringify({ ok: true, proof: "due", me: CODE1, owner: true }) };
      if (/\/licence\/v1\/signin\/renew$/.test(url)) return { status: 200, body: JSON.stringify(ENDED_ANSWER) };
      return { status: 404, body: "{}" };
    };
    asked.length = 0;
    const check = sh.ask("studio:licence-check").catch((e) => ({ threw: String(e && e.message || e) }));
    for (let i = 0; i < 300 && !asked.some((x) => x.url === MS.token); i++) await new Promise((r) => setTimeout(r, 10));
    if (signOut) await sh.ask("studio:licence-signout");
    release();
    await check;
    try { st = JSON.parse(fs.readFileSync(sh.file("licence-service.json"), "utf8")); } catch { st = {}; }
    tokenKept = fs.existsSync(sh.file("signin-token.json"));
  } finally { sh.done(); }
  return { st, tokenKept };
};
await leg("si132", async () => {
  const { tree, planted: once } = treeWithIds("tree-overtaken", MS.clientId, "");
  const out = await run132(tree, true), control = await run132(tree, false);
  let planted = "skipped";
  if (process.env.ETIUDA_PLANTS !== "off") {
    const at = path.join(tree, "shell", "main.js"), text = fs.readFileSync(at, "utf8");
    const from = "  return !!was && !!now && now.by === was.by && now.provider === was.provider && now.lead === was.lead; /* plant:same-signin */";
    if (text.split(from).length !== 2) planted = "anchor";
    else {
      fs.writeFileSync(at, text.replace(from, () => "  return true; /* plant:same-signin */"));
      const p = await run132(tree, true);
      fs.writeFileSync(at, text);
      planted = p.st.by === "signin" || p.tokenKept ? "red" : "held";
    }
  }
  const parts = { planted: once, signedOut: out.st.by === undefined && out.st.signinCode === undefined && !out.tokenKept,
    control: control.st.by === "signin" && control.tokenKept, plant: planted === "red" || planted === "skipped" };
  check(Object.values(parts).every(Boolean),
    "si132 a sign-out made while a quiet renewal waits on the provider stands when the renewal comes back: no sign-in and no sealed token return"
    + " (was: the renewal wrote them back); with no sign-out the renewal keeps its token: " + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" ")
    + " " + JSON.stringify({ out: { by: out.st.by, token: out.tokenKept }, control: { by: control.st.by, token: control.tokenKept }, planted }));
});

/* ---- si133, a "managed" answer settles an owed withdrawal (an Entra licence's admissions are the tenant's) ------------------------------
   On a licence whose seats follow Entra the service answers every person/withdraw "managed". A Remove on a relay team owes the licence
   withdrawal and the team's unplace: both are sent, both settled, and nothing is left owed, so the pass never asks again for ever nor holds
   the unplaces behind it. Was: the "managed" answer counted as not answered, the withdrawal stayed owed, and the unplace was never sent. */
const run133 = async (root) => {
  const r = await removeKit(root, plain122, { managed: true });
  return { both: r.sent.some((x) => x.team === undefined && x.person === PERSON_KIT) && r.sent.some((x) => x.team === TEAM_ID && x.person === PERSON_KIT),
    settled: !!r.after && Number.isFinite(r.after.ackAt) && r.after.withdraw === undefined && r.after.unplace === undefined };
};
await leg("si133", async () => {
  const out = await run133(ROOT);
  const planted = process.env.ETIUDA_PLANTS === "off" ? { off: "skipped" } : {};
  if (!planted.off) {
    const t = plantedTree("withdraw-managed-settled", [[path.join("shell", "main.js"),
      '  const settled = (a) => !!a && (a.ok === true || a.reason === "managed" || NEVER_TAKEN.includes(a.reason)); /* plant:withdraw-managed-settled */',
      "  const settled = (a) => !!a && (a.ok === true || NEVER_TAKEN.includes(a.reason));"]]);
    const p = t ? await run133(t) : null;
    planted["withdraw-managed-settled"] = !t ? "anchor" : !p.both || !p.settled ? "red" : "held";
  }
  out.plants = !!planted.off || Object.values(planted).every((v) => v === "red");
  out.planted = JSON.stringify(planted);
  check(Object.values(out).filter((v) => typeof v === "boolean").every(Boolean),
    "si133 on a licence that follows Entra, a Remove's owed withdrawal answered \"managed\" is settled and the team's unplace behind it is sent, nothing"
    + " left owed (was: kept owed for ever, the unplace never sent): " + Object.entries(out).map(([k, v]) => k + "=" + v).join(" "));
});

/* ---- si134, the page: one Sign out and the Computers count row (Forget my other computers retired) ------------------------ */
await leg("si134", async () => {
  /* Four computers on the store: this Studio, two other Studios and a desk. */
  const STORE = { line: "", notice: null, held: true, stays: false, computers: 4,
    others: [{ kind: "studio", host: "ATELIER-7", seen: 2 }, { kind: "studio", host: "", seen: 1 }, { kind: "desk", host: "", seen: 3 }] };
  const STORE_ONE = Object.assign({}, STORE, { computers: 1, others: [] });
  const DESKS_ONLY = Object.assign({}, STORE, { computers: 3, others: [{ kind: "desk", host: "", seen: 2 }, { kind: "desk", host: "", seen: 1 }] });
  const STORE_ZERO = Object.assign({}, STORE, { computers: 0, others: [] });
  const scenario = async (source) => {
    const out = {};
    /* Signed out at the press, whatever the account has not got: nothing opens, and the shell is asked once. */
    const a = await studio(Object.assign({}, SIGNED, { store: STORE }), { source, api: { licenceSignOut: () => Promise.resolve(Object.assign({ error: null }, HELD0)) } });
    a.sx();
    await a.press("acct-signout");
    out.plain = a.calls.filter((c) => c.indexOf("licenceSignOut") === 0).join() === "licenceSignOut" && a.P.S.cover !== "signout"
      && /data-signin-door/.test(a.main()); /* MOVED: was Account reading "Not signed in" */
    /* Computers count row stands alone with no Forget button, shown whenever store.computers > 0. */
    const f = await studio(Object.assign({}, SIGNED, { store: STORE }), { source });
    const acct = f.sx();
    /* One count: Computers counts Studio installations alone (3), not desks and Studios together (store.computers = 4).
       MOVED (the designer's notes of 15 December): the count is the person's card's Computers cell (was "Signed in: N, including this one"). */
    const cellOf = (h) => { const m = /data-row="computers"(?: title="[^"]*")?><small>([^<]*)<\/small><span>([^<]*)</.exec(h); return m ? m[1] + "=" + m[2] : ""; };
    out.row = cellOf(acct) === "Computers with Studio=3\u00a0of\u00a03" && /data-row="computers" title="A fourth computer takes the place of the one unused longest\."/.test(acct) && !/data-act="acct-forget"|Forget my other/.test(acct) && !f.get("forgetCoverHtml");
    const g = await studio(Object.assign({}, SIGNED, { store: STORE_ONE }), { source });
    out.oneComputer = cellOf(g.sx()) === "Computers with Studio=1\u00a0of\u00a03";
    const d = await studio(Object.assign({}, SIGNED, { store: DESKS_ONLY }), { source });
    out.desksUncounted = cellOf(d.sx()) === "Computers with Studio=1\u00a0of\u00a03";
    const z = await studio(Object.assign({}, SIGNED, { store: STORE_ZERO }), { source });
    /* MOVED (the designer's notes of 15 December): the Computers cell, absent at none (was the Signed in on row's count). */
    out.noRowForZero = cellOf(z.sx()) === "" && z.sx().indexOf("data-acct-cells") >= 0;
    const pl = await studio(Object.assign({}, SIGNED, { store: STORE }), { source, lang: "pl" });
    out.polish = cellOf(pl.sx()) === "Komputery ze Studiem=3\u00a0z\u00a03" && /data-row="computers" title="Czwarty komputer zajmuje miejsce tego, który najdłużej nie był używany\."/.test(pl.sx()) && !/Zapomnij pozostałe/.test(pl.sx());
    /* A new computer handed the keys of the person's teams, by the system the service names it with, in the designer's words. */
    const NEW = Object.assign({}, STORE, { notice: { system: "mac", at: new Date(2026, 1, 3, 4, 5).getTime() } });
    const saidOf = (p) => (/data-store-notice>([^<]*)</.exec(p.sx()) || [])[1] || "";
    const en = saidOf(await studio(Object.assign({}, SIGNED, { store: NEW }), { source })), po = saidOf(await studio(Object.assign({}, SIGNED, { store: NEW }), { source, lang: "pl" }));
    out.newComputer = /^A new computer signed in to this account: macOS, [^.]*04:05\. If it was not you, sign it out and replace the keys, from the Menu, under Settings, then Account\. Change your Google or Microsoft password first\.$/.test(en)
      && /^Na to konto zalogował się nowy komputer: macOS, [^.]*04:05\. Jeśli to nie było logowanie właściciela konta, należy wylogować ten komputer i wymienić klucze: z menu, w Ustawieniach, w części Konto\. Najpierw należy zmienić hasło konta Google lub Microsoft\.$/.test(po)
      && saidOf(f) === "";
    /* A copy that waits for a sign-in: the line, with the press that signs in again under the account's own provider. */
    const waits = Object.assign({}, STORE, { line: "signin" }), lineOf = (p) => /data-store-line>([^<]*)<\/p><button class="btn sm" data-act="lic-signin" data-v="microsoft">([^<]*)</.exec(p.sx()) || [];
    const we = lineOf(await studio(Object.assign({}, SIGNED, { store: waits }), { source })), wp = lineOf(await studio(Object.assign({}, SIGNED, { store: waits }), { source, lang: "pl" }));
    out.signinLine = we[1] === "This computer&#39;s teams and catalogs are not yet kept with the account. Sign in again, and they will be." && we[2] === "Sign in again"
      && wp[1] === "Zespoły i katalogi z tego komputera nie są jeszcze przechowywane przy koncie. Wystarczy zalogować się ponownie." && wp[2] === "Zaloguj się ponownie";
    const moved = Object.assign({}, STORE, { line: "replaced" }), me = lineOf(await studio(Object.assign({}, SIGNED, { store: moved }), { source })), mp = lineOf(await studio(Object.assign({}, SIGNED, { store: moved }), { source, lang: "pl" }));
    out.replacedLine = /^The keys to your synced copy were replaced on another computer\. Sign in again in the browser to go on syncing\./.test(me[1]) && me[2] === "Sign in again"
      && /^Klucze do zsynchronizowanej kopii zostały wymienione na innym komputerze\./.test(mp[1]) && mp[2] === "Zaloguj się ponownie";
    if (!out.signinLine) process.stderr.write("si134 " + JSON.stringify({ we, wp }) + "\n");
    if (!out.newComputer) process.stderr.write("si134 " + JSON.stringify({ en, po }) + "\n");
    return out;
  };
  const real = await scenario(undefined);
  const PLANTS_134 = [
    ["acct-computers", "store && Number(store.computers) > 0 /* plant:acct-computers */", "false", "row"],
    ["fg-studios-count", '.filter((c) => c && c.kind !== "desk").length + 1 : 0; /* plant:fg-studios-count */', ".length + 1 : 0;", "row"],
  ];
  const PLANTS_OFF = process.env.ETIUDA_PLANTS === "off";
  const planted = PLANTS_OFF ? { off: "skipped" } : {};
  for (const [name, from, to, part] of PLANTS_OFF ? [] : PLANTS_134) {
    const pl = pagePlanted(from, to);
    if (!pl) { planted[name] = "anchor"; continue; }
    const r = await scenario(pl);
    planted[name] = r[part] === false ? "red" : "held";
  }
  const parts = Object.assign({}, real, { plants: PLANTS_OFF || Object.values(planted).every((v) => v === "red") });
  check(Object.values(parts).every(Boolean),
    "si134 the page, one Sign out and the Computers cell (MOVED, the designer's notes of 15 December, was a count row): no Forget button, Studios alone counted, the cell shown whenever computers > 0, in English and Polish: "
    + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" ") + " " + JSON.stringify(planted));
});

/* ---- si136, listPeople reads every page of a paged list (core.mjs memberList: a licence whose seats follow Entra) ---- */
await leg("si136", async () => {
  const hex = (n) => n.toString(16).padStart(64, "0");
  const row = (n) => ({ person: hex(n), signedIn: "2026-11-11", added: true, team: TEAM_ID, seated: true });
  /* `last` the last page the service holds (Infinity: it always says more); page 1 padded past the general answer cap, as a page of 1000 may be. */
  const scenario = async (CL, refuseAt, last = 2) => {
    const asked = [];
    const ask = async (route, bytes) => {
      const body = JSON.parse(Buffer.from(bytes).toString("utf8"));
      const page = body.page === undefined ? 0 : body.page;
      asked.push(page);
      const out = page === refuseAt ? { ok: false, reason: "managed" }
        : { ok: true, people: [row(page * 2 + 1), row(page * 2 + 2)], asks: [], invites: [], notJoined: 0, more: page < last, pad: page === 1 ? "x".repeat(300 * 1024) : "" };
      return { status: 200, bytes: Buffer.from(JSON.stringify(out)) };
    };
    const r = await CL.listPeople(ask, open, NOW);
    return { r, asked };
  };
  const a = await scenario(C, -1), b = await scenario(C, 1), z = await scenario(C, -1, Infinity);
  const real = {
    allPages: a.r.ok === true && a.r.people.length === 6 && JSON.stringify(a.asked) === "[0,1,2]",
    refusedPage: b.r.ok === false && b.r.reason === "managed" && JSON.stringify(b.asked) === "[0,1]",
    boundRefused: z.r.ok === false && z.r.reason === "untrusted" && z.asked.length === C.LIST_PAGES,
    sameCap: C.LIST_PAGES === Number((/\bLIST_PAGES = (\d+)/.exec(fs.readFileSync(path.join(ROOT, "service", "licence", "core.mjs"), "utf8")) || [])[1]),
  };
  const PLANTS_OFF = process.env.ETIUDA_PLANTS === "off";
  const planted = PLANTS_OFF ? { off: "skipped" } : {};
  const plants = [
    ["list-pages-client", "a.more === true && page < LIST_PAGES; page++) { /* plant:list-pages-client */", "false; page++) {", "allPages"],
    ["list-pages-bound", 'if (a.more === true) return { ok: false, reason: "untrusted" }; /* plant:list-pages-bound */', "", "boundRefused"],
  ];
  for (const [name, from, to, part] of PLANTS_OFF ? [] : plants) {
    const t = plantedTree(name, [[path.join("src", "licence-client.mjs"), from, to]]);
    if (!t) { planted[name] = "anchor"; continue; }
    const CL = await import(pathToFileURL(path.join(t, "src", "licence-client.mjs")).href + "?" + name);
    const r = await scenario(CL, -1), rz = await scenario(CL, -1, Infinity);
    const got = { allPages: r.r.ok === true && r.r.people.length === 6, boundRefused: rz.r.ok === false && rz.r.reason === "untrusted" };
    planted[name] = got[part] === false ? "red" : "held";
  }
  const parts = Object.assign({}, real, { plants: PLANTS_OFF || Object.values(planted).every((v) => v === "red") });
  check(Object.values(parts).every(Boolean),
    "si136 listPeople reads every page while the service says more, a page past the general answer cap included, one refused page refuses the"
    + " whole read, and a list still saying more after LIST_PAGES pages is refused, never kept short: "
    + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" ") + " " + JSON.stringify(planted));
});

/* ---- si137, shell studio:people-list offers nobody to admit on a licence whose seats follow Entra ---- */
await leg("si137", async () => {
  const thread = (verb) => Promise.resolve(verb === "teamFacts" ? { team: { id: TEAM_ID, epoch: 1, roster: [] } } : {});
  const scenario = async (root, managed) => {
    const sh = await shellOn({ thread, root });
    const was = answer;
    answer = async (url) => {
      const route = String(url).replace(/^.*\/v1\//, "");
      if (route === "person/list") {
        return { status: 200, body: JSON.stringify({ ok: true, asks: [], invites: [], notJoined: 0, people: [
          { person: PERSON_ADA, signedIn: "2026-11-11", added: true, name: "Ada", address: "ada@contoso.example", team: TEAM_ID, seated: false, agent: false },
          { person: PERSON_KIT, signedIn: "2026-11-10", added: true, team: TEAM_ID, seated: true, agent: true }] }) };
      }
      return { status: 404, body: "{}" };
    };
    try {
      await sh.mod.makeKey();
      fs.writeFileSync(sh.file("licence-service.json"), JSON.stringify(Object.assign({ by: "signin", provider: "microsoft", signinCode: CODE1 }, managed ? { signinManaged: true } : {})));
      return await sh.ask("studio:people-list", TEAM_DIR);
    } finally { answer = was; sh.done(); }
  };
  const run = async (root) => {
    const m = await scenario(root, true), o = await scenario(root, false);
    return {
      noneToAdmit: !!m && Array.isArray(m.people) && m.people.length === 0 && Array.isArray(m.invites) && !m.reason,
      elsewhereAsBefore: !!o && Array.isArray(o.people) && o.people.length === 2,
    };
  };
  const real = await run(undefined);
  const PLANTS_OFF = process.env.ETIUDA_PLANTS === "off";
  const planted = PLANTS_OFF ? { off: "skipped" } : {};
  const plants = [
    ["mj-shell-no-admit", "st.signinManaged === true ? [] /* plant:mj-shell-no-admit */", "false ? []", "noneToAdmit"],
  ];
  for (const [name, from, to, part] of PLANTS_OFF ? [] : plants) {
    const t = plantedTree(name, [[path.join("shell", "main.js"), from, to]]);
    if (!t) { planted[name] = "anchor"; continue; }
    const r = await run(t);
    planted[name] = r[part] === false ? "red" : "held";
  }
  const parts = Object.assign({}, real, { plants: PLANTS_OFF || Object.values(planted).every((v) => v === "red") });
  check(Object.values(parts).every(Boolean),
    "si137 on a licence whose seats follow Entra the lead's people list offers nobody to admit, so the Team screen has nothing to press there,"
    + " while another licence's list is as before: " + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" ") + " " + JSON.stringify(planted));
});

/* ---- si138, a people list the shell could not read whole is said as such on the Team screen, never drawn as an empty team ---- */
await leg("si138", async () => {
  /* The same rows, members, an invitation and a Join to confirm, answered whole and answered with a reason: drawn in the first, none in the second. */
  const rows = (reason) => ({ api: { peopleList: () => Promise.resolve(Object.assign({ people: JSON.parse(JSON.stringify(PEOPLE)),
    invites: [{ invite: "b2".repeat(16), address: "kit@example.com", at: NOW - 3600000, until: NOW + 86400000, claimed: 0 }],
    confirms: [{ ask: "c3".repeat(16), person: "4d".repeat(32), name: "Kit Confirm", address: "kit.confirm@example.com", provider: "microsoft", account: "personal", at: NOW - 3600000 }] },
    reason ? { reason } : { error: null })) } });
  /* Read again on Try again, and with the page's own data once what is held has aged, where a failure nobody asked for leaves what was read. */
  const again = async (source) => {
    const whole = rows("").api.peopleList, no = rows("untrusted").api.peopleList; let give = no, n = 0;
    const s = await teamOn(SIGNED, { source, api: { peopleList: () => { n++; return give(); } } }), drawn = () => /data-person-invited="b2b2/.test(s.main()) && !/data-people-unread/.test(s.main());
    const out = [n === 1 && !drawn()];
    await s.P.desksLoad(); await tick(); out.push(n === 1);
    give = whole; await s.press("people-again"); await tick(); out.push(n === 2 && drawn());
    give = no; s.P.S.people.at = 1; await s.P.desksLoad(); await tick(); out.push(n === 3 && drawn());
    s.P.S.people.at = 1; s.P.S.people.unread = true; give = whole; await s.P.desksLoad(); await tick(); out.push(n === 4 && drawn());
    return out.every(Boolean) || out;
  };
  const scenario = async (source) => {
    const bad = await teamOn(SIGNED, Object.assign({ source }, rows("untrusted"))), good = await teamOn(SIGNED, Object.assign({ source }, rows("")));
    const pl = await teamOn(SIGNED, Object.assign({ source, lang: "pl" }, rows("untrusted")));
    const h = bad.main(), g = good.main();
    const drawn = /data-person="[0-9a-f]{64}"|data-person-invited|data-person-confirm|data-act="person-admit/;
    return {
      said: /<p class="n" data-people-unread>The list of team members could not be loaded in full\.<\/p>/.test(h),
      nothingStale: !/data-people[^-]/.test(h) && !drawn.test(h),
      wholeAsBefore: !/data-people-unread/.test(g) && /data-people[^-]/.test(g) && /data-person-invited="b2b2/.test(g) && /data-person-confirm="c3c3/.test(g) && /data-person="[0-9a-f]{64}"/.test(g),
      polish: plainText(pl.main()).indexOf("Nie udało się wczytać pełnej listy członków zespołu.") >= 0,
      once: (h.match(/data-people-unread/g) || []).length === 1 && />Try again</.test(h) && plainText(pl.main()).indexOf("Spróbuj ponownie") >= 0,
      again: await again(source),
    };
  };
  const real = await scenario(undefined);
  const PLANTS_OFF = process.env.ETIUDA_PLANTS === "off";
  const planted = PLANTS_OFF ? { off: "skipped" } : {};
  const plants = [
    ["tp-people-unread", 'S.people.unread = !r || !!r.error || (typeof r.reason === "string" && r.reason !== ""); /* plant:tp-people-unread */', "S.people.unread = false;", "said"],
    ["tp-people-unread-rows", 'S.people.unread = !r || !!r.error || (typeof r.reason === "string" && r.reason !== ""); /* plant:tp-people-unread */', "S.people.unread = false;", "nothingStale"],
  ];
  for (const [name, from, to, part] of PLANTS_OFF ? [] : plants) {
    const pl = pagePlanted(from, to);
    if (!pl) { planted[name] = "anchor"; continue; }
    const r = await scenario(pl);
    planted[name] = r[part] === false ? "red" : "held";
  }
  const parts = Object.assign({}, real, { plants: PLANTS_OFF || Object.values(planted).every((v) => v === "red") });
  check(Object.values(parts).every((x) => x === true),
    "si138 a people list the shell could not read whole is said on the Team screen in English and Polish, with no row, invitation or Join drawn"
    + " as current, and a whole list is drawn as before: " + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" ") + " " + JSON.stringify(planted));
});

/* ---- si139, invitePerson sends the person picked and keeps whom the service bound, that person alone ---- */
await leg("si139", async () => {
  const PICK = "c3".repeat(32), HANDLE = "d4".repeat(16);
  const run = async (CL, said, pick) => {
    let sent = null;
    const ask = async (route, bytes) => { sent = JSON.parse(Buffer.from(bytes).toString("utf8"));
      return { status: 200, bytes: Buffer.from(JSON.stringify(Object.assign({ ok: true, invite: HANDLE, until: NOW + 1 }, said))) }; };
    const r = await CL.invitePerson(ask, open, "ada@example.com", TEAM_ID, NOW, pick);
    return { r, sent };
  };
  const scenario = async (CL) => {
    const a = await run(CL, { person: PICK, name: "Ada" }, PICK), b = await run(CL, { person: "e5".repeat(32), name: "Someone" }, PICK);
    const typed = await run(CL, { person: PICK, name: "Ada" }, undefined);
    return {
      sent: !!a.sent && a.sent.person === PICK && !!typed.sent && !("person" in typed.sent),
      kept: a.r.ok === true && a.r.person === PICK && a.r.name === "Ada",
      othersDropped: b.r.ok === true && !("person" in b.r) && !("name" in b.r),
      typedKept: typed.r.ok === true && typed.r.person === PICK && typed.r.name === "Ada",
    };
  };
  const real = await scenario(C);
  const PLANTS_OFF = process.env.ETIUDA_PLANTS === "off";
  const planted = PLANTS_OFF ? { off: "skipped" } : {};
  const plants = [["invite-pick-sent", "pk ? { person: pk } : {}, namedLicence(open));", "namedLicence(open));", "sent"]];
  for (const [name, from, to, part] of PLANTS_OFF ? [] : plants) {
    const t = plantedTree(name, [[path.join("src", "licence-client.mjs"), from, to]]);
    if (!t) { planted[name] = "anchor"; continue; }
    const r = await scenario(await import(pathToFileURL(path.join(t, "src", "licence-client.mjs")).href + "?" + name));
    planted[name] = r[part] === false ? "red" : "held";
  }
  const parts = Object.assign({}, real, { plants: PLANTS_OFF || Object.values(planted).every((v) => v === "red") });
  check(Object.values(parts).every(Boolean), "si139 invitePerson sends the person picked, and keeps whom the service bound: from the search only that"
    + " person, typed the one it names: " + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" ") + " " + JSON.stringify(planted));
});

/* ---- si140, a full page of the longest legal rows reads whole ---- */
await leg("si140", async () => {
  /* 1000 members, each with a name of 128 astral characters (512 bytes) and an address of 254 three-byte characters (762 bytes), and 1000
     invitations beside them, as core.mjs memberList may answer one page. */
  const name = "\u{1D49C}".repeat(128), address = "€".repeat(254);
  const people = Array.from({ length: 1000 }, (_, i) => ({ person: i.toString(16).padStart(64, "0"), signedIn: "2026-11-11", added: true, name, address,
    team: TEAM_ID, seated: true, agent: true }));
  const invites = Array.from({ length: 1000 }, (_, i) => ({ invite: i.toString(16).padStart(32, "0"), team: TEAM_ID, until: NOW + 1, claimed: 0 }));
  const bytes = Buffer.from(JSON.stringify({ ok: true, people, asks: [], invites, notJoined: 0 }));
  const scenario = async (CL) => {
    const r = await CL.listPeople(async () => ({ status: 200, bytes }), open, NOW);
    return { over1MiB: bytes.length > 1024 * 1024 && bytes.length <= 2 * 1024 * 1024, whole: r.ok === true && r.people.length === 1000 && r.invites.length === 1000 };
  };
  const real = await scenario(C);
  const PLANTS_OFF = process.env.ETIUDA_PLANTS === "off";
  const planted = PLANTS_OFF ? { off: "skipped" } : {};
  const plants = [["list-answer-max", "LIST_ANSWER_MAX = 2 * 1024 * 1024;", "LIST_ANSWER_MAX = 1024 * 1024;", "whole"]];
  for (const [name, from, to, part] of PLANTS_OFF ? [] : plants) {
    const t = plantedTree(name, [[path.join("src", "licence-client.mjs"), from, to]]);
    if (!t) { planted[name] = "anchor"; continue; }
    const r = await scenario(await import(pathToFileURL(path.join(t, "src", "licence-client.mjs")).href + "?" + name));
    planted[name] = r[part] === false ? "red" : "held";
  }
  const parts = Object.assign({}, real, { plants: PLANTS_OFF || Object.values(planted).every((v) => v === "red") });
  check(Object.values(parts).every(Boolean), "si140 a full page of the longest legal rows, over 1 MiB, reads whole: "
    + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" ") + " bytes=" + bytes.length + " " + JSON.stringify(planted));
});

/* ---- si141, the Waiting card on a people list not read whole says so, with no row, count or seat line drawn as current ---- */
await leg("si141", async () => {
  const INV = [{ invite: "a1".repeat(16), address: "kit@example.com", at: NOW - 3600000, until: NOW + 86400000, claimed: 0 }];
  const list = (reason) => () => Promise.resolve(Object.assign({ people: JSON.parse(JSON.stringify(PEOPLE)), invites: JSON.parse(JSON.stringify(INV)), confirms: [] },
    reason ? { reason } : { error: null }));
  const card = (h) => { const at = h.indexOf("data-tp-waiting"); return at < 0 ? "" : h.slice(at, h.indexOf('<div class="gcard', at + 1) < 0 ? undefined : h.indexOf('<div class="gcard', at + 1)); };
  const scenario = async (source) => {
    const bad = card((await teamOn(SIGNED, { source, api: { peopleList: list("untrusted") } })).main());
    const good = card((await teamOn(SIGNED, { source, api: { peopleList: list("") } })).main());
    return {
      said: /data-people-unread>The list of team members could not be loaded in full\./.test(bad),
      nothingCurrent: !!bad && !/class="count"|data-person-invited|data-desk-full/.test(bad),
      wholeAsBefore: /class="count">1</.test(good) && /data-person-invited="a1a1/.test(good) && !/data-people-unread/.test(good),
    };
  };
  const real = await scenario(undefined);
  const PLANTS_OFF = process.env.ETIUDA_PLANTS === "off";
  const planted = PLANTS_OFF ? { off: "skipped" } : {};
  const plants = [["tp-waiting-unread", "const unread = !!(P && P.unread); /* plant:tp-waiting-unread */", "const unread = false;", "said"]];
  for (const [name, from, to, part] of PLANTS_OFF ? [] : plants) {
    const pl = pagePlanted(from, to);
    if (!pl) { planted[name] = "anchor"; continue; }
    const r = await scenario(pl);
    planted[name] = r[part] === false ? "red" : "held";
  }
  const parts = Object.assign({}, real, { plants: PLANTS_OFF || Object.values(planted).every((v) => v === "red") });
  check(Object.values(parts).every(Boolean), "si141 on a people list not read whole the Waiting card says so, with no row, count or seat line drawn as current,"
    + " and a whole list's card is as before: " + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" ") + " " + JSON.stringify(planted));
});

/* ---- si142 retired with one seat: the owner's naming field and the matches it read from the people list went with the naming, and the
   shell no longer reads that list for the owner's seats ---- */

/* ---- si143, each refusal of a managed invitation reaches the lead in its own sentence, never as the service unreached ---- */
await leg("si143", async () => {
  const thread = (verb) => Promise.resolve(verb === "teamFacts" ? { team: { id: TEAM_ID, epoch: 1, roster: [] } } : {});
  const SAID = {
    several: "Several accounts use this email address, so no one was invited.",
    gone: "This person can no longer be invited.",
    "not-signed-in": "No one was invited. An invitation needs a recent sign-in to Etiuda with this email address, on an account the organisation has given access to Etiuda.",
  };
  const refusedBy = (root, reason) => shell1017({ thread, root, routes: { "invite": { ok: false, reason } } }, async (sh) => {
    fs.writeFileSync(sh.file("licence-service.json"), JSON.stringify({ by: "signin", provider: "microsoft", signinCode: CODE1 }));
    fs.writeFileSync(sh.file("teams.json"), JSON.stringify({ format: 1, kind: "etiuda-studio-teams", teams: relayRow(TEAM_ID) }) + "\n");
    return refusedText(() => sh.ask("studio:person-invite", TEAM_DIR, "kit@example.com"));
  });
  const run = async (root) => {
    const out = {};
    for (const [reason, said] of Object.entries(SAID)) {
      const t = await refusedBy(root, reason);
      out[reason] = t.indexOf(said) >= 0 && t.indexOf("could not be reached") < 0;
    }
    return out;
  };
  const real = await run(ROOT);
  const PLANTS_OFF = process.env.ETIUDA_PLANTS === "off";
  const planted = PLANTS_OFF ? { off: "skipped" } : {};
  if (!PLANTS_OFF) {
    const t = plantedTree("invite-refusal-said", [[path.join("shell", "main.js"), 'inviteReasons.includes(a.reason) ? "invite-" + a.reason', '"" ? ""']]);
    planted["invite-refusal-said"] = !t ? "anchor" : (await run(t)).several === false ? "red" : "held";
  }
  const parts = Object.assign({}, real, { plants: PLANTS_OFF || Object.values(planted).every((v) => v === "red") });
  check(Object.values(parts).every(Boolean), "si143 each refusal of a managed invitation reaches the lead in its own sentence, never as the licence service"
    + " unreached: " + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" ") + " " + JSON.stringify(planted));
});

/* ---- si144, on a people list not read whole the Waiting card says so and draws no row ---- */
/* MOVED (the hand-carried link removed): was "keeps the team's own invitation links and requests"; the team holds no such row now, and a
   link or a tied request in the facts draws nothing. */
await leg("si144", async () => {
  const INV = [{ invite: "a1".repeat(16), address: "kit@example.com", at: NOW - 3600000, until: NOW + 86400000, claimed: 0 }];
  const list = (reason) => () => Promise.resolve(Object.assign({ people: JSON.parse(JSON.stringify(PEOPLE)), invites: JSON.parse(JSON.stringify(INV)), confirms: [] },
    reason ? { reason } : { error: null }));
  /* What an older shell might still hand the page: an invitation link and a tied request. Neither is drawn. */
  const facts = teamFacts({ invites: [{ id: "i-0c1d2e3f4a5b6c7d", person: "Kit", made: NOW - 7200000, expires: NOW + 86400000 }],
    requests: [{ id: "r-9a8b7c6d5e4f3a2b", name: "Lee", asked: "2026-11-30T10:00:00Z", tied: true }] });
  const card = (h) => { const at = h.indexOf("data-tp-waiting"); return at < 0 ? "" : h.slice(at, h.indexOf('<div class="gcard', at + 1) < 0 ? undefined : h.indexOf('<div class="gcard', at + 1)); };
  const scenario = async (source) => {
    const bad = card((await teamOn(SIGNED, { source, facts, api: { peopleList: list("untrusted") } })).main());
    return {
      said: /data-people-unread>The list of team members could not be loaded in full\./.test(bad),
      noTeamRows: !/data-invite=|data-act="invite-copy"|data-act="desk-refuse"/.test(bad),
      listRowsDropped: !!bad && !/class="count"|data-person-invited|data-person-confirm|data-desk-full/.test(bad),
    };
  };
  const real = await scenario(undefined);
  const PLANTS_OFF = process.env.ETIUDA_PLANTS === "off";
  const planted = PLANTS_OFF ? { off: "skipped" } : {};
  const plants = [];
  for (const [name, from, to, part] of PLANTS_OFF ? [] : plants) {
    const pl = pagePlanted(from, to);
    if (!pl) { planted[name] = "anchor"; continue; }
    const r = await scenario(pl);
    planted[name] = r[part] === false ? "red" : "held";
  }
  const parts = Object.assign({}, real, { plants: PLANTS_OFF || Object.values(planted).every((v) => v === "red") });
  check(Object.values(parts).every(Boolean), "si144 on a people list not read whole the Waiting card says so and draws no invitation link or request, and no"
    + " confirm, invitation from the list, count or seat line: " + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" ") + " " + JSON.stringify(planted));
});

/* ---- si145, a seat freed or an admission withdrawn asks for the grant at once ------------------------------------------------- */
/* A freed desk reaches the relay only in the next grant, which only a check brings: after Release seat and after the withdrawal
   pass the shell checks at once rather than at the next twelve hours, and a Free answered while a check is already out is followed by
   one more check once that one ends. The last check is stamped now, so only a forced check sends anything. */
const SHOWN_145 = "a5".repeat(16);
const run145 = async (root) => {
  const run = async (act, o = {}) => {
    const thread = (verb) => Promise.resolve(verb === "teamFacts" ? { team: { id: TEAM_ID, epoch: 1, roster: [] } } : {});
    const sh = await shellOn({ thread, root });
    const was = answer, sent = [];
    let hold = o.hold ? new Promise((r) => { o.release = r; }) : null;
    try {
      const pub = (await sh.mod.makeKey()).public;
      answer = async (url, init) => {
        const route = String(url).replace(/^.*\/v1\//, "");
        sent.push(route);
        if (route === "check" && hold) { const h = hold; hold = null; await h; }
        if (route === "seat/free") return { status: 200, body: JSON.stringify({ ok: true, people: [{ person: P_JAN, did: "done" }], seats: { held: 1, of: 4 } }) };
        if (route === "person/withdraw") return { status: 200, body: '{"ok":true}' };
        return { status: 404, body: "{}" };
      };
      fs.writeFileSync(sh.file("licence-service.json"), JSON.stringify({ by: "signin", provider: "microsoft", signinCode: CODE1, signinOwner: true, orgDesks: false,
        lead: pub, checked: Date.now(), tried: Date.now(), signinAdministers: [{ licence: SHOWN_145, name: "Harbour Ltd", role: "owner", held: 2, of: 4 }] }));
      await act(sh, sent, o);
      for (let i = 0; i < 200 && !checkAfter(sent, o.act); i++) await new Promise((r) => setTimeout(r, 10));
      return sent.filter((r) => r !== "seat/list" && r !== "person/list");
    } finally { if (o.release) o.release(); answer = was; sh.done(); }
  };
  /* Release seat on the Administration page, one part of studio:licence-people-act on the licence shown. */
  const freed = await run(async (sh) => { await sh.ask("studio:licence-people-act", "release", [P_JAN], SHOWN_145); }, { act: "seat/free" });
  const withdrawn = await run(async (sh) => {
    fs.writeFileSync(sh.file("team-people.json"), JSON.stringify({ [TEAM_ID]: { [PERSON_ADA]: { code: ADA, at: 1, removed: NOW, withdraw: true } } }));
    try { await sh.mod.watchOnce(); } catch { /* no team is watched here; the look's withdrawal pass is what is read */ }
    for (let i = 0; i < 200; i++) { const w = sh.mod.withdrawNow(); if (w) await w; else break; }
  }, { act: "person/withdraw" });
  /* Check now is out and unanswered when the Free is answered; the check it then asks waits for that one and runs after it. */
  const inFlight = await run(async (sh, sent, o) => {
    const now = sh.ask("studio:licence-check").catch(() => null);
    for (let i = 0; i < 200 && sent.indexOf("check") < 0; i++) await new Promise((r) => setTimeout(r, 10));
    await sh.ask("studio:licence-people-act", "release", [P_JAN], SHOWN_145);
    o.release();
    await now;
  }, { act: "seat/free", hold: true });
  return { seatFree: checkAfter(freed, "seat/free"), withdraw: checkAfter(withdrawn, "person/withdraw"),
    inFlight: inFlight.indexOf("check") === 0 && checkAfter(inFlight, "seat/free"), lists: JSON.stringify([freed, withdrawn, inFlight]) };
};
const checkAfter = (list, act) => list.indexOf(act) >= 0 && list.lastIndexOf("check") > list.indexOf(act);
await leg("si145", async () => {
  const out = await run145(ROOT);
  const planted = process.env.ETIUDA_PLANTS === "off" ? { off: "skipped" } : {};
  if (!planted.off) {
    const PLANTS_136 = [
      ["free-check-now", "if (A === \"release\") licenceOnce(true); /* plant:free-check-now */", "if (A === \"release\") void 0;", "seatFree"],
      ["withdraw-check-now", "  } finally { if (took) licenceOnce(true); } /* plant:withdraw-check-now */", "  } finally { }", "withdraw"],
      ["check-again", "if (!licenceAgain) licenceAgain = licenceRun.then(() => { licenceAgain = null; return licenceRun || licenceStart(true); }); /* plant:check-again */",
        "if (!licenceAgain) licenceAgain = licenceRun;", "inFlight"],
    ];
    for (const [name, from, to, part] of PLANTS_136) {
      const t = plantedTree(name, [[path.join("shell", "main.js"), from, to]]);
      const p = t ? await run145(t) : null;
      planted[name] = !t ? "anchor" : p[part] === false ? "red" : "held";
    }
  }
  const parts = { seatFree: out.seatFree, withdraw: out.withdraw, inFlight: out.inFlight, plants: !!planted.off || Object.values(planted).every((v) => v === "red") };
  check(Object.values(parts).every(Boolean), "si145 a lead seat freed, and an admission withdrawn by the pass, are each followed by a check at once, and a Free"
    + " answered while a check is out is followed by one more after it: " + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" ") + " " + out.lists
    + " " + JSON.stringify(planted));
});

/* ---- si152, a key's own proof: Account's Signed in on, and the shell's and client's keys/list and keys/end ------------------------- */
/* Every computer the account is signed in on, by platform and dates and never by name, each with Sign out: this computer's is the card's
   Sign out (acct-signout), another's asks the shell (licenceKeyEnd), whose answer is the list as it now stands or the row's refusal;
   the shell lists under this key, signed over keysListBytes; the client ends another key only with a fresh sign-in, signed over
   keysEndBytes with its token's hash and seed, and sends nothing without one. */
await leg("si152", async () => {
  const H1 = "a1".repeat(16), H2 = "b2".repeat(16), H3 = "c3".repeat(16);
  const KEYS = [{ key: H1, platform: "windows", signedIn: NOW - 3600000, seen: NOW - 60000, you: true },
    { key: H2, platform: "mac", signedIn: NOW - 5 * 86400000, seen: NOW - 2 * 86400000, you: false },
    { key: H3, platform: null, signedIn: NOW - 9 * 86400000, seen: NOW - 9 * 86400000, you: false }];
  const listed = { error: null, keys: KEYS };
  const ok = await studio(SIGNED, { api: { licenceKeys: () => Promise.resolve(listed),
    licenceKeyEnd: () => Promise.resolve({ error: null, keys: [KEYS[0], KEYS[2]], ended: true, endReason: "" }) } });
  const before = ok.sx(), beforeText = plainText(before);
  /* MOVED: the row's Sign out asks first (si169); its bubble's sends it. */
  await ok.press("key-end", { "data-v": H2 });
  await ok.press("key-end-go", { "data-v": H2 });
  const after = ok.sx();
  const no = await studio(SIGNED, { api: { licenceKeys: () => Promise.resolve(listed),
    licenceKeyEnd: () => Promise.resolve({ error: null, keys: KEYS, ended: false, endReason: "fresh" }) } });
  await no.press("key-end", { "data-v": H3 });
  await no.press("key-end-go", { "data-v": H3 });
  const refused = no.sx();
  /* The wait is Account's own card, with Cancel and the page's link in it; what came back is said on the row, a cancel not at all. */
  const waitFor = async (reply, lang) => {
    let give = null;
    const s = await studio(SIGNED, { lang: lang || "en", api: { licenceKeys: () => Promise.resolve(listed), licenceSignInStop: () => Promise.resolve({ stopped: true }), licenceKeyEnd: () => new Promise((r) => { give = r; }) } });
    await s.press("key-end", { "data-v": H3 });
    const going = s.press("key-end-go", { "data-v": H3 });
    await new Promise((r) => setTimeout(r, 0));
    const waits = s.sx(); give(reply); await going;
    return { waits, then: s.sx() };
  };
  const SENT = { frame: "The licence service did not confirm that the computer was signed out. Try again.", vars: {}, why: "unreached" };
  const lost = await waitFor({ error: null, keys: KEYS, ended: false, endReason: "unreached", endSaid: SENT }), lostPl = await waitFor({ error: null, keys: KEYS, ended: false, endReason: "unreached", endSaid: SENT }, "pl");
  const stopped = await waitFor({ error: null, keys: KEYS, ended: false, endReason: "signin-cancelled", endSaid: null });
  const away = await waitFor({ error: null, keys: KEYS.slice(0, 2), ended: false, endReason: "unreached", endSaid: SENT });
  const pl = await studio(SIGNED, { lang: "pl", api: { licenceKeys: () => Promise.resolve(listed) } });
  const plText = plainText(pl.sx());
  const unsigned = await studio(UNSIGNED, { api: { licenceKeys: () => Promise.resolve(listed) } });
  const rowOf = (html, k) => { const at = html.indexOf('data-key-row="' + k + '"'); return at < 0 ? "" : html.slice(at, html.indexOf('data-key-row="', at + 20) > 0 ? html.indexOf('data-key-row="', at + 20) : at + 900); };
  /* The shell: keys/list under this key, signed; an end that names no handle sends no keys/end. */
  const sh = await shellOn({ env: { STUDIO_TEST_RELAY_SYNC: "none" } });
  const was = answer, sent = [];
  answer = async (url, init) => {
    const route = String(url).replace(/^.*\/v1\//, "");
    sent.push({ route, body: init && init.body ? JSON.parse(Buffer.from(init.body).toString("utf8")) : null });
    return route === "keys/list" ? { status: 200, body: JSON.stringify({ ok: true, keys: KEYS.map((k) => Object.assign({}, k, { you: k.you || undefined })) }) } : { status: 404, body: "{}" };
  };
  let shellList = null, shellBad = null, shellSaid = {}, pub = "";
  try {
    await sh.mod.makeKey();
    pub = JSON.parse(fs.readFileSync(sh.file("signing-key.json"), "utf8")).public || "";
    fs.writeFileSync(sh.file("licence-service.json"), JSON.stringify({ by: "signin", provider: "microsoft", licenceRef: "5e".repeat(16) }));
    shellList = await sh.ask("studio:licence-keys");
    shellBad = await sh.ask("studio:licence-key-end", "not-a-handle");
    for (const r of ["signin-timeout", "token", "unreached", "fault", "signin-cancelled", "fresh"]) { const x = await sh.mod.keyEndSaid(r); shellSaid[r] = x && x.frame; }
  } finally { answer = was; sh.done(); }
  const keyOf = (hex) => crypto.createPublicKey({ key: Buffer.concat([Buffer.from("302a300506032b6570032100", "hex"), Buffer.from(String(hex), "hex")]), format: "der", type: "spki" });
  const lb = (sent.find((x) => x.route === "keys/list") || {}).body;
  const listSigned = !!lb && lb.lead === pub && crypto.verify(null, Buffer.from(Q.keysListBytes({ lead: lb.lead, t: lb.t })), keyOf(pub), Buffer.from(String(lb.sig), "hex"));
  /* The client: another key without a fresh sign-in sends nothing; with one, its token's hash and seed are signed. */
  const posted = [];
  const ask = async (route, bytes) => { posted.push({ route, body: JSON.parse(Buffer.from(bytes).toString("utf8")) }); return { status: 200, bytes: Buffer.from('{"ok":true,"ended":true}') }; };
  const bare = await C.keyEnd(ask, open, H2, NOW);
  const bareSent = posted.length;
  const fresh = await C.keyEnd(ask, open, H2, NOW, { provider: "microsoft", idToken: "header.payload.sig", seed: "5a".repeat(32) });
  const fb = posted[0] ? posted[0].body : {};
  const freshSigned = !!fb.sig && crypto.verify(null, Buffer.from(Q.keysEndBytes({ key: H2, lead: open.public, t: NOW, provider: "microsoft",
    tokenHash: await Q.tokenHash("header.payload.sig"), seed: "5a".repeat(32) })), keyOf(open.public), Buffer.from(fb.sig, "hex"));
  const parts = {
    /* MOVED (the designer's notes of 15 December): Computers in the Catalog & data form, its column heads, this computer marked with no Sign
       out of its own (the card's Sign out stands above), another's Sign out on its row (was Signed in on, this one's row holding the card's). */
    rows: /data-computers/.test(before) && (before.match(/data-key-row="/g) || []).length === 3 && beforeText.indexOf("Where this account is signed in to Etiuda Studio.") >= 0
      && beforeText.indexOf("Last used") >= 0,
    thisOne: /data-key-you/.test(rowOf(before, H1)) && !/<button/.test(rowOf(before, H1).slice(0, rowOf(before, H1).indexOf("</div>"))) && plainText(rowOf(before, H1)).indexOf("Windows") >= 0
      && plainText(rowOf(before, H1)).indexOf("This computer") >= 0 && /data-act="acct-signout"/.test(before),
    others: /data-act="key-end" data-v="b2/.test(rowOf(before, H2)) && plainText(rowOf(before, H2)).indexOf("macOS") >= 0
      && plainText(rowOf(before, H3)).indexOf("Computer") >= 0,
    noName: [os.hostname(), "DESKTOP-"].every((n) => beforeText.indexOf(n) < 0),
    ended: ok.calls.includes("licenceKeyEnd:" + H2) && (after.match(/data-key-row="/g) || []).length === 2 && plainText(after).indexOf("That computer is signed out.") >= 0,
    waits: /data-signin-account/.test(lost.waits) && plainText(lost.waits).indexOf("Finish signing in in the browser") >= 0 && /data-act="signin-stop"/.test(lost.waits),
    said: plainText(rowOf(lost.then, H3)).indexOf(SENT.frame) >= 0 && !/data-act="signin-stop"/.test(lost.then) && plainText(rowOf(lostPl.then, H3)).indexOf("Usługa licencji nie potwierdziła wylogowania komputera.") >= 0,
    cancelled: !/data-key-refused|data-key-ended/.test(stopped.then), gone: /data-key-ended/.test(away.then) && !/data-key-refused/.test(away.then),
    reasons: /within five minutes/.test(shellSaid["signin-timeout"]) && /was not accepted/.test(shellSaid.token) && shellSaid.unreached === SENT.frame && shellSaid.fault === SENT.frame && shellSaid["signin-cancelled"] === null && shellSaid.fresh === null,
    refused: /data-key-refused/.test(rowOf(refused, H3)) && plainText(refused).indexOf("Signing it out needs a fresh sign-in in the browser.") >= 0,
    polish: plText.indexOf("Komputery, na których to konto jest zalogowane w Etiudzie Studio.") >= 0 && plText.indexOf("Ten komputer") >= 0,
    notSignedIn: !/data-computers/.test(unsigned.sx()),
    shell: !!shellList && Array.isArray(shellList.keys) && shellList.keys.length === 3 && shellList.keys[0].you === true && listSigned
      && !!shellBad && shellBad.ended === false && !sent.some((x) => x.route === "keys/end"),
    client: bare.ok === false && bare.reason === "fresh" && bareSent === 0 && fresh.ok === true && posted.length === 1 && posted[0].route === "keys/end"
      && fb.key === H2 && fb.provider === "microsoft" && fb.seed === "5a".repeat(32) && freshSigned,
  };
  check(Object.values(parts).every(Boolean), "si152 Account's Computers (MOVED from Signed in on) lists every computer by platform and dates, never by name, this one marked with no Sign out of its own and another's"
    + " asking the shell, the list as it now stands after, a refusal on its row, Polish too; the shell lists under this key signed; the client ends another key only with a fresh"
    + " sign-in, signed with its token's hash and seed: " + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" "));
});

/* ---- si153, one place for the person's computers: the Computers count folds into Signed in on --------------------------------- */
/* The service's list where it was read is the count and the rows, under one heading; unread, the person's store's Studios are the count
   in that same row; neither, no row; and no Computers row anywhere. */
await leg("si153", async () => {
  const STORE3 = { computers: 4, others: [{ kind: "studio" }, { kind: "studio" }, { kind: "desk" }] };
  const KEYS = [{ key: "a1".repeat(16), platform: "windows", signedIn: NOW - 3600000, seen: NOW - 60000, you: true },
    { key: "b2".repeat(16), platform: "linux", signedIn: NOW - 86400000, seen: NOW - 86400000, you: false }];
  const listed = await studio(Object.assign({}, SIGNED, { store: STORE3 }), { api: { licenceKeys: () => Promise.resolve({ error: null, keys: KEYS }) } });
  const unread = await studio(Object.assign({}, SIGNED, { store: STORE3 }), { api: { licenceKeys: () => Promise.resolve({ error: null, keys: [], reason: "unreached" }) } });
  const none = await studio(Object.assign({}, SIGNED, { store: { computers: 0, others: [] } }), { api: { licenceKeys: () => Promise.resolve({ error: null, keys: [] }) } });
  const pl = await studio(Object.assign({}, SIGNED, { store: STORE3 }), { lang: "pl", api: { licenceKeys: () => Promise.resolve({ error: null, keys: KEYS }) } });
  const a = listed.sx(), b = unread.sx(), c = none.sx(), p = pl.sx();
  /* MOVED (the designer's notes of 15 December): the count is the person's card's Computers cell, the list the Computers card (was one Signed in on
     row holding both). The service's list where read is the count and the rows; unread, the store's Studios the count and no rows; neither, neither. */
  const cellOf = (h) => { const m = /data-row="computers"(?: title="[^"]*")?><small>([^<]*)<\/small><span>([^<]*)</.exec(h); return m ? plainText(m[1]) + "=" + m[2] : ""; };
  const parts = {
    oneListed: cellOf(a) === "Computers with Studio=2\u00a0of\u00a03" && (a.match(/data-computers/g) || []).length === 1 && (a.match(/data-key-row="/g) || []).length === 2,
    oneUnread: cellOf(b) === "Computers with Studio=3\u00a0of\u00a03" && !/data-computers|data-key-row="/.test(b),
    noneNoRow: cellOf(c) === "" && !/data-computers/.test(c),
    polish: cellOf(p) === "Komputery ze Studiem=2\u00a0z\u00a03" && plainText(p).indexOf("Komputery, na których to konto jest zalogowane w Etiudzie Studio.") >= 0,
  };
  check(Object.values(parts).every(Boolean), "si153 the person's computers (MOVED, the designer's notes of 15 December): the count in the card's Computers cell, the service's list"
    + " its count and rows, unread the store's Studios its count and no list, neither no cell; Polish too: " + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" "));
});

/* ---- si154, a Sign out the service did not take: said, and asked again at each connection until the service has ended that key ---- */
/* The key is kept aside under a name no clear takes; Account says the service has not been told; a check while it is still not reached
   keeps it; the next check the service answers sends keys/end signed under that kept key, after the key file itself is gone, and the copy
   and the line go. */
await leg("si154", async () => {
  const sh = await shellOn({ env: { STUDIO_TEST_RELAY_SYNC: "none" } });
  const was = answer, sent = [];
  let up = false;
  answer = async (url, init) => {
    const route = String(url).replace(/^.*\/v1\//, "");
    sent.push({ route, up, body: init && init.body ? JSON.parse(Buffer.from(init.body).toString("utf8")) : null });
    return route === "keys/end" && up ? { status: 200, body: '{"ok":true,"ended":true}' } : { status: 503, body: '{"ok":false,"reason":"unreached"}' };
  };
  let out = null, owedAfterOut = [], owedAfterMiss = [], owedAfterTaken = [], pub = "", after = null;
  const owed = () => fs.readdirSync(path.dirname(sh.file("x"))).filter((n) => /^key-end-owed-/.test(n));
  try {
    await sh.mod.makeKey();
    pub = JSON.parse(fs.readFileSync(sh.file("signing-key.json"), "utf8")).public || "";
    fs.writeFileSync(sh.file("licence-service.json"), JSON.stringify({ by: "signin", provider: "microsoft", licenceRef: "5e".repeat(16) }));
    out = await sh.ask("studio:licence-signout");
    owedAfterOut = owed();
    try { await sh.ask("studio:licence-check"); } catch { /* the check's own refusal; the owed end was asked first */ }
    owedAfterMiss = owed();
    /* The clear at the next start takes the key file; the copy stays. */
    fs.renameSync(sh.file("signing-key.json"), sh.file("gone-key.json.bak"));
    up = true;
    try { await sh.ask("studio:licence-check"); } catch { /* as above */ }
    owedAfterTaken = owed();
    after = await sh.ask("studio:licence");
  } finally { answer = was; sh.done(); }
  const keyOf = (hex) => crypto.createPublicKey({ key: Buffer.concat([Buffer.from("302a300506032b6570032100", "hex"), Buffer.from(String(hex), "hex")]), format: "der", type: "spki" });
  const ends = sent.filter((x) => x.route === "keys/end"), last = ends.length ? ends[ends.length - 1] : null;
  const signedLast = !!last && last.up && last.body.key === pub && last.body.lead === pub
    && crypto.verify(null, Buffer.from(Q.keysEndBytes({ key: pub, lead: pub, t: last.body.t })), keyOf(pub), Buffer.from(String(last.body.sig), "hex"));
  const line = "Signed out on this computer. Until Studio next connects, the licence service still counts it as signed in.";
  const page = await studio(Object.assign({}, HELD0, { keyEndOwed: true })), quiet = await studio(HELD0);
  const pl = await studio(Object.assign({}, HELD0, { keyEndOwed: true }), { lang: "pl" });
  const parts = {
    signedOut: !!out && !out.error && out.by === null && out.keyEndOwed === true,
    kept: owedAfterOut.length === 1 && owedAfterOut[0] === "key-end-owed-" + pub.slice(0, 16) + ".json",
    retriedKept: owedAfterMiss.length === 1 && ends.filter((x) => !x.up).length >= 2,
    taken: signedLast && owedAfterTaken.length === 0 && !!after && after.keyEndOwed === false,
    page: plainText(page.sx()).indexOf(line) >= 0 && /data-signout-key/.test(page.sx()) && plainText(quiet.sx()).indexOf(line) < 0,
    polish: plainText(pl.sx()).indexOf("usługa licencji nadal uznaje ten komputer za zalogowany.") >= 0,
  };
  check(Object.values(parts).every(Boolean), "si154 a Sign out the licence service did not take is said in Account and keeps the key aside; each check asks keys/end again, a"
    + " miss keeping it, and the one the service takes, signed under the kept key after the key file is gone, ends it and the line; Polish too: "
    + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" ") + " ends=" + ends.length);
});

/* ---- si155, a kept key the keyring will not open just now stays for the next check; one no try can open goes ------------------- */
/* The keyring refusing to open the kept key's secret (a locked session) keeps the copy, and the next check with the keyring open ends the
   key at the service and lets it go; a copy that is no key file at all goes at the first check. */
await leg("si155", async () => {
  let locked = false, up = false;
  const storage = { isEncryptionAvailable: () => true, encryptString: (t) => Buffer.from(t),
    decryptString: (b) => { if (locked) throw new Error("the keyring is locked"); return String(b); } };
  const sh = await shellOn({ env: { STUDIO_TEST_RELAY_SYNC: "none" }, storage });
  const was = answer, sent = [];
  answer = async (url, init) => {
    const route = String(url).replace(/^.*\/v1\//, "");
    sent.push({ route, up, locked, body: init && init.body ? JSON.parse(Buffer.from(init.body).toString("utf8")) : null });
    return route === "keys/end" && up ? { status: 200, body: '{"ok":true,"ended":true}' } : { status: 503, body: '{"ok":false,"reason":"unreached"}' };
  };
  const JUNK = "key-end-owed-" + "0".repeat(16) + ".json";
  const owed = () => fs.readdirSync(path.dirname(sh.file("x"))).filter((n) => /^key-end-owed-/.test(n)).sort();
  let pub = "", afterOut = [], afterLocked = [], afterOpen = [];
  try {
    await sh.mod.makeKey();
    pub = JSON.parse(fs.readFileSync(sh.file("signing-key.json"), "utf8")).public || "";
    fs.writeFileSync(sh.file("licence-service.json"), JSON.stringify({ by: "signin", provider: "microsoft", licenceRef: "5e".repeat(16) }));
    up = true;
    locked = true;
    await sh.ask("studio:licence-signout");
    afterOut = owed();
    fs.writeFileSync(sh.file(JUNK), "{}\n");
    try { await sh.ask("studio:licence-check"); } catch { /* the check's own refusal */ }
    afterLocked = owed();
    locked = false;
    try { await sh.ask("studio:licence-check"); } catch { /* as above */ }
    afterOpen = owed();
  } finally { answer = was; sh.done(); }
  const mine = "key-end-owed-" + pub.slice(0, 16) + ".json";
  const ends = sent.filter((x) => x.route === "keys/end");
  const parts = {
    keptAtOut: afterOut.length === 1 && afterOut[0] === mine,
    keptWhileLocked: afterLocked.length === 1 && afterLocked[0] === mine && !ends.some((x) => x.locked),
    junkGone: afterLocked.indexOf(JUNK) < 0,
    takenOnceOpen: afterOpen.length === 0 && ends.length === 1 && !ends[0].locked && ends[0].body.key === pub,
  };
  check(Object.values(parts).every(Boolean), "si155 a kept key whose secret the keyring will not open just now stays for the next check, which ends it once"
    + " the keyring opens; a copy that is no key file goes at once: " + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" ") + " ends=" + ends.length);
});

/* ---- si156, a kept key another program holds open stays for the next check; one that is no JSON goes --------------------------- */
await leg("si156", async () => {
  let up = false;
  const sh = await shellOn({ env: { STUDIO_TEST_RELAY_SYNC: "none" } });
  const was = answer, sent = [];
  answer = async (url, init) => {
    const route = String(url).replace(/^.*\/v1\//, "");
    sent.push({ route, up });
    return route === "keys/end" && up ? { status: 200, body: '{"ok":true,"ended":true}' } : { status: 503, body: '{"ok":false,"reason":"unreached"}' };
  };
  const JUNK = "key-end-owed-" + "1".repeat(16) + ".json";
  const owed = () => fs.readdirSync(path.dirname(sh.file("x"))).filter((n) => /^key-end-owed-/.test(n)).sort();
  const realRead = fs.readFileSync;
  let pub = "", afterBusy = [], afterFree = [], busyHit = 0;
  try {
    await sh.mod.makeKey();
    pub = JSON.parse(fs.readFileSync(sh.file("signing-key.json"), "utf8")).public || "";
    fs.writeFileSync(sh.file("licence-service.json"), JSON.stringify({ by: "signin", provider: "microsoft", licenceRef: "5e".repeat(16) }));
    await sh.ask("studio:licence-signout");
    fs.writeFileSync(sh.file(JUNK), "not json at all\n");
    up = true;
    const mine = "key-end-owed-" + pub.slice(0, 16) + ".json";
    /* The copy held open by another program: every read of it refused, as Windows answers EBUSY. */
    fs.readFileSync = function (f, ...rest) {
      if (path.basename(String(f)) === mine) { busyHit++; const e = new Error("EBUSY: resource busy or locked, open '" + f + "'"); e.code = "EBUSY"; throw e; }
      return realRead.call(fs, f, ...rest);
    };
    try { await sh.ask("studio:licence-check"); } catch { /* the check's own refusal */ } finally { fs.readFileSync = realRead; }
    afterBusy = owed();
    try { await sh.ask("studio:licence-check"); } catch { /* as above */ }
    afterFree = owed();
  } finally { fs.readFileSync = realRead; answer = was; sh.done(); }
  const mine = "key-end-owed-" + pub.slice(0, 16) + ".json";
  const ends = sent.filter((x) => x.route === "keys/end" && x.up);
  const parts = {
    keptWhileBusy: busyHit > 0 && afterBusy.indexOf(mine) >= 0,
    junkGone: afterBusy.indexOf(JUNK) < 0,
    takenOnceFree: afterFree.length === 0 && ends.length === 1,
  };
  check(Object.values(parts).every(Boolean), "si156 a kept key another program holds open stays for the next check, which ends it once it reads; a copy"
    + " that is no JSON goes: " + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" ") + " ends=" + ends.length);
});

/* RETIRED with the hand-carried link: si148's request to join a team as a teammate (the shell's half) and si149 (the page's half). */
/* ---- si147, another lead's invitation standing is refused with that lead named, where the service gives a name ---- */
await leg("si147", async () => {
  const thread = (verb) => Promise.resolve(verb === "teamFacts" ? { team: { id: TEAM_ID, epoch: 1, roster: [] } } : {});
  const NAMED = "Another team leader on this licence, Ada Lead, has already invited this address, so this invitation was not made.";
  const PLAIN = "Another team leader on this licence has already invited this address, so this invitation was not made.";
  const refusedBy = (root, body) => shell1017({ thread, root, routes: { "invite": body } }, async (sh) => {
    fs.writeFileSync(sh.file("licence-service.json"), JSON.stringify({ by: "signin", provider: "microsoft", signinCode: CODE1 }));
    fs.writeFileSync(sh.file("teams.json"), JSON.stringify({ format: 1, kind: "etiuda-studio-teams", teams: relayRow(TEAM_ID) }) + "\n");
    return refusedText(() => sh.ask("studio:person-invite", TEAM_DIR, "kit@example.com"));
  });
  const run = async (root) => {
    const named = await refusedBy(root, { ok: false, reason: "already-invited", lead: "ab".repeat(32), name: "Ada Lead" });
    const nameless = await refusedBy(root, { ok: false, reason: "already-invited", lead: "ab".repeat(32), name: null });
    return { named: named.indexOf(NAMED) >= 0, nameless: nameless.indexOf(PLAIN) >= 0 && nameless.indexOf("could not be reached") < 0 };
  };
  const real = await run(ROOT);
  const PLANTS_OFF = process.env.ETIUDA_PLANTS === "off";
  const planted = PLANTS_OFF ? { off: "skipped" } : {};
  if (!PLANTS_OFF) for (const [name, file, from, to] of [
    ["invite-held-said", path.join("shell", "main.js"), 'a.reason === "already-invited" && a.name) throw', 'a.reason === "already-invited" && false) throw'],
    ["client-invite-held", path.join("src", "licence-client.mjs"), 'no.name = textOr(json.name.trim(), 128); /* plant:client-invite-held */', ""],
  ]) {
    const t = plantedTree(name, [[file, from, to]]);
    planted[name] = !t ? "anchor" : (await run(t)).named === false ? "red" : "held";
  }
  const parts = Object.assign({}, real, { plants: PLANTS_OFF || Object.values(planted).every((v) => v === "red") });
  check(Object.values(parts).every(Boolean), "si147 an invitation refused because another lead's stands names that lead where the service gives a name,"
    + " and says the unnamed sentence where it gives none: " + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" ") + " " + JSON.stringify(planted));
});

/* ---- si148, another account on a key that leads on a running paid licence through someone else (the service's keyHeld) ------------------- */
await leg("si148", async () => {
  const HEAD = "This computer's team licence belongs to another account.";
  const LINE = "Sign in with that account instead. To use this one here, first sign out, from the Menu, under Settings, then Account.";
  const UI = path.join("ui", "settings-and-signin.js");
  const run = async (root) => {
    const CC = await import(pathToFileURL(path.join(root, "src", "licence-client.mjs")).href);
    const reason = (await CC.signIn(async () => ({ status: 409, bytes: Buffer.from(JSON.stringify({ ok: false, reason: "other-account" })) }), open, "microsoft",
      jwt({ sub: "x" }), NOW, "ab".repeat(32))).reason;
    const mainText = fs.readFileSync(path.join(root, "shell", "main.js"), "utf8");
    const frame = (/"signin-other-account": "([^"]*)"/.exec(mainText) || [])[1] || "";
    const source = Object.assign({ "ui/app.js": APP }, { "ui/settings-and-signin.js": fs.readFileSync(path.join(root, UI), "utf8") });
    const door = async (lang) => {
      const d = await studio(HELD0, { lang, source, api: { licenceSignIn: () => Promise.resolve({ error: "x", said: { frame: frame || "x", vars: {}, why: reason } }) } });
      await d.press("lic-signin", { "data-v": "microsoft" });
      const m = /<p class="lede" data-signin-fact>([^<]*)<\/p>/.exec(d.main());
      return m ? plainText(m[1]).trim() : "";
    };
    const en = await door("en"), pl = await door("pl");
    return { client: reason === "signin-other-account", shell: frame === HEAD + " " + LINE && !!tableSaid(frame).pl,
      drawn: en === HEAD + " " + LINE, polish: pl === tableSaid(HEAD).pl + " " + tableSaid(LINE).pl, apart: pl !== en };
  };
  const real = await run(ROOT);
  const PLANTS_OFF = process.env.ETIUDA_PLANTS === "off";
  const planted = PLANTS_OFF ? { off: "skipped" } : {};
  if (!PLANTS_OFF) for (const [name, file, from, to, part] of [
    ["other-account-client", path.join("src", "licence-client.mjs"), '"other-account": "signin-other-account", ', "", "client"],
    ["other-account-fact", UI, 'if (f.why === "signin-other-account") return [T("' + HEAD + '"), T("' + LINE + '")]; /* plant:other-account-fact */', "", "drawn"],
  ]) {
    const t = plantedTree(name, [[file, from, to]]);
    planted[name] = !t ? "anchor" : (await run(t))[part] === false ? "red" : "held";
  }
  const parts = Object.assign({}, real, { plants: PLANTS_OFF || Object.values(planted).every((v) => v === "red") });
  check(Object.values(parts).every(Boolean), "si148 the service's \"other-account\" is the client's signin-other-account, which the shell and the door say as"
    + " this computer's team licence belonging to another account, unnamed, in English and in Polish: " + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" ")
    + " " + JSON.stringify(planted));
});

/* ---- si157, a person removed from the licence (the service's person/remove): its "removed" at a sign-in is the client's own reason,
   signin-removed, which the shell and the door say in its own words, English and Polish; at a lapsed renewal the client keeps
   signinRemoved beside the ask, so Account says why in place of the renewal's line. Never a generic refusal. ----------------------------- */
await leg("si157", async () => {
  const HEAD = "An administrator has removed you from this licence.", LINE = "To work on it again, ask them to add you back.";
  const UI = path.join("ui", "settings-and-signin.js");
  const run = async (root) => {
    const CC = await import(pathToFileURL(path.join(root, "src", "licence-client.mjs")).href);
    const refused = async () => ({ status: 403, bytes: Buffer.from(JSON.stringify({ ok: false, reason: "removed" })) });
    const at = (await CC.signIn(refused, open, "microsoft", jwt({ sub: "x" }), NOW, "ab".repeat(32))).reason;
    standIn(MS, { renew: { ok: false, reason: "removed" } });
    const st = { by: "signin", provider: "microsoft", lead: open.public, checked: NOW - 1000, tried: NOW - 1000, refreshSealed: CC.sealRefresh(vaultOn, RAW_REFRESH) };
    let lapsed = null;
    try { lapsed = await CC.afterCheck(Object.assign({ tokenAsk: wire.identityRequest, ask: wire.licenceRequest, seal: (t) => CC.sealRefresh(vaultOn, t),
      unseal: (x) => vaultOn.open(Buffer.from(String(x), "base64")) }), MS, { ok: false, reason: "signin" }, st, open, () => NOW); } catch { lapsed = null; }
    const mainText = fs.readFileSync(path.join(root, "shell", "main.js"), "utf8");
    const frame = (/"signin-removed": "([^"]*)"/.exec(mainText) || [])[1] || "";
    const source = Object.assign({ "ui/app.js": APP }, { "ui/settings-and-signin.js": fs.readFileSync(path.join(root, UI), "utf8") });
    const door = async (lang) => {
      const d = await studio(HELD0, { lang, source, api: { licenceSignIn: () => Promise.resolve({ error: "x", said: { frame: frame || "x", vars: {}, why: at } }) } });
      await d.press("lic-signin", { "data-v": "microsoft" });
      const m = /<p class="lede" data-signin-fact>([^<]*)<\/p>/.exec(d.main());
      return m ? plainText(m[1]).trim() : "";
    };
    const en = await door("en"), pl = await door("pl");
    return { client: at === "signin-removed", renewal: !!lapsed && !!lapsed.state && lapsed.state.signinRemoved === true && lapsed.state.signinAsk === true,
      shell: frame === HEAD + " " + LINE && !!tableSaid(frame).pl, drawn: en === HEAD + " " + LINE, polish: pl === tableSaid(HEAD).pl + " " + tableSaid(LINE).pl && pl !== en };
  };
  const real = await run(ROOT);
  const PLANTS_OFF = process.env.ETIUDA_PLANTS === "off";
  const planted = PLANTS_OFF ? { off: "skipped" } : {};
  if (!PLANTS_OFF) for (const [name, file, from, to, part] of [
    ["client-removed", path.join("src", "licence-client.mjs"), ' removed: "signin-removed",', "", "client"],
    ["c1-removed", path.join("src", "licence-client.mjs"), 'if (r.answer && r.answer.reason === "signin-removed") next.signinRemoved = true; /* plant:c1-removed */', "", "renewal"],
    ["removed-fact", UI, 'if (f.why === "signin-removed") return [T("' + HEAD + '"), T("' + LINE + '")];', "", "drawn"],
  ]) {
    const t = plantedTree(name, [[file, from, to]]);
    planted[name] = !t ? "anchor" : (await run(t))[part] === false ? "red" : "held";
  }
  const parts = Object.assign({}, real, { plants: PLANTS_OFF || Object.values(planted).every((v) => v === "red") });
  check(Object.values(parts).every(Boolean), "si157 the service's \"removed\" at a sign-in is the client's signin-removed, said by the shell and the door in its own"
    + " words, English and Polish, and at a lapsed renewal kept as signinRemoved beside the ask: " + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" ")
    + " " + JSON.stringify(planted));
});

/* ---- si158, the licence an act names: a key the shell opened with `licence` (shell/main.js administered) names it on every act that may
   name one, the field sent and signed as the bytes' last line; a key opened with none sends none, the bytes as before. ------------------- */
await leg("si158", async () => {
  const sent = [];
  const ask = async (route, bytes) => { sent.push({ route, body: JSON.parse(Buffer.from(bytes).toString("utf8")) }); return { status: 200, bytes: Buffer.from(JSON.stringify({ ok: true, seats: [] })) }; };
  const REF = "6a".repeat(16), opened = Object.assign({}, open, { licence: REF });
  try { await C.seatList(ask, opened, NOW); await C.setOrgDesks(ask, opened, true, NOW + 1); await C.seatList(ask, open, NOW + 2); } catch { /* judged below */ }
  const pub = crypto.createPublicKey({ key: Buffer.concat([Buffer.from("302a300506032b6570032100", "hex"), Buffer.from(open.public, "hex")]), format: "der", type: "spki" });
  const holds = (b, bytes) => !!b && !!b.sig && crypto.verify(null, Buffer.from(bytes), pub, Buffer.from(b.sig, "hex"));
  const [l, s1, l0] = sent.map((x) => x.body);
  /* MOVED (the seats' list a page at a time): the list's first page signs `page` "" before t. */
  const parts = { listNamed: !!l && l.licence === REF && holds(l, Q.seatListBytes({ lead: open.public, t: NOW, page: "", licence: REF })),
    setNamed: !!s1 && s1.licence === REF && holds(s1, Q.licenceSetBytes({ orgDesks: true, lead: open.public, t: NOW + 1, licence: REF })),
    noneUnnamed: !!l0 && l0.licence === undefined && holds(l0, Q.seatListBytes({ lead: open.public, t: NOW + 2, page: "" })) };
  check(Object.values(parts).every(Boolean), "si158 a key opened with its licence names it on an act, sent and signed as the last line, and one opened with none"
    + " sends none: " + JSON.stringify(parts));
});

/* ---- si159, an administrator with no seat: the service's answer of no licence and no grant, only what they administer, marks the sign-in
   (keepWho signinSeatless), and its Sign out ends the key at the service and sets what is here aside for the person, as any other
   does (moved: was "clears this computer"). ------------------------------------------------------------------------------------------------------------- */
await leg("si159", async () => {
  const ADM = [{ licence: "7b".repeat(16), name: "Acme", role: "coadmin", held: 2, of: 5 }];
  const seatless = C.keepWho({}, { ok: true, licence: null, grant: null, me: CODE1, owner: false, administers: ADM });
  const ended = C.keepWho({}, { ok: true, licence: null, grant: null, ended: "expired", me: CODE1, administers: ADM });
  const later = C.keepWho(seatless, { ok: true, me: CODE1 });
  const run = async (state) => {
    const sh = await shellOn({ env: { STUDIO_TEST_RELAY_SYNC: "none" } });
    const was = answer, sent = [];
    answer = async (url, init) => {
      const route = String(url).replace(/^.*\/v1\//, "");
      sent.push({ route, body: init && init.body ? JSON.parse(Buffer.from(init.body).toString("utf8")) : null });
      return route === "keys/end" ? { status: 200, body: '{"ok":true,"ended":true}' } : { status: 503, body: '{"ok":false,"reason":"unreached"}' };
    };
    let out = null, pub = "", aside = false;
    try {
      await sh.mod.makeKey();
      pub = JSON.parse(fs.readFileSync(sh.file("signing-key.json"), "utf8")).public || "";
      fs.writeFileSync(sh.file("licence-service.json"), JSON.stringify(Object.assign({ by: "signin", provider: "microsoft", signinAdministers: ADM, signinPerson: "5d".repeat(16) }, state)));
      out = await sh.ask("studio:licence-signout");
      aside = (fs.existsSync(sh.file(".work-pending")) ? JSON.parse(fs.readFileSync(sh.file(".work-pending"), "utf8")) : {}).away === "5d".repeat(16) && fs.existsSync(sh.file("signing-key.json"));
    } finally { answer = was; sh.done(); }
    const end = sent.find((x) => x.route === "keys/end");
    return { out: !!out && !out.error && out.by === null, ended: !!end && end.body.key === pub && end.body.lead === pub, aside };
  };
  const bare = await run({ signinSeatless: true }), seated = await run({ licenceRef: "5e".repeat(16) });
  const parts = {
    marked: seatless.signinSeatless === true && ended.signinSeatless === undefined && later.signinSeatless === undefined,
    seatless: bare.out && bare.ended && bare.aside,
    seated: seated.out && seated.ended && seated.aside,
  };
  check(Object.values(parts).every(Boolean), "si159 an administrator with no seat is marked so at sign-in, and their Sign out ends the key at the service and"
    + " sets what is here aside for them, as a seated one does: " + JSON.stringify({ parts, bare, seated }));
});

/* ---- si160, a co-administrator with no seat signs in (service/licence/core.mjs seatlessAdmin) -----------------------------------------
   Added by address, they hold no seat anywhere: the service answers their sign-in ok with no licence and no grant, only their code and what
   they administer, as tests/fixtures/admin-person-answers.json records it. The shell keeps the sign-in and what they administer (was: refused
   as untrusted, nothing kept); the door and Account say the account manages the licence and has no seat, offer no Buy and no trial and claim
   no seat, and the door's Administration opens the tab on the licence they administer; their quiet check keeps it all. English and Polish. */
await leg("si160", async () => {
  const REC = JSON.parse(fs.readFileSync(path.join(ROOT, "tests", "fixtures", "admin-person-answers.json"), "utf8")).cases;
  const SIGNIN = REC.signinSeatless.body, CHECK = REC.checkSeatless.body, ref = SIGNIN.administers[0].licence;
  const UI = path.join("ui", "settings-and-signin.js");
  const MANAGES = tableSaid("This account manages the licence but has no seat on it.");
  const look = async (said, lang, source) => {
    const s = await studio(said, { lang, source: source ? Object.assign({ "ui/app.js": APP }, { [UI.replace(/\\/g, "/")]: source }) : undefined });
    s.P.S.projects = []; s.P.paint();
    const door = s.main(), acct = s.sx();
    /* With a catalog in this computer's library, the door's save block is drawn again. */
    s.P.S.projects = [{ dir: "C:/studio/Alpha", name: "Alpha" }]; s.P.S.screen = "projects"; s.P.paint();
    const drafts = s.main();
    await s.press("to-admin");
    return { door, acct, drafts, screen: s.P.S.screen, lic: s.P.S.lic && s.P.S.lic.adminLicence };
  };
  const pageOk = (v, w) => {
    const d = plainText(v.door), a = plainText(v.acct), both = d + " " + a;
    return /data-signin-door/.test(v.door) && d.indexOf(w.manages) >= 0 && /data-act="to-admin"/.test(v.door) && a.indexOf(w.noSeat) >= 0
      && a.indexOf(w.manages) >= 0 && !/data-act="buy-open"/.test(v.door + v.acct) && !w.trial.test(both) && both.indexOf(w.seat) < 0
      && v.screen === "admin" && v.lic === ref
      /* The designer's words: the door's heading, and Open Administration solid and first in its row; the save block only with a catalog here. */
      && v.door.indexOf("<h1>" + w.head + "</h1>") > 0 && v.door.indexOf('<div class="si-acts" style="margin-top:0"><button class="btn sm solid" data-act="to-admin">' + w.open + "</button>") > 0
      && !/data-door-save/.test(v.door) && /data-door-save/.test(v.drafts);
  };
  const WORDS = { en: { manages: MANAGES.en, noSeat: tableSaid("No seat").en, seat: tableSaid("Seat on this licence").en, trial: /trial/i,
    head: "Etiuda Studio administration", open: "Open Administration" },
    pl: { manages: MANAGES.pl, noSeat: tableSaid("No seat").pl, seat: tableSaid("Seat on this licence").pl, trial: /próbn/i,
    head: "Administracja Etiudy Studio", open: "Otwórz Administrację" } };
  const { tree } = treeWithIds("tree-seatless", MS.clientId, "");
  const { said, st, landed, out, ended } = await run160(tree, SIGNIN);
  const parts = {
    taken: !!said && !said.error && !said.threw && st.by === "signin" && st.signinCode === SIGNIN.me && st.signinOwner === false
      && Array.isArray(st.signinAdministers) && st.signinAdministers.length === 1 && st.signinAdministers[0].licence === ref && st.signinEnded === undefined,
    shown: !!said && said.licence && said.licence.status === "none" && said.works === false && said.adminLicence === ref && said.administers.length === 1,
    /* The browser's landing says the sign-in was received, as an administrator's does, never that a seat is held. */
    landed: landIs(landed, "back", "en"),
    /* Stored as a seatless administrator's, so Sign out ends the key at the service and leaves the sign-in nowhere (si159). */
    stored: st.signinSeatless === true,
    signedOut: ended === true && !!out && !out.error && out.by === null,
  };
  /* Their Studio's quiet check: the answer recorded for that same key, kept as a signed-in check keeps one, nobody asked to sign in. */
  const after = await C.afterCheck(null, MS, CHECK, st, open, () => NOW);
  parts.check = !!after && after.answer === CHECK && after.state.by === "signin" && after.state.signinAsk === undefined
    && Array.isArray(after.state.signinAdministers) && after.state.signinAdministers[0].licence === ref;
  /* The page is drawn from what the shell handed it, less the licence file an earlier leg's root signed, which this shell trusts no root for,
     and with Buy offered, as a build with an order page offers it to anyone signed in. */
  const handed = said && !said.error ? Object.assign({}, said, { licence: Object.assign({}, said.licence, { unusable: null }),
    buy: Object.assign({}, said.buy, { offer: true }) }) : null;
  const en = handed ? await look(handed, "en") : null, pl = handed ? await look(handed, "pl") : null;
  parts.page = !!en && pageOk(en, WORDS.en);
  parts.polish = !!pl && pageOk(pl, WORDS.pl);
  /* The control: a sign-in answered with no licence and nothing administered is still refused, nothing kept. */
  const none = await run160(tree, Object.assign({}, SIGNIN, { administers: [] }));
  parts.control = !!none.said && (!!none.said.error || !!none.said.threw) && none.st.by === undefined;
  const planted = {};
  if (process.env.ETIUDA_PLANTS !== "off") {
    const mainAt = path.join(tree, "shell", "main.js"), mainText = fs.readFileSync(mainAt, "utf8");
    const from = '  const seatless = way === "signin" && C.keepWho({}, a).signinSeatless === true; /* plant:signin-seatless-taken */';
    if (mainText.split(from).length !== 2) planted["signin-seatless-taken"] = "anchor";
    else {
      fs.writeFileSync(mainAt, mainText.replace(from, () => "  const seatless = false;"));
      const p = await run160(tree, SIGNIN);
      fs.writeFileSync(mainAt, mainText);
      planted["signin-seatless-taken"] = p.st.by === undefined ? "red" : "held";
    }
    const landFrom = '    land(v && (v.by === "admin" || readServiceState().signinSeatless === true) ? "back" /* plant:signin-seatless-land */';
    if (mainText.split(landFrom).length !== 2) planted["signin-seatless-land"] = "anchor";
    else {
      fs.writeFileSync(mainAt, mainText.replace(landFrom, () => '    land(v && v.by === "admin" ? "back"'));
      const p = await run160(tree, SIGNIN);
      fs.writeFileSync(mainAt, mainText);
      planted["signin-seatless-land"] = landIs(p.landed, "back", "en") ? "held" : "red";
    }
    const uiText = fs.readFileSync(path.join(ROOT, UI), "utf8");
    for (const [mark, from, to] of [
      ["seatless-state", "    const seatless = isSignedIn && !works && status === \"none\" && !(l && l.unusable) && !(l && l.unseated) && adminsHeld > 0; /* plant:seatless-state */", "    const seatless = false;"],
      ["seatless-buy", "    return !!b && !seatlessOn() && (!!b.pays || (b.offer === true && ds.status !== \"active\")); /* plant:seatless-buy */", "    return !!b && (!!b.pays || (b.offer === true && ds.status !== \"active\"));"],
      ["seatless-door-tab", "      const tab = ds.seatless ? '<button class=\"btn sm solid\" data-act=\"to-admin\">' + esc(T(\"Open Administration\")) + \"</button>\" : \"\"; /* plant:seatless-door-tab */", "      const tab = \"\";"],
      ["seatless-drafts", "    const saveShown = !ds.seatless || (S.projects || []).length > 0; /* plant:seatless-drafts */", "    const saveShown = true;"],
    ]) {
      if (uiText.split(from).length !== 2) { planted[mark] = "anchor"; continue; }
      planted[mark] = handed && pageOk(await look(handed, "en", uiText.replace(from, () => to)), WORDS.en) ? "held" : "red";
    }
  }
  parts.plants = process.env.ETIUDA_PLANTS === "off" || (Object.keys(planted).length === 6 && Object.values(planted).every((v) => v === "red"));
  check(Object.values(parts).every(Boolean),
    "si160 a co-administrator with no seat signs in: the sign-in, their code and what they administer kept, the licence none and Studio not working"
    + " (was: refused as untrusted, nothing kept); the door and Account say the account manages the licence and has no seat, with no Buy, no trial and"
    + " no seat claimed, and the door's Administration opens the tab on their licence; the quiet check keeps it; one administering nothing is still"
    + " refused; the browser's landing says the sign-in was received, and Sign out ends the key at the service; English and Polish: " + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" ") + " " + JSON.stringify(planted)
    + " " + JSON.stringify({ ended, by: out && out.by }));
});

/* ---- os1, Account's seats on the one-seat shape: the licence's one count {held, of} said as its in-use line, the note that the owner keeps
   a seat shown where held stands above of and not otherwise, under the heading Seats, in English and in Polish ---- */
await leg("os1", async () => {
  const ownerHeld = Object.assign({}, SIGNED, { signinCode: CODE1, signinOwner: true });
  const SEATS1 = [{ person: "f1".repeat(32), name: "Marta Nowak", seen: "2026-11-11", proved: "2026-11-10", you: true, leader: true, owner: true, team: 4 },
    { person: "f3".repeat(32), name: "Jan", address: "jan@example.com", seen: "2026-11-09", proved: "2026-11-01", you: false, leader: false }];
  const run = async (source) => {
    const out = {};
    for (const lang of ["en", "pl"]) {
      const W = (s) => (lang === "pl" ? tableSaid(s).pl : s);
      /* MOVED (the designer's notes of 15 December): the count and the note leave Account for Administration's licence card and its seats
         page (tests/account-admin-rows.mjs ar3, ar4). The page still reads them from seat/list; Account draws neither. */
      const draw = async (counts) => {
        const s = await studio(ownerHeld, { lang, source, api: { licenceSeats: () => Promise.resolve({ error: null, seats: SEATS1, counts }) } });
        return { h: s.sx(), S: s.P.S };
      };
      const over = await draw({ held: 4, of: 3 }), under = await draw({ held: 2, of: 3 });
      const note = lang === "pl" ? "W użyciu jest więcej miejsc, niż obejmuje licencja." : "More seats are in use than the licence holds.";
      const inUse = W("{HELD} of {OF} in use").replace("{HELD}", "4").replace("{OF}", "3");
      out[lang + ".count"] = over.S.licSeatsCounts && over.S.licSeatsCounts.held === 4 && !/data-lead-seats/.test(over.h) && plainText(over.h).indexOf(inUse) < 0;
      out[lang + ".over"] = over.S.licSeatsOver === true && !/data-seat-over/.test(over.h) && plainText(over.h).indexOf(note) < 0;
      out[lang + ".notOver"] = under.S.licSeatsOver === false;
    }
    return out;
  };
  const real = await run(APP);
  const PLANTS_OFF = process.env.ETIUDA_PLANTS === "off";
  const planted = PLANTS_OFF ? { off: "skipped" } : {};
  if (!PLANTS_OFF) for (const [name, from, to, part] of [
    /* os-count retired with Account's seat list (the designer's notes of 15 December). */
    ["os-over", "const seatsOver = (r) => !!(r && r.counts && Number(r.counts.held) > Number(r.counts.of)); /* plant:os-over */", "const seatsOver = () => false;", "en.over"],
  ]) {
    const pl = pagePlanted(from, to);
    planted[name] = !pl ? "anchor" : (await run(pl))[part] === false ? "red" : "held";
  }
  const parts = Object.assign({}, real, { plants: PLANTS_OFF || Object.values(planted).every((v) => v === "red") });
  check(Object.values(parts).every(Boolean), "os1 the one-seat shape read from seat/list: the licence's one count kept and the seats over it known where held stands above of"
    + " and not otherwise (os-over); Account draws neither (MOVED, the designer's notes of 15 December: Administration's), in English and in Polish: " + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" ") + " " + JSON.stringify(planted));
});

/* ---- os2, the Team page's desk pool on the one-seat shape: every seat taken while an invitation waits is said under Waiting from the
   licence's one count {held, of}, and not where a seat is free ---- */
await leg("os2", async () => {
  const OWNER = Object.assign({}, SIGNED, { signinOwner: true, signinCode: ADA });
  const INVITED = { error: null, people: JSON.parse(JSON.stringify(PEOPLE)), invites: [{ invite: "3c".repeat(16), address: "marek@example.com", at: Date.now(), until: Date.now() + 30 * 86400000 }], relay: true };
  const run = async (source) => {
    const page = async (counts) => {
      const s = await teamOn(OWNER, { source, api: { peopleList: () => Promise.resolve(JSON.parse(JSON.stringify(INVITED))),
        licenceSeats: () => Promise.resolve({ error: null, seats: [{ person: "f1".repeat(32), you: true, leader: true, owner: true, proved: "2026-11-10" }], counts }) } });
      return s.main();
    };
    const full = await page({ held: 5, of: 5 }), room = await page({ held: 3, of: 5 });
    return { full: /data-desk-full/.test(full), room: !/data-desk-full/.test(room) };
  };
  const real = await run(APP);
  const PLANTS_OFF = process.env.ETIUDA_PLANTS === "off";
  const planted = PLANTS_OFF ? { off: "skipped" } : {};
  if (!PLANTS_OFF) {
    const pl = pagePlanted("const seatsNow = S.licSeatsCounts && Number.isFinite(Number(S.licSeatsCounts.of)) ? S.licSeatsCounts : null; /* plant:tp-pool-one */",
      "const seatsNow = S.licSeatsCounts && S.licSeatsCounts.desk;");
    planted["tp-pool-one"] = !pl ? "anchor" : (await run(pl)).full === false ? "red" : "held";
  }
  const parts = Object.assign({}, real, { plants: PLANTS_OFF || Object.values(planted).every((v) => v === "red") });
  check(Object.values(parts).every(Boolean), "os2 the Team page says every seat is taken while an invitation waits from the licence's one count, and not where one is free: "
    + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" ") + " " + JSON.stringify(planted));
});

/* ---- lf1 to lf3: a seat that left a team for a licence its person bought (the licence service's `left`), said to that person in Studio
   and to the team's leader on the Team screen, in the designer's words, in English and in Polish ---- */
const LEFT_TEAM_KEY = "ab".repeat(16) + ":1793610001000", LEFT_NONE_KEY = "cd".repeat(16) + ":1793610002000";
const LEFT_TEAMS = [{ id: TEAM_ID, name: "Harbour north", led: true }];
const LEFT_WORDS = {
  en: { team: "This account now works on its own licence and has left Harbour north. Ending that licence's subscription returns it to Harbour north while the team's trial lasts.",
    none: "This account now works on its own licence and has left the team it was on. Ending that licence's subscription returns it to that team while the team's trial lasts.",
    lead: "Kit is no longer on Harbour north: they bought their own licence." },
  pl: { team: "To konto działa teraz na własnej licencji i opuściło zespół Harbour north. Zakończenie subskrypcji tej licencji przywraca je do zespołu Harbour north, dopóki trwa okres próbny zespołu.",
    none: "To konto działa teraz na własnej licencji i opuściło zespół, w którym było. Zakończenie subskrypcji tej licencji przywraca je do tego zespołu, dopóki trwa jego okres próbny.",
    lead: "Kit nie należy już do zespołu Harbour north: to konto ma teraz własną licencję." },
};
/* The person's own bubble: each entry once, the team by the name this Studio knows for its id, else unnamed; a paint keeps it until Done. */
await leg("lf1", async () => {
  const run = async (source) => {
    const out = {};
    for (const lang of ["en", "pl"]) {
      const W = LEFT_WORDS[lang];
      const s = await studio(Object.assign({}, SIGNED, { left: [{ key: LEFT_TEAM_KEY, team: TEAM_ID }, { key: LEFT_NONE_KEY, team: null }] }), { lang, source });
      s.P.S.teams = LEFT_TEAMS;
      const said = (x) => { const f = x.get("leftBubbleHtml"); return f ? plainText(f()).trim() : ""; };
      const first = said(s), firstKey = s.P.S.leftShown;
      s.P.paint();
      const kept = s.P.S.leftShown === LEFT_TEAM_KEY;
      await s.press("left-done", {});
      const second = said(s), secondKey = s.P.S.leftShown;
      await s.press("left-done", {});
      s.P.paint();
      const gone = said(s) === "" && !s.P.S.leftShown;
      const u = await studio(Object.assign({}, SIGNED, { left: [{ key: LEFT_TEAM_KEY, team: "t-00000000000000aa" }] }), { lang, source });
      u.P.S.teams = LEFT_TEAMS;
      const bare = await studio(SIGNED, { lang, source });
      /* An entry the next answer no longer carries closes its bubble. */
      const v = await studio(Object.assign({}, SIGNED, { left: [{ key: LEFT_TEAM_KEY, team: TEAM_ID }] }), { lang, source });
      const vOpen = v.P.S.leftShown === LEFT_TEAM_KEY;
      v.P.S.lic.left = [];
      v.P.paint();
      out[lang + ".team"] = firstKey === LEFT_TEAM_KEY && first.indexOf(W.team) === 0;
      out[lang + ".kept"] = kept;
      out[lang + ".none"] = secondKey === LEFT_NONE_KEY && second.indexOf(W.none) === 0;
      out[lang + ".once"] = gone;
      out[lang + ".unknown"] = said(u).indexOf(W.none) === 0;
      out[lang + ".bare"] = said(bare) === "" && !bare.P.S.leftShown;
      out[lang + ".vanish"] = vOpen && !v.P.S.leftShown && said(v) === "";
    }
    return out;
  };
  const real = await run(APP);
  const PLANTS_OFF = process.env.ETIUDA_PLANTS === "off";
  const planted = PLANTS_OFF ? { off: "skipped" } : {};
  if (!PLANTS_OFF) for (const [name, from, to, part] of [
    ["left-ui-once", "const e = list.find((x) => x && typeof x.key === \"string\" && seen.indexOf(x.key) < 0); /* plant:left-ui-once */", "const e = list[0];", "en.once"],
    ["left-ui-team", "const team = leftTeamName(e.team); /* plant:left-ui-team */", "const team = \"\";", "en.team"],
    ["left-ui-gone", "if (S.leftShown && !list.some((x) => x && x.key === S.leftShown)) { S.leftShown = null; leftUnmount(); } /* plant:left-ui-gone */", "", "en.vanish"],
  ]) {
    const pl = pagePlanted(from, to);
    planted[name] = !pl ? "anchor" : (await run(pl))[part] === false ? "red" : "held";
  }
  const parts = Object.assign({}, real, { plants: PLANTS_OFF || Object.values(planted).every((v) => v === "red") });
  check(Object.values(parts).every(Boolean), "lf1 a seat that left a team for this account's own licence is said once per entry in the account's bubble until Done, the team"
    + " named where this Studio knows it, else unnamed, in the designer's words in English and in Polish: " + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" ")
    + " " + JSON.stringify(planted));
});
/* The leader's Team screen: one line under the members for each person the shell says left this team, by the name it gives. */
await leg("lf2", async () => {
  const OWNER = Object.assign({}, SIGNED, { signinOwner: true, signinCode: ADA });
  const run = async (source) => {
    const out = {};
    for (const lang of ["en", "pl"]) {
      const list = (left) => () => Promise.resolve(Object.assign({ error: null, people: JSON.parse(JSON.stringify(PEOPLE)) }, left ? { left } : {}));
      /* The team named in the Desks answer, as a team the teams list has not named yet is drawn from it. */
      const facts = teamFacts(); facts.team.name = "Harbour north";
      const s = await teamOn(OWNER, { lang, source, facts, api: { peopleList: list([{ person: PERSON_KIT, name: "Kit", at: 1793610001000 }]) } });
      const h = s.main(), lines = Array.from(h.matchAll(/<p class="n" data-person-left>([^<]*)<\/p>/g), (m) => plainText(m[1]).trim());
      const b = await teamOn(OWNER, { lang, source, facts, api: { peopleList: list(null) } });
      out[lang + ".line"] = lines.length === 1 && lines[0] === LEFT_WORDS[lang].lead;
      out[lang + ".none"] = !/data-person-left/.test(b.main());
    }
    return out;
  };
  const real = await run(APP);
  const PLANTS_OFF = process.env.ETIUDA_PLANTS === "off";
  const planted = PLANTS_OFF ? { off: "skipped" } : {};
  if (!PLANTS_OFF) for (const [name, from, to, part] of [
    ["left-tp-load", "S.people.left = whole && Array.isArray(r.left) ? r.left.filter((x) => x && typeof x.name === \"string\" && x.name) : []; /* plant:left-tp-load */", "S.people.left = [];", "en.line"],
  ]) {
    const pl = pagePlanted(from, to);
    planted[name] = !pl ? "anchor" : (await run(pl))[part] === false ? "red" : "held";
  }
  const parts = Object.assign({}, real, { plants: PLANTS_OFF || Object.values(planted).every((v) => v === "red") });
  check(Object.values(parts).every(Boolean), "lf2 the team's leader reads, under the members, that a person left the team for a licence of their own, by name and the team's"
    + " name, in the designer's words in English and in Polish, and nothing where nobody left: " + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" ") + " " + JSON.stringify(planted));
});
/* The client keeps the service's `left` beside the sign-in and reads it off the lead's list; the shell hands the page the person's entries
   by key and team, and the leader's entries for the team asked about, each by the name or address the list gives. */
await leg("lf3", async () => {
  const thread = (verb) => Promise.resolve(verb === "teamFacts" ? { team: { id: TEAM_ID, epoch: 1, roster: [] } } : {});
  const ENTRY = { licence: "ab".repeat(16), team: TEAM_ID, why: "own-licence", at: 1793610001000 };
  /* A trial this person was on, whose paid licence had no seat for them: kept with its why, and the leader's list says such people by name. */
  const SHORT = { licence: "12".repeat(16), team: null, why: "no-seat", at: 1793610002000 };
  const scenario = async (root, CL) => {
    const out = {};
    const kept = CL.keepWho({ by: "signin", signinLeft: [{ licence: "ef".repeat(16), team: null, at: 1 }] }, { ok: true,
      left: [ENTRY, { licence: "zz", team: TEAM_ID, why: "own-licence", at: 2 }, { licence: "cd".repeat(16), team: null, why: "other", at: 3 }, SHORT] });
    const forgot = CL.keepWho({ by: "signin", signinLeft: [{ licence: "ef".repeat(16), team: null, at: 1 }] }, { ok: true });
    out.keep = JSON.stringify(kept.signinLeft) === JSON.stringify([{ licence: ENTRY.licence, team: TEAM_ID, why: "own-licence", at: ENTRY.at }, SHORT]) && !("signinLeft" in forgot);
    const sh = await shellOn({ thread, root });
    const was = answer;
    answer = async (url) => {
      const route = String(url).replace(/^.*\/v1\//, "");
      if (route === "person/list") return { status: 200, body: JSON.stringify({ ok: true, people: [
        { person: PERSON_KIT, signedIn: "2026-11-10", name: "Kit", address: "kit@example.com" },
        { person: PERSON_DORA, signedIn: "2026-11-09", added: false },
        { person: PERSON_ADA, signedIn: "2026-11-11", name: "Ada", address: "ada@example.com" },
      ], left: [{ person: PERSON_KIT, team: TEAM_ID, why: "own-licence", at: 11 }, { person: PERSON_DORA, team: TEAM_ID, why: "own-licence", at: 12 },
        { person: PERSON_ADA, team: "t-00000000000000aa", why: "own-licence", at: 13 }, { person: PERSON_DORA, team: null, why: "no-seat", name: "Bo", at: 14 }] }) };
      return { status: 404, body: "{}" };
    };
    try {
      await sh.mod.makeKey();
      fs.writeFileSync(sh.file("licence-service.json"), JSON.stringify({ by: "signin", provider: "microsoft", signinCode: ADA, signinOwner: true,
        seatCerts: { studio: { person: PERSON_ADA } }, signinLeft: [{ licence: ENTRY.licence, team: TEAM_ID, at: ENTRY.at }, SHORT] }));
      const listed = await sh.ask("studio:people-list", TEAM_DIR);
      out.lead = !!listed && JSON.stringify(listed.left) === JSON.stringify([{ person: PERSON_KIT, name: "Kit", at: 11 }]);
      out.noSeat = !!listed && JSON.stringify(listed.noSeat) === JSON.stringify(["Bo"]);
      const lic = await sh.ask("studio:licence");
      out.person = !!lic && JSON.stringify(lic.left) === JSON.stringify([{ key: ENTRY.licence + ":" + ENTRY.at, team: TEAM_ID, why: "own-licence" },
        { key: SHORT.licence + ":" + SHORT.at, team: null, why: "no-seat" }]);
    } finally { answer = was; sh.done(); }
    return out;
  };
  const real = await scenario(undefined, C);
  const PLANTS_OFF = process.env.ETIUDA_PLANTS === "off";
  const planted = PLANTS_OFF ? { off: "skipped" } : {};
  if (!PLANTS_OFF) for (const [name, file, from, to, part] of [
    ["left-client-keep", path.join("src", "licence-client.mjs"), "if (left.length) next.signinLeft = left; else delete next.signinLeft; /* plant:left-client-keep */", "", "keep"],
    ["left-client-list", path.join("src", "licence-client.mjs"), "left.length ? { left } : {}); /* plant:left-client-list */", "{});", "lead"],
    ["left-shell-team", path.join("shell", "main.js"), "const left = (Array.isArray(a.left) ? a.left : []).filter((x) => x.why !== \"no-seat\" && x.team === teamId && named.get(x.person)) /* plant:left-shell-team */",
      "const left = (Array.isArray(a.left) ? a.left : []).filter((x) => named.get(x.person))", "lead"],
    ["no-seat-shell", path.join("shell", "main.js"), "const noSeat = (Array.isArray(a.left) ? a.left : []).filter((x) => x.why === \"no-seat\" && typeof x.name === \"string\" && x.name.trim()) /* plant:no-seat-shell */",
      "const noSeat = [].filter((x) => x)", "noSeat"],
    ["left-shell-person", path.join("shell", "main.js"), "left: leftNow(st), /* plant:left-shell-person */", "left: [],", "person"],
  ]) {
    const t = plantedTree(name, [[file, from, to]]);
    planted[name] = !t ? "anchor" : (await scenario(t, await import(pathToFileURL(path.join(t, "src", "licence-client.mjs")).href)))[part] === false ? "red" : "held";
  }
  const parts = Object.assign({}, real, { plants: PLANTS_OFF || Object.values(planted).every((v) => v === "red") });
  check(Object.values(parts).every(Boolean), "lf3 the client keeps the service's left beside the sign-in and reads it off the lead's list; the shell hands the person's entries by key,"
    + " team and why, the leader's for the team asked about by the name the list gives, and the trial's people with no seat by their names: " + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" ") + " " + JSON.stringify(planted));
});

/* ---- si161 to si163, an administrator stays (MU5: a team leader does not act on an administrator) ------------------------------------ */
const ADMIN_LINE = (name) => tableSaid("{NAME} is a co-administrator of this licence, so nothing was changed.", { NAME: name }).en;
/* The same, where no name was kept (the designer's form without one). */
const ADMIN_LINE_UNNAMED = tableSaid("A removal was refused because that person is a co-administrator of this licence").en;
/* si161: the leader's seat list marks a co-administrator, the shell tells the page so by the desk, and a Studio that is not the owner
   pressing Remove on that desk takes nothing off, sends nothing and is told who can; the owner's still removes. */
const run161 = async (root) => {
  const was = answer, sent = [];
  answer = async (url) => {
    const route = String(url).replace(/^.*\/v1\//, "");
    sent.push(route);
    if (route === "seat/list") return { status: 200, body: JSON.stringify({ ok: true, seats: [{ person: "e9".repeat(32), you: true, leader: true },
      { person: PERSON_KIT, you: false, leader: false, coadmin: true }] }) };
    return route === "person/withdraw" ? { status: 200, body: '{"ok":true}' } : { status: 404, body: "{}" };
  };
  const run = async (owner, unnamed) => {
    const w = await removeWorld({ [TEAM_ID]: [DESK_KIT1, DESK_ADA1] }, null, null, { names: unnamed ? {} : { [DESK_KIT1]: "Kit" }, root });
    try {
      fs.writeFileSync(w.sh.file("licence-service.json"), JSON.stringify(Object.assign({ by: "signin", provider: "microsoft", signinCode: CODE1 }, owner ? { signinOwner: true } : {})));
      fs.writeFileSync(w.sh.file("team-people.json"), JSON.stringify({ [TEAM_ID]: { [PERSON_KIT]: { code: KIT, at: 1 } } }));
      fs.writeFileSync(w.sh.file("desk-seats.json"), JSON.stringify({ [TEAM_ID]: { desks: { [DESK_KIT1]: seatedAs(PERSON_KIT, KIT), [DESK_ADA1]: seatedAs(PERSON_ADA, ADA) } } }));
      sent.length = 0;
      const shown = w.sh.mod.removalShownNow ? await w.sh.mod.removalShownNow(TEAM_ID, [{ id: DESK_KIT1 }, { id: DESK_ADA1 }]) : null;
      const r = await w.sh.ask("studio:member-remove", TEAM_DIR, TEAM_ID, DESK_KIT1, true);
      await w.settle();
      return { shown, r, removed: w.removed.slice(), sent: sent.slice() };
    } finally { w.stop(); }
  };
  let co = null, own = null, bare = null;
  try { co = await run(false); own = await run(true); bare = await run(false, true); } finally { answer = was; }
  /* The refusal carries the frame and the name apart, as every named refusal does; the page fills it. */
  const saidOf = (r) => (r && r.said && r.said.frame && r.said.vars ? r.said.frame.replace(/\{NAME\}/g, String(r.said.vars.NAME)) : (r && r.error) || "");
  return {
    marked: !!co && !!co.shown && !!co.shown[DESK_KIT1] && co.shown[DESK_KIT1].admin === true && co.shown[DESK_KIT1].lead === false && co.shown[DESK_ADA1].admin === false,
    refused: !!co && !!co.r && !!co.r.error && saidOf(co.r) === ADMIN_LINE("Kit") && co.removed.length === 0 && !co.sent.includes("person/withdraw"),
    ownerWorks: !!own && !!own.r && !own.r.error && JSON.stringify(own.removed) === JSON.stringify([[TEAM_ID, DESK_KIT1]]) && own.sent.includes("person/withdraw"),
    /* No name on the roster: the form without one, never a sentence opening on a blank. */
    unnamed: !!bare && !!bare.r && !!bare.r.error && saidOf(bare.r) === ADMIN_LINE_UNNAMED && bare.removed.length === 0,
    said: JSON.stringify([co && saidOf(co.r), co && co.sent, co && co.shown, bare && saidOf(bare.r)]).slice(0, 500),
  };
};
await leg("si161", async () => {
  const out = await run161(ROOT);
  const planted = process.env.ETIUDA_PLANTS === "off" ? { off: "skipped" } : {};
  if (!planted.off) for (const [name, from, to, part] of [
    ["seat-list-client-coadmin", "x.coadmin === true ? { coadmin: true } : {}, whoOfRow(x))); /* plant:seat-list-client-coadmin */", "whoOfRow(x)));", "marked"],
    ["rm-shell-admin", "admin: admins ? admins.has(who) : null }, /* plant:rm-shell-admin */", "admin: null },", "marked"],
    ["admin-stays-shell", "    if (await adminStays(named, first)) { /* plant:admin-stays-shell */", "    if (false) {", "refused"],
  ]) {
    const t = plantedTree(name, [[name === "seat-list-client-coadmin" ? path.join("src", "licence-client.mjs") : path.join("shell", "main.js"), from, to]]);
    planted[name] = !t ? "anchor" : (await run161(t))[part] === false ? "red" : "held";
  }
  out.plants = !!planted.off || Object.values(planted).every((v) => v === "red");
  out.planted = JSON.stringify(planted);
  check(Object.values(out).filter((v) => typeof v === "boolean").every(Boolean),
    "si161 a co-administrator the leader's seat list marks is told to the page by their desk, and a Studio that is not the owner pressing Remove"
    + " on that desk removes nothing, sends nothing and is told who can; the owner's Remove still removes: " + Object.entries(out).map(([k, v]) => k + "=" + v).join(" "));
});
/* si162: the page refuses before sending: the designer's sentence in the confirmation's place with Cancel only, and the press sends nothing;
   the owner's cover is the confirmation; a refusal the queue settled is said on the Desks screen by the person's name. */
const run162 = async (source) => {
  const drawn = async (held) => {
    const s = await studio(held, { source, api: { licenceSeats: () => Promise.resolve({ error: null, seats: [], counts: null }), memberRemove: () => Promise.resolve({ removed: true }),
      adminRefusedSeen: () => Promise.resolve({}) } });
    Object.assign(s.P.S, { open: { dir: TEAM_DIR }, cover: "team", teamWant: "remove", memberGoing: DESK_KIT1, memberName: "",
      desks: { team: { id: TEAM_ID, epoch: 1, sealed: true, relay: true, roster: [{ id: DESK_KIT1, name: "Kit" }] },
        seats: { signedIn: true, desks: {}, removal: { [DESK_KIT1]: { computers: 1, scope: "licence", lead: false, admin: true } } } } });
    const f = s.get("teamCoverHtml"), html = f ? f() : "";
    s.calls.length = 0;
    if (s.P.ACTS && s.P.ACTS["do-member-remove"]) await s.P.ACTS["do-member-remove"]();
    const pressed = s.calls.filter((c) => /^memberRemove/.test(c)).length;
    const b = s.get("desksBodyHtml");
    /* The lines above a team page, which the Desks body draws alone where no team is read. */
    const banner = b ? b({ lead: true, signing: true, file: "ours", adminRefused: [{ id: "0123456789abcdef", name: "Kit" }] }, TEAM_DIR) : "";
    const bareBanner = b ? b({ lead: true, signing: true, file: "ours", adminRefused: [{ id: "fedcba9876543210", name: "" }] }, TEAM_DIR) : "";
    return { html, pressed, banner, bareBanner };
  };
  const co = await drawn(SIGNED), own = await drawn(Object.assign({}, SIGNED, { signinOwner: true }));
  return {
    cover: plainText(co.html).indexOf(ADMIN_LINE("Kit")) >= 0 && !/data-act="do-member-remove"/.test(co.html) && /data-act="cover-close"/.test(co.html),
    noSend: co.pressed === 0,
    ownerCover: /data-act="do-member-remove"/.test(own.html) && plainText(own.html).indexOf(ADMIN_LINE("Kit")) < 0 && own.pressed === 1,
    told: plainText(co.banner).indexOf(ADMIN_LINE("Kit")) >= 0,
    toldUnnamed: plainText(co.bareBanner).indexOf(ADMIN_LINE_UNNAMED) >= 0 && !/^\s*is a co-administrator/.test(plainText(co.bareBanner)),
  };
};
await leg("si162", async () => {
  const out = await run162(undefined);
  const planted = process.env.ETIUDA_PLANTS === "off" ? { off: "skipped" } : {};
  const teamPage = fs.readFileSync(path.join(ROOT, "ui", "team-page.js"), "utf8");
  if (!planted.off) for (const [name, from, to, part] of [
    ["tp-admin-stays", "return !!rm && rm.admin === true && !ownerOn(); /* plant:tp-admin-stays */", "return false;", "cover"],
    ["tp-admin-no-send", "if (!t || !id || leadStaysOf(id) || adminStaysOf(id)) return; /* plant:tp-admin-no-send */", "if (!t || !id || leadStaysOf(id)) return;", "noSend"],
    ["tp-admin-refused", '.join("") : "") /* plant:tp-admin-refused */', '.join("") && "" : "")', "told"],
    ["tp-admin-unnamed", 'esc(n ? T(', 'esc(true ? T(', "toldUnnamed"],
  ]) {
    const text = teamPage.split(from).length !== 2 ? null : teamPage.replace(from, () => to);
    planted[name] = !text ? "anchor" : (await run162({ "ui/team-page.js": text }))[part] === false ? "red" : "held";
  }
  out.plants = !!planted.off || Object.values(planted).every((v) => v === "red");
  out.planted = JSON.stringify(planted);
  check(Object.values(out).filter((v) => typeof v === "boolean").every(Boolean),
    "si162 the team screen's Remove on a co-administrator, to a Studio that is not the owner, says who can in the confirmation's place with"
    + " Cancel only and sends nothing; the owner's is the confirmation; a refusal the queue settled is said on the Desks screen by name: "
    + Object.entries(out).map(([k, v]) => k + "=" + v).join(" "));
});
/* si163: a queued withdrawal the service refuses "administrator" is settled, the next owed one is sent after it, and the lead is told by the
   name the removed desk had; one refused "malformed" is settled too; one the service may take later ("no-seat") stays owed, and the one owed
   after it is still sent and settled; a service not reached ends the pass, the one after it owed and not sent. */
const PERSON_D4 = "d4".repeat(32), PERSON_E5 = "e5".repeat(32), PERSON_F6 = "f6".repeat(32), PERSON_A7 = "a7".repeat(32), PERSON_B8 = "b8".repeat(32);
const run163 = async (root, ack, newer) => {
  const owedEntry = { via: "admit", at: 1, removed: 1, withdraw: true };
  const people = () => ({ [TEAM_ID]: { [PERSON_KIT]: { code: KIT, at: 1 }, [PERSON_ADA]: owedEntry, [PERSON_D4]: owedEntry, [PERSON_E5]: owedEntry, [PERSON_F6]: owedEntry, [PERSON_A7]: owedEntry, [PERSON_B8]: owedEntry } });
  const o = { refusedFor: { [PERSON_KIT]: "administrator", [PERSON_D4]: "malformed", [PERSON_E5]: "no-seat", [PERSON_A7]: "unreached" }, name: "Kit", ack, newer };
  const r = await removeKit(root, people, o);
  const at = (p) => r.sent.findIndex((x) => x.team === undefined && x.person === p);
  const entry = (p) => (o.people && o.people[p]) || null;
  const settledOf = (p) => !!entry(p) && Number.isFinite(entry(p).ackAt) && entry(p).withdraw === undefined;
  return {
    o,
    settled: at(PERSON_KIT) >= 0 && settledOf(PERSON_KIT) && entry(PERSON_KIT).name === undefined,
    nextGoes: at(PERSON_ADA) > at(PERSON_KIT) && settledOf(PERSON_ADA),
    malformed: at(PERSON_D4) > at(PERSON_ADA) && settledOf(PERSON_D4),
    retryHolds: at(PERSON_E5) > at(PERSON_D4) && !!entry(PERSON_E5) && entry(PERSON_E5).withdraw === true && !Number.isFinite(entry(PERSON_E5).ackAt),
    nextAfterStuck: at(PERSON_F6) > at(PERSON_E5) && settledOf(PERSON_F6),
    unreachedStops: at(PERSON_A7) > at(PERSON_F6) && !!entry(PERSON_A7) && entry(PERSON_A7).withdraw === true && at(PERSON_B8) < 0
      && !!entry(PERSON_B8) && entry(PERSON_B8).withdraw === true,
    told: JSON.stringify((o.told || []).map((x) => x.name)) === JSON.stringify(["Kit"]) && /^[0-9a-f]{16}$/.test(o.told[0].id),
    said: JSON.stringify([r.sent.map((x) => x.person && x.person.slice(0, 4) + ":" + (x.team ? "t" : "")), o.told]).slice(0, 300),
  };
};
await leg("si163", async () => {
  const out = await run163(ROOT);
  const planted = process.env.ETIUDA_PLANTS === "off" ? { off: "skipped" } : {};
  if (!planted.off) for (const [name, from, to, part] of [
    ["withdraw-never-taken", 'const settled = (a) => !!a && (a.ok === true || a.reason === "managed" || NEVER_TAKEN.includes(a.reason)); /* plant:withdraw-managed-settled */',
      'const settled = (a) => !!a && (a.ok === true || a.reason === "managed");', "settled"],
    ["withdraw-admin-told", 'if (a.reason === "administrator") { adminRefusedTell(p); above.add(p); } /* plant:withdraw-admin-told */', "", "told"],
    ["withdraw-malformed-settled", 'const NEVER_TAKEN = Object.freeze(["administrator", "malformed"]);', 'const NEVER_TAKEN = Object.freeze(["administrator"]);', "malformed"],
    ["withdraw-retry-owed", 'const settled = (a) => !!a && (a.ok === true || a.reason === "managed" || NEVER_TAKEN.includes(a.reason)); /* plant:withdraw-managed-settled */',
      "const settled = (a) => !!a;", "retryHolds"],
    ["withdraw-skip", 'if (!a || a.reason === "unreached" || a.reason === "slow-down") return true; /* plant:withdraw-skip */', "return true;", "nextAfterStuck"],
    ["withdraw-unreached-ends", 'if (!a || a.reason === "unreached" || a.reason === "slow-down") return true; /* plant:withdraw-skip */', "if (!a) return true;", "unreachedStops"],
  ]) {
    const t = plantedTree(name, [[path.join("shell", "main.js"), from, to]]);
    planted[name] = !t ? "anchor" : (await run163(t))[part] === false ? "red" : "held";
  }
  out.plants = !!planted.off || Object.values(planted).every((v) => v === "red");
  out.planted = JSON.stringify(planted);
  delete out.o;
  check(Object.values(out).filter((v) => typeof v === "boolean").every(Boolean),
    "si163 a queued withdrawal refused \"administrator\" is settled, the next owed one is sent after it, and the lead is told by the person's"
    + " name; \"malformed\" is settled too; \"no-seat\" stays owed and the one after it is sent; a service not reached ends the pass: " + Object.entries(out).map(([k, v]) => k + "=" + v).join(" "));
});
/* si163b: one person's acts land in the order the lead made them, though a refused withdrawal no longer holds other people's. X's withdrawal
   refused ("no-seat") stays owed while Y's goes; the lead then admits X again: the admission is sent, it ends X's owed withdrawal, and no
   later pass sends that withdrawal after it, so the lead's last act stands at the service. */
const run163b = async (root) => {
  const owedEntry = { via: "admit", at: 1, removed: 1, withdraw: true };
  /* X owes its withdrawal from this team and from another, so the admission here must end the other team's too. */
  const people = (OTHER) => ({ [TEAM_ID]: { [PERSON_KIT]: { code: KIT, at: 1 }, [PERSON_E5]: owedEntry, [PERSON_F6]: owedEntry }, [OTHER]: { [PERSON_E5]: owedEntry } });
  const o = { refusedFor: { [PERSON_KIT]: "administrator", [PERSON_E5]: "no-seat" }, name: "Kit", admitAfter: PERSON_E5 };
  const r = await removeKit(root, people, o);
  const admitAt = r.sent.findIndex((x) => x.route === "person/admit" && x.person === PERSON_E5);
  const withdrawsOf = (p) => r.sent.map((x, i) => (x.route === undefined && x.team === undefined && x.person === p ? i : -1)).filter((i) => i >= 0);
  const e5 = (o.people && o.people[PERSON_E5]) || null, other = o.peopleAll ? Object.keys(o.peopleAll).filter((t) => t !== TEAM_ID).map((t) => o.peopleAll[t][PERSON_E5]) : [];
  return {
    yGoes: withdrawsOf(PERSON_F6).length > 0 && withdrawsOf(PERSON_E5).length > 0 && withdrawsOf(PERSON_F6)[0] > withdrawsOf(PERSON_E5)[0],
    admitSent: admitAt > withdrawsOf(PERSON_E5)[0] && !!o.admitted && o.admitted.admitted === PERSON_E5,
    owedEnded: !!e5 && e5.withdraw === undefined && e5.via === "admit" && other.length === 1 && !!other[0] && other[0].withdraw === undefined,
    noWithdrawAfter: admitAt >= 0 && withdrawsOf(PERSON_E5).every((i) => i < admitAt),
    /* A withdrawal refused "administrator" is settled by its one answer, and so is the person's unplace, which the service refuses alike:
       one request for them in all. */
    adminOnce: r.sent.filter((x) => x.route === undefined && x.person === PERSON_KIT).length === 1,
    said: JSON.stringify(r.sent.map((x) => (x.route ? "admit:" : "w:") + (x.person || "").slice(0, 4))).slice(0, 300),
  };
};
await leg("si163b", async () => {
  const out = await run163b(ROOT);
  const planted = process.env.ETIUDA_PLANTS === "off" ? { off: "skipped" } : {};
  if (!planted.off) for (const [name, from, to, part] of [
    ["admit-ends-owed", 'if (e && typeof e === "object" && e.withdraw === true) { const kept = Object.assign({}, e); delete kept.withdraw; all[id] = Object.assign({}, all[id], { [got.person]: kept }); }',
      "void e;", "noWithdrawAfter"],
    ["withdraw-admin-unplace", 'if (above.has(p)) continue; /* plant:withdraw-admin-unplace */', "", "adminOnce"],
  ]) {
    const t = plantedTree(name, [[path.join("shell", "main.js"), from, to]]);
    planted[name] = !t ? "anchor" : (await run163b(t))[part] === false ? "red" : "held";
  }
  out.plants = !!planted.off || Object.values(planted).every((v) => v === "red");
  out.planted = JSON.stringify(planted);
  check(Object.values(out).filter((v) => typeof v === "boolean").every(Boolean),
    "si163b a refused withdrawal of one person stays owed while another's goes; that person admitted again is sent, ends the owed withdrawal, and"
    + " no later pass sends it after the admission; one refused \"administrator\" is sent once: " + Object.entries(out).map(([k, v]) => k + "=" + v).join(" "));
});
/* si164: the line of a refused removal outlives Desks reads that are never painted. Two such answers overlap (both hold it), and a refusal
   is told after both; the Desks screen paints each answer, the first twice, and acknowledges by the ids it painted, once each and only
   after the screen holds them: the painted line is gone after, and the newer, never painted, stays. */
const run164 = async (root, source) => {
  const page = { drawn: [], acks: [], early: 0 };
  const ack = async (answers) => {
    let s = null;
    s = await studio(SIGNED, { source, api: { adminRefusedSeen: (ids) => {
      if (plainText(s.main()).indexOf(ADMIN_LINE("Kit")) < 0) page.early++;
      page.acks.push(ids); return Promise.resolve({});
    } } });
    const paint = s.P.paintDesks || s.get("paintDesks");
    for (const [i, list] of [answers[0], answers[0], answers[1]].entries()) {
      Object.assign(s.P.S, { teams: [], teamPickDir: TEAM_DIR, desksLoadedFor: null, desks: { lead: true, signing: true, file: "ours", adminRefused: list } });
      if (paint) paint();
      page.drawn.push(plainText(s.main()));
      await tick();
      if (i === 0) page.firstAcks = page.acks.length;
    }
    return page.acks.slice();
  };
  const { o } = await run163(root, ack, "p-0b1c2d3e4f5a6b7c");
  const line = ADMIN_LINE("Kit"), names = (l) => JSON.stringify((l || []).map((x) => x && x.name));
  const kitId = o.told && o.told[0] && o.told[0].id;
  return {
    kept: names(o.told) === '["Kit"]' && JSON.stringify(o.toldAgain) === JSON.stringify(o.told),
    paintedOnce: page.drawn.length === 3 && page.drawn.every((t) => t.split(line).length === 2)
      && JSON.stringify(page.acks) === JSON.stringify([[kitId]]) && page.firstAcks === 1,
    afterPaint: page.acks.length > 0 && page.early === 0,
    goneAfter: Array.isArray(o.toldAfter) && !o.toldAfter.some((x) => x.id === kitId),
    newerStays: Array.isArray(o.toldAfter) && o.toldAfter.length === 1 && o.toldAfter[0].id !== kitId && /^[0-9a-f]{16}$/.test(o.toldAfter[0].id),
    said: JSON.stringify([o.told, page.acks, page.early, o.toldAfter]),
  };
};
await leg("si164", async () => {
  const out = await run164(ROOT);
  const planted = process.env.ETIUDA_PLANTS === "off" ? { off: "skipped" } : {};
  if (!planted.off) {
    for (const [name, from, to, part] of [
      ["admin-refused-shown-taken", "  const cur = readStore();\n  return (Array.isArray(cur.adminRefused)",
        "  const cur = readStore(), was = cur.adminRefused; delete cur.adminRefused; writeStore(cur); cur.adminRefused = was;\n  return (Array.isArray(cur.adminRefused)", "kept"],
      ["admin-refused-seen", "  const rest = cur.adminRefused.filter((x) => !(x && seen.has(x.id))); /* plant:admin-refused-seen */", "  const rest = cur.adminRefused;", "goneAfter"],
    ]) {
      const t = plantedTree(name, [[path.join("shell", "main.js"), from, to]]);
      planted[name] = !t ? "anchor" : (await run164(t))[part] === false ? "red" : "held";
    }
    const teamPage = fs.readFileSync(path.join(ROOT, "ui", "team-page.js"), "utf8");
    for (const [name, edits, part] of [
      ["tp-admin-ack-once", [["    const ids = adminRefusedDrawn.filter((id) => !adminRefusedAcked.has(id));", "    const ids = adminRefusedDrawn.slice();"]], "paintedOnce"],
      ["tp-admin-ack-painted", [["    adminRefusedAck(); /* plant:tp-admin-ack-painted */", ""],
        ['    $("#main").innerHTML = newerOut(\'<div class="pad desks-screen">\'', '    adminRefusedAck(); $("#main").innerHTML = newerOut(\'<div class="pad desks-screen">\'']], "afterPaint"],
    ]) {
      const text = edits.every(([a]) => teamPage.split(a).length === 2) ? edits.reduce((t, [a, b]) => t.replace(a, () => b), teamPage) : null;
      planted[name] = !text ? "anchor" : (await run164(ROOT, { "ui/team-page.js": text }))[part] === false ? "red" : "held";
    }
  }
  out.plants = !!planted.off || Object.values(planted).every((v) => v === "red");
  out.planted = JSON.stringify(planted);
  check(Object.values(out).filter((v) => typeof v === "boolean").every(Boolean),
    "si164 a refused removal's line outlives Desks reads never painted, is painted on the Desks screen and acknowledged once, and is gone after: "
    + Object.entries(out).map(([k, v]) => k + "=" + v).join(" "));
});

/* ---- si165, Sign out everywhere by a dead kept sign-in (the directory's licence) ------------------------------------------- */
/* The kept refresh token the provider refuses is dropped in the press it fails in, and that same press goes the browser's way, once; a
   second press goes the browser's way at once and never asks the provider of the dead token again. */
/* A tree whose Microsoft provider names the service's id too, so the directory's route is asked with an access token. */
const SERVICE_ID165 = "3c2b1a09-8f7e-4d6c-9b5a-0f1e2d3c4b5a";
const treeWithService = (name) => {
  const { tree } = treeWithIds(name, MS.clientId, "");
  const at = path.join(tree, "src", "licence-client.mjs"), text = fs.readFileSync(at, "utf8");
  fs.writeFileSync(at, text.replace(/(id: "microsoft", issuer: "[^"]*", clientId: "[^"]*", clientSecret: "", service: )""/, (m, head) => head + JSON.stringify(SERVICE_ID165)));
  return tree;
};
const run165 = async (root, providerError = "invalid_grant") => {
  const tree = treeWithService("tree-dead-seal-" + (++shells));
  const sh = await shellOn({ root: root === ROOT ? tree : root });
  const REF = "5e".repeat(16), PERSON = "ab".repeat(32), forms = [], routes = [];
  const was = answer;
  let nonce = "";
  answer = (url, init) => {
    if (url === MS.token) {
      const form = new URLSearchParams(Buffer.from(init.body).toString("utf8"));
      forms.push(form.get("grant_type"));
      if (form.get("grant_type") === "refresh_token") return { status: 400, body: JSON.stringify({ error: providerError }) };
      const at = Math.floor(Date.now() / 1000);
      const claims = { iss: "https://login.microsoftonline.com/" + TID + "/v2.0", aud: MS.clientId, sub: "harbour-lamp-person", tid: TID,
        oid: "9a8b7c6d-5e4f-4a3b-8c2d-1e0f9a8b7c6d", exp: at + 3600, iat: at, nonce };
      return { status: 200, body: JSON.stringify({ token_type: "Bearer", id_token: jwt(claims), refresh_token: "rt-fresh-from-browser", access_token: "opaque" }) };
    }
    const route = String(url).replace(/^.*\/v1\//, "");
    routes.push(route);
    return route === "person/signout" ? { status: 200, body: JSON.stringify({ ok: true, people: [{ person: PERSON, did: "done" }], seats: { held: 1, of: 2 } }) }
      : { status: 404, body: "{}" };
  };
  /* Sign out everywhere on the Administration page: one part of studio:licence-people-act on the licence shown. */
  const pressOnce = async () => {
    const seen = sh.opened.length;
    const press = sh.ask("studio:licence-people-act", "signout", [PERSON], REF).catch((e) => ({ threw: String(e && e.message || e) }));
    for (let i = 0; i < 300 && sh.opened.length === seen; i++) await new Promise((r) => setTimeout(r, 10));
    if (sh.opened.length > seen) {
      const q = new URL(sh.opened[seen]).searchParams;
      nonce = q.get("nonce") || "";
      const back = await getWhole(q.get("redirect_uri") + "/?code=c0de&state=" + encodeURIComponent(q.get("state") || ""));
      await getWhole(q.get("redirect_uri") + String(back.headers.location || "/none"));
    }
    return press;
  };
  const out = {};
  try {
    await sh.mod.makeKey();
    fs.writeFileSync(sh.file("licence-service.json"), JSON.stringify({ by: "signin", provider: "microsoft", signinCode: CODE1,
      signinAdministers: [{ licence: REF, name: "Harbour", role: "directory", held: 1, of: 2 }], refreshSealed: Buffer.from("rt-dead-kept").toString("base64") }));
    const first = await pressOnce();
    out.firstForms = forms.slice(); out.firstOpened = sh.opened.length; out.firstRoutes = routes.filter((r) => r === "person/signout").length;
    out.firstError = first && (first.error || first.threw) ? String(first.error || first.threw) : "";
    forms.length = 0;
    await pressOnce();
    out.secondForms = forms.slice(); out.secondOpened = sh.opened.length;
  } finally { answer = was; sh.done(); }
  return out;
};
await leg("si165", async () => {
  const o = await run165(ROOT), c = await run165(ROOT, "interaction_required");
  const parts = {
    oneBrowser: JSON.stringify(o.firstForms) === JSON.stringify(["refresh_token", "authorization_code"]) && o.firstOpened === 1 && o.firstRoutes === 1 && !o.firstError,
    noLoop: JSON.stringify(o.secondForms) === JSON.stringify(["authorization_code"]) && o.secondOpened === 2,
    /* A scope refused for an interaction: the browser this press, the seal kept, so the next press asks the provider again, then the browser. The
       seal is read by what the shell does with it, as the state file may keep it apart. */
    consentKept: JSON.stringify(c.firstForms) === JSON.stringify(["refresh_token", "authorization_code"]) && c.firstOpened === 1 && !c.firstError
      && JSON.stringify(c.secondForms) === JSON.stringify(["refresh_token", "authorization_code"]) && c.secondOpened === 2,
  };
  const planted = process.env.ETIUDA_PLANTS === "off" ? { off: "skipped" } : {};
  if (!planted.off) for (const [name, from, to, part] of [
    ["directory-dead-browser", "  if (!r) { /* plant:directory-dead-browser */", "  if (!r && !st.refreshSealed) {", "oneBrowser"],
    ["directory-dead-dropped", "if (sameSignIn(st, now) && now.refreshSealed === st.refreshSealed) {", "if (false) {", "noLoop"],
    ["directory-browser-kept", "    } else if (r && r.browser === true) r = null; /* plant:directory-browser-kept */", "    } else if (false) r = null;", "consentKept"],
  ]) {
    const tree = treeWithService("tree-dead-plant-" + name);
    const at = path.join(tree, "shell", "main.js"), text = fs.readFileSync(at, "utf8");
    if (text.split(from).length !== 2) { planted[name] = "anchor"; continue; }
    fs.writeFileSync(at, text.replace(from, () => to));
    const p = await run165(tree, part === "consentKept" ? "interaction_required" : "invalid_grant");
    const held = part === "oneBrowser" ? (JSON.stringify(p.firstForms) === JSON.stringify(["refresh_token", "authorization_code"]) && p.firstOpened === 1)
      : part === "consentKept" ? (JSON.stringify(p.secondForms) === JSON.stringify(["refresh_token", "authorization_code"]))
      : (JSON.stringify(p.secondForms) === JSON.stringify(["authorization_code"]));
    planted[name] = held ? "held" : "red";
  }
  parts.plants = !!planted.off || Object.values(planted).every((v) => v === "red");
  check(Object.values(parts).every(Boolean), "si165 Sign out everywhere by a kept sign-in the provider refuses for good drops it and goes the browser's way in the same"
    + " press, once, and a second press goes the browser's way at once; a scope refused for an interaction goes the browser's way and keeps the seal, the next press"
    + " asking the provider again: " + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" ")
    + " " + JSON.stringify(Object.assign({}, o, { planted })).slice(0, 500));
});

/* ---- si166, a co-administrator's Administration through the shell (the ownership design's rule 1) ------------------------------------- */
/* What the service lets a co-administrator do the shell asks for them too: the organisation read, a team's leader changed and a seat
   released, each on the licence chosen; a person who administers nothing is still answered none and nothing is sent, and a directory's
   administrator reads the organisation alone (tests/administration-tab.mjs ad46) and changes nothing of this. */
const run166 = async (root) => {
  const REF = "c6".repeat(16), TEAM = "t-" + "c6".repeat(8);
  const routes = {
    "org/teams": { ok: true, as: "coadmin", counts: { held: 3, of: 20 }, teams: [{ team: TEAM, name: "Support north", lead: P_JAN, size: 1 }] },
    "team/leader": { ok: true, order: "ab".repeat(16) },
    "seat/free": { ok: true, people: [{ person: P_TOM, did: "done" }], seats: { held: 2, of: 20 } },
    "seat/list": { ok: true, seats: [], counts: { held: 3, of: 20 }, as: "coadmin", coadmins: [], lapsed: [] },
  };
  return shell1017({ routes, root }, async (sh, sent) => {
    const r = {};
    /* The owner's list (person/list) read after a change of leader is the move book's, not one of these acts. */
    const acts = () => sent.filter((x) => x.route !== "seat/list" && x.route !== "person/list").map((x) => x.route + (x.body.licence ? "@" + x.body.licence : ""));
    const as = (role) => fs.writeFileSync(sh.file("licence-service.json"), JSON.stringify(Object.assign({ by: "signin", provider: "microsoft", signinCode: CODE1, signinOwner: false },
      role ? { signinAdministers: [{ licence: REF, name: "Acme", role, held: 3, of: 20 }] } : {})));
    as("coadmin");
    const org = await sh.ask("studio:licence-org");
    const moved = await sh.ask("studio:licence-org-leader", TEAM, P_TOM, REF);
    const freed = await sh.ask("studio:licence-people-act", "release", [P_TOM], REF);
    r.coadmin = !!org && !!org.org && org.org.teams.length === 1 && org.org.teams[0].lead === P_JAN && !!moved && !moved.error && !!freed && !freed.error
      && acts().join() === ["org/teams@" + REF, "team/leader@" + REF, "seat/free@" + REF].join();
    for (const role of [null, "directory"]) {
      as(role);
      const n = sent.length, t = await sh.ask("studio:licence-org"), read = sent.length - n;
      /* A directory's administrator changes a team's leader by their own tokens (tests/administration-tab.mjs), so theirs is asked of making one. */
      const m = await refusedText(() => (role ? sh.ask("studio:licence-lead-make", P_TOM, REF) : sh.ask("studio:licence-org-leader", TEAM, P_TOM, REF))), f = await refusedText(() => sh.ask("studio:licence-people-act", "release", [P_TOM], REF));
      r[role || "none"] = !!t && (role ? !!t.org && t.org.teams.length === 1 && read === 1 : t.reason === "refused" && read === 0) && m.length > 0 && f.length > 0 && sent.length === n + read;
    }
    r.seen = JSON.stringify(acts()).slice(0, 300);
    return r;
  });
};
await leg("si166", async () => {
  const out = await run166(ROOT);
  const planted = process.env.ETIUDA_PLANTS === "off" ? { off: "skipped" } : {};
  if (!planted.off) for (const [name, from, to] of [
    ["admin-here", "const adminHere = (st) => ownerHere(st) || (st.by === \"signin\" && !managedHere() && [\"owner\", \"coadmin\"].indexOf(chosenRole(st)) >= 0); /* plant:admin-here */",
      "const adminHere = (st) => ownerHere(st);"],
  ]) {
    const t = plantedTree(name, [[path.join("shell", "main.js"), from, to]]);
    planted[name] = !t ? "anchor" : (await run166(t)).coadmin === false ? "red" : "held";
  }
  out.plants = !!planted.off || Object.values(planted).every((v) => v === "red");
  out.planted = JSON.stringify(planted);
  check(Object.values(out).filter((v) => typeof v === "boolean").every(Boolean),
    "si166 a co-administrator's Studio reads the organisation, changes a team's leader and releases a seat through the shell, each on the licence chosen, as"
    + " the service allows them; a person who administers nothing is answered none and nothing is sent, and a directory's administrator reads the"
    + " organisation and changes nothing of this: "
    + Object.entries(out).map(([k, v]) => k + "=" + v).join(" "));
});

/* ---- si167, a co-administrator who leads a team removes an ordinary member (MU5's lead stays, read from who leads) -------------------- */
/* An administrator's seat/list names every seat: a member who leads no team and administers nothing is no team leader, so the co-administrator
   leading the team removes them; a member the list marks a leader still stays. */
const run167 = async (root) => {
  const was = answer, sent = [];
  let kitLeads = false;
  answer = async (url) => {
    const route = String(url).replace(/^.*\/v1\//, "");
    sent.push(route);
    if (route === "seat/list") return { status: 200, body: JSON.stringify({ ok: true, as: "coadmin", coadmins: [], lapsed: [], counts: { held: 3, of: 20 }, seats: [
      { person: "e9".repeat(32), you: true, leader: true, coadmin: true, team: 1, proved: "2026-11-03" },
      { person: P_OWN, you: false, owner: true, team: 0, proved: "2026-11-03" },
      { person: PERSON_KIT, you: false, leader: kitLeads, team: 0, proved: "2026-11-03" }] }) };
    return route === "person/withdraw" ? { status: 200, body: '{"ok":true}' } : { status: 404, body: "{}" };
  };
  const run = async () => {
    const w = await removeWorld({ [TEAM_ID]: [DESK_KIT1, DESK_ADA1] }, null, null, { names: { [DESK_KIT1]: "Kit" }, root });
    try {
      fs.writeFileSync(w.sh.file("licence-service.json"), JSON.stringify({ by: "signin", provider: "microsoft", signinCode: CODE1,
        signinAdministers: [{ licence: "c7".repeat(16), name: "Acme", role: "coadmin", held: 3, of: 20 }] }));
      fs.writeFileSync(w.sh.file("team-people.json"), JSON.stringify({ [TEAM_ID]: { [PERSON_KIT]: { code: KIT, at: 1 } } }));
      fs.writeFileSync(w.sh.file("desk-seats.json"), JSON.stringify({ [TEAM_ID]: { desks: { [DESK_KIT1]: seatedAs(PERSON_KIT, KIT), [DESK_ADA1]: seatedAs(PERSON_ADA, ADA) } } }));
      sent.length = 0;
      const shown = w.sh.mod.removalShownNow ? await w.sh.mod.removalShownNow(TEAM_ID, [{ id: DESK_KIT1 }, { id: DESK_ADA1 }]) : null;
      const r = await w.sh.ask("studio:member-remove", TEAM_DIR, TEAM_ID, DESK_KIT1, true);
      await w.settle();
      return { shown, r, removed: w.removed.slice(), sent: sent.slice() };
    } finally { w.stop(); }
  };
  let plain = null, leads = null;
  try { plain = await run(); kitLeads = true; leads = await run(); } finally { answer = was; }
  return {
    removes: !!plain && !!plain.shown && !!plain.shown[DESK_KIT1] && plain.shown[DESK_KIT1].lead === false && !!plain.r && !plain.r.error
      && JSON.stringify(plain.removed) === JSON.stringify([[TEAM_ID, DESK_KIT1]]) && plain.sent.includes("person/withdraw"),
    leaderStays: !!leads && !!leads.r && !!leads.r.error && leads.removed.length === 0 && !leads.sent.includes("person/withdraw"),
    said: JSON.stringify([plain && plain.r, plain && plain.shown, leads && leads.r]).slice(0, 400),
  };
};
await leg("si167", async () => {
  const out = await run167(ROOT);
  const planted = process.env.ETIUDA_PLANTS === "off" ? { off: "skipped" } : {};
  if (!planted.off) for (const [name, from, to] of [
    ["lead-persons-leader", "persons: new Set(a.seats.filter((s) => !s.you && s.leader === true).map((s) => s.person)), /* plant:lead-persons-leader */",
      "persons: new Set(a.seats.filter((s) => !s.you && !(s.coadmin === true && s.leader !== true)).map((s) => s.person)),"],
  ]) {
    const t = plantedTree(name, [[path.join("shell", "main.js"), from, to]]);
    planted[name] = !t ? "anchor" : (await run167(t)).removes === false ? "red" : "held";
  }
  out.plants = !!planted.off || Object.values(planted).every((v) => v === "red");
  out.planted = JSON.stringify(planted);
  check(Object.values(out).filter((v) => typeof v === "boolean").every(Boolean),
    "si167 a co-administrator leading a team removes an ordinary member of it, whom their full seat list names as no team leader; a member the list"
    + " marks a team leader still stays: " + Object.entries(out).map(([k, v]) => k + "=" + v).join(" "));
});

/* ---- si168, a key of this computer's own (src/computer-key.mjs): made for a sign-in in the browser, beside the signing key on every request ---- */
/* One shell, the licence service standing in: a refused sign-in keeps no key; one that is taken was made for the computer's key (its nonce) and
   carries its signature over the bytes the signing key signs; signed in again it is the same computer; a Sign out names that computer, sets no
   doors, and where the service is not reached keeps an end that still names it; the next sign-in is a new computer. */
await leg("si168", async () => {
  const { tree } = treeWithIds("tree-computer", MS.clientId, "");
  const sh = await shellOn({ root: tree, stopped: true, env: { STUDIO_VENDOR_KEY: null, STUDIO_TEST_RELAY_SYNC: "none" } });
  const keyOf = (hex) => crypto.createPublicKey({ key: Buffer.concat([Buffer.from("302a300506032b6570032100", "hex"), Buffer.from(String(hex), "hex")]), format: "der", type: "spki" });
  const holds = (bytes, pub, sig) => /^[0-9a-f]{128}$/.test(String(sig)) && crypto.verify(null, Buffer.from(bytes), keyOf(pub), Buffer.from(sig, "hex"));
  const read = (n) => { try { return JSON.parse(fs.readFileSync(sh.file(n), "utf8")); } catch { return null; } };
  const owed = () => fs.readdirSync(sh.ud).filter((n) => /^key-end-owed-/.test(n));
  const was = answer, sent = [];
  let up = true, taken = true;
  const signs = async () => {
    const setNonce = standIn(MS, { service: taken ? ENDED_ANSWER : { ok: false, reason: "no-licence" }, claims: { iat: Math.floor(Date.now() / 1000), exp: Math.floor(Date.now() / 1000) + 3600 } });
    const stand = answer;
    answer = (url, init) => {
      const route = /\/v1\//.test(String(url)) ? String(url).replace(/^.*\/v1\//, "") : "";
      if (route) sent.push({ route, up, body: init && init.body ? JSON.parse(Buffer.from(init.body).toString("utf8")) : null });
      if (route === "keys/end") return up ? { status: 200, body: '{"ok":true,"ended":true,"others":true}' } : { status: 503, body: '{"ok":false,"reason":"unreached"}' };
      return stand(url, init);
    };
    const seen = sh.opened.length;
    const press = sh.ask("studio:licence-signin", "microsoft").catch((e) => ({ threw: String(e && e.message || e) }));
    for (let i = 0; i < 200 && sh.opened.length === seen; i++) await new Promise((r) => setTimeout(r, 10));
    let q = new URL(sh.opened[seen] || "https://x.invalid/").searchParams;
    const redirect = q.get("redirect_uri") || "http://127.0.0.1:1";
    setNonce(q.get("nonce"));
    let back = await getWhole(redirect + "/?code=c0de&state=" + encodeURIComponent(q.get("state") || ""));
    const page = await getWhole(redirect + String(back.headers.location || "/none"));
    if (page.status === 303 && /^https:\/\/login\.microsoftonline\.com\//.test(String(page.headers.location || ""))) {
      q = new URL(String(page.headers.location)).searchParams;
      back = await getWhole(redirect + "/?code=c0de&state=" + encodeURIComponent(q.get("state") || ""));
      await getWhole(redirect + String(back.headers.location || "/none"));
    }
    await press;
    const body = (sent.filter((x) => x.route === "signin").pop() || {}).body || {}, file = read("computer-key.json");
    const bytes = Q.signinBytes({ provider: body.provider, tokenHash: await Q.tokenHash(String(body.idToken)), lead: body.lead, t: body.t, seed: body.seed, platform: body.platform, member: body.member });
    const nonce = JSON.parse(Buffer.from(String(body.idToken).split(".")[1] || "e30", "base64url").toString("utf8")).nonce;
    return { computer: body.computer, file: file && file.key, both: holds(bytes, body.lead, body.sig) && holds(bytes, body.computer, body.csig) && body.computer !== body.lead,
      nonce: !!body.computer && nonce === await Q.signinNonce(body.computer, body.seed) };
  };
  let parts = {}, r = [], ends = [], lists = null, owedOut = [], owedMiss = [], owedTaken = [], goneFile = null, lead = "";
  try {
    taken = false; r.push(await signs());
    taken = true; r.push(await signs(), await signs());
    lead = (read("signing-key.json") || {}).public;
    await sh.ask("studio:licence-keys");
    lists = (sent.filter((x) => x.route === "keys/list").pop() || {}).body || {};
    fs.writeFileSync(sh.file("teams.json"), JSON.stringify({ format: 1, kind: "etiuda-studio-teams", teams: { [TEAM_ID]: { relay: {
      rt: "6d".repeat(16), url: "https://etiuda.dev/relay/v1/", created: true, door: lead + ":" + "5e".repeat(16) } } } }) + "\n");
    up = false;
    await sh.ask("studio:licence-signout");
    goneFile = read("computer-key.json"); owedOut = owed();
    try { await sh.ask("studio:licence-check"); } catch { /* the check's own refusal */ }
    owedMiss = owed();
    r.push(await signs());
    owedTaken.push(owed().length);
    up = true;
    try { await sh.ask("studio:licence-check"); } catch { /* as above */ }
    owedTaken.push(owed().length);
    ends = sent.filter((x) => x.route === "keys/end");
  } finally { answer = was; sh.done(); }
  const [no, one, two, three] = r;
  const endHolds = (b) => { const bytes = Q.keysEndBytes({ key: b.key, lead: b.lead, t: b.t }); return b.key === one.computer && b.computer === one.computer && b.lead === lead && holds(bytes, lead, b.sig) && holds(bytes, b.computer, b.csig); };
  parts = {
    refusedKeepsNone: no.file === null && no.both,
    made: one.both && one.nonce && one.file === one.computer && one.computer !== no.computer,
    stands: two.both && two.nonce && two.computer === one.computer && two.file === one.computer,
    everyRequest: lists.computer === one.computer && holds(Q.keysListBytes({ lead, t: lists.t }), lead, lists.sig) && holds(Q.keysListBytes({ lead, t: lists.t }), one.computer, lists.csig),
    signedOut: goneFile === null && !sent.some((x) => x.route === "door/set"),
    owedNamesIt: owedOut.length === 1 && owedOut[0] === "key-end-owed-" + String(one.computer).slice(0, 16) + ".json" && owedMiss.length === 1,
    newOne: three.both && three.nonce && three.computer !== one.computer && three.file === three.computer,
    owedStays: JSON.stringify(owedTaken) === "[1,0]" && ends.length >= 3 && ends.every((x) => endHolds(x.body)) && ends[ends.length - 1].up,
  };
  check(Object.values(parts).every(Boolean), "si168 a key of this computer's own is made for a sign-in in the browser and kept once it is taken, signs beside the signing key, and stands through a second"
    + " sign-in; Sign out ends that computer alone and sets no doors, an end not taken names it still after the next sign-in, which is a new computer: " + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" "));
});

/* ---- si169, signing another computer out is asked first ------------------------------------------------------------------------------ */
await leg("si169", async () => {
  const H1 = "a1".repeat(16), H2 = "b2".repeat(16);
  const KEYS = [{ key: H1, platform: "windows", signedIn: NOW - 3600000, seen: NOW - 60000, you: true }, { key: H2, platform: "mac", signedIn: NOW - 86400000, seen: NOW - 86400000, you: false }];
  const run = async (lang, led) => {
    const s = await studio(SIGNED, { lang, api: { licenceKeys: () => Promise.resolve({ error: null, keys: KEYS }), licenceKeyEnd: () => Promise.resolve({ error: null, keys: [KEYS[0]], ended: true, endReason: "" }) } });
    s.P.S.teams = led ? [{ id: TEAM_ID, name: "Lantern", led: true }] : [];
    const bub = (h) => { const at = h.indexOf('id="keyEndBub"'); return at < 0 ? "" : h.slice(at, h.indexOf("</div></div>", at)); };
    const before = bub(s.sx());
    await s.press("key-end", { "data-v": H2 });
    const asked = bub(s.sx()), early = s.calls.some((c) => c.indexOf("licenceKeyEnd") === 0);
    await s.press("key-end-close");
    const closed = bub(s.sx()), none = s.calls.some((c) => c.indexOf("licenceKeyEnd") === 0);
    await s.press("key-end", { "data-v": H2 });
    await s.press("key-end-go", { "data-v": H2 });
    return { before, asked, text: plainText("<i " + asked).replace(/\u00a0/g, " "), early: early || none, closed, after: bub(s.sx()), sent: s.calls.filter((c) => c === "licenceKeyEnd:" + H2).length };
  };
  const en = await run("en", true), other = await run("en", false), pl = await run("pl", true), plOther = await run("pl", false);
  const all = [en, other, pl, plOther];
  const parts = {
    asked: all.every((x) => !x.before && !!x.asked && !x.early && !x.closed && !x.after && x.sent === 1),
    leader: en.text.indexOf("Sign out this computer?") >= 0 && /macOS, signed in (\d{1,2}\s[^\s\d,]{3}(?:\s\d{4})?(?:, \d\d:\d\d)?), last used (\d{1,2}\s[^\s\d,]{3}(?:\s\d{4})?(?:, \d\d:\d\d)?)/.test(en.text) && en.text.indexOf("Until the keys are replaced, it can still lead your teams and read their files.") >= 0 && other.text.indexOf("lead your teams") < 0,
    anyone: other.text.indexOf("it can still open what it already holds, and for up to 30 days it can go on receiving new revisions from your teams.") >= 0,
    polish: pl.text.indexOf("Wylogować ten komputer?") >= 0 && /macOS, zalogowano (\d{1,2}\s[^\s\d,]{3}(?:\s\d{4})?(?:, \d\d:\d\d)?), ostatnio używany (\d{1,2}\s[^\s\d,]{3}(?:\s\d{4})?(?:, \d\d:\d\d)?)/.test(pl.text) && pl.text.indexOf("nadal może prowadzić zespoły i odczytywać ich pliki.") >= 0 && plOther.text.indexOf("nadal może otwierać to, co już ma, i najwyżej przez 30 dni otrzymywać nowe wydania z zespołów tej osoby.") >= 0,
    buttons: /data-act="key-end-close">Cancel</.test(en.asked) && /data-act="key-end-go" data-v="b2[^>]*>Sign out</.test(en.asked) && /data-act="key-end-go"[^>]*>Wyloguj</.test(pl.asked)
      && all.every((x) => (x.asked.match(/<button/g) || []).length === 3),
    /* MOVED (two buttons until the keys could be replaced): between the two, the window that asks of the keys; and the password comes first. */
    replace: /Cancel<\/button><button[^>]*data-act="keys-replace-ask"[^>]*>Sign out and replace the keys<\/button><button/.test(en.asked)
      && /Anuluj<\/button><button[^>]*data-act="keys-replace-ask"[^>]*>Wyloguj i\u00a0?\s?wymień klucze<\/button><button/.test(pl.asked)
      && [en, other].every((x) => x.text.indexOf("replace the keys too. Change your Google or Microsoft password first.") >= 0)
      && [pl, plOther].every((x) => x.text.indexOf("Najpierw należy zmienić hasło konta Google lub Microsoft.") >= 0),
  };
  check(Object.values(parts).every(Boolean), "si169 another computer's Sign out asks first what it can still do until the keys are replaced, for a team leader and for anyone else; Cancel sends nothing and the"
    + " bubble's Sign out does; English and Polish: " + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" "));
});

/* ---- si170, the keys replaced: the window that asks, and how it stands in Account ---------------------------------------------------- */
await leg("si170", async () => {
  const KEYS = [{ key: "a1".repeat(16), platform: "windows", signedIn: NOW - 3600000, seen: NOW - 60000, you: true }];
  const flat = (h) => plainText(h).replace(/&#39;/g, "'").replace(/\u00a0/g, " ").replace(/\s+/g, " ");
  const st = (r) => Object.assign({}, SIGNED, { replacing: Object.assign({ state: "", done: false, kept: [] }, r) });
  const open = (o) => studio(st(o.r || {}), { lang: o.lang, api: { licenceKeys: () => Promise.resolve({ error: null, keys: o.keys || KEYS }),
    keysReplaceAbout: () => Promise.resolve(o.about || { error: null, known: true, apart: [] }), keysReplace: () => Promise.resolve(Object.assign({ error: null }, st({ state: "running" }))) } });
  const asked = async (lang, apart) => {
    const s = await open({ lang, about: { error: null, known: true, apart } });
    await s.press("keys-replace-ask");
    const html = s.home.node("#dlg").innerHTML, early = s.calls.includes("keysReplace"), cover = s.P.S.cover;
    await s.press("cover-close");
    const shut = !s.P.S.cover && !s.calls.includes("keysReplace");
    await s.press("keys-replace-ask"); await s.press("keys-replace-go");
    return { html, text: flat(html), ok: cover === "keys-replace" && !early && shut && s.calls.filter((c) => c === "keysReplace").length === 1 && !s.P.S.cover, after: flat(s.sx()) };
  };
  const none = await asked("en", []), named = await asked("en", ["Lantern", "Quay"]), mixed = await asked("en", ["Lantern", ""]), pl = await asked("pl", ["Lantern"]), plNone = await asked("pl", []);
  const unknown = await open({ about: { error: null, known: false, apart: [] } });
  await unknown.press("keys-replace-ask");
  const row = async (lang, r, keys) => { const h = (await open({ lang, r, keys })).sx(); return { h, t: flat(h) }; };
  const kept = [{ team: "q1w2e3", name: "Harbour" }];
  const half = await row("en", { state: "signin" }), run = await row("en", { state: "running" }), done = await row("en", { done: true }), left = await row("en", { kept }), both = await row("en", { done: true, kept }),
    bare = await row("en", { state: "signin" }, []), halfPl = await row("pl", { state: "signin" }), leftPl = await row("pl", { kept }), plain = await row("en", {}),
    missed = await row("en", { missed: true, kept }), missedPl = await row("pl", { missed: true }), missedGoing = await row("en", { state: "running", missed: true }),
    one = await row("en", { done: true, copies: ["own"] }), two = await row("en", { copies: ["own", "company"] }), org = await row("en", { done: true, copies: ["company"] }), onePl = await row("pl", { done: true, copies: ["own"] }), orgPl = await row("pl", { done: true, copies: ["company"] }), twoPl = await row("pl", { copies: ["own", "company"] }),
    copiesKept = await row("en", { copies: ["own"], kept });
  const OWN = "The teams have new keys, but your own synced copy still has the old ones, because the organisation does not allow synced copies on this computer. A lost computer can still open that copy. To prevent this, replace the keys again on a computer where syncing is on, or delete the synced copy in Etiuda Desk on such a computer.",
    ORG = "The teams have new keys, but the organisation's synced copy still has the old ones, because the organisation does not allow synced copies on this computer. A lost computer can still open that copy. To prevent this, replace the keys again on a computer where syncing is on.",
    BOTH = "The teams have new keys, but both synced copies, your own and the organisation's, still have the old ones, because the organisation does not allow synced copies on this computer. A lost computer can still open them. To prevent this, replace the keys again on a computer where syncing is on.",
    OWN_PL = "Zespoły mają nowe klucze, ale własna zsynchronizowana kopia ma nadal dotychczasowe, ponieważ organizacja nie pozwala na synchronizację na tym komputerze. Utracony komputer nadal może otworzyć tę kopię. Aby temu zapobiec, należy na komputerze z włączoną synchronizacją ponownie wymienić klucze albo usunąć zsynchronizowaną kopię w Etiudzie Desk.",
    ORG_PL = "Zespoły mają nowe klucze, ale zsynchronizowana kopia organizacji ma nadal dotychczasowe, ponieważ na tym komputerze organizacja nie pozwala na synchronizację. Utracony komputer nadal może otworzyć tę kopię. Aby temu zapobiec, należy ponownie wymienić klucze na komputerze z włączoną synchronizacją.",
    BOTH_PL = "Zespoły mają nowe klucze, ale obie zsynchronizowane kopie, własna i organizacji, mają nadal dotychczasowe, ponieważ organizacja nie pozwala na synchronizację na tym komputerze. Utracony komputer nadal może otworzyć te kopie. Aby temu zapobiec, należy ponownie wymienić klucze na komputerze z włączoną synchronizacją.";
  const team = async (teams) => { const s = await studio(Object.assign({}, SIGNED, { store: { teams } })); s.P.S.screen = "team"; s.get("paintTeams")(); return s.main(); };
  const apartPage = await team("apart"), calm = await team("");
  const ASK = /data-act="keys-replace-ask"/, GO = /data-act="keys-replace-go"/;
  const parts = {
    window: [none, named, mixed, pl, plNone].every((x) => x.ok && (x.html.match(/<b>/g) || []).length === 3 && /id="keysStay" data-act="cover-close"/.test(x.html) && GO.test(x.html)),
    words: none.text.indexOf("Replace the keys?") >= 0 && none.text.indexOf("First, secure the account. Change the password") >= 0 && none.text.indexOf("your teams, their members and their catalogs stay as they are") >= 0,
    noApart: none.text.indexOf("another computer") < 0 && plNone.text.indexOf("innego komputera") < 0,
    apart: named.text.indexOf("The teams led from another computer (Lantern, Quay) come under the new key") >= 0 && named.text.indexOf("the teams led from this computer, their members") >= 0
      && mixed.text.indexOf("Teams led from another computer come under the new key") >= 0 && mixed.text.indexOf("Lantern") < 0,
    polish: pl.text.indexOf("Wymienić klucze?") >= 0 && pl.text.indexOf("Zespoły prowadzone z innego komputera (Lantern) przejdą pod nowy klucz") >= 0,
    running: none.after.indexOf("Replacing the keys… Teams and this computer go on working meanwhile.") >= 0 && !ASK.test(run.h) && !GO.test(run.h),
    unknown: !unknown.P.S.cover && !unknown.calls.includes("keysReplace") && unknown.P.S.acctUnreached === true,
    halfway: [half, bare].every((x) => /ac-warn" data-keys-halfway/.test(x.h) && GO.test(x.h) && !ASK.test(x.h) && x.t.indexOf("Sign in to finish") >= 0) && halfPl.t.indexOf("Zaloguj się, aby dokończyć") >= 0,
    done: done.t.indexOf("The keys were replaced. Sign in again in Studio on your other computers") >= 0 && !/ac-warn/.test(done.h),
    kept: [left, both].every((x) => /ac-warn" data-keys-kept/.test(x.h) && ASK.test(x.h) && x.t.indexOf("were being moved: Harbour. Until that changes") >= 0) && !/data-keys-done/.test(left.h) && /data-keys-done/.test(both.h)
      && leftPl.t.indexOf("Te zespoły zachowują dotychczasowy klucz") >= 0,
    missed: /ac-warn" data-keys-missed/.test(missed.h) && (missed.h.match(/data-act="keys-replace-ask"/g) || []).length === 1 && /data-keys-kept/.test(missed.h) && !/data-keys-missed/.test(missedGoing.h + plain.h)
      && missed.t.indexOf("The keys were not replaced, because the licence service did not answer in time. The old keys still work, also on a lost computer, so the replacement has to be started again.") >= 0
      && missedPl.t.indexOf("Klucze nie zostały wymienione, ponieważ usługa licencji nie odpowiedziała na czas. Dotychczasowe klucze nadal działają, także na utraconym komputerze, dlatego wymianę trzeba rozpocząć od nowa.") >= 0 && ASK.test(missedPl.h),
    copies: [[one, OWN], [org, ORG], [two, BOTH], [onePl, OWN_PL], [orgPl, ORG_PL], [twoPl, BOTH_PL], [copiesKept, OWN]].every(([x, said]) => /ac-warn" data-keys-copies/.test(x.h) && x.t.indexOf(said) >= 0 && !/data-keys-done/.test(x.h)) && !/data-keys-copies/.test(done.h + plain.h + missed.h)
      && !ASK.test(one.h) && [two, twoPl, copiesKept].every((x) => (x.h.match(/data-act="keys-replace-ask"/g) || []).length === 1),
    plain: ASK.test(plain.h) && !/ac-warn|data-keys-done/.test(plain.h) && plain.t.indexOf("Replace the keys…") >= 0,
    teamPage: /data-lead-keys="apart"/.test(apartPage) && ASK.test(apartPage) && !!calm && !ASK.test(calm),
  };
  check(Object.values(parts).every(Boolean), "si170 Replace the keys asks in a window that names the teams another computer leads, only where there are any, and sends nothing on Cancel; Account says it is under way,"
    + " stopped halfway with Sign in to finish, done, not replaced, done but for the copies policy keeps from here, and which teams keep their old key for as long as they do; English and Polish: " + Object.entries(parts).map(([k, v]) => k + "=" + v).join(" "));
});

dropScratch(A5_SCRATCH, "sign-in");
console.log("sign-in: " + asserted + " assertion(s), " + failed + " failure(s)");
process.exit(Math.min(failed, 63));
