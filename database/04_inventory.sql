-- =============================================================================
-- INVENTORY: Warehouses, Stock, Reservations (high-traffic safe)
-- =============================================================================

CREATE TABLE inventory.warehouses (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_id     UUID REFERENCES auth.sellers(id),
  code          VARCHAR(32) NOT NULL,
  name          VARCHAR(255) NOT NULL,
  address_id    UUID REFERENCES auth.addresses(id),
  is_platform   BOOLEAN NOT NULL DEFAULT FALSE,
  is_active     BOOLEAN NOT NULL DEFAULT TRUE,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at    TIMESTAMPTZ,
  CONSTRAINT warehouses_code_unique UNIQUE (code)
);

COMMENT ON TABLE inventory.warehouses IS 'seller_id NULL + is_platform=true → FBA/fulfillment by platform deposu';

CREATE TABLE inventory.stock_levels (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  variant_id        UUID NOT NULL REFERENCES catalog.product_variants(id),
  warehouse_id      UUID NOT NULL REFERENCES inventory.warehouses(id),
  quantity_on_hand  INTEGER NOT NULL DEFAULT 0,
  quantity_reserved INTEGER NOT NULL DEFAULT 0,
  reorder_point     INTEGER NOT NULL DEFAULT 0,
  version           BIGINT NOT NULL DEFAULT 0,
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at        TIMESTAMPTZ,
  CONSTRAINT stock_levels_unique UNIQUE (variant_id, warehouse_id),
  CONSTRAINT stock_levels_qty_check CHECK (
    quantity_on_hand >= 0
    AND quantity_reserved >= 0
    AND quantity_reserved <= quantity_on_hand
  )
);

COMMENT ON TABLE inventory.stock_levels IS 'Çoklu depo stok; optimistic locking için version';
COMMENT ON COLUMN inventory.stock_levels.version IS 'UPDATE ... WHERE version = $n ile race condition önlenir';

CREATE TYPE inventory.reservation_status AS ENUM (
  'active',
  'committed',
  'released',
  'expired'
);

CREATE TABLE inventory.stock_reservations (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  variant_id    UUID NOT NULL REFERENCES catalog.product_variants(id),
  warehouse_id  UUID NOT NULL REFERENCES inventory.warehouses(id),
  order_id      UUID,
  quantity      INTEGER NOT NULL CHECK (quantity > 0),
  status        inventory.reservation_status NOT NULL DEFAULT 'active',
  expires_at    TIMESTAMPTZ NOT NULL,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE inventory.stock_reservations IS 'Checkout sırasında geçici stok kilidi; ödeme sonrası committed';
