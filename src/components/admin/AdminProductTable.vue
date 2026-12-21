<script setup lang="ts">
import {
  createColumnHelper,
  createSortedRowModel,
  rowSelectionFeature,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_basic,
  sortFn_text,
  tableFeatures,
  useTable,
} from '@tanstack/vue-table';
import { Pencil as EditIcon, Ellipsis, Trash2 } from '@lucide/vue';
import { computed, ref, watch } from 'vue';
import { toast } from 'vue-sonner';
import { Button } from '@/components/ui/button';
import ConfirmationDialog from '@/components/ConfirmationDialog.vue';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Spinner } from '@/components/ui/spinner';
import {
  Table,
  TableBody,
  TableCell,
  TableEmpty,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

import type { AdminProduct } from '@/types/admin';
import type { Product } from '@/types';
import { deleteProduct, deleteProducts } from '@/services';
import { unsplashUrl } from '@/helpers/imageResizer';
import TableHeadSorter from './TableHeadSorter.vue';
import { ROUTES } from '@/constants';

type AdminProductRow = Product & Partial<Pick<AdminProduct, 'sku' | 'stock' | 'status'>>;

const props = defineProps<{
  products: AdminProductRow[];
  loading?: boolean;
}>();

const emit = defineEmits<{
  deleted: [];
}>();

const productToDelete = ref<AdminProductRow | null>(null);
const isDeleteDialogOpen = ref(false);
const isDeleting = ref(false);
const deleteMode = ref<'single' | 'bulk'>('single');

function requestDeleteProduct(product: AdminProductRow) {
  deleteMode.value = 'single';
  productToDelete.value = product;
  isDeleteDialogOpen.value = true;
}

function requestBulkDeleteProducts() {
  deleteMode.value = 'bulk';
  productToDelete.value = null;
  isDeleteDialogOpen.value = true;
}

function selectedProducts(): AdminProductRow[] {
  return table.getSelectedRowModel().rows.map((row) => row.original);
}

async function confirmBulkDeleteProducts() {
  const ids = selectedProducts().map((product) => product.id);
  if (!ids.length || isDeleting.value) return;

  isDeleting.value = true;
  try {
    const deletedIds = await deleteProducts(ids);
    const failedCount = ids.length - deletedIds.length;

    if (deletedIds.length) emit('deleted');
    if (failedCount) {
      toast.error(`${failedCount} of ${ids.length} products could not be deleted`);
    } else {
      toast.success(`${deletedIds.length} products deleted`);
    }
    isDeleteDialogOpen.value = false;
    table.resetRowSelection();
  } catch (error) {
    toast.error(error instanceof Error ? error.message : 'Failed to delete products');
  } finally {
    isDeleting.value = false;
  }
}

async function confirmDeleteProduct() {
  const product = productToDelete.value;
  if (!product || isDeleting.value) return;

  isDeleting.value = true;
  try {
    await deleteProduct(product.id);
    toast.success('Product deleted');
    isDeleteDialogOpen.value = false;
    productToDelete.value = null;
    emit('deleted');
  } catch (error) {
    toast.error(error instanceof Error ? error.message : 'Failed to delete product');
  } finally {
    isDeleting.value = false;
  }
}

function confirmDelete() {
  return deleteMode.value === 'bulk' ? confirmBulkDeleteProducts() : confirmDeleteProduct();
}

const features = tableFeatures({
  rowSelectionFeature,
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  sortFns: { alphanumeric: sortFn_alphanumeric, basic: sortFn_basic, text: sortFn_text },
});

const columnHelper = createColumnHelper<typeof features, AdminProductRow>();
const columns = columnHelper.columns([
  columnHelper.accessor('name', { id: 'name' }),
  columnHelper.accessor('price', { id: 'price', sortFn: 'basic' }),
]);

const table = useTable({
  features,
  data: computed(() => props.products),
  columns,
  getRowId: (row: AdminProductRow) => String(row.id),
  initialState: {
    sorting: [{ id: 'name', desc: false }],
  },
});

const deleteDialogConfig = computed(() => {
  const isBulk = deleteMode.value === 'bulk';
  const target = isBulk
    ? `${table.getSelectedRowModel().rows.length} products`
    : `"${productToDelete.value?.name ?? ''}"`;
  return {
    title: isBulk ? 'Delete selected products?' : 'Delete product?',
    description: `Are you sure you want to delete ${target}? This action cannot be undone.`,
    confirmLabel: isDeleting.value ? 'Deleting...' : isBulk ? 'Delete products' : 'Delete product',
  };
});

// Selected IDs may refer to products that were deleted or refetched, so clear them.
watch(
  () => props.products,
  () => table.resetRowSelection(),
);

const nameColumn = table.getColumn('name');
const priceColumn = table.getColumn('price');

function toggleNameSort() {
  if (!nameColumn) return;
  nameColumn.toggleSorting(nameColumn.getIsSorted() !== 'desc');
}

function togglePriceSort() {
  if (!priceColumn) return;
  priceColumn.toggleSorting(priceColumn.getIsSorted() !== 'desc');
}

const thumbnailUrl = (url?: string) =>
  url ? unsplashUrl(url, { w: 112, h: 112, q: 60, dpr: 2 }) : '';
</script>

<template>
  <div
    class="flex items-center justify-between border-b px-6 py-3"
    role="region"
    aria-label="Bulk actions"
  >
    <slot name="toolbar" />
    <Button
      v-if="table.getSelectedRowModel().rows.length"
      type="button"
      variant="destructive"
      size="sm"
      class="rounded-xl bg-rose-700 hover:bg-rose-800 p-5"
      @click="requestBulkDeleteProducts"
    >
      <Trash2 class="size-5" />

      Delete ({{ table.getSelectedRowModel().rows.length }})
    </Button>
  </div>

  <Table class="min-w-210 border-collapse text-left">
    <TableHeader class="border-y border-stone-100">
      <TableRow
        class="text-xs font-semibold uppercase tracking-[0.12em] text-brand-700 hover:bg-transparent"
      >
        <TableHead class="w-12 px-6 py-4">
          <input
            type="checkbox"
            class="size-4 accent-brand-700"
            aria-label="Select all products"
            :checked="table.getIsAllPageRowsSelected()"
            :indeterminate="table.getIsSomePageRowsSelected()"
            @change="table.toggleAllPageRowsSelected(($event.target as HTMLInputElement).checked)"
          />
        </TableHead>
        <TableHeadSorter
          label="Product"
          sortable
          class="px-6 py-4 font-semibold text-brand-700"
          :sort-direction="nameColumn?.getIsSorted()"
          @sort="toggleNameSort"
        />
        <TableHeadSorter label="Category" />
        <TableHeadSorter
          label="Price"
          sortable
          :sort-direction="priceColumn?.getIsSorted()"
          @sort="togglePriceSort"
        />
        <TableHeadSorter label="Stock" />
        <TableHeadSorter label="Actions">
          <span class="sr-only">Actions</span>
        </TableHeadSorter>
      </TableRow>
    </TableHeader>

    <TableBody class="divide-y divide-stone-100">
      <TableEmpty v-if="loading" :colspan="6">
        <div class="flex items-center gap-2 text-base text-stone-500" role="status">
          <Spinner class="size-9 text-brand-700" aria-hidden="true" />
          <p class="text-brand-700 font-medium">Loading products...</p>
        </div>
      </TableEmpty>
      <template v-else>
        <TableRow
          v-for="row in table.getRowModel().rows"
          :key="row.id"
          class="group hover:bg-stone-50/70"
        >
          <TableCell class="w-12 px-6 py-4">
            <input
              type="checkbox"
              class="size-4 accent-brand-700"
              :aria-label="`Select ${row.original.name}`"
              :checked="row.getIsSelected()"
              @change="row.toggleSelected(($event.target as HTMLInputElement).checked)"
            />
          </TableCell>
          <TableCell class="px-5 py-4">
            <div class="flex items-center gap-4">
              <img
                :src="thumbnailUrl(row.original.images[0])"
                :alt="row.original.name"
                loading="lazy"
                class="size-14 rounded-xl bg-stone-100 object-cover"
              />
              <div class="min-w-0">
                <p class="truncate text-base font-semibold text-stone-800">
                  {{ row.original.name }}
                </p>
                <p class="mt-0.5 truncate text-sm text-stone-400">{{ row.original.subtitle }}</p>
              </div>
            </div>
          </TableCell>
          <TableCell class="px-5 py-4 text-base text-stone-600">
            {{ row.original.categories[0]?.name }}
          </TableCell>
          <TableCell class="px-5 py-4 text-base font-medium text-stone-700">
            NPR {{ row.original.price }}
          </TableCell>
          <TableCell class="px-5 py-4">
            <span
              class="text-base font-medium"
              :class="
                row.original.stock !== undefined && row.original.stock <= 8
                  ? 'text-amber-700'
                  : 'text-stone-700'
              "
            >
              {{ row.original.stock ?? '—' }}
            </span>
            <span v-if="row.original.stock !== undefined" class="ml-1 text-sm text-stone-400">
              units
            </span>
          </TableCell>
          <TableCell class="px-5 py-4 text-right">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger as-child>
                  <RouterLink
                    :to="{ name: ROUTES.ADMIN_PRODUCT_EDIT, params: { id: row.original.id } }"
                    class="inline-flex size-9 items-center justify-center rounded-lg text-stone-400 transition-colors hover:bg-white hover:text-stone-800"
                    :aria-label="`Edit ${row.original.name}`"
                  >
                    <EditIcon :size="22" color="#2a3a5e" :stroke-width="1.75" />
                  </RouterLink>
                </TooltipTrigger>
                <TooltipContent>Edit</TooltipContent>
              </Tooltip>
            </TooltipProvider>

            <DropdownMenu>
              <DropdownMenuTrigger as-child>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  class="size-9 rounded-lg text-stone-400 hover:bg-white hover:text-stone-800"
                  :aria-label="`More actions for ${row.original.name}`"
                >
                  <Ellipsis :size="22" color="#2a3a5e" :stroke-width="1.75" />
                </Button>
              </DropdownMenuTrigger>

              <DropdownMenuContent
                align="end"
                :side-offset="8"
                class="w-44 rounded-xl border-stone-200 bg-white text-stone-700 shadow-lg"
              >
                <DropdownMenuItem
                  disabled
                  class="px-3 py-2 data-[disabled]:pointer-events-auto data-[disabled]:cursor-not-allowed"
                >
                  View details
                </DropdownMenuItem>
                <DropdownMenuItem
                  disabled
                  class="px-3 py-2 data-[disabled]:pointer-events-auto data-[disabled]:cursor-not-allowed"
                >
                  Duplicate
                </DropdownMenuItem>
                <DropdownMenuSeparator class="bg-stone-100" />
                <DropdownMenuItem
                  disabled
                  class="px-3 py-2 text-amber-700 data-[disabled]:pointer-events-auto data-[disabled]:cursor-not-allowed"
                >
                  Archive
                </DropdownMenuItem>
                <DropdownMenuItem
                  variant="destructive"
                  class="cursor-pointer px-3 py-2"
                  @select="requestDeleteProduct(row.original)"
                >
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </TableCell>
        </TableRow>
      </template>
    </TableBody>
  </Table>

  <ConfirmationDialog
    v-model:open="isDeleteDialogOpen"
    :config="deleteDialogConfig"
    :loading="isDeleting"
    @confirm="confirmDelete"
  />
</template>
