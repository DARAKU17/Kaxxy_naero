CREATE TABLE IF NOT EXISTS upcoming_releases (
  slug TEXT PRIMARY KEY NOT NULL,
  title TEXT NOT NULL,
  artists_json TEXT NOT NULL,
  release_type TEXT NOT NULL CHECK (release_type IN ('Single', 'EP', 'Album')),
  release_date TEXT,
  description TEXT,
  artwork_src TEXT,
  artwork_alt TEXT,
  pre_save_link TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
