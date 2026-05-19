# Enterprise Security Architecture — Yöresel Tadım

Büyük ölçekli e-ticaret için savunma derinliği (defense in depth) mimarisi.

## Mimari Diyagram

```
                    [ Cloudflare / AWS WAF ]
                              │
                    [ DDoS Shield + Bot Fight ]
                              │
                    ┌─────────▼─────────┐
                    │   API Gateway     │
                    │  applySecurity()  │
                    └─────────┬─────────┘
                              │
     ┌────────────────────────┼────────────────────────┐
     ▼                        ▼                        ▼
 burstLimiter            wafMiddleware          botDetection
 globalLimiter           inputGuard             csrfProtection
     │                        │                        │
     └────────────────────────┼────────────────────────┘
                              ▼
              ┌───────────────────────────────┐
              │ auth │ admin │ seller │ ai  │
              │ JWT  │ RBAC  │ audit  │ pay │
              └───────────────────────────────┘
                              │
                    [ PostgreSQL — parametreli ]
                    [ Redis — refresh tokens ]
                    [ Vault — secrets ]
```

---

## 1. SQL Injection

### Tehdit
Saldırgan `'; DROP TABLE orders;--` gibi girdilerle veritabanını manipüle eder.

### Koruma

| Katman | Uygulama |
|--------|----------|
| ORM / parametreli sorgu | `$1, $2` placeholder — asla string birleştirme |
| Input validation | Zod şemaları (`gateway/validation/schemas.ts`) |
| WAF | `union select`, `drop table` pattern engeli |
| Input guard | `deepSanitize()` SQL imza taraması |

### Kod — parametreli sorgu

```typescript
// ai/src/security/db/safeQuery.ts
const { text } = buildParameterizedQuery('products', ['id', 'name', 'price'], {
  column: 'id',
  op: '=',
})
await pool.query(text, [productId]) // ✅ Güvenli

// ❌ ASLA:
// pool.query(`SELECT * FROM products WHERE id = '${productId}'`)
```

---

## 2. XSS (Cross-Site Scripting)

### Tehdit
Kötü niyetli script mağaza yorumu veya arama kutusuna gömülür.

### Koruma

| Katman | Uygulama |
|--------|----------|
| Output encoding | `escapeHtml()` — React varsayılan olarak escape eder |
| CSP | Helmet `Content-Security-Policy` |
| Input filter | `<script>`, `javascript:`, `onerror=` engeli |
| HttpOnly cookie | Token'lar JS ile okunamaz |

### Kod — frontend

```javascript
// src/lib/secureClient.js
export function escapeHtml(text) {
  const div = document.createElement('div')
  div.textContent = text
  return div.innerHTML
}
```

React'te: `{userComment}` — `dangerouslySetInnerHTML` kullanmayın.

---

## 3. CSRF (Cross-Site Request Forgery)

### Tehdit
Kullanıcı oturumu açıkken zararlı site sipariş/ödeme tetikler.

### Koruma

- `x-session-id` + `x-csrf-token` HMAC çifti
- `Origin` whitelist (`TRUSTED_ORIGINS`)
- Stateless API: `Authorization: Bearer` varsa CSRF atlanır
- `SameSite=Strict` cookie (production)

### Kod

```typescript
// ai/src/security/middleware/csrf.ts
// POST isteklerinde header doğrulama
headers: {
  'X-Session-Id': sessionId,
  'X-CSRF-Token': csrfToken,
}
```

---

## 4. DDoS

### Tehdit
Milyonlarca istek ile API'yi çökertme.

### Koruma

| Katman | Araç |
|--------|------|
| Edge | Cloudflare/AWS Shield |
| Burst limit | 50 istek / 10 sn (`burstLimiter`) |
| Global limit | 200 istek / dk (`globalLimiter`) |
| Timeout | 30 sn request timeout |
| Auto-scale | K8s HPA + CDN static |

### Kod

```typescript
// ai/src/security/rateLimits.ts
export const burstLimiter = rateLimit({ windowMs: 10_000, max: 50 })
export const globalLimiter = rateLimit({ windowMs: 60_000, max: 200 })
```

---

## 5. Brute Force

### Tehdit
Login endpoint'ine milyon şifre denemesi.

### Koruma

- `authLimiter`: 10 deneme / 15 dk
- Exponential backoff (production Redis)
- Account lockout + CAPTCHA (hCaptcha)
- Audit log: `auth.login_failed`

### Kod

```typescript
// ai/src/security/routes/auth.routes.ts
authSecurityRouter.post('/login', authLimiter, ...)
```

---

## 6. Token Theft

### Tehdit
XSS veya MITM ile access/refresh token çalınması.

### Koruma

| Önlem | Açıklama |
|-------|----------|
| Kısa access TTL | 15 dk (900 sn) |
| Refresh rotation | Her refresh'te yeni token, eski iptal |
| Reuse detection | Eski refresh tekrar kullanılırsa tüm family revoke |
| Ayrı secret | Access ve refresh farklı HMAC secret |
| HttpOnly + Secure | Cookie tabanlı taşıma |
| Binding | IP/User-Agent fingerprint (opsiyonel) |

### Refresh rotation akışı

```
Login → access + refresh (familyId=F1)
Refresh → yeni access + yeni refresh (F1, eski hash silinir)
Saldırgan eski refresh kullanır → REUSE_DETECTED → F1 tüm oturumlar iptal
```

### Kod

```typescript
// ai/src/security/refreshTokenStore.ts
export function rotateRefreshToken(presentedToken) {
  if (session.tokenHash !== tokenHash) {
    revokeFamily(familyId)
    return 'reuse_detected'
  }
  // ...
}
```

---

## 7. Sahte Ödeme İstekleri

### Tehdit
Saldırgan düşük tutarla yüksek değerli sipariş onaylatır.

### Koruma

- HMAC imza: `orderId|amount|currency|idempotencyKey|timestamp`
- Timestamp penceresi: ±5 dk
- Idempotency key — çift ödeme engeli
- Sunucu tarafı amount doğrulama (sipariş DB ile karşılaştır)
- `paymentLimiter` + audit log

### Kod

```typescript
// İstemci önce sign-intent alır (authenticated)
POST /api/payments/sign-intent
// Sonra imzalı charge
POST /api/payments/charge
{
  "orderId": "ord-123",
  "amount": 420,
  "idempotencyKey": "uuid",
  "timestamp": 1716123456789,
  "signature": "hex-hmac"
}
```

---

## 8. Bot Trafiği

### Tehdit
Scraper, fiyat botu, credential stuffing.

### Koruma

- Bot score hesaplama (UA, header eksikliği)
- `X-Bot-Score` response header
- Eşik üstü → 429 + CAPTCHA
- WAF scanner UA engeli (sqlmap, nikto)

### Kod

```typescript
// ai/src/security/middleware/botDetection.ts
if (score >= 0.7) res.status(429).json({ error: 'BOT_DETECTED' })
```

---

## 9. JWT Security

```typescript
// Access token payload
{ sub, role, permissions, type: 'access', exp, jti }

// ai/src/security/jwt.service.ts
createAccessToken(claims)  // 15 dk
verifyAccessToken(token)   // HMAC-SHA256
```

**Kurallar:**
- RS256 veya HS256 — secret min 32 byte
- `jti` ile token blacklist (logout)
- Asla localStorage'da uzun süre — sessionStorage + refresh tercih

---

## 10. RBAC

```typescript
// ai/src/security/rbac.ts
ROLE_PERMISSIONS = {
  customer: ['orders.own', 'profile.edit'],
  seller_admin: ['products.write', 'orders.read', ...],
  platform_admin: ['*'],
}

hasPermission(perms, 'orders.write')
requirePermission('payments.charge') // middleware
```

Veritabanı: `auth.roles`, `auth.permissions`, `auth.user_roles` (`database/02_core_auth.sql`)

---

## 11. Audit Logging

Immutable kayıt — `platform.audit_logs`:

```sql
INSERT INTO platform.audit_logs
  (actor_user_id, entity_schema, entity_table, entity_id, action, old_data, new_data, ip_address)
VALUES ($1, $2, $3, $4, $5, $6, $7, $8);
```

Runtime buffer: `ai/src/security/auditLog.ts`  
API: `GET /api/audit/logs` (JWT + `audit.read`)

---

## 12. Rate Limiting — Özet

| Limiter | Limit | Endpoint |
|---------|-------|----------|
| burst | 50/10s | Tüm API |
| global | 200/dk | Tüm API |
| auth | 10/15dk | `/api/auth/login` |
| payment | 20/dk | `/api/payments/*` |
| chat | 20/dk | `/api/ai/chat` |

---

## 13. WAF

**Uygulama katmanı:** `wafMiddleware` — path traversal, SQLi imzası, scanner UA  
**Edge (production):** Cloudflare OWASP ruleset, geo-block, challenge

---

## 14. Cloud Security

| Servis | Kullanım |
|--------|----------|
| AWS/GCP | VPC private subnet, DB no public IP |
| IAM | Least privilege — servis başına rol |
| KMS | JWT secret, DB password şifreleme |
| Secrets Manager | `GEMINI_API_KEY`, `JWT_*` |
| CloudTrail | API audit |
| WAF + Shield | DDoS L3/L7 |

---

## 15. Secrets Management

```bash
# .env ASLA commit edilmez
JWT_ACCESS_SECRET=<openssl rand -base64 48>
JWT_REFRESH_SECRET=<openssl rand -base64 48>
PAYMENT_HMAC_SECRET=<openssl rand -base64 48>
CSRF_SECRET=<openssl rand -base64 24>
```

Production:
- HashiCorp Vault / AWS Secrets Manager
- CI/CD inject — runtime fetch
- Secret rotation 90 günde bir

---

## API Endpoints

| Endpoint | Açıklama |
|----------|----------|
| `POST /api/auth/login` | Access + refresh token |
| `POST /api/auth/refresh` | Rotation |
| `POST /api/auth/logout` | Family revoke |
| `POST /api/payments/sign-intent` | Ödeme imzası üret |
| `POST /api/payments/charge` | HMAC doğrulamalı ödeme |
| `GET /api/audit/logs` | Audit kayıtları |

### Demo login

```
POST /api/auth/login
{ "email": "user@yoreseltadim.com", "password": "demo1234" }
```

---

## Dosya Haritası

```
ai/src/security/
├── applySecurity.ts      # Gateway'e uygula
├── jwt.service.ts
├── refreshTokenStore.ts  # Rotation + reuse
├── rbac.ts
├── auditLog.ts
├── sanitize.ts           # XSS + SQLi input
├── secrets.ts
├── rateLimits.ts
├── db/safeQuery.ts
├── middleware/
│   ├── waf.ts
│   ├── botDetection.ts
│   ├── csrf.ts
│   ├── paymentGuard.ts
│   ├── inputGuard.ts
│   ├── authJwt.ts
│   └── auditMiddleware.ts
└── routes/
    ├── auth.routes.ts
    ├── payment.routes.ts
    └── audit.routes.ts

src/lib/secureClient.js   # Frontend JWT + refresh
```

---

## Checklist (Production)

- [ ] `JWT_ACCESS_SECRET` / `JWT_REFRESH_SECRET` 32+ byte
- [ ] HTTPS zorunlu (HSTS)
- [ ] Cloud WAF aktif
- [ ] Redis refresh token store
- [ ] PostgreSQL audit partition
- [ ] Penetrasyon testi
- [ ] Dependency audit (`npm audit`)
- [ ] OWASP ZAP CI pipeline
