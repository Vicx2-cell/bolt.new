import crypto from 'crypto';

const PAYSTACK_BASE = 'https://api.paystack.co';

function getHeaders() {
  return {
    Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
    'Content-Type': 'application/json',
  };
}

async function paystackRequest<T>(
  method: string,
  path: string,
  body?: unknown
): Promise<{ data: T; status: boolean; message: string }> {
  const res = await fetch(`${PAYSTACK_BASE}${path}`, {
    method,
    headers: getHeaders(),
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error((err as any).message ?? `Paystack error: ${res.status}`);
  }

  return res.json();
}

export type PaystackPaymentLink = {
  id: number;
  name: string;
  description: string;
  amount: number;
  currency: string;
  link_url: string;
  link_code: string;
};

export async function createPaymentLink(params: {
  name: string;
  amount: number;
  currency?: string;
  description?: string;
}): Promise<PaystackPaymentLink> {
  const { data } = await paystackRequest<PaystackPaymentLink>('POST', '/paymentrequest', {
    description: params.description ?? `Payment request for ${params.name}`,
    line_items: [
      {
        name: params.name,
        amount: params.amount * 100, // Paystack uses kobo
        quantity: 1,
      },
    ],
    currency: params.currency ?? 'NGN',
    due_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  });

  return data;
}

export async function verifyTransaction(reference: string): Promise<{
  status: string;
  amount: number;
  currency: string;
  customer: { email: string; name: string };
  paidAt: string;
}> {
  const { data } = await paystackRequest<any>('GET', `/transaction/verify/${reference}`);
  return {
    status: data.status,
    amount: data.amount / 100,
    currency: data.currency,
    customer: {
      email: data.customer?.email,
      name: data.customer?.first_name + ' ' + data.customer?.last_name,
    },
    paidAt: data.paid_at,
  };
}

export async function initializeTransaction(params: {
  email: string;
  amount: number;
  currency?: string;
  reference?: string;
  callbackUrl?: string;
  metadata?: Record<string, unknown>;
}): Promise<{ authorization_url: string; access_code: string; reference: string }> {
  const { data } = await paystackRequest<any>('POST', '/transaction/initialize', {
    email: params.email,
    amount: Math.round(params.amount * 100),
    currency: params.currency ?? 'NGN',
    reference: params.reference ?? `DILL-${Date.now()}`,
    callback_url: params.callbackUrl,
    metadata: params.metadata,
  });

  return data;
}

export function verifyWebhookSignature(body: string, signature: string): boolean {
  const secret = process.env.PAYSTACK_WEBHOOK_SECRET ?? process.env.PAYSTACK_SECRET_KEY ?? '';
  const hash = crypto.createHmac('sha512', secret).update(body).digest('hex');
  return hash === signature;
}

export function generatePaystackReference(prefix = 'DILL'): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
}
