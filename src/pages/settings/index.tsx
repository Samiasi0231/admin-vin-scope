
import { toast } from 'sonner'
import * as Yup from 'yup'
import { endpoints } from '@/api/endpoints'
import type { ChangePasswordPayload, IAuth } from '@/api/types'
import { Button } from '@/components/material/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/material/card'
import { PageHeader } from '@/components/material/page-header'
import { StatusBadge } from '@/components/material/status-badge'
import { TextField } from '@/components/material/text-field'
import { useMutationForm } from '@/api/hooks/use-mutation-form'
import { useStore } from '@/store'
import { fullName } from '@/utils'

interface Values {
  current_password: string
  new_password: string
  confirm_password: string
}

const schema = Yup.object({
  current_password: Yup.string().required('Enter your current password'),
  new_password: Yup.string()
    .min(12, 'At least 12 characters')
    .max(128, 'At most 128 characters')
    .matches(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
      'Use an uppercase letter, a lowercase letter and a number',
    )
    .required('Enter a new password'),
  confirm_password: Yup.string()
    .oneOf([Yup.ref('new_password')], 'Passwords do not match')
    .required('Confirm the new password'),
})

export default function Settings() {
  const { admin, setAuth } = useStore()

  const { formik, isLoading } = useMutationForm<Values, IAuth>({
    endpoint: endpoints.changePassword,
    initialValues: {
      current_password: '',
      new_password: '',
      confirm_password: '',
    },
    validationSchema: schema,
    toPayload: (v): ChangePasswordPayload => ({
      current_password: v.current_password,
      new_password: v.new_password,
    }),
    onSuccess: res => {
      // Changing the password signs out every other session; this one gets a fresh token
      if (res.data) {
        setAuth({
          access_token: res.data.access_token,
          expires_at: res.data.expires_at,
        })
      }

      toast.success('Password changed. Other sessions were signed out')
      formik.resetForm()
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
    <>
      <PageHeader title="Settings" description="Your account." />

      <div className="grid max-w-3xl gap-6">
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Profile</CardTitle>
              <CardDescription>
                Ask the root admin to change these details.
              </CardDescription>
            </div>
          </CardHeader>

          <CardContent>
            <div className="grid gap-5 sm:grid-cols-3">
              <div>
                <div className="text-xs font-semibold tracking-wide text-gray-500 uppercase">
                  Name
                </div>
                <div className="mt-1 text-sm text-gray-800">
                  {admin ? fullName(admin) : '—'}
                </div>
              </div>

              <div>
                <div className="text-xs font-semibold tracking-wide text-gray-500 uppercase">
                  Email
                </div>
                <div className="mt-1 text-sm text-gray-800">
                  {admin?.email ?? '—'}
                </div>
              </div>

              <div>
                <div className="text-xs font-semibold tracking-wide text-gray-500 uppercase">
                  Access
                </div>
                <div className="mt-1">
                  <StatusBadge variant={admin?.is_root ? 'blue' : 'gray'}>
                    {admin?.is_root ? 'Root admin' : 'Admin'}
                  </StatusBadge>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div>
              <CardTitle>Change password</CardTitle>
              <CardDescription>
                Other devices are signed out when you change it.
              </CardDescription>
            </div>
          </CardHeader>

          <CardContent>
            <form
              onSubmit={formik.handleSubmit}
              className="max-w-sm space-y-4"
              noValidate
            >
              <TextField
                label="Current password"
                type="password"
                autoComplete="current-password"
                {...field('current_password')}
              />

              <TextField
                label="New password"
                type="password"
                autoComplete="new-password"
                hint="At least 12 characters, with upper and lower case letters and a number."
                {...field('new_password')}
              />

              <TextField
                label="Confirm new password"
                type="password"
                autoComplete="new-password"
                {...field('confirm_password')}
              />

              <Button type="submit" loading={isLoading}>
                Change password
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </>
  )
}
