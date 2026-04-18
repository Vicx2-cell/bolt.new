import { t } from '@/i18n';
import type { Translations } from '@/i18n';
import { formatMoney } from './currencies';
import { formatDate } from './utils';

export function buildWhatsAppUrl(phone: string, message: string): string {
  const clean = phone.replace(/[^0-9+]/g, '');
  const encoded = encodeURIComponent(message);
  return `https://wa.me/${clean}?text=${encoded}`;
}

export function buildDebtReminderMessage(
  translations: Translations,
  customerName: string,
  amount: number,
  currency: string,
  paymentLink?: string
): string {
  const formattedAmount = formatMoney(amount, currency);
  return t(translations.whatsapp.reminder_template, {
    name: customerName,
    amount: formattedAmount,
    link: paymentLink ?? 'N/A',
  });
}

export function buildDailySummaryMessage(
  translations: Translations,
  todayIncome: number,
  totalOwed: number,
  currency: string,
  appLink: string
): string {
  return t(translations.whatsapp.summary_template, {
    income: formatMoney(todayIncome, currency),
    owed: formatMoney(totalOwed, currency),
    appLink,
  });
}

export function buildReceiptMessage(
  translations: Translations,
  customerName: string,
  amount: number,
  currency: string
): string {
  return t(translations.whatsapp.receipt_template, {
    name: customerName,
    amount: formatMoney(amount, currency),
    date: formatDate(new Date()),
  });
}

export function buildInviteMessage(
  translations: Translations,
  referralLink: string
): string {
  return t(translations.whatsapp.invite_template, {
    link: referralLink,
  });
}

export function buildWhatsAppDebtReminder(
  phone: string,
  customerName: string,
  amount: number,
  currency: string,
  translations: Translations,
  paymentLink?: string
): string {
  const message = buildDebtReminderMessage(translations, customerName, amount, currency, paymentLink);
  return buildWhatsAppUrl(phone, message);
}

export function buildWhatsAppSummaryShare(
  translations: Translations,
  todayIncome: number,
  totalOwed: number,
  currency: string,
  appUrl: string
): string {
  const message = buildDailySummaryMessage(translations, todayIncome, totalOwed, currency, appUrl);
  return buildWhatsAppUrl('', message).replace('https://wa.me/?text=', 'https://wa.me/?text=');
}

// Opens WhatsApp share (no phone — shares to any contact)
export function shareToWhatsApp(message: string): void {
  const url = `https://wa.me/?text=${encodeURIComponent(message)}`;
  if (typeof window !== 'undefined') {
    window.open(url, '_blank');
  }
}
