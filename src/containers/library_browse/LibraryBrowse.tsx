import { useMemo, useState, useRef, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { animFadeUp } from '../../lib/animations'
import { getAllPapers, getGenres } from '../../data/research_papers/researchPapers'
import { PaperCard } from '../../components/ui/PaperCard/PaperCard'
import type { Paper } from '../../lib/paperTypes'
import { ScrollSection } from '../../lib/ScrollSection'
import {
  Filter,
  Layers,
  Calendar,
  Building2,
  Tag,
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
} from 'lucide-react'
import { getGenreIcon } from '../../lib/genreIcons'
import { KeywordPill } from '../../components/ui/KeywordPill/KeywordPill'
import './LibraryBrowse.css'

/**
 * Computes row splits and artistic flex-grow weights for a genre's cards.
 * - <= 4 cards: single row, cards expand with subtle editorial asymmetry
 * - 5-8 cards: 4 in row 1, remaining in row 2 (row 2 also expands to fill the row)
 * - > 8 cards: split evenly across 2 rows that scroll horizontally to the right
 */
function getGenreRowLayout(papers: Paper[], genreIndex: number) {
  const isOverflowing = papers.length > 8
  const splitAt = isOverflowing ? Math.ceil(papers.length / 2) : 4
  const rows = [papers.slice(0, splitAt), papers.slice(splitAt)].filter(r => r.length > 0)

  const getCardFlex = (rowLength: number, rowIdx: number, cardIdx: number): number | undefined => {
    if (isOverflowing || rowLength >= 4) return undefined
    if (rowLength === 2) {
      const flip = (genreIndex + rowIdx) % 2 === 1
      return cardIdx === (flip ? 1 : 0) ? 1.35 : 1
    }
    if (rowLength === 3) {
      const wideIdx = (genreIndex + rowIdx) % 3
      return cardIdx === wideIdx ? 1.3 : 1
    }
    return 1
  }

  return { isOverflowing, rows, getCardFlex }
}

function GenreRowsContainer({
  isOverflowing,
  children,
}: {
  isOverflowing: boolean
  children: React.ReactNode
}) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const [canScrollLeft, setCanScrollLeft] = useState(false)
  const [canScrollRight, setCanScrollRight] = useState(false)

  useEffect(() => {
    const el = scrollRef.current
    if (!el) return

    const update = () => {
      setCanScrollLeft(el.scrollLeft > 4)
      setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4)
    }

    update()
    el.addEventListener('scroll', update, { passive: true })
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => {
      el.removeEventListener('scroll', update)
      ro.disconnect()
    }
  }, [children])

  return (
    <div
      className={`library-genre-rows-wrap ${canScrollLeft ? 'has-scroll-left' : ''} ${canScrollRight ? 'has-scroll-right' : ''}`}
    >
      <div
        ref={scrollRef}
        className={`library-genre-rows ${isOverflowing ? 'library-genre-rows--overflow' : ''}`}
      >
        {children}
      </div>
    </div>
  )
}

export function LibraryBrowse() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [sidebarHidden, setSidebarHidden] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 1024 : false
  )
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)

  // Pagination / Expansion toggles for each filter section
  const [showAllGenres, setShowAllGenres] = useState(false)
  const [showAllInstitutions, setShowAllInstitutions] = useState(false)
  const [showAllKeywords, setShowAllKeywords] = useState(false)

  // Publication Year Range Slider (2000 - 2026), double-click to toggle single-year mode
  const MIN_YEAR = 2000
  const MAX_YEAR = 2026
  const [yearRange, setYearRange] = useState<[number, number]>([MIN_YEAR, MAX_YEAR])
  const [singleYearMode, setSingleYearMode] = useState(false)

  const allPapers = useMemo(() => getAllPapers(), [])
  const genres = useMemo(() => getGenres(), [])

  // Safely parse URL query params without duplicate stacking bugs
  const getParam = useMemo(() => {
    return (key: string): string[] => {
      const raw = searchParams.get(key) || ''
      if (!raw) return []
      return Array.from(new Set(raw.split(',').map(s => decodeURIComponent(s.trim())).filter(Boolean)))
    }
  }, [searchParams])

  const genreQ = useMemo(() => getParam('genre'), [getParam])
  const yearQ = useMemo(() => getParam('year'), [getParam])
  const keywordQ = useMemo(() => getParam('keyword'), [getParam])
  const institutionQ = useMemo(() => getParam('institution'), [getParam])

  const isYearFiltered = singleYearMode || yearRange[0] > MIN_YEAR || yearRange[1] < MAX_YEAR
  const yearFilterCount = singleYearMode
    ? 1
    : (yearRange[0] > MIN_YEAR ? 1 : 0) + (yearRange[1] < MAX_YEAR ? 1 : 0)

  // Filtered dataset
  const filteredPapers = useMemo(() => {
    let list = allPapers
    if (genreQ.length) {
      const lowerG = genreQ.map(g => g.toLowerCase())
      list = list.filter(p => lowerG.includes(p.genre.toLowerCase()))
    }
    if (isYearFiltered) {
      if (singleYearMode) {
        list = list.filter(p => p.year === yearRange[0])
      } else {
        list = list.filter(p => p.year >= yearRange[0] && p.year <= yearRange[1])
      }
    } else if (yearQ.length) {
      list = list.filter(p => yearQ.includes(String(p.year)))
    }
    if (keywordQ.length) {
      const lowerK = keywordQ.map(k => k.toLowerCase())
      list = list.filter(p => p.keywords.some(k => lowerK.includes(k.toLowerCase())))
    }
    if (institutionQ.length) {
      const lowerI = institutionQ.map(i => i.toLowerCase())
      list = list.filter(p => p.institutions.some(i => lowerI.includes(i.name.toLowerCase())))
    }
    return list
  }, [allPapers, genreQ, yearQ, keywordQ, institutionQ, isYearFiltered, singleYearMode, yearRange])

  // Distinct Filter Options (sorted by paper count descending)
  const institutions = useMemo(() => {
    const counts = new Map<string, number>()
    allPapers.forEach(p => {
      p.institutions.forEach(i => {
        counts.set(i.name, (counts.get(i.name) || 0) + 1)
      })
    })
    return Array.from(counts.keys()).sort((a, b) => (counts.get(b) || 0) - (counts.get(a) || 0))
  }, [allPapers])

  const allKeywords = useMemo(() => {
    const counts = new Map<string, number>()
    allPapers.forEach(p => {
      p.keywords.forEach(k => {
        counts.set(k, (counts.get(k) || 0) + 1)
      })
    })
    return Array.from(counts.keys()).sort((a, b) => (counts.get(b) || 0) - (counts.get(a) || 0))
  }, [allPapers])

  const [keywordSearch, setKeywordSearch] = useState('')
  const [openSubbadge, setOpenSubbadge] = useState<'genre' | 'year' | 'institution' | 'keyword' | null>(null)
  const [subbadgesRetracted, setSubbadgesRetracted] = useState(false)

  const handleToggleSidebar = () => {
    if (!sidebarHidden) {
      setOpenSubbadge(null)
      setSubbadgesRetracted(true)
      window.setTimeout(() => {
        setSidebarHidden(true)
      }, 180)
    } else {
      setSidebarHidden(false)
      window.setTimeout(() => {
        setSubbadgesRetracted(false)
      }, 220)
    }
  }

  const activeFilterCount = genreQ.length + yearQ.length + keywordQ.length + institutionQ.length

  const clearAll = () => {
    setSearchParams({}, { replace: true })
  }

  // Robust, bug-free toggle avoiding URL stacking/duplication
  const toggleFilter = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams)
    const existing = getParam(key)
    const normalizedValue = value.trim()

    let updated: string[]
    if (existing.includes(normalizedValue)) {
      updated = existing.filter(v => v !== normalizedValue)
    } else {
      updated = [...existing, normalizedValue]
    }

    if (updated.length > 0) {
      params.set(key, updated.map(v => encodeURIComponent(v)).join(','))
    } else {
      params.delete(key)
    }

    setSearchParams(params, { replace: true })
  }

  // Group papers by genre for the row-by-row layout
  const papersByGenre = useMemo(() => {
    const map = new Map<string, typeof filteredPapers>()

    // Determine which genres to show
    const relevantGenres = genreQ.length ? genreQ : genres

    for (const g of relevantGenres) {
      const matched = filteredPapers.filter(p => p.genre.toLowerCase() === g.toLowerCase())
      if (matched.length > 0) {
        map.set(g, matched)
      }
    }
    return map
  }, [filteredPapers, genreQ, genres])

  // Truncation limits (max 10 by default)
  // Sort genres by paper count descending so the top row shows the most-populated genres
  const sortedGenres = useMemo(() => {
    return [...genres].sort((a, b) => {
      const countA = allPapers.filter(p => p.genre.toLowerCase() === a.toLowerCase()).length
      const countB = allPapers.filter(p => p.genre.toLowerCase() === b.toLowerCase()).length
      return countB - countA
    })
  }, [genres, allPapers])


  const truncateWords = (text: string, maxWords = 3) => {
    const words = text.trim().split(/\s+/)
    if (words.length <= maxWords) return text
    return `${words.slice(0, maxWords).join(' ')}...`
  }

  const topRowGenres = sortedGenres.slice(0, 3)
  const extraGenres = sortedGenres.slice(3)
  const visibleInstitutions = showAllInstitutions ? institutions : institutions.slice(0, 5)
  const filteredKeywords = useMemo(() => {
    const q = keywordSearch.trim().toLowerCase()
    if (!q) return allKeywords
    return allKeywords.filter(k => k.toLowerCase().includes(q))
  }, [allKeywords, keywordSearch])
  const visibleKeywords = showAllKeywords || keywordSearch.trim() ? filteredKeywords : filteredKeywords.slice(0, 8)

  return (
    <div className={`library-page ${sidebarHidden ? 'library-page--sidebar-hidden' : ''}`}>
      <div className="container">
        {/* Header Section */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={animFadeUp}
          className="library-page__header"
        >
          <div className="library-page__header-meta flex items-center flex-wrap gap-3">
            <span className="library-page__badge inline-flex items-center gap-2">
              <Layers size={22} className="text-[var(--color-accent-1)]" />
              <span>Open Research Archive</span>
            </span>

            {/* Separator / Count text */}
            <span className="library-page__count-meta">
              2 of 2 Publications Cataloged
            </span>
          </div>

          <h1 className="library-page__title">Scholarly Corpus & Disciplines</h1>
          <p className="library-page__description">
            Organized across verified agricultural, ecological, and scientific disciplines. Use the filter drawer on the left to refine records by genre, year, institution, or keywords.
          </p>
        </motion.div>

        {/* 2-Column Layout: Left Sticky Filter Sidebar + Right Genre Rows */}
        <div className="library-layout">
          {/* ==============================================================
              LEFT SIDEBAR: Filters (Sticky on scroll, with Outset Toggle Tab)
              ============================================================== */}
          <aside className="library-sidebar">
            {/* Outset toggle button sticking to the right edge of the sidebar */}
            <button
              type="button"
              onClick={handleToggleSidebar}
              className="library-sidebar__toggle-tab"
              title={sidebarHidden ? 'Show Filter Sidebar' : 'Hide Filter Sidebar'}
              aria-label={sidebarHidden ? 'Show Filter Sidebar' : 'Hide Filter Sidebar'}
            >
              <SlidersHorizontal size={14} />
              <span>{sidebarHidden ? 'Filter' : 'Hide'}</span>
            </button>

            <div className="library-sidebar__card">
              <div className="library-sidebar__header">
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(v => !v)}
                  className="library-sidebar__mobile-toggle"
                  aria-expanded={mobileFiltersOpen}
                  aria-controls="library-sidebar-body"
                >
                  <div className="library-sidebar__title-wrap">
                    <Filter size={15} className="text-[var(--color-accent-1)]" />
                    <h3 className="library-sidebar__title">
                      Filter Archive {activeFilterCount > 0 ? `(${activeFilterCount})` : ''}
                    </h3>
                  </div>
                  <span className="library-sidebar__mobile-chevron">
                    {mobileFiltersOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </span>
                </button>

                <div className="library-sidebar__desktop-header">
                  <div className="library-sidebar__title-wrap">
                    <Filter size={15} className="text-[var(--color-accent-1)]" />
                    <h3 className="library-sidebar__title">Filter Archive</h3>
                  </div>
                </div>

                {activeFilterCount > 0 && (
                  <button
                    type="button"
                    onClick={clearAll}
                    className="library-sidebar__clear-btn"
                  >
                    Reset ({activeFilterCount})
                  </button>
                )}
              </div>

              {/* Collapsible Filter Groups (open by default on desktop, toggleable on mobile) */}
              <div
                id="library-sidebar-body"
                className={`library-sidebar__body ${mobileFiltersOpen ? 'library-sidebar__body--open' : ''}`}
              >

                {/* Filter Group: Research Genre (2-per-row wide tiles, top row by count + expandable) */}
                <div className="library-filter-group">
                  <AnimatePresence>
                    {!subbadgesRetracted && genreQ.length > 0 && (
                      <motion.div
                        initial={{ opacity: 0, x: 16, scale: 0.9 }}
                        animate={{ opacity: 1, x: 0, scale: 1 }}
                        exit={{ opacity: 0, x: 16, scale: 0.9 }}
                        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                        className="library-filter-group__subbadge"
                      >
                        <button
                          type="button"
                          onClick={() => setOpenSubbadge(prev => (prev === 'genre' ? null : 'genre'))}
                          className={`library-filter-group__subbadge-pill ${openSubbadge === 'genre' ? 'library-filter-group__subbadge-pill--open' : ''}`}
                          aria-expanded={openSubbadge === 'genre'}
                          title="Toggle active genre filters"
                        >
                          <AnimatePresence mode="popLayout" initial={false}>
                            <motion.span
                              key={genreQ.length}
                              initial={{ opacity: 0, y: -4, scale: 0.85 }}
                              animate={{ opacity: 1, y: 0, scale: 1 }}
                              exit={{ opacity: 0, y: 4, scale: 0.85 }}
                              transition={{ duration: 0.16 }}
                              style={{ display: 'inline-block' }}
                            >
                              {genreQ.length}x
                            </motion.span>
                          </AnimatePresence>
                        </button>
                        <AnimatePresence>
                          {openSubbadge === 'genre' && (
                            <motion.div
                              initial={{ opacity: 0, y: -4, scale: 0.95 }}
                              animate={{ opacity: 1, y: 0, scale: 1 }}
                              exit={{ opacity: 0, y: -4, scale: 0.95 }}
                              transition={{ duration: 0.18 }}
                              className="library-filter-group__subbadge-list"
                            >
                              {genreQ.map((g, idx) => (
                                <motion.span
                                  key={`sub-genre-${g}`}
                                  initial={{ opacity: 0, x: 10, scale: 0.92 }}
                                  animate={{ opacity: 1, x: 0, scale: 1 }}
                                  exit={{ opacity: 0, x: 10, scale: 0.92 }}
                                  transition={{ duration: 0.18, delay: idx * 0.045, ease: [0.16, 1, 0.3, 1] }}
                                  className="library-active-pill"
                                  title={g}
                                  onClick={() => toggleFilter('genre', g)}
                                >
                                  <span className="library-active-pill__text">{truncateWords(g)}</span>
                                </motion.span>
                              ))}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </motion.div>
                    )}
                  </AnimatePresence>
                  <div className="library-filter-group__header">
                    <Layers size={13} className="text-[var(--color-accent-1)]" />
                    <span>Research Genres</span>
                    <span className="library-filter-group__total">({sortedGenres.length})</span>
                  </div>
                  <div className="library-genre-grid">
                    {topRowGenres.map(g => {
                      const active = genreQ.some(val => val.toLowerCase() === g.toLowerCase())
                      const count = allPapers.filter(p => p.genre.toLowerCase() === g.toLowerCase()).length
                      const Icon = getGenreIcon(g)
                      return (
                        <button
                          key={g}
                          type="button"
                          onClick={() => toggleFilter('genre', g)}
                          className={`library-genre-tile ${active ? 'active' : ''}`}
                          title={`${g} (${count})`}
                        >
                          {Icon && <Icon size={20} strokeWidth={1.4} className="library-genre-tile__icon" />}
                          <span className="library-genre-tile__meta">
                            <span className="library-genre-tile__name">{g}</span>
                            <span className="library-genre-tile__count">
                              {count} {count === 1 ? 'paper' : 'papers'}
                            </span>
                          </span>
                        </button>
                      )
                    })}
                  </div>

                  <AnimatePresence initial={false}>
                    {showAllGenres && extraGenres.length > 0 && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                        style={{ overflow: 'hidden' }}
                      >
                        <div className="library-genre-grid" style={{ marginTop: '0.45rem' }}>
                          {extraGenres.map(g => {
                            const active = genreQ.some(val => val.toLowerCase() === g.toLowerCase())
                            const count = allPapers.filter(p => p.genre.toLowerCase() === g.toLowerCase()).length
                            const Icon = getGenreIcon(g)
                            return (
                              <button
                                key={g}
                                type="button"
                                onClick={() => toggleFilter('genre', g)}
                                className={`library-genre-tile ${active ? 'active' : ''}`}
                                title={`${g} (${count})`}
                              >
                                {Icon && <Icon size={20} strokeWidth={1.4} className="library-genre-tile__icon" />}
                                <span className="library-genre-tile__meta">
                                  <span className="library-genre-tile__name">{g}</span>
                                  <span className="library-genre-tile__count">
                                    {count} {count === 1 ? 'paper' : 'papers'}
                                  </span>
                                </span>
                              </button>
                            )
                          })}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {extraGenres.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setShowAllGenres(v => !v)}
                      className="library-filter-group__view-more-btn"
                    >
                      {showAllGenres ? (
                        <><span>Hide Genres</span><ChevronUp size={12} /></>
                      ) : (
                        <><span>Show All ({extraGenres.length} more)</span><ChevronDown size={12} /></>
                      )}
                    </button>
                  )}
                </div>

                {/* Filter Group: Publication Year (2000-2026 Dual/Single Range Slider) */}
                <div className="library-filter-group">
                  <AnimatePresence>
                    {!subbadgesRetracted && isYearFiltered && (
                      <motion.div
                        initial={{ opacity: 0, x: 16, scale: 0.9 }}
                        animate={{ opacity: 1, x: 0, scale: 1 }}
                        exit={{ opacity: 0, x: 16, scale: 0.9 }}
                        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                        className="library-filter-group__subbadge"
                      >
                        <button
                          type="button"
                          onClick={() => setOpenSubbadge(prev => (prev === 'year' ? null : 'year'))}
                          className={`library-filter-group__subbadge-pill ${openSubbadge === 'year' ? 'library-filter-group__subbadge-pill--open' : ''}`}
                          aria-expanded={openSubbadge === 'year'}
                          title="Toggle active year filter"
                        >
                          <AnimatePresence mode="popLayout" initial={false}>
                            <motion.span
                              key={yearFilterCount}
                              initial={{ opacity: 0, y: -4, scale: 0.85 }}
                              animate={{ opacity: 1, y: 0, scale: 1 }}
                              exit={{ opacity: 0, y: 4, scale: 0.85 }}
                              transition={{ duration: 0.16 }}
                              style={{ display: 'inline-block' }}
                            >
                              {yearFilterCount}x
                            </motion.span>
                          </AnimatePresence>
                        </button>
                        <AnimatePresence>
                          {openSubbadge === 'year' && (
                            <motion.div
                              initial={{ opacity: 0, y: -4, scale: 0.95 }}
                              animate={{ opacity: 1, y: 0, scale: 1 }}
                              exit={{ opacity: 0, y: -4, scale: 0.95 }}
                              transition={{ duration: 0.18 }}
                              className="library-filter-group__subbadge-list"
                            >
                              <span
                                className="library-active-pill"
                                onClick={() => {
                                  setSingleYearMode(false)
                                  setYearRange([MIN_YEAR, MAX_YEAR])
                                  setOpenSubbadge(null)
                                }}
                              >
                                <span>{singleYearMode ? yearRange[0] : `${yearRange[0]}–${yearRange[1]}`}</span>
                              </span>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </motion.div>
                    )}
                  </AnimatePresence>
                  <div className="library-filter-group__header">
                    <Calendar size={13} className="text-[var(--color-accent-2)]" />
                    <span>Publication Year</span>
                    <span className="library-filter-group__total">
                      {singleYearMode ? yearRange[0] : `${yearRange[0]}–${yearRange[1]}`}
                    </span>
                  </div>

                  <div
                    className={`library-year-slider ${singleYearMode ? 'library-year-slider--single' : ''}`}
                    onDoubleClick={() => {
                      setSingleYearMode(prev => {
                        const next = !prev
                        if (next) {
                          const mid = Math.round((yearRange[0] + yearRange[1]) / 2)
                          setYearRange([mid, mid])
                        } else {
                          setYearRange([MIN_YEAR, MAX_YEAR])
                        }
                        return next
                      })
                    }}
                    title="Double-click to switch between range and single-year slider"
                  >
                    {/* Floating Value Badges */}
                    <div className="library-year-slider__badges">
                      <span
                        className="library-year-slider__badge"
                        style={{ left: `${((yearRange[0] - MIN_YEAR) / (MAX_YEAR - MIN_YEAR)) * 100}%` }}
                      >
                        {yearRange[0]}
                      </span>
                      {!singleYearMode && yearRange[1] !== yearRange[0] && (
                        <span
                          className="library-year-slider__badge"
                          style={{ left: `${((yearRange[1] - MIN_YEAR) / (MAX_YEAR - MIN_YEAR)) * 100}%` }}
                        >
                          {yearRange[1]}
                        </span>
                      )}
                    </div>

                    <div className="library-year-slider__track">
                      <div
                        className="library-year-slider__fill"
                        style={
                          singleYearMode
                            ? {
                              left: `${((yearRange[0] - MIN_YEAR) / (MAX_YEAR - MIN_YEAR)) * 100}%`,
                              width: '0%',
                            }
                            : {
                              left: `${((yearRange[0] - MIN_YEAR) / (MAX_YEAR - MIN_YEAR)) * 100}%`,
                              width: `${((yearRange[1] - yearRange[0]) / (MAX_YEAR - MIN_YEAR)) * 100}%`,
                            }
                        }
                      />
                      <div className="library-year-slider__ticks" aria-hidden>
                        {[2000, 2006, 2013, 2020, 2026].map(t => (
                          <span
                            key={t}
                            className="library-year-slider__tick"
                            style={{ left: `${((t - MIN_YEAR) / (MAX_YEAR - MIN_YEAR)) * 100}%` }}
                          />
                        ))}
                      </div>
                    </div>

                    <input
                      type="range"
                      min={MIN_YEAR}
                      max={MAX_YEAR}
                      value={yearRange[0]}
                      onChange={e => {
                        const val = Number(e.target.value)
                        if (singleYearMode) {
                          setYearRange([val, val])
                        } else {
                          setYearRange([Math.min(val, yearRange[1]), yearRange[1]])
                        }
                      }}
                      className="library-year-slider__input"
                      aria-label="Start publication year"
                    />

                    {!singleYearMode && (
                      <input
                        type="range"
                        min={MIN_YEAR}
                        max={MAX_YEAR}
                        value={yearRange[1]}
                        onChange={e => {
                          const val = Number(e.target.value)
                          setYearRange([yearRange[0], Math.max(val, yearRange[0])])
                        }}
                        className="library-year-slider__input"
                        aria-label="End publication year"
                      />
                    )}
                  </div>

                  <div className="library-year-slider__labels">
                    <span>{MIN_YEAR}</span>
                    <span className="library-year-slider__hint">
                      {singleYearMode ? 'Double-click: Range' : 'Double-click: Single'}
                    </span>
                    <span>{MAX_YEAR}</span>
                  </div>
                </div>

                {/* Filter Group: Institutions (Max 5 by paper count + Show All) */}
                <div className="library-filter-group">
                  <AnimatePresence>
                    {!subbadgesRetracted && institutionQ.length > 0 && (
                      <motion.div
                        initial={{ opacity: 0, x: 16, scale: 0.9 }}
                        animate={{ opacity: 1, x: 0, scale: 1 }}
                        exit={{ opacity: 0, x: 16, scale: 0.9 }}
                        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                        className="library-filter-group__subbadge"
                      >
                        <button
                          type="button"
                          onClick={() => setOpenSubbadge(prev => (prev === 'institution' ? null : 'institution'))}
                          className={`library-filter-group__subbadge-pill ${openSubbadge === 'institution' ? 'library-filter-group__subbadge-pill--open' : ''}`}
                          aria-expanded={openSubbadge === 'institution'}
                          title="Toggle active institution filters"
                        >
                          <AnimatePresence mode="popLayout" initial={false}>
                            <motion.span
                              key={institutionQ.length}
                              initial={{ opacity: 0, y: -4, scale: 0.85 }}
                              animate={{ opacity: 1, y: 0, scale: 1 }}
                              exit={{ opacity: 0, y: 4, scale: 0.85 }}
                              transition={{ duration: 0.16 }}
                              style={{ display: 'inline-block' }}
                            >
                              {institutionQ.length}x
                            </motion.span>
                          </AnimatePresence>
                        </button>
                        <AnimatePresence>
                          {openSubbadge === 'institution' && (
                            <motion.div
                              initial={{ opacity: 0, y: -4, scale: 0.95 }}
                              animate={{ opacity: 1, y: 0, scale: 1 }}
                              exit={{ opacity: 0, y: -4, scale: 0.95 }}
                              transition={{ duration: 0.18 }}
                              className="library-filter-group__subbadge-list"
                            >
                              {institutionQ.map((i, idx) => (
                                <motion.span
                                  key={`sub-inst-${i}`}
                                  initial={{ opacity: 0, x: 10, scale: 0.92 }}
                                  animate={{ opacity: 1, x: 0, scale: 1 }}
                                  exit={{ opacity: 0, x: 10, scale: 0.92 }}
                                  transition={{ duration: 0.18, delay: idx * 0.045, ease: [0.16, 1, 0.3, 1] }}
                                  className="library-active-pill"
                                  title={i}
                                  onClick={() => toggleFilter('institution', i)}
                                >
                                  <span className="library-active-pill__text">{truncateWords(i)}</span>
                                </motion.span>
                              ))}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </motion.div>
                    )}
                  </AnimatePresence>
                  <div className="library-filter-group__header">
                    <Building2 size={13} className="text-[var(--color-accent-3)]" />
                    <span>Institution</span>
                    <span className="library-filter-group__total">({institutions.length})</span>
                  </div>
                  <div className="library-filter-options">
                    {visibleInstitutions.map(inst => {
                      const active = institutionQ.some(val => val.toLowerCase() === inst.toLowerCase())
                      return (
                        <button
                          key={inst}
                          type="button"
                          onClick={() => toggleFilter('institution', inst)}
                          className={`library-filter-option library-filter-option--institution ${active ? 'active' : ''}`}
                          title={inst}
                        >
                          <span className="library-filter-option__name library-filter-option__name--clamped">
                            {inst}
                          </span>
                        </button>
                      )
                    })}
                  </div>
                  {institutions.length > 5 && (
                    <button
                      type="button"
                      onClick={() => setShowAllInstitutions(v => !v)}
                      className="library-filter-group__view-more-btn"
                    >
                      {showAllInstitutions ? (
                        <><span>Show Less</span><ChevronUp size={12} /></>
                      ) : (
                        <><span>Show All ({institutions.length - 5} more)</span><ChevronDown size={12} /></>
                      )}
                    </button>
                  )}
                </div>

                {/* Filter Group: Keywords / Methodologies (Compact Search + Top 8) */}
                <div className="library-filter-group">
                  <AnimatePresence>
                    {!subbadgesRetracted && keywordQ.length > 0 && (
                      <motion.div
                        initial={{ opacity: 0, x: 16, scale: 0.9 }}
                        animate={{ opacity: 1, x: 0, scale: 1 }}
                        exit={{ opacity: 0, x: 16, scale: 0.9 }}
                        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                        className="library-filter-group__subbadge"
                      >
                        <button
                          type="button"
                          onClick={() => setOpenSubbadge(prev => (prev === 'keyword' ? null : 'keyword'))}
                          className={`library-filter-group__subbadge-pill ${openSubbadge === 'keyword' ? 'library-filter-group__subbadge-pill--open' : ''}`}
                          aria-expanded={openSubbadge === 'keyword'}
                          title="Toggle active keyword filters"
                        >
                          <AnimatePresence mode="popLayout" initial={false}>
                            <motion.span
                              key={keywordQ.length}
                              initial={{ opacity: 0, y: -4, scale: 0.85 }}
                              animate={{ opacity: 1, y: 0, scale: 1 }}
                              exit={{ opacity: 0, y: 4, scale: 0.85 }}
                              transition={{ duration: 0.16 }}
                              style={{ display: 'inline-block' }}
                            >
                              {keywordQ.length}x
                            </motion.span>
                          </AnimatePresence>
                        </button>
                        <AnimatePresence>
                          {openSubbadge === 'keyword' && (
                            <motion.div
                              initial={{ opacity: 0, y: -4, scale: 0.95 }}
                              animate={{ opacity: 1, y: 0, scale: 1 }}
                              exit={{ opacity: 0, y: -4, scale: 0.95 }}
                              transition={{ duration: 0.18 }}
                              className="library-filter-group__subbadge-list"
                            >
                              {keywordQ.map((k, idx) => (
                                <motion.span
                                  key={`sub-kw-${k}`}
                                  initial={{ opacity: 0, x: 10, scale: 0.92 }}
                                  animate={{ opacity: 1, x: 0, scale: 1 }}
                                  exit={{ opacity: 0, x: 10, scale: 0.92 }}
                                  transition={{ duration: 0.18, delay: idx * 0.045, ease: [0.16, 1, 0.3, 1] }}
                                  className="library-active-pill"
                                  title={k}
                                  onClick={() => toggleFilter('keyword', k)}
                                >
                                  <span className="library-active-pill__text">{truncateWords(k)}</span>
                                </motion.span>
                              ))}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </motion.div>
                    )}
                  </AnimatePresence>
                  <div className="library-filter-group__header">
                    <Tag size={13} className="text-[var(--color-accent-1)]" />
                    <span>Keywords & Methods</span>
                    <span className="library-filter-group__total">({allKeywords.length})</span>
                  </div>
                  <input
                    type="search"
                    value={keywordSearch}
                    onChange={e => setKeywordSearch(e.target.value)}
                    placeholder="Filter keywords..."
                    className="library-keyword-search"
                    aria-label="Filter keywords"
                  />
                  <div className="library-filter-options library-filter-options--pills">
                    {visibleKeywords.map(kw => {
                      const active = keywordQ.some(val => val.toLowerCase() === kw.toLowerCase())
                      return (
                        <KeywordPill
                          key={kw}
                          keyword={kw}
                          active={active}
                          onClick={() => toggleFilter('keyword', kw)}
                        />
                      )
                    })}
                  </div>
                  {!keywordSearch.trim() && filteredKeywords.length > 8 && (
                    <button
                      type="button"
                      onClick={() => setShowAllKeywords(v => !v)}
                      className="library-filter-group__view-more-btn"
                    >
                      {showAllKeywords ? (
                        <><span>Show Less</span><ChevronUp size={12} /></>
                      ) : (
                        <><span>Show All ({filteredKeywords.length - 8} more)</span><ChevronDown size={12} /></>
                      )}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </aside>

          {/* ==============================================================
              RIGHT AREA: Genre-by-Genre Rows
              ============================================================== */}
          <main className="library-main-content">
            {papersByGenre.size === 0 ? (
              <div className="library-empty">
                <h3>No Research Found</h3>
                <p>No publications match the active filters selected. Try clearing or expanding your filter criteria.</p>
                <button type="button" onClick={clearAll} className="library-empty__btn">
                  Reset All Filters
                </button>
              </div>
            ) : (
              Array.from(papersByGenre.entries()).map(([genreName, papersInGenre], genreIndex) => {
                const GenreIcon = getGenreIcon(genreName)
                const { isOverflowing, rows, getCardFlex } = getGenreRowLayout(papersInGenre, genreIndex)
                return (
                  <ScrollSection key={genreName} as="section" className="library-genre-section">
                    <div className="library-genre-section__header">
                      <div className="library-genre-section__title-wrap">
                        {GenreIcon && <GenreIcon size={20} strokeWidth={1.4} className="library-genre-section__icon" />}
                        <h2 className="library-genre-section__title">{genreName}</h2>
                        <span className="library-genre-section__count">
                          {papersInGenre.length} {papersInGenre.length === 1 ? 'Publication' : 'Publications'}
                        </span>
                      </div>
                    </div>

                    <GenreRowsContainer isOverflowing={isOverflowing}>
                      {rows.map((rowPapers, rowIdx) => (
                        <div key={rowIdx} className="library-genre-row">
                          {rowPapers.map((paper, cardIdx) => {
                            const flexWeight = getCardFlex(rowPapers.length, rowIdx, cardIdx)
                            return (
                              <div
                                key={paper.id}
                                className="library-genre-row__item"
                                style={flexWeight !== undefined ? { flex: `${flexWeight} 1 0%` } : undefined}
                              >
                                <PaperCard paper={paper} compact showGenre={false} showInstitution={false} />
                              </div>
                            )
                          })}
                        </div>
                      ))}
                    </GenreRowsContainer>
                  </ScrollSection>
                )
              })
            )}
          </main>
        </div>
      </div>
    </div>
  )
}

export default LibraryBrowse
