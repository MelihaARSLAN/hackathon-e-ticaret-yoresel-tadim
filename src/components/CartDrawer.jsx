import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Minus, Plus, Trash2 } from 'lucide-react'
import { useCart } from '../context/CartContext'
import { useUi } from '../context/UiContext'
import { useToast } from '../context/ToastContext'
import { formatPrice } from '../utils/format'
import { PRODUCTS } from '../data/products'

export function CartDrawer() {
  const { cartOpen, closeCart } = useUi()
  const {
    lines,
    subtotal,
    shipping,
    discount,
    coupon,
    total,
    setQty,
    removeItem,
    applyCoupon,
    removeCoupon,
    freeShippingThreshold,
  } = useCart()
  const { showToast } = useToast()
  const [couponInput, setCouponInput] = useState('')
  const [removingId, setRemovingId] = useState(null)

  const progress = Math.min(100, (subtotal / freeShippingThreshold) * 100)
  const recommended = PRODUCTS.filter(
    (p) => !lines.some((l) => l.productId === p.id) && p.stock > 0,
  ).slice(0, 2)

  useEffect(() => {
    if (!cartOpen) return
    const onKey = (e) => {
      if (e.key === 'Escape') closeCart()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [cartOpen, closeCart])

  return (
    <AnimatePresence>
      {cartOpen && (
        <>
          <motion.button
            type="button"
            className="drawer-backdrop"
            aria-label="Sepeti kapat"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeCart}
          />
          <motion.aside
            className="cart-drawer"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cart-title"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 380, damping: 36 }}
          >
            <div className="cart-drawer__head">
              <h2 id="cart-title">Sepetim</h2>
              <button type="button" className="linkish" onClick={closeCart}>
                Kapat
              </button>
            </div>
            {lines.length === 0 ? (
              <p className="cart-drawer__empty">Sepetiniz henüz boş.</p>
            ) : (
              <ul className="cart-drawer__list">
                {lines.map((l) => (
                  <li
                    key={l.productId}
                    className={`cart-line ${removingId === l.productId ? 'cart-line--removing' : ''}`}
                  >
                    <img
                      src={l.product.images[0]}
                      alt=""
                      width={64}
                      height={64}
                      loading="lazy"
                    />
                    <div className="cart-line__info">
                      <p className="cart-line__name">{l.product.name}</p>
                      <p className="cart-line__price">{formatPrice(l.product.price)}</p>
                      <div className="cart-line__qty">
                        <button
                          type="button"
                          aria-label="Azalt"
                          onClick={() => setQty(l.productId, l.qty - 1)}
                        >
                          <Minus size={16} />
                        </button>
                        <span aria-live="polite">{l.qty}</span>
                        <button
                          type="button"
                          aria-label="Artır"
                          onClick={() => setQty(l.productId, l.qty + 1)}
                        >
                          <Plus size={16} />
                        </button>
                        <button
                          type="button"
                          className="cart-line__remove"
                          aria-label="Kaldır"
                          onClick={() => {
                            setRemovingId(l.productId)
                            window.setTimeout(() => {
                              removeItem(l.productId)
                              setRemovingId(null)
                            }, 280)
                          }}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
            {lines.length > 0 && subtotal < freeShippingThreshold && (
              <div className="cart-drawer__ship-hint">
                <p className="muted small">
                  Ücretsiz kargo için {formatPrice(freeShippingThreshold - subtotal)} kaldı
                </p>
                <div className="shipping-progress" aria-hidden>
                  <div
                    className="shipping-progress__bar"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            )}
            {recommended.length > 0 && lines.length > 0 && (
              <div className="cart-drawer__reco">
                <p className="muted small">Sepetinize ekleyin</p>
                <ul className="cart-preview__list">
                  {recommended.map((p) => (
                    <li key={p.id}>
                      <Link to={`/urunler/${p.slug}`} onClick={closeCart}>
                        {p.name} · {formatPrice(p.price)}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <div className="cart-drawer__summary">
              <div className="coupon-row">
                <input
                  type="text"
                  placeholder="Kupon: YORESEL10"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  aria-label="Kupon kodu"
                />
                <button
                  type="button"
                  className="btn btn--ghost btn--sm"
                  onClick={() => {
                    const r = applyCoupon(couponInput)
                    showToast(r.message, r.ok ? 'success' : 'error')
                  }}
                >
                  Uygula
                </button>
              </div>
              {coupon && (
                <p className="muted small">
                  {coupon.label}{' '}
                  <button type="button" className="linkish" onClick={removeCoupon}>
                    Kaldır
                  </button>
                </p>
              )}
              <div className="sum-row">
                <span>Ara toplam</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="sum-row">
                  <span>İndirim</span>
                  <span>-{formatPrice(discount)}</span>
                </div>
              )}
              <div className="sum-row">
                <span>Kargo</span>
                <span>
                  {shipping === 0 && subtotal > 0 ? 'Ücretsiz' : formatPrice(shipping)}
                </span>
              </div>
              <div className="sum-row sum-row--total">
                <span>Genel toplam</span>
                <span>{formatPrice(total)}</span>
              </div>
              <Link
                className="btn btn--primary btn--block"
                to="/odeme"
                onClick={closeCart}
              >
                Ödemeye Geç
              </Link>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}
