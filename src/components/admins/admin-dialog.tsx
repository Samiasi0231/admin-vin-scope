import { toast } from 'sonner'
import * as Yup from 'yup'
import { endpoints } from '@/api/endpoints'
import type { AdminRow, CreateAdminPayload, UpdateAdminPayload } from '@/api/types'
import { Button } from '@/components/material/button'
import { TextField } from '@/components/material/text-field'
import { Dialog, DialogFooter } from '@/components/ui/dialog'
import { useMutationForm } from '@/api/hooks/use-mutation-form'

interface Values {
  first_name: string
  last_name: string
  email: string
  password: string
}

const name = (label: string) =>
  Yup.string()
    .trim()
    .min(2, 'At least 2 characters')
    .max(100, 'At most 100 characters')
    .required(`${label} is required`)

const createSchema = Yup.object({
  first_name: name('First name'),
  last_name: name('Last name'),
  email: Yup.string().trim().email('Enter a valid email').required('Email is required'),
  password: Yup.string()
    .min(12, 'At least 12 characters')
    .max(128, 'At most 128 characters')
    .required('A password is required'),
})

const editSchema = Yup.object({
  first_name: name('First name'),
  last_name: name('Last name'),
  email: Yup.string().trim().email('Enter a valid email').required('Email is required'),
})

interface Props {
  open: boolean
  onClose: () => void
  admin?: AdminRow | null
}

export function AdminDialog({ open, onClose, admin }: Props) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={admin ? 'Edit admin' : 'New admin'}
      description={
        admin
          ? undefined
          : 'You set the password. Share it with the new admin through a secure channel, and ask them to change it after signing in.'
      }
    >
    <AdminForm admin={admin ?? null} onClose={onClose} />
    </Dialog>
  )
}

function AdminForm({ admin, onClose }: { admin: AdminRow | null; onClose: () => void }) {
  const editing = !!admin
  const { formik, isLoading } = useMutationForm<Values, AdminRow>({
    endpoint: editing ? endpoints.admin : endpoints.admins,
    method: editing ? 'PATCH' : 'POST',
    pathParams: admin ? { id: admin.id } : undefined,
    invalidate: ['/admins', '/dashboard/audit-logs'],
    initialValues: {
      first_name: admin?.first_name ?? '',
      last_name: admin?.last_name ?? '',
      email: admin?.email ?? '',
      password: '',
    },
    validationSchema: editing ? editSchema : createSchema,
    toPayload: (v): CreateAdminPayload | UpdateAdminPayload => {
      const base = {
        first_name: v.first_name.trim(),
        last_name: v.last_name.trim(),
        email: v.email.trim().toLowerCase(),
      }

      return editing ? base : { ...base, password: v.password }
    },
    onSuccess: () => {
      toast.success(editing ? 'Admin updated' : 'Admin created')
      onClose()
    },
  })

  const field = (key: keyof Values) => ({
    name: key,
    value: formik.values[key],
    onChange: formik.handleChange,
    onBlur: formik.handleBlur,
    error: formik.touched[key] ? formik.errors[key] : undefined,
  })

  return (
    <form onSubmit={formik.handleSubmit} className="space-y-4" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="First name" {...field('first_name')} />
        <TextField label="Last name" {...field('last_name')} />
      </div>

      <TextField label="Email" type="email" autoComplete="off" {...field('email')} />

      {!editing && (
        <TextField
          label="Password"
          type="password"
          autoComplete="new-password"
          hint="At least 12 characters."
          {...field('password')}
        />
      )}

      <DialogFooter>
        <Button variant="secondary" onClick={onClose} disabled={isLoading}>
          Cancel
        </Button>
        <Button type="submit" loading={isLoading}>
          {editing ? 'Save changes' : 'Create admin'}
        </Button>
      </DialogFooter>
    </form>
  )
}