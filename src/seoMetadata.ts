import { categories, tools } from './data'
import { getToolFaqs } from './data/toolFaqs'
import { getBlogPost } from './data/blog'
import { workflows } from './data/workflows'
import { publicPaths, SITE_URL } from './siteRoutes'
const toolBySlug = (slug: string) => tools.find((item) => item.slug === slug)

export function getPageMetadata(route: string, searchQueryParam = '') {
  const parts = route.split('/').filter(Boolean)
  const currentTool = parts[0] === 'tools' ? toolBySlug(parts[1]) : null
  const currentBlogPost = parts[0] === 'blog' && parts.length === 2 ? getBlogPost(parts[1]) : null
  const isBlogIndex = route === '/blog'
  const isBlogArticle = parts[0] === 'blog' && parts.length === 2
  const category = parts[0] === 'category' ? categories.find((item) => item.slug === parts[1]) : null
  const workflow = parts[0] === 'workflows' ? workflows.find(({ slug }) => slug === parts[1]) : undefined
  const isImageToText = currentTool?.slug === 'image-to-text'
  const isSearchRoute = route === '/search' || Boolean(searchQueryParam)

  let title = 'onlinetoolnest.tech | Free PDF, Image, Text & Dev Tools'
  let description = 'Free browser-based tools for PDFs, images, text, and code. Process files locally with zero uploads and no signup required.'
  let keywords = 'free online tools, image to text, image compressor, pdf compressor, pdf merger, jpg to pdf, word counter, text sorter, json formatter, json validator'

  if (!publicPaths.has(route)) {
    title = 'Page Not Found | onlinetoolnest.tech'
    description = 'This onlinetoolnest.tech page could not be found.'
  } else if (isSearchRoute) {
    title = 'Search Tools | onlinetoolnest.tech'
    description = 'Browse and search free onlinetoolnest.tech tools for images, PDFs, text, and code.'
    keywords = ''
  } else if (currentTool) {
    title = currentTool.seoTitle
    description = currentTool.seoDescription
    if (['shapefile-zip-checker','redcap-data-dictionary-compare','iiif-manifest-checker','marcxml-856-auditor','batch-csv-header-checker'].includes(currentTool.slug)) keywords = ''
    if (isImageToText) keywords = 'image to text, image to text converter, extract text from image, English OCR, picture to text'
  } else if (currentBlogPost) {
    title = `${currentBlogPost.title} | onlinetoolnest.tech`
    description = currentBlogPost.metaDescription
    keywords = currentBlogPost.category === 'Scholarships' ? '' : currentBlogPost.tags.join(', ')
  } else if (isBlogIndex) {
    title = 'Guides & Tutorials | onlinetoolnest.tech Blog'
    description = 'Practical guides on PDFs, images, OCR, text, developer utilities, and scholarship applications.'
    keywords = 'onlinetoolnest.tech blog, PDF guides, image compression, developer tools, OCR tutorials'
  } else if (isBlogArticle) {
    title = 'Article Not Found | onlinetoolnest.tech Blog'
    description = 'This onlinetoolnest.tech blog article could not be found.'
  } else if (category) {
    title = `${category.name} — Free Online | onlinetoolnest.tech`
    description = `Browse free ${category.name.toLowerCase()} for fast, practical work online. Private, browser-based tools with no registration required.`
  } else if (workflow) {
    title = `${workflow.title} | onlinetoolnest.tech`
    description = workflow.description
  } else if (route === '/workflows') {
    title = 'PDF, Image, Text & Dev Workflows | onlinetoolnest.tech'
    description = 'Browse workflows for preparing PDFs, resizing photos, extracting scanned text, reviewing JSON, and publishing Markdown.'
  } else if (route === '/tools/moodle-duplicate-question-checker') {
    title = 'Moodle XML Question Bank Duplicate Checker | ToolNest'
    description = 'Find potential duplicate questions in authorised Moodle XML exports. Compare question stems and supported answer signatures locally; download a candidate report.'
    keywords = ''
  } else if (route === '/es/tools/comprobar-bc3') {
    title = 'Comprobar archivos BC3 por lotes | ToolNest'
    description = 'Comprueba archivos BC3 FIEBDC-3 antes de importar: versión, codificación, conceptos y referencias. Informe CSV local, sin modificar archivos.'
    keywords = ''
  } else if (route === '/es/blog/comprobar-archivo-bc3-antes-importar') {
    title = 'Cómo comprobar un archivo BC3 antes de importar | ToolNest'
    description = 'Aprende a revisar un presupuesto BC3, sus registros, caracteres y referencias antes de importarlo en un programa de presupuestos.'
    keywords = ''
  } else if (route === '/tools/telenor-quiz-today') {
    title = 'Telenor Quiz Answers Today – Test Your Skills | ToolNest'
    description = 'Explore dated public My Telenor quiz answer reports, copy reported terms and check earlier dates. Independent guide for the UfoneTelenor app in Pakistan.'
    keywords = ''
  } else if (route === '/scholarships-abroad') {
    title = 'Scholarships Abroad for Pakistani Students | ToolNest'
    description = 'Find official scholarship websites for Pakistani students, compare study levels and funding, and prepare your scholarship application documents.'
    keywords = ''
  } else if (route === '/popular') {
    title = 'Popular Free Online Tools | onlinetoolnest.tech'
    description = 'Explore popular free online tools for images, text, PDFs, and developer tasks.'
  } else if (route === '/about') {
    title = 'About onlinetoolnest.tech — Private Browser Utilities'
    description = 'onlinetoolnest.tech is an independent digital toolbox providing free, client-side browser utilities.'
  } else if (route === '/contact') {
    title = 'Contact onlinetoolnest.tech — Support & Feedback'
    description = 'Contact the onlinetoolnest.tech team for feedback, feature suggestions, bug reports, or partnership inquiries.'
  } else if (route === '/privacy') {
    title = 'Privacy Policy | onlinetoolnest.tech'
    description = 'onlinetoolnest.tech Privacy Policy. Learn about our client-side processing model and advertising disclosures.'
  } else if (route === '/terms') {
    title = 'Terms of Service | onlinetoolnest.tech'
    description = 'Terms of Service governing the use of onlinetoolnest.tech free online tools and utility guides.'
  } else if (route === '/disclaimer') {
    title = 'Disclaimer | onlinetoolnest.tech'
    description = 'onlinetoolnest.tech legal disclaimer for browser-based tools.'
  } else if (route === '/sitemap') {
    title = 'HTML Sitemap | onlinetoolnest.tech'
    description = 'Browse all free online tools, categories, workflows, and guides on onlinetoolnest.tech.'
  }

  return { title, description, keywords, currentTool, currentBlogPost, isBlogIndex, category, workflow }
}

const HOME_FAQS = [
  {
    question: 'Are onlinetoolnest.tech tools really 100% free?',
    answer: 'Yes. Every tool on onlinetoolnest.tech is free to use with no limits, hidden paywalls, or subscriptions.',
  },
  {
    question: 'Do you upload my PDF or private files to any server?',
    answer: 'No. Our browser-based tools process documents and images locally on your device for complete privacy.',
  },
  {
    question: 'Can I extract text from images on my mobile phone?',
    answer: 'Yes. onlinetoolnest.tech works seamlessly on modern mobile and desktop browsers including Chrome, Safari, and Edge.',
  },
]

const slugifyCategory = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')

function getBreadcrumbs(route: string, metadata: ReturnType<typeof getPageMetadata>) {
  if (route === '/' || !publicPaths.has(route)) return null
  const items: { name: string; item: string }[] = [{ name: 'Home', item: `${SITE_URL}/` }]

  if (metadata.currentTool) {
    items.push({
      name: metadata.currentTool.category,
      item: `${SITE_URL}/category/${slugifyCategory(metadata.currentTool.category)}`,
    })
    items.push({ name: metadata.currentTool.name, item: `${SITE_URL}${route}` })
  } else if (metadata.currentBlogPost) {
    items.push({ name: 'Blog', item: `${SITE_URL}/blog` })
    items.push({ name: metadata.currentBlogPost.title, item: `${SITE_URL}${route}` })
  } else if (metadata.isBlogIndex) {
    items.push({ name: 'Blog', item: `${SITE_URL}/blog` })
  } else if (metadata.category) {
    items.push({ name: metadata.category.name, item: `${SITE_URL}${route}` })
  } else if (metadata.workflow) {
    items.push({ name: 'Workflows', item: `${SITE_URL}/workflows` })
    items.push({ name: metadata.workflow.title, item: `${SITE_URL}${route}` })
  } else if (route === '/tools/telenor-quiz-today') {
    items.push({ name: 'Telenor Quiz Answers Today', item: `${SITE_URL}${route}` })
  } else if (route === '/workflows') {
    items.push({ name: 'Workflows', item: `${SITE_URL}/workflows` })
  } else if (route === '/popular') {
    items.push({ name: 'Popular Tools', item: `${SITE_URL}/popular` })
  } else if (route === '/search') {
    items.push({ name: 'All Tools', item: `${SITE_URL}/search` })
  } else {
    const label = route.slice(1).replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
    items.push({ name: label, item: `${SITE_URL}${route}` })
  }

  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((entry, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: entry.name,
      item: entry.item,
    })),
  }
}

export function getPageStructuredData(route: string, searchQueryParam = '') {
  const metadata = getPageMetadata(route, searchQueryParam)
  const { title, description, currentTool, currentBlogPost, isBlogIndex } = metadata
  const publisher = {
    '@type': 'Organization',
    '@id': `${SITE_URL}/#organization`,
    name: 'onlinetoolnest.tech',
    alternateName: ['Online Tool Nest', 'ToolNest'],
    url: `${SITE_URL}/`,
    logo: {
      '@type': 'ImageObject',
      url: `${SITE_URL}/logo-mark.png`,
      width: 128,
      height: 128,
    },
    email: 'hello@onlinetoolnest.tech',
    contactPoint: {
      '@type': 'ContactPoint',
      email: 'hello@onlinetoolnest.tech',
      contactType: 'customer support',
    },
  }

  // Only emit FAQPage schema on routes where the exact FAQs are rendered in the DOM
  const visibleFaqs = ['shapefile-zip-checker','redcap-data-dictionary-compare','iiif-manifest-checker','marcxml-856-auditor','batch-csv-header-checker'].includes(currentTool?.slug ?? '')
    ? [] // Custom page has its own visible FAQ copy.
    : currentTool
    ? getToolFaqs(currentTool)
    : currentBlogPost
    ? currentBlogPost.faqs
    : route === '/'
    ? HOME_FAQS
    : []

  const breadcrumbSchema = getBreadcrumbs(route, metadata)

  const graph: Record<string, unknown>[] = [
    publisher,
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      name: 'onlinetoolnest.tech',
      alternateName: ['Online Tool Nest', 'ToolNest'],
      url: `${SITE_URL}/`,
      description: 'Free client-side browser tools for PDF, image, text, and developer tasks.',
      publisher: { '@id': `${SITE_URL}/#organization` },
    },
    {
      '@type': currentBlogPost
        ? 'BlogPosting'
        : route.startsWith('/es/blog/')
        ? 'BlogPosting'
        : currentTool || route === '/es/tools/comprobar-bc3' || route === '/tools/moodle-duplicate-question-checker'
        ? 'WebApplication'
        : isBlogIndex
        ? 'CollectionPage'
        : 'WebPage',
      name: title,
      ...(currentBlogPost ? { headline: currentBlogPost.title } : route.startsWith('/es/blog/') ? { headline: 'Cómo comprobar un archivo BC3 antes de importar un presupuesto', datePublished: '2026-12-27', author: { '@id': `${SITE_URL}/#organization` }, publisher: { '@id': `${SITE_URL}/#organization` }, mainEntityOfPage: { '@type': 'WebPage', '@id': `${SITE_URL}${route}` } } : {}),
      url: `${SITE_URL}${route}`,
      description,
      inLanguage: route.startsWith('/es/') ? 'es' : 'en',
      isPartOf: { '@id': `${SITE_URL}/#website` },
      ...(currentBlogPost
        ? {
            image: `${SITE_URL}/og-image.jpg`,
            datePublished: currentBlogPost.publishedAt,
            dateModified: currentBlogPost.updatedAt ?? currentBlogPost.publishedAt,
            articleSection: currentBlogPost.category,
            keywords: currentBlogPost.tags.join(', '),
            wordCount: currentBlogPost.sections
              .flatMap((section) => [...section.paragraphs, ...section.bullets])
              .join(' ')
              .trim()
              .split(/\s+/)
              .filter(Boolean).length,
            author: { '@type': 'Organization', name: 'onlinetoolnest.tech Editorial Team', url: `${SITE_URL}/about` },
            publisher: { '@id': `${SITE_URL}/#organization` },
            mainEntityOfPage: { '@type': 'WebPage', '@id': `${SITE_URL}${route}` },
          }
        : {}),
      ...(currentTool
        ? {
            applicationCategory: 'UtilitiesApplication',
            applicationSubCategory: currentTool.category,
            operatingSystem: 'All',
            browserRequirements: 'Requires a modern browser with JavaScript enabled.',
            featureList: [
              '100% client-side browser processing',
              'No file uploads to external servers',
              'Free to use with no account required',
            ],
            offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
          }
        : {}),
    },
  ]

  if (breadcrumbSchema) {
    graph.push(breadcrumbSchema)
  }

  if (visibleFaqs.length > 0) {
    graph.push({
      '@type': 'FAQPage',
      mainEntity: visibleFaqs.map((entry) => ({
        '@type': 'Question',
        name: entry.question,
        acceptedAnswer: { '@type': 'Answer', text: entry.answer },
      })),
    })
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  }
}
