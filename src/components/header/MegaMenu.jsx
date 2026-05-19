import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { CATEGORIES } from '../../data/categories'

export function MegaMenu({ open, onClose }) {
  if (!open) return null

  return (
    <motion.div
      className="mega-menu"
      role="menu"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 6 }}
      transition={{ duration: 0.22 }}
    >
      <div className="mega-menu__grid">
        {CATEGORIES.map((c) => (
          <Link
            key={c.id}
            to={`/urunler?kategori=${c.id}`}
            className="mega-menu__card"
            role="menuitem"
            onClick={onClose}
          >
            <span className="mega-menu__icon" aria-hidden>
              <c.Icon size={22} strokeWidth={1.5} />
            </span>
            <span>
              <strong>{c.name}</strong>
              <small>{c.description}</small>
            </span>
          </Link>
        ))}
      </div>
      <p className="mega-menu__foot muted small">
        Tüm ürünler doğrudan üreticiden · Soğuk zincir ve güvenli paketleme
      </p>
    </motion.div>
  )
}
