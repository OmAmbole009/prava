const rupees = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
const rupeesExact = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", minimumFractionDigits: 2, maximumFractionDigits: 2 });
const day = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short" });
const dayYear = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" });

export const inr = (n) => rupees.format(n);
// splits "₹3,75,928.00" into whole and ".00" so the decimals can be faded
export const inrParts = (n) => {
  const s = rupeesExact.format(n);
  const i = s.lastIndexOf(".");
  return [s.slice(0, i), s.slice(i)];
};
export const shortDate = (iso) => day.format(new Date(`${iso}T00:00:00`));
export const longDate = (iso) => dayYear.format(new Date(`${iso}T00:00:00`));
// share of filings that are not overdue, as a whole percentage
export const complianceScore = (list) =>
  list.length ? Math.round((100 * list.filter((f) => f.status !== "Overdue").length) / list.length) : 100;
export const daysUntil = (iso, today = new Date()) => {
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  return Math.round((new Date(`${iso}T00:00:00`) - start) / 86400000);
};
