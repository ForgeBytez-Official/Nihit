import React, { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import './ElementsDesign.css'

export function getCardCornerRadius(
  rowIdx: number,
  cardIdx: number,
  rowLength: number,
  totalRows: number,
): string {
  if (totalRows === 1 && rowLength === 1) {
    return '22px 6px 22px 6px'
  }

  const isFirstRow = rowIdx === 0
  const isLastRow = rowIdx === totalRows - 1
  const isFirstCol = cardIdx === 0
  const isLastCol = cardIdx === rowLength - 1

  const R = '22px'
  const E = '6px'

  const tl = isFirstRow && isFirstCol ? R : E
  const tr = isFirstRow && isLastCol ? R : E
  const br = isLastRow && isLastCol ? R : E
  const bl = isLastRow && isFirstCol ? R : E

  return `${tl} ${tr} ${br} ${bl}`
}

export function getCardRowLayout<T>(items: T[], seed = 0, maxPerRow = 4) {
  const isOverflowing = items.length > maxPerRow * 2
  const splitAt = isOverflowing ? Math.ceil(items.length / 2) : maxPerRow
  const rows = [items.slice(0, splitAt), items.slice(splitAt)].filter(r => r.length > 0)

  const getCardFlex = (rowLength: number, rowIdx: number, cardIdx: number): number | undefined => {
    if (isOverflowing || rowLength >= maxPerRow) return undefined
    if (rowLength === 2) {
      const flip = (seed + rowIdx) % 2 === 1
      return cardIdx === (flip ? 1 : 0) ? 1.35 : 1
    }
    if (rowLength === 3) {
      const wideIdx = (seed + rowIdx) % 3
      return cardIdx === wideIdx ? 1.3 : 1
    }
    return 1
  }

  return { isOverflowing, rows, getCardFlex }
}

interface CardDesignProps {
  children: React.ReactNode
  className?: string
  style?: React.CSSProperties
  to?: string
  cornerRadius?: string
  title?: string
}

export function CardDesign({
  children,
  className = '',
  style,
  to,
  cornerRadius,
  title,
}: CardDesignProps) {
  const mergedStyle: React.CSSProperties = {
    ...(cornerRadius ? ({ '--card-radius': cornerRadius } as React.CSSProperties) : {}),
    ...style,
  }

  if (to) {
    return (
      <Link to={to} className={`nihit-card ${className}`} style={mergedStyle} title={title}>
        {children}
      </Link>
    )
  }

  return (
    <div className={`nihit-card ${className}`} style={mergedStyle} title={title}>
      {children}
    </div>
  )
}

interface CardGridProps<T> {
  items: T[]
  renderItem: (item: T, cornerRadius: string, rowIdx: number, cardIdx: number) => React.ReactNode
  seed?: number
  maxPerRow?: number
  className?: string
  asymmetric?: boolean
}

export function CardGrid<T>({
  items,
  renderItem,
  seed = 0,
  maxPerRow = 4,
  className = '',
  asymmetric = true,
}: CardGridProps<T>) {
  const { isOverflowing, rows, getCardFlex } = getCardRowLayout(items, seed, maxPerRow)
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
  }, [items])

  return (
    <div
      className={`nihit-card-rows-wrap ${canScrollLeft ? 'has-scroll-left' : ''} ${canScrollRight ? 'has-scroll-right' : ''} ${className}`}
    >
      <div
        ref={scrollRef}
        className={`nihit-card-rows ${isOverflowing ? 'nihit-card-rows--overflow' : ''}`}
        data-lenis-prevent={isOverflowing ? 'true' : undefined}
      >
        {rows.map((rowItems, rowIdx) => (
          <div key={rowIdx} className="nihit-card-row">
            {rowItems.map((item, cardIdx) => {
              const flexWeight = asymmetric ? getCardFlex(rowItems.length, rowIdx, cardIdx) : 1
              const radius = getCardCornerRadius(rowIdx, cardIdx, rowItems.length, rows.length)
              return (
                <div
                  key={cardIdx}
                  className="nihit-card-row__item"
                  style={flexWeight !== undefined ? { flex: `${flexWeight} 1 0%` } : undefined}
                >
                  {renderItem(item, radius, rowIdx, cardIdx)}
                </div>
              )
            })}
          </div>
        ))}
      </div>
    </div>
  )
}



export function getButtonCornerRadius(
  rowIdx: number,
  btnIdx: number,
  rowLength: number,
  totalRows: number,
): string {
  if (totalRows === 1 && rowLength === 1) {
    return '18px 5px 18px 5px'
  }

  const isFirstRow = rowIdx === 0
  const isLastRow = rowIdx === totalRows - 1
  const isFirstCol = btnIdx === 0
  const isLastCol = btnIdx === rowLength - 1

  const R = '18px'
  const E = '5px'

  const tl = isFirstRow && isFirstCol ? R : E
  const tr = isFirstRow && isLastCol ? R : E
  const br = isLastRow && isLastCol ? R : E
  const bl = isLastRow && isFirstCol ? R : E

  return `${tl} ${tr} ${br} ${bl}`
}

export type ButtonDesignVariant = 'primary' | 'secondary' | 'ghost' | 'danger'
export type ButtonDesignSize = 'sm' | 'md' | 'lg'

export interface ButtonDesignProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonDesignVariant
  size?: ButtonDesignSize
  cornerRadius?: string
  to?: string
  href?: string
  target?: string
  rel?: string
  leftIcon?: React.ReactNode
  rightIcon?: React.ReactNode
}

export function ButtonDesign({
  variant = 'primary',
  size = 'md',
  cornerRadius,
  to,
  href,
  target,
  rel,
  leftIcon,
  rightIcon,
  className = '',
  style,
  children,
  type = 'button',
  ...rest
}: ButtonDesignProps) {
  const mergedStyle: React.CSSProperties = {
    ...(cornerRadius ? ({ '--btn-radius': cornerRadius } as React.CSSProperties) : {}),
    ...style,
  }

  const classes = `nihit-btn nihit-btn--${variant} nihit-btn--${size} ${className}`.trim()

  if (to) {
    return (
      <Link to={to} className={classes} style={mergedStyle} title={rest.title} aria-label={rest['aria-label']}>
        {leftIcon}
        {children}
        {rightIcon}
      </Link>
    )
  }

  if (href) {
    return (
      <a href={href} target={target} rel={rel} className={classes} style={mergedStyle} title={rest.title} aria-label={rest['aria-label']}>
        {leftIcon}
        {children}
        {rightIcon}
      </a>
    )
  }

  return (
    <button type={type} className={classes} style={mergedStyle} {...rest}>
      {leftIcon}
      {children}
      {rightIcon}
    </button>
  )
}

export function ButtonGroup({
  children,
  direction = 'row',
  className = '',
}: {
  children: React.ReactNode
  direction?: 'row' | 'column'
  className?: string
}) {
  const items = React.Children.toArray(children).filter(Boolean)
  const total = items.length

  return (
    <div className={`nihit-btn-group nihit-btn-group--${direction} ${className}`.trim()}>
      {items.map((child, idx) => {
        if (!React.isValidElement<ButtonDesignProps>(child)) return child
        const radius =
          direction === 'row'
            ? getButtonCornerRadius(0, idx, total, 1)
            : getButtonCornerRadius(idx, 0, 1, total)
        return React.cloneElement(child, {
          cornerRadius: child.props.cornerRadius ?? radius,
        })
      })}
    </div>
  )
}

export default ButtonDesign
