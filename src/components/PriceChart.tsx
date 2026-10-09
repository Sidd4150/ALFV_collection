'use client'

import { useState } from 'react'
import {
  ComposedChart, Line, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid,
} from 'recharts'

import { buildChartData, type ChartPeriod, type ChartSample } from '@/lib/chart-data'

const PERIODS: ChartPeriod[] = ['1M', '3M', '6M', '1Y']
const LINE_COLOR = '#7c3aed'
const BAR_COLOR = '#c4b5fd'

export function PriceChart({ sales, label = 'Market Price History', mode = 'sales' }: { sales: ChartSample[]; label?: string; mode?: 'sales' | 'value' }) {
  const [period, setPeriod] = useState<ChartPeriod>('3M')

  const data = buildChartData(sales, period, mode).map(point => ({ ...point, timestamp: Date.parse(point.date) }))

  const currentPrice = data.at(-1)?.price ?? 0
  const firstPrice = data[0]?.price ?? 0
  const change = currentPrice - firstPrice
  const changePercent = firstPrice > 0 ? (change / firstPrice) * 100 : 0
  const isUp = change >= 0

  const prices = data.map((d) => d.price)
  const minP = Math.min(...prices, currentPrice)
  const maxP = Math.max(...prices, currentPrice)
  const pad = (maxP - minP) * 0.12 || maxP * 0.08 || 5
  const yMin = Math.max(0, Math.floor((minP - pad) * 100) / 100)
  const yMax = Math.ceil((maxP + pad) * 100) / 100

  const maxVol = Math.max(0, ...data.map((d) => d.volume))
  const hasVolume = mode === 'sales' && maxVol > 1

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-center gap-2 mb-4">
        <svg width="16" height="12" viewBox="0 0 16 12" className="text-purple-500">
          <polyline points="0,10 4,6 8,8 12,2 16,4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">{label}</span>
        <span className="text-sm font-bold font-mono tabular-nums">{data.length ? `$${currentPrice.toFixed(2)}` : '—'}</span>
        {data.length > 1 && (
          <span className={`text-xs font-mono font-semibold ${isUp ? 'text-emerald-500' : 'text-red-500'}`}>
            ({isUp ? '+' : ''}{changePercent.toFixed(2)}%)
          </span>
        )}
      </div>

      {/* Chart */}
      {data.length > 0 ? (
        <ResponsiveContainer width="100%" height={220} minWidth={0}>
          <ComposedChart data={data} margin={{ top: 4, right: hasVolume ? 40 : 8, bottom: 0, left: 0 }}>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="var(--border)"
              strokeOpacity={0.4}
              vertical={false}
            />
            <XAxis
              dataKey={mode === 'value' ? 'timestamp' : 'date'}
              type={mode === 'value' ? 'number' : 'category'}
              scale={mode === 'value' ? 'time' : 'auto'}
              domain={mode === 'value' ? ['dataMin', 'dataMax'] : undefined}
              tickFormatter={(date) => new Date(date).toLocaleDateString('en-US', { timeZone: 'UTC', month: 'short', ...(period === '1Y' ? {} : { day: 'numeric' }) })}
              tick={{ fontSize: 10, fill: 'var(--muted-foreground)' }}
              tickLine={false}
              axisLine={{ stroke: 'var(--border)', strokeOpacity: 0.5 }}
              dy={6}
            />
            <YAxis
              yAxisId="price"
              orientation="left"
              tick={{ fontSize: 10, fill: 'var(--muted-foreground)' }}
              tickLine={false}
              axisLine={false}
              tickFormatter={(v) => `$${Number(v).toFixed(2)}`}
              width={55}
              domain={[yMin, yMax]}
            />
            {hasVolume && (
              <YAxis
                yAxisId="volume"
                orientation="right"
                tick={{ fontSize: 10, fill: 'var(--muted-foreground)' }}
                tickLine={false}
                axisLine={false}
                width={35}
                domain={[0, Math.ceil(maxVol * 1.4)]}
              />
            )}
            <Tooltip
              contentStyle={{
                background: 'var(--popover)',
                border: '1px solid var(--border)',
                borderRadius: '8px',
                fontSize: '12px',
                fontFamily: 'var(--font-mono, monospace)',
                color: 'var(--foreground)',
                boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                padding: '8px 12px',
              }}
              labelFormatter={(date) => new Date(typeof date === 'number' ? date : String(date)).toLocaleDateString('en-US', { timeZone: 'UTC', month: 'short', day: 'numeric', year: 'numeric' })}
              labelStyle={{ color: 'var(--muted-foreground)', fontSize: '10px', marginBottom: '4px' }}
              formatter={(value, name) => {
                const v = Number(value)
                if (name === 'price') return [`$${v.toFixed(2)}`, 'Price']
                if (name === 'volume') return [v, 'Sales']
                return [v, String(name)]
              }}
              cursor={{ stroke: LINE_COLOR, strokeWidth: 1, strokeOpacity: 0.4 }}
            />
            {hasVolume && (
              <Bar
                yAxisId="volume"
                dataKey="volume"
                fill={BAR_COLOR}
                radius={[2, 2, 0, 0]}
                barSize={data.length > 20 ? 8 : 14}
              />
            )}
            <Line
              yAxisId="price"
              type={mode === 'value' ? 'stepAfter' : 'monotone'}
              dataKey="price"
              stroke={LINE_COLOR}
              strokeWidth={2}
              dot={data.length === 1 ? { r: 4, fill: LINE_COLOR } : false}
              activeDot={{ r: 4, fill: LINE_COLOR, stroke: 'var(--card)', strokeWidth: 2 }}
            />
          </ComposedChart>
        </ResponsiveContainer>
      ) : (
        <div role="status" className="h-[220px] flex items-center justify-center text-sm text-muted-foreground">
          {mode === 'value' ? 'No collection estimates during this period.' : 'No sales during this period.'}
        </div>
      )}
      {mode === 'value' && data.length > 0 && (
        <p className="text-center text-xs text-muted-foreground mt-2">Estimates for your current collection, carrying forward the last recorded prices.</p>
      )}

      {/* Period selector */}
      <div className="flex items-center justify-center gap-1 mt-4">
        {PERIODS.map((p) => (
          <button
            type="button"
            aria-pressed={period === p}
            key={p}
            onClick={() => setPeriod(p)}
            className={`px-3 py-1 text-xs font-bold rounded-md transition-colors ${
              period === p
                ? 'bg-foreground text-background'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            {p}
          </button>
        ))}
      </div>
    </div>
  )
}
