import type { Metadata } from 'next'
import { Analytics } from '@vercel/analytics/next'
import './globals.css'
import { AuthProvider } from '@/context/auth-context'
import QueryProvider from '../providers/react-query-provider'
import { Toaster } from 'sonner'

export const metadata: Metadata = {
  title: 'Motorpart | Auto Spare Parts Marketplace in Nigeria',
  description:
    "Buy genuine and quality auto spare parts from verified vendors across Nigeria. Compare products, enjoy buyer protection, secure payments and nationwide delivery with Motorpart.",
  keywords: [
    'auto spare parts Nigeria',
    'car parts Nigeria',
    'buy car parts online Nigeria',
    'spare parts marketplace Nigeria',
    'Motorpart Nigeria',
  ],
  openGraph: {
    title: "Motorpart | Nigeria's Auto Parts Marketplace",
    description:
      'Shop auto spare parts from verified vendors across Nigeria.',
    type: 'website',
    siteName: 'Motorpart',
  },
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="font-sans antialiased bg-white text-slate-900" suppressHydrationWarning>
        <QueryProvider>
          <AuthProvider>
            <main>{children}</main>
          </AuthProvider>
        </QueryProvider>
        <Toaster position="top-right" richColors />
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
