import React, { useRef, useState, useEffect, type ReactNode } from 'react'
import { motion, useInView, type Variants, type HTMLMotionProps } from 'framer-motion'
import { getEdgeVariants, type ClosestEdge } from './animations'

export interface ScrollSectionProps extends Omit<HTMLMotionProps<'section'>, 'variants'> {
  children: ReactNode
  variants?: Variants
  edge?: ClosestEdge
  viewportAmount?: number | 'some' | 'all'
  viewportMargin?: string
  className?: string
  as?: 'section' | 'div' | 'article' | 'aside'
  saveResources?: boolean
}

/**
 * ScrollSection combines Lenis smooth scrolling with dynamic Framer Motion reveal/hide effects.
 * It determines whether the section is above or below the viewport center (or closest edge)
 * so elements enter and exit visibly toward the closest screen edge.
 *
 * It dynamically toggles between 'visible' and 'hidden' as the user scrolls back and forth.
 * While hidden, it optimizes performance with pointer-events: none and will-change cleanup.
 */
export const ScrollSection: React.FC<ScrollSectionProps> = ({
  children,
  variants,
  edge = 'auto',
  viewportAmount = 0.12,
  viewportMargin = '-40px 0px -40px 0px',
  className = '',
  as = 'section',
  saveResources = true,
  style,
  ...rest
}) => {
  const ref = useRef<HTMLElement | null>(null)
  const [activeEdge, setActiveEdge] = useState<ClosestEdge>('bottom')

  // useInView dynamically responds as the user scrolls into and out of the section
  const isInView = useInView(ref, {
    margin: viewportMargin as any,
    amount: viewportAmount as any,
  })

  // Calculate the closest screen edge relative to the element's position
  useEffect(() => {
    if (edge !== 'auto') {
      setActiveEdge(edge)
      return
    }

    const calculateClosestEdge = () => {
      if (!ref.current) return
      const rect = ref.current.getBoundingClientRect()
      const windowHeight = window.innerHeight || document.documentElement.clientHeight

      const distTop = Math.abs(rect.top)
      const distBottom = Math.abs(windowHeight - rect.bottom)

      if (distTop <= distBottom) {
        setActiveEdge('top')
      } else {
        setActiveEdge('bottom')
      }
    }

    calculateClosestEdge()
    window.addEventListener('scroll', calculateClosestEdge, { passive: true })
    window.addEventListener('resize', calculateClosestEdge, { passive: true })

    return () => {
      window.removeEventListener('scroll', calculateClosestEdge)
      window.removeEventListener('resize', calculateClosestEdge)
    }
  }, [edge])

  // Resolve variants: custom variants, or dynamic edge variants
  const computedVariants = variants || getEdgeVariants(activeEdge)
  const Component = motion[as] as React.ElementType

  return (
    <Component
      ref={ref}
      initial="hidden"
      animate={isInView ? 'visible' : 'hidden'}
      variants={computedVariants}
      className={`scroll-section ${isInView ? 'is-in-view' : 'is-off-view'} ${className}`}
      style={{
        ...style,
        willChange: 'transform, opacity',
        pointerEvents: isInView ? 'auto' : 'none',
      }}
      {...rest}
    >
      {children}
    </Component>
  )
}

export default ScrollSection
