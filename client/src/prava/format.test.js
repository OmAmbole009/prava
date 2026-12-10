import { describe, expect, it } from "vitest";
import { complianceScore, daysUntil, inrParts } from "./format";

describe("prava format helpers", () => {
  it("splits rupees into whole and faded decimals with Indian grouping", () => {
    expect(inrParts(375928)).toEqual(["₹3,75,928", ".00"]);
  });
  it("scores filings by the share not overdue", () => {
    expect(complianceScore([{ status: "Filed" }, { status: "Overdue" }, { status: "Due soon" }, { status: "Filed" }])).toBe(75);
    expect(complianceScore([])).toBe(100);
  });
  it("counts whole days to a due date", () => {
    const today = new Date(2026, 11, 10);
    expect(daysUntil("2026-12-20", today)).toBe(10);
    expect(daysUntil("2026-12-07", today)).toBe(-3);
  });
});
