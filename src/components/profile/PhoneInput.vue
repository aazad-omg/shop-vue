<script setup lang="ts">
import {
  getCountries,
  getCountryCallingCode,
  parsePhoneNumberFromString,
  type CountryCode,
} from 'libphonenumber-js';
import { watch } from 'vue';
import { InputGroup, InputGroupInput } from '../ui/input-group';

defineProps<{
  id: string;
  invalid?: boolean;
  describedBy?: string;
}>();

const value = defineModel<string>({ required: true });
const country = defineModel<CountryCode>('country', { required: true });

const countryNames = new Intl.DisplayNames(['en'], { type: 'region' });
const countries = getCountries()
  .map((code) => ({
    code,
    name: countryNames.of(code) ?? code,
    callingCode: getCountryCallingCode(code),
  }))
  .sort((a, b) => a.name.localeCompare(b.name));

watch(
  value,
  (phone) => {
    if (!phone.trim().startsWith('+')) return;
    const parsed = parsePhoneNumberFromString(phone.trim(), { extract: false });
    if (parsed?.isValid() && parsed.country) country.value = parsed.country;
  },
  { immediate: true },
);
</script>

<template>
  <div class="flex gap-2">
    <select
      v-model="country"
      aria-label="Phone number country"
      class="h-9 w-36 shrink-0 rounded-md border border-input bg-white px-2 text-sm text-stone-900 focus-visible:border-amber-500 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-amber-500/30"
    >
      <option v-for="item in countries" :key="item.code" :value="item.code">
        {{ item.name }} (+{{ item.callingCode }})
      </option>
    </select>
    <InputGroup
      class="min-w-0 has-[[data-slot=input-group-control]:focus-visible]:border-amber-500 has-[[data-slot=input-group-control]:focus-visible]:ring-amber-500/30"
    >
      <InputGroupInput
        :id="id"
        v-model.trim="value"
        name="phone"
        type="tel"
        autocomplete="tel"
        placeholder="Enter your phone number"
        class="text-stone-900"
        data-slot="input-group-control"
        :aria-invalid="invalid"
        :aria-describedby="describedBy"
      />
    </InputGroup>
  </div>
</template>
