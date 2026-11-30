import { useMemo } from 'react'
import ReactECharts from 'echarts-for-react'
import type { NormalizedSetRecord } from '@/types/exercise'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

interface Props {
  records: NormalizedSetRecord[]
}

const BUCKETS = [
  { label: '1–3 (Max)', min: 1, max: 3 },
  { label: '4–6 (Strength)', min: 4, max: 6 },
  { label: '7–10 (Hypertrophy)', min: 7, max: 10 },
  { label: '11–15 (Endurance)', min: 11, max: 15 },
  { label: '16+ (High Rep)', min: 16, max: Infinity },
]

export function RepRangeChart({ records }: Props) {
  const option = useMemo(() => {
    const counts = BUCKETS.map(() => 0)
    const weightSums = BUCKETS.map(() => 0)

    records.forEach((r) => {
      if (r.reps <= 0) return
      const idx = BUCKETS.findIndex((b) => r.reps >= b.min && r.reps <= b.max)
      if (idx !== -1) {
        counts[idx] += 1
        weightSums[idx] += r.weightLb
      }
    })

    const avgWeights = counts.map((c, i) => (c > 0 ? Math.round(weightSums[i] / c) : 0))

    return {
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
      },
      legend: {
        data: ['Total Sets', 'Avg Weight (lb)'],
        bottom: 0,
      },
      grid: { left: 50, right: 50, top: 25, bottom: 50 },
      xAxis: {
        type: 'category',
        data: BUCKETS.map((b) => b.label),
        axisLabel: { fontSize: 10, interval: 0 },
      },
      yAxis: [
        { type: 'value', name: 'Sets', axisLabel: { fontSize: 11 } },
        { type: 'value', name: 'Avg lb', axisLabel: { fontSize: 11 } },
      ],
      series: [
        {
          name: 'Total Sets',
          type: 'bar',
          data: counts,
          itemStyle: { color: '#3b82f6', borderRadius: [4, 4, 0, 0] },
        },
        {
          name: 'Avg Weight (lb)',
          type: 'line',
          yAxisIndex: 1,
          data: avgWeights,
          itemStyle: { color: '#f97316' },
          lineStyle: { width: 2.5 },
        },
      ],
    }
  }, [records])

  return (
    <Card>
      <CardHeader>
        <CardTitle>Rep Range Distribution</CardTitle>
        <CardDescription>
          Set count and average load across strength, hypertrophy, and endurance zones
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ReactECharts option={option} style={{ height: 340 }} notMerge />
      </CardContent>
    </Card>
  )
}
