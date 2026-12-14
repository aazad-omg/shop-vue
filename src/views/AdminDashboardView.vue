<script setup lang="ts">
import { AdminMetricCard, AdminOrderDoughnut, AdminSalesBarChart } from '@/components/admin';
import { Button } from '@/components/ui/button';
import { RangeCalendar } from '@/components/ui/range-calendar';
import { useSalesRecords } from '@/composables';
import { parseDate } from '@internationalized/date';
import { ClipboardList, Package, TrendingUp, TriangleAlert } from '@lucide/vue';
import { computed } from 'vue';

const {
  records,
  isLoading,
  loadError,
  loadSales,
  dateRange,
  metricRecords,
  rangeLoading,
  rangeError,
  loadRangeSales,
} = useSalesRecords();
const calendarPlaceholder = computed(() =>
  records.value.length ? parseDate(records.value[0]!.date.date) : undefined,
);
const firstSaleTotal = computed(() => metricRecords.value[0]?.total_sales);
const rangeLabel = computed(() => {
  const { start, end } = dateRange.value;
  if (start && end) return `${start.toString()} – ${end.toString()}`;
  if (start) return `${start.toString()} – select an end date`;
  return 'All dates';
});

const numberFormatter = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });
const metrics = computed(() =>
  metricRecords.value.reduce(
    (totals, record) => {
      totals.recordCount += 1;
      totals.refundCount += record.total_sales < 0 ? 1 : 0;
      totals.unitsRecorded += record.quantity_sold;
      return totals;
    },
    { recordCount: 0, refundCount: 0, unitsRecorded: 0 },
  ),
);
const formatNumber = (value: number) => numberFormatter.format(value);
</script>

<template>
  <section class="space-y-7">
    <header class="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div>
        <h1 class="mt-1 text-2xl font-semibold tracking-tight text-brand-900 sm:text-3xl">
          Sales overview
        </h1>
        <p class="mt-2 text-sm text-stone-500">Sales data from the API.</p>
        <p v-if="dateRange.start && dateRange.end" class="mt-1 text-sm text-stone-500">
          Metrics use sales from up to 10 dates in the selected range.
        </p>
      </div>
      <div class="flex flex-wrap items-start gap-2">
        <details class="relative">
          <summary
            class="cursor-pointer rounded-md border border-stone-200 bg-white px-4 py-2 text-sm font-medium text-stone-700"
          >
            Date range: {{ rangeLabel }}
          </summary>
          <div
            class="absolute right-0 z-10 mt-2 rounded-xl border border-stone-200 bg-white shadow-lg"
          >
            <RangeCalendar
              v-if="!isLoading"
              v-model="dateRange"
              :default-placeholder="calendarPlaceholder"
              calendar-label="Select sales date range"
            />
            <p v-else class="p-4 text-sm text-stone-500">Loading calendar...</p>
          </div>
        </details>
        <Button
          v-if="dateRange.start || dateRange.end"
          type="button"
          variant="outline"
          @click="dateRange = { start: undefined, end: undefined }"
        >
          Clear dates
        </Button>
      </div>
    </header>

    <div
      v-if="loadError"
      class="flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
      role="alert"
    >
      <span>Could not load sales data: {{ loadError }}</span>
      <Button type="button" variant="outline" size="sm" @click="loadSales">Retry</Button>
    </div>

    <div
      class="space-y-7 transition-opacity"
      :class="{ 'pointer-events-none opacity-50': isLoading }"
      :aria-busy="isLoading"
    >
      <div v-if="rangeLoading" role="status" class="text-sm text-stone-500">
        Loading sales for the selected dates...
      </div>
      <div
        v-else-if="rangeError"
        class="flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        role="alert"
      >
        <span>Could not load sales for the selected dates: {{ rangeError }}</span>
        <Button type="button" variant="outline" size="sm" @click="loadRangeSales">Retry</Button>
      </div>
      <div v-else class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <AdminMetricCard
          label="First sale total"
          :value="firstSaleTotal === undefined ? '—' : formatNumber(firstSaleTotal)"
          tone="green"
        >
          <template #icon><TrendingUp class="size-5" /></template>
        </AdminMetricCard>
        <AdminMetricCard
          label="Sales records"
          :value="formatNumber(metrics.recordCount)"
          tone="blue"
        >
          <template #icon><ClipboardList class="size-5" /></template>
        </AdminMetricCard>
        <AdminMetricCard
          label="Refund records"
          :value="formatNumber(metrics.refundCount)"
          tone="violet"
        >
          <template #icon><TriangleAlert class="size-5" /></template>
        </AdminMetricCard>
        <AdminMetricCard
          label="Units recorded"
          :value="formatNumber(metrics.unitsRecorded)"
          tone="amber"
        >
          <template #icon><Package class="size-5" /></template>
        </AdminMetricCard>
      </div>

      <div class="grid gap-6 xl:grid-cols-2">
        <section class="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-sm sm:p-6">
          <div>
            <h2 class="text-base font-semibold text-stone-900">Sales by month</h2>
            <p class="mt-1 text-sm text-stone-500">Net sales for each month in the API data</p>
          </div>
          <AdminSalesBarChart :records="records" />
        </section>

        <section class="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-sm sm:p-6">
          <div>
            <h2 class="text-base font-semibold text-stone-900">Records by payment method</h2>
            <p class="mt-1 text-sm text-stone-500">Share of sales records by payment method</p>
          </div>
          <AdminOrderDoughnut :records="records" />
        </section>
      </div>
    </div>
  </section>
</template>
