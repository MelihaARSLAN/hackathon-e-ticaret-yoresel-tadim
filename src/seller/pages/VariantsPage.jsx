import { useEffect, useState } from 'react'
import { sellerApi } from '../../services/sellerApi'
import { PageHeader } from '../components/PageHeader'
import { Input } from '../../components/ds/Form'
import { Skeleton } from '../../components/ds/Skeleton'

export function VariantsPage() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    sellerApi.products().then((r) => {
      setProducts(r.items ?? [])
      setLoading(false)
    })
  }, [])

  async function updateVariant(productId, variantId, stock) {
    await sellerApi.updateVariant(productId, variantId, { stock: Number(stock) })
    const r = await sellerApi.products()
    setProducts(r.items ?? [])
  }

  if (loading) return <Skeleton className="h-64 w-full" />

  return (
    <div>
      <PageHeader title="Varyant Yönetimi" description="Gramaj, boyut ve SKU bazlı stok" />
      {products.map((p) => (
        <section key={p.id} className="seller-variant-section">
          <h3>{p.name}</h3>
          {p.variants?.length ? (
            <div className="seller-table-wrap">
              <table className="seller-table">
                <thead>
                  <tr>
                    <th>Varyant</th>
                    <th>SKU</th>
                    <th>Fiyat</th>
                    <th>Stok</th>
                    <th>Özellikler</th>
                  </tr>
                </thead>
                <tbody>
                  {p.variants.map((v) => (
                    <tr key={v.id}>
                      <td>{v.name}</td>
                      <td>{v.sku}</td>
                      <td>₺{v.price}</td>
                      <td>
                        <Input
                          type="number"
                          defaultValue={v.stock}
                          className="seller-stock-input"
                          onBlur={(e) => updateVariant(p.id, v.id, e.target.value)}
                        />
                      </td>
                      <td>{Object.entries(v.attributes || {}).map(([k, val]) => `${k}: ${val}`).join(', ')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="seller-page-desc">Varyant yok</p>
          )}
        </section>
      ))}
    </div>
  )
}
