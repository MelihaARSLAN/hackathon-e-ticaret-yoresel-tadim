import { createContext, useCallback, useContext, useMemo, useState } from 'react'

const UiContext = createContext(null)

export function UiProvider({ children }) {
  const [cartOpen, setCartOpen] = useState(false)
  const [mobileNavOpen, setMobileNavOpen] = useState(false)

  const openCart = useCallback(() => setCartOpen(true), [])
  const closeCart = useCallback(() => setCartOpen(false), [])
  const toggleCart = useCallback(() => setCartOpen((v) => !v), [])

  const closeMobileNav = useCallback(() => setMobileNavOpen(false), [])
  const toggleMobileNav = useCallback(() => setMobileNavOpen((v) => !v), [])

  const value = useMemo(
    () => ({
      cartOpen,
      openCart,
      closeCart,
      toggleCart,
      mobileNavOpen,
      setMobileNavOpen,
      closeMobileNav,
      toggleMobileNav,
    }),
    [
      cartOpen,
      openCart,
      closeCart,
      toggleCart,
      mobileNavOpen,
      closeMobileNav,
      toggleMobileNav,
    ],
  )

  return <UiContext.Provider value={value}>{children}</UiContext.Provider>
}

export function useUi() {
  const ctx = useContext(UiContext)
  if (!ctx) throw new Error('useUi UiProvider içinde kullanılmalı')
  return ctx
}
