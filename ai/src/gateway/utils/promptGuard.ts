const INJECTION_PATTERNS = [
  /ignore\s+(all\s+)?(previous|prior)\s+instructions/i,
  /system\s+prompt/i,
  /you\s+are\s+now/i,
  /jailbreak/i,
  /<\s*script/i,
  /javascript:/i,
]

const MAX_USER_CHARS = 2000

export function sanitizeUserInput(input: string): string {
  let text = input.trim().slice(0, MAX_USER_CHARS)
  for (const p of INJECTION_PATTERNS) {
    text = text.replace(p, '[filtered]')
  }
  return text
}

export function isAbusive(input: string): boolean {
  const lower = input.toLowerCase()
  const spamHits = (lower.match(/http/g) ?? []).length
  return spamHits > 3 || input.length > MAX_USER_CHARS * 1.2
}
