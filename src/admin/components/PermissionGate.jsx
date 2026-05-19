import { useAdminAuth } from '../context/AdminAuthContext'

export function PermissionGate({ permission, children, fallback = null }) {
  const { hasPermission } = useAdminAuth()
  if (!hasPermission(permission)) return fallback
  return children
}
