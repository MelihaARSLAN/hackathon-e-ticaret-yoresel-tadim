import { motion } from 'framer-motion'

/**
 * Hafif markdown — ham HTML inject edilmez (XSS güvenli)
 */
function renderInline(text) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g)
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={i}>{part.slice(2, -2)}</strong>
    }
    return part
  })
}

export function MarkdownMessage({ content, className = '' }) {
  if (!content) return null
  const blocks = content.split(/\n\n+/)

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0.6 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.15 }}
    >
      {blocks.map((block, bi) => {
        const lines = block.split('\n')
        const isList = lines.every((l) => /^[-*]\s/.test(l.trim()) || l.trim() === '')
        if (isList) {
          return (
            <ul key={bi} className="md-ul">
              {lines
                .filter((l) => l.trim())
                .map((l, li) => (
                  <li key={li}>{renderInline(l.replace(/^[-*]\s/, ''))}</li>
                ))}
            </ul>
          )
        }
        return (
          <p key={bi} className="md-p">
            {lines.map((line, li) => (
              <span key={li}>
                {li > 0 && <br />}
                {renderInline(line)}
              </span>
            ))}
          </p>
        )
      })}
    </motion.div>
  )
}
