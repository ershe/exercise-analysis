import { useMemo, useState } from 'react'
import ReactECharts from 'echarts-for-react'
import type { NormalizedSetRecord } from '@/types/exercise'
import { getSortedExercises } from '@/lib/chartUtils'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

interface Props {
  records: NormalizedSetRecord[]
}

export function SetFatigueChart({ records }: Props) {
  const exercises = useMemo(() => getSortedExercises(records), [records])
  const [selectedExercise, setSelectedExercise] = useState<string>(() => exercises[0] || '')
  const activeExercise = exercises.includes(selectedExercise) ? selectedExercise : exercises[0] || ''

  const option = useMemo(() => {
    const bySet = new Map<number, { weightSum: number; repSum: number; count: number }>()
    records.forEach((r) => {
      if (r.exercise !== activeExercise) return
      const setIdx = Math.min(r.setNumber, 6) // group 6+ together
      const cur = bySet.get(setIdx) || { weightSum: 0, repSum: 0, count: 0 }
      cur.weightSum += r.weightLb
      cur.repSum += r.reps
      cur.count += 1
      bySet.set(setIdx, cur)
    })

    const setKeys = Array.from(bySet.keys()).sort((a, b) => a - b)
    const labels = setKeys.map((k) => (k === 6 ? 'Set 6+' : `Set ${k}`))
    const avgWeights = setKeys.map((k) => {
      const d = bySet.get(k)!
      return Math.round(d.weightSum / d.count)
    })
    const avgReps = setKeys.map((k) => {
      const d = bySet.get(k)!
      return Number((d.repSum / d.count).toFixed(1))
    })

    return {
      tooltip: { trigger: 'axis' },
      legend: {
        data: ['Avg Weight (lb)', 'Avg Reps'],
        bottom: 0,
      },
      grid: { left: 50, right: 50, top: 25, bottom: 45 },
      xAxis: {
        type: 'category',
        data: labels,
      },
      yAxis: [
        { type: 'value', name: 'Weight (lb)', scale: true },
        { type: 'value', name: 'Reps', scale: true },
      ],
      series: [
        {
          name: 'Avg Weight (lb)',
          type: 'bar',
          data: avgWeights,
          itemStyle: { color: '#0ea5e9', borderRadius: [4, 4, 0, 0] },
        },
        {
          name: 'Avg Reps',
          type: 'line',
          yAxisIndex: 1,
          data: avgReps,
          itemStyle: { color: '#f43f5e' },
          lineStyle: { width: 2.5 },
        },
      ],
    }
  }, [records, activeExercise])

  return (
    <Card>
      <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <CardTitle>Set-by-Set Fatigue Curve</CardTitle>
          <CardDescription>
            Average weight and reps across sequential sets within a workout
          </CardDescription>
        </div>
        <select
          value={activeExercise}
          onChange={(e) => setSelectedExercise(e.target.value)}
          className="h-9 rounded-md border border-input bg-background px-3 py-1 text-sm shadow-xs"
        >
          {exercises.map((ex) => (
            <option key={ex} value={ex}>
              {ex}
            </option>
          ))}
        </select>
      </CardHeader>
      <CardContent>
        <ReactECharts option={option} style={{ height: 340 }} notMerge />
      </CardContent>
    </Card>
  )
}
