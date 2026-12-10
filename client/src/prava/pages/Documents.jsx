import { useRef, useState } from "react";
import { FileImage, FileText, Sparkles, UploadCloud } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { documents as seed } from "../mockData";
import { inr, shortDate } from "../format";
import { PageHeader, btn } from "../ui";

const ACCEPT = ".pdf,.png,.jpg,.jpeg,.webp";
const MAX_MB = 10;

export default function Documents() {
  const [docs, setDocs] = useState(seed);
  const [dragging, setDragging] = useState(false);
  const input = useRef(null);

  const addFiles = (fileList) => {
    const files = [...fileList];
    const ok = files.filter((f) => /\.(pdf|png|jpe?g|webp)$/i.test(f.name) && f.size <= MAX_MB * 1024 * 1024);
    if (ok.length < files.length) toast.error(`Only PDF and image files up to ${MAX_MB} MB can be added`);
    if (!ok.length) return;
    const today = new Date().toISOString().slice(0, 10);
    // shortcut: files stay in this page's state, send them to the upload API when wiring the backend
    setDocs((list) => [
      ...ok.map((f) => ({ id: crypto.randomUUID(), name: f.name, type: /\.pdf$/i.test(f.name) ? "PDF" : "Image", date: today, amount: null, fresh: true })),
      ...list,
    ]);
    toast.success(`${ok.length} file${ok.length > 1 ? "s" : ""} added`);
  };

  return (
    <>
      <PageHeader title="Documents" subtitle={`${docs.length} bills and receipts`} />
      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => { e.preventDefault(); setDragging(false); addFiles(e.dataTransfer.files); }}
        className={cn(
          "mb-6 flex flex-col items-center gap-3 rounded-3xl border border-dashed px-6 py-10 text-center transition-colors duration-150",
          dragging ? "border-p-accent bg-p-accent/8" : "border-white/12 bg-p-card",
        )}
      >
        <span className="grid size-12 place-items-center rounded-2xl bg-white/6 text-white/80">
          <UploadCloud className="size-6" aria-hidden="true" />
        </span>
        <div>
          <p className="text-sm text-white">Drop bills and receipts here</p>
          <p className="mt-1 text-xs text-p-muted">PDF, PNG or JPG up to {MAX_MB} MB. Prava reads the amount, GSTIN and date for you.</p>
        </div>
        <button type="button" className={btn.ghost} onClick={() => input.current?.click()}>Choose files</button>
        <input ref={input} type="file" accept={ACCEPT} multiple className="sr-only" tabIndex={-1} onChange={(e) => { addFiles(e.target.files); e.target.value = ""; }} />
      </div>

      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {docs.map((d) => {
          const Icon = d.type === "PDF" ? FileText : FileImage;
          return (
            <li key={d.id} className="rounded-3xl border border-white/6 bg-p-card p-4 transition-[transform,border-color] duration-200 hover:-translate-y-0.5 hover:border-white/12">
              <div className="grid h-28 place-items-center rounded-2xl bg-[linear-gradient(135deg,rgba(59,107,255,0.10),rgba(255,255,255,0.02))]">
                <Icon className="size-8 text-white/60" strokeWidth={1.5} aria-hidden="true" />
              </div>
              <p className="mt-4 truncate text-sm text-white" title={d.name}>{d.name}</p>
              <p className="mt-0.5 text-xs text-p-muted">{d.type}, {shortDate(d.date)}{d.amount != null && `, ${inr(d.amount)}`}</p>
              <div className="mt-3">
                {d.fresh ? (
                  <span className="inline-flex h-6 items-center rounded-full bg-white/6 px-2.5 text-xs text-p-muted">Waiting to be read</span>
                ) : (
                  <span className="inline-flex h-6 items-center gap-1.5 rounded-full bg-p-violet/15 px-2.5 text-xs text-violet-200">
                    <Sparkles className="size-3" aria-hidden="true" />AI extracted
                  </span>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}
