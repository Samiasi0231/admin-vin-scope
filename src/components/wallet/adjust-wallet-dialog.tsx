
import { useState } from 'react'
import { toast } from 'sonner'
import * as Yup from 'yup'

import { endpoints } from '@/api/endpoints'
import type {
  TxType,
  UserSummary,
  WalletAdjustPayload,
} from '@/api/types'
import { Button } from '@/components/material/button'
import {
  SelectField,
  TextAreaField,
  TextField,
} from '@/components/material/text-field'
import { UserPicker } from '@/components/material/use-picker'
import { Dialog, DialogFooter } from '@/components/ui/dialog'
import { useMutationForm } from '@/api/hooks/use-mutation-form'
import { fullName } from '@/utils'

interface Values {
  type: TxType
  amount: number | ''
  reason: string
}

const schema = Yup.object({
  type: Yup.string().oneOf(['credit', 'debit']).required(),
  amount: Yup.number()
    .typeError('Enter an amount')
    .integer('Whole credits only')
    .positive('Must be greater than 0')
    .max(1_000_000, 'Maximum is 1,000,000 credits')
    .required('Amount is required'),
  reason: Yup.string()
    .trim()
    .min(3, 'At least 3 characters')
    .max(200, 'At most 200 characters')
    .required('A reason is required'),
})

interface Props {
  open: boolean
  onClose: () => void
  user?: UserSummary | null
}

export function AdjustWalletDialog({ open, onClose, user }: Props) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={user ? `Adjust wallet · ${fullName(user)}` : 'Adjust a user’s wallet'}
      description="Credit or debit a wallet. Every adjustment is recorded in the ledger with your reason."
    >
      <AdjustForm fixedUser={user ?? null} onClose={onClose} />
    </Dialog>
  )
}

function AdjustForm({
  fixedUser,
  onClose,
}: {
  fixedUser: UserSummary | null
  onClose: () => void
}) {
  const [picked, setPicked] = useState<UserSummary | null>(null)
  const target = fixedUser ?? picked

  const { formik, isLoading } = useMutationForm<
    Values,
    { balance: number }
  >({
    endpoint: endpoints.walletAdjust,
    pathParams: target ? { id: target.id } : undefined,
    method: 'POST',
    invalidate: ['/users', '/transactions', '/dashboard'],

    initialValues: {
      type: 'credit',
      amount: '',
      reason: '',
    },

    validationSchema: schema,

    toPayload: (values): WalletAdjustPayload => ({
      type: values.type,
      amount: Number(values.amount),
      reason: values.reason.trim(),
    }),

    onSuccess: res => {
      toast.success(
        `Wallet updated. New balance: ${res.data?.balance ?? '—'}`,
      )
      onClose()
    },
  })

  return (
    <form onSubmit={formik.handleSubmit} className="space-y-4" noValidate>
      {!fixedUser && (
        <UserPicker value={picked} onChange={setPicked} />
      )}

      <SelectField
        label="Action"
        name="type"
        value={formik.values.type}
        onChange={formik.handleChange}
      >
        <option value="credit">Credit (add credits)</option>
        <option value="debit">Debit (remove credits)</option>
      </SelectField>

      <TextField
        label="Amount (credits)"
        name="amount"
        type="number"
        min={1}
        step={1}
        inputMode="numeric"
        value={formik.values.amount}
        onChange={formik.handleChange}
        onBlur={formik.handleBlur}
        error={
          formik.touched.amount
            ? formik.errors.amount
            : undefined
        }
      />

      <TextAreaField
        label="Reason"
        name="reason"
        placeholder="For example: refund for a failed lookup"
        value={formik.values.reason}
        onChange={formik.handleChange}
        onBlur={formik.handleBlur}
        error={
          formik.touched.reason
            ? formik.errors.reason
            : undefined
        }
      />

      <DialogFooter>
        <Button
          variant="secondary"
          onClick={onClose}
          disabled={isLoading}
        >
          Cancel
        </Button>

        <Button
          type="submit"
          loading={isLoading}
          disabled={!target}
        >
          {formik.values.type === 'credit'
            ? 'Credit wallet'
            : 'Debit wallet'}
        </Button>
      </DialogFooter>
    </form>
  )
}
