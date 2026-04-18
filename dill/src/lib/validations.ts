import { z } from 'zod';

export const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(100),
  email: z.string().email('Invalid email address'),
  phone: z.string().optional(),
  password: z.string().min(6, 'Password must be at least 6 characters').max(72),
  currency: z.string().default('NGN'),
  language: z.string().default('en'),
  referralCode: z.string().optional(),
});

export const transactionSchema = z.object({
  amount: z.number().positive('Amount must be positive').max(999_999_999),
  currency: z.string().default('NGN'),
  type: z.enum(['INCOME', 'EXPENSE', 'DEBT_CREATED', 'DEBT_PAID']).default('INCOME'),
  note: z.string().max(500).optional(),
  customerId: z.string().optional(),
  category: z.string().optional(),
  isOffline: z.boolean().default(false),
  createdAt: z.string().datetime().optional(),
});

export const customerSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100),
  phone: z.string().optional(),
  email: z.string().email().optional().or(z.literal('')),
  note: z.string().max(500).optional(),
});

export const paymentLinkSchema = z.object({
  customerId: z.string(),
  amount: z.number().positive(),
  currency: z.string().default('NGN'),
  description: z.string().optional(),
});

export const importSchema = z.object({
  sourceType: z.enum(['SMS', 'EMAIL', 'PASTE']),
  rawContent: z.string().min(1).max(5000),
});

export const preferencesSchema = z.object({
  language: z.enum(['en', 'pidgin', 'yo', 'ig', 'ha']).optional(),
  currency: z.string().optional(),
  multiCurrency: z.boolean().optional(),
  dailyReminder: z.boolean().optional(),
  reminderTime: z.string().regex(/^\d{2}:\d{2}$/).optional(),
  theme: z.enum(['light', 'dark']).optional(),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type TransactionInput = z.infer<typeof transactionSchema>;
export type CustomerInput = z.infer<typeof customerSchema>;
export type PaymentLinkInput = z.infer<typeof paymentLinkSchema>;
export type ImportInput = z.infer<typeof importSchema>;
export type PreferencesInput = z.infer<typeof preferencesSchema>;
