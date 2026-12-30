"use client";

import { useEffect, useState } from "react";
import { ExternalLink, FileText, Image as ImageIcon, X } from "lucide-react";

export default function PublicDocumentPreview({ name, url, tone = "dark" }: { name: string; url: string; tone?: "dark" | "light" }) {
  const [open, setOpen] = useState(false);
  const isImage = /\.(jpg|jpeg|png|webp|gif)(?:\?|$)/i.test(url);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`flex min-h-11 w-full items-center gap-3 rounded-xl border px-3 py-2 text-left text-sm font-semibold transition-colors ${tone === "light" ? "border-[#cbdde6] bg-white text-[#18354b] hover:border-[#5da4ba] hover:bg-[#f1f8fa]" : "border-border bg-background text-foreground hover:border-accent/60 hover:bg-secondary"}`}
        aria-label={`Preview ${name}`}
      >
        {isImage ? <ImageIcon className={`h-4 w-4 shrink-0 ${tone === "light" ? "text-[#1a7795]" : "text-accent"}`} /> : <FileText className={`h-4 w-4 shrink-0 ${tone === "light" ? "text-[#1a7795]" : "text-accent"}`} />}
        <span className="min-w-0 flex-1 truncate">{name}</span>
        <span className={`text-xs ${tone === "light" ? "text-[#126b87]" : "text-accent"}`}>Preview</span>
      </button>
      {open && (
        <div
          className="ui-modal-backdrop fixed inset-0 z-[100] flex items-center justify-center bg-black/85 p-3 sm:p-6"
          onClick={() => setOpen(false)}
          role="presentation"
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-label={`Preview ${name}`}
            onClick={event => event.stopPropagation()}
            className="ui-modal-panel flex h-[min(88dvh,900px)] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-2xl"
          >
            <header className="flex min-h-14 items-center gap-2 border-b border-border px-3 sm:px-5">
              <span className="min-w-0 flex-1 truncate font-heading text-sm font-bold text-foreground">{name}</span>
              <a href={url} target="_blank" rel="noopener noreferrer" className="flex min-h-11 items-center gap-1 rounded-lg px-2 text-xs font-bold text-accent hover:bg-secondary">
                Open file <ExternalLink className="h-4 w-4" />
              </a>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close preview" className="flex h-11 w-11 items-center justify-center rounded-lg text-muted-foreground hover:bg-secondary hover:text-foreground">
                <X className="h-5 w-5" />
              </button>
            </header>
            <div className="min-h-0 flex-1 bg-background">
              {isImage ? (
                <div className="flex h-full items-center justify-center overflow-auto p-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={url} alt={name} className="max-h-full max-w-full object-contain" />
                </div>
              ) : (
                <iframe src={url} title={name} className="h-full w-full border-0 bg-white" />
              )}
            </div>
          </section>
        </div>
      )}
    </>
  );
}
