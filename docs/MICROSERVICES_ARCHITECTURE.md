# Yöresel Tadım — Enterprise Microservice Mimarisi

Amazon / Trendyol / Hepsiburada ölçeğinde **yüksek trafikli çok satıcılı pazaryeri** için referans mimari. Veritabanı şemaları (`database/`) ile uyumludur: `auth`, `catalog`, `commerce`, `marketing`, `engagement`, `platform`.

---

## 1. Sistem diyagramı (üst seviye)

```mermaid
flowchart TB
  subgraph Internet
    WEB[Web / Mobile App]
    SELLER[Seller Panel]
    ADMIN[Admin Panel]
  end

  subgraph Edge
    CDN[CloudFront / CDN]
    WAF[WAF + DDoS]
    LB[Layer 7 Load Balancer]
    GW[API Gateway Kong/AWS]
  end

  subgraph Mesh["Kubernetes Cluster (EKS/AKS)"]
    direction TB
    AUTH[Auth Service]
    USER[User Service]
    PROD[Product Service]
    SRCH[Search Service]
    CART[Cart Service]
    ORD[Order Service]
    PAY[Payment Service]
    REC[Recommendation Service]
    AI[AI Service]
    NOTIF[Notification Service]
    SELL[Seller Service]
    CAMP[Campaign Service]
    REV[Review Service]
  end

  subgraph Data
    PG[(PostgreSQL Primary)]
    PG_R[(Read Replicas)]
    REDIS[(Redis Cluster)]
    ES[(OpenSearch)]
    KAFKA[(Kafka)]
    S3[(Object Storage)]
  end

  subgraph Observability
    PROM[Prometheus]
    GRAF[Grafana]
    LOKI[Loki / ELK]
    TEMPO[Tempo / Jaeger]
  end

  WEB --> CDN --> WAF --> LB --> GW
  SELLER --> LB --> GW
  ADMIN --> LB --> GW

  GW --> AUTH & USER & PROD & SRCH & CART & ORD & PAY & REC & AI & NOTIF & SELL & CAMP & REV

  AUTH --> PG & REDIS
  USER --> PG & REDIS
  PROD --> PG_R & REDIS & S3 & KAFKA
  SRCH --> ES & REDIS & KAFKA
  CART --> REDIS
  ORD --> PG & KAFKA & REDIS
  PAY --> PG & KAFKA
  REC --> PG_R & REDIS & KAFKA
  AI --> PG_R & REDIS & KAFKA
  NOTIF --> PG & KAFKA & REDIS
  SELL --> PG & REDIS
  CAMP --> PG & REDIS
  REV --> PG & KAFKA

  AUTH & ORD & PAY -.-> PROM
  KAFKA -.-> LOKI
  GW -.-> TEMPO
```

### Katman özeti

| Katman | Bileşen | Görev |
|--------|---------|--------|
| **Edge** | CDN | Statik asset, ürün görselleri, edge cache |
| **Edge** | WAF | Bot, SQLi, rate abuse |
| **Edge** | LB | TLS termination, health check, AZ dağıtımı |
| **Edge** | API Gateway | Routing, auth verify, rate limit, request transform |
| **Compute** | K8s + microservices | İş mantığı, bağımsız ölçekleme |
| **Data** | PostgreSQL | Sistem kaynağı (CQRS: yazma primary, okuma replica) |
| **Data** | Redis | Sepet, oturum, cache, distributed lock |
| **Data** | Kafka | Olay akışı, async entegrasyon |
| **Data** | OpenSearch | Ürün arama, facet, autocomplete |
| **Observability** | Prometheus + Grafana + Loki + Jaeger | Metrik, log, trace |

---

## 2. Servis sorumlulukları ve sınırlar

| Servis | Sorumluluk | Sahip olduğu DB şeması | Senkron API | Async (Kafka topic) |
|--------|------------|------------------------|-------------|---------------------|
| **Auth Service** | Login, JWT, refresh, OAuth, MFA | `auth.users` (kimlik), token blacklist | `POST /auth/*` | `user.registered` |
| **User Service** | Profil, adresler, tercihler | `auth.addresses`, profil meta | `GET/PUT /users/*` | `address.updated` |
| **Product Service** | Katalog CRUD, varyant, stok okuma, görsel | `catalog.*`, `inventory.stock_levels` (read) | `GET/POST /products/*` | `product.published`, `stock.changed` |
| **Search Service** | Arama, filtre, autocomplete, sıralama | OpenSearch index (CDC) | `GET /search/*` | `catalog.product.changed` (consumer) |
| **Cart Service** | Sepet (guest + user), merge | Redis only | `GET/POST /cart/*` | `cart.abandoned` |
| **Order Service** | Checkout, sipariş, seller_orders, kargo | `commerce.*` | `POST /orders/*` | `order.created`, `order.paid` |
| **Payment Service** | PSP, 3DS, iade, idempotency | `commerce.payments`, `refunds` | `POST /payments/*` | `payment.captured`, `payment.failed` |
| **Recommendation Service** | Kişiselleştirilmiş liste, trending | `platform.recently_viewed` (read) | `GET /recommendations/*` | `order.completed` (consumer) |
| **AI Service** | “Yöresel kutu”, chatbot, öneri prompt | `platform.ai_recommendation_logs` | `POST /ai/*` | `ai.recommendation.generated` |
| **Notification Service** | Email, SMS, push, in-app | `platform.notifications` | `GET /notifications/*` | `order.shipped`, `payment.failed` (consumer) |
| **Seller Service** | Satıcı onboarding, mağaza, komisyon | `auth.sellers`, `stores` | `GET/POST /sellers/*` | `seller.approved` |
| **Campaign Service** | Kupon, kampanya, fiyat kuralı | `marketing.*` | `POST /campaigns/apply` | `campaign.started` |
| **Review Service** | Yorum, Q&A, moderasyon | `engagement.*` | `GET/POST /reviews/*` | `review.published` |
| **API Gateway** | Tek giriş, BFF aggregation (opsiyonel) | — | Tüm public routes | — |

**Altın kural:** Servisler **birbirinin tablosuna doğrudan yazmaz**. Cross-service veri **API** veya **event** ile alınır.

---

## 3. Servis ilişkileri

```mermaid
flowchart LR
  GW[API Gateway]

  GW --> AUTH
  GW --> USER
  GW --> PROD
  GW --> SRCH
  GW --> CART
  GW --> ORD
  GW --> PAY
  GW --> REC
  GW --> AI
  GW --> NOTIF
  GW --> SELL
  GW --> CAMP
  GW --> REV

  ORD -->|validate cart| CART
  ORD -->|reserve stock| PROD
  ORD -->|apply coupon| CAMP
  ORD -->|charge| PAY
  ORD -->|emit events| KAFKA[(Kafka)]

  PAY -->|update status| ORD
  CAMP -->|price rules| PROD
  SRCH -.->|index sync| PROD
  REC -->|read behavior| USER
  AI -->|product context| PROD
  AI -->|log| REC
  NOTIF -->|consume| KAFKA
  REV -->|verify purchase| ORD
```

### İletişim matrisi

| Kaynak → Hedef | Protokol | Örnek |
|----------------|----------|--------|
| Client → Gateway | HTTPS | `GET /api/v1/products` |
| Gateway → Auth | gRPC/HTTP | JWT doğrulama (introspection) |
| Order → Cart | gRPC (sync) | Checkout öncesi sepet doğrulama |
| Order → Product | gRPC | Stok rezervasyonu |
| Order → Campaign | HTTP | Kupon indirimi hesaplama |
| Order → Payment | gRPC | Ödeme başlatma |
| Product → Kafka | Async | `product.published` |
| Search ← Kafka | Async | Index güncelleme |
| Notification ← Kafka | Async | `order.shipped` email |
| Tüm servisler → Redis | TCP | Cache, lock, rate limit counter |

**Trendyol/Amazon pratiği:** Checkout yolu **senkron ve kısa** tutulur; bildirim, arama index, analytics **asenkron**.

---

## 4. Veri akışı (kritik senaryolar)

### 4.1 Ürün arama (yüksek QPS)

```
1. Client → CDN (statik) / API Gateway
2. Gateway → rate limit (Redis) → Search Service
3. Search Service → Redis (sorgu cache, 60s TTL)
4. Miss → OpenSearch (facet + sort)
5. Sonuç: product_id listesi → isteğe bağlı Product Service (detay hydrate, batch)
6. Response → CDN cache yok (kişisel değilse edge cache kısa TTL)
```

**Neden OpenSearch?** PostgreSQL FTS milyon SKU + facet + typo tolerance için yetersiz kalır; Trendyol arama cluster’ı ayrıdır.

### 4.2 Sepet → Ödeme → Sipariş (distributed transaction)

```mermaid
sequenceDiagram
  participant C as Client
  participant G as API Gateway
  participant Cart as Cart Service
  participant Camp as Campaign Service
  participant Ord as Order Service
  participant Prod as Product Service
  participant Pay as Payment Service
  participant K as Kafka

  C->>G: POST /checkout
  G->>Ord: create order (pending)
  Ord->>Cart: get cart snapshot
  Ord->>Camp: validate coupon
  Ord->>Prod: reserve stock (15 min)
  Ord->>Pay: authorize payment
  Pay-->>Ord: authorized
  Ord->>Ord: commit order (paid)
  Ord->>Prod: commit reservation
  Ord->>K: order.paid
  K-->>Notif: send confirmation
  K-->>Search: update sales rank (async)
```

**Saga pattern:** Her adımda compensating action tanımlı:
- Ödeme başarısız → stok rezervasyonu `release`
- Stok yok → ödeme `void` (başlatılmadan önce kontrol)

### 4.3 Katalog güncelleme → Arama index

```
Product Service → DB commit
              → Outbox table (aynı TX)
              → Debezium / polling publisher
              → Kafka: catalog.product.changed
              → Search Service consumer
              → OpenSearch bulk index
```

**Transactional Outbox:** Mesaj DB ile birlikte commit edilir; “DB yazıldı ama event gitmedi” riski kalkar.

### 4.4 AI “Yöresel Tadım Kutusu”

```
Client → AI Service (diyet, bütçe, kişi sayısı)
AI Service → Recommendation Service (candidate products)
AI Service → LLM (rank + açıklama metni)
AI Service → platform.ai_recommendation_logs
Response → JSON kutu
```

LLM çağrısı **async queue**’da da yapılabilir (uzun süren istekler için).

---

## 5. Ölçeklenebilirlik mantığı

### 5.1 Horizontal Pod Autoscaling (HPA)

| Servis | Metrik | Min | Max | Neden |
|--------|--------|-----|-----|--------|
| Search | CPU + RPS | 5 | 200 | En yüksek okuma trafiği |
| Product | CPU | 3 | 80 | PLP, PDP |
| Cart | Memory + RPS | 3 | 50 | Redis yoğun |
| Order | CPU + queue lag | 5 | 100 | Kampanya spike |
| Payment | CPU | 3 | 30 | PCI izolasyonu, daha az pod |
| Auth | CPU | 3 | 40 | Login spike (Black Friday) |
| Notification | Kafka lag | 2 | 60 | Batch email tüketici |

### 5.2 Veritabanı

- **Yazma:** Tek PostgreSQL primary (veya Citus shard — 100M+ sipariş/yıl)
- **Okuma:** 3–5 read replica; Product/Search/User okumaları replica’ya
- **Connection pooling:** PgBouncer (transaction mode), pod başına max 20 conn
- **Sharding (ileri faz):** `orders` → `user_id` hash; `products` → `seller_id` hash

### 5.3 Redis stratejisi

| Kullanım | Key pattern | TTL | Cluster |
|----------|-------------|-----|---------|
| Sepet | `cart:{userId}` | 30 gün | Evet |
| Oturum / JWT blacklist | `session:{jti}` | refresh süresi | Evet |
| Rate limit | `rl:{ip}:{route}` | 1 dk | Evet |
| Ürün detay | `product:{id}` | 5–15 dk | Evet |
| Kategori ağacı | `cat:tree` | 1 saat | Evet |
| Distributed lock | `lock:stock:{variantId}` | 30 sn | Redlock |

**Cache invalidation:** `product.updated` Kafka event → Redis DEL + CDN purge API.

### 5.4 Kafka

| Topic | Partition key | Retention |
|-------|---------------|-----------|
| `order.paid` | `order_id` | 30 gün |
| `catalog.product.changed` | `product_id` | 7 gün |
| `payment.captured` | `payment_id` | 90 gün |
| `notification.dispatch` | `user_id` | 3 gün |

Partition key = sıralı işlem garantisi (aynı sipariş olayları sıralı).

### 5.5 CDN

- Ürün görselleri: `cdn.yoreseltadim.com/products/{id}/{size}.webp`
- Immutable URL + uzun `Cache-Control`
- API responses: genelde **no CDN** (auth’lu); public kampanya banner hariç

---

## 6. Failover stratejileri

### 6.1 Bölge / Availability Zone

```
Region: eu-central-1 (Frankfurt — TR gecikmesi için iyi)
  AZ-a, AZ-b, AZ-c
  K8s node pool her AZ'de
  RDS Multi-AZ (otomatik failover ~60–120 sn)
  Redis: cluster + replica per shard
  Kafka: replication factor = 3, min.insync.replicas = 2
```

### 6.2 Servis seviyesi

| Bileşen | Failover | RTO hedefi |
|---------|----------|------------|
| API Gateway | Multi-instance + LB health check | < 30 sn |
| K8s pod | Liveness/readiness probe, restart | < 10 sn |
| PostgreSQL | Multi-AZ failover | < 2 dk |
| Redis | Sentinel / cluster auto-failover | < 30 sn |
| Kafka | Leader election | < 1 dk |
| OpenSearch | 3 master + replica shards | dakikalar |

### 6.3 Graceful degradation

| Arıza | Davranış |
|-------|----------|
| Search down | Product Service fallback: DB FTS veya “popüler ürünler” |
| Recommendation down | Statik “haftanın seçkileri” |
| AI down | Kural tabanlı kutu (kategori + bütçe filtresi) |
| Notification gecikme | Sipariş yine başarılı; email async retry |
| Payment PSP timeout | Idempotent retry; kullanıcıya “işlem devam ediyor” |

### 6.4 Circuit breaker (Istio / Resilience4j)

Order → Payment: 5 hata / 10 sn → open 30 sn → half-open probe.

---

## 7. Güvenlik mimarisi

```mermaid
flowchart TB
  subgraph ZeroTrust
    mTLS[mTLS - Service Mesh Istio]
    JWT[JWT Access + Refresh]
    RBAC[RBAC per service]
    RLS[DB Row Level Security - seller scope]
  end

  subgraph Secrets
    VAULT[HashiCorp Vault / AWS SM]
    ROTATE[Key rotation 90d]
  end

  subgraph Compliance
    PCI[PCI-DSS scope: Payment only]
    PII[PII encryption at rest]
    AUDIT[audit_logs immutable]
  end

  Client -->|TLS 1.3| WAF --> GW
  GW -->|verify JWT| AUTH
  mTLS --> AUTH & ORD & PAY
  PAY -->|tokenized card| PSP[Payment Provider]
  ORD --> RLS
```

| Katman | Uygulama |
|--------|----------|
| **Edge** | WAF, bot detection, geo block |
| **Gateway** | OAuth2/OIDC, JWT validation, scope claims (`customer`, `seller_admin`) |
| **Service mesh** | mTLS, network policy (namespace isolation) |
| **Auth** | Short-lived access token (15 dk), refresh rotation, `jti` blacklist Redis |
| **Payment** | Kart verisi DB’de yok; PCI scope yalnız Payment pod + PSP |
| **Seller isolation** | `seller_id` claim → Product/Order API filter; opsiyonel PostgreSQL RLS |
| **Secrets** | K8s External Secrets Operator → Vault |
| **Rate limiting** | Gateway: 100 req/dk/IP public; 1000 req/dk/auth user; Redis sliding window |
| **Audit** | Admin/seller kritik işlemler → `platform.audit_logs` |

---

## 8. Deployment yapısı

### 8.1 Docker

Her servis:
```
/services/order-service
  Dockerfile          # multi-stage: build → distroless/alpine
  src/
  k8s/
    deployment.yaml
    service.yaml
    hpa.yaml
```

Örnek imaj etiketi: `registry.yoreseltadim.com/order-service:1.4.2-sha-a1b2c3d`

### 8.2 Kubernetes (önerilen topoloji)

```
Namespaces:
  yoresel-prod-edge      # ingress, gateway
  yoresel-prod-apps      # microservices
  yoresel-prod-data      # operators: redis, kafka (veya managed)
  yoresel-prod-obs       # prometheus, grafana, loki

Ingress: NGINX / AWS ALB
Service Mesh: Istio (optional, recommended at scale)
```

**Deployment örneği (Order Service):**
- Replicas: 5 (min), HPA max 100
- Resources: requests 256Mi/250m CPU, limits 512Mi/500m
- Probes: `/health/live`, `/health/ready` (DB + Kafka check)
- `PodDisruptionBudget`: minAvailable 80%
- `topologySpreadConstraints`: AZ dengesi

### 8.3 CI/CD (GitHub Actions örneği)

```mermaid
flowchart LR
  PR[Pull Request] --> LINT[Lint + Unit Test]
  LINT --> BUILD[Docker Build]
  BUILD --> SCAN[Trivy SAST]
  SCAN --> PUSH[Push to ECR]
  PUSH --> STG[Deploy Staging]
  STG --> E2E[E2E Tests]
  E2E --> APPROVE[Manual Approve]
  APPROVE --> PROD[Blue-Green Prod]
```

| Aşama | Araç |
|-------|------|
| CI | GitHub Actions / GitLab CI |
| Registry | ECR / Harbor |
| CD | ArgoCD (GitOps) veya Flux |
| Staging | `staging.api.yoreseltadim.com` |
| Prod | Blue-green / canary (Flagger + Istio) |
| DB migration | Flyway job (init container, tek sefer) |

**GitOps:** `k8s/overlays/prod/kustomization.yaml` → ArgoCD sync; drift otomatik düzeltilir.

### 8.4 Ortamlar

| Ortam | Amaç | Veri |
|-------|------|------|
| dev | Geliştirici | Docker Compose, local Kafka |
| staging | QA, load test | Anonimleştirilmiş prod snapshot |
| prod | Canlı | Multi-AZ, managed services |

---

## 9. Rate limiting

| Seviye | Limit | Depolama |
|--------|-------|----------|
| Global IP | 300 req/dk | Redis @ Gateway |
| Login | 10 deneme / 15 dk / IP | Redis |
| Arama | 60 req/dk / user | Redis |
| Checkout | 5 req/dk / user | Redis |
| Seller API | 1000 req/dk / API key | Redis |

Algoritma: **sliding window** veya **token bucket** (Redis `INCR` + `EXPIRE` veya Lua script).

---

## 10. Monitoring, logging, tracing

### 10.1 Monitoring (Prometheus + Grafana)

| Metrik | Alert |
|--------|-------|
| `http_request_duration_p99` | > 2s 5 dk |
| `kafka_consumer_lag` | > 10.000 |
| `redis_memory_usage` | > 80% |
| `db_connection_pool_active` | > 90% |
| `payment_failure_rate` | > 5% 10 dk |
| `order_checkout_error_rate` | > 2% |

### 10.2 Logging (Loki / ELK)

- Format: **JSON structured** (`trace_id`, `user_id`, `service`)
- Correlation: `X-Request-Id` Gateway’den tüm servislere
- PII maskeleme: log’da email/telefon hash

### 10.3 Tracing (Jaeger / Tempo)

- OpenTelemetry SDK her serviste
- Kritik span: `checkout.saga` → child: cart, stock, payment

### 10.4 SLO örnekleri

| Servis | Availability | Latency p99 |
|--------|--------------|-------------|
| Search | 99.9% | < 300 ms |
| Product PDP | 99.9% | < 200 ms |
| Checkout | 99.95% | < 3 s |
| Payment | 99.99% | < 5 s |

---

## 11. API Gateway route haritası

| Prefix | Backend servis |
|--------|----------------|
| `/api/v1/auth/*` | Auth |
| `/api/v1/users/*` | User |
| `/api/v1/products/*` | Product |
| `/api/v1/search/*` | Search |
| `/api/v1/cart/*` | Cart |
| `/api/v1/orders/*` | Order |
| `/api/v1/payments/*` | Payment |
| `/api/v1/recommendations/*` | Recommendation |
| `/api/v1/ai/*` | AI |
| `/api/v1/notifications/*` | Notification |
| `/api/v1/sellers/*` | Seller |
| `/api/v1/campaigns/*` | Campaign |
| `/api/v1/reviews/*` | Review |

Gateway ayrıca **BFF** modunda mobil için tek `/api/v1/home` aggregate endpoint sunabilir (internal parallel call).

---

## 12. Yöresel Tadım front-end ile eşleme

| Mevcut React sayfa | Çağrılan servisler |
|--------------------|-------------------|
| Ana sayfa / Hero | Product, Campaign, Recommendation |
| Ürün listesi | Search (+ Product hydrate) |
| Ürün detay | Product, Review, Recommendation |
| Sepet drawer | Cart |
| Ödeme | Order, Payment, Campaign |
| AI kutu | AI, Recommendation |

---

## 13. Özet kararlar (büyük platformlarla uyum)

1. **Senkron sadece checkout kritik yolunda** — geri kalanı Kafka.
2. **Sepet Redis’te** — PostgreSQL’e yazılmaz (performans).
3. **Arama ayrı cluster** — OpenSearch + event sync.
4. **Çok satıcı** — Order Service `seller_orders` split (DB ile uyumlu).
5. **Idempotent ödeme** — Payment Service + `idempotency_key`.
6. **Gateway + mesh** — güvenlik ve gözlemlenebilirlik tek noktadan.
7. **K8s + GitOps** — günlük onlarca deploy, zero-downtime.

---

## 14. Sonraki adımlar

- [ ] `docker-compose.yml` (dev: gateway + 3 core service + kafka + redis + postgres)
- [ ] OpenAPI spec per service (`/api/v1/openapi.yaml`)
- [ ] Terraform modülleri (EKS, RDS, ElastiCache, MSK)
- [ ] Saga orchestration detayı (Order Service içi state machine)

Bu doküman canlı mimari referansıdır; implementasyon aşamasında servis başına repo veya monorepo (Nx/Turborepo) seçilebilir.
