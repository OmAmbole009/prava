import { cn } from "@/lib/utils";

const SIZES = { sm: "text-lg", md: "text-xl", lg: "text-2xl" };

// The Prava logo: "prava." set in DM Sans, the full stop in green.
export function PravaWordmark({ size = "md", compact = false, className }) {
    return (
        <span
            role="img"
            aria-label="Prava"
            style={{ fontFamily: "'DM Sans', sans-serif" }}
            className={cn("inline-flex select-none items-baseline font-extrabold leading-none tracking-[-0.045em] text-white", SIZES[size], className)}
        >
            {compact ? "p" : "prava"}
            <span className="ml-[0.06em] inline-block size-[0.22em] rounded-full bg-emerald-400" />
        </span>
    );
}

// Kept for existing callers: both now render the wordmark only.
export function PravaLogoIcon({ size = "md", className }) {
    return <PravaWordmark size={size} compact className={className} />;
}

export function PravaMark({ className, size = "md" }) {
    return <PravaWordmark size={size} className={className} />;
}

export default PravaMark;
