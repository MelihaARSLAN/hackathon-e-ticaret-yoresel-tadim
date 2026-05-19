-- =============================================================================
-- ENGAGEMENT: Reviews, Q&A, Favorites
-- =============================================================================

CREATE TABLE engagement.reviews (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id    UUID NOT NULL REFERENCES catalog.products(id),
  variant_id    UUID REFERENCES catalog.product_variants(id),
  user_id       UUID NOT NULL REFERENCES auth.users(id),
  order_item_id UUID REFERENCES commerce.order_items(id),
  rating        SMALLINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  title         VARCHAR(200),
  body          TEXT,
  is_verified_purchase BOOLEAN NOT NULL DEFAULT FALSE,
  helpful_count INTEGER NOT NULL DEFAULT 0,
  status        VARCHAR(20) NOT NULL DEFAULT 'published',
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at    TIMESTAMPTZ,
  CONSTRAINT reviews_user_product_unique UNIQUE (user_id, product_id, order_item_id)
);

COMMENT ON COLUMN engagement.reviews.order_item_id IS 'Doğrulanmış alışveriş yorumu için zorunlu tutulabilir';

CREATE TABLE engagement.review_images (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  review_id   UUID NOT NULL REFERENCES engagement.reviews(id) ON DELETE CASCADE,
  url         TEXT NOT NULL,
  sort_order  INTEGER NOT NULL DEFAULT 0,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE engagement.questions_answers (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id    UUID NOT NULL REFERENCES catalog.products(id),
  user_id       UUID NOT NULL REFERENCES auth.users(id),
  parent_id     UUID REFERENCES engagement.questions_answers(id),
  body          TEXT NOT NULL,
  is_seller_reply BOOLEAN NOT NULL DEFAULT FALSE,
  seller_id     UUID REFERENCES auth.sellers(id),
  helpful_count INTEGER NOT NULL DEFAULT 0,
  status        VARCHAR(20) NOT NULL DEFAULT 'published',
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at    TIMESTAMPTZ
);

COMMENT ON TABLE engagement.questions_answers IS 'Ürün S&C; parent_id ile cevap zinciri';

CREATE TABLE engagement.favorites (
  user_id     UUID NOT NULL REFERENCES auth.users(id),
  product_id  UUID NOT NULL REFERENCES catalog.products(id),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at  TIMESTAMPTZ,
  PRIMARY KEY (user_id, product_id)
);

COMMENT ON TABLE engagement.favorites IS 'Soft delete ile geri ekleme analitiği korunur';
