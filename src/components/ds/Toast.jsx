import { AnimatePresence, motion } from 'framer-motion'
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react'
import { cn } from '../../lib/cn'

const icons = {
  success: CheckCircle2,
  error: AlertCircle,
  warning: AlertCircle,
  info: Info,
}

const styles = {
  success: 'border-success/30 bg-success-soft text-text-primary',
  error: 'border-error/30 bg-error-soft text-text-primary',
  warning: 'border-warning/30 bg-warning-soft text-text-primary',
  info: 'border-info/30 bg-info-soft text-text-primary',
}

export function ToastStackDS({ toasts, onDismiss }) {
  return (
    <div
      className="pointer-events-none fixed bottom-20 right-4 z-[500] flex w-[min(100vw-2rem,380px)] flex-col gap-2 sm:bottom-6"
      aria-live="polite"
    >
      <AnimatePresence mode="popLayout">
        {toasts.map((t) => {
          const Icon = icons[t.variant] ?? Info
          return (
            <motion.div
              key={t.id}
              role="status"
              layout
              initial={{ opacity: 0, y: 12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, x: 8, scale: 0.96 }}
              className={cn(
                'pointer-events-auto flex items-start gap-3 rounded-xl border p-4 shadow-md',
                styles[t.variant] ?? styles.info,
              )}
            >
              <Icon className="mt-0.5 size-5 shrink-0" aria-hidden />
              <p className="flex-1 text-sm font-medium">{t.message}</p>
              <button
                type="button"
                onClick={() => onDismiss(t.id)}
                className="shrink-0 rounded-lg p-1 opacity-70 hover:opacity-100"
                aria-label="Kapat"
              >
                <X className="size-4" />
              </button>
            </motion.div>
          )
        })}
      </AnimatePresence>
    </div>
  )
}
