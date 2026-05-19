import { useMemo } from 'react'
import { adminApi } from '../../services/adminApi'
import { useAdminList } from '../hooks/useAdminList'
import { PageHeader } from '../components/PageHeader'
import { DataTable } from '../components/DataTable'
import { StatusBadge } from '../components/StatusBadge'
import { Select } from '../../components/ds/Form'
import { PermissionGate } from '../components/PermissionGate'

export function FraudPage() {
  const fetcher = useMemo(() => (p) => adminApi.fraud(p), [])
  const { data, loading, reload } = useAdminList(fetcher)

  const columns = [
    { key: 'orderNumber', label: 'Sipariş' },
    { key: 'type', label: 'Tip' },
    { key: 'severity', label: 'Önem', render: (r) => <StatusBadge status={r.severity} /> },
    { key: 'score', label: 'Skor', render: (r) => `${(r.score * 100).toFixed(0)}%` },
    { key: 'description', label: 'Açıklama' },
    { key: 'status', label: 'Durum', render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'actions',
      label: 'İşlem',
      render: (r) => (
        <PermissionGate permission="fraud.write">
          <Select
            value={r.status}
            onChange={async (e) => {
              await adminApi.updateFraud(r.id, { status: e.target.value })
              reload()
            }}
            className="admin-inline-select"
          >
            <option value="open">Açık</option>
            <option value="investigating">İnceleniyor</option>
            <option value="resolved">Çözüldü</option>
            <option value="false_positive">Yanlış alarm</option>
          </Select>
        </PermissionGate>
      ),
    },
  ]

  return (
    <div>
      <PageHeader title="Fraud Detection" description="Dolandırıcılık uyarıları ve risk skorları" />
      <DataTable columns={columns} rows={data.items} loading={loading} emptyTitle="Uyarı yok" />
    </div>
  )
}
