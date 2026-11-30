import { useMemo } from 'react'
import ReactECharts from 'echarts-for-react'
import type { NormalizedSetRecord } from '@/types/exercise'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

interface Props {
  records: NormalizedSetRecord[]
}

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

export function WeeklyConsistencyChart({ records }: Props) {
  const option = useMemo(() => {
    const sessionsByDay = DAYS.map(() => new Set<string>())
    const setsByDay = DAYS.map(() => 0)

    records.forEach((r) => {
      const d = new Date(`${r.date}T00:00:00`)
      if (isNaN(d.getTime())) return
      const dow = d.getDay()
      sessionsByDay[dow].add(r.date)
      setsByDay[dow] += 1
    })

    // Reorder Mon..Sun
    const order = [1, 2, 3, 4, 5, 6, 0]
    const labels = order.map((i) => DAYS[i])
    const sessionCounts = order.map((i) => sessionsByDay[i].size)
    const setCounts = order.map((i) => setsByDay[i])

    return {
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
      },
      legend: {
        data: ['Workout Days', 'Total Sets'],
        bottom: 0,
      },
      grid: { left: 45, right: 45, top: 25, bottom: 45 },
      xAxis: {
        type: 'category',
        data: labels,
      },
      yAxis: [
        { type: 'value', name: 'Days' },
        { type: 'value', name: 'Sets' },
      ],
      series: [
        {
          name: 'Workout Days',
          type: 'bar',
          data: sessionCounts,
          itemStyle: { color: '#8b5cf6', borderRadius: [4, 4, 0, 0] },
        },
        {
          name: 'Total Sets',
          type: 'line',
          yAxisIndex: 1,
          data: setCounts,
          itemStyle: { color: '#14b8a6' },
          lineStyle: { width: 2.5 },
        },
      ],
    }
  }, [records])

  return (
    <Card>
      <CardHeader>
        <CardTitle>Day-of-Week Consistency</CardTitle>
        <CardDescription>
          Which days of the week you train most often and total sets completed
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ReactECharts option={option} style={{ height: 340 }} notMerge />
      </CardContent>
    </Card>
  )
}
