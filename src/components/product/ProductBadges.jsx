import { Badge } from '../ui/Badge'

export function ProductBadges({ product }) {
  const out = product.stock < 1
  return (
    <div className="product-card__badges">
      {product.discountPercent > 0 && !out && (
        <Badge variant="sale">%{product.discountPercent}</Badge>
      )}
      {out && <Badge variant="stock">Tükendi</Badge>}
      {!out && product.lowStock && (
        <Badge variant="stock">Son {product.stock}</Badge>
      )}
      {product.organic && <Badge variant="organic">Organik</Badge>}
      {product.producerVerified && (
        <Badge variant="producer">Üretici</Badge>
      )}
    </div>
  )
}
