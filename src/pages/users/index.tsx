import { useNavigate } from 'react-router-dom'
import { Search } from 'lucide-react'
import { endpoints } from '@/api/endpoints'
import type { UserRow, UsersPage } from '@/api/types'
import { Button } from '@/components/material/button'
import { Card } from '@/components/material/card'
import { DataTable, type Column } from '@/components/material/data-table'
import { FilterBar } from '@/components/material/filter-bar'
import { PageHeader } from '@/components/material/page-header'
import { Pagination } from '@/components/material/pagination'
import { StatusBadge } from '@/components/material/status-badge'
import { FormInput } from '@/components/material/text-field'
import { Select } from '@/components/ui/select'
import { useApi } from '@/api/hooks/use-api'
import { useDebounce } from '@/api/hooks/use-debounce'
import { useListParams } from '@/api/hooks/use-list-params'
import { buildUrl, formatDay, formatNumber } from '@/utils'

const columns: Column<UserRow>[] = [
  {
    key: 'user',
    header: 'User',
    cell: u => (
      <div>
        <span className="block text-sm font-medium text-gray-900">
          {u.first_name} {u.last_name}
        </span>
        <span className="block text-xs text-gray-500">{u.email}</span>
      </div>
    ),
  },
  {
    key: 'status',
    header: 'Status',
    cell: u => (
      <div className="flex flex-wrap gap-1">
        <StatusBadge variant={u.is_active ? 'green' : 'red'}>{u.is_active ? 'Active' : 'Deactivated'}</StatusBadge>
        {u.is_locked && <StatusBadge variant="amber">Locked</StatusBadge>}
      </div>
    ),
  },
  {
    key: 'verified',
    header: 'Email',
    cell: u => <StatusBadge variant={u.email_verified ? 'green' : 'gray'}>{u.email_verified ? 'Verified' : 'Unverified'}</StatusBadge>,
  },
  { key: 'balance', header: 'Balance', cell: u => <span className="font-semibold tabular-nums">{formatNumber(u.wallet_balance)}</span> },
  { key: 'joined', header: 'Joined', cell: u => <span className="whitespace-nowrap text-gray-500">{formatDay(u.created_at)}</span> },
]

export default function Users() {
  const navigate = useNavigate()
  const { filters, page, setPage, update, reset } = useListParams({
    search: '',
    is_active: '',
    email_verified: '',
    start_date: '',
    end_date: '',
  })
  const search = useDebounce(filters.search.trim())

  const { result, isLoading } = useApi<UsersPage>(
    buildUrl(endpoints.users, { ...filters, search, page, limit: 20 }),
    { keepPreviousData: true },
  )

  const filtered = Object.values(filters).some(Boolean)

  return (
    <>
      <PageHeader title="Users" description="Everyone who has signed up." />

      <Card>
        <FilterBar>
          <div className="relative sm:col-span-2">
            <Search size={14} className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-gray-400" />
            <FormInput className="pl-8" placeholder="Search by name or email" value={filters.search} onChange={e => update({ search: e.target.value })} />
          </div>
          <Select value={filters.is_active} onChange={e => update({ is_active: e.target.value })} aria-label="Status">
            <option value="">Any status</option>
            <option value="true">Active</option>
            <option value="false">Deactivated</option>
          </Select>
          <Select value={filters.email_verified} onChange={e => update({ email_verified: e.target.value })} aria-label="Email">
            <option value="">Any email state</option>
            <option value="true">Verified</option>
            <option value="false">Unverified</option>
          </Select>
          <FormInput type="date" value={filters.start_date} max={filters.end_date || undefined} onChange={e => update({ start_date: e.target.value })} aria-label="Joined from" />
          <FormInput type="date" value={filters.end_date} min={filters.start_date || undefined} onChange={e => update({ end_date: e.target.value })} aria-label="Joined until" />
          {filtered && (
            <Button variant="ghost" onClick={reset} className="justify-self-start">
              Clear filters
            </Button>
          )}
        </FilterBar>

        <DataTable
          columns={columns}
          rows={result?.users}
          rowKey={u => u.id}
          loading={isLoading}
          onRowClick={u => navigate(`/users/${u.id}`)}
          emptyTitle="No users found"
          emptyDescription={filtered ? 'Try different filters.' : 'Users appear here when they sign up.'}
        />
        <Pagination meta={result ?? undefined} onPage={setPage} />
      </Card>
    </>
  )
}