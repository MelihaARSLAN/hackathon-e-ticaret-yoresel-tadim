import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { sellerApi, getSellerToken, setSellerToken } from '../../services/sellerApi'
import { demoGetUser, isDemoToken, demoLogout } from '../mock/demoAuth'

const SellerAuthContext = createContext(null)

export function SellerAuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(async () => {
    const token = getSellerToken()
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
      const { user: u } = await sellerApi.me()
      setUser(u)
    } catch {
      setSellerToken(null)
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
    const { token, user: u } = await sellerApi.login(email, password)
    setSellerToken(token)
    setUser(u)
    return u
  }, [])

  const logout = useCallback(async () => {
    try {
      await sellerApi.logout()
    } catch {
      /* ignore */
    }
    setSellerToken(null)
    demoLogout()
    setUser(null)
  }, [])

  const value = useMemo(() => ({ user, loading, login, logout, refresh }), [user, loading, login, logout, refresh])

  return <SellerAuthContext.Provider value={value}>{children}</SellerAuthContext.Provider>
}

export function useSellerAuth() {
  const ctx = useContext(SellerAuthContext)
  if (!ctx) throw new Error('useSellerAuth outside provider')
  return ctx
}
