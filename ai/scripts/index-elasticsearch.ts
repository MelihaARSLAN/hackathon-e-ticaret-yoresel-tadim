/**
 * Elasticsearch indeksleme: npm run index:es (ELASTICSEARCH_URL gerekli)
 */
import { buildSearchIndex } from '../src/search/index.js'
import { elasticsearchBulkIndex, isElasticsearchEnabled } from '../src/search/elasticsearch.js'

async function main() {
  if (!isElasticsearchEnabled()) {
    console.error('ELASTICSEARCH_URL tanımlı değil')
    process.exit(1)
  }
  const docs = await buildSearchIndex()
  const ok = await elasticsearchBulkIndex(docs)
  console.log(ok ? `Indexed ${docs.length} products` : 'Index failed')
  process.exit(ok ? 0 : 1)
}

main()
