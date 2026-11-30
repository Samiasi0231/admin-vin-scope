import { Pencil, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { endpoints } from '@/api/endpoints'
import { FEE_CODES, type Fee, type FeesPage } from '@/api/types'
import { FeeDialog } from '@/components/fees/free-dailog'
import { Button } from '@/components/material/button'
import { Card } from '@/components/material/card'
import { ConfirmDialog } from '@/components/material/confirm-dialog'
import { DataTable, type Column } from '@/components/material/data-table'
import { FilterBar } from '@/components/material/filter-bar'
import { PageHeader } from '@/components/material/page-header'
import { Pagination } from '@/components/material/pagination'
import { PersonCell } from '@/components/material/person'
import { StatusBadge } from '@/components/material/status-badge'
import { Select } from '@/components/ui/select'
import { useApi, useMutation } from '@/api/hooks/use-api'
import { useListParams } from '@/api/hooks/use-list-params'
import { buildUrl, formatDay, formatNumber } from '@/utils'

function amountLabel(fee: Fee): string {
  if (fee.type === 'flat') return fee.amount === 0 ? 'Free' : `${formatNumber(fee.amount)} credits`
  return `${fee.amount}%${fee.max ? ` (max ${formatNumber(fee.max)})` : ''}`
}

export default function Fees() {
  const { filters, page, setPage, update } = useListParams({ scope: '', code: '' })
  const [editing, setEditing] = useState<Fee | null>(null)
  const [creating, setCreating] = useState(false)
  const [deleting, setDeleting] = useState<Fee | null>(null)

  const { result, isLoading } = useApi<FeesPage>(buildUrl(endpoints.fees, { ...filters, page, limit: 20 }), { keepPreviousData: true })

  const remove = useMutation(endpoints.fee, { method: 'DELETE', invalidate: ['/fees'] })

  const columns: Column<Fee>[] = [
    {
      key: 'name',
      header: 'Fee',
      cell: f => (
        <div>
          <span className="block text-sm font-medium text-gray-900">{f.name}</span>
          <span className="block text-xs text-gray-500">{FEE_CODES[f.code]?.label ?? f.code}</span>
        </div>
      ),
    },
    {
      key: 'applies',
      header: 'Applies to',
      cell: f => (f.user ? <PersonCell person={f.user} linkToUser /> : <StatusBadge variant="blue">Everyone (platform)</StatusBadge>),
    },
    { key: 'type', header: 'Type', cell: f => <span className="capitalize">{f.type}</span> },
    { key: 'amount', header: 'Charge', cell: f => <span className="font-semibold tabular-nums">{amountLabel(f)}</span> },
    { key: 'updated', header: 'Updated', cell: f => <span className="whitespace-nowrap text-gray-500">{formatDay(f.updated_at)}</span> },
    {
      key: 'actions',
      header: '',
      className: 'text-right whitespace-nowrap',
      cell: f => (
        <div className="flex justify-end gap-1">
          <Button variant="ghost" size="sm" onClick={() => setEditing(f)} aria-label={`Edit ${f.name}`}>
            <Pencil size={14} />
          </Button>
          {f.scope === 'user' && (
            <Button variant="ghost" size="sm" onClick={() => setDeleting(f)} aria-label={`Delete ${f.name}`}>
              <Trash2 size={14} className="text-red-600" />
            </Button>
          )}
        </div>
      ),
    },
  ]

  async function confirmDelete() {
    if (!deleting) return
    const res = await remove.trigger(undefined, { id: deleting.id })
    if (res) {
      toast.success('Fee deleted. The user now pays the platform fee')
      setDeleting(null)
    }
  }

  return (
    <>
      <PageHeader
        title="Fees"
        description="What users are charged. A user’s own fee overrides the platform fee."
        actions={
          <Button onClick={() => setCreating(true)}>
            <Plus size={14} /> New fee
          </Button>
        }
      />

      <Card>
        <FilterBar>
          <Select value={filters.scope} onChange={e => update({ scope: e.target.value })} aria-label="Applies to">
            <option value="">All fees</option>
            <option value="platform">Platform fee</option>
            <option value="user">User-specific fees</option>
          </Select>
          <Select value={filters.code} onChange={e => update({ code: e.target.value })} aria-label="Charge for">
            <option value="">Every charge</option>
            {Object.entries(FEE_CODES).map(([code, { label }]) => (
              <option key={code} value={code}>
                {label}
              </option>
            ))}
          </Select>
        </FilterBar>

        <DataTable
          columns={columns}
          rows={result?.fees}
          rowKey={f => f.id}
          loading={isLoading}
          emptyTitle="No fees yet"
          emptyDescription="Until a platform fee exists, lookups use the API's default price."
        />
        <Pagination meta={result ?? undefined} onPage={setPage} />
      </Card>

      <FeeDialog open={creating} onClose={() => setCreating(false)} />
      <FeeDialog open={!!editing} onClose={() => setEditing(null)} fee={editing} />

      <ConfirmDialog
        open={!!deleting}
        title="Delete this fee?"
        description="The user will be charged the platform fee instead."
        confirmLabel="Delete"
        danger
        loading={remove.isLoading}
        onConfirm={confirmDelete}
        onClose={() => setDeleting(null)}
      />
    </>
  )
}