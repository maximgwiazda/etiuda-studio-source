/* THE SIGNING KEY STAYS OUT OF SIGHT: Studio makes its signing key by itself, unseen, without showing or naming it.
 *
 *     node tests/key-places.mjs
 *
 * Source and page checks on ui/app.js, ui/lang.js, shell/main.js, shell/preload.js, src/publish.mjs and src/relay.mjs:
 * no Settings key row, no Make a signing key, no key print in Publish, Maintenance or the edition audit view, no
 * studio:key-make IPC, and no backup-restore wording; the missing-key line on Team and Publish is the table's sign-in
 * line, with no key named.
 * Checks kp1 to kp6, EXPECTED below.
 */
import "./licensed-env.mjs";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadPage, publishWindow } from "./page-stand-in.mjs";
import { uiCode, UI_TABLE } from "./ui-code.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
/* The string table's pairs (ui/lang.js, its PL block): a settled sentence is found by its key, whole or by its opening words,
   and its Polish read beside it, so a change of wording needs no second copy here. */
const TABLE = (() => {
  const t = fs.readFileSync(path.join(ROOT, "ui", "lang.js"), "utf8"), a = t.indexOf("const PL = {"), b = t.indexOf("const PL_FEW = {");
  return new Map([...t.slice(a, b).matchAll(/^ {4}("(?:[^"\\\n]|\\.)*"):\s*\n?\s*("(?:[^"\\]|\\.)*")/gm)].map((m) => [JSON.parse(m[1]), JSON.parse(m[2])]));
})();
const tableSaid = (start, vars) => {
  const k = TABLE.has(start) ? [start] : [...TABLE.keys()].filter((x) => x.startsWith(start));
  if (k.length !== 1) throw new Error("tests/key-places.mjs: " + k.length + " keys of the table open with " + JSON.stringify(start));
  const fill = (t) => Object.keys(vars || {}).reduce((a, n) => a.split("{" + n + "}").join(vars[n]), t);
  return { en: fill(k[0]), pl: fill(TABLE.get(k[0])) };
};
const appSrc = uiCode(ROOT, { except: [UI_TABLE] });
const langSrc = fs.readFileSync(path.join(ROOT, "ui", "lang.js"), "utf8");
const mainSrc = fs.readFileSync(path.join(ROOT, "shell", "main.js"), "utf8");
const preloadSrc = fs.readFileSync(path.join(ROOT, "shell", "preload.js"), "utf8");
const pubSrc = fs.readFileSync(path.join(ROOT, "src", "publish.mjs"), "utf8");
const relaySrc = fs.readFileSync(path.join(ROOT, "src", "relay.mjs"), "utf8");
const EXPECTED = 6;
let asserted = 0, failed = 0;
function check(cond, line) {
  asserted++;
  if (cond) process.stdout.write("  ok   " + line + "\n");
  else { failed++; process.stderr.write("  FAIL " + line + "\n"); }
}

const codeOnly = (s) => s.replace(/\/\*[\s\S]*?\*\//g, "").split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n");
const appCode = codeOnly(appSrc);

check(!/signingRowHtml|keyMakeActs|keySettingsBtn|data-act="key-make"|data-act="key-show"|data-act="key-settings"/.test(appCode)
  && !/"Teams and keys"/.test(appCode) && !/"Make a signing key"/.test(appCode) && !/"Signing key settings"/.test(appCode),
  "kp1 Settings key row, Make a signing key, Signing key settings, Show the file and Teams and keys are gone from ui/app.js");

check(!/studio:key-make/.test(codeOnly(mainSrc)) && !/keyMake\s*:/.test(preloadSrc) && !/"key-make"/.test(appCode),
  "kp2 studio:key-make IPC, preload keyMake and NEWER_HELD key-make are gone");

const auditFn = appSrc.slice(appSrc.indexOf("function paintAudit("), appSrc.indexOf("function variablesPageHtml("));
const mtReportFn = appSrc.slice(appSrc.indexOf("function maintenanceReportText("), appSrc.indexOf("function maintenancePageHtml("));
const mtPageFn = appSrc.slice(appSrc.indexOf("function maintenancePageHtml("), appSrc.indexOf("/* ---- the signing key"));
check(!/keyHtml|signature\.keyId/.test(codeOnly(auditFn))
  && !/"key print"/.test(codeOnly(mtReportFn)) && !/"key print"/.test(codeOnly(mtPageFn)),
  "kp3 key prints are gone from the edition audit view and Maintenance's readings and report");

const h = loadPage({ api: {}, uiLang: "en" }), P = h.page;
Object.assign(P.S, { screen: "project", section: "cards", lang: "en",
  open: { dir: "C:\\p", name: "Cat", project: { rev: 1, edition: "2026-12-01" }, draft: { cards: [], tags: [], langs: [{ code: "en" }] } } });
const plan = {
  dir: "C:\\p", name: "Cat", langs: ["en"], fileName: "cat.ec", fileFixed: true,
  rev: 1, next: 2, edition: "2026-12-02", editions: 1, folder: "C:\\relay\\ab",
  lint: { errors: 0, warnings: 0, rows: [] }, awaiting: [],
  signing: { keyId: "studio-9a3a782d7f8ff25b", print: "9a3a782d7f8ff25b", opens: true },
};
const desks = { team: { id: "t-1", sealed: true, leadPrint: "9a3a782d7f8ff25b", roster: [] } };
const pubSigned = publishWindow(P, plan, desks).html;
plan.signing = { keyId: "", print: "", opens: false, restore: "9a3a782d7f8ff25b" };
const pubMissing = publishWindow(P, plan, desks).html;
plan.signedBefore = true;
const refused = publishWindow(P, plan, desks), pubRefused = refused.html;
check(!/unsigned|cannot sign/i.test(pubSigned) && !/9a3a 782d/.test(pubSigned)
  && pubMissing.indexOf(tableSaid("Sign in again to restore signing").en.replace(/&/g, "&amp;").replace(/'/g, "&#39;")) >= 0 && !/9a3a 782d|key-settings/.test(pubMissing)
  && refused.sec("checks").indexOf("This computer cannot sign the revision") > 0 && refused.says.checks.warn && !/Restore the key from the Menu|9a3a 782d/.test(pubRefused),
  "kp4 Publish says nothing of the key when signed, shows the table's sign-in line when missing, and stops plainly when unsigned after signed");

const teamBanner = P.teamBannersHtml ? "" : appSrc.slice(appSrc.indexOf("function teamBannersHtml("), appSrc.indexOf("function paintTeams("));
check(!/The team trusts the signing key \{KEY\}/.test(appCode) && !/Restore the key from the Menu/.test(pubSrc + appCode)
  && !/restore that key's backup copy|old key's backup copy is restored/.test(codeOnly(relaySrc))
  && !/signing key's backup copy/.test(codeOnly(appSrc)) && !/the key a published catalog is signed with/.test(codeOnly(appSrc)),
  "kp5 missing-key, relay, review refusal and Help tour restore-backup wording is gone");

const pl = loadPage({ api: {}, uiLang: "pl" });
check(!/"Signing key settings":/.test(langSrc) && !/"Teams and keys":/.test(langSrc) && !/"Make a signing key":/.test(langSrc)
  && !!tableSaid("Sign in again to restore signing").pl && !!pl,
  "kp6 dead key strings are gone from ui/lang.js and the missing-key line has its Polish pair");

process.stdout.write("key-places: " + asserted + " asserted, " + failed + " failed\n");
if (failed || asserted !== EXPECTED) { process.stderr.write("EXPECTED " + EXPECTED + "\n"); process.exit(1); }
