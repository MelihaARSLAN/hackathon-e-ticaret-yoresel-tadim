# Yöresel Tadım — Enterprise Design System

Trendyol + Shopify + Amazon seviyesinde e-ticaret UI/UX rehberi ve Tailwind v4 bileşen kütüphanesi.

**Canlı önizleme:** `http://localhost:5173/design-system`

**Kod:** `src/components/ds/` · **Token'lar:** `src/styles/tailwind.css`

---

## 1. Design token'ları

### Renk sistemi (Color)

| Token | Kullanım |
|-------|----------|
| `brand-primary` | Ana CTA, logo, fiyat vurgusu |
| `brand-secondary` | Kampanya, indirim rozeti |
| `brand-accent` | Güven, organik, başarı |
| `surface-bg` | Sayfa zemini (#FAF6F0) |
| `surface-card` | Kart, modal |
| `text-primary` | Başlık, gövde |
| `text-secondary` | Meta, açıklama |
| `success` / `error` / `warning` | Toast, form hata |

**Psikoloji:** Toprak tonları (kahverengi, altın, yeşil) = doğallık, güven, premium yöresel marka.

### Tipografi (Typography)

| Sınıf | Font | Kullanım |
|-------|------|----------|
| `font-display` | Playfair Display | H1–H3, kampanya |
| `font-body` | Lora | Gövde, form, buton |
| `text-xs` → `text-5xl` | Ölçek | Hiyerarşi |

**Kural:** Sayfa başına en fazla 2 font ailesi; fiyat her zaman yüksek kontrast.

### Spacing (8px grid)

`spacing-1` (4px) → `spacing-24` (96px). Bileşen içi `gap-3/4`, bölümler arası `py-12`–`py-16`.

### Breakpoints

| Breakpoint | Min | Cihaz |
|------------|-----|-------|
| `sm` | 640px | Büyük telefon |
| `md` | 768px | Tablet |
| `lg` | 1024px | Laptop |
| `xl` | 1280px | Desktop |

**Mobil öncelik:** Önce 375px tasarım, sonra `md:` ve `lg:` ile genişlet.

### Animasyon

- `ease-premium` — sayfa geçişleri
- `animate-fade-in` / `animate-slide-up` — giriş
- `animate-shimmer` — skeleton
- Framer Motion — modal, drawer, toast

---

## 2. Bileşen sistemi

```jsx
import { Button, Card, Modal, Input, EmptyState, Skeleton, Badge } from '@/components/ds'
```

| Bileşen | Dosya | Özellikler |
|---------|-------|------------|
| Button | `ds/Button.jsx` | 6 variant, 3 size, loading, icon |
| Card | `ds/Card.jsx` | hover lift, header/footer |
| Modal | `ds/Modal.jsx` | portal, ESC, mobile bottom sheet |
| Form | `ds/Form.jsx` | Input, Select, Textarea, a11y label |
| Skeleton | `ds/Skeleton.jsx` | text, product card |
| EmptyState | `ds/EmptyState.jsx` | ikon + CTA |
| Toast | `ds/Toast.jsx` | success/error/warning |
| Badge | `ds/Badge.jsx` | sale, new, organic |

---

## 3. Dönüşüm optimizasyonu (CRO)

| Teknik | Uygulama |
|--------|----------|
| **Tek birincil CTA** | Sayfa başına 1 dominant `Button primary` |
| **Sosyal kanıt** | Yıldız, yorum sayısı, "X kişi inceledi" |
| **Aciliyet** | "Son 3 adet", düşük stok rozeti |
| **Fiyat çerçevesi** | Eski fiyat üstü çizili + yeni fiyat büyük |
| **Ücretsiz kargo eşiği** | Sepette progress bar (500₺) |
| **Exit intent** | Sepet terk → kupon hatırlatma |
| **AI kutu** | Kişiselleştirilmiş paket = AOV artışı |

---

## 4. Kullanıcı psikolojisi

- **Güven ilkesi:** Bilinmeyen marka → üretici hikayesi, bölge, sertifika
- **Kayıp korkusu (FOMO):** Sınırlı stok, kampanya süresi
- **Varsayılan etki:** Sepete 1 adet ön seçili
- **Çapa fiyat:** `originalPrice` ile indirim algısı
- **Paradoks of choice:** AI kutu = karar yorgunluğunu azaltır
- **Reciprocity:** İlk sipariş kuponu (YORESEL10)

---

## 5. Güven hissi (Trust)

- SSL / güvenli ödeme ikonları (checkout)
- Doğrulanmış üretici rozeti (`producerVerified`)
- Açık iade/kargo politikası linki
- Gerçek müşteri yorumları (isim + tarih)
- Canlı stok bilgisi (hallüsinasyon yok — AI guardrail)
- Tutarlı marka dili (sıcak, şeffaf)

---

## 6. Satış artıran UI teknikleri

1. **Sticky sepet CTA** (mobil alt bar + ürün detay)
2. **Cross-sell** — sepet çekmecesinde "Birlikte alınanlar"
3. **Mega menü** — kategori keşfi
4. **Semantik arama** — niyet + öneri metni
5. **Hızlı görünüm** — modal ile sürtünmesiz keşif
6. **Favoriler** — geri dönüş tetikleyici
7. **Kupon alanı** — görünür ama zorlamayan

---

## 7. Mobil UX

| Kural | Detay |
|-------|-------|
| Thumb zone | CTA alt 1/3 ekran |
| Min tap target | 44×44px |
| Bottom nav | Ana aksiyonlar (Ana, Ürünler, Sepet) |
| Modal | `items-end` → sheet hissi |
| Toast | `bottom-20` — nav üstü |
| Form | `input` font-size ≥ 16px (iOS zoom önleme) |
| Skeleton | Yavaş 3G'de layout shift yok |

---

## 8. Kullanım örneği

```jsx
<Card hover padding="md">
  <Badge variant="sale">%15</Badge>
  <CardTitle>Rize Çiçek Balı</CardTitle>
  <CardDescription>4.8 · 124 yorum · Rize</CardDescription>
  <CardFooter>
    <Button variant="primary" block leftIcon={ShoppingBag}>
      Sepete Ekle — 420 ₺
    </Button>
  </CardFooter>
</Card>
```

---

## 9. Geçiş stratejisi

Mevcut CSS (`index.css`, `premium.css`) ile **paralel** çalışır. Yeni sayfalar/bölümler `ds/` bileşenlerine geçirilebilir; kırılma yok.

**Öncelik sırası:** Checkout → ProductCard → Sepet → Header arama.
