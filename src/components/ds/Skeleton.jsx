import { cn } from '../../lib/cn'

const shimmer =
  'bg-gradient-to-r from-surface-muted via-surface-card to-surface-muted bg-[length:200%_100%] animate-shimmer'

export function Skeleton({ className, variant = 'rect' }) {
  const shapes = {
    rect: 'rounded-lg',
    circle: 'rounded-full',
    text: 'rounded-md h-4',
  }
  return <div className={cn(shimmer, shapes[variant], className)} aria-hidden />
}

export function SkeletonText({ lines = 3, className }) {
  return (
    <div className={cn('flex flex-col gap-2', className)} aria-hidden>
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton
          key={i}
          variant="text"
          className={cn('w-full', i === lines - 1 && 'w-2/3')}
        />
      ))}
    </div>
  )
}

export function SkeletonProductCard({ className }) {
  return (
    <div
      className={cn(
        'overflow-hidden rounded-2xl border border-border-default bg-surface-card',
        className,
      )}
      aria-hidden
    >
      <Skeleton className="aspect-[4/3] w-full rounded-none" />
      <div className="space-y-3 p-4">
        <Skeleton variant="text" className="h-5 w-3/4" />
        <Skeleton variant="text" className="h-4 w-1/2" />
        <div className="flex justify-between pt-2">
          <Skeleton variant="text" className="h-6 w-20" />
          <Skeleton className="size-10 rounded-xl" />
        </div>
      </div>
    </div>
  )
}
