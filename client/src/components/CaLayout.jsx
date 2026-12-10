import { useAuth } from "@/_core/hooks/useAuth";
import TopNav from "@/components/TopNav";
import { Button } from "@/components/ui/button";
import { ShieldAlert } from "lucide-react";
import { useLocation } from "wouter";

const caNavItems = [
  { label: "Dashboard", path: "/ca/dashboard" },
  { label: "Clients", path: "/ca/clients" },
  { label: "Review tasks", path: "/ca/tasks" },
  { label: "Client requests", path: "/ca/requests" },
  { label: "Profile", path: "/ca/profile" },
  { label: "Computation suite", path: "/ca-suite" },
];

export default function CaLayout({ children, title, subtitle }) {
  const [location, setLocation] = useLocation();
  const { user, loading, logout } = useAuth({ redirectOnUnauthenticated: true, redirectPath: "/ca/login" });

  const isProfessional = user?.role === "ca" || user?.role === "admin";

  if (!loading && user && !isProfessional) {
    return (
      <div className="space-scene flex min-h-screen flex-col items-center justify-center px-6 text-center text-slate-300">
        <div className="max-w-md rounded-2xl border border-amber-500/30 bg-[#0A0F16] p-8 shadow-sm">
          <div className="mx-auto flex size-12 items-center justify-center rounded-2xl border border-amber-500/20 bg-amber-500/10 text-amber-400">
            <ShieldAlert className="size-6" />
          </div>
          <h1 className="mt-4 text-lg font-semibold text-white">Chartered Accountant Portal</h1>
          <p className="mt-2 text-xs leading-5 text-slate-400">
            This workspace is restricted to verified professional accounts provisioned by a Prava administrator.
          </p>
          <Button className="mt-6 w-full text-xs" onClick={() => setLocation("/dashboard")}>
            Return to business workspace
          </Button>
        </div>
      </div>
    );
  }

  const isCurrent = (path) => {
    if (path === "/ca/dashboard") return location === path || location === "/ca";
    return location === path || location.startsWith(`${path}/`);
  };

  return (
    <div className="space-scene min-h-screen text-slate-200 antialiased">
      <div className="space-sky" aria-hidden="true" />
      <TopNav
        home="/ca/dashboard"
        context="CA desk"
        items={caNavItems}
        isActive={isCurrent}
        user={user}
        menuItems={[
          { label: "Professional profile", onSelect: () => setLocation("/ca/profile") },
          { label: "Business workspace", onSelect: () => setLocation("/dashboard") },
        ]}
        onSignOut={() => logout()}
      />

      <main className="mx-auto max-w-[1240px] space-y-6 px-4 pb-16 pt-8 sm:px-6">
        {title || subtitle ? (
          <div>
            {title ? <h1 className="text-2xl font-semibold tracking-tight text-white">{title}</h1> : null}
            {subtitle ? <p className="mt-1.5 text-sm text-slate-400">{subtitle}</p> : null}
          </div>
        ) : null}
        {children}
      </main>
    </div>
  );
}
