-- TIU Scholars PostgreSQL initialization
-- Enables trigram & accent-insensitive search for Uzbek/Russian/English scholar & publication queries
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE EXTENSION IF NOT EXISTS unaccent;
