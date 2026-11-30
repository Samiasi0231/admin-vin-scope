
import { ArrowLeft, KeyRound, Lock, Unlock, UserCheck, UserX, Wallet } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Link, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { endpoints } from '@/api/endpoints'
import type { UserDetail } from '@/api/types'
import { Button } from '@/components/material/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/material/card'
import { ConfirmDialog } from '@/components/material/confirm-dialog'
import { CreditAmount } from '@/components/material/credit-amount'
import { DataTable, type Column } from '@/components/material/data-table'
import { ErrorNotice, PageLoader } from '@/components/material/loading'
import StatCard from '@/components/material/stat-card'
import { StatusBadge } from '@/components/material/status-badge'
import { AdjustWalletDialog } from '@/components/wallet/adjust-wallet-dialog'
import { useApi, useMutation } from '@/api/hooks/use-api'
import { formatDate, formatNumber, formatPercent, fullName } from '@/utils'

type Confirm = 'deactivate' | 'activate' | 'unlock' | 'revoke' | null
type Lookup = UserDetail['recent_logs'][number]
type Tx = UserDetail['recent_transactions'][number]

const lookupColumns: Column<Lookup>[] = [
  {
    key: 'at',
    header: 'When',
    cell: r => <span className="whitespace-nowrap text-gray-500">{formatDate(r.created_at)}</span>,
  },
  {
    key: 'vin',
    header: 'VIN',
    cell: r => <span className="font-mono text-xs tracking-wider">{r.vin}</span>,
  },
  {
    key: 'status',
    header: 'Result',
    cell: r => (
      <StatusBadge variant={r.status === 'success' ? 'green' : 'red'}>
        {r.status === 'success' ? 'Success' : 'Failed'}
      </StatusBadge>
    ),
  },
  {
    key: 'error',
    header: 'Error',
    cell: r => <span className="text-red-700">{r.error?.message ?? ''}</span>,
  },
]

const txColumns: Column<Tx>[] = [
  {
    key: 'at',
    header: 'When',
    cell: r => <span className="whitespace-nowrap text-gray-500">{formatDate(r.created_at)}</span>,
  },
  {
    key: 'amount',
    header: 'Amount',
    cell: r => <CreditAmount type={r.type} amount={r.amount} />,
  },
  {
    key: 'after',
    header: 'Balance after',
    cell: r => <span className="tabular-nums">{formatNumber(r.balance_after)}</span>,
  },
  {
    key: 'desc',
    header: 'Description',
    cell: r => r.description,
  },
]

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-xs font-semibold tracking-wide text-gray-500 uppercase">{label}</dt>
      <dd className="mt-1 text-sm text-gray-800">{children}</dd>
    </div>
  )
}

export default function UserDetailPage() {
  const { id = '' } = useParams()

  const { result: user, isLoading, error } = useApi<UserDetail>(
    endpoints.user,
    {
      pathParams: { id },
      skipErrorHandling: true,
    },
  )

  const [confirm, setConfirm] = useState<Confirm>(null)
  const [adjustOpen, setAdjustOpen] = useState(false)

  const refresh = ['/users', '/dashboard']

  const statusMutation = useMutation<unknown, { is_active: boolean }>(
    endpoints.userStatus,
    {
      method: 'PATCH',
      invalidate: refresh,
    },
  )

  const unlockMutation = useMutation(endpoints.userUnlock, {
    invalidate: refresh,
  })

  const revokeMutation = useMutation(endpoints.userApiKey, {
    method: 'DELETE',
    invalidate: refresh,
  })

  const back = (
    <Link
      to="/users"
      className="mb-4 inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800"
    >
      <ArrowLeft size={14} />
      All users
    </Link>
  )

  if (isLoading && !user) {
    return <PageLoader />
  }

  if (!user) {
    return (
      <>
        {back}
        <ErrorNotice message={error?.message ?? 'User not found'} />
      </>
    )
  }

  const locked = !!user.locked_until && new Date(user.locked_until) > new Date()

  const loading =
    statusMutation.isLoading ||
    unlockMutation.isLoading ||
    revokeMutation.isLoading

  async function runConfirmed() {
    let ok = false

    if (confirm === 'deactivate' || confirm === 'activate') {
      const res = await statusMutation.trigger(
        { is_active: confirm === 'activate' },
        { id },
      )

      ok = !!res

      if (ok) {
        toast.success(confirm === 'activate' ? 'User activated' : 'User deactivated')
      }
    } else if (confirm === 'unlock') {
      ok = !!(await unlockMutation.trigger(undefined, { id }))

      if (ok) {
        toast.success('User unlocked')
      }
    } else if (confirm === 'revoke') {
      ok = !!(await revokeMutation.trigger(undefined, { id }))

      if (ok) {
        toast.success('API key revoked')
      }
    }

    if (ok) {
      setConfirm(null)
    }
  }

  const confirmCopy: Record<
    Exclude<Confirm, null>,
    { title: string; description: string; label: string; danger?: boolean }
  > = {
    deactivate: {
      title: 'Deactivate this user?',
      description: `${fullName(user)} will be signed out and unable to use the app or API until reactivated.`,
      label: 'Deactivate',
      danger: true,
    },
    activate: {
      title: 'Activate this user?',
      description: `${fullName(user)} will be able to sign in again.`,
      label: 'Activate',
    },
    unlock: {
      title: 'Unlock this account?',
      description: 'This clears the failed-attempt counters and any lockout.',
      label: 'Unlock',
    },
    revoke: {
      title: 'Revoke the API key?',
      description: 'Requests using the key stop working immediately. The user can generate a new one.',
      label: 'Revoke key',
      danger: true,
    },
  }

  const copy = confirm ? confirmCopy[confirm] : null

  return (
    <>
      {back}

      <Card className="mb-6">
        <CardContent className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-bold tracking-tight text-gray-900">
                {fullName(user)}
              </h1>

              <StatusBadge variant={user.is_active ? 'green' : 'red'}>
                {user.is_active ? 'Active' : 'Deactivated'}
              </StatusBadge>

              {locked && <StatusBadge variant="amber">Locked</StatusBadge>}

              <StatusBadge variant={user.email_verified ? 'green' : 'gray'}>
                {user.email_verified ? 'Verified' : 'Unverified'}
              </StatusBadge>
            </div>

            <p className="mt-1 text-sm text-gray-500">{user.email}</p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setAdjustOpen(true)}
            >
              <Wallet size={14} />
              Adjust wallet
            </Button>

            {locked && (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setConfirm('unlock')}
              >
                <Unlock size={14} />
                Unlock
              </Button>
            )}

            {user.api_key?.is_active && (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setConfirm('revoke')}
              >
                <KeyRound size={14} />
                Revoke API key
              </Button>
            )}

            {user.is_active ? (
              <Button
                variant="danger"
                size="sm"
                onClick={() => setConfirm('deactivate')}
              >
                <UserX size={14} />
                Deactivate
              </Button>
            ) : (
              <Button
                size="sm"
                onClick={() => setConfirm('activate')}
              >
                <UserCheck size={14} />
                Activate
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Wallet balance"
          value={formatNumber(user.wallet_balance)}
          subtitle="credits"
        />

        <StatCard
          title="Lookups"
          value={formatNumber(user.stats.vin_lookups_total)}
          subtitle={`${formatNumber(user.stats.vin_lookups_failed)} failed`}
        />

        <StatCard
          title="Success rate"
          value={formatPercent(user.stats.lookup_success_rate_percent)}
        />

        <StatCard
          title="Spent on lookups"
          value={formatNumber(user.stats.credits_spent_on_vin_lookups)}
          subtitle="credits"
        />
      </div>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Account</CardTitle>
        </CardHeader>

        <CardContent>
          <dl className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <Fact label="Joined">{formatDate(user.created_at)}</Fact>
            <Fact label="Last updated">{formatDate(user.updated_at)}</Fact>

            <Fact label="Failed logins">
              <span className="inline-flex items-center gap-1.5">
                {user.attempts.login}
                {locked && (
                  <Lock
                    size={13}
                    className="text-amber-600"
                    aria-label="Locked"
                  />
                )}
              </span>
            </Fact>

            <Fact label="Locked until">
              {locked ? formatDate(user.locked_until) : '—'}
            </Fact>

            <Fact label="API key">
              {user.api_key ? (
                <span>
                  {user.api_key.is_active ? 'Active' : 'Revoked'}
                  {user.api_key.last_used_at && (
                    <span className="text-gray-500">
                      {' '}· used {formatDate(user.api_key.last_used_at)}
                    </span>
                  )}
                </span>
              ) : (
                'None'
              )}
            </Fact>
          </dl>
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Recent lookups</CardTitle>

            <Link
              to={`/logs?user=${user.id}`}
              className="text-xs font-medium text-primary hover:underline"
            >
              View all
            </Link>
          </CardHeader>

          <DataTable
            columns={lookupColumns}
            rows={user.recent_logs}
            rowKey={r => r._id}
            emptyTitle="No lookups yet"
          />
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent transactions</CardTitle>

            <Link
              to={`/transactions?user=${user.id}`}
              className="text-xs font-medium text-primary hover:underline"
            >
              View all
            </Link>
          </CardHeader>

          <DataTable
            columns={txColumns}
            rows={user.recent_transactions}
            rowKey={r => r._id}
            emptyTitle="No transactions yet"
          />
        </Card>
      </div>

      <AdjustWalletDialog
        open={adjustOpen}
        onClose={() => setAdjustOpen(false)}
        user={{
          id: user.id,
          first_name: user.first_name,
          last_name: user.last_name,
          email: user.email,
        }}
      />

      <ConfirmDialog
        open={!!copy}
        title={copy?.title ?? ''}
        description={copy?.description ?? ''}
        confirmLabel={copy?.label ?? ''}
        danger={copy?.danger}
        loading={loading}
        onConfirm={runConfirmed}
        onClose={() => setConfirm(null)}
      />
    </>
  )
}
