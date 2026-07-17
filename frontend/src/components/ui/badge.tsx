import * as React from 'react'
import { cn } from '@/lib/utils'

export function Badge({ className, tone = 'default', ...props }: React.HTMLAttributes<HTMLSpanElement> & { tone?: 'default' | 'success' | 'warning' | 'danger' }) {
  const tones = {
    default: 'bg-white/10 text-white',
    success: 'bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-400/30',
    warning: 'bg-amber-500/15 text-amber-200 ring-1 ring-amber-400/30',
    danger: 'bg-rose-500/15 text-rose-200 ring-1 ring-rose-400/30',
  }
  return <span className={cn('inline-flex items-center rounded-full px-3 py-1 text-xs font-medium', tones[tone], className)} {...props} />
}
