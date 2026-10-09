export type ChartPeriod = '1M' | '3M' | '6M' | '1Y'
export type ChartSample = { price: number; saleDate: string }
export type ChartPoint = { date: string; price: number; volume: number }

export function chartCutoff(period: ChartPeriod, now = new Date()): Date {
  const cutoff = new Date(now)
  const day = cutoff.getUTCDate()
  cutoff.setUTCDate(1)
  cutoff.setUTCMonth(cutoff.getUTCMonth() - ({ '1M': 1, '3M': 3, '6M': 6, '1Y': 12 }[period]))
  const lastDay = new Date(Date.UTC(cutoff.getUTCFullYear(), cutoff.getUTCMonth() + 1, 0)).getUTCDate()
  cutoff.setUTCDate(Math.min(day, lastDay))
  cutoff.setUTCHours(0, 0, 0, 0)
  return cutoff
}

export function buildChartData(samples: ChartSample[], period: ChartPeriod, mode: 'sales' | 'value' = 'sales', now = new Date()): ChartPoint[] {
  const cutoff = chartCutoff(period, now)
  const valid = samples.filter(s => Number.isFinite(s.price) && s.price >= 0 && Number.isFinite(Date.parse(s.saleDate)) && Date.parse(s.saleDate) <= now.getTime())
    .sort((a, b) => Date.parse(a.saleDate) - Date.parse(b.saleDate))
  if (mode === 'value') {
    const points = valid.filter(s => Date.parse(s.saleDate) >= cutoff.getTime()).map(s => ({ date: s.saleDate, price: s.price, volume: 0 }))
    const baseline = valid.filter(s => Date.parse(s.saleDate) < cutoff.getTime()).at(-1)
    if (baseline) points.unshift({ date: cutoff.toISOString(), price: baseline.price, volume: 0 })
    const latest = points.at(-1)
    if (latest && Date.parse(latest.date) < now.getTime()) points.push({ ...latest, date: now.toISOString() })
    return points
  }
  const buckets = new Map<string, number[]>()
  for (const sample of valid) {
    const date = new Date(sample.saleDate)
    if (date < cutoff) continue
    if (period === '1Y') date.setUTCDate(1)
    else date.setUTCDate(date.getUTCDate() - ((date.getUTCDay() + 6) % 7))
    const key = date.toISOString().slice(0, 10)
    const prices = buckets.get(key) ?? []
    prices.push(sample.price)
    buckets.set(key, prices)
  }
  return Array.from(buckets.entries()).sort(([a], [b]) => a.localeCompare(b)).map(([date, prices]) => {
    prices.sort((a, b) => a - b)
    const mid = Math.floor(prices.length / 2)
    const median = prices.length % 2 ? prices[mid] : (prices[mid - 1] + prices[mid]) / 2
    return { date, price: Math.round(median * 100) / 100, volume: prices.length }
  })
}
