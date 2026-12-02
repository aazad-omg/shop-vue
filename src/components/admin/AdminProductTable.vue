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
import { Pencil as EditIcon, Ellipsis } from '@lucide/vue';
import { computed, ref, watch } from 'vue';
import { toast } from 'vue-sonner';
import {
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  Spinner,
  Table,
  TableBody,
  TableCell,
  TableEmpty,
  TableHead,
  TableHeader,
  TableRow,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components';

import type { AdminProduct } from '@/types/admin';
import type { Product } from '@/types';
import { deleteProduct, deleteProducts } from '@/services';
import TableHeadSorter from './TableHeadSorter.vue';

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
const isBulkDeleteDialogOpen = ref(false);

function requestDeleteProduct(product: AdminProductRow) {
  productToDelete.value = product;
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
    isBulkDeleteDialogOpen.value = false;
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
</script>

<template>
  <div
    class="flex min-h-14 items-center justify-between gap-4 border-b border-stone-100 bg-stone-50 px-6 py-3"
    role="region"
    aria-label="Bulk actions"
  >
    <template v-if="table.getSelectedRowModel().rows.length">
      <p class="text-sm font-medium text-stone-700">
        {{ table.getSelectedRowModel().rows.length }} selected
      </p>
      <Button
        type="button"
        variant="destructive"
        size="sm"
        class="rounded-xl bg-rose-700 hover:bg-rose-800"
        @click="isBulkDeleteDialogOpen = true"
      >
        Delete selected
      </Button>
    </template>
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
                :src="row.original.images[0]"
                :alt="row.original.name"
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
            {{ row.original.categories[0] }}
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
                    :to="{ name: 'admin-product-edit', params: { id: row.original.id } }"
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
                <DropdownMenuItem class="cursor-pointer px-3 py-2"> View details </DropdownMenuItem>
                <DropdownMenuItem class="cursor-pointer px-3 py-2"> Duplicate </DropdownMenuItem>
                <DropdownMenuSeparator class="bg-stone-100" />
                <DropdownMenuItem class="cursor-pointer px-3 py-2 text-amber-700">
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

  <Dialog v-model:open="isBulkDeleteDialogOpen">
    <DialogContent>
      <DialogHeader>
        <DialogTitle class="text-brand-900">Delete selected products?</DialogTitle>
        <DialogDescription>
          Are you sure you want to delete
          <span class="font-bold">{{ table.getSelectedRowModel().rows.length }} products</span>?
          This action cannot be undone.
        </DialogDescription>
      </DialogHeader>
      <DialogFooter>
        <DialogClose as-child>
          <Button
            type="button"
            variant="outline"
            class="rounded-xl border-stone-200 text-stone-700 hover:bg-stone-50"
            :disabled="isDeleting"
          >
            Cancel
          </Button>
        </DialogClose>
        <Button
          type="button"
          variant="destructive"
          class="rounded-xl bg-rose-700 hover:bg-rose-800"
          :disabled="isDeleting"
          @click="confirmBulkDeleteProducts"
        >
          {{ isDeleting ? 'Deleting...' : 'Delete products' }}
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>

  <Dialog v-model:open="isDeleteDialogOpen">
    <DialogContent>
      <DialogHeader>
        <DialogTitle class="text-brand-900">Delete product?</DialogTitle>
        <DialogDescription>
          Are you sure you want to delete
          <span class="font-bold">"{{ productToDelete?.name }}"</span>? This action cannot be
          undone.
        </DialogDescription>
      </DialogHeader>
      <DialogFooter>
        <DialogClose as-child>
          <Button
            type="button"
            variant="outline"
            class="rounded-xl border-stone-200 text-stone-700 hover:bg-stone-50"
            :disabled="isDeleting"
          >
            Cancel
          </Button>
        </DialogClose>
        <Button
          type="button"
          variant="destructive"
          class="rounded-xl bg-rose-700 hover:bg-rose-800"
          :disabled="isDeleting || !productToDelete"
          @click="confirmDeleteProduct"
        >
          {{ isDeleting ? 'Deleting...' : 'Delete product' }}
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>
