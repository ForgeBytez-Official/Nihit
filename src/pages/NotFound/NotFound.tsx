import { useState, useRef, useMemo } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Compass, BookOpen, FileQuestion, Shuffle, ArrowUpRight } from 'lucide-react'
import { ScrollSection } from '../../lib/ScrollSection'
import { getAllPapers } from '../../data/research_papers/researchPapers'
import { useToast } from '../../components/ui/Toast'
import './NotFound.css'

export default function NotFound() {
  const navigate = useNavigate()
  const { addToast } = useToast()
  const cardRef = useRef<HTMLDivElement>(null)
  const allPapers = useMemo(() => getAllPapers(), [])
  const [offset, setOffset] = useState(0)

  const suggestedPapers = useMemo(() => {
    if (allPapers.length === 0) return []
    const list = []
    for (let i = 0; i < Math.min(3, allPapers.length); i++) {
      list.push(allPapers[(offset + i) % allPapers.length])
    }
    return list
  }, [allPapers, offset])

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    el.style.setProperty('--mx', `${e.clientX - rect.left}px`)
    el.style.setProperty('--my', `${e.clientY - rect.top}px`)
  }

  const handleShuffle = () => {
    if (allPapers.length <= 1) return
    setOffset(prev => (prev + 3) % allPapers.length)
  }

  const handleRandomPaper = () => {
    if (allPapers.length === 0) {
      navigate('/library')
      return
    }
    const pick = allPapers[Math.floor(Math.random() * allPapers.length)]
    addToast({
      title: 'Opening random paper',
      message: pick.title,
      urgency: 'mode',
    })
    navigate(`/library/${pick.id}`)
  }

  return (
    <main className="page-not-found">
      <div className="not-found-grid-bg" aria-hidden />
      <div className="container">
        <ScrollSection as="div" edge="top" viewportMargin="-20px 0px -20px 0px">
          <div
            ref={cardRef}
            onMouseMove={handleMouseMove}
            className="not-found-card"
          >
            <div className="not-found-card__spotlight" aria-hidden />

            <span className="not-found-card__badge">
              <FileQuestion size={14} className="text-[var(--color-accent-1)]" />
              <span>Archive · 404</span>
            </span>

            <div className="not-found-card__code" aria-hidden>
              404
            </div>

            <h1 className="not-found-card__title">Record not found</h1>

            <p className="not-found-card__desc">
              The page or paper you requested isn&apos;t at this address. Explore one of our indexed papers below or head back to the library.
            </p>

            {suggestedPapers.length > 0 && (
              <div className="not-found-suggestions">
                <div className="not-found-suggestions__header">
                  <span>Suggested from the archive</span>
                  {allPapers.length > 3 && (
                    <button type="button" onClick={handleShuffle} className="not-found-shuffle">
                      <Shuffle size={12} />
                      <span>Shuffle</span>
                    </button>
                  )}
                </div>
                <div className="not-found-suggestions__list">
                  {suggestedPapers.map(paper => (
                    <Link
                      key={paper.id}
                      to={`/library/${paper.id}`}
                      className="not-found-paper-item"
                    >
                      <div className="not-found-paper-item__meta">
                        <span className="not-found-paper-item__genre">{paper.genre}</span>
                        <span className="not-found-paper-item__year">{paper.year}</span>
                      </div>
                      <span className="not-found-paper-item__title">{paper.title}</span>
                      <ArrowUpRight size={14} className="not-found-paper-item__arrow" />
                    </Link>
                  ))}
                </div>
              </div>
            )}

            <div className="not-found-card__actions">
              <Link to="/" className="not-found-btn not-found-btn--primary">
                <Compass size={15} />
                <span>Overview</span>
              </Link>
              <Link to="/library" className="not-found-btn not-found-btn--secondary">
                <BookOpen size={15} />
                <span>Papers Library</span>
              </Link>
              <button
                type="button"
                onClick={handleRandomPaper}
                className="not-found-btn not-found-btn--secondary"
              >
                <Shuffle size={15} />
                <span>Random Paper</span>
              </button>
            </div>
          </div>
        </ScrollSection>
      </div>
    </main>
  )
}
