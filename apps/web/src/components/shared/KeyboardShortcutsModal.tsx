import { motion } from 'motion/react'

const SHORTCUTS: { keys: string[]; label: string }[] = [
  { keys: ['⌘', 'K'], label: 'Open search / command palette' },
  { keys: ['⌘', '1–9'], label: 'Jump to stash 1–9' },
  { keys: ['?'], label: 'Show keyboard shortcuts' },
  { keys: ['Esc'], label: 'Close modal / palette' },
  { keys: ['↑', '↓'], label: 'Navigate in palette' },
  { keys: ['↵'], label: 'Select in palette' },
]

export interface KeyboardShortcutsModalProps {
  onClose: () => void
}

export function KeyboardShortcutsModal({ onClose }: KeyboardShortcutsModalProps) {
  return (
    <>
      <div className="fixed inset-0 z-[65] bg-[var(--bg-overlay)] backdrop-blur-[8px]" onClick={onClose} />
      <motion.div
        initial={{ opacity: 0, scale: 0.97, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.97, y: 8 }}
        transition={{ duration: 0.16, ease: 'easeOut' }}
        className="fixed left-1/2 top-1/2 z-[66] w-full max-w-sm -translate-x-1/2 -translate-y-1/2 rounded-[16px] border border-line-hover bg-modal p-6 shadow-[var(--shadow-modal)]"
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-t1">Keyboard shortcuts</h2>
          <button onClick={onClose} className="p-1 text-base leading-none text-t3 transition-colors hover:text-t1">✕</button>
        </div>
        <ul className="flex flex-col divide-y divide-[var(--border)]">
          {SHORTCUTS.map(({ keys, label }) => (
            <li key={label} className="flex items-center justify-between py-2.5">
              <span className="text-[13px] text-t2">{label}</span>
              <div className="flex items-center gap-1">
                {keys.map((key) => (
                  <kbd key={key} className="rounded-[5px] border border-line bg-elevated px-1.5 py-0.5 font-mono text-[11px] text-t3">
                    {key}
                  </kbd>
                ))}
              </div>
            </li>
          ))}
        </ul>
      </motion.div>
    </>
  )
}
