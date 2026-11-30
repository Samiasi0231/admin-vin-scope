import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

const numberFormat = new Intl.NumberFormat('en-US')

export function formatNumber(n: number | null | undefined): string {
  return n === null || n === undefined ? '—' : numberFormat.format(n)
}

export const formatCredits = formatNumber

export function formatPercent(n: number | null | undefined): string {
  return n === null || n === undefined ? '—' : `${n}%`
}

export function formatDate(value?: string | null): string {
  if (!value) return '—'
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value))
}

export function formatDay(value?: string | null): string {
  if (!value) return '—'
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(
    new Date(value),
  )
}

/** "2026-11-04" -> "Nov 4" */
export function shortDay(iso: string): string {
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }).format(
    new Date(`${iso}T00:00:00Z`),
  )
}

export function fullName(p?: { first_name?: string; last_name?: string } | null): string {
  if (!p?.first_name) return 'Unknown'
  return `${p.first_name} ${p.last_name ?? ''}`.trim()
}

export function initials(p?: { first_name?: string; last_name?: string } | null): string {
  return `${p?.first_name?.[0] ?? ''}${p?.last_name?.[0] ?? ''}`.toUpperCase()
}

export function replacePathParams(path: string, params: Record<string, string | number>): string {
  return Object.entries(params).reduce(
    (acc, [key, value]) => acc.replace(new RegExp(`:${key}(?=/|$)`, 'g'), encodeURIComponent(String(value))),
    path,
  )
}

type QueryValue = string | number | boolean | null | undefined

/** Builds "/users?page=2&search=ada", skipping empty values. */
export function buildUrl(path: string, params: Record<string, QueryValue> = {}): string {
  const search = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === '') continue
    search.set(key, String(value))
  }
  const qs = search.toString()
  return qs ? `${path}?${qs}` : path
}

/** Drops empty strings (and empty nested objects) so optional form fields are not sent. */
export function cleanPayload<T>(payload: T): Partial<T> {
  if (payload === null || payload === undefined) {
    return payload as Partial<T>
  }
  if (Array.isArray(payload)) {
    return payload.map(item => cleanPayload(item)) as unknown as Partial<T>
  }
  if (typeof payload === 'object') {
    const result: Record<string, unknown> = {}
    for (const [key, value] of Object.entries(payload)) {
      if (value === '') continue
      if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
        const cleaned = cleanPayload(value)
        if (Object.keys(cleaned as object).length > 0) {
          result[key] = cleaned
        }
        continue
      }
      result[key] = value
    }
    return result as Partial<T>
  }
  return payload as Partial<T>
}