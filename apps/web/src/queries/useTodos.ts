import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { Todo } from '@stash/shared'
import { supabase } from '../lib/supabase'
import type { MutationErrorOptions } from '../types/mutations'

type TodoRow = {
  id: string
  stash_id: string
  user_id: string
  text: string
  is_done: boolean
  order: number
  created_at: string
}

export function rowToTodo(row: TodoRow): Todo {
  return {
    id: row.id,
    stashId: row.stash_id,
    text: row.text,
    isDone: row.is_done,
    order: row.order,
    createdAt: row.created_at,
  }
}

export const todoKeys = {
  byStash: (stashId: string) => ['todos', stashId] as const,
}

export function useTodos(stashId: string | null) {
  return useQuery({
    queryKey: todoKeys.byStash(stashId ?? ''),
    queryFn: async () => {
      if (!stashId) return []
      const { data, error } = await supabase
        .from('todos')
        .select('*')
        .eq('stash_id', stashId)
        .order('order', { ascending: true })
      if (error) throw error
      return data.map(rowToTodo)
    },
    enabled: !!stashId,
  })
}

export function useAddTodo(options?: MutationErrorOptions) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({
      stashId,
      userId,
      text,
      order,
    }: {
      stashId: string
      userId: string
      text: string
      order: number
    }) => {
      const { data, error } = await supabase
        .from('todos')
        .insert({ stash_id: stashId, user_id: userId, text, order })
        .select()
        .single()
      if (error) throw error
      return rowToTodo(data)
    },
    onSuccess: (_data, vars) =>
      qc.invalidateQueries({ queryKey: todoKeys.byStash(vars.stashId) }),
    onError: (error, vars) => options?.onError?.(error, vars),
  })
}

export function useToggleTodo(options?: MutationErrorOptions) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({
      todoId,
      stashId,
      isDone,
    }: {
      todoId: string
      stashId: string
      isDone: boolean
    }) => {
      const { error } = await supabase
        .from('todos')
        .update({ is_done: isDone })
        .eq('id', todoId)
      if (error) throw error
      return stashId
    },
    onSuccess: (stashId) =>
      qc.invalidateQueries({ queryKey: todoKeys.byStash(stashId) }),
    onError: (error, vars) => options?.onError?.(error, vars),
  })
}

export function useDeleteTodo(options?: MutationErrorOptions) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ todoId, stashId }: { todoId: string; stashId: string }) => {
      const { error } = await supabase.from('todos').delete().eq('id', todoId)
      if (error) throw error
      return stashId
    },
    onSuccess: (stashId) =>
      qc.invalidateQueries({ queryKey: todoKeys.byStash(stashId) }),
    onError: (error, vars) => options?.onError?.(error, vars),
  })
}

export function useReorderTodos(options?: MutationErrorOptions) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({
      stashId,
      todos,
    }: {
      stashId: string
      todos: Array<{ id: string; order: number }>
    }) => {
      const updates = todos.map(({ id, order }) =>
        supabase.from('todos').update({ order }).eq('id', id),
      )
      const results = await Promise.all(updates)
      for (const { error } of results) {
        if (error) throw error
      }
      return stashId
    },
    onSuccess: (stashId) =>
      qc.invalidateQueries({ queryKey: todoKeys.byStash(stashId) }),
    onError: (error, vars) => options?.onError?.(error, vars),
  })
}
