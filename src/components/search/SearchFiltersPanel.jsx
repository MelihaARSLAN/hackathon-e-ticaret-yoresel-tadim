import { CATEGORIES, REGIONS } from '../../data/categories'

export function SearchFiltersPanel({ facets, params, onFilter }) {
  const cat = params.get('kategori') || ''
  const region = params.get('bolge') || ''
  const priceMin = params.get('min') || ''
  const priceMax = params.get('max') || ''
  const ratingMin = params.get('puan') || '0'
  const inStock = params.get('stok') === '1'
  const campaign = params.get('kampanya') === '1'
  const seller = params.get('satici') || ''
  const variant = params.get('varyant') || ''

  const set = (patch) => onFilter({ ...patch, sayfa: 1 })

  const categories =
    facets?.categories?.length > 0
      ? facets.categories
      : CATEGORIES.map((c) => ({ value: c.id, label: c.name, count: null }))

  const regions =
    facets?.regions?.length > 0
      ? facets.regions
      : REGIONS.map((r) => ({ value: r, label: r, count: null }))

  return (
    <aside className="filters filters--advanced" aria-label="Gelişmiş filtreler">
      <h2 className="filters__title">Filtreler</h2>

      {facets?.priceRange && (
        <p className="filters__range-hint">
          Fiyat aralığı: {facets.priceRange.min} – {facets.priceRange.max} ₺
        </p>
      )}

      <fieldset className="filters__group">
        <legend>Kategori</legend>
        <select value={cat} onChange={(e) => set({ kategori: e.target.value })} aria-label="Kategori">
          <option value="">Tümü</option>
          {categories.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
              {c.count != null ? ` (${c.count})` : ''}
            </option>
          ))}
        </select>
      </fieldset>

      <fieldset className="filters__group">
        <legend>Satıcı</legend>
        <select value={seller} onChange={(e) => set({ satici: e.target.value })} aria-label="Satıcı">
          <option value="">Tümü</option>
          {(facets?.sellers ?? []).map((s) => (
            <option key={s.value} value={s.value}>
              {s.label} ({s.count})
            </option>
          ))}
        </select>
      </fieldset>

      <fieldset className="filters__group">
        <legend>Varyant</legend>
        <select value={variant} onChange={(e) => set({ varyant: e.target.value })} aria-label="Varyant">
          <option value="">Tümü</option>
          {(facets?.variants ?? []).map((v) => (
            <option key={v.value} value={v.value}>
              {v.label} ({v.count})
            </option>
          ))}
        </select>
      </fieldset>

      <fieldset className="filters__group filters__checks">
        <legend>Hızlı filtre</legend>
        <label className="filter-check">
          <input
            type="checkbox"
            checked={inStock}
            onChange={(e) => set({ stok: e.target.checked ? '1' : '' })}
          />
          Stokta var
          {facets?.inStockCount != null ? ` (${facets.inStockCount})` : ''}
        </label>
        <label className="filter-check">
          <input
            type="checkbox"
            checked={campaign}
            onChange={(e) => set({ kampanya: e.target.checked ? '1' : '' })}
          />
          Kampanyalı
          {facets?.campaignCount != null ? ` (${facets.campaignCount})` : ''}
        </label>
      </fieldset>

      <fieldset className="filters__group">
        <legend>Fiyat (₺)</legend>
        <div className="filters__row2">
          <label>
            Min
            <input
              type="number"
              min={0}
              value={priceMin}
              placeholder="0"
              onChange={(e) => set({ min: e.target.value })}
            />
          </label>
          <label>
            Max
            <input
              type="number"
              min={0}
              value={priceMax}
              placeholder="Max"
              onChange={(e) => set({ max: e.target.value })}
            />
          </label>
        </div>
      </fieldset>

      <fieldset className="filters__group">
        <legend>Minimum puan</legend>
        <input
          type="range"
          min={0}
          max={5}
          step={0.5}
          value={ratingMin}
          onChange={(e) => set({ puan: e.target.value })}
        />
        <span className="filters__hint">{ratingMin} ve üzeri</span>
      </fieldset>

      <fieldset className="filters__group">
        <legend>Bölge</legend>
        <select value={region} onChange={(e) => set({ bolge: e.target.value })} aria-label="Bölge">
          <option value="">Tümü</option>
          {regions.map((r) => (
            <option key={r.value} value={r.value}>
              {r.label}
              {r.count != null ? ` (${r.count})` : ''}
            </option>
          ))}
        </select>
      </fieldset>

      <button type="button" className="btn btn--ghost btn--block" onClick={() => onFilter({ _clear: true })}>
        Filtreleri temizle
      </button>
    </aside>
  )
}
