import { demoLogin, demoGetUser, demoLogout, isDemoToken, DEMO_TOKEN } from '../seller/mock/demoAuth'
import { demoFetch } from '../seller/mock/demoApi'

const BASE = '/api/seller'
const TOKEN_KEY = 'yt_seller_token'

export function getSellerToken() {
  return localStorage.getItem(TOKEN_KEY)
}

export function setSellerToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token)
  else localStorage.removeItem(TOKEN_KEY)
}

async function sellerFetch(path, options = {}) {
  const token = getSellerToken()
  if (isDemoToken(token)) return demoFetch(path, options)

  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  }

  let res
  try {
    res = await fetch(`${BASE}${path}`, { ...options, headers })
  } catch {
    if (path === '/auth/login' && options.method === 'POST') {
      const body = JSON.parse(options.body || '{}')
      const demo = demoLogin(body.email, body.password)
      if (demo) {
        setSellerToken(demo.token)
        return demo
      }
    }
    throw new Error('Bağlantı hatası')
  }

  if (res.status === 401 && !path.includes('/auth/login')) {
    setSellerToken(null)
    demoLogout()
    window.location.href = '/seller/login'
    throw new Error('Oturum sona erdi')
  }

  if (!res.ok) {
    if (path === '/auth/login' && options.method === 'POST') {
      const body = JSON.parse(options.body || '{}')
      const demo = demoLogin(body.email, body.password)
      if (demo) {
        setSellerToken(DEMO_TOKEN)
        return demo
      }
    }
    const err = await res.json().catch(() => ({}))
    throw new Error(err.error || `HTTP ${res.status}`)
  }

  if (res.status === 204) return null
  return res.json()
}

export const sellerApi = {
  login: (email, password) => sellerFetch('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  logout: async () => {
    if (isDemoToken(getSellerToken())) {
      setSellerToken(null)
      demoLogout()
      return { ok: true }
    }
    return sellerFetch('/auth/logout', { method: 'POST' })
  },
  me: () => sellerFetch('/auth/me'),
  dashboard: () => sellerFetch('/dashboard'),
  products: () => sellerFetch('/products'),
  createProduct: (body) => sellerFetch('/products', { method: 'POST', body: JSON.stringify(body) }),
  updateProduct: (id, body) => sellerFetch(`/products/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  updateStock: (id, stock) => sellerFetch(`/products/${id}/stock`, { method: 'PATCH', body: JSON.stringify({ stock }) }),
  addVariant: (productId, body) => sellerFetch(`/products/${productId}/variants`, { method: 'POST', body: JSON.stringify(body) }),
  updateVariant: (productId, variantId, body) =>
    sellerFetch(`/products/${productId}/variants/${variantId}`, { method: 'PATCH', body: JSON.stringify(body) }),
  orders: (status) => sellerFetch(`/orders${status ? `?status=${status}` : ''}`),
  updateOrder: (id, body) => sellerFetch(`/orders/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  campaigns: () => sellerFetch('/campaigns'),
  createCampaign: (body) => sellerFetch('/campaigns', { method: 'POST', body: JSON.stringify(body) }),
  coupons: () => sellerFetch('/coupons'),
  createCoupon: (body) => sellerFetch('/coupons', { method: 'POST', body: JSON.stringify(body) }),
  commissions: () => sellerFetch('/commissions'),
  aiSuggestions: () => sellerFetch('/ai/suggestions'),
}
