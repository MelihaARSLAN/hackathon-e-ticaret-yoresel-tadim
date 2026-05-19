import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { getFeaturedProducts } from '../data/products'
import { ProductCard } from './ProductCard'

export function FeaturedSection() {
  const featured = getFeaturedProducts()
  const [quick, setQuick] = useState(null)

  return (
    <section className="section" aria-labelledby="feat-heading">
      <div className="container">
        <h2 id="feat-heading" className="section__title">
          Haftanın Seçkileri
        </h2>
        <p className="section__lead">
          Editörlerimizin seçtiği dört özel ürün; sınırlı stok ve taze sevkiyat.
        </p>
        <div className="product-grid product-grid--4">
          {featured.map((p, i) => (
            <ProductCard key={p.id} product={p} index={i} onQuickView={setQuick} />
          ))}
        </div>
      </div>

      <AnimatePresence>
        {quick && (
          <motion.div
            className="modal-backdrop"
            role="presentation"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setQuick(null)}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="qv-title"
              className="modal"
              initial={{ opacity: 0, y: 24, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.98 }}
              transition={{ type: 'spring', stiffness: 420, damping: 32 }}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                className="modal__close"
                aria-label="Kapat"
                onClick={() => setQuick(null)}
              >
                <X size={20} />
              </button>
              <div className="modal__grid">
                <img
                  src={quick.images[0]}
                  alt=""
                  loading="lazy"
                  className="modal__img"
                />
                <div>
                  <h3 id="qv-title" className="modal__title">
                    {quick.name}
                  </h3>
                  <p className="modal__region">{quick.region}</p>
                  <p className="modal__price">
                    {quick.price.toLocaleString('tr-TR')} ₺
                  </p>
                  <p className="modal__desc">{quick.description}</p>
                  <div className="modal__footer">
                    <Link
                      className="btn btn--primary"
                      to={`/urunler/${quick.slug}`}
                      onClick={() => setQuick(null)}
                    >
                      Ürünü İncele
                    </Link>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
