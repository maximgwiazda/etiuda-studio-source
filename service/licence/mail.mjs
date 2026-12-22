/* THE INVITATION EMAIL: what it says, what may go into it, who may be written to and how often. core.mjs sends it through the
 * Worker's MAIL binding (send_email). The address is used for the one call and is neither stored, logged nor put in an error.
 *
 * SETTINGS, never in this file or in wrangler.toml's published text:
 *   MAIL_ONLY_TO  the addresses that may be written to at all, separated by commas or spaces; empty or missing means nobody.
 *   MAIL_FIRM     the firm's details as the footer shows them, one line each.
 *   MAIL_FROM     the sender's address.
 * Without MAIL, MAIL_FIRM and MAIL_FROM nothing is sent. */

export const SENDER_NAME = "Etiuda";
const SITE = "https://etiuda.dev";

/* A service that cannot write to anyone: null. Otherwise what a send needs. */
export function mailSetup(env) {
  const binding = env && env.MAIL, from = env && env.MAIL_FROM, firm = env && env.MAIL_FIRM;
  if (!binding || typeof binding.send !== "function" || typeof from !== "string" || !from.includes("@") || typeof firm !== "string" || !firm.trim()) return null;
  return { binding, from: from.trim(), firm: firm.trim().split(/\r?\n|\\n/).map(x => x.trim()).filter(Boolean) };
}

/* THE GATE: only an address listed whole, case aside. No wildcard, so a list that is empty or missing names nobody. */
export const listed = (env, address) => String((env && env.MAIL_ONLY_TO) || "").toLowerCase().split(/[\s,;]+/).includes(String(address).toLowerCase());

/* An address the email may print as it stands: before the "@" only ASCII letters, digits and . _ % + ' & -, so it holds no link. */
export const sendable = address => /^[A-Za-z0-9._%+'&-]+@[^@]*$/.test(address);

/* Whether this service emails anyone at all: set up, and its list naming an address. */
export const mailSends = env => !!mailSetup(env) && /[^\s,;]/.test(String(env.MAIL_ONLY_TO || ""));

/* ONE INBOX AS THE DAY'S LIMIT COUNTS IT: lower case, without a +tag, and at Gmail without dots. For the counter only. */
export function countedAs(address) {
  const low = String(address).toLowerCase(), at = low.lastIndexOf("@"), domain = low.slice(at + 1);
  const gmail = domain === "gmail.com" || domain === "googlemail.com", base = low.slice(0, at).split("+")[0] || low.slice(0, at);
  return (gmail ? base.replace(/\./g, "") : base) + "@" + (gmail ? "gmail.com" : domain);
}

/* A NAME A PERSON TYPED, made plain text a mail program shows and never acts on: no control, line or direction character, one
   space between words, at most `max` characters, and a word joiner inside whatever reads as a web address, an e-mail address, a
   telephone number or an encoded word, so none of them is linked or decoded. */
export function plainName(v, max = 60) {
  const s = Array.from(String(v === null || v === undefined ? "" : v).replace(/[\p{Cc}\p{Zl}\p{Zp}]/gu, " ").replace(/\p{Cf}/gu, "")
    .replace(/\s+/g, " ").trim()).slice(0, max).join("").trim();
  return s.replace(/(?<=\S)(?=[.:@/。．｡])|(?<=[.:@/。．｡])(?=\S)/gu, "\u2060").replace(/(\d)(?=[\s()-]{0,2}\d)/g, "$1\u2060").replace(/=\?/g, "=\u2060?");
}

const WORDS = Object.freeze({
  en: {
    subject: (NAME, TEAM) => NAME + " invites you to " + TEAM,
    preview: "The team's ready replies are in Etiuda Desk.",
    text: "The team's ready replies to customers are in Etiuda Desk, a program for your computer.",
    steps: ADDRESS => ["Install Etiuda Desk from etiuda.dev. If your company installs programs for you, ask its IT department.",
      "Sign in with this address: " + ADDRESS + ".", "Press Join on the invitation."],
    button: "Get Etiuda Desk",
    small: "Not expecting this? You can ignore it. Nobody joins unless they sign in with this address and press Join.",
    privacy: "Privacy", privacyAt: SITE + "/en/privacy/",
  },
  pl: {
    subject: (NAME, TEAM) => NAME + " zaprasza do zespołu " + TEAM,
    preview: "Gotowe odpowiedzi zespołu są w Etiudzie Desk.",
    text: "Gotowe odpowiedzi zespołu dla klientów są w Etiudzie Desk, programie na komputer.",
    steps: ADDRESS => ["Zainstalować Etiudę Desk ze strony etiuda.dev. Jeśli programy instaluje firma, należy poprosić o to dział IT.",
      "Zalogować się na ten adres: " + ADDRESS + ".", "Nacisnąć „Dołącz” przy zaproszeniu."],
    button: "Pobierz Etiudę Desk",
    small: "Zaproszenie przyszło przez pomyłkę? Można je zignorować. Do zespołu dołącza tylko ten, kto zaloguje się na ten adres i naciśnie „Dołącz”.",
    privacy: "Prywatność", privacyAt: SITE + "/pl/prywatnosc/",
  },
});
export const LANGS = Object.freeze(Object.keys(WORDS));

const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" })[c]);
const FONT = "font-family:-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;";

/* {subject, html, text}; `name` and `team` are as plainName left them. One column, left-aligned, nothing fetched. */
export function invitationMail({ name, team, address, lang, firm }) {
  /* The address is printed as it stands, to be typed or copied into the sign-in: what could carry a link is never written to (sendable). */
  const W = WORDS[lang] || WORDS.en, subject = W.subject(name, team), steps = W.steps(address);
  const text = [subject + ".", "", W.text, "", ...steps.map((x, i) => (i + 1) + ". " + x), "", SITE, "", W.small, "", ...firm, W.privacy + ": " + W.privacyAt, ""].join("\n");
  const p = (s, extra) => "<p style=\"margin:0 0 16px;font-size:16px;line-height:1.5;" + (extra || "") + "\">" + s + "</p>";
  const html = "<!doctype html><html lang=\"" + (WORDS[lang] ? lang : "en") + "\"><head><meta charset=\"utf-8\">"
    + "<meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">"
    + "<meta name=\"format-detection\" content=\"telephone=no,date=no,address=no,email=no,url=no\">"
    + "<title>" + esc(subject) + "</title></head><body style=\"margin:0;padding:0;background:#ffffff;color:#1a1a1a;" + FONT + "\">"
    + "<div style=\"display:none;max-height:0;overflow:hidden;\">" + esc(W.preview) + "</div>"
    + "<div style=\"max-width:560px;padding:32px 24px;text-align:left;\">"
    + p("Etiuda", "font-weight:600;")
    + "<h1 style=\"margin:0 0 16px;font-size:24px;line-height:1.3;font-weight:300;\">" + esc(subject) + ".</h1>"
    + p(esc(W.text))
    + "<ol style=\"margin:0 0 24px;padding-left:22px;font-size:16px;line-height:1.5;\">" + steps.map(x => "<li>" + esc(x) + "</li>").join("") + "</ol>"
    + "<p style=\"margin:0 0 32px;\"><a href=\"" + SITE + "\" style=\"display:inline-block;background:#2563eb;color:#ffffff;text-decoration:none;"
    + "font-size:16px;padding:12px 20px;border-radius:8px;\">" + esc(W.button) + "</a></p>"
    + "<div style=\"border-top:1px solid #dddddd;padding-top:16px;font-size:13px;line-height:1.5;color:#6b6b6b;\">"
    + "<p style=\"margin:0 0 12px;\">" + esc(W.small) + "</p>"
    + "<p style=\"margin:0 0 12px;\">" + firm.map(esc).join("<br>") + "</p>"
    + "<p style=\"margin:0;\"><a href=\"" + W.privacyAt + "\" style=\"color:#6b6b6b;\">" + esc(W.privacy) + "</a></p>"
    + "</div></div></body></html>";
  return { subject, html, text };
}

/* WHO MAY BE WRITTEN TO. A public mail service is never the organisation's own domain. */
const PUBLIC = new Set(("gmail.com googlemail.com icloud.com me.com mac.com aol.com msn.com proton.me protonmail.com pm.me mail.com zoho.com "
  + "fastmail.com hey.com tutanota.com tuta.com yandex.com yandex.ru mail.ru qq.com 163.com "
  + "wp.pl o2.pl onet.pl poczta.onet.pl op.pl vp.pl interia.pl interia.eu poczta.fm tlen.pl gazeta.pl int.pl autograf.pl buziaczek.pl "
  + "web.de t-online.de freenet.de laposte.net libero.it virgilio.it seznam.cz centrum.cz email.cz "
  + "btinternet.com comcast.net verizon.net att.net sbcglobal.net cox.net").split(" "));
export const publicDomain = d => PUBLIC.has(d) || /^(?:outlook|hotmail|live|yahoo|ymail|gmx)\.(?:com?\.)?[a-z]{2,3}$/.test(d);

/* The owner's list of other domains: at most OTHER_DOMAINS_MAX, lower case, a leading "@" dropped, each once; null where one is no domain. */
export const OTHER_DOMAINS_MAX = 50;
const DOMAIN_RE = /^(?=.{1,253}$)(?:[\p{L}\p{N}](?:[\p{L}\p{N}-]{0,61}[\p{L}\p{N}])?\.)+[\p{L}\p{N}-]{2,63}$/u;
export function domainList(v) {
  if (!Array.isArray(v) || v.length > OTHER_DOMAINS_MAX) return null;
  const out = [];
  for (const x of v) {
    const d = typeof x === "string" ? x.trim().replace(/^@/, "").toLowerCase() : "";
    if (!DOMAIN_RE.test(d)) return null;
    if (!out.includes(d)) out.push(d);
  }
  return out;
}

/* HOW OFTEN, BY THE SERVICE'S DAY (UTC): a team, a licence and a trial's licence, and one address across every licence. A
   first day of 640 people fits one team. */
export const PER_DAY = Object.freeze({ team: 800, licence: 2000, trial: 60, address: 3 });
export const SEND_WAIT_MS = 10000;

/* One send, waited for no longer than `ms`: "sent", "limit" where the service's daily quota refused it, "failed" where the sender refused
   it otherwise, "unsure" where it had not answered in time and may yet send. The error is dropped here: it may name the address. */
export async function sendOne(binding, message, ms = SEND_WAIT_MS) {
  let timer = null;
  const slow = new Error("slow");
  try {
    await Promise.race([binding.send(message), new Promise((_, no) => { timer = setTimeout(() => no(slow), ms); })]);
    return "sent";
  } catch (e) {
    if (e === slow) return "unsure";
    return e && e.code === "E_DAILY_LIMIT_EXCEEDED" ? "limit" : "failed";
  } finally { clearTimeout(timer); }
}
