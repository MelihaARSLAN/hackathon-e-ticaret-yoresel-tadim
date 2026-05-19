import { useMemo } from 'react'
import { adminApi } from '../../services/adminApi'
import { useAdminList } from '../hooks/useAdminList'
import { PageHeader } from '../components/PageHeader'
import { DataTable } from '../components/DataTable'
import { FilterBar } from '../components/FilterBar'
import { StatusBadge } from '../components/StatusBadge'
import { ExportButton } from '../components/ExportButton'
import { Select } from '../../components/ds/Form'
import { PermissionGate } from '../components/PermissionGate'

const STATUS_OPTS = [
  { value: 'pending', label: 'Beklemede' },
  { value: 'paid', label: 'Ödendi' },
  { value: 'processing', label: 'Hazırlanıyor' },
  { value: 'shipped', label: 'Kargoda' },
  { value: 'delivered', label: 'Teslim' },
  { value: 'cancelled', label: 'İptal' },
]

export function OrdersPage() {
  const fetcher = useMemo(() => (p) => adminApi.orders(p), [])
  const { data, loading, params, setParams, reload } = useAdminList(fetcher)

  const columns = [
    { key: 'orderNumber', label: 'Sipariş No' },
    { key: 'customerName', label: 'Müşteri' },
    { key: 'sellerName', label: 'Satıcı' },
    { key: 'total', label: 'Tutar', render: (r) => `₺${r.total.toLocaleString('tr-TR')}` },
    { key: 'status', label: 'Durum', render: (r) => <StatusBadge status={r.status} /> },
    { key: 'shippingCity', label: 'Şehir' },
    {
      key: 'actions',
      label: 'İşlem',
      render: (r) => (
        <PermissionGate permission="orders.write">
          <Select
            value={r.status}
            onChange={async (e) => {
              await adminApi.updateOrder(r.id, { status: e.target.value })
              reload()
            }}
            className="admin-inline-select"
          >
            {STATUS_OPTS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </Select>
        </PermissionGate>
      ),
    },
  ]

  return (
    <div>
      <PageHeader
        title="Sipariş Yönetimi"
        description={`${data.total} sipariş`}
        actions={<ExportButton entity="orders" params={params} />}
      />
      <FilterBar
        search={params.search}
        onSearchChange={(v) => setParams((p) => ({ ...p, search: v, page: 1 }))}
        status={params.status}
        onStatusChange={(v) => setParams((p) => ({ ...p, status: v, page: 1 }))}
        statusOptions={STATUS_OPTS}
      />
      <DataTable columns={columns} rows={data.items} loading={loading} emptyTitle="Sipariş bulunamadı" />
    </div>
  )
}
