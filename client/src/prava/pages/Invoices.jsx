import { useMemo, useState } from "react";
import { useLocation, useSearch } from "wouter";
import { Plus, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { clients } from "../mockData";
import { inr, longDate } from "../format";
import { Card, Chip, PageHeader, StatusPill, btn, field } from "../ui";

const filters = ["All", "Pending", "Overdue", "Paid", "Draft"];
const gstRates = [0, 5, 12, 18, 28];
const today = () => new Date().toISOString().slice(0, 10);
const blankItem = () => ({ key: crypto.randomUUID(), desc: "", qty: 1, rate: "" });
const num = (v) => Math.max(0, Number(v) || 0);

function NewInvoiceDrawer({ open, onOpenChange, nextId, onSave }) {
  const [client, setClient] = useState("");
  const [date, setDate] = useState(today);
  const [items, setItems] = useState(() => [blankItem()]);
  const [gst, setGst] = useState(18);

  const filled = items.filter((i) => i.desc.trim() && num(i.qty) > 0 && num(i.rate) > 0);
  const subtotal = filled.reduce((s, i) => s + num(i.qty) * num(i.rate), 0);
  const tax = Math.round(subtotal * gst) / 100;
  const total = subtotal + tax;
  const valid = client.trim() && filled.length > 0;

  const update = (key, patch) => setItems((list) => list.map((i) => (i.key === key ? { ...i, ...patch } : i)));
  const reset = () => { setClient(""); setDate(today()); setItems([blankItem()]); setGst(18); };

  const save = (e) => {
    e.preventDefault();
    if (!valid) return;
    onSave({ id: nextId, client: client.trim(), date, amount: total, status: "Pending" });
    toast.success(`${nextId} created for ${client.trim()}`);
    reset();
    onOpenChange(false);
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="prava w-full gap-0 border-white/8 bg-p-card p-0 font-prava text-white sm:max-w-xl">
        <SheetHeader className="border-b border-white/6 p-6">
          <SheetTitle className="text-lg font-normal text-white">New invoice</SheetTitle>
          <SheetDescription className="text-sm text-p-muted">{nextId}. Totals update as you type.</SheetDescription>
        </SheetHeader>
        <form onSubmit={save} className="flex min-h-0 flex-1 flex-col">
          <div className="flex-1 space-y-6 overflow-y-auto p-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="grid gap-1.5 text-xs text-p-muted">
                Client
                <input className={field} list="prava-clients" value={client} onChange={(e) => setClient(e.target.value)} placeholder="Choose or type a name" required />
                <datalist id="prava-clients">{clients.map((c) => <option key={c} value={c} />)}</datalist>
              </label>
              <label className="grid gap-1.5 text-xs text-p-muted">
                Invoice date
                <input type="date" className={`${field} [color-scheme:dark]`} value={date} onChange={(e) => setDate(e.target.value)} required />
              </label>
            </div>

            <fieldset>
              <legend className="mb-2 text-xs text-p-muted">Items</legend>
              <div className="grid gap-2">
                {items.map((item, idx) => (
                  <div key={item.key} className="grid grid-cols-[minmax(0,1fr)_64px_104px_36px] items-center gap-2">
                    <input className={field} aria-label={`Item ${idx + 1} description`} placeholder="Description" value={item.desc} onChange={(e) => update(item.key, { desc: e.target.value })} />
                    <input className={`${field} px-2 text-right [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none`} aria-label={`Item ${idx + 1} quantity`} type="number" min="0" step="1" inputMode="numeric" value={item.qty} onChange={(e) => update(item.key, { qty: e.target.value })} />
                    <input className={`${field} px-2 text-right [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none`} aria-label={`Item ${idx + 1} rate in rupees`} type="number" min="0" step="0.01" inputMode="decimal" placeholder="Rate" value={item.rate} onChange={(e) => update(item.key, { rate: e.target.value })} />
                    <button type="button" aria-label={`Remove item ${idx + 1}`} disabled={items.length === 1} onClick={() => setItems((list) => list.filter((i) => i.key !== item.key))} className="grid size-9 place-items-center rounded-lg text-p-muted transition-colors duration-150 hover:bg-white/6 hover:text-rose-300 disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-p-muted">
                      <Trash2 className="size-4" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
              <button type="button" onClick={() => setItems((list) => [...list, blankItem()])} className={`${btn.small} mt-3`}>
                <Plus className="size-3.5" aria-hidden="true" />Add item
              </button>
            </fieldset>

            <label className="grid max-w-40 gap-1.5 text-xs text-p-muted">
              GST rate
              <select className={`${field} [color-scheme:dark]`} value={gst} onChange={(e) => setGst(Number(e.target.value))}>
                {gstRates.map((r) => <option key={r} value={r}>{r}%</option>)}
              </select>
            </label>

            <dl className="grid gap-2 rounded-2xl border border-white/6 bg-white/[0.02] p-4 text-sm">
              <div className="flex justify-between"><dt className="text-p-muted">Subtotal</dt><dd className="tabular-nums">{inr(subtotal)}</dd></div>
              <div className="flex justify-between"><dt className="text-p-muted">GST at {gst}%</dt><dd className="tabular-nums">{inr(tax)}</dd></div>
              <div className="mt-1 flex justify-between border-t border-white/6 pt-3 text-base"><dt>Total</dt><dd className="tabular-nums">{inr(total)}</dd></div>
            </dl>
          </div>
          <div className="flex justify-end gap-3 border-t border-white/6 p-6">
            <button type="button" className={btn.ghost} onClick={() => onOpenChange(false)}>Cancel</button>
            <button type="submit" className={btn.primary} disabled={!valid}>Save invoice</button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
}

export default function Invoices({ invoices, onAdd }) {
  const search = useSearch();
  const [, navigate] = useLocation();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All");
  const open = new URLSearchParams(search).get("new") === "1";
  const setOpen = (v) => navigate(v ? "/invoices?new=1" : "/invoices", { replace: true });

  const counts = useMemo(() => Object.fromEntries(filters.map((f) => [f, f === "All" ? invoices.length : invoices.filter((i) => i.status === f).length])), [invoices]);
  const q = query.trim().toLowerCase();
  const shown = invoices.filter((i) => (filter === "All" || i.status === filter) && (!q || i.id.toLowerCase().includes(q) || i.client.toLowerCase().includes(q)));
  const nextId = `INV-${Math.max(...invoices.map((i) => Number(i.id.slice(4)))) + 1}`;

  return (
    <>
      <PageHeader
        title="Invoices"
        subtitle={`${counts.Pending + counts.Overdue} unpaid, ${counts.Overdue} overdue`}
        action={<button type="button" className={btn.primary} onClick={() => setOpen(true)}><Plus className="size-4" aria-hidden="true" />New invoice</button>}
      />
      <Card lift={false}>
        <div className="mb-5 flex flex-wrap items-center gap-3">
          <label className="relative w-full sm:w-72">
            <span className="sr-only">Search invoices</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-p-muted" aria-hidden="true" />
            <input className={`${field} pl-9`} value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by number or client" />
          </label>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by status">
            {filters.map((f) => (
              <Chip key={f} active={filter === f} onClick={() => setFilter(f)}>{f} <span className="tabular-nums opacity-60">{counts[f]}</span></Chip>
            ))}
          </div>
        </div>
        <div className="-mx-6 overflow-x-auto px-6">
          <table className="w-full min-w-[620px] text-sm">
            <thead>
              <tr className="text-left text-xs text-p-muted">
                <th className="pb-3 font-normal">Number</th>
                <th className="pb-3 font-normal">Client</th>
                <th className="pb-3 font-normal">Date</th>
                <th className="pb-3 text-right font-normal">Amount</th>
                <th className="pb-3 pl-6 font-normal">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/6">
              {shown.map((i) => (
                <tr key={i.id} className="transition-colors duration-150 hover:bg-white/[0.02]">
                  <td className="py-3.5 tabular-nums">{i.id}</td>
                  <td className="py-3.5">{i.client}</td>
                  <td className="py-3.5 text-p-muted">{longDate(i.date)}</td>
                  <td className="py-3.5 text-right tabular-nums">{inr(i.amount)}</td>
                  <td className="py-3.5 pl-6"><StatusPill status={i.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
          {shown.length === 0 && (
            <div className="py-12 text-center text-sm text-p-muted">
              No invoices match.{" "}
              <button type="button" className="text-p-accent hover:underline" onClick={() => { setQuery(""); setFilter("All"); }}>Clear filters</button>
            </div>
          )}
        </div>
      </Card>
      <NewInvoiceDrawer open={open} onOpenChange={setOpen} nextId={nextId} onSave={onAdd} />
    </>
  );
}
