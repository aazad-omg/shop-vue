<script setup lang="ts">
import { ArcElement, Chart as ChartJS, Legend, Tooltip, type ChartOptions } from 'chart.js';
import { computed } from 'vue';
import { Doughnut } from 'vue-chartjs';
import type { SaleRecord } from '@/types';

const props = withDefaults(defineProps<{ records?: SaleRecord[] }>(), { records: () => [] });

ChartJS.register(ArcElement, Tooltip, Legend);

const palette = [
  { color: '#2a3a5e', dotClass: 'bg-brand' },
  { color: '#7180a6', dotClass: 'bg-brand-500' },
  { color: '#cbd1df', dotClass: 'bg-brand-200' },
  { color: '#e7e5e4', dotClass: 'bg-stone-200' },
];

const paymentMethods = computed(() => {
  const counts = new Map<string, number>();
  for (const record of props.records) {
    counts.set(record.payment_method, (counts.get(record.payment_method) ?? 0) + 1);
  }
  return Array.from(counts, ([key, count], index) => ({
    key,
    label: key.replace(/\b\w/g, (char) => char.toUpperCase()),
    count,
    ...palette[index % palette.length]!,
  })).sort((a, b) => b.count - a.count);
});

const total = computed(() => paymentMethods.value.reduce((sum, method) => sum + method.count, 0));
const percentOf = (count: number) => (total.value ? Math.round((count / total.value) * 100) : 0);

const chartData = computed(() => ({
  labels: paymentMethods.value.map((method) => method.label),
  datasets: [
    {
      data: paymentMethods.value.map((method) => method.count),
      backgroundColor: paymentMethods.value.map((method) => method.color),
      borderWidth: 0,
    },
  ],
}));

const chartOptions: ChartOptions<'doughnut'> = {
  cutout: '70%',
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
  },
};
</script>

<template>
  <div class="mt-7 flex justify-center items-center gap-6">
    <div
      class="relative size-64 shrink-0"
      role="img"
      aria-label="Sales records by payment method doughnut chart"
    >
      <Doughnut :data="chartData" :options="chartOptions" />
      <div class="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
        <span class="text-xl font-semibold text-stone-900">{{ total.toLocaleString() }}</span>
        <span class="text-[10px] text-stone-400">records</span>
      </div>
    </div>
  </div>
  <div class="min-w-0 flex-1 space-y-3">
    <div
      v-for="method in paymentMethods"
      :key="method.key"
      class="flex items-center justify-between gap-2 text-xs"
    >
      <span class="flex items-center gap-2 text-stone-600 text-base">
        <span class="size-2 rounded-full" :class="method.dotClass"></span>
        {{ method.label }}
      </span>
      <span class="font-semibold text-stone-800">{{ percentOf(method.count) }}%</span>
    </div>
  </div>
</template>
