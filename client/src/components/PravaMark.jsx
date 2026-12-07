import { cn } from "@/lib/utils";
export function PravaLogoIcon({ size = "md", inverse = false, className }) {
    const iconSizes = {
        sm: "size-7 rounded-lg p-1",
        md: "size-8 rounded-xl p-1",
        lg: "size-10 rounded-2xl p-1.5",
    };
    return (<div className={cn("relative grid place-items-center overflow-hidden shrink-0 transition-transform duration-300 hover:scale-105", inverse
            ? "bg-white/[0.06] ring-1 ring-white/15"
            : "bg-white/95 shadow-sm ring-1 ring-black/5 dark:bg-white/[0.06] dark:shadow-none dark:ring-white/15", iconSizes[size], className)}>
      {!inverse && (<img src="/prava-icon.png" alt="Prava" className="size-full object-contain dark:hidden"/>)}
      <img src="/prava-icon-dark.png" alt="Prava" className={cn("size-full object-contain", inverse ? "block" : "hidden dark:block")}/>
    </div>);
}
export function PravaMark({ className, inverse = false, size = "md", showText = true, }) {
    const wordmarkSizes = {
        sm: "h-3.5",
        md: "h-4",
        lg: "h-5",
    };
    return (<div className={cn("inline-flex items-center gap-2.5 select-none", className)} aria-label="Prava Operating System">
      <PravaLogoIcon size={size} inverse={inverse}/>
      {showText && (<div className="flex items-baseline gap-1.5 leading-none">
          {!inverse && (<img src="/prava-wordmark.png" alt="PRAVA" className={cn("w-auto object-contain dark:hidden", wordmarkSizes[size])}/>)}
          <img src="/prava-wordmark-dark.png" alt="PRAVA" className={cn("w-auto object-contain", wordmarkSizes[size], inverse ? "block" : "hidden dark:block")}/>
          <span className="text-[8px] font-mono font-bold tracking-widest text-emerald-500/90 uppercase">
            OS
          </span>
        </div>)}
    </div>);
}
export default PravaMark;
