import { Badge } from '../../components/ds/Badge'

const MAP = {
  pending: 'new',
  paid: 'accent',
  processing: 'primary',
  shipped: 'primary',
  delivered: 'accent',
  cancelled: 'sale',
  approved: 'accent',
  rejected: 'sale',
  processed: 'accent',
  open: 'new',
  investigating: 'primary',
  resolved: 'accent',
  false_positive: 'default',
  suspended: 'sale',
  low: 'default',
  medium: 'new',
  high: 'sale',
  critical: 'sale',
  in_progress: 'primary',
  closed: 'default',
}

export function StatusBadge({ status }) {
  const variant = MAP[status] ?? 'default'
  return <Badge variant={variant}>{status}</Badge>
}
