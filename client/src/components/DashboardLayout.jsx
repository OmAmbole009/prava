import { useAuth } from "@/_core/hooks/useAuth";
import { PravaMark } from "@/components/PravaMark";
import { ElectricHorizonBackground } from "@/components/ElectricHorizonBackground";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { startLogin } from "@/const";
import { useQuery, useMutation } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { pageVariants } from "@/lib/animations";
import {
    ArrowLeftRight,
    ArrowRight,
    Asterisk,
    Bell,
    Bot,
    Building2,
    ClipboardCheck,
    CreditCard,
    FilePenLine,
    FileText,
    LayoutDashboard,
    Loader2,
    LogOut,
    MessageSquare,
    Receipt,
    Scale,
    Search,
    Send,
    Settings2,
    ShieldCheck,
    Sparkles,
    User,
    UserCheck,
    X,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Link, useLocation } from "wouter";
import { DashboardLayoutSkeleton } from "./DashboardLayoutSkeleton";
import { Streamdown } from "streamdown";

// The taskbar pill holds the places people go every day; the gear menu holds the rest.
const businessNav = [
    { icon: LayoutDashboard, label: "Home", path: "/dashboard" },
    { icon: ArrowLeftRight, label: "Money in and out", path: "/money" },
    { icon: FilePenLine, label: "Invoices", path: "/invoice-studio" },
    { icon: FileText, label: "Documents", path: "/documents" },
    { icon: Receipt, label: "Taxes", path: "/tax" },
    { icon: UserCheck, label: "Your CA", path: "/ca-review" },
    { icon: MessageSquare, label: "Ask Prava", path: "/assistant" },
];

const businessMore = [
    { icon: ClipboardCheck, label: "Action items", path: "/tasks" },
    { icon: Scale, label: "CA Suite", path: "/ca-suite" },
    { icon: Building2, label: "Business profile", path: "/onboarding" },
    { icon: ShieldCheck, label: "Account and security", path: "/profile" },
    { icon: CreditCard, label: "Billing and plans", path: "/billing" },
];

const caNav = [
    { icon: UserCheck, label: "Review desk", path: "/ca/dashboard" },
    { icon: Receipt, label: "Taxes", path: "/tax" },
    { icon: FileText, label: "Documents", path: "/documents" },
    { icon: ClipboardCheck, label: "Tasks", path: "/tasks" },
    { icon: MessageSquare, label: "Ask Prava", path: "/assistant" },
];

const isActivePath = (location, path) => location === path || location.startsWith(`${path}/`);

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
                className="relative flex h-full w-full max-w-lg flex-col border-l border-white/[0.08] bg-[#070A12] shadow-2xl"
            >
                {/* Neon Top Rail */}
                <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-sky-400 via-cyan-400 to-indigo-500 shadow-[0_0_12px_#38BDF8]" />

                {/* Drawer Header */}
                <div className="flex items-center justify-between border-b border-white/[0.08] px-5 py-4">
                    <div className="flex items-center gap-3">
                        <div className="flex size-9 items-center justify-center rounded-xl border border-cyan-500/30 bg-cyan-500/10 text-cyan-400 shadow-[0_0_15px_rgba(34,211,238,0.2)]">
                            <Bot className="size-5" />
                        </div>
                        <div>
                            <div className="flex items-center gap-2">
                                <h3 className="text-sm font-bold text-white tracking-tight">PRAVA // QUICK COPILOT</h3>
                                <span className="rounded-full bg-cyan-500/10 px-2 py-0.5 text-[8px] font-mono font-medium text-cyan-400 border border-cyan-500/25">
                                    LEDGER-GROUNDED
                                </span>
                            </div>
                            <p className="text-[10px] font-mono text-slate-400">
                                Real-time answers based on invoices, vendors & GST.
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="flex size-8 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.04] text-slate-400 hover:border-white/[0.2] hover:text-white transition"
                    >
                        <X className="size-4" />
                    </button>
                </div>

                {/* Message Stream */}
                <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4">
                    {messages.length === 0 ? (
                        <div className="flex h-full flex-col items-center justify-center text-center p-4">
                            <div className="flex size-12 items-center justify-center rounded-2xl border border-cyan-500/30 bg-cyan-500/10 text-cyan-400 shadow-[0_0_20px_rgba(34,211,238,0.2)]">
                                <Sparkles className="size-6" />
                            </div>
                            <h4 className="mt-3 text-sm font-bold text-white">Ask anything about invoices & records</h4>
                            <p className="mt-1 text-xs text-slate-400 max-w-xs">
                                Grounded directly in your active documents. If an invoice doesn't exist, we state it transparently.
                            </p>
                            <div className="mt-4 flex flex-col gap-2 w-full max-w-xs">
                                {[
                                    "Show my recent invoice totals",
                                    "What is our estimated GST liability?",
                                    "Take me to documents & invoices",
                                    "Do we have any invoice from AWS?",
                                ].map((p, idx) => (
                                    <button
                                        key={idx}
                                        onClick={() => handleSend(p)}
                                        className="text-left rounded-xl border border-white/[0.08] bg-[#0B0F19] p-2.5 text-xs text-slate-300 hover:border-cyan-500/40 hover:text-white transition shadow-sm"
                                    >
                                        {p} →
                                    </button>
                                ))}
                            </div>
                        </div>
                    ) : (
                        messages.map((msg) => (
                            <div key={msg.id} className={`flex gap-2.5 text-xs ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                                {msg.role === "assistant" && (
                                    <div className="flex size-6 shrink-0 items-center justify-center rounded-full border border-cyan-500/30 bg-cyan-500/10 text-cyan-400">
                                        <Bot className="size-3.5" />
                                    </div>
                                )}
                                <div
                                    className={`max-w-[85%] rounded-2xl p-3.5 ${
                                        msg.role === "user"
                                            ? "rounded-tr-none bg-sky-600 text-white shadow-[0_0_12px_rgba(2,132,199,0.3)]"
                                            : "rounded-tl-none border border-white/[0.08] bg-[#0B0F19] text-slate-200 shadow-md"
                                    }`}
                                >
                                    <div className="prose-sm dark:prose-invert text-slate-200 leading-relaxed text-xs">
                                        <Streamdown>{msg.content}</Streamdown>
                                    </div>

                                    {/* Sources */}
                                    {msg.sources && msg.sources.length > 0 && (
                                        <div className="mt-2.5 pt-2 border-t border-white/[0.06] flex flex-wrap gap-1">
                                            <span className="text-[9px] font-mono text-slate-400 uppercase font-semibold">Sources:</span>
                                            {msg.sources.map((s, idx) => (
                                                <button
                                                    key={idx}
                                                    onClick={() => {
                                                        onClose();
                                                        setLocation(`/documents`);
                                                    }}
                                                    className="inline-flex items-center gap-1 rounded-full border border-white/[0.08] bg-white/[0.04] px-2 py-0.5 text-[9px] font-mono text-cyan-400 hover:border-cyan-500/40"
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
                                                    className="inline-flex items-center gap-1 rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-2.5 py-1 text-[10px] font-semibold text-cyan-300 hover:bg-cyan-500/25 transition shadow-sm"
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
                            <Loader2 className="size-3.5 animate-spin text-cyan-400" />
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
                        className="flex items-center gap-2 rounded-xl border border-white/[0.08] bg-[#0B0F19] px-3 py-1.5 focus-within:border-cyan-500/40 shadow-inner"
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
                            className="inline-flex size-7 items-center justify-center rounded-lg bg-cyan-500 text-black hover:bg-cyan-400 disabled:opacity-40 transition"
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

    if (!user && error) {
        return (
            <div className="relative flex min-h-screen items-center justify-center bg-[#030712] p-4 text-white overflow-hidden">
                <ElectricHorizonBackground variant="hero" />
                <div className="brandgenie-card relative z-10 flex max-w-md w-full flex-col items-center gap-6 p-8 text-center shadow-2xl backdrop-blur-2xl">
                    <PravaMark size="lg" />
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-white">Reconnecting to workspace</h1>
                        <p className="mt-2 text-xs leading-relaxed text-slate-400">
                            The server is temporarily unavailable or waking up. Your session has not been signed out.
                        </p>
                    </div>
                    <button
                        onClick={() => void refresh()}
                        className="brandgenie-pill-primary w-full py-3 text-xs font-semibold"
                    >
                        <span>Retry Connection</span>
                    </button>
                </div>
            </div>
        );
    }

    if (!user) {
        return (
            <div className="relative flex min-h-screen items-center justify-center bg-[#030712] p-4 text-white overflow-hidden">
                <ElectricHorizonBackground variant="hero" />
                <div className="brandgenie-card relative z-10 flex max-w-md w-full flex-col items-center gap-6 p-8 text-center shadow-2xl backdrop-blur-2xl">
                    <PravaMark size="lg" />
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-white">Sign in to continue</h1>
                        <p className="mt-2 text-xs leading-relaxed text-slate-400">
                            Access your business finances, automated tax compliance engine, and certified Chartered Accountant review desk.
                        </p>
                    </div>
                    <button
                        onClick={() => {
                            if (typeof window !== "undefined") window.location.href = "/login";
                            else startLogin();
                        }}
                        className="brandgenie-pill-primary w-full py-3 text-xs font-semibold"
                    >
                        <span>Go to Business Sign In</span>
                        <span className="flex size-4.5 items-center justify-center rounded-full bg-[#030712] text-white">
                            →
                        </span>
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

function NavPill({ items, location, moreItems, setLocation }) {
    return (
        <nav aria-label="Workspace" className="flex items-center gap-1 rounded-2xl border border-white/[0.08] bg-white/[0.04] p-1 backdrop-blur-xl">
            {items.map((item) => {
                const active = isActivePath(location, item.path);
                const Icon = item.icon;
                return (
                    <Link
                        key={item.path}
                        href={item.path}
                        title={item.label}
                        aria-label={active ? undefined : item.label}
                        aria-current={active ? "page" : undefined}
                        className={`flex h-9 items-center gap-2 rounded-xl px-3 text-sm transition-colors ${
                            active
                                ? "bg-white font-medium text-[#070A14]"
                                : "text-slate-400 hover:bg-white/[0.06] hover:text-white"
                        }`}
                    >
                        <Icon className="size-4 shrink-0" />
                        {active && <span className="whitespace-nowrap">{item.label}</span>}
                    </Link>
                );
            })}
            {moreItems?.length > 0 && (
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <button
                            aria-label="More pages"
                            title="More pages"
                            className={`flex h-9 items-center rounded-xl px-3 transition-colors ${
                                moreItems.some((i) => isActivePath(location, i.path))
                                    ? "bg-white text-[#070A14]"
                                    : "text-slate-400 hover:bg-white/[0.06] hover:text-white"
                            }`}
                        >
                            <Settings2 className="size-4" />
                        </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="center" className="w-56 rounded-xl border border-white/[0.08] bg-[#0B0F19] text-white shadow-2xl">
                        {moreItems.map((item) => {
                            const Icon = item.icon;
                            return (
                                <DropdownMenuItem
                                    key={item.path}
                                    onClick={() => setLocation(item.path)}
                                    className="cursor-pointer gap-2 py-2 text-sm text-slate-300 focus:bg-white/[0.06] focus:text-white"
                                >
                                    <Icon className="size-4 text-slate-400" />
                                    {item.label}
                                </DropdownMenuItem>
                            );
                        })}
                    </DropdownMenuContent>
                </DropdownMenu>
            )}
        </nav>
    );
}

function DashboardLayoutContent({ children, user, logout }) {
    const [location, setLocation] = useLocation();
    const businesses = useQuery({ queryKey: ["businesses", "list"], queryFn: () => api.businesses.list(), enabled: Boolean(user), retry: false });
    const activeBusiness = businesses.data?.[0];
    const financeSummary = useQuery({
        queryKey: ["finance", "latestSummary", activeBusiness?.id],
        queryFn: () => api.finance.latestSummary({ businessId: activeBusiness.id }),
        enabled: Boolean(activeBusiness && location !== "/onboarding"),
        retry: false,
    });
    const pendingDocumentCount = financeSummary.data?.counts?.pendingDocuments ?? 0;

    const billing = useQuery({
        queryKey: ["billing", "snapshot", activeBusiness?.id],
        queryFn: () => api.billing.snapshot({ businessId: activeBusiness.id }),
        enabled: Boolean(activeBusiness && location !== "/onboarding"),
        retry: false,
    });
    const [quickCopilotOpen, setQuickCopilotOpen] = useState(false);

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

    // Cmd+K / Ctrl+K opens Ask Prava from anywhere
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
            <div className="flex min-h-screen items-center justify-center bg-[#030712] text-xs text-slate-400">
                <Loader2 className="mr-2 size-4 animate-spin text-cyan-400" />
                Opening plan selection…
            </div>
        );
    }

    const isCa = user?.role === "ca";
    const navItems = isCa ? caNav : businessNav;
    const moreItems = isCa ? [] : businessMore;
    const initials = (user?.name || "P")
        .split(/\s+/)
        .map((w) => w[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();

    const signOut = () => {
        void logout()
            .then(() => {
                toast.success("Signed out safely.");
                window.location.href = "/login";
            })
            .catch(() => {
                toast.error("Could not complete sign-out.");
                window.location.href = "/login";
            });
    };

    return (
        <div className="relative min-h-screen overflow-x-clip bg-[#04060D] text-white">
            <a
                href="#workspace-content"
                className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[70] focus:rounded-xl focus:bg-white focus:px-4 focus:py-2 focus:text-xs focus:font-bold focus:text-black focus:shadow-xl"
            >
                Skip to workspace content
            </a>

            {/* Deep blue backdrop behind the app window */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-[70vh] bg-[radial-gradient(120%_80%_at_50%_0%,#1B3FB8_0%,#0E2170_38%,#04060D_78%)]"
            />

            <AnimatePresence>
                {quickCopilotOpen && (
                    <QuickCopilotDrawer
                        isOpen={quickCopilotOpen}
                        onClose={() => setQuickCopilotOpen(false)}
                    />
                )}
            </AnimatePresence>

            <div className="relative mx-auto max-w-[1520px] pb-24 sm:px-4 sm:py-5 md:pb-5 lg:px-6">
                <div className="min-h-[calc(100vh-2.5rem)] border-white/[0.08] bg-[#070A14]/92 shadow-[0_40px_120px_-40px_rgba(0,0,0,0.8)] backdrop-blur-xl sm:rounded-[28px] sm:border">
                    {/* ── Taskbar ─────────────────────────────────────────────── */}
                    <header className="sticky top-0 z-40 grid h-16 grid-cols-[1fr_auto] items-center gap-3 border-b border-white/[0.06] bg-[#070A14]/85 px-4 backdrop-blur-xl sm:rounded-t-[28px] sm:px-6 md:grid-cols-[1fr_auto_1fr]">
                        <Link href={isCa ? "/ca/dashboard" : "/dashboard"} className="flex items-center gap-2 justify-self-start rounded-lg">
                            <Asterisk className="size-6 text-white" strokeWidth={2.5} />
                            <span className="text-lg font-medium tracking-tight">Prava</span>
                        </Link>

                        <div className="hidden md:block">
                            <NavPill items={navItems} moreItems={moreItems} location={location} setLocation={setLocation} />
                        </div>

                        <div className="flex items-center gap-2 justify-self-end">
                            {user?.role === "admin" && (
                                <Link
                                    href="/admin"
                                    className="hidden items-center gap-1.5 rounded-xl border border-white/[0.08] px-3 py-2 text-xs text-slate-300 transition hover:border-white/20 hover:text-white lg:inline-flex"
                                >
                                    <ShieldCheck className="size-3.5" />
                                    Admin
                                </Link>
                            )}
                            <button
                                onClick={() => setQuickCopilotOpen(true)}
                                className="flex h-10 items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 text-sm text-slate-400 transition hover:border-white/20 hover:text-white lg:w-56"
                                aria-label="Ask Prava"
                            >
                                <Search className="size-4" />
                                <span className="hidden flex-1 text-left lg:inline">Ask Prava</span>
                                <kbd className="hidden rounded border border-white/10 bg-white/5 px-1.5 py-0.5 font-mono text-[10px] text-slate-400 lg:inline">
                                    Ctrl K
                                </kbd>
                            </button>
                            <Link
                                href="/tasks"
                                aria-label={pendingDocumentCount > 0 ? `${pendingDocumentCount} documents waiting for review` : "Action items"}
                                className="relative flex size-10 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.03] text-slate-300 transition hover:border-white/20 hover:text-white"
                            >
                                <Bell className="size-4" />
                                {pendingDocumentCount > 0 && (
                                    <span className="absolute right-2 top-2 size-2 rounded-full bg-cyan-500 ring-2 ring-[#070A14]" />
                                )}
                            </Link>
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <button
                                        aria-label="Account menu"
                                        className="flex size-10 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.03] text-sm font-medium text-white transition hover:border-white/20"
                                    >
                                        {initials}
                                    </button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="w-60 rounded-xl border border-white/[0.08] bg-[#0B0F19] text-white shadow-2xl">
                                    <DropdownMenuLabel className="font-normal">
                                        <p className="truncate text-sm font-medium text-white">{user?.name || "Business owner"}</p>
                                        <p className="truncate text-xs text-slate-400">{user?.email}</p>
                                    </DropdownMenuLabel>
                                    <DropdownMenuSeparator className="bg-white/[0.06]" />
                                    {/* the gear menu is desktop-only, so phones reach these pages here */}
                                    {moreItems.filter((i) => i.path !== "/profile").map((item) => {
                                        const Icon = item.icon;
                                        return (
                                            <DropdownMenuItem key={item.path} onClick={() => setLocation(item.path)} className="cursor-pointer gap-2 py-2 text-sm text-slate-300 focus:bg-white/[0.06] focus:text-white md:hidden">
                                                <Icon className="size-4 text-slate-400" />
                                                {item.label}
                                            </DropdownMenuItem>
                                        );
                                    })}
                                    <DropdownMenuItem onClick={() => setLocation("/profile")} className="cursor-pointer gap-2 py-2 text-sm text-slate-300 focus:bg-white/[0.06] focus:text-white">
                                        <ShieldCheck className="size-4 text-slate-400" />
                                        Account and security
                                    </DropdownMenuItem>
                                    {user?.role === "admin" && (
                                        <DropdownMenuItem onClick={() => setLocation("/admin")} className="cursor-pointer gap-2 py-2 text-sm text-slate-300 focus:bg-white/[0.06] focus:text-white">
                                            <ShieldCheck className="size-4 text-slate-400" />
                                            Admin console
                                        </DropdownMenuItem>
                                    )}
                                    <DropdownMenuItem onClick={signOut} className="cursor-pointer gap-2 py-2 text-sm text-rose-400 focus:bg-rose-500/10 focus:text-rose-300">
                                        <LogOut className="size-4" />
                                        Sign out
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </div>
                    </header>

                    <AnimatePresence mode="wait">
                        <motion.main
                            key={location}
                            id="workspace-content"
                            className="relative z-10 p-4 sm:p-6"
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

            {/* Mobile: the pill becomes a bottom tab bar */}
            <nav
                aria-label="Workspace"
                className="fixed inset-x-0 bottom-0 z-50 flex justify-around overflow-x-auto border-t border-white/[0.08] bg-[#070A14]/95 px-1 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-1.5 backdrop-blur-xl md:hidden"
            >
                {navItems.map((item) => {
                    const active = isActivePath(location, item.path);
                    const Icon = item.icon;
                    return (
                        <Link
                            key={item.path}
                            href={item.path}
                            aria-current={active ? "page" : undefined}
                            className={`flex min-w-14 flex-col items-center gap-1 rounded-xl px-2 py-1.5 text-[11px] ${
                                active ? "bg-white/[0.08] text-white" : "text-slate-400"
                            }`}
                        >
                            <Icon className="size-5" />
                            <span className="max-w-16 truncate">{item.label.split(" ")[0]}</span>
                        </Link>
                    );
                })}
            </nav>
        </div>
    );
}
