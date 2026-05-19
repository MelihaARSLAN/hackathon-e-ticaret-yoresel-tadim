export type SearchFilters = {
  category?: string[]
  region?: string[]
  priceMin?: number
  priceMax?: number
  ratingMin?: number
  inStock?: boolean
  sellerId?: string[]
  variant?: string[]
  campaign?: boolean
  organic?: boolean
}

export type SearchSort =
  | 'relevance'
  | 'popular'
  | 'rating'
  | 'price_asc'
  | 'price_desc'
  | 'newest'

export type SearchDocument = {
  id: string
  slug: string
  name: string
  description: string
  category: string
  categoryName: string
  region: string
  price: number
  originalPrice?: number
  rating: number
  reviewCount: number
  stock: number
  inStock: boolean
  image: string
  tags: string[]
  sellerId: string
  sellerName: string
  variants: string[]
  campaign: boolean
  campaignLabel?: string
  sponsored: boolean
  sponsoredBid: number
  organic: boolean
  featured: boolean
  createdAt: string
}

export type SearchHit = SearchDocument & {
  score: number
  matchReason?: string
  isSponsored?: boolean
}

export type FacetBucket = { value: string; label: string; count: number }

export type SearchFacets = {
  categories: FacetBucket[]
  regions: FacetBucket[]
  sellers: FacetBucket[]
  variants: FacetBucket[]
  priceRange: { min: number; max: number }
  inStockCount: number
  campaignCount: number
}

export type SearchResponse = {
  query: string
  hits: SearchHit[]
  sponsored: SearchHit[]
  facets: SearchFacets
  total: number
  page: number
  pageSize: number
  tookMs: number
  intent?: string
  suggestion?: string
  aiPowered: boolean
  cached: boolean
}

export type AutocompleteSuggestion = {
  type: 'product' | 'category' | 'query' | 'brand'
  text: string
  slug?: string
  productId?: string
  image?: string
  meta?: string
}
