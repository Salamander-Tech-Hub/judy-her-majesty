CREATE TABLE users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL COLLATE NOCASE UNIQUE,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE judies (
  id TEXT PRIMARY KEY,
  creator_id TEXT NOT NULL REFERENCES users (id),
  title TEXT NOT NULL,
  categories TEXT NOT NULL,
  criteria TEXT,
  locked INTEGER NOT NULL DEFAULT 0 CHECK (locked IN (0, 1)),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX idx_judies_creator ON judies (creator_id);

CREATE TABLE judy_adjudicators (
  id TEXT PRIMARY KEY,
  judy_id TEXT NOT NULL REFERENCES judies (id) ON DELETE CASCADE,
  user_id TEXT REFERENCES users (id),
  email TEXT NOT NULL COLLATE NOCASE,
  status TEXT NOT NULL DEFAULT 'pending',
  invited_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  UNIQUE (judy_id, email)
);

CREATE INDEX idx_adjudicators_user ON judy_adjudicators (user_id);
CREATE INDEX idx_adjudicators_email ON judy_adjudicators (email);

CREATE TABLE judy_teams (
  id TEXT PRIMARY KEY,
  judy_id TEXT NOT NULL REFERENCES judies (id) ON DELETE CASCADE,
  team_name TEXT NOT NULL,
  team_number INTEGER NOT NULL,
  UNIQUE (judy_id, team_number)
);

CREATE INDEX idx_teams_judy ON judy_teams (judy_id);

CREATE TABLE judy_scores (
  id TEXT PRIMARY KEY,
  judy_id TEXT NOT NULL REFERENCES judies (id) ON DELETE CASCADE,
  adjudicator_id TEXT NOT NULL REFERENCES users (id),
  team_id TEXT NOT NULL REFERENCES judy_teams (id) ON DELETE CASCADE,
  scores TEXT NOT NULL,
  total_score REAL NOT NULL,
  notes TEXT,
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  UNIQUE (judy_id, adjudicator_id, team_id)
);

CREATE INDEX idx_scores_judy ON judy_scores (judy_id);
