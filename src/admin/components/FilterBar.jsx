import { Search } from 'lucide-react'
import { Input, Select } from '../../components/ds/Form'

export function FilterBar({ search, onSearchChange, status, onStatusChange, statusOptions = [], extra }) {
  return (
    <div className="admin-filter-bar">
      <div className="admin-filter-bar__search">
        <Search size={18} className="admin-filter-bar__search-icon" />
        <Input
          placeholder="Ara..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          className="admin-filter-input"
        />
      </div>
      {statusOptions.length > 0 && (
        <Select value={status} onChange={(e) => onStatusChange(e.target.value)} className="admin-filter-select">
          <option value="">Tüm durumlar</option>
          {statusOptions.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </Select>
      )}
      {extra}
    </div>
  )
}
