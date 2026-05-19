import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react'
import { PRODUCTS } from '../data/products'
import { COUPONS, SITE } from '../constants/site'

const CartContext = createContext(null)

const FREE_SHIPPING_THRESHOLD = SITE.freeShippingThreshold
const SHIPPING_FLAT = SITE.shippingFlat

export function CartProvider({ children }) {
  const [items, setItems] = useState([])
  const [coupon, setCoupon] = useState(null)

  const addItem = useCallback((productId, qty = 1) => {
    const product = PRODUCTS.find((p) => p.id === productId)
    if (!product || product.stock < 1) return false
    let success = false
    setItems((prev) => {
      const existing = prev.find((i) => i.productId === productId)
      const nextQty = (existing?.qty ?? 0) + qty
      if (nextQty > product.stock) return prev
      success = true
      if (existing) {
        return prev.map((i) =>
          i.productId === productId ? { ...i, qty: nextQty } : i,
        )
      }
      return [...prev, { productId, qty }]
    })
    return success
  }, [])

  const setQty = useCallback((productId, qty) => {
    const product = PRODUCTS.find((p) => p.id === productId)
    if (!product) return
    const q = Math.max(0, Math.min(qty, product.stock))
    setItems((prev) => {
      if (q === 0) return prev.filter((i) => i.productId !== productId)
      const has = prev.some((i) => i.productId === productId)
      if (!has && q > 0) return [...prev, { productId, qty: q }]
      return prev.map((i) =>
        i.productId === productId ? { ...i, qty: q } : i,
      )
    })
  }, [])

  const removeItem = useCallback((productId) => {
    setItems((prev) => prev.filter((i) => i.productId !== productId))
  }, [])

  const clear = useCallback(() => {
    setItems([])
    setCoupon(null)
  }, [])

  const applyCoupon = useCallback((code) => {
    const key = code.trim()
    const found =
      COUPONS[key] ||
      Object.values(COUPONS).find(
        (c) => c.code.toLowerCase() === key.toLowerCase(),
      )
    if (!found) return { ok: false, message: 'Geçersiz kupon kodu' }
    setCoupon(found)
    return { ok: true, message: found.label }
  }, [])

  const removeCoupon = useCallback(() => setCoupon(null), [])

  const lines = useMemo(() => {
    return items
      .map((i) => {
        const p = PRODUCTS.find((x) => x.id === i.productId)
        if (!p) return null
        return { ...i, product: p, lineTotal: p.price * i.qty }
      })
      .filter(Boolean)
  }, [items])

  const subtotal = useMemo(
    () => lines.reduce((s, l) => s + l.lineTotal, 0),
    [lines],
  )

  const shipping = useMemo(() => {
    if (subtotal <= 0) return 0
    if (subtotal >= FREE_SHIPPING_THRESHOLD) return 0
    return SHIPPING_FLAT
  }, [subtotal])

  const discount = useMemo(
    () => (coupon ? Math.round(subtotal * coupon.discount) : 0),
    [coupon, subtotal],
  )

  const total = Math.max(0, subtotal - discount + shipping)

  const value = useMemo(
    () => ({
      items,
      lines,
      subtotal,
      shipping,
      discount,
      coupon,
      total,
      itemCount: items.reduce((n, i) => n + i.qty, 0),
      addItem,
      setQty,
      removeItem,
      clear,
      applyCoupon,
      removeCoupon,
      freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
      shippingFlat: SHIPPING_FLAT,
    }),
    [
      items,
      lines,
      subtotal,
      shipping,
      discount,
      coupon,
      total,
      addItem,
      setQty,
      removeItem,
      clear,
      applyCoupon,
      removeCoupon,
    ],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart CartProvider içinde kullanılmalı')
  return ctx
}
