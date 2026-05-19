# Enterprise Admin Panel

## Erişim

- URL: `http://localhost:5173/admin`
- Giriş: `http://localhost:5173/admin/login`

### Demo hesaplar

| E-posta | Şifre | Rol |
|---------|-------|-----|
| admin@yoreseltadim.com | admin123 | platform_admin (tam erişim) |
| destek@yoreseltadim.com | destek123 | support_agent |

## Özellikler

| Modül | Route | API |
|-------|-------|-----|
| Dashboard analytics | `/admin` | `GET /api/admin/dashboard` |
| Canlı satış | Dashboard | `GET /api/admin/dashboard/live-sales` (15s poll) |
| Sipariş yönetimi | `/admin/orders` | `GET/PATCH /api/admin/orders` |
| İade yönetimi | `/admin/refunds` | `GET/PATCH /api/admin/refunds` |
| Satıcı onay | `/admin/sellers` | `GET/PATCH /api/admin/sellers` |
| Fraud detection | `/admin/fraud` | `GET/PATCH /api/admin/fraud` |
| Kullanıcı ban | `/admin/users` | `GET/PATCH .../ban` |
| Kampanyalar | `/admin/campaigns` | CRUD |
| Bannerlar | `/admin/banners` | CRUD |
| Rol & izinler | `/admin/roles` | RBAC |
| Destek ticket | `/admin/tickets` | `GET/PATCH` |
| CSV export | Tablo sayfaları | `GET /api/admin/export/:entity` |

## Güvenlik

- HMAC imzalı JWT benzeri token (`ADMIN_JWT_SECRET`)
- Her endpoint `requirePermission()` ile korunur
- Rate limit login: 10/dk

## Çalıştırma

```bash
cd ai && npm run api
npm run dev
```

Production: PostgreSQL şeması (`database/02_core_auth.sql`) ile store değiştirilir.
