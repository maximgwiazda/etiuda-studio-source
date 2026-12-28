/* COLUMNS TO FIELDS, AND THE OVERRIDE THAT BEATS EVERY RULE BELOW.
 *
 * A macro export names its columns whatever the platform that wrote it felt like naming them,
 * so mapping is a guess, and the whole design here is about making the guess auditable:
 *
 *   - Every column gets a verdict, including the ones nothing matched. A column silently
 *     dropped is content silently lost, and the importer's report names each one.
 *   - Every verdict says WHICH RULE decided it, by name. "title_en was mapped" is an
 *     assertion; "title_en -> title.en by the suffix rule" is a finding somebody can argue
 *     with, which is what a mapping screen has to show.
 *   - The manual override table beats every rule, is applied before them rather than after,
 *     and an override naming a column the CSV does not have is an error rather than a shrug:
 *     a mapping that quietly does nothing is worse than one that refuses.
 *
 * THE FIELD VOCABULARY IS THE ENGINE'S, not this file's invention: a format 2 card carries
 * `title`, `body` and `note` keyed by language code, one `shelf`, a list of `requests`, and one
 * `k` - the search keyword bag, which is a single string shared by every language for the reason
 * the engine gives at the site and the spec repeats in 2.4: the words somebody types to find a
 * card only accumulate, and splitting them asks which language a reference code belongs to.
 * `id` and `role` are the two columns that are not card fields: the first is the author's own
 * identity for the row, the second is a value the card's text may refer to.
 */

import * as Engine from "./engine.mjs";
import { noteOf } from "./refusal.mjs";
import { KNOWN } from "./lang.mjs";

/** The fields a column can land on. `lang: true` means the field is keyed by language code
 *  and a column mapping to it must say which language it is in. */
const FIELDS = {
  id: { lang: false, what: "the author's own identity for the row" },
  shelf: { lang: false, what: "the category key the card is filed under" },
  requests: { lang: false, what: "the intent clauses this card answers, separated by ;" },
  role: { lang: false, what: "who is on the chat, the value {ROLE} fills" },
  lang: { lang: false, what: "the language of the row, where a sheet has one row for each language" },
  /* ONE BAG AND NOT ONE PER LANGUAGE, so `lang: false` and a second keyword column is an
     ambiguity the override table has to settle rather than a second language's bag. A pile
     carrying "Keywords (EN)" and "Keywords (PL)" is therefore refused until somebody says which
     is the bag or merges them, which is the right answer: merging two columns silently would
     write a bag whose provenance nothing records. */
  keys: { lang: false, what: "the search keywords, one bag shared by every language" },
  title: { lang: true, what: "the card's title" },
  body: { lang: true, what: "the card's text" },
  note: { lang: true, what: "the card's note, which the desk shows beside the card" },
};

/* The names each platform uses, lower-cased and stripped to letters and digits so that
   "Macro: Title", "macro_title" and "Macro Title" are one key. Kept as data rather than as a
   chain of regexes, because a source adapter is added by adding rows here. */
/* THE POLISH NAMES, because a spreadsheet made on a
   Polish desk is headed in Polish and every such file ended at a refusal. Each is the folded
   key of a word a person writes over that column: "Tytuł" is tytul, "Treść" is tresc,
   "Odpowiedź" is odpowiedz. "Temat" is a title and "Tematy" is not taken, because "topics" here
   means intents and the Polish plural would claim the wrong one. */
const ALIASES = {
  id: ["id", "macroid", "key", "reference", "externalid", "identifier",
       "identyfikator", "klucz"],
  shelf: ["category", "folder", "group", "tag", "tags", "section", "categorykey", "shelf",
          "kategoria", "kategorie", "grupa", "dzial", "sekcja"],
  requests: ["intents", "intent", "scenarios", "scenario", "requests", "topics", "usecases", "triggers",
             "intencje", "intencja", "sytuacje", "sytuacja", "prosby"],
  role: ["role", "who", "persona", "speaker", "rola", "kto"],
  lang: ["language", "lang", "jezyk"],
  keys: ["k", "keywords", "keyword", "searchterms", "searchwords", "searchkeywords",
         "synonyms", "aliases", "terms", "slowakluczowe", "slowokluczowe", "synonimy"],
  title: ["title", "name", "subject", "macroname", "macrotitle", "shortcut", "label",
          "tytul", "nazwa", "temat", "tytulmakra", "nazwamakra", "skrot", "etykieta"],
  body: ["body", "text", "content", "message", "answer", "reply", "response", "macrotext",
         "cannedresponse", "bodyplaintext", "bodymarkdown", "bodyhtml", "responsetext",
         "replytext", "messagetext",
         "tresc", "tekst", "odpowiedz", "wiadomosc", "zawartosc", "trescmakra"],
  note: ["note", "comment", "internalnote", "internalcomment", "description", "remark",
         "notatka", "komentarz", "uwaga", "uwagi", "opis"],
};

/* The German names, read where no column headed otherwise holds the field (setAside). */
const GERMAN = {
  id: ["kennung", "schlussel"],
  shelf: ["ordner", "gruppe", "abteilung", "bereich", "rubrik"],
  requests: ["anliegen", "szenario", "szenarien", "situation", "situationen"],
  role: ["rolle"],
  keys: ["schlagworter", "schlagwort", "stichworter", "stichworte", "stichwort", "suchbegriffe", "synonyme", "schlusselworter"],
  title: ["titel", "betreff", "uberschrift", "bezeichnung", "kurzel"],
  body: ["antwort", "antworttext", "inhalt", "nachricht", "textbaustein", "mitteilung"],
  note: ["notiz", "notizen", "hinweis", "hinweise", "kommentar", "anmerkung", "anmerkungen", "beschreibung", "bemerkung", "bemerkungen"],
};
const GERMAN_KEYS = new Set(Object.values(GERMAN).flat());
for (const f of Object.keys(GERMAN)) ALIASES[f].push(...GERMAN[f]);

/* A language is named by a suffix, a prefix, or a parenthesis: body_en, en_body, "Body (PL)".
   Two letters only, because a column called "Body (English)" is rarer than a column called
   "Body (Engineering)" and a wrong guess here mislabels a whole language. */
const LANG_RE = /^(?:([a-z]{2})[_\s-]+(.*)|(.*?)[_\s-]+([a-z]{2})|(.*?)\s*\(([a-z]{2})\))$/;

/* A POLISH HEADING KEEPS ITS LETTERS' BASES. The key stripped
   everything outside a-z, so "Treść" became "tre" and no alias could ever name it. Diacritics
   are folded first, and "ł", which Unicode does not decompose, by hand. */
function key(header) {
  return String(header || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/ł/g, "l").replace(/[^a-z0-9]+/g, "");
}

/* Polish alias keys. */
const POLISH_KEYS = [
  "identyfikator", "klucz",
  "kategoria", "grupa", "dzial", "sekcja",
  "intencje", "intencja", "sytuacje", "sytuacja", "prosby",
  "rola", "kto", "jezyk",
  "slowakluczowe", "slowokluczowe", "synonimy",
  "tytul", "nazwa", "temat", "tytulmakra", "nazwamakra", "skrot", "etykieta",
  "tresc", "tekst", "odpowiedz", "wiadomosc", "zawartosc", "trescmakra",
  "notatka", "komentarz", "uwaga", "uwagi", "opis",
];
function isPolishHeader(header) {
  return /[ąćęłńóśźż]/i.test(header) || POLISH_KEYS.includes(key(header));
}


/* The forms Polish writes a language in beside a word, and the three-letter codes people head a column with. */
const MORE_NAMES = { polska: "pl", polskie: "pl", polsku: "pl", angielska: "en", angielskie: "en", angielsku: "en", pol: "pl", eng: "en", ang: "en" }; /* plant:language-forms */
/* "version" says nothing alone: a column of version numbers would become the replies' text. */
const VERSION = /(^|[\s_(-])(wersja|version)(?=$|[\s_)-])/i;
const afterPo = (header) => header.replace(/(^|[\s_(-])po[\s_-]+(?=(polsku|angielsku)\b)/i, "$1");

/* A LANGUAGE NAMED IN WORDS, "Comment (English)" or "Treść (polski)": every two-letter code's
   name in English, in Polish and in itself, as the platform's own Intl names it, folded by key().
   A code Intl has no name for answers with the code, and is left out. */
let NAMED = null;
function languageNamed(word) {
  if (!NAMED) {
    NAMED = new Map();
    const a = "abcdefghijklmnopqrstuvwxyz";
    for (const x of a) for (const y of a) {
      const code = x + y;
      [["en"], ["pl"], [code]].forEach(loc => {
        let name = "";
        try { name = new Intl.DisplayNames(loc, { type: "language" }).of(code) || ""; }
        catch { name = ""; }
        const k = key(name);
        if (k && k !== code && !NAMED.has(k)) NAMED.set(k, code);
      });
    }
  }
  return NAMED.get(key(word)) || MORE_NAMES[key(word)] || null;
}
/* The language a cell of a Language column names, by code or by name; null where it names none. */
function languageOf(value) {
  const k = key(value);
  if (!k) return null;
  if (/^[a-z]{2}$/.test(k)) {
    try { return new Intl.DisplayNames(["en"], { type: "language" }).of(k) !== k ? k : null; } catch { return null; }
  }
  return languageNamed(value);
}
const NAME_RE = /^(.*?)\s*\(([^()]+)\)$|^(.*?)[_\s-]+([^_\s-]+)$/;

/* The languages a heading may name by itself: the engine's own, and those the catalog declares. */
const spoken = (held) => Array.from(new Set(Engine.builtInLangs().concat(held || [])));

/* A COLUMN HEADED BY A BARE LANGUAGE CODE IS THAT LANGUAGE'S REPLY TEXT.
   People head language columns with the bare code all the time (pl, en, PL, EN).
   Checked after aliases so that a column like "id" keeps its identity field.

   ONLY THE LANGUAGES THE PINNED ENGINE HAS OF ITS OWN OR THE CATALOG DECLARES, and not every code Intl can name.
   A bare heading has no field word beside it to say it is text, and nearly every
   two-letter word names some language: "No" and "Nr" head a numbering column, "To" a recipient.
   Claimed as text, such a column became the primary, since the primary is the first language a
   body column names, and the sheet's real text was dropped. The affix and named rules above keep
   every code, because there the field word already says the column is text. */
function knownLanguage(code, held) {
  if (!/^[a-z]{2}$/.test(code)) return null;
  return spoken(held).includes(code) ? code : null;
}

/* A HEADING THAT IS A LANGUAGE'S NAME AND NOTHING ELSE, in English, in Polish or in its own, is that language's reply text, for
   the languages a bare code is read for and under the same two rules below. */
function namedAlone(header, held) {
  const k = key(header);
  if (!k) return null;
  return spoken(held).find(code => ["en", "pl", code].some((loc) => {
    try { return key(new Intl.DisplayNames([loc], { type: "language" }).of(code) || "") === k; }
    catch { return false; }
  })) || null;
}

/** One column's verdict. `field` null means nothing claimed it. */
function mapColumn(header, held) {
  const written = String(header || "").trim(), raw = afterPo(written);
  const flat = raw.toLowerCase();
  const done = (v) => Object.assign(v, { header: written });
  if (VERSION.test(raw)) {
    const rest = raw.replace(VERSION, "$1").replace(/^[\s_()-]+|[\s_()-]+$/g, "");
    const only = rest && (knownLanguage(rest.toLowerCase(), held) || languageNamed(rest));
    if (only) return { header: written, field: "body", lang: only, rule: "language named", german: false };
    const under = rest && mapColumn(rest, held);
    if (under && under.field && under.lang) return done(under);
  }
  const m = LANG_RE.exec(flat);
  if (m) {
    const lang = (m[1] || m[4] || m[6] || "").trim();
    const rest = (m[2] || m[3] || m[5] || "").trim();
    const k = key(rest);
    for (const f of Object.keys(ALIASES)) {
      if (!FIELDS[f].lang) continue;
      if (ALIASES[f].includes(k)) return { header: written, field: f, lang, rule: "language affix", german: GERMAN_KEYS.has(k) };
    }
  }
  const n = NAME_RE.exec(raw);
  const named = n ? languageNamed(n[2] || n[4]) : null;
  if (named) {
    const k = key(n[1] != null ? n[1] : n[3]);
    for (const f of Object.keys(ALIASES)) {
      if (!FIELDS[f].lang) continue;
      if (ALIASES[f].includes(k)) return { header: written, field: f, lang: named, rule: "language named", german: GERMAN_KEYS.has(k) };
    }
  }
  const k = key(raw);
  for (const f of Object.keys(ALIASES)) {
    if (!ALIASES[f].includes(k)) continue;
    /* A bare "body" with no language on it is the primary language's, which is the one
       assumption in this file and the one worth naming in the report. */
    return Object.assign(FIELDS[f].lang
      ? { header: written, field: f, lang: null, rule: "alias, no language named" }
      : { header: written, field: f, lang: null, rule: "alias" }, { german: GERMAN_KEYS.has(k) });
  }
  const bare = knownLanguage(flat, held);
  if (bare) return { header: written, field: "body", lang: bare, rule: "bare language code" };
  const alone = namedAlone(raw, held) || (MORE_NAMES[k] && spoken(held).includes(MORE_NAMES[k]) ? MORE_NAMES[k] : null);
  if (alone) return { header: written, field: "body", lang: alone, rule: "bare language name" };
  return { header: written, field: null, lang: null, rule: "nothing claimed it" };
}

/* A GERMAN NAME STAYS UNCLAIMED where an English or Polish heading already holds its field, in its language where it names one,
   and where another German name claims the same field, so that no sheet collides through the German words alone. A language code
   or name of neither English nor Polish holds nothing against it. */
function setAside(cols) {
  const bare = (c) => /^bare language/.test(c.rule);
  const out = cols.filter((c) => c.german && c.field && cols.some((o) => o !== c && o.header !== c.header && o.field === c.field
    && (o.german ? (o.lang || "") === (c.lang || "") : (!c.lang || o.lang === c.lang) && (!bare(o) || KNOWN.includes(o.lang)))));
  out.forEach((c) => Object.assign(c, { field: null, lang: null, rule: "a German name, where another column holds the field" }));
  cols.forEach((c) => { delete c.german; });
  return cols;
}

/* WHERE NO HEADING NAMES THE TEXT, THE CONTENTS DO: the column of longest text is the reply, a short one that hardly ever
   repeats is its title, one that repeats is its category. Null where a heading names the text, where there is one column (a list
   of lines is no table), or where no column holds text long enough.
   `values(header)` answers the column's cells; the answer is an override for mapHeaders. */
const LONG_TEXT = 30, TITLE_TEXT = 120;
function guessColumns(headers, values, held) {
  /* A column under a language's name that holds yes and no, or a word or two repeated, is no text where a long one stands by. */
  const flags = headers.filter((h) => h && /^bare language/.test(mapColumn(h, held).rule)
    && new Set(values(h).map(v => String(v == null ? "" : v).trim().toLowerCase()).filter(Boolean)).size <= 2
    && values(h).every(v => String(v == null ? "" : v).trim().length <= 20));
  const named = setAside(headers.map(h => mapColumn(h, held)));
  const claimed = headers.map((h, i) => (flags.includes(h) ? "flag" : named[i].field));
  const text = claimed.includes("body");
  if (headers.filter(Boolean).length < 2 || (text && claimed.includes("title"))) return null;
  const free = headers.filter((h, i) => h && !claimed[i]).map(h => {
    const full = values(h).map(v => String(v == null ? "" : v).trim()).filter(Boolean);
    return { h, full, len: full.reduce((n, x) => n + x.length, 0) / (full.length || 1),
      alike: 1 - new Set(full).size / (full.length || 1), num: full.every(x => /^[\d.,\s:/-]+$/.test(x)) };
  }).filter(c => c.full.length && !c.num).sort((a, b) => b.len - a.len);
  /* Where a heading names the text and none the title, a column that hardly repeats, filled in most rows and no address, is it. */
  if (text) { /* plant:title-beside-text */
    const rows = values(headers.find(Boolean)).length;
    const title = free.find(c => c.alike < 0.1 && c.len >= 4 && c.len <= TITLE_TEXT && c.full.length * 5 >= rows * 4
      && !c.full.some(x => /^(https?:\/\/|www\.)|^\S+@\S+\.\S+$/i.test(x)));
    return title ? { [title.h]: "title?" } : null;
  }
  if (!free.length || free[0].len <= LONG_TEXT) return null;
  const out = Object.assign({ [free[0].h]: "body" }, ...flags.map(h => ({ [h]: "none" }))), rest = free.slice(1).sort((a, b) => headers.indexOf(a.h) - headers.indexOf(b.h));
  const title = claimed.includes("title") ? null : rest.find(c => c.alike < 0.1 && c.len <= TITLE_TEXT);
  if (title) out[title.h] = "title";
  const shelf = claimed.includes("shelf") ? null : rest.find(c => c !== title && c.alike > 0 && c.len <= TITLE_TEXT);
  if (shelf) out[shelf.h] = "shelf";
  return out;
}

/* Of two columns for one text, the fuller is read, and the longer where both are as full. */
const fuller = (a, b) => {
  const weigh = (values) => values.reduce((w, v) => { const s = String(v == null ? "" : v).trim(); return s ? [w[0] + 1, w[1] + s.length] : w; }, [0, 0]);
  const x = weigh(a), y = weigh(b);
  return y[0] - x[0] || y[1] - x[1];
};

/** The whole header row, with the override table applied first.
 *  An override is `{ "<header>": "<field>" }` or `{ "<header>": "<field>.<lang>" }`, and
 *  `{ "<header>": null }` drops a column deliberately, which is a decision worth recording
 *  rather than a column that happens to match nothing. */
function mapHeaders(headers, override, guess, prose, held, read) {
  const ov = override || {};
  const errorNotes = [];
  for (const h of Object.keys(ov)) {
    if (!headers.includes(h))
      errorNotes.push(noteOf("the column override names a column the file does not have: \"{H}\"", /* plant:wf-override */
        { H: h }));
  }
  const cols = headers.map(h => {
    if (Object.prototype.hasOwnProperty.call(ov, h)) {
      const v = ov[h];
      if (v == null) return { header: h, field: null, lang: null, rule: "override, dropped" };
      const [f, lang] = String(v).split(".");
      if (!FIELDS[f]) {
        errorNotes.push(noteOf("the column override sends \"{H}\" to \"{F}\", which is no field",
          { H: h, F: f }));
        return { header: h, field: null, lang: null, rule: "override, unknown field" };
      }
      if (FIELDS[f].lang && !lang)
        errorNotes.push(noteOf("the column override sends \"{H}\" to {F}, which takes one value per"
          + " language: write {F}.en or {F}.pl", { H: h, F: f }));
      return { header: h, field: f, lang: lang || null, rule: "override" };
    }
    if (guess && guess[h] === "none") return { header: h, field: null, lang: null, rule: "nothing claimed it" };
    if (guess && guess[h] === "title?") return { header: h, field: "title", lang: null, rule: "title guessed by content" };
    if (guess && guess[h]) return { header: h, field: guess[h], lang: null, rule: "guessed by content" };
    return mapColumn(h, held);
  });
  setAside(cols);
  /* Tags beside a category, and a helpdesk's shortcut beside a title, are search words, kept with any keyword column there is. */
  const words = (c) => Object.assign(c, { field: "keys", lang: null, rule: "search words beside another column", also: true });
  const auto = (c) => c.rule !== "override";
  const isTag = (c) => c.field === "shelf" && /^tags?$/.test(key(c.header));
  if (cols.some(c => c.field === "shelf" && !isTag(c))) {
    cols.filter(c => auto(c) && isTag(c)).forEach(words); /* plant:tags-keywords */
  }
  const isShortcut = (c) => c.field === "title" && /^(shortcut|skrot|kurzel)/.test(key(c.header));
  if (cols.some(c => c.field === "title" && !isShortcut(c))) {
    cols.filter(c => auto(c) && isShortcut(c)).forEach(words); /* plant:shortcut-keyword */
  }
  /* A HELPDESK CALLS ITS REPLY THE COMMENT, so where no column is the text a column headed
     Comment is, and a Comment beside a Body stays the note. A bare language code does not count
     as a column that is the text here, for the reason below. */
  const bareCode = c => c.rule === "bare language code" || c.rule === "bare language name";
  /* `prose` is `{header, main}`: the text a document or a paste wrote under no heading of its own. It contests no language
     column, and takes the language most of it reads as. */
  const soft = c => !!prose && c.header === prose.header;
  if (!cols.some(c => c.field === "body" && !bareCode(c))) cols.forEach(c => {
    if (c.field === "note" && c.rule !== "override" && /^(comment|komentarz)/.test(key(c.header)))
      Object.assign(c, { field: "body", rule: "comment, and no other column is the text" });
  });
  /* A BARE CODE NEVER TAKES THE TEXT FROM A COLUMN THAT ALREADY HOLDS IT (verdict on board 776).
     The importer's primary is the first language a body column names, and a text column with no
     language named fills the primary only where no column names it, so "Tytuł, Treść, EN" with EN
     claimed would have made English the primary and dropped Treść without a word. Beside such a
     column a bare code stays unclaimed, as it was before the rule existed, and the importer says
     so; the override table gives it a language when that is what the author meant. */
  if (cols.some(c => c.field === "body" && !c.lang && !bareCode(c) && !soft(c))) cols.forEach(c => {
    if (bareCode(c)) Object.assign(c, { field: null, lang: null,
      rule: "bare language code beside a text column with no language named" });
  });
  /* A BARE TEXT COLUMN BESIDE A LANGUAGE-NAMED ONE TAKES THE MAIN LANGUAGE (board 778).
     The importer takes the primary from the first body column that names a language, and a bare
     body column fills the primary only where no column names one. So beside a language-named
     column (like "body_en"), a bare text column (like "Treść") was dropped without a finding
     because English was made primary and Treść had no language. Beside a language-named body
     column, a text column with no language named takes the language its heading declares (or the
     main language of the sheet), so "Tytuł, Treść, body_en" keeps Treść under pl. */
  if (cols.some(c => c.field === "body" && c.lang) && cols.some(c => c.field === "body" && !c.lang)) {
    /* In a catalog holding a language not told apart, it is what its text surely reads as (`read`), else the catalog's primary,
       where no column is that already. */
    const blind = (held || []).some(l => !KNOWN.includes(l));
    const own = blind && !cols.some(c => c.field === "body" && c.lang === held[0]) ? held[0] : null;
    /* "Kategorie" is German too, so it says Polish only in a catalog of English and Polish alone, or, with no catalog yet, of a
       column whose text surely reads as Polish. */
    const fresh = !(held && held.length), kategorie = cols.some(c => key(c.header) === "kategorie");
    const sheetHasPl = cols.some(c => isPolishHeader(c.header)) || (!fresh && !blind && kategorie);
    cols.forEach(c => {
      if (c.field === "body" && !c.lang) {
        const lang = (soft(c) && prose.main) || (blind && read && read(c.header)) || own
          || ((isPolishHeader(c.header) || sheetHasPl || (fresh && kategorie && read && read(c.header) === "pl")) ? "pl" : "en");
        Object.assign(c, { lang, rule: soft(c) ? "the document's own text" : "alias, main language of the sheet" });
      }
    });
  }
  /* Two columns on one non-language field is an ambiguity the importer must not resolve by
     picking the first: which one is the id decides every card's identity. */
  const collisions = [];
  for (const f of Object.keys(FIELDS)) {
    if (FIELDS[f].lang) continue;
    const on = cols.filter(c => c.field === f && !c.also);
    const distinct = Array.from(new Set(on.map(c => c.header)));
    if (distinct.length > 1) {
      errorNotes.push(noteOf("columns claiming {F}: {N} ({LIST}). Name one in the override table",
        { F: f, N: distinct.length, LIST: distinct.map(h => JSON.stringify(h)).join(", ") }));
      /* One is read, the one a person chose before any other; the rest stand unread, so that the list of columns says so. */
      const kept = on.find(c => c.rule === "override") || on[0], others = on.filter(c => c.header !== kept.header);
      collisions.push({ field: f, lang: null, columns: distinct, first: kept.header });
      others.forEach(c => Object.assign(c, { field: null, lang: null, rule: "same field as another column" })); /* plant:clash-unread */
    }
  }
  for (const f of Object.keys(FIELDS)) {
    if (!FIELDS[f].lang) continue;
    const byLang = {};
    cols.filter(c => c.field === f).forEach(c => {
      const l = c.lang || "?";
      byLang[l] = byLang[l] || [];
      byLang[l].push(c);
    });
    Object.keys(byLang).forEach(l => {
      const on = byLang[l];
      const distinct = Array.from(new Set(on.map(c => c.header)));
      if (distinct.length > 1) {
        const LANGPART = l === "?"
          ? { frame: " {S}", vars: { S: { frame: "with no language named" } } }
          : "." + l;
        errorNotes.push(noteOf("columns claiming {F}{LANGPART}: {N}. Name one in the override table",
          { F: f, LANGPART, N: distinct.length }));
        collisions.push({ field: f, lang: l === "?" ? null : l, columns: distinct, first: distinct[0] });
      }
    });
  }
  return { columns: cols, errors: errorNotes.map(n => n.message), errorNotes, collisions };
}

export { FIELDS, ALIASES, mapColumn, mapHeaders, key, languageNamed, languageOf, knownLanguage, guessColumns, fuller };
