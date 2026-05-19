import { useEffect, useState } from 'react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { sellerApi } from '../../services/sellerApi'
import { PageHeader } from '../components/PageHeader'
import { StatCard } from '../components/StatCard'
import { RevenueChart } from '../components/RevenueChart'
import { Card, CardHeader, CardTitle } from '../../components/ds/Card'
import { Skeleton } from '../../components/ds/Skeleton'

const fmt = (n) => `₺${Number(n).toLocaleString('tr-TR')}`

export function AnalyticsPage() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    sellerApi.dashboard().then((d) => {
      setData(d)
      setLoading(false)
    })
    const iv = setInterval(() => sellerApi.dashboard().then(setData), 20000)
    return () => clearInterval(iv)
  }, [])

  if (loading) return <Skeleton className="h-80 w-full" />
  if (!data) return null

  return (
    <div>
      <PageHeader title="Canlı Satış Analizi" description="Gerçek zamanlı performans metrikleri" />
      <div className="seller-stats-grid">
        <StatCard label="Bugün" value={fmt(data.revenueToday)} variant="primary" />
        <StatCard label="Sipariş (bugün)" value={data.ordersToday} />
        <StatCard label="Haftalık gelir" value={fmt(data.revenueWeek)} />
        <StatCard label="Aylık gelir" value={fmt(data.revenueMonth)} />
      </div>
      <Card className="seller-chart-card">
        <CardHeader><CardTitle>Gelir Grafiği</CardTitle></CardHeader>
        <RevenueChart data={data.revenueChart} />
      </Card>
      <Card>
        <CardHeader><CardTitle>Sipariş Adedi</CardTitle></CardHeader>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={data.revenueChart}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} />
            <Tooltip />
            <Bar dataKey="orders" fill="#f27a1a" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </Card>
      <Card>
        <CardHeader><CardTitle>En Çok Satan</CardTitle></CardHeader>
        <ul className="seller-top-list">
          {(data.topProducts ?? []).map((p) => (
            <li key={p.id}><span>{p.name}</span><span>{p.sales} adet · {fmt(p.revenue)}</span></li>
          ))}
        </ul>
      </Card>
    </div>
  )
}
