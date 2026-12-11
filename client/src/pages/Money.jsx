import DashboardLayout from "@/components/DashboardLayout";
import { TiltCard } from "@/components/TiltCard";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { formatMinorAmount } from "@shared/locale";
import {
  AlertCircle,
  AlertTriangle,
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  Calculator,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Coins,
  FileText,
  HelpCircle,
  Info,
  Landmark,
  Plus,
  Receipt,
  ShieldAlert,
  MessagesSquare,
  TrendingDown,
  TrendingUp,
  User,
  Users,
  Wallet,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { useLocation } from "wouter";

function formatMinor(minor, currency, locale) {
  return formatMinorAmount(minor, currency, locale);
}

// ─── Interactive TDS Calculator Tool ─────────────────────────────────────────
function TdsCalculatorWidget({ currency, locale }) {
  const [amount, setAmount] = useState("");
  const [serviceType, setServiceType] = useState("194J_tech");
  const [hasPan, setHasPan] = useState(true);

  const parsedAmount = parseFloat(amount) || 0;

  // Rate rules
  const rates = {
    "194C_ind": { section: "194C", rate: 1, label: "Contractor / Freelancer (Individual)", threshold: 30000 },
    "194C_co": { section: "194C", rate: 2, label: "Contractor / Transport / Agency (Company)", threshold: 30000 },
    "194J_prof": { section: "194J", rate: 10, label: "CA, Lawyer, Doctor, Consultant", threshold: 30000 },
    "194J_tech": { section: "194J", rate: 2, label: "Software, IT, Technical & Cloud Services", threshold: 30000 },
    "194I_rent": { section: "194I", rate: 10, label: "Office / Commercial Property Rent", threshold: 240000 },
  };

  const selectedRule = rates[serviceType] || rates["194J_tech"];
  const effectiveRate = !hasPan ? 20 : selectedRule.rate;
  const isApplicable = parsedAmount > selectedRule.threshold;
  const tdsAmount = isApplicable ? Math.round((parsedAmount * effectiveRate) / 100) : 0;
  const netPayable = parsedAmount - tdsAmount;

  return (
    <div className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#07090E] p-6 shadow-[0_4px_24px_rgba(0,0,0,0.6)]">
      <div className="absolute inset-x-0 -top-px h-px bg-white/[0.03]" />
      <div className="flex items-center gap-2.5">
        <span className="flex size-8 items-center justify-center rounded-xl bg-sky-500/10 text-sky-400 border border-sky-500/20">
          <Calculator className="size-4" />
        </span>
        <div>
          <h3 className="text-sm font-semibold text-white">TDS calculator</h3>
          <p className="text-xs text-slate-400">
            Enter a bill to see how much to pay the supplier and how much tax to hold back.
          </p>
        </div>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-3">
        <div>
          <label className="text-xs font-semibold text-muted-foreground">Bill amount (₹)</label>
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="e.g. 50000"
            className="mt-1.5 w-full rounded-xl border border-border bg-background px-3 py-2 text-xs font-semibold text-foreground outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div>
          <label className="text-xs font-semibold text-muted-foreground">Type of work</label>
          <select
            value={serviceType}
            onChange={(e) => setServiceType(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-border bg-background px-3 py-2 text-xs font-semibold text-foreground outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="194J_tech">Software / Cloud / Technical (2% TDS)</option>
            <option value="194J_prof">CA, Lawyer, Consultant (10% TDS)</option>
            <option value="194C_ind">Individual Contractor / Labour (1% TDS)</option>
            <option value="194C_co">Company Contractor / Transport (2% TDS)</option>
            <option value="194I_rent">Office Rent (10% TDS)</option>
          </select>
        </div>

        <div>
          <label className="text-xs font-semibold text-muted-foreground">Supplier has a PAN?</label>
          <div className="mt-1.5 flex items-center gap-3 pt-1">
            <label className="flex items-center gap-1.5 text-xs text-foreground cursor-pointer font-medium">
              <input
                type="radio"
                name="pan"
                checked={hasPan}
                onChange={() => setHasPan(true)}
                className="accent-primary"
              />
              PAN Available ({selectedRule.rate}%)
            </label>
            <label className="flex items-center gap-1.5 text-xs text-red-500 cursor-pointer font-medium">
              <input
                type="radio"
                name="pan"
                checked={!hasPan}
                onChange={() => setHasPan(false)}
                className="accent-red-500"
              />
              No PAN (20% penalty rate)
            </label>
          </div>
        </div>
      </div>

      {parsedAmount > 0 && (
        <div className="mt-5 rounded-2xl border border-white/[0.08] bg-[#0B0E14] p-4">
          <div className="grid gap-3 sm:grid-cols-3 text-center">
            <div className="rounded-xl bg-[#07090E] border border-white/[0.06] p-3">
              <p className="text-xs font-semibold text-slate-400">Pay the supplier</p>
              <p className="mt-1 tabular-nums text-lg font-semibold text-emerald-400">
                ₹{netPayable.toLocaleString("en-IN")}
              </p>
            </div>
            <div className="rounded-xl bg-[#07090E] border border-white/[0.06] p-3">
              <p className="text-xs font-semibold text-slate-400">
                Hold back as TDS
              </p>
              <p className="mt-1 tabular-nums text-lg font-semibold text-sky-400">
                ₹{tdsAmount.toLocaleString("en-IN")}
              </p>
            </div>
            <div className="rounded-xl bg-[#07090E] border border-white/[0.06] p-3">
              <p className="text-xs font-semibold text-slate-400">Pay TDS by</p>
              <p className="mt-1 text-xs font-semibold text-foreground">
                7th of next month, section {selectedRule.section}
              </p>
            </div>
          </div>
          <p className="mt-3 text-center text-xs text-muted-foreground">
            {isApplicable
              ? `Transfer ₹${netPayable.toLocaleString("en-IN")} to the vendor. Prava will log the remaining ₹${tdsAmount.toLocaleString("en-IN")} for Challan 281 deposit.`
              : `This payment is under the ₹${selectedRule.threshold.toLocaleString("en-IN")} threshold. Pay full ₹${parsedAmount.toLocaleString("en-IN")} without deduction unless cumulative FY payments cross ₹1,00,000.`}
          </p>
        </div>
      )}
    </div>
  );
}

// ─── Main Money Page ────────────────────────────────────────────────────────
export default function Money() {
  const [, setLocation] = useLocation();
  const [showLedgerDetails, setShowLedgerDetails] = useState(false);

  const businesses = useQuery({
    queryKey: ["businesses", "list"],
    queryFn: () => api.businesses.list(),
    retry: false,
  });
  const business = businesses.data?.[0];
  const businessId = business?.id ?? 0;

  const summary = useQuery({
    queryKey: ["finance", "latestSummary", businessId],
    queryFn: () => api.finance.latestSummary({ businessId }),
    enabled: businessId > 0,
  });

  const arQuery = useQuery({
    queryKey: ["intelligence", "ar", businessId],
    queryFn: () => api.intelligence.ar({ businessId }),
    enabled: businessId > 0,
  });

  const apQuery = useQuery({
    queryKey: ["intelligence", "ap", businessId],
    queryFn: () => api.intelligence.ap({ businessId }),
    enabled: businessId > 0,
  });

  const currency = business?.currency ?? "INR";
  const locale = business?.locale ?? "en-IN";
  const fmt = (minor) => formatMinor(minor, currency, locale);

  const summaryData = summary.data;
  const arData = arQuery.data;
  const apData = apQuery.data;

  const revenue = summaryData?.revenueMinor ?? 0;
  const expenses = summaryData?.expensesMinor ?? 0;
  const cash = summaryData?.cashMinor ?? 0;
  const netIncome = revenue - expenses;

  const receivables = arData?.totalOutstandingMinor ?? summaryData?.receivablesMinor ?? 0;
  const overdueReceivables = arData?.totalOverdueMinor ?? 0;

  const payables = apData?.totalOutstandingMinor ?? summaryData?.payablesMinor ?? 0;
  const dueThisMonthPayables = apData?.dueThisMonthMinor ?? 0;

  const arAging = arData?.aging || { current: 0, "1_to_30": 0, "31_to_60": 0, "61_to_90": 0, over_90: 0 };

  return (
    <DashboardLayout>
      <div className="relative mx-auto max-w-6xl space-y-7 py-2">
        {/* Header */}
        <div className="flex flex-col gap-4 border-b border-border/60 pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="mt-2 text-3xl sm:text-4xl font-normal tracking-tight text-foreground">
              Money
            </h1>
            <p className="mt-1.5 text-xs text-muted-foreground">
              Who owes you, who you owe, and what is late.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Button
              onClick={() => setLocation("/assistant")}
              size="sm"
              className="rounded-xl text-xs font-semibold shadow-md"
            >
              <MessagesSquare className="mr-1.5 size-3.5" />
              Ask about my money
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setLocation("/documents")}
              className="rounded-xl text-xs font-semibold"
            >
              <Plus className="mr-1.5 size-3.5 text-slate-400" />
              Upload a bill
            </Button>
          </div>
        </div>

        {/* ── 1. Top Key Financial Figures in Plain English ────────────────── */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <TiltCard className="prava-card p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">
                Money in
              </span>
              <span className="flex size-7 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-500">
                <TrendingUp className="size-3.5" />
              </span>
            </div>
            <p className="prava-mono mt-3 text-2xl font-semibold text-foreground">{fmt(revenue)}</p>
            <p className="mt-1 text-xs text-muted-foreground">From your checked sales</p>
          </TiltCard>

          <TiltCard className="prava-card p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">
                Money out
              </span>
              <span className="flex size-7 items-center justify-center rounded-lg bg-red-500/10 text-red-500">
                <TrendingDown className="size-3.5" />
              </span>
            </div>
            <p className="prava-mono mt-3 text-2xl font-semibold text-foreground">{fmt(expenses)}</p>
            <p className="mt-1 text-xs text-muted-foreground">Bills and running costs</p>
          </TiltCard>

          <TiltCard className="prava-card p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">
                What you kept
              </span>
              <span
                className={`flex size-7 items-center justify-center rounded-lg ${
                  netIncome >= 0 ? "bg-emerald-500/10 text-emerald-500" : "bg-red-500/10 text-red-500"
                }`}
              >
                <Coins className="size-3.5" />
              </span>
            </div>
            <p
              className={`prava-mono mt-3 text-2xl font-semibold ${
                netIncome >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-red-500"
              }`}
            >
              {fmt(netIncome)}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">Money in minus money out</p>
          </TiltCard>

          <TiltCard className="prava-card p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">
                Money in hand
              </span>
              <span className="flex size-7 items-center justify-center rounded-lg bg-sky-500/10 text-sky-500">
                <Landmark className="size-3.5" />
              </span>
            </div>
            <p className="prava-mono mt-3 text-2xl font-semibold text-foreground">{fmt(cash)}</p>
            <p className="mt-1 text-xs text-muted-foreground">What you have to spend</p>
          </TiltCard>
        </div>

        {/* ── 2. Money Customers Still Owe You (Accounts Receivable) ───────── */}
        <div className="rounded-3xl border border-border/80 bg-card p-6 shadow-sm backdrop-blur-2xl">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-border/60 pb-5">
            <div>
              <div className="flex items-center gap-2">
                <span className="flex size-7 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-500">
                  <ArrowDownLeft className="size-4" />
                </span>
                <h2 className="text-lg font-semibold text-foreground">Money to collect</h2>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                {arData?.summary?.plainEnglish || "Unpaid customer invoices, and who is late."}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <div className="text-right">
                <p className="text-xs font-semibold text-muted-foreground">Still to collect</p>
                <p className="tabular-nums text-xl font-semibold text-foreground">{fmt(receivables)}</p>
              </div>
              {overdueReceivables > 0 && (
                <div className="rounded-2xl border border-red-500/30 bg-red-500/10 px-3 py-1.5 text-right">
                  <p className="text-xs font-semibold text-red-500">Late</p>
                  <p className="tabular-nums text-sm font-semibold text-red-600 dark:text-red-400">
                    {fmt(overdueReceivables)}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Aging Buckets Grid */}
          <div className="mt-5">
            <h4 className="text-xs font-semibold text-muted-foreground">
              How late
            </h4>
            <div className="mt-2.5 grid gap-2.5 sm:grid-cols-5">
              {[
                { label: "Not due yet", amount: arAging.current, color: "text-emerald-500", bg: "bg-emerald-500/10" },
                { label: "Up to 30 days late", amount: arAging["1_to_30"], color: "text-amber-500", bg: "bg-amber-500/10" },
                { label: "31 to 60 days late", amount: arAging["31_to_60"], color: "text-amber-500", bg: "bg-amber-500/10" },
                { label: "61 to 90 days late", amount: arAging["61_to_90"], color: "text-red-400", bg: "bg-red-400/10" },
                { label: "Over 90 days late", amount: arAging.over_90, color: "text-red-600", bg: "bg-red-600/15" },
              ].map((bucket, i) => (
                <div key={i} className={`rounded-2xl border border-border/60 ${bucket.bg} p-3 text-center`}>
                  <p className="text-xs font-semibold text-muted-foreground">{bucket.label}</p>
                  <p className={`tabular-nums mt-1 text-sm font-semibold ${bucket.color}`}>{fmt(bucket.amount)}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Customer Invoices List */}
          <div className="mt-6">
            <h4 className="text-xs font-semibold text-muted-foreground">
              Customers ({arData?.customers?.length || 0})
            </h4>
            <div className="mt-3 space-y-2.5">
              {!arData?.customers?.length ? (
                <p className="text-xs text-muted-foreground py-2">No unpaid customer invoices.</p>
              ) : (
                arData.customers.map((c, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between rounded-2xl border border-border/60 bg-secondary/30 p-3.5 transition hover:bg-secondary/60"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex size-9 items-center justify-center rounded-xl bg-background text-foreground shadow-sm">
                        <Users className="size-4 text-emerald-500" />
                      </div>
                      <div>
                        <h4 className="text-xs font-semibold text-foreground">{c.customerName}</h4>
                        <p className="text-xs text-muted-foreground">
                          {c.invoiceCount} invoice{c.invoiceCount !== 1 ? "s" : ""} ·{" "}
                          {c.overdueCount > 0 ? (
                            <span className="font-semibold text-red-500">{c.overdueCount} overdue</span>
                          ) : (
                            <span className="text-emerald-500">Current</span>
                          )}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="tabular-nums text-xs font-semibold text-foreground">{fmt(c.totalOutstandingMinor)}</p>
                      {c.overdueMinor > 0 && (
                        <p className=" text-xs text-red-500 font-semibold">{fmt(c.overdueMinor)} late</p>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* ── 3. Bills You Still Need to Pay (Accounts Payable + TDS Flags) ── */}
        <div className="rounded-3xl border border-border/80 bg-card p-6 shadow-sm backdrop-blur-2xl">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-border/60 pb-5">
            <div>
              <div className="flex items-center gap-2">
                <span className="flex size-7 items-center justify-center rounded-lg bg-amber-500/15 text-amber-500">
                  <ArrowUpRight className="size-4" />
                </span>
                <h2 className="text-lg font-semibold text-foreground">Bills to pay</h2>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                {apData?.summary?.plainEnglish ||
                  "Supplier bills you have not paid yet."}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <div className="text-right">
                <p className="text-xs font-semibold text-muted-foreground">Still to pay</p>
                <p className="tabular-nums text-xl font-semibold text-foreground">{fmt(payables)}</p>
              </div>
              {dueThisMonthPayables > 0 && (
                <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-right">
                  <p className="text-xs font-semibold text-amber-500">Due this month</p>
                  <p className="tabular-nums text-sm font-semibold text-amber-600 dark:text-amber-400">
                    {fmt(dueThisMonthPayables)}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Vendor Bills List with TDS Flags */}
          <div className="mt-5 space-y-3">
            {!apData?.vendors?.length ? (
              <p className="text-xs text-muted-foreground py-2">No unpaid bills.</p>
            ) : (
              apData.vendors.map((v, i) => (
                <div
                  key={i}
                  className="rounded-2xl border border-border/60 bg-secondary/30 p-4 transition hover:bg-secondary/60"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-xs font-semibold text-foreground">{v.vendorName}</h4>
                        {v.tdsApplicable && (
                          <span className="inline-flex items-center gap-1 rounded-md bg-sky-500/15 px-2 py-0.5 text-xs font-semibold text-sky-300 border border-sky-500/20">
                            <ShieldAlert className="size-3" /> TDS Deduction Required
                          </span>
                        )}
                        {v.overdueCount > 0 && (
                          <span className="rounded-md bg-red-500/15 px-2 py-0.5 text-xs font-semibold text-red-400 border border-red-500/20">
                            Overdue
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-xs text-slate-400">
                        {v.billCount} bill{v.billCount !== 1 ? "s" : ""} · GST: {v.vendorGstin || "Unregistered"}
                      </p>
                      {v.tdsApplicable && (
                        <p className="mt-1.5 text-xs font-semibold text-sky-300">
                          ⚠️ Make sure to deduct applicable TDS before paying! Prava tracks cumulative threshold for
                          this vendor.
                        </p>
                      )}
                    </div>
                    <div className="text-right">
                      <p className="tabular-nums text-xs font-semibold text-foreground">{fmt(v.totalOutstandingMinor)}</p>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setLocation("/documents")}
                        className="mt-2 h-7 rounded-xl text-xs font-semibold"
                      >
                        View Bills →
                      </Button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* ── 4. Interactive TDS Deduction Calculator ─────────────────────── */}
        <TdsCalculatorWidget currency={currency} locale={locale} />

        {/* ── 5. Technical Double-Entry Accounting (Expandable) ────────────── */}
        <div className="rounded-3xl border border-border/60 bg-secondary/20 p-5">
          <div
            className="flex cursor-pointer items-center justify-between"
            onClick={() => setShowLedgerDetails(!showLedgerDetails)}
          >
            <div className="flex items-center gap-2">
              <span className="text-xs tabular-nums font-semibold text-muted-foreground">
                Technical Double-Entry Ledger (For CAs & Accountants)
              </span>
            </div>
            <button className="text-xs font-semibold text-primary hover:underline">
              {showLedgerDetails ? "Hide" : "Show Details"}
            </button>
          </div>

          <AnimatePresence>
            {showLedgerDetails && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="mt-4 border-t border-border/60 pt-4 overflow-hidden text-xs tabular-nums text-muted-foreground leading-relaxed"
              >
                <p>• General Ledger Accounts active: 1000 Cash, 1200 Accounts Receivable, 2000 Accounts Payable</p>
                <p>• Sales Journal: Credit Sales Revenue, Debit Accounts Receivable Control</p>
                <p>• Purchases Journal: Debit Expense / Input ITC, Credit Accounts Payable Control</p>
                <p>• TDS Subledger: Account 2100 TDS Payable under Section 194C/J/I/Q</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </DashboardLayout>
  );
}
