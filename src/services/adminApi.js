import { demoLogin, demoGetUser, demoLogout, isDemoToken, DEMO_TOKEN } from '../admin/mock/demoAuth'
import { demoFetch } from '../admin/mock/demoApi'

const BASE = '/api/admin'
const TOKEN_KEY = 'yt_admin_token'

export function getAdminToken() {
  return localStorage.getItem(TOKEN_KEY)
}

export function setAdminToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token)
  else localStorage.removeItem(TOKEN_KEY)
}

function shouldUseDemoFallback(error, res) {
  if (!res) return true
  if (res.status === 404 || res.status === 502 || res.status === 503) return true
  return false
}

async function adminFetch(path, options = {}) {
  const token = getAdminToken()

  if (isDemoToken(token)) {
    return demoFetch(path, options)
  }

  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  }

  let res
  try {
    res = await fetch(`${BASE}${path}`, { ...options, headers })
  } catch (networkErr) {
    if (path === '/auth/login' && options.method === 'POST') {
      const body = JSON.parse(options.body || '{}')
      const demo = demoLogin(body.email, body.password)
      if (demo) {
        setAdminToken(demo.token)
        return demo
      }
    }
    if (path === '/auth/me' && isDemoToken(getAdminToken())) {
      return { user: demoGetUser() }
    }
    throw networkErr
  }

  if (res.status === 401 && !path.includes('/auth/login')) {
    setAdminToken(null)
    demoLogout()
    window.location.href = '/admin/login'
    throw new Error('Oturum sona erdi')
  }

  if (!res.ok) {
    if (path === '/auth/login' && options.method === 'POST' && shouldUseDemoFallback(null, res)) {
      const body = JSON.parse(options.body || '{}')
      const demo = demoLogin(body.email, body.password)
      if (demo) {
        setAdminToken(DEMO_TOKEN)
        return demo
      }
    }
    const err = await res.json().catch(() => ({}))
    throw new Error(err.message || err.error || `HTTP ${res.status}`)
  }

  if (res.status === 204) return null
  return res.json()
}

export const adminApi = {
  login: (email, password) =>
    adminFetch('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  logout: async () => {
    if (isDemoToken(getAdminToken())) {
      setAdminToken(null)
      demoLogout()
      return { ok: true }
    }
    return adminFetch('/auth/logout', { method: 'POST' })
  },
  me: () => adminFetch('/auth/me'),
  dashboard: () => adminFetch('/dashboard'),
  liveSales: () => adminFetch('/dashboard/live-sales'),
  orders: (params) => adminFetch(`/orders?${new URLSearchParams(params)}`),
  updateOrder: (id, body) => adminFetch(`/orders/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  refunds: (params) => adminFetch(`/refunds?${new URLSearchParams(params)}`),
  updateRefund: (id, body) => adminFetch(`/refunds/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  sellers: (params) => adminFetch(`/sellers?${new URLSearchParams(params)}`),
  updateSeller: (id, body) => adminFetch(`/sellers/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  fraud: (params) => adminFetch(`/fraud?${new URLSearchParams(params)}`),
  updateFraud: (id, body) => adminFetch(`/fraud/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  users: (params) => adminFetch(`/users?${new URLSearchParams(params)}`),
  banUser: (id, body) => adminFetch(`/users/${id}/ban`, { method: 'PATCH', body: JSON.stringify(body) }),
  campaigns: (params) => adminFetch(`/campaigns?${new URLSearchParams(params)}`),
  createCampaign: (body) => adminFetch('/campaigns', { method: 'POST', body: JSON.stringify(body) }),
  updateCampaign: (id, body) => adminFetch(`/campaigns/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  deleteCampaign: (id) => adminFetch(`/campaigns/${id}`, { method: 'DELETE' }),
  banners: () => adminFetch('/banners'),
  createBanner: (body) => adminFetch('/banners', { method: 'POST', body: JSON.stringify(body) }),
  updateBanner: (id, body) => adminFetch(`/banners/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  deleteBanner: (id) => adminFetch(`/banners/${id}`, { method: 'DELETE' }),
  roles: () => adminFetch('/roles'),
  updateRole: (id, body) => adminFetch(`/roles/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  tickets: (params) => adminFetch(`/tickets?${new URLSearchParams(params)}`),
  updateTicket: (id, body) => adminFetch(`/tickets/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  exportCsv: async (entity, params = {}) => {
    if (isDemoToken(getAdminToken())) {
      alert('Demo modda export simüle edildi.')
      return
    }
    const token = getAdminToken()
    const qs = new URLSearchParams(params).toString()
    const res = await fetch(`${BASE}/export/${entity}?${qs}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
    if (!res.ok) throw new Error('Export failed')
    const blob = await res.blob()
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${entity}-${Date.now()}.csv`
    a.click()
    URL.revokeObjectURL(url)
  },
}
