export type PaymentMode = "cash" | "transfer" | "paystack" | "pos" | "other";
export type DebtorStatus = "pending" | "partial" | "paid" | "overdue";
export type ReminderChannel = "whatsapp" | "sms" | "manual";
export type Language = "en" | "pidgin" | "yoruba" | "igbo" | "hausa";

export interface IncomeEntry {
  id: string;
  userId?: string;
  amount: number;
  description: string;
  category: string;
  paymentMode: PaymentMode;
  date: string;
  createdAt: string;
  synced: boolean;
}

export interface DebtorEntry {
  id: string;
  userId?: string;
  name: string;
  phone?: string;
  amount: number;
  amountPaid: number;
  description?: string;
  dueDate?: string;
  status: DebtorStatus;
  createdAt: string;
  synced: boolean;
}

export interface ReminderEntry {
  id: string;
  debtorId: string;
  channel: ReminderChannel;
  message: string;
  sentAt: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone?: string;
  language: Language;
  currency: string;
  businessName?: string;
}

export interface DailySummary {
  date: string;
  totalIncome: number;
  incomeCount: number;
  topCategory: string;
}

export interface PaystackWebhookPayload {
  event: string;
  data: {
    id: number;
    reference: string;
    amount: number;
    status: string;
    metadata?: Record<string, unknown>;
    customer?: { email: string };
  };
}
