import { useSearchParams } from 'react-router-dom'
import { Sparkles } from 'lucide-react'
import { useAdvancedSearch } from '../hooks/useAdvancedSearch'
import { SearchFiltersPanel } from '../components/search/SearchFiltersPanel'
import { SearchResultCard } from '../components/search/SearchResultCard'
import { SkeletonProductCard } from '../components/ds/Skeleton'

function ProductGridSkeleton({ count = 6 }) {
  return (
    <div className="product-grid product-grid--3" aria-hidden>
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonProductCard key={i} />
      ))}
    </div>
  )
}

export function ProductsPage() {
  const [params, setParams] = useSearchParams()
  const { data, loading, error } = useAdvancedSearch(params)

  const sort = params.get('siralama') || 'populer'
  const page = Math.max(1, Number(params.get('sayfa') || '1'))
  const q = params.get('q') || ''

  const setFilter = (patch) => {
    if (patch._clear) {
      setParams(new URLSearchParams())
      return
    }
    const next = new URLSearchParams(params)
    Object.entries(patch).forEach(([k, v]) => {
      if (k.startsWith('_')) return
      if (v === '' || v == null) next.delete(k)
      else next.set(k, String(v))
    })
    if (!('sayfa' in patch)) next.delete('sayfa')
    setParams(next, { replace: false })
  }

  const totalPages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1
  const safePage = Math.min(page, totalPages)

  return (
    <div className="container products-page">
      <header className="page-head">
        <h1 className="page-title">{q ? `"${q}" arama sonuçları` : 'Ürünler'}</h1>
        <p className="page-sub">
          Gelişmiş arama: typo tolerance, AI semantik, facet filtreler, sponsorlu ürünler.
        </p>
        {data?.intent && (
          <p className="search-intent-banner">
            <Sparkles size={16} aria-hidden />
            <span>
              <strong>AI niyet:</strong> {data.intent}
              {data.suggestion && ` — ${data.suggestion}`}
            </span>
          </p>
        )}
      </header>

      <div className="products-layout">
        <SearchFiltersPanel facets={data?.facets} params={params} onFilter={setFilter} />

        <div>
          <div className="products-toolbar">
            <p className="products-count" aria-live="polite">
              {loading ? 'Aranıyor…' : `${data?.total ?? 0} ürün`}
              {data?.tookMs != null && (
                <span className="search-meta">
                  {' '}
                  · {data.tookMs}ms{data.cached ? ' · önbellek' : ''}
                </span>
              )}
              {data?.aiPowered && <span className="search-meta"> · AI</span>}
            </p>
            {error && <span className="search-meta search-meta--warn">Yerel mod</span>}
            <label className="sort-label">
              Sırala
              <select
                value={sort}
                onChange={(e) => setFilter({ siralama: e.target.value, sayfa: 1 })}
              >
                <option value="populer">Popülerlik</option>
                <option value="relevance">İlgili</option>
                <option value="puan">En yüksek puan</option>
                <option value="fiyat-artan">Fiyat artan</option>
                <option value="fiyat-azalan">Fiyat azalan</option>
              </select>
            </label>
          </div>

          {data?.sponsored?.length > 0 && (
            <section className="search-sponsored-row" aria-label="Sponsorlu ürünler">
              <h2 className="search-sponsored-title">Öne çıkanlar</h2>
              <div className="product-grid product-grid--3">
                {data.sponsored.map((hit) => (
                  <SearchResultCard key={`sp-${hit.id}`} hit={hit} sponsored />
                ))}
              </div>
            </section>
          )}

          {loading ? (
            <ProductGridSkeleton />
          ) : !data?.hits?.length ? (
            <p className="empty-state">Bu filtrelere uygun ürün bulunamadı.</p>
          ) : (
            <div className="product-grid product-grid--3">
              {data.hits.map((hit) => (
                <SearchResultCard key={hit.id} hit={hit} />
              ))}
            </div>
          )}

          {totalPages > 1 && (
            <nav className="pagination" aria-label="Sayfalama">
              {Array.from({ length: totalPages }).map((_, i) => {
                const n = i + 1
                return (
                  <button
                    key={n}
                    type="button"
                    className={`page-btn ${n === safePage ? 'is-active' : ''}`}
                    aria-current={n === safePage ? 'page' : undefined}
                    onClick={() => setFilter({ sayfa: n })}
                  >
                    {n}
                  </button>
                )
              })}
            </nav>
          )}
        </div>
      </div>
    </div>
  )
}
