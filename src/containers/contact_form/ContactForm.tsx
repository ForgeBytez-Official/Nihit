import { useState } from 'react'
import {
  Mail,
  MapPin,
  Clock,
  FileUp,
  Copy,
  Check,
  ArrowUpRight,
} from 'lucide-react'
import { CONTACT_INFO, SITE_INFO } from '../../data/main_data'
import { FORGEBYTEZ_INFO } from '../../components/forgebytez/Forgebytez'
import { useToast } from '../../components/ui/Toast'
import './ContactForm.css'

export function ContactForm() {
  const [copied, setCopied] = useState(false)
  const { addToast } = useToast()

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_INFO.email)
      setCopied(true)
      addToast({
        title: 'Email copied',
        message: CONTACT_INFO.email,
        urgency: 'success',
      })
      setTimeout(() => setCopied(false), 2000)
    } catch {
      addToast({
        title: 'Could not copy email',
        urgency: 'warning',
      })
    }
  }

  return (
    <section
      className="contact"
      style={{
        padding: '1.75rem',
        borderRadius: 'var(--radius-lg)',
        border: '1px solid var(--border-default)',
        background: 'color-mix(in srgb, var(--bg-surface) 82%, transparent)',
        backdropFilter: 'blur(20px)',
        display: 'flex',
        flexDirection: 'column',
        gap: '1.35rem',
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
        <span className="contact__eyebrow">Direct Outreach</span>
        <h2 className="contact__title" style={{ fontSize: 'clamp(1.3rem, 2vw, 1.6rem)', margin: 0 }}>
          Reach the {SITE_INFO.name} team
        </h2>
        <p className="contact__description" style={{ margin: 0, fontSize: '0.9rem', lineHeight: 1.6 }}>
          Use our single official email below for paper submissions, institutional indexing, errata, or studio inquiries.
        </p>
      </div>

      {/* Primary Email Card */}
      <div
        style={{
          padding: '1.1rem 1.2rem',
          borderRadius: 'var(--radius-md)',
          border: '1px solid color-mix(in srgb, var(--color-accent-1) 28%, var(--border-default))',
          background: 'color-mix(in srgb, var(--color-accent-1) 5%, var(--bg-surface-elevated))',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.85rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', minWidth: 0 }}>
          <span className="contact__detail-icon" aria-hidden style={{ flexShrink: 0 }}>
            <Mail size={17} />
          </span>
          <div style={{ minWidth: 0 }}>
            <span className="contact__detail-label" style={{ display: 'block' }}>
              Official Email
            </span>
            <span
              style={{
                display: 'block',
                fontFamily: 'var(--font-subtitle)',
                fontWeight: 600,
                fontSize: '0.9rem',
                color: 'var(--text-primary)',
                wordBreak: 'break-all',
              }}
            >
              {CONTACT_INFO.email}
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
          <a
            href={`mailto:${CONTACT_INFO.email}?subject=${encodeURIComponent('Inquiry — Nihit Archive')}`}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.35rem',
              padding: '0.45rem 0.9rem',
              borderRadius: 'var(--radius-pill)',
              background: 'var(--color-accent-1)',
              color: '#FFFFFF',
              fontFamily: 'var(--font-subtitle)',
              fontSize: '0.78rem',
              fontWeight: 600,
              textDecoration: 'none',
            }}
          >
            <span>Send Email</span>
            <ArrowUpRight size={13} />
          </a>

          <button
            type="button"
            onClick={handleCopy}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.35rem',
              padding: '0.45rem 0.85rem',
              borderRadius: 'var(--radius-pill)',
              border: '1px solid var(--border-default)',
              background: 'var(--bg-surface)',
              color: 'var(--text-primary)',
              fontFamily: 'var(--font-subtitle)',
              fontSize: '0.78rem',
              fontWeight: 500,
              cursor: 'pointer',
            }}
          >
            {copied ? <Check size={13} style={{ color: 'var(--color-accent-2)' }} /> : <Copy size={13} />}
            <span>{copied ? 'Copied' : 'Copy Address'}</span>
          </button>
        </div>
      </div>

      {/* Compact Details */}
      <ul className="contact__details" style={{ margin: 0, gap: '0.75rem' }}>
        <li className="contact__detail">
          <span className="contact__detail-icon" aria-hidden>
            <MapPin size={16} />
          </span>
          <div>
            <span className="contact__detail-label">Studio &amp; Location</span>
            <span className="contact__detail-value">
              {FORGEBYTEZ_INFO.city}, {SITE_INFO.location}
            </span>
          </div>
        </li>
        <li className="contact__detail">
          <span className="contact__detail-icon" aria-hidden>
            <Clock size={16} />
          </span>
          <div>
            <span className="contact__detail-label">Response Time</span>
            <span className="contact__detail-value">24 to 48 business hours</span>
          </div>
        </li>
        <li className="contact__detail">
          <span className="contact__detail-icon" aria-hidden>
            <FileUp size={16} />
          </span>
          <div>
            <span className="contact__detail-label">Paper Review</span>
            <span className="contact__detail-value">Assessed within 5 business days</span>
          </div>
        </li>
      </ul>
    </section>
  )
}

export default ContactForm
