"use strict";
/* THE ADMINISTRATION TAB'S SHARED PARTS: whether the tab is offered, and the words and days the Administration page (ui/org-page.js) says
   its acts with. One function of the names of ui/app.js it reads, called once by ui/app.js before boot; the names it returns are bound there
   under their own. */
(window.STUDIO_SCREENS = window.STUDIO_SCREENS || {}).admin = function (core) {
  const { S, T, ownerOn, signedIn } = core;

  /** The licences this person administers, as the shell hands them ({licence, name, role, held, of}). */
  const adminsOf = () => (S.lic && Array.isArray(S.lic.administers) ? S.lic.administers : []);
  /** Whether the tab is offered: a signed-in owner of an ordinary licence, or anyone who administers one, the directory's administrator who
      came in by the administrator's card included. */
  const cardIn = () => !!(S.lic && S.lic.by === "admin" && S.lic.admin); /* plant:adm-tab-card */
  const adminOn = () => (signedIn() || cardIn()) && (ownerOn() || adminsOf().length > 0);

  /** A service day, moved by `days` where given, said as day and month in this Studio's language. */
  const dayOf = (d, days) => window.STUDIO_T.D(Date.parse(d + "T00:00:00Z") + (days || 0) * 86400000, { utc: true }) || String(d);
  /** What `say` says with the day `d`, the day's own spaces non-breaking. T's fill binds the word before a value that opens with a
      number and a non-breaking space, so the date never stands alone on a line. Each caller's frame is a literal at its own T(). */
  const saidByDay = (say, d) => {
    return say(dayOf(d).replace(/ /g, "\u00a0"));
  };

  /* An address typed whole, that no one found has, is offered as a co-administrator once someone signs in with it. */
  const ADDRESS_DAYS = 30;
  const todayDay = () => new Date().toISOString().slice(0, 10);
  const addressTyped = (q) => { const a = String(q || "").trim(); return a.length <= 254 && /^[^\s@]{1,64}@[^\s@]+\.[^\s@.]+$/.test(a) ? a : ""; };
  /* A refusal that trying again cannot change: its bubble holds the refusal alone and Close. */
  const REFUSED_FOR_GOOD = new Set(["owner", "no-seat", "lead-seat-none", "not-coadmin", "trial", "no-transfer", "no-team", "not-leader", "no-leader", "moving", "same", "moved", "present", "asked", "transfer", "unreachable"]);
  /* The result of an act is not known (the service failed, or its answer never came). The lists are read again; what is said depends on whether that worked. */
  const notConfirmed = (what) => (what === "co-add" ? T("The licence service did not confirm the change. The list of administrators shows whether this person was added.")
    : what === "release" ? T("The licence service did not confirm the change. The list shows whether this person still has a seat.")
      : T("The licence service did not confirm the change. This page now shows whether it was made."));
  const notRead = () => T("The licence service did not confirm the change, and it cannot be reached now. Whether the change was made will be visible here once the connection returns.");
  const noTrace = () => T("The licence service did not confirm the change. If in doubt, it can safely be done again.");
  /* In Polish a one-letter word never ends a line: the bubble's frames, not the string table nor the names filled in, bind it to the
     next word (STUDIO_T.bound). */
  const bindShortWords = (draw) => window.STUDIO_T.bound(draw);

  /* The parts the Administration page (ui/org-page.js) reads rather than writing them again. */
  const admParts = { ADDRESS_DAYS, REFUSED_FOR_GOOD, addressTyped, bindShortWords, dayOf, noTrace, notConfirmed, notRead, saidByDay, todayDay };
  return { admParts, adminOn };
};
