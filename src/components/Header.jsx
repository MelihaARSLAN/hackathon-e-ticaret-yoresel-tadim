import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import { motion } from 'framer-motion'
import {
  ChevronDown,
  Menu,
  Search,
  ShoppingBag,
  UserRound,
  X,
} from 'lucide-react'
import { useCart } from '../context/CartContext'
import { useUi } from '../context/UiContext'
import { useDebounce } from '../hooks/useDebounce'
import { useSearchHistory } from '../hooks/useSearchHistory'
import { useAutocomplete } from '../hooks/useAutocomplete'
import { SearchDropdown } from './search/SearchDropdown'
import { MegaMenu } from './header/MegaMenu'
import { UserMenu } from './header/UserMenu'
import { CartPreview } from './header/CartPreview'
import { CATEGORIES } from '../data/categories'

export function Header() {
  const navigate = useNavigate()
  const { itemCount } = useCart()
  const { mobileNavOpen, toggleMobileNav, closeMobileNav, openCart } = useUi()
  const { history, addSearch, clearHistory } = useSearchHistory()

  const [scrolled, setScrolled] = useState(false)
  const [search, setSearch] = useState('')
  const [searchFocused, setSearchFocused] = useState(false)
  const [catOpen, setCatOpen] = useState(false)
  const [userOpen, setUserOpen] = useState(false)
  const [cartPreviewOpen, setCartPreviewOpen] = useState(false)

  const debouncedSearch = useDebounce(search, 280)
  const { suggestions, loading: searchLoading } = useAutocomplete(debouncedSearch, searchFocused)
  const headerRef = useRef(null)
  const catRef = useRef(null)
  const userRef = useRef(null)
  const cartRef = useRef(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setCatOpen(false)
        setUserOpen(false)
        setCartPreviewOpen(false)
        setSearchFocused(false)
        closeMobileNav()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [closeMobileNav])

  useEffect(() => {
    const onClick = (e) => {
      if (!catRef.current?.contains(e.target)) setCatOpen(false)
      if (!userRef.current?.contains(e.target)) setUserOpen(false)
      if (!cartRef.current?.contains(e.target)) setCartPreviewOpen(false)
      if (!headerRef.current?.querySelector('.site-header__search-wrap')?.contains(e.target)) {
        setSearchFocused(false)
      }
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [])

  const goSearch = (term) => {
    const q = term.trim()
    if (q) addSearch(q)
    setSearchFocused(false)
    closeMobileNav()
    navigate(q ? `/urunler?q=${encodeURIComponent(q)}` : '/urunler')
  }

  const onSearchSubmit = (e) => {
    e.preventDefault()
    goSearch(search)
  }

  const logoSize = scrolled ? 34 : 44

  return (
    <header
      ref={headerRef}
      className={`site-header ${scrolled ? 'site-header--scrolled' : ''}`}
      role="banner"
    >
      <motion.div className="site-header__inner">
        <button
          type="button"
          className="site-header__iconbtn site-header__iconbtn--menu"
          aria-expanded={mobileNavOpen}
          aria-controls="mobile-drawer"
          aria-label={mobileNavOpen ? 'Menüyü kapat' : 'Menüyü aç'}
          onClick={toggleMobileNav}
        >
          {mobileNavOpen ? <X size={22} /> : <Menu size={22} />}
        </button>

        <Link
          to="/"
          className="site-header__brand"
          onClick={closeMobileNav}
          aria-label="Yöresel Tadım ana sayfa"
        >
          <motion.span
            className="site-header__logo-mark"
            aria-hidden
            animate={{ width: logoSize, height: logoSize }}
            transition={{ type: 'spring', stiffness: 380, damping: 28 }}
          />
          <span className="site-header__wordmark">
            <span className="site-header__title">Yöresel Tadım</span>
            <span className="site-header__tagline">
              Toprağın Lezzetleri, Kapına Kadar
            </span>
          </span>
        </Link>

        <div
          className={`site-header__search-wrap ${searchFocused ? 'is-focused' : ''}`}
        >
          <form
            className="site-header__search"
            onSubmit={onSearchSubmit}
            role="search"
          >
            <label htmlFor="global-search" className="visually-hidden">
              Ürün ara
            </label>
            <input
              id="global-search"
              type="search"
              placeholder="Bal, zeytinyağı, peynir ara..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onFocus={() => setSearchFocused(true)}
              autoComplete="off"
              aria-expanded={searchFocused}
              aria-controls="search-dropdown"
            />
            <button type="submit" aria-label="Ara">
              <Search size={18} />
            </button>
          </form>
          <AnimatePresence>
            {searchFocused && (
              <SearchDropdown
                query={debouncedSearch}
                loading={searchLoading}
                history={history}
                visible
                suggestions={suggestions}
                onSelect={goSearch}
                onClearHistory={clearHistory}
              />
            )}
          </AnimatePresence>
        </div>

        <nav className="site-header__nav" aria-label="Ana menü">
          <motion.div className="site-header__dropdown" ref={catRef}>
            <button
              type="button"
              className="site-header__navlink site-header__navlink--button"
              aria-expanded={catOpen}
              aria-haspopup="true"
              onClick={() => {
                setCatOpen((v) => !v)
                setUserOpen(false)
                setCartPreviewOpen(false)
              }}
            >
              Kategoriler
              <ChevronDown
                size={16}
                className={catOpen ? 'rot-180' : ''}
                aria-hidden
              />
            </button>
            <AnimatePresence>
              {catOpen && <MegaMenu open onClose={() => setCatOpen(false)} />}
            </AnimatePresence>
          </motion.div>
          <NavLink to="/urunler" end className="site-header__navlink">
            Tüm Ürünler
          </NavLink>
        </nav>

        <div className="site-header__actions">
          <div className="site-header__action-wrap" ref={userRef}>
            <button
              type="button"
              className="site-header__iconbtn"
              aria-expanded={userOpen}
              aria-haspopup="true"
              aria-label="Hesabım"
              onClick={() => {
                setUserOpen((v) => !v)
                setCatOpen(false)
                setCartPreviewOpen(false)
              }}
            >
              <UserRound size={22} />
            </button>
            <AnimatePresence>
              {userOpen && <UserMenu open onClose={() => setUserOpen(false)} />}
            </AnimatePresence>
          </div>

          <div className="site-header__action-wrap" ref={cartRef}>
            <button
              type="button"
              className="site-header__iconbtn site-header__cartbtn"
              aria-expanded={cartPreviewOpen}
              aria-label={`Sepet, ${itemCount} ürün`}
              onClick={() => {
                closeMobileNav()
                if (itemCount > 0) {
                  setCartPreviewOpen((v) => !v)
                  setUserOpen(false)
                  setCatOpen(false)
                } else openCart()
              }}
              onMouseEnter={() => itemCount > 0 && setCartPreviewOpen(true)}
            >
              <ShoppingBag size={22} />
              {itemCount > 0 && (
                <span className="site-header__badge">{itemCount}</span>
              )}
            </button>
            <AnimatePresence>
              {cartPreviewOpen && itemCount > 0 && (
                <CartPreview
                  open
                  onClose={() => setCartPreviewOpen(false)}
                  onOpenDrawer={() => {
                    setCartPreviewOpen(false)
                    openCart()
                  }}
                />
              )}
            </AnimatePresence>
          </div>
        </div>
      </motion.div>

      <AnimatePresence>
        {mobileNavOpen && (
          <motion.div
            id="mobile-drawer"
            className="mobile-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Mobil menü"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
          >
            <form className="mobile-drawer__search" onSubmit={onSearchSubmit}>
              <input
                type="search"
                placeholder="Ara..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <button type="submit">Ara</button>
            </form>
            <div className="mobile-drawer__section">
              <p className="mobile-drawer__label">Kategoriler</p>
              <ul>
                {CATEGORIES.map((c) => (
                  <li key={c.id}>
                    <Link
                      to={`/urunler?kategori=${c.id}`}
                      onClick={closeMobileNav}
                    >
                      {c.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <NavLink
              to="/urunler"
              className="mobile-drawer__all"
              onClick={closeMobileNav}
            >
              Tüm ürünler
            </NavLink>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
