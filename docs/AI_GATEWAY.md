# Yöresel Tadım — Production AI Gateway (Gemini)

## Mimari

```
React (Frontend)  →  Vite /api proxy  →  Express Gateway (3001)  →  Gemini API
```

**API anahtarı yalnızca backend `ai/.env` içinde.** Frontend'e asla eklenmez.

## Kurulum

```powershell
cd ai
# Windows (PowerShell):
Copy-Item .env.example .env
# macOS / Linux:
# cp .env.example .env

# .env dosyasını açıp GEMINI_API_KEY=... ekleyin (Google AI Studio)
npm install
npm run api
```

Ayrı terminalde (proje **kök** klasöründe, `ai` içinde değil):

```powershell
cd "C:\Users\İnce Bilgisayar\Desktop\Hackthon e-ticaret sitesi"
npm run dev
```

Tarayıcıda terminalde yazan adresi açın:
- `http://localhost:5173/` veya port meşgulse `http://localhost:5174/`
- Açılmazsa `http://127.0.0.1:5173/` deneyin

## Endpoints

| Method | Path | Açıklama |
|--------|------|----------|
| GET | `/api/health` | Sağlık + Gemini durumu |
| POST | `/api/ai/chat` | SSE streaming sohbet |
| POST | `/api/ai/search` | RAG semantik arama |
| POST | `/api/ai/box` | AI Yöresel Tadım Kutusu |

Legacy: `/api/v1/ai/*` aynı router'a bağlı.

## Güvenlik

- Helmet, CORS, rate limit
- Zod validation
- Prompt injection filtresi
- Request timeout
- In-memory conversation TTL

## Frontend

- `src/services/aiApi.js` — proxy client
- `src/hooks/useAiChatStream.js` — SSE streaming
- `src/components/ai/AiChatWidget.jsx` — premium UI
