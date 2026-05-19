-- =============================================================================
-- MARKETING: Coupons & Campaigns
-- =============================================================================

CREATE TYPE marketing.coupon_type AS ENUM (
  'percentage',
  'fixed_amount',
  'free_shipping'
);

CREATE TABLE marketing.coupons (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code              CITEXT NOT NULL,
  coupon_type       marketing.coupon_type NOT NULL,
  value             NUMERIC(14,2) NOT NULL,
  min_order_amount  NUMERIC(14,2) NOT NULL DEFAULT 0,
  max_discount      NUMERIC(14,2),
  usage_limit       INTEGER,
  per_user_limit    INTEGER NOT NULL DEFAULT 1,
  starts_at         TIMESTAMPTZ NOT NULL,
  ends_at           TIMESTAMPTZ NOT NULL,
  is_active         BOOLEAN NOT NULL DEFAULT TRUE,
  seller_id         UUID REFERENCES auth.sellers(id),
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at        TIMESTAMPTZ,
  CONSTRAINT coupons_code_unique UNIQUE (code),
  CONSTRAINT coupons_date_range CHECK (ends_at > starts_at)
);

COMMENT ON TABLE marketing.coupons IS 'seller_id NULL → platform kuponu; dolu → satıcı kuponu';

CREATE TABLE marketing.coupon_rules (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  coupon_id     UUID NOT NULL REFERENCES marketing.coupons(id) ON DELETE CASCADE,
  rule_type     VARCHAR(32) NOT NULL,
  rule_value    JSONB NOT NULL,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON COLUMN marketing.coupon_rules.rule_type IS 'category_ids | product_ids | first_order | seller_ids';

CREATE TABLE marketing.coupon_usages (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  coupon_id   UUID NOT NULL REFERENCES marketing.coupons(id),
  user_id     UUID NOT NULL REFERENCES auth.users(id),
  order_id    UUID NOT NULL REFERENCES commerce.orders(id),
  discount_amount NUMERIC(14,2) NOT NULL,
  used_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (coupon_id, order_id)
);

CREATE TYPE marketing.campaign_type AS ENUM (
  'discount',
  'bundle',
  'flash_sale',
  'bogo'
);

CREATE TABLE marketing.campaigns (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug          VARCHAR(160) NOT NULL,
  name          VARCHAR(255) NOT NULL,
  campaign_type marketing.campaign_type NOT NULL,
  priority      INTEGER NOT NULL DEFAULT 0,
  config        JSONB NOT NULL DEFAULT '{}',
  starts_at     TIMESTAMPTZ NOT NULL,
  ends_at       TIMESTAMPTZ NOT NULL,
  is_active     BOOLEAN NOT NULL DEFAULT TRUE,
  seller_id     UUID REFERENCES auth.sellers(id),
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at    TIMESTAMPTZ,
  CONSTRAINT campaigns_slug_unique UNIQUE (slug)
);

CREATE TABLE marketing.campaign_products (
  campaign_id   UUID NOT NULL REFERENCES marketing.campaigns(id) ON DELETE CASCADE,
  product_id    UUID NOT NULL REFERENCES catalog.products(id),
  variant_id    UUID REFERENCES catalog.product_variants(id),
  promo_price   NUMERIC(14,2),
  stock_cap     INTEGER,
  PRIMARY KEY (campaign_id, product_id, COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::UUID))
);

ALTER TABLE commerce.orders
  ADD CONSTRAINT orders_coupon_fk
  FOREIGN KEY (coupon_id) REFERENCES marketing.coupons(id);
