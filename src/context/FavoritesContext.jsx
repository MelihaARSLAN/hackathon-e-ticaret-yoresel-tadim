import { createContext, useCallback, useContext, useMemo, useState } from 'react'

const FavoritesContext = createContext(null)

export function FavoritesProvider({ children }) {
  const [ids, setIds] = useState(() => new Set())

  const toggle = useCallback((productId) => {
    setIds((prev) => {
      const next = new Set(prev)
      if (next.has(productId)) next.delete(productId)
      else next.add(productId)
      return next
    })
  }, [])

  const isFavorite = useCallback(
    (productId) => ids.has(productId),
    [ids],
  )

  const value = useMemo(
    () => ({ toggle, isFavorite, favoriteIds: ids }),
    [toggle, isFavorite, ids],
  )

  return (
    <FavoritesContext.Provider value={value}>
      {children}
    </FavoritesContext.Provider>
  )
}

export function useFavorites() {
  const ctx = useContext(FavoritesContext)
  if (!ctx) throw new Error('useFavorites FavoritesProvider içinde kullanılmalı')
  return ctx
}
