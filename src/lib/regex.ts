export interface RegexMatch {
  text: string
  index: number
}

export interface RegexResult {
  matches: RegexMatch[]
  truncated: boolean
}

const MAX_INPUT_LENGTH = 100_000
const MAX_MATCHES = 500

export function testRegex(pattern: string, flags: string, input: string): RegexResult {
  if (input.length > MAX_INPUT_LENGTH) {
    throw new RangeError(`Test text must be ${MAX_INPUT_LENGTH.toLocaleString()} characters or fewer.`)
  }

  const expression = new RegExp(pattern, flags.includes('g') ? flags : `${flags}g`)
  const matches: RegexMatch[] = []
  for (const match of input.matchAll(expression)) {
    matches.push({ text: match[0], index: match.index ?? 0 })
    if (matches.length >= MAX_MATCHES) return { matches, truncated: true }
  }
  return { matches, truncated: false }
}
