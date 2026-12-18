import { useCallback } from 'react'
import type { StashColor } from '@stash/shared'
import { plainTextToDoc } from '@stash/shared'
import { useAuthContext } from '../context/AuthContext'
import { useStashContext } from '../context/StashContext'
import { useCreateStash } from '../queries/useStashes'
import { useAddTab } from '../queries/useTabs'
import { useAddTodo } from '../queries/useTodos'
import { useUpsertScratchpad } from '../queries/useScratchpad'
import { useToast } from '../context/ToastContext'

export interface ImportStashData {
  name: string
  description?: string
  color: StashColor
  icon: string
  tabs?: { url: string; title: string; isGolden: boolean }[]
  todos?: string[]
  scratchpadContent?: string
}

export function useImportStash() {
  const { user } = useAuthContext()
  const { setActiveStashId } = useStashContext()
  const createStash = useCreateStash()
  const addTab = useAddTab()
  const addTodo = useAddTodo()
  const upsertScratchpad = useUpsertScratchpad()
  const toast = useToast()

  return useCallback(
    async (data: ImportStashData) => {
      if (!user) return

      const stash = await createStash.mutateAsync({
        name: data.name,
        description: data.description,
        color: data.color,
        icon: data.icon,
        userId: user.id,
      })

      await Promise.all([
        ...(data.tabs ?? []).map((t) =>
          addTab.mutateAsync({
            stashId: stash.id,
            userId: user.id,
            url: t.url,
            title: t.title,
            addedFrom: 'import' as const,
          }),
        ),
        ...(data.todos ?? []).map((text, i) =>
          addTodo.mutateAsync({
            stashId: stash.id,
            userId: user.id,
            text,
            order: i,
          }),
        ),
        ...(data.scratchpadContent
          ? [
              upsertScratchpad.mutateAsync({
                stashId: stash.id,
                userId: user.id,
                content: data.scratchpadContent,
                contentJson: plainTextToDoc(data.scratchpadContent),
              }),
            ]
          : []),
      ])

      setActiveStashId(stash.id)
      toast.success(`"${data.name}" ready`, 'Started from template')
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [user, createStash.mutateAsync, addTab.mutateAsync, addTodo.mutateAsync, upsertScratchpad.mutateAsync, setActiveStashId, toast],
  )
}
