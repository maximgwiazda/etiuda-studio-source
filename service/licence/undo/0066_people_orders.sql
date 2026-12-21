-- THE UNDO OF migrations/0066_people_orders.sql, kept outside migrations/ so no deploy applies it; run by hand only, and only once the Worker from
-- before it is deployed again, which reads none of this. The orders still waiting are lost: whom each team's leader was to let in or take off.
DROP TABLE people_orders;
