-- =============================================================================
-- Logical schemas — bounded context ayrımı (Amazon/Trendyol ölçeği)
-- =============================================================================

CREATE SCHEMA IF NOT EXISTS auth;
CREATE SCHEMA IF NOT EXISTS catalog;
CREATE SCHEMA IF NOT EXISTS inventory;
CREATE SCHEMA IF NOT EXISTS commerce;
CREATE SCHEMA IF NOT EXISTS marketing;
CREATE SCHEMA IF NOT EXISTS engagement;
CREATE SCHEMA IF NOT EXISTS platform;

COMMENT ON SCHEMA auth IS 'Kimlik doğrulama ve yetkilendirme (RBAC)';
COMMENT ON SCHEMA catalog IS 'Ürün kataloğu, kategori, marka, varyant';
COMMENT ON SCHEMA inventory IS 'Depo, stok, rezervasyon';
COMMENT ON SCHEMA commerce IS 'Sipariş, ödeme, iade, komisyon';
COMMENT ON SCHEMA marketing IS 'Kupon ve kampanya motoru';
COMMENT ON SCHEMA engagement IS 'Yorum, soru-cevap, favoriler';
COMMENT ON SCHEMA platform IS 'Bildirim, audit, AI log, arama geçmişi';
