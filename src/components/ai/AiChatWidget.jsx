import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Bot, MessageCircle, Send, Sparkles, X } from 'lucide-react'
import { checkAiHealth } from '../../services/aiApi'
import { useAiChatStream } from '../../hooks/useAiChatStream'
import { PRODUCTS } from '../../data/products'
import { MarkdownMessage } from './MarkdownMessage'
import { Skeleton } from '../ui/Skeleton'

export function AiChatWidget() {
  const [open, setOpen] = useState(false)
  const [health, setHealth] = useState({ ok: false, gemini: false })
  const [input, setInput] = useState('')
  const { messages, sending, send } = useAiChatStream()
  const listRef = useRef(null)

  useEffect(() => {
    if (open) checkAiHealth().then(setHealth)
  }, [open])

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages, open, sending])

  const onSubmit = (e) => {
    e.preventDefault()
    const text = input.trim()
    if (!text) return
    setInput('')
    send(text)
  }

  const sourceProducts = (sources) =>
    (sources ?? [])
      .map((id) => PRODUCTS.find((p) => p.id === id))
      .filter(Boolean)
      .slice(0, 4)

  return (
    <>
      <motion.button
        type="button"
        className="ai-chat-fab"
        aria-expanded={open}
        aria-controls="ai-chat-panel"
        aria-label="Yöresel AI asistan"
        onClick={() => setOpen((v) => !v)}
        whileHover={{ scale: 1.05, y: -2 }}
        whileTap={{ scale: 0.95 }}
        initial={false}
      >
        <AnimatePresence mode="wait">
          {open ? (
            <motion.span key="x" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }}>
              <X size={24} />
            </motion.span>
          ) : (
            <motion.span key="bot" initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.8, opacity: 0 }}>
              <Bot size={26} />
            </motion.span>
          )}
        </AnimatePresence>
        <span className="ai-chat-fab__pulse" aria-hidden />
        <span className="ai-chat-fab__dot" data-online={health.gemini} aria-hidden />
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            id="ai-chat-panel"
            className="ai-chat-panel ai-chat-panel--premium"
            role="dialog"
            aria-label="AI alışveriş asistanı"
            initial={{ opacity: 0, y: 20, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 380, damping: 28 }}
          >
            <header className="ai-chat-panel__head">
              <motion.div
                className="ai-chat-panel__avatar"
                aria-hidden
                animate={{ rotate: [0, 6, -6, 0] }}
                transition={{ repeat: Infinity, duration: 5, ease: 'easeInOut' }}
              >
                <Sparkles size={20} />
              </motion.div>
              <motion.div>
                <strong>Yöresel Asistan</strong>
                <small>
                  {health.gemini ? 'Gemini · Canlı' : health.ok ? 'Yerel mod' : 'Çevrimdışı'}
                </small>
              </motion.div>
              <button type="button" className="ai-chat-panel__close" onClick={() => setOpen(false)} aria-label="Kapat">
                <X size={18} />
              </button>
            </header>

            <div className="ai-chat-panel__messages" ref={listRef}>
              {messages.map((m, i) => (
                <motion.div
                  key={i}
                  className={`ai-chat-bubble ai-chat-bubble--${m.role}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.22 }}
                >
                  {m.role === 'ai' && m.streaming && !m.content ? (
                    <div className="ai-chat-skeleton" aria-busy="true">
                      <Skeleton className="ai-chat-skeleton__line" variant="text" />
                      <Skeleton className="ai-chat-skeleton__line ai-chat-skeleton__line--short" variant="text" />
                    </div>
                  ) : m.role === 'ai' ? (
                    <>
                      <MarkdownMessage content={m.content} />
                      {m.streaming && m.content && <span className="ai-chat-cursor" aria-hidden />}
                    </>
                  ) : (
                    <p>{m.content}</p>
                  )}
                  {m.sources?.length > 0 && !m.streaming && (
                    <ul className="ai-chat-bubble__products">
                      {sourceProducts(m.sources).map((p) => (
                        <li key={p.id}>
                          <Link to={`/urunler/${p.slug}`} onClick={() => setOpen(false)}>
                            {p.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </motion.div>
              ))}
            </div>

            <form className="ai-chat-panel__form" onSubmit={onSubmit}>
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Örn: Kahvaltı için doğal ürün öner"
                autoComplete="off"
                disabled={sending}
              />
              <button type="submit" disabled={sending || !input.trim()} aria-label="Gönder">
                {sending ? <MessageCircle size={18} className="spin" /> : <Send size={18} />}
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
