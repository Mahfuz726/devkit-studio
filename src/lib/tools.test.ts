import { describe, expect, it } from 'vitest'
import {
  convertColor,
  createSha256,
  dateToTimestamp,
  decodeBase64,
  decodeUrl,
  encodeBase64,
  encodeUrl,
  formatJson,
  generatePassword,
  generateUuid,
  renderSafeMarkdown,
  timestampToDate,
} from './tools'
import { testRegex } from './regex'

describe('JSON formatting', () => {
  it('formats valid JSON and rejects malformed input', () => {
    expect(formatJson('{"ready":true,"count":2}')).toBe('{\n  "ready": true,\n  "count": 2\n}')
    expect(formatJson('{"ready":true}', '\t')).toBe('{\n\t"ready": true\n}')
    expect(() => formatJson('{"ready":')).toThrow()
  })
})

describe('text encoders', () => {
  it('round-trips Unicode through Base64 and URL encoding', () => {
    const text = 'DevKit Studio — café'
    expect(decodeBase64(encodeBase64(text))).toBe(text)
    expect(decodeUrl(encodeUrl(text))).toBe(text)
  })

  it('rejects malformed encoded values', () => {
    expect(() => decodeBase64('%%%')).toThrow()
    expect(() => decodeUrl('%')).toThrow()
  })
})

describe('secure generators', () => {
  it('creates UUID v4 values', () => {
    expect(generateUuid()).toMatch(/^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/i)
  })

  it('includes each selected password character class and validates constraints', () => {
    const password = generatePassword(12, ['uppercase', 'lowercase', 'numbers', 'symbols'])
    expect(password).toHaveLength(12)
    expect(password).toMatch(/[A-Z]/)
    expect(password).toMatch(/[a-z]/)
    expect(password).toMatch(/\d/)
    expect(password).toMatch(/[!@#$%^&*()[\]{};:,.?_=+-]/)
    expect(() => generatePassword(3, ['uppercase'])).toThrow(RangeError)
    expect(() => generatePassword(5, [])).toThrow()
  })
})

describe('color conversion', () => {
  it('converts between HEX, RGB, and HSL', () => {
    expect(convertColor('#fff')).toMatchObject({
      hex: '#FFFFFF',
      rgb: 'rgb(255, 255, 255)',
      hsl: 'hsl(0, 0%, 100%)',
    })
    expect(convertColor('hsl(0, 100%, 50%)').hex).toBe('#FF0000')
    expect(convertColor('rgb(0, 0, 255)').hex).toBe('#0000FF')
  })

  it('rejects out-of-range channels and invalid syntax', () => {
    expect(() => convertColor('rgb(256, 0, 0)')).toThrow()
    expect(() => convertColor('rgba(255, 0, 0, 0)')).toThrow()
    expect(() => convertColor('not a color')).toThrow()
  })
})

describe('hashing and dates', () => {
  it('generates the standard SHA-256 digest', async () => {
    await expect(createSha256('abc')).resolves.toBe(
      'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad',
    )
  })

  it('converts Unix seconds and dates in both directions', () => {
    expect(timestampToDate('0').toISOString()).toBe('1970-01-01T00:00:00.000Z')
    expect(dateToTimestamp('1970-01-01T00:00:01.000Z')).toBe('1')
    expect(() => timestampToDate('1.5')).toThrow()
  })
})

describe('safe Markdown preview', () => {
  it('removes unsafe markup and event handlers', () => {
    const html = renderSafeMarkdown('<img src=x onerror="alert(1)">\n\n<script>alert(2)</script>\n\n![remote image](https://example.com/image.png)\n\n[bad](javascript:alert(3))')
    expect(html).not.toContain('onerror')
    expect(html).not.toContain('<script')
    expect(html).not.toContain('<img')
    expect(html).not.toContain('example.com/image.png')
    expect(html).not.toContain('javascript:')
  })
})

describe('regex validation', () => {
  it('finds matches while bounding input and result sizes', () => {
    expect(testRegex('\\w+', '', 'hello world').matches).toEqual([
      { text: 'hello', index: 0 },
      { text: 'world', index: 6 },
    ])
    expect(testRegex('.', 'g', 'x'.repeat(510)).matches).toHaveLength(500)
    expect(testRegex('.', 'g', 'x'.repeat(510)).truncated).toBe(true)
    expect(() => testRegex('[', '', 'text')).toThrow()
    expect(() => testRegex('.', '', 'x'.repeat(100_001))).toThrow(RangeError)
  })
})
