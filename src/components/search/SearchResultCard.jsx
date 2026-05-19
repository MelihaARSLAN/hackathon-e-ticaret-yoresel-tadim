import { Link } from 'react-router-dom'
import { PRODUCTS } from '../../data/products'
import { ProductCard } from '../ProductCard'
import { enrichProduct } from '../../utils/productMeta'

/** API search hit → ProductCard */
export function SearchResultCard({ hit, sponsored = false }) {
  const base = PRODUCTS.find((p) => p.id === hit.id)
  if (!base) {
    return (
      <article className="search-hit-card">
        <Link to={`/urunler/${hit.slug}`}>
          <img src={hit.image} alt="" loading="lazy" />
          <h3>{hit.name}</h3>
          <p>{hit.price} ₺</p>
        </Link>
      </article>
    )
  }

  const product = enrichProduct({
    ...base,
    ...(sponsored ? { sponsored: true } : {}),
  })

  return (
    <div className={sponsored ? 'search-hit-card search-hit-card--sponsored' : 'search-hit-card'}>
      {sponsored && <span className="search-sponsored-badge">Sponsorlu</span>}
      <ProductCard product={product} />
    </div>
  )
}
