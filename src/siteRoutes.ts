import { categories, tools } from './data'
import { blogPosts } from './data/blog'
import { workflows } from './data/workflows'

export const SITE_URL = 'https://www.onlinetoolnest.tech'

export const indexableRoutes = [
  ...['/', '/popular', '/about', '/contact', '/privacy', '/terms', '/disclaimer', '/sitemap', '/workflows', '/scholarships-abroad', '/es/tools/comprobar-bc3', '/tools/moodle-duplicate-question-checker', '/tools/telenor-quiz-today']
    .map((pathname) => ({ pathname })),
  { pathname: '/es/blog/comprobar-archivo-bc3-antes-importar', lastmod: '2026-12-27' },
  ...workflows.map(({ slug }) => ({ pathname: `/workflows/${slug}` })),
  ...categories.map(({ slug }) => ({ pathname: `/category/${slug}` })),
  ...tools.map(({ slug }) => ({ pathname: `/tools/${slug}` })),
  ...(blogPosts.length ? [{ pathname: '/blog', lastmod: blogPosts.reduce((latest, post) => {
    const date = post.updatedAt ?? post.publishedAt
    return date > latest ? date : latest
  }, blogPosts[0].publishedAt) }] : []),
  ...blogPosts.map(({ slug, publishedAt, updatedAt }) => ({ pathname: `/blog/${slug}`, lastmod: updatedAt ?? publishedAt })),
]

export const indexablePaths = new Set(indexableRoutes.map(({ pathname }) => pathname))
export const utilityPaths = ['/search', ...(blogPosts.length ? [] : ['/blog'])]
export const publicPaths = new Set([...indexablePaths, ...utilityPaths])
