
import { Search, X } from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import { endpoints } from '@/api/endpoints'
import type { LogRow, LogsPage, UserDetail } from '@/api/types'
import { Button } from '@/components/material/button'
import { Card } from '@/components/material/card'
import { DataTable, type Column } from '@/components/material/data-table'
import { FilterBar } from '@/components/material/filter-bar'
import { PageHeader } from '@/components/material/page-header'
import { Pagination } from '@/components/material/pagination'
import { PersonCell } from '@/components/material/person'
import { StatusBadge } from '@/components/material/status-badge'
import { FormInput } from '@/components/material/text-field'
import { Select } from '@/components/ui/select'
import { useApi } from '@/api/hooks/use-api'
import { useDebounce } from '@/api/hooks/use-debounce'
import { useListParams } from '@/api/hooks/use-list-params'
import { buildUrl, formatDate, fullName } from '@/utils'

const columns: Column<LogRow>[] = [
  {
    key: 'at',
    header: 'When',
    cell: l => (
      <span className="whitespace-nowrap text-gray-500">
        {formatDate(l.created_at)}
      </span>
    ),
  },
  {
    key: 'user',
    header: 'User',
    cell: l => <PersonCell person={l.user} linkToUser />,
  },
  {
    key: 'vin',
    header: 'VIN',
    cell: l => (
      <span className="font-mono text-xs tracking-wider">{l.vin}</span>
    ),
  },
  {
    key: 'status',
    header: 'Result',
    cell: l => (
      <StatusBadge variant={l.status === 'success' ? 'green' : 'red'}>
        {l.status === 'success' ? 'Success' : 'Failed'}
      </StatusBadge>
    ),
  },
  {
    key: 'ip',
    header: 'IP address',
    cell: l => (
      <span className="font-mono text-xs text-gray-500">{l.ip ?? '—'}</span>
    ),
  },
  {
    key: 'error',
    header: 'Error',
    cell: l => <span className="text-red-700">{l.error?.message ?? ''}</span>,
  },
]

export default function Logs() {
  const [params, setParams] = useSearchParams()
  const userId = params.get('user') ?? ''

  const { filters, page, setPage, update, reset } = useListParams({
    status: params.get('status') ?? '',
    search: '',
    start_date: '',
    end_date: '',
  })

  const search = useDebounce(filters.search.trim())

  const { result, isLoading } = useApi<LogsPage>(
    buildUrl(endpoints.logs, {
      ...filters,
      search,
      user: userId,
      page,
      limit: 20,
    }),
    { keepPreviousData: true },
  )

  const { result: filterUser } = useApi<UserDetail>(
    userId ? endpoints.user : null,
    {
      pathParams: userId ? { id: userId } : undefined,
      skipErrorHandling: true,
    },
  )

  const filtered = Object.values(filters).some(Boolean) || !!userId

  return (
    <>
      <PageHeader
        title="VIN lookups"
        description="Every decode attempt, successful or not."
      />

      <Card>
        {userId && (
          <div className="flex items-center gap-2 border-b border-gray-100 bg-gray-50 px-4 py-2.5 text-sm">
            <span className="text-gray-500">Showing</span>
            <span className="font-medium text-gray-900">
              {filterUser ? fullName(filterUser) : 'one user'}
            </span>

            <button
              onClick={() => {
                setParams({})
                setPage(1)
              }}
              className="ml-1 inline-flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-xs text-gray-600 ring-1 ring-gray-200 hover:bg-gray-100"
            >
              <X size={11} />
              Show everyone
            </button>
          </div>
        )}

        <FilterBar>
          <div className="relative sm:col-span-2">
            <Search
              size={14}
              className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-gray-400"
            />

            <FormInput
              className="pl-8"
              placeholder="Search VIN or IP address"
              value={filters.search}
              onChange={e => update({ search: e.target.value })}
            />
          </div>

          <Select
            value={filters.status}
            onChange={e => update({ status: e.target.value })}
            aria-label="Result"
          >
            <option value="">Any result</option>
            <option value="success">Success</option>
            <option value="failed">Failed</option>
          </Select>

          <span />

          <FormInput
            type="date"
            value={filters.start_date}
            max={filters.end_date || undefined}
            onChange={e => update({ start_date: e.target.value })}
            aria-label="From"
          />

          <FormInput
            type="date"
            value={filters.end_date}
            min={filters.start_date || undefined}
            onChange={e => update({ end_date: e.target.value })}
            aria-label="Until"
          />

          {Object.values(filters).some(Boolean) && (
            <Button
              variant="ghost"
              onClick={reset}
              className="justify-self-start"
            >
              Clear filters
            </Button>
          )}
        </FilterBar>

        <DataTable
          columns={columns}
          rows={result?.logs}
          rowKey={l => l.id}
          loading={isLoading}
          emptyTitle="No lookups found"
          emptyDescription={
            filtered
              ? 'Try different filters.'
              : 'Lookups appear here when users decode VINs.'
          }
        />

        <Pagination meta={result ?? undefined} onPage={setPage} />
      </Card>
    </>
  )
}
