
import { Search, Wallet, X } from 'lucide-react'
import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { endpoints } from '@/api/endpoints'
import type { TransactionRow, TransactionsPage, UserDetail } from '@/api/types'
import { Button } from '@/components/material/button'
import { Card } from '@/components/material/card'
import { CreditAmount } from '@/components/material/credit-amount'
import { DataTable, type Column } from '@/components/material/data-table'
import { FilterBar } from '@/components/material/filter-bar'
import { PageHeader } from '@/components/material/page-header'
import { Pagination } from '@/components/material/pagination'
import { PersonCell } from '@/components/material/person'
import { StatusBadge } from '@/components/material/status-badge'
import { FormInput } from '@/components/material/text-field'
import { Select } from '@/components/ui/select'
import { AdjustWalletDialog } from '@/components/wallet/adjust-wallet-dialog'
import { useApi } from '@/api/hooks/use-api'
import { useDebounce } from '@/api/hooks/use-debounce'
import { useListParams } from '@/api/hooks/use-list-params'
import { buildUrl, formatDate, formatNumber, fullName } from '@/utils'

const columns: Column<TransactionRow>[] = [
  {
    key: 'at',
    header: 'When',
    cell: t => (
      <span className="whitespace-nowrap text-gray-500">
        {formatDate(t.created_at)}
      </span>
    ),
  },
  {
    key: 'user',
    header: 'User',
    cell: t => <PersonCell person={t.user} linkToUser />,
  },
  {
    key: 'amount',
    header: 'Amount',
    cell: t => <CreditAmount type={t.type} amount={t.amount} />,
  },
  {
    key: 'after',
    header: 'Balance after',
    cell: t => (
      <span className="tabular-nums">{formatNumber(t.balance_after)}</span>
    ),
  },
  {
    key: 'desc',
    header: 'Description',
    cell: t => <span className="text-gray-600">{t.description}</span>,
  },
  {
    key: 'vin',
    header: 'VIN',
    cell: t =>
      t.vin ? (
        <span className="font-mono text-xs tracking-wider">{t.vin}</span>
      ) : (
        <span className="text-gray-300">—</span>
      ),
  },
  {
    key: 'status',
    header: 'Status',
    cell: t => (
      <StatusBadge variant={t.status === 'success' ? 'green' : 'red'}>
        {t.status === 'success' ? 'Success' : 'Failed'}
      </StatusBadge>
    ),
  },
]

export default function Transactions() {
  const [params, setParams] = useSearchParams()
  const userId = params.get('user') ?? ''

  const { filters, page, setPage, update, reset } = useListParams({
    type: '',
    status: '',
    search: '',
    start_date: '',
    end_date: '',
  })

  const search = useDebounce(filters.search.trim())
  const [adjustOpen, setAdjustOpen] = useState(false)

  const { result, isLoading } = useApi<TransactionsPage>(
    buildUrl(endpoints.transactions, {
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
        title="Transactions"
        description="Every credit and debit across all wallets."
        actions={
          <Button onClick={() => setAdjustOpen(true)}>
            <Wallet size={14} />
            Adjust wallet
          </Button>
        }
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
              placeholder="Search VIN or description"
              value={filters.search}
              onChange={e => update({ search: e.target.value })}
            />
          </div>

          <Select
            value={filters.type}
            onChange={e => update({ type: e.target.value })}
            aria-label="Type"
          >
            <option value="">Credits and debits</option>
            <option value="credit">Credits</option>
            <option value="debit">Debits</option>
          </Select>

          <Select
            value={filters.status}
            onChange={e => update({ status: e.target.value })}
            aria-label="Status"
          >
            <option value="">Any status</option>
            <option value="success">Success</option>
            <option value="failed">Failed</option>
          </Select>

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
          rows={result?.transactions}
          rowKey={t => t.id}
          loading={isLoading}
          emptyTitle="No transactions found"
          emptyDescription={
            filtered
              ? 'Try different filters.'
              : 'Transactions appear when wallets change.'
          }
        />

        <Pagination meta={result ?? undefined} onPage={setPage} />
      </Card>

      <AdjustWalletDialog
        open={adjustOpen}
        onClose={() => setAdjustOpen(false)}
        user={
          filterUser
            ? {
                id: filterUser.id,
                first_name: filterUser.first_name,
                last_name: filterUser.last_name,
                email: filterUser.email,
              }
            : null
        }
      />
    </>
  )
}
