export function formatPrice(amount) {
  return `${Number(amount).toLocaleString('tr-TR')} ₺`
}

export function formatDeliveryDate(daysFromNow = 3) {
  const d = new Date()
  d.setDate(d.getDate() + daysFromNow)
  return d.toLocaleDateString('tr-TR', {
    weekday: 'short',
    day: 'numeric',
    month: 'long',
  })
}
