import type { Tab } from '@stash/shared'
import { TabFavicon } from '../TabFavicon'
import { EmptyBox } from '../EmptyBox'

export interface GoldenLinksBoxProps {
  tabs: Tab[]
}

/** Spotlight for the starred (golden) tabs — pinned, never auto-archived. */
export function GoldenLinksBox({ tabs }: GoldenLinksBoxProps) {
  const golden = tabs.filter((t) => t.isGolden)

  if (golden.length === 0) {
    return <EmptyBox icon="★" line1="No golden links yet" line2="Star any tab to pin it here. Max 10 per stash." />
  }

  return (
    <div className="flex flex-col gap-1.5">
      {golden.map((tab) => (
        <a
          key={tab.id}
          href={tab.url}
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-2 rounded-[9px] border border-line bg-elevated px-2.5 py-[7px] no-underline transition-colors hover:border-[color-mix(in_srgb,var(--acc)_40%,transparent)] hover:bg-[var(--acc-bg)]"
        >
          <span className="text-[11px] text-[#FCD34D] drop-shadow-[0_0_3px_rgba(252,211,77,0.5)]">★</span>
          <TabFavicon url={tab.url} />
          <span className="flex-1 truncate text-xs text-t2">{tab.title}</span>
          <span className="text-[9px] text-t4">↗</span>
        </a>
      ))}
    </div>
  )
}
