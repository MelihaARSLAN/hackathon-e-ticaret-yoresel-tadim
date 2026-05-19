import { useEffect, useRef } from 'react'

export function useInfiniteScroll({ hasMore, onLoadMore, rootMargin = '200px' }) {
  const sentinelRef = useRef(null)

  useEffect(() => {
    if (!hasMore) return
    const el = sentinelRef.current
    if (!el) return

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) onLoadMore()
      },
      { rootMargin },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [hasMore, onLoadMore, rootMargin])

  return sentinelRef
}
