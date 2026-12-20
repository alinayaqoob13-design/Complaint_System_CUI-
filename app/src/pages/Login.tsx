import { useState, type FormEvent } from 'react'
import { ArrowRight, CheckCircle2, Eye, EyeOff, LockKeyhole, MessageSquareText, ShieldCheck, Wrench } from 'lucide-react'
import { Brand } from '@/components/Brand'
import type { Role, User } from '@/types'

interface LoginProps {
  onLogin: (username: string, password: string) => Promise<User | null>
}

export default function Login({ onLogin }: LoginProps) {
  const [role, setRole] = useState<Role>('student')
  const [username, setUsername] = useState('student')
  const [password, setPassword] = useState('student123')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  function selectRole(nextRole: Role) {
    setRole(nextRole)
    setUsername(nextRole === 'student' ? 'student' : 'admin')
    setPassword(nextRole === 'student' ? 'student123' : 'admin123')
    setError('')
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setError('')
    if (!username.trim() || !password) {
      setError('Please enter both username and password.')
      return
    }
    setLoading(true)
    try {
      const user = await onLogin(username, password)
      if (!user) setError('Invalid credentials. Use the demo account shown below.')
    } catch {
      setError('Cannot connect to the campus database. Start MySQL in XAMPP and restart the preview.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="relative min-h-dvh overflow-hidden bg-ink text-stone-100">
      <div className="ambient-orb left-[-8rem] top-[-10rem] bg-sky-400/10" aria-hidden="true" />
      <div className="ambient-orb bottom-[-16rem] right-[-8rem] bg-blue-300/[0.06]" aria-hidden="true" />
      <div className="relative mx-auto grid min-h-dvh w-full max-w-[1440px] lg:grid-cols-[1.12fr_0.88fr]">
        <section className="relative isolate flex flex-col justify-between overflow-hidden px-6 py-8 sm:px-10 lg:px-16 lg:py-12 xl:px-24">
          <img src="/images/campus-vertical.png" alt="COMSATS Sahiwal Campus academic buildings" className="absolute inset-0 -z-20 size-full object-cover object-[center_35%]" />
          <div className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(6,12,25,0.68)_0%,rgba(6,12,25,0.8)_48%,rgba(6,12,25,0.95)_100%)]" aria-hidden="true" />
          <Brand className="relative" />
          <div className="relative max-w-2xl py-16 lg:py-8">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-sky-200/15 bg-sky-200/[0.06] px-4 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-sky-200">
              <span className="size-1.5 rounded-full bg-mint" />
              Campus support, simplified
            </div>
            <h1 className="max-w-xl font-display text-4xl font-medium leading-[1.08] tracking-[-0.055em] text-stone-50 sm:text-5xl xl:text-[4.25rem]">
              Every issue deserves a <span className="text-mint">clear way</span> forward.
            </h1>
            <p className="mt-7 max-w-lg text-base leading-7 text-stone-400 sm:text-lg sm:leading-8">
              Report facility issues, follow their progress, and help make our campus work better for everyone.
            </p>
            <div className="mt-12 hidden max-w-lg grid-cols-3 gap-5 sm:grid">
              {[
                { icon: MessageSquareText, title: 'Report', text: 'Share the issue' },
                { icon: Wrench, title: 'Track', text: 'Follow the work' },
                { icon: CheckCircle2, title: 'Resolve', text: 'See the outcome' },
              ].map(({ icon: Icon, title, text }) => (
                <div key={title} className="border-t border-white/10 pt-5">
                  <Icon className="mb-4 size-5 text-mint" aria-hidden="true" />
                  <p className="font-display text-sm font-semibold text-stone-200">{title}</p>
                  <p className="mt-1 text-sm text-stone-400">{text}</p>
                </div>
              ))}
            </div>
          </div>
          <p className="relative hidden text-xs leading-5 text-stone-400 lg:block">COMSATS University Islamabad · Sahiwal Campus · Software Project Management</p>
        </section>

        <section className="flex items-center border-t border-white/[0.07] bg-[#0c1320]/95 px-6 py-12 sm:px-10 lg:border-l lg:border-t-0 lg:px-12 xl:px-20">
          <div className="mx-auto w-full max-w-md">
            <div className="mb-8">
              <p className="mb-3 text-sm font-medium text-mint">Welcome back</p>
              <h2 className="font-display text-3xl font-medium tracking-[-0.04em] text-stone-50">Sign in to CampusCare</h2>
              <p className="mt-3 text-sm leading-6 text-stone-400">Choose your role and use the demo credentials to continue.</p>
            </div>

            <div className="mb-7 grid grid-cols-2 rounded-2xl border border-white/[0.07] bg-ink/70 p-1.5" role="tablist" aria-label="Select user role">
              {(['student', 'admin'] as Role[]).map((item) => (
                <button
                  key={item}
                  type="button"
                  role="tab"
                  aria-selected={role === item}
                  onClick={() => selectRole(item)}
                  className={`min-h-11 rounded-xl px-4 text-sm font-semibold capitalize transition-all duration-200 ${role === item ? 'bg-elevated text-stone-50 shadow-sm' : 'text-stone-400 hover:text-stone-300'}`}
                >
                  {item}
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              <label className="block">
                <span className="form-label">Username</span>
                <input
                  className="form-input"
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  autoComplete="username"
                  placeholder="Enter your username"
                  aria-invalid={Boolean(error)}
                />
              </label>
              <label className="block">
                <span className="form-label">Password</span>
                <span className="relative block">
                  <input
                    className="form-input pr-14"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    aria-invalid={Boolean(error)}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    className="absolute right-1 top-1 grid size-11 place-items-center rounded-xl text-stone-400 transition-colors hover:text-stone-200"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </span>
              </label>

              {error && <div role="alert" className="rounded-xl border border-rose-300/20 bg-rose-300/[0.07] px-4 py-3 text-sm leading-6 text-rose-200">{error}</div>}

              <button type="submit" disabled={loading} className="primary-button w-full">
                {loading ? 'Signing in…' : 'Continue to dashboard'}
                {!loading && <ArrowRight className="size-4" aria-hidden="true" />}
              </button>
            </form>

            <div className="mt-7 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4">
              <div className="flex items-start gap-3">
                <LockKeyhole className="mt-0.5 size-4 shrink-0 text-stone-400" aria-hidden="true" />
                <div className="text-xs leading-5 text-stone-400">
                  <p className="font-semibold text-stone-400">Demo credentials</p>
                  <p className="mt-1">Username: <span className="font-mono text-stone-300">{username}</span></p>
                  <p>Password: <span className="font-mono text-stone-300">{password}</span></p>
                </div>
              </div>
            </div>
            <p className="mt-6 flex items-center justify-center gap-2 text-center text-xs text-stone-400">
              <ShieldCheck className="size-4" /> XAMPP MySQL · Secure campus session
            </p>
          </div>
        </section>
      </div>
    </main>
  )
}
