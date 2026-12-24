import { LAST_COUNTRY_KEY } from '@/lib/constants/lastCountryKey';
import { COUNTRIES, type Country } from '@/lib/utils/countries';

export const getLastCountry = (): Country | null => {
  try {
    const code = localStorage.getItem(LAST_COUNTRY_KEY);
    return COUNTRIES.find((c) => c.countryCode === code) ?? null;
  } catch {
    return null;
  }
};

export const saveLastCountry = (country: Country) => {
  try {
    localStorage.setItem(LAST_COUNTRY_KEY, country.countryCode);
  } catch {}
};
