import { embedTexts } from '../embeddings/openai.js'
import { config } from '../config.js'

async function main() {
  if (!config.openaiApiKey) {
    console.log('OPENAI_API_KEY gerekli')
    process.exit(1)
  }
  const vecs = await embedTexts([
    'Rize çiçek balı doğal',
    'Ayvalık soğuk sıkım zeytinyağı',
  ])
  console.log('Boyut:', vecs[0].length, 'Benzerlik örnek için cosineSimilarity kullanın')
}

main().catch(console.error)
