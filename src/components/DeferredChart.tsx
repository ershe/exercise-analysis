import { startTransition, useEffect, useState, type ReactElement, type ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface DeferredChartProps {
  readonly children: ReactNode
  readonly heightClass?: string
  readonly delayMs?: number
}

export function DeferredChart({
  children,
  heightClass = 'h-[340px]',
  delayMs = 0,
}: DeferredChartProps): ReactElement {
  const [isMounted, setIsMounted] = useState<boolean>(false)

  useEffect(() => {
    let timeoutId: ReturnType<typeof setTimeout> | undefined
    const frameId = requestAnimationFrame(() => {
      timeoutId = setTimeout(() => {
        startTransition(() => {
          setIsMounted(true)
        })
      }, delayMs)
    })

    return () => {
      cancelAnimationFrame(frameId)
      if (timeoutId !== undefined) {
        clearTimeout(timeoutId)
      }
    }
  }, [delayMs])

  if (isMounted) {
    return <>{children}</>
  }

  return (
    <div
      aria-busy="true"
      aria-label="Loading chart"
      className="rounded-xl border border-border bg-card p-6 shadow-xs space-y-4 animate-pulse"
    >
      <div className="space-y-2">
        <div className="h-5 w-48 rounded bg-muted" />
        <div className="h-3.5 w-72 max-w-full rounded bg-muted/70" />
      </div>
      <div className={cn('w-full rounded-lg bg-muted/50', heightClass)} />
    </div>
  )
}
