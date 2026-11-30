import { Search, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'

import { endpoints } from '@/api/endpoints'
import type { CacheEntry, CachePage } from '@/api/types'
import { Button } from '@/components/material/button'
import { Card } from '@/components/material/card'
import { ConfirmDialog } from '@/components/material/confirm-dialog'
import { DataTable, type Column } from '@/components/material/data-table'
import { FilterBar } from '@/components/material/filter-bar'
import { PageHeader } from '@/components/material/page-header'
import { Pagination } from '@/components/material/pagination'
import { FormInput } from '@/components/material/text-field'
import { Select } from '@/components/ui/select'
import { useApi, useMutation } from '@/api/hooks/use-api'
import { useDebounce } from '@/api/hooks/use-debounce'
import { useListParams } from '@/api/hooks/use-list-params'
import { buildUrl, formatDate, formatNumber } from '@/utils'

export default function VinCache() {
  const { filters, page, setPage, update } = useListParams({
    search: '',
    sort_by: 'last_accessed_at',
  })

  const search = useDebounce(filters.search.trim())

  const [target, setTarget] = useState<CacheEntry | null>(null)

  const { result, isLoading } = useApi<CachePage>(
    buildUrl(endpoints.vinCache, {
      ...filters,
      search,
      page,
      limit: 20,
    }),
    {
      keepPreviousData: true,
    },
  )

  const remove = useMutation(endpoints.vinCacheItem, {
    method: 'DELETE',
    invalidate: ['/vin-cache', '/dashboard'],
  })

  const columns: Column<CacheEntry>[] = [
    {
      key: 'vin',
      header: 'VIN',
      cell: e => (
        <span className="font-mono text-xs tracking-wider">
          {e.vin}
        </span>
      ),
    },
    {
      key: 'vehicle',
      header: 'Vehicle',
      cell: e =>
        [e.year, e.make, e.model].filter(Boolean).join(' ') || (
          <span className="text-gray-300">—</span>
        ),
    },
    {
      key: 'hits',
      header: 'Hits',
      cell: e => (
        <span className="tabular-nums">
          {formatNumber(e.hit_count)}
        </span>
      ),
    },
    {
      key: 'last',
      header: 'Last used',
      cell: e => (
        <span className="whitespace-nowrap text-gray-500">
          {formatDate(e.last_accessed_at)}
        </span>
      ),
    },
    {
      key: 'cached',
      header: 'Cached',
      cell: e => (
        <span className="whitespace-nowrap text-gray-500">
          {formatDate(e.created_at)}
        </span>
      ),
    },
    {
      key: 'actions',
      header: '',
      className: 'text-right',
      cell: e => (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setTarget(e)}
          aria-label={`Delete cached ${e.vin}`}
        >
          <Trash2 size={14} className="text-red-600" />
        </Button>
      ),
    },
  ]

  async function confirmDelete() {
    if (!target) return

    const res = await remove.trigger(undefined, {
      vin: target.vin,
    })

    if (res) {
      toast.success('Cache entry deleted')
      setTarget(null)
    }
  }

  return (
    <>
      <PageHeader
        title="VIN cache"
        description="Decoded results saved from earlier lookups. Delete one to decode that VIN fresh next time."
      />

      <Card>
        <FilterBar>
          <div className="relative sm:col-span-2">
            <Search
              size={14}
              className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-gray-400"
            />

            <FormInput
              className="pl-8"
              placeholder="Search VIN, make or model"
              value={filters.search}
              onChange={e => update({ search: e.target.value })}
            />
          </div>

          <Select
            value={filters.sort_by}
            onChange={e => update({ sort_by: e.target.value })}
            aria-label="Sort by"
          >
            <option value="last_accessed_at">Recently used</option>
            <option value="hit_count">Most used</option>
            <option value="created_at">Recently cached</option>
          </Select>
        </FilterBar>

        <DataTable
          columns={columns}
          rows={result?.entries}
          rowKey={e => e.id}
          loading={isLoading}
          emptyTitle="Nothing cached"
          emptyDescription="Entries appear after VINs are decoded."
        />

        <Pagination
          meta={result ?? undefined}
          onPage={setPage}
        />
      </Card>

      <ConfirmDialog
        open={!!target}
        title="Delete this cached VIN?"
        description={`The next lookup for ${target?.vin ?? ''} will be decoded fresh.`}
        confirmLabel="Delete"
        danger
        loading={remove.isLoading}
        onConfirm={confirmDelete}
        onClose={() => setTarget(null)}
      />
    </>
  )
}