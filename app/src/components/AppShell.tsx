import { useState, type ReactNode } from 'react'
import { BarChart3, ChevronRight, ClipboardList, Database, FilePlus2, Inbox, LogOut, Menu, type LucideIcon } from 'lucide-react'
import { Brand } from '@/components/Brand'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { cn } from '@/lib/utils'
import type { AppView, User } from '@/types'

interface AppShellProps {
  user: User
  view: AppView
  onNavigate: (view: AppView) => void
  onLogout: () => void
  children: ReactNode
}

interface NavItem { id: AppView; label: string; icon: LucideIcon }

interface NavigationProps {
  user: User
  view: AppView
  items: NavItem[]
  onNavigate: (view: AppView) => void
  onLogout: () => void
}

function Navigation({ user, view, items, onNavigate, onLogout }: NavigationProps) {
  return (
    <>
      <div className="flex-1">
        <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-[0.16em] text-stone-400">Workspace</p>
        <nav className="space-y-1.5" aria-label="Main navigation">
          {items.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => onNavigate(id)}
              aria-current={view === id ? 'page' : undefined}
              className={cn(
                'group flex min-h-12 w-full items-center gap-3 rounded-xl px-3 text-left text-sm font-medium transition-all duration-200',
                view === id ? 'bg-mint/[0.09] text-mint' : 'text-stone-400 hover:bg-white/[0.035] hover:text-stone-200',
              )}
            >
              <Icon className="size-[18px]" strokeWidth={1.8} aria-hidden="true" />
              <span className="flex-1">{label}</span>
              {view === id && <ChevronRight className="size-4" aria-hidden="true" />}
            </button>
          ))}
        </nav>
      </div>
      <div className="mt-6">
        <div className="mb-5 flex items-center gap-2 px-3 text-xs text-stone-400">
          <Database className="size-4" />
          <span>XAMPP MySQL connected</span>
          <span className="ml-auto size-1.5 rounded-full bg-mint" title="campuscare MySQL database active" />
        </div>
        <div className="border-t border-white/[0.07] pt-5">
          <div className="flex items-center gap-3 px-2">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-elevated font-display text-sm font-semibold text-stone-200">
              {user.name.split(' ').map((part) => part[0]).join('').slice(0, 2)}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-stone-300">{user.name}</p>
              <p className="truncate text-xs capitalize text-stone-400">{user.role} account</p>
            </div>
            <button type="button" onClick={onLogout} className="grid size-11 place-items-center rounded-xl text-stone-400 transition-colors hover:bg-white/5 hover:text-rose-200" aria-label="Sign out">
              <LogOut className="size-4" />
            </button>
          </div>
        </div>
      </div>
    </>
  )
}

export function AppShell({ user, view, onNavigate, onLogout, children }: AppShellProps) {
  const [menuOpen, setMenuOpen] = useState(false)
  const navItems: NavItem[] = user.role === 'student'
    ? [
        { id: 'my-complaints', label: 'My complaints', icon: ClipboardList },
        { id: 'new-complaint', label: 'Submit complaint', icon: FilePlus2 },
      ]
    : [
        { id: 'admin-complaints', label: 'Complaint inbox', icon: Inbox },
        { id: 'reports', label: 'Summary report', icon: BarChart3 },
      ]

  function navigate(nextView: AppView) {
    onNavigate(nextView)
    setMenuOpen(false)
  }

  return (
    <div className="min-h-dvh bg-ink text-stone-100">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-white/[0.07] bg-panel px-4 py-6 lg:flex">
        <Brand className="mb-10 px-2" />
        <Navigation user={user} view={view} items={navItems} onNavigate={navigate} onLogout={onLogout} />
      </aside>

      <header className="sticky top-0 z-20 flex min-h-20 items-center justify-between border-b border-white/[0.07] bg-ink/90 px-5 backdrop-blur-xl lg:hidden">
        <Brand />
        <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
          <SheetTrigger asChild>
            <button type="button" className="grid size-11 place-items-center rounded-xl border border-white/10 text-stone-300" aria-label="Open navigation menu">
              <Menu className="size-5" />
            </button>
          </SheetTrigger>
          <SheetContent side="left" className="flex w-[86%] max-w-xs flex-col border-white/10 bg-panel p-5 text-stone-100 duration-200 data-[state=open]:duration-200 data-[state=closed]:duration-150">
            <SheetHeader className="p-0 pb-6 text-left">
              <SheetTitle><Brand /></SheetTitle>
              <SheetDescription className="sr-only">CampusCare navigation and account options</SheetDescription>
            </SheetHeader>
            <Navigation user={user} view={view} items={navItems} onNavigate={navigate} onLogout={onLogout} />
          </SheetContent>
        </Sheet>
      </header>

      <main className="min-w-0 lg:pl-64">
        <div className="mx-auto w-full max-w-[1480px] px-5 py-7 sm:px-8 sm:py-9 xl:px-12">
          {children}
        </div>
      </main>
    </div>
  )
}
