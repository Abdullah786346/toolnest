import { ArrowLeft, ArrowRight, BookOpen, ExternalLink } from 'lucide-react'
import { Link } from 'react-router-dom'
import { blogPosts, getBlogPostWordCount, type BlogPost } from '../../data/blog'

function formatPublicationDate(value: string) {
  return new Date(`${value}T00:00:00Z`).toLocaleDateString('en-US', {
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
    year: 'numeric',
  })
}

function ReadingTime({ post }: { post: BlogPost }) {
  const minutes = Math.max(1, Math.ceil(getBlogPostWordCount(post) / 220))
  return <span>{minutes} min read</span>
}

export function BlogIndexPage() {
  return (
    <div className="page-wrap blog-page">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <span>/ Blog</span>
      </nav>

      <div className="page-intro">
        <div className="eyebrow">ONLINETOOLNEST.TECH BLOG</div>
        <h1>Practical guides for your digital work</h1>
        <p>
          Helpful, researched articles on AI, PDFs, developer tools, technology,
          online work, and scholarship applications.
        </p>
      </div>

      {blogPosts.length > 0 ? (
        <div className="blog-grid">
          <article className="blog-card" lang="es"><span className="blog-category">Construcción</span><h2><Link to="/es/blog/comprobar-archivo-bc3-antes-importar">Cómo comprobar un archivo BC3 antes de importar</Link></h2><p>Revisa registros, codificación y referencias antes de importar presupuestos FIEBDC-3.</p><Link to="/es/tools/comprobar-bc3">Comprobar BC3</Link></article>
          {blogPosts.map((post) => (
            <article className="blog-card" key={post.slug}>
              <div className="blog-card-meta">
                <span className="blog-category">{post.category}</span>
                <time dateTime={post.publishedAt}>{formatPublicationDate(post.publishedAt)}</time>
              </div>
              <h2><Link to={`/blog/${post.slug}`}>{post.title}</Link></h2>
              <p>{post.summary}</p>
              <div className="blog-card-footer">
                <ReadingTime post={post} />
                <Link to={`/blog/${post.slug}`} aria-label={`Read ${post.title}`}>
                  Read article <ArrowRight size={16} />
                </Link>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="blog-empty-state">
          <BookOpen size={34} aria-hidden="true" />
          <h2>New articles are on the way</h2>
          <p>Our first researched guides will appear here as soon as they are published.</p>
          <Link to="/" className="button button-primary">Explore onlinetoolnest.tech tools</Link>
        </div>
      )}
    </div>
  )
}

export function BlogArticlePage({ slug }: { slug: string }) {
  const post = blogPosts.find((item) => item.slug === slug)
  if (!post) {
    return (
      <div className="page-wrap blog-page blog-not-found">
        <h1>Article not found</h1>
        <p>This article may have moved or is not available.</p>
        <Link to="/blog" className="button button-primary">
          <ArrowLeft size={16} /> Browse the blog
        </Link>
      </div>
    )
  }

  return (
    <article className="page-wrap blog-article">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <span>/ <Link to="/blog">Blog</Link></span>
        <span>/ {post.category}</span>
      </nav>

      <header className="blog-article-header">
        <span className="blog-category">{post.category}</span>
        <h1>{post.title}</h1>
        <div className="blog-tag-list" aria-label="Article tags">
          {post.tags.map((tag) => <span key={tag}>{tag}</span>)}
        </div>
        <p className="blog-article-summary">{post.summary}</p>
        <div className="blog-article-meta">
          <time dateTime={post.publishedAt}>{formatPublicationDate(post.publishedAt)}</time>
          {post.updatedAt && post.updatedAt > post.publishedAt && <>
            <span aria-hidden="true">·</span>
            <span>Updated <time dateTime={post.updatedAt}>{formatPublicationDate(post.updatedAt)}</time></span>
          </>}
          <span aria-hidden="true">·</span>
          <ReadingTime post={post} />
        </div>
      </header>

      <div className="blog-article-layout">
        <div className="article-content blog-article-content">
          {post.sections.map((section) => (
            <section key={section.heading}>
              <h2>{section.heading}</h2>
              {section.paragraphs.map((paragraph, index) => (
                <p key={`${section.heading}-${index}`}>{paragraph}</p>
              ))}
              {section.bullets.length > 0 && (
                <ul>
                  {section.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}
                </ul>
              )}
            </section>
          ))}

          <section className="blog-faqs">
            <h2>Frequently asked questions</h2>
            {post.faqs.map((faq) => (
              <details key={faq.question}>
                <summary>{faq.question}</summary>
                <p>{faq.answer}</p>
              </details>
            ))}
          </section>

          {post.references.length > 0 && (
            <section className="blog-references">
              <h2>Sources and further reading</h2>
              <ul>
                {post.references.map((reference) => (
                  <li key={reference.url}>
                    <a href={reference.url} target="_blank" rel="noopener noreferrer">
                      {reference.title} <ExternalLink size={14} aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {post.internalLinks.length > 0 && (
            <section className="blog-related-links">
              <h2>Explore onlinetoolnest.tech</h2>
              <ul>
                {post.internalLinks.map((item) => (
                  <li key={item.href}><Link to={item.href}>{item.label}</Link></li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>

      <div className="blog-back-link">
        <Link to="/blog"><ArrowLeft size={16} /> All articles</Link>
      </div>
    </article>
  )
}
