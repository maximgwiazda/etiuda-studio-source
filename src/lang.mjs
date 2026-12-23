/* WHICH LANGUAGE A COLUMN IS ACTUALLY IN, and the case the header cannot answer.
 *
 * The header is evidence, not proof. A pile exported by somebody who filled the Polish column
 * with English, or who swapped the two, carries headers that say one thing and text that says
 * another; the engine then declares two languages and a Polish desk reads English all day. The
 * header is checked BY the text rather than trusted, and where the two disagree the importer
 * flags it and keeps the header's verdict, because overruling an author's own column heading on
 * a heuristic is how an importer loses content.
 *
 * THE HEURISTIC, stated so a second tool could be written from it:
 *   - a Polish letter outside the Latin-1 alphabet (a-ogonek, c-acute, e-ogonek, l-stroke,
 *     n-acute, o-acute, s-acute, z-acute, z-dot) is worth 3 points to PL;
 *   - each occurrence of a word from the PL list below is worth 1 point to PL, and each from
 *     the EN list 1 point to EN, matched as whole words, case folded;
 *   - the verdict is the side with the higher score, and UNDETERMINED when the winner scores
 *     under FLOOR or leads by less than MARGIN times the loser, or has nothing of its own: no
 *     Polish letter, no listed word outside SHARED and, for PL, no "nie" beside "sie".
 *
 * UNDETERMINED IS A VERDICT AND NOT A FAILURE. The generator's piles are an invented syllabary
 * with no function word and no diacritic in either language, so every column of every fixture
 * is undetermined - which is correct, and is why the header's verdict stands where the text is
 * silent. A heuristic that returned a confident answer on those piles would be reading noise.
 */

/* Whole words, because "i" inside "with" is not the Polish "i" and a substring match would
   score Polish on every English sentence in the pile. */
const PL_WORDS = ["i", "w", "z", "ze", "na", "do", "nie", "sie", "się", "jest", "to", "że",
                  "ze", "dla", "od", "po", "przy", "tym", "tego", "jak", "ale", "lub", "oraz",
                  "przez", "bez", "juz", "już", "tylko", "moze", "może", "prosze", "proszę",
                  "dziekuje", "dziękuję", "panstwa", "państwa", "prosimy", "zostal", "został"];
const EN_WORDS = ["the", "and", "of", "to", "in", "is", "for", "with", "you", "your", "we",
                  "our", "on", "at", "that", "this", "it", "be", "are", "will", "can", "please",
                  "thank", "thanks", "from", "have", "has", "not", "but", "or", "as", "if"];

/* Words German writes too: each adds its point, and none of them proves a language. */
const SHARED = ["sie", "in", "will", "nie"];
/* "nie" with "sie" in one passage is Polish's own, unless the passage has a letter Polish never writes. */
const pairedPl = (s, w) => w.includes("nie") && w.includes("sie") && !/[äöüß]/i.test(s);
/* The languages told apart here. A text in any other is nothing this can name. */
const KNOWN = ["en", "pl"];

const PL_LETTERS = /[ąćęłńóśźżĄĆĘŁŃÓŚŹŻ]/g;

const FLOOR = 4;      // under this many points nothing has been shown
const MARGIN = 1.5;   // and a lead thinner than this is not a lead

function words(text) {
  return String(text || "").toLowerCase().split(/[^\p{L}]+/u).filter(Boolean);
}

/** One passage's score. Exported so a test can drive the curve rather than one point on it. */
function score(text) {
  const s = String(text || "");
  const diacritics = (s.match(PL_LETTERS) || []).length;
  const w = words(s);
  let pl = diacritics * 3, en = 0, plOwn = diacritics > 0 || pairedPl(s, w), enOwn = false;
  for (const x of w) {
    if (PL_WORDS.includes(x)) { pl++; plOwn = plOwn || !SHARED.includes(x); }
    if (EN_WORDS.includes(x)) { en++; enOwn = enOwn || !SHARED.includes(x); }
  }
  return { pl, en, diacritics, words: w.length, plOwn, enOwn };
}

/** The verdict over a column of passages: "pl", "en" or null for undetermined. */
function detect(passages) {
  const total = { pl: 0, en: 0, diacritics: 0, words: 0 };
  let plOwn = false, enOwn = false;
  for (const p of passages || []) {
    const s = score(p);
    total.pl += s.pl; total.en += s.en;
    total.diacritics += s.diacritics; total.words += s.words;
    plOwn = plOwn || s.plOwn; enOwn = enOwn || s.enOwn;
  }
  const hi = Math.max(total.pl, total.en), lo = Math.min(total.pl, total.en);
  let verdict = null;
  if (hi >= FLOOR && (lo === 0 || hi >= lo * MARGIN)) verdict = total.pl > total.en ? "pl" : "en";
  if (verdict && !(verdict === "pl" ? plOwn : enOwn)) verdict = null;
  return { verdict, ...total,
           why: verdict
             ? verdict + " by " + total.pl + " Polish point(s) against " + total.en
               + " English, over " + total.words + " word(s)"
             : "undetermined: " + total.pl + " Polish point(s) against " + total.en
               + " English over " + total.words + " word(s), under the floor of " + FLOOR
               + " or inside the margin of " + MARGIN };
}

/** The verdict over one reply, only where it is plain. Names with Polish letters are not Polish text, and those letters weigh
 *  enough to outvote a line of English, so for Polish the lower-case words must lean that way too. A reply too short for that,
 *  with no English word, is Polish by one such letter in a word that is lower-case or opens a sentence. */
function plainly(text) {
  const s = String(text || ""), verdict = detect([s]).verdict;
  if (verdict === "en") return verdict;
  const lower = score((s.match(/(?<!\p{L})\p{Ll}\p{L}*/gu) || []).join(" "));
  if (verdict === "pl" && lower.pl > lower.en && lower.plOwn) return verdict;
  if (words(s).some((w) => EN_WORDS.includes(w) && !PL_WORDS.includes(w))) return null;
  const ordinary = s.match(/(?<!\p{L})\p{Ll}\p{L}*|(?<=(?:^|[.!?\n])[^\p{L}\p{N}]*)\p{Lu}\p{L}*/gu) || [];
  return ordinary.some((w) => /[ąćęłńóśźż]/i.test(w)) ? "pl" : null;
}

export { detect, plainly, score, PL_WORDS, EN_WORDS, KNOWN, FLOOR, MARGIN };
