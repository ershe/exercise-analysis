import { useMemo, useState } from 'react'
import ReactECharts from 'echarts-for-react'
import type { NormalizedSetRecord } from '@/types/exercise'
import { formatWeightKgLb } from '@/lib/chartUtils'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

interface Props {
  records: NormalizedSetRecord[]
}

export function CalendarHeatmapChart({ records }: Props) {
  const years = useMemo(() => {
    const set = new Set<string>()
    records.forEach((r) => {
      if (r.date && r.date.length >= 4) set.add(r.date.slice(0, 4))
    })
    return Array.from(set).sort().reverse()
  }, [records])

  const [selectedYear, setSelectedYear] = useState<string>(() => years[0] || '2026')
  const activeYear = years.includes(selectedYear) ? selectedYear : years[0] || '2026'

  const option = useMemo(() => {
    const byDate = new Map<string, { sets: number; volume: number }>()
    records.forEach((r) => {
      if (!r.date.startsWith(activeYear)) return
      const cur = byDate.get(r.date) || { sets: 0, volume: 0 }
      cur.sets += 1
      cur.volume += r.volumeLb
      byDate.set(r.date, cur)
    })

    const data = Array.from(byDate.entries()).map(([date, info]) => [date, info.sets, Math.round(info.volume)])
    const maxSets = Math.max(10, ...data.map((d) => Number(d[1])))

    return {
      tooltip: {
        formatter: (params: { value: [string, number, number] }) => {
          const [date, sets, vol] = params.value
          return `<strong>${date}</strong><br/>Sets: ${sets}<br/>Volume: ${formatWeightKgLb(vol)}`
        },
      },
      visualMap: {
        min: 0,
        max: maxSets,
        dimension: 1,
        splitNumber: 5,
        type: 'piecewise',
        orient: 'horizontal',
        left: 'center',
        bottom: 0,
        inRange: {
          color: ['#ebedf0', '#9be9a8', '#40c463', '#30a14e', '#216e39'],
        },
      },
      calendar: {
        top: 30,
        left: 35,
        right: 20,
        bottom: 45,
        cellSize: ['auto', 14],
        range: activeYear,
        itemStyle: { borderWidth: 2, borderColor: '#fff' },
        yearLabel: { show: false },
      },
      series: {
        type: 'heatmap',
        coordinateSystem: 'calendar',
        data,
      },
    }
  }, [records, activeYear])

  return (
    <Card>
      <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <CardTitle>Workout Frequency Calendar</CardTitle>
          <CardDescription>
            Daily training consistency colored by total sets completed
          </CardDescription>
        </div>
        {years.length > 1 && (
          <select
            value={activeYear}
            onChange={(e) => setSelectedYear(e.target.value)}
            className="h-9 rounded-md border border-input bg-background px-3 py-1 text-sm shadow-xs"
          >
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        )}
      </CardHeader>
      <CardContent>
        <ReactECharts option={option} style={{ height: 220 }} notMerge />
      </CardContent>
    </Card>
  )
}
