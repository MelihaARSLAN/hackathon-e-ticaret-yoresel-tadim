import { useCallback, useRef, useState } from 'react'
import { getAiSessionId, streamAiChat } from '../services/aiApi'
import { useToast } from '../context/ToastContext'

const WELCOME =
  'Merhaba! Ben **Yöresel Tadım** asistanıyım. Kahvaltılık öneri, ürün arama, tarif fikri veya kişisel kutu için yazabilirsiniz.'

export function useAiChatStream() {
  const { showToast } = useToast()
  const [messages, setMessages] = useState([{ role: 'ai', content: WELCOME, streaming: false }])
  const [sending, setSending] = useState(false)
  const abortRef = useRef(null)

  const send = useCallback(
    async (text) => {
      const message = text.trim()
      if (!message || sending) return

      setSending(true)
      setMessages((prev) => [
        ...prev,
        { role: 'human', content: message, streaming: false },
        { role: 'ai', content: '', streaming: true, sources: [] },
      ])

      const controller = new AbortController()
      abortRef.current = controller
      let acc = ''

      try {
        await streamAiChat({
          message,
          sessionId: getAiSessionId(),
          signal: controller.signal,
          onChunk: (chunk) => {
            acc += chunk
            setMessages((prev) => {
              const next = [...prev]
              const last = next[next.length - 1]
              if (last?.role === 'ai') {
                next[next.length - 1] = { ...last, content: acc, streaming: true }
              }
              return next
            })
          },
          onDone: (payload) => {
            setMessages((prev) => {
              const next = [...prev]
              const last = next[next.length - 1]
              if (last?.role === 'ai') {
                next[next.length - 1] = {
                  ...last,
                  content: acc || last.content,
                  streaming: false,
                  sources: payload.sources ?? [],
                }
              }
              return next
            })
          },
          onError: () => {
            showToast('AI yanıtı alınamadı', 'error')
          },
        })
      } catch {
        setMessages((prev) => {
          const next = [...prev]
          const last = next[next.length - 1]
          if (last?.role === 'ai' && last.streaming) {
            next[next.length - 1] = {
              role: 'ai',
              content:
                'Bağlantı kurulamadı. `npm run dev:api` ile AI Gateway’i başlatın ve `.env` içinde **GEMINI_API_KEY** tanımlayın.',
              streaming: false,
            }
          }
          return next
        })
      } finally {
        setSending(false)
        abortRef.current = null
      }
    },
    [sending, showToast],
  )

  const cancel = useCallback(() => {
    abortRef.current?.abort()
    setSending(false)
  }, [])

  return { messages, sending, send, cancel }
}
