# Gelişmiş Ürün Arama Mimarisi

Amazon / Trendyol seviyesinde hibrit arama: **autocomplete**, **typo tolerance**, **semantic (AI)**, **Elasticsearch**, **facet filtreler**, **ranking**, **sponsorlu ürünler** ve **önbellek**.

## Mimari Özet

```
┌─────────────┐     GET /autocomplete      ┌──────────────────┐
│  Header /   │ ─────────────────────────► │  AI Gateway      │
│  Products   │     POST /search/advanced  │  (Express)       │
└─────────────┘                            └────────┬─────────┘
                                                    │
                    ┌───────────────────────────────┼───────────────────────────────┐
                    ▼                               ▼                               ▼
            ┌───────────────┐              ┌───────────────┐              ┌───────────────┐
            │ In-memory     │              │ Elasticsearch │              │ Gemini        │
            │ index + typo  │              │ (opsiyonel)   │              │ (intent/query)│
            └───────────────┘              └───────────────┘              └───────────────┘
                    │                               │
                    └───────────────┬───────────────┘
                                    ▼
                            ┌───────────────┐
                            │ Ranking +     │
                            │ Cache (TTL)   │
                            └───────────────┘
```

## Özellikler

| Özellik | Açıklama | Dosya |
|---------|----------|-------|
| Autocomplete | Ürün, kategori, marka, popüler sorgu önerileri | `ai/src/search/engine.ts` → `autocomplete()` |
| Typo tolerance | Levenshtein + n-gram benzerliği | `ai/src/search/typo.ts` |
| Semantic search | Gemini ile sorgu genişletme / intent | `engine.ts` → `expandQueryWithAi()` |
| AI search | Doğal dil: "anneme hediye pekmez" | `POST /api/ai/search/advanced` + `useAi: true` |
| Elasticsearch | `ELASTICSEARCH_URL` varsa BM25 + filtreler | `ai/src/search/elasticsearch.ts` |
| Filtreler | Kategori, fiyat, varyant, stok, satıcı, kampanya, bölge | `SearchFiltersPanel.jsx` + `SearchFilters` type |
| Ranking | Text + popülerlik + rating + stok + kampanya + sponsor | `ai/src/search/ranking.ts` |
| Recommendation | `alsoBought` / benzer ürün skoru | `ranking.ts` → `recommendationBoost` |
| Sponsored | `sponsored: true` ürünler üst sıra + ayrı satır | `engine.ts` + `SearchResultCard` |
| Cache | SHA-256 anahtar, 45–120 sn TTL | `ai/src/search/cache.ts` |
| Performans | ES yoksa in-memory; cache hit <5ms tipik | `cache.ts`, `buildSearchIndex()` startup |

## API

### Autocomplete
```
GET /api/ai/search/autocomplete?q=bal&limit=8
```

Yanıt:
```json
{
  "suggestions": [
    { "type": "product", "text": "Karakovan Balı", "slug": "karakovan-bali", "meta": "₺450" },
    { "type": "category", "text": "Bal & Arı Ürünleri", "slug": "bal-ari", "meta": "Kategori" }
  ]
}
```

### Gelişmiş Arama
```
POST /api/ai/search/advanced
Content-Type: application/json

{
  "query": "organik pekmez",
  "page": 1,
  "pageSize": 24,
  "sort": "relevance",
  "useAi": true,
  "filters": {
    "category": ["pekmez"],
    "priceMin": 100,
    "priceMax": 500,
    "inStock": true,
    "onSale": true,
    "seller": ["yoresel-tadim"],
    "variants": ["500g"],
    "region": ["Marmara"]
  }
}
```

Yanıt alanları: `hits`, `facets`, `total`, `page`, `sponsored`, `intent`, `correctedQuery`, `tookMs`, `fromCache`.

## Ranking Formülü

```
finalScore =
  textScore      × 0.40   // BM25 / fuzzy match
+ popularity     × 0.15   // satış / görüntülenme
+ rating         × 0.15   // yıldız ortalaması
+ stockBoost     × 0.10   // stokta varsa
+ campaignBoost  × 0.10   // indirim / kampanya
+ sponsoredBoost × 0.10   // sponsorlu (etiketli)
+ recBoost       × 0.05   // öneri / benzerlik (opsiyonel contextProductId)
```

Sıralama modları: `relevance` | `price_asc` | `price_desc` | `rating` | `newest`.

## Elasticsearch (Opsiyonel)

```bash
docker compose -f docker-compose.search.yml up -d
cd ai && cp .env.example .env
# ELASTICSEARCH_URL=http://localhost:9200
npm run index:es
npm run api
```

Index mapping: `title^3`, `description`, `categoryName`, `tags`, `seller`, keyword filtreler.

## Frontend

| Dosya | Rol |
|-------|-----|
| `src/services/searchApi.js` | API client |
| `src/hooks/useAutocomplete.js` | Debounced autocomplete |
| `src/hooks/useAdvancedSearch.js` | URL sync + filtre state |
| `src/components/search/SearchFiltersPanel.jsx` | Facet UI |
| `src/components/search/SearchResultCard.jsx` | Hit kartı + sponsor rozeti |
| `src/pages/ProductsPage.jsx` | Ana arama sayfası |
| `src/components/search/SearchDropdown.jsx` | Header önerileri |

## Önbellek Stratejisi

- Anahtar: `query + filters + sort + page` SHA-256
- TTL: autocomplete 45s, arama 90s, AI intent 120s
- Production: Redis (`SEARCH_CACHE_REDIS_URL`) — şu an in-memory Map

## Güvenlik

- Rate limit: gateway middleware
- AI anahtarı yalnızca `ai/.env`
- Kullanıcı girdisi sanitize edilir (`sanitizeQuery`)

## Geliştirme

```bash
# Terminal 1 — AI API
cd ai && npm run api

# Terminal 2 — Frontend
npm run dev
```

Test: `http://localhost:5173/urunler?q=bal` — filtre paneli ve sponsorlu satır görünür.
