import axios, { type AxiosError } from 'axios'
import dayjs from 'dayjs'
import type { ApiError, IAuth, ValidationError } from './types'
import { endpoints } from './endpoints'
import { storage } from '@/utils/storage'

const baseURL = import.meta.env.VITE_API_BASE_URL

const client = axios.create({
  baseURL,
  headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
})

/** Unauthenticated routes: no Bearer token is sent. */
const NO_BEARER: string[] = [endpoints.login]

function pathOnly(url: string | undefined): string {
  if (!url) return ''
  try {
    if (url.startsWith('http')) return new URL(url).pathname
  } catch {
    /* relative */
  }
  return url.split('?')[0] ?? url
}

function shouldSkipBearer(url: string | undefined): boolean {
  return NO_BEARER.includes(pathOnly(url))
}

function getAuth(): IAuth | null {
  return storage.get<IAuth>(storage.keys.AUTH)
}

function isExpired(auth: IAuth | null): boolean {
  if (!auth?.expires_at) return true
  const expiresAt = dayjs(auth.expires_at)
  return !expiresAt.isValid() || expiresAt.isBefore(dayjs())
}

function normalizeError(error: AxiosError): ApiError {
  const status = error.response?.status
  const body = error.response?.data as Record<string, unknown> | undefined
  const message =
    (typeof body?.message === 'string' ? body.message : null) ??
    (error.code === 'ERR_NETWORK' ? 'Cannot reach the admin API' : null) ??
    error.message ??
    'Request failed'
  const rawData = body?.data
  const fromData = Array.isArray(rawData) ? (rawData as ValidationError[]) : undefined
  const fromBody = body?.errors as ValidationError[] | undefined

  return { message, status, errors: fromData ?? fromBody, data: rawData }
}

function clearSessionAndGoLogin(expired: boolean): void {
  storage.remove(storage.keys.AUTH)
  storage.remove(storage.keys.ADMIN)
  if (typeof window !== 'undefined' && !window.location.pathname.startsWith('/login')) {
    window.location.replace(expired ? '/login?expired=1' : '/login')
  }
}

client.interceptors.request.use(config => {
  if (shouldSkipBearer(config.url)) return config

  const auth = getAuth()
  if (auth) {
    if (isExpired(auth)) {
      clearSessionAndGoLogin(true)
      return Promise.reject({ message: 'Session expired', status: 401 } satisfies ApiError)
    }
    config.headers.Authorization = `Bearer ${auth.access_token}`
  }

  return config
})

client.interceptors.response.use(
  res => res,
  (error: AxiosError) => {
    const apiError = normalizeError(error)

    if (error.response?.status === 401 && error.config && !shouldSkipBearer(error.config.url)) {
      clearSessionAndGoLogin(true)
    }

    return Promise.reject(apiError)
  },
)

export default client