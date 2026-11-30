<script setup lang="ts">
import {
  CalendarDays,
  ClipboardList,
  Package,
  TriangleAlert,
  TrendingUp,
  NepaliRupee,
} from '@lucide/vue'
import { onClickOutside } from '@vueuse/core'
import { getLocalTimeZone, today } from '@internationalized/date'
import type { DateRange } from 'reka-ui'
import { computed, ref, shallowRef, watch } from 'vue'
import {
  AdminMetricCard,
  AdminOrderDoughnut,
  AdminSalesBarChart,
  Button,
  RangeCalendar,
} from '@/components'
import {
  catalogueSnapshot,
  dailyOrderStats,
} from '@/services/mockAnalytics'
import type { DailyOrderStats, OrderStatusCount, SalesPoint } from '@/types/analytics'

const isCalendarOpen = ref(false)
const calendarPicker = ref<HTMLElement | null>(null)
const localToday = today(getLocalTimeZone())
const defaultRange: DateRange = {
  start: localToday.subtract({ days: 29 }),
  end: localToday,
}
const dateRange = shallowRef<DateRange>({ ...defaultRange })
const dateFormatter = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' })
const dateLabel = computed(() => {
  const { start, end } = dateRange.value
  if (!start || !end) {
    return start
      ? `${dateFormatter.format(start.toDate(getLocalTimeZone()))} – Select end date`
      : 'Select date range'
  }
  if (
    start.toString() === defaultRange.start?.toString() &&
    end.toString() === defaultRange.end?.toString()
  ) {
    return 'Last 30 days'
  }
  return `${dateFormatter.format(start.toDate(getLocalTimeZone()))} – ${dateFormatter.format(end.toDate(getLocalTimeZone()))}`
})

const closeCalendar = () => {
  isCalendarOpen.value = false
}

const handleRangeChange = (range: DateRange) => {
  if (range.start && range.end) closeCalendar()
}

onClickOutside(calendarPicker, closeCalendar)

type DayTotals = Omit<DailyOrderStats, 'date'>

const sumDays = (days: DailyOrderStats[]): DayTotals =>
  days.reduce(
    (totals, day) => ({
      orders: totals.orders + day.orders,
      completed: totals.completed + day.completed,
      processing: totals.processing + day.processing,
      cancelled: totals.cancelled + day.cancelled,
      sales: totals.sales + day.sales,
    }),
    { orders: 0, completed: 0, processing: 0, cancelled: 0, sales: 0 },
  )

const percentChange = (current: number, previous: number) =>
  previous === 0 ? 0 : Math.round(((current - previous) / previous) * 1000) / 10

// Only update the applied range once both dates are chosen, so a half-picked range keeps the last valid data.
const appliedRange = shallowRef({
  start: localToday.subtract({ days: 29 }).toString(),
  end: localToday.toString(),
})
watch(dateRange, ({ start, end }) => {
  if (start && end) appliedRange.value = { start: start.toString(), end: end.toString() }
})

const periods = computed(() => {
  const { start, end } = appliedRange.value
  const current = dailyOrderStats.filter((day) => day.date >= start && day.date <= end)
  const startIndex = dailyOrderStats.findIndex((day) => day.date >= start)
  const previous =
    startIndex === -1
      ? []
      : dailyOrderStats.slice(Math.max(0, startIndex - current.length), startIndex)

  return { current, previousTotals: sumDays(previous), totals: sumDays(current) }
})

const numberFormatter = new Intl.NumberFormat('en-US')
const formatChange = (percent: number) => `${percent >= 0 ? '+' : ''}${percent.toFixed(1)}%`

const metrics = computed(() => {
  const { totals, previousTotals } = periods.value
  return {
    totalSales: `NPR ${numberFormatter.format(totals.sales)}`,
    totalSalesChange: formatChange(percentChange(totals.sales, previousTotals.sales)),
    orders: numberFormatter.format(totals.orders),
    ordersChange: formatChange(percentChange(totals.orders, previousTotals.orders)),
    activeProducts: String(catalogueSnapshot.activeProducts),
    newProductsThisMonth: `+${catalogueSnapshot.newProductsThisMonth}`,
    lowStock: `${catalogueSnapshot.lowStockCount} items`,
  }
})

const salesByMonth = computed<SalesPoint[]>(() => {
  const amountByMonth = new Map<string, number>()
  for (const day of dailyOrderStats) {
    const period = day.date.slice(0, 7)
    amountByMonth.set(period, (amountByMonth.get(period) ?? 0) + day.sales)
  }
  return Array.from(amountByMonth, ([period, amount]) => ({ period, amount }))
})

const orderStatuses = computed<OrderStatusCount[]>(() => {
  const { completed, processing, cancelled } = sumDays(dailyOrderStats)
  return [
    { status: 'completed', count: completed },
    { status: 'processing', count: processing },
    { status: 'cancelled', count: cancelled },
  ]
})
</script>

<template>
  <section class="space-y-7">
    <header class="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div>
        <h1 class="mt-1 text-2xl font-semibold tracking-tight text-brand-900 sm:text-3xl">
          ShopVue Store
        </h1>
        <p class="mt-2 text-sm text-stone-500">A visualization of your store’s performance.</p>
      </div>
      <div ref="calendarPicker" class="relative">
        <Button
          type="button"
          variant="outline"
          class="justify-center gap-2 rounded-xl border-stone-200 bg-white px-3.5 py-2.5 text-stone-600 shadow-sm hover:bg-stone-50"
          aria-haspopup="dialog"
          :aria-expanded="isCalendarOpen"
          @click="isCalendarOpen = !isCalendarOpen"
        >
          <CalendarDays class="size-4 text-stone-400" />
          {{ dateLabel }}
        </Button>
        <div
          v-if="isCalendarOpen"
          class="absolute right-0 top-full z-50 mt-2 w-160 max-w-[calc(100vw-2rem)] rounded-xl border border-stone-200 bg-white shadow-lg"
          role="dialog"
          aria-label="Select dashboard date range"
          @keydown.esc="closeCalendar"
        >
          <RangeCalendar
            v-model="dateRange"
            class="rounded-md border shadow-sm"
            :number-of-months="2"
            :max-value="localToday"
            disable-days-outside-current-view
            @update:model-value="handleRangeChange"
          />
        </div>
      </div>
    </header>

    <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <AdminMetricCard
        label="Total sales"
        :value="metrics.totalSales"
        :change="metrics.totalSalesChange"
        comparison="vs. previous period"
        tone="green"
      >
        <template #icon> <NepaliRupee :size="30" color="#dd0808" :stroke-width="2.5" /> </template>
      </AdminMetricCard>
      <AdminMetricCard
        label="Orders"
        :value="metrics.orders"
        :change="metrics.ordersChange"
        comparison="vs. previous period"
        tone="blue"
      >
        <template #icon><ClipboardList class="size-5" /></template>
      </AdminMetricCard>
      <AdminMetricCard
        label="Active products"
        :value="metrics.activeProducts"
        :change="metrics.newProductsThisMonth"
        comparison="added this month"
        tone="violet"
      >
        <template #icon><Package class="size-5" /></template>
      </AdminMetricCard>
      <AdminMetricCard
        label="Low stock"
        :value="metrics.lowStock"
        change="Needs attention"
        comparison="at or below 8 units"
        tone="amber"
      >
        <template #icon><TriangleAlert class="size-5" /></template>
      </AdminMetricCard>
    </div>

    <div class="grid gap-6 xl:grid-cols-2">
      <section class="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-sm sm:p-6">
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 class="text-base font-semibold text-stone-900">Sales overview</h2>
            <p class="mt-1 text-sm text-stone-500">Your store’s sales performance over time</p>
          </div>
          <div class="flex items-center gap-2 text-emerald-700">
            <TrendingUp class="size-4" />
            <span class="text-sm font-semibold">{{ metrics.totalSalesChange }}</span>
          </div>
        </div>
        <AdminSalesBarChart :sales="salesByMonth" />
      </section>

      <section class="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-sm sm:p-6">
        <div class="flex items-start justify-between gap-3">
          <div>
            <h2 class="text-base font-semibold text-stone-900">Order activity</h2>
            <p class="mt-1 text-sm text-stone-500">Order status breakdown</p>
          </div>
          <span class="rounded-lg bg-stone-100 px-2.5 py-1 text-xs font-medium text-stone-500">
            {{ metrics.orders }} total
          </span>
        </div>
        <AdminOrderDoughnut :statuses="orderStatuses" />
        <!-- <div class="mt-7 rounded-xl bg-stone-50 p-4">
          <div class="flex items-center gap-2 text-sm font-medium text-stone-800">
            <ArrowUpRight class="size-4 text-emerald-700" />
            Orders are up this month
          </div>
          <p class="mt-1.5 pl-6 text-xs leading-5 text-stone-500">
            This chart is a visual preview using sample analytics.
          </p>
        </div> -->
      </section>
    </div>
  </section>
</template>
