const DEMO_USER_KEY = 'yt_admin_user'

export const DEMO_ACCOUNTS = {
  'admin@yoreseltadim.com': {
    password: 'admin123',
    user: {
      id: 'adm-1',
      email: 'admin@yoreseltadim.com',
      name: 'Platform Admin',
      role: 'platform_admin',
      permissions: [
        'dashboard.view', 'orders.read', 'orders.write', 'refunds.read', 'refunds.write',
        'sellers.read', 'sellers.approve', 'fraud.read', 'fraud.write', 'users.read', 'users.ban',
        'campaigns.read', 'campaigns.write', 'banners.read', 'banners.write',
        'roles.read', 'roles.write', 'tickets.read', 'tickets.write', 'analytics.export',
      ],
    },
  },
  'destek@yoreseltadim.com': {
    password: 'destek123',
    user: {
      id: 'adm-2',
      email: 'destek@yoreseltadim.com',
      name: 'Destek Ekibi',
      role: 'support_agent',
      permissions: [
        'dashboard.view', 'orders.read', 'orders.write', 'refunds.read', 'refunds.write',
        'tickets.read', 'tickets.write', 'users.read',
      ],
    },
  },
}

export const DEMO_TOKEN = 'demo-local-session'

export function isDemoToken(token) {
  return token === DEMO_TOKEN
}

export function demoLogin(email, password) {
  const entry = DEMO_ACCOUNTS[email.trim().toLowerCase()]
  if (!entry || entry.password !== password) return null
  localStorage.setItem(DEMO_USER_KEY, JSON.stringify(entry.user))
  return { token: DEMO_TOKEN, user: entry.user }
}

export function demoGetUser() {
  try {
    const raw = localStorage.getItem(DEMO_USER_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function demoLogout() {
  localStorage.removeItem(DEMO_USER_KEY)
}
