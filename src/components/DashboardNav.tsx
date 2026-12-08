import type { ReactElement } from 'react'
import { PanelLeftClose, PanelLeftOpen, X, type LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface DashboardNavItem<T extends string = string> {
  readonly id: T
  readonly label: string
  readonly icon: LucideIcon
}

interface DashboardNavProps<T extends string> {
  readonly items: readonly DashboardNavItem<T>[]
  readonly activeItemId: T
  readonly onSelectItem: (itemId: T) => void
  readonly isCollapsed: boolean
  readonly onToggleCollapse: () => void
  readonly isMobileOpen: boolean
  readonly onCloseMobile: () => void
}

export function DashboardNav<T extends string>({
  items,
  activeItemId,
  onSelectItem,
  isCollapsed,
  onToggleCollapse,
  isMobileOpen,
  onCloseMobile,
}: DashboardNavProps<T>): ReactElement {
  return (
    <>
      {isMobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 md:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex flex-col bg-card/95 backdrop-blur-xs border-r border-border transition-all duration-200',
          'md:sticky md:top-0 md:h-screen md:translate-x-0 md:shrink-0',
          isMobileOpen ? 'translate-x-0' : '-translate-x-full',
          isCollapsed ? 'w-64 md:w-16' : 'w-64',
        )}
      >
        <div
          className={cn(
            'flex items-center h-16 px-3 border-b border-border shrink-0',
            isCollapsed ? 'justify-between md:justify-center' : 'justify-between',
          )}
        >
          <span
            className={cn(
              'text-xs font-semibold uppercase tracking-wider text-muted-foreground truncate px-1',
              isCollapsed && 'md:hidden',
            )}
          >
            Dashboard
          </span>

          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={isCollapsed ? 'Expand navigation' : 'Collapse navigation'}
            aria-expanded={!isCollapsed}
            title={isCollapsed ? 'Expand navigation' : 'Collapse navigation'}
            className="hidden md:inline-flex items-center justify-center p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
          >
            {isCollapsed ? (
              <PanelLeftOpen className="h-4 w-4" />
            ) : (
              <PanelLeftClose className="h-4 w-4" />
            )}
          </button>

          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation"
            className="md:hidden inline-flex items-center justify-center p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav aria-label="Dashboard sections" className="flex-1 overflow-y-auto p-2 space-y-1">
          {items.map((item) => {
            const Icon = item.icon
            const isActive = activeItemId === item.id

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectItem(item.id)
                  onCloseMobile()
                }}
                aria-current={isActive ? 'page' : undefined}
                aria-label={item.label}
                title={isCollapsed ? item.label : undefined}
                className={cn(
                  'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer',
                  isCollapsed && 'md:justify-center md:px-2',
                  isActive
                    ? 'bg-primary text-primary-foreground shadow-xs'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted',
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className={cn('truncate', isCollapsed && 'md:hidden')}>
                  {item.label}
                </span>
              </button>
            )
          })}
        </nav>
      </aside>
    </>
  )
}
