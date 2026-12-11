export type PaymentMethod = 'credit card' | 'debit card' | 'paypal' | 'gift card';

export type DateDim = {
  id: number;
  date: string;
  day_of_week: string;
  month: number;
  year: number;
};

export type SalesFact = {
  id: number;
  date_id: number;
  product_id: number;
  store_id: number;
  customer_id: number | null;
  quantity_sold: number;
  total_sales: number;
  discount_amount: number | null;
  payment_method: PaymentMethod;
  customer_feedback: number | null;
};

export type SaleRecord = SalesFact & { date: DateDim };

export type SalesPoint = {
  period: string;
  amount: number;
};
