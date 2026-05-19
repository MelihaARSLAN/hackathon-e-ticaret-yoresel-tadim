-- =============================================================================
-- COMMERCE: Orders (split by seller), Payments, Refunds, Commission
-- =============================================================================

CREATE TYPE commerce.order_status AS ENUM (
  'cart',
  'pending_payment',
  'paid',
  'partially_shipped',
  'shipped',
  'delivered',
  'cancelled',
  'refunded'
);

CREATE TABLE commerce.orders (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number        VARCHAR(24) NOT NULL,
  user_id             UUID NOT NULL REFERENCES auth.users(id),
  status              commerce.order_status NOT NULL DEFAULT 'pending_payment',
  currency            CHAR(3) NOT NULL DEFAULT 'TRY',
  subtotal_amount     NUMERIC(14,2) NOT NULL DEFAULT 0,
  discount_amount     NUMERIC(14,2) NOT NULL DEFAULT 0,
  shipping_amount     NUMERIC(14,2) NOT NULL DEFAULT 0,
  tax_amount          NUMERIC(14,2) NOT NULL DEFAULT 0,
  total_amount        NUMERIC(14,2) NOT NULL DEFAULT 0,
  shipping_address    JSONB NOT NULL,
  billing_address     JSONB,
  coupon_id           UUID,
  notes               TEXT,
  placed_at           TIMESTAMPTZ,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at          TIMESTAMPTZ,
  CONSTRAINT orders_order_number_unique UNIQUE (order_number)
);

COMMENT ON TABLE commerce.orders IS 'Müşteri sepeti/sipariş üst kaydı (marketplace parent order)';
COMMENT ON COLUMN commerce.orders.shipping_address IS 'Sipariş anı snapshot; adres değişse bile korunur';

-- Satıcı bazlı alt sipariş (Trendyol/Amazon split shipment modeli)
CREATE TYPE commerce.seller_order_status AS ENUM (
  'awaiting_payment',
  'paid',
  'picking',
  'packed',
  'shipped',
  'delivered',
  'cancelled',
  'returned'
);

CREATE TABLE commerce.seller_orders (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id            UUID NOT NULL REFERENCES commerce.orders(id),
  seller_id           UUID NOT NULL REFERENCES auth.sellers(id),
  store_id            UUID REFERENCES auth.stores(id),
  seller_order_number VARCHAR(28) NOT NULL,
  status              commerce.seller_order_status NOT NULL DEFAULT 'awaiting_payment',
  subtotal_amount     NUMERIC(14,2) NOT NULL DEFAULT 0,
  shipping_amount     NUMERIC(14,2) NOT NULL DEFAULT 0,
  commission_amount   NUMERIC(14,2) NOT NULL DEFAULT 0,
  seller_net_amount   NUMERIC(14,2) NOT NULL DEFAULT 0,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at          TIMESTAMPTZ,
  CONSTRAINT seller_orders_number_unique UNIQUE (seller_order_number)
);

COMMENT ON TABLE commerce.seller_orders IS 'Her satıcı için ayrı fulfillment ve komisyon hesabı';

CREATE TABLE commerce.order_items (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id            UUID NOT NULL REFERENCES commerce.orders(id),
  seller_order_id     UUID NOT NULL REFERENCES commerce.seller_orders(id),
  seller_id           UUID NOT NULL REFERENCES auth.sellers(id),
  product_id          UUID NOT NULL REFERENCES catalog.products(id),
  variant_id          UUID NOT NULL REFERENCES catalog.product_variants(id),
  product_title       VARCHAR(500) NOT NULL,
  variant_sku         VARCHAR(64) NOT NULL,
  quantity            INTEGER NOT NULL CHECK (quantity > 0),
  unit_price          NUMERIC(14,2) NOT NULL,
  discount_amount     NUMERIC(14,2) NOT NULL DEFAULT 0,
  tax_amount          NUMERIC(14,2) NOT NULL DEFAULT 0,
  line_total          NUMERIC(14,2) NOT NULL,
  commission_rate     NUMERIC(5,4) NOT NULL,
  commission_amount   NUMERIC(14,2) NOT NULL DEFAULT 0,
  snapshot            JSONB NOT NULL DEFAULT '{}',
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at          TIMESTAMPTZ
);

COMMENT ON COLUMN commerce.order_items.snapshot IS 'Ürün görseli, özellikler, kampanya id — iade/uyuşmazlık kanıtı';

CREATE TYPE commerce.payment_status AS ENUM (
  'pending',
  'authorized',
  'captured',
  'failed',
  'cancelled',
  'refunded',
  'partially_refunded'
);

CREATE TABLE commerce.payments (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id          UUID NOT NULL REFERENCES commerce.orders(id),
  provider          VARCHAR(32) NOT NULL,
  provider_ref      VARCHAR(128),
  status            commerce.payment_status NOT NULL DEFAULT 'pending',
  amount            NUMERIC(14,2) NOT NULL,
  currency          CHAR(3) NOT NULL DEFAULT 'TRY',
  installment_count SMALLINT NOT NULL DEFAULT 1,
  card_last_four    CHAR(4),
  idempotency_key   VARCHAR(64) NOT NULL,
  raw_response      JSONB,
  paid_at           TIMESTAMPTZ,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at        TIMESTAMPTZ,
  CONSTRAINT payments_idempotency_unique UNIQUE (idempotency_key)
);

COMMENT ON TABLE commerce.payments IS '3D Secure / PSP yanıtı; çift ödeme idempotency_key ile engellenir';

CREATE TYPE commerce.refund_status AS ENUM (
  'requested',
  'approved',
  'rejected',
  'processed'
);

CREATE TABLE commerce.refunds (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  payment_id      UUID NOT NULL REFERENCES commerce.payments(id),
  order_item_id   UUID REFERENCES commerce.order_items(id),
  amount          NUMERIC(14,2) NOT NULL CHECK (amount > 0),
  reason          TEXT,
  status          commerce.refund_status NOT NULL DEFAULT 'requested',
  provider_ref    VARCHAR(128),
  processed_at    TIMESTAMPTZ,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at      TIMESTAMPTZ
);

-- Komisyon defteri (satıcı hakediş)
CREATE TYPE commerce.commission_entry_type AS ENUM (
  'sale',
  'refund',
  'adjustment',
  'payout'
);

CREATE TABLE commerce.commission_ledger (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_id         UUID NOT NULL REFERENCES auth.sellers(id),
  seller_order_id   UUID REFERENCES commerce.seller_orders(id),
  order_item_id     UUID REFERENCES commerce.order_items(id),
  entry_type        commerce.commission_entry_type NOT NULL,
  gross_amount      NUMERIC(14,2) NOT NULL,
  commission_rate   NUMERIC(5,4) NOT NULL,
  commission_amount NUMERIC(14,2) NOT NULL,
  net_amount        NUMERIC(14,2) NOT NULL,
  currency          CHAR(3) NOT NULL DEFAULT 'TRY',
  description       TEXT,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE commerce.commission_ledger IS 'Satıcı ödemeleri için immutable muhasebe izi';

CREATE TABLE commerce.category_commission_rates (
  category_id       UUID NOT NULL REFERENCES catalog.categories(id),
  seller_id         UUID REFERENCES auth.sellers(id),
  commission_rate   NUMERIC(5,4) NOT NULL,
  effective_from    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  effective_to      TIMESTAMPTZ,
  PRIMARY KEY (category_id, seller_id, effective_from)
);

COMMENT ON TABLE commerce.category_commission_rates IS 'Kategori/satıcı bazlı komisyon override';

CREATE TABLE commerce.cargo_tracking (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_order_id   UUID NOT NULL REFERENCES commerce.seller_orders(id),
  carrier_code      VARCHAR(32) NOT NULL,
  tracking_number   VARCHAR(64) NOT NULL,
  status            VARCHAR(64) NOT NULL,
  status_detail     TEXT,
  estimated_delivery DATE,
  events            JSONB NOT NULL DEFAULT '[]',
  last_event_at     TIMESTAMPTZ,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT cargo_tracking_unique UNIQUE (carrier_code, tracking_number)
);

COMMENT ON TABLE commerce.cargo_tracking IS 'Kargo firması webhook eventleri JSONB dizisinde';
