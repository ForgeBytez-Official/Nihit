import { Link } from 'react-router-dom'
import { Users, ArrowRight } from 'lucide-react'
import { CardDesign, CardGrid } from '../../components/layout/elements_design/ElementsDesign'
import './AboutTeam.css'

export function AboutTeam() {
  const teamMembers = [
    {
      name: 'Curatorial & Review Board',
      role: 'Verification',
      bio: "Ensuring DOI precision, peer-review validation, and structured accuracy across agricultural and biological sciences. Most of the times they are done by indivituals from universities and research institutions, if not it is done by Nihit's very own team"
    },
    {
      name: 'Open Archive Engineering',
      role: 'Platform & Indexing Architecture',
      bio: 'Designing responsive web reader interfaces, metadata schemas, and fast search indexing for uninterrupted access.'
    },
    {
      name: 'Communications',
      role: 'Institutional Outreach',
      bio: 'As we are focused on growing the project into a more rich enviroment and resource for the community, we are also very focused on collaborating with various Insititutions,Universities and Organizations to bring in house papers and other research segments into Nihit'
    }
  ]

  return (
    <section className="about-team-section">
      <div className="container">
        <div className="about-section-header">
          <span className="about-section-eyebrow">Collective Governance</span>
          <h2 className="about-section-title">Who Maintains the Archive</h2>
        </div>

        <CardGrid
          items={teamMembers}
          maxPerRow={3}
          asymmetric={false}
          className="about-team-grid-wrap"
          renderItem={(member, cornerRadius) => (
            <CardDesign cornerRadius={cornerRadius} className="about-team-card">
              <div className="about-team-avatar">
                <Users size={20} className="text-[var(--color-accent-1)]" />
              </div>
              <h3 className="about-team-name">{member.name}</h3>
              <span className="about-team-role">{member.role}</span>
              <p className="about-team-bio">{member.bio}</p>
            </CardDesign>
          )}
        />

        {/* Action CTA Box */}
        <div className="about-cta-banner">
          <div className="about-cta-text">
            <h3>Interested in Contributing or Sponsorships?</h3>
            <p>Nihit is currently being developed under <strong>forgebytez studio</strong> based in Chittagong, Bangladesh. We welcome research submissions from scholars and university faculties.</p>
          </div>
          <div className="about-cta-actions">
            <Link to="/contact" className="about-cta-btn about-cta-btn--primary">
              <span>Contact Editorial Team</span>
              <ArrowRight size={16} />
            </Link>
            <Link to="/library" className="about-cta-btn about-cta-btn--secondary">
              <span>Explore the Library</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}

export default AboutTeam

