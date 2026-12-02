import { getPaperCount, getGenres } from '../../data/research_papers/researchPapers'
import './AboutIntro.css'

export function AboutIntro() {
  const count = getPaperCount()
  const genres = getGenres()

  return (
    <section className="about-intro">
      <div className="container">
        <div className="about-intro__header">
          <h1 className="about-intro__title">
            Advancing Scientific Transparency & Open Scholarship
          </h1>
          <p className="about-intro__lead">
            nihit was conceived to bridge the gap between high-impact scientific inquiry produced in
            Bangladesh and equitable global access. We build infrastructure that treats scientific literature
            as a public good.
          </p>
        </div>

        {/* Key Metrics */}
        <div className="about-intro__stats-grid">
          <div className="about-intro__stat-card">
            <span className="about-intro__stat-num text-[var(--color-accent-1)]">{count}</span>
            <span className="about-intro__stat-title">Cataloged Papers</span>
            <span className="about-intro__stat-subtitle">Full text & metadata indexing</span>
          </div>

          <div className="about-intro__stat-card">
            <span className="about-intro__stat-num text-[var(--color-accent-2)]">{genres.length}</span>
            <span className="about-intro__stat-title">Research Genres</span>
            <span className="about-intro__stat-subtitle">From Agriculture to Computer Science</span>
          </div>

          <div className="about-intro__stat-card">
            <span className="about-intro__stat-num text-[var(--color-accent-3)]">CC BY 4.0</span>
            <span className="about-intro__stat-title">Papers licensing Model</span>
            <span className="about-intro__stat-subtitle">Free to share, adapt & cite</span>
          </div>

          <div className="about-intro__stat-card">
            <span className="about-intro__stat-num text-[var(--color-accent-1)]">0৳</span>
            <span className="about-intro__stat-title">Cost to Read</span>
            <span className="about-intro__stat-subtitle">Completely free without ever costing you a penny</span>
          </div>
        </div>
      </div>
    </section>
  )
}

export default AboutIntro
