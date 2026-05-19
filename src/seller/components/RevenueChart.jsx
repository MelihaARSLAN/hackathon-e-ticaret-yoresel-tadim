import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

export function RevenueChart({ data }) {
  return (
    <ResponsiveContainer width="100%" height={220}>
      <AreaChart data={data}>
        <defs>
          <linearGradient id="sellerRev" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f27a1a" stopOpacity={0.4} />
            <stop offset="100%" stopColor="#f27a1a" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
        <XAxis dataKey="date" tick={{ fontSize: 11 }} />
        <YAxis tick={{ fontSize: 11 }} />
        <Tooltip formatter={(v) => [`₺${Number(v).toLocaleString('tr-TR')}`, 'Gelir']} />
        <Area type="monotone" dataKey="revenue" stroke="#f27a1a" fill="url(#sellerRev)" strokeWidth={2} />
      </AreaChart>
    </ResponsiveContainer>
  )
}
