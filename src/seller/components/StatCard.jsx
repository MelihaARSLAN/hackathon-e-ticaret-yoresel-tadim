export function StatCard({ label, value, sub, variant }) {
  return (
    <div className={`seller-stat ${variant ? `seller-stat--${variant}` : ''}`}>
      <span className="seller-stat__label">{label}</span>
      <strong className="seller-stat__value">{value}</strong>
      {sub && <small className="seller-stat__sub">{sub}</small>}
    </div>
  )
}
