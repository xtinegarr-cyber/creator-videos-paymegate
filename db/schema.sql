-- Safe to run on every start: everything uses IF NOT EXISTS.

CREATE TABLE IF NOT EXISTS users (
  id            BIGSERIAL PRIMARY KEY,
  username      TEXT UNIQUE,
  email         TEXT,
  password_hash TEXT NOT NULL,
  role          TEXT NOT NULL DEFAULT 'member' CHECK (role IN ('admin', 'member')),
  -- VIP until this timestamp (set to now() + 30 days on successful payment).
  vip_until     TIMESTAMPTZ,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (username IS NOT NULL OR email IS NOT NULL)
);
ALTER TABLE users ADD COLUMN IF NOT EXISTS email TEXT;
ALTER TABLE users ALTER COLUMN username DROP NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS users_email_idx ON users (lower(email));

-- Paid PayMeGate orders, so a buyer's account can be created after paying.
CREATE TABLE IF NOT EXISTS vip_orders (
  order_id        TEXT PRIMARY KEY,
  external_id     TEXT,
  email           TEXT,
  amount          NUMERIC,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  claimed_by      BIGINT REFERENCES users(id) ON DELETE SET NULL,
  claimed_at      TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS sessions (
  id         TEXT PRIMARY KEY,
  user_id    BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS sessions_user_idx ON sessions (user_id);

CREATE TABLE IF NOT EXISTS creators (
  id              BIGSERIAL PRIMARY KEY,
  slug            TEXT NOT NULL UNIQUE,
  name            TEXT NOT NULL,
  tier            TEXT NOT NULL DEFAULT 'free' CHECK (tier IN ('free', 'vip')),
  avatar_key      TEXT,
  avatar_blur_key TEXT,
  view_count      INTEGER NOT NULL DEFAULT 0,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS creators_name_idx ON creators (lower(name));
ALTER TABLE creators ADD COLUMN IF NOT EXISTS tags TEXT;

CREATE TABLE IF NOT EXISTS media (
  id               BIGSERIAL PRIMARY KEY,
  creator_id       BIGINT NOT NULL REFERENCES creators(id) ON DELETE CASCADE,
  kind             TEXT NOT NULL CHECK (kind IN ('video', 'image')),
  file_key         TEXT NOT NULL,
  content_type     TEXT NOT NULL,
  thumb_key        TEXT NOT NULL,
  thumb_blur_key   TEXT NOT NULL,
  width            INTEGER,
  height           INTEGER,
  duration_seconds REAL,
  size_bytes       BIGINT,
  original_name    TEXT,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS media_creator_idx ON media (creator_id, created_at DESC);
ALTER TABLE media ADD COLUMN IF NOT EXISTS upload_id TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS media_upload_idx ON media (upload_id);
ALTER TABLE media ADD COLUMN IF NOT EXISTS title TEXT;
ALTER TABLE media ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ;

CREATE TABLE IF NOT EXISTS creator_views (
  creator_id   BIGINT NOT NULL REFERENCES creators(id) ON DELETE CASCADE,
  visitor_hash TEXT NOT NULL,
  view_date    DATE NOT NULL DEFAULT current_date,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (creator_id, visitor_hash, view_date)
);
CREATE INDEX IF NOT EXISTS creator_views_date_idx ON creator_views (view_date);

CREATE TABLE IF NOT EXISTS reddit_claims (
  id            BIGSERIAL PRIMARY KEY,
  ref_code      TEXT NOT NULL,
  post_id       TEXT,
  post_url      TEXT NOT NULL,
  reddit_author TEXT,
  status        TEXT NOT NULL CHECK (status IN ('pending', 'approved', 'rejected')),
  note          TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  approved_at   TIMESTAMPTZ,
  pass_until    TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS app_settings (
  key        TEXT PRIMARY KEY,
  value      TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
