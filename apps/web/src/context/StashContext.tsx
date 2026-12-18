import { createContext, useCallback, useContext, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { useAuthContext } from './AuthContext'
import { useRecordTimeEntry } from '../queries/useTimeEntries'
import { useTouchStash } from '../queries/useStashes'

interface StashContextValue {
  activeStashId: string | null
  setActiveStashId: (id: string) => void
  currentSessionStart: string | null
}

const StashContext = createContext<StashContextValue | null>(null)

export function StashProvider({ children }: { children: ReactNode }) {
  const { user } = useAuthContext()
  const recordTimeEntry = useRecordTimeEntry()
  const touchStash = useTouchStash()

  const [activeStashIdState, setActiveStashIdState] = useState<string | null>(null)
  const activeStashIdRef = useRef<string | null>(null)
  const sessionStartRef = useRef<string | null>(null)
  const [currentSessionStart, setCurrentSessionStart] = useState<string | null>(null)

  const setActiveStashId = useCallback(
    (newId: string) => {
      if (newId === activeStashIdRef.current) return

      const now = new Date().toISOString()
      const prevId = activeStashIdRef.current
      const sessionStart = sessionStartRef.current

      if (prevId && sessionStart && user) {
        const durationSeconds = Math.round(
          (Date.now() - new Date(sessionStart).getTime()) / 1000,
        )
        if (durationSeconds > 0) {
          recordTimeEntry.mutate({
            stashId: prevId,
            userId: user.id,
            startedAt: sessionStart,
            endedAt: now,
            durationSeconds,
          })
        }
      }

      touchStash.mutate(newId)

      activeStashIdRef.current = newId
      sessionStartRef.current = now
      setCurrentSessionStart(now)
      setActiveStashIdState(newId)
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [user, recordTimeEntry.mutate, touchStash.mutate],
  )

  return (
    <StashContext.Provider value={{ activeStashId: activeStashIdState, setActiveStashId, currentSessionStart }}>
      {children}
    </StashContext.Provider>
  )
}

export function useStashContext(): StashContextValue {
  const ctx = useContext(StashContext)
  if (!ctx) throw new Error('useStashContext must be used within StashProvider')
  return ctx
}
