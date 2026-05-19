import { useEffect, useState } from 'react'
import { sellerApi } from '../../services/sellerApi'
import { PageHeader } from '../components/PageHeader'
import { Input, Select, Field } from '../../components/ds/Form'
import { Button } from '../../components/ds/Button'
import { Badge } from '../../components/ds/Badge'
import { Skeleton } from '../../components/ds/Skeleton'

export function ShippingPage() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)

  async function load() {
    const res = await sellerApi.orders()
    setItems((res.items ?? []).filter((o) => o.status !== 'cancelled' && o.status !== 'delivered'))
    setLoading(false)
  }

  useEffect(() => {
    load()
  }, [])

  async function saveShipping(id, carrier, trackingNumber) {
    await sellerApi.updateOrder(id, {
      status: 'shipped',
      shipping: { carrier, trackingNumber, status: 'in_transit' },
    })
    load()
  }

  if (loading) return <Skeleton className="h-64 w-full" />

  return (
    <div>
      <PageHeader title="Kargo Yönetimi" description="Takip numarası ve kargo firması" />
      {items.map((o) => (
        <article key={o.id} className="seller-shipping-card">
          <div className="seller-shipping-card__head">
            <strong>{o.orderNumber}</strong>
            <Badge variant="primary">{o.shipping?.status || 'pending'}</Badge>
          </div>
          <p>{o.customerName} — ₺{o.total}</p>
          {o.shipping?.trackingNumber ? (
            <p className="seller-tracking">
              {o.shipping.carrier}: <code>{o.shipping.trackingNumber}</code>
            </p>
          ) : (
            <ShippingForm orderId={o.id} onSave={saveShipping} />
          )}
        </article>
      ))}
      {!items.length && <p className="seller-page-desc">Bekleyen kargo yok.</p>}
    </div>
  )
}

function ShippingForm({ orderId, onSave }) {
  const [carrier, setCarrier] = useState('Yurtiçi')
  const [tracking, setTracking] = useState('')
  return (
    <div className="seller-shipping-form">
      <Field label="Kargo firması">
        <Select value={carrier} onChange={(e) => setCarrier(e.target.value)}>
          <option>Yurtiçi</option>
          <option>Aras</option>
          <option>MNG</option>
          <option>PTT</option>
        </Select>
      </Field>
      <Field label="Takip no">
        <Input value={tracking} onChange={(e) => setTracking(e.target.value)} placeholder="YT1234567890" />
      </Field>
      <Button size="sm" onClick={() => onSave(orderId, carrier, tracking)}>
        Kargoya ver
      </Button>
    </div>
  )
}
