import { useEffect, useMemo, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { Heart, Minus, Plus, ShoppingCart, Star } from 'lucide-react'
import { getProductBySlug } from '../data/products'
import { CATEGORIES } from '../data/categories'
import { useCart } from '../context/CartContext'
import { useFavorites } from '../context/FavoritesContext'
import { useToast } from '../context/ToastContext'
import { useRecentlyViewed } from '../hooks/useRecentlyViewed'

const tabs = [
  { id: 'desc', label: 'Açıklama' },
  { id: 'story', label: 'Üretici Hikayesi' },
  { id: 'reviews', label: 'Yorumlar' },
]

export function ProductDetailPage() {
  const { slug } = useParams()
  const product = useMemo(() => getProductBySlug(slug), [slug])
  const [imgIdx, setImgIdx] = useState(0)
  const [tab, setTab] = useState('desc')
  const [qty, setQty] = useState(1)
  const { addItem } = useCart()
  const { toggle, isFavorite } = useFavorites()
  const { showToast } = useToast()
  const { trackView } = useRecentlyViewed()

  useEffect(() => {
    if (product?.id) trackView(product.id)
  }, [product?.id, trackView])

  if (!product) return <Navigate to="/404" replace />

  const catName =
    CATEGORIES.find((c) => c.id === product.category)?.name || 'Ürün'
  const fav = isFavorite(product.id)
  const out = product.stock < 1
  const maxBuy = Math.max(0, product.stock)

  const addToCart = () => {
    if (out) {
      showToast('Stokta yok.', 'error')
      return
    }
    const ok = addItem(product.id, qty)
    showToast(
      ok ? `${qty} adet sepete eklendi.` : 'Sepete eklenemedi.',
      ok ? 'success' : 'error',
    )
  }

  return (
    <div className="container product-detail">
      <nav className="breadcrumb" aria-label="Sayfa konumu">
        <Link to="/">Ana sayfa</Link>
        <span aria-hidden>/</span>
        <Link to="/urunler">Ürünler</Link>
        <span aria-hidden>/</span>
        <span aria-current="page">{product.name}</span>
      </nav>

      <div className="product-detail__grid">
        <div className="product-detail__gallery">
          <div className="product-detail__hero-img">
            <img
              src={product.images[imgIdx]}
              alt={product.name}
              loading="eager"
              decoding="async"
              width={720}
              height={720}
            />
          </div>
          {product.images.length > 1 && (
            <ul className="thumbs" role="list">
              {product.images.map((src, i) => (
                <li key={src}>
                  <button
                    type="button"
                    className={`thumbs__btn ${i === imgIdx ? 'is-active' : ''}`}
                    onClick={() => setImgIdx(i)}
                    aria-label={`Görsel ${i + 1}`}
                  >
                    <img src={src} alt="" loading="lazy" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div>
          <p className="product-detail__cat">{catName}</p>
          <h1 className="product-detail__title">{product.name}</h1>
          <p className="product-detail__region">{product.region}</p>
          <p className="product-detail__rating">
            <Star size={18} aria-hidden />
            <span>
              {product.rating.toFixed(1)} / 5 ({product.reviewCount} değerlendirme)
            </span>
          </p>
          <p className="product-detail__price">
            {product.price.toLocaleString('tr-TR')} ₺
          </p>
          <p className={`stock ${out ? 'stock--out' : ''}`}>
            {out ? 'Tükendi' : `Stokta ${product.stock} adet`}
          </p>

          <div className="product-detail__buy">
            <div className="qty" role="group" aria-label="Miktar">
              <button
                type="button"
                aria-label="Azalt"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                disabled={out}
              >
                <Minus size={18} />
              </button>
              <input
                type="number"
                min={1}
                max={maxBuy}
                value={qty}
                disabled={out}
                onChange={(e) => {
                  const v = Number(e.target.value)
                  if (Number.isNaN(v)) return
                  setQty(Math.min(maxBuy, Math.max(1, v)))
                }}
                aria-valuemin={1}
                aria-valuemax={maxBuy}
              />
              <button
                type="button"
                aria-label="Artır"
                onClick={() => setQty((q) => Math.min(maxBuy, q + 1))}
                disabled={out}
              >
                <Plus size={18} />
              </button>
            </div>
            <button
              type="button"
              className="btn btn--accent btn--lg"
              onClick={addToCart}
              disabled={out}
            >
              <ShoppingCart size={20} aria-hidden />
              Sepete Ekle
            </button>
            <button
              type="button"
              className={`btn btn--ghost btn--lg ${fav ? 'is-on' : ''}`}
              aria-pressed={fav}
              onClick={() => {
                toggle(product.id)
                showToast(
                  fav ? 'Favorilerden çıkarıldı.' : 'Favorilere eklendi.',
                  'info',
                )
              }}
            >
              <Heart size={20} fill={fav ? 'currentColor' : 'none'} aria-hidden />
              Favori
            </button>
          </div>
        </div>
      </div>

      <div className="tabs">
        <div
          className="tabs__list"
          role="tablist"
          aria-label="Ürün bilgileri"
        >
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              id={`tab-${t.id}`}
              aria-selected={tab === t.id}
              aria-controls={`panel-${t.id}`}
              className={`tabs__tab ${tab === t.id ? 'is-active' : ''}`}
              onClick={() => setTab(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>

        {tab === 'desc' && (
          <div
            role="tabpanel"
            id="panel-desc"
            aria-labelledby="tab-desc"
            className="tabs__panel"
          >
            <p>{product.description}</p>
          </div>
        )}
        {tab === 'story' && (
          <div
            role="tabpanel"
            id="panel-story"
            aria-labelledby="tab-story"
            className="tabs__panel"
          >
            <p>{product.producerStory}</p>
          </div>
        )}
        {tab === 'reviews' && (
          <div
            role="tabpanel"
            id="panel-reviews"
            aria-labelledby="tab-reviews"
            className="tabs__panel"
          >
            {product.reviews.length === 0 ? (
              <p>Henüz yorum yok; ilk değerlendiren siz olun.</p>
            ) : (
              <ul className="review-list">
                {product.reviews.map((r) => (
                  <li key={r.id} className="review">
                    <div className="review__head">
                      <strong>{r.user}</strong>
                      <span className="review__stars" aria-label={`${r.rating} yıldız`}>
                        {'★'.repeat(r.rating)}
                        {'☆'.repeat(5 - r.rating)}
                      </span>
                      <time dateTime={r.date}>{r.date}</time>
                    </div>
                    <p>{r.text}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
