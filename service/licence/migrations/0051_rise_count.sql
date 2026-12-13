-- A RISE'S OWN COUNT (the cold review's finding 3): two rises inside one period, delivered in the other order, were attributed by what each
-- found held on arrival, so the later rise took the earlier one's seats and a refund of either left the wrong count. One column on orders,
-- NULL on every row before this migration and on every order but a rise paid inside a period:
--   rose_to     the whole count the rise raised its subscription to, as its own notice bills it; a refund orders a period's rises by it and
--               gives each the seats between it and the next lower (pay.mjs refund), whichever arrived first
-- Its undo, applied by hand only, is service/licence/undo/0051_rise_count.sql.
ALTER TABLE orders ADD COLUMN rose_to INTEGER;
