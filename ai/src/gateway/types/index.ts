export type ChatRole = 'user' | 'model'

export type ChatMessage = {
  role: ChatRole
  content: string
  at: number
}

export type ProductHit = {
  productId: string
  slug: string
  name: string
  region: string
  price: number
  image: string
  score: number
  reason?: string
}

export type SearchResponse = {
  query: string
  intent: string
  suggestion: string
  results: ProductHit[]
  aiPowered: boolean
}

export type BoxItem = {
  productId: string
  slug: string
  name: string
  price: number
  image: string
  region: string
}

export type BoxResponse = {
  message: string
  items: BoxItem[]
  totalPrice: number
  budget: number
  profileLabel: string
}
