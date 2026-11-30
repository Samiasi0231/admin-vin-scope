
import { Link } from 'react-router-dom'
import { useState } from 'react'
import { endpoints } from '@/api/endpoints'
import type { DashboardData } from '@/api/types'
import { BarChart } from '@/components/material/bar-chart'
import { Button } from '@/components/material/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/material/card'
import { DataTable, type Column } from '@/components/material/data-table'
import { ErrorNotice, PageLoader } from '@/components/material/loading'
import { PageHeader } from '@/components/material/page-header'
import StatCard from '@/components/material/stat-card'
import { Select } from '@/components/ui/select'
import { useApi } from '@/api/hooks/use-api'
import { buildUrl, formatDate, formatNumber, formatPercent, fullName } from '@/utils'

type TopUser = DashboardData['top_users'][number]
type Failure = DashboardData['recent_failures'][number]

const topUserColumns: Column<TopUser>[] = [
  {
    key: 'user',
    header: 'User',
    cell: r =>
      r.user ? (
        <Link to= {`/users/${r.user.id}`} className = "block hover:underline" >
        <span className="block text-sm font-medium text-gray-900" > { fullName(r.user) } </span>
  < span className = "block text-xs text-gray-500" > { r.user.email } </span>
  </Link>
      ) : (
  <span className= "text-gray-400" > Deleted user </span>
      ),
  },
{
  key: 'lookups',
    header: 'Lookups',
      cell: r => <span className="tabular-nums" > { formatNumber(r.lookups) } </span>,
},
{
  key: 'failed',
    header: 'Failed',
      cell: r => <span className="tabular-nums" > { formatNumber(r.failed) } </span>,
},
]

const failureColumns: Column<Failure>[] = [
  {
    key: 'at',
    header: 'When',
    cell: r => <span className="whitespace-nowrap text-gray-500"> { formatDate(r.at) } </span>,
  },
  {
    key: 'user',
    header: 'User',
    cell: r => (r.user ? fullName(r.user) : '—'),
  },
  {
    key: 'vin',
    header: 'VIN',
    cell: r => <span className="font-mono text-xs tracking-wider"> { r.vin } </span>,
  },
  {
    key: 'error',
    header: 'Error',
    cell: r => <span className="text-red-700"> { r.error?.message ?? 'Unknown error' } </span>,
  },
]

export default function Dashboard() {
  const [days, setDays] = useState('30')

  const { result, isLoading, error, mutate } = useApi<DashboardData>(
    buildUrl(endpoints.dashboard, { days }),
    {
      keepPreviousData: true,
      skipErrorHandling: true,
    },
  )

  const header = (
    <PageHeader
      title= "Dashboard"
  description = "How the platform is doing."
  actions = {
  < Select
  value = { days }
  onChange = { e => setDays(e.target.value) }
  className = "w-40"
  aria-label="Date range"
    >
    <option value="7" > Last 7 days </option>
      < option value = "30" > Last 30 days </option>
        < option value = "90" > Last 90 days </option>
          </Select>
}
    />
  )

if (!result) {
  return (
    <>
    { header }
        {
    error ? (
      <ErrorNotice
            message= { error.message }
            action = {
              < Button size = "sm" variant = "secondary" onClick = {() => mutate()
  }>
    Try again
      </Button>
}
          />
        ) : (
  isLoading && <PageLoader />
)}
</>
    )
  }

const m = result.metrics

return (
  <>
  { header }

  < div className = "mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4" >
    <StatCard
          title="Users"
value = { formatNumber(m.users_total) }
subtitle = {`${formatNumber(m.users_active)} active · ${formatNumber(m.users_new_in_range)} new`}
        />
  < StatCard
title = "Lookups today"
value = { formatNumber(m.vin_lookups_today) }
subtitle = {`${formatNumber(m.vin_lookups_total)} all time`}
        />
  < StatCard
title = "Success rate"
value = { formatPercent(m.lookup_success_rate_percent) }
subtitle = {`${formatNumber(m.vin_lookups_failed)} failed`}
        />
  < StatCard
title = "Active API keys"
value = { formatNumber(m.active_api_keys) }
subtitle = {`${formatNumber(m.vin_cache_entries)} cached VINs`}
        />
  < StatCard
title = "Credits issued"
value = { formatNumber(m.credits_issued) }
subtitle = "All credits ever added"
  />
  <StatCard
          title="Spent on lookups"
value = { formatNumber(m.credits_spent_on_vin_lookups) }
subtitle = {`${formatNumber(m.credits_manually_debited)} removed by admins`}
        />
  < StatCard
title = "Wallet balance"
value = { formatNumber(m.wallet_balance_outstanding) }
subtitle = "Credits users still hold"
  />
  </div>

  < div className = "mb-6 grid gap-4 lg:grid-cols-2" >
    <Card>
    <CardHeader>
    <div>
    <CardTitle>VIN lookups </CardTitle>
      < CardDescription > Per day, UTC </CardDescription>
        </div>
        </CardHeader>
        < CardContent >
        <BarChart
              data={ result.series.lookups }
series = {
  [
  { key: 'success', label: 'Successful', className: 'bg-primary' },
  { key: 'failed', label: 'Failed', className: 'bg-red-400' },
              ]}
  />
  </CardContent>
  </Card>

  < Card >
  <CardHeader>
  <div>
  <CardTitle>Sign - ups </CardTitle>
  < CardDescription > New users per day </CardDescription>
    </div>
    </CardHeader>
    < CardContent >
    <BarChart
              data={ result.series.signups }
series = { [{ key: 'count', label: 'New users', className: 'bg-primary' }]}
  />
  </CardContent>
  </Card>

  < Card className = "lg:col-span-2" >
    <CardHeader>
    <div>
    <CardTitle>Credits spent on lookups </CardTitle>
      < CardDescription > Per day </CardDescription>
        </div>
        </CardHeader>
        < CardContent >
        <BarChart
              data={ result.series.credits_spent }
series = { [{ key: 'amount', label: 'Credits', className: 'bg-primary' }]}
  />
  </CardContent>
  </Card>
  </div>

  < div className = "grid gap-4 lg:grid-cols-2" >
    <Card>
    <CardHeader>
    <div>
    <CardTitle>Most active users </CardTitle>
      < CardDescription > By lookups in this period </CardDescription>
        </div>
        </CardHeader>
        < DataTable
columns = { topUserColumns }
rows = { result.top_users }
rowKey = { r => r.user?.id ?? String(Math.random()) }
emptyTitle = "No lookups yet"
  />
  </Card>

  < Card >
  <CardHeader>
  <div>
  <CardTitle>Recent failures </CardTitle>
    < CardDescription > The latest failed lookups </CardDescription>
      </div>
      < Link to = "/logs?status=failed" className = "text-xs font-medium text-primary hover:underline" >
        View all
          </Link>
          </CardHeader>
          < DataTable
columns = { failureColumns }
rows = { result.recent_failures }
rowKey = { r => r.id }
emptyTitle = "No failures"
emptyDescription = "Everything is working."
  />
  </Card>
  </div>
  </>
  )
}
