import { categories, tools } from './data'
import { getToolFaqs } from './data/toolFaqs'
import { getGuideDetail } from './data/pakistanGuidesData'
import { getBlogPost } from './data/blog'

const SITE_URL = 'https://www.onlinetoolnest.tech'
const toolBySlug = (slug: string) => tools.find((item) => item.slug === slug)

export function getPageMetadata(route: string, searchQueryParam = '') {
  const parts = route.split('/').filter(Boolean)
  const currentTool = parts[0] === 'tools' ? toolBySlug(parts[1]) : null
  const currentBlogPost = parts[0] === 'blog' && parts.length === 2 ? getBlogPost(parts[1]) : null
  const isBlogIndex = route === '/blog'
  const isBlogArticle = parts[0] === 'blog' && parts.length === 2
  const category = parts[0] === 'category' ? categories.find((item) => item.slug === parts[1]) : null
  const isPakistanSpecificGuide = (parts[0] === 'pakistan' && parts[1] && parts[1] !== 'telenor') ||
    (parts[1] === 'telenor' && parts[2] !== 'quiz-today' && parts.length === 3)
  const isTelenorQuiz = route === '/pakistan/telenor/quiz-today'
  const isImageToText = currentTool?.slug === 'image-to-text'
  const isSearchRoute = route === '/search' || Boolean(searchQueryParam)

  let title = 'ToolNest | Free Online Tools & Pakistan Utility Guides'
  let description = 'Free online image, PDF, text, and developer tools, plus Pakistan utility guides for telecom services.'
  let keywords = 'free online tools, image to text, image compressor, pdf compressor, pdf merger, jpg to pdf, word counter, text sorter, json formatter, json validator'

  if (isSearchRoute) {
    title = `Search Results for "${searchQueryParam}" | ToolNest`
    description = `Find free online tools and Pakistan utility guides matching "${searchQueryParam}" on ToolNest.`
  } else if (isImageToText) {
    title = 'Image to Text Converter Online Free - Extract Text from Image | ToolNest'
    description = 'Convert image to text online for free with ToolNest. Extract text from JPG, PNG, WebP, and photos instantly in your browser. 100% free OCR tool with no signup required.'
    keywords = 'image to text, image to text converter, image to text converter online free, extract text from image, ocr online, picture to text, photo to text'
  } else if (currentTool) {
    title = currentTool.seoTitle
    description = currentTool.seoDescription
  } else if (currentBlogPost) {
    title = `${currentBlogPost.title} | ToolNest Blog`
    description = currentBlogPost.metaDescription
    keywords = currentBlogPost.tags.join(', ')
  } else if (isBlogIndex) {
    title = 'ToolNest Blog | Practical AI, PDF & Technology Guides'
    description = 'Research-backed, practical guides on AI tools, PDFs, Pakistan telecom, developer tools, technology, and online work.'
    keywords = 'ToolNest blog, AI tools, PDF tools, Pakistan telecom, developer tools, technology guides'
  } else if (isBlogArticle) {
    title = 'Article Not Found | ToolNest Blog'
    description = 'This ToolNest blog article could not be found.'
  } else if (category) {
    title = `${category.name} | Free Online Tools | ToolNest`
    description = `Browse free ${category.name.toLowerCase()} for fast, practical work online. Private, browser-based tools with no registration required.`
  } else if (isTelenorQuiz) {
    title = 'My Telenor App Question Today: Quiz Answers | ToolNest'
    description = 'Looking for the My Telenor app question today? See reported quiz answers, access steps, and reward guidance.'
  } else if (isPakistanSpecificGuide) {
    const guideObj = getGuideDetail(parts[1], parts[2] || 'balance-check')
    title = guideObj.seoTitle
    description = guideObj.seoDescription
  } else if (parts[0] === 'pakistan') {
    const providerName = parts[1] ? parts[1].toUpperCase() : 'Pakistan'
    title = `${providerName} Telecom Utility Guides | ToolNest`
    description = `Useful telecom guides for ${providerName} balance checks, internet MBs, SIM ownership, and USSD codes.`
  } else if (route === '/popular') {
    title = 'Popular Free Online Tools | ToolNest'
    description = 'Explore popular free online tools for images, text, PDFs, and developer tasks.'
  } else if (route === '/about') {
    title = 'About ToolNest - Fast, Private Online Utilities'
    description = 'ToolNest is an independent digital toolbox providing high-performance browser utilities and verified Pakistan telecom guides.'
  } else if (route === '/contact') {
    title = 'Contact ToolNest - Support & Feedback'
    description = 'Contact ToolNest team for feedback, feature suggestions, bug reports, or partnership inquiries.'
  } else if (route === '/privacy') {
    title = 'Privacy Policy | ToolNest'
    description = 'ToolNest Privacy Policy. Learn about our browser local storage privacy model and Google AdSense cookie guidelines.'
  } else if (route === '/terms') {
    title = 'Terms of Service | ToolNest'
    description = 'Terms of Service governing the use of ToolNest free online tools and utility guides.'
  } else if (route === '/disclaimer') {
    title = 'Legal & Telecom Disclaimer | ToolNest'
    description = 'ToolNest legal disclaimer regarding telecom guides and browser-based utility tools.'
  } else if (route === '/sitemap') {
    title = 'HTML Sitemap | ToolNest'
    description = 'Browse all free online tools, categories, and Pakistan utility guides on ToolNest.'
  }

  return { title, description, keywords, currentTool, currentBlogPost, isBlogIndex, isTelenorQuiz }
}

export function getPageStructuredData(route: string, searchQueryParam = '') {
  const { title, description, currentTool, currentBlogPost, isBlogIndex, isTelenorQuiz } =
    getPageMetadata(route, searchQueryParam)
  const faqEntries = isTelenorQuiz
    ? [
        { question: 'How do I find the My Telenor daily quiz?', answer: 'Open the official My Telenor app, sign in with your Telenor number, then look for Play and Win or Test Your Skills.' },
        { question: 'Are these answers guaranteed by Telenor?', answer: 'No. This independent guide reports answers for convenience. Confirm each question in the official app.' },
      ]
    : currentTool
    ? getToolFaqs(currentTool)
    : currentBlogPost
    ? currentBlogPost.faqs
    : [
        { question: 'Are the tools on ToolNest free?', answer: 'Yes. ToolNest offers 100% free online tools without subscription fees.' },
        { question: 'Does ToolNest require an account or registration?', answer: 'No. Every tool is available immediately without signing in.' },
      ]

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        name: 'ToolNest',
        alternateName: 'Online ToolNest',
        url: `${SITE_URL}/`,
        description: 'Free online tools for image, PDF, text, and developer tasks',
        potentialAction: {
          '@type': 'SearchAction',
          target: `${SITE_URL}/?q={search_term_string}`,
          'query-input': 'required name=search_term_string',
        },
        publisher: {
          '@type': 'Organization',
          name: 'ToolNest',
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
        isPartOf: { '@type': 'WebSite', name: 'ToolNest', url: `${SITE_URL}/` },
        ...(currentBlogPost
          ? {
              datePublished: currentBlogPost.publishedAt,
              dateModified: currentBlogPost.publishedAt,
              articleSection: currentBlogPost.category,
              keywords: currentBlogPost.tags.join(', '),
              wordCount: currentBlogPost.sections
                .flatMap((section) => [...section.paragraphs, ...section.bullets])
                .join(' ')
                .trim()
                .split(/\s+/)
                .filter(Boolean).length,
              author: { '@type': 'Organization', name: 'ToolNest Editorial Team' },
              publisher: { '@type': 'Organization', name: 'ToolNest', url: `${SITE_URL}/` },
              mainEntityOfPage: { '@type': 'WebPage', '@id': `${SITE_URL}${route}` },
            }
          : {}),
        ...(currentTool
          ? {
              applicationCategory: currentTool.category,
              operatingSystem: 'All',
              offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
              aggregateRating: {
                '@type': 'AggregateRating',
                ratingValue: '4.8',
                ratingCount: '1250',
              },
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
