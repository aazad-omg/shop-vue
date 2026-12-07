import type { ButtonVariants } from '@/components/ui/button';

export type ConfirmationDialogConfig = {
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  confirmVariant?: ButtonVariants['variant'];
};
