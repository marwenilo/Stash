const WEB_APP_URL = import.meta.env.VITE_WEB_APP_URL as string

export function SignedOut() {
  function openWebApp() {
    chrome.tabs.create({ url: WEB_APP_URL })
  }

  return (
    <div className="relative flex flex-1 flex-col items-center justify-center gap-3 overflow-hidden p-7 text-center">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{ background: 'radial-gradient(ellipse 70% 50% at 50% 0%, var(--acc-glow) 0%, transparent 70%)' }}
      />
      <span className="relative text-3xl">🔒</span>
      <p className="relative text-sm font-medium text-t1">Sign in to Stash</p>
      <p className="relative text-xs leading-relaxed text-t3">
        Open the Stash web app and sign in with Google. This extension picks up your session
        automatically — no separate login.
      </p>
      <button
        onClick={openWebApp}
        className="relative mt-1 rounded-[11px] border border-[color-mix(in_srgb,var(--acc)_55%,transparent)] bg-[var(--acc-bg)] px-4 py-2 text-sm font-semibold text-[var(--acc)] shadow-[0_0_20px_var(--acc-glow)] transition-all hover:brightness-110"
      >
        Open Stash to sign in
      </button>
    </div>
  )
}
