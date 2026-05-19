const variants = {
  default: 'ui-badge--default',
  sale: 'ui-badge--sale',
  stock: 'ui-badge--stock',
  organic: 'ui-badge--organic',
  producer: 'ui-badge--producer',
  accent: 'ui-badge--accent',
}

export function Badge({ variant = 'default', className = '', children, ...props }) {
  return (
    <span
      className={`ui-badge ${variants[variant] || variants.default} ${className}`.trim()}
      {...props}
    >
      {children}
    </span>
  )
}
