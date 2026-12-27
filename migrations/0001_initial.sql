PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS links (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  target_url TEXT NOT NULL,
  facebook_title TEXT NOT NULL,
  facebook_description TEXT NOT NULL DEFAULT '',
  facebook_image_key TEXT NOT NULL DEFAULT '',
  pinterest_title TEXT NOT NULL,
  pinterest_description TEXT NOT NULL DEFAULT '',
  pinterest_image_key TEXT NOT NULL DEFAULT '',
  image_alt TEXT NOT NULL DEFAULT '',
  campaign TEXT NOT NULL DEFAULT '',
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_links_created_at ON links(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_links_active ON links(is_active);

CREATE TABLE IF NOT EXISTS click_events (
  id TEXT PRIMARY KEY,
  link_id TEXT NOT NULL REFERENCES links(id) ON DELETE CASCADE,
  clicked_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  source TEXT NOT NULL DEFAULT 'direct',
  device TEXT NOT NULL DEFAULT 'unknown',
  country TEXT NOT NULL DEFAULT 'unknown',
  referrer_host TEXT NOT NULL DEFAULT ''
);

CREATE INDEX IF NOT EXISTS idx_click_events_link_date ON click_events(link_id, clicked_at);
CREATE INDEX IF NOT EXISTS idx_click_events_source_date ON click_events(source, clicked_at);
