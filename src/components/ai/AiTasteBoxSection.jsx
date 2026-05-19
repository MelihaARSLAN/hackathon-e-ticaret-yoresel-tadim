import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Gift, Loader2, Sparkles, ShoppingBag } from 'lucide-react'
import { fetchAiBox } from '../../services/aiApi'
import { useCart } from '../../context/CartContext'
import { useFavorites } from '../../context/FavoritesContext'
import { useRecentlyViewed } from '../../hooks/useRecentlyViewed'
import { useToast } from '../../context/ToastContext'
import { formatPrice } from '../../utils/format'

const DIETS = [
  { id: '', label: 'Fark etmez' },
  { id: 'vegan', label: 'Vegan' },
  { id: 'glutensiz', label: 'Glutensiz' },
]

export function AiTasteBoxSection() {
  const { items, addItem } = useCart()
  const { favoriteIds } = useFavorites()
  const { viewedIds } = useRecentlyViewed()
  const { showToast } = useToast()

  const [budget, setBudget] = useState(500)
  const [people, setPeople] = useState(2)
  const [diet, setDiet] = useState('')
  const [preference, setPreference] = useState('kahvaltılık doğal ürünler')
  const [loading, setLoading] = useState(false)
  const [box, setBox] = useState(null)

  const onGenerate = async () => {
    setLoading(true)
    try {
      const data = await fetchAiBox({
        budget,
        people,
        diet: diet || undefined,
        preference,
        cartProductIds: items.map((i) => i.productId),
        favoriteIds: Array.from(favoriteIds),
        viewedIds: viewedIds,
      })
      setBox(data)
    } catch {
      showToast('AI kutusu şu an oluşturulamadı. API sunucusunu başlatın (npm run dev:api).', 'error')
    } finally {
      setLoading(false)
    }
  }

  const addAllToCart = () => {
    if (!box?.items?.length) return
    let added = 0
    for (const item of box.items) {
      if (addItem(item.productId, 1)) added += 1
    }
    showToast(
      added > 0
        ? `${added} ürün sepete eklendi`
        : 'Ürünler stokta olmayabilir',
      added > 0 ? 'success' : 'info',
    )
  }

  return (
    <section className="section ai-taste-box" aria-labelledby="ai-box-heading">
      <motion.div
        className="container ai-taste-box__inner"
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-40px' }}
        transition={{ duration: 0.45 }}
      >
        <motion.div
          className="ai-taste-box__badge"
          initial={{ scale: 0.9, opacity: 0 }}
          whileInView={{ scale: 1, opacity: 1 }}
          viewport={{ once: true }}
        >
          <Sparkles size={16} aria-hidden />
          AI destekli
        </motion.div>
        <h2 id="ai-box-heading" className="section__title">
          Yöresel Tadım Kutusu
        </h2>
        <p className="section__lead">
          Bütçenize ve damak zevkinize göre kişiselleştirilmiş kutu; hybrid öneri motoru ile
          hazırlanır.
        </p>

        <motion.div
          className="ai-taste-box__form"
          layout
          transition={{ type: 'spring', stiffness: 400, damping: 32 }}
        >
          <label className="ai-taste-box__field">
            <span>Bütçe (₺)</span>
            <input
              type="range"
              min={200}
              max={1500}
              step={50}
              value={budget}
              onChange={(e) => setBudget(Number(e.target.value))}
            />
            <strong>{formatPrice(budget)}</strong>
          </label>
          <label className="ai-taste-box__field">
            <span>Kişi sayısı</span>
            <input
              type="number"
              min={1}
              max={8}
              value={people}
              onChange={(e) => setPeople(Number(e.target.value))}
            />
          </label>
          <label className="ai-taste-box__field">
            <span>Diyet</span>
            <select value={diet} onChange={(e) => setDiet(e.target.value)}>
              {DIETS.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.label}
                </option>
              ))}
            </select>
          </label>
          <label className="ai-taste-box__field ai-taste-box__field--wide">
            <span>Tercih / not</span>
            <input
              type="text"
              value={preference}
              onChange={(e) => setPreference(e.target.value)}
              placeholder="Örn: kahvaltılık, Rize balı, hediye"
            />
          </label>
          <button
            type="button"
            className="btn btn--primary ai-taste-box__submit"
            onClick={onGenerate}
            disabled={loading}
          >
            {loading ? (
              <>
                <Loader2 size={18} className="spin" aria-hidden />
                Hazırlanıyor…
              </>
            ) : (
              <>
                <Gift size={18} aria-hidden />
                Kutumu Oluştur
              </>
            )}
          </button>
        </motion.div>

        <AnimatePresence mode="wait">
          {box && (
            <motion.div
              className="ai-taste-box__result"
              key={box.totalPrice}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
            >
              {box.profileLabel && (
                <p className="ai-taste-box__profile">{box.profileLabel}</p>
              )}
              <p className="ai-taste-box__message">{box.message}</p>
              <ul className="ai-taste-box__items">
                {box.items.map((item) => (
                  <li key={item.productId}>
                    <Link to={`/urunler/${item.slug}`} className="ai-taste-box__item">
                      <img src={item.image} alt="" width={56} height={56} loading="lazy" />
                      <span>
                        <strong>{item.name}</strong>
                        <small>{item.region}</small>
                      </span>
                      <em>{formatPrice(item.price)}</em>
                    </Link>
                  </li>
                ))}
              </ul>
              <motion.div
                className="ai-taste-box__footer"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.15 }}
              >
                <p>
                  Toplam: <strong>{formatPrice(box.totalPrice)}</strong>
                  <span> / {formatPrice(box.budget)} bütçe</span>
                </p>
                <button type="button" className="btn btn--secondary" onClick={addAllToCart}>
                  <ShoppingBag size={18} aria-hidden />
                  Tümünü Sepete Ekle
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </section>
  )
}
