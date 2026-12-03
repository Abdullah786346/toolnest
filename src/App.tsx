import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { Link, NavLink, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowRight, Check, ChevronDown, FileSearch, Menu, Moon, Search, ShieldCheck, Sparkles, Sun, X, Smartphone } from 'lucide-react'
import { categories, providers, tools, type Tool } from './data'
import { PROVIDERS, GUIDE_TYPES } from './data/pakistanGuidesData'
import { ToolDispatcher } from './components/tools/ToolDispatcher'
import { ToolArticle } from './components/seo/ToolArticle'
import { ToastProvider } from './components/common/Toast'
import { CommandPalette } from './components/common/CommandPalette'
import { ToolFeedback } from './components/common/ToolFeedback'
import { PakistanGuidePage } from './components/guides/PakistanGuidePage'
import { BlogArticlePage, BlogIndexPage } from './components/blog/BlogPages'
import { AboutPage, ContactPage, DisclaimerPage, PrivacyPolicyPage, SitemapPage, TermsPage } from './components/legal/LegalPages'
import { getPageMetadata, getPageStructuredData } from './seoMetadata'
import { indexablePaths, publicPaths, SITE_URL } from './siteRoutes'
import './App.css'

const slugify = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
const primaryLinks = [
  { to: '/', label: 'All Tools' },
  { to: '/tools/image-to-text', label: 'Image to Text' },
  { to: '/category/pdf-tools', label: 'PDF Tools' },
  { to: '/category/text-tools', label: 'Text Tools' },
  { to: '/pakistan', label: 'Pakistan' },
  { to: '/popular', label: 'Popular' },
  { to: '/blog', label: 'Blog' },
  { to: '/about', label: 'About' },
]

const toolBySlug = (slug: string) => tools.find((item) => item.slug === slug)

const THEME_CHANGE_EVENT = 'toolnest-theme-change'
const getStoredTheme = () => typeof window !== 'undefined' && window.localStorage.getItem('toolnest-theme') === 'dark'

function subscribeToTheme(onChange: () => void) {
  window.addEventListener('storage', onChange)
  window.addEventListener(THEME_CHANGE_EVENT, onChange)
  return () => {
    window.removeEventListener('storage', onChange)
    window.removeEventListener(THEME_CHANGE_EVENT, onChange)
  }
}

function useTheme() {
  const dark = useSyncExternalStore(subscribeToTheme, getStoredTheme, () => false)
  const setDark = useCallback((nextDark: boolean) => {
    window.localStorage.setItem('toolnest-theme', nextDark ? 'dark' : 'light')
    document.documentElement.dataset.theme = nextDark ? 'dark' : 'light'
    window.dispatchEvent(new Event(THEME_CHANGE_EVENT))
  }, [])
  return [dark, setDark] as const
}

function App() {
  const [dark, setDark] = useTheme()
  const [menu, setMenu] = useState(false)
  const [cmdOpen, setCmdOpen] = useState(false)
  const headerRef = useRef<HTMLElement>(null)
  const menuButtonRef = useRef<HTMLButtonElement>(null)
  const firstNavLinkRef = useRef<HTMLAnchorElement>(null)
  const location = useLocation()
  const route = location.pathname.replace(/\/+$/, '') || '/'
  const [searchParams] = useSearchParams()
  const searchQueryParam = searchParams.get('q') || ''

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setMenu(false)
        setCmdOpen((prev) => !prev)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  useEffect(() => {
    if (!menu) return

    firstNavLinkRef.current?.focus()
    const dismissOutside = (event: PointerEvent) => {
      if (event.target instanceof Node && !headerRef.current?.contains(event.target)) {
        setMenu(false)
      }
    }
    const dismissOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenu(false)
        menuButtonRef.current?.focus()
      }
    }

    document.addEventListener('pointerdown', dismissOutside)
    document.addEventListener('keydown', dismissOnEscape)
    return () => {
      document.removeEventListener('pointerdown', dismissOutside)
      document.removeEventListener('keydown', dismissOnEscape)
    }
  }, [menu])

  // Scroll to top on route change
  useEffect(() => {
    window.scrollTo(0, 0)
    setMenu(false)
  }, [route, searchQueryParam])

  // SEO & Dynamic Metadata Effect
  useEffect(() => {
    const { title, description, keywords, currentBlogPost } = getPageMetadata(route, searchQueryParam)

    document.title = title

    const metaDescElem = document.querySelector('meta[name="description"]')
    if (metaDescElem) metaDescElem.setAttribute('content', description)

    const metaKwElem = document.querySelector('meta[name="keywords"]')
    if (metaKwElem) metaKwElem.setAttribute('content', keywords)

    const canonicalElem = document.querySelector('link[rel="canonical"]')
    if (canonicalElem) canonicalElem.setAttribute('href', `${SITE_URL}${route}`)

    for (const meta of document.querySelectorAll('meta[name="robots"], meta[name="googlebot"]')) {
      meta.setAttribute('content', indexablePaths.has(route) && !searchQueryParam ? 'index, follow' : 'noindex, follow')
    }

    const metaOgTitle = document.querySelector('meta[property="og:title"]')
    if (metaOgTitle) metaOgTitle.setAttribute('content', title)

    const metaOgDesc = document.querySelector('meta[property="og:description"]')
    if (metaOgDesc) metaOgDesc.setAttribute('content', description)

    const metaOgType = document.querySelector('meta[property="og:type"]')
    if (metaOgType) metaOgType.setAttribute('content', currentBlogPost ? 'article' : 'website')

    const metaOgUrl = document.querySelector('meta[property="og:url"]')
    if (metaOgUrl) metaOgUrl.setAttribute('content', `${SITE_URL}${route}`)

    const twitterTitle = document.querySelector('meta[name="twitter:title"]')
    if (twitterTitle) twitterTitle.setAttribute('content', title)

    const twitterDescription = document.querySelector('meta[name="twitter:description"]')
    if (twitterDescription) twitterDescription.setAttribute('content', description)

    let script = document.querySelector('#toolnest-schema') as HTMLScriptElement | null
    if (!script) {
      script = document.createElement('script')
      script.id = 'toolnest-schema'
      script.type = 'application/ld+json'
      document.head.appendChild(script)
    }
    script.textContent = JSON.stringify(getPageStructuredData(route, searchQueryParam))
  }, [route, searchQueryParam])

  // Page Routing Logic
  let page = route === '/' ? <Home /> : <NotFound />

  const pathParts = route.split('/').filter(Boolean)

  if (!publicPaths.has(route)) {
    page = <NotFound />
  } else if (route === '/search' || searchQueryParam) {
    page = <SearchPage initialQuery={searchQueryParam} />
  } else if (pathParts[0] === 'tools' && pathParts[1]) {
    page = <ToolPage slug={pathParts[1]} />
  } else if (route === '/popular') {
    page = <PopularPage />
  } else if (pathParts[0] === 'category' && pathParts[1]) {
    page = <CategoryPage slug={pathParts[1]} />
  } else if (route === '/pakistan/telenor/quiz-today') {
    page = <TelenorQuizPage />
  } else if (pathParts[0] === 'pakistan') {
    if (pathParts.length === 3) {
      page = <PakistanGuidePage providerSlug={pathParts[1]} guideSlug={pathParts[2]} />
    } else {
      page = <PakistanPage path={route} />
    }
  } else if (route === '/about') {
    page = <AboutPage />
  } else if (route === '/contact') {
    page = <ContactPage />
  } else if (route === '/privacy') {
    page = <PrivacyPolicyPage />
  } else if (route === '/terms') {
    page = <TermsPage />
  } else if (route === '/disclaimer') {
    page = <DisclaimerPage />
  } else if (route === '/sitemap') {
    page = <SitemapPage />
  } else if (route === '/blog') {
    page = <BlogIndexPage />
  } else if (pathParts[0] === 'blog') {
    page = pathParts.length === 2 ? <BlogArticlePage slug={pathParts[1]} /> : <NotFound />
  }

  return (
    <ToastProvider>
      <div className="app-shell">
        <header ref={headerRef} className="site-header">
          <div className="header-inner">
            <Link to="/" className="brand" aria-label="ToolNest home" onClick={() => setMenu(false)}>
              <span className="brand-mark" aria-hidden="true"><Sparkles size={18} /></span>
              <span className="brand-wordmark">tool<span>nest</span></span>
            </Link>
            <nav id="primary-navigation" aria-label="Main navigation" className={`main-nav${menu ? ' open' : ''}`}>
              {primaryLinks.map(({ to, label }, index) => (
                <NavLink key={to} to={to} end={to === '/'} ref={index === 0 ? firstNavLinkRef : undefined} onClick={() => setMenu(false)}>
                  {label}
                </NavLink>
              ))}
            </nav>
            <div className="header-actions">
              <button
                type="button"
                className="header-search-btn"
                onClick={() => {
                  setMenu(false)
                  setCmdOpen(true)
                }}
                aria-label="Search tools"
              >
                <Search size={18} />
                <span>Search tools...</span>
                <kbd>⌘ K</kbd>
              </button>
              <button type="button" className="icon-btn" onClick={() => setDark(!dark)} aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}>
                {dark ? <Sun size={19} /> : <Moon size={19} />}
              </button>
              <button
                ref={menuButtonRef}
                type="button"
                className="icon-btn menu-btn"
                onClick={() => setMenu((open) => !open)}
                aria-label={menu ? 'Close menu' : 'Open menu'}
                aria-expanded={menu}
                aria-controls="primary-navigation"
              >
                {menu ? <X size={22} /> : <Menu size={22} />}
              </button>
            </div>
          </div>
        </header>

        <main>{page}</main>

        <Footer />
        <CommandPalette isOpen={cmdOpen} onClose={() => setCmdOpen(false)} />
      </div>
    </ToastProvider>
  )
}

function SearchPage({ initialQuery }: { initialQuery: string }) {
  const [query, setQuery] = useState(initialQuery)
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const navigate = useNavigate()

  const matchedTools = useMemo(() => {
    if (!query.trim()) return tools
    const q = query.toLowerCase()
    return tools.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q)
    )
  }, [query])

  const filteredTools = useMemo(() => {
    if (selectedCategory === 'all') return matchedTools
    return matchedTools.filter((t) => slugify(t.category) === selectedCategory)
  }, [matchedTools, selectedCategory])

  const matchedGuides = useMemo(() => {
    if (!query.trim()) return []
    const q = query.toLowerCase()
    return PROVIDERS.flatMap((p) =>
      GUIDE_TYPES.map((g) => ({
        provider: p.name,
        providerSlug: p.slug,
        guideName: g.name,
        guideSlug: g.slug,
        title: `${p.name} ${g.name}`,
        color: p.color,
      }))
    ).filter(
      (g) =>
        g.title.toLowerCase().includes(q) ||
        g.provider.toLowerCase().includes(q) ||
        g.guideName.toLowerCase().includes(q)
    )
  }, [query])

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (query.trim()) {
      navigate(`/?q=${encodeURIComponent(query.trim())}`)
    }
  }

  return (
    <div className="search-page-wrap">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <span>/ Search</span>
      </nav>

      <div className="page-intro">
        <div className="eyebrow">SEARCH TOOLNEST</div>
        <h1>Search Results {query ? `for "${query}"` : ''}</h1>
        <p>Explore online tools, file converters, and Pakistan utility guides.</p>
      </div>

      <form onSubmit={handleSearchSubmit} className="hero-search-wrap" style={{ margin: '0 0 24px', maxWidth: '100%' }}>
        <Search size={22} />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search for Image to Text, Image Compressor, JSON Formatter, Jazz Balance..."
          aria-label="Search inputs"
        />
        {query && (
          <button type="button" onClick={() => setQuery('')} aria-label="Clear search">
            <X size={18} />
          </button>
        )}
        <button type="submit" className="button button-primary btn-sm">Search</button>
      </form>

      {/* Category Filter Chips */}
      <div className="search-filters-row">
        <button
          type="button"
          className={`filter-chip ${selectedCategory === 'all' ? 'active' : ''}`}
          onClick={() => setSelectedCategory('all')}
        >
          All ({matchedTools.length + (selectedCategory === 'all' ? matchedGuides.length : 0)})
        </button>
        {categories.map((c) => (
          <button
            key={c.slug}
            type="button"
            className={`filter-chip ${selectedCategory === c.slug ? 'active' : ''}`}
            onClick={() => setSelectedCategory(c.slug)}
          >
            {c.name}
          </button>
        ))}
      </div>

      {/* Pakistan Guide Results if matched */}
      {matchedGuides.length > 0 && (selectedCategory === 'all' || selectedCategory === 'pakistan') && (
        <section style={{ marginBottom: '36px' }}>
          <h2 style={{ fontSize: '20px', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Smartphone size={20} className="text-emerald" /> Pakistan Utility Guides ({matchedGuides.length})
          </h2>
          <div className="guide-links-grid">
            {matchedGuides.map((g) => (
              <Link
                to={`/pakistan/${g.providerSlug}/${g.guideSlug}`}
                key={`${g.providerSlug}-${g.guideSlug}`}
                className="guide-link-card"
              >
                <span>{g.title}</span>
                <ArrowRight size={14} />
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Tools Grid */}
      <section>
        <h2 style={{ fontSize: '20px', marginBottom: '16px' }}>
          Tools & Utilities ({filteredTools.length})
        </h2>
        {filteredTools.length > 0 ? (
          <div className="tool-grid">
            {filteredTools.map((tool) => (
              <ToolCard key={tool.slug} tool={tool} />
            ))}
          </div>
        ) : (
          <div className="empty-state" style={{ textAlign: 'center', padding: '40px 0' }}>
            <FileSearch size={40} style={{ color: 'var(--muted)', margin: 'auto' }} />
            <h3>No tools found</h3>
            <p style={{ color: 'var(--muted)' }}>Try searching with a different keyword like &quot;PDF&quot;, &quot;Compress&quot;, or &quot;Calculate&quot;.</p>
          </div>
        )}
      </section>
    </div>
  )
}

function PopularPage() {
  return (
    <div className="page-wrap">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <span>/ Popular</span>
      </nav>
      <div className="page-intro">
        <div className="eyebrow">POPULAR TOOLS</div>
        <h1>Start with the essentials</h1>
        <p>Fast, fully functional browser tools for documents, images, text, and code.</p>
      </div>
      <div className="tool-grid">
        {tools.filter((tool) => tool.popular).map((tool) => (
          <ToolCard key={tool.slug} tool={tool} />
        ))}
      </div>
    </div>
  )
}

const heroToolSlugs = new Set(['image-to-text', 'jpg-to-pdf', 'image-compressor', 'word-counter', 'json-formatter'])
const heroTools = tools.filter(({ slug }) => heroToolSlugs.has(slug))

function Home() {
  const [query, setQuery] = useState('')
  const navigate = useNavigate()

  const results = useMemo(() => {
    if (!query) return []
    return tools.filter((tool) => `${tool.name} ${tool.category}`.toLowerCase().includes(query.toLowerCase())).slice(0, 6)
  }, [query])

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (query.trim()) {
      navigate(`/?q=${encodeURIComponent(query.trim())}`)
    }
  }

  return (
    <>
      <section className="hero tool-hero" aria-label="Featured tools">
        <div className="hero-grid" aria-hidden="true" />
        <nav className="hero-tools" aria-label="Quick access tools">
          {heroTools.map(({ slug, name, icon: Icon }) => (
            <Link className="hero-tool" data-tool={slug} key={slug} to={`/tools/${slug}`}>
              <span className="hero-tool-icon" aria-hidden="true"><Icon size={30} strokeWidth={1.75} /></span>
              <span>{slug === 'image-to-text' ? 'Image to Text' : name}</span>
              <ArrowRight className="hero-tool-arrow" size={15} aria-hidden="true" />
            </Link>
          ))}
        </nav>
      </section>

      <section className="hero">
        <div className="hero-grid" />
        <div className="eyebrow">
          <span className="live-dot" /> Free online tools · 100% private · No registration required
        </div>
        <h1>Free Online Tools for Images, PDF, Text & Code</h1>
        <p className="hero-copy">
          Extract text from images, compress files, merge PDFs, count words, and format JSON in seconds. Everything runs privately in your browser.
        </p>

        <form onSubmit={handleHeroSearch} className="hero-search-wrap">
          <Search size={22} />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search tools (e.g. Image to Text, Image Compressor, JSON, Jazz Balance)..."
            aria-label="Search for a tool"
          />
          {query && (
            <button type="button" onClick={() => setQuery('')} aria-label="Clear search">
              <X size={18} />
            </button>
          )}
          <span className="search-shortcut">⌘ K</span>

          {results.length > 0 && (
            <div className="search-results">
              {results.map((tool) => (
                <Link to={`/tools/${tool.slug}`} key={tool.slug}>
                  <tool.icon size={18} />
                  <span>
                    <strong>{tool.name}</strong>
                    <small>{tool.category}</small>
                  </span>
                  <ArrowRight size={16} />
                </Link>
              ))}
            </div>
          )}
        </form>

        <div className="hero-trust">
          <span><Check size={16} /> 100% Free & Unlimited</span>
          <span><Check size={16} /> No Email or Account</span>
          <span><Check size={16} /> Client-Side Privacy</span>
        </div>
      </section>

      {/* Responsive AdSlot */}
      <div className="section" style={{ padding: '24px 28px 0' }}>
        <AdSlot label="Advertisement" />
      </div>

      <section className="section">
        <SectionHeading eyebrow="FEATURED TOOL" title="Extract Text from Images Online" />
        <div className="featured-guide" style={{ background: 'var(--green-light)', borderColor: '#bce1ce', padding: '24px 28px' }}>
          <div>
            <strong style={{ fontSize: '18px', display: 'block', marginBottom: '6px' }}>Image to Text Converter (Free Online)</strong>
            <span style={{ fontSize: '15px', color: 'var(--muted)' }}>
              Extract editable text from JPG, PNG, and other images privately in your browser.
            </span>
          </div>
          <Link to="/tools/image-to-text" className="button button-primary">
            Extract Text Now <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      <section className="section">
        <SectionHeading eyebrow="START HERE" title="Popular free online tools" />
        <div className="tool-grid">
          {tools.filter((tool) => tool.popular).map((tool) => (
            <ToolCard key={tool.slug} tool={tool} />
          ))}
        </div>
      </section>

      <section className="section category-section">
        <SectionHeading eyebrow="EXPLORE BY NEED" title="Browse tool categories" />
        <div className="category-grid">
          {categories.map((category) => (
            <CategoryCard key={category.slug} category={category} />
          ))}
        </div>
      </section>

      <section className="section utility-band">
        <div>
          <div className="eyebrow">MADE FOR PAKISTAN</div>
          <h2>Everyday telecom answers,<br /><em>without the guesswork.</em></h2>
          <p>
            Quick, reliable guides for checking telecom balances, active internet MBs, SIM ownership, and packages across Pakistan&apos;s leading networks.
          </p>
          <Link to="/pakistan" className="button button-dark">
            Explore Pakistan guides <ArrowRight size={16} />
          </Link>
        </div>
        <div className="provider-stack">
          {providers.map((provider, index) => (
            <Link to={`/pakistan/${provider.toLowerCase()}`} className="provider-row" key={provider}>
              <span className={`provider-logo p-${index}`}>{provider[0]}</span>
              <span>
                <strong>{provider} Telecom Guides</strong>
                <small>8 quick utility guides</small>
              </span>
              <ArrowRight size={18} />
            </Link>
          ))}
        </div>
      </section>

      <section className="section">
        <SectionHeading eyebrow="GOOD TO KNOW" title="Frequently asked questions" />
        <FAQ items={[
          ['Are ToolNest tools really 100% free?', 'Yes. Every tool on ToolNest is free to use with no limits, hidden paywalls, or subscriptions.'],
          ['Do you upload my PDF or private files to any server?', 'No. Our browser-based tools process documents and images locally on your device for complete privacy.'],
          ['Can I extract text from images on my mobile phone?', 'Yes. ToolNest works seamlessly on modern mobile and desktop browsers including Chrome, Safari, and Edge.']
        ]} />
      </section>
    </>
  )
}

function SectionHeading({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <div className="section-heading">
      <div>
        <div className="eyebrow">{eyebrow}</div>
        <h2>{title}</h2>
      </div>
    </div>
  )
}

function ToolCard({ tool }: { tool: Tool }) {
  const Icon = tool.icon
  return (
    <Link to={`/tools/${tool.slug}`} className="tool-card">
      <div className="card-icon">
        <Icon size={22} />
      </div>
      <div>
        <h3>{tool.name}</h3>
        <p>{tool.description}</p>
        <span className="card-link">
          Open tool <ArrowRight size={14} />
        </span>
      </div>
    </Link>
  )
}

function CategoryCard({ category }: { category: typeof categories[number] }) {
  const Icon = category.icon
  const href = category.slug === 'pakistan' ? '/pakistan' : `/category/${category.slug}`
  return (
    <Link to={href} className={`category-card tone-${category.tone}`}>
      <span className="category-icon">
        <Icon size={22} />
      </span>
      <span>
        <strong>{category.name}</strong>
        <small>{category.count} tools</small>
      </span>
      <ArrowRight size={18} />
    </Link>
  )
}

function FAQ({ items }: { items: [string, string][] }) {
  return (
    <div className="faq-list">
      {items.map(([question, answer]) => (
        <details key={question}>
          <summary>
            {question}
            <ChevronDown size={18} />
          </summary>
          <p>{answer}</p>
        </details>
      ))}
    </div>
  )
}

function CategoryPage({ slug }: { slug: string }) {
  const category = categories.find((item) => item.slug === slug)
  const list = tools.filter((tool) => slugify(tool.category) === slug)

  return (
    <div className="page-wrap">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <span>/ {category?.name || 'Category'}</span>
      </nav>

      <div className="page-intro">
        <div className="eyebrow">TOOL COLLECTION</div>
        <h1>{category?.name || 'Online Tools'}</h1>
        <p>Simple, powerful, and private tools designed to get real work done in your browser.</p>
      </div>

      <div className="tool-grid">
        {list.map((tool) => (
          <ToolCard key={tool.slug} tool={tool} />
        ))}
      </div>
    </div>
  )
}

function ToolPage({ slug }: { slug: string }) {
  const tool = toolBySlug(slug)
  if (!tool) return <NotFound />
  return <ToolContent tool={tool} />
}

function ToolContent({ tool }: { tool: Tool }) {
  const Icon = tool.icon
  return (
    <div className="page-wrap tool-page">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <span>/</span>
        <Link to={`/category/${slugify(tool.category)}`}>{tool.category}</Link>
        <span>/ {tool.name}</span>
      </nav>

      <div className="tool-layout">
        <article>
          <div className="tool-title">
            <div className="tool-title-icon">
              <Icon size={26} />
            </div>
            <div>
              <div className="eyebrow">{tool.category.toUpperCase()}</div>
              <h1>{tool.name}</h1>
              <p>{tool.description}</p>
            </div>
          </div>

          {/* Interactive functional tool workspace */}
          <ToolDispatcher tool={tool} />

          {/* Tool Feedback & Bookmark bar */}
          <ToolFeedback toolSlug={tool.slug} toolName={tool.name} />

          {/* SEO Rich article content */}
          <ToolArticle tool={tool} />
        </article>

        <aside>
          <AdSlot label="Advertisement" />
          <div className="side-note">
            <ShieldCheck size={22} />
            <strong>Private by Design</strong>
            <p>Processed client-side in your browser. We never see, store, or sell your files.</p>
          </div>
        </aside>
      </div>
    </div>
  )
}

function PakistanPage({ path }: { path: string }) {
  const providerSlug = path.split('/')[2] || ''
  const providerObj = PROVIDERS.find((p) => p.slug === providerSlug)
  const name = providerObj ? providerObj.name : ''

  return (
    <div className="page-wrap">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <span>/ Pakistan Utilities</span>
        {name && <span>/ {name}</span>}
      </nav>

      <div className="page-intro">
        <div className="eyebrow">PAKISTAN TELECOM GUIDES</div>
        <h1>{name ? `${name} Telecom Guides` : 'Useful Telecom Guides for Pakistan'}</h1>
        <p>
          Practical, easy-to-read guides for checking telecom services, checking account balances, USSD codes, and internet packages.
        </p>
      </div>

      {(providerSlug === 'telenor' || !providerSlug) && (
        <Link to="/pakistan/telenor/quiz-today" className="featured-guide">
          <div>
            <strong>My Telenor Daily Quiz</strong>
            <p style={{ margin: '4px 0 0', color: 'var(--muted)', fontSize: '14px' }}>
              How to play and a dated example
            </p>
          </div>
          <ArrowRight size={18} />
        </Link>
      )}

      {providerSlug ? (
        <div className="provider-grid">
          {GUIDE_TYPES.map((g) => (
            <Link
              to={`/pakistan/${providerSlug}/${g.slug}`}
              className="guide-card"
              key={g.slug}
            >
              <span className="guide-number" style={{ background: `${providerObj?.color}20`, color: providerObj?.color }}>
                {g.name[0]}
              </span>
              <span>
                <strong>{name} {g.name}</strong>
                <small>USSD code, SMS & app steps</small>
              </span>
              <ArrowRight size={18} />
            </Link>
          ))}
        </div>
      ) : (
        <div className="provider-grid">
          {PROVIDERS.map((p) => (
            <Link to={`/pakistan/${p.slug}`} className="guide-card" key={p.slug}>
              <span className="guide-number" style={{ background: `${p.color}20`, color: p.color }}>
                {p.name[0]}
              </span>
              <span>
                <strong>{p.name} Telecom Guides</strong>
                <small>8 utility guides & USSD codes</small>
              </span>
              <ArrowRight size={18} />
            </Link>
          ))}
        </div>
      )}

      <div className="update-note">
        <ShieldCheck size={22} />
        <div>
          <strong>Regularly Reviewed Information</strong>
          <p>
            Telecom codes, packages, and support numbers are maintained for clarity. Please verify final terms with your provider.
          </p>
        </div>
      </div>
    </div>
  )
}

function TelenorQuizPage() {
  const questions = [
    {
      question: 'Which is spelled correctly?',
      options: ['Definately', 'Definitely', 'Definatly', 'Definetely'],
      answer: 'B) Definitely'
    },
    {
      question: 'Which is spelled correctly?',
      options: ['Recieve', 'Receive', 'Receeve', 'Receve'],
      answer: 'B) Receive'
    },
    {
      question: 'Which is spelled correctly?',
      options: ['Accomodate', 'Acommodate', 'Accommmodate', 'Accomadate'],
      answer: 'Accommodate'
    },
    {
      question: 'Which is spelled correctly?',
      options: ['Separate', 'Seperate', 'Sepparate', 'Seperete'],
      answer: 'A) Separate'
    },
    {
      question: 'Which is spelled correctly?',
      options: ['Priviledge', 'Privelege', 'Privilege', 'Privillage'],
      answer: 'C) Privilege'
    }
  ]

  return (
    <div className="page-wrap article-page">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <span>/</span>
        <Link to="/pakistan">Pakistan</Link>
        <span>/</span>
        <Link to="/pakistan/telenor">Telenor</Link>
        <span>/ Quiz today</span>
      </nav>

      <div className="page-intro">
        <h1>How to Play the My Telenor Daily Quiz</h1>
        <p>
          Learn how to open the daily quiz in the official app and see an example from 3 October 2026.
        </p>
      </div>

      <div className="article-content">
        <div className="update-note">
          <ShieldCheck size={22} />
          <div>
            <strong>Independent guide</strong>
            <p>
              ToolNest is not affiliated with Telenor Pakistan. Questions, answers, and rewards can change, so verify them in the My Telenor app before submitting.
            </p>
          </div>
        </div>

        <h2>Example quiz from 3 October 2026</h2>
        <div className="quiz-answer-list">
          {questions.map(({ question, options, answer }, index) => (
            <div className="quiz-answer" key={`${question}-${index}`}>
              <span>{String(index + 1).padStart(2, '0')}</span>
              <div>
                <strong>{question}</strong>
                <ul style={{ margin: '0.75rem 0 0.5rem 1.2rem', padding: 0 }}>
                  {options.map((option) => (
                    <li key={`${question}-${option}`} style={{ marginBottom: '0.25rem' }}>
                      {option}
                    </li>
                  ))}
                </ul>
                <p>
                  Correct answer: <b>{answer}</b>
                  {index === 2 && ' (the exact correct spelling does not appear in the option list in the screenshot)'}
                </p>
              </div>
            </div>
          ))}
        </div>

        <h2>What is the Telenor daily quiz?</h2>
        <p>
          The My Telenor quiz is a short question-and-answer feature in the app, often shown under Play and Win or Test Your Skills. It covers general knowledge, science, history, technology, and spelling-based questions. Users normally answer five multiple-choice questions and then check whether the reward screen shows the data bundle or other benefits.
        </p>

        <h2>How to play the Telenor quiz today</h2>
        <ol>
          <li>Install or open the official My Telenor app.</li>
          <li>Sign in with your Telenor number and complete the verification step.</li>
          <li>Open Play and Win or Test Your Skills from the home screen.</li>
          <li>Read each question carefully and choose the best answer before submitting.</li>
          <li>Check the reward screen after submitting to confirm the free data or reward has appeared.</li>
        </ol>

        <h2>Related Pakistan telecom guides</h2>
        <p>
          If you are checking other Telenor services, you can also visit the main <Link to="/pakistan/telenor">Telenor guide page</Link> for balance checks, data usage, and package information.
        </p>

        <h2>Frequently asked questions</h2>
        <FAQ
          items={[
            ['How do I participate in My Telenor Quiz Today?', 'Open the official My Telenor app, sign in, and look for Play and Win or Test Your Skills.'],
            ['What is my Telenor answer today 2026?', 'The answer varies daily, and the official app is the final source. The example on this page is from 3 October 2026.'],
            ['Can non-Telenor users take part?', 'Eligibility is controlled by Telenor and may vary based on your SIM status and account setup.'],
            ['How many times can I play per day?', 'The quiz is usually available once per day, but the app may refresh or update the questions on a schedule.'],
            ['Where can I find today&apos;s Telenor question answer?', 'You can usually find it in the My Telenor app under Play and Win or Test Your Skills,.'],
            ['Is ToolNest affiliated with Telenor?', 'No. ToolNest is an independent informational website and is not endorsed or sponsored by Telenor Pakistan.']
          ]}
        />
      </div>
    </div>
  )
}

function AdSlot({ label }: { label: string }) {
  return (
    <div className="ad-slot" aria-label={label}>
      <span style={{ position: 'absolute', opacity: 0.5 }}>{label}</span>
    </div>
  )
}

function NotFound() {
  return (
    <div className="page-wrap empty-state" style={{ textAlign: 'center', paddingTop: '80px' }}>
      <FileSearch size={48} style={{ color: 'var(--green)', margin: 'auto' }} />
      <h1 style={{ fontSize: '38px', margin: '20px 0 10px' }}>Page Not Found</h1>
      <p style={{ color: 'var(--muted)', marginBottom: '24px' }}>
        The tool or guide you are looking for does not exist or has moved.
      </p>
      <Link to="/" className="button button-primary">
        Back to Home
      </Link>
    </div>
  )
}

function Footer() {
  return (
    <footer>
      <div className="footer-inner">
        <div>
          <Link to="/" className="brand">
            tool<span>nest</span>
          </Link>
          <p>
            Fast, private, and free online utilities for modern workflows.<br />
            Transform documents, compress images, and calculate instantly.
          </p>
        </div>
        <div className="footer-links">
          <div>
            <strong>Top Tools</strong>
            <Link to="/tools/image-to-text">Image to Text Converter</Link>
            <Link to="/tools/image-compressor">Image Compressor</Link>
            <Link to="/tools/word-counter">Word Counter</Link>
            <Link to="/tools/json-formatter">JSON Formatter</Link>
          </div>
          <div>
            <strong>Categories</strong>
            <Link to="/category/pdf-tools">PDF Tools</Link>
            <Link to="/category/image-tools">Image Tools</Link>
            <Link to="/category/developer-tools">Developer Tools</Link>
            <Link to="/pakistan">Pakistan Guides</Link>
          </div>
          <div>
            <strong>Company</strong>
            <Link to="/about">About Us</Link>
            <Link to="/contact">Contact Us</Link>
            <Link to="/privacy">Privacy Policy</Link>
            <Link to="/terms">Terms of Service</Link>
            <Link to="/sitemap">Sitemap</Link>
            <Link to="/blog">Blog</Link>
          </div>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© 2026 ToolNest. Built for real work. All rights reserved.</span>
        <span>Runs 100% locally in your browser.</span>
      </div>
    </footer>
  )
}

export default App
