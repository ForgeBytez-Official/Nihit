import { getPaperCount, getGenres } from '../../data/research_papers/researchPapers'
import { CardDesign, CardGrid } from '../../components/layout/elements_design/ElementsDesign'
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
        <CardGrid
          items={[
            {
              num: count,
              color: 'text-[var(--color-accent-1)]',
              title: 'Cataloged Papers',
              subtitle: 'Full text & metadata indexing',
            },
            {
              num: genres.length,
              color: 'text-[var(--color-accent-2)]',
              title: 'Research Genres',
              subtitle: 'From Agriculture to Computer Science',
            },
            {
              num: 'CC BY 4.0',
              color: 'text-[var(--color-accent-3)]',
              title: 'Papers licensing Model',
              subtitle: 'Free to share, adapt & cite',
            },
            {
              num: '0৳',
              color: 'text-[var(--color-accent-1)]',
              title: 'Cost to Read',
              subtitle: 'Completely free without ever costing you a penny',
            },
          ]}
          asymmetric={false}
          renderItem={(stat, cornerRadius) => (
            <CardDesign cornerRadius={cornerRadius} className="about-intro__stat-card">
              <span className={`about-intro__stat-num ${stat.color}`}>{stat.num}</span>
              <span className="about-intro__stat-title">{stat.title}</span>
              <span className="about-intro__stat-subtitle">{stat.subtitle}</span>
            </CardDesign>
          )}
        />
      </div>
    </section>
  )
}

export default AboutIntro
