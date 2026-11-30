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
        formatter: (info: { name: string; value: number; treePathInfo?: { name: string }[] }) => {
          const path = info.treePathInfo?.map((p) => p.name).join(' › ') ?? info.name
          return `<strong>${path}</strong><br/>Total Volume: ${formatWeightKgLb(Number(info.value || 0))}`
        },
      },
      series: [
        {
          type: 'treemap',
          roam: false,
          nodeClick: 'zoomToNode',
          breadcrumb: {
            show: true,
            bottom: 6,
            height: 24,
            itemStyle: { color: '#334155', textStyle: { color: '#fff', fontSize: 12 } },
          },
          label: {
            show: true,
            formatter: (params: { name: string; value: number }) =>
              `{name|${params.name}}\n{vol|${formatWeightKgLb(params.value)}}`,
            rich: {
              name: { fontSize: 12, fontWeight: 'bold', lineHeight: 18, color: '#fff' },
              vol: { fontSize: 10, color: 'rgba(255,255,255,0.8)', lineHeight: 14 },
            },
          },
          upperLabel: {
            show: true,
            height: 26,
            color: '#fff',
            fontWeight: 'bold',
            fontSize: 13,
            formatter: (params: { name: string; value: number }) =>
              `${params.name}  (${formatWeightKgLb(params.value)})`,
          },
          itemStyle: {
            borderColor: '#fff',
            borderWidth: 1.5,
            gapWidth: 2,
          },
          levels: [
            {
              itemStyle: { borderColor: '#334155', borderWidth: 4, gapWidth: 4 },
              upperLabel: { show: true },
            },
            {
              colorSaturation: [0.35, 0.75],
              itemStyle: { borderColorSaturation: 0.6, gapWidth: 2, borderWidth: 2 },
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
          Every exercise sized by total lifetime volume · grouped by movement pattern · click a group to drill in
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ReactECharts option={option} style={{ height: 520 }} notMerge />
      </CardContent>
    </Card>
  )
}
