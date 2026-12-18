import { useState } from 'react'

export interface TabFaviconProps {
  url: string
  size?: number
}

/** A tab's favicon (via Google's s2 service), with a neutral square fallback. */
export function TabFavicon({ url, size = 13 }: TabFaviconProps) {
  const [errored, setErrored] = useState(false)

  let host = ''
  try {
    host = new URL(url).hostname
  } catch {
    // not a parseable URL — fall through to the placeholder
  }

  if (errored || !host) {
    return (
      <span
        className="inline-block shrink-0 rounded-[3px] bg-elevated"
        style={{ width: size, height: size }}
      />
    )
  }

  return (
    <img
      src={`https://www.google.com/s2/favicons?sz=16&domain=${host}`}
      width={size}
      height={size}
      alt=""
      className="shrink-0 rounded-[2px] opacity-80"
      onError={() => setErrored(true)}
    />
  )
}
