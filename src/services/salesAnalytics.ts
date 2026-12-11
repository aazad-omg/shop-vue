import type { DateDim, SaleRecord, SalesFact } from '@/types';
import axios from 'axios';

const salesApi = axios.create({
  baseURL: 'https://databasesample.com/mock/sales-warehouse',
  timeout: 10000,
});

// The dataset holds 730 sales_fact rows, so one request returns all of them with their date attached.
export async function fetchSalesRecords(signal?: AbortSignal): Promise<SaleRecord[]> {
  const { data } = await salesApi.get<SaleRecord[]>('/sales_fact', {
    params: { _expand: 'date', _limit: 1000 },
    signal,
  });
  return data;
}

export async function fetchSalesRecordsInRange(
  startDate: string,
  endDate: string,
  signal?: AbortSignal,
): Promise<SalesFact[]> {
  const { data } = await salesApi.get<(DateDim & { sales_fact: SalesFact[] })[]>('/date_dim', {
    params: {
      date_gte: startDate,
      date_lte: endDate,
      _embed: 'sales_fact',
      _limit: 10,
    },
    signal,
  });
  if (!Array.isArray(data) || data.some((date) => !Array.isArray(date?.sales_fact))) {
    throw new Error('Invalid sales data in date response');
  }
  return data.flatMap((date) => date.sales_fact);
}
