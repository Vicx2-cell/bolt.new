# DILL — Daily Income & Ledger Layer

> Track your daily money in seconds. Built for hustlers.

DILL is a mobile-first, Africa-optimized money tracking system for small businesses, freelancers, and informal traders.

---

## Features

- **Dashboard** — Today's income (BIG number), yesterday comparison, debt summary
- **Record Money** — Enter amount + save in <5 seconds, offline support
- **Customer Debt Tracker** — Track who owes you, send WhatsApp reminders
- **Paystack Payment Links** — Generate & send payment links via WhatsApp
- **5 Languages** — English, Nigerian Pidgin, Yorùbá, Igbo, Hausa
- **8 Currencies** — NGN, USD, EUR, GHS, KES, ZAR, UGX, TZS
- **Offline-First** — Works without internet via IndexedDB, syncs on reconnect
- **SMS/Email Import** — Paste bank alerts to auto-detect transactions
- **Referral System** — Invite 3 friends → unlock Pro free
- **PWA** — Installable on Android home screen

---

## Tech Stack

- **Next.js 15** (App Router, Server Components)
- **TypeScript** (strict mode)
- **Tailwind CSS** (mobile-first, custom design system)
- **PostgreSQL** + **Prisma ORM**
- **NextAuth v4** (JWT sessions, credentials provider)
- **Zod** (schema validation everywhere)
- **Paystack API** (payment links + webhooks)
- **IndexedDB** (offline storage via `idb`)
- **PWA** (service worker + manifest)

---

## Getting Started

### 1. Prerequisites

- Node.js 18+
- PostgreSQL database
- pnpm (or npm/yarn)

### 2. Clone & Install

```bash
cd dill
npm install
# or: pnpm install
```

### 3. Environment Variables

```bash
cp .env.example .env
```

Edit `.env`:
```env
DATABASE_URL="postgresql://user:password@localhost:5432/dill_db"
NEXTAUTH_SECRET="your-super-secret-min-32-chars"
NEXTAUTH_URL="http://localhost:3000"
PAYSTACK_SECRET_KEY="sk_test_xxxx"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

### 4. Database Setup

```bash
npm run db:push    # Create tables
npm run db:seed    # Add demo data
```

### 5. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

**Demo credentials:**
- Email: `demo@dill.app`
- Password: `dill2024!`

---

## Production Deployment

### Build

```bash
npm run build
npm start
```

### Database Migrations (Production)

```bash
npm run db:migrate
```

### Paystack Webhook

Set your Paystack webhook URL to:
```
https://yourdomain.com/api/webhooks/paystack
```

Set `PAYSTACK_WEBHOOK_SECRET` to your Paystack webhook secret.

---

## Project Structure

```
src/
├── app/
│   ├── (auth)/
│   │   ├── login/          # Sign in page
│   │   └── register/       # Multi-step registration
│   ├── add/                # Record Money page
│   ├── customers/          # Debt tracker
│   │   └── [id]/          # Customer detail
│   ├── transactions/       # Transaction history + SMS import
│   ├── settings/           # Language, currency, referral
│   ├── api/
│   │   ├── auth/           # NextAuth
│   │   ├── dashboard/      # Dashboard stats
│   │   ├── transactions/   # CRUD + offline sync
│   │   ├── customers/      # CRUD + plan limits
│   │   ├── payments/       # Paystack payment links
│   │   ├── webhooks/       # Paystack webhook
│   │   ├── import/         # SMS/email parser
│   │   ├── user/           # Register + preferences
│   │   └── referral/       # Referral tracking
│   ├── layout.tsx          # Root layout + providers
│   └── page.tsx            # Dashboard
├── components/
│   ├── ui/                 # Button, Card, Input, Modal, Toast
│   ├── layout/             # BottomNav, Header, AppShell
│   └── providers/          # SessionProvider, ServiceWorker
├── i18n/                   # 5 language files + index
├── lib/
│   ├── auth.ts             # NextAuth config
│   ├── db.ts               # Prisma singleton
│   ├── paystack.ts         # Paystack API wrapper
│   ├── whatsapp.ts         # WhatsApp message builders
│   ├── parser.ts           # SMS/email transaction parser
│   ├── currencies.ts       # Currency formatting
│   ├── offline.ts          # IndexedDB offline storage
│   └── utils.ts            # Helpers
├── hooks/
│   ├── useI18n.ts          # Translation hook
│   ├── useOffline.ts       # Offline/sync hook
│   ├── useTransactions.ts  # Transaction CRUD hook
│   └── useCustomers.ts     # Customer CRUD hook
├── types/
│   └── index.ts            # All TypeScript types
└── middleware.ts            # Auth protection
prisma/
├── schema.prisma           # Database schema
└── seed.ts                 # Demo data
public/
├── manifest.json           # PWA manifest
└── sw.js                   # Service worker
```

---

## Database Models

| Model | Description |
|-------|-------------|
| `User` | Account with referral code, subscription tier |
| `UserPreferences` | Language, currency, reminders |
| `Customer` | Name, phone, totalOwed, totalPaid |
| `Transaction` | INCOME / EXPENSE / DEBT_CREATED / DEBT_PAID |
| `Payment` | Paystack payment links with status |
| `ImportSource` | SMS/email parse history (audit trail) |
| `ActivityLog` | Usage tracking for retention analysis |

---

## Subscription Plans

| Feature | Free | Pro |
|---------|------|-----|
| Max customers | 5 | Unlimited |
| Payment links | ❌ | ✅ |
| Export data | ❌ | ✅ |
| Multi-currency | ❌ | ✅ |
| SMS import | ✅ | ✅ |
| WhatsApp share | ✅ | ✅ |

---

## WhatsApp Integration

DILL uses WhatsApp deep links for:
- Debt reminders to customers
- Daily earnings summaries
- Receipt sharing
- Viral invite links

No WhatsApp Business API required for basic usage.

---

## Offline Support

Transactions entered offline are saved to IndexedDB and automatically synced when the connection restores. The service worker caches app pages for offline navigation.

---

## Environment Variables Reference

| Variable | Required | Description |
|----------|----------|-------------|
| `DATABASE_URL` | ✅ | PostgreSQL connection string |
| `NEXTAUTH_SECRET` | ✅ | JWT secret (min 32 chars) |
| `NEXTAUTH_URL` | ✅ | App URL for callbacks |
| `PAYSTACK_SECRET_KEY` | Optional | Paystack API secret |
| `PAYSTACK_PUBLIC_KEY` | Optional | Paystack public key |
| `PAYSTACK_WEBHOOK_SECRET` | Optional | Paystack webhook verification |
| `NEXT_PUBLIC_APP_URL` | Optional | Public app URL |
