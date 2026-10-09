export function collectionValue(prices: Map<string, number>, quantities: Map<string, number>): number {
  let total = 0
  for (const [id, price] of prices) total += price * (quantities.get(id) ?? 0)
  return Math.round(total * 100) / 100
}

export function collectionHistory(
  snapshots: { figureId: string; marketPrice: number; snapshotAt: Date }[],
  quantities: Map<string, number>
) {
  const prices = new Map<string, number>()
  const byDay = new Map<string, { price: number; saleDate: string }>()
  for (const snapshot of [...snapshots].sort((a, b) => a.snapshotAt.getTime() - b.snapshotAt.getTime())) {
    if (!quantities.has(snapshot.figureId) || !Number.isFinite(snapshot.marketPrice) || snapshot.marketPrice < 0) continue
    prices.set(snapshot.figureId, snapshot.marketPrice)
    byDay.set(snapshot.snapshotAt.toISOString().slice(0, 10), {
      price: collectionValue(prices, quantities),
      saleDate: snapshot.snapshotAt.toISOString(),
    })
  }
  return { samples: Array.from(byDay.values()), prices }
}
