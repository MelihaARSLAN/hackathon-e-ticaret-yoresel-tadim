import { useEffect, useState } from 'react'
import { AlertTriangle } from 'lucide-react'
import { sellerApi } from '../../services/sellerApi'
import { PageHeader } from '../components/PageHeader'
import { Input } from '../../components/ds/Form'
import { Skeleton } from '../../components/ds/Skeleton'

export function StockPage() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)

  async function load() {
    const res = await sellerApi.products()
    setItems(res.items ?? [])
    setLoading(false)
  }

  useEffect(() => {
    load()
  }, [])

  if (loading) return <Skeleton className="h-64 w-full" />

  const low = items.filter((p) => p.stock < 10)

  return (
    <div>
      <PageHeader title="Stok Sistemi" description="Merkezi stok takibi ve uyarılar" />
      {low.length > 0 && (
        <div className="seller-alert-banner">
          <AlertTriangle size={18} />
          {low.length} üründe düşük stok uyarısı
        </div>
      )}
      <div className="seller-table-wrap">
        <table className="seller-table">
          <thead>
            <tr>
              <th>Ürün</th>
              <th>SKU</th>
              <th>Mevcut</th>
              <th>Durum</th>
              <th>Güncelle</th>
            </tr>
          </thead>
          <tbody>
            {items.map((p) => (
              <tr key={p.id} className={p.stock < 10 ? 'seller-row-warn' : ''}>
                <td>{p.name}</td>
                <td>{p.sku}</td>
                <td>{p.stock}</td>
                <td>{p.stock === 0 ? 'Tükendi' : p.stock < 10 ? 'Düşük' : 'Yeterli'}</td>
                <td>
                  <Input
                    type="number"
                    defaultValue={p.stock}
                    className="seller-stock-input"
                    onBlur={async (e) => {
                      await sellerApi.updateStock(p.id, Number(e.target.value))
                      load()
                    }}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
