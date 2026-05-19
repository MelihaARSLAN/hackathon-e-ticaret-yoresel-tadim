import { useEffect, useState } from 'react'
import { Plus } from 'lucide-react'
import { sellerApi } from '../../services/sellerApi'
import { PageHeader } from '../components/PageHeader'
import { Button } from '../../components/ds/Button'
import { Badge } from '../../components/ds/Badge'
import { Input, Field, Checkbox } from '../../components/ds/Form'
import { Modal } from '../../components/ds/Modal'
import { Skeleton } from '../../components/ds/Skeleton'

export function CouponsPage() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(false)
  const [form, setForm] = useState({ code: '', discountPercent: 10, minOrder: 100, usageLimit: 50, active: true, expiresAt: '' })

  async function load() {
    const res = await sellerApi.coupons()
    setItems(res.items ?? [])
    setLoading(false)
  }

  useEffect(() => {
    load()
  }, [])

  async function handleCreate(e) {
    e.preventDefault()
    await sellerApi.createCoupon(form)
    setModal(false)
    load()
  }

  if (loading) return <Skeleton className="h-48 w-full" />

  return (
    <div>
      <PageHeader
        title="Kupon Sistemi"
        actions={<Button size="sm" leftIcon={Plus} onClick={() => setModal(true)}>Kupon Oluştur</Button>}
      />
      <div className="seller-coupon-grid">
        {items.map((c) => (
          <article key={c.id} className="seller-coupon-card">
            <code className="seller-coupon-code">{c.code}</code>
            <p>%{c.discountPercent} · Min. ₺{c.minOrder}</p>
            <p className="seller-coupon-usage">{c.usedCount}/{c.usageLimit} kullanım</p>
            {c.active ? <Badge variant="accent">Aktif</Badge> : <Badge>Pasif</Badge>}
          </article>
        ))}
      </div>
      <Modal open={modal} onClose={() => setModal(false)} title="Yeni Kupon">
        <form onSubmit={handleCreate} className="seller-form-stack">
          <Field label="Kod"><Input value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} required /></Field>
          <Field label="İndirim %"><Input type="number" value={form.discountPercent} onChange={(e) => setForm({ ...form, discountPercent: Number(e.target.value) })} /></Field>
          <Field label="Min. sipariş"><Input type="number" value={form.minOrder} onChange={(e) => setForm({ ...form, minOrder: Number(e.target.value) })} /></Field>
          <Field label="Kullanım limiti"><Input type="number" value={form.usageLimit} onChange={(e) => setForm({ ...form, usageLimit: Number(e.target.value) })} /></Field>
          <Field label="Son tarih"><Input type="date" value={form.expiresAt} onChange={(e) => setForm({ ...form, expiresAt: e.target.value })} /></Field>
          <Checkbox label="Aktif" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} />
          <div className="seller-form-actions">
            <Button type="button" variant="ghost" onClick={() => setModal(false)}>İptal</Button>
            <Button type="submit">Kaydet</Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
