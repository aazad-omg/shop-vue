import { defineStore } from 'pinia';
import { ref } from 'vue';

export const useUiStore = defineStore('ui', () => {
  const isLoading = ref(false);

  const startSpinner = () => {
    isLoading.value = true;
  };

  const stopSpinner = () => {
    isLoading.value = false;
  };

  return { isLoading, startSpinner, stopSpinner };
});
