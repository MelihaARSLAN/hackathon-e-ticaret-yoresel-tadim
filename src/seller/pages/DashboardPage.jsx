import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Radio, TrendingUp, Package, Truck } from 'lucide-react'
import { sellerApi } from '../../services/sellerApi'
import { PageHeader } from '../components/PageHeader'
import { StatCard } from '../components/StatCard'
import { RevenueChart } from '../components/RevenueChart'
import { Card, CardHeader, CardTitle } from '../../components/ds/Card'
import { Skeleton } from '../../components/ds/Skeleton'

const fmt = (n) => `₺${Number(n).toLocaleString('tr-TR')}`

export function DashboardPage() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let c = false
    async function load() {
      try {
        const d = await sellerApi.dashboard()
        if (!c) setData(d)
      } finally {
        if (!c) setLoading(false)
      }
    }
    load()
    const iv = setInterval(load, 20000)
    return () => {
      c = true
      clearInterval(iv)
    }
  }, [])

  if (loading) return <Skeleton className="h-80 w-full" />
  if (!data) return <p>Veri yüklenemedi.</p>

  return (
    <div>
      <PageHeader title="Mağaza Özeti" description="Canlı satış ve performans" />
      <div className="seller-stats-grid">
        <StatCard label="Bugünkü Gelir" value={fmt(data.revenueToday)} variant="primary" />
        <StatCard label="Haftalık" value={fmt(data.revenueWeek)} sub={`${data.ordersWeek} sipariş`} />
        <StatCard label="Net (ay)" value={fmt(data.netRevenueMonth)} sub={`Komisyon: ${fmt(data.commissionMonth)}`} />
        <StatCard label="Bekleyen Kargo" value={data.pendingShipments} variant="warn" />
      </div>
      <div className="seller-quick-links">
        <Link to="/seller/stock" className="seller-quick-link seller-quick-link--warn">
          <Package size={18} /> Düşük stok: {data.lowStockCount}
        </Link>
        <Link to="/seller/orders" className="seller-quick-link">
          <Truck size={18} /> Siparişleri gör
        </Link>
        <Link to="/seller/ai" className="seller-quick-link seller-quick-link--ai">
          <TrendingUp size={18} /> AI önerileri
        </Link>
      </div>
      <Card className="seller-chart-card">
        <CardHeader>
          <CardTitle>7 Günlük Gelir</CardTitle>
        </CardHeader>
        <RevenueChart data={data.revenueChart} />
      </Card>
      <Card>
        <CardHeader>
          <CardTitle className="seller-live-title">
            <Radio size={14} className="seller-live-dot" /> Canlı Satışlar
          </CardTitle>
        </CardHeader>
        <ul className="seller-live-list">
          {(data.liveSales ?? []).map((s) => (
            <li key={s.id}>
              <span>{s.orderNumber}</span>
              <strong>{fmt(s.total)}</strong>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  )
}
