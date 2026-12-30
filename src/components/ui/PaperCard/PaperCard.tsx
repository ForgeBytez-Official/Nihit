import { useLayoutEffect, useRef, useState } from 'react'
import { FileText, ArrowUpRight, Building2, Calendar, Tag } from 'lucide-react'
import type { Paper } from '../../../lib/paperTypes'
import { FormattedAuthorName } from '../AuthorMark/AuthorMark'
import '../AuthorMark/AuthorMark.css'
import { CardDesign } from '../../layout/elements_design/ElementsDesign'
import './PaperCard.css'

export function PaperCard({
  paper,
  compact = false,
  showGenre = true,
  showInstitution = true,
  cornerRadius,
}: {
  paper: Paper
  compact?: boolean
  showGenre?: boolean
  showInstitution?: boolean
  cornerRadius?: string
}) {
  const visibleAuthors = paper.authors.slice(0, 2)
  const extra = paper.authors.length > 2 ? ` +${paper.authors.length - 2}` : ''
  const primaryInst = paper.institutions?.[0]?.name
  const topKeywords = (paper.keywords ?? []).slice(0, 3)

  const kwContainerRef = useRef<HTMLDivElement>(null)
  const [visibleKwCount, setVisibleKwCount] = useState(topKeywords.length)

  useLayoutEffect(() => {
    if (showGenre || topKeywords.length === 0) return
    const el = kwContainerRef.current
    if (!el) return

    const update = () => {
      const avail = el.clientWidth
      if (avail <= 0) return
      const pills = Array.from(el.querySelectorAll<HTMLElement>('[data-kw-measure]'))
      if (pills.length === 0) return

      const gap = 5
      const plusBadgeReserve = 24
      let used = 0
      let fit = 0

      for (let i = 0; i < pills.length; i++) {
        const w = pills[i].offsetWidth
        const isLast = i === pills.length - 1
        const reserve = isLast ? 0 : plusBadgeReserve + gap
        if (used + w + (i > 0 ? gap : 0) + reserve <= avail || i === 0) {
          used += w + (i > 0 ? gap : 0)
          fit = i + 1
        } else {
          break
        }
      }
      setVisibleKwCount(Math.max(1, fit))
    }

    update()
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => ro.disconnect()
  }, [showGenre, topKeywords.length])

  return (
    <CardDesign
      to={`/library/${paper.id}`}
      cornerRadius={cornerRadius}
      className={`paper-card ${compact ? 'paper-card--compact' : ''} group`}
    >
      <div className="paper-card__header">
        {showGenre ? (
          <span className="paper-card__genre">
            <Tag size={10} className="inline mr-1" />
            {paper.genre}
          </span>
        ) : (
          <span className="paper-card__code-pill">
            <FileText size={11} className="text-[var(--color-accent-1)] flex-shrink-0" />
            <code className="paper-card__code">{paper.paperCode}</code>
          </span>
        )}
        <span className="paper-card__year">
          <Calendar size={11} className="inline mr-1" />
          {paper.year}
        </span>
      </div>

      <h3 className="paper-card__title" title={paper.title}>{paper.title}</h3>
      <p className="paper-card__authors">
        {visibleAuthors.map((a, i) => (
          <span key={a.name}>
            {i > 0 && ', '}
            <FormattedAuthorName name={a.name} />
          </span>
        ))}
        {extra}
      </p>

      {showInstitution && primaryInst && (
        <div className="paper-card__institution" title={primaryInst}>
          <Building2 size={11} className="flex-shrink-0" />
          <span className="truncate">{primaryInst}</span>
        </div>
      )}

      {!compact && paper.abstract && (
        <p className="paper-card__abstract">
          {paper.abstract.slice(0, 110)}...
        </p>
      )}

      <div className="paper-card__footer">
        <div className="paper-card__footer-left" ref={kwContainerRef}>
          {showGenre ? (
            <>
              <FileText size={12} className="text-[var(--color-accent-1)]" />
              <code className="paper-card__code">{paper.paperCode}</code>
            </>
          ) : (
            topKeywords.length > 0 && (
              <div className="paper-card__keywords">
                {topKeywords.slice(0, visibleKwCount).map(kw => (
                  <span key={kw} className="paper-card__keyword">#{kw}</span>
                ))}
                {visibleKwCount < topKeywords.length && (
                  <span className="paper-card__keyword-more">+{topKeywords.length - visibleKwCount}</span>
                )}
                {/* Hidden measurer for exact width calculation */}
                <span className="paper-card__keywords-measurer" aria-hidden="true">
                  {topKeywords.map(kw => (
                    <span key={kw} data-kw-measure className="paper-card__keyword">#{kw}</span>
                  ))}
                </span>
              </div>
            )
          )}
        </div>
        <span className="paper-card__action">
          <span>Read</span>
          <ArrowUpRight size={13} className="paper-card__arrow" />
        </span>
      </div>
    </CardDesign>
  )
}

export default PaperCard