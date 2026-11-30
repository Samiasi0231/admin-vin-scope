
import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import * as Yup from 'yup'
import { endpoints } from '@/api/endpoints'
import type { LoginPayload, LoginResponse } from '@/api/types'
import { Button } from '@/components/material/button'
import { Card, CardBody } from '@/components/material/card'
import { TextField } from '@/components/material/text-field'
import { useMutationForm } from '@/api/hooks/use-mutation-form'
import { useStore } from '@/store'

const schema = Yup.object({
  email: Yup.string().email('Enter a valid email').required('Email is required'),
  password: Yup.string().required('Password is required'),
})

export default function Login() {
  const { setAuth, setAdmin } = useStore()
  const navigate = useNavigate()
  const location = useLocation()
  const [params] = useSearchParams()
  const [failure, setFailure] = useState<string | null>(null)
  const [showPassword, setShowPassword] = useState(false)

  const from = (location.state as { from?: string } | null)?.from

  const { formik, isLoading } = useMutationForm<LoginPayload, LoginResponse>({
    endpoint: endpoints.login,
    initialValues: { email: '', password: '' },
    validationSchema: schema,
    skipErrorHandling: true,

    onSuccess: res => {
      if (!res.data) return

      setAuth({
        access_token: res.data.access_token,
        expires_at: res.data.expires_at,
      })

      setAdmin(res.data.admin)

      navigate(from && from !== '/login' ? from : '/', {
        replace: true,
      })
    },

    onError: err => setFailure(err.message),
  })

  return (
    <Card>
      <CardBody className="space-y-5 p-6">
        <div>
          <h1 className="text-lg font-bold text-gray-900">
            Admin sign in
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Use your administrator account.
          </p>
        </div>

        {params.has('expired') && !failure && (
          <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
            Your session has ended. Please sign in again.
          </p>
        )}

        {failure && (
          <p
            role="alert"
            className="rounded-lg bg-red-50 p-3 text-sm text-red-800"
          >
            {failure}
          </p>
        )}

        <form
          onSubmit={e => {
            setFailure(null)
            formik.handleSubmit(e)
          }}
          className="space-y-4"
          noValidate
        >
          <TextField
            label="Email"
            name="email"
            type="email"
            autoComplete="username"
            autoFocus
            value={formik.values.email}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={
              formik.touched.email
                ? formik.errors.email
                : undefined
            }
          />

          <div className="relative">
            <TextField
              label="Password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              className="pr-10"
              value={formik.values.password}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={
                formik.touched.password
                  ? formik.errors.password
                  : undefined
              }
            />

            <button
              type="button"
              onClick={() => setShowPassword(prev => !prev)}
              className="absolute right-3 top-[38px] text-gray-400 transition-colors hover:text-gray-700"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              aria-pressed={showPassword}
            >
              {showPassword ? (
                <EyeOff size={18} />
              ) : (
                <Eye size={18} />
              )}
            </button>
          </div>

          <Button
            type="submit"
            loading={isLoading}
            className="w-full"
          >
            Sign in
          </Button>
        </form>
      </CardBody>
    </Card>
  )
}
