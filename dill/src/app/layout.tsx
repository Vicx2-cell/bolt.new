import type { Metadata, Viewport } from 'next';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { SessionProvider } from '@/components/providers/SessionProvider';
import { ToastProvider } from '@/components/ui/Toast';
import { ServiceWorkerRegister } from '@/components/providers/ServiceWorkerRegister';
import './globals.css';

export const metadata: Metadata = {
  title: 'DILL — Daily Income & Ledger Layer',
  description: 'Track your daily money in seconds. Built for hustlers.',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'DILL',
  },
  formatDetection: { telephone: false },
  openGraph: {
    title: 'DILL — Daily Income & Ledger Layer',
    description: 'Track your daily money in seconds.',
    type: 'website',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: '#16a34a',
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions);

  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/icons/icon-192.png" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
      </head>
      <body>
        <SessionProvider session={session}>
          <ToastProvider>
            <ServiceWorkerRegister />
            {children}
          </ToastProvider>
        </SessionProvider>
      </body>
    </html>
  );
}
