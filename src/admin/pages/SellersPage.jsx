import { useMemo } from 'react'
import { adminApi } from '../../services/adminApi'
import { useAdminList } from '../hooks/useAdminList'
import { PageHeader } from '../components/PageHeader'
import { DataTable } from '../components/DataTable'
import { FilterBar } from '../components/FilterBar'
import { StatusBadge } from '../components/StatusBadge'
import { Button } from '../../components/ds/Button'
import { PermissionGate } from '../components/PermissionGate'

export function SellersPage() {
  const fetcher = useMemo(() => (p) => adminApi.sellers(p), [])
  const { data, loading, params, setParams, reload } = useAdminList(fetcher)

  const columns = [
    { key: 'companyName', label: 'Firma' },
    { key: 'contactName', label: 'Yetkili' },
    { key: 'email', label: 'E-posta' },
    { key: 'region', label: 'Bölge' },
    { key: 'productCount', label: 'Ürün' },
    { key: 'status', label: 'Durum', render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'actions',
      label: 'Onay',
      render: (r) =>
        r.status === 'pending' ? (
          <PermissionGate permission="sellers.approve">
            <div className="admin-row-actions">
              <Button size="sm" onClick={async () => { await adminApi.updateSeller(r.id, { status: 'approved' }); reload() }}>
                Onayla
              </Button>
              <Button size="sm" variant="danger" onClick={async () => { await adminApi.updateSeller(r.id, { status: 'rejected' }); reload() }}>
                Reddet
              </Button>
            </div>
          </PermissionGate>
        ) : null,
    },
  ]

  return (
    <div>
      <PageHeader title="Satıcı Onay Sistemi" description="Başvuruları inceleyin ve onaylayın" />
      <FilterBar
        search={params.search}
        onSearchChange={(v) => setParams((p) => ({ ...p, search: v, page: 1 }))}
        status={params.status}
        onStatusChange={(v) => setParams((p) => ({ ...p, status: v, page: 1 }))}
        statusOptions={[
          { value: 'pending', label: 'Beklemede' },
          { value: 'approved', label: 'Onaylı' },
          { value: 'rejected', label: 'Red' },
        ]}
      />
      <DataTable columns={columns} rows={data.items} loading={loading} />
    </div>
  )
}
