const USER_KEY = 'yt_seller_user'
export const DEMO_TOKEN = 'seller-demo-local'
export const DEMO_ACCOUNT = {
  email: 'seller@yoreseltadim.com',
  password: 'seller123',
  user: {
    id: 'usr-sel-1',
    sellerId: 'sel-1',
    email: 'seller@yoreseltadim.com',
    name: 'Murat Ak',
    storeName: 'Karadeniz Arıcılık',
    commissionRate: 0.12,
  },
}

export function isDemoToken(t) {
  return t === DEMO_TOKEN
}

export function demoLogin(email, password) {
  if (email.trim().toLowerCase() !== DEMO_ACCOUNT.email || password !== DEMO_ACCOUNT.password) return null
  localStorage.setItem(USER_KEY, JSON.stringify(DEMO_ACCOUNT.user))
  return { token: DEMO_TOKEN, user: DEMO_ACCOUNT.user }
}

export function demoGetUser() {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY) || 'null')
  } catch {
    return null
  }
}

export function demoLogout() {
  localStorage.removeItem(USER_KEY)
}
