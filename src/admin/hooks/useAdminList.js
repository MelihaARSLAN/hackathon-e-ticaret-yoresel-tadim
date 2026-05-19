import { useCallback, useEffect, useState } from 'react'

export function useAdminList(fetcher, deps = []) {
  const [data, setData] = useState({ items: [], total: 0, page: 1, pageSize: 20 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [params, setParams] = useState({ page: 1, pageSize: 20, search: '', status: '' })

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const clean = Object.fromEntries(Object.entries(params).filter(([, v]) => v !== '' && v != null))
      const res = await fetcher(clean)
      setData(res)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }, [fetcher, params, ...deps])

  useEffect(() => {
    load()
  }, [load])

  return { data, loading, error, params, setParams, reload: load }
}
