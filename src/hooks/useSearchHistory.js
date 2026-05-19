import { useLocalStorage } from './useLocalStorage'

const KEY = 'yt-search-history'
const MAX = 6

export function useSearchHistory() {
  const [history, setHistory] = useLocalStorage(KEY, [])

  const addSearch = (term) => {
    const q = term.trim()
    if (!q) return
    setHistory((prev) => [q, ...prev.filter((x) => x !== q)].slice(0, MAX))
  }

  const clearHistory = () => setHistory([])

  return { history, addSearch, clearHistory }
}
