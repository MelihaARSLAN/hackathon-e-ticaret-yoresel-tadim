import { forwardRef } from 'react'

const variants = {
  primary: 'btn btn--primary',
  accent: 'btn btn--accent',
  ghost: 'btn btn--ghost',
  outline: 'btn btn--outline',
}

const sizes = {
  sm: 'btn--sm',
  md: '',
  lg: 'btn--lg',
}

export const Button = forwardRef(function Button(
  {
    variant = 'primary',
    size = 'md',
    className = '',
    loading = false,
    block = false,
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
      className={`${variants[variant]} ${sizes[size]} ${block ? 'btn--block' : ''} ${loading ? 'btn--loading' : ''} ${className}`.trim()}
      disabled={disabled || loading}
      aria-busy={loading}
      {...props}
    >
      {loading && <span className="btn__spinner" aria-hidden />}
      <span className={loading ? 'btn__label--hidden' : ''}>{children}</span>
    </button>
  )
})
