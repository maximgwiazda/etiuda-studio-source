/* WHAT THE LEADER ANSWERED ABOUT A CATALOG SOMEBODY ELSE WRITES, WHERE THEIR OTHER COMPUTER AND THE AGENT'S DESK READ IT. One of the leader's own
 * catalogs carries the answers out in its next edition; this one has no edition of theirs, so they stand in the team's signed file:
 *
 *   answers: [{catalog, f, o, p?}, {catalog, n, k?, p?}]   `f` the digest of a flag's own number and `o` how it was answered ("kept", "passed" on to the
 *            author, or "left" by the author), which the desk that made it looks for; `n` a change answered, under a key only the leader's signing
 *            key makes, so that nobody else can tell which, `k` the signing key it was named under where the same leader has replaced it since.
 *            `p` is the item either was passed on as (src/passed-store.mjs), so the leader's other computer finds the author's answer.
 *
 * Each computer adds what was answered on it and takes back what was undone on it (`own` in answers.json, beside the catalog's review log), so
 * neither puts back what the other took back. What the other answered is read from the file as last seen (`there`).
 *
 * NO NUMBER BOUNDS THEM, since a desk may be away while many follow: one leaves once no desk of the team carries what it answers any more
 * (src/authored-carried.mjs), and a desk's file that cannot be read counts as carrying it. */
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { writeWhole, readOwn, refusedRead, renamePatiently } from "./whole-write.cjs";
import { jsonText } from "./plain-json.mjs";
import { PASSED_FILE, readPassed, stateOf } from "./passed-store.mjs";

const { homeAt, placed } = createRequire(import.meta.url)("./authored-place.cjs");
const ANSWERS_FILE = "answers.json", LOG_FILE = "review-log.json", STORE_FILE = "flags.json";
/* How long an answer stays here before it goes, since one read on a desk cannot be taken back there; and how long nothing may carry what it answers
   before it leaves, so that a desk's file on its way here is waited for. */
const UNDO_MS = 60 * 1000, GONE_MS = 60 * 60 * 1000;
const F_RE = /^[0-9a-f]{64}$/, N_RE = /^[0-9a-f]{32}$/, KEY_ID_RE = /^[a-z]+-[0-9a-f]{16}$/, FLAG_SAID = ["kept", "passed", "left"];
const textOf = (at) => { try { return String(readOwn(at, "utf8")).replace(/^\uFEFF/, ""); } catch (e) { if (refusedRead(e)) throw e; return null; } };
/* Null where there is no file or it is none; one the system will not let be read throws, so nothing is taken as undone. */
const readOr = (at) => { const t = textOf(at); try { const v = JSON.parse(t); return v && typeof v === "object" ? v : null; } catch { return null; } };
/* A record of what was answered that is there and does not read is not an empty one: it throws, so nothing it held is taken back from the team. */
function readWhole(at) {
  const t = textOf(at);
  if (t === null) return {};
  let v = null;
  try { v = JSON.parse(t); } catch { v = null; }
  if (!v || typeof v !== "object" || Array.isArray(v)) throw new Error("what was answered cannot be read at " + at); /* plant:aa-damaged */
  return v;
}
const rowOk = (r) => !!r && typeof r === "object" && typeof r.catalog === "string" && (F_RE.test(String(r.f || "")) && FLAG_SAID.includes(r.o) && r.n === undefined && r.k === undefined
  || N_RE.test(String(r.n || "")) && r.f === undefined && (r.k === undefined || KEY_ID_RE.test(String(r.k)))) && (r.p === undefined || N_RE.test(String(r.p)));
/* "f:<digest>:<answer>[:<item>]" or "n:<name>[:<key>[:<item>]]", the key empty where it is the one in place. */
const idOf = (r) => (r.f ? ["f", r.f, r.o, r.p || ""] : ["n", r.n, r.k || "", r.p || ""]).join(":").replace(/:+$/, "");
const rowOf = (catalog, id) => { const [t, v, a, b] = id.split(":"); return Object.assign({ catalog }, t === "f" ? { f: v, o: a } : Object.assign({ n: v }, a ? { k: a } : {}), b ? { p: b } : {}); };

/** The key a catalog's changes put aside are named under: the leader's own signature of that team and catalog, the same on each of their computers. */
const answersKey = (open, team, catalog) => crypto.createHash("sha256").update(crypto.sign(null, Buffer.from("etiuda-answers\n" + team + "\n" + catalog), open.privateKey)).digest("hex");
const nameOf = (key, desk, row, fingerprint) => crypto.createHmac("sha256", Buffer.from(key, "hex")).update(JSON.stringify([String(desk), String(row), String(fingerprint)])).digest("hex").slice(0, 32); /* plant:aa-keyed */

/** The folders laid out for the catalogs somebody else writes on `team`, [{catalog, home}]. */
function homesOf(teamsFile, team) {
  const at = path.dirname(homeAt(teamsFile, team, "x"));
  let names = [];
  try { names = fs.readdirSync(at); } catch { return []; }
  return names.filter((n) => placed(team, n)).map((catalog) => ({ catalog, home: path.join(at, catalog) }));
}

/* What was answered on this computer, by id; one younger than its Undo waits, unless it went already. */
function answeredHere(home, key, own, now) {
  const log = readWhole(path.join(home, LOG_FILE)), store = readWhole(path.join(home, STORE_FILE)), passed = readPassed(home), out = [];
  const young = (at) => { const t = Date.parse(String(at || "")); return Number.isFinite(t) && now - t < UNDO_MS && now >= t; };
  const keptAt = new Map();
  for (const r of Array.isArray(log.reviews) ? log.reviews : []) for (const f of (r && r.flagKept && r.flagKept.f) || []) keptAt.set(f, r.at);
  for (const e of Array.isArray(store.answered) ? store.answered : []) if (e && F_RE.test(String(e.f || "")) && e.o === "kept") out.push({ id: "f:" + e.f + ":kept", at: keptAt.get(e.f) });
  for (const d of Array.isArray(log.decided) ? log.decided : []) if (d && d.decision === "reject" && d.desk && !String(d.desk).startsWith("passed:") && d.fingerprint) out.push({ id: "n:" + nameOf(key, d.desk, d.key, d.fingerprint), at: d.at });
  /* Passed on: a flag is said to be with the author, then left by them; a change is answered once its author has answered it. */
  for (const x of passed.items) {
    if (!x.sent) continue;
    for (const f of x.f || []) out.push({ id: "f:" + f + ":" + (x.said === "no" ? "left" : "passed") + ":" + x.id });
    for (const r of x.rows || []) out.push({ id: "n:" + nameOf(key, r.desk, r.key, r.fingerprint) + (x.said ? "" : "::" + x.id) });
  }
  return [...new Set(out.filter((x) => own.has(x.id) || !young(x.at)).map((x) => x.id))]; /* plant:aa-undo-first */
}

/** The team file's rows `rows` brought in line with what was answered here about `catalog`, and what this computer then keeps: {rows, kept}. `lead`
 *  {key, by} is answersKey and the id of the signing key it comes from; `seen` what the team's desks carry (carriedOn in src/authored-carried.mjs). */
function answersNow(rows, home, catalog, lead, now, seen) {
  const had = readOr(path.join(home, ANSWERS_FILE)) || {}, turned = !!had.by && had.by !== lead.by, olds = Object.assign({}, had.olds, turned ? { [had.by]: had.key } : {});
  const own = new Set((Array.isArray(had.own) ? had.own : []).map((id) => { const r = rowOf("", String(id)); return turned && r.n && !r.k ? idOf(Object.assign(r, { k: had.by })) : id; }));
  /* A change put aside under a key replaced since is found by that key, and named again under the one in place. */
  const anew = new Map(), names = new Set();
  for (const [desk, row, fp] of seen.changes) {
    const id = nameOf(lead.key, desk, row, fp);
    names.add(id);
    for (const [k, key] of Object.entries(olds)) if (F_RE.test(String(key))) anew.set(nameOf(key, desk, row, fp) + ":" + k, id); /* plant:aa-anew */
  }
  const carries = (id) => { const [t, v, k] = id.split(":"); return t === "f" ? seen.flags.has(v) : !k ? names.has(v) : olds[k] ? false : seen.changes.length > 0; };
  const here = answeredHere(home, lead.key, own, now), is = new Set(here), gone = {}, next = [], has = new Set();
  const put = (id) => { if (!has.has(id)) { has.add(id); next.push(rowOf(catalog, id)); } };
  for (const r of (Array.isArray(rows) ? rows : []).filter(rowOk)) {
    if (r.catalog !== catalog) { next.push(r); continue; }
    const was = idOf(r), name = r.n && anew.get(r.n + ":" + r.k), id = name ? idOf({ n: name, p: r.p }) : was;
    if (own.has(was) && !is.has(id)) continue; /* plant:aa-taken-back */
    if (!carries(id) && seen.whole) {
      const since = Number((had.gone || {})[id]) || now;
      if (now - since >= GONE_MS) continue; /* plant:aa-gone */
      gone[id] = since;
    }
    put(id);
  }
  for (const id of here) if (carries(id)) put(id); /* plant:aa-carried */
  const stands = [...has], kept = Object.fromEntries(Object.entries(olds).filter(([k]) => stands.some((id) => id.split(":")[2] === k)));
  return { rows: next, kept: Object.assign({ kind: "etiuda-studio-answers", schema: 1, key: lead.key, by: lead.by, own: here.filter((id) => has.has(id) || own.has(id)), there: stands.filter((id) => !is.has(id)) },
    Object.keys(kept).length ? { olds: kept } : {}, Object.keys(gone).length ? { gone } : {}) };
}
/** Before this leader's own new key takes the team: the names the former one, `by`, gave under `key` stay readable on this computer. */
function keepFormer(home, by, key) {
  const at = path.join(home, ANSWERS_FILE), had = readOr(at) || {};
  if (!had.by) writeWhole(at, jsonText({ kind: "etiuda-studio-answers", schema: 1, key, by, own: [], there: [] }));
}
/** Before another person takes the team on this computer: what was answered here goes to a folder of its own, so everything waits before them afresh. */
function setAsideAnswers(home, by) {
  const names = [ANSWERS_FILE, LOG_FILE, STORE_FILE, PASSED_FILE].filter((n) => fs.existsSync(path.join(home, n))), to = path.join(home, "before-" + String(by).replace(/[^0-9a-z-]/gi, ""));
  if (names.length) fs.mkdirSync(to, { recursive: true });
  for (const n of names) renamePatiently(path.join(home, n), path.join(to, n));
}
/** Keep it beside the catalog; true where what the other computer answered has changed. */
function keepAnswers(home, kept) {
  const at = path.join(home, ANSWERS_FILE), had = readOr(at) || {};
  if (JSON.stringify(had) === JSON.stringify(kept)) return false;
  writeWhole(at, jsonText(kept));
  return JSON.stringify(had.there || []) !== JSON.stringify(kept.there);
}

/** The flags of the catalog in `dir` whose answer has gone into the team's file: its desk may have read it, so none of them is taken back. */
function flagsSent(dir) {
  const a = readOr(path.join(path.resolve(String(dir || "")), ANSWERS_FILE));
  return (a && Array.isArray(a.own) ? a.own : []).filter((x) => /^f:/.test(String(x))).map((x) => x.split(":")[1]);
}
/** What another computer of this leader answered about the catalog in `dir`, and what of it is with its author from any of them: {flags: [f], aside(desk, row,
 *  fingerprint), passed(desk, row, fingerprint), flag(f)}, the last two {id, state, at} (stateOf in src/passed-store.mjs) or null. Nothing anywhere else. */
function answeredElsewhere(dir) {
  const home = path.resolve(String(dir || ""));
  let a = null, store = { items: [], list: [] };
  try { a = readOr(path.join(home, ANSWERS_FILE)); } catch { a = null; }
  try { store = readPassed(home); } catch { /* one that does not read shows nothing as passed on */ }
  const rows = a && F_RE.test(String(a.key || "")) && Array.isArray(a.there) ? a.there.map((id) => rowOf("", String(id))) : [];
  const keys = [["", a && a.key]].concat(Object.entries((a && a.olds) || {})).filter((x) => F_RE.test(String(x[1])));
  const named = (desk, row, fp) => { const n = new Map(keys.map(([k, key]) => [k, nameOf(key, desk, row, fp)])); return rows.filter((r) => r.n && n.get(r.k || "") === r.n); };
  const first = (ids) => ids.map((id) => stateOf(store, id)).find(Boolean) || null;
  const own = (is) => store.items.filter(is).map((x) => x.id);
  const flag = (f) => first(own((x) => (x.f || []).includes(f)).concat(rows.filter((r) => r.f === f && r.p).map((r) => r.p)));
  return { flags: rows.filter((r) => r.f && r.o === "kept").map((r) => r.f),
    passedFlags: [...new Set(store.items.flatMap((x) => x.f || []).concat(rows.filter((r) => r.f && r.p).map((r) => r.f)))].filter(flag),
    aside: (desk, row, fp) => rows.length > 0 && !!desk && named(desk, row, fp).some((r) => !r.p),
    passed: (desk, row, fp) => (desk ? first(own((x) => (x.rows || []).some((r) => r.desk === desk && r.key === row && r.fingerprint === fp)).concat(rows.length ? named(desk, row, fp).map((r) => r.p || "") : [])) : null),
    flag,
    came: (desk, row, fp) => (store.items.find((x) => x.back && (x.rows || []).some((r) => r.desk === desk && r.key === row && r.fingerprint === fp)) || {}).back || "",
    cameFlag: (f) => (store.items.find((x) => x.back && (x.f || []).includes(f)) || {}).back || "" };
}

export { ANSWERS_FILE, GONE_MS, answersKey, nameOf, homesOf, answersNow, keepAnswers, keepFormer, setAsideAnswers, answeredElsewhere, flagsSent };
