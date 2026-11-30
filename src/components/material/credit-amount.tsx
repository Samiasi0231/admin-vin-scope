import type { TxType } from '@/api/types'
import { cn, formatNumber } from '@/utils'

/** Green for credits, red for debits, like the user app's wallet. */
export function CreditAmount({
  type,
  amount,
}: {
  type: TxType
  amount: number
}) {
  return (
    <span
      className={cn(
        'font-semibold tabular-nums',
        type === 'credit' ? 'text-emerald-600' : 'text-red-600',
      )}
    >
      {type === 'credit' ? '+' : '−'}
      {formatNumber(amount)}
    </span>
  )
}