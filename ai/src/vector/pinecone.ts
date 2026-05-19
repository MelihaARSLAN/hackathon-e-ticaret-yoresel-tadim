import { Pinecone } from '@pinecone-database/pinecone'
import { config } from '../config.js'

export type ProductVectorMetadata = {
  product_id: string
  title: string
  category_id: string
  price: number
  in_stock: boolean
  seller_id?: string
}

let pinecone: Pinecone | null = null

function getClient() {
  if (!pinecone) pinecone = new Pinecone({ apiKey: config.pineconeApiKey })
  return pinecone
}

export async function upsertProductVectors(
  items: { id: string; values: number[]; metadata: ProductVectorMetadata }[],
) {
  const index = getClient().index(config.pineconeIndex)
  await index.upsert(
    items.map((item) => ({
      id: item.id,
      values: item.values,
      metadata: item.metadata as Record<string, string | number | boolean>,
    })),
  )
}

export async function semanticProductSearch(params: {
  vector: number[]
  topK?: number
  filter?: Record<string, unknown>
}) {
  const index = getClient().index(config.pineconeIndex)
  const res = await index.query({
    vector: params.vector,
    topK: params.topK ?? 12,
    includeMetadata: true,
    filter: params.filter,
  })
  return res.matches ?? []
}
