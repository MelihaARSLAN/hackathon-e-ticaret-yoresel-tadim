# Yöresel Tadım — AI Platform Mimarisi

Modern pazaryeri (Trendyol / Amazon ölçeğinde) için **AI Service** katmanı. Microservice dokümanı (`MICROSERVICES_ARCHITECTURE.md`) ve DB (`platform.ai_recommendation_logs`, `platform.search_history`) ile uyumludur.

---

## 1. Üst seviye mimari

```mermaid
flowchart TB
  subgraph Clients
    WEB[Web / Mobile]
    SELLER[Seller Panel]
  end

  subgraph Gateway
    API[API Gateway]
  end

  subgraph AIService["AI Service (K8s)"]
    ORCH[Orchestrator / LangChain]
    RAG[RAG Pipeline]
    REC[Recommendation Engine]
    MOD[Trust & Safety]
    MKT[Marketing AI]
    FCST[Forecasting]
  end

  subgraph Models
    OAI[OpenAI API GPT-4o-mini / GPT-4o]
    EMB[text-embedding-3-small]
  end

  subgraph Vector
    PC[(Pinecone)]
    PG[(PostgreSQL pgvector opsiyonel)]
  end

  subgraph Events
    KAFKA[Kafka]
    REDIS[Redis Feature Store]
  end

  WEB --> API --> AIService
  AIService --> OAI & EMB
  RAG --> PC
  REC --> PC & REDIS & PG
  AIService --> KAFKA
  MOD --> PG
```

### AI yetenek haritası

| Yetenek | Tip | Ana teknik | Çıktı |
|---------|-----|------------|--------|
| Chatbot | RAG + tool calling | LangChain, Pinecone | Doğal dil cevap + ürün kartları |
| Ürün önerisi | Hybrid recommender | CF + content + vector | `product_id[]` + skor |
| Dinamik fiyat | ML + kurallar | Talep elastikiyeti, LLM açıklama | `suggested_price` |
| Sahte yorum | Classification | Embedding benzerliği + GPT judge | `risk_score` |
| Kategori tahmini | Classification | Embedding NN veya zero-shot GPT | `category_id` |
| Ürün açıklaması | Generation | GPT + şablon | `description_html` |
| SEO açıklaması | Generation | GPT + keyword constraints | `meta_title`, `meta_description` |
| Müşteri segmenti | Clustering | RFM + K-means / embedding | `segment_label` |
| Kampanya önerisi | Rules + LLM | Satıcı KPI + GPT | kampanya taslağı |
| Satış tahmini | Time series | Prophet / moving avg + GPT özet | `forecast[]` |
| Churn | Classification | XGBoost / logistic + SHAP | `churn_probability` |

---

## 2. Recommendation engine mantığı

### 2.1 Üç sütun modeli (industry standard)

```
FinalScore = w1 * CF_score + w2 * CB_score + w3 * Vector_score + boost_rules
```

| Yöntem | Ne öğrenir | Güçlü | Zayıf |
|--------|------------|-------|-------|
| **Collaborative Filtering (CF)** | user × item etkileşim | “Benzer kullanıcılar bunu aldı” | Cold start (yeni ürün/kullanıcı) |
| **Content-Based (CB)** | Ürün özellikleri ↔ kullanıcı profili | Yeni ürün, kişisel tat | Filter bubble |
| **Vector / Semantic** | Embedding benzerliği | “Kestane balı” ≈ “yayla balı” | Maliyet, index güncelleme |

**Amazon:** item-item CF + session context.  
**Trendyol:** hybrid + real-time click stream.  
**Hepsiburada:** kategori + marka boost + kampanya.

### 2.2 Collaborative filtering (örnek mantık)

- **User-based:** Kullanıcı U’ya benzer kullanıcıların aldığı ürünler.
- **Item-based:** Sepetteki ürün P’ye “birlikte alınanlar” (co-occurrence matrix).
- **Matrix factorization (ALS):** Sparse `user_item` matrisini düşük rank çarpanlara ayırır.

Cold start çözümü: popülerlik + content + vector devreye girer.

### 2.3 Content-based

Kullanıcı vektörü = son N tıklanan ürün embedding’lerinin ortalaması.  
Aday ürünler = aynı kategori, benzer fiyat bandı, diyet etiketleri.

### 2.4 Vector search (semantic)

```
product_embedding = embed(title + description + attributes)
query_embedding = embed("glutensiz kahvaltılık seti")
results = pinecone.query(query_embedding, top_k=20, filter={category, in_stock})
```

**Semantic search vs keyword:** “Anadolu peyniri” → “tulum”, “ezine” eşleşir (anlam yakınlığı).

### 2.5 “Yöresel Tadım Kutusu” (mevcut özellik)

Kural motoru (diyet, bütçe, kişi sayısı) + vector aday havuzu + LLM gerekçe metni → `platform.ai_recommendation_logs`.

---

## 3. RAG chatbot mimarisi

```mermaid
sequenceDiagram
  participant U as User
  participant C as AI Service
  participant V as Pinecone
  participant L as LLM

  U->>C: "Trabzon tereyağı kaç günde gelir?"
  C->>C: embed(question)
  C->>V: similarity_search(k=8, filter=in_stock)
  V-->>C: chunks (FAQ, ürün, kargo politikası)
  C->>L: prompt + context + tools
  L-->>C: answer + optional product_ids
  C-->>U: stream response + cards
```

**Kaynaklar (chunk):** Ürün sayfaları, SSS, kargo/iade, üretici hikayeleri.  
**Guardrails:** Fiyat/stok için tool → Product Service (hallüsinasyon önleme).

---

## 4. Vector database (Pinecone)

| Index | Namespace | Vektör | Metadata |
|-------|-----------|--------|----------|
| `products` | `tr` | 1536 dim | `product_id`, `category_id`, `price`, `seller_id`, `in_stock` |
| `faq` | `support` | 1536 | `chunk_id`, `source` |
| `reviews` | `moderation` | 1536 | `review_id`, `product_id` |

**Güncelleme:** `catalog.product.changed` Kafka → embedding worker → upsert/delete.

**pgvector alternatifi:** Küçük ölçek / tek region; Pinecone yönetilen ölçek için.

---

## 5. Güvenlik ve maliyet

| Konu | Uygulama |
|------|----------|
| PII | Prompt’a ham TC/email koyma; hash veya redact |
| Rate limit | Kullanıcı başına 20 AI req/saat |
| Cache | Aynı ürün açıklama talebi → Redis 24h |
| Fallback | OpenAI down → kural tabanlı öneri |
| Observability | `ai_recommendation_logs`, LangSmith / OpenTelemetry |
| Maliyet | `gpt-4o-mini` routing; embedding batch; cache |

---

## 6. Kafka event’leri (AI tüketici/üretici)

| Topic | Producer | Consumer |
|-------|----------|----------|
| `catalog.product.published` | Product | Embedding indexer |
| `order.completed` | Order | CF matrix updater, segmentation |
| `review.submitted` | Review | Fake review detector |
| `ai.recommendation.generated` | AI | Analytics, A/B |

---

## 7. Kod örnekleri

Çalıştırılabilir TypeScript örnekleri: `ai/` klasörü.

```bash
# Terminal 1 — AI API (port 3001)
cd ai
Copy-Item .env.example .env   # Windows; GEMINI_API_KEY veya OPENAI_API_KEY
npm install
npm run api

# Terminal 2 — Frontend (Vite /api proxy → 3001)
cd ..
npm run dev
```

**Frontend entegrasyonu (aktif):**
- `POST /api/v1/ai/box` → Ana sayfa **Yöresel Tadım Kutusu** (`AiTasteBoxSection`)
- `POST /api/v1/ai/search` → Header arama (`SearchDropdown` + `useAiSearch`)
- `POST /api/v1/ai/chat` → Sağ alt **AI asistan** (`AiChatWidget`)
- Sepet / favori / son görüntülenen → kutu kişiselleştirmesi

Dosyalar:
- `src/embeddings/openai.ts` — embedding client
- `src/vector/pinecone.ts` — upsert & query
- `src/rag/chatbot.ts` — LangChain RAG
- `src/recommendations/hybrid.ts` — hybrid skor
- `src/moderation/fake-review.ts` — sahte yorum
- `src/catalog/category-predict.ts` — kategori
- `src/generation/product-copy.ts` — açıklama + SEO
- `src/pricing/dynamic-price.ts` — fiyat önerisi
- `src/marketing/segmentation.ts` — segment + kampanya
- `src/forecasting/sales-churn.ts` — tahmin iskeleti

---

## 8. Büyük platformlar neden böyle yapar?

| Pattern | Sebep |
|---------|--------|
| Ayrı AI Service | Model bağımsız deploy, GPU node, farklı SLO |
| Hybrid recommender | Tek yöntem cold start ve çeşitliliği çözemez |
| Vector + keyword | Arama kalitesi = gelir |
| RAG chatbot | Güncel politika/ürün; fine-tune her ürün için pahalı |
| Trust ML + LLM | Sahte yorum hukuki ve marka riski |
| Feature store (Redis) | Gerçek zamanlı kişiselleştirme |

Bu mimari, hackathon front-end’inizdeki **AI kutu** ve ilerideki **chatbot** için production yolunu tanımlar.
