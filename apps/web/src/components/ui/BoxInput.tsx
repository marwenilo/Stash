import type { KeyboardEvent } from 'react'

export interface BoxInputProps {
  value: string
  onChange: (value: string) => void
  onKeyDown?: (e: KeyboardEvent<HTMLInputElement>) => void
  placeholder?: string
  type?: 'text' | 'url'
  autoFocus?: boolean
}

/** The standard near-black box-footer input; border + bg brighten on focus. */
export function BoxInput({ value, onChange, onKeyDown, placeholder, type = 'text', autoFocus }: BoxInputProps) {
  return (
    <input
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      onKeyDown={onKeyDown}
      placeholder={placeholder}
      autoFocus={autoFocus}
      className="w-full rounded-[9px] border border-line bg-elevated px-[11px] py-[7px] text-xs text-t1 outline-none transition-colors placeholder:text-t4 focus:border-line-strong focus:bg-input"
    />
  )
}
