-- =============================================================================
-- PLATFORM: Notifications, AI logs, Search, Recently viewed, Audit
-- =============================================================================

CREATE TYPE platform.notification_channel AS ENUM (
  'in_app',
  'email',
  'sms',
  'push'
);

CREATE TABLE platform.notifications (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       UUID NOT NULL REFERENCES auth.users(id),
  channel       platform.notification_channel NOT NULL DEFAULT 'in_app',
  title         VARCHAR(255) NOT NULL,
  body          TEXT NOT NULL,
  payload       JSONB NOT NULL DEFAULT '{}',
  read_at       TIMESTAMPTZ,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at    TIMESTAMPTZ
);

CREATE TABLE platform.ai_recommendation_logs (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID REFERENCES auth.users(id),
  session_id      VARCHAR(64) NOT NULL,
  model_version   VARCHAR(32) NOT NULL,
  context         JSONB NOT NULL,
  recommended_ids UUID[] NOT NULL,
  clicked_id      UUID,
  converted       BOOLEAN NOT NULL DEFAULT FALSE,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE platform.ai_recommendation_logs IS 'Öneri motoru A/B ve CTR analizi';

CREATE TABLE platform.search_history (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID REFERENCES auth.users(id),
  session_id  VARCHAR(64),
  query       TEXT NOT NULL,
  result_count INTEGER NOT NULL DEFAULT 0,
  filters     JSONB NOT NULL DEFAULT '{}',
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE platform.recently_viewed (
  user_id       UUID NOT NULL REFERENCES auth.users(id),
  product_id    UUID NOT NULL REFERENCES catalog.products(id),
  viewed_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  view_count    INTEGER NOT NULL DEFAULT 1,
  PRIMARY KEY (user_id, product_id)
);

CREATE TABLE platform.audit_logs (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_user_id UUID REFERENCES auth.users(id),
  entity_schema VARCHAR(32) NOT NULL,
  entity_table  VARCHAR(64) NOT NULL,
  entity_id     UUID NOT NULL,
  action        VARCHAR(32) NOT NULL,
  old_data      JSONB,
  new_data      JSONB,
  ip_address    INET,
  user_agent    TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE platform.audit_logs IS 'Immutable audit trail; yüksek hacimde aylık partition';
