import { useMemo } from 'react'
import ReactECharts from 'echarts-for-react'
import type { NormalizedSetRecord } from '@/types/exercise'
import { ALL_MUSCLE_GROUPS, getMuscleWeights } from '@/lib/muscleMapping'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

interface Props {
  records: NormalizedSetRecord[]
}

export function MuscleGroupRadarChart({ records }: Props) {
  const option = useMemo(() => {
    const volMap = new Map<string, number>()
    const setMap = new Map<string, number>()
    ALL_MUSCLE_GROUPS.forEach((m) => {
      volMap.set(m, 0)
      setMap.set(m, 0)
    })

    records.forEach((r) => {
      const weights = getMuscleWeights(r.exercise)
      Object.entries(weights).forEach(([m, w]) => {
        if (!w) return
        volMap.set(m, (volMap.get(m) || 0) + r.volumeLb * w)
        setMap.set(m, (setMap.get(m) || 0) + w)
      })
    })

    const maxVol = Math.max(1, ...Array.from(volMap.values()))
    const maxSets = Math.max(1, ...Array.from(setMap.values()))

    return {
      tooltip: { trigger: 'item' },
      legend: {
        data: ['Relative Volume (%)', 'Relative Effective Sets (%)'],
        bottom: 0,
      },
      radar: {
        indicator: ALL_MUSCLE_GROUPS.map((name) => ({ name, max: 100 })),
        radius: '60%',
      },
      series: [
        {
          type: 'radar',
          data: [
            {
              value: ALL_MUSCLE_GROUPS.map((m) => Math.round(((volMap.get(m) || 0) / maxVol) * 100)),
              name: 'Relative Volume (%)',
              areaStyle: { opacity: 0.25 },
              itemStyle: { color: '#0d9488' },
            },
            {
              value: ALL_MUSCLE_GROUPS.map((m) => Math.round(((setMap.get(m) || 0) / maxSets) * 100)),
              name: 'Relative Effective Sets (%)',
              areaStyle: { opacity: 0.2 },
              itemStyle: { color: '#f59e0b' },
            },
          ],
        },
      ],
    }
  }, [records])

  return (
    <Card>
      <CardHeader>
        <CardTitle>Full-Body Muscle Balance Radar</CardTitle>
        <CardDescription>
          Normalized workload across all 11 major muscle groups to spot imbalances
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ReactECharts option={option} style={{ height: 360 }} notMerge />
      </CardContent>
    </Card>
  )
}
