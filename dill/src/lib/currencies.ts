import { CURRENCIES, type CurrencyConfig } from '@/types';

export { CURRENCIES };

export function getCurrencyConfig(code: string): CurrencyConfig {
  return CURRENCIES.find((c) => c.code === code) ?? CURRENCIES[0];
}

export function formatMoney(amount: number, currencyCode: string = 'NGN'): string {
  const config = getCurrencyConfig(currencyCode);
  try {
    return new Intl.NumberFormat(config.locale, {
      style: 'currency',
      currency: currencyCode,
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${config.symbol}${amount.toLocaleString()}`;
  }
}

export function formatMoneyCompact(amount: number, currencyCode: string = 'NGN'): string {
  const config = getCurrencyConfig(currencyCode);
  if (amount >= 1_000_000) {
    return `${config.symbol}${(amount / 1_000_000).toFixed(1)}M`;
  }
  if (amount >= 1_000) {
    return `${config.symbol}${(amount / 1_000).toFixed(1)}K`;
  }
  return `${config.symbol}${amount.toLocaleString()}`;
}

export function getCurrencySymbol(code: string): string {
  return getCurrencyConfig(code).symbol;
}

export function parseAmount(raw: string): number | null {
  const cleaned = raw.replace(/[^0-9.,]/g, '').replace(',', '.');
  const parsed = parseFloat(cleaned);
  return isNaN(parsed) ? null : parsed;
}
