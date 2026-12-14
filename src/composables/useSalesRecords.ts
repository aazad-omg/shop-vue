import { fetchSalesRecords, fetchSalesRecordsInRange } from '@/services/salesAnalytics';
import type { SaleRecord, SalesFact } from '@/types';
import type { DateRange } from 'reka-ui';
import { computed, onMounted, onUnmounted, ref, shallowRef, watch } from 'vue';

export function useSalesRecords() {
  const records = shallowRef<SaleRecord[]>([]);
  const isLoading = ref(true);
  const loadError = ref('');
  let controller: AbortController | null = null;

  const dateRange = shallowRef<DateRange>({ start: undefined, end: undefined });
  const rangeRecords = shallowRef<SalesFact[]>([]);
  const rangeLoading = ref(false);
  const rangeError = ref('');
  let rangeController: AbortController | null = null;

  const loadSales = async () => {
    controller?.abort();
    const current = (controller = new AbortController());
    isLoading.value = true;
    loadError.value = '';
    try {
      records.value = await fetchSalesRecords(current.signal);
    } catch (error) {
      if (current.signal.aborted) return;
      loadError.value = error instanceof Error ? error.message : 'Failed to load sales data';
    } finally {
      if (!current.signal.aborted) isLoading.value = false;
    }
  };

  const loadRangeSales = async () => {
    rangeController?.abort();
    rangeController = null;
    rangeError.value = '';
    const { start, end } = dateRange.value;
    if (!start || !end) {
      rangeLoading.value = false;
      return;
    }
    const current = (rangeController = new AbortController());
    rangeLoading.value = true;
    try {
      const sales = await fetchSalesRecordsInRange(
        start.toString(),
        end.toString(),
        current.signal,
      );
      if (rangeController === current && !current.signal.aborted) rangeRecords.value = sales;
    } catch (error) {
      if (current.signal.aborted) return;
      rangeError.value = error instanceof Error ? error.message : 'Failed to load sales data';
    } finally {
      if (rangeController === current) rangeLoading.value = false;
    }
  };
  const metricRecords = computed(() =>
    dateRange.value.start && dateRange.value.end ? rangeRecords.value : records.value,
  );

  watch(dateRange, loadRangeSales, { flush: 'sync' });
  onMounted(loadSales);
  onUnmounted(() => {
    controller?.abort();
    rangeController?.abort();
  });

  return {
    records,
    isLoading,
    loadError,
    loadSales,
    dateRange,
    metricRecords,
    rangeLoading,
    rangeError,
    loadRangeSales,
  };
}
