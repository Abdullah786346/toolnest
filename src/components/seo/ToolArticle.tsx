import { Link } from 'react-router-dom'
import { ArrowRight, CheckCircle2, ShieldCheck, Zap } from 'lucide-react'
import type { Tool } from '../../data'
import { blogPosts } from '../../data/blog'
import { getToolFaqs } from '../../data/toolFaqs'
import { tools } from '../../data'
import { toolSeo } from '../../data/toolSeo'
import { workflows } from '../../data/workflows'

export function ToolArticle({ tool }: { tool: Tool }) {
  const faqs = getToolFaqs(tool)
  const seo = toolSeo[tool.slug]
  const guides = blogPosts.filter((post) => post.internalLinks.some(({ href }) => href === `/tools/${tool.slug}`))
  const relatedWorkflows = workflows.filter((workflow) => workflow.steps.some((step) => step.tool === tool.slug))
  const relatedSlugs = relatedWorkflows.flatMap(({ steps }) => steps.map(({ tool: slug }) => slug))
  const relatedTools = [...new Set([...relatedSlugs, ...tools.filter((t) => t.category === tool.category).map((t) => t.slug)])]
    .filter((slug) => slug !== tool.slug)
    .map((slug) => tools.find((item) => item.slug === slug))
    .filter((item): item is Tool => Boolean(item))
    .slice(0, 4)
  const steps = seo?.steps ?? [
    'Select a file from your device or enter the information in the workspace above, depending on the tool.',
    'Review the available settings and choose the result you need.',
    'Review the output before copying it or saving a new file to your device.',
  ]

  return (
    <div className="article-content" style={{ marginTop: '36px' }}>
      <h2>How to Use {tool.name}</h2>
      <p>{seo?.intro ?? tool.description}</p>

      <div className="steps-list">
        {steps.map((step, index) => (
          <div className="step-card" key={step}>
            <div className="step-number">{index + 1}</div>
            <div className="step-content">
              <h3>{['Provide your input', 'Run the tool', 'Review the result'][index]}</h3>
              <p>{step}</p>
            </div>
          </div>
        ))}
      </div>

      {seo?.note && <p><strong>What to know:</strong> {seo.note}</p>}
      {tool.slug === 'word-counter' && <>
        <h2>How to count words in a Word file online</h2>
        <p>Select a .docx document in the counter above to load ordinary main-body text, or select the relevant text in Word and paste it here. For an older .doc file, open it in Word and copy the text or save it as DOCX first. Verify strict submission limits using the receiving application's own count.</p>
        <h2>Check your essay length</h2>
        <p>Paste only the text included by your assignment rules. Check the word count against the minimum or maximum; exclude references or headings only when the rules say to. Character counts and estimated reading or speaking time update as you edit.</p>
        <h2>How to reduce your word count</h2>
        <p>Remove repeated ideas, unnecessary introductions and redundant qualifiers. Combine short sentences where it improves clarity and preserve evidence and citations. Edit the text above to compare the new count. This counter does not rewrite or shorten text automatically.</p>
      </>}
      {tool.category === 'Text Tools' && tool.slug !== 'word-counter' && <p>Need to check your final length? <Link to="/tools/word-counter">Count words in text or a Word DOCX file</Link>.</p>}

      {tool.slug === "extract-pdf-pages" && <p>Does your PDF use Roman numerals or restarted numbering? <Link to="/tools/pdf-page-label-range-mapper">Map stored page labels to physical page positions</Link> before extracting.</p>}

      {guides.length > 0 && <>
        <h2>Related guides</h2>
        <ul>
          {guides.map((guide) => <li key={guide.slug}><Link to={`/blog/${guide.slug}`}>{guide.title}</Link></li>)}
        </ul>
      </>}

      {relatedWorkflows.length > 0 && <>
        <h2>Use this tool in a workflow</h2>
        <ul>
          {relatedWorkflows.map((workflow) => (
            <li key={workflow.slug}><Link to={`/workflows/${workflow.slug}`}>{workflow.title}</Link> — {workflow.description}</li>
          ))}
        </ul>
      </>}

      <h2>Why Choose onlinetoolnest.tech {tool.name}?</h2>
      <div className="seo-features-grid">
        <div className="seo-feature-card">
          <ShieldCheck size={26} className="text-emerald" />
          <h3>100% Client-Side Privacy</h3>
          <p>
            Your documents and data are processed locally inside your web browser. No files are uploaded to cloud servers.
          </p>
        </div>

        <div className="seo-feature-card">
          <Zap size={26} className="text-emerald" />
          <h3>Instant & Unlimited Usage</h3>
          <p>
            Process as many files or inputs as you need. There are no hourly quotas, artificial waiting times, or paywalls.
          </p>
        </div>

        <div className="seo-feature-card">
          <CheckCircle2 size={26} className="text-emerald" />
          <h3>No Registration Required</h3>
          <p>
            Start working immediately without creating an account, providing an email address, or installing software extensions.
          </p>
        </div>
      </div>

      <h2>Frequently Asked Questions</h2>
      <div className="faq-list">
        {faqs.map((faq) => (
          <details key={faq.question}>
            <summary>{faq.question}</summary>
            <p>{faq.answer}</p>
          </details>
        ))}
      </div>

      {relatedTools.length > 0 && (
        <>
          <h2>Related tools</h2>
          <div className="related-tools">
            {relatedTools.map((item) => (
              <Link to={`/tools/${item.slug}`} key={item.slug}>
                <span>{item.name}</span>
                <ArrowRight size={15} />
              </Link>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
