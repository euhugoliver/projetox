import { cn } from '@/lib/utils'

const SEGMENTS = 18
const DESIGN_WIDTH = 320
const DESIGN_HEIGHT = 150
const HEAD_SIZE = 30

function pointAt(t: number) {
  return {
    x: 24 + t * (DESIGN_WIDTH - 48),
    y: DESIGN_HEIGHT - 44 - t * 46 + Math.sin(t * Math.PI * 1.5) * 13,
  }
}

const toX = (px: number) => `${(px / DESIGN_WIDTH) * 100}%`
const toY = (px: number) => `${(px / DESIGN_HEIGHT) * 100}%`
const toSize = (px: number) => `${(px / DESIGN_WIDTH) * 100}%`

type Props = {
  color: string
  dark: string
  className?: string
}

export function SnakePreview({ color, dark, className }: Props) {
  const points = Array.from({ length: SEGMENTS }, (_, index) => pointAt(index / (SEGMENTS - 1)))
  const head = points[SEGMENTS - 1]
  const neck = points[SEGMENTS - 2]
  const headAngle = (Math.atan2(head.y - neck.y, head.x - neck.x) * 180) / Math.PI

  return (
    <div
      aria-hidden="true"
      className={cn('relative w-full max-w-[320px]', className)}
      style={{ aspectRatio: `${DESIGN_WIDTH} / ${DESIGN_HEIGHT}` }}
    >
      <div
        className="absolute inset-0"
        style={{ background: `radial-gradient(58% 58% at 62% 50%, ${color}30, transparent 72%)` }}
      />

      {points.map((point, index) => {
        const t = index / (SEGMENTS - 1)
        const isHead = index === SEGMENTS - 1
        const next = points[Math.min(index + 1, SEGMENTS - 1)]
        const previous = points[Math.max(index - 1, 0)]
        const angle = (Math.atan2(next.y - previous.y, next.x - previous.x) * 180) / Math.PI
        const size = isHead ? HEAD_SIZE : 18 + t * 8

        return (
          <span
            key={index}
            className="absolute rounded-[36%]"
            style={{
              left: toX(point.x),
              top: toY(point.y),
              width: toSize(size),
              aspectRatio: '1',
              transform: `translate(-50%, -50%) rotate(${angle}deg)`,
              background: isHead ? color : index % 2 === 0 ? color : dark,
              boxShadow: isHead ? `0 0 20px ${color}99` : `0 0 8px ${color}26`,
            }}
          />
        )
      })}

      <span
        className="absolute"
        style={{
          left: toX(head.x),
          top: toY(head.y),
          width: toSize(HEAD_SIZE),
          aspectRatio: '1',
          transform: `translate(-50%, -50%) rotate(${headAngle}deg)`,
        }}
      >
        <span
          className="absolute rounded-full bg-background"
          style={{ left: '58%', top: '26%', width: '20%', aspectRatio: '1' }}
        />
        <span
          className="absolute rounded-full bg-background"
          style={{ left: '58%', top: '54%', width: '20%', aspectRatio: '1' }}
        />
      </span>
    </div>
  )
}
