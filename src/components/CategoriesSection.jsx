import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { CATEGORIES } from '../data/categories'

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.06 },
  },
}

const item = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0 },
}

export function CategoriesSection() {
  return (
    <section className="section" aria-labelledby="cat-heading">
      <div className="container">
        <h2 id="cat-heading" className="section__title">
          Kategoriler
        </h2>
        <p className="section__lead">
          Anadolu&apos;nun seçilmiş lezzetlerini kategorilere göre keşfedin.
        </p>
        <motion.ul
          className="cat-grid"
          variants={container}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: '-40px' }}
        >
          {CATEGORIES.map((c) => (
            <motion.li key={c.id} variants={item}>
              <Link
                to={`/urunler?kategori=${c.id}`}
                className="cat-card"
              >
                <span className="cat-card__icon" aria-hidden>
                  <c.Icon size={28} strokeWidth={1.5} />
                </span>
                <span className="cat-card__name">{c.name}</span>
                <span className="cat-card__hint">{c.description}</span>
              </Link>
            </motion.li>
          ))}
        </motion.ul>
      </div>
    </section>
  )
}
