/* ONE PERSON'S RECORDS, ERASED AT THEIR OWN ASK (section 13 of the licence design; decision 50: "a person removed from
 * a licence, or who asks, has what the service and the relay keep about them gone within a stated number of days, nothing a paying
 * licence needs to count its seats is broken by it, and the papers can say the number truthfully"). core.mjs person/erase binds
 * these on D1 for the person a fresh ID token proves; scripts/erase-person.mjs renders the same statements as text for a person who
 * can no longer sign in, named by their code. One list, so the route and the hand script can never erase two ways.
 *
 *     const list = eraseStatements({ person, now, until, keyUntil })   // person: q => SQL naming the keyed person; until: the relay keep's end;
 *                                                                     // keyUntil: a freed Studio key's end (core.mjs KEY_FREED_MS from now)
 *
 * In order, every licence at once: the person's desks named for each licence they held a place on (erasures, desk public keys and
 * nothing else, so the leads' Studios take them off their relay teams); the people they admitted handed to the licence's owner, as
 * an owner's unnaming hands a lead's team (core.mjs unnamed), so nobody else's seat moves, or where the seats follow Entra kept on their team admitted by nobody; their admissions, their name as a lead and
 * the owner's mark on another's name; their place as a co-administrator, a pending one for their address, their administrator's proofs and any
 * move of ownership naming them (a co-administrator they added staying, its adder 'erased'), and a line telling of an ownership taken, to them or by them; their Studio keys' doors, proofs and bindings; their desks' places, their seats, their
 * staying choices (seat_stays: who stays when seats in force fall below the seated, the review's D5 of 2026-11-22), their
 * removal stamps and their held desks; the administrative acts that touched them (admin_acts), and their name on those they took; a team of theirs that still has members kept by its relay team alone (teams_left), its name with it while anyone is on it (NAMES_LEFT), and their name on a move order (move_orders, move_desks), what an order nobody took kept of them (move_kept) and such an order's end (move_ended); an administrator's orders on them (people_orders), and their name on those they ordered or that keep it; their seat's departures for a licence of their own (departures); their Studio keys on an Entra licence (entra_keys) and their desks and their bound Studio keys named as freed (freed_desks, public keys alone); their ownership of a licence, the licence staying live and counted with no owner until the
 * vendor names one; a payment binding of theirs that never paid, and the name typed on one that pays; their name on a held payment's
 * notice; their asks and every invitation to
 * their address (the one act); and their own row last, since the hand script finds the person
 * through it. WHAT STAYS, and why: a licence's trial_unit (a trial is once per person), and the person's row and payment binding
 * while a subscription they pay stands in pay_subs, since its renewals are matched to them (pay.mjs knownSubscription); each ends
 * by purgeRetention's own rule. The row that stays holds the keyed person, the provider, the code and the dates, never their name,
 * address or vouched mark, which go in the same batch whether the row stays or not.
 */
import { statement, REMOVED_LEAD } from "./attach.mjs";
import { ordersErased } from "./core.mjs"; /* core.mjs reads this file too: neither uses the other before both are loaded */

/* WHERE INVITATIONS PASS TO ANOTHER LEADER and two of them stand for one address, one stays: the open one before one declined, then the new leader's
   own. Two deletions for before the move, each over SQL: `moves(i)`, whether row i passes; `to(i)`, whose it becomes. */
const PAIR = "i.licence = invites.licence AND i.address = invites.address AND i.lead <> invites.lead";
const oneInvite = [
  (moves, to) => "DELETE FROM invites WHERE lead = " + to("invites") + " AND declined_at > 0 AND EXISTS (SELECT 1 FROM invites i WHERE " + PAIR + " AND i.declined_at = 0 AND " + moves("i") + ")", /* plant:one-invite-open */
  (moves, to) => "DELETE FROM invites WHERE " + moves("invites") + " AND lead <> " + to("invites") + " AND EXISTS (SELECT 1 FROM invites i WHERE " + PAIR + " AND (i.lead = " + to("i") + " OR (" + moves("i")
    + " AND ((i.declined_at = 0 AND invites.declined_at > 0) OR ((i.declined_at = 0) = (invites.declined_at = 0) AND i.lead > invites.lead)))))", /* plant:one-invite */
];

const PERSON_PREFIX = "person:";

/* A freed row's end merged on conflict: 0, an end not known, wins; else the later. The one rule for every writer of freed_desks. */
const FREED_UNTIL_MERGED = "until = CASE WHEN freed_desks.until = 0 OR excluded.until = 0 THEN 0 ELSE MAX(freed_desks.until, excluded.until) END";

/* A leaderless team's name goes with the last person on it: its leader erased, nobody admitted to it, no row of it kept (teams_left) and no whole
   order of it waiting. Run in the erasure and, for a person who leaves after it, at each purge (core.mjs purgeRetention). */
const NAMES_LEFT = "DELETE FROM team_names WHERE team IN (SELECT team FROM teams WHERE person IS NULL) AND team NOT IN (SELECT team FROM admitted_by WHERE team IS NOT NULL) "
  + "AND team NOT IN (SELECT team FROM teams_left) AND team NOT IN (SELECT team FROM move_orders WHERE whole = 1 AND to_team IS NULL)";

/* SOMEBODY WITH NO SEAT ON LICENCE `l`, admitted there by name and still on a trial of its owner's, or seated there since, whose place for the computer `k` is that
   trial's: the computer is theirs too, until they are admitted there no more. Their seat says so, since the departure is kept for a month alone. `also`
   narrows the place `w`. */
const PLACE_LEFT = (l, k, also) => "EXISTS (SELECT 1 FROM desk_keys w JOIN licences wt ON wt.id = w.licence AND wt.trial_ends IS NOT NULL "
  + "AND wt.owner = (SELECT wl.owner FROM licences wl WHERE wl.id = " + l + ") " /* plant:erase-left-owner */
  + "JOIN seats ws ON ws.person = w.person AND ws.licence IN (w.licence, " + l + ") "
  + "JOIN admits wa ON wa.licence = " + l + " AND wa.org = '" + PERSON_PREFIX + "' || w.person WHERE w.desk_key = " + k + (also || "") + ")";

function eraseStatements(o) {
  if (!Number.isSafeInteger(o.keyUntil)) throw new Error("eraseStatements needs keyUntil, a freed Studio key's end");
  const P = o.person;
  const leads = q => "SELECT lead FROM bindings WHERE person = " + P(q);
  /* Offers of theirs, whether the key they were made under is still bound to them or was released since. */
  const OFFERED = q => "(author_person = " + P(q) + " OR author IN (" + leads(q) + "))"; /* plant:erase-offers-person */
  /* A desk key is a computer's, and two people may sign in from one (review 3 of erasure, finding 1; the ruling):
     where another person has a desk_keys row for it on that licence, signed out or not, it is theirs too, so it is neither named to
     that licence's leads nor taken off its freed list, and so where a colleague that licence has no seat for has one on the trial (PLACE_LEFT);
     a held-back row (until = 0) waits in erasures until the last other person's row for that computer on that licence goes. */
  const nobodyElse = (q, l, k) => "(NOT EXISTS (SELECT 1 FROM desk_keys o WHERE o.licence = " + l + " AND o.desk_key = " + k + " AND o.person <> " + P(q) + ")" /* plant:erase-shared */
    + " AND NOT " + PLACE_LEFT(l, k, " AND w.person <> " + P(q)) /* plant:erase-shared-left */
    + ")";
  /* Their computers on a trial that the licence bought after it had no seat for them on, whose teams are on that licence now (departures 'no-seat'), read
     before the departures go: theirs alone where nobody else has a row for one on either licence. */
  const LEFT = q => " FROM departures d JOIN desk_keys m ON m.licence = d.licence AND m.person = d.person WHERE d.person = " + P(q) + " AND d.why = 'no-seat'";
  const LEFT_ALONE = q => "(" + nobodyElse(q, "m.licence", "m.desk_key") + " AND " + nobodyElse(q, "d.to_licence", "m.desk_key") + ")";
  return [
    /* Each desk to the leads of the licence it held a place on (desk_keys, signed out or freed included), and of the one its teams went to (LEFT), and to no
       other: a licence the person was only admitted to never had that computer on its teams, and a key placed on no licence was on none. */
    statement(q => "INSERT INTO erasures (licence, desk_key, until) SELECT m.licence, m.desk_key, " + q(o.until) + " FROM desk_keys m WHERE m.person = " + P(q)
      + " AND " + nobodyElse(q, "m.licence", "m.desk_key") /* plant:erase-pairs */
      + " UNION ALL SELECT d.to_licence, m.desk_key, " + q(o.until) + LEFT(q) + " AND " + LEFT_ALONE(q) /* plant:erase-left-named */
      + " ON CONFLICT (licence, desk_key) DO UPDATE SET until = MAX(erasures.until, excluded.until)"), /* plant:erase-relay */
    statement(q => "INSERT INTO erasures (licence, desk_key, until) SELECT m.licence, m.desk_key, 0 FROM desk_keys m WHERE m.person = " + P(q)
      + " AND NOT " + nobodyElse(q, "m.licence", "m.desk_key") /* plant:erase-shared-hold */
      + " UNION ALL SELECT d.to_licence, m.desk_key, 0" + LEFT(q) + " AND NOT " + LEFT_ALONE(q)
      + " ON CONFLICT (licence, desk_key) DO NOTHING"),
    /* A team that waits for them, or its members, is as before the order, which ends as one that ran out of time (core.mjs restoreMoved): first, so
       that what it puts back under them meets every statement below. */
    ...ordersErased(P, o.now), /* plant:lost-erased */
    /* Where the seats follow Entra a lead's team is not the owner's to inherit: its invitations go with the lead, and its members stay on the
       team admitted by nobody (lead "left:" and the team, which no person is keyed as), so an order can still move them (core.mjs
       moveMembers); nothing of the lead stays on those rows, and they go with the team kept for it (teams_left, purgeRetention). */
    statement(q => "UPDATE OR IGNORE admitted_by SET lead = 'left:' || team WHERE lead = " + P(q) + " AND team IS NOT NULL"
      + " AND EXISTS (SELECT 1 FROM licences WHERE id = admitted_by.licence AND seat_source = 'entra')"), /* plant:erase-team-members-kept */
    statement(q => "UPDATE OR IGNORE admitted_by SET lead = (SELECT owner FROM licences WHERE id = admitted_by.licence) WHERE lead = " + P(q)
      + " AND EXISTS (SELECT 1 FROM licences WHERE id = admitted_by.licence AND seat_source <> 'entra')" /* plant:erase-team-entra */
      + " AND EXISTS (SELECT 1 FROM licences WHERE id = admitted_by.licence AND owner IS NOT NULL AND owner <> " + P(q) + ")"), /* plant:erase-team-kept */
    statement(q => "DELETE FROM admitted_by WHERE person = " + P(q) + " OR lead = " + P(q)),
    /* A row a change of leader carried names the leader it left no more, its place among the others kept. */
    ...["admitted_by", "move_kept"].map(t => statement(q => "UPDATE " + t + " SET came_from = replace(came_from, " + P(q) + ", 'erased') WHERE instr(came_from, " + P(q) + ") > 0")), /* plant:erase-came-from */
    statement(q => "UPDATE lead_names SET named_by = 'erased' WHERE named_by = " + P(q)),
    /* Their place as a co-administrator, one pending for their address, an administrator's proof of theirs and a move of ownership naming
       them go, one done to them apart (below); a co-administrator they added stays, its adder written 'erased', and one still pending that
       they added is withdrawn, as coadmin/remove withdraws it: no invitee becomes an administrator of a licence left with no owner, nor another
       account of theirs one again. */
    statement(q => "DELETE FROM co_admins WHERE person = " + P(q) + (o.addressKey ? " OR address = " + q(o.addressKey) : "")), /* plant:erase-coadmins */
    statement(q => "DELETE FROM co_admins WHERE became_at IS NULL AND added_by = " + P(q)), /* plant:erase-pending-withdrawn */
    statement(q => "UPDATE co_admins SET added_by = 'erased' WHERE added_by = " + P(q)),
    statement(q => "DELETE FROM coadmin_revokes WHERE person = " + P(q)), /* plant:erase-revokes */
    statement(q => "DELETE FROM admin_proofs WHERE person = " + P(q)), /* plant:erase-admin-proofs */
    statement(q => "DELETE FROM directory_cards WHERE person = " + P(q)), /* plant:erase-cards */
    statement(q => "DELETE FROM admin_lapses WHERE person = " + P(q) + (o.addressKey ? " OR address = " + q(o.addressKey) : "")), /* plant:erase-lapses */
    statement(q => "DELETE FROM licence_exclusions WHERE person = " + P(q)), /* plant:erase-exclusions */
    statement(q => "UPDATE licence_exclusions SET by = 'erased' WHERE by = " + P(q)),
    /* A move done to them stays, naming them no more: who handed the licence on may still pay for it, and pay.mjs buyerFacts reads this row
       to keep their way to the subscription. */
    statement(q => "UPDATE ownership_moves SET to_person = NULL WHERE to_person = " + P(q) + " AND done_at IS NOT NULL"), /* plant:erase-moves-taker */
    statement(q => "DELETE FROM ownership_moves WHERE from_person = " + P(q) + " OR to_person = " + P(q)), /* plant:erase-moves-owner */
    /* A line telling of an ownership taken, shown to them or naming them as who took it. */
    statement(q => "DELETE FROM owner_notes WHERE person = " + P(q) + " OR taker = " + P(q)), /* plant:erase-notes */
    statement(q => "DELETE FROM lead_names WHERE person = " + P(q)),
    statement(q => "DELETE FROM admits WHERE org = " + q(PERSON_PREFIX) + " || " + P(q)),
    /* A team recorded under them that still has members is kept by its relay team alone, no key and no person, whether or not a door
       of it stands, so the owner or administrator can still move its members to another team leader and end it (core.mjs moveMembers); read
       before its record forgets them. */
    statement(q => "INSERT OR IGNORE INTO teams_left (licence, team, rt, url, at) SELECT t.licence, t.team, t.rt, t.url, " + q(o.now) + " FROM teams t WHERE t.person = " + P(q)
      + " AND t.ended_at = 0 AND t.licence IS NOT NULL AND t.rt IS NOT NULL AND NOT EXISTS (SELECT 1 FROM move_orders m WHERE m.licence = t.licence AND m.team = t.team AND m.whole = 1)"
      + " AND EXISTS (SELECT 1 FROM admitted_by a WHERE a.licence = t.licence AND a.team = t.team)"), /* plant:erase-team-left */
    /* The catalogs they published to other leaders' teams: ended first, so each team's relay is told (catalog_offers' trigger), then gone. */
    statement(q => "UPDATE catalog_offers SET ended_at = " + q(o.now) + ", ended_by = 'key' WHERE ended_at = 0 AND " + OFFERED(q)),
    statement(q => "DELETE FROM catalog_offers WHERE " + OFFERED(q)), /* plant:erase-offers */
    statement(q => "UPDATE catalog_offers SET offered_by = NULL WHERE offered_by = " + P(q)), /* plant:erase-offered-by */
    /* A move order keeps no erased person. One to them into no team was put back above; one to them into a team keeps its desks and forgets
       who leads it ("left:" and the team, as its members are kept), so the owner's next order of that team hands those desks on from where
       they are (core.mjs moveMembers). One from them forgets who led the team; one whose catalog their desk was to hand up, first or next,
       forgets that desk and keeps its place closed (''), so no third desk is named; that desk is the one the order handed them, not one
       they only signed in at. */
    /* What an order nobody took kept to put back (move_kept) keeps no erased person: an admission or invitation they made is written as the
       statements above write the live ones (the team "left:" where the seats follow Entra, else the owner's), and everything else of theirs
       goes, their doors and their address's invitations included. */
    statement(q => "UPDATE move_kept SET lead = 'left:' || team WHERE kind = 'admit' AND lead = " + P(q) + " AND team IS NOT NULL AND EXISTS (SELECT 1 FROM move_orders o "
      + "JOIN licences l ON l.id = o.licence WHERE o.id = move_kept.id AND l.seat_source = 'entra')"), /* plant:erase-kept-left */
    statement(q => "UPDATE move_kept SET lead = (SELECT l.owner FROM move_orders o JOIN licences l ON l.id = o.licence WHERE o.id = move_kept.id) WHERE kind IN ('admit', 'invite') "
      + "AND lead = " + P(q) + " AND EXISTS (SELECT 1 FROM move_orders o JOIN licences l ON l.id = o.licence WHERE o.id = move_kept.id AND l.seat_source <> 'entra' "
      + "AND l.owner IS NOT NULL AND l.owner <> " + P(q) + ")"), /* plant:erase-kept-owner */
    statement(q => "DELETE FROM move_kept WHERE person = " + P(q) + " OR lead = " + P(q) + " OR (kind = 'door' AND lead IN (" + leads(q) + ")) OR (kind = 'invite' "
      + "AND json_extract(data, '$.address') = " + (!o.addressKey ? "(SELECT lower(address) FROM persons WHERE person = " + P(q) + ")" : q(o.addressKey)) + ")"), /* plant:erase-kept */
    statement(q => "UPDATE move_orders SET hand_desk = '' WHERE hand_desk IN (SELECT desk_key FROM move_desks WHERE id = move_orders.id AND person = " + P(q) + ")"), /* plant:erase-hand-desk */
    statement(q => "UPDATE move_orders SET hand_next = '' WHERE hand_next IN (SELECT desk_key FROM move_desks WHERE id = move_orders.id AND person = " + P(q) + ")"), /* plant:erase-hand-next */
    statement(q => "DELETE FROM move_desks WHERE person = " + P(q)), /* plant:erase-moves */
    statement(q => "DELETE FROM move_persons WHERE person = " + P(q)), /* plant:erase-move-persons */
    statement(q => "UPDATE move_orders SET to_person = 'left:' || to_team WHERE to_person = " + P(q)), /* plant:erase-moves-kept */
    statement(q => "UPDATE move_orders SET from_person = NULL WHERE from_person = " + P(q)), /* plant:erase-moves-from */
    statement(q => "UPDATE move_orders SET from_lead = NULL, to_lead = NULL WHERE from_lead IN (" + leads(q) + ") OR to_lead IN (" + leads(q) + ")"), /* plant:erase-take-keys */
    /* An order kept as ended (move_ended) names no erased leader: a former one is no longer one, so its team reads as having none. */
    statement(q => "UPDATE move_ended SET from_person = NULL, leads = 0 WHERE from_person = " + P(q)), /* plant:erase-ended-from */
    statement(q => "UPDATE move_ended SET to_person = NULL WHERE to_person = " + P(q)), /* plant:erase-ended-to */
    /* What they left on a trial that the licence bought after it had no seat for them on, named freed on that licence too, where the trial's teams are now
       (core.mjs freedLeft); before the departures that say so go. A key they also hold there is named again below, at its own instant. */
    statement(q => "INSERT INTO freed_desks (licence, desk_key, at, until) SELECT d.to_licence, m.desk_key, MAX(" + q(o.now) + ", m.seen_at + 1), " + q(o.until)
      + " FROM departures d JOIN desk_keys m ON m.licence = d.licence AND m.person = d.person WHERE d.person = " + P(q) + " AND d.why = 'no-seat' AND " + nobodyElse(q, "m.licence", "m.desk_key") /* plant:erase-left */
      + " AND " + nobodyElse(q, "d.to_licence", "m.desk_key") /* plant:erase-left-shared */
      + " UNION ALL SELECT d.to_licence, b.lead, MAX(" + q(o.now) + ", b.proved_at + 1), " + q(o.keyUntil) + " FROM departures d JOIN bindings b ON b.licence = d.licence AND b.person = d.person WHERE d.person = " + P(q)
      + " AND d.why = 'no-seat'" /* plant:erase-left-studio */
      + " ON CONFLICT (licence, desk_key) DO UPDATE SET at = excluded.at, " + FREED_UNTIL_MERGED),
    statement(q => "DELETE FROM departures WHERE person = " + P(q)), /* plant:erase-departures */
    statement(q => "DELETE FROM proofs WHERE lead IN (" + leads(q) + ")"),
    /* Where the managed half and the relay seats met this (the integration of 2026-11-14): the person's Studio keys on an Entra licence,
       and their pooled desks named as freed, both read through what the statements below take away. */
    statement(q => "DELETE FROM entra_keys WHERE lead IN (" + leads(q) + ")"), /* plant:erase-entra-keys */
    /* Each desk key of the person, on each licence they held it on, named freed there at this instant, or past its last seating where that
       is later (as core.mjs FREED_AT): the row ends at the later of its own end and the erasure's, and an Entra grant read may drop it
       sooner. Public keys alone, no person; a key another person also holds there is theirs too, and a licence the person was never on is
       not reached. */
    statement(q => "INSERT INTO freed_desks (licence, desk_key, at, until) SELECT m.licence, m.desk_key, MAX(" + q(o.now) + ", m.seen_at + 1), " /* plant:erase-freed-at */ + q(o.until) /* plant:erase-freed-end */
      + " FROM desk_keys m" + " WHERE m.person = " + P(q) /* plant:erase-freed */
      + " AND " + nobodyElse(q, "m.licence", "m.desk_key") /* plant:erase-freed-shared */
      + " ON CONFLICT (licence, desk_key) DO UPDATE SET at = excluded.at, " + FREED_UNTIL_MERGED), /* plant:erase-freed-merge */
    /* Each Studio key bound through the person, named freed on its licence, past its last proof where a renewal's clock ran ahead, until a certificate issued before now has ended (o.keyUntil),
       as every other freeing of a lead names it (core.mjs freedLeadKeys); read before the bindings go below. */
    statement(q => "INSERT INTO freed_desks (licence, desk_key, at, until) SELECT licence, lead, MAX(" + q(o.now) + ", proved_at + 1), " + q(o.keyUntil) /* plant:erase-lead-keys-end */
      + " FROM bindings WHERE person = " + P(q) /* plant:erase-lead-keys */
      + " ON CONFLICT (licence, desk_key) DO UPDATE SET at = excluded.at, " + FREED_UNTIL_MERGED),
    /* An erased leader has left for good: every team they lead goes on refusing their keys, the licence their own or not. */
    statement(q => REMOVED_LEAD(P(q), "COALESCE(t.licence, 0)", q(o.now), "1")), /* plant:erase-removed-lead */
    /* After every key above is named freed, since the notice each relay team is sent is written from the doors, the ties and the teams as they stand then
       (freed_notices' triggers): the erased leader's own teams refuse their key at once, and an erased member's leader's team their desk. Before
       the bindings, which the doors are found through. */
    statement(q => "DELETE FROM doors WHERE lead IN (" + leads(q) + ")"),
    statement(q => "DELETE FROM team_ties WHERE person = " + P(q) + " OR lead = " + P(q)), /* plant:erase-ties */
    statement(q => "DELETE FROM team_leads WHERE rt IN (SELECT rt FROM teams WHERE person = " + P(q) + ")"), /* plant:erase-team-leads */
    statement(q => "UPDATE teams SET person = NULL, removed = 0, moved = 0 WHERE person = " + P(q)), /* plant:erase-team-record */
    statement(() => NAMES_LEFT), /* plant:erase-names-left */
    statement(q => "UPDATE stores SET ended_at = " + q(o.now) + ", unseated_at = 0 WHERE (ended_at = 0 OR unseated_at > 0) AND person = " + P(q)), /* plant:erase-stores */
    /* The keys kept of their copies, of every kind, and when each was handed out. */
    statement(q => "DELETE FROM store_keys WHERE person = " + P(q)),
    statement(q => "DELETE FROM store_key_uses WHERE person = " + P(q)),
    /* Off every team's list; a team's own key stays for the others on it, the erased person its leader or not. */
    statement(q => "DELETE FROM team_key_people WHERE person = " + P(q)),
    statement(q => "DELETE FROM bindings WHERE person = " + P(q)),
    statement(q => "DELETE FROM computers WHERE person = " + P(q)),
    statement(q => "DELETE FROM desk_keys WHERE person = " + P(q)),
    statement(q => "DELETE FROM seats WHERE person = " + P(q)), /* plant:erase-seats */
    statement(q => "DELETE FROM seat_stays WHERE person = " + P(q)), /* plant:erase-stays */
    /* A staying choice they made for others stays, its maker blanked as erased, as lead_names.named_by is (the test architect's F6). */
    statement(q => "UPDATE seat_stays SET by = 'erased' WHERE by = " + P(q)), /* plant:erase-stays-by */
    /* The administrative acts that touched them go; an act they took stays, its actor written 'erased', as a staying choice's maker is. */
    statement(q => "DELETE FROM admin_acts WHERE whom = " + P(q)), /* plant:erase-acts */
    statement(q => "UPDATE admin_acts SET actor = 'erased' WHERE actor = " + P(q)), /* plant:erase-acts-by */
    /* An act is written with no address; a row that holds theirs keyed all the same goes by the keyed address the route hands. The hand script has
       none, and such a row then holds a keyed hash alone until its licence's rows go. */
    statement(q => "DELETE FROM admin_acts WHERE " + (o.addressKey ? "what = " + q(o.addressKey) : "0")), /* plant:erase-acts-address */
    /* An administrator's orders on them go; one they ordered stays for the people it names, its asker blanked, and so are they in what a withdrawal
       would put back. */
    statement(q => "DELETE FROM people_orders WHERE person = " + P(q)),
    statement(q => "UPDATE people_orders SET by = CASE by WHEN " + P(q) + " THEN 'erased' ELSE by END, was = replace(was, " + P(q) + ", 'erased') WHERE by = " + P(q) + " OR instr(was, " + P(q) + ") > 0"),
    statement(q => "DELETE FROM removals WHERE person IN (" + P(q) + ", 'awaited:' || " + P(q) + ")"), /* plant:erase-awaited */
    statement(q => "DELETE FROM person_desks WHERE person = " + P(q)),
    statement(q => "UPDATE licences SET owner = NULL WHERE owner = " + P(q)), /* plant:erase-owner */
    /* A binding kept for a subscription the person pays keeps its code, which renewals are matched by, and not the organisation's name
       typed at checkout: it named the licence at the first payment and nothing reads it after. */
    statement(q => "UPDATE pay_binds SET org = NULL WHERE code = (SELECT code FROM persons WHERE person = " + P(q) + ")"), /* plant:erase-pay-org */
    statement(q => "DELETE FROM pay_binds WHERE code = (SELECT code FROM persons WHERE person = " + P(q) + ") "
      + "AND NOT EXISTS (SELECT 1 FROM pay_subs s WHERE s.provider = pay_binds.provider AND s.sub = pay_binds.sub)"), /* plant:erase-pay-binds */
    /* A held payment's notice names the buyer for their own programs (pay.mjs buyerFacts; board 1020): the notice stays for the vendor's list and
       its own cut, naming nobody. */
    statement(q => "UPDATE pay_events SET person = NULL WHERE person = " + P(q)), /* plant:erase-pay-events */
    /* The one act's (asks and invitations; the design's 2.3: "Their asks are deleted, and any invitation addressed to their address"): every
       invitation to their address, read before the address goes below; the invitations they made and the asks naming them handed to the
       licence's owner, as the people they admitted are, else gone; every ask of theirs. */
    /* By the address as an invitation keeps it, a keyed hash of the service's fold of it (core.mjs addressKeyed; board 1017's rule 5), which the
       route hands as o.addressKey. The hand script holds no HASH_KEY and reads nothing before it renders, so its fallback, SQL's lower() of
       the address, matches no keyed hash; given the person's address (--address, the review's D5 of 2026-11-22) it asks the
       service's admin/address under the root to remove those to it, which answers a count alone. Without that, an invitation
       to the person's address waits out its INVITE_DAYS, and holds no name or address meanwhile. */
    statement(q => "DELETE FROM invites WHERE address = " + (o.addressKey ? q(o.addressKey) : "(SELECT lower(address) FROM persons WHERE person = " + P(q) + ")")), /* plant:erase-invited */
    ...oneInvite.map(sql => statement(q => sql(i => i + ".lead = " + P(q) + " AND EXISTS (SELECT 1 FROM licences l WHERE l.id = " + i + ".licence AND l.seat_source <> 'entra' AND l.owner <> " + P(q) + ")",
      i => "(SELECT owner FROM licences WHERE id = " + i + ".licence)"))), /* plant:erase-one-invite */
    statement(q => "UPDATE invites SET lead = (SELECT owner FROM licences WHERE id = invites.licence) WHERE lead = " + P(q)
      + " AND EXISTS (SELECT 1 FROM licences WHERE id = invites.licence AND seat_source <> 'entra')" /* plant:erase-invites-entra */
      + " AND EXISTS (SELECT 1 FROM licences WHERE id = invites.licence AND owner IS NOT NULL AND owner <> " + P(q) + ")"),
    statement(q => "DELETE FROM invites WHERE lead = " + P(q)),
    /* An invitation naming the person (core.mjs invitableAt) goes under any address. */
    statement(q => "DELETE FROM invites WHERE person = " + P(q)),
    statement(q => "UPDATE asks SET lead = (SELECT owner FROM licences WHERE id = asks.licence) WHERE lead = " + P(q)
      + " AND EXISTS (SELECT 1 FROM licences WHERE id = asks.licence AND owner IS NOT NULL AND owner <> " + P(q) + ")"),
    statement(q => "DELETE FROM asks WHERE person = " + P(q) + " OR lead = " + P(q)), /* plant:erase-asks */
    /* What is kept of the person (option A of 2026-11-16 21:21: name, address, vouched mark) goes first, so a row kept for a payer below holds
       none of it: "what stays" never holds a name or an address. */
    statement(q => "UPDATE persons SET name = NULL, address = NULL, vouched = NULL WHERE person = " + P(q)), /* plant:erase-name */
    statement(q => "UPDATE persons SET domain = NULL WHERE person = " + P(q)), /* plant:erase-domain */
    statement(q => "UPDATE persons SET roles = NULL WHERE person = " + P(q)), /* plant:erase-roles */
    statement(q => "UPDATE persons SET guest = 0 WHERE person = " + P(q)),
    statement(q => "UPDATE persons SET search_name = NULL, search_address = NULL WHERE person = " + P(q)), /* plant:erase-search */
    statement(q => "DELETE FROM person_terms WHERE person = " + P(q)), /* plant:erase-terms */
    statement(q => "DELETE FROM persons WHERE person = " + P(q) + " AND person NOT IN (SELECT person FROM pay_subs)"), /* plant:erase-payer-kept */
    /* The run's stamp on a row that stays (a payer's): the hand script names its person only where this stamp is earlier than its own run,
       so a finished run's text names nobody again and a later ask always does (scripts/erase-person.mjs). Nothing else reads it. */
    statement(q => "UPDATE persons SET erased_at = " + q(o.now) + " WHERE person = " + P(q)), /* plant:erase-marker */
  ];
}

export { eraseStatements, oneInvite, NAMES_LEFT, FREED_UNTIL_MERGED, PLACE_LEFT };
