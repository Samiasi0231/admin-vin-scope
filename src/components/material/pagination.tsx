
import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { Paginated } from '@/api/types'
import { formatNumber } from '@/utils'
import { Button } from './button'

export function Pagination({
  meta,
  onPage,
}: {
  meta: Paginated | undefined
  onPage: (page: number) => void
}) {
  if (!meta || meta.total === 0) return null

  const from = (meta.page - 1) * meta.limit + 1
  const to = Math.min(meta.page * meta.limit, meta.total)

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 px-4 py-3">
      <p className="text-sm text-gray-500">
        {formatNumber(from)}–{formatNumber(to)} of {formatNumber(meta.total)}
      </p>

      <div className="flex items-center gap-2">
        <Button
          variant="secondary"
          size="sm"
          disabled={!meta.hasPrevPage}
          onClick={() => onPage(meta.page - 1)}
          aria-label="Previous page"
        >
          <ChevronLeft size={14} />
        </Button>

        <span className="text-sm text-gray-600 tabular-nums">
          {meta.page} / {meta.totalPages}
        </span>

        <Button
          variant="secondary"
          size="sm"
          disabled={!meta.hasNextPage}
          onClick={() => onPage(meta.page + 1)}
          aria-label="Next page"
        >
          <ChevronRight size={14} />
        </Button>
      </div>
    </div>
  )
}
