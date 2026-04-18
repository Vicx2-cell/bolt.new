import type { User, Customer, Transaction, Payment, UserPreferences, ImportSource } from '@prisma/client';

export type { User, Customer, Transaction, Payment, UserPreferences, ImportSource };

export type SafeUser = Omit<User, 'passwordHash'>;

export type TransactionWithCustomer = Transaction & {
  customer: Customer | null;
};

export type CustomerWithStats = Customer & {
  transactions: Transaction[];
  payments: Payment[];
};

export type PaymentWithCustomer = Payment & {
  customer: Customer | null;
};

export type DashboardStats = {
  todayIncome: number;
  yesterdayIncome: number;
  todayExpense: number;
  totalOwed: number;
  totalDebtors: number;
  weekIncome: number;
  currency: string;
  streakDays: number;
};

export type CurrencyConfig = {
  code: string;
  symbol: string;
  name: string;
  locale: string;
};

export const CURRENCIES: CurrencyConfig[] = [
  { code: 'NGN', symbol: '₦', name: 'Nigerian Naira', locale: 'en-NG' },
  { code: 'USD', symbol: '$', name: 'US Dollar', locale: 'en-US' },
  { code: 'EUR', symbol: '€', name: 'Euro', locale: 'de-DE' },
  { code: 'GHS', symbol: '₵', name: 'Ghanaian Cedi', locale: 'en-GH' },
  { code: 'KES', symbol: 'KSh', name: 'Kenyan Shilling', locale: 'en-KE' },
  { code: 'ZAR', symbol: 'R', name: 'South African Rand', locale: 'en-ZA' },
  { code: 'UGX', symbol: 'USh', name: 'Ugandan Shilling', locale: 'en-UG' },
  { code: 'TZS', symbol: 'TSh', name: 'Tanzanian Shilling', locale: 'en-TZ' },
];

export type Language = 'en' | 'pidgin' | 'yo' | 'ig' | 'ha';

export const LANGUAGES = [
  { code: 'en' as Language, name: 'English', flag: '🇬🇧' },
  { code: 'pidgin' as Language, name: 'Pidgin', flag: '🇳🇬' },
  { code: 'yo' as Language, name: 'Yorùbá', flag: '🌍' },
  { code: 'ig' as Language, name: 'Igbo', flag: '🌍' },
  { code: 'ha' as Language, name: 'Hausa', flag: '🌍' },
];

export type ParsedTransaction = {
  amount: number;
  currency: string;
  sender?: string;
  type: 'credit' | 'debit';
  bank?: string;
  date?: Date;
  balance?: number;
  reference?: string;
  rawText: string;
};

export type OfflineTransaction = {
  id: string;
  userId: string;
  amount: number;
  currency: string;
  type: string;
  note?: string;
  customerId?: string;
  createdAt: string;
  synced: boolean;
};

export type ApiResponse<T = unknown> = {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
};

export type PaginatedResponse<T> = ApiResponse<{
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}>;

export type SubscriptionTier = 'free' | 'pro';

export const PLAN_LIMITS = {
  free: {
    maxCustomers: 5,
    paymentLinks: false,
    exportData: false,
    multiCurrency: false,
    advancedTracking: false,
  },
  pro: {
    maxCustomers: Infinity,
    paymentLinks: true,
    exportData: true,
    multiCurrency: true,
    advancedTracking: true,
  },
} as const;
