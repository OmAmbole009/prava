import { describe, expect, it } from "vitest";
import { monthlyFlow, splitDecimals, topSuppliers } from "./dashboardFigures";

const row = (invoiceType, totalMinor, invoiceDate, vendorName) => ({ document: {}, extraction: { invoiceType, totalMinor, invoiceDate, vendorName } });

describe("dashboard figures", () => {
  it("buckets sales and purchases into the last six months", () => {
    const today = new Date(2026, 11, 10);
    const flow = monthlyFlow([row("sales", 500, "2026-12-02"), row("purchase", 200, "2026-12-05"), row("sales", 100, "2026-07-01"), row("sales", 999, "2026-01-01")], today);
    expect(flow).toHaveLength(6);
    expect(flow[0]).toMatchObject({ in: 100, out: 0 });
    expect(flow[5]).toMatchObject({ in: 500, out: 200, net: 300 });
  });

  it("ranks suppliers and folds the rest", () => {
    const { total, items } = topSuppliers([row("purchase", 60, "", "A"), row("purchase", 30, "", "B"), row("purchase", 6, "", "C"), row("purchase", 4, "", "D"), row("sales", 50, "", "X")], 2);
    expect(total).toBe(100);
    expect(items.map((i) => [i.name, i.share])).toEqual([["A", 60], ["B", 30], ["Everyone else", 10]]);
  });

  it("splits decimals off a formatted amount", () => {
    expect(splitDecimals("₹12,48,620.00")).toEqual(["₹12,48,620", ".00"]);
    expect(splitDecimals("₹0")).toEqual(["₹0", ""]);
  });
});
