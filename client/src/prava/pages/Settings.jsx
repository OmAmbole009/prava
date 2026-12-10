import { useState } from "react";
import { Check, Moon, Sun } from "lucide-react";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { business, notificationSettings } from "../mockData";
import { Card, PageHeader, btn, field } from "../ui";

// 2 digits state code, 10 character PAN, entity number, Z, check character
const GSTIN = /^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;

function Profile() {
  const [form, setForm] = useState({ name: business.name, gstin: business.gstin, address: business.address });
  const gstinBad = form.gstin && !GSTIN.test(form.gstin);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: k === "gstin" ? e.target.value.toUpperCase().trim() : e.target.value }));
  const save = (e) => {
    e.preventDefault();
    if (gstinBad || !form.name.trim()) return;
    toast.success("Business profile saved");
  };
  return (
    <Card title="Business profile" lift={false}>
      <form onSubmit={save} className="grid gap-4">
        <label className="grid gap-1.5 text-xs text-p-muted">
          Business name
          <input className={field} value={form.name} onChange={set("name")} required />
        </label>
        <label className="grid gap-1.5 text-xs text-p-muted">
          GSTIN
          <input className={cn(field, "uppercase tabular-nums", gstinBad && "border-rose-400/60")} value={form.gstin} onChange={set("gstin")} maxLength={15} aria-invalid={gstinBad || undefined} aria-describedby="gstin-help" />
          <span id="gstin-help" className={gstinBad ? "text-rose-300" : ""}>{gstinBad ? "A GSTIN has 15 characters, like 27AAKCS4821M1ZP" : "15 characters, printed on your GST certificate"}</span>
        </label>
        <label className="grid gap-1.5 text-xs text-p-muted">
          Address
          <textarea className={cn(field, "h-24 resize-none py-2.5")} value={form.address} onChange={set("address")} />
        </label>
        <div><button type="submit" className={btn.primary} disabled={gstinBad || !form.name.trim()}>Save profile</button></div>
      </form>
    </Card>
  );
}

function Notifications() {
  const [prefs, setPrefs] = useState(notificationSettings);
  return (
    <Card title="Notifications" lift={false}>
      <ul className="divide-y divide-white/6">
        {prefs.map((p) => (
          <li key={p.id} className="flex items-center gap-4 py-3.5 first:pt-0 last:pb-0">
            <label htmlFor={`n-${p.id}`} className="min-w-0 flex-1 cursor-pointer">
              <span className="block text-sm text-white">{p.label}</span>
              <span className="block text-xs text-p-muted">{p.hint}</span>
            </label>
            <Switch
              id={`n-${p.id}`}
              checked={p.on}
              onCheckedChange={(on) => setPrefs((list) => list.map((x) => (x.id === p.id ? { ...x, on } : x)))}
              className="data-[state=checked]:bg-p-accent data-[state=unchecked]:bg-white/12"
            />
          </li>
        ))}
      </ul>
    </Card>
  );
}

function Theme() {
  const options = [
    { id: "dark", label: "Dark", icon: Moon, available: true },
    { id: "light", label: "Light", icon: Sun, available: false },
  ];
  return (
    <Card title="Theme" lift={false}>
      <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label="Theme">
        {options.map(({ id, label, icon: Icon, available }) => (
          <button
            key={id}
            type="button"
            role="radio"
            aria-checked={id === "dark"}
            disabled={!available}
            className={cn(
              "flex items-center gap-3 rounded-2xl border p-4 text-left text-sm transition-colors duration-150",
              id === "dark" ? "border-p-accent/60 bg-p-accent/8" : "border-white/8 opacity-50",
            )}
          >
            <Icon className="size-4" aria-hidden="true" />
            <span className="flex-1">{label}<span className="block text-xs text-p-muted">{available ? "In use" : "Not available yet"}</span></span>
            {id === "dark" && <Check className="size-4 text-p-accent" aria-hidden="true" />}
          </button>
        ))}
      </div>
    </Card>
  );
}

export default function Settings() {
  return (
    <>
      <PageHeader title="Settings" subtitle={business.name} />
      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <Profile />
        <div className="grid gap-5">
          <Notifications />
          <Theme />
        </div>
      </div>
    </>
  );
}
