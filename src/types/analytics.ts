export type DailyOrderStats = {
  /** Local calendar day, formatted YYYY-MM-DD. */
  date: string
  orders: number
  completed: number
  processing: number
  cancelled: number
  /** Sales in NPR from completed orders. */
  sales: number
}

export type OrderStatusKey = 'completed' | 'processing' | 'cancelled'

export type OrderStatusCount = {
  status: OrderStatusKey
  count: number
}

export type SalesPoint = {
  /** Month formatted YYYY-MM. */
  period: string
  amount: number
}
