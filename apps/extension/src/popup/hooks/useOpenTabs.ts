import { useEffect, useState } from 'react'

export interface OpenTab {
  id: number
  url: string
  title: string
  favIconUrl?: string
}

export function useOpenTabs() {
  const [tabs, setTabs] = useState<OpenTab[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    chrome.tabs.query({ currentWindow: true }, (chromeTabs) => {
      const filtered = chromeTabs
        .filter((t) => t.url && !t.url.startsWith('chrome') && !t.url.startsWith('about'))
        .map((t) => ({
          id: t.id ?? 0,
          url: t.url ?? '',
          title: t.title ?? t.url ?? '',
          favIconUrl: t.favIconUrl,
        }))
      setTabs(filtered)
      setLoading(false)
    })
  }, [])

  return { tabs, loading }
}
