import { Pencil, Plus, Search, UserCheck, UserX } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { endpoints } from '@/api/endpoints'
import type { AdminRow, AdminsPage } from '@/api/types'
import { AdminDialog } from '@/components/admins/admin-dialog'
import { Button } from '@/components/material/button'
import { Card } from '@/components/material/card'
import { ConfirmDialog } from '@/components/material/confirm-dialog'
import { DataTable, type Column } from '@/components/material/data-table'
import { FilterBar } from '@/components/material/filter-bar'
import { PageHeader } from '@/components/material/page-header'
import { Pagination } from '@/components/material/pagination'
import { StatusBadge } from '@/components/material/status-badge'
import { FormInput } from '@/components/material/text-field'
import { Select } from '@/components/ui/select'
import { useApi, useMutation } from '@/api/hooks/use-api'
import { useDebounce } from '@/api/hooks/use-debounce'
import { useListParams } from '@/api/hooks/use-list-params'
import { useStore } from '@/store'
import { buildUrl, formatDay, fullName } from '@/utils'

export default function Admins() {
  const { admin: me } = useStore()
  const { filters, page, setPage, update } = useListParams({ search: '', is_active: '' })
  const search = useDebounce(filters.search.trim())

  const [creating, setCreating] = useState(false)
  const [editing, setEditing] = useState<AdminRow | null>(null)
  const [toggling, setToggling] = useState<AdminRow | null>(null)

  const { result, isLoading } = useApi<AdminsPage>(buildUrl(endpoints.admins, { ...filters, search, page, limit: 20 }), {
    keepPreviousData: true,
  })

  const statusMutation = useMutation<unknown, { is_active: boolean }>(endpoints.adminStatus, {
    method: 'PATCH',
    invalidate: ['/admins', '/dashboard/audit-logs'],
  })

  const columns: Column<AdminRow>[] = [
    {
      key: 'admin',
      header: 'Admin',
      cell: a => (
        <div>
          <span className="block text-sm font-medium text-gray-900">{fullName(a)}</span>
          <span className="block text-xs text-gray-500">{a.email}</span>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      cell: a => (
        <div className="flex flex-wrap gap-1">
          {a.is_root && <StatusBadge variant="blue">Root</StatusBadge>}
          <StatusBadge variant={a.is_active ? 'green' : 'red'}>{a.is_active ? 'Active' : 'Deactivated'}</StatusBadge>
          {a.is_locked && <StatusBadge variant="amber">Locked</StatusBadge>}
        </div>
      ),
    },
    { key: 'created', header: 'Added', cell: a => <span className="whitespace-nowrap text-gray-500">{formatDay(a.created_at)}</span> },
    {
      key: 'actions',
      header: '',
      className: 'text-right whitespace-nowrap',
      cell: a => {
        // The API refuses to change the root admin, or for you to change your own status
        if (a.is_root) return <span className="text-xs text-gray-400">Protected</span>
        return (
          <div className="flex justify-end gap-1">
            <Button variant="ghost" size="sm" onClick={() => setEditing(a)} aria-label={`Edit ${fullName(a)}`}>
              <Pencil size={14} />
            </Button>
            {a.id !== me?.id && (
              <Button variant="ghost" size="sm" onClick={() => setToggling(a)} aria-label={a.is_active ? `Deactivate ${fullName(a)}` : `Activate ${fullName(a)}`}>
                {a.is_active ? <UserX size={14} className="text-red-600" /> : <UserCheck size={14} className="text-emerald-600" />}
              </Button>
            )}
          </div>
        )
      },
    },
  ]

  async function confirmToggle() {
    if (!toggling) return
    const next = !toggling.is_active
    const res = await statusMutation.trigger({ is_active: next }, { id: toggling.id })
    if (res) {
      toast.success(next ? 'Admin activated' : 'Admin deactivated')
      setToggling(null)
    }
  }

  return (
    <>
      <PageHeader
        title="Admins"
        description="People who can sign in to this dashboard. Only the root admin sees this page."
        actions={
          <Button onClick={() => setCreating(true)}>
            <Plus size={14} /> New admin
          </Button>
        }
      />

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
        </FilterBar>

        <DataTable columns={columns} rows={result?.admins} rowKey={a => a.id} loading={isLoading} emptyTitle="No admins found" />
        <Pagination meta={result ?? undefined} onPage={setPage} />
      </Card>

      <AdminDialog open={creating} onClose={() => setCreating(false)} />
      <AdminDialog open={!!editing} onClose={() => setEditing(null)} admin={editing} />

      <ConfirmDialog
        open={!!toggling}
        title={toggling?.is_active ? 'Deactivate this admin?' : 'Activate this admin?'}
        description={
          toggling?.is_active
            ? `${toggling ? fullName(toggling) : ''} will be signed out and unable to sign in until reactivated.`
            : `${toggling ? fullName(toggling) : ''} will be able to sign in again.`
        }
        confirmLabel={toggling?.is_active ? 'Deactivate' : 'Activate'}
        danger={toggling?.is_active}
        loading={statusMutation.isLoading}
        onConfirm={confirmToggle}
        onClose={() => setToggling(null)}
      />
    </>
  )
}