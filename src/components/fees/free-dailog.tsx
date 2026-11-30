import { useState } from 'react'
import { toast } from 'sonner'
import * as Yup from 'yup'
import { endpoints } from '@/api/endpoints'
import {
  FEE_CODES,
  type CreateFeePayload,
  type Fee,
  type FeeCode,
  type FeeType,
  type UpdateFeePayload,
  type UserSummary,
} from '@/api/types'
import { Button } from '@/components/material/button'
import { SelectField, TextField } from '@/components/material/text-field'
import { UserPicker } from '@/components/material/use-picker'
import { Dialog, DialogFooter } from '@/components/ui/dialog'
import { useMutationForm } from '@/api/hooks/use-mutation-form'
import { fullName } from '@/utils'

interface Values {
  code: FeeCode
  name: string
  type: FeeType
  amount: number | ''
  max: number | ''
}

const schema = Yup.object({
  name: Yup.string()
    .trim()
    .min(2, 'At least 2 characters')
    .max(100, 'At most 100 characters')
    .required('Name is required'),
  amount: Yup.number()
    .typeError('Enter an amount')
    .min(0, 'Cannot be negative')
    .required('Amount is required')
    .test('whole', 'A flat fee must be a whole number of credits', function (v) {
      return this.parent.type !== 'flat' || Number.isInteger(v)
    })
    .test('percent', 'A percentage cannot be more than 100', function (v) {
      return this.parent.type !== 'percent' || (v ?? 0) <= 100
    }),
  max: Yup.number()
    .typeError('Enter a number')
    .positive('Must be greater than 0')
    .nullable(),
})

interface Props {
  open: boolean
  onClose: () => void
  /** Pass a fee to edit it; leave out to create one. */
  fee?: Fee | null
}

export function FeeDialog({ open, onClose, fee }: Props) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={fee ? 'Edit fee' : 'New fee'}
      description={
        fee
          ? 'Changes apply to the next charge.'
          : 'A user fee overrides the platform fee for that user. Only one fee can exist per user and code.'
      }
    >
      <FeeForm fee={fee ?? null} onClose={onClose} />
    </Dialog>
  )
}

function FeeForm({ fee, onClose }: { fee: Fee | null; onClose: () => void }) {
  const editing = !!fee
  const [scope, setScope] = useState<'platform' | 'user'>('platform')
  const [picked, setPicked] = useState<UserSummary | null>(null)

  const { formik, isLoading } = useMutationForm<Values, Fee>({
    endpoint: editing ? endpoints.fee : endpoints.fees,
    method: editing ? 'PATCH' : 'POST',
    pathParams: fee ? { id: fee.id } : undefined,
    invalidate: ['/fees'],
    enableReinitialize: false,
    initialValues: {
      code: fee?.code ?? 'vin',
      name: fee?.name ?? '',
      type: fee?.type ?? 'flat',
      amount: fee?.amount ?? '',
      max: fee?.max ?? '',
    },
    validationSchema: schema,
    toPayload: (v): CreateFeePayload | UpdateFeePayload => {
      const amount = Number(v.amount)
      const max = v.type === 'percent' && v.max !== '' ? Number(v.max) : undefined

      if (editing) {
        return {
          name: v.name.trim(),
          type: v.type,
          amount,
          ...(v.type === 'percent' ? { max: max ?? null } : {}),
        }
      }

      return {
        user: scope === 'user' ? (picked?.id ?? null) : null,
        code: v.code,
        name: v.name.trim(),
        type: v.type,
        amount,
        ...(max !== undefined ? { max } : {}),
      }
    },
    onSuccess: () => {
      toast.success(editing ? 'Fee updated' : 'Fee created')
      onClose()
    },
  })

  const allowedTypes = FEE_CODES[formik.values.code].types
  const needsUser = !editing && scope === 'user' && !picked

  return (
    <form onSubmit={formik.handleSubmit} className="space-y-4" noValidate>
      {!editing ? (
        <>
          <SelectField
            label="Applies to"
            value={scope}
            onChange={e => setScope(e.target.value as 'platform' | 'user')}
          >
            <option value="platform">Everyone (platform fee)</option>
            <option value="user">One user</option>
          </SelectField>

          {scope === 'user' && <UserPicker value={picked} onChange={setPicked} />}

          <SelectField
            label="Charge for"
            name="code"
            value={formik.values.code}
            onChange={formik.handleChange}
          >
            {Object.entries(FEE_CODES).map(([code, { label }]) => (
              <option key={code} value={code}>
                {label}
              </option>
            ))}
          </SelectField>
        </>
      ) : (
        <p className="rounded-lg bg-gray-50 px-3 py-2 text-sm text-gray-600">
          {FEE_CODES[fee.code].label} ·{' '}
          {fee.user && 'email' in fee.user
            ? `${fullName(fee.user)} (${fee.user.email})`
            : 'Everyone (platform fee)'}
        </p>
      )}

      <TextField
        label="Name"
        name="name"
        placeholder="VIN lookup"
        value={formik.values.name}
        onChange={formik.handleChange}
        onBlur={formik.handleBlur}
        error={formik.touched.name ? formik.errors.name : undefined}
      />

      <SelectField
        label="Type"
        name="type"
        value={formik.values.type}
        onChange={formik.handleChange}
      >
        {allowedTypes.map(t => (
          <option key={t} value={t}>
            {t === 'flat' ? 'Flat (fixed credits)' : 'Percent'}
          </option>
        ))}
      </SelectField>

      <TextField
        label={formik.values.type === 'flat' ? 'Amount (credits)' : 'Percentage (0–100)'}
        name="amount"
        type="number"
        min={0}
        step={formik.values.type === 'flat' ? 1 : 'any'}
        value={formik.values.amount}
        onChange={formik.handleChange}
        onBlur={formik.handleBlur}
        error={formik.touched.amount ? formik.errors.amount : undefined}
        hint={formik.values.type === 'flat' ? '0 makes it free.' : undefined}
      />

      {formik.values.type === 'percent' && (
        <TextField
          label="Cap (credits, optional)"
          name="max"
          type="number"
          min={1}
          value={formik.values.max}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          error={formik.touched.max ? formik.errors.max : undefined}
        />
      )}

      <DialogFooter>
        <Button variant="secondary" onClick={onClose} disabled={isLoading}>
          Cancel
        </Button>
        <Button type="submit" loading={isLoading} disabled={needsUser}>
          {editing ? 'Save changes' : 'Create fee'}
        </Button>
      </DialogFooter>
    </form>
  )
}