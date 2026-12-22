/* AN ERASED PERSON'S DESKS LEAVE THE LEAD'S TEAMS (section 13 of the licence design; a ruling: the
 * lead's Studio takes an erased person's desks off its teams by itself at its next check, with nobody pressing, and the lead is told
 * once, on Desks, that a person removed their data and their desks left the team, with how many).
 *
 *     node tests/erased-desks.mjs
 *
 * src/erased-desks.mjs is driven with stand-in teams and a stand-in removal; shell/main.js is read as text for its wiring, since the
 * check runs inside the shell. No network, no team file, no window.
 *
 *   ed1  with the lead doing nothing: a check naming a desk takes it off every team this Studio leads that lists it, by the shell's own
 *        removal, from the check the schedule runs, and leaves the Desks screen a count to say
 *   ed2  once: the next check, the desk let back in, takes nothing; a removal that failed is tried again at the next check; the count
 *        is said once
 *   ed3  an ordinary removal is unchanged: no desk named, nothing taken off; the Remove press's code is as it was
 *   ed4  a Studio closed for a week does it at its first check: the first check after a start runs the step, and the step reads no clock
 *   ed5  plants: each guard planted out in a copy turns its leg red; the real files are unchanged
 */
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const MODULE = path.join(ROOT, "src", "erased-desks.mjs");
const SHELL = path.join(ROOT, "shell", "main.js");
const SCRATCH = path.join(ROOT, "scratch", "erased-desks-legs");
const EXPECTED = 4 + 7;
/* The Remove press's code (the member-remove handler and removeDeskNow), as it stood before this check. A deliberate
   change to Remove moves it here in the same commit. Moved: main's project wall reads the
   handler's folder through projectDir(dir) in place of String(dir || ""), three times, and nothing else of the block changed. Moved
   again when removeDeskNow stopped reading the team's place first: it no longer waits for a fresh
   listing of it or for the place to take the removal, and nothing else of the block changed. */
/* The remove-all change changed the Remove press on purpose (a refused desk no longer stops the rest; REMOVAL_PARTIAL);
   the erased-desks rule stands: nothing of erasing reaches that block. */
/* The relay door change moved the service to after a removal that landed (the unplace pass, waited last), and the code door
   left with the folder join; the erased-desks rule stands: nothing of erasing reaches that block. */
/* Moved again for removals that survive: removeDeskNow is now a
   wrapper that counts a removal being made, and its body, removeDeskOnce, keeps the lead's intent first, catches up, and moves the
   epoch only in step; the block now runs on to the end of removeDeskOnce, so the body is still read. Nothing of erasing reaches
   the block. */
/* Moved again, removals that survive meeting Remove of a person: a pressed desk whose removal waits puts the person's other desks to
   wait with it. Nothing of erasing reaches the block. */
/* Moved again: the waiting person's reply is the list as it
   stands, every computer of theirs waiting; the intent keeps the row's key print; a removal that stood lets its intent go. Nothing of
   erasing reaches the block. */
/* Moved again: a harness with no relay counts the catch-up as run (STUDIO_TEST_RELAY_CAUGHT_UP, never in a packaged Studio), for the
   sign-in legs of Remove on a relay team. */
/* Moved again, the removals change merged over the relay door change: the block below is the removals' (removeDeskNow a counting wrapper over removeDeskOnce, the
   intent kept first, a person's other desks waiting with theirs) with the unplace pass, waited last, composed into removeDeskOnce
   (a removal that landed unplaces the service; a removal that waits unplaces nothing). Nothing of erasing reaches the block. */
/* Moved again for the sign-in legs of Remove on a relay team: the harness's no-relay switch also counts the move the Remove writes
   as held by the relay, so those legs' removals stand and the service is told of them. Nothing of erasing reaches the block. */
/* Moved again for the race switch: the switch's value "race" leaves the move not held, and a plant marker sits on the line that tells the service
   of a removal that stands. Nothing of erasing reaches the block. */
/* Moved again with the invitation link's removal: Remove no longer hands the thread the invitation book, no longer carries the ended
   invitation out of the thread's reply and no longer marks it spent, since no invitation remains to end. Nothing of erasing reaches the block.
   WAS (the sign-in service's offered request): e8825b1ab037e6dcd7aa26bd2cac68abf00bd6caf5cad47efc5f3e9e43b8edc7 */
/* Moved again with the wording "team member" for "teammate": the block ends after REMOVAL_PARTIAL, whose sentence says "team member" now; the code
   in the block is the same. WAS: e2782b543e7caf12a3ba1e9ee1349ac1c39b4f28a099d34e23f73fb9e2f283dd */
/* Moved again with the comment sweep: the comments inside the block lost their office attributions; the code in the block is the same.
   WAS: 34dbc35b053f9f057644947b822d0dc40ae3a6ff1486b4827e8f82d624443332 */
/* Moved again: on a relay team, a removal the thread refuses as stale (another computer moved the team to its key number) now waits
   for keysAndRemovals, as a caught-up wait does, in place of showing the error. Nothing of erasing reaches the block.
   WAS: 2fcdbaeeace109531c717d85e272ed1b46c62381ab3a6d10d96dcd9692e497d4 */
/* Moved again: Remove of a co-administrator by a Studio that is not the owner is refused before anything is sent (an administrator stays),
   naming the person from the team's roster where it can; removeDeskOnce reads the desk's roster row before the relay branch and keeps its
   name with a withdrawal owed. Nothing of erasing reaches the block.
   WAS: d25ad4f92c2d5fd026b57a92e6b51d00145fa119c84010611fcd4e9d847c6e11 */
/* Moved again: the administrator-stays refusal reads its sentence through licenceSaid, so the language scan reads no reason as a frame.
   Nothing of erasing reaches the block. WAS: 8797f1158f62443e4bb53c709dd153fceb353a3e5d09e1c648e7d3e2c0c130d3 */
/* Moved again: a team is on the relay alone, so the switch for a harness with no relay is read inside teamWriteSettled, for every press that waits
   on it, and the comments say mirror. Nothing of erasing reaches the block. WAS: 3a112fe17a5a7c3f5b9b2eb6cd1cf45f754c649d7245546a1e3a8b1179982c55 */
/* Moved again: several people are removed as one, and a removal let go of writes what the licence service is owed first. Nothing of erasing
   reaches the block. WAS: fe4e6e70a8c26b6214c2967c2f6403ad411850aaa7d599c948fef8f7eb643574 */
/* Moved again: an administrator's order to take people off makes the same removal, named by the team's own folder, and keeps no intent of its own, since
   the order stands at the service until it is done. Nothing of erasing reaches the block. WAS: 021c41970bbebcd222599ee2012c0e98b91f068f0286a17a1a369ee6cc6a521b */
/* Moved again: the removal's record also says when it was by the licence service's clock, kept at the press, and whom it took off. Nothing of erasing reaches the block.
   WAS: 9f0dd7a0fbff79307fe21debecd3d949ba36472c34227b70603c8df545ed737a */
/* Moved again: a team with no catalog is removed from in its own folder, and a waiting removal of any team is made there. Nothing of erasing reaches the block.
   WAS: f19cf63777fa7433a08523f45109c2c30173628142298c0e3a3abbe138753683 */
/* Moved again: someone with no computer on the team is taken off by their pseudonym (removeAway). Nothing of erasing reaches the block.
   WAS: 718825b54820f43b8cd23f20dfe8ba23f694d5ba3e677775700fe76a7bb22971 */
/* Moved again: a removal of someone with no computer waits until the relay holds the leader's record of it, and answers who was taken off and which computers have
   no known person. Nothing of erasing reaches the block. WAS: 410663c73fb235f471ecdade5ffc9b8d092991e52872bc1930e6a18a07494750 */
/* Moved again: a removal that waits keeps the computer's key, and its record says where the person stays by another. Nothing of erasing reaches the block.
   WAS: ecdb229e197903cca9e6606c0767ae7b32d8d236476fc1df2158859c103ad4a6 */
/* Moved again: a removal out of step on a team that is another leader's by now is let go of there and then. Nothing of erasing reaches the block.
   WAS: b9144d814864fe348c7b52098cd7898def0f39299f62218b9dd8c36585969140 */
/* Moved again: a removal asks for the teams file first, and stops where it cannot be read. Nothing of erasing reaches the block.
   WAS: 21ea99ad45f21439a58a79d70a7badf178755ab538f0039b42b0a087070b83fb */
const REMOVE_SHA = "8f34eab2643ef1c9c729d62c4893f72e7c50c5538f1cadbc8e594a837086a6fc";

let asserted = 0, failed = 0, skipped = 0;
function check(cond, line) {
  asserted++;
  if (cond) process.stdout.write("  ok   " + line + "\n");
  else { failed++; process.stderr.write("  FAIL " + line + "\n"); }
}
const sha = s => crypto.createHash("sha256").update(s).digest("hex");
const key = label => sha("desk\n" + label);
const K1 = key("one"), K2 = key("two"), K3 = key("three");
const teamsOf = () => [
  { team: "t-aaaaaaaaaaaaaaaa", folder: "A", roster: [{ deskId: "k-1111111111111111", public: K1 }, { deskId: "k-2222222222222222", public: K2 }] },
  { team: "t-bbbbbbbbbbbbbbbb", folder: "B", roster: [{ deskId: "k-1111111111111111", public: K1 }, { deskId: "k-3333333333333333", public: K3 }] },
];
/** A removal standing in for the shell's, answering as it does (removeDeskNow; rsro17 of tests/relay-studio.mjs drives the real one): the computer's id where
 *  it is off, no id where it waits, and a throw where it is refused. Records each call; `fail` names members whose removal waits, `refuse` those refused. */
function remover(fail, refuse) {
  const calls = [];
  return { calls, remove: async (team, folder, member) => { calls.push(team + "/" + member); if ((refuse || []).includes(member)) throw new Error("refused"); return (fail || []).includes(member) ? { removed: null, pending: member } : { removed: member }; } };
}
/** The shell's text between two anchors, or "" where either is missing. */
function between(text, from, to) {
  const a = text.indexOf(from), b = a < 0 ? -1 : text.indexOf(to, a + from.length);
  return a < 0 || b < 0 ? "" : text.slice(a, b + to.length);
}
const removeBlock = t => { const a = t.indexOf('answer("studio:member-remove"'); const r = t.indexOf("async function removeDeskNow(", a);
  const o = t.indexOf("async function removeDeskOnce(", r); const e = o < 0 ? -1 : t.indexOf("\n}\n", o);
  return a < 0 || r < 0 || e < 0 ? "" : t.slice(a, e + 3); };

async function legs(E, shellText) {
  const out = {};
  /* ed1 */
  {
    const R = remover();
    const r = await E.takeOffErased([K1], { done: [], teams: async () => teamsOf(), remove: R.remove });
    const step = between(shellText, "async function licenceStep(", "\n}\n");
    const wired = /const got = await C\.take\(a, [^\n]*\n[\s\S]*if \(Array\.isArray\(a\.erased\)\) await erasedStep\(a\.erased\);/.test(step);
    const erased = between(shellText, "async function erasedStep(", "\n}\n");
    const usesRemove = /takeOffErased\(erased, \{[\s\S]*remove: \(team, dir, member\) => asTeamLead\(team, \(\) => teamAct\(team, \(\) => removeDeskNow\(dir, team, member\)\)\)/.test(erased)
      && /cur\.erasedLeft = E\.leftAfter\(cur\.erasedLeft, r\.left\);/.test(erased);
    const told = /const told = \(await erasedLib\(\)\)\.leftTaken\(readStore\(\)\.erasedLeft, withLicence\.team\.id\);\n\s*if \(told\.count\) \{[^\n]*withHit\.erasedLeft = told\.count; \}/.test(shellText);
    out.ed1 = R.calls.join() === "t-aaaaaaaaaaaaaaaa/k-1111111111111111,t-bbbbbbbbbbbbbbbb/k-1111111111111111"
      && JSON.stringify(r.left) === JSON.stringify({ "t-aaaaaaaaaaaaaaaa": 1, "t-bbbbbbbbbbbbbbbb": 1 }) && r.done.length === 2 && wired && usesRemove && told;
    check(out.ed1, "ed1 with the lead doing nothing, a check naming a desk takes it off both teams that list it, by the shell's removal, from the"
      + " quiet check's own step, and leaves the Desks screen a count: " + JSON.stringify({ calls: R.calls, left: r.left, wired, usesRemove, told }));
  }
  /* ed2 */
  {
    const R = remover(["k-1111111111111111"]), R0 = remover([], ["k-1111111111111111"]);
    const refused = await E.takeOffErased([K1], { done: [], teams: async () => teamsOf(), remove: R0.remove });
    const first = await E.takeOffErased([K1, K3], { done: [], teams: async () => teamsOf(), remove: R.remove });
    const R2 = remover();
    const second = await E.takeOffErased([K1, K3], { done: first.done, teams: async () => teamsOf(), remove: R2.remove });
    const R3 = remover();
    const third = await E.takeOffErased([K1, K3], { done: second.done, teams: async () => teamsOf(), remove: R3.remove });
    const held = E.leftAfter(E.leftAfter({}, first.left), second.left);
    const once = E.leftTaken(held, "t-bbbbbbbbbbbbbbbb"), again = E.leftTaken(once.rest, "t-bbbbbbbbbbbbbbbb");
    const owed = await E.takeOffErased([K3], { done: [], teams: async () => teamsOf(), remove: async (team, folder, member) => ({ error: "locked", resealOwed: ["A"], removed: member }) });
    out.ed2 = owed.done.length === 1 && owed.left["t-bbbbbbbbbbbbbbbb"] === 1 && R0.calls.length === 2 && refused.done.length === 0 && Object.keys(refused.left).length === 0 && JSON.stringify(first.left) === JSON.stringify({ "t-bbbbbbbbbbbbbbbb": 1 })
      && R2.calls.join() === "t-aaaaaaaaaaaaaaaa/k-1111111111111111,t-bbbbbbbbbbbbbbbb/k-1111111111111111" && R3.calls.length === 0
      && once.count === 2 && again.count === 0 && JSON.stringify(once.rest) === JSON.stringify({ "t-aaaaaaaaaaaaaaaa": 1 });
    check(out.ed2, "ed2 once: a removal that did not land is tried at the next check, one that landed is not made again though the desk is listed"
      + " again, and the Desks screen's count is said once: " + JSON.stringify({ first: R.calls, second: R2.calls, third: R3.calls, once, again }));
  }
  /* ed3 */
  {
    const R = remover();
    const none = await E.takeOffErased(undefined, { done: ["t-aaaaaaaaaaaaaaaa:" + K2], teams: async () => teamsOf(), remove: R.remove });
    const empty = await E.takeOffErased([], { done: [], teams: async () => teamsOf(), remove: R.remove });
    const block = removeBlock(shellText);
    out.ed3 = R.calls.length === 0 && none.done.length === 0 && empty.done.length === 0 && sha(block) === REMOVE_SHA && block.indexOf("erased") < 0;
    check(out.ed3, "ed3 an ordinary removal is unchanged: with no desk named nothing is taken off, and the Remove press's code is the one it was: "
      + JSON.stringify({ calls: R.calls.length, remove: sha(block).slice(0, 12) }));
  }
  /* ed4 */
  {
    const arm = between(shellText, "function armLicenceCheck() {", "\n}\n");
    const first = /setTimeout\(\(\) => \{ licenceOnce\(true\); \}, LICENCE_FIRST_MS\)/.test(arm);
    const src = fs.readFileSync(MODULE, "utf8");
    const clockless = !/Date\.now|new Date|performance\.now/.test(src);
    out.ed4 = first && clockless;
    check(out.ed4, "ed4 a Studio closed for a week does it at its first check: the first check after a start runs the step (the service names the"
      + " desks for thirty days), and the step reads no clock: " + JSON.stringify({ first, clockless }));
  }
  return out;
}

async function main() {
  const shellText = fs.readFileSync(SHELL, "utf8");
  const before = [sha(fs.readFileSync(MODULE)), sha(shellText)];
  await legs(await import(pathToFileURL(MODULE).href), shellText);
  fs.mkdirSync(SCRATCH, { recursive: true });
  const modText = fs.readFileSync(MODULE, "utf8");
  const PLANTS = [
    ["module", "erased-once", "if (want.has(pub) && !was.has(mark))", "if (want.has(pub))", "ed2"],
    ["module", "erased-landed", "    if (!reply || reply.removed !== r.member) continue; /* plant:erased-landed */\n", "", "ed2"],
    ["module", "erased-told-once", "  delete rest[team]; /* plant:erased-told-once */\n", "", "ed2"],
    ["shell", "erased-step", "  if (Array.isArray(a.erased)) await erasedStep(a.erased); /* plant:erased-step */\n", "", "ed1"],
    ["shell", "erased-kept", "    cur.erasedLeft = E.leftAfter(cur.erasedLeft, r.left); /* plant:erased-kept */\n", "", "ed1"],
    ["shell", "erased-told", "withHit.erasedLeft = told.count; } /* plant:erased-told */", "} /* told nothing */", "ed1"],
    ["shell", "remove-changed", "    let reply = await removeDeskNow(project, named, first);", "    let reply = await removeDeskNow(project, named, first, true);", "ed3"],
  ];
  let n = 0;
  /* Under ETIUDA_PLANTS=off the plants are not run, as every inline plant proof here (tests/plant-hold.mjs pk-off). */
  /* Each plant not run is a skip counted toward EXPECTED, so the file reads complete under ETIUDA_PLANTS=off (4 checks and 7 skips)
     as with plants (11 checks); one check(true) in their place made it 5 of 11 and exit 78. */
  if (process.env.ETIUDA_PLANTS === "off") for (const p of PLANTS) { skipped++; process.stdout.write("  SKIP ed5 plant " + p[1] + " (ETIUDA_PLANTS=off)\n"); }
  for (const [where, name, from, to, leg] of process.env.ETIUDA_PLANTS === "off" ? [] : PLANTS) {
    const text = where === "module" ? modText : shellText;
    let turned = false, why = "";
    if (text.split(from).length !== 2) why = "the planted line is not there once";
    else {
      const edited = text.split(from).join(to);
      let E = await import(pathToFileURL(MODULE).href), shell = shellText;
      if (where === "module") {
        const at = path.join(SCRATCH, "plant-" + (++n) + ".mjs");
        fs.writeFileSync(at, edited);
        E = await import(pathToFileURL(at).href);
      } else shell = edited;
      const quiet = { write: process.stdout.write.bind(process.stdout), err: process.stderr.write.bind(process.stderr) };
      const counts = [asserted, failed];
      process.stdout.write = () => true; process.stderr.write = () => true;
      try { const got = await legs(E, shell); turned = got[leg] === false; } catch (e) { why = String(e && e.message || e); }
      finally { process.stdout.write = quiet.write; process.stderr.write = quiet.err; asserted = counts[0]; failed = counts[1]; }
    }
    check(turned, "ed5 plant " + name + " turns " + leg + " red" + (why ? ": " + why : ""));
  }
  const after = [sha(fs.readFileSync(MODULE)), sha(fs.readFileSync(SHELL, "utf8"))];
  try { fs.rmSync(SCRATCH, { recursive: true, force: true }); } catch { /* the leg's own scratch */ }
  if (after.join() !== before.join()) check(false, "ed5z the real files changed during the plants");
  process.stdout.write("#counts checks=" + asserted + " skipped=" + skipped + " failed=" + failed + " expected=" + EXPECTED + "\n");
  if (asserted + skipped !== EXPECTED) { process.stderr.write("SUITE DID NOT COMPLETE: " + (asserted + skipped) + " of " + EXPECTED + "\n"); process.exit(78); }
  process.stdout.write("erased-desks: " + asserted + " assertion(s), " + skipped + " skipped, " + failed + " failure(s)\n");
  process.exit(failed ? 1 : 0);
}

main().catch(e => { process.stderr.write("erased-desks: REFUSED " + (e && e.stack ? e.stack : e) + "\n"); process.exit(1); });
