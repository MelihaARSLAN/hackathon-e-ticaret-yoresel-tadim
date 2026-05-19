/**
 * CDN / image optimization URL builder
 * Production: https://cdn.yoreseltadim.com/... veya Cloudinary
 */

export function optimizeImageUrl(url, { width = 800, quality = 80 } = {}) {
  if (!url || typeof url !== 'string') return url

  if (url.includes('images.unsplash.com')) {
    const base = url.split('?')[0]
    return `${base}?w=${width}&q=${quality}&auto=format&fit=crop`
  }

  if (url.includes('res.cloudinary.com')) {
    return url.replace('/upload/', `/upload/w_${width},q_${quality},f_auto/`)
  }

  return url
}

export function buildSrcSet(url, widths = [400, 800, 1200]) {
  return widths.map((w) => `${optimizeImageUrl(url, { width: w })} ${w}w`).join(', ')
}
