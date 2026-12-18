import { requireUser } from '../lib/auth'
import { c } from '../lib/output'

export async function whoami(): Promise<void> {
  const user = await requireUser()
  console.log(c.bold(user.email ?? user.id))
  console.log(c.dim(`id: ${user.id}`))
}
