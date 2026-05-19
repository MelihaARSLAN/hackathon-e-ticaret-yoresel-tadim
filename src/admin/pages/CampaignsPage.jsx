import { useEffect, useState } from 'react'
import { Plus } from 'lucide-react'
import { adminApi } from '../../services/adminApi'
import { PageHeader } from '../components/PageHeader'
import { DataTable } from '../components/DataTable'
import { Button } from '../../components/ds/Button'
import { Badge } from '../../components/ds/Badge'
import { Modal } from '../../components/ds/Modal'
import { Input, Field, Checkbox } from '../../components/ds/Form'
import { PermissionGate } from '../components/PermissionGate'

export function CampaignsPage() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(false)
  const [form, setForm] = useState({
    name: '',
    code: '',
    discountPercent: 10,
    minOrder: 100,
    startsAt: '',
    endsAt: '',
    active: true,
  })

  async function load() {
    setLoading(true)
    const res = await adminApi.campaigns({ pageSize: 50 })
    setItems(res.items)
    setLoading(false)
  }

  useEffect(() => {
    load()
  }, [])

  async function handleCreate(e) {
    e.preventDefault()
    await adminApi.createCampaign(form)
    setModal(false)
    load()
  }

  const columns = [
    { key: 'name', label: 'Kampanya' },
    { key: 'code', label: 'Kod' },
    { key: 'discountPercent', label: 'İndirim', render: (r) => `%${r.discountPercent}` },
    { key: 'usageCount', label: 'Kullanım' },
    { key: 'active', label: 'Durum', render: (r) => (r.active ? <Badge variant="accent">Aktif</Badge> : <Badge>Pasif</Badge>) },
    {
      key: 'actions',
      label: '',
      render: (r) => (
        <PermissionGate permission="campaigns.write">
          <Button
            size="sm"
            variant="outline"
            onClick={async () => {
              await adminApi.updateCampaign(r.id, { active: !r.active })
              load()
            }}
          >
            {r.active ? 'Durdur' : 'Aktifleştir'}
          </Button>
        </PermissionGate>
      ),
    },
  ]

  return (
    <div>
      <PageHeader
        title="Kampanya Yönetimi"
        actions={
          <PermissionGate permission="campaigns.write">
            <Button leftIcon={Plus} onClick={() => setModal(true)}>
              Yeni Kampanya
            </Button>
          </PermissionGate>
        }
      />
      <DataTable columns={columns} rows={items} loading={loading} />
      <Modal open={modal} onClose={() => setModal(false)} title="Yeni Kampanya">
        <form onSubmit={handleCreate}>
          <Field label="Ad"><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></Field>
          <Field label="Kod"><Input value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} required /></Field>
          <Field label="İndirim %"><Input type="number" value={form.discountPercent} onChange={(e) => setForm({ ...form, discountPercent: Number(e.target.value) })} /></Field>
          <Field label="Min. sipariş"><Input type="number" value={form.minOrder} onChange={(e) => setForm({ ...form, minOrder: Number(e.target.value) })} /></Field>
          <Field label="Başlangıç"><Input type="date" value={form.startsAt} onChange={(e) => setForm({ ...form, startsAt: e.target.value })} /></Field>
          <Field label="Bitiş"><Input type="date" value={form.endsAt} onChange={(e) => setForm({ ...form, endsAt: e.target.value })} /></Field>
          <Checkbox checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} label="Aktif" />
          <div className="admin-modal-actions">
            <Button type="button" variant="ghost" onClick={() => setModal(false)}>İptal</Button>
            <Button type="submit">Kaydet</Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
