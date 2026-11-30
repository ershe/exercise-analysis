import { useMemo, useState } from 'react'
import ReactECharts from 'echarts-for-react'
import type { NormalizedSetRecord } from '@/types/exercise'
import { calculateEpley1RM, formatWeightKgLb, getSortedExercises } from '@/lib/chartUtils'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

interface Props {
  records: NormalizedSetRecord[]
}

export function Estimated1RMChart({ records }: Props) {
  const exercises = useMemo(() => getSortedExercises(records), [records])
  const [selectedExercise, setSelectedExercise] = useState<string>(() => exercises[0] || '')

  const activeExercise = exercises.includes(selectedExercise) ? selectedExercise : exercises[0] || ''

  const option = useMemo(() => {
    const filtered = records
      .filter((r) => r.exercise === activeExercise && r.weightLb > 0 && r.reps > 0)
      .sort((a, b) => a.date.localeCompare(b.date))

    const byDate = new Map<string, { max1RM: number; bestSet: string }>()
    filtered.forEach((r) => {
      const e1rm = calculateEpley1RM(r.weightLb, r.reps)
      const existing = byDate.get(r.date)
      if (!existing || e1rm > existing.max1RM) {
        byDate.set(r.date, {
          max1RM: e1rm,
          bestSet: `${r.weightLb} lb × ${r.reps} reps`,
        })
      }
    })

    const dates = Array.from(byDate.keys())
    const values = dates.map((d) => byDate.get(d)!.max1RM)
    const bestSets = dates.map((d) => byDate.get(d)!.bestSet)

    // 3-session moving average
    const movingAvg = values.map((_, idx) => {
      const start = Math.max(0, idx - 2)
      const slice = values.slice(start, idx + 1)
      return Math.round(slice.reduce((a, b) => a + b, 0) / slice.length)
    })

    return {
      tooltip: {
        trigger: 'axis',
        formatter: (params: Array<{ dataIndex: number; value: number; seriesName: string }>) => {
          if (!params.length) return ''
          const idx = params[0].dataIndex
          return `
            <div style="font-size:12px;">
              <strong>${dates[idx]}</strong><br/>
              Est. 1RM: <b>${formatWeightKgLb(values[idx])}</b><br/>
              3-Session Avg: <b>${formatWeightKgLb(movingAvg[idx])}</b><br/>
              Best Set: ${bestSets[idx]}
            </div>
          `
        },
      },
      legend: {
        data: ['Est. 1RM (Epley)', '3-Session Moving Avg'],
        bottom: 0,
      },
      grid: { left: 50, right: 20, top: 20, bottom: 45 },
      xAxis: {
        type: 'category',
        data: dates,
        axisLabel: { fontSize: 11 },
      },
      yAxis: {
        type: 'value',
        name: 'lb',
        scale: true,
        axisLabel: { fontSize: 11 },
      },
      series: [
        {
          name: 'Est. 1RM (Epley)',
          type: 'line',
          data: values,
          smooth: 0.2,
          symbolSize: 7,
          itemStyle: { color: '#2563eb' },
          lineStyle: { width: 2.5 },
        },
        {
          name: '3-Session Moving Avg',
          type: 'line',
          data: movingAvg,
          smooth: true,
          symbol: 'none',
          itemStyle: { color: '#f59e0b' },
          lineStyle: { width: 2, type: 'dashed' },
        },
      ],
    }
  }, [records, activeExercise])

  return (
    <Card>
      <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <CardTitle>Estimated 1RM Progression</CardTitle>
          <CardDescription>
            Epley one-rep max estimate per session with 3-session moving average
          </CardDescription>
        </div>
        <select
          value={activeExercise}
          onChange={(e) => setSelectedExercise(e.target.value)}
          className="h-9 rounded-md border border-input bg-background px-3 py-1 text-sm shadow-xs focus:outline-none focus:ring-1 focus:ring-ring"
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
