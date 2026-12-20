import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..')
const output = path.join(root, 'submission', 'test-results', 'api-test-results.json')
const base = 'http://127.0.0.1:4173/api'
const checks = []
const record = (id, description) => { checks.push({ id, description, status: 'PASS' }); console.log(`PASS ${id}: ${description}`) }

async function request(path, { method = 'GET', body, cookie } = {}) {
  const response = await fetch(`${base}${path}`, {
    method,
    headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...(cookie ? { Cookie: cookie } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  })
  const data = await response.json()
  return { status: response.status, data, cookie: response.headers.get('set-cookie')?.split(';')[0] }
}

const health = await request('/health')
assert.equal(health.status, 200)
assert.equal(health.data.database, 'campuscare')
assert.deepEqual([...health.data.tables].sort(), ['activity_logs', 'complaints', 'users'])
record('A-01', 'XAMPP MariaDB health and exactly three relational tables')

const anonymous = await request('/bootstrap')
assert.equal(anonymous.status, 401)
record('A-02', 'Unauthenticated complaint access is rejected')

const wrong = await request('/login', { method: 'POST', body: { username: 'student', password: 'incorrect' } })
assert.equal(wrong.status, 401)
record('A-03', 'Invalid password receives an authentication rejection')

const student = await request('/login', { method: 'POST', body: { username: 'student', password: 'student123' } })
assert.equal(student.status, 200)
assert.equal(student.data.user.name, 'Alina Yaqqoob')
assert.equal(student.data.user.registrationNo, 'FA23-BSE-013')
assert.ok(student.cookie)
record('A-04', 'Student login returns the personalized account and a PHP session cookie')

const studentData = await request('/bootstrap', { cookie: student.cookie })
assert.equal(studentData.status, 200)
assert.ok(studentData.data.complaints.length > 0)
assert.ok(studentData.data.complaints.every((item) => item.studentId === 'USR-STU-001'))
record('A-05', 'Student complaint and history data is restricted to the signed-in student')

const forbiddenUpdate = await request('/complaints?id=CC-2026-001', { method: 'PATCH', cookie: student.cookie, body: { status: 'Resolved', note: 'Unauthorized attempt' } })
assert.equal(forbiddenUpdate.status, 403)
record('A-06', 'Student cannot perform an administrator status update')

const forbiddenExport = await request('/export', { cookie: student.cookie })
assert.equal(forbiddenExport.status, 403)
record('A-07', 'Student cannot export the complete campus database')

const invalid = await request('/complaints', { method: 'POST', cookie: student.cookie, body: { title: 'No', category: 'Invalid', location: '', description: 'short', priority: 'High' } })
assert.equal(invalid.status, 422)
assert.ok(invalid.data.fields.title && invalid.data.fields.category && invalid.data.fields.location && invalid.data.fields.description)
record('A-08', 'Server-side validation rejects incomplete and invalid complaint fields')

const admin = await request('/login', { method: 'POST', body: { username: 'admin', password: 'admin123' } })
assert.equal(admin.status, 200)
assert.equal(admin.data.user.role, 'admin')
const adminData = await request('/bootstrap', { cookie: admin.cookie })
assert.equal(adminData.data.complaints.length, 7)
record('A-09', 'Administrator can read all seven tested campus complaints')

const exported = await request('/export', { cookie: admin.cookie })
assert.equal(exported.status, 200)
assert.equal(exported.data.databaseType, 'MySQL / MariaDB (XAMPP)')
assert.equal(exported.data.complaints.length, 7)
assert.ok(exported.data.users.every((user) => !('password' in user) && !('password_hash' in user)))
record('A-10', 'Admin JSON export contains MySQL data without password fields')

const loggedOut = await request('/logout', { method: 'POST', cookie: admin.cookie })
assert.equal(loggedOut.status, 200)
const afterLogout = await request('/bootstrap', { cookie: admin.cookie })
assert.equal(afterLogout.status, 401)
record('A-11', 'Logout invalidates the PHP session and protects later requests')

await mkdir(path.dirname(output), { recursive: true })
await writeFile(output, JSON.stringify({ application: 'CampusCare', backend: 'XAMPP PHP + MySQL / MariaDB', checks, summary: { passed: checks.length, failed: 0 } }, null, 2))
console.log(`\n${checks.length} API checks passed.`)
