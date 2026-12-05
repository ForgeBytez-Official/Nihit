import React, { useState, useCallback, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  Info,
  Sparkles,
  X,
} from 'lucide-react'
import type { ToastItem, ToastUrgency } from './toastTypes'
import { ToastContext } from './useToast'
import './Toast.css'

const DEFAULT_DURATION = 3800

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastItem[]>([])
  const toastsRef = useRef<ToastItem[]>([])
  toastsRef.current = toasts
  const [pausedIds, setPausedIds] = useState<Set<string>>(new Set())
  const [subHidingIds, setSubHidingIds] = useState<Set<string>>(new Set())
  const timersRef = useRef<Map<string, { timer: ReturnType<typeof setTimeout>; remaining: number; startedAt: number }>>(new Map())
  const lastTriggerRef = useRef<{ key: string; time: number } | null>(null)

  const finalizeRemove = useCallback((id: string) => {
    const entry = timersRef.current.get(id)
    if (entry) {
      clearTimeout(entry.timer)
      timersRef.current.delete(id)
    }
    setPausedIds(prev => {
      if (!prev.has(id)) return prev
      const next = new Set(prev)
      next.delete(id)
      return next
    })
    setSubHidingIds(prev => {
      if (!prev.has(id)) return prev
      const next = new Set(prev)
      next.delete(id)
      return next
    })
    setToasts(prev => prev.filter(t => t.id !== id))
  }, [])

  const removeToast = useCallback(
    (id: string) => {
      const target = toastsRef.current.find(t => t.id === id)
      if (target && (target.count ?? 1) > 1) {
        setSubHidingIds(prev => new Set(prev).add(id))
        setTimeout(() => finalizeRemove(id), 200)
        return
      }
      finalizeRemove(id)
    },
    [finalizeRemove]
  )

  const scheduleRemoval = useCallback(
    (id: string, delay: number) => {
      const existing = timersRef.current.get(id)
      if (existing) clearTimeout(existing.timer)
      const timer = setTimeout(() => {
        removeToast(id)
      }, delay)
      timersRef.current.set(id, { timer, remaining: delay, startedAt: Date.now() })
    },
    [removeToast]
  )

  const pauseToast = useCallback((id: string) => {
    const entry = timersRef.current.get(id)
    if (!entry) return
    clearTimeout(entry.timer)
    const elapsed = Date.now() - entry.startedAt
    const remaining = Math.max(400, entry.remaining - elapsed)
    timersRef.current.set(id, { ...entry, remaining })
    setPausedIds(prev => new Set(prev).add(id))
  }, [])

  const resumeToast = useCallback(
    (id: string) => {
      const entry = timersRef.current.get(id)
      if (!entry) return
      setPausedIds(prev => {
        const next = new Set(prev)
        next.delete(id)
        return next
      })
      scheduleRemoval(id, entry.remaining)
    },
    [scheduleRemoval]
  )

  const addToast = useCallback(
    (toastInput: Omit<ToastItem, 'id'> | string): string => {
      const parsed: Omit<ToastItem, 'id'> =
        typeof toastInput === 'string'
          ? { title: toastInput, urgency: 'info', durationMs: DEFAULT_DURATION }
          : { urgency: 'info', durationMs: DEFAULT_DURATION, ...toastInput }

      const key = `${parsed.title}::${parsed.message || ''}`
      const now = Date.now()
      const existing = toastsRef.current.find(
        t => t.title === parsed.title && (t.message || '') === (parsed.message || '')
      )

      // Guard against accidental double-fire within 150ms from a single click
      if (lastTriggerRef.current && lastTriggerRef.current.key === key && now - lastTriggerRef.current.time < 150) {
        return existing?.id ?? ''
      }
      lastTriggerRef.current = { key, time: now }

      if (existing) {
        const nextCount = (existing.count ?? 1) + 1
        setToasts(prev =>
          prev.map(t => (t.id === existing.id ? { ...t, count: nextCount } : t))
        )
        scheduleRemoval(existing.id, existing.durationMs ?? DEFAULT_DURATION)
        return existing.id
      }

      const id = Math.random().toString(36).substring(2, 9)
      const newToast: ToastItem = { id, count: 1, ...parsed }

      setToasts(prev => [...prev.slice(-2), newToast])

      scheduleRemoval(id, newToast.durationMs ?? DEFAULT_DURATION)
      return id
    },
    [scheduleRemoval]
  )

  const clearAll = useCallback(() => {
    timersRef.current.forEach(entry => clearTimeout(entry.timer))
    timersRef.current.clear()
    setPausedIds(new Set())
    setToasts([])
  }, [])

  // Global auto-toast support for any button/link with data-toast="..."
  useEffect(() => {
    const handleGlobalToastClick = (e: MouseEvent) => {
      const target = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-toast]')
      if (!target) return
      const title = target.getAttribute('data-toast')
      if (!title) return
      const message = target.getAttribute('data-toast-message') || undefined
      const urgency = (target.getAttribute('data-toast-urgency') as ToastUrgency | null) || 'info'
      addToast({ title, message, urgency })
    }
    document.addEventListener('click', handleGlobalToastClick)
    return () => document.removeEventListener('click', handleGlobalToastClick)
  }, [addToast])

  return (
    <ToastContext.Provider value={{ toasts, addToast, removeToast, clearAll }}>
      {children}
      <ToastContainer
        toasts={toasts}
        pausedIds={pausedIds}
        subHidingIds={subHidingIds}
        onDismiss={removeToast}
        onPause={pauseToast}
        onResume={resumeToast}
      />
    </ToastContext.Provider>
  )
}

const renderUrgencyIcon = (urgency: ToastUrgency) => {
  switch (urgency) {
    case 'success':
      return <CheckCircle2 size={15} />
    case 'warning':
      return <AlertTriangle size={15} />
    case 'urgent':
      return <AlertCircle size={15} />
    case 'mode':
      return <Sparkles size={15} />
    case 'info':
    default:
      return <Info size={15} />
  }
}

interface ToastContainerProps {
  toasts: ToastItem[]
  pausedIds?: Set<string>
  subHidingIds?: Set<string>
  onDismiss: (id: string) => void
  onPause?: (id: string) => void
  onResume?: (id: string) => void
}

export const ToastContainer: React.FC<ToastContainerProps> = ({
  toasts,
  pausedIds,
  subHidingIds,
  onDismiss,
  onPause,
  onResume,
}) => {
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 768px)').matches : false
  )
  const [exitDirs, setExitDirs] = useState<Record<string, 'left' | 'right'>>({})

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 768px)')
    const onChange = (e: MediaQueryListEvent) => setIsMobile(e.matches)
    setIsMobile(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && toasts.length > 0) {
        toasts.forEach(t => onDismiss(t.id))
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [toasts, onDismiss])

  return (
    <div className="toast-viewport" aria-live="polite" aria-atomic="true">
      <AnimatePresence>
        {toasts.map(toast => {
          const urgency = toast.urgency || 'info'
          const hasSubtitle = Boolean(toast.message)
          const isPaused = pausedIds?.has(toast.id) ?? false
          const durationSec = (toast.durationMs ?? DEFAULT_DURATION) / 1000
          const exitDir = exitDirs[toast.id] ?? 'right'
          const exitDistance = isMobile ? 280 : 420

          const count = toast.count ?? 1

          return (
            <motion.div
              key={toast.id}
              layout="position"
              drag="x"
              dragConstraints={{ left: -240, right: 240 }}
              dragElastic={0.2}
              dragSnapToOrigin
              whileDrag={{ scale: 0.99 }}
              onDragEnd={(_, info) => {
                if (info.offset.x < -55 || info.velocity.x < -250) {
                  setExitDirs(prev => ({ ...prev, [toast.id]: 'left' }))
                  requestAnimationFrame(() => onDismiss(toast.id))
                } else if (info.offset.x > 55 || info.velocity.x > 250) {
                  setExitDirs(prev => ({ ...prev, [toast.id]: 'right' }))
                  requestAnimationFrame(() => onDismiss(toast.id))
                }
              }}
              onMouseEnter={() => onPause?.(toast.id)}
              onMouseLeave={() => onResume?.(toast.id)}
              initial={
                isMobile
                  ? { opacity: 0, y: 54, scale: 0.94 }
                  : { opacity: 0, x: '-36vw', scale: 0.94 }
              }
              animate={{
                opacity: 1,
                x: 0,
                y: 0,
                scale: 1,
              }}
              exit={{
                opacity: 0,
                x: exitDir === 'left' ? -exitDistance : exitDistance,
                scale: 0.96,
                transition: {
                  duration: isMobile ? 0.45 : 0.72,
                  ease: [0.22, 1, 0.36, 1],
                },
              }}
              transition={{
                duration: 0.65,
                ease: [0.16, 1, 0.3, 1],
                layout: { duration: 0.35, ease: [0.16, 1, 0.3, 1] },
              }}
              className={`toast-item toast-item--${urgency} ${
                hasSubtitle ? 'toast-item--expanded' : 'toast-item--compact'
              } ${isPaused ? 'toast-item--paused' : ''}`}
            >
              <AnimatePresence>
                {count > 1 && !(subHidingIds?.has(toast.id) ?? false) && (
                  <motion.span
                    key="sub-count"
                    initial={{ opacity: 0, x: 22, scale: 0.88 }}
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    exit={{ opacity: 0, x: 22, scale: 0.88 }}
                    transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                    className="toast-item__sub-badge"
                  >
                    {count}x
                  </motion.span>
                )}
              </AnimatePresence>

              <div className="toast-item__icon-bubble">
                {renderUrgencyIcon(urgency)}
              </div>

              <div className="toast-item__content">
                <span className="toast-item__title">{toast.title}</span>
                {hasSubtitle && (
                  <span className="toast-item__message">{toast.message}</span>
                )}
              </div>

              {toast.action && (
                <button
                  type="button"
                  className="toast-item__action"
                  onClick={() => {
                    toast.action?.onClick()
                    onDismiss(toast.id)
                  }}
                >
                  {toast.action.label}
                </button>
              )}

              <button
                type="button"
                className="toast-item__close"
                onClick={() => onDismiss(toast.id)}
                aria-label="Dismiss notification"
              >
                <X size={13} />
              </button>

              <svg className="toast-item__ring" aria-hidden>
                <rect
                  x="1"
                  y="1"
                  width="calc(100% - 2px)"
                  height="calc(100% - 2px)"
                  rx="22"
                  ry="22"
                  pathLength={100}
                  className="toast-item__ring-rect"
                  style={{ animationDuration: `${durationSec}s` }}
                />
              </svg>
            </motion.div>
          )
        })}
      </AnimatePresence>
    </div>
  )
}
