import { useEffect, useState } from 'react'
import { DollarSign, ShoppingBag, Users, AlertTriangle, Radio } from 'lucide-react'
import { adminApi } from '../../services/adminApi'
import { PageHeader } from '../components/PageHeader'
import { StatCard } from '../components/StatCard'
import { RevenueChart, CategoryPieChart } from '../components/Charts'
import { Card, CardHeader, CardTitle } from '../../components/ds/Card'
import { Skeleton } from '../../components/ds/Skeleton'

function formatMoney(n) {
  return `₺${Number(n).toLocaleString('tr-TR')}`
}

export function DashboardPage() {
  const [analytics, setAnalytics] = useState(null)
  const [liveSales, setLiveSales] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    async function load() {
      try {
        const [dash, live] = await Promise.all([adminApi.dashboard(), adminApi.liveSales()])
        if (!cancelled) {
          setAnalytics(dash)
          setLiveSales(live.sales ?? [])
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    const iv = setInterval(async () => {
      try {
        const live = await adminApi.liveSales()
        if (!cancelled) setLiveSales(live.sales ?? [])
      } catch {
        /* ignore */
      }
    }, 15000)
    return () => {
      cancelled = true
      clearInterval(iv)
    }
  }, [])

  if (loading) return <Skeleton className="h-96 w-full" />
  if (!analytics) return <p className="admin-page-desc">Dashboard verisi yüklenemedi.</p>

  const a = analytics

  return (
    <div>
      <PageHeader title="Dashboard" description="Gerçek zamanlı analitik ve KPI özeti" />

      <div className="admin-stats-grid">
        <StatCard label="Bugünkü Gelir" value={formatMoney(a.revenueToday)} icon={DollarSign} accent="green" />
        <StatCard label="Haftalık Gelir" value={formatMoney(a.revenueWeek)} sub={`${a.ordersWeek} sipariş`} icon={ShoppingBag} />
        <StatCard label="Aylık Gelir" value={formatMoney(a.revenueMonth)} trend={12} icon={DollarSign} />
        <StatCard label="Aktif Kullanıcı" value={a.activeUsers} icon={Users} accent="blue" />
      </div>

      <div className="admin-alert-row">
        <StatCard label="Bekleyen İade" value={a.pendingRefunds} accent="orange" />
        <StatCard label="Satıcı Onayı" value={a.pendingSellers} accent="orange" />
        <StatCard label="Fraud Uyarı" value={a.openFraudAlerts} icon={AlertTriangle} accent="red" />
        <StatCard label="Açık Ticket" value={a.openTickets} />
      </div>

      <div className="admin-charts-grid">
        <Card className="admin-chart-card">
          <CardHeader>
            <CardTitle>Gelir Trendi (14 gün)</CardTitle>
          </CardHeader>
          <RevenueChart data={a.revenueChart} />
        </Card>
        <Card className="admin-chart-card">
          <CardHeader>
            <CardTitle>Kategori Dağılımı</CardTitle>
          </CardHeader>
          <CategoryPieChart data={a.categoryChart} />
        </Card>
      </div>

      <div className="admin-two-col">
        <Card>
          <CardHeader>
            <CardTitle className="admin-live-title">
              <Radio size={16} className="admin-live-dot" /> Canlı Satışlar
            </CardTitle>
          </CardHeader>
          <ul className="admin-live-list">
            {liveSales.map((s) => (
              <li key={s.id} className="admin-live-item">
                <span>
                  <strong>{s.orderNumber}</strong> — {s.customerName}
                </span>
                <span>
                  {formatMoney(s.total)} · {s.city}
                </span>
              </li>
            ))}
          </ul>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>En Çok Satan Ürünler</CardTitle>
          </CardHeader>
          <ul className="admin-top-list">
            {a.topProducts.map((p) => (
              <li key={p.id}>
                <span>{p.name}</span>
                <span>{p.sales} adet · {formatMoney(p.revenue)}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  )
}
