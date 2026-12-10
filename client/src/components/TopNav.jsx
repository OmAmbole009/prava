import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Link } from "wouter";

const ring = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70";

// The signed-in header: wordmark, page links and account on one row (links wrap below on phones).
export default function TopNav({ home, context, items, isActive, actions, user, menuItems = [], onSignOut }) {
    const initial = user?.name?.trim()?.charAt(0)?.toUpperCase() || "P";
    const links = (extra) => items.map((item) => {
        const active = isActive(item.path);
        return (
            <Link
                key={item.path}
                href={item.path}
                aria-current={active ? "page" : undefined}
                className={`shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 text-[13px] transition-colors duration-150 ${ring} ${extra} ${
                    active ? "bg-white/[0.12] font-medium text-white" : "text-white/65 hover:text-white"
                }`}
            >
                {item.label}
            </Link>
        );
    });
    return (
        <header className="sticky top-0 z-40 bg-[#04101f]/70 backdrop-blur-xl">
            <div className="mx-auto max-w-[1240px] px-4 sm:px-6">
                <div className="relative flex h-16 items-center gap-4 lg:gap-6">
                    <div className="flex shrink-0 items-center gap-3">
                        <Link href={home} className={`rounded-md ${ring}`} aria-label="Prava home">
                            <span className="font-['Poppins'] text-[19px] font-semibold tracking-[-0.01em] text-white">
                                prava<span className="text-emerald-400">.</span>
                            </span>
                        </Link>
                        {context ? (
                            <span className="border-l border-white/10 pl-3 text-[13px] text-slate-400">{context}</span>
                        ) : null}
                    </div>

                    <nav aria-label="Main" className="absolute left-1/2 hidden min-w-0 -translate-x-1/2 items-center gap-0.5 overflow-x-auto rounded-full border border-white/[0.12] bg-[rgba(9,21,42,0.42)] p-1 backdrop-blur-md [scrollbar-width:none] md:flex [&::-webkit-scrollbar]:hidden">
                        {links("")}
                    </nav>

                    <div className="ml-auto flex shrink-0 items-center gap-2">
                        {actions}
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <button type="button" aria-label="Account menu" className={`rounded-full ${ring}`}>
                                    <Avatar className="size-8 rounded-full border border-white/10">
                                        <AvatarFallback className="rounded-full bg-sky-600/90 text-xs font-semibold text-white">
                                            {initial}
                                        </AvatarFallback>
                                    </Avatar>
                                </button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-60 rounded-xl border border-white/[0.08] bg-[#0B0F19] p-1 text-slate-200">
                                <div className="px-2.5 py-2">
                                    <p className="truncate text-[13px] font-medium text-white">{user?.name || "Your account"}</p>
                                    {user?.email ? <p className="truncate text-xs text-slate-400">{user.email}</p> : null}
                                </div>
                                <DropdownMenuSeparator className="bg-white/[0.06]" />
                                {menuItems.map((item) => (
                                    <DropdownMenuItem key={item.label} onClick={item.onSelect} className="cursor-pointer rounded-lg py-2 text-[13px] text-slate-300 focus:bg-white/[0.06] focus:text-white">
                                        {item.label}
                                    </DropdownMenuItem>
                                ))}
                                {onSignOut ? (
                                    <>
                                        <DropdownMenuSeparator className="bg-white/[0.06]" />
                                        <DropdownMenuItem onClick={onSignOut} className="cursor-pointer rounded-lg py-2 text-[13px] text-rose-300 focus:bg-rose-500/10 focus:text-rose-200">
                                            Sign out
                                        </DropdownMenuItem>
                                    </>
                                ) : null}
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                </div>

                {/* phones: the same links, one scrolling row under the logo */}
                <nav aria-label="Main" className="-mx-4 flex gap-1 overflow-x-auto px-4 pb-3 [mask-image:linear-gradient(90deg,#000_88%,transparent)] [scrollbar-width:none] md:hidden [&::-webkit-scrollbar]:hidden">
                    {links("")}
                </nav>
            </div>
        </header>
    );
}
