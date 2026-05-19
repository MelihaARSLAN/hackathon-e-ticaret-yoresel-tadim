import { cn } from '../../lib/cn'

export function Card({ className, children, padding = 'md', hover = false, ...props }) {
  const pads = { none: '', sm: 'p-4', md: 'p-5', lg: 'p-6' }
  return (
    <div
      className={cn(
        'rounded-2xl border border-border-default bg-surface-card shadow-sm',
        hover &&
          'transition-all duration-280 ease-premium hover:-translate-y-0.5 hover:shadow-md',
        pads[padding],
        className,
      )}
      {...props}
    >
      {children}
    </div>
  )
}

export function CardHeader({ className, children }) {
  return <div className={cn('mb-4', className)}>{children}</div>
}

export function CardTitle({ className, children, as: Tag = 'h3' }) {
  return (
    <Tag className={cn('font-display text-xl font-semibold text-text-primary', className)}>
      {children}
    </Tag>
  )
}

export function CardDescription({ className, children }) {
  return <p className={cn('mt-1 text-sm text-text-secondary', className)}>{children}</p>
}

export function CardFooter({ className, children }) {
  return (
    <div
      className={cn(
        'mt-4 flex flex-wrap items-center gap-3 border-t border-border-default pt-4',
        className,
      )}
    >
      {children}
    </div>
  )
}
