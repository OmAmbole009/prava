import { Link } from "wouter";
import { Area, AreaChart, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis } from "recharts";
import { Plus } from "lucide-react";
import { activity, expenses, heroStats, revenueTrend } from "../mockData";
import { complianceScore, daysUntil, inr, inrParts, shortDate } from "../format";
import { Card, GlassTile, Label, StatusPill, btn } from "../ui";

// chart intro animations are off: in this React 19 + Recharts 2 setup they sometimes never start and leave the chart blank
const donutColors = ["#7C3AED", "#9A3BE3", "#B83ED4", "#D442BC", "#EC4899"];

function Hero({ invoices, filings }) {
  const unpaid = invoices.filter((i) => i.status === "Pending" || i.status === "Overdue");
  const receivables = unpaid.reduce((s, i) => s + i.amount, 0);
  const [whole, decimals] = inrParts(receivables);
  const lateInvoices = unpaid.filter((i) => i.status === "Overdue").length;
  const lateFilings = filings.filter((f) => f.status === "Overdue").length;
  return (
    <section className="relative isolate overflow-hidden rounded-3xl border border-white/10 bg-[linear-gradient(115deg,#1E2A78_0%,#2B4BD8_48%,#0E1640_100%)] p-6 md:p-8">
      {/* the soft glowing shape behind the content */}
      <div aria-hidden="true" className="pointer-events-none absolute left-[36%] top-1/2 -z-10 size-[420px] -translate-y-1/2 rounded-full bg-[radial-gradient(circle_at_35%_30%,rgba(170,195,255,0.5),rgba(59,107,255,0.22)_40%,transparent_70%)] blur-2xl" />
      <div aria-hidden="true" className="pointer-events-none absolute left-[44%] top-[60%] -z-10 h-[220px] w-[520px] -translate-y-1/2 -rotate-12 rounded-[50%] border-[36px] border-white/8 blur-xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 -z-10 size-72 rounded-full bg-[#0E1640]/70 blur-3xl" />

      <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,460px)]">
        <div className="min-w-0">
          <Label className="text-white/70">Total receivables</Label>
          <p className="mt-3 break-words text-[44px] font-light leading-none tracking-tight tabular-nums sm:text-[56px] md:text-[64px]">
            {whole}<span className="opacity-40">{decimals}</span>
          </p>
          <p className="mt-4 text-sm text-white/70">From {unpaid.length} unpaid invoices, {lateInvoices} overdue</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/invoices?new=1" className={btn.primary}><Plus className="size-4" aria-hidden="true" />New invoice</Link>
            <Link href="/invoices" className={btn.ghost}>View invoices</Link>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <GlassTile label="Monthly revenue" value={inr(heroStats.monthlyRevenue)} hint={`+${heroStats.revenueChange}% vs November`} />
          <GlassTile label="Pending invoices" value={unpaid.length} hint={`${inr(receivables)} to collect`} />
          <GlassTile label="GST due this month" value={inr(heroStats.gstDue)} hint={`Due ${shortDate(heroStats.gstDueDate)}`} />
          <GlassTile label="Compliance score" value={`${complianceScore(filings)}%`} hint={lateFilings ? `${lateFilings} filing overdue` : "Nothing overdue"} />
        </div>
      </div>
    </section>
  );
}

function Deadlines({ filings }) {
  const next = filings.filter((f) => f.status !== "Filed").sort((a, b) => a.due.localeCompare(b.due)).slice(0, 4);
  return (
    <Card title="Upcoming deadlines" action={<Link href="/filings" className="text-xs text-p-accent hover:underline">See all</Link>}>
      {next.length === 0 ? (
        <p className="py-8 text-center text-sm text-p-muted">Everything is filed</p>
      ) : (
        <ul className="divide-y divide-white/6">
          {next.map((f) => {
            const d = daysUntil(f.due);
            return (
              <li key={f.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm text-white">{f.name}</p>
                  <p className="text-xs text-p-muted">{shortDate(f.due)}, {d < 0 ? `${-d} days late` : d === 0 ? "today" : `in ${d} days`}</p>
                </div>
                <StatusPill status={f.status} />
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}

function Expenses() {
  const total = expenses.reduce((s, e) => s + e.value, 0);
  return (
    <Card title="Expenses by category" action={<Label>December</Label>}>
      <div className="relative mx-auto h-48 w-48">
        <ResponsiveContainer>
          <PieChart>
            <Pie data={expenses} dataKey="value" nameKey="name" innerRadius={66} outerRadius={88} paddingAngle={3} cornerRadius={6} stroke="none" startAngle={90} endAngle={-270} isAnimationActive={false}>
              {expenses.map((e, i) => <Cell key={e.name} fill={donutColors[i]} />)}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 grid place-content-center text-center">
          <Label>Total</Label>
          <p className="text-xl font-light tabular-nums">{inr(total)}</p>
        </div>
      </div>
      <ul className="mt-5 grid gap-2">
        {expenses.map((e, i) => (
          <li key={e.name} className="flex items-center gap-2 text-sm">
            <span className="size-2 rounded-sm" style={{ background: donutColors[i] }} aria-hidden="true" />
            <span className="text-p-muted">{e.name}</span>
            <span className="ml-auto tabular-nums">{inr(e.value)}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}

function ChartTip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-white/10 bg-p-raised/95 px-3 py-2 text-xs backdrop-blur-md">
      <p className="text-p-muted">{label}</p>
      <p className="text-sm tabular-nums text-white">{inr(payload[0].value)}</p>
    </div>
  );
}

function RevenueTrend() {
  const last = revenueTrend.at(-1).revenue;
  const first = revenueTrend[0].revenue;
  return (
    <Card title="Revenue trend" action={<Label>Last 6 months</Label>} className="flex flex-col md:col-span-2 xl:col-span-1">
      <p className="text-3xl font-light tabular-nums">{inr(last)}</p>
      <p className="mt-1 text-xs text-p-muted"><span className="text-emerald-300">+{Math.round(((last - first) / first) * 100)}%</span> since July</p>
      <div className="mt-4 h-52 min-h-52 flex-1">
        <ResponsiveContainer>
          <AreaChart data={revenueTrend} margin={{ top: 8, right: 4, left: 4, bottom: 0 }}>
            <defs>
              <linearGradient id="revStroke" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#7C3AED" />
                <stop offset="100%" stopColor="#EC4899" />
              </linearGradient>
              <linearGradient id="revFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#B83ED4" stopOpacity={0.35} />
                <stop offset="100%" stopColor="#7C3AED" stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis dataKey="month" axisLine={false} tickLine={false} interval={0} padding={{ left: 12, right: 12 }} tick={{ fill: "#8A8F98", fontSize: 12 }} dy={8} />
            <Tooltip content={<ChartTip />} cursor={{ stroke: "rgba(255,255,255,0.12)" }} />
            <Area type="monotone" dataKey="revenue" stroke="url(#revStroke)" strokeWidth={2.5} fill="url(#revFill)" isAnimationActive={false} activeDot={{ r: 5, fill: "#EC4899", stroke: "#14161C", strokeWidth: 2 }} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}

function RecentActivity() {
  return (
    <Card title="Recent activity" lift={false}>
      <div className="-mx-6 overflow-x-auto px-6">
        <table className="w-full min-w-[560px] text-sm">
          <thead>
            <tr className="text-left text-xs text-p-muted">
              <th className="pb-3 font-normal">Date</th>
              <th className="pb-3 font-normal">Description</th>
              <th className="pb-3 text-right font-normal">Amount</th>
              <th className="pb-3 pl-6 font-normal">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/6">
            {activity.map((a) => (
              <tr key={a.id} className="transition-colors duration-150 hover:bg-white/[0.02]">
                <td className="py-3.5 text-p-muted tabular-nums">{shortDate(a.date)}</td>
                <td className="py-3.5">{a.description}</td>
                <td className={`py-3.5 text-right tabular-nums ${a.amount > 0 ? "text-emerald-300" : "text-white"}`}>
                  {a.amount > 0 ? "+" : "−"}{inr(Math.abs(a.amount))}
                </td>
                <td className="py-3.5 pl-6"><StatusPill status={a.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

export default function Dashboard({ invoices, filings }) {
  return (
    <div className="grid grid-cols-1 gap-5">
      <Hero invoices={invoices} filings={filings} />
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        <Deadlines filings={filings} />
        <Expenses />
        <RevenueTrend />
      </div>
      <RecentActivity />
    </div>
  );
}
