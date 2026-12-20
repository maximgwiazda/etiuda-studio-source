/* THE PRACTICE CATALOG AS THE ENGINE WILL SHIP IT, made from the pinned sample file for the legs that walk it: the commitment mark on the
 * replies the designer chose, the next replies of the four chains, and the one sentence of the number warning mended. A copy of the pinned
 * file, written where the leg says; the pin itself is never touched. Where the pinned sample already carries any of it, the copy takes it
 * over unchanged, so the same leg reads before and after the pin moves.
 *
 *   practiceCopy(file, { next: true, marks: true, mend: true })   writes the copy and answers { id, cards }
 */
import fs from "node:fs";
import * as Engine from "../src/engine.mjs";

/* The replies marked as commitments, by id. */
export const MARKED = ["orders-cancelling-once-it-has-left", "orders-a-piece-missing", "orders-the-wrong-piece-sent", "delivery-tracking-standing-still",
  "delivery-new-address-after-dispatch", "delivery-a-battered-box", "damaged-box-damaged-contents-whole", "damaged-a-new-one-on-its-way", "damaged-refund-instead",
  "damaged-a-new-one-or-the-money", "damaged-the-refund-has-gone-out", "returns-label-by-email", "returns-one-piece-from-an-order", "returns-courier-missed-visit",
  "returns-status-refund-on-its-way", "returns-status-parcel-still-on-its-way", "returns-when-the-money-reaches-your-card", "returns-exchange-instead-of-a-return",
  "returns-a-gift", "returns-a-piece-from-the-seconds", "returns-wrong-piece-sent", "returns-broken-nothing-to-send-back", "faults-crazing-what-it-is",
  "faults-mug-leaks-a-new-one", "faults-handle-off-on-arrival", "payments-refund-back-the-way-you-paid", "payments-cancelled-order-the-money-back",
  "payments-broken-piece-the-money-back", "invoices-for-a-company-details-needed", "invoices-details-what-to-send", "workshops-an-invoice-for-the-class"].map((x) => "c-" + x);

/* The four chains, by English title: a reply, then the replies it leads to, in the order offered. */
export const CHAINS = [
  ["Broken in transit, photos please", "Damaged, a new one or the money"],
  ["Damaged, a new one or the money", "Broken in transit, a new one on its way", "Broken in transit, refund instead"],
  ["Broken in transit, refund instead", "Damaged, the refund has gone out"],
  ["Broken in transit, a new one on its way", "Closing, after a problem put right"],
  ["Return, label by email", "Return, packing the piece"],
  ["Return, packing the piece", "Return status, refund on its way"],
  ["Return status, refund on its way", "Refund, when it reaches your card"],
  ["Delivery, running late", "Delivery, tracking standing still"],
  ["Delivery, tracking standing still", "Delivery, marked delivered, not arrived"],
  ["Holding, checking now", "Holding, still on it", "Holding, the answer by email"],
  ["Holding, the answer by email", "Closing, summary by email"]];

const WARNED = "c-availability-a-replacement-to-wait-for";
const FROM = "w tym samym czasie może wyjechać rzecz w innym szkliwie albo";
const TO = "rzecz w innym szkliwie może wyjechać w ciągu dwóch dni roboczych albo";

export function practiceCopy(file, o) {
  const want = Object.assign({ next: true, marks: true, mend: true }, o || {});
  const j = JSON.parse(fs.readFileSync(Engine.sampleCatalog(), "utf8"));
  const byTitle = new Map(j.cards.map((c) => [c.title.en, c]));
  const byId = new Map(j.cards.map((c) => [c.id, c]));
  if (want.next) for (const [from, ...to] of CHAINS) {
    const c = byTitle.get(from);
    if (!c) throw new Error("the sample has no reply titled " + from);
    c.next = to.map((t) => { const d = byTitle.get(t); if (!d) throw new Error("the sample has no reply titled " + t); return { to: d.id }; });
  }
  if (want.marks) for (const id of MARKED) {
    const c = byId.get(id);
    if (!c) throw new Error("the sample has no reply " + id);
    c.commits = true;
  }
  if (want.mend) {
    const c = byId.get(WARNED);
    if (c && c.body && typeof c.body.pl === "string" && c.body.pl.indexOf(FROM) >= 0) c.body.pl = c.body.pl.replace(FROM, TO);
  }
  fs.writeFileSync(file, JSON.stringify(j, null, 2) + "\n", "utf8");
  return { id: j.id, cards: j.cards.length };
}
