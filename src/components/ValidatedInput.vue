<script setup lang="ts">
import FormErrorMessage from '@/components/FormErrorMessage.vue';
import { Label } from '@/components/ui/label';
import { InputGroup, InputGroupInput } from '@/components/ui/input-group';
import { getFieldErrorMessage } from '@/helpers';
import { computed } from 'vue';

interface ValidationField {
  $invalid: boolean;
  $error: boolean;
  $errors: { $message: unknown }[];
}

const props = withDefaults(
  defineProps<{
    id: string;
    label: string;
    type?: string;
    placeholder?: string;
    autocomplete?: string;
    required?: boolean;
    disabled?: boolean;
    trim?: boolean;
    inputClass?: string;
    validation: ValidationField;
  }>(),
  {
    type: 'text',
    placeholder: '',
    autocomplete: undefined,
    required: false,
    disabled: false,
    trim: false,
    inputClass: undefined,
  },
);

const model = defineModel<string | number>({ required: true });

const isValid = computed(() => {
  const value = model.value;
  const hasValue = typeof value === 'number' || value.trim().length > 0;
  return !props.validation.$invalid && hasValue;
});

const updateModel = (value: string | number) => {
  if (props.type === 'number' && value === '') {
    model.value = 0;
    return;
  }
  model.value = props.trim && typeof value === 'string' ? value.trim() : value;
};
</script>

<template>
  <div>
    <Label :for="id" class="py-2 text-lg text-brand-900">
      {{ label }}
      <span v-if="required" class="text-destructive" aria-hidden="true">*</span>
    </Label>

    <InputGroup
      :class="[
        {
          'has-[[data-slot=input-group-control]:focus-visible]:border-success has-[[data-slot=input-group-control]:focus-visible]:ring-success/20':
            isValid,
        },
        { 'cursor-not-allowed': disabled },
      ]"
    >
      <!-- for the currency prefix-->
      <slot name="prefix" />
      <InputGroupInput
        :id="id"
        :name="id"
        :model-value="model"
        :type="type"
        :placeholder="placeholder"
        :autocomplete="autocomplete"
        :disabled="disabled"
        :class="[inputClass, { 'disabled:text-brand-900': disabled }]"
        data-slot="input-group-control"
        :aria-invalid="validation.$error"
        @update:model-value="updateModel"
      />
      <!-- for the password show/hide button -->
      <slot name="suffix" />
    </InputGroup>

    <!-- for the password strength indicator -->
    <slot name="below" />
    <FormErrorMessage>
      {{ getFieldErrorMessage(validation) }}
    </FormErrorMessage>
  </div>
</template>
