import { logger } from '../gateway/utils/logger.js'
import type { SearchDocument, SearchFilters, SearchHit } from './types.js'

/**
 * Elasticsearch adaptörü — ELASTICSEARCH_URL tanımlıysa kullanılır.
 * Production: index `yoresel-products`, mapping text+keyword+facet fields.
 */
const ES_URL = process.env.ELASTICSEARCH_URL ?? ''
const ES_INDEX = process.env.ELASTICSEARCH_INDEX ?? 'yoresel-products'

export function isElasticsearchEnabled(): boolean {
  return Boolean(ES_URL?.trim())
}

export async function elasticsearchSearch(params: {
  query: string
  filters: SearchFilters
  page: number
  pageSize: number
}): Promise<{ hits: SearchHit[]; total: number } | null> {
  if (!isElasticsearchEnabled()) return null

  try {
    const must: object[] = []
    if (params.query) {
      must.push({
        multi_match: {
          query: params.query,
          fields: ['name^3', 'description^2', 'tags', 'categoryName', 'region', 'sellerName'],
          fuzziness: 'AUTO',
          prefix_length: 1,
        },
      })
    }

    const filter: object[] = []
    if (params.filters.category?.length) {
      filter.push({ terms: { category: params.filters.category } })
    }
    if (params.filters.inStock) filter.push({ term: { inStock: true } })
    if (params.filters.priceMin != null || params.filters.priceMax != null) {
      filter.push({
        range: {
          price: {
            gte: params.filters.priceMin ?? 0,
            lte: params.filters.priceMax ?? 999999,
          },
        },
      })
    }
    if (params.filters.sellerId?.length) {
      filter.push({ terms: { sellerId: params.filters.sellerId } })
    }
    if (params.filters.campaign) filter.push({ term: { campaign: true } })

    const body = {
      from: (params.page - 1) * params.pageSize,
      size: params.pageSize,
      query: {
        bool: {
          must: must.length ? must : [{ match_all: {} }],
          filter,
        },
      },
    }

    const res = await fetch(`${ES_URL}/${ES_INDEX}/_search`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })

    if (!res.ok) throw new Error(`ES ${res.status}`)
    const data = (await res.json()) as {
      hits: { total: { value: number }; hits: { _source: SearchDocument; _score: number }[] }
    }

    const hits = data.hits.hits.map((h) => ({
      ...h._source,
      score: h._score,
    }))

    return { hits, total: data.hits.total.value }
  } catch (e) {
    logger.warn('Elasticsearch fallback to in-memory', { err: String(e) })
    return null
  }
}

/** İndeks oluşturma scripti için bulk upsert örneği */
export async function elasticsearchBulkIndex(docs: SearchDocument[]): Promise<boolean> {
  if (!isElasticsearchEnabled()) return false
  try {
    const lines = docs.flatMap((doc) => [
      JSON.stringify({ index: { _index: ES_INDEX, _id: doc.id } }),
      JSON.stringify(doc),
    ])
    const res = await fetch(`${ES_URL}/_bulk`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-ndjson' },
      body: `${lines.join('\n')}\n`,
    })
    return res.ok
  } catch {
    return false
  }
}
