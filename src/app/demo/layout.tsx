import { notFound } from 'next/navigation'
import { AppShell } from '@/components/layout/AppShell'
import { DEMO_NAV, DEMO_USER } from '@/lib/demo/view'

export default function DemoLayout({ children }: { children: React.ReactNode }) {
  if (process.env.RALLYPOINT_MOCK_MODE !== 'true') notFound()
  return (
    <AppShell user={DEMO_USER} navItems={DEMO_NAV} homeHref="/" badge="Sample data">
      {children}
    </AppShell>
  )
}
