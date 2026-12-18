import type { ResponsiveLayouts } from 'react-grid-layout'

/** Box ids rendered in the dashboard grid (order = mobile stack order). */
export const BOX_IDS = ['tabs', 'deadline', 'scratchpad', 'todos', 'golden'] as const
export type DashboardBoxId = (typeof BOX_IDS)[number]

/** Responsive breakpoints (px) and column counts — mobile collapses to one column. */
export const GRID_BREAKPOINTS = { lg: 1024, md: 768, sm: 0 } as const
export const GRID_COLS = { lg: 3, md: 3, sm: 1 } as const
export const GRID_ROW_HEIGHT = 78
export const GRID_MARGIN: readonly [number, number] = [12, 12]

// Each box's minimum size keeps it usable when resized (the "minimum height" ask).
const MIN: Record<DashboardBoxId, { minW: number; minH: number }> = {
  tabs: { minW: 1, minH: 3 },
  deadline: { minW: 1, minH: 3 },
  scratchpad: { minW: 1, minH: 4 },
  todos: { minW: 1, minH: 3 },
  golden: { minW: 1, minH: 2 },
}

// 3-column desktop bento (used for lg + md).
const DESKTOP = [
  { i: 'tabs', x: 0, y: 0, w: 2, h: 4 },
  { i: 'deadline', x: 2, y: 0, w: 1, h: 4 },
  { i: 'scratchpad', x: 0, y: 4, w: 2, h: 6 },
  { i: 'todos', x: 2, y: 4, w: 1, h: 6 },
  { i: 'golden', x: 0, y: 10, w: 3, h: 3 },
].map((item) => ({ ...item, ...MIN[item.i as DashboardBoxId] }))

// Single-column mobile stack (one column → x:0, full width).
const MOBILE = BOX_IDS.reduce<{ items: typeof DESKTOP; y: number }>(
  (acc, id) => {
    const h = id === 'scratchpad' ? 6 : id === 'tabs' || id === 'todos' ? 4 : 3
    acc.items.push({ i: id, x: 0, y: acc.y, w: 1, h, ...MIN[id] })
    return { items: acc.items, y: acc.y + h }
  },
  { items: [], y: 0 },
).items

export const DEFAULT_LAYOUTS: ResponsiveLayouts<string> = {
  lg: DESKTOP,
  md: DESKTOP,
  sm: MOBILE,
}
