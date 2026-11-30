import { useMemo } from 'react'
import ReactECharts from 'echarts-for-react'
import type { NormalizedSetRecord } from '@/types/exercise'
import { classifyMovementPattern } from '@/lib/chartUtils'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

interface Props {
  records: NormalizedSetRecord[]
}

const PATTERNS = ['Push', 'Pull', 'Legs & Hinge', 'Core', 'Other / Accessory']

export function MovementRadarChart({ records }: Props) {
  const option = useMemo(() => {
    const setsByPattern = new Map<string, number>()
    const volumeByPattern = new Map<string, number>()
    PATTERNS.forEach((p) => {
      setsByPattern.set(p, 0)
      volumeByPattern.set(p, 0)
    })

    records.forEach((r) => {
      const p = classifyMovementPattern(r.exercise)
      setsByPattern.set(p, (setsByPattern.get(p) || 0) + 1)
      volumeByPattern.set(p, (volumeByPattern.get(p) || 0) + r.volumeLb)
    })

    const maxSets = Math.max(1, ...Array.from(setsByPattern.values()))
    const maxVol = Math.max(1, ...Array.from(volumeByPattern.values()))

    const normalizedSets = PATTERNS.map((p) => Math.round(((setsByPattern.get(p) || 0) / maxSets) * 100))
    const normalizedVol = PATTERNS.map((p) => Math.round(((volumeByPattern.get(p) || 0) / maxVol) * 100))

    return {
      tooltip: { trigger: 'item' },
      legend: {
        data: ['Relative Sets (%)', 'Relative Volume (%)'],
        bottom: 0,
      },
      radar: {
        indicator: PATTERNS.map((name) => ({ name, max: 100 })),
        radius: '62%',
      },
      series: [
        {
          type: 'radar',
          data: [
            {
              value: normalizedSets,
              name: 'Relative Sets (%)',
              areaStyle: { opacity: 0.25 },
              itemStyle: { color: '#6366f1' },
            },
            {
              value: normalizedVol,
              name: 'Relative Volume (%)',
              areaStyle: { opacity: 0.25 },
              itemStyle: { color: '#ec4899' },
            },
          ],
        },
      ],
    }
  }, [records])

  return (
    <Card>
      <CardHeader>
        <CardTitle>Movement Pattern Balance</CardTitle>
        <CardDescription>
          Normalized distribution of sets and volume across Push, Pull, Legs, and Core
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ReactECharts option={option} style={{ height: 340 }} notMerge />
      </CardContent>
    </Card>
  )
}
