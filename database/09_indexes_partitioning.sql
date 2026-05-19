-- =============================================================================
-- INDEX STRATEGY — high-traffic marketplace patterns
-- =============================================================================

-- Soft-delete aware unique constraints
DROP INDEX IF EXISTS auth.users_email_active_uidx;
CREATE UNIQUE INDEX users_email_active_uidx
  ON auth.users (email)
  WHERE deleted_at IS NULL;

CREATE UNIQUE INDEX sellers_owner_active_uidx
  ON auth.sellers (owner_user_id)
  WHERE deleted_at IS NULL AND status <> 'closed';

-- Auth lookups
CREATE INDEX idx_users_status_created ON auth.users (status, created_at DESC)
  WHERE deleted_at IS NULL;

CREATE INDEX idx_user_roles_user ON auth.user_roles (user_id);

-- Catalog: listing & search
CREATE INDEX idx_products_seller_status ON catalog.products (seller_id, status)
  WHERE deleted_at IS NULL;

CREATE INDEX idx_products_category_published ON catalog.products (category_id, published_at DESC)
  WHERE status = 'published' AND deleted_at IS NULL;

CREATE INDEX idx_products_search_gin ON catalog.products USING GIN (search_vector);

CREATE INDEX idx_products_metadata_gin ON catalog.products USING GIN (metadata jsonb_path_ops);

CREATE INDEX idx_variants_product_active ON catalog.product_variants (product_id)
  WHERE deleted_at IS NULL AND is_active = TRUE;

CREATE INDEX idx_categories_parent ON catalog.categories (parent_id)
  WHERE deleted_at IS NULL;

CREATE INDEX idx_categories_path_gist ON catalog.categories USING GIST (path);

-- Inventory hot paths
CREATE INDEX idx_stock_variant_wh ON inventory.stock_levels (variant_id, warehouse_id)
  WHERE deleted_at IS NULL;

CREATE INDEX idx_reservations_active_expires ON inventory.stock_reservations (status, expires_at)
  WHERE status = 'active';

-- Orders: customer history & ops dashboards
CREATE INDEX idx_orders_user_placed ON commerce.orders (user_id, placed_at DESC)
  WHERE deleted_at IS NULL;

CREATE INDEX idx_orders_status_created ON commerce.orders (status, created_at DESC);

CREATE INDEX idx_seller_orders_seller_status ON commerce.seller_orders (seller_id, status, created_at DESC);

CREATE INDEX idx_order_items_order ON commerce.order_items (order_id);
CREATE INDEX idx_order_items_seller_order ON commerce.order_items (seller_order_id);
CREATE INDEX idx_order_items_variant ON commerce.order_items (variant_id);

CREATE INDEX idx_payments_order_status ON commerce.payments (order_id, status);

CREATE INDEX idx_commission_ledger_seller_created ON commerce.commission_ledger (seller_id, created_at DESC);

CREATE INDEX idx_cargo_seller_order ON commerce.cargo_tracking (seller_order_id);

-- Marketing
CREATE INDEX idx_coupons_active_window ON marketing.coupons (starts_at, ends_at)
  WHERE is_active = TRUE AND deleted_at IS NULL;

CREATE INDEX idx_campaigns_active ON marketing.campaigns (starts_at, ends_at, priority DESC)
  WHERE is_active = TRUE AND deleted_at IS NULL;

-- Engagement
CREATE INDEX idx_reviews_product_rating ON engagement.reviews (product_id, rating, created_at DESC)
  WHERE deleted_at IS NULL AND status = 'published';

CREATE INDEX idx_qa_product_parent ON engagement.questions_answers (product_id, parent_id, created_at DESC)
  WHERE deleted_at IS NULL;

CREATE INDEX idx_favorites_user ON engagement.favorites (user_id)
  WHERE deleted_at IS NULL;

-- Platform / analytics (time-series)
CREATE INDEX idx_notifications_user_unread ON platform.notifications (user_id, created_at DESC)
  WHERE read_at IS NULL AND deleted_at IS NULL;

CREATE INDEX idx_search_history_user_time ON platform.search_history (user_id, created_at DESC)
  WHERE user_id IS NOT NULL;

CREATE INDEX idx_search_history_session_time ON platform.search_history (session_id, created_at DESC);

CREATE INDEX idx_recently_viewed_user_time ON platform.recently_viewed (user_id, viewed_at DESC);

CREATE INDEX idx_ai_logs_user_created ON platform.ai_recommendation_logs (user_id, created_at DESC);

CREATE INDEX idx_audit_entity ON platform.audit_logs (entity_schema, entity_table, entity_id, created_at DESC);

-- =============================================================================
-- PARTITIONING TEMPLATES (production — ayrı migration ile aktive edilir)
-- =============================================================================

/*
-- Aylık partition: audit_logs (milyonlarca satır)
CREATE TABLE platform.audit_logs_partitioned (
  LIKE platform.audit_logs INCLUDING ALL
) PARTITION BY RANGE (created_at);

CREATE TABLE platform.audit_logs_2026_05
  PARTITION OF platform.audit_logs_partitioned
  FOR VALUES FROM ('2026-05-01') TO ('2026-06-01');

-- orders: yıllık veya aylık partition
CREATE TABLE commerce.orders_partitioned (
  LIKE commerce.orders INCLUDING ALL
) PARTITION BY RANGE (created_at);
*/

COMMENT ON INDEX catalog.idx_products_search_gin IS 'Full-text ürün araması — Trendyol arama çekirdeği';
