/**
 * Satış tahmini & churn — production'da Prophet / XGBoost servisi
 * Burada açıklanabilir iskelet + basit moving average
 */

export function movingAverageForecast(
  dailySales: { date: string; amount: number }[],
  horizonDays: number,
): { date: string; forecast: number }[] {
  const window = dailySales.slice(-14)
  const avg =
    window.reduce((s, d) => s + d.amount, 0) / Math.max(window.length, 1)

  const last = new Date(dailySales[dailySales.length - 1]?.date ?? Date.now())
  const out: { date: string; forecast: number }[] = []

  for (let i = 1; i <= horizonDays; i++) {
    const d = new Date(last)
    d.setDate(d.getDate() + i)
    const seasonal = 1 + 0.05 * Math.sin((i / 7) * Math.PI)
    out.push({
      date: d.toISOString().slice(0, 10),
      forecast: Math.round(avg * seasonal),
    })
  }
  return out
}

export type ChurnFeatures = {
  userId: string
  daysSinceLastOrder: number
  orders90d: number
  avgDaysBetweenOrders: number
  supportTickets90d: number
  emailOpenRate: number
}

/**
 * Basit churn skoru (0-1) — logistic regression yerine kural tabanlı demo
 * Production: sklearn/XGBoost + SHAP explainability
 */
export function predictChurnScore(f: ChurnFeatures): number {
  let score = 0
  if (f.daysSinceLastOrder > 60) score += 0.35
  else if (f.daysSinceLastOrder > 30) score += 0.2
  if (f.orders90d === 0) score += 0.25
  if (f.avgDaysBetweenOrders > 45) score += 0.15
  if (f.supportTickets90d >= 2) score += 0.1
  if (f.emailOpenRate < 0.1) score += 0.1
  return Math.min(1, score)
}

export function churnActions(score: number): string[] {
  if (score < 0.4) return ['Standart newsletter']
  if (score < 0.65)
    return ['%10 kupon', 'Sepet hatırlatma', 'Kişisel ürün önerisi']
  return ['VIP win-back', 'Ücretsiz kargo', 'Anket + destek outreach']
}
