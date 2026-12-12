import React, { useState, useMemo, useRef } from 'react'
import {
  FileText,
  ExternalLink,
  Download,
  ChevronUp,
  ChevronDown,
  Eye,
  ZoomIn,
  ZoomOut,
  Maximize,
} from 'lucide-react'
import { PDFViewer, createLayout, type EmbedPdfViewerElement } from '@embedpdf/viewer-react'
import './PdfPreview.css'

export interface PdfPreviewProps {
  pdfUrl?: string
  paperTitle?: string
  isOpen: boolean
  onToggle: () => void
  onDownload?: () => void
}

/**
 * PdfPreview Sidebar / Drawer component
 * Modeled after the Library page's Filter Archive drawer with outset toggle tab,
 * sticky positioning, and a custom-themed `@embedpdf/viewer-react` PDF canvas
 * with all stock toolbars/chrome removed.
 */
export const PdfPreview: React.FC<PdfPreviewProps> = ({
  pdfUrl,
  paperTitle = 'Research Paper',
  isOpen,
  onToggle,
  onDownload,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false)
  const viewerRef = useRef<EmbedPdfViewerElement | null>(null)

  // Empty layout removes all stock toolbars, panels, and tabs from @embedpdf/viewer-react
  const emptyLayout = useMemo(() => createLayout(), [])

  const handleOpenExternal = () => {
    if (pdfUrl) {
      window.open(pdfUrl, '_blank', 'noopener,noreferrer')
    }
  }

  const runViewerCommand = (commandId: string) => {
    try {
      const el = viewerRef.current as any
      el?.viewer?.commands?.execute?.(commandId)
    } catch {
      // Ignore if viewer is still initializing
    }
  }

  return (
    <aside className="pdf-preview-sidebar">
      {/* Outset toggle button sticking to the right edge of the sidebar */}
      <button
        type="button"
        onClick={onToggle}
        className="pdf-preview-sidebar__toggle-tab"
        title={isOpen ? 'Hide PDF Preview' : 'Show PDF Preview'}
        aria-label={isOpen ? 'Hide PDF Preview' : 'Show PDF Preview'}
      >
        <FileText size={14} />
        <span>{isOpen ? 'Hide PDF' : 'PDF Preview'}</span>
      </button>

      <div className="pdf-preview-sidebar__card" data-lenis-prevent>
        {/* Header */}
        <div className="pdf-preview-sidebar__header">
          {/* Mobile Accordion Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen(v => !v)}
            className="pdf-preview-sidebar__mobile-toggle"
            aria-expanded={mobileOpen}
          >
            <div className="pdf-preview-sidebar__title-wrap">
              <FileText size={16} className="text-[var(--color-accent-1)]" />
              <h3 className="pdf-preview-sidebar__title">Original PDF</h3>
            </div>
            <span className="text-[var(--text-muted)]">
              {mobileOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </span>
          </button>

          {/* Desktop Header */}
          <div className="pdf-preview-sidebar__desktop-header">
            <div className="pdf-preview-sidebar__title-wrap">
              <FileText size={16} className="text-[var(--color-accent-1)]" />
              <h3 className="pdf-preview-sidebar__title">Original PDF</h3>
            </div>
          </div>

          <div className="pdf-preview-sidebar__actions">
            {pdfUrl && (
              <>
                <button
                  type="button"
                  onClick={() => runViewerCommand('zoom:out')}
                  className="pdf-preview-sidebar__action-btn"
                  title="Zoom Out"
                  aria-label="Zoom Out"
                >
                  <ZoomOut size={14} />
                </button>
                <button
                  type="button"
                  onClick={() => runViewerCommand('zoom:fit-width')}
                  className="pdf-preview-sidebar__action-btn"
                  title="Fit Width"
                  aria-label="Fit Width"
                >
                  <Maximize size={13} />
                </button>
                <button
                  type="button"
                  onClick={() => runViewerCommand('zoom:in')}
                  className="pdf-preview-sidebar__action-btn"
                  title="Zoom In"
                  aria-label="Zoom In"
                >
                  <ZoomIn size={14} />
                </button>
                <button
                  type="button"
                  onClick={handleOpenExternal}
                  className="pdf-preview-sidebar__action-btn"
                  title="Open PDF in new tab"
                  aria-label="Open PDF in new tab"
                >
                  <ExternalLink size={14} />
                </button>
              </>
            )}
            {onDownload && (
              <button
                type="button"
                onClick={onDownload}
                className="pdf-preview-sidebar__action-btn"
                title="Download PDF"
                aria-label="Download PDF"
              >
                <Download size={14} />
              </button>
            )}
          </div>
        </div>

        {/* Custom-themed Viewer Body (Open on desktop; accordion toggle on mobile) */}
        <div
          className={`pdf-preview-sidebar__viewer-wrap pdf-preview-sidebar__body ${
            mobileOpen ? 'pdf-preview-sidebar__body--open' : ''
          }`}
        >
          {pdfUrl ? (
            <PDFViewer
              elementRef={viewerRef}
              src={pdfUrl}
              layout={emptyLayout}
              theme={{ preference: 'light' }}
              style={{ width: '100%', height: '100%' }}
              className="pdf-preview-embedpdf"
              aria-label={paperTitle}
            />
          ) : (
            <div className="pdf-preview-sidebar__empty">
              <Eye size={24} className="text-[var(--text-muted)]" />
              <p>No PDF file available for this paper.</p>
            </div>
          )}
        </div>
      </div>
    </aside>
  )
}

export default PdfPreview
