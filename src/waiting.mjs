/* WAITING PROPOSALS, REQUESTS, BADGE COUNT, AND NOTIFICATIONS FOR STUDIO (run S6).
 *
 * Runs after each teamWatch and relaySync completes.
 * British English, no em or en dashes.
 */
import fs from "node:fs";
import path from "node:path";
import { showNotification, APP_IDS } from "../engine/pinned/shell/tray.cjs";
import { rosterName } from "./team.mjs";
import { personName } from "./full-name.mjs";
import { isDefaultTeamName } from "./team-default.mjs";

export const WAITING_WORDS = Object.freeze({
  en: {
    proposalTitle: "{NAME} sent a proposal",
    proposalTitleNameless: "A team member sent a proposal",
    flagTitle: "{NAME} reports an issue with a reply",
    flagTitleNameless: "A team member reports an issue with a reply",
    changed: "changed replies: {N}",
    added: "new replies: {N}",
    removed: "removed replies: {N}",
    flagged: "reported replies: {N}",
    other: "other changes: {N}",
    requestTitle: "{NAME} requests to join {TEAM}",
    requestTitleUnnamed: "{NAME} requests to join this team",
    requestNameless: "A person whose name is not known",
    requestBody: "It waits on the Team page.",
    trayProposalsWaiting: "Proposals waiting: {N}",
    trayRequestsWaiting: "Requests to join waiting: {N}",
    trayTipWaiting: "Etiuda Studio: waiting: {N}",
    teamDefault: "{PERSON}'s team",
  },
  pl: {
    proposalTitle: "Propozycja od członka zespołu: {NAME}",
    proposalTitleNameless: "Nowa propozycja od członka zespołu",
    flagTitle: "Zgłoszenie od członka zespołu: {NAME}",
    flagTitleNameless: "Nowe zgłoszenie od członka zespołu",
    changed: "zmienione odpowiedzi: {N}",
    added: "nowe odpowiedzi: {N}",
    removed: "usunięte odpowiedzi: {N}",
    flagged: "zgłoszone odpowiedzi: {N}",
    other: "inne zmiany: {N}",
    requestTitle: "Prośba o dołączenie do zespołu {TEAM}: {NAME}",
    requestTitleUnnamed: "Prośba o dołączenie do tego zespołu: {NAME}",
    requestNameless: "osoba o nieznanym nazwisku",
    requestBody: "Czeka na ekranie Zespół.",
    trayProposalsWaiting: "Czekające propozycje: {N}",
    trayRequestsWaiting: "Czekające prośby o dołączenie: {N}",
    trayTipWaiting: "Etiuda Studio: czeka: {N}",
    teamDefault: "„{PERSON}”",
  },
});

export function formatWaitingWord(key, lang, params) {
  const table = WAITING_WORDS[lang] || WAITING_WORDS.en;
  let text = table[key] || WAITING_WORDS.en[key] || "";
  if (params && typeof params === "object") {
    for (const [k, v] of Object.entries(params)) {
      text = text.replaceAll("{" + k + "}", String(v != null ? v : ""));
    }
  }
  return text;
}

const PARTS = ["changed", "added", "removed", "flagged", "other"];
/** What waits in one file as the notification says it: its title's word, flags alone having their own, and its line, which names only what there is. */
function proposalSaid(lang, catalog, waits, name) {
  const n = (k) => Number(waits && waits[k]) || 0;
  const flagsAlone = n("flagged") > 0 && PARTS.every((k) => k === "flagged" || !n(k));
  const line = PARTS.filter((k) => n(k) > 0).map((k) => formatWaitingWord(k, lang, { N: n(k) })).join(" · ");
  return { title: formatWaitingWord((flagsAlone ? "flagTitle" : "proposalTitle") + (name ? "" : "Nameless"), lang, { NAME: name }),
    body: catalog + "." + (line ? " " + line.charAt(0).toUpperCase() + line.slice(1) + "." : "") };
}

/* WHAT HAS BEEN TOLD is kept in one list: a request by its catalog and desk, and a proposal's waiting rows each as its file, a line's end
   and the row's key. What is answered is forgotten, so the same reply changed again is news; a file that was not read is left as it was. */
const TOLD_AT = "\n";
function forgetAnswered(told, listed) {
  const read = new Map();
  for (const all of listed.values()) for (const p of all || []) if (p) read.set(pidOf(p), p.ok ? new Set((p.waits && p.waits.keys) || []) : null);
  const away = new Map();
  /* A share out of reach is not a file gone: the folder that holds the desks' folders has to be there. */
  const gone = (pid) => { if (!away.has(pid)) away.set(pid, !fs.existsSync(pid) && fs.existsSync(path.dirname(path.dirname(pid)))); return away.get(pid); };
  let moved = false;
  for (const t of [...told]) {
    const i = t.indexOf(TOLD_AT);
    if (i < 0) continue;
    const pid = t.slice(0, i), now = read.get(pid);
    if (now === null || (now ? now.has(t.slice(i + 1)) : !gone(pid))) continue;
    told.delete(t); moved = true;
  }
  return moved;
}
const pidOf = (p) => String((p && p.file) || "").split(path.sep).join("/");

/** A team's default name as a sentence in `lang` takes it, from its leader's full name ("Family, Given" turned round): in Polish the name
 *  alone in quotation marks; "" with none. A team never renamed stores no name, so each reader draws this in its own language. */
export function teamDefaultName(lang, person) {
  const s = personName(person), comma = s.indexOf(",");
  const who = comma > 0 ? (s.slice(comma + 1).trim() + " " + s.slice(0, comma).trim()).trim() : s;
  return who ? formatWaitingWord("teamDefault", lang, { PERSON: who }) : "";
}

/** Count unanswered proposals and waiting requests across catalogs. */
export async function countWaiting(opts) {
  const { projects, listProposals, desksFor } = opts || {};
  const list = Array.isArray(projects) ? projects : [];

  let proposalsWaiting = 0;
  let requestsWaiting = 0;
  const proposalsByProject = new Map();
  const requestsByProject = new Map();
  const listedByProject = new Map();   /* every row of a listing that was read */

  for (const proj of list) {
    const dir = proj && proj.dir ? String(proj.dir) : "";
    if (!dir) continue;

    /* Unanswered proposals per catalog */
    let projectProposals = [];
    if (typeof listProposals === "function") {
      try {
        const res = await listProposals(dir);
        const all = (res && Array.isArray(res.proposals)) ? res.proposals : [];
        if (res && !res.error) listedByProject.set(dir, all);
        projectProposals = all.filter((p) => p && p.ok && Number(p.pending) > 0);
      } catch {
        projectProposals = [];
      }
    }
    proposalsByProject.set(dir, projectProposals);
    proposalsWaiting += projectProposals.length;

    /* Waiting requests to join per catalog */
    let projectRequests = [];
    let facts = null;
    if (typeof desksFor === "function") {
      try {
        facts = await desksFor(dir);
        projectRequests = (facts && Array.isArray(facts.requests)) ? facts.requests : [];
      } catch {
        projectRequests = [];
        facts = null;
      }
    }
    requestsByProject.set(dir, { requests: projectRequests, facts });
    requestsWaiting += projectRequests.length;
  }

  const totalWaiting = proposalsWaiting + requestsWaiting;
  return {
    proposalsWaiting,
    requestsWaiting,
    totalWaiting,
    proposalsByProject,
    requestsByProject,
    listedByProject,
  };
}

/** Check waiting items, show toasts for newly arrived ones, and update store. */
export async function checkWaiting(opts) {
  const {
    electron,
    appId = APP_IDS.studio,
    projects,
    listProposals,
    desksFor,
    store = {},
    readStore,
    writeStore,
    windowState = {},
    onOpenItem,
    lang = "en",
    leadName = "",
    genitive = null,
    hidden = null,
  } = opts || {};

  const counts = await countWaiting({ projects, listProposals, desksFor });

  const currentStore = (typeof readStore === "function" ? readStore() : store) || {};
  const toldSet = new Set(Array.isArray(currentStore.told) ? currentStore.told : []);
  let toldChanged = forgetAnswered(toldSet, counts.listedByProject); /* plant:told-forgotten */

  /* Master switch: Notifications on/off */
  const masterNotesOn = currentStore.trayNotes !== false;

  /* Individual switches */
  const notifyProposalsOn = currentStore.notifyProposals !== false;
  const notifyRequestsOn = currentStore.notifyRequests !== false;

  /* Window focus check: no toasts while window is in front and focused */
  const isFocusedInFront = !!(
    windowState.isVisible &&
    !windowState.isMinimized &&
    windowState.isFocused
  );

  const canToast = masterNotesOn && !isFocusedInFront;

  const shownToasts = [];
  const list = Array.isArray(projects) ? projects : [];

  for (const proj of list) {
    const dir = proj && proj.dir ? String(proj.dir) : "";
    if (!dir) continue;
    const catName = proj.name || path.basename(dir);

    const reqData = counts.requestsByProject.get(dir);
    const facts = reqData && reqData.facts;
    const team = (facts && facts.team) ? facts.team : (facts && facts.roster ? facts : null);

    /* Proposals toasts */
    const proposals = counts.proposalsByProject.get(dir) || [];
    for (const p of proposals) {
      const pid = pidOf(p), keys = (p.waits && p.waits.keys) || [];
      /* An import is the leader's own act, and nobody sent it: it has no keys. */
      if (!pid || !keys.length) continue;
      if (keys.some((k) => !toldSet.has(pid + TOLD_AT + k))) {
        if (canToast && notifyProposalsOn) {
          const verifiedDesk = !!(p && p.ok && p.desk && p.desk.id);
          const sender = verifiedDesk ? personName(rosterName(team, p.desk.id)) : p.passedIn ? personName(p.passedIn.leader) : null;
          const { title, body } = proposalSaid(lang, catName, p.waits, sender);

          const notif = showNotification({
            electron,
            appId,
            title,
            body,
            onClick: () => {
              if (typeof onOpenItem === "function") {
                onOpenItem({ where: "proposals", dir });
              }
            },
          });
          if (notif) {
            shownToasts.push(notif);
            keys.forEach((k) => toldSet.add(pid + TOLD_AT + k));
            toldChanged = true;
          }
        }
      }
    }

    /* Requests toasts */
    const requests = (reqData && reqData.requests) || [];
    const typed = facts && facts.team && facts.team.name, named = typed && !isDefaultTeamName(typed, leadName, genitive) ? typed : "";
    /* With neither a name nor a leader known the title says "this team", never the team's id. */
    const teamName = named || teamDefaultName(lang, leadName); /* plant:toast-team-default */

    for (const req of requests) {
      const normDir = String(dir || "").split(path.sep).join("/");
      const rid = normDir + ":" + (req.id || "");
      if (!req.id) continue;
      /* `hidden(team, desk)`: a request the shell may yet let in with nobody acting; it is told of once it is left standing. */
      if (typeof hidden === "function" && team && hidden(team, String(req.id))) continue;
      if (!toldSet.has(rid)) {
        if (canToast && notifyRequestsOn) {
          const deskName = personName(req.name) || formatWaitingWord("requestNameless", lang, {});
          const title = formatWaitingWord(teamName ? "requestTitle" : "requestTitleUnnamed", lang, {
            NAME: deskName,
            TEAM: teamName,
          });
          const body = formatWaitingWord("requestBody", lang, {});

          const notif = showNotification({
            electron,
            appId,
            title,
            body,
            onClick: () => {
              if (typeof onOpenItem === "function") {
                onOpenItem({ where: "desks", dir });
              }
            },
          });
          if (notif) {
            shownToasts.push(notif);
            toldSet.add(rid);
            toldChanged = true;
          }
        }
      }
    }
  }

  if (toldChanged && typeof writeStore === "function") {
    const fresh = (typeof readStore === "function" ? readStore() : currentStore) || {};
    const updated = Object.assign({}, fresh, { told: Array.from(toldSet) });
    writeStore(updated);
  }

  return { counts, shownToasts };
}
