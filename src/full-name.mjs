/* WHAT COUNTS AS A PERSON'S NAME, in one place for the thread, the shell and the notifications. */

const NAME_MAX = 120;

/** `v` as a person's name: one line, at most 120 characters; "" where it is none, and for an email address, which never stands in for a
 *  name a colleague is shown. */
export function personName(v) {
  if (typeof v !== "string") return "";
  const s = v.replace(/[\u0000-\u001f\u007f]+/g, " ").replace(/\s+/g, " ").trim().slice(0, NAME_MAX).trim();
  return /\S@\S/.test(s) ? "" : s;
}
