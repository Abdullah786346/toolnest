import { ArrowRight, ArrowUpRight, ImagePlus, ListChecks } from 'lucide-react'
import { Link } from 'react-router-dom'
import { tools } from '../../data'
import { workflows, type Workflow } from '../../data/workflows'
import './WorkflowPages.css'

export function WorkflowsPage() {
  return (
    <div className="workflow-page">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <span aria-current="page">/ Workflows</span>
      </nav>
      <header className="workflow-intro">
        <h1>Start with the task.</h1>
        <p>Pick a toolkit for the job you’re doing. Each one explains when to use each tool and what to check before sharing the result.</p>
      </header>
      <div className="workflow-grid">
        {workflows.map((workflow) => {
          const Icon = workflow.slug === 'photos' ? ImagePlus : ListChecks
          return (
            <Link className="workflow-card" data-workflow={workflow.slug} to={`/workflows/${workflow.slug}`} key={workflow.slug}>
              <span className="workflow-card-icon" aria-hidden="true"><Icon strokeWidth={1.55} /></span>
              <span className="workflow-card-arrow" aria-hidden="true"><ArrowUpRight size={20} /></span>
              <div className="workflow-card-copy">
                <h2>{workflow.title}</h2>
                <p>{workflow.description}</p>
              </div>
            </Link>
          )
        })}
      </div>
      <Link className="workflow-catalog" to="/search">Browse all tools <ArrowRight size={17} aria-hidden="true" /></Link>
    </div>
  )
}

export function WorkflowPage({ workflow }: { workflow: Workflow }) {
  const Icon = workflow.slug === 'photos' ? ImagePlus : ListChecks
  return (
    <div className="workflow-page" data-workflow={workflow.slug}>
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <Link to="/workflows">/ Workflows</Link>
        <span aria-current="page">/ {workflow.title}</span>
      </nav>
      <header className="workflow-banner">
        <span className="workflow-card-icon" aria-hidden="true"><Icon strokeWidth={1.55} /></span>
        <div>
          <h1>{workflow.title}</h1>
          <p>{workflow.description}</p>
        </div>
      </header>
      <div className="workflow-steps">
        {workflow.steps.map((step) => {
          const ToolIcon = tools.find((tool) => tool.slug === step.tool)?.icon
          return (
            <article className="workflow-step" key={step.tool}>
              {ToolIcon && <span className="workflow-step-icon" aria-hidden="true"><ToolIcon size={23} /></span>}
              <div className="workflow-step-copy">
                <h2>{step.title}</h2>
                <p>{step.detail}</p>
              </div>
              <div className="workflow-actions">
                <Link className="workflow-open" to={`/tools/${step.tool}`}>
                  Open tool <span className="workflow-visually-hidden">for {step.title.toLowerCase()}</span>
                  <ArrowUpRight aria-hidden="true" size={16} />
                </Link>
                <Link className="workflow-guide" to={`/blog/${step.article}`}>
                  Read guide <span className="workflow-visually-hidden">for {step.title.toLowerCase()}</span>
                </Link>
              </div>
            </article>
          )
        })}
      </div>
      <Link className="workflow-catalog" to="/workflows">Explore all workflows <ArrowRight size={17} aria-hidden="true" /></Link>
    </div>
  )
}
