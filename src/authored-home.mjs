/* A CATALOG SOMEBODY ELSE WRITES ON A TEAM LED HERE, AS ITS TEAM'S LEADER READS IT: a folder of its own beside the record of it (src/authored.mjs),
 * authored/<team>/<catalog>/, in the shape of a catalog's folder, so that Review and Statistics read it as they read one of the leader's own.
 *
 *   project.json   {id, rev, edition, draft, teams: [the one team], author: {name, offer, ended}, sig}: `author` is what makes it one of these
 *   draft.json     the revision the team has now, without its signature
 *   archive/, bases/<hash>.json   the revisions this computer has seen there, by edition, and each by the hash a desk's file names as what it grew from
 *   review.json, flags.json       what the leader answered
 *
 * It is made from the team's folder and never sent, published or edited: every verb but Review's and Statistics' refuses it (shell/main.js
 * reviewDir), and an accept is refused in it (src/studio.mjs decideProposal), since the text is not this leader's. */
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import * as Engine from "./engine.mjs";
import * as Authored from "./authored.mjs";
import { writeWhole, readOwn, refusedRead, patiently } from "./whole-write.cjs";
import { jsonText } from "./plain-json.mjs";
import { ARCHIVE, CATALOG_IN_ARCHIVE } from "./publish.mjs";

const { homeAt, placed, BASES } = createRequire(import.meta.url)("./authored-place.cjs");
const EDITION_RE = /^\d{4}-\d{2}-\d{2}[a-z]*$/;
const BASES_MOST = 40;
const parsed = (text) => { try { return JSON.parse(String(text).replace(/^\uFEFF/, "")); } catch { return null; } };
/* Null where there is no file; one the system will not let be read throws, so nothing is written over what it holds. */
const readOr = (at) => { try { return parsed(readOwn(at, "utf8")); } catch (e) { if (refusedRead(e)) throw e; return null; } };

/* Who writes it and whether that is over: the permission that stands in the team file, else the leader's own record, else what the licence service last
   said, which a new leader of the team has though nothing of it was kept here. Null where nothing says that somebody else wrote it. */
function authorOf(t, catalog, team, was) {
  const row = team ? Engine.relayRules().blob.authorsOf(team, t.rt).find((r) => r.catalog === catalog) : null;
  const book = Authored.readBook(t.teamsFile, t.team, catalog), all = (t.offers || []).filter((o) => o.team === t.team && o.catalog === catalog && o.accepted);
  const said = (row && all.find((o) => o.offer === row.id)) || (!row && book && all.find((o) => o.offer === book.offer)) || all[0] || null;
  if (!row && !book && !said && !was) return null;
  const by = row || (book && !book.ended && !book.done && !(said && said.ended)) ? "" : (said && said.ended && said.by) || (book && book.ended && book.ended.by) || (book && book.done ? "leader" : (was && was.ended) || "gone");
  return { name: (book && book.author) || (said && said.author) || (was && was.name) || "", offer: (row && row.id) || (book && book.offer) || (said && said.offer) || (was && was.offer) || "",
    ...(by ? { ended: by } : {}) };
}

/* One revision kept beside the others: what a desk's file grew from is found by its hash, whoever signed it. */
function keepBase(home, doc) {
  const at = path.join(home, BASES), sha = String(Engine.deskRules().signedSha(doc)).replace(/^sha256:/, ""), file = path.join(at, sha + ".json");
  if (!/^[0-9a-f]{64}$/.test(sha) || fs.existsSync(file)) return;
  fs.mkdirSync(at, { recursive: true });
  writeWhole(file, jsonText(doc));
  const all = fs.readdirSync(at).filter((n) => /^[0-9a-f]{64}\.json$/.test(n)).map((n) => ({ n, t: fs.statSync(path.join(at, n)).mtimeMs })).sort((a, b) => a.t - b.t);
  for (const x of all.slice(0, Math.max(0, all.length - BASES_MOST))) fs.rmSync(path.join(at, x.n), { force: true });
}
function keepEdition(home, doc) {
  if (!EDITION_RE.test(String(doc.date || ""))) return;
  const at = path.join(home, ARCHIVE, doc.date);
  fs.mkdirSync(at, { recursive: true });
  writeWhole(path.join(at, CATALOG_IN_ARCHIVE), jsonText(doc));
}

/** One catalog's folder brought in line with what the team has now. */
function bringUp(t, team, here) {
  const id = here.doc.id, home = homeAt(t.teamsFile, t.team, id), had = readOr(path.join(home, "project.json"));
  const author = authorOf(t, id, team, had && had.author);
  if (!author) return null;
  const sig = String((here.doc.sig && here.doc.sig.value) || ""), rev = Number(here.doc.rev) || 0, edition = String(here.doc.date || "");
  const next = Object.assign({}, had || {}, { id, displayName: String(here.doc.name || "").trim(), rev, edition, draft: "draft.json", teams: [{ team: t.team, relay: { rt: t.rt, url: t.url } }], author, sig });
  if (!had || had.sig !== sig || !fs.existsSync(path.join(home, "draft.json"))) {
    fs.mkdirSync(home, { recursive: true });
    const book = Authored.readBook(t.teamsFile, t.team, id);
    for (const k of book ? book.kept : []) { const doc = parsed(Authored.openedText(k.sealed, t.keys)); if (doc && doc.id === id) { keepBase(home, doc); keepEdition(home, doc); } }
    keepBase(home, here.doc); keepEdition(home, here.doc);
    const draft = Object.assign({}, here.doc);
    delete draft.sig; delete draft.answered;
    writeWhole(path.join(home, "draft.json"), jsonText(draft)); /* the draft first: a record naming a revision the draft is not would be believed */
  }
  if (JSON.stringify(had) !== JSON.stringify(next)) writeWhole(path.join(home, "project.json"), jsonText(next));
  return { dir: home, id, name: next.displayName || id, rev, edition, team: t.team, author: author.name, ended: author.ended || "" };
}

/**
 * Every catalog somebody else writes, or wrote, that stands on a team led here, each in its folder: [{dir, id, name, rev, edition, team, author, ended}].
 * `o` {teamsFile, teams: [{team, folder, rt, url, file}], teamKeys, offers, own}: `file` that team's own signed file as read, `offers` what the licence
 * service last said is offered to this leader's teams, `own` the ids of the catalogs this Studio lists, which are read as such and never here.
 */
function authoredHomes(o) {
  const out = [], own = new Set((o.own || []).map(String));
  for (const w of o.teams || []) {
    let names = [];
    try { names = patiently(w.folder, () => fs.readdirSync(w.folder)).filter((n) => /\.ec$/i.test(n)); } catch { continue; }
    const t = { teamsFile: o.teamsFile, team: w.team, rt: w.rt, url: w.url, keys: (o.teamKeys || {})[w.team], offers: o.offers };
    const seen = new Set();
    for (const name of names.sort()) {
      let raw = "";
      try { raw = readOwn(path.join(w.folder, name), "utf8"); } catch { continue; }
      const text = Authored.openedText(raw, t.keys), doc = text ? parsed(text) : null, id = doc && typeof doc.id === "string" ? doc.id : "";
      if (!placed(w.team, id) || !Array.isArray(doc.cards) || own.has(id) || seen.has(id)) continue; /* plant:ah-own */
      seen.add(id);
      try { const h = bringUp(t, w.file, { doc }); if (h) out.push(h); }
      catch (e) { process.stderr.write("studio  a catalog somebody else writes could not be laid out for Review: " + String(e && e.message || e) + "\n"); }
    }
  }
  return out;
}

export { authoredHomes };
