const PAYSTACK_SECRET = process.env.PAYSTACK_SECRET_KEY!;
const BASE_URL = "https://api.paystack.co";

interface InitializePaymentParams {
  email: string;
  amount: number; // in kobo (NGN * 100)
  reference?: string;
  metadata?: Record<string, unknown>;
  callback_url?: string;
}

interface InitializePaymentResponse {
  status: boolean;
  message: string;
  data: {
    authorization_url: string;
    access_code: string;
    reference: string;
  };
}

interface VerifyPaymentResponse {
  status: boolean;
  message: string;
  data: {
    id: number;
    reference: string;
    amount: number;
    status: "success" | "failed" | "abandoned";
    paid_at: string;
    metadata: Record<string, unknown>;
    customer: { email: string };
  };
}

async function paystackFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${PAYSTACK_SECRET}`,
      "Content-Type": "application/json",
      ...options?.headers,
    },
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error((err as { message?: string }).message ?? `Paystack error ${res.status}`);
  }

  return res.json();
}

export const paystack = {
  async initializePayment(params: InitializePaymentParams): Promise<InitializePaymentResponse> {
    return paystackFetch<InitializePaymentResponse>("/transaction/initialize", {
      method: "POST",
      body: JSON.stringify(params),
    });
  },

  async verifyPayment(reference: string): Promise<VerifyPaymentResponse> {
    return paystackFetch<VerifyPaymentResponse>(`/transaction/verify/${reference}`);
  },
};

export function generateReference(prefix = "DILL"): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
}

export function verifyWebhookSignature(payload: string, signature: string): boolean {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const crypto = require("crypto") as typeof import("crypto");
  const hash = crypto
    .createHmac("sha512", PAYSTACK_SECRET)
    .update(payload)
    .digest("hex");
  return hash === signature;
}
