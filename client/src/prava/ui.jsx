import { cn } from "@/lib/utils";

export function Card({ title, action, children, className, lift = true }) {
  return (
    <section
      className={cn(
        "rounded-3xl border border-white/6 bg-p-card p-6",
        lift && "transition-[transform,border-color] duration-200 hover:-translate-y-0.5 hover:border-white/12",
        className,
      )}
    >
      {(title || action) && (
        <div className="mb-5 flex items-center gap-3">
          {title && <h2 className="text-base font-medium text-white">{title}</h2>}
          {action && <div className="ml-auto">{action}</div>}
        </div>
      )}
      {children}
    </section>
  );
}

export const Label = ({ children, className }) => <p className={cn("text-xs text-p-muted", className)}>{children}</p>;

const good = ["bg-emerald-400/10 text-emerald-300", "bg-emerald-400"];
const wait = ["bg-amber-400/10 text-amber-300", "bg-amber-400"];
const tones = {
  Paid: good,
  Filed: good,
  Matched: good,
  Pending: wait,
  "Due soon": wait,
  Upcoming: ["bg-sky-400/10 text-sky-300", "bg-sky-400"],
  Overdue: ["bg-rose-400/10 text-rose-300", "bg-rose-400"],
  Draft: ["bg-white/6 text-p-muted", "bg-zinc-500"],
};

export function StatusPill({ status }) {
  const [pill, dot] = tones[status] ?? tones.Draft;
  return (
    <span className={cn("inline-flex h-6 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 text-xs", pill)}>
      <span className={cn("size-1.5 rounded-full", dot)} aria-hidden="true" />
      {status}
    </span>
  );
}

export function GlassTile({ label, value, hint }) {
  return (
    <div className="rounded-[14px] border border-white/12 bg-white/8 p-4 backdrop-blur-md transition-colors duration-200 hover:border-white/20">
      <p className="text-xs text-white/70">{label}</p>
      <p className="mt-1 text-2xl font-light tracking-tight text-white tabular-nums">{value}</p>
      {hint && <p className="mt-0.5 text-xs text-white/60">{hint}</p>}
    </div>
  );
}

export function PageHeader({ title, subtitle, action }) {
  return (
    <div className="mb-6 flex flex-wrap items-end gap-4">
      <div>
        <h1 className="text-2xl font-normal tracking-tight text-white">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-p-muted">{subtitle}</p>}
      </div>
      {action && <div className="ml-auto">{action}</div>}
    </div>
  );
}

export const btn = {
  primary:
    "inline-flex h-10 items-center gap-2 rounded-xl bg-p-accent px-4 text-sm font-medium text-white transition-[background-color,transform] duration-150 hover:bg-[#5580FF] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40",
  ghost:
    "inline-flex h-10 items-center gap-2 rounded-xl border border-white/10 bg-white/4 px-4 text-sm text-white transition-[background-color,border-color] duration-150 hover:border-white/20 hover:bg-white/8 disabled:cursor-not-allowed disabled:opacity-40",
  small:
    "inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/10 bg-white/4 px-3 text-xs text-white transition-[background-color,border-color] duration-150 hover:border-white/20 hover:bg-white/8 disabled:cursor-not-allowed disabled:opacity-40",
};

export const field =
  "h-10 w-full rounded-xl border border-white/8 bg-white/[0.03] px-3 text-sm text-white placeholder:text-p-muted transition-colors duration-150 hover:border-white/14 focus:border-p-accent/60 focus:outline-none";

export function Chip({ active, children, ...props }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      className={cn(
        "h-8 rounded-full border px-3 text-xs transition-colors duration-150",
        active ? "border-white bg-white text-p-bg" : "border-white/10 text-p-muted hover:border-white/20 hover:text-white",
      )}
      {...props}
    >
      {children}
    </button>
  );
}
