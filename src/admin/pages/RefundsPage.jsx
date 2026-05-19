import { useMemo } from 'react'
import { adminApi } from '../../services/adminApi'
import { useAdminList } from '../hooks/useAdminList'
import { PageHeader } from '../components/PageHeader'
import { DataTable } from '../components/DataTable'
import { FilterBar } from '../components/FilterBar'
import { StatusBadge } from '../components/StatusBadge'
import { ExportButton } from '../components/ExportButton'
import { Button } from '../../components/ds/Button'
import { PermissionGate } from '../components/PermissionGate'

const STATUS_OPTS = [
  { value: 'pending', label: 'Beklemede' },
  { value: 'approved', label: 'Onaylandı' },
  { value: 'rejected', label: 'Reddedildi' },
  { value: 'processed', label: 'İşlendi' },
]

export function RefundsPage() {
  const fetcher = useMemo(() => (p) => adminApi.refunds(p), [])
  const { data, loading, params, setParams, reload } = useAdminList(fetcher)

  const columns = [
    { key: 'orderNumber', label: 'Sipariş' },
    { key: 'customerName', label: 'Müşteri' },
    { key: 'amount', label: 'Tutar', render: (r) => `₺${r.amount}` },
    { key: 'reason', label: 'Sebep' },
    { key: 'status', label: 'Durum', render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'actions',
      label: 'İşlem',
      render: (r) =>
        r.status === 'pending' ? (
          <PermissionGate permission="refunds.write">
            <div className="admin-row-actions">
              <Button size="sm" onClick={async () => { await adminApi.updateRefund(r.id, { status: 'approved' }); reload() }}>
                Onayla
              </Button>
              <Button size="sm" variant="danger" onClick={async () => { await adminApi.updateRefund(r.id, { status: 'rejected' }); reload() }}>
                Reddet
              </Button>
            </div>
          </PermissionGate>
        ) : null,
    },
  ]

  return (
    <div>
      <PageHeader title="İade Yönetimi" actions={<ExportButton entity="refunds" params={params} />} />
      <FilterBar
        search={params.search}
        onSearchChange={(v) => setParams((p) => ({ ...p, search: v, page: 1 }))}
        status={params.status}
        onStatusChange={(v) => setParams((p) => ({ ...p, status: v, page: 1 }))}
        statusOptions={STATUS_OPTS}
      />
      <DataTable columns={columns} rows={data.items} loading={loading} />
    </div>
  )
}
