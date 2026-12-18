import { appendParagraph, docToPlainText } from '@stash/shared'
import type { Json, RichDoc } from '@stash/shared'
import { requireUser } from '../lib/auth'
import { resolveStash } from '../lib/stash'
import { getSupabase } from '../lib/supabase'
import { c, fail, success } from '../lib/output'

export async function note(query: string, words: string[]): Promise<void> {
  const user = await requireUser()
  const text = words.join(' ').trim()
  if (!text) return fail('Provide note text, e.g. `stash note work "remember to email Sam"`.')

  const stash = await resolveStash(query)

  // Append a paragraph to the stash's single rich note (upsert on stash_id),
  // keeping the plaintext mirror (`content`) in sync with the rich doc.
  const { data: existing } = await getSupabase()
    .from('scratchpads')
    .select('content, content_json')
    .eq('stash_id', stash.id)
    .maybeSingle()

  // content_json stores a ProseMirror doc; the column's generated type is the broad `Json`.
  const baseDoc = (existing?.content_json as RichDoc | null) ?? null
  const nextDoc = appendParagraph(baseDoc, text)
  const content = docToPlainText(nextDoc)

  const { error } = await getSupabase()
    .from('scratchpads')
    .upsert(
      { stash_id: stash.id, user_id: user.id, content, content_json: nextDoc as unknown as Json },
      { onConflict: 'stash_id' },
    )
  if (error) return fail(error.message)
  success(`Note added to ${stash.icon} ${c.bold(stash.name)}`)
}
