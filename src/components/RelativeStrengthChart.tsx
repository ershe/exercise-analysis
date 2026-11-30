import { useMemo, useState } from 'react'
import ReactECharts from 'echarts-for-react'
import type { ExerciseRecord } from '@/types/exercise'
import { getExerciseListFromRaw, parseNumeric } from '@/lib/chartUtils'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

interface Props {
  records: ExerciseRecord[]
}

export function RelativeStrengthChart({ records }: Props) {
  const exercises = useMemo(() => getExerciseListFromRaw(records), [records])
  const [selectedExercise, setSelectedExercise] = useState<string>(() => exercises[0] || '')
  const activeExercise = exercises.includes(selectedExercise) ? selectedExercise : exercises[0] || ''

  const option = useMemo(() => {
    const byDate = new Map<string, { maxWeight: number; bw: number }>()
    records.forEach((r) => {
      if (r.Exercise !== activeExercise) return
      const date = (r['Date Lifted'] || '').slice(0, 10)
      const weight = parseNumeric(r['Weight (lb)'])
      const bw = parseNumeric(r['Bodyweight (lb)'])
      if (!date || weight <= 0 || bw <= 0) return

      const existing = byDate.get(date)
      if (!existing || weight > existing.maxWeight) {
        byDate.set(date, { maxWeight: weight, bw })
      }
    })

    const dates = Array.from(byDate.keys()).sort()
    const bodyweights = dates.map((d) => byDate.get(d)!.bw)
    const ratios = dates.map((d) => {
      const { maxWeight, bw } = byDate.get(d)!
      return Number((maxWeight / bw).toFixed(2))
    })

    return {
      tooltip: { trigger: 'axis' },
      legend: {
        data: ['Strength-to-BW Ratio (×)', 'Bodyweight (lb)'],
        bottom: 0,
      },
      grid: { left: 50, right: 50, top: 25, bottom: 45 },
      xAxis: {
        type: 'category',
        data: dates,
        axisLabel: { fontSize: 11 },
      },
      yAxis: [
        { type: 'value', name: 'Ratio (×)', scale: true },
        { type: 'value', name: 'BW (lb)', scale: true },
      ],
      series: [
        {
          name: 'Strength-to-BW Ratio (×)',
          type: 'line',
          data: ratios,
          smooth: 0.2,
          itemStyle: { color: '#ef4444' },
          lineStyle: { width: 2.5 },
        },
        {
          name: 'Bodyweight (lb)',
          type: 'line',
          yAxisIndex: 1,
          data: bodyweights,
          smooth: 0.2,
          symbol: 'none',
          itemStyle: { color: '#64748b' },
          lineStyle: { width: 2, type: 'dashed' },
        },
      ],
    }
  }, [records, activeExercise])

  return (
    <Card>
      <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <CardTitle>Relative Strength & Bodyweight</CardTitle>
          <CardDescription>
            Max lift divided by bodyweight alongside bodyweight trend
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
