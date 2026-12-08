import { useEffect, useMemo, useState } from 'react'
import rawData from '@/data/ershe 2026-11-20 172553.json'
import type { ExerciseRecord } from '@/types/exercise'
import { normalizeExerciseRecords } from '@/lib/dataNormalization'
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
import { Dumbbell, Calendar, Flame, Trophy, Table as TableIcon, TrendingUp, Activity, Layers, LayoutGrid, Sun, Moon } from 'lucide-react'

type TabId = 'overview' | 'strength' | 'muscles' | 'volume' | 'heatmaps'

const TABS: { id: TabId; label: string; icon: typeof LayoutGrid }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutGrid },
  { id: 'strength', label: 'Strength & PRs', icon: TrendingUp },
  { id: 'muscles', label: 'Muscle Groups', icon: Activity },
  { id: 'volume', label: 'Volume & Fatigue', icon: Layers },
  { id: 'heatmaps', label: 'Heatmaps & Data', icon: TableIcon },
]

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('overview')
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
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 bg-[linear-gradient(to_right,rgba(15,23,42,0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgba(15,23,42,0.04)_1px,transparent_1px)] dark:bg-[linear-gradient(to_right,rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.04)_1px,transparent_1px)] bg-[size:24px_24px] p-4 md:p-8 text-foreground font-sans">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-6 border-b border-border">
          <div className="flex items-center gap-3">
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

        {/* Category Navigation */}
        <nav className="flex flex-wrap gap-2 p-1.5 bg-card border border-border rounded-xl shadow-xs">
          {TABS.map((tab) => {
            const Icon = tab.icon
            const isActive = activeTab === tab.id
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-primary text-primary-foreground shadow-xs'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                }`}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
              </button>
            )
          })}
        </nav>

        {/* Tab 1: Overview */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <CalendarHeatmapChart records={normalizedRecords} />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <ExerciseDistributionChart records={normalizedRecords} />
              <MovementRadarChart records={normalizedRecords} />
              <WeeklyConsistencyChart records={normalizedRecords} />
              <VolumeOverTimeChart records={normalizedRecords} />
            </div>
            <VolumeTreemapChart records={normalizedRecords} />
          </div>
        )}

        {/* Tab 2: Strength & PRs */}
        {activeTab === 'strength' && (
          <div className="space-y-6">
            <ExerciseProgressionChart records={records} />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Estimated1RMChart records={normalizedRecords} />
              <PRTimelineChart records={normalizedRecords} />
              <RelativeStrengthChart records={records} />
              <WeightRepsScatterChart records={normalizedRecords} />
            </div>
          </div>
        )}

        {/* Tab 3: Muscle Groups */}
        {activeTab === 'muscles' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <MuscleGroupVolumeChart records={normalizedRecords} />
              <MuscleGroupRadarChart records={normalizedRecords} />
            </div>
            <MuscleGroupProgressionChart records={normalizedRecords} />
          </div>
        )}

        {/* Tab 4: Volume & Fatigue */}
        {activeTab === 'volume' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <VolumeOverTimeChart records={normalizedRecords} />
              <RepRangeChart records={normalizedRecords} />
              <SetFatigueChart records={normalizedRecords} />
            </div>
            <WorkoutBubbleChart records={normalizedRecords} />
          </div>
        )}

        {/* Tab 5: Heatmaps & Data */}
        {activeTab === 'heatmaps' && (
          <div className="space-y-6">
            <AllExercisesHeatmap records={normalizedRecords} />
            <SingleExerciseHeatmap records={normalizedRecords} />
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
          </div>
        )}
      </div>
    </div>
  )
}
