import { useMemo } from 'react'
import { adminApi } from '../../services/adminApi'
import { useAdminList } from '../hooks/useAdminList'
import { PageHeader } from '../components/PageHeader'
import { DataTable } from '../components/DataTable'
import { FilterBar } from '../components/FilterBar'
import { StatusBadge } from '../components/StatusBadge'
import { Select } from '../../components/ds/Form'
import { PermissionGate } from '../components/PermissionGate'

export function TicketsPage() {
  const fetcher = useMemo(() => (p) => adminApi.tickets(p), [])
  const { data, loading, params, setParams, reload } = useAdminList(fetcher)

  const columns = [
    { key: 'subject', label: 'Konu' },
    { key: 'customerName', label: 'Müşteri' },
    { key: 'category', label: 'Kategori' },
    { key: 'priority', label: 'Öncelik', render: (r) => <StatusBadge status={r.priority} /> },
    { key: 'status', label: 'Durum', render: (r) => <StatusBadge status={r.status} /> },
    { key: 'messages', label: 'Mesaj' },
    {
      key: 'actions',
      label: 'İşlem',
      render: (r) => (
        <PermissionGate permission="tickets.write">
          <Select
            value={r.status}
            onChange={async (e) => {
              await adminApi.updateTicket(r.id, { status: e.target.value })
              reload()
            }}
            className="admin-inline-select"
          >
            <option value="open">Açık</option>
            <option value="in_progress">İşlemde</option>
            <option value="resolved">Çözüldü</option>
            <option value="closed">Kapalı</option>
          </Select>
        </PermissionGate>
      ),
    },
  ]

  return (
    <div>
      <PageHeader title="Destek Ticket Sistemi" description={`${data.total} ticket`} />
      <FilterBar
        search={params.search}
        onSearchChange={(v) => setParams((p) => ({ ...p, search: v, page: 1 }))}
        status={params.status}
        onStatusChange={(v) => setParams((p) => ({ ...p, status: v, page: 1 }))}
        statusOptions={[
          { value: 'open', label: 'Açık' },
          { value: 'in_progress', label: 'İşlemde' },
          { value: 'resolved', label: 'Çözüldü' },
        ]}
      />
      <DataTable columns={columns} rows={data.items} loading={loading} />
    </div>
  )
}
