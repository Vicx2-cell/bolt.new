# 🌿 DILL — Daily Income & Ledger Layer

> _"Your daily money memory"_

Africa-first, mobile-first money tracking system for small businesses and hustlers.

---

## What is DILL?

DILL is a **daily money memory system** — not accounting software, not a SaaS dashboard. It's the fastest way for African small business owners to:

- ✅ Record daily income in seconds
- ✅ Track customers who owe money
- ✅ Send WhatsApp payment reminders instantly
- ✅ See daily profit clearly
- ✅ Work in 5 African languages
- ✅ Function even on unstable internet (IndexedDB offline support)

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 15 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS |
| Database | PostgreSQL + Prisma ORM |
| Auth | NextAuth v5 |
| Payments | Paystack |
| Validation | Zod |
| Offline | IndexedDB via `idb` |

---

## Languages Supported

| Code | Language | Flag |
|------|----------|------|
| `en` | English | 🇬🇧 |
| `pidgin` | Nigerian Pidgin | 🇳🇬 |
| `yoruba` | Yorùbá | 🇳🇬 |
| `igbo` | Igbo | 🇳🇬 |
| `hausa` | Hausa | 🇳🇬 |

---

## Getting Started

### 1. Install dependencies

```bash
cd dill
npm install
```

### 2. Set up environment variables

```bash
cp .env.example .env
# Fill in DATABASE_URL, NEXTAUTH_SECRET, PAYSTACK keys
```

### 3. Run database migrations

```bash
npm run db:migrate
# or for quick dev:
npm run db:push
```

### 4. Start development server

```bash
npm run dev
```

---

## Architecture

```
dill/
├── app/                        # Next.js App Router
│   ├── (auth)/                 # Login + Register pages
│   ├── (dashboard)/            # Protected app pages
│   │   ├── page.tsx            # Dashboard / Home
│   │   ├── income/             # Income tracking
│   │   ├── debtors/            # Debtor management
│   │   └── settings/           # Profile + language
│   └── api/                    # REST API routes
│       ├── income/
│       ├── debtors/
│       ├── reminders/
│       ├── paystack/
│       └── webhooks/paystack/  # Paystack webhook handler
├── components/
│   ├── ui/                     # Design system primitives
│   ├── layout/                 # Header, BottomNav, OfflineBanner
│   ├── income/                 # Income-specific components
│   └── debtors/                # Debtor-specific components
├── lib/
│   ├── i18n/                   # Translation system (5 languages)
│   ├── offline/                # IndexedDB + sync engine
│   ├── validations/            # Zod schemas
│   ├── auth.ts                 # NextAuth config
│   ├── db.ts                   # Prisma client
│   └── paystack.ts             # Paystack API client
├── hooks/                      # React hooks
│   ├── useTranslation.ts
│   ├── useOffline.ts
│   ├── useIncome.ts
│   └── useDebtors.ts
├── prisma/
│   └── schema.prisma           # Database schema
└── types/
    └── index.ts                # Shared TypeScript types
```

---

## Key Features

### Offline-First
- All reads/writes go through IndexedDB first
- Background sync engine queues operations
- Auto-syncs to server when connectivity is restored
- Visual offline banner with pending count

### Multi-Language
- Zero hardcoded text — every string is a translation key
- Language persisted in localStorage + user profile
- Falls back to English for missing keys
- Language selector in top bar

### WhatsApp Integration
- Pre-filled reminder messages from templates
- Direct `wa.me/` URL generation with Nigerian number normalization
- Copy-to-clipboard fallback for all phones

### Paystack Integration
- Initialize payment for debtor collection
- Webhook handler for `charge.success` events
- Automatic debtor status update on payment

---

## Paystack Webhook

Set your Paystack webhook URL to:
```
https://your-domain.com/api/webhooks/paystack
```

The webhook automatically:
- Verifies HMAC-SHA512 signature
- Records the payment against the debtor
- Updates debtor status (`partial` → `paid`)
