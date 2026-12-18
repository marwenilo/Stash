#!/usr/bin/env node
import { Command } from 'commander'
import { login } from './commands/login'
import { logout } from './commands/logout'
import { whoami } from './commands/whoami'
import { list } from './commands/list'
import { open } from './commands/open'
import { add } from './commands/add'
import { todo } from './commands/todo'
import { note } from './commands/note'

const program = new Command()

program
  .name('stash')
  .description('Stash — your workspaces, from the terminal')
  .version('0.0.0')

program
  .command('login')
  .description('Authenticate the CLI with your Stash account')
  .action(login)

program
  .command('logout')
  .description('Sign out and clear stored credentials')
  .action(logout)

program
  .command('whoami')
  .description('Show the signed-in account')
  .action(whoami)

program
  .command('list')
  .alias('ls')
  .description('List your stashes')
  .option('-a, --all', 'include archived stashes')
  .action(list)

program
  .command('open <stash>')
  .description("Open a stash's saved tabs in your browser")
  .option('-p, --print', 'print the URLs instead of opening them')
  .action(open)

program
  .command('add <stash> <url>')
  .description('Save a tab (URL) to a stash')
  .option('-t, --title <title>', 'tab title (defaults to the URL)')
  .action(add)

program
  .command('todo <stash> <text...>')
  .description('Add a todo to a stash')
  .action(todo)

program
  .command('note <stash> <text...>')
  .description("Append a line to a stash's scratchpad")
  .action(note)

program.parseAsync(process.argv).catch((err: unknown) => {
  console.error(err instanceof Error ? err.message : String(err))
  process.exit(1)
})
