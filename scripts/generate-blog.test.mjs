import assert from 'node:assert/strict'
import test from 'node:test'
import {
  countArticleWords,
  getRemainingDailyPosts,
  isDuplicateContent,
  POSTS_PER_DAY,
} from './generate-blog.mjs'

const samplePost = {
  slug: 'careful-pdf-workflow',
  title: 'A practical guide to a careful PDF workflow',
  topic: 'Organizing PDF files with repeatable steps',
  publishedAt: '2026-12-02',
  sections: [
    {
      heading: 'A reliable workflow',
      paragraphs: ['Use these clear steps to prepare a document for sharing.'],
      bullets: [],
    },
  ],
}

test('daily quota counts posts for the target UTC date only', () => {
  assert.equal(getRemainingDailyPosts([], '2026-12-02'), POSTS_PER_DAY)
  assert.equal(
    getRemainingDailyPosts(
      [samplePost, { ...samplePost, slug: 'another-pdf-guide' }],
      '2026-12-02',
    ),
    0,
  )
  assert.equal(
    getRemainingDailyPosts([{ ...samplePost, publishedAt: '2026-12-01' }], '2026-12-02'),
    POSTS_PER_DAY,
  )
})

test('article word count includes body paragraphs and practical bullets', () => {
  const post = {
    sections: [
      { paragraphs: ['one two three'], bullets: ['four five'] },
      { paragraphs: ['six'], bullets: [] },
    ],
  }
  assert.equal(countArticleWords(post), 6)
})

test('duplicate detection catches reused slug, topic, title, and near-identical bodies', () => {
  assert.equal(isDuplicateContent(samplePost, [samplePost]), true)
  assert.equal(isDuplicateContent({ ...samplePost, slug: 'new-slug' }, [samplePost]), true)
  const differentTitle = { ...samplePost, slug: 'new-slug', title: 'A different heading', topic: 'A separate angle' }
  assert.equal(isDuplicateContent(differentTitle, [samplePost]), true)
})

test('different articles do not hit the duplicate guard', () => {
  const otherPost = {
    ...samplePost,
    slug: 'json-validation-guide',
    title: 'How to inspect JSON data before using it',
    topic: 'Validating structured developer data',
    sections: [
      {
        heading: 'Start with the input',
        paragraphs: ['Check whether the input is valid JSON and look for missing keys before using it.'],
        bullets: ['Use a schema to document expected fields.'],
      },
    ],
  }
  assert.equal(isDuplicateContent(otherPost, [samplePost]), false)
})
