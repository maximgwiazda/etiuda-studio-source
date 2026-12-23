/* THE LICENCE SERVICE, FROM STUDIO'S SIDE (board 936, S6: the plan's L4).
 *
 *     import { quietCheck, take, planFor, grantHeld, signInFlow, afterCheck, keepWho, seatList, CHECK_MS, RETRY_MS }
 *              from "./licence-client.mjs";
 *
 * THE CRITERION: signing in (SIGN-IN, below) is the only way a lead gets or keeps a paid seat; a lead signed in gets a licence
 * file and a relay grant with no command line; the quiet check keeps both current on a schedule, keeps the revoked keys' list
 * and never rolls it back; and the relay is then offered and works. A Studio activated before by a purchase key, an address's
 * code or a trial by code keeps its licence file and is asked to sign in (afterCheck), and nobody is stranded.
 *
 * WHAT IS SENT. Each request is built from service/licence/requests.mjs, the very file the service's Worker reads, so the
 * bytes a signature covers cannot drift between the two (its shared vector, request-vector.json, holds one of each), and is
 * signed by this Studio's own signing key, which is the lead's key the licence and the grant are bound to. A request carries
 * the lead's public half, what its route names, a time and a signature, and nothing of a catalog, a desk or a team
 * (CLAUDE.md). `ask(route, bytes)` is the shell's one door, src/wire.cjs
 * licenceRequest, and nothing here reaches a network any other way.
 *
 * WHAT IS KEPT IS JUDGED FIRST, never taken on the service's word: the revoked keys' list only where the root signed it and
 * it is later than the one kept (src/licence.mjs laterRevocations); the licence only where verifyLicence accepts it under
 * the root with that list applied; the grant only where the pinned relay's own grantWhy holds it for this lead now, the key
 * its delegation names is not on that list (the test architect's E1 on S6), and it ends later than the one kept. A licence
 * the root signed by hand (one with no `via`) that holds is never written over by the service's (E2), and the file of a
 * licence refunded, or past its paid end (the service's PAID_ENDED), is moved aside to `.ended`, never
 * deleted and never written over (asideFor), and only a file the service issued; one the root signed by hand is never
 * touched. An answer longer than ANSWER_MAX is not read.
 *
 * THE SCHEDULE (planFor): a Studio that was never activated is never checked, so nothing is sent without the lead's own
 * act. Once activated, the quiet check runs when CHECK_MS has passed since the last that was answered, and a failed try
 * waits RETRY_MS, each less CHECK_EARLY_MS, so the shell's hourly look, late by a moment, still checks at every look: a person signed
 * out or removed on the service is asked to sign in within the hour. A key made again (the key the
 * activation bound is not this Studio's any more) asks the lead to sign in, since only the person can bring the seat to it.
 */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import * as Q from "../service/licence/requests.mjs";
import { verifyLicence, readLicenceFile, keptRevocations, diskRevocations, laterRevocations, revokedFileFor, revokedCopyFor, LICENCE_KIND, TRIAL_KIND } from "./licence.mjs";
import { relayRules } from "./engine.mjs";
import { orgOf } from "./desk-seat.mjs";
import { writeWhole } from "./whole-write.cjs";
import signinLab from "./signin-lab.cjs";
import managedPolicy from "./managed-policy.cjs";
import buyPath from "./buy-path.cjs";

const HOUR = 3600000;
const CHECK_MS = HOUR;
const RETRY_MS = HOUR;
const CHECK_EARLY_MS = 5 * 60000;
const ENDED = ".ended";
/* The service's `ended` for a paid licence past its paid end, beside a refund's "refunded": service/licence/core.mjs PAID_ENDED. */
const PAID_ENDED = "expired";
/* The longest answer read: a licence and a grant with their delegations, and the revoked keys' list, are a few KiB. */
const ANSWER_MAX = 256 * 1024;

/* A request's signature: the leader's key's, in hex; and where this computer has a key of its own (`open.computer`, src/computer-key.mjs), that
   key's over the same bytes beside it, as the two fields the service reads, which call() puts into the body. Every signed request passes here.
   `open.former`: the key is a former one of its person's, said and signed, so the service leaves this computer under the key in place (the check,
   the renewal and the doors alone take it). */
function signHex(open, bytes) {
  /* This computer's key file is there and was not read (shell/main.js computerHere): nothing is signed and `call` sends nothing. */
  if (open.computerShut) return { unsent: true };
  const own = open.computer, former = !!own && open.former === true, said = former ? Q.formerBytes(bytes) : bytes;
  const sign = (k) => crypto.sign(null, Buffer.from(said), k).toString("hex");
  return own ? Object.assign({ sig: sign(open.privateKey), computer: own.public, csig: sign(own.privateKey) }, former ? { former: true } : {}) : sign(open.privateKey);
}
/* The key a sign-in's token is made for, which the service holds its nonce against: this computer's own where it has one. */
const nonceKey = (open) => (open.computer ? open.computer.public : open.public);
/* THE LICENCE A REQUEST NAMES (the service's NAMES_LICENCE): the one the shell set on the key it opened, `open.licence`, or none. */
const namedLicence = (open) => (open && typeof open.licence === "string" && /^[0-9a-f]{32}$/.test(open.licence) ? { licence: open.licence } : {});
const writeJson = (at, doc) => { fs.mkdirSync(path.dirname(at), { recursive: true }); writeWhole(at, JSON.stringify(doc, null, 1) + "\n"); };
function readJsonOr(at) {
  try { return JSON.parse(fs.readFileSync(at, "utf8").replace(/^\uFEFF/, "")); } catch { return null; }
}

/* One call: the body as JSON bytes through `ask`; the service's answer where it said ok, else {ok: false, reason, said}.
   A service that does not answer, or answers something that is not its JSON, is "unreached", and nothing is changed. */
async function call(ask, route, body, max) {
  if (body.sig && body.sig.unsent) return { ok: false, reason: "unreached" };
  let res = null;
  const sent = body.sig && typeof body.sig === "object" ? Object.assign({}, body, body.sig) : body;
  try { res = await ask(route, Buffer.from(JSON.stringify(sent), "utf8")); } catch { return { ok: false, reason: "unreached" }; }
  if (res && res.bytes && res.bytes.length > (max || ANSWER_MAX)) return { ok: false, reason: "unreached", status: res.status }; /* plant:client-cap */
  let json = null;
  try { json = JSON.parse(Buffer.from(res && res.bytes ? res.bytes : []).toString("utf8")); } catch { json = null; }
  if (!json || typeof json !== "object" || Array.isArray(json)) return { ok: false, reason: "unreached", status: res ? res.status : 0 };
  if (json.ok === true) return json;
  const no = { ok: false, reason: typeof json.reason === "string" ? json.reason : "unreached",
    said: typeof json.said === "string" ? json.said : "", status: res.status };
  /* The revoked keys' list rides a refusal too (check's "signin"); take judges it as it judges any. */
  if (json.revoked !== undefined) no.revoked = json.revoked; /* plant:client-revoked-refusal */
  /* signin's "no-role" says beside it whether the token held the Administrator's role, which sends Studio to licence/admin, and the Agent's. */
  if (json.admin === true) no.admin = true;
  if (json.agent === true) no.agent = true; /* plant:client-agent-carry */
  /* What came of a request for an ownership, said beside a refused sign-in too. */
  if (json.told !== undefined) no.told = json.told;
  /* invite's "already-invited" names the lead whose invitation stands, said in Studio's sentence. */
  if (no.reason === "already-invited" && typeof json.name === "string" && json.name.trim()) no.name = textOr(json.name.trim(), 128); /* plant:client-invite-held */
  /* invite's "domain" names the domain it may not email, `public` where it is a public mail service; licence/set's "public-domain" the one
     it would not list. Each is said in Studio's sentence. */
  if ((no.reason === "domain" || no.reason === "public-domain") && typeof json.domain === "string") no.domain = textOr(json.domain, 253);
  if (no.reason === "domain" && json.public === true) no.public = true;
  /* invite's "removed" says where it was the mark of a pasted list, not the person's rank, that refused it. */
  if (no.reason === "removed" && json.listed === true) no.listed = true;
  /* signin's "removed" says that an invitation waits for them, which is joined on the desk. */
  if (no.reason === "removed" && Array.isArray(json.invited) && json.invited.length) no.invited = true;
  /* owner/take's "owned" names who took the ownership first, said in Studio's sentence. */
  if (no.reason === "owned" && typeof json.name === "string" && json.name.trim()) no.name = textOr(json.name.trim(), 128); /* plant:client-owned-name */
  if (no.reason === "owned" && typeof json.address === "string" && json.address.trim()) no.address = textOr(json.address.trim(), 254);
  /* team/take's and team/end's "led" names the computer that leads the team: its handle, which the confirmed press carries, and when it was last seen. */
  if (no.reason === "led" && HANDLE_RE.test(String(json.key))) { no.key = json.key; if (Number.isSafeInteger(json.seen)) no.seen = json.seen; }
  /* store/keys' "taken" and "moved" say where the row stands, and team/key's "older" which list is held. */
  if (["taken", "moved", "older"].includes(no.reason)) for (const k of ["epoch", "rev"]) if (Number.isSafeInteger(json[k])) no[k] = json[k];
  if (no.rev !== undefined && no.epoch === undefined) { no.rt = typeof json.rt === "string" && /^[0-9a-f]{32}$/.test(json.rt) ? json.rt : null; no.ended = json.ended === true; }
  /* move/team's "named" says the team the service already holds for the order. */
  if (no.reason === "named" && TEAM_RE.test(String(json.team))) no.team = json.team; /* plant:mv-client-named-team */
  /* signin's "no-licence" also carries the person's own sign-in code (aaedb9d1), so they can still be bought for, and what the service says
     of their payments: carried on this refusal alone for Buy (src/buy-path.cjs noLicenceKept, board 1020), never shown or traced. */
  if (no.reason === "no-licence") { /* plant:client-no-licence-carry */
    if (typeof json.me === "string" && SEAT_CODE.test(json.me)) no.me = json.me;
    for (const k of ["pays", "held"]) if (json[k] !== undefined) no[k] = json[k];
    if (json.managed === true) no.managed = true;
  }
  return no;
}

/* Where an ended licence's file is moved: `.ended` beside it, or where an earlier one lies there already (a paid time that ended, was
   paid again and ended again), `.ended-2`, `-3` and on, so nothing set aside is ever written over. */
function asideFor(file) {
  let at = file + ENDED;
  for (let n = 2; fs.existsSync(at); n++) at = file + ENDED + "-" + n; /* plant:client-aside-kept */
  return at;
}

/** The quiet check, signed by the lead's key; it registers no proof keys, so what is registered stays as it was. */
async function quietCheck(ask, open, now) {
  const lead = open.public, t = Math.floor(now);
  return call(ask, "check", { lead, t, sig: signHex(open, Q.checkBytes({ lead, t })) }); /* plant:client-check-body */
}

/** The grant held at `grantFile` where it holds for `lead` at `now` under `roots` (legs only), else null. */
function grantHeld(grantFile, lead, now, roots) {
  const g = readJsonOr(grantFile);
  return g && relayRules().core.grantWhy(g, String(lead), Math.floor(now), roots) === null ? g : null;
}

/**
 * What an answer of the service gives this Studio, judged and kept: `ctx` {lead, licenceFile, grantFile, trustedKey, roots,
 * now}. Answers {licence, grant, revoked}, each "kept" or why not ("none" where the answer had none).
 */
async function take(a, ctx) {
  const out = { licence: "none", grant: "none", revoked: "none" };
  if (!a || typeof a !== "object") return out; /* plant:client-take-refusal */
  /* The revoked keys first, so a licence from a key the root has just revoked is refused in this same answer; and from a
     refusal too, the list being the root's signed one and judged as such. */
  const rf = revokedFileFor(ctx.licenceFile);
  if (a.revoked !== undefined) {
    const v = laterRevocations(keptRevocations(ctx.licenceFile, ctx.trustedKey), a.revoked, ctx.trustedKey);
    /* The same list as the one this computer has seen, where the files beside the licence lost it, is written back (review xi, A3). */
    const disk = v.why === "same" ? diskRevocations(ctx.licenceFile, ctx.trustedKey) : null;
    const heal = v.why === "same" && (!disk || disk.serial < a.revoked.serial);
    if (v.take || heal) { writeJson(rf, a.revoked); writeJson(revokedCopyFor(ctx.licenceFile), a.revoked); } /* plant:client-revoked */
    out.revoked = v.take || heal ? "kept" : v.why;
  }
  if (a.ok !== true) return out;
  const kept = keptRevocations(ctx.licenceFile, ctx.trustedKey);
  const revoked = kept ? kept.keys : [];
  if (a.licence) {
    const v = await verifyLicence(a.licence, { trustedKey: ctx.trustedKey, revoked }); /* plant:client-licence */
    const held = readLicenceFile(ctx.licenceFile);
    const heldValid = !!held && !held.malformed && held.kind === LICENCE_KIND
      && (await verifyLicence(held, { trustedKey: ctx.trustedKey, revoked })).valid;
    const byHand = heldValid && held.via === undefined; /* plant:client-by-hand */
    /* A trial's licence never takes the place of a full licence this Studio holds and accepts. */
    const overFull = heldValid && a.licence.kind === TRIAL_KIND; /* plant:client-trial-over-full */
    /* JUDGED, NEVER WRITTEN (the licence file goes as an everyday entitlement): "kept" is the answer's licence
       taken as the service's word for the cover (keepWho's licenceShown); no file is written, and one already there is left as it is. */
    out.licence = !v.valid ? "refused:" + v.reason : byHand ? "held-by-hand" : overFull ? "held-licence" : "kept"; /* plant:client-licence-write */
  } else if (a.ended === "refunded" || a.ended === PAID_ENDED) { /* plant:client-paid-end */
    /* A paid end is taken as a refund is: the Studio's certificate goes (keepWho), and since the licence file is no entitlement any more a
       file the service once issued is left where it is, unread (the lead engineer's pass: nothing set aside, nothing deleted). */
    out.licence = "ended"; /* plant:client-aside-kept */
  }
  if (a.grant) {
    const C = relayRules().core, now = Math.floor(ctx.now);
    const signed = C.grantWhy(a.grant, String(ctx.lead), now, ctx.roots); /* plant:client-grant */
    /* A grant whose delegate key is on the kept list, the one this very answer brought included, is refused (E1). */
    const why = signed !== null ? signed
      : a.grant.via && a.grant.via.key && revoked.includes(a.grant.via.key.pub) ? "revoked" : null; /* plant:client-grant-revoked */
    const was = grantHeld(ctx.grantFile, ctx.lead, now, ctx.roots);
    /* A grant of the same end, from a key the root has not revoked, replaces one whose signer is on that list. owesGrant does not post it. */
    const heldPub = was && was.via && was.via.key ? String(was.via.key.pub) : "";
    const nextPub = a.grant.via && a.grant.via.key ? String(a.grant.via.key.pub) : "";
    const replacesRevoked = !!heldPub && revoked.includes(heldPub) && nextPub !== heldPub && !revoked.includes(nextPub);
    /* The same end and paid, issued later: the service's newer word, which may free a desk or move the seats while the end stands
       still (a trial, a monthly plan, a delegation's last days). An equal or earlier issue stays older. */
    const reissued = !!was && a.grant.until === was.until && (a.grant.paid === true) === (was.paid === true)
      && Number.isSafeInteger(a.grant.issued) && Number.isSafeInteger(was.issued) && a.grant.issued > was.issued; /* plant:client-grant-issued */
    const later = !was || a.grant.until > was.until || (a.grant.until === was.until && a.grant.paid && !was.paid) || replacesRevoked || reissued; /* plant:rr-grant-replaces */
    if (why === null && later) writeJson(ctx.grantFile, a.grant); /* plant:client-grant-write */
    out.grant = why !== null ? "refused:" + why : later ? "kept" : "older";
  }
  return out;
}

/**
 * What the schedule does now: `state` is what the shell keeps of the activation ({by, lead, checked, tried}), `lead` this
 * Studio's key's public half now; `tried` is set as a try starts and `checked` when one is answered. "none", "check" or "ask"
 * (the key changed and only the lead, signing in, can bring the seat to it).
 */
function planFor(state, lead, now, held) {
  const s = state && typeof state === "object" ? state : {};
  if (!s.by || !lead) return "none"; /* plant:client-never */
  /* A try that was not answered (tried after the last answered check) waits an hour before the next. */
  const tried = Number(s.tried) || 0, checked = Number(s.checked) || 0;
  if (tried > checked && now - tried < RETRY_MS - CHECK_EARLY_MS) return "none";
  /* A sign-in (board 980) is bound to the key that signed it (its nonce), so a key made again asks the lead to sign in. */
  if (s.lead !== lead) return "ask"; /* plant:client-rekey */
  /* A revoked keys' list this Studio took (its serial kept in the state) and can no longer read, both copies gone or broken,
     is asked for again at the next look, not at the ordinary hour: `held` is the serial of the list it reads now. */
  let lost = false;
  lost = Number(s.revokedSerial) > (Number(held) || 0); /* plant:client-list-lost */
  if (lost) return "check";
  return now - checked >= CHECK_MS - CHECK_EARLY_MS ? "check" : "none"; /* plant:client-due */
}

/* ---- SIGN-IN (board 980, stage 2) ---------------------------------------------------------------------------------------
 *
 * THE CRITERION, agreed: "Sign-in as the only way to hold a paid
 * seat, with Microsoft and Google first": a lead signs in with the work account their organisation already
 * has, and the licence service seats that person; Studio takes the answer through take, above.
 *
 * THE PROVIDERS ARE CONFIGURATION, never code per customer: {id, issuer, clientId, ...} as stage 1's service holds them, with
 * the two addresses and the scope Studio needs beside them, each from the provider's own published configuration (Microsoft:
 * login.microsoftonline.com/common/v2.0/.well-known/openid-configuration, the "common" tenant admitting work and personal
 * accounts alike; Google: accounts.google.com/.well-known/openid-configuration). A provider with no client id is not offered,
 * and then nothing of it is drawn. As shipped, no client id is configured here, so an ordinary Studio build offers no sign-in
 * while no production licence service exists; a Test Service build or a development run with a lab file names them in its own
 * file. A third provider is one more entry here, and one more host in src/wire.cjs's IDENTITY_HOSTS. No secret is ever here: both providers treat a
 * desktop app as a public client ("Public clients ... must not use secrets", Microsoft's auth code flow page; "Desktop apps are
 * public clients and cannot keep secrets confidential", Google's native-app page).
 *
 * THE FLOW (RFC 8252, both providers' native-app pages): the system browser opens the provider's page with PKCE (S256), a state
 * and a nonce; the provider sends the browser back to a listener on 127.0.0.1 at a port the system picks (both providers allow
 * any port on a loopback redirect, so no fixed port: a fixed one is Okta's, a third provider's, when one comes); the state
 * must match before anything else is read; the code goes to the provider's token address with the verifier, through the
 * shell's one door; the ID token's audience, issuer and nonce are read here as a check of what came back, while the licence
 * service verifies its signature (stage 1); the ID token goes to the service's `signin` route, signed by the lead's key over
 * requests.mjs's signinBytes, which stage 1 writes into that shared file. Every network step is handed in (`io`), so a leg
 * stands the browser, the provider and the service in.
 *
 * THE REFRESH TOKEN is kept only sealed by the operating system (sealRefresh), in signin-token.json (the shell keeps it apart), never in the store, a log or the page; where the system cannot seal (no keyring, or Linux's basic_text, which
 * the shell's vault counts as none), none is kept, and a renewal then asks the lead to sign in again. A quiet renewal
 * (renewSignIn) exchanges it for a fresh ID token at the same token address and posts that to the service's signin/renew,
 * with nothing shown.
 *
 * PROVED AGAIN EVERY THIRTY DAYS (decision 15 item 1): from day 25 the quiet check answers proof "due" and
 * Studio renews; a failure then changes nothing and is tried at the next check. From day 30, or once the owner freed the
 * seat, the check answers "signin": Studio renews, and where it cannot, forgets the seal and the cover asks the lead to sign
 * in (afterCheck). The licence file is never moved for it, so the lead's own catalogs stay open throughout.
 *
 * WHAT IS ASKED at the first sign-in: Microsoft `openid profile email offline_access`, so the service keeps the directory's object
 * id beside the seat and reads the email claim (with xms_edov) to vouch an address; Google `openid email profile`, whose email and
 * email_verified the service reads the same way. A renewal asks Microsoft the same, so its token still carries the email.
 */
const SIGN_IN_PROVIDERS = Object.freeze([
  /* `service` is the licence service's own registration's client id (decision 49, section 11.11), empty until the vendor hands it over, so
     no scope of it is ever asked (serviceScopeOf). */
  Object.freeze({ id: "microsoft", issuer: "https://login.microsoftonline.com/{tenantid}/v2.0", clientId: "", clientSecret: "", service: "", /* plant:shipped-empty-ms */
    authorize: "https://login.microsoftonline.com/common/oauth2/v2.0/authorize", token: "https://login.microsoftonline.com/common/oauth2/v2.0/token",
    scope: "openid profile email offline_access", refreshScope: "openid profile email offline_access",
    extra: Object.freeze({ response_mode: "query", prompt: "select_account" }) }),
  /* No consent page is forced: "refresh tokens are always returned for installed applications" (Google's native-app page). */
  Object.freeze({ id: "google", issuer: "https://accounts.google.com", clientId: "",
    clientSecret: "",
    authorize: "https://accounts.google.com/o/oauth2/v2/auth", token: "https://oauth2.googleapis.com/token",
    scope: "openid email profile", refreshScope: "",
    extra: Object.freeze({ prompt: "select_account" }) }),
]);
/* A MANAGED INSTALLATION (decision 49, held for a ruling): what the organisation's machine policy pins, read by the shell
   (src/managed-policy.cjs managedPolicyFrom) and handed here as a getter, so every read of the providers takes the policy in force.
   With none set (`any` false) nothing below changes a provider, an address or a check: today's, byte for byte. */
let signinPolicyOf = () => null;
function setSigninPolicy(get) {
  signinPolicyOf = typeof get === "function" ? get : () => get;
}
/** The policy in force where it sets anything, else null. */
function policyIn() {
  let p = null;
  try { p = signinPolicyOf(); } catch { p = null; }
  return p && typeof p === "object" && p.any === true ? p : null;
}
const managedHere = () => { const p = policyIn(); return !!p && p.managed === true; };
/** `list` as policy `pol` offers it: all with no policy, none where closed, the named provider alone; Microsoft and Google each
 *  at its pinned addresses (the tenant's, `organizations`, Google's hd hint) with the `pin` tokensOf checks; the lab's only
 *  where nothing is pinned. */
function pinnedProviders(list, pol) {
  if (!pol) return list;
  if (pol.closed) return []; /* plant:mp-closed-offers */
  const pins = !!pol.provider || !!pol.tenant || pol.personal === false;
  return list.filter((p) => (pol.provider ? p.id === pol.provider : !pins || p.id === "microsoft" || p.id === "google")) /* plant:mp-pinned-list */
    .map((p) => pinOne(p, pol));
}
function pinOne(p, pol) {
  const msTenant = pol.tenant && managedPolicy.tenantKind(pol.tenant) === "microsoft" ? pol.tenant : "";
  const gDomain = pol.tenant && managedPolicy.tenantKind(pol.tenant) === "google" ? pol.tenant : "";
  if (p.id === "microsoft" && (msTenant || pol.personal === false)) {
    /* The tenant's own addresses, or `organizations`, which takes work and school accounts alone, in place of `common`. */
    const seg = "/" + (msTenant || "organizations") + "/"; /* plant:mp-ms-seg */
    return Object.freeze(Object.assign({}, p, { authorize: p.authorize.replace("/common/", seg), token: p.token.replace("/common/", seg),
      pin: Object.freeze(msTenant ? { tid: msTenant } : { work: "microsoft" }) }));
  }
  if (p.id === "google" && (gDomain || pol.personal === false)) {
    /* hd is a hint on Google's page ("Don't rely on this UI optimization to control who can access your app"); the token's hd is
       what is checked. */
    return Object.freeze(Object.assign({}, p, { extra: Object.freeze(Object.assign({}, p.extra || {}, gDomain ? { hd: gDomain } : {})),
      pin: Object.freeze(gDomain ? { hd: gDomain } : { work: "google" }) }));
  }
  return p;
}
/** Whether the policy in force refuses the account a sign-in keeps, by its provider `id` and the organisation `org` its token named
 *  (src/desk-seat.mjs orgOf): the provider no longer offered, or the organisation outside its pin. The Desk's rule. */
function policyRefuses(id, org, list = PROVIDERS_NOW) {
  const pol = policyIn();
  if (!pol) return false;
  const known = pinnedProviders(list.filter((p) => p && p.id === String(id)), pol)[0];
  if (!known) return true;
  if (!known.pin || !org) return false;
  const own = org === "personal";
  return pinRefuses(known.pin, known.id === "google" ? { hd: own ? "" : org } : { tid: own ? managedPolicy.MSA_TENANT : org });
}
/** Whether an ID token's claims `c` fall outside `pin`: another tenant, a personal Microsoft account where only work ones are
 *  taken, another Google domain, or no domain where only Workspace accounts are. */
function pinRefuses(pin, c) {
  if (pin.tid) return String(c.tid || "").toLowerCase() !== pin.tid; /* plant:mp-tid */
  if (pin.hd) return String(c.hd || "").toLowerCase() !== pin.hd; /* plant:mp-hd */
  if (pin.work === "google") return !(typeof c.hd === "string" && c.hd !== ""); /* plant:mp-work-g */
  if (pin.work === "microsoft") return String(c.tid || "").toLowerCase() === managedPolicy.MSA_TENANT; /* plant:mp-work-ms */
  return false;
}
/** Who an ID token names, as a hash of its issuer and subject, for the same-account rule; never kept in plain form. */
function whoOf(jwt) {
  const c = claimsOf(jwt) || {};
  return crypto.createHash("sha256").update(String(c.iss || "") + "\n" + String(c.sub || "")).digest("hex");
}

/* ---- THE ACCOUNT'S PICTURE AND NAME ------------------------------------------------------------------------------------------
 * Where Studio stands for the person signed in (the band's account button, its panel, Settings' Account) it draws that account's
 * picture where there is one, else its initial, and on the card its full name, as the desk does. Both come from the provider alone: the name
 * from the ID token's own claims, kept in licence-service.json as signinName beside a hash standing for the account (signinPerson), with
 * the address sealed (signinAddress) for the record of each team this Studio makes; the
 * picture fetched by the shell's one door (src/wire.cjs identityPicture), its bytes kept in account-picture.json for that account. A small
 * copy of what a look has just fetched goes to the licence service (sendPicture), and a sign-out forgets both here.
 * - GOOGLE's picture is the `picture` claim its token already carries under the profile scope; it is fetched at the sign-in, and at a
 *   renewal only when the token names an address other than the one kept.
 * - MICROSOFT's comes from Graph with an access token for PICTURE_SCOPE, asked in the first sign-in's own request off the managed
 *   path. Where that request is refused for any reason (pictureRefused), the same window is sent on without it and the
 *   sign-in goes on with the initial; the shell remembers the refusal for PICTURE_OFF_MS on this computer and asks without it until
 *   then, then once more. Graph's sized photo address is not confirmed for a personal account, so a 404 or a refusal from it asks the
 *   unsized one, once; only a 404 from that one is no photo, and a 429 or a 5xx from either leaves what is kept.
 * The bytes are judged by their own first bytes (JPEG, PNG, GIF, WebP) and read to PICTURE_MAX at most; anything else leaves the initial
 * and nothing is said. */
const PICTURE_SCOPE = "User.Read";
const PICTURE_OFF_MS = 30 * 24 * 60 * 60 * 1000;
const PICTURE_MAX = 256 * 1024;
const NAME_MAX = 120;
/** What an ID token says of its account for this computer's drawing: {person, name, picture, address}, `person` a 32-hex hash standing for
 *  the account (whoOf), `name` its full name ("" where none), `picture` the address its token names ("" where none; the door judges it),
 *  `address` the sign-in's email address as the service reads it: a work tenant's verified one, else the sign-in name, else the email. */
function accountOf(jwt) {
  const c = claimsOf(jwt) || {};
  const plain = (v) => (typeof v === "string" ? v.replace(/[\u0000-\u001f\u007f]+/g, " ").replace(/\s+/g, " ").trim() : "");
  const given = plain(c.given_name), family = plain(c.family_name);
  const name = (plain(c.name) || (given + " " + family).trim()).slice(0, NAME_MAX); /* plant:st-account-name */
  const picture = typeof c.picture === "string" && c.picture.length <= 2048 ? c.picture : "";
  /* Google's token naming the account and no picture says there is none; read at a sign-in alone. */
  const noPicture = c.picture === undefined && ["name", "given_name", "family_name", "profile", "locale"].some((k) => typeof c[k] === "string" && !!c[k]); /* plant:st-picture-claims */
  const address = [c.xms_edov === true ? c.email : "", c.preferred_username, c.email].map(plain).find((v) => ADDRESS_RE.test(v) && v.length <= 254) || "";
  return Object.assign({ person: whoOf(jwt).slice(0, 32), name, picture, address }, noPicture ? { noPicture: true } : {});
}
/** The account as it leaves a sign-in: the address sealed for this account on this computer, never plain in a kept state. */
function accountHeld(io, account) {
  const { address, ...rest } = account;
  const sealed = address && io && typeof io.seal === "function" ? io.seal(address) : "";
  return sealed ? Object.assign(rest, { addressSealed: sealed }) : rest;
}
/** The state `st` with the account `account` (accountHeld's) kept: its name, its sealed address and the hash standing for it; none given
 *  leaves it as it was. */
function accountKept(st, account) {
  const next = Object.assign({}, st);
  if (!account || !/^[0-9a-f]{32}$/.test(String(account.person))) return next;
  next.signinPerson = account.person;
  if (account.name) next.signinName = String(account.name).slice(0, NAME_MAX); else delete next.signinName;
  if (account.addressSealed) next.signinAddress = String(account.addressSealed); else delete next.signinAddress;
  return next;
}
/** Whether a sign-in request `pending` that asked PICTURE_SCOPE was answered with a refusal that is not the person's own no (the
 *  organisation's, an administrator's pending approval, the consent page declined, an error with no name), which the sign-in asks again
 *  without it: asking for the picture never costs the sign-in. A plain access_denied, no consent or approval code beside it, is the person
 *  turning the whole sign-in down, and the browser is not opened at them again. */
function pictureRefused(provider, pending, query) {
  if (!provider || provider.id !== "microsoft" || !pending) return false;
  if ((new URL(pending.url).searchParams.get("scope") || "").split(" ").indexOf(PICTURE_SCOPE) < 0) return false; /* plant:st-picture-retry-once */
  const q = new URLSearchParams(String(query || "")), said = String(q.get("error_description") || "");
  return sameText(q.get("state") || "", pending.state) && !!q.get("error") && !(q.get("error") === "access_denied" && !CONSENT_CODES.test(said) && !DECLINED_CODE.test(said)); /* plant:st-picture-retry-any */
}
/** Microsoft's access token in a sign-in's token answer `res` where it names PICTURE_SCOPE among its scopes, for the picture alone; else "". */
function pictureTokenOf(res) {
  let j = null;
  try { j = JSON.parse(Buffer.from(res && res.bytes ? res.bytes : []).toString("utf8")); } catch { j = null; }
  const scopes = j && typeof j.scope === "string" ? j.scope.split(" ") : [];
  const named = scopes.some((x) => x === PICTURE_SCOPE || x.endsWith("/" + PICTURE_SCOPE));
  return named && typeof j.access_token === "string" && j.access_token.length <= 8192 ? j.access_token : "";
}
/** An image's type by its own first bytes, "" for anything else. */
function pictureType(b) {
  const x = Buffer.from(b || []);
  if (x.length > 3 && x[0] === 0xff && x[1] === 0xd8 && x[2] === 0xff) return "jpeg";
  if (x.length > 8 && x.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "png";
  if (x.length > 6 && /^GIF8[79]a$/.test(x.subarray(0, 6).toString("latin1"))) return "gif";
  if (x.length > 12 && x.subarray(0, 4).toString("latin1") === "RIFF" && x.subarray(8, 12).toString("latin1") === "WEBP") return "webp";
  return "";
}
/** The account's picture through `io.picture` (the shell's door): {url, source} where it answered an image, a data: address of its
 *  bytes; {none: true} where Microsoft says there is no photo; null where nothing is to change (unreached, refused, past the cap, or
 *  bytes that are no image). Never rejects, and the token handed in goes nowhere else. */
async function pictureFetch(io, provider, given) {
  if (!given || !io || typeof io.picture !== "function") return null;
  let res = null;
  try {
    res = await io.picture(provider, given);
    if (res && provider === "microsoft" && res.status !== 200 && res.status !== 429 && (res.status < 500 || res.status === 501)) res = await io.picture(provider, given, true); /* plant:st-picture-fallback */
  } catch { return null; }
  if (!res) return null;
  if (provider === "microsoft" && res.status === 404) return { none: true }; /* plant:st-picture-none */
  const bytes = res.status === 200 && res.bytes && res.bytes.length <= PICTURE_MAX ? Buffer.from(res.bytes) : null;
  const type = bytes ? pictureType(bytes) : ""; /* plant:st-picture-type */
  if (!type) return null;
  return { url: "data:image/" + type + ";base64," + bytes.toString("base64"), source: provider === "google" ? String(given) : "graph" };
}

/* THE PICTURES AT THE LICENCE SERVICE (core.mjs person/picture, person/pictures). The person's own goes as the bytes the shell made of it,
   null to take it off, with the time the provider was looked at; other people's are asked by pseudonym for one list ("team" or "org") and handed on only where the bytes are a JPEG of
   the service's shape that hashes to what is said of it. */
const PICTURES_AT_ONCE = 50, { pictureShape, pictureNormalise, PICTURE_BYTES, PICTURE_SIDE } = Q;
const pictureSaid = (x) => (typeof x.picture === "string" && /^[0-9a-f]{64}$/.test(x.picture) ? { picture: x.picture } : {});
async function sendPicture(ask, open, bytes, fetched, now) {
  const key = open.public, t = Math.floor(now), at = Math.min(Math.floor(fetched), t), b = bytes ? Buffer.from(bytes) : null;
  const hash = b ? crypto.createHash("sha256").update(b).digest("hex") : "-";
  return call(ask, "person/picture", { from: "studio", key, picture: b ? b.toString("base64") : "", at, t, sig: signHex(open, Q.personPictureBytes({ from: "studio", hash, key, at, t })) });
}
async function fetchPictures(ask, open, view, persons, now) {
  const lead = open.public, t = Math.floor(now), people = persons.slice(0, PICTURES_AT_ONCE);
  const a = await call(ask, "person/pictures", Object.assign({ view, people, lead, t, sig: signHex(open, Q.personPicturesBytes(Object.assign({ view, people, lead, t }, namedLicence(open)))) }, namedLicence(open)), LIST_ANSWER_MAX);
  if (a.ok !== true) return a;
  const asked = new Set(people), pictures = [];
  for (const x of Array.isArray(a.pictures) ? a.pictures : []) {
    const bytes = x && asked.has(x.person) && typeof x.picture === "string" && x.picture.length <= 2 * Q.PICTURE_BYTES ? Buffer.from(x.picture, "base64") : null;
    if (bytes && Q.pictureShape(bytes) && x.hash === crypto.createHash("sha256").update(bytes).digest("hex")) pictures.push({ person: x.person, hash: x.hash, bytes }); /* plant:client-picture-checked */
  }
  return { ok: true, pictures };
}

/* THE PROVIDERS THIS STUDIO OFFERS: the two above, with no client id as shipped; in a development Studio started with
   ETIUDA_SIGNIN_LAB (src/signin-lab.cjs), or a test service build, with the client ids its file names and none where it names
   none, Microsoft's service id where it names one (serviceIds), their addresses unchanged, and the lab's provider as a third where it names one. An ordinary installed Studio, or one
   without a lab file, has SIGN_IN_PROVIDERS itself and offers nothing. */
function providersNow(lab) {
  if (!lab) return SIGN_IN_PROVIDERS;
  const ids = lab.clientIds || {}, sid = (lab.serviceIds || {}).microsoft;
  const withService = (p) => (p.id === "microsoft" && typeof sid === "string" ? Object.assign({}, p, { service: sid }) : p); /* plant:lab-service-id */
  return Object.freeze(SIGN_IN_PROVIDERS.map((p) => Object.freeze(Object.assign({}, withService(p), { clientId: typeof ids[p.id] === "string" ? ids[p.id] : "" }))) /* plant:lab-fill */
    .concat(lab.provider ? [lab.provider] : []));
}
const PROVIDERS_NOW = providersNow(signinLab.lab);
const TENANT = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const SKEW_MS = 5 * 60000;
const b64url = (buf) => Buffer.from(buf).toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const sameText = (a, b) => {
  const x = Buffer.from(String(a)), y = Buffer.from(String(b));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
};

/* THE LICENCE SERVICE AS ITS OWN RESOURCE (decision 49, section 11.11; held for a ruling): change
 * section 11 now and build it at the seam, on three conditions: a person stays the same person; the access token is judged whole
 * and fails closed (the service's judgement: here it is opaque, carried and never read); nothing new for an ordinary licence or a
 * personal account.
 *
 * THE MANAGED PATH, and only it, asks Microsoft for the service's own access token (scope api://<service>/Licence.Use) beside today's
 * scopes, and sends it with the ID token, signed by requests.mjs's managed bytes over both tokens' hashes: where the policy Managed
 * is set on this computer, or where the service answered this person "access-token" before (the shell keeps signinAccess, only on
 * that answer, cleared at sign-out). Off it, every address, form, body and signed byte is today's. Where the service answers
 * "access-token" off the path, the refresh token already held is redeemed for the scope with no browser and no prompt, and the
 * request is sent once more with both tokens; never a second authorize. The access token is kept for that one request alone:
 * never sealed, written, traced or handed to the page. */
const ACCESS_MAX = 4096;
/** The service's scope for `provider`: Microsoft's with a service id of a client id's shape, else "" (Google and the lab never). */
function serviceScopeOf(provider) {
  return provider && provider.id === "microsoft" && typeof provider.service === "string" && TENANT.test(provider.service)
    ? "api://" + provider.service + "/Licence.Use" : "";
}
/** The scope a sign-in or a renewal adds on the managed path (the policy Managed, or `remembered`, the service's earlier answer),
 *  else "". */
function managedScope(provider, remembered) {
  return managedHere() || remembered === true ? serviceScopeOf(provider) : ""; /* plant:ma-path */
}

/* GOOGLE'S CLIENT SECRET, where the package carries one: written beside the asar by the package step (tools/signin-secret.cjs) from
   ETIUDA_GOOGLE_CLIENT_SECRET at packaging, read once at start and from nowhere else. It goes to Google's token address alone,
   with the code and the refresh, and is never kept, printed, shown or sent to the licence service. Without the file, or with one
   not of its shape, there is none, and every byte Studio sends is as it was before the secret existed. */
const SIGNIN_SECRET_FILE = "signin-secret.json";
const SIGNIN_SECRET_SHAPE = /^[\x21-\x7e]{8,200}$/;
let signinPacked = Object.freeze({});
function signinSecretRead(text) {
  let d = null;
  try { d = JSON.parse(String(text)); } catch { d = null; }
  const v = d && typeof d === "object" && !Array.isArray(d) && d.format === 1 ? d.google : undefined;
  return Object.freeze(typeof v === "string" && SIGNIN_SECRET_SHAPE.test(v) ? { google: v } : {});
}
function setSigninPacked(packed) {
  signinPacked = Object.freeze(packed || {});
}

/** The providers a lead may sign in with: those configured with a client id.
 *  A provider's secret is the table's own where it holds one, else what `packed` (signinPacked) holds for it, else "". */
function signInProviders(list = PROVIDERS_NOW, packed) {
  const k = (packed === undefined ? signinPacked : packed) || {};
  const offered = (Array.isArray(list) ? list : []).filter((p) => p && typeof p.id === "string" && typeof p.clientId === "string" && p.clientId !== "") /* plant:sign-in-filter */
    .map((p) => {
      const secret = typeof p.clientSecret === "string" && p.clientSecret ? p.clientSecret
        : p.id === "google" && typeof k.google === "string" ? k.google : "";
      if (p.clientSecret === secret) return p;
      return Object.assign({}, p, { clientSecret: secret });
    });
  return pinnedProviders(offered, policyIn());
}
/** Whether the sign-in preview stands: `asked` true (the shell's ETIUDA_SIGNIN_PREVIEW, read once at its start) and no provider
 *  configured, so a list with any client id always wins and the preview then changes nothing. */
function signInPreview(asked, list = PROVIDERS_NOW) {
  /* An organisation's policy is never previewed over: what it pins, or closes, is what is offered. */
  return asked === true && !policyIn() && signInProviders(list).length === 0;
}
/** The configured provider named `id`, or null. */
function providerOf(id, list = PROVIDERS_NOW, packed) {
  return signInProviders(list, packed).find((p) => p.id === String(id)) || null;
}

/** One sign-in's request for the browser: {url, state, nonce, seed, verifier, redirect}, `port` the loopback's, `lead` the
 *  public half of the key that will sign the sign-in, `rand(n)` n random bytes. The nonce is bound to that key (requests.mjs
 *  signinNonce of the lead and a fresh seed), so the service refuses the token with any other key (the join of stages 1 and 2).
 *  `extra`, the managed path's service scope (managedScope), is asked after today's scopes; without it the address is today's.
 *  `picture` true asks Microsoft for PICTURE_SCOPE after today's scopes, never beside `extra` (one access token answers one
 *  resource) and never of another provider (THE ACCOUNT'S PICTURE AND NAME, below). */
async function authorizeRequest(provider, port, lead, rand = crypto.randomBytes, extra, picture) {
  const verifier = b64url(rand(32)), state = b64url(rand(32)), seed = Buffer.from(rand(32)).toString("hex");
  const nonce = await Q.signinNonce(String(lead), seed);
  const redirect = "http://127.0.0.1:" + Math.floor(Number(port));
  const asked = String(extra || ""); /* plant:ma-scope */
  const withPicture = picture === true && !asked && provider.id === "microsoft" ? " " + PICTURE_SCOPE : ""; /* plant:st-picture-scope */
  const q = new URLSearchParams(Object.assign({ client_id: provider.clientId, response_type: "code", redirect_uri: redirect, scope: (asked ? provider.scope + " " + asked : provider.scope) + withPicture,
    state, nonce, code_challenge: b64url(crypto.createHash("sha256").update(verifier).digest()), code_challenge_method: "S256" },
    Object.fromEntries(Object.entries(provider.extra || {}).filter(([, v]) => v !== undefined))));
  return { url: provider.authorize + "?" + q.toString(), state, nonce, seed, verifier, redirect };
}

const ORG_REFUSED = new Set(["consent_required", "admin_policy_enforced"]);
const CONSENT_CODES = /\bAADSTS(?:65001|90094|90095)\b/;
/* Microsoft's codes for an interaction the person must give in the browser (a second factor or its enrolment, a device check). With
   CONSENT_CODES they may come under "invalid_grant", and then the token is not refused for good. */
const INTERACTION_CODES = /\bAADSTS(?:50072|50074|50076|50079|50158|53000|53001)\b/;
/** The AADSTS codes a provider's refusal `said` names, in its error_codes and its description, as one line for the codes' patterns. */
const codesSaid = (said) => (Array.isArray(said.error_codes) ? said.error_codes.filter((n) => Number.isSafeInteger(n)).slice(0, 8).map((n) => "AADSTS" + n) : [])
  .concat(typeof said.error_description === "string" ? said.error_description.slice(0, 2000).match(/AADSTS\d{1,8}/g) || [] : []).join(" ");
/* AADSTS65004 is the person declining the consent page: their own Cancel, read before the organisation's codes. */
const DECLINED_CODE = /\bAADSTS65004\b/;
/* AADSTS50105: the account is not assigned to the application in its organisation's directory. */
const NOT_ASSIGNED_CODE = /\bAADSTS50105\b/;
/** What the browser brought back to the loopback (`query`, "?..." or ""), read against the request it answers: {ok, code}
 *  or {ok: false, reason}. The state is compared first, so nothing else of a reply that is not this sign-in's is read. */
function loopbackAnswer(query, pending) {
  const q = new URLSearchParams(String(query || ""));
  const state = q.get("state");
  if (!pending || typeof state !== "string" || !sameText(state, pending.state)) return { ok: false, reason: "signin-state" };
  const error = q.get("error");
  if (error) {
    /* The organisation's refusal at its provider (decision 20 (b)) is its own reason, apart from the person cancelling and
       from the service having no seat for the account: an error naming consent or the admin's policy, or a description naming one of
       Entra's consent codes. Only these two fields are read, shown on no screen (the trace alone writes them, traceLine). */
    if (DECLINED_CODE.test(String(q.get("error_description") || ""))) return { ok: false, reason: "signin-cancelled" }; /* plant:st-declined */
    /* On a managed computer an account the organisation has not assigned to Etiuda is the organisation's refusal too (decision 49);
       unmanaged, it is read as before. */
    if (managedHere() && NOT_ASSIGNED_CODE.test(String(q.get("error_description") || ""))) return { ok: false, reason: "signin-org" }; /* plant:mp-50105 */
    if (ORG_REFUSED.has(error) || CONSENT_CODES.test(String(q.get("error_description") || ""))) return { ok: false, reason: "signin-org" };
    return { ok: false, reason: error === "access_denied" ? "signin-cancelled" : "signin-refused" };
  }
  const code = q.get("code");
  if (!code || code.length > 8192) return { ok: false, reason: "signin-refused" };
  return { ok: true, code };
}

/** Whether the loopback's `query` is the reply to this sign-in (its state matches), which ends the listening; any other request
 *  of "/" is answered and ignored (decision 15 item 4). */
function loopbackEnds(query, pending) {
  return loopbackAnswer(query, pending).reason !== "signin-state";
}

/** The provider's client secret beside its client id, only where it has one: the token forms below are otherwise byte for byte the
 *  forms they were before a secret existed. */
function signinSecretPart(provider) {
  return typeof provider.clientSecret === "string" && provider.clientSecret ? { client_secret: provider.clientSecret } : {};
}
/** The token request's form for a code, as bytes. */
function codeForm(provider, pending, code) {
  return Buffer.from(new URLSearchParams(Object.assign({ client_id: provider.clientId }, signinSecretPart(provider), { grant_type: "authorization_code", code: String(code),
    redirect_uri: pending.redirect, code_verifier: pending.verifier })).toString(), "utf8");
}
/** The token request's form for a quiet renewal, as bytes; `extra`, the service scope, asked after today's refresh scope on the
 *  managed path and at a redemption, else the form is today's. */
function refreshForm(provider, refreshToken, extra) {
  const scope = extra ? (provider.refreshScope ? provider.refreshScope + " " : "") + extra : provider.refreshScope;
  return Buffer.from(new URLSearchParams(Object.assign({ client_id: provider.clientId }, signinSecretPart(provider), { grant_type: "refresh_token", refresh_token: String(refreshToken) },
    scope ? { scope } : {})).toString(), "utf8");
}

/* The claims of a JWT, unverified: the service verifies the signature; Studio reads only what tells it the answer is its own. */
function claimsOf(jwt) {
  const parts = String(jwt).split(".");
  if (parts.length !== 3) return null;
  try {
    const c = JSON.parse(Buffer.from(parts[1].replace(/-/g, "+").replace(/_/g, "/"), "base64").toString("utf8"));
    return c && typeof c === "object" && !Array.isArray(c) ? c : null;
  } catch { return null; }
}
function issuerOk(provider, c) {
  const iss = String(c.iss || "");
  if (provider.issuer.indexOf("{tenantid}") >= 0) return TENANT.test(String(c.tid || "")) && iss === provider.issuer.replace("{tenantid}", String(c.tid));
  return iss === provider.issuer || iss === provider.issuer.replace(/^https:\/\//, "");
}

/** The token answer `res` ({status, bytes}) read: {ok, idToken, refreshToken} where it holds an ID token for this client from
 *  this provider, unexpired, and carrying the nonce sent where `pending` is given; else {ok: false, reason}. With `withAccess`
 *  (the managed path) also `accessToken`, the answer's access token as given, or "" where none or one past ACCESS_MAX; it is
 *  never read, only carried (a client treats it as opaque). Without, the access token every answer carries is left unread. */
function tokensOf(res, provider, pending, now, withAccess) {
  let json = null;
  try { json = JSON.parse(Buffer.from(res && res.bytes ? res.bytes : []).toString("utf8")); } catch { json = null; }
  if (!json || typeof json !== "object") return { ok: false, reason: "unreached" };
  if (res.status !== 200 || typeof json.id_token !== "string") return { ok: false, reason: json.error === "invalid_grant" ? "signin-expired" : "signin-refused" };
  const c = claimsOf(json.id_token);
  /* The service's audience rule: the client id, or a list of exactly that one. */
  const audOk = !!c && (typeof c.aud === "string" ? c.aud === provider.clientId
    : Array.isArray(c.aud) && c.aud.length === 1 && c.aud[0] === provider.clientId);
  if (!c || !audOk || !issuerOk(provider, c)) return { ok: false, reason: "signin-token" };
  /* A token the provider has just issued that reads expired here says this computer's clock is out, so the answer is the service's own
     "stale", said in the clock's sentence (the sign-in bug hunt, finding 18); every other fault of the token is "signin-token" as before. */
  if (!(Number(c.exp) * 1000 > now - SKEW_MS)) return { ok: false, reason: "stale" }; /* plant:token-stale */
  if (pending && (typeof c.nonce !== "string" || !sameText(c.nonce, pending.nonce))) return { ok: false, reason: "signin-token" };
  /* A provider an organisation pinned (pinnedProviders) takes only its own accounts, at a sign-in and at every renewal. */
  if (provider.pin && pinRefuses(provider.pin, c)) return { ok: false, reason: "signin-tenant" }; /* plant:mp-pin-checked */
  const out = { ok: true, idToken: json.id_token, refreshToken: typeof json.refresh_token === "string" ? json.refresh_token : "" };
  if (withAccess === true) {
    const at = json.access_token;
    out.accessToken = typeof at === "string" && at.length > 0 && at.length <= ACCESS_MAX ? at : ""; /* plant:ma-bound */
  }
  return out;
}

/** The `signin` route (stage 1's interface, the join's seed beside it): the ID token, the seed its nonce was made from, the
 *  lead's public half, t, and the lead's signature over requests.mjs signinBytes({provider, tokenHash, lead, t}), tokenHash
 *  the SHA-256 of the token. With `accessToken` (the managed path), the body carries it too and the signature is over
 *  signinManagedBytes, which add its hash (accessHash); without, the body and the bytes are today's. The seed is signed too, the bytes' last line (requests.mjs seedLine;
 *  review 2's finding 12), so a copy with it taken out or swapped fails the signature. */
async function signIn(ask, open, provider, idToken, now, seed, accessToken) {
  const tokenHash = await Q.tokenHash(String(idToken)), lead = open.public, t = Math.floor(now);
  const signedSeed = seed ? String(seed) : undefined; /* plant:signin-seed-signed */
  const os = PLATFORM ? { platform: PLATFORM } : {};
  if (accessToken) {
    const accessHash = await Q.tokenHash(String(accessToken));
    const g = await call(ask, "signin", Object.assign({ provider: String(provider), idToken: String(idToken), lead, t, seed: String(seed || ""), accessToken: String(accessToken),
      sig: signHex(open, Q.signinManagedBytes({ provider: String(provider), tokenHash, accessHash, lead, t, seed: signedSeed, platform: PLATFORM })) }, os)); /* plant:ma-signed */
    return g.ok === true ? g : Object.assign({}, g, { reason: signinRefusal(g) });
  }
  const a = await call(ask, "signin", Object.assign({ provider: String(provider), idToken: String(idToken), lead, t, seed: String(seed || ""),
    sig: signHex(open, Q.signinBytes({ provider: String(provider), tokenHash, lead, t, seed: signedSeed, platform: PLATFORM })) }, os));
  /* The route's own refusals are its own: its "full" is a lead seat. */
  return a.ok === true ? a : Object.assign({}, a, { reason: signinRefusal(a) });
}
/* THE PLATFORM this Studio names at a sign-in and a renewal (core.mjs PLATFORMS), so the person's list of computers can say which is which;
   none on any other system. Signed, the bytes' last line (requests.mjs platformLine). */
const PLATFORM = { win32: "windows", darwin: "mac", linux: "linux" }[process.platform];
const SIGNIN_REFUSED = Object.freeze({ full: "signin-full", "trial-full": "signin-trial-full", "no-licence": "signin-no-licence", token: "signin-token", "other-account": "signin-other-account", removed: "signin-removed", "no-role": "signin-no-role" }); /* plant:admin-no-role */
/* A token holding the Agent role and not the Lead's is refused in its own words, "signin-agent-role"; every other no-role is "signin-no-role". */
const signinRefusal = (a) => (a.reason === "removed" && a.invited === true ? "signin-removed-invited" : a.reason === "no-role" && a.agent === true ? "signin-agent-role" : SIGNIN_REFUSED[a.reason] || a.reason); /* plant:agent-role-reason */
const NO_SEAT_ROLE = Object.freeze(["signin-no-role", "signin-agent-role"]);

/* ---- THE ADMINISTRATOR OF A LICENCE WHOSE SEATS FOLLOW ENTRA (decision 49, held for a ruling) --------------------------------
 * The criterion: "a large company's IT decides, in tools it already uses and without touching each computer, who may use
 * Etiuda, in which role and with which account, and an ordinary user on a managed computer is shown nothing to buy, try, switch or
 * administer". A person who holds the Administrator's role and not the Lead's takes no seat: signin says so beside its "no-role", and
 * licence/admin, signed by this Studio's key, which it binds to nothing, answers the licence's card. Studio reads the role from the
 * service's answers alone, never from a token: the roles ride the service's own access token, opaque to a client (section 11.11). */
/** The licence's card as Account shows it, from an ok answer of licence/admin, or null where it is not of that shape. */
const ORG_SHOWN = /^[^\u0000-\u001f\u007f]{1,120}$/;
function adminCard(a) {
  const count = (v) => (Number.isSafeInteger(v) && v >= 0 ? v : null);
  const pool = (d) => (d && typeof d === "object" && count(d.held) !== null && count(d.of) !== null ? { held: d.held, of: d.of } : null);
  const day = (v) => (typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : null);
  /* One seat: the licence's one count, and the people assigned beyond it as a number. */
  const seats = pool(a && a.seats); /* plant:admin-card-one */
  if (!seats) return null;
  const org = typeof a.org === "string" && ORG_SHOWN.test(a.org.trim()) ? a.org.trim() : "";
  /* The licence by its public reference, which the administrator's reads name (shell/main.js administered). */
  const licence = /^[0-9a-f]{32}$/.test(String(a.licence)) ? a.licence : null; /* plant:admin-card-licence */
  /* The days it is paid to, beside the ends that carry the days of grace, where the service sends them. */
  return { org, seats, waiting: count(a.waiting) || 0, paidUntil: day(a.paidUntil), updatesUntil: day(a.updatesUntil), licence,
    ...(day(a.paidDay) ? { paidDay: a.paidDay } : {}), ...(day(a.updatesDay) ? { updatesDay: a.updatesDay } : {}) };
}
/** The `licence/admin` route: the ID token, signed by the Studio key over requests.mjs licenceAdminBytes; `seed` only for a first
 *  sign-in's token, whose nonce it made, and none for a refreshed one. {ok: true, admin: true, card} or a refusal, said as signin's. */
async function licenceAdmin(ask, open, provider, idToken, now, seed, accessToken) {
  const tokenHash = await Q.tokenHash(String(idToken)), lead = open.public, t = Math.floor(now);
  /* Where the managed path holds the service's own access token (section 11.11), it rides beside, signed over licenceAdminManagedBytes. */
  const accessHash = accessToken ? await Q.tokenHash(String(accessToken)) : "";
  /* A first sign-in's seed is signed, the bytes' last line (review 2's finding 12); a refreshed token's request carries none. */
  const signedSeed = seed ? String(seed) : undefined;
  const body = { provider: String(provider), idToken: String(idToken), lead, t, sig: signHex(open, accessHash
    ? Q.licenceAdminManagedBytes({ provider: String(provider), tokenHash, accessHash, lead, t, seed: signedSeed }) : Q.licenceAdminBytes({ provider: String(provider), tokenHash, lead, t, seed: signedSeed })) };
  if (accessHash) body.accessToken = String(accessToken);
  if (seed) body.seed = String(seed); /* plant:admin-seed */
  const a = await call(ask, "licence/admin", body);
  if (a.ok !== true) return Object.assign({}, a, { reason: signinRefusal(a) });
  const card = a.admin === true ? adminCard(a) : null; /* plant:admin-said */
  return card ? { ok: true, admin: true, card } : { ok: false, reason: "untrusted" };
}
/* THE SILENT REDEMPTION (section 11.11): the refresh token this sign-in already holds, exchanged at the same token address for the
   service's scope, with no browser and no prompt. Microsoft's AADSTS50105 here is the organisation not having assigned the account
   to the service: its refusal, "signin-org"; a pin's refusal stays its own; a provider not reached, failing or busy is
   "unreached", as at a renewal; anything else is the sign-in not finishing. */
async function redeem(io, provider, refreshToken, hide, clock) {
  const extra = serviceScopeOf(provider);
  if (!extra || !refreshToken) {
    trace(io, provider.id, "redeem", "signin-refused", { detail: extra ? "no refresh token" : "no service configured" }, hide);
    return { ok: false, reason: "signin-refused" };
  }
  let res = null;
  try { res = await io.tokenAsk(provider.token, refreshForm(provider, refreshToken, extra)); } catch (err) { /* plant:ma-silent */
    trace(io, provider.id, "redeem", "unreached", { detail: err && err.message }, hide);
    return { ok: false, reason: "unreached" };
  }
  const said = traceSaid(res, hide);
  if (res && (res.status === 429 || res.status >= 500)) {
    trace(io, provider.id, "redeem", "unreached", said, hide);
    return { ok: false, reason: "unreached" };
  }
  if (NOT_ASSIGNED_CODE.test(String(said.error_description || ""))) { /* plant:ma-50105 */
    trace(io, provider.id, "redeem", "signin-org", said, hide);
    return { ok: false, reason: "signin-org" };
  }
  const got = tokensOf(res, provider, null, clock(), true);
  if (!got.ok || !got.accessToken) {
    const why = got.reason === "signin-tenant" ? "signin-tenant" : "signin-refused";
    trace(io, provider.id, "redeem", why, said, hide);
    return { ok: false, reason: why };
  }
  trace(io, provider.id, "redeem", "ok", { status: said.status, detail: "refresh token " + (got.refreshToken ? "replaced" : "kept") }, hide);
  return { ok: true, idToken: got.idToken, accessToken: got.accessToken, refreshToken: got.refreshToken };
}
/* A second "access-token" answer, or one the path could not meet, is the sign-in not finishing; never an unnamed reason on a screen. */
const accessLeft = (a) => (a && a.ok !== true && a.reason === "access-token" ? Object.assign({}, a, { reason: "signin-refused" }) : a);

/** The refresh token sealed by `vault` as base64, or "" where the system cannot seal (no keyring, or basic_text on Linux). */
function sealRefresh(vault, token) {
  if (!token || !vault || typeof vault.available !== "function" || !vault.available()) return "";
  try { return Buffer.from(vault.seal(String(token))).toString("base64"); } catch { return ""; }
}

/* THE SIGN-IN TRACE: `io.trace(line)`, which the shell gives only under ETIUDA_SIGNIN_TRACE=1, read once at its start, writing to
   its console alone; without it nothing is written. A line names the provider, the step and the reason shown, then only the fields
   TRACE_FIELDS names, each cut short. Every value in `hide` (this sign-in's code, verifier, secret and tokens) and anything of a
   JWT's shape reads [hidden] wherever it stands, before any cut. */
const TRACE_FIELDS = Object.freeze(["status", "error", "error_description", "error_codes", "reason", "detail"]);
function traceLine(provider, step, shown, said, hide) {
  const s = said && typeof said === "object" ? said : {}, h = (Array.isArray(hide) ? hide : []).filter((v) => typeof v === "string" && v.length >= 4);
  const clean = (text) => {
    let t = String(text);
    for (const v of h) t = t.split(v).join("[hidden]"); /* plant:st-trace-hide */
    t = t.replace(/eyJ[A-Za-z0-9_-]*\.[A-Za-z0-9_-]*(\.[A-Za-z0-9_-]*)?/g, "[hidden]"); /* plant:st-trace-jwt */
    return Array.from(t).map((ch) => { const c = ch.charCodeAt(0); return c < 32 || c === 127 ? " " : ch; }).join("");
  };
  const parts = [];
  for (const k of TRACE_FIELDS) {
    const v = s[k];
    const text = Array.isArray(v) ? v.filter((n) => Number.isSafeInteger(n)).slice(0, 8).join(",")
      : typeof v === "number" || typeof v === "boolean" ? String(v) : typeof v === "string" ? clean(v).slice(0, 600) : "";
    if (text) parts.push(k + "=" + text);
  }
  return "studio  sign-in " + clean(provider).slice(0, 20) + " " + clean(step).slice(0, 20) + ": " + clean(shown).slice(0, 40) + (parts.length ? " | " + parts.join(" | ") : "");
}
/* What a provider's answer `res` ({status, bytes}) says of itself for the trace: its status and its JSON's own fields; the tokens it
   carries join `hide`. */
function traceSaid(res, hide) {
  let j = null;
  try { j = JSON.parse(Buffer.from(res && res.bytes ? res.bytes : []).toString("utf8")); } catch { j = null; }
  const o = j && typeof j === "object" && !Array.isArray(j) ? j : {};
  for (const k of ["id_token", "access_token", "refresh_token"]) if (typeof o[k] === "string") hide.push(o[k]); /* plant:trace-said-hides */
  return { status: res ? res.status : undefined, error: o.error, error_description: o.error_description, error_codes: o.error_codes,
    detail: j ? "" : "the answer is not JSON" };
}
/* The ID token's claims in `res`, as the trace names them: issuer, audience, tenant, expiry against `now`, and whether its nonce is
   absent, this sign-in's (`nonce`), or another. */
function traceClaims(res, nonce, now) {
  let j = null;
  try { j = JSON.parse(Buffer.from(res && res.bytes ? res.bytes : []).toString("utf8")); } catch { j = null; }
  const c = j && typeof j.id_token === "string" ? claimsOf(j.id_token) : null;
  if (!c) return "no ID token that reads";
  const n = c.nonce === undefined ? "none" : nonce && sameText(c.nonce, nonce) ? "this sign-in's" : "another";
  return "iss " + String(c.iss) + ", aud " + [].concat(c.aud).join(" ") + ", tid " + String(c.tid === undefined ? "none" : c.tid)
    + ", expires in " + Math.round(Number(c.exp) - now / 1000) + " s, nonce " + n;
}
/* The service's answer `a` (call's) for the trace: its status, its reason and its said. */
const traceAnswer = (a) => (a && a.ok === true ? { detail: "signed in" } : { status: a ? a.status : undefined, reason: a ? a.reason : "", detail: a ? a.said : "" }); /* plant:no-licence-code-traced */
function trace(io, provider, step, shown, said, hide) {
  if (!io || typeof io.trace !== "function") return; /* plant:st-trace-off */
  try { io.trace(traceLine(provider, step, shown, said, hide)); } catch { /* the console has gone */ }
}

/**
 * One sign-in, the lead's own act: `io` {listen(pageFor, ends, clean), openPage(url), tokenAsk(url, form), ask(route, bytes),
 * seal(token), page(kind), rand?}, the shell's door and opener in Studio and stand-ins in a leg; `open` the lead's opened key,
 * `clock()` ms. Answers {answer, refreshSealed}: `answer` the service's, or {ok: false, reason} where the sign-in did not reach it.
 * `remembered`: the service answered this person "access-token" before (the shell's signinAccess), which with the policy Managed
 * puts the sign-in on the managed path; `access: true` joins the answer where the service so answered now, or where a remembered
 * path signed in, so the shell keeps the field; never otherwise.
 */
async function signInFlow(io, provider, open, clock, same, remembered, post) {
  let pending = null;
  /* Only the reply carrying this sign-in's state ends the listening, sent on to `clean`, a path of its own; a stray request is shown
     the earlier tab's page. The shell lands the outcome once it has the service's answer. */
  const clean = "/" + crypto.randomBytes(8).toString("hex");
  const loop = await io.listen((kind) => io.page(kind), (query) => loopbackEnds(query, pending), clean);
  const extra = managedScope(provider, remembered);
  /* Microsoft's picture needs User.Read in this first request, off the managed path, unless Microsoft refused it on this computer
     within PICTURE_OFF_MS (the shell's `pictureOff`), and never on a Managed-policy computer, whose service scope may still be unnamed. */
  const askPicture = provider.id === "microsoft" && !extra && !managedHere() && io.pictureOff !== true; /* plant:st-picture-off-asked */ /* plant:st-picture-managed */
  try {
    pending = await authorizeRequest(provider, loop.port, nonceKey(open), io.rand, extra, askPicture);
    /* The browser's opening is awaited: one that will not open is said at once, not after the loopback's wait. */
    let opened = false;
    try { opened = !!(await io.openPage(pending.url)); } catch { opened = false; }
    if (!opened) { trace(io, provider.id, "browser", "signin-browser"); return { answer: { ok: false, reason: "signin-browser" }, refreshSealed: "" }; }
    let query = "";
    /* The cover's Close closes the loopback (its error says so), which is the person's cancel, not the wait running out. */
    try { query = await loop.caught; } catch (err) {
      const why = err && err.closed ? "signin-cancelled" : "signin-timeout";
      trace(io, provider.id, "browser", why);
      return { answer: { ok: false, reason: why }, refreshSealed: "" };
    }
    let back = loopbackAnswer(query, pending), dropped = false;
    /* THE PICTURE'S SCOPE REFUSED, by anyone and for any reason (the organisation, an administrator's pending approval, the person's own
       decline, the scope itself, a code no rule names): the same window is sent once more to Microsoft without it, through the
       loopback's onward step, and the sign-in goes on with the initial. The second request asks no User.Read, so it is never asked a
       third time. */
    if (!back.ok && pictureRefused(provider, pending, query) && typeof loop.onward === "function") { /* plant:st-picture-retry */
      const was = pending;
      pending = await authorizeRequest(provider, loop.port, nonceKey(open), io.rand, extra, false);
      const next = loop.onward(pending.url);
      if (!next) pending = was;
      else {
        dropped = true;
        trace(io, provider.id, "authorize", "picture-dropped");
        try { query = await next; } catch (err) {
          const why = err && err.closed ? "signin-cancelled" : "signin-timeout";
          trace(io, provider.id, "browser", why);
          return { answer: { ok: false, reason: why }, refreshSealed: "", pictureDropped: true };
        }
        back = loopbackAnswer(query, pending);
      }
    }
    if (!back.ok) {
      const q = new URLSearchParams(String(query || ""));
      trace(io, provider.id, "authorize", back.reason, back.reason === "signin-state" ? {} : { error: q.get("error") || "", error_description: q.get("error_description") || "" },
        [q.get("code") || "", pending.verifier, provider.clientSecret]);
      return Object.assign({ answer: back, refreshSealed: "" }, dropped ? { pictureDropped: true } : {});
    }
    const hide = [back.code, pending.verifier, provider.clientSecret];
    let res = null;
    /* The code's exchange for this request's tokens: the tokens, or {no}, the flow's answer. */
    const exchange = async () => {
      try { res = await io.tokenAsk(provider.token, codeForm(provider, pending, back.code)); } catch (err) {
        trace(io, provider.id, "token", "unreached", { detail: err && err.message }, hide);
        return { no: { answer: { ok: false, reason: "unreached" }, refreshSealed: "" } };
      }
      const t = tokensOf(res, provider, pending, clock(), !!extra), said = traceSaid(res, hide);
      if (!t.ok) {
        if (said.status === 200 && !said.error && !said.detail) said.detail = traceClaims(res, pending.nonce, clock());
        trace(io, provider.id, "token", t.reason, said, hide);
        return { no: { answer: t, refreshSealed: "" } };
      }
      trace(io, provider.id, "token", "ok", { status: said.status, detail: "refresh token " + (t.refreshToken ? "given" : "none") }, hide);
      return t;
    };
    let got = await exchange();
    if (got.no) return got.no;
    /* `same` (a managed computer): a sign-in while signed in, where it is not shared, must bring back the account signed in, else
       nothing is sent and nothing changes (decision 49). `same.who` is "" where none is known; `same` is undefined unmanaged. */
    const who = same ? whoOf(got.idToken) : "";
    if (same && same.who && who !== same.who) { /* plant:mp-same */
      trace(io, provider.id, "token", "signin-other", {}, hide);
      return { answer: { ok: false, reason: "signin-other" }, refreshSealed: "" };
    }
    /* THE ACCOUNT'S OWN KEY: which key this account signs in under is known only now that its token names it (`io.keyFor`, the shell's
       signInKeyFor), and the token names the key the request was made for. Where that is another account's, the window is sent on once more,
       naming the account just chosen, and the sign-in goes on with the token made for its own; nothing was sent to the service before. */
    const mine = typeof io.keyFor === "function" ? await io.keyFor(accountOf(got.idToken).person) : null;
    if (mine && mine.open && mine.open.public !== open.public) { /* plant:kw-own-key */
      const first = whoOf(got.idToken), claims = claimsOf(got.idToken) || {};
      const named = [claims.preferred_username, claims.email].find((v) => typeof v === "string" && v && v.length <= 256) || "";
      open = mine.open;
      const ask = named ? Object.assign({}, provider, { extra: Object.assign({}, provider.extra, { prompt: undefined, login_hint: named }) }) : provider;
      pending = await authorizeRequest(ask, loop.port, nonceKey(open), io.rand, extra, askPicture && !dropped);
      const next = typeof loop.onward === "function" ? loop.onward(pending.url) : null;
      if (!next) return { answer: { ok: false, reason: "signin-state" }, refreshSealed: "" };
      if (typeof io.opened === "function") io.opened(pending.url);
      try { query = await next; } catch (err) {
        const why = err && err.closed ? "signin-cancelled" : "signin-timeout";
        trace(io, provider.id, "browser", why);
        return { answer: { ok: false, reason: why }, refreshSealed: "" };
      }
      back = loopbackAnswer(query, pending);
      if (!back.ok) { trace(io, provider.id, "authorize", back.reason); return { answer: back, refreshSealed: "" }; }
      hide.push(back.code, pending.verifier);
      got = await exchange();
      if (got.no) return got.no;
      if (whoOf(got.idToken) !== first) { /* plant:kw-same-account */
        trace(io, provider.id, "token", "signin-state", {}, hide);
        return { answer: { ok: false, reason: "signin-state" }, refreshSealed: "" };
      }
    }
    /* `post`, a fresh interactive sign-in for another act (keyEndFlow): the token and its seed go there alone, and nothing of this sign-in is
       kept here, its refresh token included. */
    if (typeof post === "function") {
      const card = await post(io.ask, open, provider.id, got.idToken, clock(), pending.seed, got.accessToken || "");
      trace(io, provider.id, "service", card.ok === true ? "ok" : card.reason, traceAnswer(card), hide);
      return { answer: card, refreshSealed: "" };
    }
    let answer = await signIn(io.ask, open, provider.id, got.idToken, clock(), pending.seed, got.accessToken || "");
    /* The service's "access-token" leaves the ID token unspent: the refresh token redeemed for the service's scope, silently, and the
       same ID token and seed sent once more with the access token (section 11.11). The refresh token Microsoft rotates in is kept. */
    let refreshToken = got.refreshToken, answered = false, access = got.accessToken || "";
    if (answer.ok !== true && answer.reason === "access-token" && !got.accessToken) {
      answered = true;
      trace(io, provider.id, "service", "access-token", traceAnswer(answer), hide);
      const red = await redeem(io, provider, refreshToken, hide, clock);
      if (!red.ok) answer = { ok: false, reason: red.reason };
      else {
        if (red.refreshToken) refreshToken = red.refreshToken; /* plant:ma-seal */
        access = red.accessToken;
        answer = await signIn(io.ask, open, provider.id, got.idToken, clock(), pending.seed, red.accessToken);
      }
    }
    answer = accessLeft(answer);
    /* signin spent the token: where its no-role says the token held the Administrator's role, a refreshed one, which carries no
       nonce, asks for the card instead, as the service takes one issued within ten minutes. */
    if (answer.ok !== true && NO_SEAT_ROLE.includes(answer.reason) && answer.admin === true && refreshToken) { /* plant:admin-after-no-role */
      trace(io, provider.id, "service", answer.reason, traceAnswer(answer), hide);
      const again = await refreshed(io, provider, refreshToken, clock, hide, extra);
      if (again.ok) {
        if (again.refreshToken) refreshToken = again.refreshToken;
        answer = await licenceAdmin(io.ask, open, provider.id, again.idToken, clock(), undefined, again.accessToken || access);
      }
    }
    trace(io, provider.id, "service", answer.ok === true ? "ok" : answer.reason, traceAnswer(answer), hide);
    const card = answer.ok === true && answer.card ? answer.card : null;
    /* Signed in before the policy came, no hash is kept (`same.code`): the seat's code the service answers names the account then,
       and another is refused with nothing kept here. */
    if (same && !same.who && same.code && answer.ok === true && !card && answer.me !== same.code) { /* plant:mp-same-code */
      trace(io, provider.id, "service", "signin-other", {}, hide);
      return { answer: { ok: false, reason: "signin-other" }, refreshSealed: "" };
    }
    /* The organisation the lead's own token named, kept for the hint its desks are given (stage 3, src/desk-seat.mjs hintFor). */
    const out = { answer, refreshSealed: answer.ok === true ? io.seal(refreshToken) : "", seed: pending.seed,
      org: answer.ok === true && !card ? orgOf(provider, got.idToken) || "" : "", admin: !!card };
    if (same) out.who = who;
    if (mine) out.key = mine;
    if (dropped) out.pictureDropped = true;
    /* Who the account is, for this computer's own drawing of it (THE ACCOUNT'S PICTURE AND NAME): its full name and a hash standing for
       it, and its picture fetched only when asked (`picture()`), so the browser's landing never waits on it; none of it goes to the
       service. */
    if (answer.ok === true) {
      const account = accountOf(got.idToken), token = askPicture && !dropped ? pictureTokenOf(res) : ""; /* plant:st-picture-token */
      out.account = accountHeld(io, { person: account.person, name: account.name, address: account.address });
      const given = provider.id === "google" ? account.picture : provider.id === "microsoft" ? token : "";
      if (given) out.picture = () => pictureFetch(io, provider.id, given);
      else if (provider.id === "google" && accountOf(got.idToken).noPicture) out.picture = () => Promise.resolve({ none: true }); /* plant:st-picture-google-none */
    }
    if (answer.ok === true && !card && (answered || (remembered === true && !!got.accessToken))) out.access = true;
    return out;
  } finally {
    loop.close();
  }
}

/** The `signin/renew` route (decision 15 item 1): a refreshed ID token, which carries no nonce, signed by the lead's key over
 *  requests.mjs signinRenewBytes; the service binds it by that key, the token's person, a fresh iat and its first use. */
async function signInRenew(ask, open, provider, idToken, now, accessToken) {
  const tokenHash = await Q.tokenHash(String(idToken)), lead = open.public, t = Math.floor(now);
  /* The managed path's renewal: the access token beside, signed over signinRenewManagedBytes (section 11.11). */
  const os = PLATFORM ? { platform: PLATFORM } : {};
  if (accessToken) {
    const accessHash = await Q.tokenHash(String(accessToken));
    const g = await call(ask, "signin/renew", Object.assign({ provider: String(provider), idToken: String(idToken), lead, t, accessToken: String(accessToken),
      sig: signHex(open, Q.signinRenewManagedBytes({ provider: String(provider), tokenHash, accessHash, lead, t, platform: PLATFORM })) }, os)); /* plant:ma-renew-signed */
    return g.ok === true ? g : Object.assign({}, g, { reason: signinRefusal(g) });
  }
  const a = await call(ask, "signin/renew", Object.assign({ provider: String(provider), idToken: String(idToken), lead, t, /* plant:h-renew-body */
    sig: signHex(open, Q.signinRenewBytes({ provider: String(provider), tokenHash, lead, t, platform: PLATFORM })) }, os));
  return a.ok === true ? a : Object.assign({}, a, { reason: signinRefusal(a) });
}

/**
 * The quiet renewal: the sealed refresh token exchanged for a fresh ID token and posted to signin/renew, nothing shown. `io`
 * {tokenAsk, ask, seal, unseal}. Answers {answer, refreshSealed}: the service's answer, or "signin-ask" where no refresh token
 * is kept or the provider no longer takes it, or "unreached" where the provider or the service did not answer; and the seal
 * of a refresh token the provider rotated in, or the one given, or "" where the provider refused it. `remembered` as signInFlow's:
 * on the managed path the refresh asks the service's scope too and the renewal carries its access token; an "access-token" answer
 * off it redeems the refresh token silently and renews once more with both, and `access: true` then joins the answer.
 */
async function renewSignIn(io, provider, open, sealed, clock, remembered, post = signInRenew) {
  let token = "";
  try { token = sealed ? String(io.unseal(sealed)) : ""; } catch { token = ""; }
  if (!token || !provider) return { answer: { ok: false, reason: "signin-ask" }, refreshSealed: "" };
  const hide = [token, provider.clientSecret];
  /* Machine policy alone puts a renewal on the managed path; a remembered one renews ordinary first, so it ends where the service
     stops asking (a company's licence that no longer follows Entra). */
  const extra = managedScope(provider, false);
  const got = await refreshed(io, provider, token, clock, hide, extra);
  if (!got.ok) {
    /* A clock out of step heals by itself, as a provider not reached does: the seal is kept (finding 18; RENEW_KEEPS). */
    if (got.reason === "unreached" || got.reason === "stale") return { answer: got, refreshSealed: sealed }; /* plant:renew-stale-kept */
    /* A pin's refusal is named, so the check forgets the seal whatever it asked (afterCheck). */
    return { answer: { ok: false, reason: got.reason === "signin-tenant" ? "signin-tenant" : "signin-ask" }, refreshSealed: "" };
  }
  /* The administrator's check (adminCheck) posts the fresh token to licence/admin with no seed, the access token beside where held. */
  if (post !== signInRenew) {
    const card = await post(io.ask, open, provider.id, got.idToken, clock(), undefined, got.accessToken || "");
    trace(io, provider.id, "service", card.ok === true ? "ok" : card.reason, traceAnswer(card), hide);
    return { answer: card, refreshSealed: got.refreshToken ? io.seal(got.refreshToken) || sealed : sealed };
  }
  let answer = await signInRenew(io.ask, open, provider.id, got.idToken, clock(), got.accessToken || "");
  let refreshToken = got.refreshToken, answered = false;
  if (answer.ok !== true && answer.reason === "access-token" && !got.accessToken) {
    answered = true;
    trace(io, provider.id, "service", "access-token", traceAnswer(answer), hide);
    const red = await redeem(io, provider, refreshToken || token, hide, clock);
    if (!red.ok) answer = { ok: false, reason: red.reason };
    else {
      if (red.refreshToken) refreshToken = red.refreshToken;
      answer = await signInRenew(io.ask, open, provider.id, red.idToken, clock(), red.accessToken);
    }
  }
  answer = accessLeft(answer);
  trace(io, provider.id, "service", answer.ok === true ? "ok" : answer.reason, traceAnswer(answer), hide);
  const out = { answer, refreshSealed: refreshToken ? io.seal(refreshToken) || sealed : sealed };
  /* The refreshed token's account, so a Studio signed in before its name and picture were kept learns them at its next renewal; Google's
     picture is the address its token names, Microsoft's waits for the next sign-in (no User.Read token is asked at a renewal). */
  if (answer.ok === true) out.account = accountHeld(io, accountOf(got.idToken)); /* plant:st-renew-account */
  if (answer.ok === true && (answered || (remembered === true && !!got.accessToken))) out.access = true;
  else if (remembered === true && !answered && answer.reason !== "unreached") out.access = false; /* plant:ma-clear */
  return out;
}
/** A refresh token exchanged at the provider's token address for a fresh ID token: {ok, idToken, refreshToken}, or {ok: false,
 *  reason} "unreached" where the provider did not answer, else why the answer was not taken. `hide` gathers what the trace hides;
 *  `extra`, the service's scope asked beside (managedScope), brings its access token in `accessToken`. */
async function refreshed(io, provider, token, clock, hide, extra) {
  let res = null;
  try { res = await io.tokenAsk(provider.token, refreshForm(provider, token, extra)); } catch (err) {
    trace(io, provider.id, "refresh", "unreached", { detail: err && err.message }, hide);
    return { ok: false, reason: "unreached" };
  }
  /* A provider that is busy or failing (429, or 5xx with or without a body) has not refused the token: the renewal is "unreached", the seal
     kept and the renewal asked again at the next check (the sign-in bug hunt, finding 11). Any other refusal is read as before. */
  if (res && (res.status === 429 || res.status >= 500)) { /* plant:renew-provider-busy */
    trace(io, provider.id, "refresh", "unreached", traceSaid(res, hide), hide);
    return { ok: false, reason: "unreached" };
  }
  const got = tokensOf(res, provider, null, clock(), !!extra);
  const said = traceSaid(res, hide);
  if (!got.ok) {
    if (said.status === 200 && !said.error && !said.detail) said.detail = traceClaims(res, "", clock());
    trace(io, provider.id, "refresh", got.reason, said, hide);
    /* The provider's own error code, so a caller can tell a token it refuses for good (invalid_grant) from a scope it will not give silently. */
    return typeof said.error === "string" ? Object.assign({}, got, { providerError: said.error.slice(0, 64), providerCodes: codesSaid(said) }) : got;
  }
  trace(io, provider.id, "refresh", "ok", { status: said.status, detail: traceClaims(res, "", clock()).replace(/^.*, nonce /, "nonce ")
    + ", refresh token " + (got.refreshToken ? "replaced" : "kept") }, hide);
  return got;
}

/**
 * Check now, and the schedule's check, for an administrator (decision 49): the sealed refresh token exchanged and the fresh ID token
 * posted to licence/admin with no seed. `st` is the state kept, `by` "admin". Answers {answer, state}: the card kept where it was
 * answered; a provider that no longer takes the token forgets its seal and asks for a sign-in ("signin-ask"); anything else keeps
 * the state as it was but a rotated seal.
 */
async function adminCheck(io, provider, st, open, clock) {
  const next = Object.assign({}, st && typeof st === "object" ? st : {});
  const r = await renewSignIn(io, provider, open, next.refreshSealed || "", clock, undefined, licenceAdmin); /* plant:admin-check */
  if (r.refreshSealed) next.refreshSealed = r.refreshSealed;
  if (r.answer && r.answer.ok === true) {
    next.adminCard = r.answer.card;
    delete next.signinAsk;
  } else if (r.answer && r.answer.reason === "signin-ask") {
    delete next.refreshSealed;
    next.signinAsk = true;
  }
  return { answer: r.answer, state: next };
}

/* A lead seat's code, as the service makes it: 16 Crockford symbols (requests.mjs CROCKFORD). */
const SEAT_CODE = /^[0-9A-HJKMNP-TV-Z]{16}$/;
const ADMIN_ROLES = ["owner", "coadmin", "directory"];
/** The service's `administers`, each row kept only whole: {licence, name, role, held, of}, at most 20. */
function administersOf(v) {
  const n = (x) => (Number.isSafeInteger(x) && x >= 0 ? x : null);
  return (Array.isArray(v) ? v : []).filter((x) => x && /^[0-9a-f]{32}$/.test(String(x.licence)) && ADMIN_ROLES.includes(x.role)
    && (x.name === null || typeof x.name === "string") && n(x.held) !== null && n(x.of) !== null).slice(0, 20)
    .map((x) => ({ licence: x.licence, name: x.name === null ? null : x.name.replace(/[\u0000-\u001f\u007f]/g, " ").slice(0, 128), role: x.role, held: x.held, of: x.of }));
}
/** The state `st` with who an ok answer `a` says this Studio's person is: `me`, its lead seat's code, and `owner`, whether that
 *  person owns the licence (never secret); and `ref`, its licence's public reference, which its desks' seat certificates name
 *  (src/desk-seat.mjs checkSeat). An answer that names none leaves them as they were. */
function keepWho(st, a) {
  const next = Object.assign({}, st);
  if (!a || a.ok !== true) return next;
  if (typeof a.me === "string" && SEAT_CODE.test(a.me)) next.signinCode = a.me;
  if (typeof a.owner === "boolean") next.signinOwner = a.owner;
  if (typeof a.ref === "string" && /^[0-9a-f]{32}$/.test(a.ref)) next.licenceRef = a.ref; /* plant:a1-keep-ref */
  /* A team is its lead's own (decision 47, held for a ruling): a lead on a trial of their own whose organisation holds a paid
     licence is told to ask its owner, and the owner of a paid licence is told its switch; each answer says it afresh. */
  if (a.ask === "owner") next.signinAskOwner = true; else delete next.signinAskOwner; /* plant:t-keep-ask */
  /* THE LICENCES THE PERSON ADMINISTERS (the service's administersOf), for the chooser: each kept only whole; an answer naming none forgets them. */
  const adm = administersOf(a.administers);
  if (adm.length) next.signinAdministers = adm; else delete next.signinAdministers; /* plant:keep-administers */
  /* AN ADMINISTRATOR WITH NO SEAT (the service's seatless answer: no licence, no grant, what they administer): Sign out ends its key and keeps nothing. */
  if (a.licence === null && a.grant === null && a.ended === undefined && adm.length) next.signinSeatless = true; else delete next.signinSeatless; /* plant:keep-seatless */
  /* One seat: no naming is kept (the service sends none), and one an older Studio kept is forgotten. */
  delete next.signinNaming;
  /* The lead seat's certificate its relay sessions carry on a licence whose seats follow Entra, and the Studio's own, from a sign-in or a renewal. An answer that carries any replaces what was held, whole, so a lead
     certificate of a licence left behind is not presented after it; a check's answer names none and leaves them. A sign-in forgets them. */
  /* WHAT THE SERVICE SAID OF THE LICENCE, for the cover alone (the lead engineer's pass: the cover reads the organisation, seats and
     updates from the service's answer and the certificate, never the file): a licence's organisation, seats, updates and paid end, or a
     trial's end; an answer with no licence forgets it. Read by no gate. */
  const shown = licenceShownOf(a);
  if (shown) next.licenceShown = shown; else if (a.licence === null) delete next.licenceShown; /* plant:keep-shown */
  /* A PAID LICENCE THAT HAS ENDED (the service's PAID_ENDED, at a sign-in or a check): kept so the door says so and offers Buy or the
     portal, never the bare "no licence"; each answer says it afresh, and one that brings a licence or says nothing of an end forgets it. */
  if (a.ended === PAID_ENDED) next.signinEnded = true; else delete next.signinEnded; /* plant:keep-ended */
  const certs = seatCertsOf(a.certificates); /* plant:c1-certs-whole */
  if (certs) next.seatCerts = certs; /* plant:c1-keep-certs */
  /* AN ANSWER SAYING THE LICENCE OR TRIAL HAS ENDED (a refund, a paid end, a trial ended early, or no licence) takes the Studio's own
     certificate away at once, so its gate (review xi) does not run on to that certificate's end. */
  const over = a.ended !== undefined || a.licence === null || (!!a.trial && Number(a.trial.ends) <= Date.now());
  if (over && next.seatCerts && next.seatCerts.studio) { /* plant:studio-over */
    const rest = Object.assign({}, next.seatCerts);
    delete rest.studio;
    if (Object.keys(rest).length) next.seatCerts = rest; else delete next.seatCerts;
  }
  if (a.owner === true && typeof a.orgDesks === "boolean") next.orgDesks = a.orgDesks; else delete next.orgDesks; /* plant:t-keep-switch */
  /* A managed tenant (decision 49): why this person holds what they hold, where they also bought a licence of their
     own, said by each answer afresh. */
  if (a.managed === true && (a.cause === "own-licence" || a.cause === "assigned")) next.signinCause = a.cause; else delete next.signinCause; /* plant:keep-cause */
  /* WHAT THE SERVICE SAYS OF THE PERSON'S PAYMENTS (board 1020, src/buy-path.cjs buyKept): the team licence they already pay for, with the
     provider's portal, and the newest payment held naming them; each answer says it afresh, and one that says neither forgets both. */
  const buy = buyPath.buyKept(a);
  if (buy) next.signinBuy = buy; else delete next.signinBuy; /* plant:buy-keep */
  /* Whether the service said this account's organisation holds its licence through Entra (`managed: true`), cause or none: Buy is then
     offered nowhere (src/buy-path.cjs buyBarred), as the desk keeps licenceManaged. Each answer says it afresh. */
  if (a.managed === true) next.signinManaged = true; else delete next.signinManaged; /* plant:buy-keep-managed */
  /* A SEAT THAT LEFT ANOTHER OWNER'S LICENCE FOR ONE THIS PERSON BOUGHT (the service's `left`): the licence left by its reference, the team
     their admission there named or null, and when; each answer says it afresh, and one that names none forgets it. */
  const left = leftKept(a.left);
  if (left.length) next.signinLeft = left; else delete next.signinLeft; /* plant:left-client-keep */
  /* WHAT CAME OF A REQUEST FOR A LICENCE'S OWNERSHIP (the service's `told`), each line whole; an answer that names none forgets them. */
  const told = toldKept(a.told);
  if (told.length) next.signinTold = told; else delete next.signinTold; /* plant:told-client-keep */
  return next;
}
/** The service's `told` as kept: at most TOLD_MAX lines {note, licence, org, kind, name, address, at, pays?}, `pays` where the subscription is still the person's: to the owner who came back ("asked"), the one who
 *  asked ("ended", "became"), a transfer's new owner ("became") and the owner it passed from ("passed"). */
const TOLD_MAX = 20, TOLD_KINDS = new Set(["asked", "ended", "passed", "became"]);
const toldKept = (list) => (Array.isArray(list) ? list : []).filter((x) => x && HANDLE_RE.test(String(x.note)) && HANDLE_RE.test(String(x.licence)) && TOLD_KINDS.has(x.kind) && orgDay(x.at))
  .slice(0, TOLD_MAX).map((x) => Object.assign({ note: x.note, licence: x.licence, org: typeof x.org === "string" ? textOr(x.org, 128) : null, kind: x.kind, name: typeof x.name === "string" ? textOr(x.name, 128) : null,
    address: typeof x.address === "string" ? textOr(x.address, 254) : null, at: x.at }, x.pays === true ? { pays: true } : {}));
/** The service's `left` as kept: at most LEFT_MAX entries {licence, team, why, at}, each well formed, "own-licence" or "no-seat" (a trial this
 *  account was on whose paid licence had no seat for it). */
const LEFT_MAX = 5;
function leftKept(list) {
  return (Array.isArray(list) ? list : []).filter((x) => x && typeof x === "object" && /^[0-9a-f]{32}$/.test(String(x.licence))
    && (x.team === null || /^t-[0-9a-f]{16}$/.test(String(x.team))) && (x.why === "own-licence" || x.why === "no-seat") && Number.isSafeInteger(x.at) && x.at > 0)
    .slice(0, LEFT_MAX).map((x) => ({ licence: x.licence, team: x.team, why: x.why, at: x.at }));
}

/**
 * What the quiet check's answer `a` asks of a signed-in Studio (decision 15 item 1), and what is kept after: `io` as
 * renewSignIn's, `provider` the one signed in with, `st` the state kept (licence-service.json), `open` the lead's opened key.
 * Answers {answer, state}: the answer to take (the renewal's where one was made, else `a`) and the state to keep. A proof
 * "due" renews, and a failure changes nothing but a rotated seal; "signin" renews, and where the provider or the service will
 * not, the seal is forgotten and the cover asks the lead to sign in ("signin-ask"). The licence file is not this function's.
 */
/** What an ok answer `a` says of its licence, for the cover: {org, seats, updatesUntil, paidUntil, paidDay?} of a licence, {trialEnds} of a trial; else null.
 *  `paidUntil` is its end, days of grace and all, and `paidDay` the day it is paid to; `updatesUntil` is the day without them where the answer says it. */
function licenceShownOf(a) {
  const l = a && a.licence && typeof a.licence === "object" && (a.licence.kind === LICENCE_KIND || a.licence.kind === TRIAL_KIND) ? a.licence : null;
  if (!l) return null;
  if (a.trial && Number.isSafeInteger(a.trial.ends)) return { trialEnds: a.trial.ends };
  if (l.kind === TRIAL_KIND && Number.isSafeInteger(l.ends)) return { trialEnds: l.ends };
  const day = (v) => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v);
  return { org: typeof l.org === "string" ? l.org.slice(0, 255) : null, seats: Number.isSafeInteger(l.seats) && l.seats > 0 ? l.seats : null,
    updatesUntil: day(a.updatesDay) ? a.updatesDay : day(l.updatesUntil) ? l.updatesUntil : null,
    paidUntil: Number.isSafeInteger(l.paidUntil) || day(l.paidUntil) ? l.paidUntil : null, ...(day(a.paidDay) ? { paidDay: a.paidDay } : {}) };
}
/* A certificate kept as the service gave it, by its kind and an object's shape; the relay judges the rest. */
function seatCertsOf(c) {
  const one = (x) => (x && typeof x === "object" && !Array.isArray(x) && x.kind === "etiuda-seat-certificate" && /^[0-9a-f]{64}$/.test(String(x.desk)) ? x : null);
  if (!c || typeof c !== "object") return null;
  const lead = one(c.lead), studio = one(c.studio); /* plant:studio-keep */
  if (!lead && !studio) return null;
  return Object.assign({}, lead ? { lead } : {}, studio ? { studio } : {});
}
/* What a check leaves: afterCheckOf's, and a refused sign-in's code for Buy (signinNoLicence) never past this next answer, ok or
   refused (board 1020). */
async function afterCheck(io, provider, a, st, open, clock) {
  const r = await afterCheckOf(io, provider, a, st, open, clock);
  if (r && r.state && typeof r.state === "object") { r.state = Object.assign({}, r.state); delete r.state.signinNoLicence; } /* plant:buy-refused-drop-check */
  return r;
}
/* THE SIGN-IN HERE ENDED FROM ELSEWHERE, kept as `signinOut`: "ended" (signed out everywhere, the seat freed, or this computer's key ended
   from another), "removed" or "role" (the organisation's own). Only the service's own word sets it, never a passing refusal nor a provider's.
   Everything else of the person's stays, their certificate too, so an edit on its way still lands; a sign-in, or an answer that the
   licence stands, takes it back. */
async function afterCheckOf(io, provider, a, st, open, clock) {
  const s = Object.assign({}, st && typeof st === "object" ? st : {});
  if (s.by !== "signin") return afterCheckBefore(a, s);
  if (a && a.ok === true && a.licence) delete s.signinOut; /* plant:so-stands-again */
  /* A key with no binding left, which the service names released and no person with it. One with a person (`me`) is bound still and its
     licence has no free seat, and a co-administrator with no seat never had a binding: neither has ended. */
  const keyEnded = !!a && a.ok === true && a.released === true && !a.licence && a.me === undefined && !administersOf(a.administers).length; /* plant:so-key-ended */
  if (keyEnded) {
    const next = Object.assign({}, s, { signinAsk: true, signinOut: "ended" });
    delete next.refreshSealed;
    return { answer: a, state: next };
  }
  const due = !!a && a.ok === true && a.proof === "due"; /* plant:h-due */
  const lapsed = !!a && a.ok !== true && a.reason === "signin"; /* plant:h-lapsed */
  if (!due && !lapsed) return { answer: a, state: keepWho(s, a) };
  /* The check's revoked keys' list goes on with whatever answer replaces it: the renewal's answer carries none. */
  const withRevoked = (x) => (a.revoked !== undefined && x && x.revoked === undefined ? Object.assign({}, x, { revoked: a.revoked }) : x); /* plant:h-revoked */
  const r = await renewSignIn(io, provider, open, s.refreshSealed || "", clock, s.signinAccess === true);
  const next = Object.assign({}, s);
  /* The service's "access-token" met at this renewal is remembered, so the next renewal starts on the managed path (section 11.11). */
  if (r.access === true) next.signinAccess = true;
  else if (r.access === false) delete next.signinAccess;
  /* An account the organisation's pin no longer takes (decision 49): the seal is forgotten and the lead asked, "due" or not. */
  if (r.answer && r.answer.reason === "signin-tenant") { /* plant:mp-renew-forget */
    delete next.refreshSealed;
    next.signinAsk = true;
    return { answer: withRevoked({ ok: false, reason: "signin-ask" }), state: next };
  }
  if (r.refreshSealed) next.refreshSealed = r.refreshSealed;
  if (r.answer && r.answer.ok === true) {
    delete next.signinAsk;
    delete next.signinTrialFull;
    delete next.signinNoRole;
    delete next.signinRemoved;
    delete next.signinOut;
    return Object.assign({ answer: withRevoked(r.answer), state: accountKept(keepWho(next, r.answer), r.account) }, r.account ? { account: r.account } : {});
  }
  /* The service found the account without an Etiuda role (a licence whose seats follow Entra): its relay refusal reads as a removal. */
  if (r.answer && NO_SEAT_ROLE.includes(r.answer.reason)) next.signinNoRole = true; /* plant:c1-no-role */
  /* A proof only due keeps everything, save the service's "signin", which asks this key for a fresh sign-in whatever its proof (signed
     out everywhere, or its seat freed): that is met as a lapse's is. */
  let freed = false;
  freed = !!r.answer && r.answer.reason === "signin"; /* plant:h-due-signin */
  /* The service's "trial-full" (signinRefusal's "signin-trial-full"): the trial this account was on has ended and the licence bought after it
     has no seat for it, so it is asked for the sign-in, "due" or not, and Account says why (signinTrialFull). */
  const trialFull = !!r.answer && r.answer.reason === "signin-trial-full"; /* plant:h-trial-full */
  const removed = !!r.answer && r.answer.reason === "signin-removed"; /* plant:so-due-removed */
  if (due && !freed && !trialFull && !removed) return { answer: a, state: keepWho(next, a) };
  /* A provider or service not reached, or a service that answered only that it cannot take the request now, is asked again at the next
     check, the seal kept (RENEW_KEEPS); anything else needs the lead. */
  if (r.answer && RENEW_KEEPS.has(r.answer.reason)) return { answer: withRevoked(r.answer), state: next };
  delete next.refreshSealed; /* plant:h-forget */
  next.signinAsk = true;
  if (freed) next.signinOut = "ended"; /* plant:so-out-ended */
  if (removed) next.signinOut = "removed"; /* plant:so-out-removed */
  if (r.answer && NO_SEAT_ROLE.includes(r.answer.reason)) next.signinOut = "role"; /* plant:so-out-role */
  /* A person removed from the licence is asked to sign in as any lapsed one, and Account says why (signinRemoved). */
  if (r.answer && r.answer.reason === "signin-removed") next.signinRemoved = true; /* plant:c1-removed */
  if (trialFull) next.signinTrialFull = true; else delete next.signinTrialFull;
  return { answer: withRevoked({ ok: false, reason: trialFull ? "signin-trial-full" : "signin-ask" }), state: next };
}

/** Whether what a check or a renewal left, `now`, differs from `was` in what the page shows at once: the sign-in newly asked for, or the
 *  sign-in here ended from elsewhere, or standing again. */
function signinTurned(was, now) {
  const o = (x) => (x && typeof x.signinOut === "string" ? x.signinOut : "");
  return !!now && ((now.signinAsk === true && !(was && was.signinAsk === true)) || o(now) !== o(was));
}

/** Whether a check's answer `a`, with the state `st` it left, renews the sign-in at once: the licence or trial runs, this Studio is
 *  signed in with a seal to renew by, and its own seat certificate does not hold now (`seated`, the shell's seatedNow). One held but past
 *  its end counts as none: a certificate a trial's end or an old paid end cut short stays held once the licence is paid again, and the
 *  check brings no new one before the proof's own day. */
function renewsUnseated(a, st, seated) {
  return !!a && a.ok === true && !!a.licence && !!st && st.by === "signin" && !!st.refreshSealed && seated !== true; /* plant:renew-unseated */
}

/* WHAT A LAPSED RENEWAL KEEPS ITS SEAL THROUGH (the sign-in bug hunt, finding 11): the provider or the service not reached (a provider's 429 or
   5xx is "unreached", refreshed), and the service's own passing refusals, too many tries, unavailable, a fault of its own and a clock out of
   step; each heals by itself, so the renewal is asked again at the next check. The provider's refusal of the token, the service's token,
   signin, no-licence and full, and anything else, forget the seal and ask the lead, as before. */
const RENEW_KEEPS = new Set(["unreached", "slow-down", "unavailable", "fault", "stale"]); /* plant:renew-keeps */

/* A STUDIO ACTIVATED BEFORE SIGN-IN by a purchase key, an address's code or a trial by code: the service keeps a seat by sign-in
   alone, so its "signin" is said as "signin-moved", which asks the lead to sign in; the licence file stays where it is, and the
   sealed purchase key, which nothing reads now, goes. Any other answer is left as it came. */
const BEFORE_SIGNIN = new Set(["key", "email", "trial"]);
function afterCheckBefore(a, s) {
  const next = Object.assign({}, s);
  if (!BEFORE_SIGNIN.has(s.by) || !a || a.ok === true || a.reason !== "signin") return { answer: a, state: next }; /* plant:s4-before-moved */
  delete next.keySealed; /* plant:s4-before-sealed */
  delete next.keyUnread;
  return { answer: Object.assign({ ok: false, reason: "signin-moved" }, a.revoked !== undefined ? { revoked: a.revoked } : {}), state: next };
}

/* ---- THE LICENCE'S SEATS (one kind of seat) ----------------------------------------------------------------------------------
 * A key seated with the role lists the seats (seat/list), each by the person's pseudonym on the licence, never a code (board 1017);
 * the owner frees any (seat/free) and makes or unmakes a team leader (lead/make, lead/stop). Anyone else is shown none. */

/** The list of seats, signed by the lead's key: {ok, seats: [{person, name?, address?, seen, proved, you, leader, team, owner, onTeam?}],
 *  counts: {held, of}, orgDesks} or a refusal. The owner is answered every seat, a team leader the leaders alone. A row without the
 *  person's pseudonym is dropped, and a code the service sends is kept nowhere (board 1017). Read page by page (seatListPage) until the
 *  service gives no `next`: every row is kept, in the service's order, and a page refused or unread refuses the whole read, never a list
 *  shown short; a list still giving `next` after SEAT_PAGES pages is refused too. A service that knows no pages refuses the first as
 *  malformed: the list is then asked once whole, as before pages, and read alike. */
async function seatList(ask, open, now) {
  const began = Date.now();
  let calls = 0;
  /* Each call's t a step later than the last, so no two calls are the same signed bytes (refused as replayed). */
  const at = () => now + (Date.now() - began) + calls++;
  let first = await seatListPage(ask, open, "", at());
  if (first.ok !== true && first.reason === "malformed") first = await seatListRead(ask, open, undefined, at()); /* plant:seat-pages-old-service */
  if (first.ok !== true) return first;
  const seats = first.seats.slice(), had = new Set(seats.map((x) => x.person));
  let next = first.next;
  for (let n = 1; next && n < SEAT_PAGES; n++) { /* plant:seat-pages-client */
    const a = await seatListPage(ask, open, next, at());
    if (a.ok !== true) return a;
    for (const x of a.seats) if (!had.has(x.person)) { had.add(x.person); seats.push(x); }
    next = a.next;
  }
  if (next) return { ok: false, reason: "untrusted" }; /* plant:seat-pages-bound */
  return Object.assign({ ok: true, seats, counts: first.counts, orgDesks: first.orgDesks }, first.admins);
}
/* The person's team, on an administrator's row: {team, label}, or null for someone on no team; nothing on a row that does not say. */
const onTeamOf = (x) => ("onTeam" in x ? { onTeam: x.onTeam && TEAM_RE.test(String(x.onTeam.team)) ? { team: x.onTeam.team, label: textOr(x.onTeam.label, 128) } : null } : {}); /* plant:seat-page-team-client */
/* The pages of the seats' list read at most: SEAT_PAGES pages of the service's 100 rows (core.mjs SEAT_PAGE). */
const SEAT_PAGES = 1000;
const CURSOR_RE = /^[A-Za-z0-9_-]{22,4096}$/;
/** One page of the list of seats (seat/list with `page`: "" for the first, then the `next` the last page gave): {ok, seats, counts,
 *  orgDesks, admins, next} or a refusal, `next` null on the last page; `counts`, `orgDesks` and `admins` (what adminsOf keeps) come with the
 *  first page alone. A `next` that is not a cursor refuses the page. A service that knows no pages answers the refusal as it came,
 *  "malformed": seatList reads the whole list. */
const seatListPage = (ask, open, page, now) => seatListRead(ask, open, typeof page === "string" ? page : "", now);
/* One read of seat/list: a page where `page` is a string, else the whole list as asked before pages, read alike (no `next`, one page). */
async function seatListRead(ask, open, page, now) {
  const p = page === undefined ? {} : { page }, lead = open.public, t = Math.floor(now);
  const a = await call(ask, "seat/list", Object.assign({ lead }, p, { t, sig: signHex(open, Q.seatListBytes(Object.assign({ lead, t }, p, namedLicence(open)))) }, namedLicence(open)));
  if (a.ok !== true) return a;
  if (a.next !== undefined && !CURSOR_RE.test(String(a.next))) return { ok: false, reason: "untrusted" }; /* plant:seat-page-next-client */
  const day = (v) => (typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : null);
  const count = (v) => (Number.isSafeInteger(v) && v >= 0 ? v : null);
  const seats = (Array.isArray(a.seats) ? a.seats : []).filter((x) => x && PERSON_RE.test(String(x.person)))
    .map((x) => Object.assign({ seen: day(x.seen), proved: day(x.proved), you: x.you === true,
      leader: x.leader === true, team: count(x.team), owner: x.owner === true }, onTeamOf(x), x.coadmin === true ? { coadmin: true } : {}, whoOfRow(x))); /* plant:seat-list-client-coadmin */
  const counts = a.counts && count(a.counts.held) !== null && count(a.counts.of) !== null ? { held: a.counts.held, of: a.counts.of } : null;
  return { ok: true, seats, counts, orgDesks: typeof a.orgDesks === "boolean" ? a.orgDesks : null, admins: adminsOf(a, day),
    next: a.next === undefined ? null : a.next };
}
/* WHAT AN ADMINISTRATOR'S seat/list ADDS, each kept only whole: how the asker was admitted (`as`), the co-administrators (by pseudonym with
   name, address and the day they became one, or pending by handle with the days added and lapsing), the open transfer and what lapsed.
   The directory's administrator reads the seats alone: none of these is theirs. */
function adminsOf(a, day) {
  if (a.as === "directory") return { as: "directory", coadmins: [], lapsed: [] }; /* plant:seat-list-client-directory */
  if (a.as !== "owner" && a.as !== "coadmin") return {};
  const co = (Array.isArray(a.coadmins) ? a.coadmins : []).slice(0, 100).map((x) => (x && PERSON_RE.test(String(x.person)) && day(x.since)
    ? Object.assign({ since: x.since }, whoOfRow(x)) : x && HANDLE_RE.test(String(x.coadmin)) && day(x.added) && day(x.lapses)
      ? { coadmin: x.coadmin, added: x.added, lapses: x.lapses } : null)).filter(Boolean); /* plant:seat-list-client-coadmins */
  const tr = a.transfer && PERSON_RE.test(String(a.transfer.to)) && day(a.transfer.asked) && day(a.transfer.lapses)
    ? { transfer: Object.assign({ asked: a.transfer.asked, lapses: a.transfer.lapses }, whoOfRow(Object.assign({}, a.transfer, { person: a.transfer.to }))) } : {};
  if (tr.transfer) { tr.transfer.to = tr.transfer.person; delete tr.transfer.person; }
  const lapsed = (Array.isArray(a.lapsed) ? a.lapsed : []).slice(0, 50).filter((x) => x && HANDLE_RE.test(String(x.lapse)) && day(x.at)).map((x) => (PERSON_RE.test(String(x.to))
    ? Object.assign({ lapse: x.lapse, at: x.at, to: x.to }, (({ name, address }) => ({ name, address }))(Object.assign({ name: null, address: null }, whoOfRow(x))))
    : HANDLE_RE.test(String(x.coadmin)) ? { lapse: x.lapse, at: x.at, coadmin: x.coadmin } : null)).filter(Boolean); /* plant:seat-list-client-lapsed */
  /* Who took the ownership of a licence whose owner was erased, each line by its handle, the taker's pseudonym, name and address, and the day; and
     whether the licence has no owner. */
  const notes = (Array.isArray(a.notes) ? a.notes : []).slice(0, 50).filter((x) => x && HANDLE_RE.test(String(x.note)) && PERSON_RE.test(String(x.by)) && day(x.at))
    .map((x) => ({ note: x.note, by: x.by, at: x.at, name: typeof x.name === "string" ? textOr(x.name, 128) : null,
      address: typeof x.address === "string" ? textOr(x.address, 254) : null })); /* plant:seat-list-client-notes */
  /* An owner who does not sign in, told to a co-administrator alone: since when, how many days, and who asked. */
  const w = a.away, q = a.request, away = w && day(w.since) && count(w.days) !== null ? { away: { since: w.since, days: w.days } } : {};
  const request = q && PERSON_RE.test(String(q.by)) && day(q.asked) && day(q.ends) ? { request: { by: q.by, name: typeof q.name === "string" ? textOr(q.name, 128) : null,
    address: typeof q.address === "string" ? textOr(q.address, 254) : null, you: q.you === true, asked: q.asked, ends: q.ends, mail: String(q.mail) } } : {}; /* plant:seat-list-client-away */
  return Object.assign({ as: a.as, coadmins: co, lapsed }, notes.length ? { notes } : {}, a.noOwner === true ? { noOwner: true } : {}, away, request, tr);
}

/** The owner's cancel of the open transfer (owner/transfer/cancel), signed by the lead's key, naming whom the transfer shown is to (seat/list's
 *  transfer.to), so one replaced since on another computer is not cancelled. */
async function cancelTransfer(ask, open, to, now) {
  const p = String(to || ""), lead = open.public, t = Math.floor(now);
  if (!PERSON_RE.test(p)) return { ok: false, reason: "malformed" };
  return call(ask, "owner/transfer/cancel", Object.assign({ to: p, lead, t, sig: signHex(open, Q.ownerTransferCancelBytes(Object.assign({ to: p, lead, t }, namedLicence(open)))) }, namedLicence(open)));
}
/** A lapse dismissed on every computer (lapse/dismiss), by the handle seat/list gave it. */
async function dismissLapse(ask, open, lapse, now) {
  const h = String(lapse || ""), lead = open.public, t = Math.floor(now);
  if (!HANDLE_RE.test(h)) return { ok: false, reason: "malformed" };
  return call(ask, "lapse/dismiss", Object.assign({ lapse: h, lead, t, sig: signHex(open, Q.lapseDismissBytes(Object.assign({ lapse: h, lead, t }, namedLicence(open)))) }, namedLicence(open)));
}
/** A pending co-administrator's address withdrawn (coadmin/remove), by the handle seat/list gave it. */
async function withdrawCoadmin(ask, open, coadmin, now) {
  const h = String(coadmin || ""), lead = open.public, t = Math.floor(now);
  if (!HANDLE_RE.test(h)) return { ok: false, reason: "malformed" };
  return call(ask, "coadmin/remove", Object.assign({ coadmin: h, lead, t, sig: signHex(open, Q.coadminRemoveHandleBytes(Object.assign({ coadmin: h, lead, t }, namedLicence(open)))) }, namedLicence(open)));
}

/* ---- THE ACTS ON ONE PERSON, from the Administration tab: each signed by the lead's key with the licence it acts on named. ---- */
/** The licence's people whose name has a word, or whose address, starts with `q` (seat/list with q), for an administrator: {ok, people:
 *  [{person, name, address, team: {team, label} | null, leader, coadmin, owner, you}], more} or a refusal. The code it sends is kept nowhere. */
async function seatFind(ask, open, q, now) {
  const text = String(q == null ? "" : q).replace(/[\x00-\x1f\x7f]/g, " ").trim().slice(0, 254);
  const lead = open.public, t = Math.floor(now);
  const a = await call(ask, "seat/list", Object.assign({ q: text, lead, t, sig: signHex(open, Q.seatListFindBytes(Object.assign({ q: text, lead, t }, namedLicence(open)))) }, namedLicence(open)));
  if (a.ok !== true) return a;
  const people = (Array.isArray(a.seats) ? a.seats : []).filter((x) => x && PERSON_RE.test(String(x.person))).slice(0, 10)
    .map((x) => Object.assign(whoOfRow(x), { team: x.team && TEAM_RE.test(String(x.team.team)) ? { team: x.team.team, label: textOr(x.team.label, 128) } : null,
      leader: x.leader === true, coadmin: x.coadmin === true, owner: x.owner === true, you: x.you === true })); /* plant:seat-find-client */
  return { ok: true, people, more: a.more === true };
}
/** A co-administrator added (coadmin/add): a person seated on the licence by the pseudonym seat/list gave, or an address not yet on it. */
async function addCoadmin(ask, open, who, now) {
  const lead = open.public, t = Math.floor(now), w = who || {};
  if (PERSON_RE.test(String(w.person))) {
    const person = String(w.person);
    return call(ask, "coadmin/add", Object.assign({ person, lead, t, sig: signHex(open, Q.coadminAddBytes(Object.assign({ person, lead, t }, namedLicence(open)))) }, namedLicence(open)));
  }
  const address = addressForm(w.address);
  if (!address) return { ok: false, reason: "malformed" };
  return call(ask, "coadmin/add", Object.assign({ address, lead, t, sig: signHex(open, Q.coadminAddAddressBytes(Object.assign({ address, lead, t }, namedLicence(open)))) }, namedLicence(open)));
}
/** A co-administrator removed (coadmin/remove), by the pseudonym seat/list gave. */
async function removeCoadmin(ask, open, person, now) {
  const p = String(person || ""), lead = open.public, t = Math.floor(now);
  if (!PERSON_RE.test(p)) return { ok: false, reason: "malformed" };
  return call(ask, "coadmin/remove", Object.assign({ person: p, lead, t, sig: signHex(open, Q.coadminRemoveBytes(Object.assign({ person: p, lead, t }, namedLicence(open)))) }, namedLicence(open)));
}
/** The owner's transfer of ownership to a co-administrator (owner/transfer), by the pseudonym seat/list gave; no fresh sign-in. */
async function transferOwner(ask, open, to, now) {
  const p = String(to || ""), lead = open.public, t = Math.floor(now);
  if (!PERSON_RE.test(p)) return { ok: false, reason: "malformed" };
  return call(ask, "owner/transfer", Object.assign({ to: p, lead, t, sig: signHex(open, Q.ownerTransferBytes(Object.assign({ to: p, lead, t }, namedLicence(open)))) }, namedLicence(open)));
}
/** A co-administrator taking the ownership of a licence whose owner was erased (owner/take): {ok} or a refusal, "owned" naming who took it first. */
async function takeOwnership(ask, open, now) {
  const lead = open.public, t = Math.floor(now);
  return call(ask, "owner/take", Object.assign({ lead, t, sig: signHex(open, Q.ownerTakeBytes(Object.assign({ lead, t }, namedLicence(open)))) }, namedLicence(open)));
}
/** The ownership of a licence whose owner does not sign in, asked for by a co-administrator (owner/request); `lang` is the language of the email to the
 *  owner. {ok, request: {asked, ends, mail}}, or a refusal ("present", "asked", "transfer", "unreachable"). */
async function requestOwnership(ask, open, lang, now) {
  const b = { lang: lang === "pl" ? "pl" : "en", lead: open.public, t: Math.floor(now) };
  return call(ask, "owner/request", Object.assign({}, b, { sig: signHex(open, Q.ownerRequestBytes(Object.assign({}, b, namedLicence(open)))) }, namedLicence(open))); /* plant:owner-request-body */
}
/** A person removed from the licence (person/remove), by the pseudonym seat/list gave. */
async function removePerson(ask, open, person, now) {
  const p = String(person || ""), lead = open.public, t = Math.floor(now);
  if (!PERSON_RE.test(p)) return { ok: false, reason: "malformed" };
  return call(ask, "person/remove", Object.assign({ person: p, lead, t, sig: signHex(open, Q.personRemoveBytes(Object.assign({ person: p, lead, t }, namedLicence(open)))) }, namedLicence(open)));
}
/** One person signed out everywhere on the licence (person/signout), by the pseudonym seat/list gave. */
async function signOutPerson(ask, open, person, now) {
  const p = String(person || ""), lead = open.public, t = Math.floor(now), persons = [p];
  if (!PERSON_RE.test(p)) return { ok: false, reason: "malformed" };
  return call(ask, "person/signout", Object.assign({ persons, lead, t, sig: signHex(open, Q.personSignoutBytes(Object.assign({ persons, lead, t }, namedLicence(open)))) }, namedLicence(open))); /* plant:signout-client-named */
}
/* SIGN OUT EVERYWHERE ON A LICENCE OF THE DIRECTORY'S SEATS (person/signout's directory arm): its directory administrator's ID token and the
   service's access token, signed by the Studio key with the licence named. The kept refresh token is refreshed with no browser; where none
   is kept, the shell asks a browser sign-in (signOutDirectoryFlow). Each refusal keeps its own reason, never a bare failure. */
const DIRECTORY_SAID = Object.freeze({ "no-role": "signout-no-role", token: "signout-token", "access-token": "signout-token", "no-licence": "signout-no-licence" });
/** One person signed out by the administrator's tokens `fresh` {provider, idToken, accessToken, seed?}: {ok} or a refusal. */
async function signOutPersonByToken(ask, open, person, now, fresh) {
  const p = String(person || ""), lead = open.public, t = Math.floor(now), persons = [p], f = fresh || {};
  if (!PERSON_RE.test(p) || !f.idToken || !f.accessToken) return { ok: false, reason: "malformed" };
  const provider = String(f.provider), idToken = String(f.idToken), accessToken = String(f.accessToken), seed = f.seed ? String(f.seed) : undefined;
  const bytes = Q.personSignoutAdminBytes(Object.assign({ persons, lead, t, provider, tokenHash: await Q.tokenHash(idToken), accessHash: await Q.tokenHash(accessToken), seed },
    namedLicence(open))); /* plant:signout-token-named */
  const a = await call(ask, "person/signout", Object.assign({ persons, lead, t, provider, idToken, accessToken }, seed ? { seed } : {}, { sig: signHex(open, bytes) }, namedLicence(open)));
  return a.ok === true ? a : Object.assign({}, a, { reason: DIRECTORY_SAID[a.reason] || a.reason }); /* plant:signout-token-said */
}
/** By the sealed refresh token: {answer, refreshSealed, dead?, browser?}, the seal a rotation brought or the one given. None kept answers
 *  "signin-ask" and asks nothing; a provider not reached or busy is the directory not reached, the seal kept. A seal that does not open, a
 *  token the provider refuses for good (invalid_grant naming no consent or interaction), or one whose ID token the pin or the claims
 *  refuse, is `dead`: no seal is handed back, and the caller drops it and goes the browser's way. Any other refusal of the scope (consent
 *  or an interaction it asks) is `browser`: the seal kept for the ordinary renewal, and this one act goes the browser's way. */
async function signOutDirectory(io, provider, open, sealed, person, clock, send) {
  if (!sealed || !provider) return { answer: { ok: false, reason: "signin-ask" }, refreshSealed: sealed || "" }; /* plant:signout-kept-only */
  let token = "";
  try { token = String(io.unseal(sealed)); } catch { token = ""; }
  const dead = { answer: { ok: false, reason: "signout-token" }, refreshSealed: "", dead: true };
  if (!token) return dead; /* plant:signout-unseal-dead */
  const hide = [token, provider.clientSecret];
  const got = await refreshed(io, provider, token, clock, hide, serviceScopeOf(provider));
  if (!got.ok || !got.accessToken) {
    /* This computer's clock out ("stale") leaves the token as good as it was, as a renewal keeps it; only a refusal of the token is dead. */
    if (got.reason === "unreached" || got.reason === "stale") return { answer: { ok: false, reason: got.reason === "stale" ? "stale" : "signout-unreached" }, refreshSealed: sealed }; /* plant:signout-refresh-said */
    /* A token the pin or the claims refuse is refused for good, as a renewal forgets it (renewSignIn). */
    if (got.reason === "signin-tenant" || got.reason === "signin-token") return dead; /* plant:signout-refresh-forgot */
    const asks = CONSENT_CODES.test(got.providerCodes || "") || INTERACTION_CODES.test(got.providerCodes || ""); /* plant:signout-refresh-asks */
    if (got.ok !== true && got.providerError === "invalid_grant" && !asks) return dead; /* plant:signout-refresh-dead */
    return { answer: { ok: false, reason: "signout-token" }, refreshSealed: sealed, browser: true }; /* plant:signout-refresh-browser */
  }
  const fresh = { provider: provider.id, idToken: got.idToken, accessToken: got.accessToken };
  const answer = await (send ? send(io.ask, clock(), fresh) : signOutPersonByToken(io.ask, open, person, clock(), fresh));
  trace(io, provider.id, "service", answer.ok === true ? "ok" : answer.reason, traceAnswer(answer), hide.concat([got.idToken, got.accessToken]));
  return { answer, refreshSealed: got.refreshToken ? io.seal(got.refreshToken) || sealed : sealed };
}
/** The browser's way, where no refresh token is kept: one sign-in asking the service's scope, its token and seed posted to the route and
 *  nothing of it kept, as keyEndFlow. {answer}. With `send` (ask, now, fresh), the tokens go to it in place of one person's sign-out. */
const signOutDirectoryFlow = (io, provider, open, person, clock, send) => signInFlow(io, provider, open, clock, undefined, true,
  (ask, o, id, idToken, now, seed, accessToken) => (send ? send(ask, now, { provider: id, idToken, accessToken, seed })
    : signOutPersonByToken(ask, o, person, now, { provider: id, idToken, accessToken, seed })));

/* SEVERAL PEOPLE AT ONCE (seat/free and person/remove with `persons`, person/signout with `each`): one part of an act of the Administration
   tab, each person answered on their own. An answer that does not name exactly the persons sent, in the order sent, is "untrusted". */
const PEOPLE_ACTS = Object.freeze({ release: ["seat/free", "seatFreeManyBytes", 50], remove: ["person/remove", "personRemoveManyBytes", 25],
  signout: ["person/signout", "personSignoutEachBytes", 50] });
const PEOPLE_DID = new Set(["done", "already", "kept"]), PEOPLE_WHY = new Set(["owner", "you", "coadmin", "gone"]);
/** {ok, people: [{person, did, why?}], seats: {held, of} or null, led} or a refusal. `fresh` {provider, idToken, accessToken, seed?} signs
 *  out by the directory administrator's tokens (signout alone), its refusals said as signOutPersonByToken's. */
async function peopleAct(ask, open, act, persons, now, fresh) {
  const a = PEOPLE_ACTS[act], list = Array.isArray(persons) ? persons.map(String) : [];
  if (!a || !list.length || list.length > a[2] || !list.every((p) => PERSON_RE.test(p)) || new Set(list).size !== list.length
    || (fresh && (act !== "signout" || !fresh.idToken || !fresh.accessToken))) return { ok: false, reason: "malformed" };
  const lead = open.public, t = Math.floor(now), each = act === "signout" ? { each: true } : {};
  let body;
  if (fresh) {
    const provider = String(fresh.provider), idToken = String(fresh.idToken), accessToken = String(fresh.accessToken), seed = fresh.seed ? String(fresh.seed) : undefined;
    const bytes = Q.personSignoutAdminEachBytes(Object.assign({ persons: list, lead, t, provider, tokenHash: await Q.tokenHash(idToken),
      accessHash: await Q.tokenHash(accessToken), seed }, namedLicence(open)));
    body = Object.assign({ persons: list, lead, t, provider, idToken, accessToken }, seed ? { seed } : {}, each, { sig: signHex(open, bytes) }, namedLicence(open));
  } else body = Object.assign({ persons: list, lead, t }, each, { sig: signHex(open, Q[a[1]](Object.assign({ persons: list, lead, t }, namedLicence(open)))) }, namedLicence(open));
  const r = await call(ask, a[0], body);
  if (r.ok !== true) return fresh ? Object.assign({}, r, { reason: DIRECTORY_SAID[r.reason] || r.reason }) : r;
  const people = Array.isArray(r.people) ? r.people : [];
  if (people.length !== list.length || !people.every((x, i) => x && x.person === list[i] && PEOPLE_DID.has(x.did) && (x.did !== "kept" || PEOPLE_WHY.has(x.why))))
    return { ok: false, reason: "untrusted" };
  const seats = r.seats && Number.isSafeInteger(r.seats.held) && Number.isSafeInteger(r.seats.of) ? { held: r.seats.held, of: r.seats.of } : null;
  return { ok: true, people: people.map((x) => Object.assign({ person: x.person, did: x.did }, x.did === "kept" ? { why: x.why } : {})), seats, led: r.led === true };
}

/** The owner's Change team leader (team/leader), signed by the lead's key: every member of team `team` to the team leader of pseudonym `to`,
 *  waiting until that leader's Studio takes the team over; with `to` the team's former leader while such an order waits, the order is put
 *  back. {ok, order, moved, desks}, `order` null where it was put back, or a refusal. Something that is no team id or no pseudonym sends nothing. */
async function teamLeader(ask, open, team, to, now) {
  /* `to` is a team leader's pseudonym, or "-": a waiting change put back where the team had no team leader to put it back to. */
  if (!TEAM_RE.test(String(team)) || !(PERSON_RE.test(String(to)) || to === "-")) return { ok: false, reason: "no-team" }; /* plant:team-leader-client-none */
  const lead = open.public, t = Math.floor(now);
  return call(ask, "team/leader", Object.assign({ team: String(team), to: String(to), lead, t, sig: signHex(open, Q.teamLeaderBytes(Object.assign({ team: String(team), to: String(to), lead, t }, namedLicence(open)))) }, namedLicence(open))); /* plant:team-leader-client */
}

/* ---- TEAM LEADERS NAMED FROM THE ADMINISTRATION TAB -----------------------------------------------------------------------------
 * Change team leader with `make` (one who is not a team leader yet is made one by the same order), the directory administrator's Change team
 * leader by their tokens, and a lapsed change dismissed (team/dismiss) either way. Something that is no team id or no pseudonym sends nothing. */
async function teamLeaderMaking(ask, open, team, to, now) {
  if (!TEAM_RE.test(String(team)) || !PERSON_RE.test(String(to))) return { ok: false, reason: "no-team" };
  const lead = open.public, t = Math.floor(now), f = { team: String(team), to: String(to), lead, t };
  return call(ask, "team/leader", Object.assign({}, f, { make: true, sig: signHex(open, Q.teamLeaderMakeBytes(Object.assign({}, f, namedLicence(open)))) }, namedLicence(open)));
}
/** By the directory administrator's tokens `fresh` {provider, idToken, accessToken, seed?}: `to` a pseudonym or "-", as teamLeader's. */
async function teamLeaderByToken(ask, open, team, to, now, fresh) {
  const f = fresh || {};
  if (!TEAM_RE.test(String(team)) || !(PERSON_RE.test(String(to)) || to === "-") || !f.idToken || !f.accessToken) return { ok: false, reason: "no-team" };
  const lead = open.public, t = Math.floor(now), provider = String(f.provider), idToken = String(f.idToken), accessToken = String(f.accessToken), seed = f.seed ? String(f.seed) : undefined;
  const bytes = Q.teamLeaderAdminBytes({ team: String(team), to: String(to), lead, t, provider, tokenHash: await Q.tokenHash(idToken), accessHash: await Q.tokenHash(accessToken), seed });
  const a = await call(ask, "team/leader", Object.assign({ team: String(team), to: String(to), lead, t, provider, idToken, accessToken }, seed ? { seed } : {}, { sig: signHex(open, bytes) }));
  return a.ok === true ? a : Object.assign({}, a, { reason: DIRECTORY_SAID[a.reason] || a.reason });
}
/** A lapsed change of team leader dismissed: {ok} or a refusal; with `fresh`, by the directory administrator's tokens. */
async function dismissTeamLapse(ask, open, team, now, fresh) {
  if (!TEAM_RE.test(String(team))) return { ok: false, reason: "no-team" };
  const lead = open.public, t = Math.floor(now);
  if (!fresh) return call(ask, "team/dismiss", Object.assign({ team: String(team), lead, t, sig: signHex(open, Q.teamDismissBytes(Object.assign({ team: String(team), lead, t }, namedLicence(open)))) }, namedLicence(open)));
  if (!fresh.idToken || !fresh.accessToken) return { ok: false, reason: "no-team" };
  const provider = String(fresh.provider), idToken = String(fresh.idToken), accessToken = String(fresh.accessToken), seed = fresh.seed ? String(fresh.seed) : undefined;
  const bytes = Q.teamDismissAdminBytes(Object.assign({ team: String(team), lead, t, provider, tokenHash: await Q.tokenHash(idToken), accessHash: await Q.tokenHash(accessToken), seed }, namedLicence(open)));
  const a = await call(ask, "team/dismiss", Object.assign({ team: String(team), lead, t, provider, idToken, accessToken }, seed ? { seed } : {}, { sig: signHex(open, bytes) }, namedLicence(open)));
  return a.ok === true ? a : Object.assign({}, a, { reason: DIRECTORY_SAID[a.reason] || a.reason });
}

/* PEOPLE ADDED TO A LEADER'S TEAM, MOVED BETWEEN TWO OR TAKEN OFF ONE BY AN ADMINISTRATOR, AND SUCH AN ORDER WITHDRAWN (team/people): `act` "add",
 * "move" (from `team` to `into`), "off" or "withdraw", `persons` 1 to 50 pseudonyms, null for every order that waits on the team. Answered
 * {ok, people: [{person, did, why?}], more?} or a refusal; an answer that does not name exactly the persons sent, in order, is "untrusted". With
 * `fresh` {provider, idToken, accessToken, seed?}, by the directory administrator's tokens. */
const TEAM_PEOPLE_ACTS = new Set(["add", "move", "off", "withdraw"]);
const TEAM_PEOPLE_WHY = new Set(["gone", "owner", "leads", "on-team", "off-team", "done", "since", "moving", "ended"]);
async function teamPeople(ask, open, act, team, into, persons, now, fresh) {
  const list = persons === null || persons === undefined ? null : Array.isArray(persons) ? persons.map(String) : [];
  if (!TEAM_PEOPLE_ACTS.has(act) || !TEAM_RE.test(String(team)) || (act === "move" ? !TEAM_RE.test(String(into)) || into === team : !!into) || (list === null ? act !== "withdraw"
    : !list.length || list.length > 50 || !list.every((p) => PERSON_RE.test(p)) || new Set(list).size !== list.length) || (fresh && (!fresh.idToken || !fresh.accessToken))) return { ok: false, reason: "malformed" };
  const lead = open.public, t = Math.floor(now), f = Object.assign({ act, team: String(team) }, act === "move" ? { into: String(into) } : {}, list ? { persons: list } : {}, { lead, t });
  let body;
  if (fresh) {
    const provider = String(fresh.provider), idToken = String(fresh.idToken), accessToken = String(fresh.accessToken), seed = fresh.seed ? String(fresh.seed) : undefined;
    const bytes = Q.teamPeopleAdminBytes(Object.assign({}, f, { provider, tokenHash: await Q.tokenHash(idToken), accessHash: await Q.tokenHash(accessToken), seed }, namedLicence(open)));
    body = Object.assign({}, f, { provider, idToken, accessToken }, seed ? { seed } : {}, { sig: signHex(open, bytes) }, namedLicence(open));
  } else body = Object.assign({}, f, { sig: signHex(open, Q.teamPeopleBytes(Object.assign({}, f, namedLicence(open)))) }, namedLicence(open));
  const r = await call(ask, "team/people", body);
  if (r.ok !== true) return fresh ? Object.assign({}, r, { reason: DIRECTORY_SAID[r.reason] || r.reason }) : r;
  const people = Array.isArray(r.people) ? r.people : [];
  if (!people.every((x) => x && PERSON_RE.test(String(x.person)) && PEOPLE_DID.has(x.did)) || (list && (people.length !== list.length || people.some((x, i) => x.person !== list[i])))) return { ok: false, reason: "untrusted" };
  return Object.assign({ ok: true, people: people.map((x) => Object.assign({ person: x.person, did: x.did }, TEAM_PEOPLE_WHY.has(x.why) ? { why: x.why } : {})) }, r.more === true ? { more: true } : {});
}
/** A team leader's Studio saying which people orders of its list it did (people/done): `orders` [{order, did: "done" or "not", why?}], 1 to 50,
 *  `why` "no-seat" or another short word. {ok, orders: [{order, did: "done", "waits" or "gone"}]} or a refusal. */
async function peopleDone(ask, open, orders, now) {
  const list = (Array.isArray(orders) ? orders : []).map((o) => Object.assign({ order: String(o && o.order), did: o && o.did }, o && o.did === "not" ? { why: String(o.why) } : {}));
  if (!list.length || list.length > 50 || !list.every((o) => HANDLE_RE.test(o.order) && (o.did === "done" || (o.did === "not" && /^[a-z][a-z-]{1,30}$/.test(o.why))))) return { ok: false, reason: "malformed" };
  const lead = open.public, t = Math.floor(now), f = { orders: list, lead, t };
  const r = await call(ask, "people/done", Object.assign({}, f, { sig: signHex(open, Q.peopleDoneBytes(Object.assign({}, f, namedLicence(open)))) }, namedLicence(open)));
  if (r.ok !== true) return r;
  const said = Array.isArray(r.orders) ? r.orders : [];
  if (said.length !== list.length || said.some((x, i) => !x || x.order !== list[i].order || !["done", "waits", "gone"].includes(x.did))) return { ok: false, reason: "untrusted" };
  return { ok: true, orders: said.map((x) => ({ order: x.order, did: x.did })) };
}

/* ---- THE ORGANISATION, READ FOR THE ADMINISTRATION TAB (org/teams, org/people) ------------------------------------------------
 * Each read walked page by page until the service gives no `next`: every row kept, or the first refusal, never a list shown short. A read
 * still giving `next` after ORG_PAGES pages is refused. The service orders each by a key that never changes, so nothing is read again. */
const ORG_PAGES = 100, ORG_SEATS = new Set(["held", "lapsed", "released", "none"]), ORG_AS = new Set(["owner", "coadmin", "directory"]);
/** One page of org/teams or org/people, signed by the lead's key with the licence named: the service's answer, or a refusal. */
async function orgPage(ask, open, route, page, now) {
  const lead = open.public, t = Math.floor(now), bytes = route === "org/teams" ? Q.orgTeamsBytes : Q.orgPeopleBytes;
  return call(ask, route, Object.assign({ lead, page, t, sig: signHex(open, bytes(Object.assign({ lead, page, t }, namedLicence(open)))) }, namedLicence(open)), LIST_ANSWER_MAX);
}
async function orgPages(ask, open, route, now) {
  const began = Date.now();
  let calls = 0, page = "";
  const pages = [];
  for (let n = 0; n < ORG_PAGES; n++) {
    /* Each call's t a step later than the last, so no two pages are the same signed bytes. */
    const a = await orgPage(ask, open, route, page, now + (Date.now() - began) + calls++);
    if (a.ok !== true) return a;
    pages.push(a);
    if (a.next === undefined) return { ok: true, pages };
    if (!CURSOR_RE.test(String(a.next))) return { ok: false, reason: "untrusted" };
    page = a.next;
  }
  return { ok: false, reason: "untrusted" };
}
const orgDay = (v) => (typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : null);
const orgPerson = (v) => (PERSON_RE.test(String(v)) ? String(v) : null);
const orgTime = (v) => (Number.isSafeInteger(v) && v > 0 ? v : null);
/** The organisation's teams and its frame (org/teams): {ok, org: {as, you, owner, counts, window, leaders, orgDesks, coadmins, lapsed,
 *  transfer, notes, noOwner, away, request, teams: [{team, name, lead, since, size, waiting?, lapsed?, orders?: {n, at, lapsed?}}]}} or a refusal. What is not of its shape is dropped
 *  or none; a waiting change is kept only whole. */
async function orgTeams(ask, open, now) {
  const r = await orgPages(ask, open, "org/teams", now);
  if (r.ok !== true) return r;
  const a = r.pages[0];
  if (!ORG_AS.has(a.as)) return { ok: false, reason: "untrusted" };
  const seen = new Set(), teams = [];
  for (const x of r.pages.flatMap((p) => (Array.isArray(p.teams) ? p.teams : []))) {
    if (!x || !TEAM_RE.test(String(x.team)) || seen.has(x.team)) continue;
    seen.add(x.team);
    const w = x.waiting, l = x.lapsed;
    teams.push(Object.assign({ team: x.team, name: textOr(x.name, 128), lead: orgPerson(x.lead), since: orgTime(x.since), size: count(x.size) },
      w && HANDLE_RE.test(String(w.order)) && PERSON_RE.test(String(w.to)) ? { waiting: { order: w.order, to: w.to, name: textOr(w.name, 128), at: count(w.at) } } : {},
      !w && l && typeof l === "object" ? { lapsed: { to: orgPerson(l.to), name: textOr(l.name, 128), at: count(l.at) } } : {},
      x.orders && count(x.orders.n) > 0 ? { orders: Object.assign({ n: x.orders.n, at: count(x.orders.at) }, orgTime(x.orders.lapsed) ? { lapsed: x.orders.lapsed } : {}) } : {}));
  }
  const admins = adminsOf(a, orgDay);
  const counts = a.counts && Number.isSafeInteger(a.counts.held) && Number.isSafeInteger(a.counts.of) ? { held: a.counts.held, of: a.counts.of } : null;
  return { ok: true, org: { as: a.as, you: orgPerson(a.you), owner: orgPerson(a.owner), counts, window: Number.isSafeInteger(a.window) && a.window > 0 ? a.window : null,
    leaders: (Array.isArray(a.leaders) ? a.leaders : []).filter((p) => PERSON_RE.test(String(p))), orgDesks: a.orgDesks === true,
    coadmins: admins.coadmins || [], lapsed: admins.lapsed || [], transfer: admins.transfer || null, notes: admins.notes || [], noOwner: admins.noOwner === true, away: admins.away || null, request: admins.request || null, teams,
    inviteDomains: Array.isArray(a.inviteDomains) ? a.inviteDomains.filter((d) => typeof d === "string" && d.length <= 253).slice(0, 50) : null } };
}
/** A person's orders that wait, as org/people gives them: the team, "joining" or "leaving", since when, when it lapsed, a move's other team, the
 *  reason its leader's Studio gave, and `fixed` where it cannot be withdrawn. */
const orgOrders = (list) => (Array.isArray(list) ? list : []).filter((o) => o && TEAM_RE.test(String(o.team)) && (o.kind === "joining" || o.kind === "leaving"))
  .map((o) => Object.assign({ team: o.team, kind: o.kind, at: count(o.at) }, orgTime(o.lapsed) ? { lapsed: o.lapsed } : {}, TEAM_RE.test(String(o.other)) ? { other: o.other } : {},
    typeof o.why === "string" && /^[a-z-]{2,31}$/.test(o.why) ? { why: o.why } : {}, o.fixed === true ? { fixed: true } : {}));
/** The organisation's people (org/people): {ok, people: [{person, name, address, seat, proved, teams, orders?}]} or a refusal; each person once. */
async function orgPeople(ask, open, now) {
  const r = await orgPages(ask, open, "org/people", now);
  if (r.ok !== true) return r;
  const seen = new Set(), people = [];
  for (const x of r.pages.flatMap((p) => (Array.isArray(p.people) ? p.people : []))) {
    if (!x || !PERSON_RE.test(String(x.person)) || seen.has(x.person) || !ORG_SEATS.has(x.seat)) continue;
    seen.add(x.person);
    const orders = orgOrders(x.orders);
    people.push(Object.assign({ person: x.person, name: textOr(x.name, 128), address: textOr(x.address, 254), seat: x.seat, proved: orgDay(x.proved), ...pictureSaid(x),
      teams: [...new Set((Array.isArray(x.teams) ? x.teams : []).filter((t) => TEAM_RE.test(String(t))))] }, orders.length ? { orders } : {}));
  }
  return { ok: true, people };
}

/* BY ADDRESS, OR FROM THE LICENCE'S PEOPLE, NEVER BY A CODE ON A SCREEN (board 1017; agreed, for a lead
 * named by email address or from the licence's teams, the person's own Accept, and no code on any screen). The routes are the service's
 * (core.mjs lead/invite, lead/pick, lead/withdraw, lead/confirm, invite, invite/withdraw, person/admit by ask, ask/refuse);
 * the address typed goes only in the one request that names or invites it, and the service keeps a keyed hash of it (rule 5). */
const WAITING_MAX = 50, PERSON_RE = /^[0-9a-f]{64}$/, HANDLE_RE = /^[0-9a-f]{32}$/, TEAM_RE = /^t-[0-9a-f]{16}$/;
const ADDRESS_RE = /^[^\s@\x00-\x1f\x7f]{1,64}@[^\s@\x00-\x1f\x7f]+\.[^\s@\x00-\x1f\x7f.]+$/;
/** An address as the service takes it (core.mjs addressOf): trimmed, at most 254 characters, of the address's shape; else "". */
const addressForm = (v) => { const a = String(v == null ? "" : v).trim(); return a.length <= 254 && ADDRESS_RE.test(a) ? a : ""; };
const textOr = (v, max) => (typeof v === "string" ? v.replace(/[\u0000-\u001f\u007f]/g, " ").slice(0, max) : null);
/** What the provider says of a person, as a list hands it: name, provider, account kind, a work account's verified domain where the provider
 *  gives one, and when they pressed. */
const DOMAIN_RE = /^(?=.{1,253}$)[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/;
const count = (v) => (Number.isSafeInteger(v) && v >= 0 ? v : 0);
const candidateOf = (k) => ({ person: k.person, name: textOr(k.name, 128),
  provider: k.provider === "google" ? "google" : k.provider === "microsoft" ? "microsoft" : null,
  account: k.account === "work" ? "work" : k.account === "personal" ? "personal" : null,
  domain: k.account === "work" && typeof k.domain === "string" && DOMAIN_RE.test(k.domain) ? k.domain : null, at: Number.isSafeInteger(k.at) ? k.at : null });
/** A row's person by pseudonym, with the name and address the service keeps of them where it gives them. */
const whoOfRow = (x) => Object.assign({}, PERSON_RE.test(String(x.person)) ? { person: x.person } : {},
  typeof x.name === "string" ? { name: textOr(x.name, 128) } : {}, typeof x.address === "string" ? { address: textOr(x.address, 254) } : {});

/** The owner makes a person seated on its licence a team leader (lead/make), by the pseudonym seat/list gave, signed by the owner's key:
 *  {ok, person, leader: true} or a refusal ("no-seat": not the owner, or nobody seated by that pseudonym; "managed"). */
async function makeLead(ask, open, person, now) {
  const p = String(person || "");
  if (!PERSON_RE.test(p)) return { ok: false, reason: "no-seat" };
  const lead = open.public, t = Math.floor(now);
  return call(ask, "lead/make", Object.assign({ person: p, lead, t, sig: signHex(open, Q.leadMakeBytes(Object.assign({ person: p, lead, t }, namedLicence(open)))) }, namedLicence(open)));
}
/** The owner unmakes a team leader (lead/stop): {ok, person, leader: false} alike whether or not they led; their seat stays. */
async function stopLead(ask, open, person, now) {
  const p = String(person || "");
  if (!PERSON_RE.test(p)) return { ok: false, reason: "no-seat" };
  const lead = open.public, t = Math.floor(now);
  return call(ask, "lead/stop", Object.assign({ person: p, lead, t, sig: signHex(open, Q.leadStopBytes(Object.assign({ person: p, lead, t }, namedLicence(open)))) }, namedLicence(open)));
}
/* Whether an invitation's email went, as the service says it, and when; nothing where it says neither (core.mjs inviteMail). */
const MAIL_SAID = new Set(["sent", "held", "listed", "off", "limit", "failed", "unsure"]);
const mailOf = (x) => (x && MAIL_SAID.has(x.mail) ? { mail: x.mail, mailAt: Number.isSafeInteger(x.mailAt) ? x.mailAt : null } : {});
/** A lead invites an email address to its team (invite), `team` the relay team's id where it is one, and `person`, where the lead picked
 *  someone from the colleague search, that person's pseudonym: {ok, invite, until, person?, name?} or a refusal ("already-invited", with
 *  the name of the lead whose invitation stands where the service keeps one, "no-seat", and for a pick "several" or "gone"); anything but an address sends nothing and is "address". */
async function invitePerson(ask, open, address, team, now, person, list, lang) {
  const a = addressForm(address);
  if (!a) return { ok: false, reason: "address" };
  const tm = TEAM_RE.test(String(team || "")) ? String(team) : undefined;
  const pk = PERSON_RE.test(String(person || "")) ? String(person) : undefined;
  const lead = open.public, t = Math.floor(now);
  /* The language of the email the service sends for this invitation: the inviting Studio's. */
  const lg = lang === "pl" || lang === "en" ? lang : undefined;
  const body = Object.assign({ address: a, lead, t }, tm ? { team: tm } : {}, pk ? { person: pk } : {}, list === true ? { list: true } : {}, lg ? { lang: lg } : {}, namedLicence(open));
  body.sig = signHex(open, Q.inviteBytes(Object.assign({ address: a, team: tm, lead, t, person: pk, list: list === true ? true : undefined, lang: lg }, namedLicence(open))));
  const r = await call(ask, "invite", body);
  if (r.ok !== true) return r;
  if (!HANDLE_RE.test(String(r.invite))) return { ok: false, reason: "untrusted" };
  /* Whom the invitation went to, as the service bound it: from the search only the person picked; typed, the one person behind the address. */
  const bound = pk ? r.person === pk : PERSON_RE.test(String(r.person));
  return Object.assign({ ok: true, invite: r.invite, until: Number.isSafeInteger(r.until) ? r.until : null }, mailOf(r),
    bound ? { person: String(r.person), name: typeof r.name === "string" ? textOr(r.name, 128) : null } : {});
}
/** The owner sets the other domains an invitation may be emailed to (licence/set): {ok, inviteDomains}, or a refusal. */
async function setInviteDomains(ask, open, domains, now) {
  const lead = open.public, t = Math.floor(now), inviteDomains = domains.map((d) => String(d));
  const body = Object.assign({ inviteDomains, lead, t }, namedLicence(open));
  return call(ask, "licence/set", Object.assign(body, { sig: signHex(open, Q.inviteDomainsBytes(body)) }));
}
/** A lead withdraws an invitation by its handle (invite/withdraw): {ok} alike whether or not there was one. */
async function withdrawInvite(ask, open, invite, now) {
  const h = String(invite || "");
  if (!HANDLE_RE.test(h)) return { ok: false, reason: "no-seat" };
  const lead = open.public, t = Math.floor(now);
  return call(ask, "invite/withdraw", Object.assign({ invite: h, lead, t, sig: signHex(open, Q.inviteWithdrawHandleBytes(Object.assign({ invite: h, lead, t }, namedLicence(open)))) }, namedLicence(open)));
}
/** A lead accepts an ask (person/admit by ask), the confirmation of an unvouched invitation's Join among them: {ok, ...} or a refusal. */
async function admitAsk(ask, open, id, team, now) {
  const a = String(id || "");
  if (!HANDLE_RE.test(a)) return { ok: false, reason: "no-seat" };
  const tm = TEAM_RE.test(String(team || "")) ? String(team) : undefined;
  const lead = open.public, t = Math.floor(now);
  const body = Object.assign({ ask: a, lead, t }, tm ? { team: tm } : {}, namedLicence(open));
  body.sig = signHex(open, Q.personAdmitAskBytes(Object.assign({ ask: a, team: tm, lead, t }, namedLicence(open))));
  return call(ask, "person/admit", body);
}
/** A lead declines an ask (ask/refuse): {ok} or a refusal. */
async function refuseAsk(ask, open, id, now) {
  const a = String(id || "");
  if (!HANDLE_RE.test(a)) return { ok: false, reason: "no-seat" };
  const lead = open.public, t = Math.floor(now);
  return call(ask, "ask/refuse", Object.assign({ ask: a, lead, t, sig: signHex(open, Q.askRefuseBytes(Object.assign({ ask: a, lead, t }, namedLicence(open)))) }, namedLicence(open)));
}

/** The owner's switch (licence/set), signed by the owner's key: true, colleagues' desks are seated by the organisation; false, only
 *  people the owner or a named lead admitted. {ok, orgDesks} or a refusal ("no-seat": not the owner). */
async function setOrgDesks(ask, open, on, now) {
  const lead = open.public, t = Math.floor(now), orgDesks = on === true;
  return call(ask, "licence/set", Object.assign({ orgDesks, lead, t, sig: signHex(open, Q.licenceSetBytes(Object.assign({ orgDesks, lead, t }, namedLicence(open)))) }, namedLicence(open)));
}

/* ---- A SEAT FREED (board 980) ----------------------------------------------------------------------------------------------
 * A desk signs its person in to the service itself (service/licence/core.mjs signin/desk), and this Studio only reads the seat
 * certificate the desk writes (src/desk-seat.mjs); the lead's forward of a desk's token is retired. The lead frees a desk's seat at
 * once by the per-licence pseudonym the certificate names. Neither carries a catalog, a team or a name. */

/** A seat freed at once, signed by the lead's key, the person named by their pseudonym on the licence, as a seat certificate and seat/list
 *  name them; a team leader's seat only the licence's owner may free (board 1017: Studio sends no person's code). */
async function freeSeat(ask, open, person, now) {
  const lead = open.public, t = Math.floor(now);
  return call(ask, "seat/free", Object.assign({ person: String(person), lead, t, sig: signHex(open, Q.seatFreeBytes(Object.assign({ person: String(person), lead, t }, namedLicence(open)))) }, namedLicence(open)));
}
/* Free seat's refusals of its own, as the lead reads them: no such seat, and a desk seat this lead may not free (decision 46). An
   asker with no current lead seat is "not-lead", read under its own name. */
const SEAT_REFUSED = Object.freeze({ "no-seat": "seat-none", "lead-seat": "seat-lead", "not-yours": "seat-owner" }); /* plant:s46-free-refused */
const STAY_REFUSED = Object.freeze({ "no-seat": "stay-none", full: "stay-full" });

/** Who stays when seats in force fall below the seated (seat/stay), signed by the owner's key:
 *  `persons` (per-licence 64-hex pseudonyms, oldest choice first; empty clears). */
async function seatStay(ask, open, persons, now) {
  const lead = open.public, t = Math.floor(now);
  const seen = new Set(), list = [];
  for (const raw of (Array.isArray(persons) ? persons : [])) {
    const p = String(raw || "");
    if (!/^[0-9a-f]{64}$/.test(p) || seen.has(p)) return { ok: false, reason: "no-seat" };
    seen.add(p);
    list.push(p);
  }
  return call(ask, "seat/stay", Object.assign({ lead, persons: list, t, sig: signHex(open, Q.seatStayBytes(Object.assign({ persons: list, lead, t }, namedLicence(open))) /* plant:seat-team-client-stay */) }, namedLicence(open)));
}

/* The pages of a paged lead's list read at most (the service's core.mjs LIST_PAGES, held equal in tests/sign-in.mjs), and the bytes one page
   may take: LIST_PAGE (1000) members, each at its longest (a 512-byte name, an address of about 762 bytes, the pseudonym and the team) about
   1.6 MB, with as many invitations beside them. */
const LIST_PAGES = 100, LIST_ANSWER_MAX = 2 * 1024 * 1024;
/* catalog/offers comes whole: every offer of a licence, a second time for those the asker wrote. */
const OFFERS_ANSWER_MAX = 4 * LIST_ANSWER_MAX;

/* ---- THE LEAD'S LIST OF PEOPLE WHO SIGNED IN, AND ADMITTING ONE (board 980; the product designer's handoff, section 6) ------
 * The people of the licence's organisations whose desk signed in within 30 days, by pseudonym and day, never a personal account
 * (decision 20 (c)); a lead admits one from the list by that pseudonym, never by a code (board 1017). Neither request carries
 * a name. */

const validDay = (v) => {
  if (typeof v !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const ms = Date.parse(v + "T00:00:00Z");
  return Number.isFinite(ms) && new Date(ms).toISOString().slice(0, 10) === v;
};
const parseReduction = (r) => {
  if (!r || typeof r !== "object" || Array.isArray(r)) return null;
  if (!validDay(r.at)) return null; /* plant:seat-team-client-reduction */
  if (!Number.isSafeInteger(r.seats) || r.seats < 0) return null;
  if (!Number.isSafeInteger(r.seated) || r.seated < 0) return null;
  return { at: r.at, seats: r.seats, seated: r.seated };
};

/* THE MOVES OF A TEAM'S MEMBERS the list names (src/move.mjs says what each is): a row with no 32-hex id, a kind other than in or out, or
   no team id is left out, and the persons are the pseudonyms alone. */
const parseMoves = (list) => (Array.isArray(list) ? list : []).filter((x) => x && typeof x === "object" && HANDLE_RE.test(String(x.move))
    && (x.kind === "in" || x.kind === "out") && TEAM_RE.test(String(x.team))).slice(0, 100)
  .map((x) => Object.assign({ move: x.move, kind: x.kind, team: x.team, into: TEAM_RE.test(String(x.into)) ? x.into : null, name: textOr(x.name, 128) || "", to: textOr(x.to, 128) || "",
    total: count(x.total), taken: Math.min(count(x.total), count(x.taken)), at: count(x.at),
    persons: (Array.isArray(x.persons) ? x.persons : []).filter((p) => PERSON_RE.test(String(p))).slice(0, 5000) }, x.whole === true || x.whole === false ? { whole: x.whole } : {})); /* plant:mv-client-whole */

/* THE MOVES THAT ENDED WITHOUT EFFECT the list names (src/move.mjs afterList says what each does): an order nobody took, put back by the owner
   ("back") or run out of time ("lapse"), with its team, whether the whole team was ordered, whether its former leader still leads it and that
   leader's name where kept, the team's name and when it ended. A row with no 32-hex id, no team id or another end is left out. */
const parseEnded = (list) => (Array.isArray(list) ? list : []).filter((x) => x && typeof x === "object" && HANDLE_RE.test(String(x.move))
    && TEAM_RE.test(String(x.team)) && (x.how === "back" || x.how === "lapse")).slice(0, 100)
  .map((x) => ({ move: x.move, team: x.team, how: x.how, whole: x.whole === true, leads: x.leads === true, old: x.leads === true ? textOr(x.old, 128) || "" : "",
    name: textOr(x.name, 128) || "", at: count(x.at) })); /* plant:mv-client-ended */

/* AN ADMINISTRATOR'S ORDERS ON THE ASKER'S OWN TEAMS the list names, for this Studio to do and say so (peopleDone): "on" to let in, "off" to take
   off, each with the person and their name, who asked by name, since when, `quiet` where nothing is said of it, and the row of `moves` that
   carries the person's computers. `invited` on an "off" is the person's own Join on another leader's invitation: `to` is the team they joined and
   `by` its leader; `moved` on one says only that the person moved to another team themselves, `left` that they left the team on their desk, and when. A row of another shape is left out. */
const parseOrders = (list) => (Array.isArray(list) ? list : []).filter((x) => x && typeof x === "object" && HANDLE_RE.test(String(x.order))
    && (x.kind === "on" || x.kind === "off") && TEAM_RE.test(String(x.team)) && PERSON_RE.test(String(x.person))).slice(0, 200)
  .map((x) => Object.assign({ order: x.order, kind: x.kind, team: x.team, person: x.person, name: textOr(x.name, 128) || "", by: textOr(x.by, 128) || "", at: count(x.at) },
    x.quiet === true ? { quiet: true } : {}, HANDLE_RE.test(String(x.move)) ? { move: x.move } : {},
    x.invited === true && x.kind === "off" ? { invited: true, to: textOr(x.to, 128) || "" } : x.moved === true && x.kind === "off" ? { moved: true } : x.kind === "off" && count(x.left) ? { left: x.left } : {}));

/** The people of this Studio's licence whose name has a word starting with each word of `q` (person/search), signed by the owner's or a
 *  team leader's key: {ok, people: [{code, name}], more} or a refusal ("no-seat": a member who leads nothing). */
async function searchPeople(ask, open, q, now) {
  const text = String(q == null ? "" : q).replace(/[\x00-\x1f\x7f]/g, " ").slice(0, 254);
  const lead = open.public, t = Math.floor(now);
  const a = await call(ask, "person/search", Object.assign({ q: text, lead, t, sig: signHex(open, Q.personSearchBytes(Object.assign({ q: text, lead, t }, namedLicence(open)))) }, namedLicence(open)));
  if (a.ok !== true) return a;
  const people = (Array.isArray(a.people) ? a.people : []).filter((x) => x && typeof x.code === "string" && /^[0-9A-HJKMNP-TV-Z]{16}$/.test(x.code))
    .slice(0, 10).map((x) => ({ code: x.code, name: textOr(x.name, 128) }));
  return { ok: true, people, more: a.more === true };
}

/** The lead's list, signed by the lead's key: {ok, people: [{person, signedIn, added?, waiting?, stays?}], reduction?, staysKept?, moves?, movesEnded?, orders?, ordersMore?} or a refusal.
 *  A code the service still sends is kept nowhere (board 1017). */
async function listPeople(ask, open, now) {
  const lead = open.public, t = Math.floor(now);
  const read = (page) => call(ask, "person/list", Object.assign({ lead, page, t, sig: signHex(open, Q.personListBytes(Object.assign({ lead, t, page }, namedLicence(open)))) }, namedLicence(open)), LIST_ANSWER_MAX);
  let a = await read("");
  if (a.ok !== true) return a;
  /* A PAGE AT A TIME, by the cursor the last gave: every page is read until none is left, so nobody past a page drops out of the list or the
     kept Joins. A refused page refuses the whole read, as the Team screen has no state for a list read in part; a list still giving `next`
     after LIST_PAGES pages is refused too, never shown short. */
  const more = (x, y) => (Array.isArray(x) ? x : []).concat(Array.isArray(y) ? y : []);
  let people0 = more(a.people, []), asks0 = more(a.asks, []), invites0 = more(a.invites, []), next = a.next;
  for (let page = 1; typeof next === "string" && page < LIST_PAGES; page++) { /* plant:list-pages-client */
    const got = await read(next);
    if (got.ok !== true) return got;
    people0 = more(people0, got.people); asks0 = more(asks0, got.asks); invites0 = more(invites0, got.invites); next = got.next;
  }
  if (typeof next === "string") return { ok: false, reason: "untrusted" }; /* plant:list-pages-bound */
  /* Pages come in an order of their own, so each list is one row a person, a naming or an invitation, newest first below. */
  const once = (list, key) => [...new Map(list.filter((x) => x && typeof x === "object").map((x) => [x[key], x])).values()];
  const valid = once(people0, "person").filter((x) => typeof x.person === "string" && /^[0-9a-f]{64}$/.test(x.person)
    && typeof x.signedIn === "string" && /^\d{4}-\d{2}-\d{2}$/.test(x.signedIn));
  const keptSet = new Set(
    (Array.isArray(a.staysKept) ? a.staysKept : []).filter((p) => typeof p === "string" && /^[0-9a-f]{64}$/.test(p))
  );
  const people = valid.map((x) => Object.assign({ person: x.person, signedIn: x.signedIn }, x.added === false ? { added: false } : {},
      typeof x.name === "string" ? { name: textOr(x.name, 128) } : {}, typeof x.address === "string" ? { address: textOr(x.address, 254) } : {},
      x.waiting === true ? { waiting: true } : {} /* plant:seat-wait-client */,
      typeof x.stays === "boolean" ? { stays: x.stays } : {} /* plant:seat-team-client-stays */,
      /* Board 1017's B: the asker's own team the person is on, and beside it whether their seat is held now and when they were last put on it, by the
         service's clock (core.mjs person/list). */
      TEAM_RE.test(String(x.team)) ? { team: x.team, seated: x.seated === true } : {} /* plant:jd-client-team */,
      TEAM_RE.test(String(x.team)) && Number.isSafeInteger(x.placed) && x.placed > 0 ? { placed: x.placed } : {}, pictureSaid(x)));
  /* Newest first whatever order came: the newest's Admit is the solid one. */
  people.sort((x, y) => (x.signedIn < y.signedIn ? 1 : x.signedIn > y.signedIn ? -1 : 0));
  const reduction = parseReduction(a.reduction);
  const shown = new Set(people.map((p) => p.person));
  const staysKept = reduction ? [...keptSet].filter((p) => !shown.has(p)) : []; /* plant:seat-team-client-kept */
  /* The open asks (board 1017's member invitation: an unvouched Join waits, source "unconfirmed", for the lead's confirmation; `again` someone who left that team asks to join it again), each with what
     the provider says of its person, and the invitations by handle. */
  const newest = (x, y) => (y.until || 0) - (x.until || 0);
  const asks = once(asks0, "ask").filter((x) => HANDLE_RE.test(String(x.ask)) && PERSON_RE.test(String(x.person)))
    .map((x) => Object.assign(candidateOf(x), { ask: x.ask, address: textOr(x.address, 254), vouched: x.vouched === true,
      source: typeof x.source === "string" ? x.source.slice(0, 20) : null,
      team: TEAM_RE.test(String(x.team)) ? x.team : null, until: Number.isSafeInteger(x.until) ? x.until : null }, pictureSaid(x),
      x.source === "unconfirmed" ? { claimants: count(x.claimants) } : {}, x.again === true ? { again: true } : {})).sort(newest);
  /* Every invitation the pages gave, with no cap of its own. */
  const invites = once(invites0, "invite").filter((x) => HANDLE_RE.test(String(x.invite)))
    .map((x) => Object.assign({ invite: x.invite, team: TEAM_RE.test(String(x.team)) ? x.team : null, until: Number.isSafeInteger(x.until) ? x.until : null, claimed: count(x.claimed) },
      mailOf(x), x.elsewhere === true ? { elsewhere: true } : {}, x.declined === true ? { declined: true } : {})).sort(newest);
  const moves = parseMoves(a.moves); /* plant:mv-client-moves */
  const movesEnded = parseEnded(a.movesEnded), orders = parseOrders(a.orders);
  /* Who left the asker's teams for a licence of their own (core.mjs person/list's `left`): the person, the team or null, and when; and, for the
     owner, who of the trial's people this licence had no seat for ("no-seat"), each with the name the service keeps. */
  const left = (Array.isArray(a.left) ? a.left : []).filter((x) => x && PERSON_RE.test(String(x.person)) && (x.team === null || TEAM_RE.test(String(x.team)))
    && (x.why === "own-licence" || x.why === "no-seat") && Number.isSafeInteger(x.at) && x.at > 0).slice(0, 200)
    .map((x) => Object.assign({ person: x.person, team: x.team, at: x.at }, x.why === "no-seat" ? { why: "no-seat", name: textOr(x.name, 200) } : {}));
  return Object.assign({ ok: true, people, asks, invites }, a.mailing === true ? { mailing: true } : {}, typeof a.mailFrom === "string" && a.mailFrom.length <= 254 ? { mailFrom: a.mailFrom } : {}, reduction ? { reduction } : {}, staysKept.length ? { staysKept } : {}, moves.length ? { moves } : {},
    orders.length ? { orders } : {}, orders.length && a.ordersMore === true ? { ordersMore: true } : {},
    movesEnded.length ? { movesEnded } : {}, left.length ? { left } : {}); /* plant:left-client-list */
}

/** A team leader's Studio naming its own team `team` to the licence service as the one a move order `order` (32 hex, `move` of a row of the
 *  lead's list) brings its members to, signed by the lead's key: {ok: true}, or a refusal; "named" carries `team`, the team the service already
 *  holds for the order, which a second computer of the leader adopts. Something that is no order or no team id sends nothing.
 *  The bytes are restated here until the service's requests.mjs, which holds them, is in this tree (tests hold the two equal). */
const moveTeamLine = ({ order, team, lead, t }) => ["etiuda-licence-move-team", order, team, lead, t].join(String.fromCharCode(10));
async function moveTeam(ask, open, order, team, now) {
  if (!HANDLE_RE.test(String(order)) || !TEAM_RE.test(String(team))) return { ok: false, reason: "no-seat" };
  const lead = open.public, t = Math.floor(now);
  return call(ask, "move/team", { order: String(order), team: String(team), lead, t, sig: signHex(open, Buffer.from(moveTeamLine({ order: String(order), team: String(team), lead, t }), "utf8")) }); /* plant:mv-client-move-team */
}

/** A team leader's Studio saying to the licence service that it took in the catalog a desk handed up for move order `order` (32 hex), so no
 *  further desk is asked for it, signed by the lead's key: {ok: true}, or a refusal. Something that is no order id sends nothing. The bytes
 *  are restated here as moveTeamLine's are (tests hold the two equal). */
const moveTakenLine = ({ order, lead, t }) => ["etiuda-licence-move-taken", order, lead, t].join(String.fromCharCode(10));
async function moveTaken(ask, open, order, now) {
  if (!HANDLE_RE.test(String(order))) return { ok: false, reason: "no-seat" };
  const lead = open.public, t = Math.floor(now);
  return call(ask, "move/taken", { order: String(order), lead, t, sig: signHex(open, Buffer.from(moveTakenLine({ order: String(order), lead, t }), "utf8")) }); /* plant:mv-client-move-taken */
}

/** A team of this Studio's own person ended at the licence service (core.mjs team/end), signed by the lead's key: {ok: true}, the same where it
 *  had ended, or a refusal: "led" with `key`, the handle keysList gives another computer of theirs that leads it, and `seen`; "moving" where an
 *  order waits on it; "no-team". Something that is no team id sends nothing. */
async function endTeam(ask, open, team, now) {
  if (!TEAM_RE.test(String(team))) return { ok: false, reason: "no-team" };
  const lead = open.public, t = Math.floor(now);
  return call(ask, "team/end", { team: String(team), lead, t, sig: signHex(open, Q.teamEndBytes({ team: String(team), lead, t })) });
}

/** The teams recorded at the licence service under this Studio's own person (core.mjs team/mine), signed by the lead's key: {ok: true, teams, ended}, `ended`
 *  the ids of those that have ended, `teams` those that stand, each
 *  {team, since, on, size, moving, door}, `door` {state: "here" | "elsewhere" | "none"} with `key` and `seen` where another computer of theirs
 *  leads it; or a refusal. A row this build does not know the shape of is left out. */
async function myTeams(ask, open, now) {
  const lead = open.public, t = Math.floor(now);
  const a = await call(ask, "team/mine", { lead, t, sig: signHex(open, Q.teamMineBytes({ lead, t })) });
  if (a.ok !== true) return a;
  const teams = (Array.isArray(a.teams) ? a.teams : []).filter((x) => x && TEAM_RE.test(String(x.team)) && ["here", "elsewhere", "none"].includes(x.on) && x.door
    && (x.door.state === "here" || x.door.state === "none" || (x.door.state === "elsewhere" && HANDLE_RE.test(String(x.door.key)))))
    .map((x) => ({ team: x.team, since: Number.isSafeInteger(x.since) ? x.since : null, on: x.on, size: count(x.size), moving: x.moving === true,
      door: x.door.state === "elsewhere" ? { state: "elsewhere", key: x.door.key, seen: Number.isSafeInteger(x.door.seen) ? x.door.seen : null } : { state: x.door.state } }));
  return { ok: true, teams, ended: (Array.isArray(a.ended) ? a.ended : []).filter((x) => TEAM_RE.test(String(x))) };
}

/** THE CATALOGS OFFERED TO TEAMS LED BY SOMEBODY ELSE (core.mjs catalog/offers), signed by the lead's key: {ok: true, made, got, teams, all}. `made` are the
 *  offers of this key's catalogs, `got` those to a team this person leads, each with its author's key and box, `teams` the licence's teams of other
 *  leaders, and `all`, for an administrator alone, every offer on the licence they named; or a refusal. One row: {offer, catalog, name, team, label, leader,
 *  author, via, at, accepted, ended, by}, a time 0 where it has none. A row of another shape is left out. */
const OFFER_ID_RE = /^[0-9a-f]{32}$/, OFFER_CATALOG_RE = /^[a-z0-9][a-z0-9-]{2,63}$/, OFFER_KEY_RE = /^[0-9a-f]{64}$/;
async function catalogOffers(ask, open, now) {
  const lead = open.public, t = Math.floor(now), body = Object.assign({ lead, t }, namedLicence(open));
  const a = await call(ask, "catalog/offers", Object.assign(body, { sig: signHex(open, Q.catalogOffersBytes(body)) }), OFFERS_ANSWER_MAX);
  if (a.ok !== true) return a;
  const list = (v) => (Array.isArray(v) ? v : []).filter((x) => x && typeof x === "object");
  const row = (x) => ({ offer: x.offer, catalog: x.catalog, name: textOr(x.name, 128), team: x.team, label: textOr(x.label, 128), leader: textOr(x.leader, 128), author: textOr(x.author, 128),
    via: x.via === "admin" ? "admin" : "author", at: count(x.at), accepted: count(x.accepted), ended: count(x.ended), by: typeof x.by === "string" ? x.by : "" });
  const rows = (v, more) => list(v).filter((x) => OFFER_ID_RE.test(String(x.offer)) && OFFER_CATALOG_RE.test(String(x.catalog)) && TEAM_RE.test(String(x.team))).map((x) => Object.assign(row(x), more ? more(x) : {}));
  return { ok: true,
    made: rows(a.made, (x) => Object.assign(x.via === "admin" ? { again: textOr(x.again, 128) } : {}, OFFER_ID_RE.test(String(x.rt)) && typeof x.url === "string" ? { rt: x.rt, url: x.url, leads: (Array.isArray(x.leads) ? x.leads : []).filter((k) => OFFER_KEY_RE.test(String(k))) } : {})),
    got: rows(list(a.got).filter((x) => OFFER_KEY_RE.test(String(x.key)) && OFFER_KEY_RE.test(String(x.box))), (x) => ({ key: x.key, box: x.box })), /* plant:au-client-got */
    teams: list(a.teams).filter((x) => TEAM_RE.test(String(x.team))).map((x) => ({ team: x.team, label: textOr(x.label, 128), leader: textOr(x.leader, 128) })),
    waiting: list(a.waiting).filter((x) => HANDLE_RE.test(String(x.licence)) && PERSON_RE.test(String(x.from)) && Number.isSafeInteger(x.until)).slice(0, WAITING_MAX)
      .map((x) => Object.assign({ licence: x.licence, from: x.from, name: textOr(x.name, 128), team: TEAM_RE.test(String(x.team)) ? x.team : null, label: textOr(x.label, 128), until: x.until }, x.owner === true ? { owner: true } : {})),
    ...(Array.isArray(a.all) ? { all: rows(a.all) } : {}) };
}
/** One of `waiting`, an invitation this Studio's person cannot take while they lead a team, turned down (invite/decline). {ok: true}, or a refusal: "invite" where it
 *  no longer stands. */
async function inviteDecline(ask, open, w, now) {
  const body = { licence: String(w.licence), from: String(w.from), team: w.team === null ? null : String(w.team), until: w.until, lead: open.public, t: Math.floor(now) };
  return call(ask, "invite/decline", Object.assign(body, { sig: signHex(open, Q.inviteDeclineBytes(body)) }));
}
/** A catalog of this Studio's offered to a team of another leader (catalog/offer): `o` {catalog, name, team, box}, `box` the public half this key's
 *  revisions are sealed with. {ok: true, offer}, or a refusal: "team" where it is no such team, "offered" where another author's stands there. */
async function catalogOffer(ask, open, o, now) {
  const body = { catalog: o.catalog, name: o.name, team: o.team, box: o.box, lead: open.public, t: Math.floor(now) };
  return call(ask, "catalog/offer", Object.assign(body, { sig: signHex(open, Q.catalogOfferBytes(body)) }));
}
/** The same by an administrator, from an offer its author has made: that catalog, to `team` as well. */
async function catalogOfferAlso(ask, open, offer, team, now) {
  const body = Object.assign({ offer: String(offer), team: String(team), lead: open.public, t: Math.floor(now) }, namedLicence(open));
  return call(ask, "catalog/offer", Object.assign(body, { sig: signHex(open, Q.catalogOfferAlsoBytes(body)) }));
}
/** The team leader's answer to an offer, `say` "accept" or "decline" (catalog/answer). */
async function catalogAnswer(ask, open, offer, say, now) {
  const body = { offer: String(offer), say: String(say), lead: open.public, t: Math.floor(now) };
  return call(ask, "catalog/answer", Object.assign(body, { sig: signHex(open, Q.catalogAnswerBytes(body)) }));
}
/** One offer stopped, by its author or the team's leader; or, `all` by an administrator, that catalog on every team it was offered to (catalog/stop). */
async function catalogStop(ask, open, offer, all, now) {
  const body = Object.assign({ offer: String(offer), lead: open.public, t: Math.floor(now) }, all ? namedLicence(open) : {});
  return call(ask, "catalog/stop", Object.assign(body, { sig: signHex(open, all ? Q.catalogStopAllBytes(body) : Q.catalogStopBytes(body)) }));
}

/** This Studio's own person taking up their team `team` into `target`, a team this Studio made and set a door of (core.mjs team/take), signed by the
 *  lead's key; `over` the handle of the computer shown as leading it, once its person confirmed the press. {ok: true, order, moved, desks}, or a
 *  refusal, "led" with that handle as `key` and `seen`. After a refusal or no answer the same target is asked with again: a take that stood is
 *  answered as it was. Something that is no team id sends nothing. */
async function takeTeam(ask, open, team, target, over, now) {
  if (!TEAM_RE.test(String(team)) || !TEAM_RE.test(String(target)) || team === target || (over !== undefined && !HANDLE_RE.test(String(over)))) return { ok: false, reason: "no-team" };
  const lead = open.public, t = Math.floor(now), b = Object.assign({ team: String(team), target: String(target), lead, t }, over === undefined ? {} : { over: String(over) });
  return call(ask, "team/take", Object.assign({ sig: signHex(open, Q.teamTakeBytes(b)) }, b));
}

/** A team's key given to the licence service, for the computers of its people (core.mjs team/key): `o` is {team, epoch, rev, key, people, removed} and, where
 *  given, `name`, the team's own name or "" for none (src/team.mjs teamNameTold); people by the pseudonyms the lead's list gives, removed the keys
 *  of the computers taken off the team. Signed by the lead's key and by this computer's own (`open.computer`). {ok: true, epoch, rev, people}, or
 *  a refusal: "older" with the epoch and rev held, "door" where no door of this key is the team's, "signin", "no-seat". */
async function teamKey(ask, open, o, now) {
  const body = { lead: open.public, team: o.team, epoch: o.epoch, rev: o.rev, key: o.key, people: o.people, removed: o.removed, t: Math.floor(now) };
  if (o.name !== undefined) body.name = o.name; /* plant:team-name-client */
  return call(ask, "team/key", Object.assign(body, { sig: signHex(open, Q.teamKeyBytes(body)) }));
}

/** How move order `order` (32 hex) of this Studio's own person stands, asked where the lead's list no longer names it (move/state), signed by
 *  the lead's key: {ok: true, ended} where it ended without effect, `ended` a row as the list's movesEnded keeps it; {ok: true, waits: true}
 *  where it still waits for its new leader to name a team; {ok: true} where neither; or a refusal. Something that is no order id sends
 *  nothing. The bytes are restated here as moveTeamLine's are (tests hold the two equal). */
const moveStateLine = ({ order, lead, t }) => ["etiuda-licence-move-state", order, lead, t].join(String.fromCharCode(10));
async function moveState(ask, open, order, now) {
  if (!HANDLE_RE.test(String(order))) return { ok: false, reason: "no-seat" };
  const lead = open.public, t = Math.floor(now);
  const a = await call(ask, "move/state", { order: String(order), lead, t, sig: signHex(open, Buffer.from(moveStateLine({ order: String(order), lead, t }), "utf8")) }); /* plant:mv-client-move-state */
  if (a.ok !== true) return a;
  const ended = parseEnded([a.ended]).filter((e) => e.move === String(order))[0]; /* plant:mv-client-state-ended */
  return Object.assign({ ok: true }, ended ? { ended } : a.waits === true ? { waits: true } : {});
}

/** One person admitted to the lead's licence by `person`, the pseudonym on it that the lead's list gave (person/admit by pseudonym, board
 *  1017: never a code), signed by the lead's key: {ok, admitted, person}, `person` the pseudonym a seat certificate names them by, or a
 *  refusal ("no-seat": a lead who may not, or nobody on the licence's lists). Something else than a pseudonym sends nothing. */
async function admitPerson(ask, open, person, now) {
  const p = String(person || "");
  if (!PERSON_RE.test(p)) return { ok: false, reason: "no-seat" };
  const lead = open.public, t = Math.floor(now);
  const a = await call(ask, "person/admit", Object.assign({ person: p, lead, t, sig: signHex(open, Q.personAdmitPersonBytes(Object.assign({ person: p, lead, t }, namedLicence(open)))) }, namedLicence(open)));
  if (a.ok !== true) return a;
  if (typeof a.person !== "string" || !/^[0-9a-f]{64}$/.test(a.person)) return { ok: false, reason: "untrusted" };
  return { ok: true, admitted: p, person: a.person };
}

/** One person's admission by name withdrawn from the lead's licence (decision 22), by the per-licence pseudonym `person`
 *  that person/admit answered and their certificates name, signed by the lead's key: {ok: true}, the same whether or not they
 *  were admitted so, or a refusal ("no-seat": a lead who may not). Something else than a pseudonym sends nothing. With `team`, a
 *  relay team's id, the person is taken off that team alone (board 1017's B), their admission kept; another `team` sends nothing. `removed`, when
 *  the leader took them off by the service's clock, leaves them where they were put on the team again since, answered alike. */
async function withdrawPerson(ask, open, person, now, team, removed) {
  const p = String(person || "");
  if (!/^[0-9a-f]{64}$/.test(p)) return { ok: false, reason: "no-seat" };
  if (team !== undefined && !TEAM_RE.test(String(team))) return { ok: false, reason: "no-seat" };
  const lead = open.public, t = Math.floor(now);
  const said = Object.assign({ person: p, lead, t }, team === undefined ? {} : { team }, Number.isFinite(removed) && removed >= 1 ? { removed: Math.floor(removed) } : {});
  return call(ask, "person/withdraw", Object.assign({ sig: signHex(open, Q.personWithdrawBytes(said)) }, said));
}

/* ---- THE DOORS AT THE LICENCE SERVICE (board 980, the door-finding) ---------------------------
 * The relay teams this Studio leads while signed in, each {team, rt, url, keyId, box}, set at the service so that a desk its licence
 * certifies is handed them and a new computer finds its team with no invitation. A door the set names neither to set nor to close stands
 * there, since another computer under the same key may have set it. Nothing else is sent: no team name, no member. */

/** This lead key's doors set at the service and those of the teams `closed` names closed, signed by the lead's key over requests.mjs
 *  doorSetBytes: {ok, doors}, with `passed` the teams left out or still open and why, or a refusal. */
async function setDoors(ask, open, doors, now, closed) {
  const lead = open.public, t = Math.floor(now);
  const list = (Array.isArray(doors) ? doors : []).map((d) => ({ team: String(d.team), rt: String(d.rt), url: String(d.url), keyId: String(d.keyId), box: String(d.box) }));
  const shut = Array.isArray(closed) && closed.length ? { closed: closed.map(String) } : {};
  return call(ask, "door/set", Object.assign({ lead, t, doors: list, sig: signHex(open, Q.doorSetBytes(Object.assign({ lead, t, doors: list }, shut))) }, shut)); /* plant:door-client-closed */
}

/** A seated team leader's Studio asking its person's store grant (store/studio), signed by the signing key over requests.mjs storeStudioBytes:
 *  {grant, store} as the engine's storeLook takes them, the store certificate naming `desk`; {why} "signin" (no lead seat held now), "store"
 *  (a store kept for another person or S), "ended" (the person's ended store) or "stale" as the service says it, else "unreached". `o.kind`
 *  "lead" asks it for the team leader's own copy. */
async function storeStudio(ask, open, o, now) {
  const lead = open.public, t = Math.floor(now), desk = String(o.desk), rt = String(o.rt), store = String(o.store);
  const company = o.company === true, replace = o.replace === true, kind = o.kind === "lead" ? "lead" : undefined;
  const a = await call(ask, "store/studio", Object.assign({ lead, desk, rt, store, t, sig: signHex(open, Q.storeStudioBytes({ lead, desk, rt, store, t, company, replace, kind })) },
    company ? { company: true } : {}, replace ? { replace: true } : {}, kind ? { kind } : {}));
  const plainObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
  if (a.ok === true && plainObj(a.grant) && a.grant.kind === "etiuda-store-grant" && plainObj(a.store) && a.store.kind === "etiuda-store-certificate" && a.store.desk === desk)
    return { grant: a.grant, store: a.store };
  if (a.ok !== true && (a.reason === "signin" || a.reason === "store" || a.reason === "ended" || a.reason === "stale")) return { why: a.reason }; /* plant:store-studio-ended-client */
  return { why: "unreached" };
}

/** THE KEYS OF A PERSON'S COPY, KEPT WITH THEIR ACCOUNT (core.mjs store/keys), as a Studio asks, with this computer's own key
 *  (`open.computer`), which the service always needs here. `o` is {kind, act[, keys, base]}. Where the row stands is {rev, rt, ended} on every
 *  answer that says it, with `keys`, or `sealed` where this computer's person did not sign in on it in the browser within the hour, and for
 *  "lead" `handed`, each {computer, at}; `why` on a refusal, the service's reason, "unreached" where there is none. */
async function storeKeys(ask, open, o, now) {
  const body = Object.assign({ from: "studio", key: open.public, kind: o.kind, act: o.act, t: Math.floor(now) }, o.keys ? { keys: { k: o.keys.k, s: o.keys.s, rt: o.keys.rt, url: o.keys.url } } : {},
    o.base === undefined ? {} : { base: o.base });
  const a = await call(ask, "store/keys", Object.assign(body, { sig: signHex(open, Q.storeKeysBytes(body)) }));
  const stands = Number.isSafeInteger(a.rev) ? { rev: a.rev, rt: a.rt, ended: a.ended === true } : {};
  if (a.ok !== true) return Object.assign({ why: a.reason }, stands);
  if (stands.rev === undefined) return { why: "unreached" };
  return Object.assign(stands, a.keys ? { keys: a.keys } : {}, a.sealed === true ? { sealed: true } : {}, Array.isArray(a.handed) ? { handed: a.handed } : {});
}

/* ---- A PERSON'S OWN COMPUTERS (core.mjs keys/list, keys/end) ---------------------------------------------------------------------
 * Account's "Signed in on": every Studio this account is signed in on, by the handle the service gives, with the platform each named and
 * its dates; and Sign out of one. This computer's own names its own key and needs no sign-in (the Sign out); another's carries a fresh
 * interactive sign-in on this computer (keyEndFlow), so a key still proved but stolen cannot sign the person's other computers out. */
const KEY_PLATFORMS = ["windows", "mac", "linux"];
/** The person's computers: {ok, keys: [{key, platform, signedIn, seen, you}]}, newest seen first, or a refusal ("signin"). */
async function keysList(ask, open, now) {
  const lead = open.public, t = Math.floor(now);
  const a = await call(ask, "keys/list", { lead, t, sig: signHex(open, Q.keysListBytes({ lead, t })) });
  if (a.ok !== true) return a;
  const when = (v) => (Number.isSafeInteger(v) && v > 0 ? v : null);
  const keys = (Array.isArray(a.keys) ? a.keys : []).filter((k) => k && HANDLE_RE.test(String(k.key))).slice(0, 20).map((k) => ({ key: k.key, /* plant:keys-list-shape */
    platform: KEY_PLATFORMS.includes(k.platform) ? k.platform : null, signedIn: when(k.signedIn), seen: when(k.seen), you: k.you === true }));
  return { ok: true, keys };
}
/** One computer signed out (keys/end): `key` this computer's own key, or the signing key on a Studio that has none yet, or another's handle with
 *  `fresh` {provider, idToken, seed}, a sign-in made on this computer within the last minutes. {ok, ended}, with `others` true where more of the
 *  person's computers hold the signing key on, or a refusal ("fresh", "token", "signin", "no-seat"). */
async function keyEnd(ask, open, key, now, fresh) {
  const lead = open.public, t = Math.floor(now), self = key === nonceKey(open);
  if (!self && (!HANDLE_RE.test(String(key)) || !fresh)) return { ok: false, reason: "fresh" };
  const f = self ? {} : { provider: String(fresh.provider), idToken: String(fresh.idToken), seed: String(fresh.seed) };
  const tokenHash = self ? undefined : await Q.tokenHash(f.idToken);
  return call(ask, "keys/end", Object.assign({ key: String(key), lead, t }, f, { sig: signHex(open, Q.keysEndBytes({ key: String(key), lead, t, /* plant:keys-end-body */
    provider: f.provider, tokenHash, seed: f.seed })) }));
}
/** Every other computer of the person's signed out at once, from this one (`open.computer`) within the hour of its own sign-in in the browser,
 *  and with `desks` the person's desks too: {ok, ended}, `ended` how many computers, 0 asked again, or a refusal ("fresh", "signin"). */
async function keysEndOthers(ask, open, now, desks) {
  const b = Object.assign({ key: "others", lead: open.public, t: Math.floor(now) }, desks === true ? { desks: true } : {});
  return call(ask, "keys/end", Object.assign(b, { sig: signHex(open, Q.keysEndBytes(b)) }));
}
/** Another computer signed out after a fresh interactive sign-in here, in the browser as any sign-in: signInFlow posts its token to keys/end
 *  in place of signin, and keeps nothing of it. {answer}. */
const keyEndFlow = (io, provider, open, key, clock) => signInFlow(io, provider, open, clock, undefined, false,
  (ask, o, id, idToken, now, seed) => keyEnd(ask, o, key, now, { provider: id, idToken, seed }));

export { signinTurned, quietCheck, take, planFor, grantHeld, CHECK_MS, RETRY_MS, ENDED, PAID_ENDED, BEFORE_SIGNIN,
  SIGN_IN_PROVIDERS, PROVIDERS_NOW, signInProviders, signInPreview, providerOf, authorizeRequest, loopbackAnswer, loopbackEnds, codeForm, refreshForm,
  tokensOf, signIn, signInRenew, sealRefresh, signInFlow, renewSignIn, keepWho, afterCheck, renewsUnseated, seatList, seatListPage, teamLeader, makeLead, stopLead,
  invitePerson, withdrawInvite, inviteDecline, admitAsk, refuseAsk, searchPeople, addressForm, setOrgDesks, setInviteDomains, freeSeat, SEAT_REFUSED, STAY_REFUSED, seatStay, SEAT_CODE,
  listPeople, LIST_PAGES, admitPerson, withdrawPerson, setDoors, moveTeam, moveTaken, moveState, endTeam, myTeams, catalogOffers, catalogOffer, catalogOfferAlso, catalogAnswer, catalogStop, takeTeam, storeStudio, storeKeys, teamKey, licenceAdmin, adminCard, adminCheck, SIGNIN_SECRET_FILE, SIGNIN_SECRET_SHAPE, signinSecretRead, setSigninPacked, signinSecretPart, traceLine,
  setSigninPolicy, pinnedProviders, pinRefuses, policyRefuses, whoOf, serviceScopeOf, ACCESS_MAX,
  PICTURE_SCOPE, PICTURE_OFF_MS, PICTURE_MAX, accountOf, accountKept, pictureRefused, pictureTokenOf, pictureType, pictureFetch,
  PLATFORM, keysList, keyEnd, keysEndOthers, keyEndFlow, administersOf, toldKept, cancelTransfer, dismissLapse, withdrawCoadmin,
  seatFind, addCoadmin, removeCoadmin, transferOwner, takeOwnership, requestOwnership, removePerson, signOutPerson, signOutPersonByToken, signOutDirectory, signOutDirectoryFlow,
  orgTeams, orgPeople, sendPicture, fetchPictures, PICTURES_AT_ONCE, pictureNormalise, pictureShape, PICTURE_BYTES, PICTURE_SIDE, peopleAct, teamLeaderMaking, teamLeaderByToken, dismissTeamLapse, teamPeople, peopleDone };
