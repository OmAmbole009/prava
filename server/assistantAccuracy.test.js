import { describe, expect, it } from "vitest";
import { summarizeInvoices } from "./assistant.js";
import { askCaCopilotRag } from "./caEngine.js";

describe("co-pilot accuracy", () => {
  it("precomputes totals per party so the model does not have to add them", () => {
    const bill = { invoiceType: "purchase", vendorName: "Alpha", month: "2026-11", totalMinor: 1180, taxableMinor: 1000, gstMinor: 180 };
    const text = summarizeInvoices([bill, bill], String);
    expect(text).toContain("purchase | Alpha: 2 document(s), total 2360, taxable 2000, GST 360");
  });

  it("does not answer a credit card or cash flow question with an unrelated rule", () => {
    expect(askCaCopilotRag("How do I get a credit card?").answer).not.toMatch(/BLOCKED/);
    expect(askCaCopilotRag("How can I improve cash flow?").answer).not.toMatch(/ILLEGAL/);
  });
});
