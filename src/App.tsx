import { useEffect, useMemo, useRef, useState, type ComponentType } from 'react'
import {
  ArrowUpRight,
  Braces,
  Check,
  ChevronDown,
  Command,
  Code2,
  Fingerprint,
  Hash,
  Layers3,
  LockKeyhole,
  Menu,
  Moon,
  Search,
  ShieldCheck,
  Sun,
  X,
  type LucideProps,
} from 'lucide-react'
import ToolPanel from './components/ToolPanel'
import { TOOL_CATEGORIES, TOOLS, type ToolCategory, type ToolId } from './lib/tools'

const TOOL_ICONS: Record<ToolId, ComponentType<LucideProps>> = {
  json: Braces,
  base64: Code2,
  qr: Layers3,
  password: LockKeyhole,
  uuid: Fingerprint,
  diff: ArrowUpRight,
  regex: Search,
  color: Sun,
  sha256: Hash,
  url: Code2,
  timestamp: Command,
  markdown: Layers3,
}

function App() {
  const [activeTool, setActiveTool] = useState<ToolId>('json')
  const [category, setCategory] = useState<ToolCategory>('All tools')
  const [search, setSearch] = useState('')
  const [theme, setTheme] = useState<'dark' | 'light'>('light')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const searchRef = useRef<HTMLInputElement>(null)

  const filteredTools = useMemo(() => {
    const query = search.trim().toLowerCase()
    return TOOLS.filter((tool) => {
      const matchesCategory = category === 'All tools' || tool.category === category
      const matchesSearch = !query || `${tool.name} ${tool.description} ${tool.category}`.toLowerCase().includes(query)
      return matchesCategory && matchesSearch
    })
  }, [category, search])

  useEffect(() => {
    function focusSearch(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        searchRef.current?.focus()
      }
    }
    window.addEventListener('keydown', focusSearch)
    return () => window.removeEventListener('keydown', focusSearch)
  }, [])

  const active = TOOLS.find((tool) => tool.id === activeTool)!
  const ActiveIcon = TOOL_ICONS[active.id]

  function chooseCategory(value: ToolCategory) {
    setCategory(value)
    setMobileMenuOpen(false)
  }

  return (
    <div className="app-shell" data-theme={theme}>
      <aside className={`sidebar${mobileMenuOpen ? ' sidebar-open' : ''}`} aria-label="Main navigation">
        <div className="brand flex items-center">
          <div className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 36 36"><path fillRule="evenodd" d="M8 7h12a11 11 0 1 1 0 22H8V7Zm7 7v8h5a4 4 0 1 0 0-8h-5Z" /></svg>
          </div>
          <div><strong>DevKit<span> Studio</span></strong><small>Developer workspace</small></div>
          <button className="mobile-close icon-action" type="button" onClick={() => setMobileMenuOpen(false)} aria-label="Close menu"><X size={18} /></button>
        </div>
        <div className="sidebar-label">CATEGORIES</div>
        <nav className="category-nav" aria-label="Tool categories">
          {TOOL_CATEGORIES.map((item) => {
            const count = item === 'All tools' ? TOOLS.length : TOOLS.filter((tool) => tool.category === item).length
            return (
              <button
                key={item}
                className={`nav-item${category === item ? ' nav-item-active' : ''}`}
                type="button"
                onClick={() => chooseCategory(item)}
                aria-current={category === item ? 'page' : undefined}
              >
                <span className="nav-indicator" />
                <span>{item}</span>
                <span className="nav-count">{count}</span>
              </button>
            )
          })}
        </nav>
        <div className="sidebar-divider" />
        <div className="sidebar-label">ALL TOOLS <span>{TOOLS.length}</span></div>
        <nav className="quick-nav sidebar-tools" aria-label="All developer tools">
          {TOOLS.map((tool) => {
            const Icon = TOOL_ICONS[tool.id]
            return (
              <button key={tool.id} className={`quick-item${activeTool === tool.id ? ' quick-item-active' : ''}`} type="button" onClick={() => setActiveTool(tool.id)}>
                <Icon size={16} strokeWidth={1.8} /><span>{tool.name}</span>
              </button>
            )
          })}
        </nav>
        <div className="sidebar-bottom">
          <div className="privacy-card">
            <div className="privacy-card-icon"><ShieldCheck size={17} /></div>
            <strong>Private by design</strong>
            <p>Your data stays in this browser. No uploads, no tracking.</p>
            <div className="privacy-status"><span /> Local processing</div>
          </div>
          <a className="profile-link" href="https://github.com/Mahfuz726" target="_blank" rel="noreferrer">
            <div className="avatar">MI</div>
            <div className="profile-copy"><strong>Md Montajul Islam Mahfuz</strong><span>@Mahfuz726</span></div>
            <ArrowUpRight size={15} />
          </a>
        </div>
      </aside>

      {mobileMenuOpen && <button className="mobile-backdrop" onClick={() => setMobileMenuOpen(false)} aria-label="Close navigation" />}

      <main className="main-area">
        <header className="topbar">
          <button className="mobile-menu icon-action" type="button" onClick={() => setMobileMenuOpen(true)} aria-label="Open menu"><Menu size={19} /></button>
          <div className="breadcrumb"><span>Workspace</span><span className="breadcrumb-slash">/</span><strong>{category}</strong><ChevronDown size={14} /></div>
          <label className="search-box" htmlFor="tool-search">
            <Search size={17} />
            <input ref={searchRef} id="tool-search" type="search" aria-label="Search tools" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search tools..." />
            <kbd>⌘ K</kbd>
          </label>
          <div className="topbar-divider" />
          <button className="theme-toggle icon-action" type="button" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}>
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <div className="online-indicator"><span /> Local mode</div>
        </header>

        <div className="content-wrap">
            <section className="welcome-row">
              <div className="eyebrow"><span className="eyebrow-dot" /> PRIVATE BROWSER-BASED UTILITIES</div>
              <div className="page-intro-row">
                <div><h1>Developer tools</h1><p className="welcome-copy">Twelve focused utilities. Everything runs locally in your browser.</p></div>
                <span className="tool-count-label"><span /> 12 tools · No account required</span>
              </div>
            </section>

          <section className="tools-section" aria-labelledby="tools-heading">
            <div className="tools-heading-row">
                <div><div className="section-kicker">TOOLBOX</div><h2 id="tools-heading">Choose a tool <span>{filteredTools.length.toString().padStart(2, '0')}</span></h2></div>
              <div className="category-select-wrap">
                <label className="visually-hidden" htmlFor="category-select">Filter tools by category</label>
                <select id="category-select" value={category} onChange={(event) => chooseCategory(event.target.value as ToolCategory)}>{TOOL_CATEGORIES.map((item) => <option key={item}>{item}</option>)}</select>
                <ChevronDown size={14} />
              </div>
            </div>
            {filteredTools.length ? (
              <div className="tool-cards">
                {filteredTools.map((tool) => {
                  const Icon = TOOL_ICONS[tool.id]
                  return (
                    <button className={`tool-card${activeTool === tool.id ? ' tool-card-active' : ''}`} type="button" key={tool.id} onClick={() => setActiveTool(tool.id)}>
                      <span className={`card-icon card-icon-${tool.category.toLowerCase().replaceAll(' ', '-')}`}><Icon size={18} strokeWidth={1.8} /></span>
                      <span className="card-title">{tool.name}</span>
                      <span className="card-description">{tool.description}</span>
                      <span className="card-open">Open tool <ArrowUpRight size={14} /></span>
                    </button>
                  )
                })}
              </div>
            ) : (
              <div className="empty-search">
                <div className="empty-search-icon"><Search size={20} /></div>
                <strong>No tools found</strong>
                <p>Try a different search or category.</p>
                <button type="button" onClick={() => { setSearch(''); setCategory('All tools') }}>Clear filters</button>
              </div>
            )}
          </section>

          <section className="active-tool-section" aria-labelledby="active-tool-title">
            <div className="section-heading">
              <div>
                <div className="section-kicker">ACTIVE WORKSPACE</div>
                <h2 id="active-tool-title"><span className="active-tool-icon"><ActiveIcon size={17} /></span>{active.name}</h2>
                <p>{active.description}</p>
              </div>
              <span className="local-badge"><ShieldCheck size={14} /> Local processing</span>
            </div>
            <div className="workspace-card">
              <div className="workspace-card-top"><span className="workspace-file-indicator" /><span>{active.id}.devkit</span><div className="workspace-status"><Check size={13} /> Ready</div></div>
              <ToolPanel toolId={activeTool} />
            </div>
          </section>
          <footer className="app-footer">
            <span className="footer-brand"><span className="footer-mark" /> DevKit Studio <span>·</span> Made for people who make things.</span>
            <nav aria-label="Project links">
              <a href="https://github.com/Mahfuz726/devkit-studio" target="_blank" rel="noreferrer">GitHub <ArrowUpRight size={13} /></a>
              <a href="https://github.com/Mahfuz726/devkit-studio#readme" target="_blank" rel="noreferrer">Documentation</a>
              <a href="https://github.com/Mahfuz726/devkit-studio/blob/main/LICENSE" target="_blank" rel="noreferrer">MIT License</a>
              <a href="https://github.com/Mahfuz726" target="_blank" rel="noreferrer">Developer</a>
            </nav>
          </footer>
        </div>
      </main>
    </div>
  )
}

export default App
