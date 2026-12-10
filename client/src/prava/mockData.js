// shortcut: all screens under /app read this mock data, swap each export for an API call when wiring the real backend
export const business = {
  name: "Sharma Textiles Pvt Ltd",
  gstin: "27AAKCS4821M1ZP",
  address: "14 Kalbadevi Road, Mumbai, Maharashtra 400002",
  owner: "Rohan Sharma",
  initials: "RS",
};

export const heroStats = {
  monthlyRevenue: 842300,
  revenueChange: 12.4,
  gstDue: 61420,
  gstDueDate: "2026-12-20",
};

export const revenueTrend = [
  { month: "Jul", revenue: 512000 },
  { month: "Aug", revenue: 598400 },
  { month: "Sep", revenue: 571900 },
  { month: "Oct", revenue: 689200 },
  { month: "Nov", revenue: 749600 },
  { month: "Dec", revenue: 842300 },
];

export const expenses = [
  { name: "Stock", value: 269850 },
  { name: "Salaries", value: 124550 },
  { name: "Rent and power", value: 72650 },
  { name: "Transport", value: 31240 },
  { name: "Other", value: 20650 },
];

export const clients = ["Mehta Dyes", "Kapoor Garments", "Nirmal Yarn Co", "Shree Transport", "Arora Exports", "Patel Fabrics"];

export const invoices = [
  { id: "INV-2041", client: "Mehta Dyes", date: "2026-12-02", amount: 118000, status: "Pending" },
  { id: "INV-2040", client: "Kapoor Garments", date: "2026-11-28", amount: 236900, status: "Paid" },
  { id: "INV-2039", client: "Arora Exports", date: "2026-11-21", amount: 94400, status: "Overdue" },
  { id: "INV-2038", client: "Patel Fabrics", date: "2026-11-18", amount: 57820, status: "Paid" },
  { id: "INV-2037", client: "Mehta Dyes", date: "2026-11-09", amount: 141600, status: "Overdue" },
  { id: "INV-2036", client: "Nirmal Yarn Co", date: "2026-11-03", amount: 33040, status: "Paid" },
  { id: "INV-2035", client: "Kapoor Garments", date: "2026-10-27", amount: 188800, status: "Pending" },
  { id: "INV-2034", client: "Shree Transport", date: "2026-10-19", amount: 12980, status: "Draft" },
];

export const filings = [
  { id: "f1", type: "GST", name: "GSTR-1", period: "November 2026", due: "2026-12-11", status: "Due soon" },
  { id: "f2", type: "TDS", name: "TDS payment", period: "November 2026", due: "2026-12-07", status: "Overdue" },
  { id: "f3", type: "ITR", name: "Advance tax, third instalment", period: "FY 2026-27", due: "2026-12-15", status: "Due soon" },
  { id: "f4", type: "GST", name: "GSTR-3B", period: "November 2026", due: "2026-12-20", status: "Due soon" },
  { id: "f5", type: "GST", name: "GSTR-1", period: "October 2026", due: "2026-11-11", status: "Filed" },
  { id: "f6", type: "GST", name: "GSTR-3B", period: "October 2026", due: "2026-11-20", status: "Filed" },
  { id: "f7", type: "TDS", name: "TDS return, Q3", period: "Oct to Dec 2026", due: "2027-01-31", status: "Upcoming" },
  { id: "f8", type: "GST", name: "GSTR-1", period: "December 2026", due: "2027-01-11", status: "Upcoming" },
];

export const activity = [
  { id: "a1", date: "2026-12-09", description: "Payment received from Kapoor Garments", amount: 236900, status: "Paid" },
  { id: "a2", date: "2026-12-08", description: "Bill from Nirmal Yarn Co read by Prava", amount: -64250, status: "Matched" },
  { id: "a3", date: "2026-12-06", description: "Invoice INV-2041 sent to Mehta Dyes", amount: 118000, status: "Pending" },
  { id: "a4", date: "2026-12-05", description: "TDS payment for November missed", amount: -18400, status: "Overdue" },
  { id: "a5", date: "2026-12-03", description: "Diesel bill from Shree Transport", amount: -12480, status: "Matched" },
];

export const documents = [
  { id: "d1", name: "Nirmal_Yarn_bill_8812.pdf", type: "PDF", date: "2026-12-08", amount: 64250 },
  { id: "d2", name: "Shree_Transport_diesel.jpg", type: "Image", date: "2026-12-03", amount: 12480 },
  { id: "d3", name: "Electricity_Nov_2026.pdf", type: "PDF", date: "2026-12-01", amount: 38210 },
  { id: "d4", name: "Shop_rent_December.pdf", type: "PDF", date: "2026-12-01", amount: 34440 },
  { id: "d5", name: "Courier_receipt_4471.png", type: "Image", date: "2026-11-29", amount: 1180 },
  { id: "d6", name: "Packing_material_bill.pdf", type: "PDF", date: "2026-11-26", amount: 8968 },
];

export const suggestedPrompts = ["What's due this month?", "Summarize my expenses", "Who owes me money?", "How much GST do I pay?"];

export const assistantReplies = {
  due: "Three filings are due this month: GSTR-1 for November by 11 Dec, advance tax by 15 Dec, and GSTR-3B by 20 Dec. Your November TDS payment is already overdue, so pay it first to stop interest from adding up.",
  expense: "You spent ₹5,18,940 in December. Stock is the largest share at ₹2,69,850 (52%), then salaries at ₹1,24,550. Spending is 4% higher than November, mostly from stock.",
  owe: "4 invoices are unpaid, worth ₹5,42,800 in total. Two are overdue: INV-2039 from Arora Exports (₹94,400) and INV-2037 from Mehta Dyes (₹1,41,600).",
  gst: "Your GST payable for November is ₹61,420 after input tax credit of ₹42,180. It is due with GSTR-3B on 20 Dec.",
  fallback: "I can answer questions about your invoices, bills, GST and deadlines. Try asking what is due this month or who owes you money.",
};

export const notificationSettings = [
  { id: "deadlines", label: "Filing deadlines", hint: "7 days and 1 day before each due date", on: true },
  { id: "payments", label: "Payments received", hint: "When a client pays an invoice", on: true },
  { id: "overdue", label: "Overdue invoices", hint: "A weekly list of unpaid invoices", on: true },
  { id: "ai", label: "Bills read by Prava", hint: "When an uploaded bill is ready to check", on: false },
];
