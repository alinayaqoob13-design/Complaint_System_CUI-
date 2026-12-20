export type Role = 'student' | 'admin'

export type Category = 'Classroom' | 'Laboratory' | 'Furniture' | 'Electricity' | 'Internet'
export type Priority = 'Low' | 'Medium' | 'High'
export type Status = 'Submitted' | 'In Progress' | 'Resolved' | 'Rejected'

export interface User {
  id: string
  username: string
  name: string
  registrationNo: string
  role: Role
  department: string
}

export interface Complaint {
  id: string
  studentId: string
  studentName: string
  registrationNo: string
  title: string
  category: Category
  location: string
  description: string
  priority: Priority
  status: Status
  createdAt: string
  updatedAt: string
}

export interface ActivityLog {
  id: string
  complaintId: string
  status: Status
  note: string
  actorName: string
  createdAt: string
}

export interface ComplaintDraft {
  title: string
  category: Category | ''
  location: string
  description: string
  priority: Priority
}

export type AppView = 'my-complaints' | 'new-complaint' | 'admin-complaints' | 'reports'

export interface DatabaseExport {
  database: string
  databaseType: string
  version: number
  exportedAt: string
  users: User[]
  complaints: Complaint[]
  activityLogs: ActivityLog[]
}
