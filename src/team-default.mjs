/* A TEAM'S DEFAULT NAME, AND WHETHER A STORED NAME IS ONE. Pure and with no imports, so the page, the shell and the licence client
 * may each use it. `person` is the leader's full name as the account gives it. */
const plain = (v) => String(v == null ? "" : v).normalize("NFC").replace(/\s+/g, " ").trim();

/* The first name the older defaults were made from: the first word, or after "Family, Given" the first word after the comma. */
function firstOf(person) {
  const comma = person.indexOf(",");
  return (comma > 0 ? person.slice(comma + 1).trim() : person).split(" ")[0] || "";
}

/* A full name in the order a default is drawn with, "Family, Given" turned round. */
function fullOf(person) {
  const comma = person.indexOf(",");
  return comma > 0 ? plain(person.slice(comma + 1) + " " + person.slice(0, comma)) : person;
}

/** Whether `name` is a default for a team `person` leads, in either language, in today's form or the older one made from the first name
 *  alone; such a name counts as none given. `genitive` is the pinned engine's (src/engine.mjs polishRules().plGenitive): without it an
 *  older Polish default is known only where the first name stands undeclined. False with no person, and for an empty name. */
export function isDefaultTeamName(name, person, genitive) {
  const said = plain(name), given = plain(person), who = fullOf(given), first = firstOf(given);
  if (!said || !first) return false;
  const declined = typeof genitive === "function" ? plain(genitive(first)) : first;
  return [who + "'s team", "Zespół: " + who, first + "'s team", "Zespół " + declined, "Zespół " + first].includes(said);
}
