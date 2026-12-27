export const BLOG_CATEGORIES = [
  'PDF Tools',
  'Image Tools',
  'Text Tools',
  'Developer Tools',
  'AI Tools',
  'Technology News',
  'Online Earning',
  'Scholarships',
] as const

export type BlogCategory = (typeof BLOG_CATEGORIES)[number]

export type BlogPost = {
  title: string
  slug: string
  topic: string
  metaDescription: string
  summary: string
  category: BlogCategory
  tags: string[]
  publishedAt: string
  updatedAt?: string
  sections: {
    heading: string
    paragraphs: string[]
    bullets: string[]
  }[]
  faqs: {
    question: string
    answer: string
  }[]
  references: {
    title: string
    url: string
  }[]
  internalLinks: {
    label: string
    href: string
  }[]
}

const postModules = import.meta.glob<BlogPost>('../../content/blog/*.json', {
  eager: true,
  import: 'default',
})

export const blogPosts = Object.entries(postModules).map(([filename, post]) => {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(post.slug) ||
      !filename.endsWith(`/${post.slug}.json`) ||
      !/^\d{4}-\d{2}-\d{2}$/.test(post.publishedAt) ||
      (post.updatedAt !== undefined && (!/^\d{4}-\d{2}-\d{2}$/.test(post.updatedAt) || post.updatedAt < post.publishedAt))) {
    throw new Error(`Invalid blog metadata in ${filename}`)
  }
  return post
}).sort((a, b) =>
  b.publishedAt.localeCompare(a.publishedAt) || a.title.localeCompare(b.title),
)

export function getBlogPost(slug: string) {
  return blogPosts.find((post) => post.slug === slug)
}

export function getBlogPostWordCount(post: BlogPost) {
  return post.sections
    .flatMap((section) => [...section.paragraphs, ...section.bullets])
    .join(' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .length
}
