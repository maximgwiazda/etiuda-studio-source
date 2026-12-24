"use strict";
/* REPLACE THE KEYS: one press, after a fresh sign-in in the browser, that puts a new signing key in the place of the one here, ends the person's
   other computers and desks, hands their teams to the new key and makes the keys of their copies anew.

   IT IS MADE IN STEPS, EACH OF WHICH A STOP MAY CUT OFF. The record kept in studio.json (`replacing`) names the step under way; it is there
   from the moment the sign-in under the new key is taken until the last step is done, and a step is done again from its start wherever it was
   cut off, so every step finds what it did before and passes over it. No second new key is made meanwhile, and no team is ever without
   a key that leads it: a former key stays, whole, until the last team it leads has gone.

     others  the person's other computers and their desks signed out at the licence service
     keys    the new key in place here, the former one kept in a folder of its own with its grant
     copy    the leader's copy in a store of its own, under new keys
     teams   each team handed to the new key, or taken up where another computer's key leads it
     work    each copy of the work, the person's own and their organisation's, in a store of its own, under new keys
     doors   a former key that leads nothing more let go

   This module holds the order, the record and the former keys' folders; what a step does is the shell's. */
const fs = require("node:fs");
const path = require("node:path");

const STEPS = ["others", "keys", "copy", "teams", "work", "doors"];
/* The folder the new key waits in until it is put in place, and the one each former key is kept under, by its key number. */
const NEXT_DIR = "next-key", FORMER_DIR = "former-keys";
const HEX64 = /^[0-9a-f]{64}$/, TEAM_RE = /^t-[0-9a-f]{16}$/;
const plain = (v) => !!v && typeof v === "object" && !Array.isArray(v);

/** The record as it reads, or null where none stands. */
function recordOf(store) {
  const r = plain(store) ? store.replacing : null;
  return plain(r) && STEPS.indexOf(r.step) >= 0 && HEX64.test(String(r.next)) ? Object.assign({}, r, { teams: plain(r.teams) ? r.teams : {}, waits: String(r.waits || "") }) : null;
}

/** THE FORMER KEYS, newest last: each {pub, spared}, `spared` the teams that kept it at the last replacement, each with why ("licence",
 *  "moving", or "full" where its chain of keys takes no further one). More than one where a team kept its key through two replacements. */
function formersOf(store) {
  return (plain(store) && Array.isArray(store.formerKeys) ? store.formerKeys : []).filter((f) => plain(f) && HEX64.test(String(f.pub)))
    .map((f) => ({ pub: f.pub, spared: plain(f.spared) ? f.spared : {} }));
}
/** A former key's folder and its files in the profile `ud`. Its grant lies beside the key, where a key's grant is looked for. */
function formerAt(ud, pub) {
  const dir = path.join(ud, FORMER_DIR, String(pub).slice(0, 32));
  return { dir, file: path.join(dir, "signing-key.json"), seat: path.join(dir, "seat.json") };
}

/** Runs the steps. `o` {read() the record or null, write(record) kept whole (null forgets it), steps {name: async (record) => true where the step
 *  is done, else why it waits: "signin" for a sign-in in the browser, "later" for anything that passes}, said(line), cut(step, kept)
 *  a leg's way to stop here as Studio closing there would, before (`kept` false) and after the step is recorded as done}. */
function replacer(o) {
  let run = null, stopped = false;
  async function steps() {
    for (let r = o.read(); r && !stopped; r = o.read()) {
      const at = r.step;
      let a = "later";
      try { a = await o.steps[at](r); } catch (err) { o.said("the keys were not all replaced, and the rest is tried again: " + String(err && err.message || err)); }
      if (stopped) return;
      const now = o.read();
      if (!now) return;
      /* The leader's copy, taken meanwhile, named a later key: that one's record stands, and nothing of this step is written on it. */
      if (now.next !== r.next) continue; /* plant:rk-later-step */
      if (a !== true) { if (now.waits !== a) o.write(Object.assign({}, now, { waits: a })); return; }
      if (o.cut(at, false)) { stopped = true; return; }
      const i = STEPS.indexOf(at);
      o.write(i + 1 < STEPS.length ? Object.assign({}, now, { step: STEPS[i + 1], waits: "" }) : null);
      if (o.cut(at, true)) { stopped = true; return; }
    }
  }
  return {
    /** Goes on from where the record stands; one run at a time, and a call made meanwhile waits for it. */
    go() { if (!run) run = steps().finally(() => { run = null; }); return run; },
    running: () => !!run,
    stop() { stopped = true; },
    stopped: () => stopped,
  };
}

/** WHAT BECOMES OF EACH TEAM, from the licence service's list (`listed`, its client's rows) and the teams kept here (`rows`, each with the key that
 *  leads it): {hand: [team], take: [{team, over}], left: {team: why}}. Handed in place, its members and catalog as they are, where a former key held
 *  here leads it; taken up into a new team where another key does. A team on another licence that still runs, and one being moved, keeps
 *  its key. `here` is the key in place, `formers` the public halves of those kept. */
function sortTeams(o) {
  const out = { hand: [], take: [], left: {} }, led = new Map(o.rows.map((r) => [r.team, r])), seen = new Set(), ended = new Set(o.ended || []);
  const held = (r) => !!r && !r.serviceEnded && o.formers.indexOf(r.lead) >= 0;
  for (const t of o.listed) {
    const r = led.get(t.team);
    seen.add(t.team);
    if (o.made && o.made.has(t.team)) continue;
    /* A door under the key in place says another computer handed the team over; where the row here still names the former key, it is handed all the same, which settles the row. */
    if ((t.door.state === "here" && !held(r)) || (r && !r.taken && (!r.lead || r.lead === o.here))) continue;
    if (t.moving) out.left[t.team] = "moving";
    else if (t.on === "elsewhere") out.left[t.team] = "licence";
    else if (held(r)) out.hand.push(t.team);
    else out.take.push({ team: t.team, over: t.door.state === "elsewhere" ? t.door.key : "" });
  }
  /* One the service never recorded is led from here all the same. */
  for (const r of o.rows) if (!seen.has(r.team) && !ended.has(r.team) && held(r)) out.hand.push(r.team);
  return out;
}

/* A TEAM'S OWN KEY AFTER ITS HANDOVER is made new once every desk of it has taken the new leader, which its statistics show, sealed for the key
   that leads (the pinned estat envelope's keyId); after KEY_AGAIN_MS at the latest, since a desk may keep none. A key the team came to have
   since, at a removal or a departure, is the change that was owed. This one function says which: "done", "now" or "wait". */
const KEY_AGAIN_MS = 30 * 24 * 3600 * 1000;
function keyAgainWord(owed, held, folder, leadKeyId, now) {
  if (!plain(owed) || !held || held.epoch > owed.epoch) return "done";
  if (now - owed.at >= KEY_AGAIN_MS) return "now"; /* plant:rk-again-late */
  const desks = (Array.isArray(held.roster) ? held.roster : []).filter((e) => e && e.desk && e.wrap !== undefined).map((e) => String(e.desk.id));
  return desks.every((id) => deskTook(folder, id, leadKeyId)) ? "now" : "wait"; /* plant:rk-again-desks */
}
function deskTook(folder, id, leadKeyId) {
  if (!/^k-[0-9a-f]{16}$/.test(id)) return false;
  let d = null;
  try { d = JSON.parse(fs.readFileSync(path.join(folder, "desks", id, "stats.estat"), "utf8")); } catch { d = null; }
  return plain(d) && d.keyId === leadKeyId;
}

module.exports = { STEPS, NEXT_DIR, FORMER_DIR, TEAM_RE, KEY_AGAIN_MS, recordOf, formersOf, formerAt, replacer, sortTeams, keyAgainWord };
