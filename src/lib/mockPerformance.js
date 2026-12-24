// Baked-in performance data so SLA/Performance panels always render.
// Replace with real CSV upload later — same shape.
export const mockPerformance = {
  tasks: [
    { taskId: "T-001", employee: "John Doe",     team: "Finance", severity: "Critical", status: "Closed", createdAt: "2026-10-20", resolvedAt: "2026-10-21", reopened: "No",  control: "Access Control",      daysToResolve: 1 },
    { taskId: "T-002", employee: "Jane Smith",   team: "Finance", severity: "High",     status: "Closed", createdAt: "2026-10-25", resolvedAt: "2026-10-27", reopened: "No",  control: "Data Privacy",         daysToResolve: 2 },
    { taskId: "T-003", employee: "Raj Kumar",    team: "Finance", severity: "Medium",   status: "Open",   createdAt: "2026-11-10", resolvedAt: null,          reopened: "No",  control: "Audit",                daysToResolve: null },
    { taskId: "T-004", employee: "Priya Nair",   team: "Finance", severity: "Critical", status: "Open",   createdAt: "2026-11-12", resolvedAt: null,          reopened: "Yes", control: "Penalty",              daysToResolve: null },
    { taskId: "T-005", employee: "Amit Patel",   team: "Legal",   severity: "Critical", status: "Closed", createdAt: "2026-10-15", resolvedAt: "2026-10-17", reopened: "No",  control: "License",              daysToResolve: 2 },
    { taskId: "T-006", employee: "Sneha Rao",    team: "Legal",   severity: "High",     status: "Open",   createdAt: "2026-11-08", resolvedAt: null,          reopened: "No",  control: "Regulatory Filing",    daysToResolve: null },
    { taskId: "T-007", employee: "Vikram Singh", team: "Legal",   severity: "High",     status: "Closed", createdAt: "2026-10-28", resolvedAt: "2026-11-02", reopened: "Yes", control: "Third-Party Risk",     daysToResolve: 5 },
    { taskId: "T-008", employee: "Meera Iyer",   team: "Legal",   severity: "Low",      status: "Closed", createdAt: "2026-11-01", resolvedAt: "2026-11-02", reopened: "No",  control: "Business Continuity",  daysToResolve: 1 },
    { taskId: "T-009", employee: "Arjun Reddy",  team: "IT",      severity: "Critical", status: "Closed", createdAt: "2026-10-22", resolvedAt: "2026-10-22", reopened: "No",  control: "Access Control",      daysToResolve: 0 },
    { taskId: "T-010", employee: "Kavya Menon",  team: "IT",      severity: "High",     status: "Open",   createdAt: "2026-11-10", resolvedAt: null,          reopened: "No",  control: "Data Privacy",         daysToResolve: null },
    { taskId: "T-011", employee: "Rohan Das",    team: "IT",      severity: "Medium",   status: "Closed", createdAt: "2026-10-30", resolvedAt: "2026-11-03", reopened: "No",  control: "Audit",                daysToResolve: 4 },
    { taskId: "T-012", employee: "Divya Shah",   team: "IT",      severity: "Critical", status: "Open",   createdAt: "2026-11-12", resolvedAt: null,          reopened: "Yes", control: "Penalty",              daysToResolve: null },
    { taskId: "T-013", employee: "Aarav Gupta",  team: "Finance", severity: "High",     status: "Closed", createdAt: "2026-11-03", resolvedAt: "2026-11-05", reopened: "No",  control: "Cyber Security",       daysToResolve: 2 },
    { taskId: "T-014", employee: "Isha Verma",   team: "Legal",   severity: "Medium",   status: "Open",   createdAt: "2026-11-09", resolvedAt: null,          reopened: "No",  control: "AI Governance",         daysToResolve: null },
    { taskId: "T-015", employee: "Karan Mehta",  team: "IT",      severity: "Low",      status: "Closed", createdAt: "2026-10-31", resolvedAt: "2026-11-01", reopened: "No",  control: "Business Continuity",  daysToResolve: 1 },
  ],
  slaHours: 72, // 3 days target
};

export default mockPerformance;
