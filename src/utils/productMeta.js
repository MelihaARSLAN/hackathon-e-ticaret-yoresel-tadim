/** Ürünlere premium rozet / indirim meta verisi ekler (mevcut veriyi bozmaz) */
export function enrichProduct(product) {
  const hash = product.id.split('').reduce((a, c) => a + c.charCodeAt(0), 0)
  const discountPercent =
    product.discountPercent ??
    (product.featured && product.stock > 0 ? 10 + (hash % 6) : 0)
  const originalPrice =
    product.originalPrice ??
    (discountPercent > 0
      ? Math.round(product.price / (1 - discountPercent / 100))
      : null)

  return {
    ...product,
    discountPercent,
    originalPrice,
    organic: product.organic ?? hash % 3 === 0,
    producerVerified: product.producerVerified ?? true,
    producerName: product.producerName ?? `${product.region} Kooperatifi`,
    deliveryDays: product.deliveryDays ?? 2 + (hash % 3),
    lowStock: product.stock > 0 && product.stock <= 8,
  }
}

export function getDisplayProducts(products) {
  return products.map(enrichProduct)
}
