import { generateProductDescription, generateSeoCopy } from '../generation/product-copy.js'
import { predictCategory } from '../catalog/category-predict.js'
import { suggestDynamicPrice, computeDemandScore } from '../pricing/dynamic-price.js'
import { rfmSegment, suggestCampaign } from '../marketing/segmentation.js'
import { movingAverageForecast, predictChurnScore } from '../forecasting/sales-churn.js'
import { config } from '../config.js'

async function main() {
  if (!config.openaiApiKey) {
    console.log('OPENAI_API_KEY yok — LLM örnekleri atlandı')
    return
  }

  const cat = await predictCategory(
    'Rize yayla çiçek balı 500g',
    'Filtresiz doğal bal',
    [
      { id: 'bal-pekmez', name: 'Bal & Pekmez', description: 'Bal ve pekmez' },
      { id: 'zeytin', name: 'Zeytinyağı', description: 'Zeytin ürünleri' },
    ],
  )
  console.log('Kategori:', cat)

  const copy = await generateProductDescription({
    title: 'Rize Çiçek Balı',
    category: 'Bal & Pekmez',
    region: 'Rize',
    attributes: { gramaj: '500g', hasat: '2025' },
  })
  console.log('Açıklama:', copy?.bullet_points)

  const seo = await generateSeoCopy({
    title: 'Rize Çiçek Balı',
    category: 'Bal',
    region: 'Rize',
    primary_keyword: 'çiçek balı',
  })
  console.log('SEO:', seo)

  const demand = computeDemandScore({
    views7d: 1200,
    sales7d: 45,
    cartAdds7d: 80,
    stockLevel: 32,
  })
  const price = await suggestDynamicPrice({
    currentPrice: 420,
    minPrice: 380,
    maxPrice: 480,
    demandScore: demand,
    productTitle: 'Rize Çiçek Balı',
  })
  console.log('Dinamik fiyat:', price)

  const segments = rfmSegment([
    { userId: 'u1', recencyDays: 5, frequency: 8, monetary: 4200 },
    { userId: 'u2', recencyDays: 90, frequency: 1, monetary: 250 },
  ])
  const campaign = await suggestCampaign({
    segment: segments[0].segment,
    topCategories: ['bal-pekmez', 'zeytin'],
    avgOrderValue: 380,
  })
  console.log('Kampanya:', campaign)

  console.log(
    'Satış tahmini:',
    movingAverageForecast(
      [
        { date: '2026-05-01', amount: 12000 },
        { date: '2026-05-02', amount: 13500 },
        { date: '2026-05-03', amount: 12800 },
      ],
      7,
    ),
  )

  console.log('Churn:', predictChurnScore({
    userId: 'u2',
    daysSinceLastOrder: 75,
    orders90d: 0,
    avgDaysBetweenOrders: 60,
    supportTickets90d: 1,
    emailOpenRate: 0.05,
  }))
}

main().catch(console.error)
