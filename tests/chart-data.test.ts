import assert from 'node:assert/strict'
import { test } from 'node:test'
import { buildChartData, chartCutoff } from '../src/lib/chart-data'
import { collectionHistory } from '../src/lib/collection-value'

test('month cutoffs clamp to month end and include the entire boundary day', () => {
  assert.equal(chartCutoff('1M', new Date('2026-03-31T18:00:00Z')).toISOString(), '2026-02-28T00:00:00.000Z')
  assert.equal(chartCutoff('1Y', new Date('2024-02-29T18:00:00Z')).toISOString(), '2023-02-28T00:00:00.000Z')
  assert.equal(buildChartData([{ price: 50, saleDate: '2026-02-28T00:00:00Z' }], '1M', 'sales', new Date('2026-03-31T18:00:00Z')).length, 1)
})

test('empty recent sales remain empty while longer periods recover the history', () => {
  const sales = [{ price: 50, saleDate: '2026-08-20T12:00:00Z' }]
  const now = new Date('2026-10-08T12:00:00Z')
  assert.deepEqual(buildChartData(sales, '1M', 'sales', now), [])
  assert.equal(buildChartData(sales, '3M', 'sales', now)[0].price, 50)
})

test('sales use weekly medians in UTC and reject malformed or future records', () => {
  const sales = [
    { price: 10, saleDate: '2026-10-05T01:00:00Z' },
    { price: 30, saleDate: '2026-10-06T01:00:00Z' },
    { price: 100, saleDate: '2026-10-07T01:00:00Z' },
    { price: NaN, saleDate: '2026-10-07' },
    { price: 20, saleDate: 'invalid' },
    { price: 200, saleDate: '2026-12-01' },
  ]
  assert.deepEqual(buildChartData(sales, '1M', 'sales', new Date('2026-10-08T12:00:00Z')), [{ date: '2026-10-05', price: 30, volume: 3 }])
})

test('collection history preserves observation dates, quantities, and last-known figure values', () => {
  const snapshots = [
    { figureId: 'a', marketPrice: 50, snapshotAt: new Date('2026-10-03T12:00:00Z') },
    { figureId: 'a', marketPrice: 40, snapshotAt: new Date('2026-07-12T12:00:00Z') },
    { figureId: 'b', marketPrice: 20, snapshotAt: new Date('2026-07-12T13:00:00Z') },
    { figureId: 'removed', marketPrice: 1000, snapshotAt: new Date('2026-10-03T14:00:00Z') },
  ]
  const { samples, prices } = collectionHistory(snapshots, new Map([['a', 2], ['b', 1]]))
  assert.deepEqual(samples, [
    { price: 100, saleDate: '2026-07-12T13:00:00.000Z' },
    { price: 120, saleDate: '2026-10-03T12:00:00.000Z' },
  ])
  assert.equal(prices.get('b'), 20)
  assert.deepEqual(buildChartData(samples, '1M', 'value', new Date('2026-10-08T12:00:00Z')), [
    { date: '2026-09-08T00:00:00.000Z', price: 100, volume: 0 },
    { date: '2026-10-03T12:00:00.000Z', price: 120, volume: 0 },
    { date: '2026-10-08T12:00:00.000Z', price: 120, volume: 0 },
  ])
})

test('collection estimates carry through periods without updates and do not use sale medians', () => {
  const samples = [{ price: 80, saleDate: '2026-07-12T12:00:00Z' }]
  assert.deepEqual(buildChartData(samples, '1M', 'value', new Date('2026-10-08T12:00:00Z')).map(p => p.price), [80, 80])
  const updates = [{ price: 80, saleDate: '2026-10-05' }, { price: 100, saleDate: '2026-10-06' }]
  assert.deepEqual(buildChartData(updates, '1M', 'value', new Date('2026-10-08T12:00:00Z')).map(p => p.price), [80, 100, 100])
  assert.deepEqual(buildChartData([], '1M', 'value'), [])
})
