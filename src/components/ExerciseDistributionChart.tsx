import { useMemo, useState } from 'react'
import ReactECharts from 'echarts-for-react'
import type { NormalizedSetRecord } from '@/types/exercise'
import { formatWeightKgLb } from '@/lib/chartUtils'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

interface Props {
  records: NormalizedSetRecord[]
}

export function ExerciseDistributionChart({ records }: Props) {
  const [metric, setMetric] = useState<'sets' | 'volume'>('sets')

  const option = useMemo(() => {
    const totals = new Map<string, number>()
    records.forEach((r) => {
      const add = metric === 'sets' ? 1 : r.volumeLb
      totals.set(r.exercise, (totals.get(r.exercise) || 0) + add)
    })

    const sorted = Array.from(totals.entries()).sort((a, b) => b[1] - a[1])
    const top10 = sorted.slice(0, 10)
    const otherSum = sorted.slice(10).reduce((acc, [, v]) => acc + v, 0)

    const data = top10.map(([name, value]) => ({ name, value: Math.round(value) }))
    if (otherSum > 0) {
      data.push({ name: 'Other Exercises', value: Math.round(otherSum) })
    }

    return {
      tooltip: {
        trigger: 'item',
        formatter: (params: { name: string; value: number; percent: number }) =>
          `<strong>${params.name}</strong><br/>${
            metric === 'sets' ? `${params.value.toLocaleString()} sets` : formatWeightKgLb(params.value)
          } (${params.percent}%)`,
      },
      legend: {
        type: 'scroll',
        orient: 'vertical',
        right: 10,
        top: 20,
        bottom: 20,
        textStyle: { fontSize: 11 },
      },
      series: [
        {
          name: metric === 'sets' ? 'Sets' : 'Volume',
          type: 'pie',
          radius: ['42%', '72%'],
          center: ['36%', '50%'],
          itemStyle: {
            borderRadius: 6,
            borderColor: '#fff',
            borderWidth: 2,
          },
          label: { show: false },
          data,
        },
      ],
    }
  }, [records, metric])

  return (
    <Card>
      <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <CardTitle>Top Exercises Breakdown</CardTitle>
          <CardDescription>
            Share of total {metric === 'sets' ? 'sets' : 'volume'} across top 10 movements
          </CardDescription>
        </div>
        <div className="flex gap-1.5">
          <Button
            size="sm"
            variant={metric === 'sets' ? 'default' : 'outline'}
            onClick={() => setMetric('sets')}
          >
            By Sets
          </Button>
          <Button
            size="sm"
            variant={metric === 'volume' ? 'default' : 'outline'}
            onClick={() => setMetric('volume')}
          >
            By Volume
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <ReactECharts option={option} style={{ height: 340 }} notMerge />
      </CardContent>
    </Card>
  )
}
