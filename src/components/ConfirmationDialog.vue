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

const props = withDefaults(
  defineProps<{
    open: boolean;
    config: ConfirmationDialogConfig;
    loading?: boolean;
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
    <DialogContent>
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
          @click="handleConfirm"
        >
          {{ props.config.confirmLabel ?? 'Confirm' }}
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>
