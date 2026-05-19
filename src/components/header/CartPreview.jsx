import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useCart } from '../../context/CartContext'
import { formatPrice } from '../../utils/format'
export function CartPreview({ open, onClose, onOpenDrawer }) {
  const { lines, subtotal, freeShippingThreshold } = useCart()

  if (!open) return null

  const progress = Math.min(100, (subtotal / freeShippingThreshold) * 100)
  const remaining = Math.max(0, freeShippingThreshold - subtotal)

  return (
    <motion.div
      className="cart-preview"
      role="dialog"
      aria-label="Sepet önizleme"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 6 }}
    >
      {lines.length === 0 ? (
        <p className="cart-preview__empty">Sepetiniz boş</p>
      ) : (
        <>
          <ul className="cart-preview__list">
            {lines.slice(0, 3).map((l) => (
              <li key={l.productId}>
                <img src={l.product.images[0]} alt="" width={48} height={48} />
                <span>
                  <strong>{l.product.name}</strong>
                  <small>
                    {l.qty} × {formatPrice(l.product.price)}
                  </small>
                </span>
              </li>
            ))}
          </ul>
          {lines.length > 3 && (
            <p className="muted small">+{lines.length - 3} ürün daha</p>
          )}
          <p className="cart-preview__total">
            Ara toplam: <strong>{formatPrice(subtotal)}</strong>
          </p>
          {subtotal < freeShippingThreshold && (
            <p className="cart-preview__ship muted small">
              Ücretsiz kargo için {formatPrice(remaining)} daha ekleyin
            </p>
          )}
          <div className="shipping-progress" aria-hidden>
            <div className="shipping-progress__bar" style={{ width: `${progress}%` }} />
          </div>
        </>
      )}
      <div className="cart-preview__actions">
        <button type="button" className="btn btn--ghost btn--sm" onClick={onOpenDrawer}>
          Sepeti Gör
        </button>
        <Link
          to="/odeme"
          className="btn btn--primary btn--sm"
          onClick={onClose}
        >
          Ödemeye Geç
        </Link>
      </div>
    </motion.div>
  )
}
