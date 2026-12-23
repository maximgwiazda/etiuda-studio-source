/* A STAND-IN D1, for running service/licence/ in node as Cloudflare runs it (board 936, the queries run on real SQLite). It executes the service's SQL unchanged on node's own SQLite (node:sqlite, in
 * memory), as the engine's relay/test/do-ctx.cjs does for the relay's objects, through the part of D1's API the service
 * uses and no more:
 *
 *   db.prepare(sql).bind(...values)   positional values, for ? and ?NNN alike
 *   stmt.first()                      the first row as a plain object, or null
 *   stmt.all()                        { results, success, meta: { changes, last_row_id } }
 *   stmt.run()                        the same
 *   db.batch([stmt, ...])             every statement in one transaction, rolled back whole on a throw, as D1's batch is
 *
 * `changes` COUNTS AS D1'S DOES: the difference of total_changes() round the statement, so the rows its triggers and foreign
 * key actions write are in it too. One row inserted into a table with a trigger reports 2 or more, never "one row".
 *
 * EVERY CALL YIELDS TO THE EVENT LOOP BEFORE IT RUNS, as a call to D1 crosses the network, so two requests in flight
 * interleave at each statement exactly as two Worker requests may: a decision taken by reading and then writing races
 * here as it would there, and one taken inside a statement or a batch does not, since a statement and a batch run whole.
 *
 * A LEG THAT RACES makes the worst interleaving certain rather than likely: `db.pair(n)` holds each call until n are
 * waiting (or 50 ms pass with fewer), then lets them run in the order they came, so n requests making the same calls
 * meet the database together at every statement, each one's read before any one's write. `db.pair(0)` ends it.
 */
import { DatabaseSync } from "node:sqlite";

const tick = () => new Promise(resolve => setImmediate(resolve));

/* D1 binds ?NNN by position, as SQLite does; node:sqlite reads ?NNN as a named parameter and binds it from no array. So each
   ?NNN is written as ? with the NNNth value at that place, which binds the same value to the same place. The service writes
   no ? inside a string literal, so nothing else is touched. */
function numbered(sql, values) {
  bindsAsNamed(sql, values);
  if (!/\?\d/.test(sql)) return [sql, values];
  const out = [];
  return [sql.replace(/\?(\d+)/g, (_, n) => { out.push(values[Number(n) - 1]); return "?"; }), out];
}

/* D1 REFUSES A STATEMENT THAT BINDS A VALUE NO PLACEHOLDER NAMES (workerd's local D1 answers such a sign-in 500), where
   node's SQLite, given ?NNN rewritten as above, would quietly drop it. So the count is held here: a statement takes as many
   values as SQLite's parameter count, the highest ?NNN or the number of bare ?, and one bound with more or fewer throws
   D1's error. The service catches it as it would on Cloudflare and answers a fault; the line written to stderr names the
   statement, so the fault a leg reads has its cause beside it. The service mixes no bare ? with ?NNN. */
function bindsAsNamed(sql, values) {
  let want = 0;
  for (const m of sql.matchAll(/\?(\d*)/g)) want = m[1] ? Math.max(want, Number(m[1])) : want + 1;
  if (values.length === want) return;
  const said = "D1_ERROR: Wrong number of parameter bindings for SQL query (" + values.length + " bound, " + want + " named): "
    + sql.replace(/\s+/g, " ").slice(0, 200);
  process.stderr.write("d1-stand-in: " + said + "\n");
  throw new Error(said);
}

function standInD1(schemaSql) {
  const db = new DatabaseSync(":memory:");
  db.exec("PRAGMA foreign_keys = ON;");
  if (schemaSql) db.exec(schemaSql);
  let calls = 0, pairing = 0, waiting = [];
  function gate() {
    if (!pairing) return tick();
    return new Promise(resolve => {
      waiting.push(resolve);
      if (waiting.length >= pairing) { const all = waiting; waiting = []; for (const r of all) setImmediate(r); }
      else setTimeout(() => { const i = waiting.indexOf(resolve); if (i >= 0) { waiting.splice(i, 1); resolve(); } }, 50);
    });
  }

  function exec(text, given) {
    const [sql, values] = numbered(text, given);
    const st = db.prepare(sql);
    const total = () => Number(db.prepare("SELECT total_changes() AS c").get().c), before = total();
    const rows = st.columns().length ? st.all(...values) : null;
    if (rows) return { results: rows.map(r => Object.assign({}, r)), success: true, meta: { changes: total() - before, last_row_id: 0 } };
    const r = st.run(...values);
    return { results: [], success: true, meta: { changes: total() - before, last_row_id: Number(r.lastInsertRowid) } };
  }

  function statement(sql, values) {
    return {
      sql, values,
      bind(...vs) { return statement(sql, vs.map(v => (v === undefined ? null : v))); },
      async first() { calls++; await gate(); const r = exec(sql, values); return r.results.length ? r.results[0] : null; },
      async all() { calls++; await gate(); return exec(sql, values); },
      async run() { calls++; await gate(); return exec(sql, values); },
    };
  }

  return {
    prepare(sql) { return statement(sql, []); },
    async batch(stmts) {
      calls++;
      await gate();
      db.exec("BEGIN");
      try {
        const out = stmts.map(s => exec(s.sql, s.values));
        db.exec("COMMIT");
        return out;
      } catch (e) { db.exec("ROLLBACK"); throw e; }
    },
    /* For legs only: SQL straight at the database, synchronously, and how many calls the service made. */
    raw: db,
    get calls() { return calls; },
    pair(n) { pairing = n; },
  };
}

export { standInD1 };
