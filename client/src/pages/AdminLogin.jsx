import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { SCENE_CSS } from "@/lib/scene";
import { LockKeyhole, Mail } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useLocation } from "wouter";

export default function AdminLogin() {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const login = useMutation({
    mutationFn: (body) => api.auth.adminLogin(body),
    onSuccess: () => {
      toast.success("Administrator session verified.");
      queryClient.invalidateQueries({ queryKey: ["auth"] });
      setLocation("/admin/cas");
    },
    onError: (err) => {
      toast.error(err.message);
    },
  });

  const submit = (event) => {
    event.preventDefault();
    login.mutate({ email, password });
  };

  // Same night sky as the other sign-in pages; no video here, this is an internal tool.
  return (
    <div className="lg relative flex min-h-screen flex-col bg-[#04101f] text-white [overflow-x:clip]">
      <style>{SCENE_CSS}</style>
      <div className="lg-sky" aria-hidden="true" />
      <div className="lg-shade" aria-hidden="true" />

      <header className="relative z-10 px-5 sm:px-8">
        <div className="mx-auto flex h-[72px] max-w-[1240px] items-center justify-between gap-4">
          <a href="/" className="flex items-center gap-2.5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#79dce8]">
            <span className="font-['Poppins'] text-[20px] font-semibold tracking-[-0.01em] text-white">
              prava<span className="text-emerald-400">.</span>
            </span>
            <span className="rounded-full border border-white/[0.16] px-2.5 py-0.5 text-[12px] text-white/75">Admin</span>
          </a>
          <button
            type="button"
            onClick={() => setLocation("/ca/login")}
            className="rounded-full border border-white/[0.16] bg-[rgba(9,21,42,0.42)] px-4 py-2 text-[14px] text-white/85 backdrop-blur-md transition-colors hover:text-white"
          >
            CA portal
          </button>
        </div>
      </header>

      <main className="relative z-10 flex flex-1 items-center justify-center px-4 pb-12 pt-4 sm:px-6">
        <section className="w-full max-w-[420px] rounded-[28px] border border-white/[0.14] bg-[rgba(9,21,42,0.62)] p-6 backdrop-blur-xl sm:p-9">
          <p className="text-[13px] font-medium text-[#79dce8]">Administration</p>
          <h1 className="lg-title mt-2 text-[40px] leading-[1.05]">Admin sign in</h1>
          <p className="mt-2 text-[15px] text-white/65">Sessions last eight hours and are recorded in the audit log.</p>

          <form onSubmit={submit} className="mt-7 space-y-4" noValidate>
            <div className="space-y-1.5">
              <Label htmlFor="admin-email" className="text-[13px] text-white/75">Email</Label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-white/45" />
                <Input
                  id="admin-email"
                  type="email"
                  autoComplete="username"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="h-12 pl-10"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="admin-password" className="text-[13px] text-white/75">Password</Label>
              <div className="relative">
                <LockKeyhole className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-white/45" />
                <Input
                  id="admin-password"
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="h-12 pl-10"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={login.isPending || !email || !password}
              className="mt-2 inline-flex w-full items-center justify-center disabled:opacity-50"
            >
              {login.isPending ? "Checking access…" : "Sign in"}
            </button>
          </form>
        </section>
      </main>
    </div>
  );
}
