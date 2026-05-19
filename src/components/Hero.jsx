import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { HERO_SLIDES } from '../data/heroSlides'

export function Hero() {
  const [index, setIndex] = useState(0)

  useEffect(() => {
    const t = window.setInterval(
      () => setIndex((i) => (i + 1) % HERO_SLIDES.length),
      6000,
    )
    return () => window.clearInterval(t)
  }, [])

  const slide = HERO_SLIDES[index]

  return (
    <section className="hero" aria-roledescription="carousel" aria-label="Kampanyalar">
      <div className="hero__viewport">
        <AnimatePresence mode="wait">
          <motion.div
            key={slide.id}
            className="hero__slide"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.55 }}
          >
            <img
              className="hero__bg"
              src={slide.image}
              alt={slide.imageAlt ?? slide.title}
              loading={index === 0 ? 'eager' : 'lazy'}
              decoding="async"
            />
            <div className="hero__overlay" aria-hidden />
            <div className="hero__badges" aria-hidden>
              <span className="hero-float-badge">Bugüne Özel Kampanya</span>
              <span className="hero-float-badge">Ücretsiz Kargo 500₺+</span>
              <span className="hero-float-badge">Doğrudan Üreticiden</span>
            </div>
            <div className="hero__content">
              <motion.h1
                className="hero__title"
                initial={{ y: 16, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.1, duration: 0.45 }}
              >
                {slide.title}
              </motion.h1>
              <motion.p
                className="hero__subtitle"
                initial={{ y: 16, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.2, duration: 0.45 }}
              >
                {slide.subtitle}
              </motion.p>
              <motion.div
                initial={{ y: 16, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.3, duration: 0.45 }}
              >
                <Link className="btn btn--primary hero__cta" to="/urunler">
                  {slide.cta}
                </Link>
              </motion.div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="hero__dots" role="tablist" aria-label="Slayt seçimi">
        {HERO_SLIDES.map((s, i) => (
          <button
            key={s.id}
            type="button"
            role="tab"
            aria-selected={i === index}
            aria-label={`Slayt ${i + 1}`}
            className={`hero__dot ${i === index ? 'is-active' : ''}`}
            onClick={() => setIndex(i)}
          />
        ))}
      </div>
    </section>
  )
}
