import { memo, useCallback, useEffect, useMemo, useState } from 'react'
import rawData from '@/data/ershe 2026-11-20 172553.json'
import type { ExerciseRecord, NormalizedSetRecord } from '@/types/exercise'
import { normalizeExerciseRecords } from '@/lib/dataNormalization'
import { DeferredChart } from '@/components/DeferredChart'
import { ExerciseTable } from '@/components/ExerciseTable'
import { ExerciseProgressionChart } from '@/components/ExerciseProgressionChart'
import { AllExercisesHeatmap } from '@/components/AllExercisesHeatmap'
import { SingleExerciseHeatmap } from '@/components/SingleExerciseHeatmap'
import { WorkoutBubbleChart } from '@/components/WorkoutBubbleChart'
import { Estimated1RMChart } from '@/components/Estimated1RMChart'
import { VolumeOverTimeChart } from '@/components/VolumeOverTimeChart'
import { CalendarHeatmapChart } from '@/components/CalendarHeatmapChart'
import { ExerciseDistributionChart } from '@/components/ExerciseDistributionChart'
import { MovementRadarChart } from '@/components/MovementRadarChart'
import { RepRangeChart } from '@/components/RepRangeChart'
import { WeightRepsScatterChart } from '@/components/WeightRepsScatterChart'
import { WeeklyConsistencyChart } from '@/components/WeeklyConsistencyChart'
import { PRTimelineChart } from '@/components/PRTimelineChart'
import { RelativeStrengthChart } from '@/components/RelativeStrengthChart'
import { SetFatigueChart } from '@/components/SetFatigueChart'
import { VolumeTreemapChart } from '@/components/VolumeTreemapChart'
import { MuscleGroupVolumeChart } from '@/components/MuscleGroupVolumeChart'
import { MuscleGroupProgressionChart } from '@/components/MuscleGroupProgressionChart'
import { MuscleGroupRadarChart } from '@/components/MuscleGroupRadarChart'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { DashboardNav, type DashboardNavItem } from '@/components/DashboardNav'
import { Dumbbell, Calendar, Flame, Trophy, Table as TableIcon, TrendingUp, Activity, Layers, LayoutGrid, Sun, Moon, Menu } from 'lucide-react'

type TabId = 'overview' | 'strength' | 'muscles' | 'volume' | 'heatmaps'

const TABS: readonly DashboardNavItem<TabId>[] = [
  { id: 'overview', label: 'Overview', icon: LayoutGrid },
  { id: 'strength', label: 'Strength & PRs', icon: TrendingUp },
  { id: 'muscles', label: 'Muscle Groups', icon: Activity },
  { id: 'volume', label: 'Volume & Fatigue', icon: Layers },
  { id: 'heatmaps', label: 'Heatmaps & Data', icon: TableIcon },
]

const OverviewPanel = memo(function OverviewPanel({
  normalizedRecords,
}: {
  readonly normalizedRecords: NormalizedSetRecord[]
}) {
  return (
    <div className="space-y-6">
      <DeferredChart heightClass="h-[220px]" delayMs={0}>
        <CalendarHeatmapChart records={normalizedRecords} />
      </DeferredChart>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <DeferredChart delayMs={30}>
          <ExerciseDistributionChart records={normalizedRecords} />
        </DeferredChart>
        <DeferredChart delayMs={60}>
          <MovementRadarChart records={normalizedRecords} />
        </DeferredChart>
        <DeferredChart delayMs={90}>
          <WeeklyConsistencyChart records={normalizedRecords} />
        </DeferredChart>
        <DeferredChart delayMs={120}>
          <VolumeOverTimeChart records={normalizedRecords} />
        </DeferredChart>
      </div>
      <DeferredChart heightClass="h-[380px]" delayMs={150}>
        <VolumeTreemapChart records={normalizedRecords} />
      </DeferredChart>
    </div>
  )
})

const StrengthPanel = memo(function StrengthPanel({
  records,
  normalizedRecords,
}: {
  readonly records: ExerciseRecord[]
  readonly normalizedRecords: NormalizedSetRecord[]
}) {
  return (
    <div className="space-y-6">
      <DeferredChart heightClass="h-[380px]" delayMs={0}>
        <ExerciseProgressionChart records={records} />
      </DeferredChart>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <DeferredChart delayMs={30}>
          <Estimated1RMChart records={normalizedRecords} />
        </DeferredChart>
        <DeferredChart delayMs={60}>
          <PRTimelineChart records={normalizedRecords} />
        </DeferredChart>
        <DeferredChart delayMs={90}>
          <RelativeStrengthChart records={records} />
        </DeferredChart>
        <DeferredChart delayMs={120}>
          <WeightRepsScatterChart records={normalizedRecords} />
        </DeferredChart>
      </div>
    </div>
  )
})

const MusclesPanel = memo(function MusclesPanel({
  normalizedRecords,
}: {
  readonly normalizedRecords: NormalizedSetRecord[]
}) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <DeferredChart delayMs={0}>
          <MuscleGroupVolumeChart records={normalizedRecords} />
        </DeferredChart>
        <DeferredChart delayMs={30}>
          <MuscleGroupRadarChart records={normalizedRecords} />
        </DeferredChart>
      </div>
      <DeferredChart delayMs={60}>
        <MuscleGroupProgressionChart records={normalizedRecords} />
      </DeferredChart>
    </div>
  )
})

const VolumePanel = memo(function VolumePanel({
  normalizedRecords,
  isDark,
}: {
  readonly normalizedRecords: NormalizedSetRecord[]
  readonly isDark: boolean
}) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <DeferredChart delayMs={0}>
          <VolumeOverTimeChart records={normalizedRecords} />
        </DeferredChart>
        <DeferredChart delayMs={30}>
          <RepRangeChart records={normalizedRecords} />
        </DeferredChart>
        <DeferredChart delayMs={60}>
          <SetFatigueChart records={normalizedRecords} />
        </DeferredChart>
      </div>
      <DeferredChart heightClass="h-[420px]" delayMs={90}>
        <WorkoutBubbleChart records={normalizedRecords} isDark={isDark} />
      </DeferredChart>
    </div>
  )
})

const HeatmapsPanel = memo(function HeatmapsPanel({
  records,
  normalizedRecords,
  isDark,
}: {
  readonly records: ExerciseRecord[]
  readonly normalizedRecords: NormalizedSetRecord[]
  readonly isDark: boolean
}) {
  return (
    <div className="space-y-6">
      <DeferredChart heightClass="h-[440px]" delayMs={0}>
        <AllExercisesHeatmap records={normalizedRecords} isDark={isDark} />
      </DeferredChart>
      <DeferredChart heightClass="h-[380px]" delayMs={30}>
        <SingleExerciseHeatmap records={normalizedRecords} isDark={isDark} />
      </DeferredChart>
      <DeferredChart heightClass="h-[360px]" delayMs={60}>
        <Card>
          <CardHeader>
            <CardTitle>Exercise Records</CardTitle>
            <CardDescription>
              Browse, filter by exercise, sort columns, or search specific workout dates.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ExerciseTable data={records} />
          </CardContent>
        </Card>
      </DeferredChart>
    </div>
  )
})

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('overview')
  const [visitedTabs, setVisitedTabs] = useState<ReadonlySet<TabId>>(
    () => new Set<TabId>(['overview']),
  )
  const [isNavCollapsed, setIsNavCollapsed] = useState<boolean>(false)
  const [isMobileNavOpen, setIsMobileNavOpen] = useState<boolean>(false)

  const handleSelectTab = useCallback(
    (tabId: TabId) => {
      const isAlreadyVisited = visitedTabs.has(tabId)
      setActiveTab(tabId)

      if (!isAlreadyVisited) {
        setVisitedTabs((prev) => {
          if (prev.has(tabId)) return prev
          const next = new Set(prev)
          next.add(tabId)
          return next
        })
      } else if (typeof window !== 'undefined') {
        requestAnimationFrame(() => {
          window.dispatchEvent(new Event('resize'))
        })
      }
    },
    [visitedTabs],
  )
  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false
    const saved = localStorage.getItem('theme')
    if (saved) return saved === 'dark'
    return window.matchMedia('(prefers-color-scheme: dark)').matches
  })

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark)
    localStorage.setItem('theme', isDark ? 'dark' : 'light')
  }, [isDark])

  const records = rawData as ExerciseRecord[]

  // Compute normalized records adhering to NormalizedSetRecord interface
  const normalizedRecords = useMemo(() => {
    return normalizeExerciseRecords(records)
  }, [records])

  // Compute summary stats from actual JSON dataset
  const stats = useMemo(() => {
    const totalEntries = records.length
    const uniqueExercises = new Set(records.map((r) => r.Exercise).filter(Boolean)).size
    const uniqueDates = new Set(records.map((r) => r['Date Lifted']).filter(Boolean)).size

    let maxWeight = 0
    let heaviestExercise = ''
    records.forEach((r) => {
      const weight = Number(r['Weight (lb)'])
      if (!isNaN(weight) && weight > maxWeight) {
        maxWeight = weight
        heaviestExercise = r.Exercise
      }
    })

    return {
      totalEntries,
      uniqueExercises,
      uniqueDates,
      maxWeight,
      heaviestExercise,
    }
  }, [records])

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-50 dark:bg-slate-950 bg-[linear-gradient(to_right,rgba(15,23,42,0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgba(15,23,42,0.04)_1px,transparent_1px)] dark:bg-[linear-gradient(to_right,rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.04)_1px,transparent_1px)] bg-[size:24px_24px] text-foreground font-sans">
      <DashboardNav
        items={TABS}
        activeItemId={activeTab}
        onSelectItem={handleSelectTab}
        isCollapsed={isNavCollapsed}
        onToggleCollapse={() => setIsNavCollapsed((prev) => !prev)}
        isMobileOpen={isMobileNavOpen}
        onCloseMobile={() => setIsMobileNavOpen(false)}
      />

      <main className="flex-1 min-w-0 p-4 md:p-8">
        <div className="max-w-6xl mx-auto space-y-6">
          {/* Header */}
          <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-6 border-b border-border">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setIsMobileNavOpen(true)}
                aria-label="Open navigation"
                className="md:hidden p-2 rounded-lg border border-border bg-card text-foreground hover:bg-muted transition-colors cursor-pointer"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="p-3 bg-primary text-primary-foreground rounded-xl shadow-xs">
                <Dumbbell className="h-7 w-7" />
              </div>
              <div>
                <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Exercise Analysis</h1>
                <p className="text-muted-foreground text-sm">
                  Workout History & Performance Analytics
                </p>
              </div>
            </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="px-3 py-1 text-xs">
              {stats.totalEntries.toLocaleString()} Total Records
            </Badge>
            <Badge variant="secondary" className="px-3 py-1 text-xs">
              {stats.uniqueExercises} Unique Exercises
            </Badge>
            <button
              onClick={() => setIsDark((d) => !d)}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              className="p-2 rounded-lg border border-border bg-card text-foreground hover:bg-muted transition-colors cursor-pointer"
              title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </header>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <CardTitle className="text-xs md:text-sm font-medium">Logged Sets</CardTitle>
              <TableIcon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalEntries.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">Historical records</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <CardTitle className="text-xs md:text-sm font-medium">Workout Days</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.uniqueDates}</div>
              <p className="text-xs text-muted-foreground">Unique sessions</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <CardTitle className="text-xs md:text-sm font-medium">Exercise Types</CardTitle>
              <Flame className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.uniqueExercises}</div>
              <p className="text-xs text-muted-foreground">Different movements</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <CardTitle className="text-xs md:text-sm font-medium">Max Lift</CardTitle>
              <Trophy className="h-4 w-4 text-amber-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.maxWeight} lbs</div>
              <p className="text-xs text-muted-foreground truncate" title={stats.heaviestExercise}>
                {stats.heaviestExercise || 'N/A'}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Tab 1: Overview */}
        {visitedTabs.has('overview') && (
          <section className={activeTab === 'overview' ? undefined : 'hidden'} aria-hidden={activeTab !== 'overview'}>
            <OverviewPanel normalizedRecords={normalizedRecords} />
          </section>
        )}

        {/* Tab 2: Strength & PRs */}
        {visitedTabs.has('strength') && (
          <section className={activeTab === 'strength' ? undefined : 'hidden'} aria-hidden={activeTab !== 'strength'}>
            <StrengthPanel records={records} normalizedRecords={normalizedRecords} />
          </section>
        )}

        {/* Tab 3: Muscle Groups */}
        {visitedTabs.has('muscles') && (
          <section className={activeTab === 'muscles' ? undefined : 'hidden'} aria-hidden={activeTab !== 'muscles'}>
            <MusclesPanel normalizedRecords={normalizedRecords} />
          </section>
        )}

        {/* Tab 4: Volume & Fatigue */}
        {visitedTabs.has('volume') && (
          <section className={activeTab === 'volume' ? undefined : 'hidden'} aria-hidden={activeTab !== 'volume'}>
            <VolumePanel normalizedRecords={normalizedRecords} isDark={isDark} />
          </section>
        )}

        {/* Tab 5: Heatmaps & Data */}
        {visitedTabs.has('heatmaps') && (
          <section className={activeTab === 'heatmaps' ? undefined : 'hidden'} aria-hidden={activeTab !== 'heatmaps'}>
            <HeatmapsPanel records={records} normalizedRecords={normalizedRecords} isDark={isDark} />
          </section>
        )}
        </div>
      </main>
    </div>
  )
}
