import { useEffect, useMemo, useState, type ReactNode } from 'react'
import QRCode from 'qrcode'
import {
  ArrowDownToLine,
  ArrowLeftRight,
  Check,
  Clipboard,
  Download,
  RefreshCw,
  WandSparkles,
} from 'lucide-react'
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
  type PasswordCharset,
  type ToolId,
} from '../lib/tools'
import { type RegexMatch } from '../lib/regex'
import { diffLines } from 'diff'

interface ToolPanelProps {
  toolId: ToolId
}

function ActionButton({
  children,
  onClick,
  secondary = false,
  disabled = false,
}: {
  children: ReactNode
  onClick: () => void
  secondary?: boolean
  disabled?: boolean
}) {
  return (
    <button
      className={`action-button${secondary ? ' action-button-secondary' : ''}`}
      onClick={onClick}
      type="button"
      disabled={disabled}
    >
      {children}
    </button>
  )
}

function CopyButton({ value, label = 'Copy' }: { value: string; label?: string }) {
  const [copied, setCopied] = useState(false)
  const [error, setError] = useState('')

  async function copy() {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      setError('')
      window.setTimeout(() => setCopied(false), 1600)
    } catch {
      setError('Clipboard access is unavailable in this browser context.')
    }
  }

  return (
    <span className="copy-control">
      <button className="icon-action" type="button" onClick={copy} aria-label={label}>
        {copied ? <Check size={15} /> : <Clipboard size={15} />}
        <span>{copied ? 'Copied' : label}</span>
      </button>
      {error && <span className="inline-error" role="status">{error}</span>}
    </span>
  )
}

function DownloadButton({ value, filename, mimeType = 'text/plain' }: {
  value: string
  filename: string
  mimeType?: string
}) {
  function download() {
    const url = URL.createObjectURL(new Blob([value], { type: mimeType }))
    const link = document.createElement('a')
    link.href = url
    link.download = filename
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  return (
    <button className="icon-action" type="button" onClick={download}>
      <Download size={15} />
      <span>Download</span>
    </button>
  )
}

function TextField({
  label,
  value,
  onChange,
  placeholder,
  rows = 7,
  spellCheck = false,
  id,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
  rows?: number
  spellCheck?: boolean
  id?: string
}) {
  const fieldId = id ?? label.toLowerCase().replaceAll(' ', '-')
  return (
    <label className="field-wrap" htmlFor={fieldId}>
      <span className="field-label">{label}</span>
      <textarea
        id={fieldId}
        className="text-field mono-field"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        rows={rows}
        spellCheck={spellCheck}
      />
    </label>
  )
}

function TextInput({
  label,
  value,
  onChange,
  placeholder,
  type = 'text',
}: {
  label: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
  type?: string
}) {
  const id = label.toLowerCase().replaceAll(' ', '-')
  return (
    <label className="field-wrap" htmlFor={id}>
      <span className="field-label">{label}</span>
      <input id={id} className="text-field" type={type} value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} />
    </label>
  )
}

function OutputBox({ label, value, error, rows = 7, actions }: {
  label: string
  value: string
  error?: string
  rows?: number
  actions?: ReactNode
}) {
  return (
    <div className="field-wrap">
      <div className="field-heading">
        <span className="field-label">{label}</span>
        {actions}
      </div>
      {error ? (
        <div className="error-box" role="alert">
          <span className="error-dot" />
          {error}
        </div>
      ) : (
        <textarea className="text-field mono-field output-field" value={value} readOnly rows={rows} aria-label={label} />
      )}
    </div>
  )
}

function StatusMessage({ children, error = false }: { children: ReactNode; error?: boolean }) {
  return <p className={error ? 'tool-message tool-message-error' : 'tool-message'} role={error ? 'alert' : 'status'}>{children}</p>
}

function JsonTool() {
  const [input, setInput] = useState('{\n  "name": "DevKit Studio",\n  "private": true,\n  "tools": 12\n}')
  const [output, setOutput] = useState('')
  const [error, setError] = useState('')
  const [indent, setIndent] = useState('2')

  function runFormat() {
    try {
      setOutput(formatJson(input, indent === 'tab' ? '\t' : Number(indent)))
      setError('')
    } catch (issue) {
      setError(issue instanceof Error ? issue.message : 'Invalid JSON input.')
      setOutput('')
    }
  }

  return (
    <>
      <div className="tool-grid tool-grid-two">
        <TextField label="JSON input" value={input} onChange={setInput} placeholder="Paste JSON here..." />
        <OutputBox
          label="Formatted output"
          value={output}
          error={error}
          actions={output && <><CopyButton value={output} /><DownloadButton value={output} filename="formatted.json" mimeType="application/json" /></>}
        />
      </div>
      <div className="tool-actions">
        <label className="compact-select">Indent
          <select value={indent} onChange={(event) => setIndent(event.target.value)}>
            <option value="2">2 spaces</option>
            <option value="4">4 spaces</option>
            <option value="tab">Tab</option>
          </select>
        </label>
        <ActionButton onClick={runFormat}><WandSparkles size={16} /> Format JSON</ActionButton>
      </div>
    </>
  )
}

function Base64Tool() {
  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')
  const [error, setError] = useState('')
  const [mode, setMode] = useState<'encode' | 'decode'>('encode')
  function convert() {
    try {
      setOutput(mode === 'encode' ? encodeBase64(input) : decodeBase64(input))
      setError('')
    } catch (issue) {
      setError(issue instanceof Error ? issue.message : 'Could not decode this input.')
      setOutput('')
    }
  }
  return (
    <>
      <div className="tool-grid tool-grid-two">
        <TextField label="Input" value={input} onChange={setInput} placeholder={mode === 'encode' ? 'Text to encode...' : 'Base64 to decode...'} />
        <OutputBox label="Result" value={output} error={error} actions={output && <CopyButton value={output} />} />
      </div>
      <div className="tool-actions">
        <div className="segmented-control" role="group" aria-label="Conversion mode">
          <button type="button" className={mode === 'encode' ? 'selected' : ''} onClick={() => setMode('encode')}>Encode</button>
          <button type="button" className={mode === 'decode' ? 'selected' : ''} onClick={() => setMode('decode')}>Decode</button>
        </div>
        <ActionButton onClick={convert}><ArrowLeftRight size={16} /> Convert</ActionButton>
      </div>
    </>
  )
}

function QrTool() {
  const [input, setInput] = useState('')
  const [dataUrl, setDataUrl] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    let active = true
    if (!input.trim()) return () => { active = false }
    QRCode.toDataURL(input, { width: 256, margin: 2, color: { dark: '#111827', light: '#ffffff' } })
      .then((result) => {
        if (active) {
          setDataUrl(result)
          setError('')
        }
      })
      .catch((issue: unknown) => {
        if (active) {
          setError(issue instanceof Error ? issue.message : 'Could not generate a QR code.')
          setDataUrl('')
        }
      })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [input])

  return (
    <div className="qr-layout">
      <div>
        <TextField
          label="Text or URL"
          value={input}
          onChange={(value) => {
            setInput(value)
            setDataUrl('')
            setError('')
            setLoading(Boolean(value.trim()))
          }}
          rows={5}
          placeholder="https://example.com"
        />
        <p className="field-hint">The QR code is generated in your browser. Nothing is uploaded.</p>
      </div>
      <div className="qr-preview">
        {loading ? <span className="subtle-text">Generating…</span>
          : error ? <StatusMessage error>{error}</StatusMessage>
            : dataUrl ? <img src={dataUrl} alt="Generated QR code" />
              : <div className="empty-art"><WandSparkles size={24} /><span>Your QR code appears here</span></div>}
        {dataUrl && <a className="action-button action-button-secondary" href={dataUrl} download="devkit-qr-code.png"><ArrowDownToLine size={16} /> Download PNG</a>}
      </div>
    </div>
  )
}

function PasswordTool() {
  const [length, setLength] = useState(20)
  const [selected, setSelected] = useState<PasswordCharset[]>(['uppercase', 'lowercase', 'numbers', 'symbols'])
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const options: { key: PasswordCharset; label: string }[] = [
    { key: 'uppercase', label: 'Uppercase' },
    { key: 'lowercase', label: 'Lowercase' },
    { key: 'numbers', label: 'Numbers' },
    { key: 'symbols', label: 'Symbols' },
  ]
  function toggle(type: PasswordCharset) {
    setSelected((current) => current.includes(type) ? current.filter((value) => value !== type) : [...current, type])
  }
  function generate() {
    try {
      setPassword(generatePassword(length, selected))
      setError('')
    } catch (issue) {
      setError(issue instanceof Error ? issue.message : 'Unable to generate a password.')
      setPassword('')
    }
  }
  return (
    <>
      <div className="password-output">
        <div className="password-value">{password || <span className="subtle-text">Your password will appear here</span>}</div>
        {password && <CopyButton value={password} />}
      </div>
      <div className="password-controls">
        <label className="range-field" htmlFor="password-length"><span className="field-label">Length <strong>{length}</strong></span>
          <input id="password-length" type="range" min="4" max="64" value={length} onChange={(event) => setLength(Number(event.target.value))} />
        </label>
        <fieldset className="checkbox-options">
          <legend className="field-label">Include character types</legend>
          {options.map((option) => (
            <label key={option.key}><input type="checkbox" checked={selected.includes(option.key)} onChange={() => toggle(option.key)} /> {option.label}</label>
          ))}
        </fieldset>
      </div>
      {error && <StatusMessage error>{error}</StatusMessage>}
      <div className="tool-actions"><ActionButton onClick={generate}><RefreshCw size={16} /> Generate password</ActionButton></div>
      <p className="privacy-note"><span className="secure-dot" /> Generated with Web Crypto. Passwords are never stored.</p>
    </>
  )
}

function UuidTool() {
  const [count, setCount] = useState('5')
  const [uuids, setUuids] = useState<string[]>([])
  const [error, setError] = useState('')
  function generate() {
    const amount = Number(count)
    if (!Number.isInteger(amount) || amount < 1 || amount > 100) {
      setError('Choose a number between 1 and 100.')
      setUuids([])
      return
    }
    setError('')
    setUuids(Array.from({ length: amount }, generateUuid))
  }
  const output = uuids.join('\n')
  return (
    <>
      <div className="tool-grid tool-grid-two">
        <div className="uuid-intro"><div className="uuid-mark">ID</div><h3>Random UUID v4</h3><p>Generated with the browser's cryptographically secure random number generator.</p></div>
        <OutputBox label="Generated UUIDs" value={output} error={error || undefined} rows={Math.min(uuids.length || 5, 10)} actions={output && <><CopyButton value={output} /><DownloadButton value={output} filename="uuids.txt" /></>} />
      </div>
      <div className="tool-actions">
        <label className="compact-select">Quantity <input type="number" min="1" max="100" value={count} onChange={(event) => setCount(event.target.value)} /></label>
        <ActionButton onClick={generate}><RefreshCw size={16} /> Generate UUIDs</ActionButton>
      </div>
    </>
  )
}

function DiffTool() {
  const [left, setLeft] = useState('The quick brown fox\njumps over the lazy dog.')
  const [right, setRight] = useState('The quick red fox\njumps over a sleepy dog.')
  const changes = useMemo(() => diffLines(left, right), [left, right])
  const countLines = (value: string) => value.split('\n').filter((line, index, lines) => line.length > 0 || index < lines.length - 1).length
  const additions = changes.filter((part) => part.added).reduce((total, part) => total + countLines(part.value), 0)
  const removals = changes.filter((part) => part.removed).reduce((total, part) => total + countLines(part.value), 0)
  return (
    <>
      <div className="tool-grid tool-grid-two">
        <TextField label="Original text" value={left} onChange={setLeft} rows={6} placeholder="Paste original text..." />
        <TextField label="Changed text" value={right} onChange={setRight} rows={6} placeholder="Paste changed text..." />
      </div>
      <div className="diff-summary"><span className="diff-added">+ {additions} added</span><span className="diff-removed">− {removals} removed</span></div>
      <div className="diff-output" aria-label="Text differences">
        {changes.length === 0 ? <div className="empty-state">The two texts are identical.</div> : changes.map((part, index) => (
          <div className={`diff-line${part.added ? ' added' : ''}${part.removed ? ' removed' : ''}`} key={`${index}-${part.value}`}>
            <span className="diff-sign">{part.added ? '+' : part.removed ? '−' : ' '}</span><code>{part.value}</code>
          </div>
        ))}
      </div>
    </>
  )
}

function RegexTool() {
  const [pattern, setPattern] = useState('\\b\\w+@\\w+\\.\\w+\\b')
  const [flags, setFlags] = useState('gi')
  const [input, setInput] = useState('Reach us at hello@devkit.studio or support@example.com')
  const key = JSON.stringify([pattern, flags, input])
  const [result, setResult] = useState<{
    key: string
    matches: RegexMatch[]
    truncated: boolean
    error: string
  }>({ key: '', matches: [], truncated: false, error: '' })

  useEffect(() => {
    let settled = false
    let worker: Worker | undefined
    const finish = (next: typeof result) => {
      if (settled) return
      settled = true
      window.clearTimeout(timeout)
      worker?.terminate()
      setResult(next)
    }

    if (typeof Worker === 'undefined') {
      window.setTimeout(() => finish({
        key,
        matches: [],
        truncated: false,
        error: 'This browser does not support isolated regex testing.',
      }), 0)
      return () => { settled = true }
    }

    try {
      worker = new Worker(new URL('../workers/regex.worker.ts', import.meta.url), { type: 'module' })
      worker.onmessage = (event: MessageEvent<typeof result>) => finish(event.data)
      worker.onerror = () => finish({
        key,
        matches: [],
        truncated: false,
        error: 'Regex worker failed. Try a simpler pattern or reload the page.',
      })
      worker.postMessage({ key, pattern, flags, input })
    } catch (issue) {
      window.setTimeout(() => finish({
        key,
        matches: [],
        truncated: false,
        error: issue instanceof Error ? issue.message : 'Regex worker could not be started.',
      }), 0)
    }

    const timeout = window.setTimeout(() => finish({
      key,
      matches: [],
      truncated: false,
      error: 'Regex evaluation timed out. Try a simpler pattern or shorter test text.',
    }), 500)
    return () => {
      settled = true
      window.clearTimeout(timeout)
      worker?.terminate()
    }
  }, [flags, input, key, pattern])

  const currentResult = result.key === key
  return (
    <>
      <div className="regex-controls">
        <TextInput label="Pattern" value={pattern} onChange={setPattern} placeholder="Enter a regular expression" />
        <TextInput label="Flags" value={flags} onChange={setFlags} placeholder="gim" />
      </div>
      <TextField label="Test string" value={input} onChange={setInput} rows={5} placeholder="Enter text to test..." />
      <div className="regex-result">
        {!currentResult ? <div className="empty-state" role="status">Checking pattern…</div>
          : result.error ? <StatusMessage error>{result.error}</StatusMessage>
          : result.matches.length ? (
          <>
            <div className="field-heading">
              <span className="field-label">Matches</span>
              <span className="match-count">{result.matches.length}{result.truncated ? '+' : ''} found</span>
            </div>
            <div className="match-list">{result.matches.map((match, index) => (
              <div className="match-item" key={`${match.index}-${index}`}><span>{index + 1}</span><code>{match.text}</code><small>index {match.index}</small></div>
            ))}</div>
          </>
        ) : <div className="empty-state">No matches found for this pattern.</div>}
      </div>
    </>
  )
}

function ColorTool() {
  const [input, setInput] = useState('#2563EB')
  const result = useMemo(() => {
    try {
      return { color: convertColor(input), error: '' }
    } catch (issue) {
      return { color: null, error: issue instanceof Error ? issue.message : 'Invalid color.' }
    }
  }, [input])
  const { color, error } = result
  const values = color ? [['HEX', color.hex], ['RGB', color.rgb], ['HSL', color.hsl]] : []
  return (
    <>
      <div className="color-entry">
        <div className="color-swatch" style={{ backgroundColor: color?.hex ?? 'transparent' }} aria-label={color ? `Color preview ${color.hex}` : 'Invalid color'} />
        <TextInput label="Color value" value={input} onChange={setInput} placeholder="#2563EB or rgb(37, 99, 235)" />
      </div>
      {error ? <StatusMessage error>{error}</StatusMessage> : (
        <div className="color-results">{values.map(([label, value]) => (
          <div className="color-value" key={label}><div><span className="field-label">{label}</span><code>{value}</code></div><CopyButton value={value} label={`Copy ${label}`} /></div>
        ))}</div>
      )}
    </>
  )
}

function Sha256Tool() {
  const [input, setInput] = useState('')
  const [hash, setHash] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  async function hashText() {
    setLoading(true)
    setError('')
    try {
      setHash(await createSha256(input))
    } catch (issue) {
      setHash('')
      setError(issue instanceof Error ? issue.message : 'Could not create the hash.')
    } finally {
      setLoading(false)
    }
  }
  return (
    <>
      <TextField label="Text to hash" value={input} onChange={setInput} rows={6} placeholder="Enter text to create a SHA-256 hash..." />
      <div className="tool-actions"><ActionButton onClick={hashText} disabled={loading}><WandSparkles size={16} /> {loading ? 'Hashing…' : 'Generate SHA-256'}</ActionButton></div>
      {error && <StatusMessage error>{error}</StatusMessage>}
      {hash && <div className="hash-output"><div className="field-heading"><span className="field-label">SHA-256 digest</span><CopyButton value={hash} /></div><code>{hash}</code></div>}
      <p className="field-hint">SHA-256 is a one-way digest, not a password hashing algorithm. Input is processed locally.</p>
    </>
  )
}

function UrlTool() {
  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')
  const [error, setError] = useState('')
  const [mode, setMode] = useState<'encode' | 'decode'>('encode')
  function convert() {
    try {
      setOutput(mode === 'encode' ? encodeUrl(input) : decodeUrl(input))
      setError('')
    } catch {
      setOutput('')
      setError('Malformed URL-encoded input. Check percent-encoded sequences such as %20.')
    }
  }
  return (
    <>
      <div className="tool-grid tool-grid-two">
        <TextField label="Input" value={input} onChange={setInput} rows={6} placeholder={mode === 'encode' ? 'Text or URL component...' : 'Encoded URL component...'} />
        <OutputBox label="Result" value={output} error={error} actions={output && <><CopyButton value={output} /><DownloadButton value={output} filename="url-result.txt" /></>} />
      </div>
      <div className="tool-actions">
        <div className="segmented-control" role="group" aria-label="URL conversion mode">
          <button type="button" className={mode === 'encode' ? 'selected' : ''} onClick={() => setMode('encode')}>Encode</button>
          <button type="button" className={mode === 'decode' ? 'selected' : ''} onClick={() => setMode('decode')}>Decode</button>
        </div>
        <ActionButton onClick={convert}><ArrowLeftRight size={16} /> Convert</ActionButton>
      </div>
    </>
  )
}

function TimestampTool() {
  const [timestamp, setTimestamp] = useState('0')
  const [dateTime, setDateTime] = useState('1970-01-01T00:00')
  const [timestampError, setTimestampError] = useState('')
  const [dateError, setDateError] = useState('')
  const [dateResult, setDateResult] = useState('')
  const [timestampResult, setTimestampResult] = useState('')
  function convertTimestamp() {
    try {
      const date = timestampToDate(timestamp)
      setDateResult(date.toISOString())
      setTimestampError('')
    } catch (issue) {
      setDateResult('')
      setTimestampError(issue instanceof Error ? issue.message : 'Invalid timestamp.')
    }
  }
  function convertDate() {
    try {
      setTimestampResult(dateToTimestamp(dateTime))
      setDateError('')
    } catch (issue) {
      setTimestampResult('')
      setDateError(issue instanceof Error ? issue.message : 'Invalid date.')
    }
  }
  return (
    <div className="tool-grid tool-grid-two">
      <div className="converter-card">
        <TextInput label="Unix timestamp (seconds)" value={timestamp} onChange={setTimestamp} placeholder="1712345678" />
        <ActionButton onClick={convertTimestamp}><ArrowLeftRight size={16} /> Convert to date</ActionButton>
        {timestampError ? <StatusMessage error>{timestampError}</StatusMessage> : dateResult && <div className="conversion-result"><span className="field-label">UTC date</span><code>{dateResult}</code><CopyButton value={dateResult} /></div>}
      </div>
      <div className="converter-card">
        <TextInput label="Date and time (local)" value={dateTime} onChange={setDateTime} type="datetime-local" />
        <ActionButton onClick={convertDate}><ArrowLeftRight size={16} /> Convert to timestamp</ActionButton>
        {dateError ? <StatusMessage error>{dateError}</StatusMessage> : timestampResult && <div className="conversion-result"><span className="field-label">Unix timestamp</span><code>{timestampResult}</code><CopyButton value={timestampResult} /></div>}
      </div>
    </div>
  )
}

function MarkdownTool() {
  const [markdown, setMarkdown] = useState('# Hello, markdown!\n\nWrite **Markdown** on the left and preview it here.\n\n- Safe HTML rendering\n- Live preview\n\n[Learn more](https://www.markdownguide.org/)')
  const preview = useMemo(() => renderSafeMarkdown(markdown), [markdown])
  return (
    <div className="tool-grid tool-grid-two markdown-grid">
      <TextField label="Markdown" value={markdown} onChange={setMarkdown} rows={16} spellCheck />
      <div className="field-wrap">
        <div className="field-heading"><span className="field-label">Live preview</span><span className="safe-label"><span className="secure-dot" /> Sanitized</span></div>
        <article className="markdown-preview" dangerouslySetInnerHTML={{ __html: preview }} />
      </div>
    </div>
  )
}

const TOOL_CONTENT: Record<ToolId, () => ReactNode> = {
  json: JsonTool,
  base64: Base64Tool,
  qr: QrTool,
  password: PasswordTool,
  uuid: UuidTool,
  diff: DiffTool,
  regex: RegexTool,
  color: ColorTool,
  sha256: Sha256Tool,
  url: UrlTool,
  timestamp: TimestampTool,
  markdown: MarkdownTool,
}

export default function ToolPanel({ toolId }: ToolPanelProps) {
  const Content = TOOL_CONTENT[toolId]
  return <div className="tool-panel-content">{<Content />}</div>
}
