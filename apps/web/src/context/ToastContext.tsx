import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'

interface Toast {
  id: string
  type: 'success' | 'error' | 'info'
  message: string
  description?: string
}

interface ToastContextValue {
  success: (message: string, description?: string) => void
  error: (message: string, description?: string) => void
  info: (message: string, description?: string) => void
}

const ToastContext = createContext<ToastContextValue | null>(null)

const DURATION = 3500

/** Per-type accent (luminous, matches the Obsidian toast design). */
const TOAST_STYLE: Record<Toast['type'], { border: string; iconBg: string; text: string; icon: string }> = {
  info: { border: 'rgba(56,189,248,0.3)', iconBg: 'rgba(56,189,248,0.12)', text: '#38BDF8', icon: 'ℹ' },
  success: { border: 'rgba(110,231,183,0.3)', iconBg: 'rgba(110,231,183,0.12)', text: '#6EE7B7', icon: '✓' },
  error: { border: 'rgba(244,120,120,0.3)', iconBg: 'rgba(244,120,120,0.12)', text: '#F47878', icon: '✕' },
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])
  const timers = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map())

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
    const timer = timers.current.get(id)
    if (timer) { clearTimeout(timer); timers.current.delete(id) }
  }, [])

  const show = useCallback(
    (type: Toast['type'], message: string, description?: string) => {
      const id = crypto.randomUUID()
      setToasts((prev) => [...prev.slice(-4), { id, type, message, description }])
      const timer = setTimeout(() => dismiss(id), DURATION)
      timers.current.set(id, timer)
    },
    [dismiss],
  )

  useEffect(() => {
    return () => { timers.current.forEach(clearTimeout) }
  }, [])

  const success = useCallback((m: string, d?: string) => show('success', m, d), [show])
  const error = useCallback((m: string, d?: string) => show('error', m, d), [show])
  const info = useCallback((m: string, d?: string) => show('info', m, d), [show])

  return (
    <ToastContext.Provider value={{ success, error, info }}>
      {children}
      {/* Toaster */}
      <div className="pointer-events-none fixed bottom-6 right-5 z-[90] flex flex-col items-end gap-2">
        <AnimatePresence initial={false}>
          {toasts.map((toast) => {
            const s = TOAST_STYLE[toast.type]
            return (
              <motion.div
                key={toast.id}
                layout
                initial={{ opacity: 0, x: 20, scale: 0.95 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: 20, scale: 0.95 }}
                transition={{ duration: 0.2, ease: 'easeOut' }}
                className="pointer-events-auto flex items-start gap-2.5 rounded-[12px] border bg-modal px-3.5 py-2.5 shadow-[0_8px_32px_rgba(0,0,0,0.4)]"
                style={{ minWidth: 240, maxWidth: 340, borderColor: s.border }}
              >
                <span
                  className="flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full text-[13px] font-bold leading-none"
                  style={{ background: s.iconBg, color: s.text }}
                >
                  {s.icon}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-xs leading-snug text-t2">{toast.message}</p>
                  {toast.description && <p className="mt-0.5 text-[11px] text-t4">{toast.description}</p>}
                </div>
                <button
                  onClick={() => dismiss(toast.id)}
                  className="shrink-0 text-[13px] leading-none text-t3 transition-colors hover:text-t1"
                >
                  ✕
                </button>
              </motion.div>
            )
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  )
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used within ToastProvider')
  return ctx
}
