import { CardDesign, CardGrid } from '../../components/layout/elements_design/ElementsDesign'
import './AboutWorkflow.css'

export function AboutWorkflow() {
  const workflowSteps = [
    {
      step: '01',
      title: 'Sourcing & Ingestion',
      desc: 'We scout out the internet to find out all the papers that have been abandoned and no one reads them anymore and bring them back to live in this site. Other then that were actively in talk with Universtities, Research Institiutes, Researchers, Academics to get access to verified papers and show them along the opensource papers we have from scouting the internet'
    },
    {
      step: '02',
      title: 'Metadata Extraction',
      desc: 'We have made an automated & human-verified parsing to extract author affiliations, DOIs, publication dates, abstracts, methodology, and citations, author data and various other informations'
    },
    {
      step: '03',
      title: 'Dual Reading Formats',
      desc: 'To make it easier for our users we turn each and every paper into a dual reading mode where the user can either read the paper in a preview of the original PDF file or read from the site itself'
    },
    {
      step: '04',
      title: 'Citation & Dissemination',
      desc: 'Scholars generate APA and BibTeX citations instantaneously, export assets, and share research outputs worldwide. and many more features alongside the paper making it easier for anyone to cite, curate and share'
    }
  ]

  return (
    <section className="about-workflow-section">
      <div className="container">
        <div className="about-section-header">
          <span className="about-section-eyebrow">Standards & Process</span>
          <h2 className="about-section-title">How Research is Curated & Ingested</h2>
          <p className="about-section-desc">
            From print-ready PDF originals to interactive metadata trees, see how we transform publications into digital-first academic tools.
          </p>
        </div>

        <CardGrid
          items={workflowSteps}
          maxPerRow={2}
          asymmetric={false}
          renderItem={(s, cornerRadius) => (
            <CardDesign cornerRadius={cornerRadius} className="about-workflow-card">
              <span className="about-workflow-num">{s.step}</span>
              <h4 className="about-workflow-title">{s.title}</h4>
              <p className="about-workflow-desc">{s.desc}</p>
            </CardDesign>
          )}
        />
      </div>
    </section>
  )
}

export default AboutWorkflow

