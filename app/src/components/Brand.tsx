import { cn } from '@/lib/utils'

export function Brand({ compact = false, className }: { compact?: boolean; className?: string }) {
  return (
    <div className={cn('flex items-center gap-3', className)}>
      <span className="grid size-11 shrink-0 place-items-center overflow-hidden rounded-xl bg-white p-1 shadow-[0_8px_30px_rgba(79,126,209,0.2)] ring-1 ring-white/20">
        <img src="/images/comsats-logo-clean.png" alt="COMSATS University Islamabad" className="size-full object-contain" />
      </span>
      {!compact && (
        <span>
          <span className="block font-display text-lg font-semibold tracking-[-0.04em] text-stone-50">CampusCare<span className="text-mint">.</span></span>
          <span className="block whitespace-nowrap text-[9px] font-semibold uppercase tracking-[0.14em] text-stone-400">COMSATS · Sahiwal Campus</span>
        </span>
      )}
    </div>
  )
}
