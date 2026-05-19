import { z } from 'zod'

export const chatBodySchema = z.object({
  message: z.string().min(1).max(2000),
  sessionId: z.string().uuid().optional(),
  stream: z.boolean().optional().default(true),
})

export const searchBodySchema = z.object({
  query: z.string().min(1).max(500),
  limit: z.coerce.number().int().min(1).max(20).optional().default(8),
})

export const boxBodySchema = z.object({
  budget: z.coerce.number().min(100).max(5000).optional(),
  people: z.coerce.number().int().min(1).max(12).optional(),
  diet: z.enum(['vegan', 'glutensiz']).optional(),
  preference: z.string().max(500).optional(),
  cartProductIds: z.array(z.string()).optional(),
  favoriteIds: z.array(z.string()).optional(),
  viewedIds: z.array(z.string()).optional(),
})
