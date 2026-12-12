import { formatBRL } from '@/lib/game/format'

type Point = { label: string; deposits: number; withdrawals: number }

export function RevenueChart({ data }: { data: Point[] }) {
  const max = Math.max(...data.flatMap((point) => [point.deposits, point.withdrawals]), 1)

  return (
    <div>
      <div className="flex h-40 items-end gap-1.5 sm:gap-3">
        {data.map((point) => (
          <div key={point.label} className="flex h-full flex-1 flex-col justify-end gap-1.5">
            <div className="flex flex-1 items-end justify-center gap-1">
              <div
                title={`Depósitos ${point.label}: ${formatBRL(point.deposits)}`}
                className="w-2.5 rounded-t bg-gold-shine transition-[height] duration-500 sm:w-3.5"
                style={{ height: `${(point.deposits / max) * 100}%` }}
              />
              <div
                title={`Saques ${point.label}: ${formatBRL(point.withdrawals)}`}
                className="w-2.5 rounded-t bg-foreground/20 transition-[height] duration-500 sm:w-3.5"
                style={{ height: `${(point.withdrawals / max) * 100}%` }}
              />
            </div>
            <span className="text-center font-mono text-[9px] uppercase tracking-[0.08em] text-muted-foreground">
              {point.label}
            </span>
          </div>
        ))}
      </div>

      <div className="mt-3 flex items-center gap-4 border-t border-border/60 pt-3">
        <span className="inline-flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.1em] text-muted-foreground">
          <span aria-hidden="true" className="h-2 w-2 rounded-sm bg-gold-shine" />
          Depósitos
        </span>
        <span className="inline-flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.1em] text-muted-foreground">
          <span aria-hidden="true" className="h-2 w-2 rounded-sm bg-foreground/20" />
          Saques
        </span>
      </div>
    </div>
  )
}
