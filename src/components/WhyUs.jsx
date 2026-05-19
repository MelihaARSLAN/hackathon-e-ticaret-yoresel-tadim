const items = [
  {
    emoji: '🌿',
    title: 'Doğal & Katkısız',
    text: 'Üreticiden doğrudan, şeffaf içerik ve geleneksel yöntemler.',
  },
  {
    emoji: '🚚',
    title: 'Hızlı Kargo',
    text: 'Soğuk zincir gerektiren ürünlerde özenli paketleme ve takip.',
  },
  {
    emoji: '⭐',
    title: 'Üretici Güvencesi',
    text: 'Bölgesi doğrulanmış ürünler ve müşteri memnuniyeti odaklı destek.',
  },
]

export function WhyUs() {
  return (
    <section className="section section--muted" aria-labelledby="why-heading">
      <div className="container">
        <h2 id="why-heading" className="section__title">
          Neden Yöresel Tadım?
        </h2>
        <div className="why-grid">
          {items.map((x) => (
            <article key={x.title} className="why-card">
              <span className="why-card__emoji" aria-hidden>
                {x.emoji}
              </span>
              <h3 className="why-card__title">{x.title}</h3>
              <p className="why-card__text">{x.text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
