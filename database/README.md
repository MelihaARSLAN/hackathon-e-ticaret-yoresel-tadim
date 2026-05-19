# Yöresel Tadım — PostgreSQL Pazaryeri Mimarisi

## Kurulum sırası

```bash
psql -U postgres -d yoresel_tadim -f database/00_extensions.sql
psql -U postgres -d yoresel_tadim -f database/01_schemas.sql
psql -U postgres -d yoresel_tadim -f database/02_core_auth.sql
psql -U postgres -d yoresel_tadim -f database/03_catalog.sql
psql -U postgres -d yoresel_tadim -f database/04_inventory.sql
psql -U postgres -d yoresel_tadim -f database/05_commerce.sql
psql -U postgres -d yoresel_tadim -f database/06_marketing.sql
psql -U postgres -d yoresel_tadim -f database/07_engagement.sql
psql -U postgres -d yoresel_tadim -f database/08_platform.sql
psql -U postgres -d yoresel_tadim -f database/09_indexes_partitioning.sql
psql -U postgres -d yoresel_tadim -f database/10_triggers.sql
```

## Şema bölgeleri

| Şema | Amaç |
|------|------|
| `auth` | Kimlik, RBAC |
| `catalog` | Ürün, kategori, marka, varyant |
| `inventory` | Depo, stok, rezervasyon |
| `commerce` | Sipariş, ödeme, iade, komisyon |
| `marketing` | Kupon, kampanya |
| `engagement` | Yorum, favori, Q&A |
| `platform` | Bildirim, audit, AI, arama |

## ER özeti (çok satıcılı)

```
users ──┬── user_roles ── roles ── role_permissions ── permissions
        ├── sellers ── stores ── products ── product_variants ── inventory
        ├── addresses
        └── orders ── seller_orders ── order_items
                              ├── payments / refunds
                              └── commission_ledger
```

Detaylı açıklama: `docs/DATABASE_ARCHITECTURE.md`
