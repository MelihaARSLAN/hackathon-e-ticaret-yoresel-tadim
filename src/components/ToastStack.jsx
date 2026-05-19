import { AnimatePresence, motion } from 'framer-motion'
import { useToast } from '../context/ToastContext'

export function ToastStack() {
  const { toasts, dismiss } = useToast()

  return (
    <div className="toast-stack" aria-live="polite" aria-relevant="additions">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            role="status"
            className={`toast toast--${t.variant}`}
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            layout
          >
            <span>{t.message}</span>
            <button
              type="button"
              className="toast__x"
              aria-label="Bildirimi kapat"
              onClick={() => dismiss(t.id)}
            >
              ×
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
