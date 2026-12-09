'use client'

import { useState } from 'react'
import { Bookmark, Share2, Heart } from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils/cn'
import type { EngagementAction } from '@prisma/client'

interface QuickActionsProps {
  civicItemId: string
  civicItemSlug: string
  currentSupport: number
  userActions?: EngagementAction[]
  onEngage?: (action: EngagementAction) => Promise<void>
  className?: string
}

const button =
  'inline-flex h-9 items-center gap-1.5 rounded-[3px] px-3 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60'

export function QuickActions({ civicItemSlug, currentSupport, userActions = [], onEngage, className }: QuickActionsProps) {
  const [actions, setActions] = useState<Set<EngagementAction>>(new Set(userActions))
  const [support, setSupport] = useState(currentSupport)
  const [pending, setPending] = useState<EngagementAction | null>(null)

  const supported = actions.has('SUPPORT')
  const saved = actions.has('SAVE')

  const run = async (action: EngagementAction) => {
    if (!onEngage || pending) return
    setPending(action)
    const next = new Set(actions)
    if (action === 'SUPPORT' || action === 'UNSUPPORT') {
      if (supported) {
        next.delete('SUPPORT')
        setSupport((value) => value - 1)
      } else {
        next.add('SUPPORT')
        setSupport((value) => value + 1)
      }
    } else if (action === 'SAVE') {
      if (saved) next.delete('SAVE')
      else next.add('SAVE')
    }
    setActions(next)
    try {
      await onEngage(action)
    } catch {
      setActions(new Set(userActions))
      setSupport(currentSupport)
      toast.error('That did not go through. Try again.')
    } finally {
      setPending(null)
    }
  }

  const share = async () => {
    const url = window.location.origin + '/issues/' + civicItemSlug
    if (navigator.share) {
      try {
        await navigator.share({ title: 'A local issue on RallyPoint', url })
      } catch {
        // The person closed the share sheet.
      }
      return
    }
    try {
      await navigator.clipboard.writeText(url)
      toast.success('Link copied')
    } catch {
      toast.error('Could not copy the link')
    }
  }

  return (
    <div className={cn('flex items-center gap-1.5', className)}>
      <button
        type="button"
        onClick={() => run('SAVE')}
        disabled={pending === 'SAVE'}
        aria-pressed={saved}
        aria-label={saved ? 'Saved. Remove from saved' : 'Save for later'}
        className={cn(button, saved ? 'bg-ink-950 text-white' : 'bg-ink-100 text-ink-900 hover:bg-ink-200')}
      >
        <Bookmark aria-hidden="true" className={cn('h-4 w-4', saved && 'fill-current')} />
        <span className="hidden sm:inline">{saved ? 'Saved' : 'Save'}</span>
      </button>
      <button type="button" onClick={share} aria-label="Share" className={cn(button, 'bg-ink-100 text-ink-900 hover:bg-ink-200')}>
        <Share2 aria-hidden="true" className="h-4 w-4" />
        <span className="hidden sm:inline">Share</span>
      </button>
      <button
        type="button"
        onClick={() => run(supported ? 'UNSUPPORT' : 'SUPPORT')}
        disabled={pending === 'SUPPORT' || pending === 'UNSUPPORT'}
        aria-pressed={supported}
        aria-label={(supported ? 'Supported, ' : 'Support, ') + support.toLocaleString() + ' supporters'}
        className={cn(button, supported ? 'bg-signal-500 text-ink-950' : 'bg-signal-50 text-signal-800 hover:bg-signal-100')}
      >
        <Heart aria-hidden="true" className={cn('h-4 w-4', supported && 'fill-current')} />
        <span className="tabular">{support.toLocaleString()}</span>
      </button>
    </div>
  )
}
