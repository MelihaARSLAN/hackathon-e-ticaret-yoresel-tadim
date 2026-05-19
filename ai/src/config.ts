export const config = {
  openaiApiKey: process.env.OPENAI_API_KEY ?? '',
  pineconeApiKey: process.env.PINECONE_API_KEY ?? '',
  pineconeIndex: process.env.PINECONE_INDEX ?? 'yoresel-products',
  chatModel: process.env.OPENAI_CHAT_MODEL ?? 'gpt-4o-mini',
  embedModel: process.env.OPENAI_EMBED_MODEL ?? 'text-embedding-3-small',
}

export function requireEnv(keys: (keyof typeof config)[]) {
  for (const k of keys) {
    if (!config[k]) throw new Error(`Missing env: ${k}`)
  }
}
