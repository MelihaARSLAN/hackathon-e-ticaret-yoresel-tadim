import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Heart, ShoppingCart, Star, Eye } from 'lucide-react'
import { useCart } from '../context/CartContext'
import { useFavorites } from '../context/FavoritesContext'
import { useToast } from '../context/ToastContext'
import { enrichProduct } from '../utils/productMeta'
import { formatPrice } from '../utils/format'
import { ProductBadges } from './product/ProductBadges'
import { Button } from './ui/Button'

export function ProductCard({ product: raw, onQuickView, index = 0 }) {
  const product = enrichProduct(raw)
  const { addItem } = useCart()
  const { toggle, isFavorite } = useFavorites()
  const { showToast } = useToast()
  const [adding, setAdding] = useState(false)
  const fav = isFavorite(product.id)
  const out = product.stock < 1

  const addToCart = async () => {
    if (out) {
      showToast('Bu ürün şu an stokta yok.', 'error')
      return
    }
    setAdding(true)
    await new Promise((r) => window.setTimeout(r, 400))
    const ok = addItem(product.id, 1)
    setAdding(false)
    showToast(
      ok ? 'Ürün sepete eklendi.' : 'Stok miktarını aşamazsınız.',
      ok ? 'success' : 'error',
    )
  }

  return (
    <motion.article
      className="product-card"
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ delay: index * 0.05, duration: 0.35 }}
    >
      <div className="product-card__media">
        <ProductBadges product={product} />
        <Link to={`/urunler/${product.slug}`} className="product-card__imglink">
          <img
            src={product.images[0]}
            alt={product.name}
            loading="lazy"
            decoding="async"
            width={400}
            height={400}
          />
        </Link>
        <motion.button
          type="button"
          className={`product-card__fav ${fav ? 'is-on' : ''}`}
          aria-pressed={fav}
          aria-label={fav ? 'Favorilerden çıkar' : 'Favorilere ekle'}
          whileTap={{ scale: 0.88 }}
          onClick={() => {
            toggle(product.id)
            showToast(
              fav ? 'Favorilerden çıkarıldı.' : 'Favorilere eklendi.',
              'info',
            )
          }}
        >
          <Heart size={18} fill={fav ? 'currentColor' : 'none'} />
        </motion.button>
        <button
          type="button"
          className="product-card__quick"
          onClick={() => onQuickView?.(product)}
          aria-label="Hızlı görünüm"
        >
          <Eye size={16} aria-hidden />
        </button>
      </div>
      <div className="product-card__body">
        <Link to={`/urunler/${product.slug}`} className="product-card__title">
          {product.name}
        </Link>
        <p className="product-card__meta">
          <span>{product.region}</span>
          <span className="product-card__rating" aria-label={`Puan ${product.rating}`}>
            <Star size={14} aria-hidden />
            {product.rating.toFixed(1)} ({product.reviewCount})
          </span>
        </p>
        <div className="product-card__row">
          <div className="product-card__prices">
            {product.originalPrice && (
              <span className="product-card__old">
                {formatPrice(product.originalPrice)}
              </span>
            )}
            <span className="product-card__price">{formatPrice(product.price)}</span>
          </div>
          <Button
            variant="accent"
            size="sm"
            loading={adding}
            disabled={out}
            onClick={addToCart}
            aria-label="Sepete ekle"
          >
            <ShoppingCart size={18} aria-hidden />
            Sepete
          </Button>
        </div>
      </div>
    </motion.article>
  )
}
