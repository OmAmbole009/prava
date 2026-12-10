import { useState } from "react";
import { Link, Route, Switch, useLocation } from "wouter";
import { Asterisk, Bell, CalendarCheck, FileText, FolderOpen, LayoutGrid, Settings as SettingsIcon, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { business, filings as filingsSeed, invoices as invoicesSeed } from "./mockData";
import Dashboard from "./pages/Dashboard";
import Invoices from "./pages/Invoices";
import Filings from "./pages/Filings";
import Documents from "./pages/Documents";
import Assistant from "./pages/Assistant";
import Settings from "./pages/Settings";

const nav = [
  { href: "/", label: "Dashboard", icon: LayoutGrid },
  { href: "/invoices", label: "Invoices", icon: FileText },
  { href: "/filings", label: "Filings", icon: CalendarCheck },
  { href: "/documents", label: "Documents", icon: FolderOpen },
  { href: "/settings", label: "Settings", icon: SettingsIcon },
];

const isActive = (location, href) => (href === "/" ? location === "/" : location.startsWith(href));

function TopBar({ location }) {
  return (
    <header className="flex h-16 items-center gap-4">
      <Link href="/" className="flex items-center gap-2 text-white" aria-label="Prava dashboard">
        <Asterisk className="size-7" strokeWidth={2.25} aria-hidden="true" />
        <span className="text-lg font-semibold tracking-tight">Prava</span>
      </Link>
      <nav aria-label="Main" className="mx-auto hidden items-center gap-1.5 rounded-full border border-white/8 bg-white/4 p-1.5 backdrop-blur-md md:flex">
        {nav.map(({ href, label, icon: Icon }) => {
          const active = isActive(location, href);
          return (
            <Link
              key={href}
              href={href}
              aria-label={label}
              title={label}
              aria-current={active ? "page" : undefined}
              className={cn(
                "grid size-10 place-items-center transition-colors duration-150",
                active ? "rounded-xl bg-white text-p-bg" : "rounded-full bg-white/4 text-white/70 hover:bg-white/10 hover:text-white",
              )}
            >
              <Icon className="size-[18px]" aria-hidden="true" />
            </Link>
          );
        })}
      </nav>
      <div className="ml-auto flex items-center gap-2 md:ml-0">
        <button type="button" aria-label="Notifications, 2 new" className="relative grid size-10 place-items-center rounded-full border border-white/8 bg-white/4 text-white/80 backdrop-blur-md transition-colors duration-150 hover:bg-white/10 hover:text-white">
          <Bell className="size-[18px]" aria-hidden="true" />
          <span className="absolute right-2.5 top-2.5 size-2 rounded-full bg-p-accent ring-2 ring-p-bg" aria-hidden="true" />
        </button>
        <Link href="/settings" aria-label={`${business.owner}, settings`} className="grid size-10 place-items-center rounded-full bg-gradient-to-br from-p-accent to-[#1E2A78] text-sm font-medium text-white ring-1 ring-white/15">
          {business.initials}
        </Link>
      </div>
    </header>
  );
}

function BottomTabs({ location }) {
  return (
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-40 border-t border-white/8 bg-p-bg/85 px-2 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:hidden">
      <ul className="grid grid-cols-5">
        {nav.map(({ href, label, icon: Icon }) => {
          const active = isActive(location, href);
          return (
            <li key={href}>
              <Link href={href} aria-current={active ? "page" : undefined} className={cn("flex h-16 flex-col items-center justify-center gap-1 text-[11px]", active ? "text-white" : "text-p-muted")}>
                <span className={cn("grid h-7 w-12 place-items-center rounded-full transition-colors duration-150", active && "bg-white/10")}>
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export default function PravaApp() {
  const [location] = useLocation();
  const [invoices, setInvoices] = useState(invoicesSeed);
  const [filings, setFilings] = useState(filingsSeed);
  const markFiled = (id) => setFilings((list) => list.map((f) => (f.id === id ? { ...f, status: "Filed" } : f)));
  const addInvoice = (inv) => setInvoices((list) => [inv, ...list]);

  return (
    <div className="prava min-h-screen bg-p-bg font-prava text-white antialiased">
      <div className="mx-auto max-w-[1400px] px-4 pb-28 md:px-8 md:pb-12">
        <TopBar location={location} />
        <main className="pt-4">
          <Switch>
            <Route path="/">{() => <Dashboard invoices={invoices} filings={filings} />}</Route>
            <Route path="/invoices">{() => <Invoices invoices={invoices} onAdd={addInvoice} />}</Route>
            <Route path="/filings">{() => <Filings filings={filings} onMarkFiled={markFiled} />}</Route>
            <Route path="/documents" component={Documents} />
            <Route path="/assistant" component={Assistant} />
            <Route path="/settings" component={Settings} />
            <Route>
              <p className="py-24 text-center text-p-muted">
                This page does not exist. <Link href="/" className="text-p-accent hover:underline">Go to the dashboard</Link>
              </p>
            </Route>
          </Switch>
        </main>
      </div>
      {location !== "/assistant" && (
        <Link
          href="/assistant"
          className="fixed bottom-20 right-4 z-40 inline-flex h-12 items-center gap-2 rounded-full bg-p-accent px-5 text-sm font-medium text-white shadow-[0_12px_32px_-8px_rgba(59,107,255,0.6)] transition-[background-color,transform] duration-150 hover:-translate-y-0.5 hover:bg-[#5580FF] md:bottom-8 md:right-8"
        >
          <Sparkles className="size-4" aria-hidden="true" />
          Ask Prava AI
        </Link>
      )}
      <BottomTabs location={location} />
    </div>
  );
}
