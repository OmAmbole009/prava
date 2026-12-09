import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { monthlyFlow, splitDecimals, topSuppliers } from "@/lib/dashboardFigures";
import { formatMinorAmount } from "@shared/locale";
import { AlertCircle, AlertTriangle, ChevronRight, Clock, FileText, FolderArchive, Loader2, Plus, Send } from "lucide-react";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis } from "recharts";
import { useMemo } from "react";
import { Link, useLocation } from "wouter";

const CLOSED_REVIEW = ["completed", "approved", "rejected", "cancelled", "closed"];

const docStatus = {
  approved: ["Approved", "bg-emerald-500/12 text-emerald-300"],
  extracted: ["Read by Prava", "bg-cyan-500/15 text-cyan-300"],
  needs_review: ["Needs a look", "bg-amber-500/12 text-amber-300"],
  uploaded: ["Reading", "bg-white/[0.06] text-slate-300"],
  failed: ["Could not read", "bg-rose-500/12 text-rose-300"],
  rejected: ["Rejected", "bg-rose-500/12 text-rose-300"],
};

const card =
  "rounded-3xl border border-white/[0.07] bg-[linear-gradient(180deg,rgba(59,107,255,0.07),rgba(12,16,32,0.85)_45%)] p-6 transition duration-200 hover:-translate-y-0.5 hover:border-white/[0.14]";

function Panel({ title, meta, action, className = "", children }) {
  return (
    <section className={`${card} ${className}`}>
      <header className="mb-5 flex items-center justify-between gap-3">
        <h2 className="flex items-baseline gap-2.5 text-base font-medium text-white">
          {title}
          {meta && <span className="text-sm font-normal text-slate-500">{meta}</span>}
        </h2>
        {action}
      </header>
      {children}
    </section>
  );
}

function GlassTile({ label, value, note }) {
  return (
    <div className="rounded-2xl border border-white/[0.12] bg-white/[0.07] p-4 backdrop-blur-md">
      <p className="text-sm text-white/70">{label}</p>
      <p className="mt-2 text-2xl font-normal tabular-nums tracking-tight text-white sm:text-3xl">{value}</p>
      <p className="mt-2 text-xs text-white/60">{note}</p>
    </div>
  );
}

function WorkspaceOverview({ business }) {
  const currency = business.currency || "INR";
  const locale = business.locale || "en-IN";
  const money = (minor) => formatMinorAmount(minor ?? 0, currency, locale);
  const whole = (minor) => money(minor).replace(/[.,]00$/, "");

  const id = business.id;
  const summary = useQuery({ queryKey: ["finance", "latestSummary", id], queryFn: () => api.finance.latestSummary({ businessId: id }) });
  const docs = useQuery({ queryKey: ["documents", "list", id], queryFn: () => api.documents.list({ businessId: id }) });
  const ca = useQuery({ queryKey: ["assistant", "caReviews", id], queryFn: () => api.assistant.caReviews({ businessId: id }) });
  const actions = useQuery({ queryKey: ["actions", "list", id], queryFn: () => api.actions.list({ businessId: id }) });
  const intel = useQuery({ queryKey: ["intelligence", "overview", id], queryFn: () => api.intelligence.overview({ businessId: id }) });

  const s = summary.data || {};
  const rows = useMemo(() => (Array.isArray(docs.data) ? docs.data : []), [docs.data]);
  const flow = useMemo(() => monthlyFlow(rows), [rows]);
  const suppliers = useMemo(() => topSuppliers(rows), [rows]);
  const recent = useMemo(
    () => [...rows].sort((a, b) => new Date(b.document?.createdAt || 0) - new Date(a.document?.createdAt || 0)).slice(0, 5),
    [rows]
  );

  const waitingOnCa = (ca.data?.professionalReviews || []).filter((r) => !CLOSED_REVIEW.includes(String(r.status || "").toLowerCase())).length;
  const needsLook = rows.filter((r) => ["needs_review", "extracted"].includes(r.document?.status)).length;
  const gst = s.gstPositionMinor ?? 0;
  const [cashWhole, cashDecimals] = splitDecimals(money(s.cashMinor));

  const attention = [
    ...(actions.data || []).map((a) => ({
      key: `a${a.id}`,
      title: a.title,
      note: a.description,
      path: a.documentId ? `/documents/${a.documentId}` : a.taskId ? `/tasks/${a.taskId}` : "/tasks",
      icon: AlertTriangle,
      tone: "text-amber-300 bg-amber-500/10",
    })),
    ...(intel.data?.topFindings || [])
      .filter((f) => f.severity === "critical" || f.severity === "warning")
      .map((f, i) => ({
        key: `f${i}`,
        title: f.title,
        note: f.plainEnglish,
        path: f.actionPath || "/tasks",
        icon: f.severity === "critical" ? AlertTriangle : Clock,
        tone: f.severity === "critical" ? "text-rose-300 bg-rose-500/10" : "text-cyan-300 bg-cyan-500/10",
      })),
  ];

  const thisMonth = flow[flow.length - 1];
  const lastMonth = flow[flow.length - 2];
  const netChange = lastMonth?.net ? Math.round(((thisMonth.net - lastMonth.net) / Math.abs(lastMonth.net)) * 100) : null;
  const hasFlow = flow.some((m) => m.in || m.out);

  return (
    <div className="grid grid-cols-1 gap-5">
      {/* ── Hero: cash in hand and the four numbers that matter ── */}
      <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-[linear-gradient(135deg,#2148D8_0%,#16309A_42%,#0A1446_100%)] p-6 sm:p-8">
        <div aria-hidden="true" className="pointer-events-none absolute -left-20 top-10 size-80 rounded-full bg-[#5B84FF]/30 blur-3xl" />
        <svg aria-hidden="true" viewBox="0 0 1200 200" preserveAspectRatio="none" className="pointer-events-none absolute inset-x-0 bottom-6 h-32 w-full text-white/25">
          <path d="M0 150 C 200 150, 320 120, 480 135 S 760 70, 900 80 S 1100 40, 1200 20" fill="none" stroke="currentColor" strokeWidth="1.5" />
        </svg>

        <div className="relative grid grid-cols-1 items-center gap-8 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <p className="text-base text-white/80">Cash in hand</p>
              {s.receivablesMinor > 0 && (
                <span className="rounded-full border border-emerald-300/20 bg-emerald-400/10 px-2.5 py-0.5 text-xs text-emerald-200">
                  {whole(s.receivablesMinor)} to collect
                </span>
              )}
            </div>
            <p className="mt-3 text-5xl font-light tabular-nums tracking-tight text-white sm:text-6xl xl:text-7xl">
              {cashWhole}
              <span className="text-white/35">{cashDecimals}</span>
            </p>
            <p className="mt-4 text-sm text-white/70">
              {summary.isLoading
                ? "Loading your figures"
                : s.calculatedAt
                ? `Verified figures, updated ${new Date(s.calculatedAt).toLocaleDateString(locale, { day: "numeric", month: "short" })}`
                : "Upload your bills and invoices to see your figures"}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/invoice-studio" className="inline-flex h-11 items-center gap-2 rounded-xl bg-cyan-500 px-5 text-sm font-medium text-white shadow-[0_8px_24px_-8px_rgba(59,107,255,0.8)] transition hover:bg-cyan-600">
                <Plus className="size-4" />
                New invoice
              </Link>
              <Link href="/documents" className="inline-flex h-11 items-center rounded-xl border border-white/15 bg-white/[0.06] px-5 text-sm text-white transition hover:bg-white/[0.12]">
                Upload a bill
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <GlassTile label="Money in" value={whole(s.revenueMinor)} note="Verified sales" />
            <GlassTile label="Money out" value={whole(s.expensesMinor)} note="Verified expenses" />
            <GlassTile
              label={gst < 0 ? "GST credit" : "GST to pay"}
              value={whole(Math.abs(gst))}
              note={gst < 0 ? "Carry forward to next return" : "Output tax minus input credit"}
            />
            <GlassTile
              label="Waiting on your CA"
              value={waitingOnCa}
              note={ca.data?.assignedCa?.fullName ? `With ${ca.data.assignedCa.fullName}` : "No CA assigned yet"}
            />
          </div>
        </div>
      </section>

      {/* ── Cash flow, where money went, documents ── */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)]">
        <Panel title="Cash flow" meta="Last 6 months" className="lg:col-span-2 xl:col-span-1">
          <p className="text-3xl font-normal tabular-nums tracking-tight text-white">{whole(thisMonth?.net)}</p>
          <p className="mt-1 text-sm text-slate-400">
            Net this month
            {netChange !== null && (
              <span className={netChange >= 0 ? "text-emerald-400" : "text-rose-400"}>
                {" "}
                {netChange >= 0 ? "+" : ""}
                {netChange}% vs last month
              </span>
            )}
          </p>
          {hasFlow ? (
            <>
              <div className="mt-4 flex gap-4 text-xs text-slate-400">
                <span className="flex items-center gap-1.5"><span className="h-0.5 w-3 rounded bg-cyan-500" />Money in</span>
                <span className="flex items-center gap-1.5"><span className="h-0.5 w-3 rounded bg-slate-500" />Money out</span>
              </div>
              <div className="mt-2 h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={flow} margin={{ top: 8, right: 4, left: 4, bottom: 0 }}>
                    <defs>
                      <linearGradient id="flowIn" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#3B6BFF" stopOpacity={0.35} />
                        <stop offset="100%" stopColor="#3B6BFF" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: "#64748B", fontSize: 12 }} interval={0} padding={{ left: 8, right: 8 }} />
                    <Tooltip
                      cursor={{ stroke: "rgba(255,255,255,0.15)" }}
                      contentStyle={{ background: "#0B0F19", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 12, fontSize: 12 }}
                      formatter={(v, name) => [whole(v), name === "in" ? "Money in" : "Money out"]}
                    />
                    {/* intro animations off: with React 19 + Recharts 2 they sometimes never start and leave the chart blank */}
                    <Area type="monotone" dataKey="out" stroke="#64748B" strokeDasharray="4 4" strokeWidth={1.5} fill="none" isAnimationActive={false} />
                    <Area type="monotone" dataKey="in" stroke="#3B6BFF" strokeWidth={2} fill="url(#flowIn)" isAnimationActive={false} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </>
          ) : (
            <p className="mt-8 rounded-2xl border border-dashed border-white/10 p-6 text-center text-sm text-slate-400">
              Your chart fills in as Prava reads dated sales and purchase invoices.
            </p>
          )}
        </Panel>

        <Panel title="Where money went" meta="By supplier">
          <p className="text-3xl font-normal tabular-nums tracking-tight text-white">{whole(suppliers.total)}</p>
          <p className="mt-1 text-sm text-slate-400">Spent on purchase bills Prava has read</p>
          {suppliers.items.length ? (
            <ul className="mt-6 space-y-5">
              {suppliers.items.map((item, i) => (
                <li key={item.name}>
                  <div className="flex items-baseline justify-between gap-3 text-sm">
                    <span className="truncate text-slate-200">{item.name}</span>
                    <span className="shrink-0 tabular-nums text-slate-300">
                      {whole(item.amount)} <span className="text-slate-500">{item.share}%</span>
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 rounded-full bg-white/[0.06]">
                    <div className={`h-full rounded-full ${i === 0 ? "bg-cyan-500" : "bg-cyan-500/45"}`} style={{ width: `${Math.max(item.share, 2)}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-8 text-sm text-slate-400">No purchase bills yet.</p>
          )}
        </Panel>

        <Panel title="Documents" meta={`${rows.length} filed`}>
          <div className="flex min-h-56 flex-col">
            <div className="flex flex-1 items-center justify-center">
              <FolderArchive aria-hidden="true" className="size-32 text-cyan-400/40" strokeWidth={0.75} />
            </div>
            <div className="mt-4 flex items-center justify-between gap-3">
              <p className="text-sm text-slate-300">
                {needsLook ? `${needsLook} ${needsLook === 1 ? "bill needs" : "bills need"} a look` : "All caught up"}
              </p>
              <Link href="/documents" className="rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-sm text-white transition hover:border-white/20">
                Review
              </Link>
            </div>
          </div>
        </Panel>
      </div>

      {/* ── Recent documents and what needs attention ── */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <Panel
          title="Recent documents"
          action={
            <Link href="/documents" className="rounded-xl border border-white/10 px-3 py-1.5 text-sm text-white transition hover:border-white/20">
              See all
            </Link>
          }
        >
          {recent.length ? (
            <div className="-mx-2 overflow-x-auto">
              <table className="w-full min-w-[560px] text-left text-sm">
                <thead className="text-slate-500">
                  <tr>
                    <th className="px-2 pb-3 font-normal">Document</th>
                    <th className="px-2 pb-3 font-normal">Party</th>
                    <th className="px-2 pb-3 font-normal">Status</th>
                    <th className="px-2 pb-3 text-right font-normal">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {recent.map(({ document: d, extraction: e }) => {
                    const [label, tone] = docStatus[d.status] || [d.status, "bg-white/[0.06] text-slate-300"];
                    return (
                      <tr key={d.id} className="border-t border-white/[0.06]">
                        <td className="px-2 py-3.5">
                          <Link href={`/documents/${d.id}`} className="flex items-center gap-3 text-white hover:text-cyan-300">
                            <span className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-white/10 text-slate-400">
                              <FileText className="size-4" />
                            </span>
                            <span className="truncate">
                              {e?.invoiceNumber ? `${e.invoiceType === "sales" ? "Invoice" : "Bill"} ${e.invoiceNumber}` : d.originalName}
                            </span>
                          </Link>
                        </td>
                        <td className="truncate px-2 py-3.5 text-slate-300">{e?.vendorName || "Not read yet"}</td>
                        <td className="px-2 py-3.5">
                          <span className={`rounded-full px-2.5 py-1 text-xs ${tone}`}>{label}</span>
                        </td>
                        <td className="px-2 py-3.5 text-right tabular-nums text-white">{e?.totalMinor ? whole(e.totalMinor) : "—"}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-sm text-slate-400">
              Nothing uploaded yet.{" "}
              <Link href="/documents" className="text-cyan-300 hover:text-cyan-200">Upload your first bill</Link>
            </p>
          )}
        </Panel>

        <Panel title="Needs attention" meta={attention.length || undefined}>
          {attention.length ? (
            <ul className="-mx-2">
              {attention.slice(0, 4).map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.key}>
                    <Link href={item.path} className="flex items-center gap-3 rounded-2xl px-2 py-3 transition hover:bg-white/[0.04]">
                      <span className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${item.tone}`}>
                        <Icon className="size-4" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm text-white">{item.title}</span>
                        {item.note && <span className="mt-0.5 block truncate text-xs text-slate-400">{item.note}</span>}
                      </span>
                      <ChevronRight className="size-4 shrink-0 text-slate-500" />
                    </Link>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="text-sm text-slate-400">Nothing needs you right now.</p>
          )}
          <Link
            href="/ca-review"
            className="mt-4 flex items-center gap-3 rounded-2xl border border-white/[0.06] px-3 py-3 text-sm text-slate-300 transition hover:border-white/15 hover:text-white"
          >
            <Send className="size-4 text-cyan-400" />
            Send bills to your CA
          </Link>
        </Panel>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [, setLocation] = useLocation();
  const businesses = useQuery({
    queryKey: ["businesses", "list"],
    queryFn: () => api.businesses.list(),
    retry: false,
  });

  return (
    <DashboardLayout>
      {businesses.isLoading ? (
        <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 text-sm text-slate-400">
          <Loader2 className="size-6 animate-spin text-cyan-400" />
          <span>Opening your dashboard</span>
        </div>
      ) : businesses.error ? (
        <div className="mx-auto mt-20 max-w-lg rounded-3xl border border-red-500/20 bg-red-500/10 p-7 text-center">
          <AlertCircle className="mx-auto size-6 text-red-400" />
          <h2 className="mt-4 text-base font-medium text-white">Could not load your dashboard</h2>
          <p className="mt-2 text-sm text-slate-400">{businesses.error.message}</p>
          <Button onClick={() => businesses.refetch()} className="mt-5 rounded-xl">
            Try again
          </Button>
        </div>
      ) : businesses.data?.[0] ? (
        <WorkspaceOverview business={businesses.data[0]} />
      ) : (
        <div className="py-20 text-center">
          <Button onClick={() => setLocation("/onboarding")} className="rounded-xl">
            Set up your business
          </Button>
        </div>
      )}
    </DashboardLayout>
  );
}
