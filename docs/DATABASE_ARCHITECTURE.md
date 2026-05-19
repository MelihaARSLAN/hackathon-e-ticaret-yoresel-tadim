# Yöresel Tadım — Enterprise Pazaryeri PostgreSQL Mimarisi

Trendyol, Hepsiburada ve Amazon ölçeğinde bir **çok satıcılı (multi-vendor) pazaryeri** için tasarlanmış production-grade şema. SQL dosyaları: `database/00_*.sql` … `database/10_*.sql`.

---

## 1. Mimari prensipler

| Prensip | Uygulama | Neden (büyük şirketler) |
|---------|----------|-------------------------|
| **Bounded context** | 7 PostgreSQL şeması (`auth`, `catalog`, …) | Takımlar bağımsız deploy/migrate eder; Amazon “domain” ayrımı |
| **UUID PK** | `gen_random_uuid()` | Sharding, merge, güvenli public ID; sıra tahmini yok |
| **Soft delete** | `deleted_at TIMESTAMPTZ` | GDPR, geri yükleme, analitik; hard delete yalnızca arşiv job |
| **Audit timestamps** | `created_at`, `updated_at` + trigger | Operasyonel debug, SLA, dispute |
| **Normalization + denormalization** | 3NF çekirdek + snapshot JSONB | Sipariş satırında ürün snapshot → iade kanıtı (Trendyol standardı) |
| **Multi-vendor split** | `orders` → `seller_orders` → `order_items` | Tek checkout, çok satıcı sevkiyatı |
| **Stok güvenliği** | `stock_levels` + `stock_reservations` + `version` | Flash sale’de oversell önleme |
| **Komisyon defteri** | `commission_ledger` (append-only) | Satıcı hakediş ve muhasebe uyumu |

---

## 2. ER diyagramı (mantıksal)

```mermaid
erDiagram
  users ||--o{ user_roles : has
  roles ||--o{ user_roles : grants
  roles ||--o{ role_permissions : includes
  permissions ||--o{ role_permissions : defines

  users ||--o| sellers : owns
  sellers ||--o{ stores : operates
  sellers ||--o{ products : lists

  categories ||--o{ products : classifies
  brands ||--o{ products : brands
  products ||--o{ product_variants : has
  products ||--o{ product_images : shows
  product_variants ||--o{ stock_levels : stocked_in
  warehouses ||--o{ stock_levels : holds

  users ||--o{ orders : places
  orders ||--o{ seller_orders : splits
  seller_orders ||--o{ order_items : contains
  orders ||--o{ payments : pays
  payments ||--o{ refunds : refunds
  seller_orders ||--o{ cargo_tracking : ships

  coupons ||--o{ coupon_usages : used_on
  campaigns ||--o{ campaign_products : promotes

  products ||--o{ reviews : reviewed
  products ||--o{ questions_answers : discussed
  users ||--o{ favorites : saves
  users ||--o{ addresses : ships_to
```

---

## 3. Tablo envanteri ve alan gerekçeleri

### 3.1 AUTH

| Tablo | Amaç | Kritik alanlar |
|-------|------|----------------|
| **users** | Tüm kimlikler | `email` CITEXT, `status`, `password_hash` ayrı vault’a taşınabilir |
| **roles** | RBAC rol | `code` sistem sabiti: `platform_admin`, `seller_admin` |
| **permissions** | İnce yetki | `resource` + `action` → `catalog.product.publish` |
| **role_permissions** | M:N | Rol başına yetki seti |
| **user_roles** | Kullanıcıya rol | `scope_type` + `scope_id` → satıcı bazlı yetki |
| **sellers** | Pazaryeri satıcısı | `commission_rate` varsayılan; override `category_commission_rates` |
| **stores** | Satıcı vitrinleri | Çok markalı satıcı (Hepsiburada mağaza modeli) |
| **addresses** | Teslimat adresi | Siparişte JSON snapshot; bu tablo “güncel adres defteri” |

**Amazon/Trendyol neden RBAC?** Binlerce iç kullanıcı + satıcı paneli; her API endpoint permission check.

---

### 3.2 CATALOG

| Tablo | Amaç |
|-------|------|
| **categories** | `parent_id` + `ltree path` → alt kategori listeleme O(log n) |
| **brands** | Marka filtresi ve SEO |
| **products** | Satıcıya bağlı master ürün; `search_vector` GIN |
| **product_variants** | Gerçek SKU, fiyat, barkod; stok burada |
| **product_images** | CDN URL; variant veya ürün seviyesi |
| **product_attributes** | Özellik tanımı (Renk, Gramaj) |
| **product_attribute_values** | Ürün seviyesi özellik |
| **variant_attribute_values** | Varyant seviyesi (S, M, L) |

**Çoklu varyant:** Tek `products` kaydı, N `product_variants`. Sepete `variant_id` girer — Amazon ASIN/child SKU modeli.

---

### 3.3 INVENTORY

| Tablo | Amaç |
|-------|------|
| **warehouses** | Satıcı deposu veya platform FBA deposu (`is_platform`) |
| **stock_levels** | `(variant_id, warehouse_id)` unique; `quantity_reserved` checkout kilidi |
| **stock_reservations** | 15 dk checkout rezervasyonu; `expires_at` |

**Çoklu stok:** Aynı SKU İstanbul + Ankara deposunda ayrı satır. Sipariş en yakın depodan allocate edilir (uygulama katmanı).

**High traffic:** `UPDATE stock_levels SET version = version + 1 WHERE id = $1 AND version = $2` — optimistic locking.

---

### 3.4 COMMERCE

| Tablo | Amaç |
|-------|------|
| **orders** | Müşteri üst siparişi; tek ödeme |
| **seller_orders** | Satıcı alt siparişi; ayrı kargo, ayrı komisyon |
| **order_items** | Satır kalemi + `snapshot` JSONB |
| **payments** | `idempotency_key` çift çekim önleme |
| **refunds** | Kalem veya tam iade |
| **commission_ledger** | Satıcı hakediş hareketleri (immutable) |
| **category_commission_rates** | Kategori/satıcı komisyon override |
| **cargo_tracking** | Kargo event JSONB |

**Neden `seller_orders`?** Trendyol’da tek sepet, 3 satıcıdan 3 ayrı paket. Müşteri tek “sipariş no” görür; operasyon satıcı bazlı çalışır.

---

### 3.5 MARKETING

| Tablo | Amaç |
|-------|------|
| **coupons** | Kod, yüzde/sabit/ücretsiz kargo; `seller_id` NULL = platform |
| **coupon_rules** | JSONB kurallar: kategori, ilk sipariş, min tutar |
| **coupon_usages** | Kullanıcı başına limit takibi |
| **campaigns** | Flash sale, bundle; `priority` çakışma çözümü |
| **campaign_products** | Ürün/varyant bazlı promo fiyat |

---

### 3.6 ENGAGEMENT

| Tablo | Amaç |
|-------|------|
| **reviews** | `order_item_id` → verified purchase |
| **questions_answers** | `parent_id` ile Q&A ağacı; `is_seller_reply` |
| **favorites** | Soft delete ile wishlist analitiği |

---

### 3.7 PLATFORM

| Tablo | Amaç |
|-------|------|
| **notifications** | Çok kanallı bildirim kuyruğu |
| **ai_recommendation_logs** | Model versiyon, CTR, conversion |
| **search_history** | Kişiselleştirme + “son aramalar” |
| **recently_viewed** | Upsell / yeniden ziyaret |
| **audit_logs** | Compliance; partition ile ölçekleme |

---

## 4. Foreign key ilişki özeti

```
auth.users (1) ──< (N) auth.user_roles >── (N) auth.roles
auth.users (1) ──< (1) auth.sellers (1) ──< (N) auth.stores
auth.sellers (1) ──< (N) catalog.products (1) ──< (N) catalog.product_variants
catalog.product_variants (1) ──< (N) inventory.stock_levels >── (N) inventory.warehouses

auth.users (1) ──< (N) commerce.orders (1) ──< (N) commerce.seller_orders
commerce.seller_orders (1) ──< (N) commerce.order_items
commerce.orders (1) ──< (N) commerce.payments (1) ──< (N) commerce.refunds

marketing.coupons (1) ──< (N) marketing.coupon_usages >── commerce.orders
marketing.campaigns (1) ──< (N) marketing.campaign_products >── catalog.products
```

Tüm FK’lar **ON DELETE RESTRICT** (katalog/sipariş) veya **CASCADE** (galeri, kupon kuralı) ile veri bütünlüğü korunur.

---

## 5. Index stratejisi (yüksek trafik)

| Senaryo | Index | Tip |
|---------|-------|-----|
| Aktif ürün listesi | `(seller_id, status) WHERE deleted_at IS NULL` | B-tree partial |
| Kategori sayfası | `(category_id, published_at DESC)` | B-tree partial |
| Arama | `GIN(search_vector)` | Full-text |
| Sepet stok kontrolü | `(variant_id, warehouse_id)` | B-tree unique |
| Sipariş geçmişi | `(user_id, placed_at DESC)` | B-tree |
| Satıcı paneli | `(seller_id, status, created_at)` | B-tree |
| Okunmamış bildirim | `(user_id) WHERE read_at IS NULL` | Partial |
| Audit / arama log | `(created_at)` + **aylık partition** | BRIN / range |

**Partial index neden?** Soft-deleted satırlar index’i şişirmez; sorgular yalnızca “canlı” veriyi tarar.

---

## 6. Ölçeklenebilirlik (production)

### 6.1 Okuma/yazma ayrımı
- **Primary:** sipariş, stok, ödeme yazma
- **Read replica:** ürün listeleme, arama, raporlama
- **Redis:** sepet, oturum, rate limit (DB dışı)

### 6.2 Partitioning
- `platform.audit_logs` → aylık RANGE (`created_at`)
- `commerce.orders` → yıllık partition (10M+ sipariş/yıl)
- `platform.search_history` → 90 gün TTL + arşiv

### 6.3 Connection pooling
- PgBouncer (transaction mode) — 10k+ eşzamanlı API

### 6.4 Arama
- PostgreSQL FTS kısa vadede yeterli
- Amazon/Trendyol ölçeğinde **Elasticsearch/OpenSearch** sync (`products` CDC)

### 6.5 Caching
- Ürün detay: CDN + Redis (variant + fiyat)
- Kategori ağacı: materialized view veya Redis

### 6.6 Event-driven
- `orders` INSERT → Kafka → bildirim, komisyon, analytics
- Outbox pattern: `platform.outbox_events` (ileride eklenebilir)

---

## 7. Normalizasyon vs performans dengesi

| Normalize (3NF) | Denormalize (kontrollü) |
|-----------------|-------------------------|
| `products`, `variants`, `stock_levels` ayrı | `order_items.snapshot` JSONB |
| `commission_ledger` ayrı satırlar | `products.rating_avg` özet (trigger/job) |
| Kupon kuralları JSONB | `categories.path` materialized ltree |

**Kural:** Yazma doğruluğu normalize; okuma hızı için **özet alanlar** ve **snapshot** kullan. Amazon sipariş satırında ürün adı/fiyat dondurulur — fiyat sonradan değişse bile fatura tutarlı kalır.

---

## 8. Komisyon akışı

1. Sipariş ödendi → `order_items` için `commission_rate` (satıcı varsayılan veya kategori override)
2. `commission_amount = line_total * rate`
3. `commission_ledger` entry: `entry_type = 'sale'`
4. İade → `entry_type = 'refund'` (negatif net)
5. Haftalık payout → `entry_type = 'payout'`

Trendyol/Hepsiburada gelir modeli: platform komisyon + opsiyonel kargo/marka reklamı.

---

## 9. Güvenlik ve uyumluluk

- PII (`email`, `phone`) şifreleme at-rest (pgcrypto / app-level)
- `audit_logs` değiştirilemez (INSERT only role)
- Satıcı izolasyonu: RLS (Row Level Security) opsiyonel  
  `products.seller_id = current_setting('app.seller_id')`
- PCI: kart verisi **asla** DB’de; yalnızca `card_last_four`, PSP token

---

## 10. Dosya yapısı

```
database/
  00_extensions.sql      # uuid-ossp, citext, ltree
  01_schemas.sql
  02_core_auth.sql       # users, roles, sellers, stores, addresses
  03_catalog.sql         # products, variants, attributes, images
  04_inventory.sql       # warehouses, stock, reservations
  05_commerce.sql        # orders, payments, commission, cargo
  06_marketing.sql       # coupons, campaigns
  07_engagement.sql      # reviews, Q&A, favorites
  08_platform.sql        # notifications, AI, search, audit
  09_indexes_partitioning.sql
  10_triggers.sql
```

---

## 11. Sonraki adımlar (opsiyonel)

- [ ] Row Level Security politikaları
- [ ] `platform.outbox_events` (transactional outbox)
- [ ] Materialized view: `catalog.product_listing_mv`
- [ ] Read-only reporting şeması (data warehouse sync)
- [ ] Flyway/Liquibase migration versiyonlama

Bu mimari, **Yöresel Tadım** front-end’inizdeki çok satıcılı e-ticaret akışını backend’de güvenli ve ölçeklenebilir şekilde destekler.
