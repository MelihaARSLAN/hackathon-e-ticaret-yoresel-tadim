/** Frontend kataloğu ile senkron ürün havuzu */
export type CatalogProduct = {
  id: string
  slug: string
  name: string
  category: string
  region: string
  price: number
  stock: number
  description: string
  images: string[]
  tags: string[]
}

const VEGAN_CATEGORIES = new Set([
  'bal-pekmez',
  'zeytin-zeytinyagi',
  'kuruyemis-tahil',
  'baharat-ot',
  'recel-tursu',
])

function inferTags(p: {
  name: string
  description: string
  category: string
}): string[] {
  const text = `${p.name} ${p.description}`.toLowerCase()
  const tags: string[] = []
  if (VEGAN_CATEGORIES.has(p.category)) tags.push('vegan', 'vejetaryen')
  if (p.category !== 'el-yapimi-makarna' && !text.includes('un ')) tags.push('glutensiz')
  if (text.includes('organik') || text.includes('doğal')) tags.push('organik')
  return tags
}

let catalogCache: CatalogProduct[] | null = null

export async function loadCatalog(): Promise<CatalogProduct[]> {
  if (catalogCache) return catalogCache
  const { loadProductsModule } = await import('../shared/loadProducts.js')
  const mod = await loadProductsModule()
  const products = mod.PRODUCTS as Array<{
    id: string
    slug: string
    name: string
    category: string
    region: string
    price: number
    stock: number
    description: string
    images: string[]
  }>
  catalogCache = products.map((p) => ({
    ...p,
    tags: inferTags(p),
  }))
  return catalogCache
}

/** Demo collaborative filtering etkileşimleri */
export const DEMO_INTERACTIONS = [
  { userId: 'demo', productId: 'p1', weight: 5 },
  { userId: 'demo', productId: 'p3', weight: 4 },
  { userId: 'demo', productId: 'p4', weight: 2 },
  { userId: 'u2', productId: 'p1', weight: 5 },
  { userId: 'u2', productId: 'p6', weight: 3 },
  { userId: 'u2', productId: 'p3', weight: 4 },
  { userId: 'u3', productId: 'p2', weight: 5 },
  { userId: 'u3', productId: 'p5', weight: 3 },
  { userId: 'u4', productId: 'p1', weight: 5 },
  { userId: 'u4', productId: 'p8', weight: 2 },
  { userId: 'u5', productId: 'p3', weight: 5 },
  { userId: 'u5', productId: 'p7', weight: 3 },
]
