import { jsPDF } from 'jspdf';

export interface DashboardExportData {
  branch: string;
  role: string;
  generatedBy: string;
  generatedAt: string;
  stats: {
    totalCustomers: number;
    domesticCustomers: number;
    commercialCustomers: number;
    activeCustomers: number;
    newCustomersToday: number;
    newConnections: number;
    pendingConnections: number;
    approvedConnectionsToday: number;
    rejectedConnections: number;
    totalRefills: number;
    pendingRefills: number;
    outForDeliveryRefills: number;
    deliveredRefillsToday: number;
    todayRevenue: number;
    monthlyRevenue: number;
    outstandingPayments: number;
    pendingInvoices: number;
    openComplaints: number;
    criticalComplaints: number;
    resolvedComplaintsToday: number;
    plasticRequests: number;
    plasticCollectedKg: number;
    plasticRevenue: number;
    activeDrivers: number;
    activeTechnicians: number;
    vehiclesOnRoute: number;
  };
}

/**
 * Generates and downloads a clean, professional Executive Dashboard PDF Summary.
 */
export function exportDashboardPDF(data: DashboardExportData): void {
  try {
    const doc = new jsPDF({
      orientation: 'p',
      unit: 'mm',
      format: 'a4',
    });

    const pageWidth = 210;
    const margin = 15;
    const printableWidth = pageWidth - 2 * margin;
    let currentY = 15;

    // Header bar
    doc.setFillColor(22, 163, 74); // #16A34A Green
    doc.rect(margin, currentY, printableWidth, 5, 'F');
    currentY += 10;

    // Branding
    doc.setTextColor(22, 163, 74);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(18);
    doc.text('AAZHYOR CLEANTECH PORTAL', margin, currentY);

    doc.setTextColor(100, 116, 139);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.text('EXECUTIVE ADMIN DASHBOARD OVERVIEW REPORT', margin, currentY + 5);

    doc.setTextColor(30, 41, 59);
    doc.setFontSize(9);
    doc.text(`Generated: ${data.generatedAt}`, pageWidth - margin, currentY, { align: 'right' });
    doc.text(`Branch: ${data.branch}`, pageWidth - margin, currentY + 5, { align: 'right' });
    doc.text(`View Role: ${data.role}`, pageWidth - margin, currentY + 10, { align: 'right' });

    currentY += 18;

    // Divider
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.4);
    doc.line(margin, currentY, pageWidth - margin, currentY);
    currentY += 8;

    // Section 1: Financial & Revenue Metrics
    doc.setFillColor(248, 250, 252);
    doc.rect(margin, currentY, printableWidth, 32, 'F');
    doc.rect(margin, currentY, printableWidth, 32, 'S');

    doc.setTextColor(22, 163, 74);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.text('1. FINANCIAL OVERVIEW & REVENUE SNAPSHOT', margin + 5, currentY + 7);

    doc.setFontSize(9);
    doc.setTextColor(30, 41, 59);
    doc.text(`Today's Revenue: INR ${data.stats.todayRevenue.toLocaleString('en-IN')}`, margin + 5, currentY + 15);
    doc.text(`Monthly Revenue: INR ${data.stats.monthlyRevenue.toLocaleString('en-IN')}`, margin + 5, currentY + 22);

    doc.text(`Outstanding Payments: INR ${data.stats.outstandingPayments.toLocaleString('en-IN')}`, margin + 95, currentY + 15);
    doc.text(`Pending Invoices: ${data.stats.pendingInvoices} Invoices`, margin + 95, currentY + 22);

    currentY += 38;

    // Section 2: Customer & Connection Metrics
    doc.setFillColor(248, 250, 252);
    doc.rect(margin, currentY, printableWidth, 38, 'F');
    doc.rect(margin, currentY, printableWidth, 38, 'S');

    doc.setTextColor(22, 163, 74);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.text('2. CUSTOMER & LPG CONNECTION METRICS', margin + 5, currentY + 7);

    doc.setFontSize(9);
    doc.setTextColor(30, 41, 59);
    doc.text(`Total Registered Customers: ${data.stats.totalCustomers}`, margin + 5, currentY + 15);
    doc.text(`Domestic Customers: ${data.stats.domesticCustomers}`, margin + 5, currentY + 21);
    doc.text(`Commercial Customers: ${data.stats.commercialCustomers}`, margin + 5, currentY + 27);
    doc.text(`New Registrations Today: +${data.stats.newCustomersToday}`, margin + 5, currentY + 33);

    doc.text(`New Connection Applications: ${data.stats.newConnections}`, margin + 95, currentY + 15);
    doc.text(`Pending Review Applications: ${data.stats.pendingConnections}`, margin + 95, currentY + 21);
    doc.text(`Approved Today: ${data.stats.approvedConnectionsToday}`, margin + 95, currentY + 27);
    doc.text(`Rejected Applications: ${data.stats.rejectedConnections}`, margin + 95, currentY + 33);

    currentY += 44;

    // Section 3: Operations & Refill Logistics
    doc.setFillColor(248, 250, 252);
    doc.rect(margin, currentY, printableWidth, 38, 'F');
    doc.rect(margin, currentY, printableWidth, 38, 'S');

    doc.setTextColor(22, 163, 74);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.text('3. LPG REFILL LOGISTICS & FIELD OPERATIONS', margin + 5, currentY + 7);

    doc.setFontSize(9);
    doc.setTextColor(30, 41, 59);
    doc.text(`Total Refill Requests: ${data.stats.totalRefills}`, margin + 5, currentY + 15);
    doc.text(`Pending Refill Orders: ${data.stats.pendingRefills}`, margin + 5, currentY + 21);
    doc.text(`Out for Delivery: ${data.stats.outForDeliveryRefills}`, margin + 5, currentY + 27);
    doc.text(`Delivered Today: ${data.stats.deliveredRefillsToday}`, margin + 5, currentY + 33);

    doc.text(`Active Delivery Executives: ${data.stats.activeDrivers}`, margin + 95, currentY + 15);
    doc.text(`Active Field Technicians: ${data.stats.activeTechnicians}`, margin + 95, currentY + 21);
    doc.text(`Vehicles on Route: ${data.stats.vehiclesOnRoute}`, margin + 95, currentY + 27);

    currentY += 44;

    // Section 4: Plastic Collection & Support Desk
    doc.setFillColor(248, 250, 252);
    doc.rect(margin, currentY, printableWidth, 35, 'F');
    doc.rect(margin, currentY, printableWidth, 35, 'S');

    doc.setTextColor(22, 163, 74);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.text('4. PLASTIC RECLAMATION & CUSTOMER SUPPORT DESK', margin + 5, currentY + 7);

    doc.setFontSize(9);
    doc.setTextColor(30, 41, 59);
    doc.text(`Plastic Collection Requests: ${data.stats.plasticRequests}`, margin + 5, currentY + 15);
    doc.text(`Total Weight Collected: ${data.stats.plasticCollectedKg} Kg`, margin + 5, currentY + 21);
    doc.text(`Plastic Revenue: INR ${data.stats.plasticRevenue.toLocaleString('en-IN')}`, margin + 5, currentY + 27);

    doc.text(`Open Complaints: ${data.stats.openComplaints}`, margin + 95, currentY + 15);
    doc.text(`Critical Complaints: ${data.stats.criticalComplaints}`, margin + 95, currentY + 21);
    doc.text(`Resolved Today: ${data.stats.resolvedComplaintsToday}`, margin + 95, currentY + 27);

    currentY += 45;

    // Signatory footer
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text('This executive summary report is automatically compiled by Aazhyor Admin Portal System Engine.', margin, currentY);
    doc.text('Confidential - Proprietary Internal Record', pageWidth - margin, currentY, { align: 'right' });

    doc.save(`Aazhyor_Dashboard_Overview_${data.branch.replace(/\s+/g, '_')}.pdf`);
  } catch (err) {
    console.error("PDF Export failed:", err);
    alert("Could not generate PDF export. Please try again.");
  }
}

/**
 * Exports Dashboard Overview metrics to a downloadable CSV File.
 */
export function exportDashboardCSV(data: DashboardExportData): void {
  try {
    const rows = [
      ["Aazhyor Admin Dashboard Overview Report"],
      ["Branch", data.branch],
      ["Role View", data.role],
      ["Generated By", data.generatedBy],
      ["Generated At", data.generatedAt],
      [""],
      ["Category", "Metric", "Value"],
      ["Financial", "Today's Revenue (INR)", data.stats.todayRevenue],
      ["Financial", "Monthly Revenue (INR)", data.stats.monthlyRevenue],
      ["Financial", "Outstanding Payments (INR)", data.stats.outstandingPayments],
      ["Financial", "Pending Invoices Count", data.stats.pendingInvoices],
      ["Customers", "Total Customers", data.stats.totalCustomers],
      ["Customers", "Domestic Customers", data.stats.domesticCustomers],
      ["Customers", "Commercial Customers", data.stats.commercialCustomers],
      ["Customers", "Active Customers", data.stats.activeCustomers],
      ["Customers", "New Customers Today", data.stats.newCustomersToday],
      ["Connections", "New Connection Applications", data.stats.newConnections],
      ["Connections", "Pending Applications", data.stats.pendingConnections],
      ["Connections", "Approved Today", data.stats.approvedConnectionsToday],
      ["Connections", "Rejected Applications", data.stats.rejectedConnections],
      ["Refills", "Total Refill Requests", data.stats.totalRefills],
      ["Refills", "Pending Refills", data.stats.pendingRefills],
      ["Refills", "Out for Delivery", data.stats.outForDeliveryRefills],
      ["Refills", "Delivered Today", data.stats.deliveredRefillsToday],
      ["Support", "Open Complaints", data.stats.openComplaints],
      ["Support", "Critical Complaints", data.stats.criticalComplaints],
      ["Support", "Complaints Resolved Today", data.stats.resolvedComplaintsToday],
      ["Plastic Collection", "Collection Requests", data.stats.plasticRequests],
      ["Plastic Collection", "Plastic Collected (Kg)", data.stats.plasticCollectedKg],
      ["Plastic Collection", "Plastic Revenue (INR)", data.stats.plasticRevenue],
      ["Operations", "Active Delivery Executives", data.stats.activeDrivers],
      ["Operations", "Active Technicians", data.stats.activeTechnicians],
      ["Operations", "Vehicles on Route", data.stats.vehiclesOnRoute],
    ];

    const csvContent = "data:text/csv;charset=utf-8," + rows.map(e => e.map(cell => `"${cell}"`).join(",")).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Aazhyor_Dashboard_Overview_${data.branch.replace(/\s+/g, '_')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  } catch (err) {
    console.error("CSV Export failed:", err);
    alert("Could not generate CSV export.");
  }
}
