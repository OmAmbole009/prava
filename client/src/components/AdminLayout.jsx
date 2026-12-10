import { useAuth } from "@/_core/hooks/useAuth";
import TopNav from "@/components/TopNav";
import { Button } from "@/components/ui/button";
import { ShieldAlert } from "lucide-react";
import { useLocation } from "wouter";

const adminNavItems = [
  { label: "Overview", path: "/admin" },
  { label: "Users", path: "/admin/users" },
  { label: "Businesses", path: "/admin/businesses" },
  { label: "CAs", path: "/admin/cas" },
  { label: "Audit log", path: "/admin/audit" },
  { label: "OCR queue", path: "/admin/ocr" },
  { label: "GST", path: "/admin/gst" },
  { label: "Billing", path: "/admin/billing" },
  { label: "Analytics", path: "/admin/analytics" },
  { label: "Security", path: "/admin/security" },
  { label: "Integrations", path: "/admin/integrations" },
];

export default function AdminLayout({ children, title, subtitle }) {
  const [location, setLocation] = useLocation();
  const { user, logout } = useAuth({ redirectOnUnauthenticated: true, redirectPath: "/login" });

  // Authorization check: If logged in but not admin, show forbidden screen
  if (user && user.role !== "admin") {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#06090F] px-6 text-center text-slate-300">
        <div className="max-w-md rounded-2xl border border-red-500/30 bg-[#0B0F19] p-8 shadow-sm">
          <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-red-500/10 text-red-400 border border-red-500/20">
            <ShieldAlert className="size-6" />
          </div>
          <h1 className="mt-4 text-lg font-semibold text-white">Platform Administration Restricted</h1>
          <p className="mt-2 text-xs leading-5 text-slate-400">
            Your authenticated account ({user.email}) does not have administrative clearance for the Prava platform infrastructure.
          </p>
          <div className="mt-6 flex flex-col gap-2">
            <Button
              className="w-full bg-sky-600 hover:bg-sky-500 text-xs font-semibold"
              onClick={() => setLocation("/dashboard")}
            >
              Return to Business Workspace
            </Button>
            <Button
              variant="outline"
              className="w-full border-slate-800 text-xs text-slate-400 hover:text-white"
              onClick={() => logout()}
            >
              Sign Out
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const isCurrent = (p) => {
    if (p === "/admin") return location === "/admin" || location === "/admin/dashboard";
    return location === p || location.startsWith(`${p}/`);
  };

  return (
    <div className="space-scene min-h-screen text-slate-200 antialiased">
      <div className="space-sky" aria-hidden="true" />
      <TopNav
        home="/admin"
        context="Admin"
        items={adminNavItems}
        isActive={isCurrent}
        user={user}
        menuItems={[
          { label: "Security and password", onSelect: () => setLocation("/admin/security") },
          { label: "Business workspace", onSelect: () => setLocation("/dashboard") },
        ]}
        onSignOut={() => logout()}
      />

      <main className="mx-auto max-w-[1240px] space-y-6 px-4 pb-16 pt-8 sm:px-6">
        {(title || subtitle) && (
          <div>
            {title && <h1 className="text-2xl font-semibold tracking-tight text-white">{title}</h1>}
            {subtitle && <p className="mt-1.5 text-sm text-slate-400">{subtitle}</p>}
          </div>
        )}
        {children}
      </main>
    </div>
  );
}
