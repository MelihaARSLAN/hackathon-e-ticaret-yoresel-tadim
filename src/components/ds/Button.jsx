import { forwardRef } from 'react'
import { Loader2 } from 'lucide-react'
import { cn } from '../../lib/cn'

const variants = {
  primary:
    'bg-brand-primary text-text-inverse hover:bg-brand-primary-hover shadow-sm active:scale-[0.98]',
  secondary:
    'bg-brand-secondary text-text-inverse hover:bg-brand-secondary-hover shadow-sm active:scale-[0.98]',
  accent:
    'bg-brand-accent text-text-inverse hover:bg-brand-accent-hover shadow-sm active:scale-[0.98]',
  outline:
    'border-2 border-border-default bg-surface-card text-text-primary hover:border-brand-primary hover:text-brand-primary',
  ghost: 'bg-transparent text-brand-primary hover:bg-brand-primary-soft',
  danger: 'bg-error text-white hover:bg-red-700 shadow-sm',
}

const sizes = {
  sm: 'h-9 px-3.5 text-sm gap-1.5 rounded-lg',
  md: 'h-11 px-5 text-base gap-2 rounded-xl',
  lg: 'h-[52px] px-7 text-lg gap-2.5 rounded-xl',
}

export const Button = forwardRef(function Button(
  {
    variant = 'primary',
    size = 'md',
    className,
    loading = false,
    block = false,
    leftIcon: LeftIcon,
    rightIcon: RightIcon,
    children,
    disabled,
    ...props
  },
  ref,
) {
  return (
    <button
      ref={ref}
      type="button"
      disabled={disabled || loading}
      aria-busy={loading}
      className={cn(
        'inline-flex items-center justify-center font-body font-medium',
        'transition-all duration-150 ease-premium',
        'focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-brand-accent/35',
        'disabled:opacity-50 disabled:pointer-events-none',
        variants[variant],
        sizes[size],
        block && 'w-full',
        className,
      )}
      {...props}
    >
      {loading ? (
        <Loader2 className="size-4 animate-spin" aria-hidden />
      ) : (
        LeftIcon && <LeftIcon className="size-4 shrink-0" aria-hidden />
      )}
      <span>{children}</span>
      {!loading && RightIcon && <RightIcon className="size-4 shrink-0" aria-hidden />}
    </button>
  )
})
