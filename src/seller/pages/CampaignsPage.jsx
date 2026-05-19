import { useEffect, useState } from 'react'
import { Plus } from 'lucide-react'
import { sellerApi } from '../../services/sellerApi'
import { PageHeader } from '../components/PageHeader'
import { Button } from '../../components/ds/Button'
import { Badge } from '../../components/ds/Badge'
import { Input, Field, Checkbox } from '../../components/ds/Form'
import { Modal } from '../../components/ds/Modal'
import { Skeleton } from '../../components/ds/Skeleton'

export function CampaignsPage() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(false)
  const [form, setForm] = useState({ name: '', discountPercent: 10, startsAt: '', endsAt: '', active: true, productIds: [] })

  async function load() {
    const res = await sellerApi.campaigns()
    setItems(res.items ?? [])
    setLoading(false)
  }

  useEffect(() => {
    load()
  }, [])

  async function handleCreate(e) {
    e.preventDefault()
    await sellerApi.createCampaign(form)
    setModal(false)
    load()
  }

  if (loading) return <Skeleton className="h-48 w-full" />

  return (
    <div>
      <PageHeader
        title="Kampanya Oluşturma"
        actions={<Button size="sm" leftIcon={Plus} onClick={() => setModal(true)}>Yeni Kampanya</Button>}
      />
      <div className="seller-campaign-list">
        {items.map((c) => (
          <article key={c.id} className="seller-campaign-card">
            <h3>{c.name}</h3>
            <p>%{c.discountPercent} indirim · {c.startsAt} — {c.endsAt}</p>
            {c.active ? <Badge variant="accent">Aktif</Badge> : <Badge>Pasif</Badge>}
          </article>
        ))}
      </div>
      <Modal open={modal} onClose={() => setModal(false)} title="Kampanya">
        <form onSubmit={handleCreate} className="seller-form-stack">
          <Field label="Ad"><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></Field>
          <Field label="İndirim %"><Input type="number" value={form.discountPercent} onChange={(e) => setForm({ ...form, discountPercent: Number(e.target.value) })} /></Field>
          <Field label="Başlangıç"><Input type="date" value={form.startsAt} onChange={(e) => setForm({ ...form, startsAt: e.target.value })} /></Field>
          <Field label="Bitiş"><Input type="date" value={form.endsAt} onChange={(e) => setForm({ ...form, endsAt: e.target.value })} /></Field>
          <Checkbox label="Aktif" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} />
          <div className="seller-form-actions">
            <Button type="button" variant="ghost" onClick={() => setModal(false)}>İptal</Button>
            <Button type="submit">Oluştur</Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
