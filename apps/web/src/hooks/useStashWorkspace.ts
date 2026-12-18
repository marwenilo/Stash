import type { RichDoc, Stash, Tab } from '@stash/shared'
import { MAX_GOLDEN_LINKS, appendParagraph, docToPlainText, plainTextToDoc } from '@stash/shared'
import { useAuthContext } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import {
  useTabs, useAddTab, useRemoveTab, useToggleTabGolden,
  useMarkTabOpened, useSweepStaleTabs, isTabStale,
} from '../queries/useTabs'
import { useTodos, useAddTodo, useToggleTodo, useDeleteTodo, useReorderTodos } from '../queries/useTodos'
import { useScratchpad, useUpsertScratchpad } from '../queries/useScratchpad'
import { useSetDeadline, useParkSession, useClearPark } from '../queries/useStashes'

const URL_RE = /^(https?:\/\/\S+|[\w-]+(\.[\w-]+)+(\/\S*)?)$/

/**
 * Everything the active stash's workspace needs: server data + every mutation
 * handler, wired with toasts. Shared by the dashboard strips (quick-capture,
 * welcome-back, park) and the bento grid so they act on one source of truth.
 */
export function useStashWorkspace(stash: Stash | null) {
  const stashId = stash?.id ?? null
  const { user } = useAuthContext()
  const toast = useToast()

  const { data: tabs = [] } = useTabs(stashId)
  const { data: todos = [] } = useTodos(stashId)
  const { data: scratchpad = null } = useScratchpad(stashId)

  const addTabMut = useAddTab({ onError: (_error, vars) => toast.error(`Failed to add tab "${vars.title}"`) })
  const removeTabMut = useRemoveTab({ onError: () => toast.error('Failed to remove tab') })
  const toggleGoldenMut = useToggleTabGolden({ onError: () => toast.error('Failed to update golden link') })
  const markOpenedMut = useMarkTabOpened()
  const sweepMut = useSweepStaleTabs({ onError: () => toast.error('Failed to sweep stale tabs') })
  const addTodoMut = useAddTodo({ onError: () => toast.error('Failed to add todo') })
  const toggleTodoMut = useToggleTodo({ onError: () => toast.error('Failed to update todo') })
  const deleteTodoMut = useDeleteTodo({ onError: () => toast.error('Failed to delete todo') })
  const reorderTodosMut = useReorderTodos({ onError: () => toast.error('Failed to reorder todos') })
  const upsertScratchMut = useUpsertScratchpad({ onError: () => toast.error('Failed to save scratchpad') })
  const setDeadlineMut = useSetDeadline({ onError: () => toast.error('Failed to update deadline') })
  const parkMut = useParkSession({ onError: () => toast.error('Failed to park session') })
  const clearParkMut = useClearPark({ onError: () => toast.error('Failed to clear parked session') })

  const goldenCount = tabs.filter((t) => t.isGolden).length
  const atGoldenCap = goldenCount >= MAX_GOLDEN_LINKS
  const staleTabs = tabs.filter(isTabStale)

  function insertTab(url: string, title: string, onSuccess?: () => void) {
    if (!user || !stashId) return
    addTabMut.mutate(
      { stashId, userId: user.id, url, title, addedFrom: 'manual' },
      { onSuccess: () => onSuccess?.() },
    )
  }
  function insertTodo(text: string, onSuccess?: () => void) {
    if (!user || !stashId) return
    const maxOrder = todos.reduce((m, t) => Math.max(m, t.order), -1)
    addTodoMut.mutate(
      { stashId, userId: user.id, text, order: maxOrder + 1 },
      { onSuccess: () => onSuccess?.() },
    )
  }
  function saveScratch(content: string, contentJson: RichDoc, onSuccess?: () => void) {
    if (!user || !stashId) return
    upsertScratchMut.mutate({ stashId, userId: user.id, content, contentJson }, { onSuccess: () => onSuccess?.() })
  }

  // ── tabs ──
  function addTab(url: string, title: string) {
    insertTab(url, title, () => toast.success(`Tab "${title}" added`))
  }
  function removeTab(tabId: string) {
    if (stashId) removeTabMut.mutate({ tabId, stashId })
  }
  function toggleGolden(tabId: string) {
    const tab = tabs.find((t) => t.id === tabId)
    if (!tab || !stashId) return
    if (!tab.isGolden && atGoldenCap) {
      toast.info(`Golden links are capped at ${MAX_GOLDEN_LINKS}`)
      return
    }
    toggleGoldenMut.mutate({ tabId, stashId, isGolden: !tab.isGolden })
  }
  function markOpened(tabId: string) {
    if (stashId) markOpenedMut.mutate({ tabId, stashId })
  }
  function sweepStale() {
    if (!stashId || staleTabs.length === 0) return
    const ids = staleTabs.map((t) => t.id)
    sweepMut.mutate(
      { tabIds: ids, stashId },
      { onSuccess: () => toast.success(`Swept ${ids.length} stale tab${ids.length > 1 ? 's' : ''} 🧹`) },
    )
  }

  // ── todos ──
  function addTodo(text: string) {
    insertTodo(text)
  }
  function toggleTodo(todoId: string) {
    const todo = todos.find((t) => t.id === todoId)
    if (!todo || !stashId) return
    const willComplete = !todo.isDone
    toggleTodoMut.mutate({ todoId, stashId, isDone: willComplete }, {
      onSuccess: () => {
        const doneAfter = todos.filter((t) => (t.id === todoId ? willComplete : t.isDone)).length
        if (willComplete && doneAfter === todos.length && todos.length > 0) {
          toast.success('All todos complete! 🎉')
        }
      },
    })
  }
  function deleteTodo(todoId: string) {
    if (stashId) deleteTodoMut.mutate({ todoId, stashId })
  }
  function reorderTodos(orderedIds: string[]) {
    if (stashId) reorderTodosMut.mutate({ stashId, todos: orderedIds.map((id, i) => ({ id, order: i })) })
  }

  // ── ⚡ quick capture: url → tab · long/multiline → scratchpad · else → todo ──
  function quickCapture(raw: string) {
    const txt = raw.trim()
    if (!txt || !stashId) return
    if (URL_RE.test(txt)) {
      const url = txt.startsWith('http') ? txt : `https://${txt}`
      const title = url.replace(/^https?:\/\/(www\.)?/, '').split('/')[0] ?? ''
      insertTab(url, title, () => toast.success(`⚡ Tab "${title}" added`))
      return
    }
    if (txt.length > 100 || txt.includes('\n')) {
      // Append onto the rich doc (source of truth), then mirror to plaintext.
      const baseDoc = scratchpad?.contentJson ?? plainTextToDoc(scratchpad?.content ?? '')
      const nextDoc = appendParagraph(baseDoc, txt)
      saveScratch(docToPlainText(nextDoc), nextDoc, () => toast.success('⚡ Added to scratchpad'))
      return
    }
    insertTodo(txt, () => toast.success('⚡ Todo added'))
  }

  // ── deadline ──
  function setDeadline(deadline: string | null) {
    if (!stashId) return
    setDeadlineMut.mutate({ id: stashId, deadline }, {
      onSuccess: () => toast.success(deadline ? 'Deadline set ⏱' : 'Deadline cleared'),
    })
  }

  // ── 📌 park / resume ──
  function park(note: string | null) {
    if (!stashId) return
    const OPEN_MS = 2 * 24 * 60 * 60 * 1000
    const open = tabs.filter((t) => t.openedAt && Date.now() - new Date(t.openedAt).getTime() <= OPEN_MS)
    const snapshot = (open.length ? open : tabs.filter((t) => t.isGolden)).map((t) => t.id)
    parkMut.mutate({ id: stashId, note: note || null, tabIds: snapshot }, {
      onSuccess: () =>
        toast.success(
          snapshot.length
            ? `Session parked 📌 — snapshotted ${snapshot.length} tab${snapshot.length > 1 ? 's' : ''}`
            : 'Session parked 📌',
        ),
    })
  }
  function resume() {
    if (!stash || !stashId) return
    const parked = (stash.parkedTabIds ?? [])
      .map((id) => tabs.find((t) => t.id === id))
      .filter((t): t is Tab => Boolean(t))
    const golden = tabs.filter((t) => t.isGolden)
    const toOpen = parked.length ? parked : golden.length ? golden : tabs.slice(0, 3)
    toOpen.forEach((t) => {
      window.open(t.url, '_blank')
      markOpenedMut.mutate({ tabId: t.id, stashId })
    })
    clearParkMut.mutate(stashId)
    toast.success(
      parked.length
        ? `Reopened ${parked.length} tab${parked.length > 1 ? 's' : ''} — right where you left off`
        : `Restored ${toOpen.length} tab${toOpen.length > 1 ? 's' : ''} — welcome back`,
    )
  }
  function dismissPark() {
    if (stashId) clearParkMut.mutate(stashId)
  }

  return {
    tabs, todos, scratchpad,
    goldenCount, atGoldenCap, staleTabs,
    addTab, removeTab, toggleGolden, markOpened, sweepStale,
    addTodo, toggleTodo, deleteTodo, reorderTodos,
    saveScratch,
    quickCapture, setDeadline, park, resume, dismissPark,
  }
}

export type StashWorkspace = ReturnType<typeof useStashWorkspace>
