import { Database, ShieldCheck, Cpu, Globe2 } from 'lucide-react'
import { CardDesign, CardGrid } from '../../components/layout/elements_design/ElementsDesign'
import './AboutPillars.css'

export function AboutPillars() {
  const pillars = [
    {
      icon: <Database size={24} className="text-[var(--color-accent-1)]" />,
      title: 'Digital Preservation & Indexing',
      desc: 'Preserving Bangladesh’s very on Research papers and various other records in order to make it accessible to the public and secure them for future generations'
    },
    {
      icon: <ShieldCheck size={24} className="text-[var(--color-accent-2)]" />,
      title: 'Licensing and Standards',
      desc: "Original research papers ingested into this archive remain the intellectual property of their respective authors and are governed by their original, specific licenses (e.g., CC-BY-4.0). The open-source frontend code regarding the project itself falls under the MIT License. Undisclosed features, backend systems, and proprietary architecture regarding the project fall under the license: 'Copyright (c) 2026 ForgeBytez All rights reserved."
    },
    {
      icon: <Cpu size={24} className="text-[var(--color-accent-2)]" />,
      title: 'Advanced Reading Architecture',
      desc: 'Reading a Research paper or a anything informative should not be a hassle in 2026 rather it should be as easy as watching a reel online, therefore were focused on the addition of various tools to make it easier for our users to read and gain valuable information. Thus we have added features such as "Focus mode", "Deep Focus mode", "Auto Citation", "Built in PDF preview" and many more features that are planned to come in the near future'
    },
    {
      icon: <Globe2 size={24} className="text-[var(--color-accent-1)]" />,
      title: 'National and Global Academic Visibility',
      desc: 'Elevating regional based papers to national and international recognition by making these papers visible to the world and trying to bring research into mainstream of news and social media in a mission of improving the R&D sector of Bangladesh and making it reach global standard'
    }
  ]

  return (
    <section className="about-pillars-section">
      <div className="container">
        <div className="about-section-header">
          <span className="about-section-eyebrow">Guiding Values</span>
          <h2 className="about-section-title">Core Pillars of the nihit Archive</h2>
          <p className="about-section-desc">
            Every design decision in our platform revolves around ease of reading, provenance integrity, and unhindered academic discovery.
          </p>
        </div>

        <CardGrid
          items={pillars}
          maxPerRow={2}
          asymmetric={false}
          renderItem={(pillar, cornerRadius) => (
            <CardDesign cornerRadius={cornerRadius} className="about-pillar-card">
              <div className="about-pillar-icon">{pillar.icon}</div>
              <h3 className="about-pillar-title">{pillar.title}</h3>
              <p className="about-pillar-desc">{pillar.desc}</p>
            </CardDesign>
          )}
        />
      </div>
    </section>
  )
}

export default AboutPillars

