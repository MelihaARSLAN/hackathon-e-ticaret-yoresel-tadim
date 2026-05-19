-- =============================================================================
-- AUTH: Users, Roles, Permissions (RBAC)
-- =============================================================================

CREATE TYPE auth.user_status AS ENUM (
  'pending',
  'active',
  'suspended',
  'deleted'
);

CREATE TABLE auth.users (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email             CITEXT NOT NULL,
  phone             VARCHAR(20),
  password_hash     TEXT NOT NULL,
  first_name        VARCHAR(100) NOT NULL,
  last_name         VARCHAR(100) NOT NULL,
  status            auth.user_status NOT NULL DEFAULT 'pending',
  email_verified_at TIMESTAMPTZ,
  phone_verified_at TIMESTAMPTZ,
  last_login_at     TIMESTAMPTZ,
  metadata          JSONB NOT NULL DEFAULT '{}',
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at        TIMESTAMPTZ
);

COMMENT ON TABLE auth.users IS 'Platformdaki tüm kimlikler (müşteri, satıcı personeli, admin)';
COMMENT ON COLUMN auth.users.metadata IS 'GDPR-minimal ek alanlar; PII ayrı vault''a taşınabilir';

CREATE TABLE auth.roles (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code        VARCHAR(64) NOT NULL,
  name        VARCHAR(120) NOT NULL,
  description TEXT,
  is_system   BOOLEAN NOT NULL DEFAULT FALSE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at  TIMESTAMPTZ,
  CONSTRAINT roles_code_unique UNIQUE (code)
);

COMMENT ON TABLE auth.roles IS 'Rol tanımları: customer, seller_admin, warehouse_ops, platform_admin';

CREATE TABLE auth.permissions (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code        VARCHAR(128) NOT NULL,
  resource    VARCHAR(64) NOT NULL,
  action      VARCHAR(32) NOT NULL,
  description TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at  TIMESTAMPTZ,
  CONSTRAINT permissions_code_unique UNIQUE (code)
);

COMMENT ON TABLE auth.permissions IS 'İnce taneli yetki: catalog.product.update gibi';

CREATE TABLE auth.role_permissions (
  role_id       UUID NOT NULL REFERENCES auth.roles(id),
  permission_id UUID NOT NULL REFERENCES auth.permissions(id),
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (role_id, permission_id)
);

CREATE TABLE auth.user_roles (
  user_id     UUID NOT NULL REFERENCES auth.users(id),
  role_id     UUID NOT NULL REFERENCES auth.roles(id),
  scope_type  VARCHAR(32) NOT NULL DEFAULT 'platform',
  scope_id    UUID,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, role_id, scope_type, COALESCE(scope_id, '00000000-0000-0000-0000-000000000000'::UUID))
);

COMMENT ON COLUMN auth.user_roles.scope_type IS 'platform | seller | store — çok kiracılı yetki';
COMMENT ON COLUMN auth.user_roles.scope_id IS 'seller_id veya store_id; platform için NULL';

-- Satıcı (multi-vendor çekirdeği)
CREATE TYPE auth.seller_status AS ENUM (
  'draft',
  'pending_review',
  'active',
  'suspended',
  'closed'
);

CREATE TABLE auth.sellers (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_user_id       UUID NOT NULL REFERENCES auth.users(id),
  legal_name          VARCHAR(255) NOT NULL,
  trade_name          VARCHAR(255) NOT NULL,
  tax_number          VARCHAR(32),
  tax_office          VARCHAR(120),
  iban                VARCHAR(34),
  commission_rate     NUMERIC(5,4) NOT NULL DEFAULT 0.1200,
  status              auth.seller_status NOT NULL DEFAULT 'draft',
  rating_avg          NUMERIC(3,2) NOT NULL DEFAULT 0,
  rating_count        INTEGER NOT NULL DEFAULT 0,
  verified_at         TIMESTAMPTZ,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at          TIMESTAMPTZ,
  CONSTRAINT sellers_commission_range CHECK (commission_rate >= 0 AND commission_rate <= 1)
);

COMMENT ON TABLE auth.sellers IS 'Pazaryeri satıcısı; Trendyol/Hepsiburada satıcı hesabı karşılığı';
COMMENT ON COLUMN auth.sellers.commission_rate IS 'Varsayılan komisyon; kategori bazlı override ayrı tabloda';

CREATE TABLE auth.stores (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_id   UUID NOT NULL REFERENCES auth.sellers(id),
  slug        VARCHAR(120) NOT NULL,
  name        VARCHAR(255) NOT NULL,
  description TEXT,
  logo_url    TEXT,
  banner_url  TEXT,
  is_active   BOOLEAN NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at  TIMESTAMPTZ,
  CONSTRAINT stores_seller_slug_unique UNIQUE (seller_id, slug)
);

COMMENT ON TABLE auth.stores IS 'Bir satıcının birden fazla mağaza/vitrin açabilmesi (marka bazlı)';

CREATE TABLE auth.addresses (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL REFERENCES auth.users(id),
  title           VARCHAR(80) NOT NULL,
  full_name       VARCHAR(200) NOT NULL,
  phone           VARCHAR(20) NOT NULL,
  country_code    CHAR(2) NOT NULL DEFAULT 'TR',
  city            VARCHAR(100) NOT NULL,
  district        VARCHAR(100) NOT NULL,
  neighborhood    VARCHAR(120),
  address_line    TEXT NOT NULL,
  postal_code     VARCHAR(16),
  latitude        NUMERIC(10,7),
  longitude       NUMERIC(10,7),
  is_default      BOOLEAN NOT NULL DEFAULT FALSE,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at      TIMESTAMPTZ
);

COMMENT ON TABLE auth.addresses IS 'Kullanıcı teslimat/fatura adresleri; sipariş anında snapshot alınır';
