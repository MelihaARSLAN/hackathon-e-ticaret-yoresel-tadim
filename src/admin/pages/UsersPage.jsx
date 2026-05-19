import { useMemo } from 'react'
import { adminApi } from '../../services/adminApi'
import { useAdminList } from '../hooks/useAdminList'
import { PageHeader } from '../components/PageHeader'
import { DataTable } from '../components/DataTable'
import { FilterBar } from '../components/FilterBar'
import { ExportButton } from '../components/ExportButton'
import { Button } from '../../components/ds/Button'
import { Badge } from '../../components/ds/Badge'
import { PermissionGate } from '../components/PermissionGate'

export function UsersPage() {
  const fetcher = useMemo(() => (p) => adminApi.users(p), [])
  const { data, loading, params, setParams, reload } = useAdminList(fetcher)

  const columns = [
    { key: 'name', label: 'Ad' },
    { key: 'email', label: 'E-posta' },
    { key: 'ordersCount', label: 'Sipariş' },
    { key: 'totalSpent', label: 'Harcama', render: (r) => `₺${r.totalSpent.toLocaleString('tr-TR')}` },
    {
      key: 'banned',
      label: 'Durum',
      render: (r) => (r.banned ? <Badge variant="sale">Banlı</Badge> : <Badge variant="accent">Aktif</Badge>),
    },
    {
      key: 'actions',
      label: 'Ban',
      render: (r) => (
        <PermissionGate permission="users.ban">
          <Button
            size="sm"
            variant={r.banned ? 'outline' : 'danger'}
            onClick={async () => {
              await adminApi.banUser(r.id, { banned: !r.banned, banReason: r.banned ? undefined : 'Yönetici kararı' })
              reload()
            }}
          >
            {r.banned ? 'Banı Kaldır' : 'Banla'}
          </Button>
        </PermissionGate>
      ),
    },
  ]

  return (
    <div>
      <PageHeader title="Kullanıcı Yönetimi" actions={<ExportButton entity="users" params={params} />} />
      <FilterBar search={params.search} onSearchChange={(v) => setParams((p) => ({ ...p, search: v, page: 1 }))} />
      <DataTable columns={columns} rows={data.items} loading={loading} />
    </div>
  )
}
