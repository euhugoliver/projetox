import { cn } from '@/lib/utils'

const SEGMENTS = 9
const DESIGN_WIDTH = 72
const DESIGN_HEIGHT = 40
const HEAD_SIZE = 17

function pointAt(t: number) {
  return {
    x: 8 + t * 56,
    y: 20 - Math.sin(t * Math.PI * 2) * 11,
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

export function SnakeSwatch({ color, dark, className }: Props) {
  const points = Array.from({ length: SEGMENTS }, (_, index) => pointAt(index / (SEGMENTS - 1)))
  const head = points[SEGMENTS - 1]
  const neck = points[SEGMENTS - 2]
  const headAngle = (Math.atan2(head.y - neck.y, head.x - neck.x) * 180) / Math.PI

  return (
    <div
      aria-hidden="true"
      className={cn('relative', className)}
      style={{ aspectRatio: `${DESIGN_WIDTH} / ${DESIGN_HEIGHT}` }}
    >
      {points.map((point, index) => {
        const t = index / (SEGMENTS - 1)
        const isHead = index === SEGMENTS - 1
        const next = points[Math.min(index + 1, SEGMENTS - 1)]
        const previous = points[Math.max(index - 1, 0)]
        const angle = (Math.atan2(next.y - previous.y, next.x - previous.x) * 180) / Math.PI
        const size = isHead ? HEAD_SIZE : 10 + t * 3

        return (
          <span
            key={index}
            className="absolute rounded-[38%]"
            style={{
              left: toX(point.x),
              top: toY(point.y),
              width: toSize(size),
              aspectRatio: '1',
              transform: `translate(-50%, -50%) rotate(${angle}deg)`,
              background: isHead ? color : index % 2 === 0 ? color : dark,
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
