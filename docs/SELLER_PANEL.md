# Satıcı Paneli (Trendyol Tarzı)

## Erişim

- **Panel:** http://localhost:5173/seller
- **Giriş:** http://localhost:5173/seller/login

### Demo hesap

| E-posta | Şifre |
|---------|-------|
| seller@yoreseltadim.com | seller123 |

API kapalıyken otomatik **demo mod** devreye girer.

## Özellikler

| Modül | Route | Açıklama |
|-------|-------|----------|
| Mağaza özeti | `/seller` | KPI, canlı satış, hızlı linkler |
| Ürün yönetimi | `/seller/products` | CRUD, durum, fiyat |
| Varyantlar | `/seller/variants` | Gramaj/SKU stok |
| Stok | `/seller/stock` | Merkezi stok, düşük stok uyarısı |
| Siparişler | `/seller/orders` | Durum güncelleme |
| Kargo | `/seller/shipping` | Takip no, firma seçimi |
| Analiz | `/seller/analytics` | Canlı grafikler |
| Komisyon | `/seller/commissions` | Dönemsel raporlar |
| Kampanya | `/seller/campaigns` | İndirim kampanyası |
| Kupon | `/seller/coupons` | Kupon kodları |
| AI öneriler | `/seller/ai` | Fiyat, stok, kampanya tavsiyeleri |

## Mobil

- Alt sabit navigasyon (Özet, Ürün, Sipariş, Analiz, AI)
- Hamburger menü ile tam sidebar
- Responsive tablolar ve kart grid

## API

```
POST /api/seller/auth/login
GET  /api/seller/dashboard
GET  /api/seller/products
PATCH /api/seller/products/:id/stock
GET  /api/seller/orders
PATCH /api/seller/orders/:id
GET  /api/seller/ai/suggestions
```

## Çalıştırma

```bash
cd ai && npm run api
npm run dev
```
