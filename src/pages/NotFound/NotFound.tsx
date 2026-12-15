import { useState, useMemo } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Compass, BookOpen, Shuffle, ArrowUpRight, Search, X } from 'lucide-react'
import { getAllPapers, getGenres } from '../../data/research_papers/researchPapers'
import { useToast } from '../../components/ui/Toast'
import './NotFound.css'

export default function NotFound() {
  const navigate = useNavigate()
  const location = useLocation()
  const { addToast } = useToast()
  const allPapers = useMemo(() => getAllPapers(), [])
  const genres = useMemo(() => getGenres(), [])
  const [offset, setOffset] = useState(0)
  const [query, setQuery] = useState('')

  const displayedPapers = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (q) {
      return allPapers
        .filter(
          p =>
            p.title.toLowerCase().includes(q) ||
            p.genre.toLowerCase().includes(q) ||
            p.authors.some(a => a.name.toLowerCase().includes(q)),
        )
        .slice(0, 3)
    }
    if (allPapers.length === 0) return []
    const list = []
    for (let i = 0; i < Math.min(3, allPapers.length); i++) {
      list.push(allPapers[(offset + i) % allPapers.length])
    }
    return list
  }, [allPapers, offset, query])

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
    <main className="nf-page">
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="nf-wrap"
        >
          {/* Top Path Strip */}
          <div className="nf-strip">
            <code className="nf-strip__path">{location.pathname}</code>
          </div>

          {/* Hero Row */}
          <div className="nf-hero">
            <motion.div
              className="nf-hero__num"
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.45, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
              aria-hidden
            >
              404
            </motion.div>

            <div className="nf-hero__body">
              <h1 className="nf-hero__title">This record isn&apos;t in the index.</h1>
              <p className="nf-hero__desc">
                The URL may have moved or the paper identifier doesn&apos;t match an archived publication. Search below or jump back into the collection.
              </p>
              <div className="nf-actions">
                <Link to="/" className="nf-btn nf-btn--primary">
                  <Compass size={15} />
                  <span>Overview</span>
                </Link>
                <Link to="/library" className="nf-btn nf-btn--ghost">
                  <BookOpen size={15} />
                  <span>Papers Library</span>
                </Link>
                <button type="button" onClick={handleRandomPaper} className="nf-btn nf-btn--ghost">
                  <Shuffle size={15} />
                  <span>Random Paper</span>
                </button>
              </div>
            </div>
          </div>

          {/* Interactive Archive Index */}
          <section className="nf-index" aria-label="Archive search and suggestions">
            <div className="nf-index__bar">
              <div className="nf-search">
                <Search size={14} className="nf-search__icon" />
                <input
                  type="text"
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  placeholder="Search papers, authors, or genres..."
                  className="nf-search__input"
                  aria-label="Search archive"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    className="nf-search__clear"
                    aria-label="Clear search"
                  >
                    <X size={13} />
                  </button>
                )}
              </div>

              <div className="nf-genres">
                {genres.slice(0, 5).map(g => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setQuery(prev => (prev.toLowerCase() === g.toLowerCase() ? '' : g))}
                    className={`nf-genre-chip ${query.toLowerCase() === g.toLowerCase() ? 'active' : ''}`}
                  >
                    {g}
                  </button>
                ))}
                {!query.trim() && allPapers.length > 3 && (
                  <button type="button" onClick={handleShuffle} className="nf-shuffle-btn">
                    <Shuffle size={12} />
                    <span>Shuffle</span>
                  </button>
                )}
              </div>
            </div>

            <div className="nf-grid">
              <AnimatePresence mode="popLayout">
                {displayedPapers.length > 0 ? (
                  displayedPapers.map((paper, idx) => (
                    <motion.div
                      key={paper.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.22, delay: idx * 0.05 }}
                    >
                      <Link to={`/library/${paper.id}`} className="nf-item">
                        <div className="nf-item__top">
                          <span className="nf-item__num">0{idx + 1}</span>
                          <span className="nf-item__genre">{paper.genre}</span>
                          <span className="nf-item__year">{paper.year}</span>
                        </div>
                        <h2 className="nf-item__title">{paper.title}</h2>
                        <span className="nf-item__link">
                          <span>Open paper</span>
                          <ArrowUpRight size={13} />
                        </span>
                      </Link>
                    </motion.div>
                  ))
                ) : (
                  <motion.p
                    key="empty"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="nf-empty"
                  >
                    No matching papers found for &ldquo;{query}&rdquo;.
                  </motion.p>
                )}
              </AnimatePresence>
            </div>
          </section>
        </motion.div>
      </div>
    </main>
  )
}
