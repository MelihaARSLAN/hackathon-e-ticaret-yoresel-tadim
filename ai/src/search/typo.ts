/** Türkçe normalize + Levenshtein typo tolerance (Trendyol tarzı) */

export function normalizeTr(text: string): string {
  return text
    .toLowerCase()
    .replace(/ı/g, 'i')
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c')
    .trim()
}

export function levenshtein(a: string, b: string): number {
  const m = a.length
  const n = b.length
  const dp = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0))
  for (let i = 0; i <= m; i++) dp[i][0] = i
  for (let j = 0; j <= n; j++) dp[0][j] = j
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost)
    }
  }
  return dp[m][n]
}

export function fuzzyIncludes(token: string, haystack: string, maxDist = 1): boolean {
  const t = normalizeTr(token)
  const h = normalizeTr(haystack)
  if (t.length < 2) return h.includes(t)
  if (h.includes(t)) return true
  if (t.length >= 4 && h.includes(t.slice(0, t.length - 1))) return true

  const words = h.split(/\s+/)
  for (const w of words) {
    if (w.length < 2) continue
    const dist = levenshtein(t, w.slice(0, Math.max(w.length, t.length)))
    const threshold = t.length <= 4 ? 1 : 2
    if (dist <= Math.min(maxDist, threshold)) return true
  }
  return false
}

export function tokenizeQuery(q: string): string[] {
  return normalizeTr(q)
    .split(/\s+/)
    .filter((t) => t.length > 1)
}
