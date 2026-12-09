/* A NAME AS A DESK SHOWS IT.
 *
 *     import { shownName } from "./src/invite.mjs";
 */
import * as Engine from "./engine.mjs";

const NAME_MAX = 120;

/* A name as a desk shows it: the characters the desk's reader refuses in a name (its own
   INVITE_HIDDEN_RE, and the control characters) taken out, runs of space made one, at most 120. */
function shownName(name) {
  const hidden = new RegExp(Engine.inviteRules().INVITE_HIDDEN_RE.source, "g");
  const plain = Array.from(String(name == null ? "" : name).replace(hidden, ""))
    .map(c => (c.charCodeAt(0) < 32 || c.charCodeAt(0) === 127 ? " " : c)).join("");
  return plain.replace(/\s+/g, " ").trim().slice(0, NAME_MAX).trim();
}

export { shownName };
