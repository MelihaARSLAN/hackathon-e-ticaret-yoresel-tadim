import { useEffect, useState } from 'react'
import { sellerApi } from '../../services/sellerApi'
import { PageHeader } from '../components/PageHeader'
import { Select } from '../../components/ds/Form'
import { Badge } from '../../components/ds/Badge'
import { Skeleton } from '../../components/ds/Skeleton'

const STATUS = {
  new: { label: 'Yeni', variant: 'new' },
  preparing: { label: 'Hazırlanıyor', variant: 'primary' },
  shipped: { label: 'Kargoda', variant: 'accent' },
  delivered: { label: 'Teslim', variant: 'accent' },
  cancelled: { label: 'İptal', variant: 'sale' },
}

export function OrdersPage() {
  const [items, setItems] = useState([])
  const [filter, setFilter] = useState('')
  const [loading, setLoading] = useState(true)

  async function load(status = filter) {
    setLoading(true)
    const res = await sellerApi.orders(status || undefined)
    setItems(res.items ?? [])
    setLoading(false)
  }

  useEffect(() => {
    load()
  }, [filter])

  if (loading) return <Skeleton className="h-64 w-full" />

  return (
    <div>
      <PageHeader title="Siparişler" description="Mağaza sipariş akışı" />
      <Select value={filter} onChange={(e) => setFilter(e.target.value)} className="seller-filter-select">
        <option value="">Tümü</option>
        <option value="new">Yeni</option>
        <option value="preparing">Hazırlanıyor</option>
        <option value="shipped">Kargoda</option>
        <option value="delivered">Teslim</option>
      </Select>
      <div className="seller-order-list">
        {items.map((o) => (
          <article key={o.id} className="seller-order-card">
            <div className="seller-order-card__head">
              <strong>{o.orderNumber}</strong>
              <Badge variant={STATUS[o.status]?.variant}>{STATUS[o.status]?.label ?? o.status}</Badge>
            </div>
            <p>{o.customerName}</p>
            <ul>
              {o.items?.map((it, i) => (
                <li key={i}>
                  {it.name} x{it.qty} — ₺{it.price * it.qty}
                </li>
              ))}
            </ul>
            <div className="seller-order-card__foot">
              <span>Toplam: ₺{o.total}</span>
              <span>Net: ₺{o.netRevenue?.toFixed(0)}</span>
            </div>
            <Select
              value={o.status}
              onChange={async (e) => {
                await sellerApi.updateOrder(o.id, { status: e.target.value })
                load()
              }}
              className="seller-inline-select"
            >
              <option value="new">Yeni</option>
              <option value="preparing">Hazırlanıyor</option>
              <option value="shipped">Kargoda</option>
              <option value="delivered">Teslim</option>
            </Select>
          </article>
        ))}
      </div>
    </div>
  )
}
