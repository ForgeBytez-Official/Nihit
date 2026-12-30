import { Link } from 'react-router-dom'
import { Building2, Globe2, ExternalLink } from 'lucide-react'
import { CardDesign } from '../../components/layout/elements_design/ElementsDesign'
import './HomeInstitutions.css'

export function HomeInstitutions() {
  const institutions = [
    'Bangladesh Agricultural University (BAU)',
    'University of Dhaka',
    'Bangladesh Livestock Research Institute',
    'Bangabandhu Sheikh Mujibur Rahman Agricultural University',
    'Patuakhali Science and Technology University',
  ]

  return (
    <section className="home-institutions-section">
      <div className="container">
        <div className="home-institutions-banner">
          <div className="home-institutions-info">
            <span className="home-institutions-eyebrow">Academic Coverage</span>
            <h3 className="home-institutions-title">Active papers from Universities from each and every District of Bangladesh</h3>
            <p className="home-institutions-desc">
              All papers in Nihit is taken from online open sources from various authors and Academics / Universities across the Country
            </p>
            <div className="home-institutions-pills">
              {institutions.map((inst, index) => (
                <span key={index} className="home-institution-pill">
                  <Building2 size={13} className="text-[var(--color-accent-1)]" />
                  <span>{inst}</span>
                </span>
              ))}
            </div>
          </div>

          <div className="home-institutions-cta">
            <CardDesign className="home-institutions-cta-card">
              <Globe2 size={32} className="text-[var(--color-accent-2)]" />
              <h4>Collaborate with your Research</h4>
              <p>Have an paper you want to contribute with?</p>
              <Link to="/contact" className="home-institutions-cta-btn">
                <span>Get in touch with the Nihit team</span>
                <ExternalLink size={14} />
              </Link>
            </CardDesign>
          </div>
        </div>
      </div>
    </section>
  )
}

export default HomeInstitutions

