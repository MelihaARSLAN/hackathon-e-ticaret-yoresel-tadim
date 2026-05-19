-- =============================================================================
-- CATALOG: Categories, Brands, Products, Variants, Attributes, Images
-- =============================================================================

CREATE TABLE catalog.categories (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  parent_id   UUID REFERENCES catalog.categories(id),
  slug        VARCHAR(160) NOT NULL,
  name        VARCHAR(255) NOT NULL,
  path        LTREE,
  sort_order  INTEGER NOT NULL DEFAULT 0,
  is_active   BOOLEAN NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at  TIMESTAMPTZ,
  CONSTRAINT categories_slug_unique UNIQUE (slug)
);

COMMENT ON TABLE catalog.categories IS 'Hiyerarşik kategori ağacı; LTREE ile hızlı alt ağaç sorgusu';
COMMENT ON COLUMN catalog.categories.path IS 'ltree extension ile doldurulur: gida.bal';

CREATE TABLE catalog.brands (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug        VARCHAR(160) NOT NULL,
  name        VARCHAR(255) NOT NULL,
  logo_url    TEXT,
  is_active   BOOLEAN NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at  TIMESTAMPTZ,
  CONSTRAINT brands_slug_unique UNIQUE (slug)
);

CREATE TYPE catalog.product_status AS ENUM (
  'draft',
  'pending',
  'published',
  'rejected',
  'archived'
);

CREATE TABLE catalog.products (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_id         UUID NOT NULL REFERENCES auth.sellers(id),
  store_id          UUID REFERENCES auth.stores(id),
  category_id       UUID NOT NULL REFERENCES catalog.categories(id),
  brand_id          UUID REFERENCES catalog.brands(id),
  slug              VARCHAR(220) NOT NULL,
  title             VARCHAR(500) NOT NULL,
  description       TEXT,
  status            catalog.product_status NOT NULL DEFAULT 'draft',
  base_price        NUMERIC(14,2) NOT NULL,
  currency          CHAR(3) NOT NULL DEFAULT 'TRY',
  tax_rate          NUMERIC(5,2) NOT NULL DEFAULT 1.00,
  has_variants      BOOLEAN NOT NULL DEFAULT FALSE,
  rating_avg        NUMERIC(3,2) NOT NULL DEFAULT 0,
  rating_count      INTEGER NOT NULL DEFAULT 0,
  sales_count       INTEGER NOT NULL DEFAULT 0,
  published_at      TIMESTAMPTZ,
  search_vector     TSVECTOR,
  metadata          JSONB NOT NULL DEFAULT '{}',
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at        TIMESTAMPTZ,
  CONSTRAINT products_seller_slug_unique UNIQUE (seller_id, slug),
  CONSTRAINT products_base_price_nonneg CHECK (base_price >= 0)
);

COMMENT ON TABLE catalog.products IS 'Satıcıya ait ürün master kaydı; SKU seviyesi variant tablosunda';
COMMENT ON COLUMN catalog.products.search_vector IS 'Full-text search; trigger ile güncellenir';

CREATE TABLE catalog.product_variants (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id      UUID NOT NULL REFERENCES catalog.products(id) ON DELETE RESTRICT,
  sku             VARCHAR(64) NOT NULL,
  barcode         VARCHAR(32),
  title           VARCHAR(500),
  price           NUMERIC(14,2) NOT NULL,
  compare_at_price NUMERIC(14,2),
  weight_grams    INTEGER,
  is_default      BOOLEAN NOT NULL DEFAULT FALSE,
  is_active       BOOLEAN NOT NULL DEFAULT TRUE,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at      TIMESTAMPTZ,
  CONSTRAINT product_variants_sku_unique UNIQUE (sku),
  CONSTRAINT product_variants_price_nonneg CHECK (price >= 0)
);

COMMENT ON TABLE catalog.product_variants IS 'Renk/boyut/gramaj varyantları; stok bu seviyede tutulur';

CREATE UNIQUE INDEX uq_product_variants_one_default
  ON catalog.product_variants (product_id)
  WHERE is_default = TRUE AND deleted_at IS NULL;

CREATE TABLE catalog.product_images (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id  UUID NOT NULL REFERENCES catalog.products(id) ON DELETE CASCADE,
  variant_id  UUID REFERENCES catalog.product_variants(id) ON DELETE CASCADE,
  url         TEXT NOT NULL,
  alt_text    VARCHAR(255),
  sort_order  INTEGER NOT NULL DEFAULT 0,
  is_primary  BOOLEAN NOT NULL DEFAULT FALSE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at  TIMESTAMPTZ
);

COMMENT ON TABLE catalog.product_images IS 'CDN URL; variant_id NULL ise ürün genel galerisi';

-- Esnek özellik sistemi (EAV + tanım tablosu)
CREATE TABLE catalog.product_attributes (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code          VARCHAR(64) NOT NULL,
  name          VARCHAR(120) NOT NULL,
  input_type    VARCHAR(32) NOT NULL DEFAULT 'text',
  is_filterable BOOLEAN NOT NULL DEFAULT TRUE,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at    TIMESTAMPTZ,
  CONSTRAINT product_attributes_code_unique UNIQUE (code)
);

CREATE TABLE catalog.category_attributes (
  category_id   UUID NOT NULL REFERENCES catalog.categories(id),
  attribute_id  UUID NOT NULL REFERENCES catalog.product_attributes(id),
  is_required   BOOLEAN NOT NULL DEFAULT FALSE,
  PRIMARY KEY (category_id, attribute_id)
);

CREATE TABLE catalog.product_attribute_values (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id    UUID NOT NULL REFERENCES catalog.products(id) ON DELETE CASCADE,
  attribute_id  UUID NOT NULL REFERENCES catalog.product_attributes(id),
  value_text    TEXT,
  value_number  NUMERIC(18,6),
  value_bool    BOOLEAN,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (product_id, attribute_id)
);

CREATE TABLE catalog.variant_attribute_values (
  variant_id    UUID NOT NULL REFERENCES catalog.product_variants(id) ON DELETE CASCADE,
  attribute_id  UUID NOT NULL REFERENCES catalog.product_attributes(id),
  value_text    TEXT NOT NULL,
  PRIMARY KEY (variant_id, attribute_id)
);

COMMENT ON TABLE catalog.variant_attribute_values IS 'Örn: Renk=Kestane, Ağırlık=500g';
