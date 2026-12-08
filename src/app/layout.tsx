import type { Metadata, Viewport } from 'next'
import { Archivo, Public_Sans } from 'next/font/google'
import { ClerkProvider } from '@clerk/nextjs'
import '@/styles/globals.css'
import { Toaster } from '@/components/ui/Toaster'
import { defaultMetadata } from '@/lib/seo/metadata'

const display = Archivo({
  subsets: ['latin'],
  axes: ['wdth'],
  variable: '--font-display',
  display: 'swap',
})

const body = Public_Sans({
  subsets: ['latin'],
  variable: '--font-body',
  display: 'swap',
})

export const metadata: Metadata = defaultMetadata

export const viewport: Viewport = {
  themeColor: '#0F1216',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const document = (
    <html lang="en" className={display.variable + ' ' + body.variable}>
      <body>
        <a
          href="#main"
          className="sr-only z-[100] rounded-sm bg-ink-950 px-4 py-3 font-semibold text-white focus:not-sr-only focus:fixed focus:left-3 focus:top-3"
        >
          Skip to content
        </a>
        {children}
        <Toaster />
      </body>
    </html>
  )

  return process.env.RALLYPOINT_MOCK_MODE === 'true' ? document : <ClerkProvider>{document}</ClerkProvider>
}
