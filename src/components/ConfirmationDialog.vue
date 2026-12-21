<script setup lang="ts">
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui';
import type { ConfirmationDialogConfig } from '@/types';
import type { HTMLAttributes } from 'vue';

const props = withDefaults(
  defineProps<{
    open: boolean;
    config: ConfirmationDialogConfig;
    loading?: boolean;
    overlayClass?: HTMLAttributes['class'];
  }>(),
  {
    loading: false,
  },
);

const emit = defineEmits<{
  'update:open': [open: boolean];
  confirm: [];
}>();

const handleOpenChange = (open: boolean) => {
  if (!props.loading) emit('update:open', open);
};

const handleCancel = () => {
  if (!props.loading) emit('update:open', false);
};

const handleConfirm = () => {
  if (!props.loading) emit('confirm');
};
</script>

<template>
  <Dialog :open="props.open" @update:open="handleOpenChange">
    <DialogContent :overlay-class="props.overlayClass">
      <DialogHeader>
        <DialogTitle>{{ props.config.title }}</DialogTitle>
        <DialogDescription>{{ props.config.description }}</DialogDescription>
      </DialogHeader>
      <DialogFooter>
        <Button type="button" variant="outline" :disabled="props.loading" @click="handleCancel">
          {{ props.config.cancelLabel ?? 'Cancel' }}
        </Button>
        <Button
          type="button"
          :variant="props.config.confirmVariant ?? 'destructive'"
          :disabled="props.loading"
          class="text-white bg-red-700 hover:bg-red-800 active:bg-red-900 transition-colors duration-150 disabled:cursor-not-allowed"
          @click="handleConfirm"
        >
          {{ props.config.confirmLabel ?? 'Confirm' }}
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>
