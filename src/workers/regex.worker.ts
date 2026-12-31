import { testRegex } from '../lib/regex'

interface RegexRequest {
  key: string
  pattern: string
  flags: string
  input: string
}

self.onmessage = (event: MessageEvent<RegexRequest>) => {
  const { key, pattern, flags, input } = event.data
  try {
    self.postMessage({ key, ...testRegex(pattern, flags, input), error: '' })
  } catch (issue) {
    self.postMessage({
      key,
      matches: [],
      truncated: false,
      error: issue instanceof Error ? issue.message : 'Invalid regular expression.',
    })
  }
}
