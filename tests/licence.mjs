/* THE INSTALLER'S LICENCE PAGE IS THE RULED TEXT, IN THE LANGUAGE THE INSTALLER IS SPEAKING.
 *
 *     node tests/licence.mjs
 *
 * By ruling: one End-User Licence for both installers, three devices per named person, a licence
 * for every person, one fourteen-day trial a person for both programs, fourteen days of use past
 * the paid time (none after a refund), and the seller's legal name. It is the page Studio's installer shows.
 *
 * WHAT COULD BE WRONG, AND IT IS ONE LEG EACH.
 *
 *  1  The file is prose and prose is not verified by a gate - it is read by eye. What a gate CAN
 *     hold is that every term the ruling names is there, in both languages.
 *  2  electron-builder picks the file BY THE INSTALLER'S OWN LANGUAGE, and it does that only
 *     when nothing pins a single file: `nsis.license` set, or a plain `license.txt` sitting in
 *     buildResources, either of which makes both language files dead weight nobody would notice.
 *     The leg asks app-builder-lib's OWN resolver rather than this file's reading of it.
 *  3  Each file already carries a UTF-8 BOM. electron-builder's multi-language path converts a
 *     licence file to UTF-8 with BOM BY WRITING THE BOM INTO IT, in buildResources, which is a
 *     tracked file in this repository: a build would leave the working tree dirty and the next
 *     commit would carry a byte nobody typed. Written with the BOM, the converter sees it and
 *     skips. This is the whole reason the files are not plain UTF-8.
 */
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const PACKAGING = path.join(ROOT, "packaging");
const require = createRequire(import.meta.url);

let asserted = 0, failed = 0;
function check(cond, line) {
  asserted++;
  if (cond) process.stdout.write("  ok   " + line + "\n");
  else { failed++; process.stderr.write("  FAIL " + line + "\n"); }
}

async function main() {
  /* ---- 1. THE TEXT ------------------------------------------------------------------------ */

  const en = fs.readFileSync(path.join(PACKAGING, "license_en.txt"), "utf8");
  const pl = fs.readFileSync(path.join(PACKAGING, "license_pl.txt"), "utf8");
  /* THE PHRASES BELOW ARE ASKED OF THE TEXT WITH ITS WRAPPING TAKEN OUT. The files are wrapped
     at 76 columns for the NSIS page, so any phrase worth asking about is split by a newline
     somewhere and a regex over the raw bytes measures the wrapper rather than the wording. */
  const flat = (t) => t.replace(/\s+/g, " ");
  const enF = flat(en), plF = flat(pl);

  /* THE RULED TERMS, each asked for in both languages. */
  const RULED = [
    ["three computers a program at a time", /on up to three computers at a time with Etiuda Desk and three with Etiuda Studio/, /na najwyżej trzech komputerach z Etiudą Desk i trzech z Etiudą Studio/],
    ["a licence for every person, the trial alone free", /Everyone who uses Etiuda needs a licence, for work and for their own affairs alike\. Only the trial is free\./,
      /Licencji potrzebuje każda osoba, która korzysta z Etiudy, w pracy i do własnych spraw\. Bezpłatny jest tylko okres próbny\./],
    ["one fourteen-day trial a person, for both programs", /Each person may use Etiuda in full for fourteen days, once, .*One trial covers both programs\./,
      /Każda osoba może raz korzystać z pełnej Etiudy przez czternaście dni .*Jeden okres próbny obejmuje oba programy\./],
    ["fourteen days past the paid time, then a stop", /Both programs work for another fourteen days after the paid time, .*and then stop\. The right to use Etiuda ends with those fourteen days\./,
      /Oba programy działają jeszcze przez czternaście dni po jego końcu, .*a potem się zatrzymują\. Prawo do używania Etiudy kończy się wraz z tymi czternastoma dniami\./],
    ["no such days after a refund", /After a refund there are no such fourteen days: Etiuda Studio stops at the next check of the licence, and Etiuda Desk within thirty days\./,
      /Po zwrocie pieniędzy tych czternastu dni nie ma: Etiuda Studio zatrzymuje się przy najbliższym sprawdzeniu licencji, a Etiuda Desk w ciągu trzydziestu dni\./],
    ["what goes after the stop", /Only open conversations and text not yet saved go: Etiuda Desk deletes them thirty days after it stops\./,
      /Wyjątkiem są otwarte rozmowy i niezapisany jeszcze tekst: Etiuda Desk usuwa je trzydzieści dni po zatrzymaniu\./],
    ["the licence ends with the right to use", /The licence ends when the right to use Etiuda ends, as set out under Paid time and updates, or whenever you remove the software\./,
      /Licencja kończy się wraz z prawem do używania Etiudy, opisanym w części Opłacony czas i aktualizacje, albo wtedy, kiedy usuwasz oprogramowanie\./],
    ["the business as seller, its NIP and country, no address", /Stardust Maxim Gwiazda, NIP 5242711262, Poland\. This licence covers Etiuda: its two programs, Etiuda Desk and Etiuda Studio\./,
      /Stardust Maxim Gwiazda, NIP 5242711262, Polska\. Licencja obejmuje Etiudę: jej dwa programy, Etiudę Desk i Etiudę Studio\./],
  ];
  const missing = RULED.filter(([, a, b]) => !a.test(enF) || !b.test(plF)).map(([n]) => n);
  check(missing.length === 0,
    "1b and every term the ruling names is in both languages: " + RULED.map(([n]) => n).join(", ")
    + (missing.length ? " - missing " + missing.join(", ") : ""));

  /* ---- 2. THE INSTALLER'S OWN RESOLVER ----------------------------------------------------- */

  /* ASKED OF app-builder-lib ITSELF. The naming rule that makes these files a per-language
     licence lives in its own source - name.startsWith("license_") and a known extension, then a
     language id off the suffix - and a gate that restated the rule here would pass the day the
     library changed it. The stub is the two members that function reads. */
  const { getLicenseFiles } = require("app-builder-lib/out/util/license.js");
  const { lcid } = require("app-builder-lib/out/util/langs.js");
  const stub = {
    buildResourcesDir: PACKAGING,
    resourceList: Promise.resolve(fs.readdirSync(PACKAGING)),
  };
  const assets = await getLicenseFiles(stub);
  const byLang = {};
  assets.forEach(a => { byLang[a.lang] = a; });
  check(assets.length === 2 && byLang.en && byLang.pl,
    "2a electron-builder's own resolver finds one licence per language in packaging/: "
    + assets.map(a => a.lang + " -> " + path.basename(a.file)).join(", "));
  check(lcid[byLang.en && byLang.en.langWithRegion] === 1033
        && lcid[byLang.pl && byLang.pl.langWithRegion] === 1045,
    "2b and each carries the language id NSIS switches on, so the page follows the installer's"
    + " own choice: en_US " + lcid[byLang.en && byLang.en.langWithRegion] + ", pl_PL "
    + lcid[byLang.pl && byLang.pl.langWithRegion]);

  /* NOTHING PINS ONE FILE. Either of these two would send every language the same page, and
     app-builder-lib takes them in this order before it ever looks for license_<lang>.txt. */
  const cfg = require(path.join(ROOT, "electron-builder.js"));
  check(cfg.nsis && cfg.nsis.license === undefined
        && !fs.existsSync(path.join(PACKAGING, "eula.txt")),
    "2c and nothing pins a single file over them - no nsis.license in electron-builder.js and"
    + " no license.txt or eula.txt in packaging/");

  process.stdout.write("licence  " + asserted + " assertion(s), " + failed + " failure(s)\n");
  process.exit(failed ? 1 : 0);
}

main().catch(e => { process.stderr.write(String((e && e.stack) || e) + "\n"); process.exit(1); });
