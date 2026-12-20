import { useCallback, useEffect, useMemo, useState } from 'react'
import { DatabaseZap } from 'lucide-react'
import { Toaster, toast } from 'sonner'
import { AppShell } from '@/components/AppShell'
import { Brand } from '@/components/Brand'
import { ComplaintDetails } from '@/components/ComplaintDetails'
import { authenticateUser, createComplaint, createDatabaseExport, getBootstrap, getSession, logoutUser, updateComplaintStatus } from '@/lib/api'
import { complaintsToCsv, downloadFile } from '@/lib/complaint-utils'
import AdminDashboard from '@/pages/AdminDashboard'
import Login from '@/pages/Login'
import NewComplaint from '@/pages/NewComplaint'
import Reports from '@/pages/Reports'
import StudentDashboard from '@/pages/StudentDashboard'
import type { ActivityLog, AppView, Complaint, ComplaintDraft, Status, User } from '@/types'

export default function App() {
  const [user, setUser] = useState<User | null>(null)
  const [view, setView] = useState<AppView>('my-complaints')
  const [complaints, setComplaints] = useState<Complaint[]>([])
  const [activities, setActivities] = useState<ActivityLog[]>([])
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [databaseError, setDatabaseError] = useState(false)

  const refreshData = useCallback(async () => {
    const data = await getBootstrap()
    setComplaints(data.complaints)
    setActivities(data.activityLogs)
  }, [])

  useEffect(() => {
    let active = true
    async function start() {
      try {
        const savedUser = await getSession()
        if (!active) return
        if (savedUser) {
          const data = await getBootstrap()
          if (!active) return
          setUser(savedUser)
          setView(savedUser.role === 'student' ? 'my-complaints' : 'admin-complaints')
          setComplaints(data.complaints)
          setActivities(data.activityLogs)
        }
      } catch {
        if (active) setDatabaseError(true)
      } finally {
        if (active) setLoading(false)
      }
    }
    start()
    return () => { active = false }
  }, [])

  const visibleComplaints = useMemo(() => user?.role === 'student'
    ? complaints.filter((complaint) => complaint.studentId === user.id)
    : complaints, [complaints, user])
  const selectedComplaint = complaints.find((complaint) => complaint.id === selectedId) ?? null

  async function handleLogin(username: string, password: string) {
    const authenticated = await authenticateUser(username, password)
    if (authenticated) {
      setUser(authenticated)
      setView(authenticated.role === 'student' ? 'my-complaints' : 'admin-complaints')
      await refreshData()
      toast.success(`Welcome, ${authenticated.name.split(' ')[0]}!`)
    }
    return authenticated
  }

  async function handleLogout() {
    await logoutUser().catch(() => undefined)
    setSelectedId(null)
    setComplaints([])
    setActivities([])
    setUser(null)
  }

  async function handleCreate(draft: ComplaintDraft) {
    if (!user) throw new Error('Not signed in')
    const complaint = await createComplaint(draft)
    await refreshData()
    setView('my-complaints')
    toast.success('Complaint submitted successfully', { description: `Tracking ID: ${complaint.id}` })
    return complaint
  }

  async function handleUpdate(id: string, status: Status, note: string) {
    await updateComplaintStatus(id, status, note)
    await refreshData()
    toast.success('Complaint updated', { description: `${id} is now ${status.toLowerCase()}.` })
  }

  function handleExportCsv() {
    downloadFile(complaintsToCsv(complaints), `campuscare-complaints-${new Date().toISOString().slice(0, 10)}.csv`, 'text/csv;charset=utf-8')
    toast.success('Complaint summary exported as CSV')
  }

  async function handleExportJson() {
    const data = await createDatabaseExport()
    downloadFile(JSON.stringify(data, null, 2), `campuscare-mysql-${new Date().toISOString().slice(0, 10)}.json`, 'application/json')
    toast.success('MySQL database export downloaded')
  }

  if (loading) {
    return <main className="grid min-h-dvh place-items-center bg-ink"><div className="text-center"><Brand className="justify-center" /><p className="mt-5 text-sm text-stone-400">Connecting to your campus workspace…</p></div></main>
  }

  if (databaseError) {
    return <main className="grid min-h-dvh place-items-center bg-ink p-6"><div className="max-w-md text-center"><DatabaseZap className="mx-auto size-8 text-rose-200" /><h1 className="mt-5 font-display text-2xl text-stone-100">Campus database unavailable</h1><p className="mt-3 text-sm leading-6 text-stone-400">Start MySQL in the XAMPP Control Panel, then restart the CampusCare preview. The application will create and seed the campuscare database automatically.</p><button type="button" className="primary-button mt-6" onClick={() => window.location.reload()}>Try again</button></div></main>
  }

  if (!user) return <><Login onLogin={handleLogin} /><Toaster theme="dark" position="bottom-right" toastOptions={{ className: '!bg-panel !border-white/10 !text-stone-200' }} /></>

  return (
    <>
      <AppShell user={user} view={view} onNavigate={setView} onLogout={handleLogout}>
        {view === 'my-complaints' && <StudentDashboard user={user} complaints={visibleComplaints} onNew={() => setView('new-complaint')} onOpen={(complaint) => setSelectedId(complaint.id)} />}
        {view === 'new-complaint' && <NewComplaint onSubmit={handleCreate} onCancel={() => setView('my-complaints')} />}
        {view === 'admin-complaints' && <AdminDashboard complaints={complaints} onOpen={(complaint) => setSelectedId(complaint.id)} />}
        {view === 'reports' && <Reports complaints={complaints} onExportCsv={handleExportCsv} onExportJson={handleExportJson} />}
      </AppShell>
      <ComplaintDetails complaint={selectedComplaint} activities={activities} user={user} onClose={() => setSelectedId(null)} onUpdate={handleUpdate} />
      <Toaster theme="dark" position="bottom-right" toastOptions={{ className: '!bg-panel !border-white/10 !text-stone-200' }} />
    </>
  )
}
