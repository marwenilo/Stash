const useColor = Boolean(process.stdout.isTTY) && !process.env.NO_COLOR

function wrap(code: string, s: string): string {
  return useColor ? `\x1b[${code}m${s}\x1b[0m` : s
}

export const c = {
  dim: (s: string) => wrap('2', s),
  bold: (s: string) => wrap('1', s),
  green: (s: string) => wrap('32', s),
  red: (s: string) => wrap('31', s),
  cyan: (s: string) => wrap('36', s),
  yellow: (s: string) => wrap('33', s),
}

export function success(msg: string): void {
  console.log(`${c.green('✓')} ${msg}`)
}

export function error(msg: string): void {
  console.error(`${c.red('✗')} ${msg}`)
}

/** Print an error and exit non-zero. */
export function fail(msg: string): never {
  error(msg)
  process.exit(1)
}
