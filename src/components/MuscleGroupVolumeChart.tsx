import { useMemo, useState } from 'react'
import ReactECharts from 'echarts-for-react'
import type { NormalizedSetRecord } from '@/types/exercise'
import { ALL_MUSCLE_GROUPS, getMuscleWeights } from '@/lib/muscleMapping'
import { formatWeightKgLb, lbToKg } from '@/lib/chartUtils'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

interface Props {
  records: NormalizedSetRecord[]
}

export function MuscleGroupVolumeChart({ records }: Props) {
  const [metric, setMetric] = useState<'volume' | 'sets'>('volume')

  const option = useMemo(() => {
    const totals = new Map<string, { volumeLb: number; effectiveSets: number }>()
    ALL_MUSCLE_GROUPS.forEach((m) => totals.set(m, { volumeLb: 0, effectiveSets: 0 }))

    records.forEach((r) => {
      const weights = getMuscleWeights(r.exercise)
      Object.entries(weights).forEach(([muscle, w]) => {
        if (!w) return
        const cur = totals.get(muscle) || { volumeLb: 0, effectiveSets: 0 }
        cur.volumeLb += r.volumeLb * w
        cur.effectiveSets += w
        totals.set(muscle, cur)
      })
    })

    const sorted = Array.from(totals.entries())
      .map(([muscle, info]) => ({
        muscle,
        volumeLb: Math.round(info.volumeLb),
        effectiveSets: Math.round(info.effectiveSets * 10) / 10,
      }))
      .sort((a, b) =>
        metric === 'volume' ? a.volumeLb - b.volumeLb : a.effectiveSets - b.effectiveSets
      )

    return {
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        formatter: (params: Array<{ dataIndex: number }>) => {
          if (!params.length) return ''
          const item = sorted[params[0].dataIndex]
          return `<strong>${item.muscle}</strong><br/>Volume: ${formatWeightKgLb(
            item.volumeLb
          )}<br/>Effective Sets: ${item.effectiveSets.toLocaleString()}`
        },
      },
      grid: { left: 135, right: 30, top: 15, bottom: 30 },
      xAxis: {
        type: 'value',
        axisLabel: {
          fontSize: 11,
          formatter: (v: number) =>
            metric === 'volume' ? `${(lbToKg(v) / 1000).toFixed(0)}k kg` : `${v}`,
        },
      },
      yAxis: {
        type: 'category',
        data: sorted.map((s) => s.muscle),
        axisLabel: { fontSize: 11 },
      },
      series: [
        {
          type: 'bar',
          data: sorted.map((s) => (metric === 'volume' ? s.volumeLb : s.effectiveSets)),
          itemStyle: {
            color: metric === 'volume' ? '#0d9488' : '#6366f1',
            borderRadius: [0, 4, 4, 0],
          },
        },
      ],
    }
  }, [records, metric])

  return (
    <Card>
      <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <CardTitle>Muscle Group Workload (Weighted)</CardTitle>
          <CardDescription>
            Total fractional {metric === 'volume' ? 'volume' : 'effective sets'} per muscle group,
            crediting compound lifts fairly (e.g., chinups → lats + biceps)
          </CardDescription>
        </div>
        <div className="flex gap-1.5">
          <Button
            size="sm"
            variant={metric === 'volume' ? 'default' : 'outline'}
            onClick={() => setMetric('volume')}
          >
            By Volume
          </Button>
          <Button
            size="sm"
            variant={metric === 'sets' ? 'default' : 'outline'}
            onClick={() => setMetric('sets')}
          >
            By Effective Sets
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <ReactECharts option={option} style={{ height: 360 }} notMerge />
      </CardContent>
    </Card>
  )
}
