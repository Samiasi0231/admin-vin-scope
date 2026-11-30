import { endpoints } from '@/api/endpoints'
import { AUDIT_ACTIONS, type AuditAction, type AuditEntry, type AuditPage } from '@/api/types'
import { Button } from '@/components/material/button'
import { Card } from '@/components/material/card'
import { DataTable, type Column } from '@/components/material/data-table'
import { FilterBar } from '@/components/material/filter-bar'
import { PageHeader } from '@/components/material/page-header'
import { Pagination } from '@/components/material/pagination'
import { PersonCell } from '@/components/material/person'
import { StatusBadge, type StatusBadgeTone } from '@/components/material/status-badge'
import { FormInput } from '@/components/material/text-field'
import { Select } from '@/components/ui/select'
import { useApi } from '@/api/hooks/use-api'
import { useListParams } from '@/api/hooks/use-list-params'
import { buildUrl, formatDate } from '@/utils'

const LABELS: Record<AuditAction, string> = {
  'admin.login': 'Admin signed in',
  'admin.login_failed': 'Failed admin sign-in',
  'admin.password_change': 'Admin changed password',
  'admin.create': 'Admin created',
  'admin.update': 'Admin updated',
  'admin.activate': 'Admin activated',
  'admin.deactivate': 'Admin deactivated',
  'user.activate': 'User activated',
  'user.deactivate': 'User deactivated',
  'user.unlock': 'User unlocked',
  'user.api_key_revoke': 'API key revoked',
  'wallet.credit': 'Wallet credited',
  'wallet.debit': 'Wallet debited',
  'vin_cache.delete': 'Cache entry deleted',
}

function tone(action: AuditAction): StatusBadgeTone {
  if (action === 'admin.login_failed' || action.endsWith('deactivate') || action === 'wallet.debit' || action === 'vin_cache.delete' || action === 'user.api_key_revoke') return 'red'
  if (action.startsWith('wallet.')) return 'amber'
  if (action === 'admin.login') return 'gray'
  return 'blue'
}

/** One short line from the entry's metadata. */
function summarize(entry: AuditEntry): string {
  const m = entry.metadata
  if (!m) return ''
  if (entry.action.startsWith('wallet.')) {
    return `${m.amount ?? ''} credits${m.reason ? ` · ${String(m.reason)}` : ''}`
  }
  return Object.entries(m)
    .map(([k, v]) => `${k}: ${typeof v === 'object' ? JSON.stringify(v) : String(v)}`)
    .join(' · ')
}

const columns: Column<AuditEntry>[] = [
  { key: 'at', header: 'When', cell: a => <span className="whitespace-nowrap text-gray-500"> { formatDate(a.created_at) } </span> },
  { key: 'action', header: 'Action', cell: a => <StatusBadge variant={ tone(a.action) } > { LABELS[a.action] ?? a.action } </StatusBadge> },
{ key: 'admin', header: 'By', cell: a => <PersonCell person={ a.admin } /> },
{ key: 'target', header: 'On', cell: a => <PersonCell person={ a.target_user ?? a.target_admin } linkToUser = {!!a.target_user } /> },
{ key: 'details', header: 'Details', cell: a => <span className="block max-w-xs truncate text-gray-600" title = { summarize(a) } > { summarize(a) } </span> },
{ key: 'ip', header: 'IP address', cell: a => <span className="font-mono text-xs text-gray-500" > { a.ip ?? '—' } </span> },
]

export default function AuditLogs() {
  const { filters, page, setPage, update, reset } = useListParams({ action: '', start_date: '', end_date: '' })

  const { result, isLoading } = useApi<AuditPage>(buildUrl(endpoints.auditLogs, { ...filters, page, limit: 20 }), { keepPreviousData: true })

  return (
    <>
    <PageHeader title= "Audit log" description = "A record of what admins did, and when." />

      <Card>
      <FilterBar>
      <Select value={ filters.action } onChange = { e => update({ action: e.target.value })
} aria-label="Action" >
  <option value="" > Every action </option>
{
  AUDIT_ACTIONS.map(a => (
    <option key= { a } value = { a } >
    { LABELS[a]}
    </option>
  ))
}
</Select>
  < FormInput type = "date" value = { filters.start_date } max = { filters.end_date || undefined } onChange = { e => update({ start_date: e.target.value })} aria-label="From" />
    <FormInput type="date" value = { filters.end_date } min = { filters.start_date || undefined } onChange = { e => update({ end_date: e.target.value })} aria-label="Until" />
      {
        Object.values(filters).some(Boolean) && (
          <Button variant="ghost" onClick = { reset } className="justify-self-start" >
          Clear filters
          </ Button >
          )}
</FilterBar>
  < DataTable columns = { columns } rows = { result?.audit_logs } rowKey = { a => a.id } loading = { isLoading } emptyTitle = "No activity found" />
    <Pagination meta={ result ?? undefined } onPage = { setPage } />
      </Card>
      </>
  )
}