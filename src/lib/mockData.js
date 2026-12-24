// Temporary mock data — toggle USE_MOCKS in App.jsx
// Delete this file + the import in App.jsx before final sign-off.

export const mockAligned = [
  { control: 'Access Control', topic: 'privileged_access', pageY1: 12, pageY2: 15, pageY3: 18,
    amountY1: 500000, amountY2: 800000, amountY3: 1200000,
    severityY1: 'Medium', severityY2: 'High', severityY3: 'Critical',
    trend: 'Escalated', sources: [] },
  { control: 'Data Privacy', topic: 'pii_handling', pageY1: 25, pageY2: '—', pageY3: 30,
    amountY1: 300000, amountY2: 0, amountY3: 450000,
    severityY1: 'High', severityY2: 'None', severityY3: 'High',
    trend: 'Matched', sources: [] },
  { control: 'License', topic: 'renewal_2024', pageY1: '—', pageY2: '—', pageY3: 42,
    amountY1: 0, amountY2: 0, amountY3: 1500000,
    severityY1: 'None', severityY2: 'None', severityY3: 'Critical',
    trend: 'New in Year 3', sources: [] },
  { control: 'Audit', topic: 'finding_closure', pageY1: 8, pageY2: 10, pageY3: '—',
    amountY1: 200000, amountY2: 200000, amountY3: 0,
    severityY1: 'Medium', severityY2: 'Medium', severityY3: 'None',
    trend: 'Resolved', sources: [] },
  { control: 'Penalty', topic: 'late_filing', pageY1: 55, pageY2: 60, pageY3: 65,
    amountY1: 100000, amountY2: 100000, amountY3: 100000,
    severityY1: 'Low', severityY2: 'Low', severityY3: 'Low',
    trend: 'Consistent', sources: [] },
];

export const mockTasks = [
  { employee: 'John Doe',    team: 'Finance', severity: 'Critical', status: 'Closed', createdAt: '2025-01-05', resolvedAt: '2025-01-06', reopened: 'No', taskId: 'T-001', control: 'Access Control' },
  { employee: 'Jane Smith',  team: 'Finance', severity: 'High',     status: 'Closed', createdAt: '2025-01-07', resolvedAt: '2025-01-09', reopened: 'No', taskId: 'T-002', control: 'Data Privacy' },
  { employee: 'Raj Kumar',   team: 'Finance', severity: 'Medium',   status: 'Open',   createdAt: '2025-01-10', resolvedAt: null,         reopened: 'No', taskId: 'T-003', control: 'Audit' },
  { employee: 'Amit Patel',  team: 'Legal',   severity: 'Critical', status: 'Closed', createdAt: '2025-01-02', resolvedAt: '2025-01-04', reopened: 'No', taskId: 'T-005', control: 'License' },
  { employee: 'Sneha Rao',   team: 'Legal',   severity: 'High',     status: 'Open',   createdAt: '2025-01-08', resolvedAt: null,         reopened: 'No', taskId: 'T-006', control: 'Regulatory Filing' },
  { employee: 'Arjun Reddy', team: 'IT',      severity: 'Critical', status: 'Closed', createdAt: '2025-01-03', resolvedAt: '2025-01-03', reopened: 'No', taskId: 'T-009', control: 'Access Control' },
  { employee: 'Kavya Menon', team: 'IT',      severity: 'High',     status: 'Open',   createdAt: '2025-01-12', resolvedAt: null,         reopened: 'No', taskId: 'T-010', control: 'Data Privacy' },
];
