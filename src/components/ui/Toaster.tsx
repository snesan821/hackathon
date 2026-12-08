'use client'

import { Toaster as Sonner } from 'sonner'

export function Toaster() {
  return (
    <Sonner
      position="bottom-center"
      toastOptions={{
        classNames: {
          toast: 'group toast !rounded-[4px] !border-0 !bg-ink-950 !text-white !shadow-lift !font-sans',
          description: '!text-white/75',
          actionButton: '!bg-signal-500 !text-ink-950',
          cancelButton: '!bg-white/10 !text-white',
        },
      }}
    />
  )
}
