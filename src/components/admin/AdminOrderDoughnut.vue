<script setup lang="ts">
import { ArcElement, Chart as ChartJS, Legend, Tooltip, type ChartOptions } from 'chart.js'
import { computed } from 'vue'
import { Doughnut } from 'vue-chartjs'
import type { OrderStatusCount, OrderStatusKey } from '@/types'

const props = withDefaults(defineProps<{ statuses?: OrderStatusCount[] }>(), {
  statuses: () => [],
})

ChartJS.register(ArcElement, Tooltip, Legend)

const statusPresentation: Record<
  OrderStatusKey,
  { label: string; color: string; dotClass: string }
> = {
  completed: { label: 'Completed', color: '#2a3a5e', dotClass: 'bg-brand' },
  processing: { label: 'Processing', color: '#7180a6', dotClass: 'bg-brand-500' },
  cancelled: { label: 'Cancelled', color: '#cbd1df', dotClass: 'bg-brand-200' },
}

const statuses = computed(() =>
  props.statuses.map((status) => ({ ...status, ...statusPresentation[status.status] })),
)

const total = computed(() => statuses.value.reduce((sum, status) => sum + status.count, 0))
const percentOf = (count: number) => (total.value ? Math.round((count / total.value) * 100) : 0)

const chartData = computed(() => ({
  labels: statuses.value.map((status) => status.label),
  datasets: [
    {
      data: statuses.value.map((status) => status.count),
      backgroundColor: statuses.value.map((status) => status.color),
      borderWidth: 0,
    },
  ],
}))

const chartOptions: ChartOptions<'doughnut'> = {
  cutout: '70%',
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
  },
}
</script>

<template>
  <div class="mt-7 flex justify-center items-center gap-6">
    <div class="relative size-64 shrink-0" role="img" aria-label="Order status doughnut chart">
      <Doughnut :data="chartData" :options="chartOptions" />
      <div class="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
        <span class="text-xl font-semibold text-stone-900">{{ total.toLocaleString() }}</span>
        <span class="text-[10px] text-stone-400">orders</span>
      </div>
    </div>
  </div>
  <div class="min-w-0 flex-1 space-y-3">
    <div
      v-for="status in statuses"
      :key="status.status"
      class="flex items-center justify-between gap-2 text-xs"
    >
      <span class="flex items-center gap-2 text-stone-600 text-base">
        <span class="size-2 rounded-full" :class="status.dotClass"></span>
        {{ status.label }}
      </span>
      <span class="font-semibold text-stone-800">{{ percentOf(status.count) }}%</span>
    </div>
  </div>
</template>
