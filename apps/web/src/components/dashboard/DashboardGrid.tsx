import { ResponsiveGridLayout, useContainerWidth } from 'react-grid-layout'
import 'react-grid-layout/css/styles.css'
import type { Stash } from '@stash/shared'
import { MAX_GOLDEN_LINKS } from '@stash/shared'
import { useAccent } from '../../context/ThemeContext'
import { accentVars } from '../../lib/accent'
import type { StashWorkspace } from '../../hooks/useStashWorkspace'
import { useStashLayout } from '../../hooks/useStashLayout'
import { DashboardBox } from './DashboardBox'
import { TabsBox } from './boxes/TabsBox'
import { TodosBox } from './boxes/TodosBox'
import { ScratchpadBox } from './boxes/ScratchpadBox'
import { GoldenLinksBox } from './boxes/GoldenLinksBox'
import { DeadlineBox } from './boxes/DeadlineBox'
import { GRID_BREAKPOINTS, GRID_COLS, GRID_MARGIN, GRID_ROW_HEIGHT } from './gridLayouts'

export interface DashboardGridProps {
  stash: Stash
  workspace: StashWorkspace
}

// Drag from the box header (.drag-handle), never from interactive controls.
const DRAG_CONFIG = { enabled: true, handle: '.drag-handle', cancel: 'button, input, a, textarea, [contenteditable]' }
// Resize from the right edge, bottom edge, and bottom-right corner (bigger targets than 'se' alone).
const RESIZE_CONFIG = { enabled: true, handles: ['se', 'e', 's'] as const }

/**
 * Draggable + resizable responsive bento (react-grid-layout v2). Boxes —
 * Tabs · Deadline · Scratchpad · Todos · Golden Links — can be moved and
 * resized (min sizes enforced); the arrangement persists per stash and
 * collapses to a single column on mobile.
 */
export function DashboardGrid({ stash, workspace: w }: DashboardGridProps) {
  const accent = useAccent(stash.color)
  const { width, containerRef, mounted } = useContainerWidth()
  const { layouts, onLayoutChange } = useStashLayout(stash.id)
  const doneCount = w.todos.filter((t) => t.isDone).length

  return (
    <div
      className="box-scroll relative z-[1] flex-1 animate-[scaleIn_220ms_ease-out] overflow-auto px-5 pb-5"
      style={accentVars(accent)}
    >
      {/* ref measures the padding-free content width that RGL lays out against */}
      <div ref={containerRef}>
        {mounted && (
        <ResponsiveGridLayout
          width={width}
          layouts={layouts}
          breakpoints={GRID_BREAKPOINTS}
          cols={GRID_COLS}
          rowHeight={GRID_ROW_HEIGHT}
          margin={GRID_MARGIN}
          dragConfig={DRAG_CONFIG}
          resizeConfig={RESIZE_CONFIG}
          onLayoutChange={onLayoutChange}
        >
          <div key="tabs">
            <DashboardBox
              title="Tabs"
              icon="🔗"
              badge={w.tabs.length}
              actions={
                w.tabs.length > 0 ? (
                  <button
                    onClick={() => w.tabs.forEach((t) => window.open(t.url, '_blank'))}
                    className="rounded-md px-2 py-0.5 text-[11px] font-medium text-t3 transition-colors hover:bg-elevated hover:text-t1"
                  >
                    Open all
                  </button>
                ) : null
              }
            >
              <TabsBox
                tabs={w.tabs}
                onAdd={w.addTab}
                onRemove={w.removeTab}
                onToggleGolden={w.toggleGolden}
                onOpen={w.markOpened}
                onSweep={w.sweepStale}
              />
            </DashboardBox>
          </div>

          <div key="deadline">
            <DashboardBox title="Deadline" icon="⏱">
              <DeadlineBox
                deadline={stash.deadline ?? null}
                onSet={(d) => w.setDeadline(d)}
                onClear={() => w.setDeadline(null)}
              />
            </DashboardBox>
          </div>

          <div key="scratchpad">
            <DashboardBox title="Scratchpad" icon="📝">
              <ScratchpadBox scratchpad={w.scratchpad ?? undefined} onSave={w.saveScratch} />
            </DashboardBox>
          </div>

          <div key="todos">
            <DashboardBox title="Todos" icon="✅" badge={`${doneCount}/${w.todos.length}`}>
              <TodosBox
                todos={w.todos}
                onAdd={w.addTodo}
                onToggle={w.toggleTodo}
                onDelete={w.deleteTodo}
                onReorder={w.reorderTodos}
              />
            </DashboardBox>
          </div>

          <div key="golden">
            <DashboardBox title="Golden Links" icon="★" badge={`${w.goldenCount}/${MAX_GOLDEN_LINKS}`}>
              <GoldenLinksBox tabs={w.tabs} />
            </DashboardBox>
          </div>
        </ResponsiveGridLayout>
        )}
      </div>
    </div>
  )
}
