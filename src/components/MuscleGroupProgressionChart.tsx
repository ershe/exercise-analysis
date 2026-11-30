import { useMemo, useState } from 'react'
import ReactECharts from 'echarts-for-react'
import type { NormalizedSetRecord } from '@/types/exercise'
import { ALL_MUSCLE_GROUPS, getMuscleWeights, type MuscleGroup } from '@/lib/muscleMapping'
import { formatWeightKgLb, lbToKg } from '@/lib/chartUtils'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

interface Props {
  records: NormalizedSetRecord[]
}

const DEFAULT_SELECTED: MuscleGroup[] = ['Lats', 'Biceps', 'Chest', 'Triceps', 'Quads']

export function MuscleGroupProgressionChart({ records }: Props) {
  const [selectedMuscle, setSelectedMuscle] = useState<MuscleGroup | 'TOP_5'>('TOP_5')

  const option = useMemo(() => {
    const musclesToPlot: MuscleGroup[] =
      selectedMuscle === 'TOP_5' ? DEFAULT_SELECTED : [selectedMuscle]

    // Group by YYYY-MM (monthly) for clean progression
    const byMonth = new Map<string, Record<string, number>>()
    records.forEach((r) => {
      const month = r.date.slice(0, 7)
      if (!month) return
      if (!byMonth.has(month)) {
        byMonth.set(month, {})
      }
      const bucket = byMonth.get(month)!
      const weights = getMuscleWeights(r.exercise)
      Object.entries(weights).forEach(([m, w]) => {
        if (!w || !musclesToPlot.includes(m as MuscleGroup)) return
        bucket[m] = (bucket[m] || 0) + r.volumeLb * w
      })
    })

    const months = Array.from(byMonth.keys()).sort()

    const series = musclesToPlot.map((m) => ({
      name: m,
      type: 'line',
      smooth: 0.25,
      data: months.map((mo) => Math.round(byMonth.get(mo)?.[m] || 0)),
      lineStyle: { width: 2.5 },
    }))

    return {
      tooltip: {
        trigger: 'axis',
        valueFormatter: (val: number) => formatWeightKgLb(val),
      },
      legend: {
        data: musclesToPlot,
        bottom: 0,
      },
      grid: { left: 60, right: 20, top: 20, bottom: 45 },
      xAxis: {
        type: 'category',
        data: months,
        axisLabel: { fontSize: 11 },
      },
      yAxis: {
        type: 'value',
        axisLabel: {
          fontSize: 11,
          formatter: (v: number) => `${(lbToKg(v) / 1000).toFixed(0)}k kg`,
        },
      },
      series,
    }
  }, [records, selectedMuscle])

  return (
    <Card>
      <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <CardTitle>Muscle Group Monthly Progression</CardTitle>
          <CardDescription>
            Weighted monthly volume trend for major muscle groups
          </CardDescription>
        </div>
        <select
          value={selectedMuscle}
          onChange={(e) => setSelectedMuscle(e.target.value as MuscleGroup | 'TOP_5')}
          className="h-9 rounded-md border border-input bg-background px-3 py-1 text-sm shadow-xs"
        >
          <option value="TOP_5">Top 5 (Lats, Biceps, Chest, Triceps, Quads)</option>
          {ALL_MUSCLE_GROUPS.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>
      </CardHeader>
      <CardContent>
        <ReactECharts option={option} style={{ height: 360 }} notMerge />
      </CardContent>
    </Card>
  )
}
