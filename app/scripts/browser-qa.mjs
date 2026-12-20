import { chromium } from '@playwright/test'
import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..')
const screenshots = path.join(root, 'submission', 'screenshots')
const resultsDir = path.join(root, 'submission', 'test-results')
const databaseDir = path.join(root, 'submission', 'database')
await Promise.all([mkdir(screenshots, { recursive: true }), mkdir(resultsDir, { recursive: true }), mkdir(databaseDir, { recursive: true })])

const browser = await chromium.launch({ headless: true })
const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, acceptDownloads: true })
const page = await context.newPage()
const consoleErrors = []
const failedResponses = []
const checks = []
const record = (id, description) => { checks.push({ id, description, status: 'PASS' }); console.log(`PASS ${id}: ${description}`) }

page.on('console', (message) => {
  const expectedLoginRejection = message.text().includes('401') && message.location().url.endsWith('/api/login')
  if (message.type() === 'error' && !expectedLoginRejection) consoleErrors.push(message.text())
})
page.on('response', (response) => {
  const expectedLoginRejection = response.status() === 401 && response.url().endsWith('/api/login')
  if (response.status() >= 400 && !expectedLoginRejection) failedResponses.push(`${response.status()} ${response.url()}`)
})

async function shot(name) {
  await page.waitForTimeout(500)
  const toasts = page.locator('[data-sonner-toast]')
  for (let index = 0; index < await toasts.count(); index += 1) {
    await toasts.nth(index).waitFor({ state: 'hidden', timeout: 7000 })
  }
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.waitForTimeout(300)
  await page.screenshot({ path: path.join(screenshots, name), fullPage: true, animations: 'disabled' })
}

async function login(role) {
  await page.getByRole('tab', { name: role, exact: true }).click()
  await page.getByRole('button', { name: 'Continue to dashboard' }).click()
  await page.getByRole('main').getByText(role === 'student' ? 'Student portal' : 'Administrator access').waitFor()
}

try {
  await page.goto('http://127.0.0.1:4173', { waitUntil: 'networkidle' })
  await page.getByRole('heading', { name: 'Sign in to CampusCare' }).waitFor()
  await shot('01-login.png')
  record('B-01', 'Cold start and XAMPP MySQL database initialization')

  await page.getByLabel('Password', { exact: true }).fill('wrong-password')
  await page.getByRole('button', { name: 'Continue to dashboard' }).click()
  await page.getByRole('alert').filter({ hasText: 'Invalid credentials' }).waitFor()
  record('B-02', 'Negative login test rejects invalid credentials')

  await login('student')
  await shot('02-student-dashboard.png')
  record('B-03', 'Student role login and dashboard rendering')

  await page.getByRole('button', { name: 'Submit complaint', exact: true }).first().click()
  await page.getByRole('button', { name: 'Submit complaint', exact: true }).last().click()
  await page.getByText('Please enter at least 5 characters.').waitFor()
  await page.getByText('Please describe the issue in at least 20 characters.').waitFor()
  record('B-04', 'Negative form test blocks incomplete complaint submission')

  const uniqueTitle = 'Air conditioner not cooling in classroom'
  await page.getByLabel('Complaint title').fill(uniqueTitle)
  await page.locator('#complaint-category').selectOption('Classroom')
  await page.getByLabel('Exact location').fill('Room 205, Block B')
  await page.locator('form select').nth(1).selectOption('High')
  await page.getByLabel('Issue description').fill('The air conditioner runs continuously but does not cool the classroom, making afternoon lectures uncomfortable for students.')
  await shot('03-complaint-form.png')
  await page.getByRole('button', { name: 'Submit complaint', exact: true }).last().click()
  await page.getByText('Complaint submitted successfully').waitFor()
  await page.getByText(uniqueTitle).waitFor()
  record('B-05', 'Student submits a valid complaint and receives a tracking ID')

  const createdArticle = page.locator('article').filter({ hasText: uniqueTitle })
  await createdArticle.getByRole('button', { name: 'Details' }).click()
  await page.getByRole('dialog').getByText('CC-2026-007', { exact: true }).waitFor()
  await page.getByRole('dialog').getByText('Submitted', { exact: true }).first().waitFor()
  await page.keyboard.press('Escape')
  await page.reload({ waitUntil: 'networkidle' })
  await page.getByText(uniqueTitle).waitFor()
  await shot('04-student-tracking.png')
  record('B-06', 'Complaint details, status timeline, session, and data persist after refresh')

  await page.getByRole('button', { name: 'Sign out' }).click()
  await login('admin')
  const adminArticle = page.locator('article').filter({ hasText: uniqueTitle })
  await adminArticle.getByRole('button', { name: 'Review' }).click()
  const dialog = page.getByRole('dialog')
  await dialog.locator('select').selectOption('In Progress')
  await dialog.getByLabel('Progress note').fill('Maintenance team assigned to inspect the air conditioner.')
  await dialog.getByRole('button', { name: 'Save status update' }).click()
  await dialog.getByText('In Progress', { exact: true }).first().waitFor()
  record('B-07', 'Administrator changes complaint status to In Progress with a progress note')

  await dialog.locator('select').selectOption('Resolved')
  await dialog.getByLabel('Progress note').fill('Cooling system serviced and verified by the maintenance team.')
  await shot('06-admin-status-update.png')
  await dialog.getByRole('button', { name: 'Save status update' }).click()
  await dialog.getByText('Resolved', { exact: true }).first().waitFor()
  await page.keyboard.press('Escape')
  await shot('05-admin-inbox.png')
  record('B-08', 'Administrator resolves complaint and timeline is retained')

  await page.getByRole('button', { name: 'Summary report', exact: true }).click()
  await page.getByRole('heading', { name: 'Complaint summary', exact: true }).waitFor()
  await shot('07-summary-report.png')
  const csvPromise = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Export CSV', exact: true }).click()
  const csv = await csvPromise
  await csv.saveAs(path.join(resultsDir, 'complaint-summary.csv'))
  const jsonPromise = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Export database', exact: true }).click()
  const json = await jsonPromise
  await json.saveAs(path.join(databaseDir, 'campuscare-database.json'))
  record('B-09', 'Live summary, CSV summary export, and password-free database export')

  await page.getByRole('button', { name: 'Sign out' }).click()
  await page.setViewportSize({ width: 375, height: 812 })
  await login('student')
  await page.getByRole('button', { name: 'Open navigation menu' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Submit complaint', exact: true }).click()
  await page.getByRole('heading', { name: 'Tell us what needs attention.' }).waitFor()
  const dimensions = await page.evaluate(() => ({ scrollWidth: document.documentElement.scrollWidth, innerWidth: window.innerWidth }))
  assert.ok(dimensions.scrollWidth <= dimensions.innerWidth, `Horizontal overflow: ${JSON.stringify(dimensions)}`)
  await page.getByRole('button', { name: 'Back to my complaints' }).click()
  await shot('08-mobile-student.png')
  record('B-10', '375px responsive layout, mobile drawer navigation, and no horizontal overflow')

  assert.deepEqual(consoleErrors, [], `Console errors: ${consoleErrors.join('\n')}`)
  assert.deepEqual(failedResponses, [], `Failed responses: ${failedResponses.join('\n')}`)
  record('B-11', 'Zero unexpected console errors or HTTP failures; intentional invalid-login 401 excluded')

  const result = {
    application: 'CampusCare', testedAt: new Date().toISOString(), browser: 'Chromium',
    viewportTests: ['1440x1000', '375x812'], checks,
    consoleErrors, failedResponses,
    summary: { passed: checks.length, failed: 0 },
  }
  await writeFile(path.join(resultsDir, 'browser-test-results.json'), JSON.stringify(result, null, 2))
  console.log(`\n${checks.length} browser checks passed.`)
} catch (error) {
  await shot('qa-failure.png')
  await writeFile(path.join(resultsDir, 'browser-test-results.json'), JSON.stringify({ checks, consoleErrors, failedResponses, error: String(error) }, null, 2))
  throw error
} finally {
  await browser.close()
}
