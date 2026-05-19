import { useEffect, useState } from 'react'
import { adminApi } from '../../services/adminApi'
import { PageHeader } from '../components/PageHeader'
import { Card, CardHeader, CardTitle, CardDescription } from '../../components/ds/Card'
import { Checkbox } from '../../components/ds/Form'
import { PermissionGate } from '../components/PermissionGate'

const ALL_PERMS = [
  'dashboard.view', 'orders.read', 'orders.write', 'refunds.read', 'refunds.write',
  'sellers.read', 'sellers.approve', 'fraud.read', 'fraud.write', 'users.read', 'users.ban',
  'campaigns.read', 'campaigns.write', 'banners.read', 'banners.write',
  'roles.read', 'roles.write', 'tickets.read', 'tickets.write', 'analytics.export',
]

export function RolesPage() {
  const [roles, setRoles] = useState([])

  useEffect(() => {
    adminApi.roles().then((r) => setRoles(r.items))
  }, [])

  async function togglePerm(roleId, perm, checked) {
    const role = roles.find((r) => r.id === roleId)
    if (!role) return
    const permissions = checked ? [...role.permissions, perm] : role.permissions.filter((p) => p !== perm)
    const updated = await adminApi.updateRole(roleId, { permissions })
    setRoles((prev) => prev.map((r) => (r.id === roleId ? updated : r)))
  }

  return (
    <div>
      <PageHeader title="Rol & İzin Sistemi" description="RBAC — rol bazlı erişim kontrolü" />
      <div className="admin-roles-grid">
        {roles.map((role) => (
          <Card key={role.id}>
            <CardHeader>
              <CardTitle>{role.name}</CardTitle>
              <CardDescription>{role.description} · {role.code}</CardDescription>
            </CardHeader>
            <ul className="admin-perm-list">
              {ALL_PERMS.map((perm) => (
                <li key={perm}>
                  <PermissionGate permission="roles.write" fallback={<span>{perm}</span>}>
                    <Checkbox
                      label={perm}
                      checked={role.permissions.includes(perm)}
                      onChange={(e) => togglePerm(role.id, perm, e.target.checked)}
                    />
                  </PermissionGate>
                </li>
              ))}
            </ul>
          </Card>
        ))}
      </div>
    </div>
  )
}
