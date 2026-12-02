import { ArrowUpRight } from 'lucide-react'
import './Forgebytez.css'

export const FORGEBYTEZ_INFO = {
  name: 'forgebytez',
  forgePart: 'forge',
  bytezPart: 'bytez',
  city: 'Chittagong',
  url: 'https://forgebytez.pages.dev',
  email: 'hello@forgebytez.pages.dev',
  label: 'A project by',
} as const

interface ForgebytezBadgeProps {
  className?: string
  showLabel?: boolean
  showCity?: boolean
  variant?: 'dark' | 'light'
  withBackground?: boolean
}

export function ForgebytezBadge({
  className = '',
  showLabel = true,
  showCity = true,
  variant = 'dark',
  withBackground = true,
}: ForgebytezBadgeProps) {
  return (
    <div
      className={`forgebytez-badge forgebytez-badge--${variant} ${withBackground ? '' : 'forgebytez-badge--no-bg'
        } ${className}`.trim()}
    >
      {showLabel && <span className="forgebytez-badge__label">{FORGEBYTEZ_INFO.label}</span>}
      <a
        href={FORGEBYTEZ_INFO.url}
        target="_blank"
        rel="noopener noreferrer"
        className="forgebytez-badge__link"
      >
        <span className="forgebytez-badge__name">
          <strong className="forgebytez-badge__forge">{FORGEBYTEZ_INFO.forgePart}</strong>
          <span className="forgebytez-badge__bytez">
            {FORGEBYTEZ_INFO.bytezPart}
            <sup className="forgebytez-badge__tm">TM</sup>
          </span>
        </span>
        {showCity && <span className="forgebytez-badge__city">. {FORGEBYTEZ_INFO.city}</span>}
      </a>
    </div>
  )
}

export function ForgebytezLink({ className = '' }: { className?: string }) {
  return (
    <a
      href={FORGEBYTEZ_INFO.url}
      target="_blank"
      rel="noopener noreferrer"
      className={`forgebytez-inline-link ${className}`.trim()}
    >
      {FORGEBYTEZ_INFO.name}
    </a>
  )
}

export default ForgebytezBadge
