import { useMemo } from 'react'
import ReactECharts from 'echarts-for-react'
import type { NormalizedSetRecord } from '@/types/exercise'
import { classifyMovementPattern, formatWeightKgLb } from '@/lib/chartUtils'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

interface Props {
  records: NormalizedSetRecord[]
}

export function VolumeTreemapChart({ records }: Props) {
  const option = useMemo(() => {
    const byPattern = new Map<string, Map<string, number>>()

    records.forEach((r) => {
      if (r.volumeLb <= 0) return
      const pattern = classifyMovementPattern(r.exercise)
      if (!byPattern.has(pattern)) {
        byPattern.set(pattern, new Map())
      }
      const exMap = byPattern.get(pattern)!
      exMap.set(r.exercise, (exMap.get(r.exercise) || 0) + r.volumeLb)
    })

    const data = Array.from(byPattern.entries()).map(([pattern, exMap]) => ({
      name: pattern,
      children: Array.from(exMap.entries())
        .map(([name, val]) => ({ name, value: Math.round(val) }))
        .sort((a, b) => b.value - a.value),
    }))

    return {
      tooltip: {
        formatter: (info: { name: string; value: number }) =>
          `<strong>${info.name}</strong><br/>Total Volume: ${formatWeightKgLb(Number(info.value || 0))}`,
      },
      series: [
        {
          type: 'treemap',
          roam: false,
          nodeClick: false,
          breadcrumb: { show: false },
          label: {
            show: true,
            formatter: '{b}',
            fontSize: 11,
          },
          upperLabel: {
            show: true,
            height: 22,
            color: '#fff',
            fontWeight: 'bold',
          },
          itemStyle: {
            borderColor: '#fff',
            borderWidth: 1.5,
            gapWidth: 1.5,
          },
          levels: [
            {
              itemStyle: { borderColor: '#334155', borderWidth: 3, gapWidth: 3 },
            },
            {
              colorSaturation: [0.35, 0.7],
              itemStyle: { borderColorSaturation: 0.6, gapWidth: 1.5 },
            },
          ],
          data,
        },
      ],
    }
  }, [records])

  return (
    <Card>
      <CardHeader>
        <CardTitle>Lifetime Volume Treemap</CardTitle>
        <CardDescription>
          Every exercise sized by total lifetime volume (lb) and grouped by movement pattern
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ReactECharts option={option} style={{ height: 380 }} notMerge />
      </CardContent>
    </Card>
  )
}
