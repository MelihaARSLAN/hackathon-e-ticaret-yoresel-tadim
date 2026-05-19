-- =============================================================================
-- Yöresel Tadım Marketplace — Extensions & session defaults
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "citext";
CREATE EXTENSION IF NOT EXISTS "btree_gist";
CREATE EXTENSION IF NOT EXISTS "ltree";

-- Türkçe arama için (opsiyonel, production'da kurulu olmalı)
-- CREATE EXTENSION IF NOT EXISTS "unaccent";

SET timezone TO 'Europe/Istanbul';

COMMENT ON EXTENSION citext IS 'Case-insensitive email/login alanları';
