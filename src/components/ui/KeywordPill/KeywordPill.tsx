import { Link } from 'react-router-dom'
import './KeywordPill.css'

interface KeywordPillProps {
  keyword: string
  to?: string
  active?: boolean
  onClick?: () => void
  title?: string
}

export function KeywordPill({ keyword, to, active = false, onClick, title }: KeywordPillProps) {
  const className = `keyword-pill ${active ? 'active' : ''}`

  if (to) {
    return (
      <Link to={to} className={className} title={title || `Find papers tagged "${keyword}"`}>
        #{keyword}
      </Link>
    )
  }

  return (
    <button
      type="button"
      onClick={onClick}
      className={className}
      title={title || keyword}
    >
      #{keyword}
    </button>
  )
}
