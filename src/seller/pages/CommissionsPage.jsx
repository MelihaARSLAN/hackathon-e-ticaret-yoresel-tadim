import { useEffect, useState } from 'react'
import { sellerApi } from '../../services/sellerApi'
import { PageHeader } from '../components/PageHeader'
import { Skeleton } from '../../components/ds/Skeleton'

const fmt = (n) => `₺${Number(n).toLocaleString('tr-TR')}`

export function CommissionsPage() {
  const [items, setItems] = useState([])
  const [rate, setRate] = useState(0.12)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    sellerApi.commissions().then((r) => {
      setItems(r.items ?? [])
      setRate(r.rate ?? 0.12)
      setLoading(false)
    })
  }, [])

  if (loading) return <Skeleton className="h-64 w-full" />

  return (
    <div>
      <PageHeader title="Komisyon Raporları" description={`Platform komisyon oranı: %${(rate * 100).toFixed(0)}`} />
      <div className="seller-table-wrap">
        <table className="seller-table">
          <thead>
            <tr>
              <th>Dönem</th>
              <th>Brüt</th>
              <th>Komisyon</th>
              <th>Net ödeme</th>
              <th>Sipariş</th>
            </tr>
          </thead>
          <tbody>
            {items.map((r) => (
              <tr key={r.period}>
                <td>{r.period}</td>
                <td>{fmt(r.grossRevenue)}</td>
                <td className="seller-commission-cell">{fmt(r.commissionAmount)}</td>
                <td><strong>{fmt(r.netPayout)}</strong></td>
                <td>{r.orderCount}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
