/* EVERY DATE A PERSON READS IS SAID ONE WAY: "21 Dec", "21 gru", ui/lang.js STUDIO_T.D.
 *
 *     node tests/date-style.mjs
 *
 *   ds1  this year: day and short month, no year, in English and in Polish
 *   ds2  another year adds the year
 *   ds3  today and yesterday are dates, never a word
 *   ds4  a time stays after the date, "21 Dec, 14:32"; a day has no time to give
 *   ds5  a day "2026-12-21" and a month and day "12-21" are read as written, whatever the zone
 *   ds6  what is no date is empty
 *   ds7  no page script says a relative word of a date, and none formats a date by hand
 *
 * No window. Exit 0 when every check holds, 1 when any fails.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const win = {};
new Function("window", "document", fs.readFileSync(path.join(ROOT, "ui", "lang.js"), "utf8"))(win, undefined);
const D = win.STUDIO_T && win.STUDIO_T.D;
const NB = String.fromCharCode(160);
const now = new Date(2026, 11, 21, 15, 0).getTime();
const at = (y, m, d, h, mi) => new Date(y, m - 1, d, h || 0, mi || 0).getTime();

let asserted = 0, failed = 0;
const check = (cond, line) => { asserted++; if (cond) console.log("  ok   " + line); else { failed++; console.error("  FAIL " + line); } };
const same = (got, want, line) => check(got === want, line + (got === want ? "" : "  got " + JSON.stringify(got) + " want " + JSON.stringify(want)));

check(typeof D === "function", "ds0  STUDIO_T.D is the formatter");
if (typeof D === "function") {
  same(D(at(2026, 12, 21), { now, pl: false }), "21" + NB + "Dec", "ds1  English, this year");
  same(D(at(2026, 12, 21), { now, pl: true }), "21" + NB + "gru", "ds1  Polish, this year");
  same(D(at(2026, 9, 3), { now, pl: true }), "3" + NB + "wrz", "ds1  Polish September");
  same(D(at(2026, 10, 3), { now, pl: true }), "3" + NB + "paź", "ds1  Polish October");
  same(D(at(2025, 12, 21), { now, pl: false }), "21" + NB + "Dec" + NB + "2025", "ds2  English, another year");
  same(D(at(2027, 1, 5), { now, pl: true }), "5" + NB + "sty" + NB + "2027", "ds2  Polish, another year");
  same(D(at(2026, 12, 21, 9, 5), { now, pl: false }), "21" + NB + "Dec", "ds3  today is a date");
  same(D(at(2026, 12, 20, 23, 59), { now, pl: false }), "20" + NB + "Dec", "ds3  yesterday is a date");
  same(D(at(2026, 12, 21, 14, 32), { now, pl: false, time: true }), "21" + NB + "Dec, 14:32", "ds4  a time stays after the date");
  same(D(at(2025, 3, 1, 8, 7), { now, pl: true, time: true }), "1" + NB + "mar" + NB + "2025, 08:07", "ds4  another year with a time");
  same(D("2026-12-21", { now, pl: false, time: true }), "21" + NB + "Dec", "ds4  a day has no time");
  same(D("2026-12-21T23:30:00Z", { now, pl: false, utc: true }), "21" + NB + "Dec", "ds5  a moment read in UTC");
  same(D("2025-01-31", { now, pl: false }), "31" + NB + "Jan" + NB + "2025", "ds5  a day in another year");
  same(D("12-21", { now, pl: true }), "21" + NB + "gru", "ds5  a month and day carry no year");
  same(D("2026-12-21", { now, month: true, pl: true }), "gru", "ds5  the month alone");
  same(D("", { now }) + D(null) + D(undefined) + D("soon") + D("2026-13-40") + D(NaN), "", "ds6  what is no date is empty");

  /* Two lines may: a weekday in full, and the Archive's words a revision is searched by ("21 December"), which nobody is shown. */
  const bad = [];
  for (const f of fs.readdirSync(path.join(ROOT, "ui")).filter((n) => n.endsWith(".js") && n !== "icons.js")) {
    const text = fs.readFileSync(path.join(ROOT, "ui", f), "utf8");
    text.split("\n").forEach((line, i) => {
      if (/^\s*(\/\/|\*|\/\*)/.test(line)) return;
      if (/toLocale(Date|Time)?String|DateTimeFormat|RelativeTimeFormat|toDateString/.test(line) && !/weekday: "long"/.test(line) && !/^    const said = day \? \[\{ day: "numeric", month: "long"/.test(line)) bad.push(f + ":" + (i + 1) + " formats a date by hand");
      if (f !== "lang.js" && /T\("(a moment ago|today|yesterday|Today|Yesterday|today, \{TIME\}|yesterday, \{TIME\}|\{N\} days? ago|\{N\} weeks? ago|\{N\} months? ago|\{N\} years? ago|1 (day|week) ago)"/.test(line)) bad.push(f + ":" + (i + 1) + " says a relative word");
    });
  }
  check(bad.length === 0, "ds7  no page script formats a date by hand or says a relative word" + (bad.length ? "\n    " + bad.join("\n    ") : ""));
}
console.log(failed ? failed + " of " + asserted + " FAILED" : asserted + " of " + asserted + " held");
process.exit(failed ? 1 : 0);
