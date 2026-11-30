import type { Admin, IAuth } from '@/api/types'

const PREFIX = 'vinscope-admin'

const keys = {
  AUTH: `${PREFIX}:auth`,
  ADMIN: `${PREFIX}:admin`,
} as const

// sessionStorage, not localStorage: the admin session ends when the tab closes.
const store: Storage | undefined = typeof window === 'undefined' ? undefined : window.sessionStorage

function get<T>(key: string): T | null {
  try {
    const raw = store?.getItem(key)
    return raw ? (JSON.parse(raw) as T) : null
  } catch {
    return null
  }
}

function set(key: string, value: unknown): void {
  try {
    store?.setItem(key, JSON.stringify(value))
  } catch {
    /* storage full or blocked */
  }
}

function remove(key: string): void {
  store?.removeItem(key)
}

function getAll(): { auth: IAuth | null; admin: Admin | null } {
  return { auth: get<IAuth>(keys.AUTH), admin: get<Admin>(keys.ADMIN) }
}

export const storage = { keys, get, set, remove, getAll }