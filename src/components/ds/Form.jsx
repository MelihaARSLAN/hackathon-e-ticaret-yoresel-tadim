import { forwardRef, useId } from 'react'
import { cn } from '../../lib/cn'

const fieldBase = cn(
  'w-full rounded-xl border border-border-default bg-surface-elevated px-4 py-2.5',
  'font-body text-base text-text-primary placeholder:text-text-tertiary',
  'transition-colors duration-150 hover:border-border-strong',
  'focus:border-brand-primary focus:outline-none focus:ring-[3px] focus:ring-brand-accent/25',
  'disabled:cursor-not-allowed disabled:opacity-50',
)

export const Input = forwardRef(function Input(
  { className, label, hint, error, id: idProp, ...props },
  ref,
) {
  const uid = useId()
  const id = idProp ?? uid
  return (
    <Field label={label} hint={hint} error={error} htmlFor={id}>
      <input
        ref={ref}
        id={id}
        className={cn(fieldBase, error && 'border-error focus:ring-error/25', className)}
        {...props}
      />
    </Field>
  )
})

export const Select = forwardRef(function Select(
  { className, label, hint, error, children, id: idProp, ...props },
  ref,
) {
  const uid = useId()
  const id = idProp ?? uid
  return (
    <Field label={label} hint={hint} error={error} htmlFor={id}>
      <select
        ref={ref}
        id={id}
        className={cn(fieldBase, 'cursor-pointer', error && 'border-error', className)}
        {...props}
      >
        {children}
      </select>
    </Field>
  )
})

export const Textarea = forwardRef(function Textarea(
  { className, label, hint, error, id: idProp, rows = 4, ...props },
  ref,
) {
  const uid = useId()
  const id = idProp ?? uid
  return (
    <Field label={label} hint={hint} error={error} htmlFor={id}>
      <textarea
        ref={ref}
        id={id}
        rows={rows}
        className={cn(fieldBase, 'min-h-[100px] resize-y', error && 'border-error', className)}
        {...props}
      />
    </Field>
  )
})

export function Field({ label, hint, error, htmlFor, children, required }) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={htmlFor} className="text-sm font-medium text-text-primary">
          {label}
          {required && <span className="ml-0.5 text-error">*</span>}
        </label>
      )}
      {children}
      {error ? (
        <p className="text-sm text-error" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p className="text-sm text-text-tertiary">{hint}</p>
      ) : null}
    </div>
  )
}

export function Checkbox({ label, className, id: idProp, ...props }) {
  const uid = useId()
  const id = idProp ?? uid
  return (
    <label htmlFor={id} className={cn('flex cursor-pointer items-start gap-3', className)}>
      <input
        id={id}
        type="checkbox"
        className="mt-1 size-4 rounded border-border-default text-brand-primary focus:ring-brand-accent/35"
        {...props}
      />
      <span className="text-sm text-text-secondary">{label}</span>
    </label>
  )
}
