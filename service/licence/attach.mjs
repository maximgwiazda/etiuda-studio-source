/* THE ATTACH, SHARED: the statements that give an organisation its one paid licence, or
 * raise that licence in place, for the owner a sign-in code names. scripts/attach-seats.mjs renders them as text for wrangler
 * (renderSql), and paddle.mjs binds them on D1, so an invoice attached by hand and a payment attached by Paddle can never write
 * a licence two ways.
 *
 *     const made = attachStatements({ tag, run, now, code, org, raise, fresh, orderWhere, noKey, personPrefix, personal, once })
 *     made.statements   [{sql, values}], each value named by ?N and nothing quoted into the text
 *     made.expr         {OWNER, PAID, L, G}: q => SQL, for statements a caller adds after these, each taking its own q
 *
 * Every statement acts only where this run recorded `tag` in orders (G), so the same order applies once whoever runs it twice.
 * What differs between the two callers is passed in: how a raise counts and dates (`raise`), what a new licence holds (`fresh`, its
 * invoiced_until and invoiced_updates_until the invoice's dates, or 0 and none for Paddle's, and its owner's switch `fresh.orgDesks` where given, which a raise never changes, and `fresh.seatSource`, "entra" for the attach's
 * --entra-roles alone, which its raise writes too, and `fresh.pooledOk`, 1 for the attach's --non-persistent, which its raise writes too),
 * and any further condition on recording the order (`orderWhere`); `revenueYear`, where given (an invoice's, named by the attach), is the year
 * the order's revenue arose, which it keeps for its retention (core.mjs ORDER_RETENTION_YEARS); without it the last statement writes the
 * later of the order's own year and its licence's end year, the safe form where no revenue date is held. `release` {provider, sub, buyerCode, txn, seats, paidUntil} records a payment provider's
 * subscription the route held against the licence this attach raises or makes (from then on the route
 * treats it as any known subscription), contributing these seats, paid until `paidUntil` where the caller names the subscription's own end and otherwise as the licence is after the attach, its current period
 * `txn`, and binds the subscription to that buyer's code where a provider names its buyer only at checkout (Stripe), the operator's attach
 * standing over a code the checkout carried or dropped, and settles that subscription's held notices (their person cleared); the order is recorded only where the buyer's code is known and the subscription is not known already. The organisation is `org.provider` and `org.org`, SQL for
 * admits' two columns. Nothing here imports core.mjs: the caller hands
 * NO_KEY, PERSON and PERSONAL as `noKey`, `personPrefix` and `personal`. `owned` (a personal order) raises only a licence the owner owns.
 */

/** A statement's values in the order it names them, as core.mjs params(): q(v) is the ?N for v, the same N for the same value. */
function params() {
  const values = [];
  const q = v => { const x = v === undefined ? null : v; let i = values.indexOf(x); if (i < 0) { values.push(x); i = values.length - 1; } return "?" + (i + 1); };
  q.values = values;
  return q;
}
const statement = build => { const q = params(); const sql = build(q); return { sql, values: q.values }; };

/* A PERSON REMOVED, TOLD TO THE TEAMS THEY LEAD (freed_notices.removed): each of their Studio keys, the ones they signed out of included, and every key
   a team was set under (team_leads), which no purge takes, to each standing team t of theirs where `cond` holds, so its relay refuses the key that
   leads it past the end of its certificates too. For the freeings by an administrator, a team leader or the person's own leaving alone; every other
   one is told by freed_desks' triggers and lapses. SQL for person P, licence L and the instant `now`, always past the team's last word on its leader
   (teams.removed, which freed_notices' triggers keep); before the statements that take the keys and the teams' leader away. `moved`, 1 where nobody took
   the role: the leader went to another licence (LEFT_BY), and may take the team up again once nothing holds it there. */
const REMOVED_LEAD = (P, L, now, cond, moved) => {
  const at = "MAX(" + now + ", k.at + 1, ABS(t.removed) + 1)";
  return "INSERT INTO freed_notices (rt, url, lead, licence, desk_key, at, removed, moved) SELECT t.rt, t.url, k.lead, " + L + ", k.lead, " + at + ", " + at + ", " + (moved || 0)
    + " FROM teams t CROSS JOIN (SELECT lead, NULL AS rt, MAX(at) AS at FROM (SELECT lead, proved_at AS at FROM bindings WHERE person = " + P
    + " UNION ALL SELECT lead, proved_at FROM computers WHERE person = " + P + ") GROUP BY lead"
    + " UNION ALL SELECT l.lead, l.rt, 0 FROM team_leads l JOIN teams lt ON lt.rt = l.rt WHERE lt.person = " + P /* plant:removed-lead-key */
    + ") k WHERE (k.rt IS NULL OR k.rt = t.rt) AND t.person = " + P + " AND t.ended_at = 0 AND t.rt IS NOT NULL AND t.url IS NOT NULL AND " + cond
    + " ON CONFLICT (rt, desk_key) DO UPDATE SET at = MAX(at, excluded.at), removed = MAX(removed, excluded.removed), moved = excluded.moved, tries = 0, next_at = 0";
};
/* The acts that say so, one written by each way an ownership passes. */
const TOOK_ACTS = "'owner/take', 'owner/request:done', 'owner/transfer:done'";
/* AN OWNERSHIP PERSON P TOOK OVER on licence L, by a transfer, a request or its owner's erasure, and did not buy (SQL): read from the administrators' acts,
   which name the new owner alone and so outlive the former owner's erasure. */
const tookOver = (L, P) => "EXISTS (SELECT 1 FROM admin_acts a WHERE a.licence = " + L + " AND a.act IN (" + TOOK_ACTS + ") AND a.actor = " + P + ")";
/* A team (a row t of teams) whose licence stands without its leader: another's, not refunded, and no trial that is over, which nobody can renew. */
const STAYS_BEHIND = (t, now) => "EXISTS (SELECT 1 FROM licences tl WHERE tl.id = " + t + ".licence AND tl.refunded = 0 AND tl.owner IS NOT " + t + ".person"
  + " AND IFNULL(tl.trial_ends > " + now + ", 1)" /* plant:trial-over-left */
  + ")";
/* How long the relay works a team past its paid end (the pinned relay/core.cjs WORK_AFTER_MS). */
const WORK_AFTER_MS = 30 * 24 * 60 * 60 * 1000;
/* Whether it stays there as its leader goes to licence Y. BY DECISION, whoever makes the move, their company's directory too: a team stays with another
   owner's licence that is paid for, or was until its relay stops working, since an invoice is paid late; and with one run out where its leader goes to a
   licence of their own. From a trial over, or between two of one owner, it goes with its leader; not where Y was handed to that owner, whose act it is not.
   And with the leader's own, paid and running, where Y is another's. */
const LEFT_BY = (t, Y, now) => "(0"
  + " OR EXISTS (SELECT 1 FROM licences ol JOIN licences oy ON oy.id = " + Y + " WHERE ol.id = " + t + ".licence AND ol.owner IS " + t + ".person AND oy.owner IS NOT " + t + ".person AND ol.refunded = 0 AND ol.trial_ends IS NULL AND ol.paid_until > " + now + ")" /* plant:own-team-stays */
  + " OR " + STAYS_BEHIND(t, now) + " AND EXISTS (SELECT 1 FROM licences yl JOIN licences xl ON xl.id = " + t + ".licence WHERE yl.id = " + Y + " AND (yl.owner IS " + t + ".person OR (1"
  + " AND (0"
  + " OR yl.owner IS NOT xl.owner" /* plant:move-one-owner */
  + " OR EXISTS (SELECT 1 FROM ownership_moves ym WHERE ym.licence = yl.id AND ym.done_at IS NOT NULL)" /* plant:move-handed-over */
  + ")"
  + " AND xl.paid_until > " + now + " - " + WORK_AFTER_MS /* plant:move-ran-out */ /* never a trial, whose paid_until is 0 */
  + "))))";

function attachStatements(o) {
  /* The owner by the code the order names, or, where the caller hands `owner` (SQL naming one person, scripts/attach-seats.mjs --owner-address:
     (board 1017) an order paid by invoice names the owner by email), by that. */
  const OWNER = o.owner ? o.owner : q => "(SELECT person FROM persons WHERE code = " + q(o.code) + ")";
  /* With `once` (the operator's rendered SQL, which can be applied twice), the order is also unfinished: its licence is recorded by the
     last statement alone, so a replay of the same text finds it finished and changes nothing. A bound batch is atomic and needs no more. */
  const G = q => "EXISTS (SELECT 1 FROM orders WHERE tag = " + q(o.tag) + " AND run = " + q(o.run) + (o.once ? " AND licence IS NULL" : "") + ")"; /* plant:attach-replay-once */
  /* One kind of licence is made: one seat serves the desk and Studio alike. */
  if (o.deskOnly) throw new Error("a desk-only licence is no longer made: one seat serves the desk and Studio");
  /* The organisation's paid licence, or the one `o.paid` names (a payment's licence of the buyer's own, pay.mjs). */
  /* With `owned` (a personal order), the licence must also be the owner's: an admission by name on another's licence is no ownership. */
  const PAID = o.paid ? o.paid : q => "(SELECT a.licence FROM admits a JOIN licences l ON l.id = a.licence WHERE a.provider = " + o.org.provider(q) + " AND a.org = "
      + o.org.org(q) + " AND l.trial_ends IS NULL AND l.refunded = 0" + (o.owned ? " AND l.owner = " + OWNER(q) : "") + " ORDER BY a.licence LIMIT 1)"; /* plant:attach-personal-owned */
  /* Then the one this order made. */
  const L = q => "COALESCE(" + PAID(q) + ", (SELECT id FROM licences WHERE key_hash = " + q(o.tag) + "))";
  const expr = { OWNER, PAID, L, G };
  /* PAYING FOR WHAT ONE ALREADY OWNS IS NO MOVE (a ruling): where the order raises a licence that was handed to its owner, not one they bought, and their seat is
     on another paid licence that runs, their seat, keys and teams stay there. A licence the order makes has no such act, and one it raises
     is theirs by now. True or false through the whole batch. */
  const SEAT_STAYS = q => "EXISTS (SELECT 1 FROM seats ss JOIN licences sa ON sa.id = ss.licence WHERE ss.person = " + OWNER(q) + " AND sa.id <> " + L(q)
    + " AND sa.refunded = 0" /* plant:order-stays-refunded */
    + " AND sa.trial_ends IS NULL" /* plant:order-stays-trial */
    + " AND sa.paid_until > " + q(o.now) /* plant:order-stays-runs */
    + " AND " + tookOver(L(q), OWNER(q)) /* plant:order-stays-took */
    + ")";
  const MOVES = q => " AND NOT " + SEAT_STAYS(q);
  const f = o.fresh;
  const out = [
    /* 0: the order, recorded by this run, once, and only for an owner the service has answered a code */
    statement(q => "INSERT INTO orders (tag, run, at" + (o.revenueYear ? ", revenue_year" : "") + ") SELECT " + q(o.tag) + ", " + q(o.run) + ", " + q(o.now)
      + (o.revenueYear ? ", " + q(o.revenueYear) : "") + " WHERE " + OWNER(q) + " IS NOT NULL"
      + (o.orderWhere ? " AND " + o.orderWhere(q, expr) : "")
      + (o.release ? " AND (SELECT person FROM persons WHERE code = " + q(o.release.buyerCode) + ") IS NOT NULL AND NOT EXISTS (SELECT 1 FROM pay_subs WHERE provider = " + q(o.release.provider) + " AND sub = "
        + q(o.release.sub) + ")" : "") + " ON CONFLICT (tag) DO NOTHING"), /* plant:attach-release-once */
    /* 1: the organisation's paid licence, raised in place */
    statement(q => "UPDATE licences SET " + o.raise(q, expr) + " WHERE id = " + PAID(q) + " AND " + G(q)),
    /* 2: otherwise a new paid licence for it */
    statement(q => "INSERT INTO licences (key_hash, email_hash, org, seats, updates_until, paid_until, refunded, owner, invoiced_until, invoiced_updates_until"
      + (f.orgDesks ? ", org_desks" : "") + (f.seatSource ? ", seat_source" : "") + (f.pooledOk ? ", pooled_ok" : "") + ") SELECT "
      + [q(o.tag), q(o.noKey), q(f.org), f.seats(q), f.updatesUntil(q), f.paidUntil(q), "0", OWNER(q), f.invoicedUntil(q), f.invoicedUpdatesUntil(q)]
        .concat(f.orgDesks ? [f.orgDesks(q)] : []).concat(f.seatSource ? [f.seatSource(q)] : []).concat(f.pooledOk ? [f.pooledOk(q)] : []).join(", ")
      + " WHERE " + G(q) + " AND " + PAID(q) + " IS NULL"),
  ];
  /* `paidUntil` is the subscription's own paid end, the provider's period end, which the caller must name: the licence's end is never copied in its place. */
  const releasedPaid = q => { if (o.release && !Number.isFinite(o.release.paidUntil)) throw new Error("a released subscription needs its own paid end"); return q(o.release.paidUntil); }; /* plant:attach-release-paid */
  const released = () => (o.release ? [statement(q => "INSERT INTO pay_subs (provider, sub, licence, person, seats, paid_until, status, txn, updated_at) SELECT "
    + [q(o.release.provider), q(o.release.sub), L(q), "(SELECT person FROM persons WHERE code = " + q(o.release.buyerCode) + ")", q(o.release.seats),
      releasedPaid(q), "'active'", q(o.release.txn), q(o.now)].join(", ")
    + " WHERE " + G(q) + " ON CONFLICT (provider, sub) DO NOTHING"), /* plant:attach-release */
    statement(q => "INSERT INTO pay_binds (provider, sub, code, managed, at) SELECT " + [q(o.release.provider), q(o.release.sub), q(o.release.buyerCode), "0", q(o.now)].join(", ")
      + " WHERE " + G(q) + " ON CONFLICT (provider, sub) DO UPDATE SET code = excluded.code"),
    /* The holds of the subscription this attach records are settled by it, and only those (board 1020): their notices name nobody from here,
       so the buyer's programs no longer show them (pay.mjs buyerFacts). */
    statement(q => "UPDATE pay_events SET person = NULL WHERE provider = " + q(o.release.provider) + " AND sub = " + q(o.release.sub) + " AND outcome LIKE 'held:%' AND " + G(q))] : []); /* plant:attach-release-settles */
  /* The order's revenue year where none was named: the later of its own year and its licence's end year, once the licence is raised. */
  const revenue = () => [statement(q => "UPDATE orders SET revenue_year = MAX(CAST(strftime('%Y', at / 1000, 'unixepoch') AS INTEGER), COALESCE((SELECT CAST(strftime('%Y', paid_until / 1000, 'unixepoch') AS INTEGER) FROM licences WHERE id = "
    + L(q) + "), 0)) WHERE tag = " + q(o.tag) + " AND run = " + q(o.run) + " AND revenue_year IS NULL")]; /* plant:revenue-later */
  const orderLicence = () => [statement(q => "UPDATE orders SET licence = " + L(q) + " WHERE tag = " + q(o.tag) + " AND run = " + q(o.run) + " AND licence IS NULL")]; /* plant:attach-order-licence */
  out.push(
    /* 3: the licence admits the organisation, its owner, and where asked the provider's personal accounts as desks */
    statement(q => "INSERT INTO admits (licence, provider, org) SELECT " + L(q) + ", " + o.org.provider(q) + ", " + o.org.org(q) + " WHERE " + G(q) + " ON CONFLICT DO NOTHING"),
    statement(q => "INSERT INTO admits (licence, provider, org) SELECT " + L(q) + ", provider, " + q(o.personPrefix) + " || person FROM persons WHERE "
      + (o.owner ? "person = " + OWNER(q) : "code = " + q(o.code)) + " AND " + G(q) + " ON CONFLICT DO NOTHING"),
  );
  if (o.allowPersonal) out.push(statement(q => "INSERT INTO admits (licence, provider, org) SELECT " + L(q) + ", " + o.org.provider(q) + ", " + q(o.personal)
    + " WHERE " + G(q) + " ON CONFLICT DO NOTHING"));
  out.push(
    /* 4: the owner's trial superseded, and their seat and keys moved to the paid licence */
    statement(q => "UPDATE licences SET trial_ends = MIN(trial_ends, " + q(o.now) + ") WHERE owner = " + OWNER(q) + " AND trial_ends IS NOT NULL AND id <> " + L(q) + " AND " + G(q)),
    /* A seat moved off a licence the owner does not own is kept as left there (departures), so they and its leaders are told; their own trial is not one. */
    statement(q => "INSERT INTO departures (licence, person, to_licence, why, at) SELECT s.licence, s.person, " + L(q) + ", 'own-licence', " + q(o.now)
      + " FROM seats s JOIN licences f ON f.id = s.licence WHERE s.person = " + OWNER(q) + " AND s.licence <> " + L(q) + " AND s.proved_at > 0 AND f.owner IS NOT " + OWNER(q)
      + MOVES(q) /* plant:order-stays-departure */
      + " AND " + G(q) + " ON CONFLICT (licence, person) DO UPDATE SET to_licence = excluded.to_licence, why = excluded.why, at = excluded.at"), /* plant:attach-departure */
    /* The teams they led on someone else's licence stay there, and are told so before their keys move; not one they were already told of. */
    statement(q => REMOVED_LEAD(OWNER(q), "t.licence", q(o.now), STAYS_BEHIND("t", q(o.now)) + " AND t.removed <= 0 AND " + G(q)
      + MOVES(q), /* plant:order-stays-left-behind */
      1)), /* plant:attach-left-behind */
    /* The keys before the seat, which SEAT_STAYS reads. */
    statement(q => "UPDATE bindings SET licence = " + L(q) + " WHERE person = " + OWNER(q) + " AND " + G(q)
      + MOVES(q)), /* plant:order-stays-keys */
    statement(q => "UPDATE seats SET licence = " + L(q) + " WHERE person = " + OWNER(q) + " AND " + G(q)
      + MOVES(q)), /* plant:order-stays-seat */
  );
  /* 5: THE TRIAL'S PEOPLE CARRIED OVER: everyone seated on a trial of the owner's (a seat not freed) is admitted on the paid licence by name, on
     the team they were on, and the first seated are carried there while it has seats; the rest stay admitted, seated by their next sign-in
     once a seat is free, and are kept as left for want of a seat (departures, 'no-seat'), so they and the owner are told. One who left the
     trial before, their seat freed or gone elsewhere, is not on it and not carried. The removals and the co-administrators, pending addresses
     included, of the owner's latest licence before it, each list's own (LATEST), hold on the paid licence too; the owner is never their own co-administrator.
     The whole team only, chosen for team leaders' statistics on a trial or a refunded licence of theirs, holds there too. After a refund and
     a new order people come back to their teams by an invitation or by signing in. */
  const TRIALS = q => "(SELECT id FROM licences WHERE owner = " + OWNER(q) + " AND trial_ends IS NOT NULL AND id <> " + L(q) + ")";
  const LEFT = q => "(SELECT id FROM licences WHERE owner = " + OWNER(q) + " AND (trial_ends IS NOT NULL OR refunded = 1) AND id <> " + L(q) + ")";
  const SEATED = (q, s) => s + ".licence IN " + TRIALS(q) + " AND " + s + ".person IS NOT " + OWNER(q) + " AND " + s + ".proved_at > 0"; /* plant:carry-seated */
  const ROOM = q => "((SELECT seats FROM licences WHERE id = " + L(q) + ") - (SELECT COUNT(*) FROM seats o WHERE o.licence = " + L(q) + " AND o.proved_at > 0))";
  /* THE OWNER'S LATEST LICENCE BEFORE THIS ONE, refunded or a trial, for one list, by when they last ran that list: a refunded one to its refund, a trial to its
     last removal (REMOVED_AT) or its last co-administrator's change (COADMIN_AT), since opening Studio after a refund starts or hands back a trial nobody ran.
     Never a paid licence that still runs. */
  const LATEST = (q, ranAt) => "(SELECT f.id FROM licences f WHERE f.id IN " + LEFT(q) + " ORDER BY CASE WHEN f.refunded = 1 THEN f.refunded_at ELSE " + ranAt + " END DESC LIMIT 1)"; /* plant:latest-one */
  const ACT_AT = acts => "COALESCE((SELECT MAX(a.at) FROM admin_acts a WHERE a.licence = f.id AND a.act IN (" + acts + ")), 0)";
  const REMOVED_AT = "MAX(COALESCE((SELECT MAX(x.at) FROM licence_exclusions x WHERE x.licence = f.id), 0), " + ACT_AT("'person/remove'") + ")", COADMIN_AT = ACT_AT("'coadmin/add', 'coadmin/remove'");
  /* Its removals, co-administrators and the choice are carried by the licence's first order alone: a later one adding seats leaves the
     paid licence's own revokes, lifted removals and choice as they stand. */
  const FIRST = q => "NOT EXISTS (SELECT 1 FROM orders WHERE licence = " + L(q) + " AND tag <> " + q(o.tag) + ")"; /* plant:carry-first-order */
  out.push(
    statement(q => "INSERT INTO admits (licence, provider, org) SELECT " + L(q) + ", s.provider, " + q(o.personPrefix) + " || s.person FROM seats s WHERE "
      + SEATED(q, "s") + " AND " + G(q) + " ON CONFLICT DO NOTHING"), /* plant:carry-admits */
    statement(q => "UPDATE OR IGNORE admitted_by SET licence = " + L(q) + " WHERE licence IN " + TRIALS(q) + " AND person IN (SELECT s.person FROM seats s WHERE "
      + SEATED(q, "s") + ") AND " + G(q)),
    statement(q => "INSERT INTO departures (licence, person, to_licence, why, at) SELECT licence, person, " + L(q) + ", 'no-seat', " + q(o.now)
      + " FROM (SELECT s.licence AS licence, s.person AS person, ROW_NUMBER() OVER (ORDER BY s.seated_at, s.person) AS n FROM seats s WHERE " + SEATED(q, "s") + ")"
      + " WHERE n > " + ROOM(q) + " AND " + G(q)
      + " ON CONFLICT (licence, person) DO UPDATE SET to_licence = excluded.to_licence, why = excluded.why, at = excluded.at"), /* plant:carry-no-seat */
    statement(q => "UPDATE seats SET licence = " + L(q) + " WHERE " + SEATED(q, "seats") + " AND NOT EXISTS (SELECT 1 FROM departures d WHERE d.licence = seats.licence "
      + "AND d.person = seats.person AND d.why = 'no-seat' AND d.to_licence = " + L(q) + " AND d.at = " + q(o.now) + ") AND " + G(q)), /* plant:carry-seats */
    statement(q => "UPDATE bindings SET licence = " + L(q) + " WHERE licence IN " + TRIALS(q) + " AND person IN (SELECT person FROM seats WHERE licence = " + L(q) + ") AND " + G(q)),
    /* No removal of somebody let in again on the trial since: one this order has just admitted by name, or a co-administrator added after it. */
    statement(q => "INSERT INTO licence_exclusions (licence, person, address, by, at) SELECT " + L(q) + ", person, address, by, at FROM licence_exclusions WHERE licence = "
      + LATEST(q, REMOVED_AT) + " AND NOT EXISTS (SELECT 1 FROM admits m WHERE m.licence = " + L(q) + " AND m.org = " + q(o.personPrefix) + " || licence_exclusions.person)" /* plant:carry-let-in */
      + " AND NOT EXISTS (SELECT 1 FROM co_admins b WHERE b.licence = " + LATEST(q, COADMIN_AT) + " AND b.person = licence_exclusions.person" /* plant:carry-coadmin-again */
      + " AND b.added_at > licence_exclusions.at" /* plant:carry-coadmin-since */
      + ")"
      + " AND " + FIRST(q) + " AND " + G(q) + " ON CONFLICT DO NOTHING"), /* plant:carry-exclusions */
    /* Nor is somebody kept out by them a co-administrator: a removal on the trial ends what the refunded licence made them. */
    statement(q => "INSERT INTO co_admins (licence, person, address, added_by, added_at, became_at) SELECT " + L(q) + ", person, address, added_by, added_at, became_at "
      + "FROM co_admins WHERE licence = " + LATEST(q, COADMIN_AT) + " AND person IS NOT " + OWNER(q)
      + " AND NOT EXISTS (SELECT 1 FROM licence_exclusions x WHERE x.licence = " + L(q) + " AND x.person = co_admins.person)" /* plant:carry-coadmins-removed */
      + " AND " + FIRST(q) + " AND " + G(q) + " ON CONFLICT DO NOTHING"), /* plant:carry-coadmins */
    /* With the addresses awaited, who was dismissed since they were added: one of theirs makes them no co-administrator here either. */
    statement(q => "INSERT INTO coadmin_revokes (licence, person, at) SELECT " + L(q) + ", person, at FROM coadmin_revokes WHERE licence = " + LATEST(q, COADMIN_AT)
      + " AND " + FIRST(q) + " AND " + G(q) + " ON CONFLICT DO NOTHING"), /* plant:carry-revokes */
    statement(q => "UPDATE licences SET stats_people = 0 WHERE id = " + L(q) + " AND EXISTS (SELECT 1 FROM licences WHERE id IN " + LEFT(q) + " AND stats_people = 0) AND " + FIRST(q) + " AND " + G(q)), /* plant:carry-stats */
  );
  /* 6: THE TEAMS AND WHAT STANDS WITH THEM, from each trial of the owner's and each licence of theirs that was refunded: the lasting record of
     each team, its doors, its orders and how they ended, the orders on its people and the catalogs offered to it, which are read on their team's licence
     alone, so no team is left on a licence that has gone. Of a trial also its open requests and invitations, the role of its leaders, and the places of the
     computers of those who were carried. A row the paid licence already holds stands. */
  /* And every other team of the owner's own, but one they were removed from or have just left behind: it goes with their keys. */
  const THEIRS = q => " OR (person = " + OWNER(q) + " AND ended_at = 0 AND removed <= 0"
    + MOVES(q) /* plant:order-stays-teams */
    + ")"; /* plant:attach-teams-follow */
  for (const t of ["teams", "doors", "teams_left", "teams_ended", "team_ends", "move_orders", "move_ended", "people_orders", "catalog_offers"])
    out.push(statement(q => "UPDATE OR IGNORE " + t + " SET licence = " + L(q) + " WHERE (licence IN " + LEFT(q) + (t === "teams" ? THEIRS(q) : "") + ") AND " + G(q))); /* plant:carry-teams */
  for (const t of ["asks", "invites"])
    out.push(statement(q => "UPDATE OR IGNORE " + t + " SET licence = " + L(q) + " WHERE licence IN " + TRIALS(q) + " AND " + G(q))); /* plant:carry-asks */
  /* A leader with no seat here keeps the role with their team, as one signed out does; the places of theirs stay on the trial, where their freeing reads them
     (core.mjs freedLeft). */
  const WAITING = q => " OR person IN (SELECT person FROM departures WHERE to_licence = " + L(q) + " AND why = 'no-seat')"; /* plant:carry-role */
  for (const t of ["lead_names", "desk_keys"])
    out.push(statement(q => "UPDATE OR IGNORE " + t + " SET licence = " + L(q) + " WHERE licence IN " + TRIALS(q) + " AND (person IN (SELECT person FROM seats WHERE licence = " + L(q) /* plant:carry-places */
      + " AND proved_at > 0)" + (t === "lead_names" ? WAITING(q) : "") + ") AND " + G(q)));
  /* The computers of people erased on the trial, copied to the same end: a leader's check names those of the licence their seat is on, while it runs, so on a
     trial that is over nobody is told. One held here for somebody else on the same computer (until = 0) stays held. */
  out.push(statement(q => "INSERT INTO erasures (licence, desk_key, until) SELECT " + L(q) + ", desk_key, until FROM erasures WHERE licence IN " + TRIALS(q) + " AND " + G(q)
    + " ON CONFLICT (licence, desk_key) DO UPDATE SET until = MAX(erasures.until, excluded.until) WHERE erasures.until > 0")); /* plant:carry-erasures */
  /* Whose people may still knock on whose teams (team_ties), copied: a relay not yet told of a key freed on the trial is told by the trial's own row, where
     its leader found no seat here (core.mjs grantFreedOf). Of two for one person and leader the longer stands: 0, live, then -1, not stamped, then the later
     end. The trial's own end here, so a later order brings back none that has ended on the paid licence since. */
  out.push(
    statement(q => "INSERT INTO team_ties (licence, person, lead, ended) SELECT " + L(q) + ", person, lead, ended FROM team_ties WHERE licence IN " + TRIALS(q) + " AND " + G(q)
      + " ON CONFLICT (licence, person, lead) DO UPDATE SET ended = CASE WHEN ended = 0 OR excluded.ended = 0 THEN 0 WHEN MIN(ended, excluded.ended) < 0 THEN -1 ELSE MAX(ended, excluded.ended) END" /* plant:carry-ties-longer */
      ), /* plant:carry-ties */
    statement(q => "UPDATE team_ties SET ended = " + q(o.now) + " WHERE licence IN " + TRIALS(q) + " AND ended <= 0 AND " + G(q)), /* plant:carry-ties-over */
  );
  return { statements: out.concat(released(), revenue(), orderLicence()), expr };
}

/** The statements as one text for `wrangler d1 execute --command`: each ?N replaced by its value as an SQL literal (a string
 *  quoted with its quotes doubled, a whole number as written, null as NULL), each statement ending in a semicolon. */
function renderSql(statements) {
  const literal = v => {
    if (v === null) return "NULL";
    if (typeof v === "number") { if (!Number.isSafeInteger(v)) throw new Error("a value the attach renders is a whole number: " + v); return String(v); }
    return "'" + String(v).replace(/'/g, "''") + "'";
  };
  return statements.map(s => s.sql.replace(/\?(\d+)/g, (_, n) => literal(s.values[Number(n) - 1])) + ";").join("\n");
}

export { attachStatements, renderSql, params, statement, REMOVED_LEAD, STAYS_BEHIND, LEFT_BY, WORK_AFTER_MS, tookOver, TOOK_ACTS };
