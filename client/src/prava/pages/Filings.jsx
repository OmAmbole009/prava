import { useState } from "react";
import { Check } from "lucide-react";
import { toast } from "sonner";
import { complianceScore, daysUntil, longDate } from "../format";
import { Card, Chip, PageHeader, StatusPill, btn } from "../ui";

const types = ["All", "GST", "TDS", "ITR"];
const monthLabel = new Intl.DateTimeFormat("en-IN", { month: "long", year: "numeric" });

function ScoreRing({ score }) {
  const r = 52;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative size-36 shrink-0">
      <svg viewBox="0 0 128 128" className="size-full -rotate-90" role="img" aria-label={`Compliance score ${score}%`}>
        <defs>
          <linearGradient id="scoreGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#7C3AED" />
            <stop offset="100%" stopColor="#EC4899" />
          </linearGradient>
        </defs>
        <circle cx="64" cy="64" r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="10" />
        <circle cx="64" cy="64" r={r} fill="none" stroke="url(#scoreGrad)" strokeWidth="10" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - score / 100)} className="transition-[stroke-dashoffset] duration-500 motion-reduce:transition-none" />
      </svg>
      <div className="absolute inset-0 grid place-content-center text-center">
        <p className="text-3xl font-light tabular-nums">{score}%</p>
        <p className="text-xs text-p-muted">on time</p>
      </div>
    </div>
  );
}

function FilingCard({ f, onMarkFiled }) {
  const d = daysUntil(f.due);
  const when = f.status === "Filed" ? "Filed" : d < 0 ? `${-d} days late` : d === 0 ? "Due today" : `Due in ${d} days`;
  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-white/6 bg-p-card p-5 transition-[transform,border-color] duration-200 hover:-translate-y-0.5 hover:border-white/12">
      <div className="flex items-start gap-3">
        <span className="grid h-7 min-w-11 place-items-center rounded-lg bg-white/6 px-2 text-xs text-white/80">{f.type}</span>
        <div className="min-w-0 flex-1">
          <p className="text-sm text-white">{f.name}</p>
          <p className="text-xs text-p-muted">{f.period}</p>
        </div>
        <StatusPill status={f.status} />
      </div>
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs text-p-muted">
          <span className="text-white/80">{longDate(f.due)}</span>, {when}
        </p>
        {f.status === "Filed" ? (
          <span className="inline-flex items-center gap-1.5 text-xs text-emerald-300"><Check className="size-3.5" aria-hidden="true" />Done</span>
        ) : (
          <button type="button" className={btn.small} onClick={() => { onMarkFiled(f.id); toast.success(`${f.name} for ${f.period} marked as filed`); }}>
            Mark as filed
          </button>
        )}
      </div>
    </div>
  );
}

export default function Filings({ filings, onMarkFiled }) {
  const [type, setType] = useState("All");
  const count = (s) => filings.filter((f) => f.status === s).length;
  const shown = filings.filter((f) => type === "All" || f.type === type).sort((a, b) => a.due.localeCompare(b.due));
  const groups = Object.entries(shown.reduce((acc, f) => ((acc[f.due.slice(0, 7)] ??= []).push(f), acc), {}));

  return (
    <>
      <PageHeader title="Filings" subtitle="GST, TDS and income tax deadlines in one timeline" />
      <Card lift={false} className="mb-6 flex flex-col items-center gap-8 sm:flex-row">
        <ScoreRing score={complianceScore(filings)} />
        <div className="grid w-full flex-1 grid-cols-2 gap-3 lg:grid-cols-4">
          {[["Overdue", "text-rose-300"], ["Due soon", "text-amber-300"], ["Upcoming", "text-sky-300"], ["Filed", "text-emerald-300"]].map(([s, tone]) => (
            <div key={s} className="rounded-2xl border border-white/6 bg-white/[0.02] p-4">
              <p className="text-xs text-p-muted">{s}</p>
              <p className={`mt-1 text-2xl font-light tabular-nums ${tone}`}>{count(s)}</p>
            </div>
          ))}
        </div>
      </Card>

      <div className="mb-5 flex flex-wrap gap-2" role="group" aria-label="Filter by tax type">
        {types.map((t) => <Chip key={t} active={type === t} onClick={() => setType(t)}>{t}</Chip>)}
      </div>

      <ol className="grid gap-8">
        {groups.map(([month, list]) => (
          <li key={month} className="relative grid gap-3 border-l border-white/8 pl-6">
            <span className="absolute -left-[5px] top-1.5 size-2.5 rounded-full bg-p-accent ring-4 ring-p-bg" aria-hidden="true" />
            <h2 className="text-sm text-white/80">{monthLabel.format(new Date(`${month}-01T00:00:00`))}</h2>
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {list.map((f) => <FilingCard key={f.id} f={f} onMarkFiled={onMarkFiled} />)}
            </div>
          </li>
        ))}
      </ol>
    </>
  );
}
