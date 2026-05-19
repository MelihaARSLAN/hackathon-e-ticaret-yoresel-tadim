import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

const COLORS = ['#2d5a1b', '#d48b2d', '#8b4513', '#4a7c59', '#c45c26']

export function RevenueChart({ data }) {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <AreaChart data={data}>
        <defs>
          <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2d5a1b" stopOpacity={0.35} />
            <stop offset="100%" stopColor="#2d5a1b" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#e8e4df" />
        <XAxis dataKey="date" tick={{ fontSize: 12 }} stroke="#6b6560" />
        <YAxis tick={{ fontSize: 12 }} stroke="#6b6560" />
        <Tooltip formatter={(v) => [`₺${Number(v).toLocaleString('tr-TR')}`, 'Gelir']} />
        <Area type="monotone" dataKey="revenue" stroke="#2d5a1b" fill="url(#revGrad)" strokeWidth={2} />
      </AreaChart>
    </ResponsiveContainer>
  )
}

export function CategoryPieChart({ data }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <PieChart>
        <Pie data={data} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label>
          {data.map((_, i) => (
            <Cell key={i} fill={COLORS[i % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip formatter={(v) => `₺${Number(v).toLocaleString('tr-TR')}`} />
      </PieChart>
    </ResponsiveContainer>
  )
}

export function OrdersBarChart({ data }) {
  return (
    <ResponsiveContainer width="100%" height={200}>
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e8e4df" />
        <XAxis dataKey="date" tick={{ fontSize: 11 }} />
        <YAxis tick={{ fontSize: 11 }} />
        <Tooltip />
        <Bar dataKey="orders" fill="#d48b2d" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  )
}
