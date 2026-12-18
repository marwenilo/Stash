import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { useAuthContext } from '../context/AuthContext'

export default function CliAuthPage() {
  const { session } = useAuthContext()
  const [copied, setCopied] = useState(false)

  // Pack the tokens the CLI needs into a single copyable, base64'd blob.
  const code = useMemo(() => {
    if (!session) return ''
    return btoa(
      JSON.stringify({
        access_token: session.access_token,
        refresh_token: session.refresh_token,
      }),
    )
  }, [session])

  async function handleCopy() {
    await navigator.clipboard.writeText(code)
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-app px-4">
      <div className="w-full max-w-md rounded-[20px] border border-line-hover bg-modal p-8 shadow-[var(--shadow-modal)]">
        <div className="mb-5 flex items-center gap-2.5">
          <span className="text-2xl">⌘</span>
          <h1 className="font-serif text-2xl font-light italic tracking-[-0.02em] text-t1">
            Connect the CLI
          </h1>
        </div>

        <ol className="mb-5 flex flex-col gap-1.5 text-sm text-t2">
          <li>
            <span className="text-t4">1.</span> In your terminal, run{' '}
            <code className="rounded bg-elevated px-1.5 py-0.5 font-mono text-[12px] text-t1">stash login</code>
          </li>
          <li>
            <span className="text-t4">2.</span> Copy the code below and paste it when prompted
          </li>
        </ol>

        <textarea
          readOnly
          value={code}
          onFocus={(e) => e.currentTarget.select()}
          className="mb-3 h-28 w-full resize-none rounded-[10px] border border-line bg-input p-3 font-mono text-[11px] leading-relaxed text-t2 outline-none focus:border-line-strong"
        />

        <button
          onClick={() => void handleCopy()}
          disabled={!code}
          className="w-full rounded-[11px] border border-[color-mix(in_srgb,var(--acc)_50%,transparent)] bg-[var(--acc-bg)] py-2.5 text-sm font-semibold text-[var(--acc)] transition-all hover:brightness-110 disabled:opacity-50"
        >
          {copied ? 'Copied ✓' : 'Copy code'}
        </button>

        <p className="mt-4 text-[11px] leading-relaxed text-t4">
          This code carries your session tokens — treat it like a password and don’t share it. It
          expires when your session does.
        </p>

        <Link
          to="/dashboard"
          className="mt-5 block text-center text-xs text-t3 transition-colors hover:text-t1"
        >
          ← Back to dashboard
        </Link>
      </div>
    </div>
  )
}
