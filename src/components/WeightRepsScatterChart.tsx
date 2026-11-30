import { useMemo, useState } from 'react'
import ReactECharts from 'echarts-for-react'
import type { NormalizedSetRecord } from '@/types/exercise'
import { formatWeightKgLb, getSortedExercises } from '@/lib/chartUtils'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

interface Props {
  records: NormalizedSetRecord[]
}

export function WeightRepsScatterChart({ records }: Props) {
  const exercises = useMemo(() => getSortedExercises(records), [records])
  const [selectedExercise, setSelectedExercise] = useState<string>(() => exercises[0] || '')
  const activeExercise = exercises.includes(selectedExercise) ? selectedExercise : exercises[0] || ''

  const option = useMemo(() => {
    const filtered = records
      .filter((r) => r.exercise === activeExercise && r.weightLb > 0 && r.reps > 0)
      .sort((a, b) => a.date.localeCompare(b.date))

    const total = Math.max(1, filtered.length - 1)
    const points = filtered.map((r, idx) => [
      r.reps,
      r.weightLb,
      idx / total, // recency 0..1
      r.date,
    ])

    return {
      tooltip: {
        formatter: (params: { value: [number, number, number, string] }) => {
          const [reps, weight, , date] = params.value
          return `<strong>${date}</strong><br/>Weight: ${formatWeightKgLb(weight)}<br/>Reps: ${reps}`
        },
      },
      visualMap: {
        min: 0,
        max: 1,
        dimension: 2,
        orient: 'horizontal',
        left: 'center',
        bottom: 0,
        text: ['Recent', 'Older'],
        calculable: false,
        inRange: {
          color: ['#94a3b8', '#38bdf8', '#2563eb'],
        },
      },
      grid: { left: 50, right: 25, top: 20, bottom: 55 },
      xAxis: {
        type: 'value',
        name: 'Reps',
        minInterval: 1,
      },
      yAxis: {
        type: 'value',
        name: 'Weight (lb)',
        scale: true,
      },
      series: [
        {
          type: 'scatter',
          symbolSize: 9,
          data: points,
        },
      ],
    }
  }, [records, activeExercise])

  return (
    <Card>
      <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <CardTitle>Weight vs. Reps Strength Curve</CardTitle>
          <CardDescription>
            Every logged set plotted by reps and weight, colored by recency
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
