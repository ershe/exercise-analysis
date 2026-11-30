import { useMemo, useState } from 'react'
import ReactECharts from 'echarts-for-react'
import type { NormalizedSetRecord } from '@/types/exercise'
import { formatWeightKgLb, getSortedExercises } from '@/lib/chartUtils'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

interface Props {
  records: NormalizedSetRecord[]
}

export function PRTimelineChart({ records }: Props) {
  const exercises = useMemo(() => getSortedExercises(records), [records])
  const [selectedExercise, setSelectedExercise] = useState<string>(() => exercises[0] || '')
  const activeExercise = exercises.includes(selectedExercise) ? selectedExercise : exercises[0] || ''

  const option = useMemo(() => {
    const filtered = records
      .filter((r) => r.exercise === activeExercise && r.weightLb > 0)
      .sort((a, b) => a.date.localeCompare(b.date))

    const prEvents: { date: string; weight: number; reps: number }[] = []
    let currentMax = 0
    filtered.forEach((r) => {
      if (r.weightLb > currentMax) {
        currentMax = r.weightLb
        prEvents.push({ date: r.date, weight: r.weightLb, reps: r.reps })
      }
    })

    return {
      tooltip: {
        trigger: 'axis',
        formatter: (params: Array<{ dataIndex: number }>) => {
          if (!params.length) return ''
          const ev = prEvents[params[0].dataIndex]
          return `<strong>New PR: ${formatWeightKgLb(ev.weight)}</strong><br/>Date: ${ev.date}<br/>Reps: ${ev.reps}`
        },
      },
      grid: { left: 50, right: 25, top: 25, bottom: 35 },
      xAxis: {
        type: 'category',
        data: prEvents.map((e) => e.date),
        axisLabel: { fontSize: 11 },
      },
      yAxis: {
        type: 'value',
        name: 'lb',
        scale: true,
      },
      series: [
        {
          name: 'All-Time PR',
          type: 'line',
          step: 'end',
          data: prEvents.map((e) => e.weight),
          symbol: 'circle',
          symbolSize: 10,
          itemStyle: { color: '#eab308' },
          lineStyle: { width: 2.5, color: '#eab308' },
          areaStyle: { color: 'rgba(234, 179, 8, 0.12)' },
        },
      ],
    }
  }, [records, activeExercise])

  return (
    <Card>
      <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <CardTitle>Personal Record (PR) Milestones</CardTitle>
          <CardDescription>
            Step-line progression of every all-time max weight PR achieved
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
