import type { ParsedTransaction } from '@/types';

// Patterns for Nigerian banks and common African bank alerts
const AMOUNT_PATTERNS = [
  /(?:NGN|N|₦)\s*([\d,]+(?:\.\d{2})?)/i,
  /(?:GHS|GH₵|₵)\s*([\d,]+(?:\.\d{2})?)/i,
  /(?:KES|KSh)\s*([\d,]+(?:\.\d{2})?)/i,
  /(?:USD|\$)\s*([\d,]+(?:\.\d{2})?)/i,
  /([\d,]+(?:\.\d{2})?)\s*(?:NGN|naira)/i,
];

const CREDIT_KEYWORDS = [
  'credit', 'credited', 'received', 'transferred to', 'payment received',
  'inflow', 'deposit', 'cr ', 'credit alert', 'you have received',
  'was credited', 'incoming transfer',
];

const DEBIT_KEYWORDS = [
  'debit', 'debited', 'payment of', 'withdrawal', 'transferred from',
  'dr ', 'debit alert', 'you have paid', 'was debited', 'outflow',
  'purchase', 'pos debit', 'atm withdrawal', 'airtime',
];

const BANK_NAMES: Record<string, string> = {
  'access': 'Access Bank',
  'gtb': 'GTBank',
  'guaranty': 'GTBank',
  'first bank': 'First Bank',
  'firstbank': 'First Bank',
  'zenith': 'Zenith Bank',
  'uba': 'UBA',
  'fidelity': 'Fidelity Bank',
  'sterling': 'Sterling Bank',
  'opay': 'OPay',
  'kuda': 'Kuda Bank',
  'palmpay': 'PalmPay',
  'moniepoint': 'Moniepoint',
  'equitybank': 'Equity Bank',
  'kcb': 'KCB Bank',
  'absa': 'ABSA',
  'ecobank': 'Ecobank',
  'standard chartered': 'Standard Chartered',
};

const BALANCE_PATTERNS = [
  /(?:bal(?:ance)?|available)\s*[:\s]\s*(?:NGN|₦|N)?\s*([\d,]+(?:\.\d{2})?)/i,
];

const REF_PATTERNS = [
  /(?:ref(?:erence)?|trnx?|txn)\s*[:#\s]\s*([A-Z0-9]{6,})/i,
  /\b([A-Z]{2,4}\d{8,})\b/,
];

function extractAmount(text: string): { amount: number; currency: string } | null {
  for (const pattern of AMOUNT_PATTERNS) {
    const match = text.match(pattern);
    if (match) {
      const raw = match[1].replace(/,/g, '');
      const amount = parseFloat(raw);
      if (!isNaN(amount) && amount > 0) {
        let currency = 'NGN';
        const prefix = text.slice(Math.max(0, text.indexOf(match[0]) - 5), text.indexOf(match[0])).toUpperCase();
        if (prefix.includes('GHS') || prefix.includes('₵')) currency = 'GHS';
        else if (prefix.includes('KES') || prefix.includes('KSH')) currency = 'KES';
        else if (prefix.includes('USD') || prefix.includes('$')) currency = 'USD';
        return { amount, currency };
      }
    }
  }
  return null;
}

function extractType(text: string): 'credit' | 'debit' {
  const lower = text.toLowerCase();
  const creditScore = CREDIT_KEYWORDS.filter((k) => lower.includes(k)).length;
  const debitScore = DEBIT_KEYWORDS.filter((k) => lower.includes(k)).length;
  return creditScore >= debitScore ? 'credit' : 'debit';
}

function extractBank(text: string): string | undefined {
  const lower = text.toLowerCase();
  for (const [key, name] of Object.entries(BANK_NAMES)) {
    if (lower.includes(key)) return name;
  }
  return undefined;
}

function extractSender(text: string): string | undefined {
  const senderPatterns = [
    /from\s+([A-Z][a-zA-Z\s]{2,30}?)(?:\s+on|\s+via|\s+at|\.|,)/i,
    /(?:by|sender)\s*[:\s]\s*([A-Z][a-zA-Z\s]{2,30}?)(?:\s*[,.]|\s*$)/im,
    /(?:transfer from)\s+([A-Z][a-zA-Z\s]{2,30}?)(?:\s+to|\s*$)/i,
    /SENDER\s*[:\s]\s*(.+?)(?:\n|$)/i,
  ];

  for (const pat of senderPatterns) {
    const m = text.match(pat);
    if (m && m[1]?.trim().length > 1) return m[1].trim();
  }
  return undefined;
}

function extractBalance(text: string): number | undefined {
  for (const pat of BALANCE_PATTERNS) {
    const m = text.match(pat);
    if (m) {
      const val = parseFloat(m[1].replace(/,/g, ''));
      if (!isNaN(val)) return val;
    }
  }
  return undefined;
}

function extractReference(text: string): string | undefined {
  for (const pat of REF_PATTERNS) {
    const m = text.match(pat);
    if (m) return m[1];
  }
  return undefined;
}

function extractDate(text: string): Date | undefined {
  const datePatterns = [
    /(\d{1,2}[/-]\d{1,2}[/-]\d{2,4})/,
    /(\d{2,4}[/-]\d{1,2}[/-]\d{1,2})/,
    /(\d{1,2}\s+(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{2,4})/i,
  ];

  for (const pat of datePatterns) {
    const m = text.match(pat);
    if (m) {
      const d = new Date(m[1]);
      if (!isNaN(d.getTime())) return d;
    }
  }
  return undefined;
}

export function parseTransaction(rawText: string): ParsedTransaction | null {
  if (!rawText || rawText.trim().length < 10) return null;

  const extracted = extractAmount(rawText);
  if (!extracted) return null;

  return {
    amount: extracted.amount,
    currency: extracted.currency,
    type: extractType(rawText),
    sender: extractSender(rawText),
    bank: extractBank(rawText),
    balance: extractBalance(rawText),
    reference: extractReference(rawText),
    date: extractDate(rawText),
    rawText,
  };
}

export function parseMultiple(text: string): ParsedTransaction[] {
  // Split by common SMS separators and try each
  const chunks = text.split(/\n{2,}|\r\n\r\n/);
  return chunks
    .map(parseTransaction)
    .filter((t): t is ParsedTransaction => t !== null);
}

// Validate that parsed result looks like a real bank alert
export function isLikelyBankAlert(text: string): boolean {
  const lower = text.toLowerCase();
  const hasCurrency = /(?:ngn|n|₦|ghs|₵|kes|ksh|usd|\$)/i.test(text);
  const hasAmount = /[\d,]{3,}(?:\.\d{2})?/.test(text);
  const hasBankKeyword = ['bank', 'account', 'acct', 'balance', 'transfer', 'debit', 'credit'].some((k) =>
    lower.includes(k)
  );
  return hasCurrency && hasAmount && hasBankKeyword;
}
