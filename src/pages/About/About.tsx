import AboutIntro from '../../containers/about_intro/AboutIntro'
import AboutPillars from '../../containers/about_pillars/AboutPillars'
import AboutWorkflow from '../../containers/about_workflow/AboutWorkflow'
import AboutTeam from '../../containers/about_team/AboutTeam'
import { ScrollSection } from '../../lib/ScrollSection'
import './About.css'

export default function About() {
  return (
    <main className="page-about">
      <ScrollSection as="section" edge="top" viewportMargin="-20px 0px -20px 0px">
        <AboutIntro />
      </ScrollSection>
      <ScrollSection as="section" edge="bottom">
        <AboutPillars />
      </ScrollSection>
      <ScrollSection as="section" edge="bottom">
        <AboutWorkflow />
      </ScrollSection>
      <ScrollSection as="section" edge="bottom">
        <AboutTeam />
      </ScrollSection>
    </main>
  )
}
