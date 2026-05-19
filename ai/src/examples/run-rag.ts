/**
 * RAG chatbot — OPENAI_API_KEY + PINECONE_API_KEY + index gerekir
 */
import { createRagChatbot } from '../rag/chatbot.js'

async function main() {
  const bot = await createRagChatbot()
  const res = await bot.ask('Kahvaltı için doğal ürün önerir misin? Glutensiz olsun.')
  console.log('Cevap:', res.answer)
  console.log('Kaynak ürün id:', res.sources)
}

main().catch((e) => {
  console.error('RAG örneği (Pinecone kurulumu gerekir):', e.message)
})
