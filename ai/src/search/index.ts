import type { SearchDocument } from './types.js'
import { getCatalog } from '../gateway/services/catalog.service.js'
import { loadProductsModule } from '../shared/loadProducts.js'

const CATEGORY_NAMES: Record<string, string> = {
  'bal-pekmez': 'Bal & Pekmez',
  'zeytin-zeytinyagi': 'Zeytinyağı & Zeytin',
  'peynir-sut': 'Peynir & Süt',
  'kuruyemis-tahil': 'Kuruyemiş & Tahıl',
  'recel-tursu': 'Reçel & Turşu',
  'baharat-ot': 'Baharat & Ot',
  'el-yapimi-makarna': 'El Yapımı Makarna',
}

const SELLERS = [
  { id: 's-rize', name: 'Rize Yayla Kooperatifi', regions: ['Rize'] },
  { id: 's-ege', name: 'Ege Zeytin Atölyesi', regions: ['Muğla', 'Ayvalık'] },
  { id: 's-anadolu', name: 'Anadolu Kadın Kooperatifi', regions: ['Kayseri', 'Antep', 'Giresun'] },
  { id: 's-trakya', name: 'Trakya Doğal Ürünler', regions: ['Edirne', 'Çanakkale'] },
]

let documents: SearchDocument[] | null = null

function pickSeller(region: string) {
  return SELLERS.find((s) => s.regions.some((r) => region.includes(r) || r.includes(region))) ?? SELLERS[2]
}

function inferVariants(name: string, price: number): string[] {
  const v = ['Standart']
  if (name.toLowerCase().includes('bal')) v.push('500g', '1kg')
  if (name.toLowerCase().includes('zeytin')) v.push('500ml', '1L')
  if (price < 150) v.push('Ekonomik boy')
  return [...new Set(v)]
}

export async function buildSearchIndex(): Promise<SearchDocument[]> {
  if (documents) return documents

  const mod = await loadProductsModule()
  const products = mod.PRODUCTS as Array<{
    id: string
    slug: string
    name: string
    description: string
    category: string
    region: string
    price: number
    rating: number
    reviewCount: number
    stock: number
    featured?: boolean
    images: string[]
    discountPercent?: number
    originalPrice?: number
    organic?: boolean
  }>

  const catalog = await getCatalog()
  const tagMap = new Map(catalog.map((c) => [c.id, c.tags]))

  documents = products.map((p, idx) => {
    const hash = p.id.split('').reduce((a, c) => a + c.charCodeAt(0), 0)
    const seller = pickSeller(p.region)
    const discount = p.featured && p.stock > 0 ? 10 + (hash % 6) : 0
    const originalPrice = discount > 0 ? Math.round(p.price / (1 - discount / 100)) : undefined

    return {
      id: p.id,
      slug: p.slug,
      name: p.name,
      description: p.description,
      category: p.category,
      categoryName: CATEGORY_NAMES[p.category] ?? p.category,
      region: p.region,
      price: p.price,
      originalPrice,
      rating: p.rating,
      reviewCount: p.reviewCount,
      stock: p.stock,
      inStock: p.stock > 0,
      image: p.images[0],
      tags: tagMap.get(p.id) ?? [],
      sellerId: seller.id,
      sellerName: seller.name,
      variants: inferVariants(p.name, p.price),
      campaign: discount > 0 || p.featured === true,
      campaignLabel: discount > 0 ? `%${discount} indirim` : undefined,
      sponsored: hash % 5 === 0 && p.stock > 0,
      sponsoredBid: 0.3 + (hash % 7) * 0.05,
      organic: (tagMap.get(p.id) ?? []).includes('organik') || hash % 3 === 0,
      featured: Boolean(p.featured),
      createdAt: `2026-0${(idx % 6) + 1}-15`,
    }
  })

  return documents
}

export function getIndexSnapshot(): SearchDocument[] {
  return documents ?? []
}
