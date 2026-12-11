import { TiltCard } from "@/components/TiltCard";
import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { fadeUp, listContainer, listItem, scaleIn, staggerContainer, viewportOnce } from "@/lib/animations";
import { formatMinorAmount } from "@shared/locale";
import {
  AlertCircle,
  AlertTriangle,
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  Bot,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Database,
  ExternalLink,
  FileText,
  Paperclip,
  ArrowUp,
  HelpCircle,
  Info,
  Landmark,
  Layers,
  Loader2,
  Plus,
  Receipt,
  RefreshCw,
  Scale,
  Send,
  ShieldAlert,
  ShieldCheck,
  MessagesSquare,
  TrendingDown,
  TrendingUp,
  UserCheck,
  WalletCards,
  X,
  Zap,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { useLocation } from "wouter";
import { toast } from "sonner";

function formatMinor(minor, currency, locale) {
  return formatMinorAmount(minor, currency, locale);
}

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

// ─── 3-Level Disclosure Modal ────────────────────────────────────────────────
function DisclosureModal({ isOpen, onClose, title, level1, level2, level3, currency, locale }) {
  const [activeTab, setActiveTab] = useState("simple");

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 10 }}
        className="relative w-full max-w-2xl overflow-hidden rounded-3xl border border-white/20 bg-card p-6 shadow-sm backdrop-blur-2xl"
      >
        <button
          onClick={onClose}
          className="absolute right-5 top-5 rounded-full p-2 text-muted-foreground hover:bg-secondary hover:text-foreground"
        >
          <X className="size-4" />
        </button>

        <div className="flex items-center gap-2">
          <span className="flex size-7 items-center justify-center rounded-lg bg-sky-500/15 text-sky-500">
            <Info className="size-4" />
          </span>
          <h3 className="text-lg font-semibold text-foreground">{title}</h3>
        </div>

        {/* 3-Level Tabs */}
        <div className="mt-5 flex gap-2 border-b border-border/60 pb-3">
          <button
            onClick={() => setActiveTab("simple")}
            className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
              activeTab === "simple"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:bg-secondary hover:text-foreground"
            }`}
          >
            1. Simple Summary
          </button>
          <button
            onClick={() => setActiveTab("how")}
            className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
              activeTab === "how"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:bg-secondary hover:text-foreground"
            }`}
          >
            2. How We Calculated This
          </button>
          <button
            onClick={() => setActiveTab("technical")}
            className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
              activeTab === "technical"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:bg-secondary hover:text-foreground"
            }`}
          >
            3. Accounting & CA Details
          </button>
        </div>

        <div className="mt-4 min-h-[160px] text-xs leading-relaxed text-foreground/90">
          {activeTab === "simple" && (
            <div className="space-y-3 rounded-2xl bg-secondary/30 p-4">
              <p className="font-medium text-muted-foreground">What this means in plain words:</p>
              <div className="text-sm font-semibold">{level1}</div>
            </div>
          )}
          {activeTab === "how" && (
            <div className="space-y-3 rounded-2xl bg-secondary/30 p-4">
              <p className="font-medium text-muted-foreground">Calculation Breakdown:</p>
              <div className="space-y-2 tabular-nums text-xs">{level2}</div>
            </div>
          )}
          {activeTab === "technical" && (
            <div className="space-y-3 rounded-2xl bg-secondary/30 p-4 tabular-nums text-xs">
              <p className="font-medium text-muted-foreground font-sans">Statutory Sections & Double-Entry Codes:</p>
              <div>{level3}</div>
            </div>
          )}
        </div>

        <div className="mt-6 flex justify-end">
          <Button onClick={onClose} size="sm" variant="outline" className="rounded-xl">
            Close
          </Button>
        </div>
      </motion.div>
    </div>
  );
}

// ─── Today Actions Drawer ───────────────────────────────────────────────────
function TodayActionsDrawer({ isOpen, onClose, actions = [], onNavigate }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="relative w-full max-w-xl rounded-3xl border border-white/20 bg-card p-6 shadow-sm backdrop-blur-2xl"
      >
        <button
          onClick={onClose}
          className="absolute right-5 top-5 rounded-full p-2 text-muted-foreground hover:bg-secondary hover:text-foreground"
        >
          <X className="size-4" />
        </button>

        <div className="flex items-center gap-3">
          <span className="flex size-9 items-center justify-center rounded-xl bg-amber-500/15 text-amber-500">
            <Zap className="size-5" />
          </span>
          <div>
            <h3 className="text-lg font-semibold text-foreground">What should I do today?</h3>
            <p className="text-xs text-muted-foreground">
              Prioritized checklist based on real invoices, tax obligations, and cashflow.
            </p>
          </div>
        </div>

        <div className="mt-6 max-h-[60vh] space-y-3 overflow-y-auto pr-1">
          {actions.length === 0 ? (
            <div className="space-y-4">
              <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/10 p-5 text-center text-xs font-semibold text-emerald-400">
                <CheckCircle2 className="mx-auto mb-2 size-6 text-emerald-400" />
                You're all caught up! No urgent tasks or overdue obligations require your attention today.
              </div>
              <div className="space-y-2">
                <p className="text-xs text-slate-400">Proactive Next Actions</p>
                <div
                  onClick={() => {
                    onClose();
                    onNavigate("/tax");
                  }}
                  className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.02] p-3 hover:border-sky-500/30 hover:bg-white/[0.04] cursor-pointer transition"
                >
                  <div className="flex items-center gap-3">
                    <Receipt className="size-4 text-slate-400" />
                    <div>
                      <div className="text-xs font-medium text-white">Check GSTR-2B ITC Matching</div>
                      <div className="text-xs text-slate-400">Verify purchase bills match GSTN records before filing</div>
                    </div>
                  </div>
                  <ArrowRight className="size-3.5 text-slate-400" />
                </div>
                <div
                  onClick={() => {
                    onClose();
                    onNavigate("/money");
                  }}
                  className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.02] p-3 hover:border-sky-500/30 hover:bg-white/[0.04] cursor-pointer transition"
                >
                  <div className="flex items-center gap-3">
                    <Landmark className="size-4 text-emerald-400" />
                    <div>
                      <div className="text-xs font-medium text-white">Run Bank Statement OCR</div>
                      <div className="text-xs text-slate-400">Reconcile deposits and payments with ledger entries</div>
                    </div>
                  </div>
                  <ArrowRight className="size-3.5 text-slate-400" />
                </div>
                <div
                  onClick={() => {
                    onClose();
                    onNavigate("/ca-suite");
                  }}
                  className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.02] p-3 hover:border-sky-500/30 hover:bg-white/[0.04] cursor-pointer transition"
                >
                  <div className="flex items-center gap-3">
                    <Scale className="size-4 text-amber-400" />
                    <div>
                      <div className="text-xs font-medium text-white">Run Section 43B(h) MSME Audit</div>
                      <div className="text-xs text-slate-400">Check vendor payment timers (15/45 days)</div>
                    </div>
                  </div>
                  <ArrowRight className="size-3.5 text-slate-400" />
                </div>
              </div>
            </div>
          ) : (
            actions.map((item, idx) => (
              <div
                key={idx}
                className="flex items-start justify-between gap-4 rounded-2xl border border-border/80 bg-secondary/40 p-4 transition hover:bg-secondary/70"
              >
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                    {idx + 1}
                  </span>
                  <div>
                    <h4 className="text-xs font-semibold text-foreground">{item.action || item.title}</h4>
                    <p className="mt-0.5 text-xs text-muted-foreground leading-relaxed">{item.why || item.plainEnglish}</p>
                    {item.amountLabel && (
                      <span className="mt-1.5 inline-block rounded-md bg-amber-500/15 px-2 py-0.5 text-xs font-semibold text-amber-600 dark:text-amber-400">
                        {item.amountLabel}
                      </span>
                    )}
                  </div>
                </div>
                {item.actionPath && (
                  <Button
                    size="sm"
                    onClick={() => {
                      onClose();
                      onNavigate(item.actionPath);
                    }}
                    className="shrink-0 rounded-xl text-xs font-semibold shadow-sm"
                  >
                    Open →
                  </Button>
                )}
              </div>
            ))
          )}
        </div>
      </motion.div>
    </div>
  );
}

// ─── Integration Connector Modal ────────────────────────────────────────────
// Surfaces stay neutral; colour is kept for meaning (late, to pay) and the one cyan accent.
const TILE = "border-white/[0.08] bg-[rgba(5,14,30,0.66)] hover:border-white/20";
const ICON = "bg-white/[0.06] text-slate-200";
const focusRing = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300";

function PlainStatCard({ label, value, hint, status, alert, icon: Icon, onClick, onExplain }) {
  return (
    <div className={`relative flex min-w-0 flex-col rounded-3xl border p-5 backdrop-blur-xl transition-colors duration-150 ${TILE}`}>
      {/* the whole tile opens the page; "How we got this" sits above it */}
      <button type="button" onClick={onClick} aria-label={`Open ${label}`} className={`absolute inset-0 rounded-3xl ${focusRing}`} />
      <span className={`flex size-11 items-center justify-center rounded-2xl ${ICON}`}>
        <Icon className="size-5" />
      </span>
      <p className="mt-4 text-base font-semibold text-white">{label}</p>
      <p className="mt-0.5 text-sm text-slate-300">{hint}</p>
      <p className="mt-3 break-words text-4xl font-semibold tabular-nums tracking-tight text-white">{value}</p>
      <p className={`mt-2 text-sm ${alert ? "font-semibold text-amber-300" : "text-slate-300"}`}>{status}</p>
      <button
        type="button"
        onClick={onExplain}
        className={`relative z-10 mt-4 flex min-h-9 items-center gap-1.5 self-start rounded-full text-sm text-slate-300 hover:text-white ${focusRing}`}
      >
        <HelpCircle className="size-4" /> How we got this
      </button>
    </div>
  );
}

// The four things people come here to do, as big buttons with plain names.
const QUICK_ACTIONS = [
  { label: "Add a bill", hint: "Photo or PDF, we read it", path: "/documents", icon: Paperclip },
  { label: "Make an invoice", hint: "Bill your customer", path: "/invoice-studio", icon: FileText },
  { label: "See my tax", hint: "GST you need to pay", path: "/tax", icon: Receipt },
  { label: "Talk to my CA", hint: "Get your filing checked", path: "/ca-review", icon: UserCheck },
];

// ─── Main Workspace Overview ────────────────────────────────────────────────
const ASK_EXAMPLES = ["How much GST do I owe?", "Which customers owe me money?", "What is due this week?"];

// The "ask Prava anything" composer; the assistant page picks the question up from ?q=
function AskBox({ onToday }) {
  const [, setLocation] = useLocation();
  const [prompt, setPrompt] = useState("");
  const ask = (text) => {
    const q = text.trim();
    if (!q) return setLocation("/assistant");
    try { sessionStorage.setItem("prava_pending_prompt", q); } catch {}
    setLocation(`/assistant?q=${encodeURIComponent(q)}`);
  };
  const ring = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70";

  return (
    <div className="w-full">
      <form
        onSubmit={(e) => { e.preventDefault(); ask(prompt); }}
        className="flex items-center gap-2 rounded-full border border-white/[0.1] bg-[#070B16]/85 p-2 shadow-[0_24px_60px_-20px_rgba(2,6,23,0.9),inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-xl transition-colors duration-150 focus-within:border-sky-400/40"
      >
        <button
          type="button"
          onClick={() => setLocation("/documents")}
          aria-label="Attach an invoice or statement"
          className={`flex size-10 shrink-0 items-center justify-center rounded-full text-slate-400 transition-colors duration-150 hover:bg-white/[0.06] hover:text-white ${ring}`}
        >
          <Paperclip className="size-[18px]" />
        </button>
        <textarea
          rows={1}
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); ask(prompt); }
          }}
          aria-label="Ask Prava about your finances"
          placeholder="Ask Prava a question"
          className="max-h-32 min-w-0 flex-1 resize-none bg-transparent py-2 text-base leading-6 text-white placeholder:text-slate-500 focus:outline-none"
        />
        <button
          type="submit"
          aria-label="Send question"
          disabled={!prompt.trim()}
          className={`flex size-10 shrink-0 items-center justify-center rounded-full bg-white text-[#030712] transition-opacity duration-150 hover:opacity-90 disabled:opacity-30 ${ring}`}
        >
          <ArrowUp className="size-[18px]" />
        </button>
      </form>
      <div className="mt-4 flex sm:-mx-16 flex-wrap justify-center gap-2">
        <button
          type="button"
          onClick={onToday}
          className={`rounded-full border border-sky-400/30 bg-sky-400/10 px-3.5 py-1.5 text-[13px] text-sky-100 transition-colors duration-150 hover:border-sky-300/50 hover:text-white ${ring}`}
        >
          What should I do today?
        </button>
        {ASK_EXAMPLES.map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => ask(q)}
            className={`rounded-full border border-white/[0.08] bg-white/[0.02] px-3.5 py-1.5 text-[13px] text-slate-300 transition-colors duration-150 hover:border-white/20 hover:text-white ${ring}`}
          >
            {q}
          </button>
        ))}
      </div>
    </div>
  );
}

function WorkspaceOverview({ business }) {
  const [, setLocation] = useLocation();
  const [showTodayActions, setShowTodayActions] = useState(false);
  const [showScoreDetails, setShowScoreDetails] = useState(false);
  const [disclosureModal, setDisclosureModal] = useState(null);

  // Live queries
  const summary = useQuery({
    queryKey: ["finance", "latestSummary", business.id],
    queryFn: () => api.finance.latestSummary({ businessId: business.id }),
  });

  const intelligence = useQuery({
    queryKey: ["intelligence", "overview", business.id],
    queryFn: () => api.intelligence.overview({ businessId: business.id }),
  });

  const healthScore = useQuery({
    queryKey: ["intelligence", "healthScore", business.id],
    queryFn: () => api.intelligence.healthScore({ businessId: business.id }),
  });

  const caReviewsQuery = useQuery({
    queryKey: ["assistant", "caReviews", business.id],
    queryFn: () => api.assistant.caReviews({ businessId: business.id }),
  });

  const summaryData = summary.data;
  const intelData = intelligence.data;
  const healthData = healthScore.data;

  const currency = business.currency || "INR";
  const locale = business.locale || "en-IN";
  // whole rupees read calmer on the overview; paise stay on the ledgers
  const fmt = (minor) => String(formatMinor(minor, currency, locale)).replace(/.00$/, "");

  const revenue = summaryData?.revenueMinor ?? 0;
  const expenses = summaryData?.expensesMinor ?? 0;
  const cash = summaryData?.cashMinor ?? 0;
  const receivables = summaryData?.receivablesMinor ?? intelData?.arOutstandingMinor ?? 0;
  const payables = summaryData?.payablesMinor ?? 0;
  const taxPosition = summaryData?.gstPositionMinor ?? intelData?.gstEstimateMinor ?? 0;

  // Documents that are extracted but not yet approved. They are financially
  // visible here but deliberately excluded from the finalized figures above.
  const pending = summaryData?.pending;
  const pendingCount = summaryData?.counts?.pendingDocuments ?? 0;
  const pendingReceivables = pending?.receivablesMinor ?? 0;
  const pendingPayables = pending?.payablesMinor ?? 0;

  const assignedCa = caReviewsQuery.data?.assignedCa;

  const actionsQuery = useQuery({
    queryKey: ["actions", "list", business.id],
    queryFn: () => api.actions.list({ businessId: business.id }),
  });

  const openActionItems = (actionsQuery.data || []).map((action) => ({
    id: `action-${action.id}`,
    title: action.title,
    plainEnglish: action.description,
    severity: "critical",
    actionPath: action.documentId ? `/documents/${action.documentId}` : action.taskId ? `/tasks/${action.taskId}` : "/tasks",
    amountLabel: null,
  }));

  const topFindings = intelData?.topFindings || [];
  const criticalFindings = [...openActionItems, ...topFindings.filter((f) => f.severity === "critical")];
  const warningFindings = topFindings.filter((f) => f.severity === "warning");
  const positiveFindings = topFindings.filter((f) => f.severity === "positive" || f.severity === "info");

  const todayActionsList = intelData?.todayActions || [];

  // One to-do list, urgent first, instead of two severity columns.
  const todos = [...criticalFindings, ...warningFindings];
  const score = intelData?.healthScore ?? 75;
  const scoreTone = score >= 80 ? "text-[#79dce8]" : score >= 60 ? "text-amber-300" : "text-rose-300";
  const scoreWord = score >= 80 ? "Doing well" : score >= 60 ? "Okay, can be better" : "Needs care";

  return (
    <motion.div
      className="mx-auto max-w-6xl space-y-10 py-2"
      initial="hidden"
      animate="visible"
      variants={staggerContainer(0.06)}
    >
      <motion.section variants={fadeUp} className="mx-auto flex max-w-3xl flex-col items-center pt-6 text-center sm:pt-10">
        <h1 className="min-w-0 text-balance text-4xl text-white [overflow-wrap:break-word] sm:text-[52px] sm:leading-[1.08]">
          {business.name}
        </h1>
        <p className="mt-3 text-base text-slate-300">{getGreeting()}. What would you like to do today?</p>
        <div className="mt-6 w-full max-w-2xl">
          <AskBox onToday={() => setShowTodayActions(true)} />
        </div>
      </motion.section>

      <motion.nav variants={fadeUp} aria-label="Quick actions" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {QUICK_ACTIONS.map(({ label, hint, path, icon: Icon }) => (
          <button
            key={path}
            type="button"
            onClick={() => setLocation(path)}
            className={`flex min-w-0 flex-col items-start gap-3 rounded-3xl border p-4 text-left backdrop-blur-xl transition-colors duration-150 sm:flex-row sm:items-center ${TILE} ${focusRing}`}
          >
            <span className={`flex size-12 shrink-0 items-center justify-center rounded-2xl ${ICON}`}>
              <Icon className="size-6" />
            </span>
            <span className="min-w-0">
              <span className="block text-base font-semibold text-white">{label}</span>
              <span className="block text-sm text-slate-300">{hint}</span>
            </span>
          </button>
        ))}
      </motion.nav>

      <section className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="space-serif text-3xl text-white">Your money</h2>
          <Button variant="outline" size="sm" onClick={() => setLocation("/money")} className="rounded-full text-sm">
            See all money
          </Button>
        </div>

        {summary.isError && (
          <div role="alert" className="flex items-center justify-between gap-3 rounded-2xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            <span>We could not load your latest figures. These are the last ones we had.</span>
            <button type="button" onClick={() => summary.refetch()} className="font-semibold underline">Try again</button>
          </div>
        )}

        {pendingCount > 0 && (
          <div className="flex flex-col gap-3 rounded-2xl border border-amber-400/40 bg-amber-400/10 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <Clock className="mt-0.5 size-5 shrink-0 text-amber-300" />
              <div>
                <p className="text-base font-semibold text-amber-200">
                  {pendingCount} document{pendingCount === 1 ? " needs" : "s need"} your check
                </p>
                <p className="mt-0.5 text-sm text-slate-300">
                  Not counted below until you approve: {fmt(pendingReceivables)} to collect and {fmt(pendingPayables)} to pay.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setLocation("/documents")}
              className={`shrink-0 rounded-full bg-amber-300 px-5 py-2.5 text-sm font-semibold text-[#030712] hover:bg-amber-200 ${focusRing}`}
            >
              Check now
            </button>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <PlainStatCard
            label="Money to collect"
            hint="Customers still have to pay you"
            value={fmt(receivables)}
            status={intelData?.arOverdueMinor > 0 ? `${fmt(intelData.arOverdueMinor)} is late` : "Nothing is late"}
            alert={intelData?.arOverdueMinor > 0}
            icon={ArrowDownLeft}
            onClick={() => setLocation("/money")}
            onExplain={() =>
              setDisclosureModal({
                title: "Money Customers Still Owe You (Accounts Receivable)",
                level1: `Customers currently owe you ${fmt(receivables)} from sales invoices you have issued. Of this, ${
                  intelData?.arOverdueMinor > 0 ? fmt(intelData.arOverdueMinor) : "₹0"
                } is past its payment due date.`,
                level2: (
                  <div>
                    <p>• Total Sales Invoiced: {fmt(revenue)}</p>
                    <p>• Total Outstanding Uncollected: {fmt(receivables)}</p>
                    <p>• Overdue (&gt;30 Days Terms): {fmt(intelData?.arOverdueMinor || 0)}</p>
                    <p>• Standard Terms Applied: Net 30 days from invoice date</p>
                  </div>
                ),
                level3: (
                  <div>
                    <p>Subledger: Trade Receivables (Current Assets)</p>
                    <p>Accounting Head: Account 1200 - Accounts Receivable Control</p>
                    <p>Schedule III Category: Trade Receivables considered good</p>
                  </div>
                ),
              })
            }
          />

          <PlainStatCard
            label="Bills to pay"
            hint="What you owe your suppliers"
            value={fmt(payables)}
            status={intelData?.tdsEstimateMinor > 0 ? "Check TDS before paying" : "Up to date"}
            alert={intelData?.tdsEstimateMinor > 0}
            icon={ArrowUpRight}
            onClick={() => setLocation("/money")}
            onExplain={() =>
              setDisclosureModal({
                title: "Bills You Need to Pay (Accounts Payable)",
                level1: `You have ${fmt(payables)} in purchase bills and contractor invoices uploaded to Prava that are pending payment. Make sure to deduct applicable TDS before paying`,
                level2: (
                  <div>
                    <p>• Total Purchase Invoices: {fmt(expenses)}</p>
                    <p>• Outstanding to Vendors: {fmt(payables)}</p>
                    <p>• Estimated TDS Deduction Required: {fmt(intelData?.tdsEstimateMinor || 0)}</p>
                  </div>
                ),
                level3: (
                  <div>
                    <p>Subledger: Trade Payables (Current Liabilities)</p>
                    <p>Accounting Head: Account 2000 - Accounts Payable Control</p>
                    <p>Section 43B(h) MSME compliance clock begins from delivery date</p>
                  </div>
                ),
              })
            }
          />

          <PlainStatCard
            label="GST estimate"
            hint="Tax worked out so far"
            value={fmt(taxPosition)}
            status={taxPosition > 0 ? "Keep this aside to pay" : "Nothing to pay right now"}
            alert={taxPosition > 0}
            icon={Receipt}
            onClick={() => setLocation("/tax")}
            onExplain={() =>
              setDisclosureModal({
                title: "Estimated GST Position",
                level1: `Based on your sales invoices and purchase bills, you have collected GST from customers and paid GST to suppliers. Your estimated net GST position is ${fmt(
                  taxPosition
                )}.`,
                level2: (
                  <div>
                    <p>• GST Collected on Sales (Output Tax): Calculated per invoice line</p>
                    <p>• GST Paid on Purchases (Input Credit / ITC): Calculated per valid bill</p>
                    <p>• Net Position: Output GST minus Input Tax Credit</p>
                  </div>
                ),
                level3: (
                  <div>
                    <p>Form: GSTR-3B Table 3.1 (Outward Supplies) vs Table 4 (Eligible ITC)</p>
                    <p>Components: CGST + SGST (intra-state) or IGST (interstate)</p>
                    <p>Subject to GSTR-2B matching verification before final CA sign-off</p>
                  </div>
                ),
              })
            }
          />

          <PlainStatCard
            label="Money in hand"
            hint="What you have available"
            value={fmt(cash)}
            status="From your checked records"
            icon={Landmark}
            onClick={() => setLocation("/money")}
            onExplain={() =>
              setDisclosureModal({
                title: "Available Operating Funds",
                level1: `This is your current estimated net cash position (${fmt(cash)}) after factoring verified income and expenses.`,
                level2: (
                  <div>
                    <p>• Gross Revenue: {fmt(revenue)}</p>
                    <p>• Total Expenses: {fmt(expenses)}</p>
                    <p>• Estimated Net Surplus: {fmt(cash)}</p>
                  </div>
                ),
                level3: (
                  <div>
                    <p>Ledger: Cash & Bank Balances (Current Assets)</p>
                    <p>Reconciliation Status: Verified via document ledger pipeline</p>
                  </div>
                ),
              })
            }
          />
        </div>
      </section>

      <div className="grid items-start gap-4 md:grid-cols-2">
        <section className="brandgenie-card p-6">
          <h2 className="space-serif text-3xl text-white">Things to do</h2>
          {todos.length === 0 ? (
            <p className="mt-4 flex items-center gap-3 rounded-2xl bg-white/[0.03] p-4 text-base text-slate-200">
              <CheckCircle2 className="size-6 shrink-0 text-emerald-300" /> All done. Nothing needs you right now.
            </p>
          ) : (
            <ol className="mt-3 divide-y divide-white/10">
              {todos.map((finding, i) => (
                <li key={finding.id} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center">
                  <span className={`flex size-9 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${i < criticalFindings.length ? "bg-rose-400/15 text-rose-300" : "bg-amber-400/15 text-amber-300"}`}>
                    {i + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-base font-semibold text-white">{finding.title}</p>
                    <p className="mt-1 text-sm leading-relaxed text-slate-300">{finding.plainEnglish}</p>
                  </div>
                  {finding.actionPath && (
                    <button
                      type="button"
                      onClick={() => setLocation(finding.actionPath)}
                      className={`shrink-0 self-start rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-[#030712] hover:bg-slate-200 sm:self-center ${focusRing}`}
                    >
                      Open
                    </button>
                  )}
                </li>
              ))}
            </ol>
          )}
        </section>

        <section className="brandgenie-card p-6">
          <h2 className="space-serif text-3xl text-white">Business health</h2>
          <div className="mt-4 flex items-center gap-5">
            <div className="relative size-28 shrink-0">
              <svg viewBox="0 0 36 36" className="size-full -rotate-90" aria-hidden="true">
                <circle cx="18" cy="18" r="15.915" fill="none" stroke="currentColor" strokeWidth="3" className="text-white/10" />
                <circle cx="18" cy="18" r="15.915" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeDasharray={`${score} 100`} className={scoreTone} />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-3xl font-semibold tabular-nums text-white">{score}</span>
                <span className="text-xs text-slate-400">out of 100</span>
              </div>
            </div>
            <div className="min-w-0">
              <p className={`text-xl font-semibold ${scoreTone}`}>{scoreWord}</p>
              <p className="mt-1 text-sm leading-relaxed text-slate-300">
                {healthData?.plainEnglish || "Pay and collect on time to keep this score high."}
              </p>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            aria-expanded={showScoreDetails}
            onClick={() => setShowScoreDetails(!showScoreDetails)}
            className="mt-5 rounded-full text-sm"
          >
            {showScoreDetails ? "Hide details" : "Why this score?"}
            {showScoreDetails ? <ChevronUp className="ml-1.5 size-4" /> : <ChevronDown className="ml-1.5 size-4" />}
          </Button>
          {showScoreDetails && healthData?.components && (
            <ul className="mt-4 space-y-4 border-t border-white/10 pt-4">
              {healthData.components.map((c) => (
                <li key={c.name || c.plainLabel}>
                  <div className="flex justify-between gap-3 text-sm text-white">
                    <span>{c.plainLabel || c.name}</span>
                    <span className="tabular-nums">{c.score}%</span>
                  </div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-white/10">
                    <div className={`h-full rounded-full ${c.score >= 80 ? "bg-emerald-400" : c.score >= 50 ? "bg-amber-400" : "bg-rose-400"}`} style={{ width: `${c.score}%` }} />
                  </div>
                  <p className="mt-1 text-sm text-slate-400">{c.reason}</p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {assignedCa && (
        <motion.section variants={fadeUp} className="brandgenie-card p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <span className={`flex size-12 shrink-0 items-center justify-center rounded-2xl ${ICON}`}>
                <UserCheck className="size-6" />
              </span>
              <div className="min-w-0">
                <p className="text-base font-semibold text-white">Your CA: {assignedCa.fullName}</p>
                <p className="mt-0.5 text-sm text-slate-300">
                  {assignedCa.firmName || "Prava Audit Network"}, membership {assignedCa.membershipNumber}
                </p>
              </div>
            </div>
            <Button onClick={() => setLocation("/ca-review")} className="rounded-full bg-white text-sm font-semibold text-[#030712] hover:bg-slate-200">
              See my CA
            </Button>
          </div>
        </motion.section>
      )}

      {/* ── Drawers & Modals ──────────────────────────────────────────────── */}
      <TodayActionsDrawer
        isOpen={showTodayActions}
        onClose={() => setShowTodayActions(false)}
        actions={todayActionsList}
        onNavigate={(path) => setLocation(path)}
      />

      {disclosureModal && (
        <DisclosureModal
          isOpen={true}
          onClose={() => setDisclosureModal(null)}
          title={disclosureModal.title}
          level1={disclosureModal.level1}
          level2={disclosureModal.level2}
          level3={disclosureModal.level3}
          currency={currency}
          locale={locale}
        />
      )}
    </motion.div>
  );
}

// ─── Default Page Wrapper ───────────────────────────────────────────────────
export default function Dashboard() {
  const [, setLocation] = useLocation();
  const businesses = useQuery({
    queryKey: ["businesses", "list"],
    queryFn: () => api.businesses.list(),
    retry: false,
  });

  return (
    <DashboardLayout>
      <AnimatePresence mode="wait">
        {businesses.isLoading ? (
          <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 text-xs font-semibold text-muted-foreground">
            <Loader2 className="size-6 animate-spin text-primary" />
            <span>Opening financial command center…</span>
          </div>
        ) : businesses.error ? (
          <div className="mx-auto mt-20 max-w-lg rounded-3xl border border-red-500/20 bg-red-500/10 p-7 text-center">
            <AlertCircle className="mx-auto size-6 text-red-500" />
            <h2 className="mt-4 text-base font-semibold text-foreground">Could not initialize command center</h2>
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{businesses.error.message}</p>
            <Button onClick={() => businesses.refetch()} className="mt-5 rounded-xl font-semibold text-xs">
              Retry Connection
            </Button>
          </div>
        ) : businesses.data?.[0] ? (
          <WorkspaceOverview business={businesses.data[0]} />
        ) : (
          <div className="py-20 text-center">
            <Button onClick={() => setLocation("/onboarding")} className="rounded-xl">
              Initialize Workspace
            </Button>
          </div>
        )}
      </AnimatePresence>
    </DashboardLayout>
  );
}
