export function Skeleton({ className = '', variant = 'rect' }) {
  return (
    <div
      className={`ui-skeleton ui-skeleton--${variant} ${className}`.trim()}
      aria-hidden
    />
  )
}

export function ProductCardSkeleton() {
  return (
    <article className="product-card product-card--skeleton">
      <Skeleton className="product-card__sk-media" variant="rect" />
      <div className="product-card__body">
        <Skeleton className="product-card__sk-line" variant="text" />
        <Skeleton
          className="product-card__sk-line product-card__sk-line--short"
          variant="text"
        />
        <Skeleton
          className="product-card__sk-line product-card__sk-line--price"
          variant="text"
        />
      </div>
    </article>
  )
}
