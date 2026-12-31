import DOMPurify from 'dompurify'
import { marked } from 'marked'

export type ToolId =
  | 'json'
  | 'base64'
  | 'qr'
  | 'password'
  | 'uuid'
  | 'diff'
  | 'regex'
  | 'color'
  | 'sha256'
  | 'url'
  | 'timestamp'
  | 'markdown'

export type ToolCategory = 'All tools' | 'Essentials' | 'Encoding' | 'Security' | 'Text & data'

export interface ToolDefinition {
  id: ToolId
  name: string
  description: string
  category: Exclude<ToolCategory, 'All tools'>
  shortcut: string
}

export const TOOL_CATEGORIES: ToolCategory[] = [
  'All tools',
  'Essentials',
  'Encoding',
  'Security',
  'Text & data',
]

export const TOOLS: ToolDefinition[] = [
  { id: 'json', name: 'JSON formatter', description: 'Format, validate, and tidy JSON', category: 'Essentials', shortcut: '⌘ 1' },
  { id: 'base64', name: 'Base64 converter', description: 'Encode or decode Base64 text', category: 'Encoding', shortcut: '⌘ 2' },
  { id: 'qr', name: 'QR code generator', description: 'Create a downloadable QR code', category: 'Encoding', shortcut: '⌘ 3' },
  { id: 'password', name: 'Password generator', description: 'Generate secure random passwords', category: 'Security', shortcut: '⌘ 4' },
  { id: 'uuid', name: 'UUID generator', description: 'Create cryptographically random UUIDs', category: 'Security', shortcut: '⌘ 5' },
  { id: 'diff', name: 'Text difference', description: 'Compare two versions of text', category: 'Text & data', shortcut: '⌘ 6' },
  { id: 'regex', name: 'Regex tester', description: 'Test regular expressions against text', category: 'Text & data', shortcut: '⌘ 7' },
  { id: 'color', name: 'Color converter', description: 'Convert HEX, RGB, and HSL values', category: 'Essentials', shortcut: '⌘ 8' },
  { id: 'sha256', name: 'SHA-256 hash', description: 'Create a SHA-256 digest locally', category: 'Security', shortcut: '⌘ 9' },
  { id: 'url', name: 'URL encoder', description: 'Encode and decode URL components', category: 'Encoding', shortcut: '⌘ 0' },
  { id: 'timestamp', name: 'Timestamp converter', description: 'Convert Unix time and dates', category: 'Text & data', shortcut: '⌘ T' },
  { id: 'markdown', name: 'Markdown editor', description: 'Write Markdown with safe preview', category: 'Text & data', shortcut: '⌘ M' },
]

export function formatJson(input: string, indent: number | string = 2): string {
  return JSON.stringify(JSON.parse(input), null, indent)
}

export function encodeBase64(input: string): string {
  const bytes = new TextEncoder().encode(input)
  let binary = ''
  for (const byte of bytes) binary += String.fromCharCode(byte)
  return btoa(binary)
}

export function decodeBase64(input: string): string {
  const binary = atob(input.replace(/\s/g, ''))
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0))
  return new TextDecoder('utf-8', { fatal: true }).decode(bytes)
}

const PASSWORD_CHARSETS = {
  uppercase: 'ABCDEFGHJKLMNPQRSTUVWXYZ',
  lowercase: 'abcdefghijkmnopqrstuvwxyz',
  numbers: '23456789',
  symbols: '!@#$%^&*()-_=+[]{};:,.?',
} as const

export type PasswordCharset = keyof typeof PASSWORD_CHARSETS

function secureRandomInt(maxExclusive: number): number {
  const range = 256
  const limit = range - (range % maxExclusive)
  const buffer = new Uint8Array(1)
  let value = 0
  do {
    crypto.getRandomValues(buffer)
    value = buffer[0]!
  } while (value >= limit)
  return value % maxExclusive
}

export function generatePassword(
  length: number,
  enabledCharsets: PasswordCharset[],
): string {
  if (!Number.isInteger(length) || length < 4 || length > 128) {
    throw new RangeError('Password length must be between 4 and 128 characters.')
  }
  if (enabledCharsets.length === 0) {
    throw new Error('Choose at least one character type.')
  }
  if (length < enabledCharsets.length) {
    throw new RangeError('Password length must be at least the number of selected character types.')
  }

  const pools = enabledCharsets.map((type) => PASSWORD_CHARSETS[type])
  const allCharacters = pools.join('')
  const result = pools.map((pool) => pool[secureRandomInt(pool.length)]!)
  while (result.length < length) result.push(allCharacters[secureRandomInt(allCharacters.length)]!)
  for (let index = result.length - 1; index > 0; index -= 1) {
    const swapIndex = secureRandomInt(index + 1)
    ;[result[index], result[swapIndex]] = [result[swapIndex]!, result[index]!]
  }
  return result.join('')
}

export function generateUuid(): string {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID()
  const bytes = crypto.getRandomValues(new Uint8Array(16))
  bytes[6] = (bytes[6]! & 0x0f) | 0x40
  bytes[8] = (bytes[8]! & 0x3f) | 0x80
  const hex = [...bytes].map((byte) => byte.toString(16).padStart(2, '0')).join('')
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`
}

export interface ColorValues {
  hex: string
  rgb: string
  hsl: string
  red: number
  green: number
  blue: number
}

function hueToRgb(p: number, q: number, t: number): number {
  let hue = t
  if (hue < 0) hue += 1
  if (hue > 1) hue -= 1
  if (hue < 1 / 6) return p + (q - p) * 6 * hue
  if (hue < 1 / 2) return q
  if (hue < 2 / 3) return p + (q - p) * (2 / 3 - hue) * 6
  return p
}

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  const hue = (((h % 360) + 360) % 360) / 360
  const saturation = s / 100
  const lightness = l / 100
  if (saturation === 0) {
    const gray = Math.round(lightness * 255)
    return [gray, gray, gray]
  }
  const q = lightness < 0.5
    ? lightness * (1 + saturation)
    : lightness + saturation - lightness * saturation
  const p = 2 * lightness - q
  return [
    Math.round(hueToRgb(p, q, hue + 1 / 3) * 255),
    Math.round(hueToRgb(p, q, hue) * 255),
    Math.round(hueToRgb(p, q, hue - 1 / 3) * 255),
  ]
}

export function convertColor(input: string): ColorValues {
  const value = input.trim()
  let rgb: [number, number, number] | null = null
  const hexMatch = value.match(/^#?([a-f\d]{3}|[a-f\d]{6})$/i)
  const rgbMatch = value.match(/^rgb\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*\)$/i)
  const hslMatch = value.match(/^hsl\(\s*(-?\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)%\s*,\s*(\d+(?:\.\d+)?)%\s*\)$/i)

  if (hexMatch) {
    let hex = hexMatch[1]!
    if (hex.length === 3) hex = [...hex].map((digit) => digit + digit).join('')
    rgb = [0, 2, 4].map((position) => Number.parseInt(hex.slice(position, position + 2), 16)) as [number, number, number]
  } else if (rgbMatch) {
    rgb = [Number(rgbMatch[1]), Number(rgbMatch[2]), Number(rgbMatch[3])]
    if (rgb.some((channel) => channel > 255)) rgb = null
  } else if (hslMatch) {
    const saturation = Number(hslMatch[2])
    const lightness = Number(hslMatch[3])
    if (saturation <= 100 && lightness <= 100) {
      rgb = hslToRgb(Number(hslMatch[1]), saturation, lightness)
    }
  }

  if (!rgb) throw new Error('Enter a valid HEX, RGB, or HSL color.')
  const [red, green, blue] = rgb
  const hex = `#${rgb.map((channel) => channel.toString(16).padStart(2, '0')).join('')}`.toUpperCase()
  const max = Math.max(...rgb) / 255
  const min = Math.min(...rgb) / 255
  const delta = max - min
  const lightness = (max + min) / 2
  let hue = 0
  let saturation = 0
  if (delta !== 0) {
    saturation = delta / (1 - Math.abs(2 * lightness - 1))
    if (max === red / 255) hue = ((green - blue) / 255 / delta) % 6
    else if (max === green / 255) hue = (blue - red) / 255 / delta + 2
    else hue = (red - green) / 255 / delta + 4
    hue *= 60
  }
  const normalizedHue = Math.round((hue + 360) % 360)
  const normalizedSaturation = Math.round(saturation * 100)
  const normalizedLightness = Math.round(lightness * 100)
  return {
    hex,
    rgb: `rgb(${red}, ${green}, ${blue})`,
    hsl: `hsl(${normalizedHue}, ${normalizedSaturation}%, ${normalizedLightness}%)`,
    red,
    green,
    blue,
  }
}

export async function createSha256(input: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(input))
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('')
}

export function encodeUrl(input: string): string {
  return encodeURIComponent(input)
}

export function decodeUrl(input: string): string {
  return decodeURIComponent(input)
}

export function timestampToDate(input: string): Date {
  if (!/^-?\d+$/.test(input.trim())) throw new Error('Enter a whole Unix timestamp in seconds.')
  const milliseconds = Number(input) * 1000
  const date = new Date(milliseconds)
  if (!Number.isFinite(milliseconds) || Number.isNaN(date.getTime())) {
    throw new RangeError('Timestamp is outside the supported date range.')
  }
  return date
}

export function dateToTimestamp(input: string): string {
  const milliseconds = new Date(input).getTime()
  if (Number.isNaN(milliseconds)) throw new Error('Choose a valid date and time.')
  return String(Math.floor(milliseconds / 1000))
}

export function renderSafeMarkdown(input: string): string {
  const html = marked.parse(input, { async: false })
  return DOMPurify.sanitize(html, { FORBID_TAGS: ['img'] })
}
