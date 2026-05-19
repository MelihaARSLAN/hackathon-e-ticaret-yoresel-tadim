import { useEffect, useState } from 'react'
import { Sparkles, TrendingUp, Package, Megaphone, Tag } from 'lucide-react'
import { sellerApi } from '../../services/sellerApi'
import { PageHeader } from '../components/PageHeader'
import { Button } from '../../components/ds/Button'
import { Badge } from '../../components/ds/Badge'
import { Skeleton } from '../../components/ds/Skeleton'
import { Link } from 'react-router-dom'

const ICONS = { stock: Package, pricing: Tag, campaign: Megaphone, product: TrendingUp }
const IMPACT = { high: 'sale', medium: 'new', low: 'default' }

export function AiPage() {
  const [suggestions, setSuggestions] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    sellerApi.aiSuggestions().then((r) => {
      setSuggestions(r.suggestions ?? [])
      setLoading(false)
    })
  }, [])

  if (loading) return <Skeleton className="h-64 w-full" />

  return (
    <div>
      <PageHeader
        title="AI Satış Önerileri"
        description="Yapay zeka destekli fiyat, stok ve kampanya tavsiyeleri"
      />
      <div className="seller-ai-grid">
        {suggestions.map((s) => {
          const Icon = ICONS[s.type] ?? Sparkles
          return (
            <article key={s.id} className="seller-ai-card">
              <div className="seller-ai-card__icon">
                <Icon size={22} />
              </div>
              <div>
                <div className="seller-ai-card__head">
                  <h3>{s.title}</h3>
                  <Badge variant={IMPACT[s.impact]}>{s.impact}</Badge>
                </div>
                <p>{s.description}</p>
                {s.action && (
                  <Button size="sm" variant="outline" className="seller-ai-action">
                    {s.action}
                  </Button>
                )}
              </div>
            </article>
          )
        })}
      </div>
      <p className="seller-page-desc seller-ai-footer">
        Öneriler mağaza verilerinize göre üretilir.{' '}
        <Link to="/seller/campaigns">Kampanya oluştur</Link> veya{' '}
        <Link to="/seller/stock">stok güncelle</Link>.
      </p>
    </div>
  )
}
