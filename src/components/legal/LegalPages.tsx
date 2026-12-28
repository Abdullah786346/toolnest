import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Mail, Shield, CheckCircle, Send, Globe, ShieldCheck, HelpCircle, FileText } from 'lucide-react'
import { tools, categories } from '../../data'
import { blogPosts } from '../../data/blog'
import { workflows } from '../../data/workflows'
import { useToast } from '../common/Toast'

const contactEmail = 'hello@onlinetoolnest.tech'

export function ContactPage() {
  const [draftUrl, setDraftUrl] = useState('')
  const { showToast } = useToast()

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    const name = String(fields.get('name') ?? '').trim()
    const email = String(fields.get('email') ?? '').trim()
    const message = String(fields.get('message') ?? '').trim()

    if (!email || !message) {
      showToast('Please fill out all required fields.', '', 'error')
      return
    }

    const url = new URL('https://mail.google.com/mail/')
    url.search = new URLSearchParams({
      view: 'cm',
      fs: '1',
      to: contactEmail,
      su: String(fields.get('subject') ?? 'General Feedback'),
      body: [message, '', ...(name ? [`Name: ${name}`] : []), `Reply email: ${email}`].join('\n'),
    }).toString()

    setDraftUrl(url.href)
    window.open(url.href, '_blank', 'noopener,noreferrer')
  }

  return (
    <div className="page-wrap legal-page">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <span>/ Contact Us</span>
      </nav>

      <div className="page-intro">
        <div className="eyebrow">GET IN TOUCH</div>
        <h1>Contact onlinetoolnest.tech</h1>
        <p>
          Have questions, bug reports, feature requests, or business inquiries? We would love to hear from you.
        </p>
      </div>

      <div className="contact-grid">
        <div className="contact-info-card">
          <Mail size={32} className="text-emerald" style={{ marginBottom: '16px' }} />
          <h2>Email Us Directly</h2>
          <p>For support, corrections, or media inquiries, send us an email:</p>
          <a href={`mailto:${contactEmail}`} className="contact-email-link">
            {contactEmail}
          </a>

          <hr style={{ margin: '24px 0', borderColor: 'var(--border)' }} />

          <ShieldCheck size={28} className="text-emerald" style={{ marginBottom: '12px' }} />
          <h3>Response Time</h3>
          <p>We typically review and respond to user messages within 24–48 business hours.</p>
        </div>

        <div className="contact-form-wrap">
          <form onSubmit={handleSubmit} onChange={() => setDraftUrl('')} className="contact-form">
            <div>
              <h2>Write us a message</h2>
              <p className="contact-form-note">Gmail opens in a new tab with your draft. Review it and click Send there.</p>
            </div>

            <div className="form-group">
              <label htmlFor="contact-name">Your Name</label>
              <input id="contact-name" name="name" autoComplete="name" placeholder="John Doe" />
            </div>

            <div className="form-group">
              <label htmlFor="contact-email">Email Address *</label>
              <input id="contact-email" name="email" type="email" autoComplete="email" required placeholder="john@example.com" />
            </div>

            <div className="form-group">
              <label htmlFor="contact-subject">Subject</label>
              <select id="contact-subject" name="subject">
                <option value="General Feedback">General Feedback</option>
                <option value="Bug Report">Bug Report</option>
                <option value="Feature Suggestion">Feature Suggestion</option>
                <option value="AdSense / Partnership Inquiry">AdSense / Partnership Inquiry</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="contact-message">Message *</label>
              <textarea id="contact-message" name="message" required rows={5} placeholder="How can we help you today?" />
            </div>

            <button type="submit" className="button button-primary" style={{ width: '100%' }}>
              <Send size={16} aria-hidden="true" /> Open Gmail
            </button>
            {draftUrl && (
              <p className="contact-form-note" role="status">
                Didn’t open? <button type="button" className="button button-ghost" onClick={() => window.open(draftUrl, '_blank', 'noopener,noreferrer')}>Open the draft in Gmail</button>.
              </p>
            )}
          </form>
        </div>
      </div>
    </div>
  )
}

export function PrivacyPolicyPage() {
  return (
    <div className="page-wrap legal-page">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <span>/ Privacy Policy</span>
      </nav>

      <div className="page-intro">
        <div className="eyebrow">LAST UPDATED: DECEMBER 27, 2026</div>
        <h1>Privacy Policy</h1>
        <p>
          At onlinetoolnest.tech (accessible from https://www.onlinetoolnest.tech), one of our main priorities is the privacy of our visitors.
        </p>
      </div>

      <div className="article-content">
        <h2>1. Your files and tool input</h2>
        <p>
          ToolNest provides PDF, image, text and developer utilities. File conversions, document edits, OCR and text formatting run in your browser using JavaScript and WebAssembly. The tools do not send the contents of your selected files or pasted tool input to ToolNest servers. Your browser may download tool code, fonts, recognition data and other resources needed to run the tools. Website visits are different from tool input, and may involve the services described below.
        </p>

        <h2>2. Website logs, analytics and browser storage</h2>
        <p>
          Our hosting provider may process information such as IP addresses, browser information, requested URLs, timestamps and referring pages to deliver and protect the website. ToolNest also includes Google Analytics and Google Tag Manager to help understand website usage. These technologies may process device information, approximate location, page views, cookies and other identifiers. We do not ask you to enter personal details to use the file tools.
        </p>
        <p>
          ToolNest keeps search text in temporary browser state; it is not included in search URLs or page titles. Old search links are cleaned before the page initializes tags, although the initial requested URL may be present in hosting logs. Our direct Analytics integration is designed to start only after an explicit analytics consent signal and sends page views for known site routes, without search or contact text. The existing Tag Manager container is a separate integration. ToolNest uses browser local storage for preferences such as your theme, bookmarks and tool feedback. You can clear this information using your browser's site data settings. Clearing it may reset those preferences.
        </p>

        <h2>3. Google AdSense and advertising cookies</h2>
        <p>
          ToolNest includes Google AdSense code to support our free utilities through advertising. Google and other advertising vendors may place or read cookies, use web beacons, and process IP addresses or similar identifiers to deliver, measure and protect ads. Advertising cookies may be used to personalize ads based on activity on this and other websites, depending on your choices and applicable settings. AdSense ads may appear once the site is approved for advertising.
        </p>
        <p>
          Learn more about <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer">how Google uses information from sites that use its services</a> and review the <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">Google Privacy Policy</a>.
        </p>
        <ul>
          <li>Manage Google ad personalization at <a href="https://myadcenter.google.com/" target="_blank" rel="noopener noreferrer">My Ad Center</a>.</li>
          <li>Manage third-party interest-based advertising choices at <a href="https://optout.aboutads.info/" target="_blank" rel="noopener noreferrer">AdChoices</a>.</li>
          <li>Use browser settings to control or clear cookies and local storage. Where a consent prompt is provided, use its choices to manage your preferences.</li>
        </ul>

        <h2>4. Contacting us</h2>
        <p>
          Our contact form prepares an email draft in Gmail; you choose whether to send it. If you email us, we receive the address and information you include so we can respond to your request. Please do not send passwords or sensitive documents in a support message.
        </p>

        <h2>5. External services and links</h2>
        <p>
          Links to other websites and third-party services are governed by their own privacy practices. We encourage you to review their policies before sharing information. Please contact us if you have questions about ToolNest's handling of your information or wish to make a privacy request.
        </p>

        <h2>6. Children&apos;s Information</h2>
        <p>
          Another part of our priority is adding protection for children while using the internet. We encourage parents and guardians to observe, participate in, and/or monitor and guide their online activity. onlinetoolnest.tech does not knowingly collect any Personal Identifiable Information from children under the age of 13.
        </p>

        <h2>7. Contact Us</h2>
        <p>
          If you have additional questions or require more information about our Privacy Policy, do not hesitate to contact us at <a href="mailto:hello@onlinetoolnest.tech">hello@onlinetoolnest.tech</a>.
        </p>
      </div>
    </div>
  )
}

export function AboutPage() {
  return (
    <div className="page-wrap legal-page">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <span>/ About onlinetoolnest.tech</span>
      </nav>

      <div className="page-intro">
        <div className="eyebrow">ABOUT ONLINETOOLNEST.TECH</div>
        <h1>Fast, Private &amp; Essential Online Utilities</h1>
        <p>
          onlinetoolnest.tech is an independent digital toolbox providing high-performance browser utilities with privacy at its core.
        </p>
      </div>

      <div className="article-content">
        <h2>Our Mission</h2>
        <p>
          In a world crowded with online converters that require paid subscriptions, impose daily quotas, or mandate email sign-ups, onlinetoolnest.tech was built to offer a clean, fast, and free alternative. Every tool on our platform is designed to fulfill everyday tasks—merging and compressing PDFs, extracting text from images with OCR, optimizing photos, and formatting JSON or CSV data—without requiring an account or uploading the contents of your files.
        </p>

        <h2>Client-Side Browser Privacy Architecture</h2>
        <p>
          We believe your private documents and data should stay private. That is why onlinetoolnest.tech tools process data client-side inside your browser engine using modern JavaScript and WebAssembly standards.
        </p>

        <div className="seo-features-grid" style={{ margin: '32px 0' }}>
          <div className="seo-feature-card">
            <Shield size={28} className="text-emerald" />
            <h3>Zero Cloud Uploads</h3>
            <p>Your PDFs, photos, and formatted JSON strings are processed locally in your RAM. Nothing is sent to our servers.</p>
          </div>
          <div className="seo-feature-card">
            <Globe size={28} className="text-emerald" />
            <h3>Universal Compatibility</h3>
            <p>Designed for modern desktop and mobile browsers. Available features and performance depend on your browser, device and file size.</p>
          </div>
          <div className="seo-feature-card">
            <CheckCircle size={28} className="text-emerald" />
            <h3>Free to Use</h3>
            <p>No subscription or account is needed for the available utilities. Large files may be limited by the memory and capabilities of your device.</p>
          </div>
        </div>

        <h2>How to choose the right tool</h2>
        <p>
          Start with the task you need to finish: <Link to="/tools/pdf-merger">combine PDF pages</Link>, <Link to="/tools/image-compressor">reduce image size</Link>, <Link to="/tools/image-to-text">extract text from a photo</Link>, or <Link to="/tools/csv-to-json">convert tabular data to JSON</Link>. If a task involves multiple steps, our <Link to="/workflows">workflows</Link> explain which utilities to use and in what order. The <Link to="/blog">guide library</Link> explains common file problems, trade-offs and ways to check the output.
        </p>
        <h2>Limitations and trust</h2>
        <p>
          Not every conversion preserves every property of the original. Scanned PDFs and text-based PDFs behave differently; some conversions preserve text but not page layout. Keep the original file and verify the result before submitting important documents. Tool pages describe their supported inputs, outputs and limitations. If a guide or result seems incorrect, tell us which tool you used and what happened so we can investigate.
        </p>
        <h2>How ToolNest is supported</h2>
        <p>
          We aim to keep the available utilities accessible without charging for individual conversions. ToolNest may use advertising to help cover operating costs. Advertisements, if displayed, are separate from the tool actions. Learn about website analytics and advertising in our <Link to="/privacy">Privacy Policy</Link>.
        </p>
        <h2>Contact & Feedback</h2>
        <p>
          Have questions or suggestions for a new tool? Feel free to reach out to us at <a href="mailto:hello@onlinetoolnest.tech">hello@onlinetoolnest.tech</a> or visit our <Link to="/contact">Contact Page</Link>.
        </p>
      </div>
    </div>
  )
}

export function TermsPage() {
  return (
    <div className="page-wrap legal-page">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <span>/ Terms of Service</span>
      </nav>

      <div className="page-intro">
        <div className="eyebrow">TERMS OF USE</div>
        <h1>Terms of Service</h1>
        <p>
          By accessing or using onlinetoolnest.tech at https://www.onlinetoolnest.tech, you agree to be bound by these Terms of Service.
        </p>
      </div>

      <div className="article-content">
        <h2>1. Acceptance of Terms</h2>
        <p>
          By using our website, you signify your acceptance of these Terms of Service. If you do not agree to these terms, please do not use our services.
        </p>

        <h2>2. Permitted Use</h2>
        <p>
          onlinetoolnest.tech provides free online software tools for personal, educational, and commercial productivity. You agree to use the website only for lawful purposes and in a manner that does not infringe upon the rights of others.
        </p>

        <h2>3. Intellectual Property</h2>
        <p>
          The software code, layout, graphics, text, and branding on onlinetoolnest.tech are protected by intellectual property laws. You may not copy, modify, distribute, or reverse engineer any portion of the site without explicit permission.
        </p>

        <h2>4. Disclaimer of Warranties</h2>
        <p>
          The tools and information on onlinetoolnest.tech are provided on an &quot;as-is&quot; and &quot;as-available&quot; basis without warranties of any kind, whether express or implied.
        </p>
      </div>
    </div>
  )
}

export function DisclaimerPage() {
  return (
    <div className="page-wrap legal-page">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <span>/ Disclaimer</span>
      </nav>

      <div className="page-intro">
        <div className="eyebrow">LEGAL DISCLAIMER</div>
        <h1>Disclaimer</h1>
        <p>
          Information and tools on onlinetoolnest.tech are provided for general informational and productivity purposes.
        </p>
      </div>

      <div className="article-content">
        <h2>Tool Output Disclaimer</h2>
        <p>
          Converters and formatters are provided for convenience. Users should verify important results before relying on them.
        </p>
      </div>
    </div>
  )
}

export function SitemapPage() {
  return (
    <div className="page-wrap legal-page">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <span>/ Sitemap</span>
      </nav>

      <div className="page-intro">
        <div className="eyebrow">SITE OVERVIEW</div>
        <h1>onlinetoolnest.tech HTML Sitemap</h1>
        <p>
          Browse onlinetoolnest.tech’s tools, categories, and blog articles.
        </p>
      </div>

      <div className="sitemap-sections">
        <div className="sitemap-card">
          <h2><FileText size={20} className="text-emerald" /> Featured & Core Pages</h2>
          <div className="sitemap-links-grid">
            <Link to="/">Home</Link>
            <Link to="/popular">Popular Tools</Link>
            <Link to="/workflows">Workflows</Link>
            <Link to="/scholarships-abroad">Scholarships abroad</Link>
            <Link to="/es/tools/comprobar-bc3" lang="es">Comprobar BC3</Link>
            <Link to="/tools/moodle-duplicate-question-checker">Moodle duplicate question checker</Link>
            <Link to="/tools/shapefile-zip-checker">Shapefile ZIP checker</Link>
            <Link to="/tools/redcap-data-dictionary-compare">REDCap dictionary compare</Link>
            <Link to="/tools/iiif-manifest-checker">IIIF manifest checker</Link>
            <Link to="/tools/marcxml-856-auditor">MARCXML 856 auditor</Link>
            <Link to="/tools/pdf-page-label-range-mapper">PDF page label range mapper</Link>
            <Link to="/es/blog/comprobar-archivo-bc3-antes-importar" lang="es">Guía BC3</Link>
            {workflows.map(({ slug, title }) => <Link key={slug} to={`/workflows/${slug}`}>{title}</Link>)}
            <Link to="/about">About Us</Link>
            <Link to="/contact">Contact Us</Link>
            <Link to="/privacy">Privacy Policy</Link>
            <Link to="/terms">Terms of Service</Link>
            <Link to="/disclaimer">Disclaimer</Link>
          </div>
        </div>

        <div className="sitemap-card">
          <h2><Globe size={20} className="text-emerald" /> Tool Categories ({categories.length})</h2>
          <div className="sitemap-links-grid">
            {categories.map((c) => (
              <Link to={`/category/${c.slug}`} key={c.slug}>
                {c.name}
              </Link>
            ))}
          </div>
        </div>

        <div className="sitemap-card">
          <h2><HelpCircle size={20} className="text-emerald" /> Free Online Tools ({tools.length})</h2>
          <div className="sitemap-links-grid">
            {tools.map((t) => (
              <Link to={`/tools/${t.slug}`} key={t.slug}>
                {t.name}
              </Link>
            ))}
          </div>
        </div>

        <div className="sitemap-card">
          <h2><FileText size={20} className="text-emerald" /> onlinetoolnest.tech Blog ({blogPosts.length})</h2>
          <div className="sitemap-links-grid">
            <Link to="/blog" style={{ fontWeight: 600 }}>All Blog Articles</Link>
            {blogPosts.map((post) => (
              <Link to={`/blog/${post.slug}`} key={post.slug}>{post.title}</Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
