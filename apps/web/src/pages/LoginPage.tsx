import { useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { motion } from 'motion/react'
import { useNavigate } from 'react-router'
import { useAuthContext } from '../context/AuthContext'

const FIELD =
  'w-full rounded-[11px] border border-line bg-input px-3 py-[11px] text-[13px] text-t1 outline-none transition-colors placeholder:text-t4 focus:border-line-strong'

const GoogleIcon = (
  <svg width="17" height="17" viewBox="0 0 18 18" aria-hidden>
    <path d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.874 2.684-6.615z" fill="#4285F4" />
    <path d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332C2.438 15.983 5.482 18 9 18z" fill="#34A853" />
    <path d="M3.964 10.71c-.18-.54-.282-1.117-.282-1.71s.102-1.17.282-1.71V4.958H.957C.347 6.173 0 7.548 0 9s.348 2.827.957 4.042l3.007-2.332z" fill="#FBBC05" />
    <path d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0 5.482 0 2.438 2.017.957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58z" fill="#EA4335" />
  </svg>
)
const AppleIcon = (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden>
    <path d="M13.3 5.5c-.08.06-1.46.84-1.46 2.57 0 2 1.76 2.71 1.81 2.73-.01.04-.28.97-.93 1.92-.58.83-1.18 1.66-2.1 1.66s-1.16-.53-2.22-.53c-1.03 0-1.4.55-2.24.55s-1.42-.77-2.1-1.72C3.28 11.55 2.6 9.79 2.6 8.12c0-2.68 1.74-4.1 3.46-4.1.91 0 1.67.6 2.24.6.54 0 1.39-.63 2.42-.63.39 0 1.79.03 2.58 1.51zM9.6 2.62c.42-.5.72-1.2.72-1.9 0-.1-.01-.2-.03-.27-.68.03-1.5.45-1.99 1.02-.39.44-.75 1.14-.75 1.84 0 .11.02.21.03.25.04.01.11.02.18.02.61 0 1.38-.41 1.84-.96z" />
  </svg>
)
const GitHubIcon = (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden>
    <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0016 8c0-4.42-3.58-8-8-8z" />
  </svg>
)

function AuthBtn({ icon, label, onClick, disabled }: { icon: ReactNode; label: string; onClick?: () => void; disabled?: boolean }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      title={disabled ? 'Coming soon' : undefined}
      className="flex w-full items-center justify-center gap-2.5 rounded-[11px] border border-line-hover bg-surface py-[11px] text-[13px] font-medium text-t1 transition-all duration-200 hover:border-line-strong hover:bg-elevated hover:shadow-[0_8px_24px_rgba(0,0,0,0.3)] disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:border-line-hover disabled:hover:bg-surface disabled:hover:shadow-none"
    >
      {icon}
      {label}
      {disabled && <span className="ml-1 rounded border border-line bg-elevated px-1.5 py-px text-[9px] font-semibold uppercase tracking-wide text-t4">soon</span>}
    </button>
  )
}

export default function LoginPage() {
  const { signInWithPassword, signInWithGoogle, loading } = useAuthContext()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handlePasswordSubmit(e: FormEvent) {
    e.preventDefault()
    if (!email.trim() || !password || submitting) return
    setSubmitting(true)
    setError(null)
    const { error: signInError } = await signInWithPassword(email.trim(), password)
    if (signInError) {
      setError(signInError)
      setSubmitting(false)
      return
    }
    // Password sign-in has no OAuth redirect — navigate explicitly.
    void navigate('/dashboard', { replace: true })
  }

  return (
    <div className="relative flex h-screen flex-col items-center justify-center overflow-hidden bg-app">
      {/* Animated aurora orbs */}
      <div className="login-orb" style={{ width: 420, height: 420, top: '-12%', left: '14%', background: 'rgba(56,189,248,0.13)', animation: 'orbA 26s ease-in-out infinite, breathe 9s ease-in-out infinite' }} />
      <div className="login-orb" style={{ width: 380, height: 380, bottom: '-8%', right: '10%', background: 'rgba(192,132,252,0.13)', animation: 'orbB 31s ease-in-out infinite, breathe 11s ease-in-out infinite 2s' }} />
      <div className="login-orb" style={{ width: 300, height: 300, top: '35%', right: '28%', background: 'rgba(45,212,191,0.09)', animation: 'orbC 24s ease-in-out infinite, breathe 13s ease-in-out infinite 4s' }} />
      <div className="login-orb" style={{ width: 260, height: 260, bottom: '22%', left: '6%', background: 'rgba(251,146,60,0.07)', animation: 'orbB 36s ease-in-out infinite reverse, breathe 10s ease-in-out infinite 1s' }} />

      {/* Watermark */}
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-16 right-10 select-none font-serif text-[22vw] font-light italic leading-none tracking-[-0.03em] text-t1 opacity-[0.025]"
      >
        Stash
      </div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        className="relative z-[1] flex flex-col items-center"
      >
        <span className="mb-4 font-serif text-[clamp(56px,8vw,96px)] font-light italic leading-none tracking-[-0.03em] text-t1">Stash</span>
        <p className="mb-11 text-[15px] tracking-[0.01em] text-t3">Your work, exactly where you left it.</p>

        <div className="flex w-[280px] flex-col gap-2.5">
          <form onSubmit={handlePasswordSubmit} className="flex flex-col gap-2.5">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email"
              autoComplete="email"
              className={FIELD}
            />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              autoComplete="current-password"
              className={FIELD}
            />
            {error && <p className="text-[12px] text-danger">{error}</p>}
            <button
              type="submit"
              disabled={submitting || !email.trim() || !password}
              className="flex w-full items-center justify-center rounded-[11px] border border-line-hover bg-surface py-[11px] text-[13px] font-medium text-t1 transition-all duration-200 hover:border-line-strong hover:bg-elevated hover:shadow-[0_8px_24px_rgba(0,0,0,0.3)] disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:border-line-hover disabled:hover:bg-surface disabled:hover:shadow-none"
            >
              {submitting ? 'Signing in…' : 'Sign in'}
            </button>
          </form>

          <div className="flex items-center gap-3 py-0.5">
            <span className="h-px flex-1 bg-line" />
            <span className="text-[11px] text-t4">or</span>
            <span className="h-px flex-1 bg-line" />
          </div>

          <AuthBtn icon={GoogleIcon} label="Continue with Google" onClick={() => void signInWithGoogle()} disabled={loading} />
          <AuthBtn icon={AppleIcon} label="Continue with Apple" disabled />
          <AuthBtn icon={GitHubIcon} label="Continue with GitHub" disabled />
        </div>

        <button
          onClick={() => void navigate('/onboarding')}
          className="mt-[26px] text-xs text-t3 transition-colors hover:text-t1"
        >
          First time here? <span className="text-stash-purple">Set up your first stash →</span>
        </button>
        <p className="mt-3.5 text-[11px] text-t4">No credit card required · Free to start</p>
      </motion.div>
    </div>
  )
}
