import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api } from "@/lib/api";
import { EARTH_CLIP, SCENE_CSS, wantsSceneVideo } from "@/lib/scene";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { FileCheck2, Loader2, Lock, Mail, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useLocation } from "wouter";

export default function CaLogin() {
  const [, setLocation] = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const queryClient = useQueryClient();
  const [sceneVideo] = useState(wantsSceneVideo);
  const [videoOn, setVideoOn] = useState(false);

  const caLogin = useMutation({
    mutationFn: (body) => api.auth.caLogin(body),
    onSuccess: (data) => {
      toast.success("Welcome to the Chartered Accountant Portal.");
      void queryClient.invalidateQueries({ queryKey: ["auth"] });
      setLocation(data.redirectTo || "/ca/dashboard");
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email || !password) return;
    caLogin.mutate({ email, password });
  };

  return (
    <div className="lg relative flex min-h-screen flex-col bg-[#04101f] text-white [overflow-x:clip] selection:bg-white/20 selection:text-white">
      <style>{SCENE_CSS}</style>
      {/* Same Earth as the landing page's dive and the business sign-in */}
      <div className="lg-sky" aria-hidden="true">
        {sceneVideo && (
          <video
            ref={(v) => { if (v) { v.muted = true; v.defaultMuted = true; } }}
            className={videoOn ? "on" : undefined}
            src={EARTH_CLIP}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            onPlaying={() => setVideoOn(true)}
          />
        )}
      </div>
      <div className="lg-shade" aria-hidden="true" />
      <div className="lg-veil" aria-hidden="true" />

      <header className="relative z-10 px-5 sm:px-8">
        <div className="mx-auto flex h-[72px] max-w-[1240px] items-center justify-between gap-4">
          <a href="/" className="flex items-center gap-2.5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#79dce8]">
            <span className="font-['Poppins'] text-[20px] font-semibold tracking-[-0.01em] text-white">
              prava<span className="text-emerald-400">.</span>
            </span>
            <span className="rounded-full border border-white/[0.16] px-2.5 py-0.5 text-[12px] text-white/75">CA portal</span>
          </a>
          <nav className="flex items-center gap-1 text-[14px]">
            <a href="/login" className="hidden rounded-full px-3 py-2 text-white/70 transition-colors hover:text-white sm:inline-flex">
              Business sign in
            </a>
            <button
              type="button"
              onClick={() => setLocation("/admin/login")}
              className="rounded-full border border-white/[0.16] bg-[rgba(9,21,42,0.42)] px-4 py-2 text-white/85 backdrop-blur-md transition-colors hover:text-white"
            >
              Admin
            </button>
          </nav>
        </div>
      </header>

      <main className="relative z-10 flex flex-1 items-center justify-center px-4 pb-12 pt-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-[420px]"
        >
          <div className="rounded-[28px] border border-white/[0.14] bg-[rgba(9,21,42,0.62)] p-6 backdrop-blur-xl sm:p-9">
            <p className="text-[13px] font-medium text-[#79dce8]">For Chartered Accountants</p>
            <h1 className="lg-title mt-2 text-[40px] leading-[1.05]">Your review desk</h1>
            <p className="mt-2 text-[15px] text-white/65">Sign in with the credentials your Prava admin gave you.</p>

            <form onSubmit={handleSubmit} className="mt-7 space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="ca-email" className="text-[13px] text-white/75">Email</Label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-white/45" />
                  <Input
                    id="ca-email"
                    type="email"
                    autoComplete="username"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@firm.in"
                    className="h-12 pl-10"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="ca-password" className="text-[13px] text-white/75">Password</Label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-white/45" />
                  <Input
                    id="ca-password"
                    type="password"
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Your password"
                    className="h-12 pl-10"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={caLogin.isPending || !email || !password}
                className="mt-2 inline-flex w-full items-center justify-center disabled:opacity-50"
              >
                {caLogin.isPending ? (
                  <>
                    <Loader2 className="mr-2 size-4 animate-spin" />
                    Signing in…
                  </>
                ) : (
                  "Sign in"
                )}
              </button>
            </form>
          </div>

          {/* Three facts, not a pitch */}
          <ul className="mt-6 flex flex-wrap justify-center gap-x-5 gap-y-2 text-[13px] text-white/60">
            <li className="flex items-center gap-1.5"><ShieldCheck className="size-3.5 text-[#79dce8]" />Admin-issued access</li>
            <li className="flex items-center gap-1.5"><Lock className="size-3.5 text-[#79dce8]" />Only your assigned clients</li>
            <li className="flex items-center gap-1.5"><FileCheck2 className="size-3.5 text-[#79dce8]" />Sign-off on every filing</li>
          </ul>
          <p className="mt-4 text-center text-[13px] text-white/50 sm:hidden">
            Running a business? <a href="/login" className="text-white/85 underline-offset-4 hover:underline">Sign in here</a>
          </p>
        </motion.div>
      </main>
    </div>
  );
}
