import { cn } from '../../lib/cn'

const variants = {
  default: 'bg-surface-muted text-text-secondary',
  primary: 'bg-brand-primary-soft text-brand-primary',
  accent: 'bg-success-soft text-brand-accent',
  sale: 'bg-error text-white',
  new: 'bg-brand-secondary text-text-inverse',
}

export function Badge({ children, variant = 'default', className }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold tracking-wide',
        variants[variant],
        className,
      )}
    >
      {children}
    </span>
  )
}
