import { categories, tools } from './data'
import { blogPosts } from './data/blog'
import { workflows } from './data/workflows'

export const SITE_URL = 'https://www.onlinetoolnest.tech'

export const indexableRoutes = [
  ...['/', '/popular', '/about', '/contact', '/privacy', '/terms', '/disclaimer', '/sitemap', '/workflows']
    .map((pathname) => ({ pathname })),
  ...workflows.map(({ slug }) => ({ pathname: `/workflows/${slug}` })),
  ...categories.map(({ slug }) => ({ pathname: `/category/${slug}` })),
  ...tools.map(({ slug }) => ({ pathname: `/tools/${slug}` })),
  ...(blogPosts.length ? [{ pathname: '/blog', lastmod: blogPosts[0].publishedAt }] : []),
  ...blogPosts.map(({ slug, publishedAt }) => ({ pathname: `/blog/${slug}`, lastmod: publishedAt })),
]

export const indexablePaths = new Set(indexableRoutes.map(({ pathname }) => pathname))
export const utilityPaths = ['/search', ...(blogPosts.length ? [] : ['/blog'])]
export const publicPaths = new Set([...indexablePaths, ...utilityPaths])
