import { jsPDF } from "jspdf";
import { mkdirSync, writeFileSync } from "fs";
import { join } from "path";

const outDir = join(process.env.HOME, "Desktop", "compliance-test-data");
mkdirSync(outDir, { recursive: true });

const years = [
  {
    file: "Year1-Audit-Report.pdf",
    pages: [
      "Access Control Review — Year 1\nPrivileged access review of 45 admin accounts. Critical risk. Penalty of INR 5,00,000 levied by regulator.",
      "Data Privacy Assessment — Year 1\nPersonal data processing audit. High severity. GDPR gaps. Fine of INR 12,00,000 issued.",
      "Third-Party Risk Review — Year 1\nVendor risk assessment of 45 suppliers. Medium severity. Due diligence gaps. Penalty of INR 3,00,000.",
    ]
  },
  {
    file: "Year2-Audit-Report.pdf",
    pages: [
      "Access Control Review — Year 2\nPrivileged access controls partially remediated. Critical severity. Penalty increased to INR 12,00,000.",
      "Data Privacy Assessment — Year 2\nGDPR audit findings. High severity. Data protection gaps remain. Fine of INR 8,00,000 imposed.",
      "Cloud Security Audit — Year 2\nAWS S3 bucket misconfiguration detected. Critical risk. Cyber regulator issued penalty of INR 15,00,000.",
    ]
  },
  {
    file: "Year3-Audit-Report.pdf",
    pages: [
      "Access Control Review — Year 3\nPrivileged access controls reviewed. Critical. Severe breach found. Penalty now INR 45,00,000 with escalation.",
      "Cloud Security Audit — Year 3\nAWS S3 bucket misconfiguration. Critical severity. Public exposure continues. Penalty increased to INR 25,00,000.",
      "Data Privacy Assessment — Year 3\nGDPR audit findings. Resolved. Data protection gaps fully closed. No penalties this year.",
    ]
  }
];

for (const { file, pages } of years) {
  const doc = new jsPDF();
  pages.forEach((text, i) => {
    if (i > 0) doc.addPage();
    doc.setFontSize(11);
    const lines = doc.splitTextToSize(text, 180);
    doc.text(lines, 15, 20);
  });
  const path = join(outDir, file);
  doc.save(path);
  console.log("✅ " + path);
}
console.log("");
console.log("📂 Test files at: " + outDir);
