import { useEffect, useState } from 'react'
import { Plus } from 'lucide-react'
import { sellerApi } from '../../services/sellerApi'
import { PageHeader } from '../components/PageHeader'
import { Button } from '../../components/ds/Button'
import { Badge } from '../../components/ds/Badge'
import { Input, Select, Field } from '../../components/ds/Form'
import { Modal } from '../../components/ds/Modal'
import { Skeleton } from '../../components/ds/Skeleton'

export function ProductsPage() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(false)
  const [form, setForm] = useState({ name: '', slug: '', category: 'bal-pekmez', price: 0, stock: 0, sku: '', status: 'draft', imageUrl: '', description: '' })

  async function load() {
    setLoading(true)
    const res = await sellerApi.products()
    setItems(res.items ?? [])
    setLoading(false)
  }

  useEffect(() => {
    load()
  }, [])

  async function handleCreate(e) {
    e.preventDefault()
    await sellerApi.createProduct(form)
    setModal(false)
    load()
  }

  if (loading) return <Skeleton className="h-64 w-full" />

  return (
    <div>
      <PageHeader
        title="Ürün Yönetimi"
        description={`${items.length} ürün`}
        actions={
          <Button leftIcon={Plus} size="sm" onClick={() => setModal(true)}>
            Ürün Ekle
          </Button>
        }
      />
      <div className="seller-product-grid">
        {items.map((p) => (
          <article key={p.id} className="seller-product-card">
            <img src={p.imageUrl} alt={p.name} />
            <div className="seller-product-card__body">
              <h3>{p.name}</h3>
              <p className="seller-product-card__sku">{p.sku}</p>
              <div className="seller-product-card__row">
                <strong>{p.price} ₺</strong>
                <Badge variant={p.status === 'active' ? 'accent' : 'default'}>{p.status}</Badge>
              </div>
              <p className={p.stock < 10 ? 'seller-stock-warn' : ''}>Stok: {p.stock}</p>
              <Select
                value={p.status}
                onChange={async (e) => {
                  await sellerApi.updateProduct(p.id, { status: e.target.value })
                  load()
                }}
                className="seller-inline-select"
              >
                <option value="active">Aktif</option>
                <option value="draft">Taslak</option>
                <option value="archived">Arşiv</option>
              </Select>
            </div>
          </article>
        ))}
      </div>
      <Modal open={modal} onClose={() => setModal(false)} title="Yeni Ürün">
        <form onSubmit={handleCreate} className="seller-form-stack">
          <Field label="Ürün adı"><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></Field>
          <Field label="Slug"><Input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} /></Field>
          <Field label="Fiyat"><Input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} /></Field>
          <Field label="Stok"><Input type="number" value={form.stock} onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })} /></Field>
          <Field label="SKU"><Input value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} /></Field>
          <div className="seller-form-actions">
            <Button type="button" variant="ghost" onClick={() => setModal(false)}>İptal</Button>
            <Button type="submit">Kaydet</Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
