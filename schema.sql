-- Companion AI companion MVP - D1 schema
-- Apply with: wrangler d1 execute ai-companion --remote --file=./schema.sql
-- UPGRADING an older database: CREATE TABLE IF NOT EXISTS never adds new
-- columns to existing tables. Check PRAGMA table_info(messages) and
-- PRAGMA table_info(media_pool); add any missing column first:
--   ALTER TABLE messages ADD COLUMN client_id TEXT;
--   CREATE UNIQUE INDEX IF NOT EXISTS idx_messages_client_id ON messages(client_id);
--   ALTER TABLE media_pool ADD COLUMN content_hash TEXT;
--   CREATE UNIQUE INDEX IF NOT EXISTS idx_media_pool_content_hash ON media_pool(content_hash);

CREATE TABLE IF NOT EXISTS messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  role TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
  text TEXT NOT NULL DEFAULT '',
  media_id INTEGER REFERENCES media_pool(id),
  delivery_id INTEGER REFERENCES deliveries(id),
  emotion TEXT,
  client_id TEXT UNIQUE,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_messages_created ON messages(created_at);

CREATE TABLE IF NOT EXISTS facts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  text TEXT NOT NULL,
  source TEXT NOT NULL DEFAULT 'manual',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS summaries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  text TEXT NOT NULL,
  up_to_message_id INTEGER,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS media_pool (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  kind TEXT NOT NULL CHECK (kind IN ('selfie', 'video')),
  r2_key TEXT NOT NULL UNIQUE,
  content_type TEXT NOT NULL DEFAULT 'application/octet-stream',
  status TEXT NOT NULL DEFAULT 'pooled' CHECK (status IN ('pooled', 'used')),
  variety TEXT,
  data BLOB,
  content_hash TEXT UNIQUE,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  used_at TEXT
);
CREATE INDEX IF NOT EXISTS idx_media_pool_status ON media_pool(kind, status, id);

CREATE TABLE IF NOT EXISTS deliveries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  kind TEXT NOT NULL CHECK (kind IN ('selfie', 'video')),
  date_hkt TEXT NOT NULL,
  media_id INTEGER REFERENCES media_pool(id),
  status TEXT NOT NULL CHECK (status IN ('delivered', 'missed')),
  seen INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE(kind, date_hkt)
);

CREATE TABLE IF NOT EXISTS usage (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  date_hkt TEXT NOT NULL,
  month_hkt TEXT NOT NULL,
  model TEXT NOT NULL,
  paid INTEGER NOT NULL DEFAULT 0,
  prompt_tokens INTEGER,
  completion_tokens INTEGER,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_usage_date ON usage(date_hkt, paid);
CREATE INDEX IF NOT EXISTS idx_usage_month ON usage(month_hkt, paid);

CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS assets (
  path TEXT PRIMARY KEY,
  content_type TEXT NOT NULL,
  data TEXT NOT NULL
);

-- Bounded debug log ring buffer: worker prunes to newest 300 rows on
-- every insert and truncates detail to 500 chars, so it cannot grow.
CREATE TABLE IF NOT EXISTS debug_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  level TEXT NOT NULL DEFAULT 'info',
  event TEXT NOT NULL,
  detail TEXT NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS idx_debug_logs_id ON debug_logs(id DESC);

-- PIN brute-force guard: per-IP (HMAC-hashed bucket) + global failure
-- counters with escalating lockouts; worker prunes stale buckets.
CREATE TABLE IF NOT EXISTS login_guard (
  bucket TEXT PRIMARY KEY,
  fail_count INTEGER NOT NULL DEFAULT 0,
  window_start INTEGER NOT NULL DEFAULT 0,
  locked_until INTEGER NOT NULL DEFAULT 0,
  updated_at INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_login_guard_updated ON login_guard(updated_at);
-- D1 database hardening (v86): defense-in-depth size/count guards.
-- The Worker already validates these limits; triggers make the database
-- itself reject oversized or quota-busting writes if any code path (or a
-- leaked upload token) tries to bloat D1. Existing rows are untouched.
CREATE TRIGGER IF NOT EXISTS trg_messages_guard_insert BEFORE INSERT ON messages
WHEN LENGTH(NEW.text) > 8000 OR LENGTH(COALESCE(NEW.emotion,'')) > 32
  OR LENGTH(COALESCE(NEW.client_id,'')) > 128
BEGIN SELECT RAISE(ABORT, 'message too large'); END;
CREATE TRIGGER IF NOT EXISTS trg_messages_guard_update BEFORE UPDATE ON messages
WHEN LENGTH(NEW.text) > 8000 OR LENGTH(COALESCE(NEW.emotion,'')) > 32
  OR LENGTH(COALESCE(NEW.client_id,'')) > 128
BEGIN SELECT RAISE(ABORT, 'message too large'); END;

CREATE TRIGGER IF NOT EXISTS trg_facts_guard_insert BEFORE INSERT ON facts
WHEN LENGTH(NEW.text) > 500 OR NEW.source NOT IN ('manual','auto')
  OR (SELECT COUNT(*) FROM facts) >= 500
BEGIN SELECT RAISE(ABORT, 'fact rejected'); END;
CREATE TRIGGER IF NOT EXISTS trg_facts_guard_update BEFORE UPDATE ON facts
WHEN LENGTH(NEW.text) > 500 OR NEW.source NOT IN ('manual','auto')
BEGIN SELECT RAISE(ABORT, 'fact rejected'); END;

CREATE TRIGGER IF NOT EXISTS trg_summaries_guard_insert BEFORE INSERT ON summaries
WHEN LENGTH(NEW.text) > 4000
BEGIN SELECT RAISE(ABORT, 'summary too large'); END;
CREATE TRIGGER IF NOT EXISTS trg_summaries_guard_update BEFORE UPDATE ON summaries
WHEN LENGTH(NEW.text) > 4000
BEGIN SELECT RAISE(ABORT, 'summary too large'); END;

CREATE TRIGGER IF NOT EXISTS trg_media_guard_insert BEFORE INSERT ON media_pool
WHEN LENGTH(COALESCE(NEW.data,'')) > 950000
  OR LENGTH(COALESCE(NEW.variety,'')) > 500
  OR LENGTH(NEW.r2_key) > 128
  OR (NEW.content_hash IS NOT NULL AND LENGTH(NEW.content_hash) != 64)
  OR (SELECT COUNT(*) FROM media_pool) >= 300
  OR (SELECT COALESCE(SUM(LENGTH(data)),0) FROM media_pool) + LENGTH(COALESCE(NEW.data,'')) > 50000000
BEGIN SELECT RAISE(ABORT, 'media rejected'); END;
CREATE TRIGGER IF NOT EXISTS trg_media_guard_update BEFORE UPDATE ON media_pool
WHEN LENGTH(COALESCE(NEW.data,'')) > 950000
  OR LENGTH(COALESCE(NEW.variety,'')) > 500
  OR LENGTH(NEW.r2_key) > 128
  OR (NEW.content_hash IS NOT NULL AND LENGTH(NEW.content_hash) != 64)
BEGIN SELECT RAISE(ABORT, 'media rejected'); END;

CREATE TRIGGER IF NOT EXISTS trg_deliveries_guard_insert BEFORE INSERT ON deliveries
WHEN NEW.seen NOT IN (0,1)
BEGIN SELECT RAISE(ABORT, 'delivery rejected'); END;
CREATE TRIGGER IF NOT EXISTS trg_deliveries_guard_update BEFORE UPDATE ON deliveries
WHEN NEW.seen NOT IN (0,1)
BEGIN SELECT RAISE(ABORT, 'delivery rejected'); END;

CREATE TRIGGER IF NOT EXISTS trg_usage_guard_insert BEFORE INSERT ON usage
WHEN LENGTH(NEW.model) > 128 OR NEW.paid NOT IN (0,1)
  OR LENGTH(NEW.date_hkt) != 10 OR LENGTH(NEW.month_hkt) != 7
  OR COALESCE(NEW.prompt_tokens,0) < 0 OR COALESCE(NEW.prompt_tokens,0) > 10000000
  OR COALESCE(NEW.completion_tokens,0) < 0 OR COALESCE(NEW.completion_tokens,0) > 10000000
BEGIN SELECT RAISE(ABORT, 'usage rejected'); END;

CREATE TRIGGER IF NOT EXISTS trg_settings_guard_insert BEFORE INSERT ON settings
WHEN LENGTH(NEW.key) > 64 OR LENGTH(NEW.value) > CASE WHEN NEW.key='companion_settings' THEN 16000 ELSE 1000 END
BEGIN SELECT RAISE(ABORT, 'setting too large'); END;
CREATE TRIGGER IF NOT EXISTS trg_settings_guard_update BEFORE UPDATE ON settings
WHEN LENGTH(NEW.key) > 64 OR LENGTH(NEW.value) > CASE WHEN NEW.key='companion_settings' THEN 16000 ELSE 1000 END
BEGIN SELECT RAISE(ABORT, 'setting too large'); END;

CREATE TRIGGER IF NOT EXISTS trg_assets_guard_insert BEFORE INSERT ON assets
WHEN LENGTH(NEW.path) > 128 OR LENGTH(NEW.data) > 1000000
  OR NEW.path NOT LIKE '/%' OR instr(NEW.path,'..') > 0
  OR NEW.content_type NOT IN (
    'image/webp','image/png','image/jpeg','video/mp4',
    'text/html; charset=utf-8','text/javascript; charset=utf-8',
    'text/css; charset=utf-8','application/manifest+json; charset=utf-8',
    'text/javascript')
  OR (NEW.path NOT IN (SELECT path FROM assets)
      AND (SELECT COUNT(*) FROM assets) >= CASE WHEN NEW.path LIKE '%.tmp-%' THEN 1510 ELSE 1500 END)
BEGIN SELECT RAISE(ABORT, 'asset rejected'); END;
CREATE TRIGGER IF NOT EXISTS trg_assets_guard_update BEFORE UPDATE ON assets
WHEN LENGTH(NEW.path) > 128 OR LENGTH(NEW.data) > 1000000
  OR NEW.path NOT LIKE '/%' OR instr(NEW.path,'..') > 0
  OR NEW.content_type NOT IN (
    'image/webp','image/png','image/jpeg','video/mp4',
    'text/html; charset=utf-8','text/javascript; charset=utf-8',
    'text/css; charset=utf-8','application/manifest+json; charset=utf-8',
    'text/javascript')
BEGIN SELECT RAISE(ABORT, 'asset rejected'); END;

CREATE TRIGGER IF NOT EXISTS trg_debug_guard_insert BEFORE INSERT ON debug_logs
WHEN LENGTH(NEW.level) > 10 OR LENGTH(NEW.event) > 80 OR LENGTH(NEW.detail) > 500
BEGIN SELECT RAISE(ABORT, 'log too large'); END;

CREATE TRIGGER IF NOT EXISTS trg_login_guard_insert BEFORE INSERT ON login_guard
WHEN LENGTH(NEW.bucket) > 128 OR NEW.fail_count < 0 OR NEW.fail_count > 10000
BEGIN SELECT RAISE(ABORT, 'login guard rejected'); END;
CREATE TRIGGER IF NOT EXISTS trg_login_guard_update BEFORE UPDATE ON login_guard
WHEN LENGTH(NEW.bucket) > 128 OR NEW.fail_count < 0 OR NEW.fail_count > 10000
BEGIN SELECT RAISE(ABORT, 'login guard rejected'); END;
CREATE TRIGGER IF NOT EXISTS trg_usage_guard_update BEFORE UPDATE ON usage
WHEN LENGTH(NEW.model) > 128 OR NEW.paid NOT IN (0,1)
  OR LENGTH(NEW.date_hkt) != 10 OR LENGTH(NEW.month_hkt) != 7
  OR COALESCE(NEW.prompt_tokens,0) < 0 OR COALESCE(NEW.prompt_tokens,0) > 10000000
  OR COALESCE(NEW.completion_tokens,0) < 0 OR COALESCE(NEW.completion_tokens,0) > 10000000
BEGIN SELECT RAISE(ABORT, 'usage rejected'); END;
CREATE TRIGGER IF NOT EXISTS trg_debug_guard_update BEFORE UPDATE ON debug_logs
WHEN LENGTH(NEW.level) > 10 OR LENGTH(NEW.event) > 80 OR LENGTH(NEW.detail) > 500
BEGIN SELECT RAISE(ABORT, 'log too large'); END;

CREATE TABLE IF NOT EXISTS anniversaries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  month INTEGER NOT NULL CHECK (month BETWEEN 1 AND 12),
  day INTEGER NOT NULL CHECK (day BETWEEN 1 AND 31),
  year INTEGER,
  repeat_yearly INTEGER NOT NULL DEFAULT 1 CHECK (repeat_yearly IN (0,1)),
  lead_days INTEGER NOT NULL DEFAULT 3 CHECK (lead_days BETWEEN 0 AND 30),
  note TEXT NOT NULL DEFAULT '',
  source TEXT NOT NULL DEFAULT 'manual' CHECK (source IN ('manual','auto')),
  source_key TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_anniversaries_source_key
  ON anniversaries(source_key) WHERE source_key IS NOT NULL;
CREATE TRIGGER IF NOT EXISTS trg_anniversaries_guard_insert BEFORE INSERT ON anniversaries
WHEN LENGTH(NEW.title) > 60 OR LENGTH(NEW.note) > 200
  OR NEW.source NOT IN ('manual','auto')
  OR (NEW.source_key IS NOT NULL AND LENGTH(NEW.source_key) > 120)
  OR (SELECT COUNT(*) FROM anniversaries) >= 100
BEGIN SELECT RAISE(ABORT, 'anniversary rejected'); END;
CREATE TRIGGER IF NOT EXISTS trg_anniversaries_guard_update BEFORE UPDATE ON anniversaries
WHEN LENGTH(NEW.title) > 60 OR LENGTH(NEW.note) > 200
  OR NEW.source NOT IN ('manual','auto')
  OR (NEW.source_key IS NOT NULL AND LENGTH(NEW.source_key) > 120)
BEGIN SELECT RAISE(ABORT, 'anniversary rejected'); END;
