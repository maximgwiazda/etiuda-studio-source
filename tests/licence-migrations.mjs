/* LICENCE MIGRATIONS OVER A FILLED 0009 DATABASE (the test architect's brief).
 *
 *     node tests/licence-migrations.mjs
 *
 * Builds a licence database at migration 0009 with rows in every table, runs 0010 to 0020 in order through the
 * tree's migration order on the stand-in D1, and checks every table's row count, column values, lead_names, removals,
 * orders.revenue_year, explicit revenue_year surviving 0017..0020, final schema equality with schema.sql, and purgeRetention at +31 days. Node only, no network.
 *
 *   m1   row counts: every table that existed at 0009 keeps its row count across 0010..0020
 *   m2   licence columns: invoiced_until and invoiced_updates_until match paid_until and updates_until on paid and
 *        refunded licences and are NULL on trials; org_desks 1, seat_source 'admit', entra_at NULL, pooled_ok 0
 *   m3   lead_names: one row per proved non-owner lead seat on non-trial non-desk-only licences; named_by owner or 'migration'
 *   m4   removals: exact set of proved_at = 0 seats not held by the licence's owner (m9 first variant)
 *   m5   orders.revenue_year satisfies ruling 2: never earlier than attach.mjs revenue(), exact for unraised creating
 *        orders, cautious for raised creating orders (licence end) and unlinked orders (latest paid licence end, else year(at)+1)
 *   m6   explicit revenue_year survives every migration after 0016, including one equal to year(at) + 1; the pre-backfill
 *        year(at) + 1 state is retired because the backfill moved into 0016 where the column is made and no explicit value can yet exist
 *   m7   migrated schema equals service/licence/schema.sql (tables, columns, indexes)
 *   m8   purgeRetention at +31 days removes only stamped seats' rows, nothing of an owner or a proved seat
 *   m9   variant 2 retired: this state needs the managed code to have run before 0016; the deploy applies every migration
 *        and stops on a failed one before it uploads the Worker (tools/staging-licence.sh, steps 2 and 4), and the old
 *        Worker that serves between them has no managed code. First variant kept in m4 and m8.
 *   m10  plants: each guard planted out in a scratch copy turns its target leg red; real service files untouched
 *   m14  0039 starts every key's own proof at its person's lead seat's, so nobody is asked to sign in the day it ships
 *   m11  every post-0016 writer of orders (attach.mjs create/raise/explicit-year, pay.mjs first/renewal/rise/refund) records
 *        orders.licence, and 0016 backfills orders.licence where licences.key_hash = orders.tag
 *   m13  0040 keeps every invitation whole under the key per inviting lead, a second lead's beside the first, and its indexes
 *   m16  0053 starts a key's own certificate end at its seat's only where the seat's last proof was that key's own
 *   m17  0054 keeps every departure whole and its index, and takes a second why, 'no-seat', and no other
 *   m18  0055 keeps every administrative act whole across admin_acts' rebuild, its row count the same, takes a co-administrator's, still refuses any other
 *        via, makes its two indexes again, and its undo drops the five new tables and keeps every act
 *   m19  0056 keeps every co-administrator's row whole and makes the removals' table with its key and index; its undo drops both
 *   m20  0057 keeps every administrator's proof whole and makes the cards' table, one row per key, with its two indexes; its undo drops them
 *   m21  0058 keeps every co-administrator's row whole and makes the table of lines telling who took an erased owner's licence, with its
 *        three indexes; its undo drops them; m21b applied a second time it changes nothing
 *   m22  0059 starts every store with no count and as one whose person held a paid seat, drops the moments a role's loss was seen and keeps
 *        the rest; its undo makes a store the count ended live again, keeps one its person ended, and drops both columns
 *   m23  0060 records one row for each team: of several doors the one on a running licence, of two doors naming one relay team one, and the
 *        whole orders, leaderless and ended teams beside them; its undo drops the table and the four columns and keeps every order
 *   m24  0061 starts with no computer, every desk with no sign-in in the browser and every registered key under no computer; a leader's key whose
 *        proof ends or whose binding goes takes its computers with it, and no other's; its undo puts the two tables back as they were
 *   m25  0062 gives every store its kind, a licence's "company" and the rest "own", and starts with no keys kept; one row stands for a person and
 *        kind, and a company one for each licence; its undo leaves every store as it was
 *   m26  0063 starts with no team's key; one goes with its lists as its team ends or is left on no licence, and a person is struck as their
 *        admission to that team goes or names another, and at no other change; its undo leaves teams and admitted_by as they were
 *   m27  0065 empties every plain label, a move's kept door's included, and changes nothing else; a team's sealed name goes as its team ends or is
 *        left on no licence and no other's does; its undo takes the table and its trigger and leaves the rest as it stood
 *   m28  0066 holds one order for a person at a team, waiting until said done, and its undo leaves the rest as it stood
 *   m29  0067 marks a move by a leader's invitation on both rows it writes, none from before, and its undo leaves the rest as it stood
 *   m30  0068 keeps no time for an admission or a kept one from before, takes none away, and its undo leaves the rest as it stood
 *   m31  0069 says nothing of an email for an invitation from before and opens no domain; a day's counts are one a bucket, and its undo
 *        leaves the rest as it stood
 *   m33  0070 ends an offer whose author's key is freed, who leads no more, or whose team changes leader, tells the relay of an accepted one
 *        alone, and is undone
 *   m35  0074 says every invitation is open, takes the member keys away with nothing left that reads them, and is undone
 *   m32  0071 dates the act that put each admission there, kept ones too, as it was placed, says none came from another leader, and its undo
 *        leaves the rest as it stood
 *   m34  0072 says nothing of an email for a move from before and calls each line told before a taking; its undo voids an open request and
 *        leaves the rest as it stood
 *   m37  0076 says of no order from before that the person left, and its undo leaves the rest as it stood
 *   m38  0078 tells a freed key to its leader's teams whose door is closed, each team once, and its undo tells by the doors alone again
 *   m39  0081 says of no freed key from before that its person was removed, a freeing after it says none either, and its undo leaves the rest as it stood
 *   m40  0082 shows each person on every licence, takes no third choice, and is undone, on a database made from schema.sql too
 *   m36  0073 keeps a picture while a name or an address is kept, drops it when both are cleared, and its undo leaves the rest as it stood
 */
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import { standInD1 } from "./d1-stand-in.mjs";
import { clearScratch, dropScratch } from "./scratch.mjs";
import { purgeRetention, NO_KEY, PERSON, PERSONAL, SEAT_CODE_RE, ORG_DESKS_DEFAULT } from "../service/licence/core.mjs";
import { attachStatements } from "../service/licence/attach.mjs";
import { makePayRoute } from "../service/licence/pay.mjs";

const nodeRequire = createRequire(import.meta.url);
const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const SERVICE = path.join(ROOT, "service", "licence");
const MIG_DIR = path.join(SERVICE, "migrations");
const SCHEMA = fs.readFileSync(path.join(SERVICE, "schema.sql"), "utf8");
const SCRATCH = path.join(ROOT, "scratch", "licence-migrations-legs");
const NL = "\n";
const DAY = 24 * 3600000;
const PLANTS_OFF = process.env.ETIUDA_PLANTS === "off";
/* The last terms: m23, the record of a team, and its plant; m24, each computer's own key; m25 and m26, the keys kept with each account and team; m27, each
   team's sealed name; m28, an administrator's orders on a team's members; m29, a move by a leader's invitation; m30, when a
   person was put on a team; m31, the invitation's email; m32, a removal heard of late; m33, a catalog offered to another leader's team; m34, an owner
   who does not sign in; m35, an invitation declined; m36, a person's picture. */
const EXPECTED = 1 + 1 + 12 + 19 + 6 + 6 + 2 + 2 + 2 + 2 + 2 + 2 + 2 + 2 + 2 + 1 + 1 + 1 + 1 + 1 + 1 + 1 + 1 + 1 + 1 + 1 + 1 + 1 + 1 + 1;
/* The last migration applied on the test service (0010 to 0020 were, 2026-11-17): what m12 calls yesterday's database. */
const APPLIED = "0020";
/* The one-seat fold, which changes rows by design: m15 holds what it changes, and the legs before it run up to it. */
const ONE_SEAT = "0050";

let asserted = 0, failed = 0, skipped = 0;
function check(cond, line) {
  asserted++;
  if (cond) process.stdout.write("  ok   " + line + NL);
  else { failed++; process.stderr.write("  FAIL " + line + NL); }
}
function skip(line) {
  skipped++;
  process.stdout.write("  skip " + line + NL);
}

const sha = s => crypto.createHash("sha256").update(s).digest("hex");
const listMigrations = dir => fs.readdirSync(dir).filter(f => /^\d{4}_.*\.sql$/.test(f)).sort();

function shapeOf(db) {
  return db.prepare("SELECT type, name, tbl_name FROM sqlite_master WHERE name NOT LIKE 'sqlite_%' ORDER BY type, name").all()
    .map(r => r.type + " " + r.name + " " + r.tbl_name + (r.type === "table"
      ? " " + JSON.stringify(db.prepare("PRAGMA table_info(\"" + r.name + "\")").all().map(c => [c.name, c.type, c.notnull, c.dflt_value, c.pk]).sort())
      : " " + JSON.stringify(db.prepare("PRAGMA index_info(\"" + r.name + "\")").all().map(c => c.name))
        + " " + JSON.stringify(db.prepare("PRAGMA index_list(\"" + r.tbl_name + "\")").all().filter(i => i.name === r.name).map(i => [i.unique, i.partial]))))
    .join(NL);
}

function schemaShapeOf(sql) {
  const { DatabaseSync } = nodeRequire("node:sqlite");
  const db = new DatabaseSync(":memory:");
  db.exec(sql);
  const out = shapeOf(db);
  db.close();
  return out;
}

function edKey(label) {
  const { privateKey, publicKey } = crypto.generateKeyPairSync("ed25519");
  const pub = publicKey.export({ type: "spki", format: "der" }).subarray(-32).toString("hex");
  return { label, privateKey, pub, sign: bytes => crypto.sign(null, Buffer.from(bytes), privateKey).toString("hex") };
}

async function execStatements(db, stmts) {
  await db.batch(stmts.map(s => db.prepare(s.sql).bind(...s.values)));
}

/** Reference attach.mjs revenue() oracle: runs T1 (creating) then T2 (raising) on a fresh schema.sql DB. */
async function attachRevenueOracle(atT1, endT1, atT2, endT2) {
  const db = standInD1(SCHEMA);
  const owner = "person-oracle-owner", code = "ORAC000000000001";
  db.raw.prepare("INSERT INTO persons (person, provider, code, made) VALUES (?, 'microsoft', ?, ?)").run(owner, code, atT1 - DAY);
  const org = { provider: q => q("microsoft"), org: q => q("org-oracle") };
  const fresh = end => ({
    org: "Acme Tools", seats: q => q(5), leadSeats: q => q(3),
    paidUntil: q => q(end), updatesUntil: q => q(new Date(end).toISOString().slice(0, 10)),
    invoicedUntil: q => q(end), invoicedUpdatesUntil: q => q(new Date(end).toISOString().slice(0, 10)),
    orgDesks: q => q(1),
  });
  const s1 = attachStatements({
    tag: "attach:T1", run: "run-t1", now: atT1, code, deskOnly: false, org,
    raise: q => "seats = seats + 5, paid_until = MAX(paid_until, " + q(endT1) + ")",
    fresh: fresh(endT1), noKey: NO_KEY, personPrefix: PERSON, personal: PERSONAL,
  });
  await execStatements(db, s1.statements);
  const y1 = db.raw.prepare("SELECT revenue_year FROM orders WHERE tag = 'attach:T1'").get().revenue_year;
  const s2 = attachStatements({
    tag: "attach:T2", run: "run-t2", now: atT2, code, deskOnly: false, org,
    raise: q => "seats = seats + 5, paid_until = MAX(paid_until, " + q(endT2) + "), updates_until = MAX(updates_until, " + q(new Date(endT2).toISOString().slice(0, 10)) + ")",
    fresh: fresh(endT2), noKey: NO_KEY, personPrefix: PERSON, personal: PERSONAL,
  });
  await execStatements(db, s2.statements);
  const y2 = db.raw.prepare("SELECT revenue_year FROM orders WHERE tag = 'attach:T2'").get().revenue_year;
  return { t1: y1, t2: y2 };
}

/** Seed a 0009 database with rows in every one of its 17 tables. */
function seed0009(db, now) {
  const old = now - 5 * DAY;
  const AT_T1 = Date.UTC(2025, 0, 15, 12, 0, 0);
  const END_T1 = Date.UTC(2025, 11, 31, 23, 59, 59);
  const AT_T2 = Date.UTC(2025, 5, 1, 12, 0, 0);
  const END_L1 = Date.UTC(2029, 5, 1, 23, 59, 59);
  const END_L6 = Date.UTC(2031, 5, 1, 23, 59, 59);
  const PAID_FUTURE = now + 400 * DAY;
  const UPD_FUTURE = new Date(PAID_FUTURE).toISOString().slice(0, 10);
  const UPD_L1 = "2029-06-01";
  const UPD_L6 = "2031-06-01";

  const P = {
    owner: "p-owner",
    colead: "p-colead",
    freedLead: "p-freed-lead",
    deskProved: "p-desk-proved",
    deskFreed: "p-desk-freed",
    trial: "p-trial",
    refundedOwner: "p-refunded-owner",
    keyLead: "p-key-lead",
    keyFreed: "p-key-freed",
    deskOnlyOwner: "p-deskonly-owner",
  };
  const CODES = {
    owner: "AAAA000000000001",
    colead: "BBBB000000000002",
    freedLead: "CCCC000000000003",
    deskProved: "DDDD000000000004",
    deskFreed: "EEEE000000000005",
    trial: "FFFF000000000006",
    refundedOwner: "GGGG000000000007",
    keyLead: "HHHH000000000008",
    keyFreed: "JJJJ000000000009",
    deskOnlyOwner: "KKKK000000000010",
  };

  /* 1. licences: paid (created by T1, raised by T2), trial, refunded, key-bought (no owner), desk-only, later-end paid (T6) */
  const insLic = db.raw.prepare("INSERT INTO licences (key_hash, email_hash, org, seats, updates_until, paid_until, refunded, lead_seats, trial_ends, trial_unit, grace_days, owner, desk_only, refunded_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 30, ?, ?, ?)");
  const l1 = Number(insLic.run("attach:T1", NO_KEY, "Acme Tools", 10, UPD_L1, END_L1, 0, 3, null, null, P.owner, 0, null).lastInsertRowid);
  const l2 = Number(insLic.run("signin:trial-2", NO_KEY, "Trial", 30, "2026-12-31", 0, 0, 1, now + 14 * DAY, P.trial, P.trial, 0, null).lastInsertRowid);
  const l3 = Number(insLic.run("attach:T_REF", NO_KEY, "Refunded Co", 5, UPD_FUTURE, PAID_FUTURE, 1, 2, null, null, P.refundedOwner, 0, now - 5 * DAY).lastInsertRowid);
  const l4 = Number(insLic.run(sha("purchase-key-l4"), sha("buyer@example.com"), "Key Co", 5, UPD_FUTURE, PAID_FUTURE, 0, 3, null, null, null, 0, null).lastInsertRowid);
  const l5 = Number(insLic.run("attach:T_DO", NO_KEY, "Solo", 2, UPD_FUTURE, PAID_FUTURE, 0, 1, null, null, P.deskOnlyOwner, 1, null).lastInsertRowid);
  const l6 = Number(insLic.run("attach:T6", NO_KEY, "Far Co", 4, UPD_L6, END_L6, 0, 2, null, null, null, 0, null).lastInsertRowid);

  /* 2. orders: T1 creating L1, T2 raising L1, T_REF creating L3, T_DO creating L5, T6 creating L6, T_ORPHAN with no licence */
  const insOrd = db.raw.prepare("INSERT INTO orders (tag, run, at) VALUES (?, ?, ?)");
  insOrd.run("attach:T1", "run-t1", AT_T1);
  insOrd.run("attach:T2", "run-t2", AT_T2);
  insOrd.run("attach:T_REF", "run-ref", AT_T1);
  insOrd.run("attach:T_DO", "run-do", AT_T1);
  insOrd.run("attach:T6", "run-t6", AT_T1);
  insOrd.run("attach:T_ORPHAN", "run-orp", AT_T1);

  /* 3. persons */
  const insPer = db.raw.prepare("INSERT INTO persons (person, provider, code, made) VALUES (?, 'microsoft', ?, ?)");
  for (const k of Object.keys(P)) insPer.run(P[k], CODES[k], old);

  /* 4. admits & 5. admitted_by */
  const insAdm = db.raw.prepare("INSERT INTO admits (licence, provider, org) VALUES (?, 'microsoft', ?)");
  insAdm.run(l1, "org-l1");
  insAdm.run(l1, PERSON + P.owner);
  insAdm.run(l1, PERSON + P.deskProved);
  insAdm.run(l1, PERSON + P.deskFreed);
  insAdm.run(l2, P.trial);
  insAdm.run(l3, "org-l3");
  insAdm.run(l3, PERSON + P.refundedOwner);
  insAdm.run(l4, "org-l4");
  db.raw.prepare("INSERT INTO admitted_by (licence, person, lead) VALUES (?, ?, ?)").run(l1, P.deskProved, P.owner);
  db.raw.prepare("INSERT INTO admitted_by (licence, person, lead) VALUES (?, ?, ?)").run(l1, P.deskFreed, P.owner);

  /* 6. seats: proved and freed of both kinds, plus owner's unproved seat on L3 */
  const insSeat = db.raw.prepare("INSERT INTO seats (kind, person, licence, provider, org, seated_at, seen_at, proved_at, code) VALUES (?, ?, ?, 'microsoft', ?, ?, ?, ?, ?)");
  insSeat.run("lead", P.owner, l1, "org-l1", old, old, old, CODES.owner);
  insSeat.run("lead", P.colead, l1, "org-l1", old, old, old, CODES.colead);
  insSeat.run("lead", P.freedLead, l1, "org-l1", old, 0, 0, CODES.freedLead);
  insSeat.run("desk", P.deskProved, l1, PERSON + P.deskProved, old, old, old, null);
  insSeat.run("desk", P.deskFreed, l1, PERSON + P.deskFreed, old, 0, 0, null);
  insSeat.run("lead", P.trial, l2, P.trial, old, old, old, CODES.trial);
  insSeat.run("lead", P.refundedOwner, l3, "org-l3", old, 0, 0, CODES.refundedOwner);
  insSeat.run("lead", P.keyLead, l4, "org-l4", old, old, old, CODES.keyLead);
  insSeat.run("lead", P.keyFreed, l4, "org-l4", old, 0, 0, CODES.keyFreed);
  insSeat.run("desk", P.deskOnlyOwner, l5, PERSON + P.deskOnlyOwner, old, old, old, null);

  /* 7. bindings */
  const insBind = db.raw.prepare("INSERT INTO bindings (lead, licence, bound_at, seen_at, person) VALUES (?, ?, ?, ?, ?)");
  const kOwner = sha("lead-owner"), kColead = sha("lead-colead"), kFreed = sha("lead-freed");
  const kTrial = sha("lead-trial"), kRef = sha("lead-ref"), kKeyLead = sha("lead-key"), kKeyAnon = sha("lead-key-anon"), kKeyFreed = sha("lead-key-freed");
  insBind.run(kOwner, l1, old, old, P.owner);
  insBind.run(kColead, l1, old, old, P.colead);
  insBind.run(kFreed, l1, old, old, P.freedLead);
  insBind.run(kTrial, l2, old, old, P.trial);
  insBind.run(kRef, l3, old, old, P.refundedOwner);
  insBind.run(kKeyLead, l4, old, old, P.keyLead);
  insBind.run(kKeyAnon, l4, old, old, null);
  insBind.run(kKeyFreed, l4, old, old, P.keyFreed);

  /* 8. desk_keys & 9. person_desks */
  const insDk = db.raw.prepare("INSERT INTO desk_keys (licence, person, desk_key, seen_at) VALUES (?, ?, ?, ?)");
  insDk.run(l1, P.deskProved, "dk-proved", old);
  insDk.run(l1, P.deskFreed, "dk-freed", old);
  insDk.run(l5, P.deskOnlyOwner, "dk-do", old);
  const insPd = db.raw.prepare("INSERT INTO person_desks (person, desk_key, signed_at, org) VALUES (?, ?, ?, ?)");
  insPd.run(P.deskProved, "dk-proved", old, "org-l1");
  insPd.run(P.deskFreed, "dk-freed", old, "org-l1");
  insPd.run(P.deskOnlyOwner, "dk-do", old, null);

  /* 10. doors */
  const insDoor = db.raw.prepare("INSERT INTO doors (licence, lead, team, rt, url, key_id, box, at) VALUES (?, ?, ?, ?, 'https://etiuda.dev/relay/v1', 'studio-1234', ?, ?)");
  insDoor.run(l1, kColead, "t-colead", sha("rt-colead").slice(0, 32), sha("box-colead"), old);
  insDoor.run(l1, kFreed, "t-freed", sha("rt-freed").slice(0, 32), sha("box-freed"), old);

  /* 11. releases, 12. trials, 13. codes, 14. outbox, 15. proofs, 16. hits, 17. seen */
  db.raw.prepare("INSERT INTO releases (licence, lead, at, token) VALUES (?, ?, ?, ?)").run(l1, sha("rel-lead"), old, "tok-1");
  db.raw.prepare("INSERT INTO trials (identity, domain, lead, started, ends) VALUES (?, ?, ?, ?, ?)").run(sha("id-trial"), sha("dom-trial"), sha("trial-lead"), old, now + 14 * DAY);
  db.raw.prepare("INSERT INTO codes (email_hash, purpose, code_hash, made, expires, tries) VALUES (?, 'activate', ?, ?, ?, 0)").run(sha("e-code"), sha("c-hash"), old, now + DAY);
  db.raw.prepare("INSERT INTO outbox (to_addr, purpose, code, made) VALUES ('test@example.com', 'activate', '123456', ?)").run(old);
  const insProof = db.raw.prepare("INSERT INTO proofs (lead, proof) VALUES (?, ?)");
  insProof.run(kColead, sha("proof-colead"));
  insProof.run(kFreed, sha("proof-freed"));
  db.raw.prepare("INSERT INTO hits (bucket, slot, n) VALUES ('check:ip', 1, 1)").run();
  db.raw.prepare("INSERT INTO seen (digest, until) VALUES (?, ?)").run(sha("seen-1"), now + DAY);

  return { P, CODES, AT_T1, END_T1, AT_T2, END_L1, END_L6, PAID_FUTURE, licences: { l1, l2, l3, l4, l5, l6 }, keys: { kOwner, kColead, kFreed, kKeyLead, kKeyFreed } };
}

async function runLegs(migDir, checkFn, mods) {
  const attachFn = (mods && mods.attachStatements) || attachStatements;
  const makePayFn = (mods && mods.makePayRoute) || makePayRoute;
  const migs = listMigrations(migDir);
  const pre = migs.filter(f => f < "0010");
  /* The legs m1 to m6 and m12 to m14 read the two kinds of seat, so they run up to the one-seat fold; m7 and m8 take it and every later one. */
  const post = migs.filter(f => f >= "0010" && f < ONE_SEAT);
  const fold = migs.filter(f => f >= ONE_SEAT);
  const now = Date.now();
  await oneSeatLegs(migDir, checkFn, migs, now);
  await keyCertLegs(migDir, checkFn, migs, now);
  await noSeatLegs(migDir, checkFn, migs, now);
  await revokesLegs(migDir, checkFn, migs, now);
  await cardsLegs(migDir, checkFn, migs, now);
  await notesLegs(migDir, checkFn, migs, now);
  await storeSeatLegs(migDir, checkFn, migs, now);
  await teamRecordLegs(migDir, checkFn, migs, now);
  await computerLegs(migDir, checkFn, migs, now);
  await storeKeyLegs(migDir, checkFn, migs, now);
  await teamKeyLegs(migDir, checkFn, migs, now);
  await teamNameLegs(migDir, checkFn, migs);
  await peopleOrderLegs(migDir, checkFn, migs);
  await invitedMoveLegs(migDir, checkFn, migs);
  await placedLegs(migDir, checkFn, migs);
  await mailLegs(migDir, checkFn, migs);
  await offerLegs(migDir, checkFn, migs);
  await removalLegs(migDir, checkFn, migs);
  await absentLegs(migDir, checkFn, migs);
  await declinedLegs(migDir, checkFn, migs);
  await leftLegs(migDir, checkFn, migs);
  await freedTeamsLegs(migDir, checkFn, migs);
  await removedLeadsLegs(migDir, checkFn, migs);
  await statsPeopleLegs(migDir, checkFn, migs);
  await pictureLegs(migDir, checkFn, migs);

  /* ---- Main 0009 -> 0020 database ---- */
  const db = standInD1("");
  for (const f of pre) db.raw.exec(fs.readFileSync(path.join(migDir, f), "utf8"));
  const seed = seed0009(db, now);
  const tables0009 = db.raw.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name").all().map(r => r.name);
  const countsBefore = Object.fromEntries(tables0009.map(t => [t, db.raw.prepare("SELECT COUNT(*) AS n FROM \"" + t + "\"").get().n]));

  for (const f of post) db.raw.exec(fs.readFileSync(path.join(migDir, f), "utf8"));
  const countsAfter = Object.fromEntries(tables0009.map(t => [t, db.raw.prepare("SELECT COUNT(*) AS n FROM \"" + t + "\"").get().n]));

  /* m1: row counts preserved */
  const lost = tables0009.filter(t => countsBefore[t] !== countsAfter[t] || countsBefore[t] < 1);
  checkFn(tables0009.length === 17 && lost.length === 0,
    "m1 every table at 0009 (" + tables0009.length + " tables) keeps its row count across 0010..0020: " + JSON.stringify({ lost, countsBefore, countsAfter }));

  /* m2: licence columns */
  const lics = db.raw.prepare("SELECT id, trial_ends, paid_until, updates_until, invoiced_until, invoiced_updates_until, org_desks, seat_source, entra_at, pooled_ok FROM licences ORDER BY id").all();
  const colsOk = lics.length === 6 && lics.every(l => {
    const isTrial = l.trial_ends !== null;
    const invOk = isTrial ? (l.invoiced_until === null && l.invoiced_updates_until === null)
      : (l.invoiced_until === l.paid_until && l.invoiced_updates_until === l.updates_until);
    return invOk && l.org_desks === 1 && l.seat_source === "admit" && l.entra_at === null && l.pooled_ok === 0;
  });
  const dks = db.raw.prepare("SELECT pooled FROM desk_keys").all();
  checkFn(colsOk && dks.length === 3 && dks.every(d => d.pooled === 0),
    "m2 licence columns (invoiced_until, invoiced_updates_until, org_desks, seat_source, entra_at, pooled_ok) and desk_keys.pooled: " + JSON.stringify(lics));

  /* m3: lead_names */
  const ln = db.raw.prepare("SELECT licence, person, named_by FROM lead_names ORDER BY licence, person").all()
    .map(r => r.licence + ":" + r.person + ":" + r.named_by);
  const expLn = [
    seed.licences.l1 + ":" + seed.P.colead + ":" + seed.P.owner,
    seed.licences.l4 + ":" + seed.P.keyLead + ":migration",
  ].sort();
  checkFn(JSON.stringify(ln) === JSON.stringify(expLn),
    "m3 lead_names holds exactly proved non-owner lead seats on non-trial non-desk-only licences: got=" + JSON.stringify(ln) + " expected=" + JSON.stringify(expLn));

  /* m4: removals */
  const rems = db.raw.prepare("SELECT licence, person, kind FROM removals ORDER BY licence, person, kind").all()
    .map(r => r.licence + ":" + r.person + ":" + r.kind);
  const expRems = [
    seed.licences.l1 + ":" + seed.P.deskFreed + ":desk",
    seed.licences.l1 + ":" + seed.P.freedLead + ":lead",
    seed.licences.l4 + ":" + seed.P.keyFreed + ":lead",
  ].sort();
  checkFn(JSON.stringify(rems) === JSON.stringify(expRems),
    "m4 removals is exactly proved_at = 0 seats not held by the licence's owner: got=" + JSON.stringify(rems) + " expected=" + JSON.stringify(expRems));

  /* m5: orders.revenue_year satisfies ruling 2: never earlier than attach.mjs revenue(), exact for unraised creating
     orders, cautious for raised creating orders (the licence's own paid_until) and for orders whose licence cannot be
     known (MAX(year(at) + 1, latest paid licence end in licences)). */
  const oracle = await attachRevenueOracle(seed.AT_T1, seed.END_T1, seed.AT_T2, seed.END_L1);
  const oracleRef = (await attachRevenueOracle(seed.AT_T1, seed.PAID_FUTURE, seed.AT_T1, seed.PAID_FUTURE)).t1;
  const oracle6 = (await attachRevenueOracle(seed.AT_T1, seed.END_L6, seed.AT_T1, seed.END_L6)).t1;
  const gotYears = Object.fromEntries(db.raw.prepare("SELECT tag, revenue_year FROM orders").all().map(r => [r.tag, r.revenue_year]));
  const dbOrphanOnly = standInD1("");
  for (const f of pre) dbOrphanOnly.raw.exec(fs.readFileSync(path.join(migDir, f), "utf8"));
  dbOrphanOnly.raw.prepare("INSERT INTO orders (tag, run, at) VALUES ('attach:T_ONLY', 'run-only', ?)").run(seed.AT_T1);
  for (const f of post) dbOrphanOnly.raw.exec(fs.readFileSync(path.join(migDir, f), "utf8"));
  const gotOnly = dbOrphanOnly.raw.prepare("SELECT revenue_year FROM orders WHERE tag = 'attach:T_ONLY'").get().revenue_year;
  const expMaxAll = Math.max(new Date(seed.AT_T2).getUTCFullYear() + 1, oracle6);
  const m5Ok = gotYears["attach:T_REF"] === oracleRef
    && gotYears["attach:T_DO"] === oracleRef
    && gotYears["attach:T6"] === oracle6
    && gotYears["attach:T1"] >= oracle.t1 && gotYears["attach:T1"] === new Date(seed.END_L1).getUTCFullYear()
    && gotYears["attach:T2"] >= oracle.t2 && gotYears["attach:T2"] === expMaxAll
    && gotYears["attach:T_ORPHAN"] === expMaxAll
    && gotOnly === new Date(seed.AT_T1).getUTCFullYear() + 1;
  checkFn(m5Ok,
    "m5 orders.revenue_year satisfies ruling 2 (exact where unraised, cautious where raised or unlinked, year(at)+1 with no licences): "
    + JSON.stringify({ gotYears, gotOnly, oracle: { t1: oracle.t1, t2: oracle.t2, ref: oracleRef, l6: oracle6, maxAll: expMaxAll } }));

  /* m6: explicit revenue_year survives every migration after 0016, including one equal to year(at) + 1.
     Retired: the pre-backfill state where an explicit year equal to year(at) + 1 existed before the backfill, because
     the backfill now runs in 0016_erase.sql where the column is made and no explicit value can yet exist on any
     database that will ever exist; 0020_erasure2.sql keeps only erased_at. */
  const dbExp = standInD1("");
  for (const f of migs.filter(x => x < "0017")) dbExp.raw.exec(fs.readFileSync(path.join(migDir, f), "utf8"));
  const at25 = Date.UTC(2025, 2, 1), paid29 = Date.UTC(2029, 5, 1);
  dbExp.raw.prepare("INSERT INTO licences (key_hash, email_hash, org, seats, updates_until, paid_until) VALUES ('attach:EXP_DIFF', ?, 'Exp Co', 2, '2029-06-01', ?)").run(NO_KEY, paid29);
  dbExp.raw.prepare("INSERT INTO licences (key_hash, email_hash, org, seats, updates_until, paid_until) VALUES ('attach:EXP_Y1', ?, 'Exp Co 2', 2, '2029-06-01', ?)").run(NO_KEY, paid29);
  dbExp.raw.prepare("INSERT INTO orders (tag, run, at, revenue_year) VALUES ('attach:EXP_DIFF', 'r1', ?, 2024)").run(at25);
  dbExp.raw.prepare("INSERT INTO orders (tag, run, at, revenue_year) VALUES ('attach:EXP_Y1', 'r2', ?, 2026)").run(at25);
  for (const f of migs.filter(x => x >= "0017")) dbExp.raw.exec(fs.readFileSync(path.join(migDir, f), "utf8"));
  const expDiff = dbExp.raw.prepare("SELECT revenue_year FROM orders WHERE tag = 'attach:EXP_DIFF'").get().revenue_year;
  const expY1 = dbExp.raw.prepare("SELECT revenue_year FROM orders WHERE tag = 'attach:EXP_Y1'").get().revenue_year;
  checkFn(expDiff === 2024 && expY1 === 2026,
    "m6 explicit revenue_year survives every migration after 0016 (0017..0020), including year(at) + 1: got=" + JSON.stringify({ expDiff, expY1 }) + " expected=[2024,2026]");

  /* m7: final schema equals schema.sql */
  for (const f of fold) db.raw.exec(fs.readFileSync(path.join(migDir, f), "utf8"));
  checkFn(shapeOf(db.raw) === schemaShapeOf(SCHEMA),
    "m7 final migrated database schema equals service/licence/schema.sql");

  /* m8: purgeRetention at +31 days removes only stamped seats' rows, nothing of an owner or a proved seat */
  await purgeRetention(db, now + 31 * DAY);
  const hasSeat = (_was, p) => !!db.raw.prepare("SELECT 1 FROM seats WHERE person = ?").get(p);
  const hasPer = p => !!db.raw.prepare("SELECT 1 FROM persons WHERE person = ?").get(p);
  const hasBind = k => !!db.raw.prepare("SELECT 1 FROM bindings WHERE lead = ?").get(k);
  const hasDoor = k => !!db.raw.prepare("SELECT 1 FROM doors WHERE lead = ?").get(k);
  const hasDk = (l, p) => !!db.raw.prepare("SELECT 1 FROM desk_keys WHERE licence = ? AND person = ?").get(l, p);
  const hasPd = p => !!db.raw.prepare("SELECT 1 FROM person_desks WHERE person = ?").get(p);
  const hasAdmit = (l, p) => !!db.raw.prepare("SELECT 1 FROM admits WHERE licence = ? AND org = ?").get(l, PERSON + p);
  const hasAdmBy = (l, p) => !!db.raw.prepare("SELECT 1 FROM admitted_by WHERE licence = ? AND person = ?").get(l, p);
  const remLeft = db.raw.prepare("SELECT COUNT(*) AS n FROM removals").get().n;
  const freedGone = !hasSeat("lead", seed.P.freedLead) && !hasBind(seed.keys.kFreed) && !hasDoor(seed.keys.kFreed) && !hasPer(seed.P.freedLead)
    && !hasSeat("desk", seed.P.deskFreed) && !hasDk(seed.licences.l1, seed.P.deskFreed) && !hasPd(seed.P.deskFreed)
    && !hasAdmit(seed.licences.l1, seed.P.deskFreed) && !hasAdmBy(seed.licences.l1, seed.P.deskFreed) && !hasPer(seed.P.deskFreed)
    && !hasSeat("lead", seed.P.keyFreed) && !hasBind(seed.keys.kKeyFreed) && !hasPer(seed.P.keyFreed)
    && remLeft === 0;
  const keptIntact = hasSeat("lead", seed.P.owner) && hasBind(seed.keys.kOwner) && hasAdmit(seed.licences.l1, seed.P.owner) && hasPer(seed.P.owner)
    && hasSeat("lead", seed.P.colead) && hasBind(seed.keys.kColead) && hasDoor(seed.keys.kColead) && hasPer(seed.P.colead)
    && hasSeat("desk", seed.P.deskProved) && hasDk(seed.licences.l1, seed.P.deskProved) && hasPd(seed.P.deskProved)
    && hasAdmit(seed.licences.l1, seed.P.deskProved) && hasAdmBy(seed.licences.l1, seed.P.deskProved) && hasPer(seed.P.deskProved)
    && hasSeat("lead", seed.P.refundedOwner) && hasPer(seed.P.refundedOwner) && hasAdmit(seed.licences.l3, seed.P.refundedOwner)
    && hasSeat("lead", seed.P.keyLead) && hasBind(seed.keys.kKeyLead) && hasPer(seed.P.keyLead)
    && hasSeat("lead", seed.P.trial) && hasPer(seed.P.trial)
    && hasSeat("desk", seed.P.deskOnlyOwner) && hasDk(seed.licences.l5, seed.P.deskOnlyOwner) && hasPer(seed.P.deskOnlyOwner);
  checkFn(freedGone && keptIntact,
    "m8 purgeRetention at +31 days removes only stamped freed seats' rows and keeps all owner and proved seats' rows: "
    + JSON.stringify({ freedGone, keptIntact, remLeft }));

  /* m9 variant 2 retired (the test architect's ruling 1): this state needs the managed code to have run
     before 0016; the deploy applies every migration and stops on a failed one before it uploads the Worker
     (tools/staging-licence.sh, steps 2 and 4), and the old Worker that serves between them has no managed code.
     The first variant (a 0009 database migrated 0010..0020, where proved_at = 0 non-owner seats are stamped and owner
     unproved seats are kept) stays covered by m4 and m8. */

  /* m11: every post-0016 writer of orders records orders.licence, and 0016 backfills orders.licence where key_hash matches */
  const dbPreLinks = Object.fromEntries(
    db.raw.prepare("SELECT tag, licence FROM orders").all().map(r => [r.tag, r.licence])
  );
  const preLinksOk = dbPreLinks["attach:T1"] === seed.licences.l1
    && dbPreLinks["attach:T_REF"] === seed.licences.l3
    && dbPreLinks["attach:T_DO"] === seed.licences.l5
    && dbPreLinks["attach:T6"] === seed.licences.l6
    && dbPreLinks["attach:T2"] === null
    && dbPreLinks["attach:T_ORPHAN"] === null;
  const dbW = standInD1("");
  for (const f of migs) dbW.raw.exec(fs.readFileSync(path.join(migDir, f), "utf8"));
  const wOwner1 = "p-w-owner-1", wCode1 = "WRT1000000000001";
  const wOwner2 = "p-w-owner-2", wCode2 = "WRT2000000000002";
  const wPayOwner = "p-w-pay", wPayCode = "WPAY000000000003";
  dbW.raw.prepare("INSERT INTO persons (person, provider, code, made) VALUES (?, 'microsoft', ?, ?), (?, 'microsoft', ?, ?), (?, 'microsoft', ?, ?)")
    .run(wOwner1, wCode1, now - DAY, wOwner2, wCode2, now - DAY, wPayOwner, wPayCode, now - DAY);
  const mkFresh = (orgName, end) => ({
    org: orgName, seats: q => q(4), leadSeats: q => q(2),
    paidUntil: q => q(end), updatesUntil: q => q(new Date(end).toISOString().slice(0, 10)),
    invoicedUntil: q => q(end), invoicedUpdatesUntil: q => q(new Date(end).toISOString().slice(0, 10)),
    orgDesks: q => q(1),
  });
  const endW = now + 400 * DAY;
  await execStatements(dbW, attachFn({
    tag: "attach:W_CREATE", run: "w1", now, code: wCode1, deskOnly: false,
    org: { provider: q => q("microsoft"), org: q => q("org-w1") },
    raise: q => "seats = seats + 2, paid_until = MAX(paid_until, " + q(endW) + ")",
    fresh: mkFresh("W1 Co", endW), noKey: NO_KEY, personPrefix: PERSON, personal: PERSONAL,
  }).statements);
  await execStatements(dbW, attachFn({
    tag: "attach:W_RAISE", run: "w2", now: now + 1000, code: wCode1, deskOnly: false,
    org: { provider: q => q("microsoft"), org: q => q("org-w1") },
    raise: q => "seats = seats + 3, paid_until = MAX(paid_until, " + q(endW + 30 * DAY) + ")",
    fresh: mkFresh("W1 Co", endW + 30 * DAY), noKey: NO_KEY, personPrefix: PERSON, personal: PERSONAL,
  }).statements);
  await execStatements(dbW, attachFn({
    tag: "attach:W_REV", run: "w3", now, revenueYear: 2028, code: wCode2, deskOnly: false,
    org: { provider: q => q("microsoft"), org: q => q("org-w2") },
    raise: q => "seats = seats + 2",
    fresh: mkFresh("W2 Co", endW), noKey: NO_KEY, personPrefix: PERSON, personal: PERSONAL,
  }).statements);
  const lW1 = dbW.raw.prepare("SELECT id FROM licences WHERE key_hash = 'attach:W_CREATE'").get().id;
  const lW2 = dbW.raw.prepare("SELECT id FROM licences WHERE key_hash = 'attach:W_REV'").get().id;
  let payStep = 0;
  const payEvents = {
    "evt_1": { act: "payment", id: "txn_1", payment: { subscription: "sub_w1", status: "active", origin: "first", periodEnd: endW, code: wPayCode, org: "Pay Co", items: [{ price: "pri_l", quantity: 1 }, { price: "pri_d", quantity: 2 }], billed: [{ price: "pri_l", quantity: 1 }, { price: "pri_d", quantity: 2 }], applied: "applied" } },
    "evt_2": { act: "payment", id: "txn_2", payment: { subscription: "sub_w1", status: "active", origin: "renewal", periodEnd: endW + 365 * DAY, code: wPayCode, items: [{ price: "pri_l", quantity: 1 }, { price: "pri_d", quantity: 2 }], billed: [{ price: "pri_l", quantity: 1 }, { price: "pri_d", quantity: 2 }], applied: "applied" } },
    "evt_3": { act: "payment", id: "txn_3", payment: { subscription: "sub_w1", status: "active", origin: "rise", periodEnd: endW + 365 * DAY, code: wPayCode, items: [{ price: "pri_l", quantity: 2 }, { price: "pri_d", quantity: 3 }], billed: [{ price: "pri_l", quantity: 1 }, { price: "pri_d", quantity: 1 }], applied: "applied" } },
    "evt_4": { act: "refund", id: "adj_4", refund: { subscription: "sub_w1", payment: "txn_2", origin: "renewal" } },
  };
  const stubPay = {
    name: "stub",
    config: () => ({ prices: new Map([["pri_l", "lead"], ["pri_d", "desk"]]) }),
    signatureOf: () => ({ t: Math.floor(now / 1000) }),
    verify: async () => true,
    eventOf: raw => JSON.parse(new TextDecoder().decode(raw)),
    classify: ev => ({ act: payEvents[ev.id].act, id: payEvents[ev.id].id }),
    readPayment: async (_io, _cfg, id) => Object.values(payEvents).find(e => e.id === id).payment,
    readSubscription: async () => ({ status: "active" }),
    readRefund: async (_io, _cfg, id) => Object.values(payEvents).find(e => e.id === id).refund,
  };
  const payRoute = makePayFn({
    clock: () => now + (++payStep) * 1000,
    fetch: async () => { throw new Error("offline"); },
    consts: { NO_KEY, PERSON, PERSONAL, SEAT_CODE_RE, ORG_DESKS_DEFAULT },
    providers: { stub: stubPay },
  });
  for (const eid of ["evt_1", "evt_2", "evt_3", "evt_4"]) {
    const res = await payRoute(new Request("https://licence.test/licence/v1/pay/stub", {
      method: "POST",
      body: JSON.stringify({ id: eid, type: payEvents[eid].act, occurred: new Date(now).toISOString() }),
    }), { PAY_PROVIDERS: "stub", DB: dbW }, "stub");
    if (res.status !== 200) throw new Error("stub pay " + eid + " failed: " + res.status + " " + await res.text());
  }
  const lPay = dbW.raw.prepare("SELECT id FROM licences WHERE key_hash = 'stub:txn_1'").get().id;
  const wOrders = Object.fromEntries(dbW.raw.prepare("SELECT tag, licence FROM orders").all().map(r => [r.tag, r.licence]));
  const postLinksOk = wOrders["attach:W_CREATE"] === lW1
    && wOrders["attach:W_RAISE"] === lW1
    && wOrders["attach:W_REV"] === lW2
    && wOrders["stub:txn_1"] === lPay
    && wOrders["stub:txn_2"] === lPay
    && wOrders["stub:txn_3"] === lPay
    && wOrders["stub:adj_4"] === lPay;
  checkFn(preLinksOk && postLinksOk,
    "m11 every writer of orders records orders.licence and 0016 backfills creating orders: "
    + JSON.stringify({ preLinksOk, postLinksOk, dbPreLinks, wOrders }));

  /* m12: YESTERDAY'S DATA TAKES WHAT CAME AFTER (the one act's brief, 2026-11-17: a migration "an existing database takes without losing a
     row"). A database at APPLIED, the last migration on the test service, filled as m1's is and with every persons column set, takes every
     migration after it: each table keeps every row with every value it held, and each column the later migrations add reads NULL, or 0 where
     its default says so, on every row kept from before: nothing is said of anyone that a later sign-in did not write. */
  const dbY = standInD1("");
  for (const f of pre) dbY.raw.exec(fs.readFileSync(path.join(migDir, f), "utf8"));
  seed0009(dbY, now);
  for (const f of migs.filter(x => x >= "0010" && x <= APPLIED + "~")) dbY.raw.exec(fs.readFileSync(path.join(migDir, f), "utf8"));
  dbY.raw.prepare("UPDATE persons SET erased_at = ? WHERE person = ?").run(now - DAY, "p-trial");
  const tablesY = dbY.raw.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name").all().map(r => r.name);
  const colsY = Object.fromEntries(tablesY.map(tb => [tb, dbY.raw.prepare("PRAGMA table_info(\"" + tb + "\")").all().map(c => c.name)]));
  const rowsOf = (tb, cols) => JSON.stringify(dbY.raw.prepare("SELECT " + cols.map(c => "\"" + c + "\"").join(", ") + " FROM \"" + tb + "\" ORDER BY rowid").all());
  const yesterday = Object.fromEntries(tablesY.map(tb => [tb, rowsOf(tb, colsY[tb])]));
  const later = migs.filter(x => x > APPLIED + "~" && x < ONE_SEAT);
  for (const f of later) dbY.raw.exec(fs.readFileSync(path.join(migDir, f), "utf8"));
  const changed = tablesY.filter(tb => rowsOf(tb, colsY[tb]) !== yesterday[tb]);
  const added = [];
  for (const tb of tablesY) for (const c of dbY.raw.prepare("PRAGMA table_info(\"" + tb + "\")").all()) {
    if (colsY[tb].includes(c.name)) continue;
    /* The one stated exception (the naming press, 0026): a naming made before the press took effect at once, so 0026 marks it accepted
       at its own time; accepted_at equal to the row's `at` says nothing a sign-in did not, and any other value is still a fault. */
    /* And 0039's: a key's own proof starts at its person's lead seat's, which says nothing a sign-in did not (m14 holds it so). */
    const keep = tb === "lead_names" && c.name === "accepted_at" ? " AND \"accepted_at\" IS NOT \"at\""
      : tb === "bindings" && c.name === "proved_at" ? " AND \"proved_at\" IS NOT (SELECT s.proved_at FROM seats s WHERE s.kind = 'lead' AND s.person = bindings.person)" : "";
    const off = dbY.raw.prepare("SELECT COUNT(*) AS n FROM \"" + tb + "\" WHERE \"" + c.name + "\" IS NOT NULL AND \"" + c.name + "\" IS NOT 0" + keep).get().n;
    added.push(tb + "." + c.name + (off ? " (" + off + " rows not NULL or 0)" : ""));
  }
  const filled = tablesY.filter(tb => JSON.parse(yesterday[tb]).length > 0).length;
  checkFn(later.length > 0 && changed.length === 0 && added.length > 0 && added.every(a => !a.includes("rows not")) && filled >= 17,
    "m12 a database holding yesterday's data (at " + APPLIED + ", " + filled + " tables filled) takes " + later.join(", ") + " without a row lost or a"
    + " value changed, every column added reading NULL or 0: " + JSON.stringify({ changed, added }));

  /* m14: 0039 CUTS NOBODY ON THE DAY IT SHIPS: every key bound through a person starts with its own proof at that person's lead seat's, so a key
     the check answered before is answered the same after; a key of a person with no lead seat, or none, at 0. */
  const keysY = dbY.raw.prepare("SELECT b.lead AS lead, b.person AS person, b.proved_at AS own, (SELECT s.proved_at FROM seats s WHERE s.kind = 'lead' AND s.person = b.person) AS seat "
    + "FROM bindings b").all();
  const proved = keysY.filter(k => k.person !== null && k.seat > 0);
  checkFn(proved.length >= 2 && keysY.every(k => k.own === (k.person === null || k.seat === null || k.seat === undefined ? 0 : k.seat)),
    "m14 0039 starts each key's own proof at its person's lead seat's (" + proved.length + " keys of proved persons), so nobody is asked to sign in the day it ships: "
    + JSON.stringify(keysY.map(k => [String(k.lead).slice(0, 8), k.own, k.seat])));
  /* m13: INVITATIONS KEYED PER LEAD (0040_invites_per_lead.sql). A database at 0037 holding invitations, one naming its person, takes 0040:
     every row is kept with every value, a second lead's invitation to an address already invited may then be written beside it, and a
     lead's second to the same address still meets its own. */
  const dbI = standInD1("");
  for (const f of pre) dbI.raw.exec(fs.readFileSync(path.join(migDir, f), "utf8"));
  seed0009(dbI, now);
  for (const f of migs.filter(x => x >= "0010" && x < "0038")) dbI.raw.exec(fs.readFileSync(path.join(migDir, f), "utf8"));
  const licI = dbI.raw.prepare("SELECT id FROM licences ORDER BY id LIMIT 1").get().id;
  const addI = dbI.raw.prepare("INSERT INTO invites (licence, address, lead, team, at, person) VALUES (?, ?, ?, ?, ?, ?)");
  addI.run(licI, "addr-1", "lead-a", "t-00000000000000a1", now - DAY, null);
  addI.run(licI, "addr-2", "lead-a", null, now - 2 * DAY, "person-2");
  addI.run(licI, "addr-3", "lead-b", "t-00000000000000b1", now - 3 * DAY, null);
  const invRows = () => JSON.stringify(dbI.raw.prepare("SELECT licence, address, lead, team, at, person FROM invites ORDER BY licence, address, lead").all());
  const beforeI = invRows();
  for (const f of migs.filter(x => x >= "0038" && x <= "0040~")) dbI.raw.exec(fs.readFileSync(path.join(migDir, f), "utf8"));
  const keptI = invRows() === beforeI;
  let besideI = false, ownI = false;
  try { addI.run(licI, "addr-1", "lead-b", "t-00000000000000b1", now, null); besideI = true; } catch { besideI = false; }
  try { addI.run(licI, "addr-1", "lead-a", "t-00000000000000a1", now, null); ownI = false; } catch { ownI = true; }
  const idxI = dbI.raw.prepare("SELECT name FROM sqlite_master WHERE type = 'index' AND tbl_name = 'invites' AND name NOT LIKE 'sqlite_%' ORDER BY name").all().map(r => r.name).join();
  checkFn(migs.includes("0040_invites_per_lead.sql") && keptI && besideI && ownI && idxI === "invites_by_address,invites_by_lead,invites_by_person",
    "m13 0040 keeps every invitation whole, lets a second lead's invitation to an address stand beside the first, still refuses a lead's second"
    + " to the same address, and makes the three indexes again: " + JSON.stringify({ keptI, besideI, ownI, idxI }));
  /* m18: CO-ADMINISTRATORS (0055_co_admins.sql). A database before 0055 holding an owner's and a directory administrator's acts takes 0055: every
     row is kept with every value, its id included, a co-administrator's act may then be written, another via is still refused, and the two
     indexes are made again; its undo then drops the three new tables and keeps every act, the co-administrator's included. */
  const dbC = standInD1("");
  for (const f of migs.filter(x => x < "0055")) dbC.raw.exec(fs.readFileSync(path.join(migDir, f), "utf8"));
  const addC = dbC.raw.prepare("INSERT INTO admin_acts (id, licence, act, actor, via, whom, team, what, at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)");
  addC.run(7, 1, "seat/free", "actor-o", "owner", "whom-1", null, null, now - DAY);
  addC.run(9, 2, "person/withdraw:team", "actor-a", "admin", "whom-2", "t-00000000000000a1", "x", now - 2 * DAY);
  const actRows = () => JSON.stringify(dbC.raw.prepare("SELECT id, licence, act, actor, via, whom, team, what, at FROM admin_acts WHERE via <> 'coadmin' ORDER BY id").all());
  const countC = () => dbC.raw.prepare("SELECT COUNT(*) AS n FROM admin_acts").get().n;
  const beforeC = actRows(), nBeforeC = countC();
  for (const f of migs.filter(x => x >= "0055" && x <= "0055~")) dbC.raw.exec(fs.readFileSync(path.join(migDir, f), "utf8"));
  const nAfterC = countC(), keptC = actRows() === beforeC && nBeforeC === 2 && nAfterC === nBeforeC;
  let coC = false, otherC = false;
  try { dbC.raw.prepare("INSERT INTO admin_acts (licence, act, actor, via, at) VALUES (1, 'coadmin/add', 'actor-c', 'coadmin', ?)").run(now); coC = true; } catch { coC = false; }
  try { dbC.raw.prepare("INSERT INTO admin_acts (licence, act, actor, via, at) VALUES (1, 'coadmin/add', 'actor-c', 'lead', ?)").run(now); otherC = false; } catch { otherC = true; }
  const idxC = dbC.raw.prepare("SELECT name FROM sqlite_master WHERE type = 'index' AND tbl_name = 'admin_acts' AND name NOT LIKE 'sqlite_%' ORDER BY name").all().map(r => r.name).join();
  const undoC = path.join(SERVICE, "undo", "0055_co_admins.sql");
  if (fs.existsSync(undoC)) dbC.raw.exec(fs.readFileSync(undoC, "utf8"));
  const leftC = dbC.raw.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name IN ('co_admins', 'ownership_moves', 'admin_proofs', 'licence_exclusions', 'admin_lapses')").all().length;
  const allC = dbC.raw.prepare("SELECT COUNT(*) AS n FROM admin_acts").get().n;
  checkFn(migs.includes("0055_co_admins.sql") && keptC && coC && otherC && idxC === "admin_acts_by_licence,admin_acts_by_whom" && fs.existsSync(undoC) && leftC === 0 && allC === 3,
    "m18 0055 keeps every administrative act whole, takes a co-administrator's, still refuses any other via, makes the two indexes again, and"
    + " its undo drops the five new tables and keeps every act: " + JSON.stringify({ nBeforeC, nAfterC, keptC, coC, otherC, idxC, leftC, allC }));
}

/* m15: THE ONE-SEAT FOLD (0050_one_seat.sql) over a database just before it, filled with every combination the split could hold: a lead seat
   alone, a desk seat alone, both on one licence (the owner, a trial's, a personal trial's), both on two licences either way round, a freed
   lead seat beside a live desk seat, a licence whose seats follow Entra, and a desk-only licence; with removals, choices of who stays, a
   subscription and asks of both kinds. */
async function oneSeatLegs(migDir, checkFn, migs, now) {
  const db = standInD1("");
  for (const f of migs.filter(x => x < ONE_SEAT)) db.raw.exec(fs.readFileSync(path.join(migDir, f), "utf8"));
  const old = now - 10 * DAY, later = now - 2 * DAY, paid = now + 300 * DAY;
  const lic = db.raw.prepare("INSERT INTO licences (key_hash, email_hash, org, seats, updates_until, paid_until, lead_seats, trial_ends, trial_unit, owner, desk_only, seat_source) "
    + "VALUES (?, ?, ?, ?, '2030-01-01', ?, ?, ?, ?, ?, ?, ?)");
  const L = {
    a: Number(lic.run("attach:A", NO_KEY, "A Co", 5, paid, 2, null, null, "oA", 0, "admit").lastInsertRowid),
    b: Number(lic.run("attach:B", NO_KEY, "B Co", 3, paid, 1, null, null, "oB", 0, "admit").lastInsertRowid),
    t: Number(lic.run("signin:T", NO_KEY, "Trial", 30, 0, 1, now + 10 * DAY, PERSON + "pT", "pT", 0, "admit").lastInsertRowid),
    p: Number(lic.run("signin:P", NO_KEY, "Trial", 3, 0, 1, now + 10 * DAY, PERSON + "pP", "pP", 0, "admit").lastInsertRowid),
    d: Number(lic.run("attach:D", NO_KEY, "D Co", 2, paid, 1, null, null, "oD", 1, "admit").lastInsertRowid),
    e: Number(lic.run("attach:E", NO_KEY, "E Co", 10, paid, 2, null, null, null, 0, "entra").lastInsertRowid),
  };
  const people = ["oA", "x1", "x2", "x3", "x4", "x5", "pT", "pP", "oD", "e1", "e2"];
  const per = db.raw.prepare("INSERT INTO persons (person, provider, code, made) VALUES (?, 'microsoft', ?, ?)");
  people.forEach((p, i) => per.run(p, "CODE" + String(i).padStart(12, "0"), old));
  const seat = db.raw.prepare("INSERT INTO seats (kind, person, licence, provider, org, seated_at, seen_at, proved_at, code, cert_until) "
    + "VALUES (?, ?, ?, 'microsoft', 'org', ?, ?, ?, ?, ?)");
  const codeOf = p => "CODE" + String(people.indexOf(p)).padStart(12, "0");
  seat.run("lead", "oA", L.a, old, later, later, codeOf("oA"), later + 30 * DAY);
  seat.run("desk", "oA", L.a, old - DAY, old, old, null, old + 30 * DAY);
  seat.run("lead", "x1", L.a, old, later, later, codeOf("x1"), 0);
  seat.run("desk", "x2", L.a, old, later, later, null, 0);
  seat.run("lead", "x3", L.a, old, old, old, codeOf("x3"), 0);
  seat.run("desk", "x3", L.b, old, later, later, null, 0);
  seat.run("lead", "x4", L.b, old, later, later, codeOf("x4"), 0);
  seat.run("desk", "x4", L.a, old, old, old, null, 0);
  seat.run("lead", "x5", L.a, old, 0, 0, codeOf("x5"), 0);
  seat.run("desk", "x5", L.a, old, later, later, null, 0);
  seat.run("lead", "pT", L.t, old, later, later, codeOf("pT"), 0);
  seat.run("desk", "pT", L.t, old, later, later, null, 0);
  seat.run("lead", "pP", L.p, old, later, later, codeOf("pP"), 0);
  seat.run("desk", "pP", L.p, old, later, later, null, 0);
  seat.run("desk", "oD", L.d, old, later, later, null, 0);
  seat.run("lead", "e1", L.e, old, later, later, codeOf("e1"), 0);
  seat.run("desk", "e1", L.e, old, later, later, null, 0);
  seat.run("desk", "e2", L.e, old, later, later, null, 0);
  db.raw.prepare("INSERT INTO lead_names (licence, person, named_by, at, accepted_at) VALUES (?, 'x1', 'oA', ?, ?)").run(L.a, old, old);
  const rem = db.raw.prepare("INSERT INTO removals (licence, person, kind, at) VALUES (?, ?, ?, ?)");
  rem.run(L.a, "x5", "lead", old);
  rem.run(L.a, "gone", "desk", old);
  rem.run(L.a, "gone", "lead", later);
  const stay = db.raw.prepare("INSERT INTO seat_stays (licence, kind, person, at, by) VALUES (?, ?, ?, ?, 'oA')");
  stay.run(L.a, "desk", "x2", old + 2);
  stay.run(L.a, "lead", "x1", old + 1);
  stay.run(L.a, "desk", "x1", old + 3);
  db.raw.prepare("INSERT INTO pay_subs (provider, sub, licence, person, lead_seats, seats, paid_until, status, txn, updated_at) VALUES ('paddle', 'sub_a', ?, 'oA', 2, 5, ?, 'active', 'txn_a', ?)").run(L.a, paid, old);
  const ask = db.raw.prepare("INSERT INTO asks (id, licence, person, lead, kind, key, source, at) VALUES (?, ?, ?, 'oA', ?, 'k', 'org', ?)");
  ask.run("a1", L.a, "x2", "desk", old);
  ask.run("a2", L.b, "x2", "studio", old);
  const licBefore = Object.fromEntries(db.raw.prepare("SELECT id, seats, lead_seats, desk_only FROM licences").all().map(r => [r.id, r]));

  for (const f of migs.filter(x => x >= ONE_SEAT)) db.raw.exec(fs.readFileSync(path.join(migDir, f), "utf8"));

  const seats = Object.fromEntries(db.raw.prepare("SELECT * FROM seats").all().map(r => [r.person, r]));
  const where = { oA: L.a, x1: L.a, x2: L.a, x3: L.b, x4: L.b, x5: L.a, pT: L.t, pP: L.p, oD: L.d, e1: L.e, e2: L.e };
  const rowsPer = db.raw.prepare("SELECT COUNT(*) AS n FROM seats").get().n;
  const placed = Object.keys(where).filter(p => !seats[p] || seats[p].licence !== where[p] || !(seats[p].proved_at > 0) || seats[p].seen_at !== later);
  checkFn(rowsPer === people.length && placed.length === 0,
    "m15a one seat per person after the fold, each proved and seen as before on the licence they had, a person on two licences on the one seen"
    + " latest: " + JSON.stringify({ rowsPer, placed }));
  const oA = seats.oA;
  checkFn(oA.seated_at === old - DAY && oA.proved_at === old && oA.code === codeOf("oA") && oA.cert_until === later + 30 * DAY
    && seats.x2.code === codeOf("x2") && seats.x3.code === codeOf("x3"),
    "m15b a folded seat keeps the earlier seating and proof, the later certificate end, the lead row's code, and a former desk seat takes its"
    + " person's code: " + JSON.stringify({ oA, x2: seats.x2.code, x3: seats.x3.code }));
  const leaders = db.raw.prepare("SELECT licence, person, named_by FROM lead_names ORDER BY licence, person").all().map(r => r.licence + ":" + r.person + ":" + r.named_by);
  const roles = db.raw.prepare("SELECT person, roles FROM persons WHERE person IN ('e1', 'e2') ORDER BY person").all().map(r => r.person + ":" + r.roles);
  const wantLeaders = [L.a + ":x1:oA", L.b + ":x4:migration"].sort();
  checkFn(JSON.stringify(leaders) === JSON.stringify(wantLeaders) && JSON.stringify(roles) === JSON.stringify(["e1:2", "e2:null"]),
    "m15c every proved lead seat that is the person's kept seat is a team leader after the fold (the owners lead from the start), a lead seat left"
    + " behind on another licence or freed is none, and Entra's lead keeps its role's bit: " + JSON.stringify({ leaders, wantLeaders, roles }));
  const counts = Object.fromEntries(db.raw.prepare("SELECT id, seats FROM licences").all().map(r => [r.id, r.seats]));
  const want = { [L.a]: 6, [L.b]: 4, [L.t]: 30, [L.p]: 3, [L.d]: 2, [L.e]: 11 };
  const above = Object.keys(counts).filter(id => counts[id] > licBefore[id].seats + (licBefore[id].desk_only ? 0 : licBefore[id].lead_seats));
  checkFn(JSON.stringify(counts) === JSON.stringify(want) && above.length === 0,
    "m15d each licence counts one number, its desk and lead seats less one for each person who held both, a trial 30 (3 personal), a desk-only"
    + " licence its desk seats, and no count rises above what was paid: " + JSON.stringify({ counts, want, above }));
  const rems = db.raw.prepare("SELECT licence, person, at FROM removals ORDER BY licence, person").all().map(r => r.licence + ":" + r.person + ":" + r.at);
  const stays = db.raw.prepare("SELECT licence, person, at FROM seat_stays ORDER BY at").all().map(r => r.person + ":" + r.at);
  const subs = db.raw.prepare("SELECT * FROM pay_subs").all();
  const askRows = db.raw.prepare("SELECT * FROM asks ORDER BY id").all();
  const gone = ["lead_invites", "lead_candidates"].filter(t => db.raw.prepare("SELECT 1 FROM sqlite_master WHERE name = ?").get(t));
  checkFn(JSON.stringify(rems) === JSON.stringify([L.a + ":gone:" + later]) && JSON.stringify(stays) === JSON.stringify(["x1:" + (old + 1), "x2:" + (old + 2)])
    && subs.length === 1 && subs[0].seats === 7 && !("lead_seats" in subs[0]) && askRows.length === 2 && askRows.every(r => !("kind" in r)) && gone.length === 0,
    "m15e removals keep one per person and licence, the latest, and none for a seat held there; who stays keeps each person's earliest choice; a"
    + " subscription counts its lead seats in its seats; every ask stays with no kind; the naming by address's tables go: "
    + JSON.stringify({ rems, stays, subs, asks: askRows.length, gone }));
  const dump = () => JSON.stringify(db.raw.prepare("SELECT type, name, sql FROM sqlite_master ORDER BY name").all())
    + db.raw.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name").all()
      .map(t => JSON.stringify(db.raw.prepare("SELECT * FROM \"" + t.name + "\" ORDER BY rowid").all())).join(NL);
  const firstRun = dump();
  let refused = false;
  for (const f of migs.filter(x => x >= ONE_SEAT && x < "0051")) {
    try { db.raw.exec(fs.readFileSync(path.join(migDir, f), "utf8")); } catch { refused = true; }
  }
  checkFn(refused && dump() === firstRun,
    "m15f the fold's second run is refused before it writes and changes nothing: " + JSON.stringify({ refused, same: dump() === firstRun }));
}

/* m16: EACH KEY'S OWN CERTIFICATE END (0053_key_cert_until.sql) over a database just before it: a key whose own last proof is its person's
   seat's last proof starts at the seat's cert_until, the end that proof was given; a key of the same person proved before it, a key whose
   person's desk proved since, and a key bound through nobody start at 0, which the check reads as unknown. */
async function keyCertLegs(migDir, checkFn, migs, now) {
  const db = standInD1("");
  for (const f of migs.filter(x => x < "0053")) db.raw.exec(fs.readFileSync(path.join(migDir, f), "utf8"));
  const lic = Number(db.raw.prepare("INSERT INTO licences (key_hash, email_hash, org, seats, updates_until, paid_until) VALUES (?, ?, 'A Co', 5, '2030-01-01', ?)")
    .run("attach:K", NO_KEY, now + 300 * DAY).lastInsertRowid);
  const t1 = now - 3 * DAY, t2 = now - DAY, cut = now + 5 * DAY, full = now + 28 * DAY;
  const seat = db.raw.prepare("INSERT INTO seats (person, licence, provider, org, seated_at, seen_at, proved_at, code, cert_until) VALUES (?, ?, 'microsoft', 'o', ?, ?, ?, ?, ?)");
  seat.run("pA", lic, t1, t1, t1, "CODEA", cut);
  seat.run("pB", lic, t1, t2, t2, "CODEB", full);
  const bind = db.raw.prepare("INSERT INTO bindings (lead, licence, bound_at, seen_at, person, proved_at) VALUES (?, ?, ?, ?, ?, ?)");
  bind.run("kA", lic, t1, t1, "pA", t1);
  bind.run("kA0", lic, t1 - DAY, t1 - DAY, "pA", t1 - DAY);
  bind.run("kB", lic, t1, t1, "pB", t1);
  bind.run("kN", lic, t1, t1, null, 0);
  for (const f of migs.filter(x => x >= "0053")) db.raw.exec(fs.readFileSync(path.join(migDir, f), "utf8"));
  const got = Object.fromEntries(db.raw.prepare("SELECT lead, cert_until FROM bindings ORDER BY lead").all().map(r => [r.lead, r.cert_until]));
  checkFn(migs.includes("0053_key_cert_until.sql") && got.kA === cut && got.kA0 === 0 && got.kB === 0 && got.kN === 0,
    "m16 0053 starts a key's own certificate end at its seat's where the seat's last proof was that key's own, and every other key at 0: " + JSON.stringify(got));
}

/* m17: A TRIAL'S PERSON LEFT WITHOUT A SEAT (0054_departures_no_seat.sql) over a database just before it: every departure kept whole, its index
   made again, and the table taking 'no-seat' beside 'own-licence' and refusing any other why. */
async function noSeatLegs(migDir, checkFn, migs, now) {
  const db = standInD1("");
  for (const f of migs.filter(x => x < "0054")) db.raw.exec(fs.readFileSync(path.join(migDir, f), "utf8"));
  db.raw.prepare("INSERT INTO departures (licence, person, to_licence, why, at) VALUES (1, 'pA', 2, 'own-licence', ?)").run(now - DAY);
  db.raw.prepare("INSERT INTO departures (licence, person, to_licence, why, at) VALUES (3, 'pB', 4, 'own-licence', ?)").run(now);
  const rows = () => JSON.stringify(db.raw.prepare("SELECT licence, person, to_licence, why, at FROM departures ORDER BY licence").all());
  const before = rows();
  for (const f of migs.filter(x => x >= "0054")) db.raw.exec(fs.readFileSync(path.join(migDir, f), "utf8"));
  const kept = rows() === before;
  let noSeat = false, other = true;
  try { db.raw.prepare("INSERT INTO departures (licence, person, to_licence, why, at) VALUES (5, 'pC', 6, 'no-seat', ?)").run(now); noSeat = true; } catch { noSeat = false; }
  try { db.raw.prepare("INSERT INTO departures (licence, person, to_licence, why, at) VALUES (7, 'pD', 8, 'gone', ?)").run(now); } catch { other = false; }
  const idx = db.raw.prepare("SELECT name FROM sqlite_master WHERE type = 'index' AND tbl_name = 'departures' AND name NOT LIKE 'sqlite_%'").all().map(r => r.name).join();
  checkFn(migs.includes("0054_departures_no_seat.sql") && kept && noSeat && !other && idx === "departures_by_person",
    "m17 0054 keeps every departure whole and its index, and takes 'no-seat' beside 'own-licence' and no other why: " + JSON.stringify({ kept, noSeat, other, idx }));
}

/* m19: A CO-ADMINISTRATOR'S REMOVAL KEPT (0056_coadmin_revokes.sql) over a database just before it: every co-administrator's row kept whole,
   the table made with its key and its index; its undo drops both and keeps every co-administrator's row. */
async function revokesLegs(migDir, checkFn, migs, now) {
  const db = standInD1("");
  for (const f of migs.filter(x => x < "0056")) db.raw.exec(fs.readFileSync(path.join(migDir, f), "utf8"));
  db.raw.prepare("INSERT INTO co_admins (licence, person, address, added_by, added_at, became_at) VALUES (1, 'pA', NULL, 'pO', ?, ?)").run(now - DAY, now - DAY);
  db.raw.prepare("INSERT INTO co_admins (licence, person, address, added_by, added_at, became_at) VALUES (1, NULL, 'kB', 'pO', ?, NULL)").run(now);
  const rows = () => JSON.stringify(db.raw.prepare("SELECT licence, person, address, added_by, added_at, became_at FROM co_admins ORDER BY rowid").all());
  const before = rows();
  for (const f of migs.filter(x => x >= "0056")) db.raw.exec(fs.readFileSync(path.join(migDir, f), "utf8"));
  const kept = rows() === before;
  let one = false, twice = true;
  try { db.raw.prepare("INSERT INTO coadmin_revokes (licence, person, at) VALUES (1, 'pA', ?)").run(now); one = true; } catch { one = false; }
  try { db.raw.prepare("INSERT INTO coadmin_revokes (licence, person, at) VALUES (1, 'pA', ?)").run(now + 1); } catch { twice = false; }
  const idx = db.raw.prepare("SELECT name FROM sqlite_master WHERE type = 'index' AND tbl_name = 'coadmin_revokes' AND name NOT LIKE 'sqlite_%'").all().map(r => r.name).join();
  db.raw.exec(fs.readFileSync(path.join(SERVICE, "undo", "0056_coadmin_revokes.sql"), "utf8"));
  const gone = db.raw.prepare("SELECT COUNT(*) AS n FROM sqlite_master WHERE name LIKE 'coadmin_revokes%'").get().n === 0;
  checkFn(migs.includes("0056_coadmin_revokes.sql") && kept && one && !twice && idx === "coadmin_revokes_by_person" && gone && rows() === before,
    "m19 0056 keeps every co-administrator's row whole and makes the removals' table, one row per licence and person, with its index; its undo"
    + " drops both and keeps every row: " + JSON.stringify({ kept, one, twice, idx, gone }));
}

/* m20: THE ADMINISTRATOR'S CARD KEPT ON ITS KEY (0057_directory_cards.sql) over a database just before it: every administrator's proof kept
   whole, the table made with its key and its two indexes; its undo drops them and keeps every proof. */
async function cardsLegs(migDir, checkFn, migs, now) {
  const db = standInD1("");
  for (const f of migs.filter(x => x < "0057")) db.raw.exec(fs.readFileSync(path.join(migDir, f), "utf8"));
  db.raw.prepare("INSERT INTO admin_proofs (lead, licence, person, proved_at) VALUES ('kA', 1, 'pA', ?)").run(now);
  const rows = () => JSON.stringify(db.raw.prepare("SELECT lead, licence, person, proved_at FROM admin_proofs ORDER BY rowid").all());
  const before = rows();
  for (const f of migs.filter(x => x >= "0057")) db.raw.exec(fs.readFileSync(path.join(migDir, f), "utf8"));
  const kept = rows() === before;
  let one = false, twice = true;
  try { db.raw.prepare("INSERT INTO directory_cards (lead, licence, person, proved_at) VALUES ('kA', 1, 'pA', ?)").run(now); one = true; } catch { one = false; }
  try { db.raw.prepare("INSERT INTO directory_cards (lead, licence, person, proved_at) VALUES ('kA', 2, 'pB', ?)").run(now + 1); } catch { twice = false; }
  const idx = db.raw.prepare("SELECT name FROM sqlite_master WHERE type = 'index' AND tbl_name = 'directory_cards' AND name NOT LIKE 'sqlite_%' ORDER BY name").all().map(r => r.name).join();
  db.raw.exec(fs.readFileSync(path.join(SERVICE, "undo", "0057_directory_cards.sql"), "utf8"));
  const gone = db.raw.prepare("SELECT COUNT(*) AS n FROM sqlite_master WHERE name LIKE 'directory_cards%'").get().n === 0;
  checkFn(migs.includes("0057_directory_cards.sql") && kept && one && !twice && idx === "directory_cards_by_licence,directory_cards_by_person" && gone && rows() === before,
    "m20 0057 keeps every administrator's proof whole and makes the cards' table, one row per key, with its two indexes; its undo drops them"
    + " and keeps every proof: " + JSON.stringify({ kept, one, twice, idx, gone }));
}

/* m21: WHO TOOK AN ERASED OWNER'S LICENCE, TOLD (0058_owner_notes.sql) over a database just before it: every co-administrator's row kept
   whole, the table made with its three indexes; its undo drops them and keeps every row. */
async function notesLegs(migDir, checkFn, migs, now) {
  const db = standInD1("");
  for (const f of migs.filter(x => x < "0058")) db.raw.exec(fs.readFileSync(path.join(migDir, f), "utf8"));
  db.raw.prepare("INSERT INTO co_admins (licence, person, added_by, added_at, became_at) VALUES (1, 'pA', 'pO', ?, ?)").run(now, now);
  const rows = () => JSON.stringify(db.raw.prepare("SELECT licence, person, added_by, added_at, became_at FROM co_admins ORDER BY rowid").all());
  const before = rows();
  for (const f of migs.filter(x => x >= "0058")) db.raw.exec(fs.readFileSync(path.join(migDir, f), "utf8"));
  const kept = rows() === before;
  let one = false;
  try { db.raw.prepare("INSERT INTO owner_notes (licence, person, taker, at) VALUES (1, 'pA', 'pB', ?)").run(now); one = true; } catch { one = false; }
  const idx = db.raw.prepare("SELECT name FROM sqlite_master WHERE type = 'index' AND tbl_name = 'owner_notes' AND name NOT LIKE 'sqlite_%' ORDER BY name").all().map(r => r.name).join();
  db.raw.exec(fs.readFileSync(path.join(SERVICE, "undo", "0058_owner_notes.sql"), "utf8"));
  const gone = db.raw.prepare("SELECT COUNT(*) AS n FROM sqlite_master WHERE name LIKE 'owner_notes%'").get().n === 0;
  checkFn(migs.includes("0058_owner_notes.sql") && kept && one && idx === "owner_notes_by_handle,owner_notes_by_licence,owner_notes_by_person,owner_notes_by_taker" && gone && rows() === before,
    "m21 0058 keeps every co-administrator's row whole and makes the table of lines telling who took an erased owner's licence, with its three"
    + " indexes (0072 adds the one by handle); its undo drops them and keeps every row: " + JSON.stringify({ kept, one, idx, gone }));
  /* Applied twice, as a deploy run again applies it: the second changes nothing and keeps every line. */
  const db2 = standInD1("");
  for (const f of migs.filter(x => x < "0059")) db2.raw.exec(fs.readFileSync(path.join(migDir, f), "utf8"));
  db2.raw.prepare("INSERT INTO owner_notes (licence, person, taker, at) VALUES (1, 'pA', 'pB', ?)").run(now);
  const shape = () => JSON.stringify([db2.raw.prepare("SELECT name, sql FROM sqlite_master WHERE tbl_name = 'owner_notes' ORDER BY name").all(),
    db2.raw.prepare("SELECT * FROM owner_notes").all()]);
  const first = shape();
  let again = "";
  try { db2.raw.exec(fs.readFileSync(path.join(migDir, "0058_owner_notes.sql"), "utf8")); } catch (e) { again = String(e && e.message || e); }
  checkFn(!again && shape() === first, "m21b 0058 applied a second time changes nothing and keeps every line: " + JSON.stringify({ again, same: shape() === first }));
}

/* m22: A STORE KEPT WHILE ITS PERSON'S SEAT IS HELD (0059_store_seat.sql) over a database just before it: a live store, one whose person's role
   was seen lost and one its person ended; its undo leaves nothing the count ended for a Worker that would post it unasked. */
async function storeSeatLegs(migDir, checkFn, migs, now) {
  const db = standInD1("");
  for (const f of migs.filter(x => x < "0059")) db.raw.exec(fs.readFileSync(path.join(migDir, f), "utf8"));
  const put = db.raw.prepare("INSERT INTO stores (rt, person, code, lead, licence, made_at, ended_at, role_gone_at) VALUES (?, 'p', 'c', ?, 1, ?, ?, ?)");
  put.run("a-live", "S1", now - 400 * DAY, 0, 0); put.run("b-lost", "S2", now - 400 * DAY, 0, now - 30 * DAY); put.run("c-over", "S3", now - 400 * DAY, now - DAY, 0);
  const rows = () => JSON.stringify(db.raw.prepare("SELECT rt, person, code, lead, licence, made_at, ended_at FROM stores ORDER BY rt").all());
  const before = rows();
  for (const f of migs.filter(x => x >= "0059")) db.raw.exec(fs.readFileSync(path.join(migDir, f), "utf8"));
  const kept = rows() === before, has = migs.includes("0059_store_seat.sql");
  const fresh = has && db.raw.prepare("SELECT COUNT(*) AS n FROM stores WHERE unseated_at = 0 AND trial_only = 0 AND role_gone_at = 0").get().n === 3;
  let undone = false, gone = false;
  if (has) {
    db.raw.prepare("UPDATE stores SET unseated_at = ?, ended_at = ? WHERE rt = 'b-lost'").run(now - 90 * DAY, now);
    db.raw.exec(fs.readFileSync(path.join(SERVICE, "undo", "0059_store_seat.sql"), "utf8"));
    undone = rows() === before;
    db.raw.exec(fs.readFileSync(path.join(SERVICE, "undo", "0059_store_seat_columns.sql"), "utf8"));
    undone = undone && rows() === before;
    gone = !db.raw.prepare("SELECT * FROM stores LIMIT 1").columns().some(c => c.name === "unseated_at" || c.name === "trial_only");
  }
  checkFn(has && kept && fresh && undone && gone, "m22 0059 starts every store with no count and as one whose person held a paid seat, and drops the moments a role's loss was seen;"
    + " its undo's first step makes a store the count ended live again and keeps one its person ended, and its last drops both columns: " + JSON.stringify({ has, kept, fresh, undone, gone }));
}
/* m23: THE LASTING RECORD OF A TEAM (0060_teams.sql) over a database just before it. t-01 has a newer door on a licence that has ended and an older one on a running
   one; t-02 and t-03 name one relay team, t-03's the newer; t-04's key names no person; t-05 ended there; t-06 waits on a whole order; t-07 has no leader. */
async function teamRecordLegs(migDir, checkFn, migs, now) {
  const db = standInD1(""), has = migs.includes("0060_teams.sql");
  for (const f of migs.filter(x => x < "0060")) db.raw.exec(fs.readFileSync(path.join(migDir, f), "utf8"));
  const run = (sql, ...v) => db.raw.prepare(sql).run(...v);
  for (const [id, paid] of [[1, now + 90 * DAY], [2, now - DAY]]) run("INSERT INTO licences (id, key_hash, email_hash, org, seats, updates_until, paid_until) VALUES (?, ?, 'e', 'Acme Tools', 5, '2027-11-02', ?)", id, "k" + id, paid);
  for (const [lead, lic, person] of [["ka", 1, "pa"], ["kb", 2, "pb"], ["kc", 1, "pc"], ["kn", 1, null]]) run("INSERT INTO bindings (lead, licence, bound_at, seen_at, person) VALUES (?, ?, 1, 1, ?)", lead, lic, person);
  const doors = [[1, "ka", "t-01", "r1", 10], [2, "kb", "t-01", "r1b", 20], [1, "ka", "t-02", "r2", 10], [1, "kc", "t-03", "r2", 20], [1, "kn", "t-04", "r4", 10], [1, "ka", "t-05", "r5", 10]];
  for (const [l, k, t, rt, at] of doors) run("INSERT INTO doors (licence, lead, team, rt, url, key_id, box, at) VALUES (?, ?, ?, ?, 'https://r', 'i', 'b', ?)", l, k, t, rt, at);
  run("INSERT INTO teams_ended (licence, team, at) VALUES (1, 't-05', 77)");
  run("INSERT INTO move_orders (id, licence, team, rt, url, from_person, to_person, whole, at) VALUES ('o6', 1, 't-06', 'r6', 'https://r', 'pa', 'pc', 1, 5)");
  run("INSERT INTO teams_left (licence, team, rt, url, at) VALUES (1, 't-07', 'r7', 'https://r', 5)");
  run("INSERT INTO admin_acts (licence, act, actor, via, at) VALUES (1, 'team/leader', 'pa', 'owner', 3)");
  const acts = () => JSON.stringify(db.raw.prepare("SELECT * FROM admin_acts").all()), acts0 = acts();
  const orders = () => JSON.stringify(db.raw.prepare("SELECT id, licence, team, rt, from_person, to_person, whole, at FROM move_orders").all()), before = orders();
  for (const f of migs.filter(x => x >= "0060")) db.raw.exec(fs.readFileSync(path.join(migDir, f), "utf8"));
  const got = has ? db.raw.prepare("SELECT team, rt, person, licence, at, ended_at FROM teams ORDER BY team").all().map(r => [r.team, r.rt, r.person, r.licence, r.at, r.ended_at].join(" ")) : [];
  /* 0064: no record from before it says its leader ended the team. */
  const own = !migs.includes("0064_team_ended_own.sql") || db.raw.prepare("SELECT COUNT(*) AS n FROM teams WHERE ended_own <> 0").get().n === 0;
  const want = ["t-01 r1 pa 1  0", "t-03 r2 pc 1  0", "t-05   1  77", "t-06 r6 pa 1  0", "t-07 r7  1  0"];
  const says = has ? fs.readFileSync(path.join(migDir, "0060_teams.sql"), "utf8").split("\n").filter(l => /^-- +(SELECT COUNT|UNION SELECT)/.test(l)).map(l => l.slice(2)).join(" ") : "";
  let pairs = -1, undone = false;
  try { pairs = db.raw.prepare(says).get().pairs; } catch { pairs = -1; }
  if (has) {
    db.raw.exec(fs.readFileSync(path.join(SERVICE, "undo", "0060_teams.sql"), "utf8"));
    const cols = t => db.raw.prepare("SELECT * FROM " + t + " LIMIT 1").columns().map(c => c.name);
    undone = orders() === before && acts() === acts0 && !db.raw.prepare("SELECT 1 AS t FROM sqlite_master WHERE name = 'teams'").get()
      && !cols("move_orders").some(c => ["kept", "from_lead", "to_lead"].includes(c)) && !cols("move_desks").includes("added");
  }
  checkFn(has && JSON.stringify(got) === JSON.stringify(want) && pairs === 1 && undone && own, "m23 0060 records one row for each team that stood, its leader and licence from the door on a running licence, one of two teams naming"
    + " one relay team, a door whose key names nobody left to its next set, an ended team as ended with no relay team and, by 0064, with nobody named as ending it; the query its header gives counts that pair; its undo drops what it made and keeps every order and every act: "
    + JSON.stringify({ has, got, pairs, undone, own }));
}

/* m24: A KEY OF EACH COMPUTER'S OWN (0061_computers.sql) over a database just before it: one desk and one registered key. Then two computers under
   one leader's key and one under another's; the first key's proof is ended, and its binding taken away. */
async function computerLegs(migDir, checkFn, migs, now) {
  const db = standInD1(""), has = migs.includes("0061_computers.sql");
  for (const f of migs.filter(x => x < "0061")) db.raw.exec(fs.readFileSync(path.join(migDir, f), "utf8"));
  const run = (sql, ...v) => db.raw.prepare(sql).run(...v), all = sql => JSON.stringify(db.raw.prepare(sql).all());
  run("INSERT INTO licences (id, key_hash, email_hash, org, seats, updates_until, paid_until) VALUES (1, 'k1', 'e', 'Acme Tools', 5, '2027-11-02', ?)", now + DAY);
  for (const [lead, person] of [["ka", "pa"], ["kb", "pb"]]) run("INSERT INTO bindings (lead, licence, bound_at, seen_at, person, proved_at) VALUES (?, 1, 1, 1, ?, 5)", lead, person);
  run("INSERT INTO desk_keys (licence, person, desk_key, seen_at) VALUES (1, 'pa', 'd1', 7)");
  run("INSERT INTO proofs (lead, proof) VALUES ('ka', 'p1')");
  const shape = () => all("SELECT name, sql FROM sqlite_master WHERE name IN ('desk_keys', 'proofs') ORDER BY name").replace(/\"/g, "").replace(/\\/g, ""), before = shape();
  const kept = () => all("SELECT licence, person, desk_key, seen_at FROM desk_keys") + all("SELECT lead, proof FROM proofs"), rows = kept();
  let got = null, undone = false;
  if (has) {
    db.raw.exec(fs.readFileSync(path.join(migDir, "0061_computers.sql"), "utf8"));
    const start = [all("SELECT COUNT(*) AS n FROM computers"), all("SELECT fresh_at FROM desk_keys"), all("SELECT computer FROM proofs")].join("");
    for (const [key, person, lead, ended] of [["c1", "pa", "ka", 0], ["c2", "pa", "ka", 9], ["c3", "pb", "kb", 0]])
      run("INSERT INTO computers (key, person, lead, fresh_at, proved_at, seen_at, ended_at) VALUES (?, ?, ?, 5, 5, 5, ?)", key, person, lead, ended);
    const live = () => db.raw.prepare("SELECT key, proved_at, fresh_at FROM computers ORDER BY key").all().map(r => r.key + r.proved_at + r.fresh_at).join();
    run("UPDATE bindings SET proved_at = 0 WHERE lead = 'ka'");
    const ended = live();
    run("DELETE FROM bindings WHERE lead = 'ka'");
    got = { kept: kept() === rows, start, ended, gone: live() };
    db.raw.exec(fs.readFileSync(path.join(SERVICE, "undo", "0061_computers.sql"), "utf8"));
    undone = kept() === rows && shape().replace("proofs_by_lead", "proofs") === before && !db.raw.prepare("SELECT 1 AS t FROM sqlite_master WHERE name LIKE 'computers%'").get();
  }
  checkFn(has && got.kept && got.start === '[{"n":0}][{"fresh_at":0}][{"computer":""}]' && got.ended === "c100,c200,c355" && got.gone === "c200,c355" && undone,
    "m24 0061 starts with no computer, no desk fresh and the registered key under no computer; a leader's key whose proof ends ends its computers', one whose binding goes takes its standing ones, and"
    + " another key's stay; its undo leaves desk_keys and proofs as they were: " + JSON.stringify({ has, got, undone }));
}

/* m25: THE KEYS KEPT WITH EACH ACCOUNT (0062_store_keys.sql) over a database just before it, with a store of each sort. */
async function storeKeyLegs(migDir, checkFn, migs, now) {
  const db = standInD1(""), file = "0062_store_keys.sql", has = migs.includes(file);
  for (const f of migs.filter(x => x < "0062")) db.raw.exec(fs.readFileSync(path.join(migDir, f), "utf8"));
  const run = (sql, ...v) => db.raw.prepare(sql).run(...v), all = sql => JSON.stringify(db.raw.prepare(sql).all());
  run("INSERT INTO licences (id, key_hash, email_hash, org, seats, updates_until, paid_until) VALUES (1, 'k1', 'e', 'Acme Tools', 5, '2027-11-02', ?)", now + DAY);
  for (const [rt, licence] of [["r1", null], ["r2", 1]]) run("INSERT INTO stores (rt, person, code, lead, licence, made_at) VALUES (?, 'pa', 'c', 'S', ?, 5)", rt, licence);
  const shape = () => all("SELECT name, sql FROM sqlite_master WHERE tbl_name = 'stores' ORDER BY name"), before = shape();
  const kept = () => all("SELECT rt, person, code, lead, licence, made_at, ended_at, unseated_at, trial_only FROM stores ORDER BY rt"), rows = kept();
  let got = null, undone = false;
  if (has) {
    db.raw.exec(fs.readFileSync(path.join(migDir, file), "utf8"));
    const row = (kind, licence) => { try { run("INSERT INTO store_keys (person, kind, licence, rt, rev, sealed, sealed_by, at) VALUES ('pa', ?, ?, 'r', 1, 'x', 1, 1)", kind, licence); return 1; } catch { return 0; } };
    got = { kinds: all("SELECT rt, kind FROM stores ORDER BY rt"), kept: kept() === rows, none: all("SELECT COUNT(*) AS n FROM store_keys"),
      rows: [row("own", null), row("own", null), row("lead", null), row("company", 1), row("company", 1), row("company", 2), row("company", null), row("own", 1), row("team", null)].join("") };
    db.raw.exec(fs.readFileSync(path.join(SERVICE, "undo", file), "utf8"));
    undone = kept() === rows && shape() === before && !db.raw.prepare("SELECT 1 AS t FROM sqlite_master WHERE name LIKE 'store_key%'").get();
  }
  checkFn(has && got.kinds === '[{"rt":"r1","kind":"own"},{"rt":"r2","kind":"company"}]' && got.kept && got.none === '[{"n":0}]' && got.rows === "101101000" && undone,
    "m25 0062 gives each store its kind and starts with no keys kept; one row stands for a person and kind, a company one for each licence and none without; its undo leaves the stores as they were: "
    + JSON.stringify({ has, got, undone }));
}

/* m26: EACH TEAM'S KEY (0063_team_keys.sql) over a database just before it, with three teams and their members. */
async function teamKeyLegs(migDir, checkFn, migs, now) {
  const db = standInD1(""), file = "0063_team_keys.sql", has = migs.includes(file);
  for (const f of migs.filter(x => x < "0063")) db.raw.exec(fs.readFileSync(path.join(migDir, f), "utf8"));
  const run = (sql, ...v) => db.raw.prepare(sql).run(...v), all = sql => JSON.stringify(db.raw.prepare(sql).all());
  run("INSERT INTO licences (id, key_hash, email_hash, org, seats, updates_until, paid_until) VALUES (1, 'k1', 'e', 'Acme Tools', 5, '2027-11-02', ?)", now + DAY);
  for (const t of ["t1", "t2", "t3"]) run("INSERT INTO teams (team, rt, url, person, licence, at) VALUES (?, ?, 'u', 'pl', 1, 1)", t, "r" + t);
  for (const [person, lead, team] of [["pa", "pl", "t3"], ["pb", "pl", "t3"], ["pc", "pl", "t3"], ["pd", "pl", "t3"], ["pd", "po", "t3"]]) run("INSERT INTO admitted_by (licence, person, lead, team) VALUES (1, ?, ?, ?)", person, lead, team);
  const kept = () => all("SELECT * FROM teams ORDER BY team") + all("SELECT * FROM admitted_by ORDER BY person, lead"), rows = kept();
  const shape = () => all("SELECT name, sql FROM sqlite_master WHERE tbl_name IN ('teams', 'admitted_by') ORDER BY name"), before = shape();
  let got = null, undone = false;
  if (has) {
    db.raw.exec(fs.readFileSync(path.join(migDir, file), "utf8"));
    const none = all("SELECT COUNT(*) AS n FROM team_keys");
    for (const t of ["t1", "t2", "t3"]) { run("INSERT INTO team_keys (team, epoch, rev, sealed, sealed_by, at) VALUES (?, 1, 1, 'x', 1, 1)", t); run("INSERT INTO team_key_removed (team, desk_key) VALUES (?, 'd')", t); }
    for (const [t, p] of [["t1", "pa"], ["t2", "pa"], ["t3", "pa"], ["t3", "pb"], ["t3", "pc"], ["t3", "pd"]]) run("INSERT INTO team_key_people (team, person) VALUES (?, ?)", t, p);
    const is = () => db.raw.prepare("SELECT k.team AS t, (SELECT COUNT(*) FROM team_key_removed r WHERE r.team = k.team) AS r, (SELECT group_concat(person, '') FROM (SELECT person FROM team_key_people p WHERE p.team = k.team ORDER BY person)) AS p FROM team_keys k ORDER BY k.team")
      .all().map(r => r.t + r.r + (r.p || "")).join(), rest = t => all("SELECT COUNT(*) AS n FROM team_key_people WHERE team = '" + t + "'");
    db.raw.exec("BEGIN");
    run("UPDATE teams SET licence = 1, person = NULL WHERE team = 't3'"); const same = is();
    run("UPDATE teams SET ended_at = 5 WHERE team = 't1'"); run("UPDATE teams SET licence = NULL WHERE team = 't2'"); const gone = is() + rest("t1") + rest("t2");
    run("UPDATE admitted_by SET lead = 'left:t3' WHERE person = 'pa'"); const led = is();
    run("DELETE FROM admitted_by WHERE person = 'pa'"); run("UPDATE admitted_by SET team = NULL WHERE person = 'pb'"); run("UPDATE admitted_by SET team = 't9' WHERE person = 'pc'");
    run("DELETE FROM admitted_by WHERE person = 'pd' AND lead = 'po'"); const struck = is();
    db.raw.exec("ROLLBACK");
    got = { none, same, gone, led, struck };
    db.raw.exec(fs.readFileSync(path.join(SERVICE, "undo", file), "utf8"));
    undone = kept() === rows && shape() === before && !db.raw.prepare("SELECT 1 AS t FROM sqlite_master WHERE name LIKE 'team_key%'").get();
  }
  checkFn(has && got.none === '[{"n":0}]' && got.same === "t11pa,t21pa,t31papbpcpd" && got.gone === 't31papbpcpd[{"n":0}][{"n":0}]' && got.led === "t31papbpcpd" && got.struck === "t31pd" && undone,
    "m26 0063 starts with no team's key; one goes with its lists as its team ends or is left on no licence, and a person is struck as their admission to that team goes or names another, one admitted to it twice only"
    + " once neither does, and never for a leader gone; its undo leaves teams and admitted_by as they were: " + JSON.stringify({ has, got, undone }));
}

/* m27: EACH TEAM'S SEALED NAME (0065_team_names.sql) over a database just before it, a name in plain in every place that once had one. */
async function teamNameLegs(migDir, checkFn, migs) {
  const db = standInD1(""), file = "0065_team_names.sql", has = migs.includes(file), NAME = "Lantern quay";
  for (const f of migs.filter(x => x < "0065")) db.raw.exec(fs.readFileSync(path.join(migDir, f), "utf8"));
  const run = (sql, ...v) => db.raw.prepare(sql).run(...v), TABLES = ["teams", "doors", "teams_left", "move_orders", "move_ended", "move_kept"];
  const rows = () => JSON.stringify(TABLES.map(t => db.raw.prepare("SELECT * FROM " + t + " ORDER BY 1, 2").all())), bare = s => s.split(JSON.stringify(NAME)).join("null").split(',\\"label\\":\\"' + NAME + '\\"').join("");
  run("INSERT INTO licences (id, key_hash, email_hash, org, seats, updates_until, paid_until) VALUES (1, 'k1', 'e', 'Acme Tools', 5, '2027-11-02', 9)");
  for (const t of ["t1", "t2", "t3"]) run("INSERT INTO teams (team, rt, url, person, licence, at) VALUES (?, ?, 'u', 'pl', 1, 1)", t, "r" + t);
  for (const [t, label] of [["t1", NAME], ["t2", null]]) {
    run("INSERT INTO doors (licence, lead, team, rt, url, key_id, box, at, label) VALUES (1, 'k', ?, ?, 'u', 'i', 'b', 1, ?)", t, "r" + t, label);
    run("INSERT INTO teams_left (licence, team, rt, url, label, at) VALUES (1, ?, ?, 'u', ?, 1)", t, "r" + t, label);
    run("INSERT INTO move_orders (id, licence, team, rt, url, to_person, label, whole, at) VALUES (?, 1, ?, ?, 'u', 'pb', ?, 1, 1)", "o" + t, t, "r" + t, label);
    run("INSERT INTO move_ended (id, licence, team, from_person, to_person, label, whole, how, leads, at) VALUES (?, 1, ?, 'pl', 'pb', ?, 1, 'back', 1, 1)", "e" + t, t, label);
    run("INSERT INTO move_kept (id, kind, person, lead, team, data) VALUES (?, 'door', NULL, 'k', ?, ?)", "o" + t, t, JSON.stringify(label ? { rt: "r" + t, at: 1, label } : { rt: "r" + t, at: 1 }));
  }
  const before = rows(), shape = () => JSON.stringify(db.raw.prepare("SELECT name, sql FROM sqlite_master ORDER BY name").all()), was = shape();
  let got = null;
  if (has) {
    db.raw.exec(fs.readFileSync(path.join(migDir, file), "utf8"));
    const after = rows(), named = () => db.raw.prepare("SELECT group_concat(team) AS t FROM team_names").get().t;
    for (const t of ["t1", "t2", "t3"]) run("INSERT INTO team_names (team, sealed, sealed_by, at) VALUES (?, 'x', 1, 1)", t);
    db.raw.exec("BEGIN");
    run("UPDATE teams SET person = NULL WHERE team = 't3'"); const kept = named();
    run("UPDATE teams SET ended_at = 5 WHERE team = 't1'"); const ended = named();
    run("UPDATE teams SET licence = NULL WHERE team = 't2'"); const left = named();
    db.raw.exec("ROLLBACK");
    db.raw.exec(fs.readFileSync(path.join(SERVICE, "undo", file), "utf8"));
    got = { clear: before.includes(NAME) && !after.includes(NAME) && after === bare(before), kept, ended, left, undone: shape() === was && rows() === after };
  }
  checkFn(has && JSON.stringify(got) === JSON.stringify({ clear: true, kept: "t1,t2,t3", ended: "t2,t3", left: "t3", undone: true }),
    "m27 0065 empties every place that held a team's name in plain and changes nothing else; a team's sealed name goes as its team ends or is left on no licence, and not for a leader gone; its undo leaves the rest as it stood: " + JSON.stringify({ has, got }));
}

/* m28: AN ADMINISTRATOR'S ORDERS ON A TEAM'S MEMBERS (0066_people_orders.sql) over a database just before it. */
async function peopleOrderLegs(migDir, checkFn, migs) {
  const db = standInD1(""), file = "0066_people_orders.sql", has = migs.includes(file);
  for (const f of migs.filter(x => x < "0066")) db.raw.exec(fs.readFileSync(path.join(migDir, f), "utf8"));
  const run = (sql, ...v) => db.raw.prepare(sql).run(...v), shape = () => JSON.stringify(db.raw.prepare("SELECT name, sql FROM sqlite_master ORDER BY name").all()), was = shape();
  let got = null;
  if (has) {
    db.raw.exec(fs.readFileSync(path.join(migDir, file), "utf8"));
    const put = (id, team, person, kind) => run("INSERT INTO people_orders (id, licence, team, person, kind, by, at) VALUES (?, 1, ?, ?, ?, 'pa', 1)", id, team, person, kind);
    const no = f => { try { f(); return "taken"; } catch { return "refused"; } };
    put("o1", "t1", "p1", "off"); put("o2", "t2", "p1", "on");
    got = { twice: no(() => put("o3", "t1", "p1", "on")), kind: no(() => put("o4", "t1", "p2", "out")), row: db.raw.prepare("SELECT done_at + quiet AS n FROM people_orders WHERE id = 'o1'").get().n };
    db.raw.exec(fs.readFileSync(path.join(SERVICE, "undo", file), "utf8"));
    got.undone = shape() === was;
  }
  checkFn(has && JSON.stringify(got) === JSON.stringify({ twice: "refused", kind: "refused", row: 0, undone: true }),
    "m28 0066 holds one order for a person at a team, to be let in or taken off, waiting until said done; its undo leaves the rest as it stood: " + JSON.stringify({ has, got }));
}

/* m29: A MOVE BY A LEADER'S INVITATION (0067_invited_moves.sql) over a database just before it, an administrator's move in it. */
async function invitedMoveLegs(migDir, checkFn, migs) {
  const db = standInD1(""), file = "0067_invited_moves.sql", has = migs.includes(file);
  for (const f of migs.filter(x => x < "0067")) db.raw.exec(fs.readFileSync(path.join(migDir, f), "utf8"));
  const shape = () => JSON.stringify(db.raw.prepare("SELECT name, sql FROM sqlite_master ORDER BY name").all()), was = shape(), tables = ["people_orders", "move_orders"];
  db.raw.exec("INSERT INTO people_orders (id, licence, team, person, kind, by, at) VALUES ('o1', 1, 't1', 'p1', 'off', 'pa', 1)");
  db.raw.exec("INSERT INTO move_orders (id, licence, team, rt, url, to_person, whole, at) VALUES ('m1', 1, 't1', 'r1', 'u', 'p2', 0, 1)");
  let got = null;
  if (has) {
    db.raw.exec(fs.readFileSync(path.join(migDir, file), "utf8"));
    const no = t => { try { db.raw.exec("UPDATE " + t + " SET invited = 2"); return "taken"; } catch { return "refused"; } };
    got = { before: tables.map(t => db.raw.prepare("SELECT SUM(invited) AS n FROM " + t).get().n).join(), other: tables.map(no).join() };
    db.raw.exec(fs.readFileSync(path.join(SERVICE, "undo", file), "utf8"));
    got.undone = shape() === was;
  }
  checkFn(has && JSON.stringify(got) === JSON.stringify({ before: "0,0", other: "refused,refused", undone: true }),
    "m29 0067 marks a move by a leader's invitation on both rows it writes, none from before, and its undo leaves the rest as it stood: " + JSON.stringify({ has, got }));
}

/* m30: WHEN A PERSON WAS PUT ON A TEAM (0068_placed_at.sql) over a database just before it, an admission and one an order kept in it. */
async function placedLegs(migDir, checkFn, migs) {
  const db = standInD1(""), file = "0068_placed_at.sql", has = migs.includes(file);
  for (const f of migs.filter(x => x < "0068")) db.raw.exec(fs.readFileSync(path.join(migDir, f), "utf8"));
  const shape = () => JSON.stringify(db.raw.prepare("SELECT name, sql FROM sqlite_master ORDER BY name").all()), was = shape();
  const rows = () => JSON.stringify(["SELECT licence, person, lead, team FROM admitted_by", "SELECT id, kind, person, lead, team, data FROM move_kept"].map(q => db.raw.prepare(q).all()));
  db.raw.exec("INSERT INTO licences (key_hash, email_hash, org, seats, updates_until, paid_until) VALUES ('k', 'e', 'Acme Tools', 2, '2027-11-02', 9)");
  db.raw.exec("INSERT INTO admitted_by (licence, person, lead, team) VALUES (1, 'p1', 'p2', 't1')");
  db.raw.exec("INSERT INTO move_kept (id, kind, person, lead, team) VALUES ('m1', 'admit', 'p1', 'p2', 't1')");
  const held = rows();
  let got = null;
  if (has) {
    db.raw.exec(fs.readFileSync(path.join(migDir, file), "utf8"));
    got = { times: ["admitted_by", "move_kept"].map(t => db.raw.prepare("SELECT placed_at AS n FROM " + t).get().n).join(), kept: rows() === held };
    db.raw.exec(fs.readFileSync(path.join(SERVICE, "undo", file), "utf8"));
    got.undone = shape() === was && rows() === held;
  }
  checkFn(has && JSON.stringify(got) === JSON.stringify({ times: "0,0", kept: true, undone: true }),
    "m30 0068 keeps no time for an admission or a kept one from before, takes none away, and its undo leaves the rest as it stood: " + JSON.stringify({ has, got }));
}

/* m31: THE INVITATION'S EMAIL (0069_invite_mail.sql) over a database just before it, an invitation and a licence in it. */
async function mailLegs(migDir, checkFn, migs) {
  const db = standInD1(""), file = "0069_invite_mail.sql", has = migs.includes(file);
  for (const f of migs.filter(x => x < "0069")) db.raw.exec(fs.readFileSync(path.join(migDir, f), "utf8"));
  const shape = () => JSON.stringify(db.raw.prepare("SELECT name, sql FROM sqlite_master ORDER BY name").all()), was = shape();
  db.raw.exec("INSERT INTO licences (key_hash, email_hash, org, seats, updates_until, paid_until) VALUES ('k', 'e', 'Acme Tools', 2, '2027-11-02', 9)");
  db.raw.exec("INSERT INTO invites (licence, address, lead, team, at) VALUES (1, 'a', 'p2', 't1', 5)");
  let got = null;
  if (has) {
    db.raw.exec(fs.readFileSync(path.join(migDir, file), "utf8"));
    const no = sql => { try { db.raw.exec(sql); return "taken"; } catch { return "refused"; } };
    const count = "INSERT INTO mail_counts (bucket, day, n) VALUES ('to:a', 1, 1)";
    got = { invite: JSON.stringify(db.raw.prepare("SELECT mail, mail_at, at FROM invites").get()), domains: db.raw.prepare("SELECT mail_domains AS d FROM licences").get().d,
      said: no("UPDATE invites SET mail = 'delivered'"), once: no(count), twice: no(count) };
    db.raw.exec(fs.readFileSync(path.join(SERVICE, "undo", file), "utf8"));
    got.undone = shape() === was;
  }
  checkFn(has && JSON.stringify(got) === JSON.stringify({ invite: '{"mail":null,"mail_at":0,"at":5}', domains: null, said: "refused", once: "taken", twice: "refused", undone: true }),
    "m31 0069 says nothing of an email for an invitation from before and opens no domain; a day's counts are one a bucket, and its undo leaves the rest as it stood: " + JSON.stringify({ has, got }));
}

/* m33: A CATALOG OFFERED TO ANOTHER LEADER'S TEAM (0070_catalog_offers.sql) over a database just before it: its triggers end an offer whose author's key
   is freed or whose team changes leader, an accepted one alone is told to the relay, and its undo leaves the rest as it stood. */
async function offerLegs(migDir, checkFn, migs) {
  const db = standInD1(""), file = "0070_catalog_offers.sql", has = migs.includes(file);
  for (const f of migs.filter(x => x < "0070")) db.raw.exec(fs.readFileSync(path.join(migDir, f), "utf8"));
  const shape = () => JSON.stringify(db.raw.prepare("SELECT name, sql FROM sqlite_master ORDER BY name").all()), was = shape();
  db.raw.exec("INSERT INTO licences (key_hash, email_hash, org, seats, updates_until, paid_until) VALUES ('k', 'e', 'Acme Tools', 2, '2027-11-02', 9)");
  for (const t of ["t1", "t2", "t3", "t4"]) db.raw.exec("INSERT INTO teams (team, rt, url, person, licence, at) VALUES ('" + t + "', 'r" + t + "', 'u', 'p2', 1, 1)");
  let got = null;
  if (has) {
    db.raw.exec(fs.readFileSync(path.join(migDir, file), "utf8"));
    const put = (id, author, team, on) => db.raw.exec("INSERT INTO catalog_offers (id, licence, catalog, sealed, sealed_by, author, author_person, box, team, via, at, accepted_at) VALUES ('" + [id, 1, "lamps", "x", 1, author, "p-" + author, "b", team, "author", 1, on].join("', '") + "')");
    put("o1", "a1", "t1", 2); put("o2", "a1", "t2", 0); put("o3", "a2", "t3", 2); put("o5", "a5", "t4", 2);
    let twice = "taken";
    try { put("o4", "a2", "t1", 0); } catch { twice = "refused"; }
    db.raw.exec("INSERT INTO freed_desks (licence, desk_key, at, until) VALUES (1, 'a1', 5, 9)");
    db.raw.exec("UPDATE teams SET person = 'p3' WHERE team = 't3'");
    db.raw.exec("INSERT INTO lead_names (licence, person, named_by, at) VALUES (1, 'p-a5', 'p2', 1)"); db.raw.exec("DELETE FROM lead_names WHERE person = 'p-a5'");
    got = { twice, by: db.raw.prepare("SELECT id, ended_by AS b FROM catalog_offers ORDER BY id").all().map(r => r.id + " " + r.b).join(), told: db.raw.prepare("SELECT id FROM author_ends ORDER BY id").all().map(r => r.id).join() };
    db.raw.exec(fs.readFileSync(path.join(SERVICE, "undo", file), "utf8"));
    got.undone = shape() === was;
  }
  checkFn(has && JSON.stringify(got) === JSON.stringify({ twice: "refused", by: "o1 key,o2 key,o3 team,o5 role", told: "o1,o3,o5", undone: true }),
    "m33 0070 holds one standing offer a team and catalog, ends one whose author's key is freed or who leads no more, or whose team changes leader, tells the relay of an accepted one alone, and its undo leaves the rest as it stood: " + JSON.stringify({ has, got }));
}
/* m35: AN INVITATION DECLINED, AND THE MEMBER KEYS GONE (0074_declined_invites.sql) over a database just before it: one from before is open, a freed key is
   told to its relay team with no member key's table to read, and its undo leaves the rest as it stood. */
async function declinedLegs(migDir, checkFn, migs) {
  const db = standInD1(""), file = "0074_declined_invites.sql", has = migs.includes(file);
  for (const f of migs.filter(x => x < "0074")) db.raw.exec(fs.readFileSync(path.join(migDir, f), "utf8"));
  const shape = () => JSON.stringify(db.raw.prepare("SELECT name, sql FROM sqlite_master ORDER BY name").all()), was = shape();
  db.raw.exec("INSERT INTO licences (key_hash, email_hash, org, seats, updates_until, paid_until) VALUES ('k', 'e', 'Acme Tools', 2, '2027-11-02', 9)");
  db.raw.exec("INSERT INTO invites (licence, address, lead, team, at) VALUES (1, 'a1', 'p2', 't1', 5)");
  db.raw.exec("INSERT INTO bindings (lead, licence, bound_at, seen_at, person) VALUES ('k1', 1, 1, 1, 'p1')");
  db.raw.exec("INSERT INTO doors (licence, lead, team, rt, url, key_id, box, at) VALUES (1, 'k1', 't1', 'r1', 'u', 'i', 'b', 1)");
  let got = null;
  if (has) {
    db.raw.exec(fs.readFileSync(path.join(migDir, file), "utf8"));
    db.raw.exec("INSERT INTO freed_desks (licence, desk_key, at, until) VALUES (1, 'd1', 5, 9)");
    db.raw.exec("UPDATE freed_desks SET at = 6");
    got = { open: db.raw.prepare("SELECT declined_at AS d FROM invites").get().d, table: db.raw.prepare("SELECT COUNT(*) AS n FROM sqlite_master WHERE sql LIKE '%member_keys%'").get().n,
      told: db.raw.prepare("SELECT rt || ' ' || desk_key || ' ' || at AS t FROM freed_notices").all().map(r => r.t).join() };
    db.raw.exec(fs.readFileSync(path.join(SERVICE, "undo", file), "utf8"));
    got.undone = shape() === was;
  }
  checkFn(has && JSON.stringify(got) === JSON.stringify({ open: 0, table: 0, told: "r1 d1 6", undone: true }),
    "m35 0074 says every invitation from before is open, takes the member keys' table away with nothing left that reads it, a freed key told to its relay team as before, and its undo leaves the rest as it stood: " + JSON.stringify({ has, got }));
}
/* m37: SOMEONE WHO LEFT A TEAM (0076_left_teams.sql) over a database just before it: an order from before says nobody left, and its undo leaves the rest as it stood. */
async function leftLegs(migDir, checkFn, migs) {
  const db = standInD1(""), file = "0076_left_teams.sql", has = migs.includes(file);
  for (const f of migs.filter(x => x < "0076")) db.raw.exec(fs.readFileSync(path.join(migDir, f), "utf8"));
  const shape = () => JSON.stringify(db.raw.prepare("SELECT name, sql FROM sqlite_master ORDER BY name").all()), was = shape(), rows = () => db.raw.prepare("SELECT id, kind, by, at FROM people_orders").all().map(r => Object.values(r).join(" ")).join();
  db.raw.exec("INSERT INTO people_orders (id, licence, team, person, kind, by, at) VALUES ('o1', 1, 't1', 'p1', 'off', 'p2', 5)");
  let got = null;
  if (has) {
    db.raw.exec(fs.readFileSync(path.join(migDir, file), "utf8"));
    got = { left: db.raw.prepare("SELECT left_at AS l FROM people_orders").get().l, kept: rows() };
    db.raw.exec(fs.readFileSync(path.join(SERVICE, "undo", file), "utf8"));
    got.undone = shape() === was && rows() === "o1 off p2 5";
  }
  checkFn(has && JSON.stringify(got) === JSON.stringify({ left: 0, kept: "o1 off p2 5", undone: true }), "m37 0076 says of no order from before that the person left, and its undo leaves the rest as it stood: " + JSON.stringify({ has, got }));
}
/* m38: A FREED KEY TOLD WITH NO DOOR (0078_freed_teams.sql) over a database just before it: a leader of a team with a door and one without. */
async function freedTeamsLegs(migDir, checkFn, migs) {
  const db = standInD1(""), file = "0078_freed_teams.sql", has = migs.includes(file);
  for (const f of migs.filter(x => x < "0078")) db.raw.exec(fs.readFileSync(path.join(migDir, f), "utf8"));
  const shape = () => JSON.stringify(db.raw.prepare("SELECT name, sql FROM sqlite_master ORDER BY name").all()), was = shape();
  db.raw.exec("INSERT INTO licences (key_hash, email_hash, org, seats, updates_until, paid_until) VALUES ('k', 'e', 'Acme Tools', 2, '2027-11-02', 9)");
  db.raw.exec("INSERT INTO bindings (lead, licence, bound_at, seen_at, person) VALUES ('k1', 1, 1, 1, 'p1')");
  db.raw.exec("INSERT INTO doors (licence, lead, team, rt, url, key_id, box, at) VALUES (1, 'k1', 't1', 'r1', 'u', 'i', 'b', 1)");
  db.raw.exec("INSERT INTO teams (team, rt, url, person, licence, at) VALUES ('t1', 'r1', 'u', 'p1', 1, 1), ('t2', 'r2', 'u', 'p1', 1, 1), ('t3', 'r3', 'u', 'p2', 1, 1)");
  let got = null;
  const told = at => { db.raw.exec("DELETE FROM freed_notices; DELETE FROM freed_desks"); db.raw.exec("INSERT INTO freed_desks (licence, desk_key, at, until) VALUES (1, 'k1', " + at + ", 9)");
    db.raw.exec("UPDATE freed_desks SET at = at + 1"); return db.raw.prepare("SELECT rt || ' ' || desk_key || ' ' || at AS t FROM freed_notices ORDER BY rt").all().map(r => r.t).join(); };
  if (has) {
    const first = told(3);
    db.raw.exec(fs.readFileSync(path.join(migDir, file), "utf8"));
    got = { first, told: told(5) };
    db.raw.exec(fs.readFileSync(path.join(SERVICE, "undo", file), "utf8"));
    Object.assign(got, { back: told(7), undone: shape() === was });
  }
  checkFn(has && JSON.stringify(got) === JSON.stringify({ first: "r1 k1 4", told: "r1 k1 6,r2 k1 6", back: "r1 k1 8", undone: true }),
    "m38 0078 names a leader's freed key to their team whose door is closed as to the one with a door, each once, and to no other leader's, and its undo leaves the rest as it stood: " + JSON.stringify({ has, got }));
}
/* m39: A LEAD REMOVED (0081_removed_leads.sql) over a database just before it, one notice waiting in it. */
async function removedLeadsLegs(migDir, checkFn, migs) {
  const db = standInD1(""), file = "0081_removed_leads.sql", has = migs.includes(file);
  for (const f of migs.filter(x => x < "0081")) db.raw.exec(fs.readFileSync(path.join(migDir, f), "utf8"));
  const shape = () => JSON.stringify(db.raw.prepare("SELECT name, sql FROM sqlite_master ORDER BY name").all()), was = shape();
  db.raw.exec("INSERT INTO licences (key_hash, email_hash, org, seats, updates_until, paid_until) VALUES ('k', 'e', 'Acme Tools', 2, '2027-11-02', 9)");
  db.raw.exec("INSERT INTO bindings (lead, licence, bound_at, seen_at, person) VALUES ('k1', 1, 1, 1, 'p1'), ('k2', 1, 1, 1, 'p1')");
  db.raw.exec("INSERT INTO teams (team, rt, url, person, licence, at) VALUES ('t1', 'r1', 'u', 'p1', 1, 1)");
  db.raw.exec("INSERT INTO doors (licence, lead, team, rt, url, key_id, box, at) VALUES (1, 'k1', 't1', 'r1', 'u', 'i', 'b', 3)");
  db.raw.exec("INSERT INTO freed_desks (licence, desk_key, at, until) VALUES (1, 'k1', 5, 9)");
  let got = null;
  if (has) {
    db.raw.exec(fs.readFileSync(path.join(migDir, file), "utf8"));
    db.raw.exec("INSERT INTO freed_desks (licence, desk_key, at, until) VALUES (1, 'k2', 6, 9)");
    got = { rows: db.raw.prepare("SELECT desk_key || ' ' || at || ' ' || removed || ' ' || back AS t FROM freed_notices ORDER BY desk_key").all().map(r => r.t).join() };
    /* The team's last word on its leader follows what is queued for it, the later of the two. */
    const word = () => db.raw.prepare("SELECT removed FROM teams WHERE team = 't1'").get().removed, set = (c, v) => db.raw.prepare("UPDATE freed_notices SET " + c + " = ? WHERE desk_key = 'k1'").run(v);
    /* And of the keys the team's doors were set under, each alone, when any other freeing last named it: no key it was not set under counts. */
    const named = () => db.raw.prepare("SELECT lead || ' ' || at || ' ' || named || ' ' || removed AS t FROM team_leads WHERE rt = 'r1' ORDER BY lead").all().map(r => r.t).join();
    got.named = [named(), db.raw.exec("UPDATE freed_desks SET at = 7 WHERE desk_key = 'k1'") || named()].join(" / ");
    /* A team none of whose keys was kept keeps the ones its leader is told removed on, and says whether they went to another licence. */
    db.raw.exec("INSERT INTO teams (team, rt, url, person, licence, at) VALUES ('t2', 'r2', 'u', 'p1', 1, 1)");
    db.raw.exec("INSERT INTO freed_notices (rt, url, lead, licence, desk_key, at, removed, moved) VALUES ('r2', 'u', 'k1', 1, 'k1', 5, 5, 1), ('r2', 'u', 'k2', 1, 'k2', 6, 0, 0)");
    db.raw.exec("UPDATE freed_notices SET at = 7, removed = 7, moved = 1 WHERE rt = 'r2' AND desk_key = 'k2'");
    got.unkept = db.raw.prepare("SELECT group_concat(l.lead || ' ' || l.at || ' ' || l.removed) || ' / ' || t.removed || ' ' || t.moved AS t FROM team_leads l JOIN teams t ON t.rt = l.rt WHERE l.rt = 'r2'").get().t;
    db.raw.exec("DELETE FROM freed_notices WHERE rt = 'r2'");
    got.words = [word(), set("removed", 7) && word(), set("back", 8) && word(), set("removed", 6) && word(), set("removed", 9) && word()].join();
    db.raw.exec(fs.readFileSync(path.join(SERVICE, "undo", file), "utf8"));
    Object.assign(got, { undone: shape() === was, left: db.raw.prepare("SELECT COUNT(*) AS n FROM freed_notices").get().n });
  }
  checkFn(has && JSON.stringify(got) === JSON.stringify({ rows: "k1 5 0 0,k2 6 0 0", named: "k1 3 0 0 / k1 3 7 0", unkept: "k1 0 5,k2 0 7 / 7 1", words: "0,7,-8,-8,9", undone: true, left: 2 }),
    "m39 0081 says of no freed key from before, nor of one the triggers name after it, that its person was removed, keeps on the team's record the later of a removal and a role given back, and the keys told it where none was kept, and its undo leaves the rest as it stood: " + JSON.stringify({ has, got }));
}
/* m40: WHOSE FIGURES TEAM LEADERS SEE (0082_stats_people.sql) over a database just before it. */
async function statsPeopleLegs(migDir, checkFn, migs) {
  const db = standInD1(""), file = "0082_stats_people.sql", has = migs.includes(file);
  for (const f of migs.filter(x => x < "0082")) db.raw.exec(fs.readFileSync(path.join(migDir, f), "utf8"));
  const shape = () => JSON.stringify(db.raw.prepare("SELECT name, sql FROM sqlite_master ORDER BY name").all()), was = shape();
  db.raw.exec("INSERT INTO licences (key_hash, email_hash, org, seats, updates_until, paid_until) VALUES ('k', 'e', 'Acme Tools', 2, '2027-11-02', 9)");
  let got = null;
  if (has) {
    db.raw.exec(fs.readFileSync(path.join(migDir, file), "utf8"));
    db.raw.exec("INSERT INTO licences (key_hash, email_hash, org, seats, updates_until, paid_until) VALUES ('l', 'f', 'Acme Tools', 2, '2027-11-02', 9)");
    let other = "taken";
    try { db.raw.exec("UPDATE licences SET stats_people = 2"); } catch { other = "refused"; }
    got = { rows: db.raw.prepare("SELECT group_concat(stats_people) AS t FROM licences").get().t, other };
    db.raw.exec(fs.readFileSync(path.join(SERVICE, "undo", file), "utf8"));
    Object.assign(got, { undone: shape() === was, left: db.raw.prepare("SELECT COUNT(*) AS n FROM licences").get().n });
    /* A database made from schema.sql keeps the comments in its table's text, which SQLite cuts at a comma when it drops the last column. */
    const made = standInD1(SCHEMA), names = () => made.raw.prepare("PRAGMA table_info(licences)").all().map(c => c.name), held = names();
    let fresh = "undone";
    try { made.raw.exec(fs.readFileSync(path.join(SERVICE, "undo", file), "utf8")); } catch (e) { fresh = String(e.message); }
    got.fresh = fresh === "undone" && names().join() !== held.filter(n => n !== "stats_people").join() ? "other columns" : fresh;
  }
  checkFn(has && JSON.stringify(got) === JSON.stringify({ rows: "1,1", other: "refused", undone: true, left: 2, fresh: "undone" }),
    "m40 0082 shows each person on every licence, one from before and one made after, takes no third choice, and its undo leaves the rest as it stood, on a database made from schema.sql too: " + JSON.stringify({ has, got }));
}
/* m32: A REMOVAL HEARD OF LATE (0071_removals.sql) over a database just before it, an admission and one an order kept in it. */
async function removalLegs(migDir, checkFn, migs) {
  const db = standInD1(""), file = "0071_removals.sql", has = migs.includes(file), tables = ["admitted_by", "move_kept"];
  for (const f of migs.filter(x => x < "0071")) db.raw.exec(fs.readFileSync(path.join(migDir, f), "utf8"));
  const shape = () => JSON.stringify(db.raw.prepare("SELECT name, sql FROM sqlite_master ORDER BY name").all()), was = shape();
  const rows = () => JSON.stringify(tables.map(t => db.raw.prepare("SELECT person, lead, team, placed_at FROM " + t).all()));
  db.raw.exec("INSERT INTO licences (key_hash, email_hash, org, seats, updates_until, paid_until) VALUES ('k', 'e', 'Acme Tools', 2, '2027-11-02', 9)");
  db.raw.exec("INSERT INTO admitted_by (licence, person, lead, team, placed_at) VALUES (1, 'p1', 'p2', 't1', 5)");
  db.raw.exec("INSERT INTO move_kept (id, kind, person, lead, team, placed_at) VALUES ('m1', 'admit', 'p1', 'p2', 't1', 7)");
  const held = rows();
  let got = null;
  if (has) {
    db.raw.exec(fs.readFileSync(path.join(migDir, file), "utf8"));
    got = { put: tables.map(t => JSON.stringify(db.raw.prepare("SELECT put_at, came_from FROM " + t).get())).join(), kept: rows() === held };
    db.raw.exec(fs.readFileSync(path.join(SERVICE, "undo", file), "utf8"));
    got.undone = shape() === was && rows() === held;
  }
  checkFn(has && JSON.stringify(got) === JSON.stringify({ put: '{"put_at":5,"came_from":null},{"put_at":7,"came_from":null}', kept: true, undone: true }),
    "m32 0071 dates the act that put each admission there, kept ones too, as it was placed, says none came from another leader, and its undo leaves the rest as it stood: " + JSON.stringify({ has, got }));
}
/* m36: A PERSON'S PICTURE (0073_pictures.sql) over a database just before it, one person in it. */
async function pictureLegs(migDir, checkFn, migs) {
  const db = standInD1(""), file = "0073_pictures.sql", has = migs.includes(file);
  for (const f of migs.filter(x => x < "0073")) db.raw.exec(fs.readFileSync(path.join(migDir, f), "utf8"));
  const shape = () => JSON.stringify(db.raw.prepare("SELECT name, sql FROM sqlite_master ORDER BY name").all()), was = shape();
  const row = () => JSON.stringify(db.raw.prepare("SELECT name, address FROM persons WHERE person = 'p1'").get());
  db.raw.exec("INSERT INTO persons (person, provider, code, made, name, address) VALUES ('p1', 'microsoft', 'c1', 1, 'Cora Vane', 'cora@example.com')");
  const held = row();
  let got = null;
  if (has) {
    db.raw.exec(fs.readFileSync(path.join(migDir, file), "utf8"));
    const put = () => db.raw.exec("UPDATE persons SET name = 'Cora Vane', picture = 'aGk=', picture_hash = 'h', picture_at = 1 WHERE person = 'p1'");
    const pic = () => db.raw.prepare("SELECT picture, picture_hash, picture_at FROM persons WHERE person = 'p1'").get();
    put();
    db.raw.exec("UPDATE persons SET name = NULL WHERE person = 'p1'");
    const one = !!pic().picture;
    db.raw.exec("UPDATE persons SET address = NULL WHERE person = 'p1'");
    got = { whileNamed: one, gone: pic().picture === null && pic().picture_hash === null && pic().picture_at === null };
    put();
    db.raw.exec("UPDATE persons SET address = 'cora@example.com' WHERE person = 'p1'");
    db.raw.exec(fs.readFileSync(path.join(SERVICE, "undo", file), "utf8"));
    got.undone = shape() === was && row() === held;
  }
  checkFn(has && JSON.stringify(got) === JSON.stringify({ whileNamed: true, gone: true, undone: true }),
    "m36 0073 keeps a picture while a name or an address is kept, drops it when both are cleared, and its undo leaves the rest as it stood: " + JSON.stringify({ has, got }));
}

/* m34: AN OWNER WHO DOES NOT SIGN IN (0072_absent_owner.sql) over a database just before it, holding a transfer and a line telling who took a licence. */
async function absentLegs(migDir, checkFn, migs) {
  const db = standInD1(""), file = "0072_absent_owner.sql", has = migs.includes(file);
  for (const f of migs.filter(x => x < "0072")) db.raw.exec(fs.readFileSync(path.join(migDir, f), "utf8"));
  const shape = () => JSON.stringify(db.raw.prepare("SELECT name, sql FROM sqlite_master ORDER BY name").all()), was = shape();
  const rows = () => JSON.stringify([db.raw.prepare("SELECT licence, kind, to_person, void_at FROM ownership_moves WHERE kind = 'transfer'").all(), db.raw.prepare("SELECT licence, person, taker, at FROM owner_notes").all()]);
  db.raw.exec("INSERT INTO ownership_moves (licence, kind, from_person, to_person, asked_at) VALUES (1, 'transfer', 'p1', 'p2', 5)");
  db.raw.exec("INSERT INTO owner_notes (licence, person, taker, at) VALUES (1, 'p3', 'p2', 5)");
  const held = rows();
  let got = null;
  if (has) {
    db.raw.exec(fs.readFileSync(path.join(migDir, file), "utf8"));
    got = { mail: db.raw.prepare("SELECT mail, lang, week_at FROM ownership_moves").get(), kind: db.raw.prepare("SELECT kind FROM owner_notes").get().kind, kept: rows() === held };
    db.raw.exec("INSERT INTO ownership_moves (licence, kind, from_person, to_person, asked_at, week_at, mail, lang) VALUES (2, 'request', 'p1', 'p2', 7, 7, 'sent', 'en')");
    db.raw.exec("INSERT INTO owner_notes (licence, person, taker, at, kind) VALUES (2, 'p1', 'p2', 7, 'passed')");
    db.raw.exec(fs.readFileSync(path.join(SERVICE, "undo", file), "utf8"));
    got.undone = shape() === was && rows() === held && db.raw.prepare("SELECT void_at AS v FROM ownership_moves WHERE licence = 2").get().v === 7;
  }
  checkFn(has && JSON.stringify(got) === JSON.stringify({ mail: { mail: null, lang: null, week_at: null }, kind: "take", kept: true, undone: true }),
    "m34 0072 says nothing of an email for a move from before and calls a line told before a taking; its undo voids an open request, forgets its lines and leaves the rest as it stood: " + JSON.stringify({ has, got }));
}

const PLANTS = [
  { name: "invoiced-backfill", reds: ["m2"], file: "0010_paddle.sql",
    from: "UPDATE licences SET invoiced_until = paid_until, invoiced_updates_until = updates_until WHERE trial_ends IS NULL;", to: "" },
  { name: "invoiced-trials-null", reds: ["m2"], file: "0010_paddle.sql",
    from: "WHERE trial_ends IS NULL;", to: ";" },
  { name: "org-desks-one", reds: ["m2"], file: "0013_team_own.sql",
    from: "UPDATE licences SET org_desks = 1;", to: "" },
  { name: "lead-names-backfill", reds: ["m3"], file: "0013_team_own.sql",
    from: "INSERT INTO lead_names (licence, person, named_by, at)\n  SELECT s.licence, s.person, COALESCE(l.owner, 'migration'), CAST(strftime('%s', 'now') AS INTEGER) * 1000 FROM seats s JOIN licences l ON l.id = s.licence\n  WHERE s.kind = 'lead' AND s.proved_at > 0 AND l.trial_ends IS NULL AND l.desk_only = 0 AND l.owner IS NOT s.person\n  ON CONFLICT DO NOTHING;", to: "" },
  { name: "lead-names-skip-owner", reds: ["m3"], file: "0013_team_own.sql",
    from: " AND l.owner IS NOT s.person", to: "" },
  { name: "removals-backfill", reds: ["m4", "m8"], file: "0016_erase.sql",
    from: "INSERT INTO removals (licence, person, kind, at)\n  SELECT s.licence, s.person, s.kind, CAST(strftime('%s', 'now') AS INTEGER) * 1000 FROM seats s JOIN licences l ON l.id = s.licence\n  WHERE s.proved_at = 0 AND l.owner IS NOT s.person\n  ON CONFLICT DO NOTHING;", to: "" },
  { name: "removals-skip-owner", reds: ["m4", "m8"], file: "0016_erase.sql",
    from: " AND l.owner IS NOT s.person", to: "" },
  { name: "orders-backfill-year", reds: ["m5"], file: "0016_erase.sql",
    from: `UPDATE orders SET revenue_year = MAX(\n  CAST(strftime('%Y', at / 1000, 'unixepoch') AS INTEGER) + CASE WHEN EXISTS (SELECT 1 FROM licences l WHERE l.id = orders.licence AND l.trial_ends IS NULL) THEN 0 ELSE 1 END,\n  COALESCE(\n    (SELECT CAST(strftime('%Y', l.paid_until / 1000, 'unixepoch') AS INTEGER) FROM licences l WHERE l.id = orders.licence AND l.trial_ends IS NULL),\n    (SELECT MAX(CAST(strftime('%Y', l.paid_until / 1000, 'unixepoch') AS INTEGER)) FROM licences l WHERE l.trial_ends IS NULL),\n    0\n  )\n) WHERE revenue_year IS NULL;`,
    to: "UPDATE orders SET revenue_year = CAST(strftime('%Y', at / 1000, 'unixepoch') AS INTEGER) + 1 WHERE revenue_year IS NULL;" },
  { name: "orders-backfill-max-all", reds: ["m5"], file: "0016_erase.sql",
    from: "    (SELECT MAX(CAST(strftime('%Y', l.paid_until / 1000, 'unixepoch') AS INTEGER)) FROM licences l WHERE l.trial_ends IS NULL),\n",
    to: "" },
  { name: "orders-backfill-licence", reds: ["m11"], file: "0016_erase.sql",
    from: "UPDATE orders SET licence = (SELECT l.id FROM licences l WHERE l.key_hash = orders.tag) WHERE licence IS NULL;",
    to: "" },
  { name: "erasure2-no-orders-overwrite", reds: ["m6"], file: "0020_erasure2.sql",
    from: "ALTER TABLE persons ADD COLUMN erased_at INTEGER NOT NULL DEFAULT 0;",
    to: "ALTER TABLE persons ADD COLUMN erased_at INTEGER NOT NULL DEFAULT 0;\nUPDATE orders SET revenue_year = 2029 WHERE revenue_year = CAST(strftime('%Y', at / 1000, 'unixepoch') AS INTEGER) + 1;" },
  { name: "attach-orders-licence", reds: ["m11"], file: "attach.mjs",
    from: "const orderLicence = () => [statement(q => \"UPDATE orders SET licence = \" + L(q) + \" WHERE tag = \" + q(o.tag) + \" AND run = \" + q(o.run) + \" AND licence IS NULL\")];",
    to: "const orderLicence = () => [];" },
  { name: "pay-renewal-orders-licence", reds: ["m11"], file: "pay.mjs",
    from: "statement(q => \"INSERT INTO orders (tag, run, at, licence) SELECT \" + q(k.tag) + \", \" + q(k.run) + \", \" + q(now) + \", \" + R(q, \"licence\")",
    to: "statement(q => \"INSERT INTO orders (tag, run, at) SELECT \" + q(k.tag) + \", \" + q(k.run) + \", \" + q(now)" },
  /* The one act's S1 (0021_person_names.sql): a migration that drops yesterday's rows, or marks every kept person vouched. */
  { name: "names-keep-rows", reds: ["m1", "m12"], file: "0021_person_names.sql",
    from: "ALTER TABLE persons ADD COLUMN name TEXT;", to: "DELETE FROM persons; ALTER TABLE persons ADD COLUMN name TEXT;" },
  { name: "names-vouched-null", reds: ["m12"], file: "0021_person_names.sql",
    from: "ALTER TABLE persons ADD COLUMN vouched INTEGER CHECK (vouched IN (0, 1));", to: "ALTER TABLE persons ADD COLUMN vouched INTEGER DEFAULT 1 CHECK (vouched IN (0, 1)); UPDATE persons SET vouched = 1;" },
  { name: "co-admins-acts-rows", reds: ["m18"], file: "0055_co_admins.sql",
    from: "INSERT INTO admin_acts_via (id, licence, act, actor, via, whom, team, what, at) SELECT id, licence, act, actor, via, whom, team, what, at FROM admin_acts;", to: "" },
  { name: "invites-per-lead-rows", reds: ["m13"], file: "0040_invites_per_lead.sql",
    from: "INSERT INTO invites_per_lead (licence, address, lead, team, at, person) SELECT licence, address, lead, team, at, person FROM invites;", to: "" },
  { name: "pay-refund-orders-licence", reds: ["m11"], file: "pay.mjs",
    from: "statement(q => \"INSERT INTO orders (tag, run, at, licence) SELECT \" + q(tag) + \", \" + q(run) + \", \" + q(now) + \", \" + L(q)",
    to: "statement(q => \"INSERT INTO orders (tag, run, at) SELECT \" + q(tag) + \", \" + q(run) + \", \" + q(now)" },
  /* A key's own proof (0039): left at the column's default, every key would be asked to sign in the day it ships. */
  /* The one-seat fold (0050): the seat seen latest kept, the person held both subtracted once, the leaders written, the code filled, a held
     seat's removal dropped, the second run refused. */
  { name: "one-seat-latest", reds: ["m15a"], file: "0050_one_seat.sql",
    from: "ORDER BY seen_at DESC, (kind = 'lead') DESC", to: "ORDER BY seen_at ASC, (kind = 'lead') DESC" },
  { name: "one-seat-both", reds: ["m15d"], file: "0050_one_seat.sql",
    from: "  - (SELECT COUNT(*) FROM seats d JOIN seats l", to: "  - 0 * (SELECT COUNT(*) FROM seats d JOIN seats l" },
  { name: "one-seat-leaders", reds: ["m15c"], file: "0050_one_seat.sql",
    from: "WHERE s.kind = 'lead' AND s.proved_at > 0 AND l.seat_source = 'admit' AND l.owner IS NOT s.person", to: "WHERE 0" },
  { name: "one-seat-code", reds: ["m15b"], file: "0050_one_seat.sql",
    from: "      (SELECT p.code FROM persons p WHERE p.person = s.person)),", to: "      NULL)," },
  { name: "one-seat-removal-held", reds: ["m15e"], file: "0050_one_seat.sql",
    from: "  WHERE NOT EXISTS (SELECT 1 FROM seats s WHERE s.person = r.person AND s.licence = r.licence AND s.proved_at > 0) GROUP BY", to: "  GROUP BY" },
  { name: "one-seat-asks", reds: ["m15e", "m7"], file: "0050_one_seat.sql",
    from: "ALTER TABLE asks DROP COLUMN kind;\n", to: "" },
  /* Each key's own certificate end (0053): left at 0, a key cut short when it ships is never asked its fresh proof. */
  { name: "key-cert-seed", reds: ["m16"], file: "0053_key_cert_until.sql",
    from: "UPDATE bindings SET cert_until = COALESCE((SELECT s.cert_until FROM seats s WHERE s.person = bindings.person AND s.proved_at = bindings.proved_at), 0)\n  WHERE person IS NOT NULL AND proved_at > 0;", to: "" },
  /* A trial's person left without a seat (0054): the table made again under the old rule refuses the second why. */
  { name: "no-seat-why", reds: ["m17"], file: "0054_departures_no_seat.sql",
    from: "  why TEXT NOT NULL CHECK (why IN ('own-licence', 'no-seat')),", to: "  why TEXT NOT NULL CHECK (why IN ('own-licence'))," },
  /* A co-administrator's removal kept (0056): with no index on the person, an erasure reads the whole table. */
  { name: "revokes-index", reds: ["m19"], file: "0056_coadmin_revokes.sql",
    from: "CREATE INDEX IF NOT EXISTS coadmin_revokes_by_person ON coadmin_revokes (person);", to: "" },
  /* The administrator's card kept (0057): with no index on the person, an erasure reads the whole table. */
  { name: "cards-index", reds: ["m20"], file: "0057_directory_cards.sql",
    from: "CREATE INDEX IF NOT EXISTS directory_cards_by_person ON directory_cards (person);", to: "" },
  { name: "notes-index", reds: ["m21"], file: "0058_owner_notes.sql",
    from: "CREATE INDEX IF NOT EXISTS owner_notes_by_taker ON owner_notes (taker);", to: "" },
  /* The lines' table made unconditionally: a second application throws. */
  { name: "notes-twice", reds: ["m21b"], file: "0058_owner_notes.sql",
    from: "CREATE TABLE IF NOT EXISTS owner_notes (", to: "CREATE TABLE owner_notes (" },
  /* A store's count (0059): a role's loss seen before it is left, so a Worker from before it, deployed again, would end that store by it. */
  { name: "store-role-marks", reds: ["m22"], file: "0059_store_seat.sql",
    from: "UPDATE stores SET role_gone_at = 0 WHERE role_gone_at > 0;", to: "" },
  /* The record of a team (0060): the door on a running licence before any other. */
  { name: "teams-running-first", reds: ["m23"], file: "0060_teams.sql",
    from: "ORDER BY (l.refunded = 0 AND COALESCE(l.trial_ends, l.paid_until) > CAST(strftime('%s', 'now') AS INTEGER) * 1000) DESC, d.at DESC", to: "ORDER BY d.at DESC" },
  { name: "key-proof-seed", reds: ["m14"], file: "0039_key_proof.sql",
    from: "UPDATE bindings SET proved_at = COALESCE((SELECT s.proved_at FROM seats s WHERE s.kind = 'lead' AND s.person = bindings.person), 0) WHERE person IS NOT NULL;", to: "" },
];

const SVC_FILES = ["attach.mjs", "pay.mjs"];

async function runPlant(p) {
  const dir = path.join(SCRATCH, "plant-" + p.name);
  const migDir = path.join(dir, "migrations");
  fs.mkdirSync(migDir, { recursive: true });
  let matched = false;
  for (const f of listMigrations(MIG_DIR)) {
    let text = fs.readFileSync(path.join(MIG_DIR, f), "utf8");
    if (f === p.file) {
      const norm = text.replace(/\r\n/g, "\n");
      const n = norm.split(p.from).length - 1;
      if (n !== 1) throw new Error("plant " + p.name + ": target found " + n + " times in " + f);
      text = norm.split(p.from).join(p.to);
      matched = true;
    }
    fs.writeFileSync(path.join(migDir, f), text);
  }
  for (const f of SVC_FILES) {
    let text = fs.readFileSync(path.join(SERVICE, f), "utf8");
    if (f === p.file) {
      const norm = text.replace(/\r\n/g, "\n");
      const n = norm.split(p.from).length - 1;
      if (n !== 1) throw new Error("plant " + p.name + ": target found " + n + " times in " + f);
      text = norm.split(p.from).join(p.to);
      matched = true;
    }
    fs.writeFileSync(path.join(dir, f), text);
  }
  if (!matched) throw new Error("plant " + p.name + ": file not found " + p.file);
  const plantedAttach = (await import(pathToFileURL(path.join(dir, "attach.mjs")).href)).attachStatements;
  const plantedPay = (await import(pathToFileURL(path.join(dir, "pay.mjs")).href)).makePayRoute;
  const seen = [];
  await runLegs(migDir, (cond, line) => { if (!cond) seen.push(String(line).split(" ")[0]); }, { attachStatements: plantedAttach, makePayRoute: plantedPay });
  return seen;
}

async function main() {
  clearScratch(SCRATCH);
  const migFiles = listMigrations(MIG_DIR);
  const watched = migFiles.map(f => ["migrations/" + f, path.join(MIG_DIR, f)]).concat(SVC_FILES.map(f => [f, path.join(SERVICE, f)]));
  const before = Object.fromEntries(watched.map(([k, p]) => [k, sha(fs.readFileSync(p))]));
  const realFetch = globalThis.fetch;
  globalThis.fetch = async () => { throw new Error("no leg reaches the network"); };
  try {
    await runLegs(MIG_DIR, check);
    for (const p of PLANTS) {
      if (PLANTS_OFF) { skip("m10 plant " + p.name + " turns " + p.reds.join(" and ") + " red (ETIUDA_PLANTS=off)"); continue; }
      let seen = [];
      try { seen = await runPlant(p); } catch (e) { seen = ["broken: " + e.message]; }
      check(p.reds.every(id => seen.includes(id)) && !seen.some(s => s.startsWith("broken")),
        "m10 plant " + p.name + " turns " + p.reds.join(" and ") + " red: " + JSON.stringify(seen));
    }
  } finally { globalThis.fetch = realFetch; }

  const after = Object.fromEntries(watched.map(([k, p]) => [k, sha(fs.readFileSync(p))]));
  if (PLANTS_OFF) skip("m10z service and migration files are byte for byte unchanged after plants (ETIUDA_PLANTS=off)");
  else check(watched.every(([k]) => before[k] === after[k]), "m10z service and migration files are byte for byte unchanged after plants");

  dropScratch(SCRATCH, "licence-migrations");
  process.stdout.write("#counts checks=" + asserted + " skipped=" + skipped + " failed=" + failed + " expected=" + EXPECTED + " plants=" + PLANTS.length + NL);
  if (asserted + skipped !== EXPECTED) {
    process.stderr.write("SUITE DID NOT COMPLETE: " + (asserted + skipped) + " of " + EXPECTED + " checks ran" + NL);
    return 78;
  }
  process.stdout.write(NL + "licence-migrations  " + asserted + " assertion(s), " + skipped + " skipped, " + failed + " failure(s)" + NL);
  return Math.min(failed, 77);
}

main().then(c => process.exit(c), e => { process.stderr.write(String(e && e.stack || e) + NL); process.exit(2); });
