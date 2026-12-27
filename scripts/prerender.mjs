import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import { createServer } from 'vite'

const root = process.cwd()
const distDirectory = path.join(root, 'dist')

const server = await createServer({
  configFile: path.join(root, 'vite.config.ts'),
  server: { middlewareMode: true },
  appType: 'custom',
})

try {
  const [{ default: App }, { getPageMetadata, getPageStructuredData }, { SITE_URL, indexableRoutes, indexablePaths, utilityPaths }, template] = await Promise.all([
    server.ssrLoadModule('/src/App.tsx'),
    server.ssrLoadModule('/src/seoMetadata.ts'),
    server.ssrLoadModule('/src/siteRoutes.ts'),
    readFile(path.join(distDirectory, 'index.html'), 'utf8'),
  ])

  if (indexablePaths.size !== indexableRoutes.length) {
    throw new Error('Sitemap must contain unique page URLs')
  }

  const routes = [...indexablePaths, ...utilityPaths, '/404']
  const routeSet = new Set(routes)
  for (const route of routes) {
    const { title, description, keywords, currentBlogPost } = getPageMetadata(route)
    const appHtml = renderToString(
      createElement(MemoryRouter, { initialEntries: [route] }, createElement(App)),
    )
    const canonicalUrl = `${SITE_URL}${route}`
    const schema = getPageStructuredData(route)

    const isIndexable = indexablePaths.has(route)
    const articleMeta = currentBlogPost
      ? `<meta property="article:published_time" content="${currentBlogPost.publishedAt}" /><meta property="article:modified_time" content="${currentBlogPost.updatedAt ?? currentBlogPost.publishedAt}" />`
      : ''

    const language = route.startsWith('/es/') ? 'es' : 'en'
    const html = template
      .replace(/<html lang="en"/, () => `<html lang="${language}"`)
      .replace('<div id="root"></div>', () => `<div id="root">${appHtml}</div>`)
      .replace(/<title>[\s\S]*?<\/title>/, () => `<title>${escapeHtml(title)}</title>`)
      .replace(/(<meta name="description" content=")[^"]*(")/, (_, start, end) => `${start}${escapeHtml(description)}${end}`)
      .replace(/(<meta name="keywords" content=")[^"]*(")/, (_, start, end) => `${start}${escapeHtml(keywords)}${end}`)
      .replace(/(<link rel="canonical" href=")[^"]*(")/, (_, start, end) => `${start}${canonicalUrl}${end}`)
      .replace(/\s*<link rel="alternate" hreflang="en" href="[^"]*"\s*\/>/, () =>
        isIndexable ? `\n    <link rel="alternate" hreflang="${language}" href="${canonicalUrl}" />` : '')
      .replace(/(<meta property="og:title" content=")[^"]*(")/, (_, start, end) => `${start}${escapeHtml(title)}${end}`)
      .replace(/(<meta property="og:description" content=")[^"]*(")/, (_, start, end) => `${start}${escapeHtml(description)}${end}`)
      .replace(/(<meta property="og:url" content=")[^"]*(")/, (_, start, end) => `${start}${canonicalUrl}${end}`)
      .replace(/(<meta property="og:type" content=")[^"]*(")/, (_, start, end) => `${start}${currentBlogPost || route.startsWith('/es/blog/') ? 'article' : 'website'}${end}`)
      .replace(/(<meta name="twitter:title" content=")[^"]*(")/, (_, start, end) => `${start}${escapeHtml(title)}${end}`)
      .replace(/(<meta name="twitter:description" content=")[^"]*(")/, (_, start, end) => `${start}${escapeHtml(description)}${end}`)
      .replace(/(<meta name="(?:robots|googlebot)" content=")[^"]*(")/g, (match, start, end) =>
        isIndexable ? match : `${start}noindex, follow${end}`)
      .replace('</head>', () => `${articleMeta}<script id="toolnest-schema" type="application/ld+json">${JSON.stringify(schema).replaceAll('<', '\\u003c')}</script></head>`)

    for (const [, href] of appHtml.matchAll(/<a\b[^>]*href="(\/[^"?#]*)/g)) {
      if (!routeSet.has(href)) {
        throw new Error(`Broken internal link on ${route}: ${href}`)
      }
    }

    if (route === '/404') {
      await writeFile(path.join(distDirectory, '404.html'), html)
    } else {
      const outputDirectory = path.join(distDirectory, ...route.split('/').filter(Boolean))
      await mkdir(outputDirectory, { recursive: true })
      await writeFile(path.join(outputDirectory, 'index.html'), html)
    }
  }

  const entries = indexableRoutes.map(({ pathname, lastmod }) =>
    `  <url><loc>${SITE_URL}${pathname}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}</url>`)
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries.join('\n')}\n</urlset>\n`
  await Promise.all([
    writeFile(path.join(root, 'public', 'sitemap.xml'), sitemap),
    writeFile(path.join(distDirectory, 'sitemap.xml'), sitemap),
  ])
  console.log(`Prerendered ${routes.length} pages and generated ${entries.length} sitemap entries.`)
} finally {
  await server.close()
}

function escapeHtml(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
}
