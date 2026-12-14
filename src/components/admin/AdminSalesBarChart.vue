<script setup lang="ts">
import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  LinearScale,
  Tooltip,
  type ChartOptions,
} from 'chart.js';
import { computed } from 'vue';
import { Bar } from 'vue-chartjs';
import type { SaleRecord, SalesPoint } from '@/types';

const props = withDefaults(defineProps<{ records?: SaleRecord[] }>(), { records: () => [] });

ChartJS.register(BarElement, CategoryScale, LinearScale, Tooltip);

const monthFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});
const formatMonth = (period: string) => monthFormatter.format(new Date(`${period}-01T00:00:00Z`));

const chartData = computed(() => {
  const monthlySales = new Map<string, number>();
  for (const record of props.records) {
    const month = record.date.date.slice(0, 7);
    monthlySales.set(month, (monthlySales.get(month) ?? 0) + record.total_sales);
  }
  const sales: SalesPoint[] = Array.from(monthlySales, ([period, amount]) => ({
    period,
    amount,
  })).sort((a, b) => a.period.localeCompare(b.period));
  const peak = Math.max(0, ...sales.map((sale) => sale.amount));
  return {
    labels: sales.map((sale) => formatMonth(sale.period)),
    datasets: [
      {
        label: 'Net sales',
        data: sales.map((sale) => sale.amount),
        backgroundColor: sales.map((sale) => (sale.amount === peak ? '#2a3a5e' : '#7180a6')),
        borderRadius: 6,
        borderSkipped: false,
      },
    ],
  };
});

const chartOptions: ChartOptions<'bar'> = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
  },
  scales: {
    x: {
      grid: { display: false },
      border: { display: false },
      ticks: { color: '#a8a29e', font: { size: 11 } },
    },
    y: {
      beginAtZero: true,
      grid: { color: '#e7e5e4' },
      border: { display: false },
      ticks: { color: '#a8a29e', font: { size: 11 } },
    },
  },
};
</script>

<template>
  <div class="relative mt-6 h-80 w-full sm:h-96" role="img" aria-label="Monthly sales bar chart">
    <Bar :data="chartData" :options="chartOptions" />
  </div>
</template>
