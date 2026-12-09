// Pure helpers that turn the documents list into the Dashboard's charts.
// Rows are what api.documents.list returns: { document, extraction }.

export function monthlyFlow(rows, today = new Date(), months = 6) {
  const buckets = Array.from({ length: months }, (_, i) => {
    const d = new Date(today.getFullYear(), today.getMonth() - (months - 1 - i), 1);
    return { key: `${d.getFullYear()}-${d.getMonth()}`, label: d.toLocaleString("en-IN", { month: "short" }), in: 0, out: 0 };
  });
  const byKey = new Map(buckets.map((b) => [b.key, b]));
  for (const { extraction: e } of rows || []) {
    if (!e?.invoiceDate || !e.totalMinor) continue;
    const d = new Date(e.invoiceDate);
    const bucket = byKey.get(`${d.getFullYear()}-${d.getMonth()}`);
    if (!bucket) continue;
    if (e.invoiceType === "sales") bucket.in += e.totalMinor;
    else if (e.invoiceType === "purchase") bucket.out += e.totalMinor;
  }
  return buckets.map(({ key, ...b }) => ({ ...b, net: b.in - b.out }));
}

export function topSuppliers(rows, limit = 3) {
  const totals = new Map();
  for (const { extraction: e } of rows || []) {
    if (e?.invoiceType !== "purchase" || !e.totalMinor) continue;
    const name = e.vendorName?.trim() || "Unnamed supplier";
    totals.set(name, (totals.get(name) || 0) + e.totalMinor);
  }
  const sorted = [...totals].sort((a, b) => b[1] - a[1]);
  const total = sorted.reduce((s, [, v]) => s + v, 0);
  const head = sorted.slice(0, limit).map(([name, amount]) => ({ name, amount }));
  const rest = sorted.slice(limit).reduce((s, [, v]) => s + v, 0);
  if (rest > 0) head.push({ name: "Everyone else", amount: rest });
  return { total, items: head.map((i) => ({ ...i, share: total ? Math.round((i.amount / total) * 100) : 0 })) };
}

// "₹12,48,620.00" -> ["₹12,48,620", ".00"], so the decimals can be dimmed
export function splitDecimals(formatted) {
  const m = /^(.*?)([.,]\d{1,2})$/.exec(formatted);
  return m ? [m[1], m[2]] : [formatted, ""];
}
