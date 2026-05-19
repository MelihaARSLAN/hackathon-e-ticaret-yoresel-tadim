import { TrendingUp, TrendingDown } from 'lucide-react'

export function StatCard({ label, value, sub, trend, icon: Icon, accent }) {
  return (
    <div className={`admin-stat-card ${accent ? `admin-stat-card--${accent}` : ''}`}>
      <div className="admin-stat-card__top">
        <span className="admin-stat-card__label">{label}</span>
        {Icon && (
          <span className="admin-stat-card__icon">
            <Icon size={18} />
          </span>
        )}
      </div>
      <p className="admin-stat-card__value">{value}</p>
      {(sub || trend != null) && (
        <p className={`admin-stat-card__sub ${trend >= 0 ? 'admin-stat-card__sub--up' : 'admin-stat-card__sub--down'}`}>
          {trend != null && (trend >= 0 ? <TrendingUp size={14} /> : <TrendingDown size={14} />)}
          {sub ?? `${trend > 0 ? '+' : ''}${trend}%`}
        </p>
      )}
    </div>
  )
}
