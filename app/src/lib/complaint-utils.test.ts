import { describe, expect, it } from 'vitest'
import { calculateSummary, complaintsToCsv, filterComplaints, validateComplaint } from './complaint-utils'
import type { Complaint, ComplaintDraft } from '@/types'

const validDraft: ComplaintDraft = {
  title: 'Broken lab computer',
  category: 'Laboratory',
  location: 'Software Lab 2',
  description: 'The computer at desk eight does not start when the power button is pressed.',
  priority: 'High',
}

function complaint(overrides: Partial<Complaint> = {}): Complaint {
  return {
    id: 'CC-2026-001', studentId: 'USR-STU-001', studentName: 'Alina Yaqqoob', registrationNo: 'FA23-BSE-013',
    title: 'Broken lab computer', category: 'Laboratory', location: 'Software Lab 2',
    description: validDraft.description, priority: 'High', status: 'Submitted',
    createdAt: '2026-12-10T09:00:00.000Z', updatedAt: '2026-12-10T09:00:00.000Z', ...overrides,
  }
}

describe('CampusCare functional test cases', () => {
  it('TC-01 accepts a complete and valid complaint', () => {
    expect(validateComplaint(validDraft)).toEqual({})
  })

  it('TC-02 negative test rejects an incomplete complaint with clear field errors', () => {
    const errors = validateComplaint({ title: 'Fan', category: '', location: '', description: 'Too short', priority: 'Medium' })
    expect(errors.title).toBeTruthy()
    expect(errors.category).toBeTruthy()
    expect(errors.location).toBeTruthy()
    expect(errors.description).toContain('at least 20')
  })

  it('TC-03 calculates the complaint summary by status', () => {
    const summary = calculateSummary([
      complaint(), complaint({ id: 'CC-2026-002', status: 'In Progress' }),
      complaint({ id: 'CC-2026-003', status: 'Resolved' }), complaint({ id: 'CC-2026-004', status: 'Resolved' }),
    ])
    expect(summary).toEqual({ total: 4, submitted: 1, inProgress: 1, resolved: 2, rejected: 0 })
  })

  it('TC-04 filters records using search, status, and category', () => {
    const records = [complaint(), complaint({ id: 'CC-2026-002', title: 'Wi-Fi outage', category: 'Internet', status: 'Resolved' })]
    expect(filterComplaints(records, 'wi-fi', 'Resolved', 'Internet').map((item) => item.id)).toEqual(['CC-2026-002'])
    expect(filterComplaints(records, 'lab', 'Submitted', 'Laboratory')).toHaveLength(1)
    expect(filterComplaints(records, 'missing', 'All')).toHaveLength(0)
  })

  it('TC-05 exports valid CSV and escapes spreadsheet special characters', () => {
    const csv = complaintsToCsv([complaint({ title: 'Broken "lab" computer, desk 8' })])
    expect(csv.split('\r\n')).toHaveLength(2)
    expect(csv).toContain('"Broken ""lab"" computer, desk 8"')
    expect(csv).toContain('CC-2026-001')
  })
})
