/**
 * Frontend güvenlik istemcisi — JWT + CSRF + ödeme imzası
 */

const TOKEN_KEY = 'yt_access_token'
const REFRESH_KEY = 'yt_refresh_token'
const FAMILY_KEY = 'yt_token_family'
const SESSION_KEY = 'yt_session_id'

export function getAccessToken() {
  return sessionStorage.getItem(TOKEN_KEY)
}

export function setTokens({ accessToken, refreshToken, familyId }) {
  sessionStorage.setItem(TOKEN_KEY, accessToken)
  if (refreshToken) sessionStorage.setItem(REFRESH_KEY, refreshToken)
  if (familyId) sessionStorage.setItem(FAMILY_KEY, familyId)
}

export function getSessionId() {
  let sid = sessionStorage.getItem(SESSION_KEY)
  if (!sid) {
    sid = crypto.randomUUID()
    sessionStorage.setItem(SESSION_KEY, sid)
  }
  return sid
}

export async function secureFetch(path, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    'X-Session-Id': getSessionId(),
    ...(getAccessToken() ? { Authorization: `Bearer ${getAccessToken()}` } : {}),
    ...options.headers,
  }

  let res = await fetch(path, { ...options, headers, credentials: 'same-origin' })

  if (res.status === 401 && sessionStorage.getItem(REFRESH_KEY)) {
    const refreshed = await refreshAccessToken()
    if (refreshed) {
      headers.Authorization = `Bearer ${getAccessToken()}`
      res = await fetch(path, { ...options, headers, credentials: 'same-origin' })
    }
  }

  return res
}

export async function refreshAccessToken() {
  const refreshToken = sessionStorage.getItem(REFRESH_KEY)
  if (!refreshToken) return false

  const res = await fetch('/api/auth/refresh', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken }),
  })

  if (!res.ok) {
    sessionStorage.clear()
    return false
  }

  const data = await res.json()
  setTokens(data)
  return true
}

/** XSS — kullanıcı içeriğini DOM'a yazmadan önce */
export function escapeHtml(text) {
  const div = document.createElement('div')
  div.textContent = text
  return div.innerHTML
}
