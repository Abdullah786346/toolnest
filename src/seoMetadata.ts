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

  let title = 'onlinetoolnest.tech | Free Online Tools for Images, PDF, Text & Code'
  let description = 'Free online image, PDF, text, and developer tools.'
  let keywords = 'free online tools, image to text, image compressor, pdf compressor, pdf merger, jpg to pdf, word counter, text sorter, json formatter, json validator'

  if (!publicPaths.has(route)) {
    title = 'Page Not Found | onlinetoolnest.tech'
    description = 'This onlinetoolnest.tech page could not be found.'
  } else if (isSearchRoute) {
    title = searchQueryParam ? `Search Results for "${searchQueryParam}" | onlinetoolnest.tech` : 'All Tools | onlinetoolnest.tech'
    description = searchQueryParam
      ? `Find free online tools matching "${searchQueryParam}" on onlinetoolnest.tech.`
      : 'Browse all onlinetoolnest.tech tools for images, PDFs, text, and code.'
  } else if (isImageToText) {
    title = 'Image to Text Converter Online Free - Extract Text from Image | onlinetoolnest.tech'
    description = 'Convert image to text online for free with onlinetoolnest.tech. Extract English text from JPG, PNG, and WebP images in your browser. 100% free OCR tool with no signup required.'
    keywords = 'image to text, image to text converter, image to text converter online free, extract text from image, ocr online, picture to text, photo to text'
  } else if (currentTool) {
    title = currentTool.seoTitle
    description = currentTool.seoDescription
  } else if (currentBlogPost) {
    title = `${currentBlogPost.title} | onlinetoolnest.tech Blog`
    description = currentBlogPost.metaDescription
    keywords = currentBlogPost.tags.join(', ')
  } else if (isBlogIndex) {
    title = 'onlinetoolnest.tech Blog | Practical AI, PDF & Technology Guides'
    description = 'Research-backed, practical guides on AI tools, PDFs, developer tools, technology, and online work.'
    keywords = 'onlinetoolnest.tech blog, AI tools, PDF tools, developer tools, technology guides'
  } else if (isBlogArticle) {
    title = 'Article Not Found | onlinetoolnest.tech Blog'
    description = 'This onlinetoolnest.tech blog article could not be found.'
  } else if (category) {
    title = `${category.name} | Free Online Tools | onlinetoolnest.tech`
    description = `Browse free ${category.name.toLowerCase()} for fast, practical work online. Private, browser-based tools with no registration required.`
  } else if (workflow) {
    title = `${workflow.title} | onlinetoolnest.tech`
    description = workflow.description
  } else if (route === '/workflows') {
    title = 'PDF, Image, Text and Developer Workflows | onlinetoolnest.tech'
    description = 'Browse workflows for preparing PDFs, resizing photos, extracting scanned text, reviewing JSON, and publishing Markdown.'
  } else if (route === '/popular') {
    title = 'Popular Free Online Tools | onlinetoolnest.tech'
    description = 'Explore popular free online tools for images, text, PDFs, and developer tasks.'
  } else if (route === '/about') {
    title = 'About onlinetoolnest.tech - Fast, Private Online Utilities'
    description = 'onlinetoolnest.tech is an independent digital toolbox providing high-performance browser utilities.'
  } else if (route === '/contact') {
    title = 'Contact onlinetoolnest.tech - Support & Feedback'
    description = 'Contact onlinetoolnest.tech team for feedback, feature suggestions, bug reports, or partnership inquiries.'
  } else if (route === '/privacy') {
    title = 'Privacy Policy | onlinetoolnest.tech'
    description = 'onlinetoolnest.tech Privacy Policy. Learn about our browser local storage privacy model and Google AdSense cookie guidelines.'
  } else if (route === '/terms') {
    title = 'Terms of Service | onlinetoolnest.tech'
    description = 'Terms of Service governing the use of onlinetoolnest.tech free online tools and utility guides.'
  } else if (route === '/disclaimer') {
    title = 'Disclaimer | onlinetoolnest.tech'
    description = 'onlinetoolnest.tech legal disclaimer for browser-based tools.'
  } else if (route === '/sitemap') {
    title = 'HTML Sitemap | onlinetoolnest.tech'
    description = 'Browse all free online tools, categories, and blog articles on onlinetoolnest.tech.'
  }

  return { title, description, keywords, currentTool, currentBlogPost, isBlogIndex }
}

export function getPageStructuredData(route: string, searchQueryParam = '') {
  const { title, description, currentTool, currentBlogPost, isBlogIndex } =
    getPageMetadata(route, searchQueryParam)
  const faqEntries = currentTool
    ? getToolFaqs(currentTool)
    : currentBlogPost
    ? currentBlogPost.faqs
    : [
        { question: 'Are the tools on onlinetoolnest.tech free?', answer: 'Yes. onlinetoolnest.tech offers 100% free online tools without subscription fees.' },
        { question: 'Does onlinetoolnest.tech require an account or registration?', answer: 'No. Every tool is available immediately without signing in.' },
      ]

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        name: 'onlinetoolnest.tech',
        alternateName: ['KaamKit', 'ToolNest'],
        url: `${SITE_URL}/`,
        description: 'Free online tools for image, PDF, text, and developer tasks',
        potentialAction: {
          '@type': 'SearchAction',
          target: `${SITE_URL}/?q={search_term_string}`,
          'query-input': 'required name=search_term_string',
        },
        publisher: {
          '@type': 'Organization',
          name: 'onlinetoolnest.tech',
          url: `${SITE_URL}/`,
        },
      },
      {
        '@type': currentBlogPost
          ? 'BlogPosting'
          : currentTool
          ? 'WebApplication'
          : isBlogIndex
          ? 'CollectionPage'
          : 'WebPage',
        name: title,
        headline: currentBlogPost?.title,
        url: `${SITE_URL}${route}`,
        description,
        inLanguage: 'en',
        isPartOf: { '@type': 'WebSite', name: 'onlinetoolnest.tech', url: `${SITE_URL}/` },
        ...(currentBlogPost
          ? {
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
              author: { '@type': 'Organization', name: 'onlinetoolnest.tech Editorial Team' },
              publisher: { '@type': 'Organization', name: 'onlinetoolnest.tech', url: `${SITE_URL}/` },
              mainEntityOfPage: { '@type': 'WebPage', '@id': `${SITE_URL}${route}` },
            }
          : {}),
        ...(currentTool
          ? {
              applicationCategory: currentTool.category,
              operatingSystem: 'All',
              offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
            }
          : {}),
      },
      {
        '@type': 'FAQPage',
        mainEntity: faqEntries.map((entry) => ({
          '@type': 'Question',
          name: entry.question,
          acceptedAnswer: { '@type': 'Answer', text: entry.answer },
        })),
      },
    ],
  }
}
