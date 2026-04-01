CREATE TABLE IF NOT EXISTS snapshots (
  id TEXT PRIMARY KEY,
  created_at TIMESTAMPTZ NOT NULL,
  last_updated TEXT NOT NULL,
  score_formula TEXT NOT NULL,
  overview JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TABLE IF NOT EXISTS profiles (
  id TEXT PRIMARY KEY,
  handle TEXT NOT NULL UNIQUE,
  payload JSONB NOT NULL
);

CREATE TABLE IF NOT EXISTS relationships (
  snapshot_id TEXT NOT NULL REFERENCES snapshots(id) ON DELETE CASCADE,
  source_handle TEXT NOT NULL,
  target_handle TEXT NOT NULL,
  PRIMARY KEY (snapshot_id, source_handle, target_handle)
);

CREATE TABLE IF NOT EXISTS snapshot_metrics (
  snapshot_id TEXT NOT NULL REFERENCES snapshots(id) ON DELETE CASCADE,
  handle TEXT NOT NULL,
  followers BIGINT NOT NULL DEFAULT 0,
  rank INT NOT NULL DEFAULT 0,
  rank_change INT NOT NULL DEFAULT 0,
  is_new BOOLEAN NOT NULL DEFAULT FALSE,
  PRIMARY KEY (snapshot_id, handle)
);
