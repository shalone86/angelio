-- Optional kid sync (worker/sync.js): one JSON document per sync code. The id is the SHA-256 of the code, never the code.
CREATE TABLE IF NOT EXISTS kids (id TEXT PRIMARY KEY, doc TEXT NOT NULL, rev INTEGER NOT NULL, updated INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS kids_updated ON kids (updated);
-- Per-address counters (the address is hashed; rows older than ~2 hours are deleted by the nightly cron).
CREATE TABLE IF NOT EXISTS hits (k TEXT PRIMARY KEY, n INTEGER NOT NULL, win INTEGER NOT NULL);
