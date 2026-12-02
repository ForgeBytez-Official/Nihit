import { ScrollSection } from '../../lib/ScrollSection'
import { ForgebytezBadge } from '../../components/forgebytez/Forgebytez'
import '../Terms/Terms.css'

export function License() {
  return (
    <main className="legal-page">
      <div className="container">
        <ScrollSection as="div" edge="top" viewportMargin="-10px 0px -10px 0px">
          <div className="legal-page__header">
            <h1 className="legal-page__title">License Policy</h1>
            <p className="legal-page__subtitle">
              Nihit is Bangladesh based Research archive project by{' '}
              <ForgebytezBadge variant='light' showLabel={false} showCity={false} withBackground={false} />
            </p>
          </div>
        </ScrollSection>

        <article className="legal-page__card">
          <ScrollSection as="div">
            <section className="legal-page__section">
              <h2>1. Paper Source &amp; Research Works (Custom / Author-Retained)</h2>
              <p>
                All research papers, datasets, and supplementary figures remain the intellectual property of their
                respective authors and publishing institutions. Each paper is distributed according to its original
                source license or explicit permission granted to Nihit. Citations must credit the original authors
                and source publication.
              </p>
            </section>
          </ScrollSection>

          <ScrollSection as="div">
            <section className="legal-page__section">
              <h2>2. Platform Content &amp; Metadata (CC BY 4.0)</h2>
              <p>
                Editorial descriptions, catalog metadata, and original documentation authored by Nihit are licensed
                under Creative Commons Attribution 4.0 International (CC BY 4.0), allowing sharing and adaptation
                with appropriate attribution.
              </p>
            </section>
          </ScrollSection>

          <ScrollSection as="div">
            <section className="legal-page__section">
              <h2>3. Archive Software (MIT License)</h2>
              <p>
                The Nihit web application, interface components, and open-source tooling are released under the MIT
                License. You are free to use, copy, modify, and distribute the software subject to the standard
                MIT copyright and permission notice.
              </p>
            </section>
          </ScrollSection>
        </article>
      </div>
    </main>
  )
}

export default License
