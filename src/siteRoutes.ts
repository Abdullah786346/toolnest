import { categories, tools } from './data'
import { blogPosts } from './data/blog'
import { GUIDE_TYPES, PROVIDERS } from './data/pakistanGuidesData'

export const SITE_URL = 'https://www.onlinetoolnest.tech'

export const indexableRoutes = [
  ...['/', '/popular', '/about', '/contact', '/privacy', '/terms', '/disclaimer', '/sitemap', '/pakistan']
    .map((pathname) => ({ pathname })),
  ...categories.filter(({ slug }) => slug !== 'pakistan').map(({ slug }) => ({ pathname: `/category/${slug}` })),
  ...tools.map(({ slug }) => ({ pathname: `/tools/${slug}` })),
  ...PROVIDERS.flatMap(({ slug }) => [
    { pathname: `/pakistan/${slug}` },
    ...GUIDE_TYPES.map((guide) => ({ pathname: `/pakistan/${slug}/${guide.slug}` })),
  ]),
  { pathname: '/pakistan/telenor/quiz-today' },
  ...(blogPosts.length ? [{ pathname: '/blog', lastmod: blogPosts[0].publishedAt }] : []),
  ...blogPosts.map(({ slug, publishedAt }) => ({ pathname: `/blog/${slug}`, lastmod: publishedAt })),
]

export const indexablePaths = new Set(indexableRoutes.map(({ pathname }) => pathname))
export const utilityPaths = ['/search', ...(blogPosts.length ? [] : ['/blog'])]
export const publicPaths = new Set([...indexablePaths, ...utilityPaths])
