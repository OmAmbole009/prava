import { useAuth } from "@/_core/hooks/useAuth";
import { PravaMark } from "@/components/PravaMark";
import { ElectricHorizonBackground } from "@/components/ElectricHorizonBackground";
import TopNav from "@/components/TopNav";
import { startLogin } from "@/const";
import { useQuery, useMutation } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { pageVariants } from "@/lib/animations";
import { Bot, FileText, Loader2, Send, UploadCloud, User, X, ArrowRight } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { useLocation } from "wouter";
import { DashboardLayoutSkeleton } from "./DashboardLayoutSkeleton";
import { Streamdown } from "streamdown";

const navItems = [
    { label: "Home", path: "/dashboard" },
    { label: "Money", path: "/money" },
    { label: "Invoices", path: "/invoice-studio" },
    { label: "Documents", path: "/documents" },
    { label: "Taxes", path: "/tax" },
    { label: "CA Suite", path: "/ca-suite" },
    { label: "Your CA", path: "/ca-review" },
];

// Less-used pages live in the account menu instead of the top bar.
const accountItems = [
    { label: "Action items", path: "/tasks" },
    { label: "Business profile", path: "/onboarding" },
    { label: "Account and security", path: "/profile" },
    { label: "Billing and plans", path: "/billing" },
];

// ─── Global Quick Copilot Slide-Over Drawer ──────────────────────────────────
function QuickCopilotDrawer({ isOpen, onClose }) {
    const [, setLocation] = useLocation();
    const businesses = useQuery({ queryKey: ["businesses", "list"], queryFn: () => api.businesses.list(), retry: false });
    const business = businesses.data?.[0];
    const businessId = business?.id ?? 0;
    const [input, setInput] = useState("");
    const [messages, setMessages] = useState([]);
    const scrollRef = useRef(null);

    const askMutation = useMutation({
        mutationFn: (body) => api.assistant.ask(body),
        onSuccess: (data) => {
            const assistantMsg = {
                id: `assistant-${Date.now()}`,
                role: "assistant",
                content: data.answer,
                actions: data.actions,
                sources: data.sources,
                dataSnapshot: data.dataSnapshot,
                timestamp: new Date(),
            };
            setMessages((prev) => [...prev, assistantMsg]);
        },
        onError: (err) => {
            toast.error(err.message || "Copilot could not generate an answer.");
            setMessages((prev) => [
                ...prev,
                {
                    id: `assistant-err-${Date.now()}`,
                    role: "assistant",
                    content: `Error consulting ledger: ${err.message}.`,
                    timestamp: new Date(),
                },
            ]);
        },
    });

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages, askMutation.isPending]);

    const handleSend = (textToSend) => {
        const query = (textToSend || input).trim();
        if (!query || !businessId || askMutation.isPending) return;

        setMessages((prev) => [
            ...prev,
            { id: `user-${Date.now()}`, role: "user", content: query, timestamp: new Date() },
        ]);
        setInput("");

        const history = messages.slice(-4).map((m) => ({ role: m.role, content: m.content }));
        askMutation.mutate({ businessId, message: query, history });
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
            {/* Click-away backdrop */}
            <div className="flex-1" onClick={onClose} />

            {/* Futuristic HUD Drawer */}
            <motion.div
                initial={{ x: "100%" }}
                animate={{ x: 0 }}
                exit={{ x: "100%" }}
                transition={{ type: "spring", damping: 28, stiffness: 280 }}
                className="relative flex h-full w-full max-w-lg flex-col border-l border-white/[0.08] bg-[#070A12] shadow-sm"
            >
                {/* Drawer Header */}
                <div className="flex items-center justify-between border-b border-white/[0.08] px-5 py-4">
                    <div>
                        <h3 className="text-base font-semibold text-white">Ask Prava</h3>
                        <p className="text-xs text-slate-400">Answers come from your invoices, vendors and GST records.</p>
                    </div>
                    <button
                        onClick={onClose}
                        aria-label="Close"
                        className="flex size-8 items-center justify-center rounded-full text-slate-400 transition-colors duration-150 hover:bg-white/[0.06] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70"
                    >
                        <X className="size-4" />
                    </button>
                </div>

                {/* Message Stream */}
                <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4">
                    {messages.length === 0 ? (
                        <div className="flex h-full flex-col justify-end p-2">
                            <p className="text-sm text-slate-300">Try one of these, or type your own question.</p>
                            <div className="mt-3 flex flex-col gap-1.5">
                                {[
                                    "Show my recent invoice totals",
                                    "What is our estimated GST liability?",
                                    "Take me to documents and invoices",
                                    "Do we have any invoice from AWS?",
                                ].map((p, idx) => (
                                    <button
                                        key={idx}
                                        onClick={() => handleSend(p)}
                                        className="rounded-xl border border-white/[0.08] px-3 py-2.5 text-left text-sm text-slate-300 transition-colors duration-150 hover:border-sky-400/40 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70"
                                    >
                                        {p}
                                    </button>
                                ))}
                            </div>
                        </div>
                    ) : (
                        messages.map((msg) => (
                            <div key={msg.id} className={`flex gap-2.5 text-xs ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                                {msg.role === "assistant" && (
                                    <div className="flex size-6 shrink-0 items-center justify-center rounded-full border border-sky-500/30 bg-sky-500/10 text-sky-400">
                                        <Bot className="size-3.5" />
                                    </div>
                                )}
                                <div
                                    className={`max-w-[85%] rounded-2xl p-3.5 ${
                                        msg.role === "user"
                                            ? "rounded-tr-none bg-sky-600 text-white"
                                            : "rounded-tl-none border border-white/[0.08] bg-[#0B0F19] text-slate-200 shadow-md"
                                    }`}
                                >
                                    <div className="prose-sm dark:prose-invert text-slate-200 leading-relaxed text-xs">
                                        <Streamdown>{msg.content}</Streamdown>
                                    </div>

                                    {/* Sources */}
                                    {msg.sources && msg.sources.length > 0 && (
                                        <div className="mt-2.5 pt-2 border-t border-white/[0.06] flex flex-wrap gap-1">
                                            <span className="text-xs text-slate-400 font-semibold">Sources:</span>
                                            {msg.sources.map((s, idx) => (
                                                <button
                                                    key={idx}
                                                    onClick={() => {
                                                        onClose();
                                                        setLocation(`/documents`);
                                                    }}
                                                    className="inline-flex items-center gap-1 rounded-full border border-white/[0.08] bg-white/[0.04] px-2 py-0.5 text-xs text-sky-400 hover:border-sky-500/40"
                                                >
                                                    <FileText className="size-2.5" />
                                                    {s.title}
                                                </button>
                                            ))}
                                        </div>
                                    )}

                                    {/* Action execution buttons / redirect triggers */}
                                    {msg.actions && msg.actions.length > 0 && (
                                        <div className="mt-2.5 pt-2 border-t border-white/[0.06] flex flex-wrap gap-1.5">
                                            {msg.actions.map((act, idx) => (
                                                <button
                                                    key={idx}
                                                    onClick={() => {
                                                        onClose();
                                                        setLocation(act.path);
                                                    }}
                                                    className="inline-flex items-center gap-1 rounded-lg border border-sky-500/40 bg-sky-500/15 px-2.5 py-1 text-xs font-semibold text-sky-300 hover:bg-sky-500/25 transition shadow-sm"
                                                >
                                                    {act.label}
                                                    <ArrowRight className="size-3" />
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                </div>
                                {msg.role === "user" && (
                                    <div className="flex size-6 shrink-0 items-center justify-center rounded-full border border-white/[0.1] bg-[#0E1424] text-slate-300">
                                        <User className="size-3.5" />
                                    </div>
                                )}
                            </div>
                        ))
                    )}
                    {askMutation.isPending && (
                        <div className="flex gap-2 text-xs items-center text-slate-400 bg-[#0B0F19] rounded-xl p-3 border border-white/[0.08]">
                            <Loader2 className="size-3.5 animate-spin text-slate-400" />
                            <span>Checking invoices and double-entry books…</span>
                        </div>
                    )}
                </div>

                {/* Input Bar */}
                <div className="border-t border-white/[0.08] p-3 bg-[#070A12]">
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            handleSend();
                        }}
                        className="flex items-center gap-2 rounded-xl border border-white/[0.08] bg-[#0B0F19] px-3 py-1.5 focus-within:border-sky-500/40 shadow-inner"
                    >
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder="Query invoices, ask for GST or say 'take me to invoices'…"
                            className="flex-1 bg-transparent text-xs text-white placeholder:text-slate-500 outline-none"
                        />
                        <button
                            type="submit"
                            disabled={!input.trim() || askMutation.isPending}
                            className="inline-flex size-7 items-center justify-center rounded-lg bg-sky-500 text-black hover:bg-sky-400 disabled:opacity-40 transition"
                        >
                            <Send className="size-3.5" />
                        </button>
                    </form>
                </div>
            </motion.div>
        </div>
    );
}

// ─── Main DashboardLayout Component ───────────────────────────────────────────
export default function DashboardLayout({ children }) {
    const { loading, user, error, refresh, logout } = useAuth();

    if (loading) return <DashboardLayoutSkeleton />;

    if (!user) {
        const offline = Boolean(error);
        return (
            <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#030712] p-4 text-white">
                <ElectricHorizonBackground variant="hero" />
                <div className="brandgenie-card relative z-10 flex w-full max-w-md flex-col items-center gap-6 p-8 text-center backdrop-blur-2xl">
                    <PravaMark size="lg" />
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight text-white">
                            {offline ? "Reconnecting" : "Sign in to continue"}
                        </h1>
                        <p className="mt-2 text-sm leading-relaxed text-slate-400">
                            {offline
                                ? "The server is waking up. You are still signed in."
                                : "Your books, GST and your CA, in one place."}
                        </p>
                    </div>
                    <button
                        onClick={() => {
                            if (offline) void refresh();
                            else if (typeof window !== "undefined") window.location.href = "/login";
                            else startLogin();
                        }}
                        className="brandgenie-pill-primary w-full py-3 text-sm font-semibold"
                    >
                        {offline ? "Try again" : "Sign in"}
                    </button>
                </div>
            </div>
        );
    }

    return (
        <DashboardLayoutContent user={user} logout={logout}>
            {children}
        </DashboardLayoutContent>
    );
}

const caItems = [
    { label: "Review desk", path: "/ca/dashboard" },
    { label: "Tax and filings", path: "/tax" },
    { label: "Documents", path: "/documents" },
    { label: "Tasks", path: "/tasks" },
    { label: "Ask Prava", path: "/assistant" },
];

function DashboardLayoutContent({ children, user, logout }) {
    const [location, setLocation] = useLocation();
    const businesses = useQuery({ queryKey: ["businesses", "list"], queryFn: () => api.businesses.list(), enabled: Boolean(user), retry: false });
    const activeBusiness = businesses.data?.[0];
    const [quickCopilotOpen, setQuickCopilotOpen] = useState(false);

    const billing = useQuery({
        queryKey: ["billing", "snapshot", activeBusiness?.id],
        queryFn: () => api.billing.snapshot({ businessId: activeBusiness.id }),
        enabled: Boolean(activeBusiness && location !== "/onboarding"),
        retry: false,
    });

    const hasSelectedPlan = billing.data?.subscription?.planSelected !== 0 &&
        billing.data?.subscription?.planSelected !== false;
    const onboardingComplete = Boolean(activeBusiness?.onboardingCompletedAt || activeBusiness?.onboardingStep >= 3);
    const requiresPlanSelection = Boolean(
        onboardingComplete &&
        (billing.error || (billing.data && !hasSelectedPlan))
    );
    const billingGateLoading = Boolean(
        location !== "/billing" &&
        location !== "/onboarding" &&
        (businesses.isLoading || (onboardingComplete && billing.isLoading))
    );

    useEffect(() => {
        if (
            requiresPlanSelection &&
            location !== "/billing" &&
            location !== "/onboarding"
        ) {
            setLocation("/billing");
        }
    }, [location, requiresPlanSelection, setLocation]);

    // Keyboard listener for Cmd+K / Ctrl+K
    useEffect(() => {
        const handleKeyDown = (e) => {
            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
                e.preventDefault();
                setQuickCopilotOpen((prev) => !prev);
            }
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, []);

    if (billingGateLoading || (requiresPlanSelection && location !== "/billing" && location !== "/onboarding")) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-[#030712] text-sm text-slate-400">
                <Loader2 className="mr-2 size-4 animate-spin text-slate-400" />
                Opening plan selection…
            </div>
        );
    }

    const items = user?.role === "ca" ? caItems : navItems;
    const menuItems = [
        ...accountItems.map((item) => ({ label: item.label, onSelect: () => setLocation(item.path) })),
        ...(user?.role === "admin" ? [{ label: "Admin console", onSelect: () => setLocation("/admin") }] : []),
    ];
    const signOut = () => {
        void logout()
            .then(() => toast.success("Signed out."))
            .catch(() => toast.error("Could not complete sign-out."))
            .finally(() => { window.location.href = "/login"; });
    };

    return (
        <div className="relative min-h-screen bg-[#030712] text-white">
            <a
                href="#workspace-content"
                className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[70] focus:rounded-xl focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-black"
            >
                Skip to content
            </a>

            <AnimatePresence>
                {quickCopilotOpen && (
                    <QuickCopilotDrawer isOpen={quickCopilotOpen} onClose={() => setQuickCopilotOpen(false)} />
                )}
            </AnimatePresence>

            <TopNav
                home="/dashboard"
                items={items}
                isActive={(path) => location === path}
                user={user}
                menuItems={menuItems}
                onSignOut={signOut}
                actions={
                    <>
                        <button
                            onClick={() => setLocation("/documents")}
                            className="hidden h-8 items-center gap-1.5 rounded-full px-3 text-[13px] text-slate-300 transition-colors duration-150 hover:bg-white/[0.06] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70 sm:inline-flex"
                        >
                            <UploadCloud className="size-4 text-slate-400" />
                            Upload
                        </button>
                        <button
                            onClick={() => setQuickCopilotOpen(true)}
                            className="inline-flex h-8 items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] pl-3 pr-1.5 text-[13px] text-slate-200 transition-colors duration-150 hover:border-sky-400/40 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70"
                        >
                            Ask Prava
                            <kbd className="hidden rounded-full bg-white/[0.06] px-2 py-0.5 font-sans text-xs text-slate-400 sm:inline">Ctrl K</kbd>
                        </button>
                    </>
                }
            />

            <div className="relative overflow-hidden">
                <ElectricHorizonBackground variant={location === "/dashboard" ? "hero" : "header"} />
                <AnimatePresence mode="wait">
                    <motion.main
                        key={location}
                        id="workspace-content"
                        className="relative z-10 mx-auto max-w-[1240px] px-4 pb-16 pt-8 sm:px-6"
                        tabIndex={-1}
                        variants={pageVariants}
                        initial="initial"
                        animate="animate"
                        exit="exit"
                    >
                        {children}
                    </motion.main>
                </AnimatePresence>
            </div>
        </div>
    );
}
