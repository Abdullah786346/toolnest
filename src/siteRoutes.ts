import { categories, tools } from './data'
import { blogPosts } from './data/blog'

export const SITE_URL = 'https://www.onlinetoolnest.tech'

export const indexableRoutes = [
  ...['/', '/popular', '/about', '/contact', '/privacy', '/terms', '/disclaimer', '/sitemap']
    .map((pathname) => ({ pathname })),
  ...categories.map(({ slug }) => ({ pathname: `/category/${slug}` })),
  ...tools.map(({ slug }) => ({ pathname: `/tools/${slug}` })),
  ...(blogPosts.length ? [{ pathname: '/blog', lastmod: blogPosts[0].publishedAt }] : []),
  ...blogPosts.map(({ slug, publishedAt }) => ({ pathname: `/blog/${slug}`, lastmod: publishedAt })),
]

export const indexablePaths = new Set(indexableRoutes.map(({ pathname }) => pathname))
export const utilityPaths = ['/search', ...(blogPosts.length ? [] : ['/blog'])]
export const publicPaths = new Set([...indexablePaths, ...utilityPaths])
