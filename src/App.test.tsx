import '@testing-library/jest-dom/vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import App from './App'

afterEach(cleanup)

describe('DevKit Studio dashboard', () => {
  it('filters tools by search and reports an empty result clearly', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.type(screen.getByRole('searchbox', { name: /search tools/i }), 'timestamp')
    expect(screen.getByRole('heading', { name: 'Choose a tool 01' })).toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: /timestamp converter/i })).toHaveLength(2)

    await user.clear(screen.getByRole('searchbox', { name: /search tools/i }))
    await user.type(screen.getByRole('searchbox', { name: /search tools/i }), 'nothing matches')
    expect(screen.getByText('No tools found')).toBeInTheDocument()
  })

  it('makes all twelve tools discoverable in the initial dashboard', () => {
    render(<App />)
    expect(screen.getByRole('navigation', { name: 'All developer tools' }).querySelectorAll('button')).toHaveLength(12)
    expect(screen.getByRole('heading', { name: 'Choose a tool 12' })).toBeInTheDocument()
  })

  it('defaults to light theme, toggles dark mode, and focuses search with the shortcut', async () => {
    const user = userEvent.setup()
    render(<App />)
    expect(document.querySelector('.app-shell')).toHaveAttribute('data-theme', 'light')
    await user.click(screen.getByRole('button', { name: 'Switch to dark theme' }))
    expect(document.querySelector('.app-shell')).toHaveAttribute('data-theme', 'dark')
    const search = screen.getByRole('searchbox', { name: /search tools/i })
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', metaKey: true }))
    expect(search).toHaveFocus()
  })

  it('runs Base64 encoding from the selected tool workspace', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(screen.getAllByRole('button', { name: /base64 converter/i })[0]!)
    await user.type(screen.getByRole('textbox', { name: 'Input' }), 'hello')
    await user.click(screen.getByRole('button', { name: /^Convert$/ }))

    expect(screen.getByRole('textbox', { name: 'Result' })).toHaveValue('aGVsbG8=')
  })

  it('shows JSON validation errors without crashing the workspace', async () => {
    const user = userEvent.setup()
    render(<App />)
    const input = screen.getByRole('textbox', { name: 'JSON input' })
    await user.clear(input)
    fireEvent.change(input, { target: { value: '{"broken":' } })
    await user.click(screen.getByRole('button', { name: /format json/i }))

    expect(screen.getByRole('alert')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'JSON formatter' })).toBeInTheDocument()
  })
})
