import { createHash } from 'node:crypto'
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

export const POSTS_PER_DAY = 2
export const MIN_ARTICLE_WORDS = 800
export const MAX_ARTICLE_WORDS = 1200
export const BLOG_CATEGORIES = [
  'AI Tools',
  'PDF Tools',
  'Pakistan Telecom',
  'Developer Tools',
  'Technology News',
  'Online Earning',
]

const blogDirectory = path.join(process.cwd(), 'content', 'blog')
const internalLinks = [
  { label: 'PDF Compressor', href: '/tools/pdf-compressor' },
  { label: 'PDF Merger', href: '/tools/pdf-merger' },
  { label: 'JPG to PDF', href: '/tools/jpg-to-pdf' },
  { label: 'Image Compressor', href: '/tools/image-compressor' },
  { label: 'Image to Text Converter', href: '/tools/image-to-text' },
  { label: 'Word Counter', href: '/tools/word-counter' },
  { label: 'Markdown Editor', href: '/tools/markdown-editor' },
  { label: 'JSON Formatter', href: '/tools/json-formatter' },
  { label: 'JSON Validator', href: '/tools/json-validator' },
  { label: 'UUID Generator', href: '/tools/uuid-generator' },
  { label: 'Developer Tools', href: '/category/developer-tools' },
  { label: 'PDF Tools', href: '/category/pdf-tools' },
  { label: 'Pakistan telecom guides', href: '/pakistan' },
]
const allowedInternalLinks = new Map(internalLinks.map((item) => [item.href, item.label]))

const blogPostSchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    title: { type: 'string', minLength: 35, maxLength: 54 },
    slug: { type: 'string', minLength: 3, maxLength: 80, pattern: '^[a-z0-9]+(?:-[a-z0-9]+)*$' },
    topic: { type: 'string', minLength: 10, maxLength: 140 },
    metaDescription: { type: 'string', minLength: 120, maxLength: 160 },
    summary: { type: 'string', minLength: 70, maxLength: 200 },
    category: { type: 'string', enum: BLOG_CATEGORIES },
    tags: { type: 'array', minItems: 3, maxItems: 8, items: { type: 'string', minLength: 2, maxLength: 35 } },
    sections: {
      type: 'array',
      minItems: 5,
      maxItems: 10,
      items: {
        type: 'object',
        additionalProperties: false,
        properties: {
          heading: { type: 'string', minLength: 5, maxLength: 100 },
          paragraphs: {
            type: 'array',
            minItems: 2,
            maxItems: 5,
            items: { type: 'string', minLength: 50, maxLength: 1200 },
          },
          bullets: {
            type: 'array',
            minItems: 0,
            maxItems: 6,
            items: { type: 'string', minLength: 15, maxLength: 300 },
          },
        },
        required: ['heading', 'paragraphs', 'bullets'],
      },
    },
    faqs: {
      type: 'array',
      minItems: 3,
      maxItems: 5,
      items: {
        type: 'object',
        additionalProperties: false,
        properties: {
          question: { type: 'string', minLength: 10, maxLength: 160 },
          answer: { type: 'string', minLength: 30, maxLength: 500 },
        },
        required: ['question', 'answer'],
      },
    },
    references: {
      type: 'array',
      minItems: 2,
      maxItems: 5,
      items: {
        type: 'object',
        additionalProperties: false,
        properties: {
          title: { type: 'string', minLength: 4, maxLength: 160 },
          url: { type: 'string', minLength: 10, maxLength: 1000 },
        },
        required: ['title', 'url'],
      },
    },
    internalLinks: {
      type: 'array',
      minItems: 1,
      maxItems: 3,
      items: {
        type: 'object',
        additionalProperties: false,
        properties: {
          label: { type: 'string', minLength: 2, maxLength: 80 },
          href: { type: 'string', enum: internalLinks.map((item) => item.href) },
        },
        required: ['label', 'href'],
      },
    },
  },
  required: [
    'title',
    'slug',
    'topic',
    'metaDescription',
    'summary',
    'category',
    'tags',
    'sections',
    'faqs',
    'references',
    'internalLinks',
  ],
}

export function getRemainingDailyPosts(posts, date) {
  const count = posts.filter((post) => post.publishedAt === date).length
  return Math.max(0, POSTS_PER_DAY - count)
}

export function countArticleWords(post) {
  const text = post.sections.flatMap((section) => [...section.paragraphs, ...section.bullets]).join(' ')
  return text.trim().split(/\s+/).filter(Boolean).length
}

export function isDuplicateContent(candidate, existingPosts) {
  const title = normalizeText(candidate.title)
  const topic = normalizeText(candidate.topic)
  const body = getBodyText(candidate)
  const bodyHash = createHash('sha256').update(normalizeText(body)).digest('hex')

  return existingPosts.some((post) => {
    if (
      post.slug === candidate.slug ||
      normalizeText(post.title) === title ||
      normalizeText(post.topic) === topic ||
      tokenSimilarity(topic, normalizeText(post.topic)) >= 0.75
    ) {
      return true
    }

    const existingBody = getBodyText(post)
    if (createHash('sha256').update(normalizeText(existingBody)).digest('hex') === bodyHash) {
      return true
    }
    return shingleSimilarity(body, existingBody) >= 0.68
  })
}

export function collectCitations(response) {
  return (response.output || [])
    .filter((item) => item.type === 'message')
    .flatMap((item) => item.content || [])
    .flatMap((item) => item.annotations || [])
    .filter((item) => item.type === 'url_citation' && typeof item.url === 'string')
    .map((item) => ({ title: item.title || item.url, url: item.url }))
    .filter((item) => isValidExternalUrl(item.url))
}

function normalizeText(text) {
  return text.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim()
}

function getBodyText(post) {
  return post.sections.flatMap((section) => [...section.paragraphs, ...section.bullets]).join(' ')
}

function shingles(text) {
  const words = normalizeText(text).split(/\s+/).filter(Boolean)
  const result = new Set()
  for (let index = 0; index <= words.length - 5; index += 1) {
    result.add(words.slice(index, index + 5).join(' '))
  }
  return result
}

function shingleSimilarity(left, right) {
  const leftShingles = shingles(left)
  const rightShingles = shingles(right)
  if (!leftShingles.size || !rightShingles.size) return 0
  let intersection = 0
  for (const shingle of leftShingles) {
    if (rightShingles.has(shingle)) intersection += 1
  }
  return intersection / (leftShingles.size + rightShingles.size - intersection)
}

function tokenSimilarity(left, right) {
  const leftWords = new Set(left.split(/\s+/).filter(Boolean))
  const rightWords = new Set(right.split(/\s+/).filter(Boolean))
  if (!leftWords.size || !rightWords.size) return 0
  let intersection = 0
  for (const word of leftWords) {
    if (rightWords.has(word)) intersection += 1
  }
  return intersection / (leftWords.size + rightWords.size - intersection)
}

function isValidExternalUrl(value) {
  try {
    const url = new URL(value)
    return url.protocol === 'https:' && url.hostname !== 'www.onlinetoolnest.tech' && url.hostname !== 'onlinetoolnest.tech'
  } catch {
    return false
  }
}

function normalizeUrl(value) {
  const url = new URL(value)
  url.hash = ''
  return url.toString().replace(/\/$/, '')
}

function validateDraft(draft, citations, existingPosts, date) {
  if (!BLOG_CATEGORIES.includes(draft.category)) {
    throw new Error(`Unsupported category: ${draft.category}`)
  }
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(draft.slug)) {
    throw new Error(`Invalid article slug: ${draft.slug}`)
  }
  if (!draft.title.trim() || !draft.topic.trim()) {
    throw new Error('Article title and topic must not be empty')
  }
  const headings = draft.sections.map((section) => section.heading.toLowerCase())
  if (!/introduction/.test(headings[0])) {
    throw new Error(`"${draft.title}" must begin with an Introduction section`)
  }
  if (!/(conclusion|key takeaways|final thoughts)/.test(headings.at(-1))) {
    throw new Error(`"${draft.title}" must end with a Conclusion or takeaways section`)
  }
  if (!draft.sections.some((section) => /(example|practical|step.by.step|walkthrough)/i.test(section.heading))) {
    throw new Error(`"${draft.title}" must include a clearly labeled practical example or walkthrough`)
  }

  const wordCount = countArticleWords(draft)
  if (wordCount < MIN_ARTICLE_WORDS || wordCount > MAX_ARTICLE_WORDS) {
    throw new Error(`"${draft.title}" has ${wordCount} body words; expected ${MIN_ARTICLE_WORDS}-${MAX_ARTICLE_WORDS}`)
  }

  for (const link of draft.internalLinks) {
    if (allowedInternalLinks.get(link.href) !== link.label) {
      throw new Error(`Unrecognized ToolNest internal link: ${link.href}`)
    }
  }

  const verifiedCitations = new Map(citations.map((citation) => [normalizeUrl(citation.url), citation]))
  const references = draft.references
    .map((reference) => verifiedCitations.get(normalizeUrl(reference.url)))
    .filter(Boolean)
  const uniqueReferences = [...new Map(references.map((reference) => [normalizeUrl(reference.url), reference])).values()]
  if (uniqueReferences.length < 2) {
    throw new Error(`"${draft.title}" must cite at least two sources returned by web search`)
  }

  const post = {
    ...draft,
    publishedAt: date,
    references: uniqueReferences,
  }
  if (isDuplicateContent(post, existingPosts)) {
    throw new Error(`Duplicate article detected: "${post.title}"`)
  }
  return post
}

async function loadExistingPosts() {
  await mkdir(blogDirectory, { recursive: true })
  const files = (await readdir(blogDirectory)).filter((file) => file.endsWith('.json')).sort()
  const posts = await Promise.all(files.map(async (file) => {
    const post = JSON.parse(await readFile(path.join(blogDirectory, file), 'utf8'))
    if (
      !post.slug ||
      !post.title ||
      !post.topic ||
      !Array.isArray(post.sections) ||
      file !== `${post.slug}.json` ||
      !/^\d{4}-\d{2}-\d{2}$/.test(post.publishedAt || '')
    ) {
      throw new Error(`Invalid existing blog article metadata in ${file}`)
    }
    return post
  }))
  if (new Set(posts.map((post) => post.slug)).size !== posts.length) {
    throw new Error('Existing blog articles contain duplicate slugs')
  }
  return posts
}

function buildPrompt(date, count, existingPosts, feedback = '') {
  const recentTopics = existingPosts
    .slice()
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
    .slice(0, 100)
    .map((post) => `- ${post.publishedAt}: ${post.title} [${post.topic}]`)
    .join('\n') || '- No articles have been published yet.'
  const internalLinkList = internalLinks.map((item) => `- ${item.label}: ${item.href}`).join('\n')

  return `Create exactly ${count} original ToolNest blog article${count === 1 ? '' : 's'} for ${date} (UTC).

Editorial rules:
- Use web search to select fresh, useful subjects and verify all current or time-sensitive claims using reliable primary sources where possible (official product documentation, regulators, company announcements, or research publishers).
- Never invent news, prices, statistics, product features, dates, or announcements. Omit a claim if you cannot verify it.
- Write natural, clear English for readers in Pakistan and the USA. Explain relevant regional differences.
- Use original wording; do not copy source phrasing. Do not write promotional filler, unsupported guarantees, or thin content.
- Each article body must be 800-1200 words, excluding its title, summary, references, and FAQs. Use "Introduction" as the first section heading and "Conclusion" or "Key takeaways" as the final heading. Include a clearly labeled practical example or step-by-step section.
- Give each article a descriptive 35-54 character SEO title (the site adds its brand suffix), a 120-160 character meta description, a short summary, a readable unique URL slug, one category from the allowed set, and 3-8 relevant tags.
- Include at least three useful FAQs. Include at least two real URLs returned by web search in references; never invent or guess source URLs. Do not use ToolNest pages as external references.
- Add 1-3 relevant internal links, and use only the exact label and path pairs below:
${internalLinkList}
- The requested articles must cover different topics and must not repeat these already-published topics:
${recentTopics}
- Return plain text content in the required structured JSON. Do not include HTML or Markdown syntax in body text.
${feedback ? `\nThe previous draft was rejected for this reason. Correct it: ${feedback}` : ''}`
}

function extractOutputText(response) {
  if (typeof response.output_text === 'string' && response.output_text.trim()) {
    return response.output_text
  }
  return (response.output || [])
    .filter((item) => item.type === 'message')
    .flatMap((item) => item.content || [])
    .filter((item) => item.type === 'output_text')
    .map((item) => item.text || '')
    .join('')
}

async function requestArticles(apiKey, model, date, count, existingPosts, feedback) {
  const response = await fetch('https://api.openai.com/v1/responses', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    signal: AbortSignal.timeout(180_000),
    body: JSON.stringify({
      model,
      tools: [{ type: 'web_search', search_context_size: 'medium' }],
      input: [
        {
          role: 'system',
          content: "You are ToolNest's careful editorial researcher and writer. Verify facts with live web search and do not fabricate.",
        },
        {
          role: 'user',
          content: buildPrompt(date, count, existingPosts, feedback),
        },
      ],
      text: {
        format: {
          type: 'json_schema',
          name: 'toolnest_blog_articles',
          strict: true,
          schema: {
            type: 'object',
            additionalProperties: false,
            properties: {
              articles: {
                type: 'array',
                minItems: count,
                maxItems: count,
                items: blogPostSchema,
              },
            },
            required: ['articles'],
          },
        },
      },
      max_output_tokens: 12000,
    }),
  })

  if (!response.ok) {
    const details = await response.json().catch(() => ({}))
    const message = details?.error?.message || response.statusText || 'Unknown API error'
    throw new Error(`OpenAI API returned HTTP ${response.status}: ${message.slice(0, 500)}`)
  }

  const result = await response.json()
  if (result.status !== 'completed') {
    throw new Error(`OpenAI response did not complete successfully (status: ${result.status || 'unknown'})`)
  }
  const text = extractOutputText(result)
  if (!text) throw new Error('OpenAI response did not contain structured article output')
  return { drafts: JSON.parse(text).articles, citations: collectCitations(result) }
}

async function generateValidatedArticles(apiKey, model, date, count, existingPosts) {
  let feedback = ''
  let lastError
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      const { drafts, citations } = await requestArticles(apiKey, model, date, count, existingPosts, feedback)
      if (!Array.isArray(drafts) || drafts.length !== count) {
        throw new Error(`Expected ${count} article drafts but received ${drafts?.length ?? 'no array'}`)
      }
      const generated = []
      for (const draft of drafts) {
        const post = validateDraft(draft, citations, [...existingPosts, ...generated], date)
        generated.push(post)
      }
      return generated
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error))
      feedback = lastError.message
      console.error(`Draft attempt ${attempt}/3 rejected: ${feedback}`)
    }
  }
  throw new Error(`Unable to generate publishable articles after 3 attempts: ${lastError?.message || 'Unknown error'}`)
}

export async function main() {
  const apiKey = process.env.OPENAI_API_KEY
  if (!apiKey) {
    throw new Error('Missing OPENAI_API_KEY. Add it as a GitHub Actions repository secret to enable scheduled publishing.')
  }
  const model = process.env.OPENAI_MODEL?.trim() || 'gpt-4.1-mini'
  const date = new Date().toISOString().slice(0, 10)
  const existingPosts = await loadExistingPosts()
  const todaysPosts = existingPosts.filter((post) => post.publishedAt === date)
  if (todaysPosts.length > POSTS_PER_DAY) {
    throw new Error(`Found ${todaysPosts.length} existing posts for ${date}; refusing to publish beyond the daily limit of ${POSTS_PER_DAY}.`)
  }
  const remaining = getRemainingDailyPosts(existingPosts, date)
  if (remaining === 0) {
    console.log(`Daily limit already reached: ${todaysPosts.length}/${POSTS_PER_DAY} articles for ${date} UTC. Nothing to do.`)
    return
  }

  console.log(`Generating ${remaining} of ${POSTS_PER_DAY} articles for ${date} UTC with ${model}.`)
  const generated = await generateValidatedArticles(apiKey, model, date, remaining, existingPosts)
  for (const post of generated) {
    const outputPath = path.join(blogDirectory, `${post.slug}.json`)
    await writeFile(outputPath, `${JSON.stringify(post, null, 2)}\n`, { flag: 'wx' })
    console.log(`Created "${post.title}" (${countArticleWords(post)} words, ${post.category}).`)
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main().catch((error) => {
    console.error(`Daily blog generation failed: ${error instanceof Error ? error.message : String(error)}`)
    process.exitCode = 1
  })
}
