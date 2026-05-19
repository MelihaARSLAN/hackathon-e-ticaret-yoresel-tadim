import type { Request, Response, NextFunction } from 'express'
import { z } from 'zod'
import { advancedSearch, autocomplete } from '../../search/engine.js'
import { semanticSearch } from '../services/rag.service.js'
import type { SearchFilters, SearchSort } from '../../search/types.js'

/** Legacy basit arama (header dropdown) */
export async function postSearch(req: Request, res: Response, next: NextFunction) {
  try {
    const query = String((req.body as { query?: string })?.query ?? '').trim()
    const limit = Number((req.body as { limit?: number })?.limit) || 8
    if (!query) return res.json({ query: '', results: [], aiPowered: false })
    const result = await semanticSearch(query, limit)
    res.json(result)
  } catch (e) {
    next(e)
  }
}

const filtersSchema = z.object({
  category: z.array(z.string()).optional(),
  region: z.array(z.string()).optional(),
  priceMin: z.coerce.number().optional(),
  priceMax: z.coerce.number().optional(),
  ratingMin: z.coerce.number().optional(),
  inStock: z.boolean().optional(),
  sellerId: z.array(z.string()).optional(),
  variant: z.array(z.string()).optional(),
  campaign: z.boolean().optional(),
  organic: z.boolean().optional(),
})

const searchBodySchema = z.object({
  query: z.string().max(500).optional(),
  filters: filtersSchema.optional(),
  sort: z
    .enum(['relevance', 'popular', 'rating', 'price_asc', 'price_desc', 'newest'])
    .optional(),
  page: z.coerce.number().int().min(1).optional(),
  pageSize: z.coerce.number().int().min(1).max(48).optional(),
  useAi: z.boolean().optional(),
})

export async function postAdvancedSearch(req: Request, res: Response, next: NextFunction) {
  try {
    const body = searchBodySchema.parse(req.body ?? {})
    const result = await advancedSearch({
      query: body.query,
      filters: body.filters as SearchFilters,
      sort: (body.sort ?? 'relevance') as SearchSort,
      page: body.page,
      pageSize: body.pageSize,
      useAi: body.useAi,
    })
    res.json(result)
  } catch (e) {
    next(e)
  }
}

export async function getAutocomplete(req: Request, res: Response, next: NextFunction) {
  try {
    const q = String(req.query.q ?? '').trim()
    const limit = Math.min(12, Number(req.query.limit) || 8)
    if (!q) return res.json({ suggestions: [] })
    const suggestions = await autocomplete(q, limit)
    res.json({ suggestions })
  } catch (e) {
    next(e)
  }
}
