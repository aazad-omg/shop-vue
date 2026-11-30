<script setup lang="ts">
import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  LinearScale,
  Tooltip,
  type ChartOptions,
} from 'chart.js'
import { computed } from 'vue'
import { Bar } from 'vue-chartjs'
import type { SalesPoint } from '@/types'

const props = withDefaults(defineProps<{ sales?: SalesPoint[] }>(), { sales: () => [] })

ChartJS.register(BarElement, CategoryScale, LinearScale, Tooltip)

const monthFormatter = new Intl.DateTimeFormat('en-US', { month: 'long', timeZone: 'UTC' })
const formatMonth = (period: string) => {
  const [year, month] = period.split('-').map(Number)
  return monthFormatter.format(new Date(Date.UTC(year, month - 1, 1)))
}

const chartData = computed(() => {
  const peak = Math.max(0, ...props.sales.map((sale) => sale.amount))
  return {
    labels: props.sales.map((sale) => formatMonth(sale.period)),
    datasets: [
      {
        label: 'Sales',
        data: props.sales.map((sale) => sale.amount),
        backgroundColor: props.sales.map((sale) => (sale.amount === peak ? '#2a3a5e' : '#7180a6')),
        borderRadius: 6,
        borderSkipped: false,
      },
    ],
  }
})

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
}
</script>

<template>
  <div class="relative mt-6 h-80 w-full sm:h-96" role="img" aria-label="Monthly sales bar chart">
    <Bar :data="chartData" :options="chartOptions" />
  </div>
</template>
