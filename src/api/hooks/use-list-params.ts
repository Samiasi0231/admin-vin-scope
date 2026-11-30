
import { useCallback, useState } from 'react'

export function useListParams<T extends Record<string, string>>(
  initial: T,
) {
  const [filters, setFilters] = useState<T>(initial)
  const [page, setPage] = useState(1)

  const update = useCallback((patch: Partial<T>) => {
    setFilters(current => ({
      ...current,
      ...patch,
    }))

    setPage(1)
  }, [])

  const reset = useCallback(() => {
    setFilters(initial)
    setPage(1)
  }, [initial])

  return {
    filters,
    page,
    setPage,
    update,
    reset,
  }
}
