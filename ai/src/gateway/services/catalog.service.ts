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

function inferTags(p: { name: string; description: string; category: string }): string[] {
  const text = `${p.name} ${p.description}`.toLowerCase()
  const tags: string[] = []
  if (VEGAN_CATEGORIES.has(p.category)) tags.push('vegan', 'vejetaryen')
  if (p.category !== 'el-yapimi-makarna' && !text.includes('un ')) tags.push('glutensiz')
  if (text.includes('şekersiz') || text.includes('sekersiz')) tags.push('şekersiz')
  if (text.includes('organik') || text.includes('doğal')) tags.push('organik')
  if (text.includes('acı') || text.includes('aci') || text.includes('isot') || text.includes('biber'))
    tags.push('acılı')
  if (text.includes('kahvalt')) tags.push('kahvaltılık')
  if (['Rize', 'Trabzon', 'Artvin', 'Giresun'].some((r) => p.name.includes(r) || text.includes(r.toLowerCase())))
    tags.push('karadeniz')
  if (['Muğla', 'Ayvalık', 'Ege'].some((r) => text.includes(r.toLowerCase()))) tags.push('ege')
  return tags
}

let cache: CatalogProduct[] | null = null

export async function getCatalog(): Promise<CatalogProduct[]> {
  if (cache) return cache
  const { loadProductsModule } = await import('../../shared/loadProducts.js')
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
  cache = products.map((p) => ({ ...p, tags: inferTags(p) }))
  return cache
}

export function catalogSummaryForPrompt(products: CatalogProduct[], limit = 20) {
  return products
    .filter((p) => p.stock > 0)
    .slice(0, limit)
    .map((p) => ({
      id: p.id,
      name: p.name,
      region: p.region,
      category: p.category,
      price: p.price,
      tags: p.tags,
    }))
}
