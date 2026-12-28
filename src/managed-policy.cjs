"use strict";
/* WHAT AN ORGANISATION SET FOR A MANAGED INSTALLATION (decision 49, held for a ruling). Six machine policy values of the key
 * HKLM\SOFTWARE\Policies\Etiuda, the key's own (never a subkey's), names compared without case, read in reg query's form of
 * text (queryForm, from the file src/ai-policy.cjs has the reg tool write) and never written. The desk reads the same six from
 * the same file by the same rules, so one machine gives both apps one answer.
 *
 * THE CRITERION (by ruling): a large company's IT decides, in tools it already uses and without touching each computer,
 * who may use Etiuda, in which role and with which account, and an ordinary user on a managed computer is shown nothing to buy,
 * try, switch or administer; a small company and a person on their own notice nothing. With none of the six set, `any` is false
 * and every surface and request is today's, byte for byte.
 *
 * Pure: no file, process or network is touched here. */

const NAMES = { managed: "managed", sharedcomputer: "shared", allowpersonalaccounts: "personal", signinprovider: "provider",
  signintenant: "tenant", supportcontact: "contact" };
const STRING_TYPES = ["REG_SZ", "REG_EXPAND_SZ"];
const GUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
/* A Google Workspace domain: labels of letters, digits and inner hyphens, at least two, 4 to 253 characters in all. */
const DOMAIN = /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+$/i;
const CONTACT_MAX = 200;
const CONTROL = /[\u0000-\u001f\u007f-\u009f]/;
/* The personal Microsoft account tenant (Microsoft's ID token claims reference): a token from it is a personal account. */
const MSA_TENANT = "9188040d-6c67-4c5b-b112-36a304b66dad";

/** The answer with nothing set: what every surface reads as today's. */
const NONE = Object.freeze({ any: false, managed: false, shared: false, personal: true, provider: "", tenant: "", closed: false, contact: "" });

/* A switch's value: off where empty, 0 or reg's 0x0..., on otherwise, whatever its type. */
const offValue = (v) => v === "" || v === "0" || /^0x0+$/i.test(v);

/** The kind of a tenant value: "microsoft" for a GUID, "google" for a domain, "" for anything else. */
function tenantKind(v) {
  if (GUID.test(v)) return "microsoft";
  return v.length >= 4 && v.length <= 253 && DOMAIN.test(v) ? "google" : "";
}

const EXPORT_LINE = "Windows Registry Editor Version 5.00\r\n";
const OWN_HEAD = "HKEY_LOCAL_MACHINE\\SOFTWARE\\Policies\\Etiuda";
const WIDE = { "hex(2)": "REG_EXPAND_SZ", "hex(7)": "REG_MULTI_SZ" };

/** reg query's form of the key's own values out of the file reg export writes (UTF-16LE with its mark), subkeys left out; null
 *  where the bytes are not that file whole. A line break inside a name or value becomes a control character, which every reader
 *  of the text refuses, so it cannot start a line of its own. */
function queryForm(bytes) {
  if (!Buffer.isBuffer(bytes) || bytes.length < 2 || bytes.length % 2 || bytes[0] !== 0xff || bytes[1] !== 0xfe) return null;
  const t = bytes.toString("utf16le", 2);
  if (!t.startsWith(EXPORT_LINE)) return null;
  const HEAD = /\[([^\r\n]*)\]\r\n/y;
  const VALUE = /(?:@|"((?:[^"\\]|\\[\\"])*)")=(?:"((?:[^"\\]|\\[\\"])*)"|dword:([0-9a-f]{8})|(hex(?:\([0-9a-f]{1,8}\))?):((?:[0-9a-f]{2}(?:,[0-9a-f]{2})*,?)?(?:\\\r\n {2}[0-9a-f]{2}(?:,[0-9a-f]{2})*,?)*))\r\n/y;
  const plain = (s) => s.replace(/\\([\\"])/g, "$1");
  const oneLine = (s) => s.replace(/[\u0000\r\n]/g, "\u0001");
  const wide = (hex) => { const b = Buffer.from(hex.replace(/[^0-9a-f]/g, ""), "hex"); return b.length % 2 ? "" : b.toString("utf16le").replace(/\u0000+$/, ""); };
  const lines = [];
  let at = EXPORT_LINE.length, section = "";
  while (at < t.length) {
    if (t.startsWith("\r\n", at)) { at += 2; continue; }
    HEAD.lastIndex = at;
    let m = HEAD.exec(t);
    if (m) {
      const head = m[1].toLowerCase(), own = OWN_HEAD.toLowerCase();
      if (!section && head === own) section = "own";
      else if (section && head.startsWith(own + "\\")) section = "sub";
      else return null;
      at = HEAD.lastIndex;
      continue;
    }
    VALUE.lastIndex = at;
    m = section ? VALUE.exec(t) : null;
    if (!m) return null;
    if (section === "own" && m[1] !== undefined) {
      const type = m[2] !== undefined ? "REG_SZ" : m[3] ? "REG_DWORD" : WIDE[m[4]] || "REG_BINARY";
      const value = m[2] !== undefined ? plain(m[2]) : m[3] ? "0x" + parseInt(m[3], 16).toString(16) : WIDE[m[4]] ? wide(m[5]) : "";
      lines.push("    " + oneLine(plain(m[1])) + "    " + type + "    " + oneLine(value) + "\r\n");
    }
    at = VALUE.lastIndex;
  }
  return section ? "\r\n" + OWN_HEAD + "\r\n" + lines.join("") + "\r\n" : null;
}

/** {any, managed, shared, personal, provider, tenant, closed, contact} from reg query's text of the key; NONE where it holds none
 *  of the six. `closed` is a pin that cannot be honoured (a bad provider or tenant, or the two disagreeing): then no provider at all
 *  is offered, which is failing closed. */
function managedPolicyFrom(text) {
  const raw = {};
  let own = false;
  for (const line of String(text || "").split(/\r?\n/)) {
    /* reg query heads the key's own values with the key's name and a subkey's with the subkey's: only the key's own are read. */
    if (/^HKEY_/i.test(line)) { own = /^HKEY_LOCAL_MACHINE\\SOFTWARE\\Policies\\Etiuda$/i.test(line.trim()); continue; }
    const m = own ? /^ {4}(\S(?:.*?\S)?) {4}(REG_[A-Z_]+)(?: {4}(.*))?$/.exec(line) : null; /* plant:mp-own */
    if (!m) continue;
    const field = NAMES[m[1].toLowerCase()];
    if (field) raw[field] = { type: m[2], value: String(m[3] || "").trim() };
  }
  const has = (k) => Object.prototype.hasOwnProperty.call(raw, k);
  const str = (k) => has(k) && STRING_TYPES.indexOf(raw[k].type) >= 0;
  const managed = has("managed") && !offValue(raw.managed.value); /* plant:mp-managed */
  const shared = has("shared") && !offValue(raw.shared.value);
  /* AllowPersonalAccounts has three states: unset (absent or empty) follows Managed, 0 is false, anything else true. */
  const personalSet = has("personal") && raw.personal.value !== "";
  const personal = personalSet ? !offValue(raw.personal.value) : !managed; /* plant:mp-personal */
  let provider = "", providerBad = false;
  if (has("provider")) {
    const v = raw.provider.value.toLowerCase();
    if (str("provider") && (v === "microsoft" || v === "google")) provider = v; else providerBad = true; /* plant:mp-provider */
  }
  let tenant = "", tenantBad = false, kind = "";
  if (has("tenant")) {
    const v = raw.tenant.value;
    kind = str("tenant") ? tenantKind(v) : "";
    if (kind) tenant = v.toLowerCase(); else tenantBad = true; /* plant:mp-tenant */
  }
  /* SupportContact: shown as written, never a link; any other form is ignored, as if unset, and then counts for nothing. */
  let contact = "";
  if (str("contact")) {
    const v = raw.contact.value, n = Array.from(v).length;
    if (n >= 1 && n <= CONTACT_MAX && !CONTROL.test(v)) contact = v; /* plant:mp-contact */
  }
  const closed = providerBad || tenantBad || (!!provider && !!tenant && kind !== provider); /* plant:mp-closed */
  const any = has("managed") || has("shared") || has("personal") || has("provider") || has("tenant") || contact !== "";
  if (!any) return NONE;
  return Object.freeze({ any: true, managed, shared, personal, provider: provider || kind, tenant, closed, contact });
}

/** Whether the key's own switch `name` (in lower case) is on: off where absent, empty or 0. */
function switchOn(text, name) {
  let own = false, on = false;
  for (const line of String(text || "").split(/\r?\n/)) {
    if (/^HKEY_/i.test(line)) { own = /^HKEY_LOCAL_MACHINE\\SOFTWARE\\Policies\\Etiuda$/i.test(line.trim()); continue; }
    const m = own ? /^ {4}(\S(?:.*?\S)?) {4}(REG_[A-Z_]+)(?: {4}(.*))?$/.exec(line) : null;
    if (m && m[1].toLowerCase() === name) on = !offValue(String(m[3] || "").trim()); /* plant:mp-switch */
  }
  return on;
}

module.exports = { managedPolicyFrom, queryForm, switchOn, tenantKind, NONE, MSA_TENANT };
