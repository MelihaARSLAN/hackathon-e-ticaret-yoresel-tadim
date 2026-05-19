import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { adminApi, getAdminToken, setAdminToken } from '../../services/adminApi'
import { demoGetUser, isDemoToken, demoLogout } from '../mock/demoAuth'

const AdminAuthContext = createContext(null)

export function AdminAuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(async () => {
    const token = getAdminToken()
    if (!token) {
      setUser(null)
      setLoading(false)
      return
    }
    if (isDemoToken(token)) {
      setUser(demoGetUser())
      setLoading(false)
      return
    }
    try {
      const { user: u } = await adminApi.me()
      setUser(u)
    } catch {
      setAdminToken(null)
      demoLogout()
      setUser(null)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  const login = useCallback(async (email, password) => {
    const { token, user: u } = await adminApi.login(email, password)
    setAdminToken(token)
    setUser(u)
    return u
  }, [])

  const logout = useCallback(async () => {
    try {
      await adminApi.logout()
    } catch {
      /* ignore */
    }
    setAdminToken(null)
    demoLogout()
    setUser(null)
  }, [])

  const hasPermission = useCallback(
    (perm) => user?.permissions?.includes(perm) ?? false,
    [user],
  )

  const value = useMemo(
    () => ({ user, loading, login, logout, refresh, hasPermission }),
    [user, loading, login, logout, refresh, hasPermission],
  )

  return <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>
}

export function useAdminAuth() {
  const ctx = useContext(AdminAuthContext)
  if (!ctx) throw new Error('useAdminAuth outside provider')
  return ctx
}
