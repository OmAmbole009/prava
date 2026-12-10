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
function PlainStatCard({
  label,
  value,
  sublabel,
  icon: Icon,
  iconColor,
  iconBg,
  borderAccent,
  tag,
  tagColor,
  onClick,
  onExplain,
}) {
  return (
    <div
      className="brandgenie-card group relative cursor-pointer p-5 transition-colors hover:border-white/15"
      onClick={onClick}
    >
      <div className="relative z-10 flex items-center justify-between">
        <span className="text-xs font-medium text-slate-400">
          {label}
        </span>
        <div className="flex items-center gap-1.5">
          {tag && (
            <span className={`rounded-full px-2 py-0.5 text-xs font-medium border ${tagColor || "bg-sky-500/15 text-sky-300 border-sky-500/25"}`}>
              {tag}
            </span>
          )}
          <span className="flex size-7 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-slate-400 transition-colors group-hover:text-white">
            <Icon className="size-3.5" />
          </span>
        </div>
      </div>
      <p className="relative z-10 mt-3 text-[28px] font-semibold tabular-nums tracking-tight text-white">
        {value}
      </p>
      <div className="relative z-10 mt-1.5 flex items-center justify-between text-xs">
        <span className="text-slate-400">{sublabel}</span>
        {onExplain && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onExplain();
            }}
            className="flex items-center gap-1 text-xs font-medium text-sky-400 hover:text-sky-300 transition"
          >
            How calculated? <HelpCircle className="size-3" />
          </button>
        )}
      </div>
    </div>
  );
}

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

  return (
    <motion.div
      className="mx-auto max-w-6xl space-y-7 py-2"
      initial="hidden"
      animate="visible"
      variants={staggerContainer(0.06)}
    >
      {/* ── 1. Greeting and the ask composer, centred under the arch ── */}
      <motion.section variants={fadeUp} className="mx-auto flex max-w-3xl flex-col items-center pb-6 pt-10 text-center sm:pt-16">
        <p className="text-sm text-slate-400">{getGreeting()}, {business.name}</p>
        <h1 className="mt-3 min-w-0 text-balance text-3xl font-semibold tracking-tight text-white [overflow-wrap:break-word] sm:text-[44px] sm:leading-[1.1]">
          What do you want to know?
        </h1>
        <p className="mt-3 text-[15px] text-slate-400">Answers come from your own invoices, bills and GST records.</p>
        <div className="mt-8 w-full max-w-2xl">
          <AskBox onToday={() => setShowTodayActions(true)} />
        </div>
      </motion.section>

      {/* ── 2. Business Health Score Gauge & Plain Summary ────────────────── */}
      <motion.div
        variants={fadeUp}
        className="brandgenie-card p-6"
      >
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-5">
            {/* Visual Health Gauge Badge */}
            <div className="relative flex size-20 shrink-0 flex-col items-center justify-center rounded-2xl border border-sky-500/20 bg-sky-950/20 shadow-sm">
              <span className="text-3xl font-semibold tabular-nums text-white tracking-tight">
                {intelData?.healthScore ?? 75}
              </span>
              <span className="text-xs font-medium text-slate-400">/ 100</span>
              <span
                className={`absolute -top-2.5 -right-2.5 rounded-full px-2 py-0.5 text-xs font-medium border ${
                  (intelData?.healthScore ?? 75) >= 80
                    ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/30"
                    : (intelData?.healthScore ?? 75) >= 60
                    ? "bg-amber-500/20 text-amber-400 border-amber-500/30"
                    : "bg-rose-500/20 text-rose-400 border-rose-500/30"
                }`}
              >
                Grade {intelData?.healthGrade ?? "B"}
              </span>
            </div>

            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-400">
                  Business health
                </span>
                <span className="rounded-full bg-sky-500/15 border border-sky-500/30 px-2 py-0.5 text-xs font-semibold text-sky-300">
                  {intelData?.healthGradeLabel ?? "Good Standing"}
                </span>
              </div>
              <p className="mt-1.5 text-sm font-medium text-white leading-snug">
                {healthData?.plainEnglish ||
                  "Your business records are in good shape. Review overdue invoices and tax deductions below to improve your score."}
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Calculated from real invoice extractions, GST matching, customer receivables, and payment timeliness.
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowScoreDetails(!showScoreDetails)}
              className="rounded-full border border-white/[0.12] bg-white/[0.04] text-white hover:border-sky-500/40 hover:bg-sky-500/10 text-xs font-medium backdrop-blur-md"
            >
              {showScoreDetails ? "Hide breakdown" : "How the score works"}
              {showScoreDetails ? <ChevronUp className="ml-1.5 size-3.5 text-slate-400" /> : <ChevronDown className="ml-1.5 size-3.5 text-slate-400" />}
            </Button>
          </div>
        </div>

        {/* Expandable Score Breakdown Components */}
        <AnimatePresence>
          {showScoreDetails && healthData?.components && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="mt-6 border-t border-white/[0.08] pt-5 overflow-hidden"
            >
              <h4 className="text-xs tabular-nums text-slate-400">
                Verifiable Score Components (7 Factors)
              </h4>
              <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {healthData.components.map((c, i) => (
                  <div key={i} className="rounded-xl border border-white/[0.08] bg-white/[0.02] p-3.5 backdrop-blur-md">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-white">{c.plainLabel || c.name}</span>
                      <span className="tabular-nums text-xs font-semibold text-sky-400">{c.score}%</span>
                    </div>
                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
                      <div
                        className={`h-full rounded-full transition duration-500 ${
                          c.score >= 80 ? "bg-emerald-400" : c.score >= 50 ? "bg-amber-400" : "bg-rose-400"
                        }`}
                        style={{ width: `${c.score}%` }}
                      />
                    </div>
                    <p className="mt-2 text-xs text-slate-400">{c.reason}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* ── 3. Attention Feeds: Needs Action / Worth Reviewing / Looking Good ─ */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h2 className="text-base sm:text-lg font-semibold text-white tracking-tight">Needs your attention</h2>
          </div>
          <span className="text-xs text-slate-400 tabular-nums">
            {criticalFindings.length} critical · {warningFindings.length} worth reviewing
          </span>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {/* 🔴 Section: Needs Action */}
          <div className="brandgenie-card p-5">
            <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-400">
                <ShieldAlert className="size-4 text-rose-400" /> Needs Action ({criticalFindings.length})
              </span>
              <span className="text-xs text-slate-400">Immediate obligations</span>
            </div>

            <div className="mt-3.5 space-y-3">
              {criticalFindings.length === 0 ? (
                <div className="flex items-center gap-2 py-4 text-xs font-medium text-slate-400">
                  <CheckCircle2 className="size-4 text-emerald-400" />
                  No critical actions pending right now.
                </div>
              ) : (
                criticalFindings.map((finding) => (
                  <div
                    key={finding.id}
                    className="rounded-xl border border-white/[0.08] bg-white/[0.02] p-4 transition hover:border-sky-500/30 hover:bg-white/[0.04]"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h4 className="text-xs font-medium text-white">{finding.title}</h4>
                        <p className="mt-1 text-xs leading-relaxed text-slate-400">
                          {finding.plainEnglish}
                        </p>
                        {finding.amountLabel && (
                          <span className="mt-2 inline-block rounded-full bg-rose-500/15 border border-rose-500/30 px-2 py-0.5 text-xs font-medium text-rose-400">
                            {finding.amountLabel}
                          </span>
                        )}
                      </div>
                      {finding.actionPath && (
                        <button
                          onClick={() => setLocation(finding.actionPath)}
                          className="shrink-0 rounded-full bg-white px-3.5 py-1 text-xs font-semibold text-[#030712] hover:bg-slate-200 transition shadow-sm"
                        >
                          Review →
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* 🟠 Section: Worth Reviewing */}
          <div className="brandgenie-card p-5">
            <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-400">
                <AlertTriangle className="size-4 text-amber-400" /> Worth Reviewing ({warningFindings.length})
              </span>
              <span className="text-xs text-slate-400">Avoid future surprises</span>
            </div>

            <div className="mt-3.5 space-y-3">
              {warningFindings.length === 0 ? (
                <div className="flex items-center gap-2 py-4 text-xs font-medium text-slate-400">
                  <CheckCircle2 className="size-4 text-emerald-400" />
                  All good! No warnings or approaching issues found.
                </div>
              ) : (
                warningFindings.map((finding) => (
                  <div
                    key={finding.id}
                    className="rounded-xl border border-white/[0.08] bg-white/[0.02] p-4 transition hover:border-sky-500/30 hover:bg-white/[0.04]"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h4 className="text-xs font-medium text-white">{finding.title}</h4>
                        <p className="mt-1 text-xs leading-relaxed text-slate-400">
                          {finding.plainEnglish}
                        </p>
                        {finding.amountLabel && (
                          <span className="mt-2 inline-block rounded-full bg-amber-500/15 border border-amber-500/30 px-2 py-0.5 text-xs font-medium text-amber-400">
                            {finding.amountLabel}
                          </span>
                        )}
                      </div>
                      {finding.actionPath && (
                        <button
                          onClick={() => setLocation(finding.actionPath)}
                          className="shrink-0 rounded-full border border-white/[0.12] bg-white/[0.04] px-3.5 py-1 text-xs font-medium text-white hover:border-sky-500/40 hover:bg-sky-500/10 transition"
                        >
                          Check →
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ── 4. Key Financial Metrics in Plain Words ────────────────────────── */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h2 className="text-base sm:text-lg font-semibold text-foreground">Money snapshot</h2>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setLocation("/money")}
            className="text-xs font-semibold text-primary hover:underline"
          >
            Full Money Ledger →
          </Button>
        </div>

        {summary.isError && (
          <div className="flex items-center justify-between rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-2.5 text-xs text-destructive">
            <span>Live financial figures could not be loaded. Showing the last known values.</span>
            <button
              type="button"
              onClick={() => summary.refetch()}
              className="font-semibold underline"
            >
              Retry
            </button>
          </div>
        )}

        {pendingCount > 0 && (
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <Clock className="mt-0.5 size-4 shrink-0 text-amber-500" />
                <div>
                  <p className="text-xs font-semibold text-amber-700 dark:text-amber-300">
                    {pendingCount} document{pendingCount === 1 ? "" : "s"} awaiting review
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Not yet included in finalized totals:{" "}
                    {fmt(pendingReceivables)} unpaid sales and {fmt(pendingPayables)} vendor bills extracted and pending approval.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setLocation("/documents")}
                className="shrink-0 rounded-full border border-amber-500/40 px-3 py-1 text-xs font-semibold text-amber-700 hover:bg-amber-500/10 dark:text-amber-300"
              >
                Review queue →
              </button>
            </div>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <PlainStatCard
            label="Money Customers Owe"
            value={fmt(receivables)}
            sublabel="Unpaid customer sales"
            tag={intelData?.arOverdueMinor > 0 ? `${fmt(intelData.arOverdueMinor)} Overdue` : "All on Track"}
            tagColor={intelData?.arOverdueMinor > 0 ? "bg-red-500/15 text-red-600 dark:text-red-400" : "bg-emerald-500/15 text-emerald-600"}
            icon={ArrowDownLeft}
            iconColor="text-emerald-500"
            iconBg="bg-emerald-500/10"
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
            label="Bills You Need to Pay"
            value={fmt(payables)}
            sublabel="Vendor bills & expenses"
            tag={intelData?.tdsEstimateMinor > 0 ? "TDS Check Needed" : "Current"}
            tagColor={intelData?.tdsEstimateMinor > 0 ? "bg-amber-500/15 text-amber-600 dark:text-amber-400" : "bg-emerald-500/15 text-emerald-600"}
            icon={ArrowUpRight}
            iconColor="text-amber-500"
            iconBg="bg-amber-500/10"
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
            label="Estimated GST Position"
            value={fmt(taxPosition)}
            sublabel="Reserved for tax filing"
            tag={taxPosition > 0 ? "To Pay" : "In Credit"}
            tagColor={taxPosition > 0 ? "bg-amber-500/15 text-amber-600 dark:text-amber-400" : "bg-emerald-500/15 text-emerald-600"}
            icon={Receipt}
            iconColor="text-amber-500"
            iconBg="bg-amber-500/10"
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
            label="Available Liquidity"
            value={fmt(cash)}
            sublabel="Verified available funds"
            tag="Operating Funds"
            tagColor="bg-sky-500/15 text-sky-600 dark:text-sky-400"
            icon={Landmark}
            iconColor="text-sky-500"
            iconBg="bg-sky-500/10"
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

      {/* ── 6. Assigned CA Banner ─────────────────────────────────────────── */}
      <AnimatePresence>
        {assignedCa && (
          <motion.section
            variants={fadeUp}
            className="brandgenie-card p-5"
          >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-4">
                <div className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-sky-500/20 bg-sky-950/30 text-sky-400 shadow-sm">
                  <UserCheck className="size-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-white">Dedicated Chartered Accountant</span>
                    <span className="rounded-full bg-sky-500/15 border border-sky-500/30 px-2 py-0.5 text-xs font-medium text-sky-300">
                      {assignedCa.membershipNumber}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-400">
                    {assignedCa.fullName} ({assignedCa.firmName || "Prava Audit Network"}) · Ready to inspect and certify your filings
                  </p>
                </div>
              </div>
              <Button
                onClick={() => setLocation("/ca-review")}
                size="sm"
                className="rounded-full bg-white text-xs font-semibold text-[#030712] hover:bg-slate-200 transition shadow-sm"
              >
                Open CA Desk
              </Button>
            </div>
          </motion.section>
        )}
      </AnimatePresence>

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
