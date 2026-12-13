import type { Product } from '@/types';

const PRODUCT_CSV_HEADERS = [
  'ID',
  'Name',
  'Slug',
  'Brand',
  'Categories',
  'Price',
  'Stock',
  'Active',
];

// Strings starting with these characters can run as formulas in Excel/Sheets.
const FORMULA_PREFIX = /^[=+\-@\t\r]/;

function escapeCsvValue(value: unknown): string {
  if (value === null || value === undefined) return '';

  let text = String(value);
  if (typeof value === 'string' && FORMULA_PREFIX.test(text)) {
    text = `'${text}`;
  }

  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export function buildProductsCsv(products: Product[]): string {
  const rows = products.map((product) => [
    product.id,
    product.name,
    product.slug,
    product.brand,
    product.categories.map((category) => category.name).join('; '),
    product.price,
    product.stock,
    product.is_active,
  ]);

  return [PRODUCT_CSV_HEADERS, ...rows]
    .map((row) => row.map(escapeCsvValue).join(','))
    .join('\r\n');
}

export function downloadCsv(csv: string, filename: string): void {
  // The BOM makes Excel read the file as UTF-8 (names with accents, etc.).
  const blob = new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
