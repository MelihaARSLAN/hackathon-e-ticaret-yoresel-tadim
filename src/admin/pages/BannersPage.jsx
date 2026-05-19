import { useEffect, useState } from 'react'
import { adminApi } from '../../services/adminApi'
import { PageHeader } from '../components/PageHeader'
import { Button } from '../../components/ds/Button'
import { Badge } from '../../components/ds/Badge'
import { Card } from '../../components/ds/Card'
import { PermissionGate } from '../components/PermissionGate'

export function BannersPage() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)

  async function load() {
    setLoading(true)
    const res = await adminApi.banners()
    setItems(res.items)
    setLoading(false)
  }

  useEffect(() => {
    load()
  }, [])

  if (loading) return <p>Yükleniyor...</p>

  return (
    <div>
      <PageHeader title="Banner Yönetimi" description="Ana sayfa ve kategori bannerları" />
      <div className="admin-banner-grid">
        {items.map((b) => (
          <Card key={b.id} className="admin-banner-card">
            <img src={b.imageUrl} alt={b.title} className="admin-banner-card__img" />
            <div className="admin-banner-card__body">
              <h3>{b.title}</h3>
              <p>{b.subtitle}</p>
              <div className="admin-banner-card__meta">
                <Badge>{b.position}</Badge>
                {b.active ? <Badge variant="accent">Aktif</Badge> : <Badge>Pasif</Badge>}
              </div>
              <PermissionGate permission="banners.write">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={async () => {
                    await adminApi.updateBanner(b.id, { active: !b.active })
                    load()
                  }}
                >
                  {b.active ? 'Gizle' : 'Yayınla'}
                </Button>
              </PermissionGate>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}
