-- COLLEAGUE SEARCH INDEX: normalised search columns on persons (case and diacritics folded) and an indexed per-organisation prefix table
-- (person_terms) so a team leader's prefix search over any word of a colleague's name or address stays fast over thousands of people in
-- one organisation without virtual tables. Neutral names: organisation and person, never provider-specific.
-- Existing persons rows read NULL for both added columns until the person's next sign-in or renewal writes them.
-- Its undo, applied by hand only, is service/licence/undo/0031_colleague_search.sql.

ALTER TABLE persons ADD COLUMN search_name TEXT;
ALTER TABLE persons ADD COLUMN search_address TEXT;

CREATE TABLE IF NOT EXISTS person_terms (
  org TEXT NOT NULL,
  term TEXT NOT NULL,
  person TEXT NOT NULL,
  PRIMARY KEY (org, term, person)
);
CREATE INDEX IF NOT EXISTS person_terms_by_person ON person_terms (person, term);
