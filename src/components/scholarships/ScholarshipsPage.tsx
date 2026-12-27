import { ExternalLink } from 'lucide-react'
import { Link } from 'react-router-dom'

const programmes = [
  { name: 'HEC Overseas Scholarships', region: 'Multiple destinations', level: 'Varies by call', funding: 'Government and partner awards; check the individual scheme for coverage, eligibility and nomination rules.', url: 'https://www.hec.gov.pk/english/scholarshipsgrants/lao/pages/default.aspx' },
  { name: 'Erasmus Mundus Joint Masters', region: 'Europe and partner countries', level: 'Master’s', funding: 'Competitive scholarships for selected joint programmes. Apply directly to each consortium; some accept final-year students who graduate before the programme starts.', url: 'https://erasmus-plus.ec.europa.eu/opportunities/individuals/students/erasmus-mundus-joint-masters' },
  { name: 'Türkiye Scholarships', region: 'Türkiye', level: 'Undergraduate, master’s, doctorate', funding: 'Government scholarship programmes with degree-specific eligibility and benefits. Check the current application window and graduation rules.', url: 'https://www.turkiyeburslari.gov.tr/fulltimeprograms' },
  { name: 'Stipendium Hungaricum', region: 'Hungary', level: 'Varies by sending partner', funding: 'Awards include tuition support and other benefits under programme rules. Pakistani applicants should check both the host call and the HEC nomination process, which may have separate deadlines.', url: 'https://apply.stipendiumhungaricum.hu/' },
  { name: 'Chinese Government Scholarship via HEC', region: 'China', level: 'Varies by call', funding: 'Check the HEC nomination route and its current requirements. Incomplete degrees may make applicants ineligible under this route.', url: 'https://www.hec.gov.pk/english/scholarshipsgrants/lao/CGSP/Pages/Eligibility-Criteria.aspx' },
]

export function ScholarshipsPage() {
  return <div className="page-wrap blog-page">
    <nav className="breadcrumbs" aria-label="Breadcrumb"><Link to="/">Home</Link><span>/ Scholarships abroad</span></nav>
    <div className="page-intro">
      <div className="eyebrow">STUDENT RESOURCE CENTRE</div>
      <h1>Scholarships abroad for Pakistani students</h1>
      <p>Explore official scholarship websites, compare eligibility and funding, and prepare your documents before you apply for undergraduate, master’s or doctoral study abroad.</p>
      <p>Official programme links checked 27 December 2026. These are programme resources, not a list of currently open awards. Always confirm the latest call, deadline, funding and requirements on the provider’s official website.</p>
    </div>
    <section aria-labelledby="programmes-heading">
      <h2 id="programmes-heading">Official international scholarship programmes</h2>
      <div className="blog-grid" style={{ marginTop: '16px' }}>
        {programmes.map(programme => <article className="blog-card" key={programme.name}>
          <span className="blog-category">{programme.region}</span>
          <h3>{programme.name}</h3>
          <p><strong>Study level:</strong> {programme.level}</p>
          <p>{programme.funding}</p>
          <div className="blog-card-footer"><a href={programme.url} target="_blank" rel="noopener noreferrer">{programme.name === 'Stipendium Hungaricum' ? 'Hungary application portal' : 'Official programme'} <ExternalLink size={14} aria-hidden="true" /></a></div>
          {programme.name === 'Stipendium Hungaricum' && <p><a href="https://www.hec.gov.pk/english/scholarshipsgrants/lao/pages/default.aspx" target="_blank" rel="noopener noreferrer">HEC nomination and current calls <ExternalLink size={14} aria-hidden="true" /></a> · <a href="https://en.tka.hu/application-deadline-extended-to-1-february-2027-important-updates-for-applicants" target="_blank" rel="noopener noreferrer">Official application update <ExternalLink size={14} aria-hidden="true" /></a></p>}
        </article>)}
      </div>
    </section>
    <section className="article-content" style={{ marginTop: '32px' }}>
      <h2>How to shortlist scholarships and apply</h2>
      <ol>
        <li>Choose your study level and field. Read the latest call for Pakistani applicants, citizenship, GPA, age and graduation requirements.</li>
        <li>Check what funding actually covers: tuition, housing, living costs, travel and insurance may be covered differently. Budget for any gap.</li>
        <li>Confirm whether to apply directly to the university, scholarship provider, HEC, or more than one portal.</li>
        <li>Record each deadline with its local time zone. Prepare transcripts, degree certificates or final-year proof, references and English evidence where required.</li>
        <li>Check documents against the official portal instructions and keep a copy of submitted files and confirmation receipts.</li>
      </ol>
      <h2>Prepare your scholarship application</h2>
      <ul>
        <li><Link to="/blog/apply-scholarships-abroad-final-year-bs-pakistan">How to apply for scholarships abroad in your final year of BS in Pakistan</Link></li>
        <li><Link to="/blog/prepare-pdf-documents-scholarship-application-pakistan">How to prepare PDF documents for a scholarship application in Pakistan</Link></li>
        <li><Link to="/tools/pdf-compressor">PDF compressor</Link> to reduce files when the portal specifies a limit.</li>
        <li><Link to="/tools/jpg-to-pdf">JPG to PDF</Link> to turn readable scan images into a PDF if permitted.</li>
        <li><Link to="/tools/pdf-merger">PDF merger</Link> to combine pages when a single PDF is required.</li>
      </ul>
      <h2>Frequently asked questions</h2>
      <h3>Are all these scholarships currently open?</h3><p>No. The pages above are official programme references. Check the current call for opening and closing dates.</p>
      <h3>Can final-year students in Pakistan apply for master’s scholarships abroad?</h3><p>It depends on the scheme. Some Erasmus Mundus programmes accept final-year applications subject to graduating before enrolment. Other routes require a completed degree at the closing date.</p>
      <h3>Do fully funded scholarships cover every expense?</h3><p>Not necessarily. Read the award terms to understand tuition, living allowance, travel, visa, insurance and any remaining fees.</p>
      <h3>Does ToolNest accept applications or guarantee awards?</h3><p>No. ToolNest is an independent information and file preparation resource. Apply only through the official institution or named nomination portal. Never send your passport, credentials or payment to anyone promising a guaranteed scholarship.</p>
    </section>
  </div>
}
