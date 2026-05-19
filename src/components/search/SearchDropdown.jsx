import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Clock, Search, Sparkles, TrendingUp, Tag, Store } from 'lucide-react'
import { POPULAR_SEARCHES } from '../../constants/site'
import { formatPrice } from '../../utils/format'
import { Skeleton } from '../ui/Skeleton'

const typeIcons = {
  product: null,
  category: Tag,
  query: TrendingUp,
  brand: Store,
}

export function SearchDropdown({
  query,
  loading,
  history,
  onSelect,
  onClearHistory,
  visible,
  suggestions = [],
}) {
  if (!visible) return null

  const q = query.trim()
  const hasSuggestions = q && suggestions.length > 0

  return (
    <motion.div
      id="search-dropdown"
      className="search-dropdown search-dropdown--advanced"
      role="listbox"
      aria-label="Arama önerileri"
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.2 }}
    >
      {loading ? (
        <div className="search-dropdown__loading">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="search-dropdown__sk" variant="text" />
          ))}
        </div>
      ) : q ? (
        <>
          <p className="search-dropdown__label">
            <Sparkles size={14} aria-hidden />
            Akıllı autocomplete
          </p>
          {!hasSuggestions ? (
            <p className="search-dropdown__empty">Sonuç bulunamadı</p>
          ) : (
            <ul className="search-dropdown__list">
              {suggestions.map((s, i) => {
                const Icon = typeIcons[s.type]
                const href =
                  s.type === 'product' && s.slug
                    ? `/urunler/${s.slug}`
                    : s.type === 'category'
                      ? `/urunler?kategori=${encodeURIComponent(s.slug || s.text)}`
                      : `/urunler?q=${encodeURIComponent(s.text)}`

                return (
                  <li key={`${s.type}-${s.text}-${i}`}>
                    <Link
                      to={href}
                      className="search-dropdown__item"
                      role="option"
                      onClick={() => onSelect(s.type === 'query' ? s.text : s.text)}
                    >
                      {s.image ? (
                        <img src={s.image} alt="" width={40} height={40} loading="lazy" />
                      ) : Icon ? (
                        <span className="search-dropdown__icon-wrap" aria-hidden>
                          <Icon size={18} />
                        </span>
                      ) : null}
                      <span>
                        <strong>{s.text}</strong>
                        {s.meta && <small>{s.meta}</small>}
                        {s.type !== 'product' && (
                          <small className="search-dropdown__type">{s.type}</small>
                        )}
                      </span>
                    </Link>
                  </li>
                )
              })}
            </ul>
          )}
          <button
            type="button"
            className="search-dropdown__see-all"
            onClick={() => onSelect(q)}
          >
            Tüm sonuçları gör: &quot;{q}&quot;
          </button>
        </>
      ) : (
        <>
          {history.length > 0 && (
            <section className="search-dropdown__section">
              <div className="search-dropdown__head">
                <p className="search-dropdown__label">
                  <Clock size={14} aria-hidden />
                  Son aramalar
                </p>
                <button type="button" className="linkish" onClick={onClearHistory}>
                  Temizle
                </button>
              </div>
              <ul className="search-dropdown__chips">
                {history.map((term) => (
                  <li key={term}>
                    <button type="button" className="search-chip" onClick={() => onSelect(term)}>
                      <Search size={12} aria-hidden />
                      {term}
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}
          <section className="search-dropdown__section">
            <p className="search-dropdown__label">
              <TrendingUp size={14} aria-hidden />
              Popüler aramalar
            </p>
            <ul className="search-dropdown__chips">
              {POPULAR_SEARCHES.map((term) => (
                <li key={term}>
                  <button type="button" className="search-chip" onClick={() => onSelect(term)}>
                    {term}
                  </button>
                </li>
              ))}
            </ul>
          </section>
        </>
      )}
    </motion.div>
  )
}
