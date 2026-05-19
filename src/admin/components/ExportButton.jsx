import { useState } from 'react'
import { Download } from 'lucide-react'
import { Button } from '../../components/ds/Button'
import { adminApi } from '../../services/adminApi'
import { PermissionGate } from './PermissionGate'

export function ExportButton({ entity, params = {}, label = 'CSV İndir' }) {
  const [loading, setLoading] = useState(false)

  async function handleExport() {
    setLoading(true)
    try {
      await adminApi.exportCsv(entity, params)
    } catch (e) {
      alert(e.message || 'Export başarısız')
    } finally {
      setLoading(false)
    }
  }

  return (
    <PermissionGate permission="analytics.export">
      <Button variant="outline" size="sm" loading={loading} leftIcon={Download} onClick={handleExport}>
        {label}
      </Button>
    </PermissionGate>
  )
}
