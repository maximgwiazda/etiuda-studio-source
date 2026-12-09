/* Overview catalog faces clear when the interface language switches.
 *
 *     node tests/ov-face-lang.mjs
 */
import assert from "node:assert/strict";
import { loadPage } from "./page-stand-in.mjs";

let asserted = 0, failed = 0;
function check(cond, msg) {
  asserted++;
  if (cond) process.stdout.write("  ok   " + msg + "\n");
  else { failed++; process.stdout.write("  FAIL " + msg + "\n"); }
}

async function main() {
  const { page } = loadPage({
    api: { uiLang: async () => ({ ok: true }) },
  });
  const { S, ACTS } = page;
  S.uiLang = "en";
  S.tabs = [
    { dir: "C:/work/cat-a", name: "Cat A", place: { face: { tag: "DIV", __en: true } } },
    { dir: "C:/work/cat-b", name: "Cat B", place: null },
  ];

  const plBtn = { getAttribute: (k) => (k === "data-v" ? "pl" : null) };
  await ACTS["set-lang"](plBtn);

  check(S.uiLang === "pl", "1a set-lang switches S.uiLang to pl");
  check(S.tabs[0].place.face == null, "1b set-lang clears stored t.place.face from the previous language");
  check(S.tabs[1].place === null, "1c set-lang leaves a tab with no place untouched");

  process.stdout.write("ov-face-lang  " + asserted + " assertion(s), " + failed + " failure(s)\n");
  process.exit(failed ? 1 : 0);
}

main().catch((e) => {
  process.stdout.write("  FAIL ov-face-lang threw: " + (e && e.stack ? e.stack : String(e)) + "\n");
  process.exit(2);
});
