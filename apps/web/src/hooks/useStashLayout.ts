import { useCallback, useEffect, useState } from 'react'
import type { Layout, ResponsiveLayouts } from 'react-grid-layout'
import { BOX_IDS, DEFAULT_LAYOUTS } from '../components/dashboard/gridLayouts'

const storageKey = (stashId: string) => `stash-layout-${stashId}`

/** Load a stash's saved grid layout, falling back to defaults if absent or stale. */
function load(stashId: string): ResponsiveLayouts<string> {
  try {
    const raw = localStorage.getItem(storageKey(stashId))
    if (raw) {
      // localStorage JSON is untyped; it's our own serialized ResponsiveLayouts.
      const parsed = JSON.parse(raw) as ResponsiveLayouts<string>
      const ids = new Set((parsed.lg ?? []).map((item) => item.i))
      // Only trust the saved layout if it still covers every current box
      // (guards against layouts saved before boxes were added/removed, e.g. music).
      if (BOX_IDS.every((id) => ids.has(id))) return parsed
    }
  } catch {
    /* corrupt/unavailable storage → defaults */
  }
  return DEFAULT_LAYOUTS
}

/**
 * Per-stash dashboard layout state, persisted to localStorage. Reloads when the
 * active stash changes so each stash keeps its own arrangement.
 */
export function useStashLayout(stashId: string) {
  const [layouts, setLayouts] = useState<ResponsiveLayouts<string>>(() => load(stashId))

  useEffect(() => {
    setLayouts(load(stashId))
  }, [stashId])

  const onLayoutChange = useCallback(
    (_current: Layout, all: ResponsiveLayouts<string>) => {
      setLayouts(all)
      try {
        localStorage.setItem(storageKey(stashId), JSON.stringify(all))
      } catch {
        /* storage full/unavailable → keep in-memory only */
      }
    },
    [stashId],
  )

  return { layouts, onLayoutChange }
}
