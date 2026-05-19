import { ChatOpenAI } from '@langchain/openai'
import { PineconeStore } from '@langchain/pinecone'
import { Pinecone as PineconeClient } from '@pinecone-database/pinecone'
import {
  ChatPromptTemplate,
  MessagesPlaceholder,
} from '@langchain/core/prompts'
import { createStuffDocumentsChain } from 'langchain/chains/combine_documents'
import { createRetrievalChain } from 'langchain/chains/retrieval'
import { OpenAIEmbeddings } from '@langchain/openai'
import { config, requireEnv } from '../config.js'

const SYSTEM = `Sen Yöresel Tadım müşteri asistanısın.
- Yalnızca verilen bağlam ve araç sonuçlarına dayan.
- Stok, fiyat, kargo süresi uydurma; emin değilsen "canlı kontrol ediyorum" de.
- Türkçe, sıcak ve güvenilir ton.
- Ürün önerirken nedenini 1 cümleyle açıkla.`

/**
 * LangChain RAG chatbot — Pinecone retriever + GPT
 * Production: streaming, conversation memory Redis, tool calling Product API
 */
export async function createRagChatbot() {
  requireEnv(['openaiApiKey', 'pineconeApiKey'])

  const embeddings = new OpenAIEmbeddings({
    model: config.embedModel,
    openAIApiKey: config.openaiApiKey,
  })

  const pinecone = new PineconeClient({ apiKey: config.pineconeApiKey })
  const vectorStore = await PineconeStore.fromExistingIndex(embeddings, {
    pineconeIndex: pinecone.index(config.pineconeIndex),
    textKey: 'text',
  })

  const retriever = vectorStore.asRetriever({ k: 6 })

  const llm = new ChatOpenAI({
    model: config.chatModel,
    temperature: 0.3,
    openAIApiKey: config.openaiApiKey,
  })

  const prompt = ChatPromptTemplate.fromMessages([
    ['system', SYSTEM],
    new MessagesPlaceholder('chat_history'),
    ['human', '{input}'],
  ])

  const combineDocsChain = await createStuffDocumentsChain({
    llm,
    prompt,
  })

  const chain = await createRetrievalChain({
    combineDocsChain,
    retriever,
  })

  return {
    async ask(input: string, chatHistory: { role: 'human' | 'ai'; content: string }[] = []) {
      const res = await chain.invoke({
        input,
        chat_history: chatHistory.map((m) => [m.role === 'human' ? 'human' : 'ai', m.content]),
      })
      return {
        answer: res.answer as string,
        sources: (res.context as { metadata?: { product_id?: string } }[])?.map(
          (d) => d.metadata?.product_id,
        ).filter(Boolean),
      }
    },
  }
}
