/* THE STAND-IN D1 BINDS AS D1 DOES: tests/d1-stand-in.mjs refuses a statement bound with more or fewer values than its
 * placeholders name, where node's SQLite would quietly drop a value no ?NNN names. Without it a service statement that binds
 * a value it no longer names passes every leg in node and fails on Cloudflare. It also counts `changes` as D1 does, with the
 * rows a trigger or a foreign key action writes, so a service that reads "one row" fails here as it would there.
 *
 *   db1  a statement bound with exactly the values its ?NNN name runs, through prepare().bind() and through batch()
 *   db2  one value more than the highest ?NNN is refused with D1's error, and so is one fewer; a batch holding such a
 *        statement throws whole, so nothing of it is written
 *   db3  bare ? count one value each, and a ?NNN named twice still takes one value
 *   db4  CONTROL: the refusal is the stand-in's, not SQLite's: node's SQLite, given the same over-bound statement
 *        rewritten as the stand-in rewrites it, runs it and drops the extra value
 *   db5  `changes` counts the rows a statement's triggers and foreign key actions write, alone and in a batch, 0 where
 *        nothing was written
 *
 *     node tests/d1-stand-in-binds.mjs
 */
import { DatabaseSync } from "node:sqlite";

const { standInD1 } = await import("./d1-stand-in.mjs");
const EXPECTED = 5;
let asserted = 0, failed = 0;
function check(ok, line) {
  asserted++;
  if (ok) console.log("  ok   " + line);
  else { failed++; console.log("  FAIL " + line); }
}
const refusal = async (fn) => { try { await fn(); return null; } catch (e) { return String(e && e.message || e); } };
const d1Said = (m) => typeof m === "string" && /^D1_ERROR: Wrong number of parameter bindings/.test(m);

const db = standInD1("CREATE TABLE t (a INTEGER, b INTEGER);");

const exact = await refusal(() => db.prepare("INSERT INTO t (a, b) VALUES (?1, ?2)").bind(1, 2).run());
const inBatch = await refusal(() => db.batch([db.prepare("INSERT INTO t (a, b) VALUES (?1, ?2)").bind(3, 4)]));
const rows1 = (await db.prepare("SELECT COUNT(*) AS n FROM t").first()).n;
check(exact === null && inBatch === null && rows1 === 2,
  "db1 a statement bound with exactly the values it names runs, alone and in a batch: " + JSON.stringify({ exact, inBatch, rows1 }));

const over = await refusal(() => db.prepare("INSERT INTO t (a, b) VALUES (?1, ?2)").bind(5, 6, 7).run());
const under = await refusal(() => db.prepare("INSERT INTO t (a, b) VALUES (?1, ?2)").bind(5).run());
const batchOver = await refusal(() => db.batch([
  db.prepare("INSERT INTO t (a, b) VALUES (?1, ?2)").bind(8, 9),
  db.prepare("UPDATE t SET b = ?1 WHERE a = ?2").bind(0, 1, 99),
]));
const rows2 = (await db.prepare("SELECT COUNT(*) AS n FROM t").first()).n;
check(d1Said(over) && d1Said(under) && d1Said(batchOver) && rows2 === 2,
  "db2 one value more, or one fewer, than the statement names is refused with D1's error, and a batch holding one writes nothing: "
  + JSON.stringify({ over: !!over && over.slice(0, 70), under: !!under && under.slice(0, 70), batch: !!batchOver, rows2 }));

const bare = await refusal(() => db.prepare("SELECT ? AS x, ? AS y").bind(1, 2).first());
const bareOver = await refusal(() => db.prepare("SELECT ? AS x").bind(1, 2).first());
const twice = await refusal(() => db.prepare("SELECT ?1 AS x, ?1 AS y").bind(7).first());
check(bare === null && d1Said(bareOver) && twice === null,
  "db3 each bare ? takes one value, and a ?NNN named twice takes one: " + JSON.stringify({ bare, bareOver: !!bareOver, twice }));

const raw = new DatabaseSync(":memory:");
raw.exec("CREATE TABLE t (a INTEGER, b INTEGER);");
let rawSaid = null;
try { raw.prepare("INSERT INTO t (a, b) VALUES (?, ?)").run(5, 6); } catch (e) { rawSaid = String(e && e.message || e); }
const rawRows = raw.prepare("SELECT COUNT(*) AS n FROM t").get().n;
check(rawSaid === null && rawRows === 1 && d1Said(over),
  "db4 CONTROL: node's SQLite runs the rewritten statement the stand-in refuses, so the refusal is the stand-in's own: "
  + JSON.stringify({ rawSaid, rawRows }));

const fired = standInD1("CREATE TABLE p (id INTEGER PRIMARY KEY); CREATE TABLE c (p INTEGER REFERENCES p (id) ON DELETE CASCADE);"
  + "CREATE TABLE log (x); CREATE TRIGGER pi AFTER INSERT ON p BEGIN INSERT INTO log VALUES (1); END;");
const put = fired.prepare("INSERT INTO p VALUES (?1) ON CONFLICT DO NOTHING");
const alone = (await put.bind(1).run()).meta.changes, again = (await put.bind(1).run()).meta.changes;
await fired.prepare("INSERT INTO c VALUES (1)").run();
const both = (await fired.batch([put.bind(2), fired.prepare("DELETE FROM p WHERE id = 1"), fired.prepare("SELECT * FROM p")])).map((r) => r.meta.changes);
check(alone === 2 && again === 0 && both.join() === "2,2,0",
  "db5 changes counts what D1 counts, a trigger's and a cascade's rows too: " + JSON.stringify({ alone, again, batch: both }));

console.log("#counts checks=" + asserted + " failed=" + failed + " expected=" + EXPECTED);
if (asserted !== EXPECTED) { console.log("SUITE DID NOT COMPLETE: " + asserted + " of " + EXPECTED); process.exit(78); }
process.exit(Math.min(failed, 63));
