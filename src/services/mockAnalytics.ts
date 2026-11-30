// Simulated analytics data, generated once at startup for the 365 days up to today.

import type { DailyOrderStats } from '@/types/analytics'

// Point-in-time snapshot, so it does not change with the selected date range.
export const catalogueSnapshot = {
  activeProducts: 86,
  newProductsThisMonth: 4,
  lowStockCount: 4,
}

// Same input always gives the same value between 0 and 1, so the data is stable on every load.
const pseudoRandom = (seed: number) => {
  const x = Math.sin(seed) * 10000
  return x - Math.floor(x)
}

function formatDateKey(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

function buildDailyOrderStats(days: number, endDate: Date): DailyOrderStats[] {
  const stats: DailyOrderStats[] = []

  for (let offset = days - 1; offset >= 0; offset--) {
    const day = new Date(endDate.getFullYear(), endDate.getMonth(), endDate.getDate() - offset)
    const date = formatDateKey(day)
    const dayNumber = Math.floor(Date.UTC(day.getFullYear(), day.getMonth(), day.getDate()) / 86400000)
    const random = (step: number) => pseudoRandom(dayNumber * 10 + step)

    const orders = Math.round(20 + random(1) * 40)
    const cancelled = Math.floor(orders * (0.08 + random(2) * 0.08))
    const processing = Math.floor(orders * (0.12 + random(3) * 0.1))
    const completed = orders - cancelled - processing
    const averageOrderValue = 250 + random(4) * 150

    stats.push({
      date,
      orders,
      completed,
      processing,
      cancelled,
      sales: Math.round(completed * averageOrderValue),
    })
  }

  return stats
}

export const dailyOrderStats = buildDailyOrderStats(365, new Date())
