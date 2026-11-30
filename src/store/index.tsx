
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'

import type { Admin, IAuth } from '@/api/types'
import { storage } from '@/utils/storage'

interface IState {
  auth: IAuth | null
  admin: Admin | null
  hydrated: boolean
}

export interface StoreContext extends IState {
  setAuth: (auth: IAuth) => void
  setAdmin: (admin: Admin | null) => void
  unsetAuth: () => void
}

const store = createContext<StoreContext | null>(null)

export function StoreProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const [state, setState] = useState<IState>(() => ({
    ...storage.getAll(),
    hydrated: true,
  }))

  const setAuth = useCallback((auth: IAuth) => {
    storage.set(storage.keys.AUTH, auth)

    setState(previous => ({
      ...previous,
      auth,
    }))
  }, [])

  const setAdmin = useCallback((admin: Admin | null) => {
    if (admin) {
      storage.set(storage.keys.ADMIN, admin)
    } else {
      storage.remove(storage.keys.ADMIN)
    }

    setState(previous => ({
      ...previous,
      admin,
    }))
  }, [])

  const unsetAuth = useCallback(() => {
    storage.remove(storage.keys.AUTH)
    storage.remove(storage.keys.ADMIN)

    setState(previous => ({
      ...previous,
      auth: null,
      admin: null,
    }))
  }, [])

  useEffect(() => {
    if (!state.auth) return

    const msLeft =
      new Date(state.auth.expires_at).getTime() - Date.now()

    if (msLeft <= 0) {
      unsetAuth()
      return
    }

    const timer = setTimeout(
      unsetAuth,
      Math.min(msLeft, 2_147_000_000),
    )

    return () => clearTimeout(timer)
  }, [state.auth, unsetAuth])

  const value = useMemo(
    () => ({
      ...state,
      setAuth,
      setAdmin,
      unsetAuth,
    }),
    [state, setAuth, setAdmin, unsetAuth],
  )

  return (
    <store.Provider value={value}>
      {children}
    </store.Provider>
  )
}

export function useStore(): StoreContext {
  const context = useContext(store)

  if (!context) {
    throw new Error(
      'useStore must be used within a StoreProvider',
    )
  }

  return context
}
