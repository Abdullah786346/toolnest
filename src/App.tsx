import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { ArrowRight, ChevronDown, FileSearch, Menu, Moon, Search, ShieldCheck, Sun, X } from 'lucide-react'
import { categories, tools, type Tool } from './data'
import { ToolDispatcher } from './components/tools/ToolDispatcher'
import { ToolArticle } from './components/seo/ToolArticle'
import { ToastProvider } from './components/common/Toast'
import { CommandPalette } from './components/common/CommandPalette'
import { ToolFeedback } from './components/common/ToolFeedback'
import { blogPosts } from './data/blog'
import { workflows } from './data/workflows'
import { HomeWorkflowSections, WorkflowPage, WorkflowsPage } from './components/workflows/WorkflowPages'
import { BC3Page, BC3Blog } from './components/bc3/BC3Page'
import { TelenorQuizPage } from './components/telenorQuiz/TelenorQuizPage'
import { CsvHeadersPage } from './components/csvHeaders/CsvHeadersPage'
import { MARCPage } from './components/marc/MARCPage'
import { IIIFPage } from './components/iiif/IIIFPage'
import { RedcapPage } from './components/redcap/RedcapPage'
import { ShapefilePage } from './components/shapefile/ShapefilePage'
import { MoodlePage } from './components/moodle/MoodlePage'
import { ScholarshipsPage } from './components/scholarships/ScholarshipsPage'
import { BlogArticlePage, BlogIndexPage } from './components/blog/BlogPages'
import { AboutPage, ContactPage, DisclaimerPage, PrivacyPolicyPage, SitemapPage, TermsPage } from './components/legal/LegalPages'
import { getPageMetadata, getPageStructuredData } from './seoMetadata'
import { recordAnalyticsPage } from './analytics'
import { indexablePaths, publicPaths, SITE_URL } from './siteRoutes'
import './App.css'

const slugify = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
const primaryLinks = [
  { to: '/', label: 'All Tools' },
  { to: '/tools/image-to-text', label: 'Image to Text' },
  { to: '/category/pdf-tools', label: 'PDF Tools' },
  { to: '/category/text-tools', label: 'Text Tools' },
  { to: '/popular', label: 'Popular' },
  { to: '/workflows', label: 'Workflows' },
  { to: '/blog', label: 'Blog' },
  { to: '/scholarships-abroad', label: 'Scholarships' },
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

function App({ initialSearchQuery = '' }: { initialSearchQuery?: string }) {
  const [dark, setDark] = useTheme()
  const [menu, setMenu] = useState(false)
  const [cmdOpen, setCmdOpen] = useState(false)
  const headerRef = useRef<HTMLElement>(null)
  const menuButtonRef = useRef<HTMLButtonElement>(null)
  const firstNavLinkRef = useRef<HTMLAnchorElement>(null)
  const location = useLocation()
  const route = location.pathname.replace(/\/+$/, '') || '/'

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
  }, [route])

  // SEO & Dynamic Metadata Effect
  useEffect(() => {
    const { title, description, keywords, currentBlogPost } = getPageMetadata(route)

    const language = route.startsWith('/es/') ? 'es' : 'en'
    document.documentElement.lang = language
    document.title = title

    const metaDescElem = document.querySelector('meta[name="description"]')
    if (metaDescElem) metaDescElem.setAttribute('content', description)

    const metaKwElem = document.querySelector('meta[name="keywords"]')
    if (metaKwElem) metaKwElem.setAttribute('content', keywords)

    const canonicalUrl = `${SITE_URL}${route}`
    const isIndexable = indexablePaths.has(route)

    const canonicalElem = document.querySelector('link[rel="canonical"]')
    if (canonicalElem) canonicalElem.setAttribute('href', canonicalUrl)

    let hreflangElem = document.querySelector('link[rel="alternate"][hreflang]')
    if (isIndexable) {
      if (!hreflangElem) {
        hreflangElem = document.createElement('link')
        hreflangElem.setAttribute('rel', 'alternate')
        hreflangElem.setAttribute('hreflang', language)
        document.head.appendChild(hreflangElem)
      }
      hreflangElem.setAttribute('hreflang', language)
      hreflangElem.setAttribute('href', canonicalUrl)
    } else if (hreflangElem) {
      hreflangElem.remove()
    }

    for (const meta of document.querySelectorAll('meta[name="robots"], meta[name="googlebot"]')) {
      meta.setAttribute(
        'content',
        isIndexable
          ? 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
          : 'noindex, follow',
      )
    }

    const metaOgTitle = document.querySelector('meta[property="og:title"]')
    if (metaOgTitle) metaOgTitle.setAttribute('content', title)

    const metaOgDesc = document.querySelector('meta[property="og:description"]')
    if (metaOgDesc) metaOgDesc.setAttribute('content', description)

    const metaOgType = document.querySelector('meta[property="og:type"]')
    if (metaOgType) metaOgType.setAttribute('content', currentBlogPost || route.startsWith('/es/blog/') ? 'article' : 'website')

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
    script.textContent = JSON.stringify(getPageStructuredData(route))
    if (publicPaths.has(route)) recordAnalyticsPage(route, title)
  }, [route])

  // Page Routing Logic
  let page = route === '/' ? <Home /> : <NotFound />

  const pathParts = route.split('/').filter(Boolean)

  if (!publicPaths.has(route)) {
    page = <NotFound />
  } else if (route === '/search') {
    page = <SearchPage initialQuery={location.key === 'default' ? initialSearchQuery : ''} />
  } else if (route === '/tools/telenor-quiz-today') {
    page = <TelenorQuizPage />
  } else if (route === '/tools/batch-csv-header-checker') {
    page = <CsvHeadersPage />
  } else if (route === '/tools/marcxml-856-auditor') {
    page = <MARCPage />
  } else if (route === '/tools/iiif-manifest-checker') {
    page = <IIIFPage />
  } else if (route === '/tools/redcap-data-dictionary-compare') {
    page = <RedcapPage />
  } else if (route === '/tools/shapefile-zip-checker') {
    page = <ShapefilePage />
  } else if (route === '/tools/moodle-duplicate-question-checker') {
    page = <MoodlePage />
  } else if (pathParts[0] === 'tools' && pathParts[1]) {
    page = <ToolPage slug={pathParts[1]} />
  } else if (route === '/popular') {
    page = <PopularPage />
  } else if (pathParts[0] === 'category' && pathParts[1]) {
    page = <CategoryPage slug={pathParts[1]} />
  } else if (route === '/workflows') {
    page = <WorkflowsPage />
  } else if (pathParts[0] === 'workflows') {
    const workflow = workflows.find(({ slug }) => slug === pathParts[1])
    page = workflow ? <WorkflowPage workflow={workflow} /> : <NotFound />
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
  } else if (route === '/es/tools/comprobar-bc3') {
    page = <BC3Page />
  } else if (route === '/es/blog/comprobar-archivo-bc3-antes-importar') {
    page = <BC3Blog />
  } else if (route === '/scholarships-abroad') {
    page = <ScholarshipsPage />
  } else if (route === '/blog') {
    page = <BlogIndexPage />
  } else if (pathParts[0] === 'blog') {
    page = pathParts.length === 2 ? <BlogArticlePage slug={pathParts[1]} /> : <NotFound />
  }

  return (
    <ToastProvider>
      <div className="app-shell">
        <header ref={headerRef} className="site-header" lang="en">
          <div className="header-inner">
            <BrandLink onClick={() => setMenu(false)} />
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

  const quizMatches = query.toLowerCase().trim().split(/\s+/).every(word => 'my telenor quiz answers answer today ufone telenor ufonetelenor test your skills pakistan daily guide'.includes(word))
  const showQuiz = selectedCategory === 'all' && quizMatches

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setQuery(query.trim())
  }

  return (
    <div className="search-page-wrap">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <span>/ Search</span>
      </nav>

      <div className="page-intro">
        <h1>{query ? 'Search results' : 'All Tools'}</h1>
        <p>Explore online tools, file converters and utilities.</p>
      </div>

      <form onSubmit={handleSearchSubmit} className="hero-search-wrap" style={{ margin: '0 0 24px', maxWidth: '100%' }}>
        <Search size={22} />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search for Image to Text, Image Compressor, JSON Formatter..."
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
          All ({matchedTools.length + (quizMatches ? 1 : 0)})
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

      {/* Tools Grid */}
      <section>
        <h2 style={{ fontSize: '20px', marginBottom: '16px' }}>
          Tools & Utilities ({filteredTools.length + (showQuiz ? 1 : 0)})
        </h2>
        {filteredTools.length > 0 || showQuiz ? (
          <div className="tool-grid">
            {showQuiz && <Link to="/tools/telenor-quiz-today" className="tool-card"><div className="card-icon"><FileSearch size={22} /></div><div><h3>Telenor Quiz Answers Today</h3><p>Independent dated public reports for Test Your Skills, with a Pakistan-date archive.</p><span className="card-link">Open guide <ArrowRight size={14} /></span></div></Link>}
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

const heroToolSummaries = new Map([
  ['image-to-text', 'Copy text from photos and screenshots.'],
  ['jpg-to-pdf', 'Turn photos into a PDF.'],
  ['image-compressor', 'Reduce image file size.'],
  ['word-counter', 'Count words in text or a TXT or Word DOCX file.'],
  ['json-formatter', 'Make JSON easier to read.'],
])
const heroTools = tools.filter(({ slug }) => heroToolSummaries.has(slug))

function Home() {
  return (
    <>
      <section className="hero tool-hero" aria-labelledby="home-title">
        <h1 className="home-title" id="home-title">Free Online Tools for Images, PDF, Text &amp; Code</h1>
        <div className="hero-grid" aria-hidden="true" />
        <div className="hero-tool-panel">
          <nav className="hero-tools" aria-label="Quick access tools">
            {heroTools.map(({ slug, name, icon: Icon }) => (
              <Link className="hero-tool" data-tool={slug} key={slug} to={`/tools/${slug}`}>
                <span className="hero-tool-icon" aria-hidden="true"><Icon size={30} strokeWidth={1.75} /></span>
                <span className="hero-tool-copy">
                  <strong>{slug === 'image-to-text' ? 'Image to Text' : name}</strong>
                  <span>{heroToolSummaries.get(slug)}</span>
                </span>
                <ArrowRight className="hero-tool-arrow" size={15} aria-hidden="true" />
              </Link>
            ))}
          </nav>
          <Link to="/search" className="button button-dark hero-more-tools">
            More tools <ArrowRight size={17} aria-hidden="true" />
          </Link>
        </div>
      </section>

      {/* Responsive AdSlot */}
      <div className="section" style={{ padding: '24px 28px 0' }}>
        <AdSlot label="Advertisement" />
      </div>

      <section className="section category-section">
        <SectionHeading eyebrow="EXPLORE BY NEED" title="Browse tool categories" />
        <div className="category-grid">
          {categories.map((category) => (
            <CategoryCard key={category.slug} category={category} />
          ))}
        </div>
      </section>

      <section className="section"><div className="section-heading"><div><div className="eyebrow">PAKISTAN DAILY GUIDE</div><h2>Telenor quiz answers today</h2></div></div><div className="blog-card"><p>Check dated third-party reports for the My Telenor Test Your Skills quiz. Reports are not verified in the official app.</p><Link to="/tools/telenor-quiz-today">Open Telenor quiz guide <ArrowRight size={16} aria-hidden="true" /></Link></div></section>

      <HomeWorkflowSections />

      <FeaturedGuides />
      <section className="section"><div className="section-heading"><div><div className="eyebrow">DIGITAL COLLECTIONS UTILITIES</div><h2>Check local IIIF manifests</h2></div></div><div className="blog-card"><p>Review Canvas dimensions and annotation targets before publishing Presentation 3 JSON.</p><Link to="/tools/iiif-manifest-checker">IIIF manifest JSON checker <ArrowRight size={16} aria-hidden="true" /></Link><Link to="/blog/check-local-iiif-manifest-json">IIIF preflight guide</Link><p>Review missing, empty and repeated electronic access links in MARCXML exports.</p><Link to="/tools/marcxml-856-auditor">MARCXML 856 Link Field Auditor <ArrowRight size={16} aria-hidden="true" /></Link><Link to="/blog/check-marc-856-links-before-import">MARC 856 link audit guide</Link></div></section>
      <section className="section"><div className="section-heading"><div><div className="eyebrow">METADATA UTILITIES</div><h2>Compare REDCap data dictionaries</h2></div></div><div className="blog-card"><p>Review authorized non-sensitive metadata definitions and choice-code changes before importing.</p><Link to="/tools/redcap-data-dictionary-compare">REDCap dictionary comparison tool <ArrowRight size={16} aria-hidden="true" /></Link><Link to="/blog/compare-redcap-data-dictionaries">REDCap dictionary comparison guide</Link></div></section>
      <section className="section"><div className="section-heading"><div><div className="eyebrow">GIS UTILITIES</div><h2>Check shapefile ZIP packages</h2></div></div><div className="blog-card"><p>Review missing shapefile components and archive structure locally before ArcGIS Online upload.</p><Link to="/tools/shapefile-zip-checker">Shapefile ZIP package checker <ArrowRight size={16} aria-hidden="true" /></Link><Link to="/blog/check-shapefile-zip-before-arcgis-online">Shapefile package preparation guide</Link></div></section>
      <section className="section"><div className="section-heading"><div><div className="eyebrow">TEACHER UTILITIES</div><h2>Review Moodle question banks</h2></div></div><div className="blog-card"><p>Compare authorised XML question bank exports locally and review potential duplicates.</p><Link to="/tools/moodle-duplicate-question-checker">Moodle duplicate question checker <ArrowRight size={16} aria-hidden="true" /></Link><Link to="/blog/find-duplicate-moodle-questions">Moodle question bank review guide</Link></div></section>
      <section className="section" lang="es"><div className="section-heading"><div><div className="eyebrow">HERRAMIENTAS EN ESPAÑOL</div><h2>Comprobar archivos BC3</h2></div></div><div className="blog-card"><p>Comprueba presupuestos y bases de precios FIEBDC antes de importar.</p><Link to="/es/tools/comprobar-bc3">Verificador BC3 por lotes <ArrowRight size={16} aria-hidden="true" /></Link><Link to="/es/blog/comprobar-archivo-bc3-antes-importar">Guía para comprobar archivos BC3</Link></div></section>
      <section className="section">
        <div className="section-heading"><div><div className="eyebrow">STUDENT RESOURCES</div><h2>Planning to study abroad?</h2></div></div>
        <div className="blog-card"><p>Find official scholarship programmes for Pakistani students and learn how to prepare application documents.</p><Link to="/scholarships-abroad" className="button button-ghost">Explore scholarships abroad <ArrowRight size={16} aria-hidden="true" /></Link></div>
      </section>

      <section className="section">
        <SectionHeading eyebrow="GOOD TO KNOW" title="Frequently asked questions" />
        <FAQ items={[
          ['Are onlinetoolnest.tech tools really 100% free?', 'Yes. Every tool on onlinetoolnest.tech is free to use with no limits, hidden paywalls, or subscriptions.'],
          ['Do you upload my PDF or private files to any server?', 'No. Our browser-based tools process documents and images locally on your device for complete privacy.'],
          ['Can I extract text from images on my mobile phone?', 'Yes. onlinetoolnest.tech works seamlessly on modern mobile and desktop browsers including Chrome, Safari, and Edge.']
        ]} />
      </section>
    </>
  )
}

function FeaturedGuides() {
  // Editorial links help visitors (and crawlers) reach useful guides from the home page.
  const selected = [
    'reduce-pdf-file-size-for-email',
    'compress-jpeg-for-website',
    'check-word-count-and-speaking-time',
    'ocr-english-text-from-photo',
    'convert-csv-to-json-with-headers',
    'combine-pdf-files-in-page-order',
  ]
  const featured = selected.flatMap((slug) => blogPosts.filter((post) => post.slug === slug))
  if (featured.length === 0) return null
  return (
    <section className="section featured-guides" aria-labelledby="featured-guides-title">
      <div className="section-heading">
        <div>
          <div className="eyebrow">LEARN BY DOING</div>
          <h2 id="featured-guides-title">Practical guides for PDFs, images and text</h2>
        </div>
        <Link to="/blog" className="button button-ghost">All guides <ArrowRight size={16} aria-hidden="true" /></Link>
      </div>
      <div className="blog-grid">
        {featured.map((post) => (
          <article className="blog-card" key={post.slug}>
            <span className="blog-category">{post.category}</span>
            <h3><Link to={`/blog/${post.slug}`}>{post.title}</Link></h3>
            <p>{post.summary}</p>
          </article>
        ))}
      </div>
    </section>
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
  const href = `/category/${category.slug}`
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
  const guideList = blogPosts.filter((post) => post.category === category?.name)
  const slugs = new Set(list.map((tool) => tool.slug))
  const categoryWorkflows = workflows.filter((workflow) => workflow.steps.some((step) => slugs.has(step.tool)))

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
      {guideList.length > 0 && <section className="article-content" aria-label={`${category?.name} guides`}>
        <h2>How-to guides for {category?.name}</h2>
        <ul>{guideList.map((post) => <li key={post.slug}><Link to={`/blog/${post.slug}`}>{post.title}</Link></li>)}</ul>
      </section>}
      {categoryWorkflows.length > 0 && <section className="article-content" aria-label={`${category?.name} workflows`}>
        <h2>Practical workflows</h2>
        <ul>{categoryWorkflows.map((workflow) => <li key={workflow.slug}><Link to={`/workflows/${workflow.slug}`}>{workflow.title}</Link></li>)}</ul>
      </section>}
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
        The page you are looking for does not exist or has moved.
      </p>
      <Link to="/" className="button button-primary">
        Back to Home
      </Link>
    </div>
  )
}

function BrandLink({ onClick }: { onClick?: () => void }) {
  return (
    <Link to="/" className="brand" aria-label="onlinetoolnest.tech home" onClick={onClick}>
      <span className="brand-icon" aria-hidden="true">
        <img className="brand-mark" src="/logo-mark.png" alt="" width={36} height={36} />
      </span>
      <span>onlinetoolnest.tech</span>
    </Link>
  )
}

function Footer() {
  return (
    <footer lang="en">
      <div className="footer-inner">
        <div>
          <BrandLink />
          <p>
            Fast, private, and free online utilities for modern workflows.<br />
            Transform documents, compress images, and edit text.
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
            <Link to="/category/text-tools">Text Tools</Link>
            <Link to="/category/developer-tools">Developer Tools</Link>
            <Link to="/workflows">Workflows</Link>
          </div>
          <div>
            <strong>Company</strong>
            <Link to="/about">About Us</Link>
            <Link to="/contact">Contact Us</Link>
            <Link to="/privacy">Privacy Policy</Link>
            <Link to="/terms">Terms of Service</Link>
            <Link to="/sitemap">Sitemap</Link>
            <Link to="/blog">Blog</Link>
            <Link to="/scholarships-abroad">Scholarships abroad</Link>
            <Link to="/es/tools/comprobar-bc3" lang="es">Comprobar BC3</Link>
            <Link to="/tools/moodle-duplicate-question-checker">Moodle duplicate question checker</Link>
            <Link to="/tools/shapefile-zip-checker">Shapefile ZIP checker</Link>
            <Link to="/tools/redcap-data-dictionary-compare">REDCap dictionary compare</Link>
            <Link to="/tools/iiif-manifest-checker">IIIF manifest checker</Link>
            <Link to="/tools/marcxml-856-auditor">MARCXML 856 auditor</Link>
            <Link to="/tools/batch-csv-header-checker">Batch CSV Header Checker</Link>
            <Link to="/tools/telenor-quiz-today">Telenor quiz answers today</Link>
          </div>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© 2026 onlinetoolnest.tech. Built for real work. All rights reserved.</span>
        <span>Runs 100% locally in your browser.</span>
      </div>
    </footer>
  )
}

export default App
