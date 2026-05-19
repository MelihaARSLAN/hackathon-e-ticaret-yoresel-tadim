import { motion } from 'framer-motion'
import { Heart, LogIn, Package, UserRound } from 'lucide-react'
import { Link } from 'react-router-dom'

export function UserMenu({ open, onClose }) {
  if (!open) return null

  return (
    <motion.div
      className="user-menu"
      role="menu"
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 4 }}
    >
      <p className="user-menu__greet">Hoş geldiniz</p>
      <p className="user-menu__sub muted small">Demo hesap — giriş simülasyonu</p>
      <ul>
        <li>
          <button type="button" className="user-menu__item" role="menuitem">
            <UserRound size={18} aria-hidden />
            Profilim
          </button>
        </li>
        <li>
          <Link to="/urunler" className="user-menu__item" role="menuitem" onClick={onClose}>
            <Heart size={18} aria-hidden />
            Favorilerim
          </Link>
        </li>
        <li>
          <button type="button" className="user-menu__item" role="menuitem">
            <Package size={18} aria-hidden />
            Siparişlerim
          </button>
        </li>
      </ul>
      <button type="button" className="btn btn--primary btn--block btn--sm">
        <LogIn size={16} aria-hidden />
        Giriş Yap
      </button>
    </motion.div>
  )
}
