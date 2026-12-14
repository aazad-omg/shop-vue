import { parsePhoneNumberFromString, type CountryCode } from 'libphonenumber-js';

export const getValidPhoneNumber = (value: string, country: CountryCode) => {
  const phone = parsePhoneNumberFromString(value.trim(), {
    defaultCountry: country,
    extract: false,
  });
  if (!phone || !phone.isValid() || phone.ext || (phone.country && phone.country !== country)) {
    return undefined;
  }
  return phone;
};
