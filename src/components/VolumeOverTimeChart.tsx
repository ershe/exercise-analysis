import { useMemo, useState } from 'react'
import ReactECharts from 'echarts-for-react'
import type { NormalizedSetRecord } from '@/types/exercise'
import { formatWeightKgLb } from '@/lib/chartUtils'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

interface Props {
  records: NormalizedSetRecord[]
}

export function VolumeOverTimeChart({ records }: Props) {
  const [mode, setMode] = useState<'session' | 'cumulative'>('session')

  const option = useMemo(() => {
    const byDate = new Map<string, number>()
    records.forEach((r) => {
      byDate.set(r.date, (byDate.get(r.date) || 0) + r.volumeLb)
    })

    const dates = Array.from(byDate.keys()).sort()
    const sessionVolumes = dates.map((d) => Math.round(byDate.get(d)!))

    let running = 0
    const cumulativeVolumes = sessionVolumes.map((v) => {
      running += v
      return running
    })

    const data = mode === 'session' ? sessionVolumes : cumulativeVolumes

    return {
      tooltip: {
        trigger: 'axis',
        valueFormatter: (val: number) => formatWeightKgLb(val),
      },
      grid: { left: 65, right: 20, top: 20, bottom: 35 },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        data: dates,
        axisLabel: { fontSize: 11 },
      },
      yAxis: {
        type: 'value',
        axisLabel: {
          fontSize: 11,
          formatter: (v: number) => (v >= 1000 ? `${(v / 1000).toFixed(0)}k` : `${v}`),
        },
      },
      series: [
        {
          name: mode === 'session' ? 'Session Volume' : 'Cumulative Volume',
          type: 'line',
          smooth: true,
          symbol: 'none',
          lineStyle: { width: 2.5, color: '#10b981' },
          areaStyle: {
            color: {
              type: 'linear',
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [
                { offset: 0, color: 'rgba(16, 185, 129, 0.45)' },
                { offset: 1, color: 'rgba(16, 185, 129, 0.02)' },
              ],
            },
          },
          data,
        },
      ],
    }
  }, [records, mode])

  return (
    <Card>
      <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <CardTitle>Training Volume Over Time</CardTitle>
          <CardDescription>
            Total weight × reps lifted per session or cumulatively
          </CardDescription>
        </div>
        <div className="flex gap-1.5">
          <Button
            size="sm"
            variant={mode === 'session' ? 'default' : 'outline'}
            onClick={() => setMode('session')}
          >
            Per Session
          </Button>
          <Button
            size="sm"
            variant={mode === 'cumulative' ? 'default' : 'outline'}
            onClick={() => setMode('cumulative')}
          >
            Cumulative
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <ReactECharts option={option} style={{ height: 340 }} notMerge />
      </CardContent>
    </Card>
  )
}
