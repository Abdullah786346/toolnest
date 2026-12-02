import { readdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'

const siteUrl = 'https://www.onlinetoolnest.tech'
const root = process.cwd()
const blogDirectory = path.join(root, 'content', 'blog')
const sitemapPath = path.join(root, 'public', 'sitemap.xml')

const files = (await readdir(blogDirectory)).filter((file) => file.endsWith('.json')).sort()
const posts = await Promise.all(files.map(async (file) => {
  const post = JSON.parse(await readFile(path.join(blogDirectory, file), 'utf8'))
  if (
    typeof post.slug !== 'string' ||
    !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(post.slug) ||
    file !== `${post.slug}.json` ||
    typeof post.publishedAt !== 'string' ||
    !/^\d{4}-\d{2}-\d{2}$/.test(post.publishedAt)
  ) {
    throw new Error(`Invalid blog sitemap metadata in ${file}`)
  }
  return post
}))

if (new Set(posts.map((post) => post.slug)).size !== posts.length) {
  throw new Error('Blog articles must have unique slugs')
}

const existingSitemap = await readFile(sitemapPath, 'utf8')
const existingEntries = [...existingSitemap.matchAll(/<url>[\s\S]*?<\/url>/g)]
  .map(([entry]) => entry.trim())
  .filter((entry) => {
    const location = entry.match(/<loc>(.*?)<\/loc>/)?.[1]
    if (!location) return false
    const pathname = new URL(location).pathname
    return pathname !== '/blog' && !pathname.startsWith('/blog/')
  })

const latestPostDate = posts.map((post) => post.publishedAt).sort().at(-1)
const blogEntries = [
  sitemapEntry('/blog', latestPostDate || new Date().toISOString().slice(0, 10), 'weekly', '0.8'),
  ...posts.map((post) => sitemapEntry(`/blog/${post.slug}`, post.publishedAt, 'monthly', '0.7')),
]

const locations = [...existingEntries, ...blogEntries].map((entry) => entry.match(/<loc>(.*?)<\/loc>/)?.[1])
if (new Set(locations).size !== locations.length) {
  throw new Error('Sitemap contains duplicate page URLs')
}

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[...existingEntries, ...blogEntries].map((entry) => `  ${entry}`).join('\n')}\n</urlset>\n`
if (sitemap !== existingSitemap) {
  await writeFile(sitemapPath, sitemap)
  console.log(`Updated sitemap with ${posts.length} blog article${posts.length === 1 ? '' : 's'}.`)
} else {
  console.log('Sitemap already includes all current blog pages.')
}

function sitemapEntry(route, lastmod, changefreq, priority) {
  return `<url>\n    <loc>${siteUrl}${route}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>${changefreq}</changefreq>\n    <priority>${priority}</priority>\n  </url>`
}
