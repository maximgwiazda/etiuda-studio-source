/* THE SERVICE'S EMAILS, an invitation to a team and an owner told that their licence is asked for: what each says, what may go
 * into it, who may be written to and how often. core.mjs sends it through the Worker's MAIL binding (send_email). The address is used for the one call and is neither stored, logged nor put in an error.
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

/* ONE INBOX AS THE DAY'S LIMIT COUNTS IT: lower case, without a +tag, one name for a provider's sister domains and without the marks it
   reads past. The folding is for the counter alone: never the invitation's key, the address written to or who may join. Every domain here
   is a public mail service (publicDomain). */
const ONE_INBOX = [
  [/^(?:gmail|googlemail)\.com$/, "gmail.com", b => b.replace(/\./g, "")],
  [/^(?:proton\.me|protonmail\.com|protonmail\.ch|pm\.me)$/, "proton.me", b => b.replace(/[._-]/g, "")],
  [/^(?:icloud|me|mac)\.com$/, "icloud.com", b => b],
  [/^(?:yandex\.(?:com?\.)?[a-z]{2,3}|ya\.ru)$/, "yandex.ru", b => b.replace(/-/g, ".")],
];
export function countedAs(address) {
  const low = String(address).toLowerCase(), at = low.lastIndexOf("@"), domain = asciiDomain(low.slice(at + 1));
  const [, one, plain] = ONE_INBOX.find(([re]) => re.test(domain)) || [null, domain, b => b];
  return plain(low.slice(0, at).split("+")[0] || low.slice(0, at)) + "@" + one;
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
    subject: TEAM => "Invitation to a team in Etiuda: “" + TEAM + "”",
    heading: "You are invited to a team in Etiuda.",
    invites: (NAME, TEAM) => "“" + NAME + "” invites you to the team “" + TEAM + "”.",
    from: FROM => "The sender's sign-in address: " + FROM,
    chose: "Both names were chosen by the sender, not by Etiuda.",
    preview: "The team's ready replies are in Etiuda Desk.",
    text: "The team's ready replies to customers are in Etiuda Desk, a program for your computer.",
    steps: ADDRESS => ["Install Etiuda Desk from etiuda.dev. If your company installs programs for you, ask its IT department.",
      "Sign in with this address: " + ADDRESS + ".", "Press Join on the invitation."],
    button: "Get Etiuda Desk",
    confirms: "With some accounts, such as a personal Microsoft account, your team leader also has to confirm you after you press Join.",
    small: "Not expecting this? You can ignore it. Nobody joins unless they sign in with this address and press Join.",
    privacy: "Privacy", privacyAt: SITE + "/en/privacy/",
    asked: {
      subject: ORG => (ORG ? "Request for ownership of the Etiuda licence: “" + ORG + "”" : "Request for ownership of your Etiuda licence"),
      heading: "Request for ownership of your Etiuda licence",
      asks: (NAME, ORG) => (NAME ? "“" + NAME + "”, a co-administrator" : "A co-administrator") + " of the licence" + (ORG ? " “" + ORG + "”" : "") + ", asks to become its owner, because you have not signed in for {N} days.",
      from: FROM => "The co-administrator's sign-in address: " + FROM,
      chose: "The co-administrator's name was chosen by them, not by Etiuda.",
      keep: (ADDRESS, DATE) => "To stay the owner, sign in to Etiuda Studio or Etiuda Desk by " + DATE + " with this address: " + ADDRESS + ". Signing in ends the request.",
      passes: "If you do not, the co-administrator becomes the owner and you become a co-administrator.",
      where: "Both programs are on the website:",
    },
  },
  pl: {
    subject: TEAM => "Zaproszenie do zespołu w Etiudzie: „" + TEAM + "”",
    heading: "Zaproszenie do zespołu w Etiudzie",
    invites: (NAME, TEAM) => "„" + NAME + "” zaprasza do zespołu „" + TEAM + "”.",
    from: FROM => "Adres logowania nadawcy: " + FROM,
    chose: "Imię i nazwisko oraz nazwę zespołu podał nadawca, a nie Etiuda.",
    preview: "Gotowe odpowiedzi zespołu są w Etiudzie Desk.",
    text: "Gotowe odpowiedzi zespołu dla klientów są w Etiudzie Desk, programie na komputer.",
    steps: ADDRESS => ["Zainstalować Etiudę Desk ze strony etiuda.dev. Jeśli programy instaluje firma, należy poprosić o to dział IT.",
      "Zalogować się na ten adres: " + ADDRESS + ".", "Nacisnąć „Dołącz” przy zaproszeniu."],
    button: "Pobierz Etiudę Desk",
    confirms: "W\u00a0przypadku niektórych kont, na przykład osobistego konta Microsoft, po naciśnięciu „Dołącz” dołączenie musi jeszcze potwierdzić lider zespołu.",
    small: "Zaproszenie przyszło przez pomyłkę? Można je zignorować. Do zespołu dołącza tylko ten, kto zaloguje się na ten adres i naciśnie „Dołącz”.",
    privacy: "Prywatność", privacyAt: SITE + "/pl/prywatnosc/",
    asked: {
      subject: ORG => (ORG ? "Prośba o przeniesienie własności licencji Etiudy: „" + ORG + "”" : "Prośba o przeniesienie własności licencji Etiudy"),
      heading: "Prośba o przeniesienie własności licencji Etiudy",
      asks: (NAME, ORG) => (NAME ? "„" + NAME + "”, współadministrator" : "Współadministrator") + " licencji" + (ORG ? " „" + ORG + "”" : "") + ", prosi o przeniesienie na siebie jej własności, ponieważ właściciel nie loguje się od {N} dni.",
      from: FROM => "Adres logowania współadministratora: " + FROM,
      chose: "Imię i nazwisko podał współadministrator, a nie Etiuda.",
      keep: (ADDRESS, DATE) => "Aby zachować własność licencji, należy do " + DATE + " zalogować się do Etiudy Studio albo Etiudy Desk na ten adres: " + ADDRESS + ". Zalogowanie kończy prośbę.",
      passes: "Bez tego własność przejdzie na współadministratora, a to konto zostanie współadministratorem.",
      where: "Oba programy są na stronie:",
    },
  },
});
export const LANGS = Object.freeze(Object.keys(WORDS));

const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" })[c]);
const FONT = "font-family:-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;";

/* A name as it stands inside the email's quotation marks: any mark of its own that could close them is an apostrophe. */
const quotable = s => String(s).replace(/["\p{Pi}\p{Pf}\u201a\u201e\u2033\u02ee\u05f4\u301d-\u301f\uff02]/gu, "'").replace(/'{2,}/g, "'");

/* {subject, html, text}; `name` and `team` are as plainName left them, `from` the sender's confirmed sign-in address or null. `bound`: the
   invitation names the person's own account, so no leader confirms them. No typed name in the heading; one column, nothing fetched. */
export function invitationMail({ name, team, from, address, lang, firm, bound }) {
  /* The address is printed as it stands, to be typed or copied into the sign-in: what could carry a link is never written to (sendable). */
  const W = WORDS[lang] || WORDS.en, subject = W.subject(quotable(team)), invites = W.invites(quotable(name), quotable(team)), steps = W.steps(address);
  const said = [invites].concat(from && sendable(from) ? [W.from(from)] : [], [W.chose]), after = bound ? [] : [W.confirms];
  const text = [W.heading, "", ...said, "", W.text, "", ...steps.map((x, i) => (i + 1) + ". " + x), "", ...after.flatMap(x => [x, ""]), SITE, "", W.small, "", ...firm, W.privacy + ": " + W.privacyAt, ""].join("\n");
  const html = laid(W, W.heading, W.preview, W.small, firm, para(said.map(esc).join("<br>"))
    + para(esc(W.text))
    + "<ol style=\"margin:0 0 24px;padding-left:22px;font-size:16px;line-height:1.5;\">" + steps.map(x => "<li>" + esc(x) + "</li>").join("") + "</ol>"
    + after.map(x => para(esc(x))).join("")
    + "<p style=\"margin:0 0 32px;\"><a href=\"" + SITE + "\" style=\"display:inline-block;background:#2563eb;color:#ffffff;text-decoration:none;"
    + "font-size:16px;padding:12px 20px;border-radius:8px;\">" + esc(W.button) + "</a></p>");
  return { subject, html, text };
}

/* {subject, html, text} to an owner who has not signed in for `days`: `name` who asks and `org` whose licence, each as plainName left it or null, `from`
   the asker's confirmed sign-in address or null, `ends` when the time to keep it ends. The one date is the day before, in time wherever the owner is. */
export function ownerAskedMail({ name, org, from, address, days, ends, lang, firm }) {
  const W = WORDS[lang] || WORDS.en, A = W.asked;
  const date = new Intl.DateTimeFormat(W === WORDS.pl ? "pl-PL" : "en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(ends - 86400000);
  const said = [A.asks(name ? quotable(name) : "", org ? quotable(org) : "").replace("{N}", () => String(days))].concat(from && sendable(from) ? [A.from(from)] : [], name ? [A.chose] : []);
  const rest = [A.keep(address, date), A.passes], subject = A.subject(org ? quotable(org) : "");
  const text = [A.heading, "", ...said, "", rest[0], "", rest[1], "", A.where, SITE, "", ...firm, W.privacy + ": " + W.privacyAt, ""].join("\n");
  const html = laid(W, A.heading, rest[0], "", firm, para(said.map(esc).join("<br>")) + rest.map(x => para(esc(x))).join("")
    + para(esc(A.where) + " <a href=\"" + SITE + "\" style=\"color:#2563eb;\">" + SITE + "</a>"));
  return { subject, html, text };
}

const para = (s, extra) => "<p style=\"margin:0 0 16px;font-size:16px;line-height:1.5;" + (extra || "") + "\">" + s + "</p>";
/* The page every email is laid in: one column, left-aligned, nothing fetched; `small`, where there is one, above the firm's lines. */
function laid(W, heading, preview, small, firm, middle) {
  return "<!doctype html><html lang=\"" + (W === WORDS.pl ? "pl" : "en") + "\"><head><meta charset=\"utf-8\">"
    + "<meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">"
    + "<meta name=\"format-detection\" content=\"telephone=no,date=no,address=no,email=no,url=no\">"
    + "<title>" + esc(heading) + "</title></head><body style=\"margin:0;padding:0;background:#ffffff;color:#1a1a1a;" + FONT + "\">"
    + "<div style=\"display:none;max-height:0;overflow:hidden;\">" + esc(preview) + "</div>"
    + "<div style=\"max-width:560px;padding:32px 24px;text-align:left;\">"
    + para("Etiuda", "font-weight:600;")
    + "<h1 style=\"margin:0 0 16px;font-size:24px;line-height:1.3;font-weight:300;\">" + esc(heading) + "</h1>"
    + middle
    + "<div style=\"border-top:1px solid #dddddd;padding-top:16px;font-size:13px;line-height:1.5;color:#6b6b6b;\">"
    + (small ? "<p style=\"margin:0 0 12px;\">" + esc(small) + "</p>" : "")
    + "<p style=\"margin:0 0 12px;\">" + firm.map(esc).join("<br>") + "</p>"
    + "<p style=\"margin:0;\"><a href=\"" + W.privacyAt + "\" style=\"color:#6b6b6b;\">" + esc(W.privacy) + "</a></p>"
    + "</div></div></body></html>";
}

/* WHO MAY BE WRITTEN TO. A public mail service is never the organisation's own domain. */
const PUBLIC = new Set(("aol.com msn.com mail.com zoho.com "
  + "fastmail.com hey.com tutanota.com tuta.com mail.ru qq.com 163.com "
  + "wp.pl o2.pl onet.pl poczta.onet.pl op.pl vp.pl interia.pl interia.eu poczta.fm tlen.pl gazeta.pl int.pl autograf.pl buziaczek.pl "
  + "web.de t-online.de freenet.de laposte.net libero.it virgilio.it seznam.cz centrum.cz email.cz "
  + "btinternet.com comcast.net verizon.net att.net sbcglobal.net cox.net "
  + "sky.com rocketmail.com talktalk.net ntlworld.com posteo.de mail.de duck.com naver.com rediffmail.com "
  + "virginmedia.com windowslive.com bk.ru list.ru inbox.ru onet.eu 126.com ukr.net abv.bg").split(" "));
/* THE ONE READING OF A DOMAIN, for the check, the list, the day's count and the refusal's sentence: NFKC, lower case, then ASCII, with
   no dot at its end. One holding an ASCII mark no domain has is left as it stands, never cut at it. */
export function asciiDomain(d) {
  const s = String(d).normalize("NFKC").toLowerCase();
  if (/[^a-z0-9.\-\u0080-\u{10FFFF}]/u.test(s)) return s;
  try { return new URL("http://" + s).hostname.replace(/\.+$/, ""); } catch { return s; }
}
/* The second pattern takes two-letter endings alone: the same name as a .com may be a company's own. */
export const publicDomain = d => {
  const a = asciiDomain(d);
  return PUBLIC.has(a) || ONE_INBOX.some(([re]) => re.test(a)) || /^(?:outlook|hotmail|live|yahoo|ymail|gmx|aol|tiscali)\.(?:com?\.)?[a-z]{2,3}$/.test(a) || /^(?:orange|wanadoo|free)\.[a-z]{2}$/.test(a);
};

/* The owner's list of other domains: at most OTHER_DOMAINS_MAX, a leading "@" dropped, each as asciiDomain reads it and once; null where one
   is no domain. */
export const OTHER_DOMAINS_MAX = 50;
const DOMAIN_RE = /^(?=.{1,253}$)(?:[\p{L}\p{N}](?:[\p{L}\p{N}-]{0,61}[\p{L}\p{N}])?\.)+[\p{L}\p{N}-]{2,63}$/u;
export function domainList(v) {
  if (!Array.isArray(v) || v.length > OTHER_DOMAINS_MAX) return null;
  const out = [];
  for (const x of v) {
    const d = typeof x === "string" ? asciiDomain(x.trim().normalize("NFKC").replace(/^@/, "")) : "";
    if (!DOMAIN_RE.test(d)) return null;
    if (!out.includes(d)) out.push(d);
  }
  return out;
}

/* HOW OFTEN, BY THE SERVICE'S DAY (UTC): a team, a licence and a trial's licence, and one address across every licence. A
   first day of 640 people fits one team. */
export const PER_DAY = Object.freeze({ team: 800, licence: 2000, trial: 60, address: 3 });
/* A licence's day for the addresses its owner's personal account alone allows; they count towards the licence's and the team's too. */
export const PERSONAL_PER_DAY = 10;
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
