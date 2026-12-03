import { useCallback, useMemo, useSyncExternalStore } from 'react'

// There is no viewport on the server, so a query can't match there. The same value is used for
// the hydration render (keeps the markup identical); React re-reads the real one right after.
const getServerSnapshot = () => false

export function useMediaQuery(query: string): boolean {
  const mql = useMemo(
    () =>
      typeof window !== 'undefined' && typeof window.matchMedia === 'function'
        ? window.matchMedia(query)
        : null,
    [query],
  )

  const subscribe = useCallback(
    (onChange: () => void) => {
      if (!mql) return () => {}
      mql.addEventListener('change', onChange)
      return () => mql.removeEventListener('change', onChange)
    },
    [mql],
  )
  const getSnapshot = useCallback(() => mql?.matches ?? false, [mql])

  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
}
