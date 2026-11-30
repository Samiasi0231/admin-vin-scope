
import { useEffect, useRef } from 'react'
import {
  useFormik,
  type FormikConfig,
  type FormikValues,
} from 'formik'

import type { ApiResponse } from '@/api/types'
import {
  useMutation,
  type UseMutationOptions,
} from './use-api'

interface Options<V extends FormikValues, R>
  extends Omit<UseMutationOptions<R>, 'formik'> {
  endpoint: string
  pathParams?: Record<string, string | number>
  toPayload?: (values: V) => unknown
  initialValues: V
  validationSchema?: FormikConfig<V>['validationSchema']
  enableReinitialize?: boolean
}

export function useMutationForm<
  V extends FormikValues,
  R = unknown,
>({
  endpoint,
  pathParams,
  toPayload,
  initialValues,
  validationSchema,
  enableReinitialize,
  ...mutationOptions
}: Options<V, R>) {
  const triggerRef = useRef<
    ((
      data?: unknown,
      pathParams?: Record<string, string | number>,
    ) => Promise<ApiResponse<R> | undefined>) | null
  >(null)

  const formik = useFormik<V>({
    initialValues,
    validationSchema,
    enableReinitialize,

    onSubmit: async values => {
      await triggerRef.current?.(
        toPayload ? toPayload(values) : values,
        pathParams,
      )
    },
  })

  const mutation = useMutation<R, unknown>(
    endpoint,
    {
      ...mutationOptions,
      formik,
    },
  )

  useEffect(() => {
    triggerRef.current = mutation.trigger
  }, [mutation.trigger])

  return {
    formik,
    isLoading: mutation.isLoading,
    trigger: mutation.trigger,
  }
}
