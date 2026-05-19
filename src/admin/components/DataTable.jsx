import { Skeleton } from '../../components/ds/Skeleton'
import { EmptyState } from '../../components/ds/EmptyState'

export function DataTable({ columns, rows, loading, emptyTitle = 'Kayıt yok', rowKey = 'id' }) {
  if (loading) {
    return (
      <div className="admin-table-wrap">
        <Skeleton className="h-10 w-full mb-2" />
        <Skeleton className="h-10 w-full mb-2" />
        <Skeleton className="h-10 w-full" />
      </div>
    )
  }

  if (!rows?.length) {
    return <EmptyState title={emptyTitle} />
  }

  return (
    <div className="admin-table-wrap">
      <table className="admin-table">
        <thead>
          <tr>
            {columns.map((col) => (
              <th key={col.key}>{col.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row[rowKey] ?? row.id}>
              {columns.map((col) => (
                <td key={col.key}>
                  {col.render ? col.render(row) : row[col.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
