// Rich mock data — 15 records with full schema
export const mockAligned = [
  { control: "Penalty", topic: "regulatory_fine", pageY1: 1, pageY2: 1, pageY3: 1,
    amountY1: 500000, amountY2: 1200000, amountY3: 4500000,
    severityY1: "High", severityY2: "High", severityY3: "Critical", trend: "Escalated",
    sources: [
      { year: "Year 1", page: 1, control: "Penalty", severity: "High", isRisk: true, summary: "Regulatory fine of INR 5,00,000 paid to SEBI for late filing." },
      { year: "Year 2", page: 1, control: "Penalty", severity: "High", isRisk: true, summary: "Regulatory fine of INR 12,00,000 paid to SEBI. Penalty escalated to CFO." },
      { year: "Year 3", page: 1, control: "Penalty", severity: "Critical", isRisk: true, summary: "Regulatory fine of INR 45,00,000 paid to SEBI. Penalty escalated to board." }
    ]
  },
  { control: "Access Control", topic: "privileged_access", pageY1: 1, pageY2: 1, pageY3: 1,
    amountY1: 0, amountY2: 0, amountY3: 0,
    severityY1: "Medium", severityY2: "Medium", severityY3: "Critical", trend: "Escalated",
    sources: [
      { year: "Year 1", page: 1, control: "Access Control", severity: "Medium", isRisk: false, summary: "45 admin accounts reviewed. No violations found." },
      { year: "Year 2", page: 1, control: "Access Control", severity: "Medium", isRisk: false, summary: "48 accounts reviewed. Two had expired credentials - rectified." },
      { year: "Year 3", page: 1, control: "Access Control", severity: "Critical", isRisk: true, summary: "Critical gap identified: 8 privileged accounts no review for 6 months." }
    ]
  },
  { control: "Data Privacy", topic: "pii", pageY1: 1, pageY2: 1, pageY3: 1,
    amountY1: 0, amountY2: 0, amountY3: 0,
    severityY1: "Low", severityY2: "Low", severityY3: "High", trend: "Consistent",
    sources: [
      { year: "Year 1", page: 1, control: "Data Privacy", severity: "Low", isRisk: false, summary: "GDPR compliance verified. DPO assigned." },
      { year: "Year 2", page: 1, control: "Data Privacy", severity: "Low", isRisk: false, summary: "GDPR and DPDP compliance verified." },
      { year: "Year 3", page: 1, control: "Data Privacy", severity: "High", isRisk: true, summary: "DPIA required for new AI system. GDPR compliance under review." }
    ]
  },
  { control: "Audit", topic: "internal_audit", pageY1: 1, pageY2: 1, pageY3: 1,
    amountY1: 0, amountY2: 0, amountY3: 0,
    severityY1: "Low", severityY2: "Medium", severityY3: "High", trend: "Escalated",
    sources: [
      { year: "Year 1", page: 1, control: "Audit", severity: "Low", isRisk: false, summary: "12 findings documented, 8 resolved." },
      { year: "Year 2", page: 1, control: "Audit", severity: "Medium", isRisk: false, summary: "15 findings documented, 9 resolved, 6 pending." },
      { year: "Year 3", page: 1, control: "Audit", severity: "High", isRisk: true, summary: "21 findings documented, 11 resolved, 10 pending. Escalation risk high." }
    ]
  },
  { control: "License", topic: "software_license", pageY1: 1, pageY2: 1, pageY3: 1,
    amountY1: 0, amountY2: 0, amountY3: 2500000,
    severityY1: "None", severityY2: "None", severityY3: "High", trend: "New in Year 3",
    sources: [
      { year: "Year 3", page: 1, control: "License", severity: "High", isRisk: true, summary: "Software license non-compliance. Penalty risk INR 25,00,000." }
    ]
  },
  { control: "Regulatory Filing", topic: "mca_filing", pageY1: 1, pageY2: 1, pageY3: 1,
    amountY1: 0, amountY2: 0, amountY3: 800000,
    severityY1: "Low", severityY2: "Medium", severityY3: "High", trend: "Escalated",
    sources: [
      { year: "Year 1", page: 1, control: "Regulatory Filing", severity: "Low", isRisk: false, summary: "Registration with MCA complete." },
      { year: "Year 2", page: 1, control: "Regulatory Filing", severity: "Medium", isRisk: false, summary: "New MCA filing requirement identified. Deadline 2024-12-15." },
      { year: "Year 3", page: 1, control: "Regulatory Filing", severity: "High", isRisk: true, summary: "MCA filing deadline missed. Penalty INR 8,00,000." }
    ]
  },
  { control: "Third-Party Risk", topic: "vendor", pageY1: 1, pageY2: 1, pageY3: 1,
    amountY1: 0, amountY2: 0, amountY3: 0,
    severityY1: "Medium", severityY2: "High", severityY3: "Critical", trend: "Escalated",
    sources: [
      { year: "Year 1", page: 1, control: "Third-Party Risk", severity: "Medium", isRisk: true, summary: "22 suppliers assessed. 3 flagged high-risk." },
      { year: "Year 2", page: 1, control: "Third-Party Risk", severity: "High", isRisk: true, summary: "28 suppliers. 5 high-risk. 2 vendors terminated." },
      { year: "Year 3", page: 1, control: "Third-Party Risk", severity: "Critical", isRisk: true, summary: "35 suppliers. 9 high-risk. 4 terminated. Third-party breach reported." }
    ]
  },
  { control: "Business Continuity", topic: "bcp_dr", pageY1: 1, pageY2: 1, pageY3: 1,
    amountY1: 0, amountY2: 0, amountY3: 0,
    severityY1: "Low", severityY2: "High", severityY3: "Critical", trend: "Escalated",
    sources: [
      { year: "Year 1", page: 1, control: "Business Continuity", severity: "Low", isRisk: false, summary: "BCP testing conducted. DR drill executed successfully." },
      { year: "Year 2", page: 1, control: "Business Continuity", severity: "High", isRisk: true, summary: "BCP tested twice. DR drill failed on first attempt." },
      { year: "Year 3", page: 1, control: "Business Continuity", severity: "Critical", isRisk: true, summary: "BCP testing failed. DR drill failed twice. Continuity risk critical." }
    ]
  },
  { control: "AI Governance", topic: "ai_framework", pageY1: 0, pageY2: 0, pageY3: 1,
    amountY1: 0, amountY2: 0, amountY3: 0,
    severityY1: "None", severityY2: "None", severityY3: "High", trend: "New in Year 3",
    sources: [
      { year: "Year 3", page: 1, control: "AI Governance", severity: "High", isRisk: true, summary: "AI governance framework newly introduced. Risk assessment required." }
    ]
  }
];
