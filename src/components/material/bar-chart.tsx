
import { cn, shortDay } from '@/utils'
export interface ChartSeries {
  key: string
  label: string
  className: string
}

/** Dependency-free stacked bar chart. Each datum needs a date (YYYY-MM-DD). */
export function BarChart<T extends { date: string }>({
  data,
  series,
  height = 176,
}: {
  data: T[]
  series: ChartSeries[]
  height?: number
}) {
  const value = (d: T, key: string) =>
    Number((d as Record<string, unknown>)[key] ?? 0)

  const totals = data.map(d =>
    series.reduce((sum, s) => sum + value(d, s.key), 0),
  )

  const max = Math.max(...totals, 0)

  if (!data.length || max === 0) {
    return (
      <div
        className="flex items-center justify-center rounded-lg bg-gray-50 text-sm text-gray-400"
        style={{ height }}
      >
        No activity in this period
      </div>
    )
  }

  const labelAt = new Set([
    0,
    Math.floor((data.length - 1) / 2),
    data.length - 1,
  ])

  return (
    <div>
      <div
        className="flex items-end gap-0.5"
        style={{ height }}
        role="img"
        aria-label="Bar chart"
      >
        {data.map((d, i) => (
          <div
            key={d.date}
            className="flex h-full flex-1 flex-col justify-end"
            title={`${shortDay(d.date)}: ${series
              .map(s => `${s.label} ${value(d, s.key)}`)
              .join(', ')}`}
          >
            {series.map(s => {
              const v = value(d, s.key)
              if (!v) return null

              return (
                <div
                  key={s.key}
                  className={cn(
                    'min-h-px w-full first:rounded-t-sm',
                    s.className,
                  )}
                  style={{ height: `${(v / max) * 100}%` }}
                />
              )
            })}

            <span className="sr-only">{totals[i]}</span>
          </div>
        ))}
      </div>

      <div className="mt-2 flex justify-between text-xs text-gray-400">
        {data.map((d, i) =>
          labelAt.has(i) ? (
            <span key={d.date}>{shortDay(d.date)}</span>
          ) : null,
        )}
      </div>

      <div className="mt-3 flex flex-wrap gap-4 text-xs text-gray-600">
        {series.map(s => (
          <span
            key={s.key}
            className="inline-flex items-center gap-1.5"
          >
            <span
              className={cn('h-2.5 w-2.5 rounded-sm', s.className)}
              aria-hidden
            />
            {s.label}
          </span>
        ))}
      </div>
    </div>
  )
}
