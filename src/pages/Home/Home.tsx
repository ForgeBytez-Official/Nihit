import HomeHero from '../../containers/home_hero/HomeHero'
import HomeFeatured from '../../containers/home_featured/HomeFeatured'
import HomeFeatures from '../../containers/home_features/HomeFeatures'
import HomeInstitutions from '../../containers/home_institutions/HomeInstitutions'
import { ScrollSection } from '../../lib/ScrollSection'
import './Home.css'

export default function Home() {
  return (
    <main className="page-home">
      <ScrollSection as="section" edge="top" viewportMargin="-20px 0px -20px 0px">
        <HomeHero />
      </ScrollSection>
      <ScrollSection as="section" edge="bottom">
        <HomeFeatured />
      </ScrollSection>
      <ScrollSection as="section" edge="bottom">
        <HomeFeatures />
      </ScrollSection>
      <ScrollSection as="section" edge="bottom">
        <HomeInstitutions />
      </ScrollSection>
    </main>
  )
}
