import { useEffect, useRef, useState, useCallback } from 'react'
import { clearCache, prepareWithSegments, layoutNextLine } from '@chenglou/pretext'
import type { PreparedTextWithSegments, LayoutCursor } from '@chenglou/pretext'
import { getBallRadius } from '@/components/dom/GhostBall'

const BLURB = `
  Hey, I'm John. I've spent the last ten years building React applications, leading frontend teams, 
  and occasionally convincing designers I'm one of them. When I'm not writing code I'm building 
  tube amplifiers, guitar pedals, and recording equipment from scratch.
`

const FONT_FAMILY = "'Space Mono', ui-monospace, SFMono-Regular, Menlo, monospace"
const getFont = (fontSize: number) => `${fontSize}px ${FONT_FAMILY}`

interface TextSize {
  fontSize: number
  lineHeight: number
}

const TEXT_SIZES: TextSize[] = [
  { fontSize: 18, lineHeight: 30 },
  { fontSize: 18, lineHeight: 25 },
  { fontSize: 16, lineHeight: 22 },
  { fontSize: 14, lineHeight: 19 },
  { fontSize: 12, lineHeight: 16 },
]
const BALL_PADDING = 12
const MIN_SLOT_WIDTH = 40
const MAX_TEXT_WIDTH = 560
const SIDE_MARGIN = 24

const SHORT_VIEWPORT_HEIGHT = 700
const TOP_FRAC = 0.35
const SHORT_TOP_FRAC = 0.25
const MIN_TOP = 76
const NAV_CLEARANCE = 88
const DESKTOP_WIDTH = 768

interface IntroBlurbProps {
  ballPosRef: React.MutableRefObject<{ x: number; y: number }>
  containerRef: React.RefObject<HTMLDivElement | null>
}

interface RenderedLine {
  text: string
  x: number
  y: number
}

// Returns the horizontal interval the circle blocks for a given line band, or null if no overlap.
const circleInterval = (
  cx: number,
  cy: number,
  r: number,
  bandTop: number,
  bandBottom: number,
  hPad: number,
  vPad: number,
): { left: number; right: number } | null => {
  if (bandTop - vPad >= cy + r || bandBottom + vPad <= cy - r) return null
  const clampedCy = Math.max(bandTop - vPad, Math.min(cy, bandBottom + vPad))
  const dy = Math.abs(cy - clampedCy)
  if (dy >= r) return null
  const dx = Math.sqrt(r * r - dy * dy)
  return { left: cx - dx - hPad, right: cx + dx + hPad }
}

// Carves a blocked interval out of a base interval, returning remaining viable slots.
const carveSlots = (
  base: { left: number; right: number },
  blocked: { left: number; right: number } | null,
): Array<{ left: number; right: number }> => {
  if (!blocked) return [base]
  const slots: Array<{ left: number; right: number }> = []
  if (blocked.left > base.left) slots.push({ left: base.left, right: Math.min(blocked.left, base.right) })
  if (blocked.right < base.right) slots.push({ left: Math.max(blocked.right, base.left), right: base.right })
  return slots.filter((s) => s.right - s.left >= MIN_SLOT_WIDTH)
}

interface TextColumn {
  left: number
  width: number
  top: number
  bottom: number
}

interface Ball {
  x: number
  y: number
  r: number
}

const layoutBlurb = (prepared: PreparedTextWithSegments, column: TextColumn, lineHeight: number, ball: Ball) => {
  const lines: RenderedLine[] = []
  let cursor: LayoutCursor = { segmentIndex: 0, graphemeIndex: 0 }

  for (let y = column.top; y <= column.bottom + lineHeight; y += lineHeight) {
    const lineTop = y - lineHeight * 0.8
    const lineBottom = y + lineHeight * 0.2

    // Compute which horizontal interval the ball blocks for this line band
    const blocked = circleInterval(ball.x, ball.y, ball.r, lineTop, lineBottom, 4, 4)

    // Carve it out to get the slots text can occupy on this line
    const base = { left: column.left, right: column.left + column.width }

    // Flow text into each available slot on this line, left to right
    for (const slot of carveSlots(base, blocked)) {
      const line = layoutNextLine(prepared, cursor, slot.right - slot.left)
      if (line === null) return { lines, isComplete: true }
      if (blocked && line.end.graphemeIndex > 0) continue
      lines.push({ text: line.text, x: slot.left, y })
      cursor = line.end
    }
  }

  return { lines, isComplete: layoutNextLine(prepared, cursor, column.width) === null }
}

const fitsAroundBall = (
  prepared: PreparedTextWithSegments,
  column: TextColumn,
  { fontSize, lineHeight }: TextSize,
  r: number,
  limit: number,
) => {
  for (let y = column.top - r; y <= limit + r; y += lineHeight / 2) {
    for (let x = column.left; x <= column.left + column.width; x += column.width / 8) {
      const { lines, isComplete } = layoutBlurb(prepared, column, lineHeight, { x, y, r })
      if (!isComplete || lines[lines.length - 1].y - fontSize + lineHeight > limit) return false
    }
  }
  return true
}

export default function IntroBlurb({ ballPosRef, containerRef }: IntroBlurbProps) {
  const preparedRef = useRef<PreparedTextWithSegments[]>([])
  const sizeIndexRef = useRef(0)
  const [lines, setLines] = useState<RenderedLine[]>([])
  const [textSize, setTextSize] = useState(TEXT_SIZES[0])
  const rafRef = useRef<number | null>(null)
  const lastBallXRef = useRef(-999)
  const lastBallYRef = useRef(-999)

  const getColumn = useCallback((): TextColumn | null => {
    if (!containerRef.current) return null
    const rect = containerRef.current.getBoundingClientRect()
    const width = Math.min(MAX_TEXT_WIDTH, rect.width - SIDE_MARGIN * 2)
    const topOffset =
      rect.height < SHORT_VIEWPORT_HEIGHT ? Math.max(MIN_TOP, rect.height * SHORT_TOP_FRAC) : rect.height * TOP_FRAC
    return {
      left: rect.left + (rect.width - width) / 2,
      width,
      top: rect.top + topOffset,
      bottom: rect.bottom,
    }
  }, [containerRef])

  const reflow = useCallback(
    (x: number, y: number) => {
      const column = getColumn()
      const prepared = preparedRef.current[sizeIndexRef.current]
      if (!column || !prepared) return
      const ball = { x, y, r: getBallRadius() + BALL_PADDING }
      setLines(layoutBlurb(prepared, column, TEXT_SIZES[sizeIndexRef.current].lineHeight, ball).lines)
    },
    [getColumn],
  )

  const resize = useCallback(() => {
    const column = getColumn()
    if (!column || preparedRef.current.length === 0) return
    const isDesktop = window.innerWidth >= DESKTOP_WIDTH && window.innerHeight >= SHORT_VIEWPORT_HEIGHT
    const r = getBallRadius() + BALL_PADDING
    const index = isDesktop
      ? 0
      : TEXT_SIZES.findIndex((size, i) =>
          fitsAroundBall(preparedRef.current[i], column, size, r, column.bottom - NAV_CLEARANCE),
        )
    sizeIndexRef.current = index === -1 ? TEXT_SIZES.length - 1 : index
    setTextSize(TEXT_SIZES[sizeIndexRef.current])
    reflow(lastBallXRef.current, lastBallYRef.current)
  }, [getColumn, reflow])

  useEffect(() => {
    let isCancelled = false
    const prepare = () => {
      if (isCancelled) return
      preparedRef.current = TEXT_SIZES.map(({ fontSize }) => prepareWithSegments(BLURB, getFont(fontSize)))
      resize()
    }
    prepare()
    document.fonts.load(getFont(TEXT_SIZES[0].fontSize)).then(() => {
      clearCache()
      prepare()
    }, prepare)
    return () => {
      isCancelled = true
    }
  }, [resize])

  // Drive reflow from a rAF loop reading the ball's smoothed physics position
  useEffect(() => {
    function tick() {
      rafRef.current = requestAnimationFrame(tick)
      const { x, y } = ballPosRef.current
      if (x === lastBallXRef.current && y === lastBallYRef.current) return
      lastBallXRef.current = x
      lastBallYRef.current = y
      reflow(x, y)
    }

    rafRef.current = requestAnimationFrame(tick)
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current)
    }
  }, [ballPosRef, reflow])

  // Also reflow on container resize
  useEffect(() => {
    const observer = new ResizeObserver(resize)
    if (containerRef.current) observer.observe(containerRef.current)
    return () => observer.disconnect()
  }, [containerRef, resize])

  return (
    <div className='fixed inset-0 pointer-events-none z-20 select-none' aria-label={BLURB}>
      {lines.map((line, i) => (
        <span
          key={i}
          className='absolute font-mono text-black whitespace-pre'
          style={{
            left: line.x,
            top: line.y - textSize.fontSize,
            fontSize: textSize.fontSize,
            lineHeight: `${textSize.lineHeight}px`,
          }}>
          {line.text}
        </span>
      ))}
      <span className='absolute font-mono text-zinc-400 tracking-widest uppercase text-center w-max max-w-[calc(100%-3rem)] top-[min(12.5rem,calc(35%-4.5rem))] [@media(max-height:699.98px)]:top-[max(1.5rem,calc(25%-4.5rem))] left-1/2 -translate-1/2 max-md:text-sm'>
        <span className='pointer-coarse:hidden'>click</span>
        <span className='hidden pointer-coarse:inline'>tap</span> anywhere to start the synth
      </span>
    </div>
  )
}
