import type { SearchDocument, SearchHit, SearchSort } from './types.js'

/**
 * Amazon / Trendyol hybrid ranking
 * score = w_text*BM25_like + w_pop*popularity + w_rate*rating + w_conv*CTR_proxy + sponsored_boost
 */
export function rankProducts(
  docs: { doc: SearchDocument; textScore: number }[],
  sort: SearchSort,
  query: string,
): SearchHit[] {
  const q = query.trim()
  const maxReviews = Math.max(...docs.map((d) => d.doc.reviewCount), 1)

  const scored = docs.map(({ doc, textScore }) => {
    const popularity = Math.log1p(doc.reviewCount) / Math.log1p(maxReviews)
    const ratingNorm = doc.rating / 5
    const stockBoost = doc.inStock ? 0.08 : -0.35
    const campaignBoost = doc.campaign ? 0.06 : 0
    const featuredBoost = doc.featured ? 0.04 : 0
    const discountBoost =
      doc.originalPrice && doc.originalPrice > doc.price
        ? Math.min(0.1, (doc.originalPrice - doc.price) / doc.originalPrice)
        : 0

    let score =
      textScore * 0.52 +
      popularity * 0.22 +
      ratingNorm * 0.12 +
      stockBoost +
      campaignBoost +
      featuredBoost +
      discountBoost

    if (doc.sponsored && q) score += doc.sponsoredBid * 0.15

    return {
      ...doc,
      score,
      matchReason: textScore > 0.8 ? 'yüksek eşleşme' : textScore > 0.4 ? 'ilgili' : undefined,
      isSponsored: doc.sponsored,
    } satisfies SearchHit
  })

  if (sort === 'price_asc') scored.sort((a, b) => a.price - b.price || b.score - a.score)
  else if (sort === 'price_desc') scored.sort((a, b) => b.price - a.price || b.score - a.score)
  else if (sort === 'rating') scored.sort((a, b) => b.rating - a.rating || b.score - a.score)
  else if (sort === 'popular') scored.sort((a, b) => b.reviewCount - a.reviewCount || b.score - a.score)
  else scored.sort((a, b) => b.score - a.score)

  return scored
}

/** Sponsored ürünleri organik sonuçlardan ayır — Trendyol Ads mantığı */
export function extractSponsored(hits: SearchHit[], max = 2): { organic: SearchHit[]; sponsored: SearchHit[] } {
  const sponsored = hits.filter((h) => h.sponsored && h.inStock).slice(0, max)
  const sponsoredIds = new Set(sponsored.map((s) => s.id))
  const organic = hits.filter((h) => !sponsoredIds.has(h.id))
  return { organic, sponsored: sponsored.map((s) => ({ ...s, isSponsored: true })) }
}
