"use client";

import React, { useEffect } from "react";
import { X } from "lucide-react";
import { POSTERS, PosterItem } from "@/data/posters";

interface IndexDrawerProps {
  open: boolean;
  previews: Record<string, string>;
  onClose: () => void;
  onSelectPoster: (poster: PosterItem, index: number) => void;
}

export default function IndexDrawer({
  open,
  previews,
  onClose,
  onSelectPoster,
}: IndexDrawerProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-[#0a0908]/92 px-7 py-7 backdrop-blur-xl md:px-12"
      role="dialog"
      aria-modal="true"
      aria-label="Poster index"
    >
      <div className="flex items-center justify-between border-b border-white/10 pb-5">
        <div>
          <div className="text-[15px] font-semibold text-[#f5f3ee]">
            Weirdly Nerd — Archive Index
          </div>
          <div className="text-[12px] text-[#f5f3ee]/50">
            10 chapters &amp; builds · Jay Suryawanshi (Jack of All Trades)
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close index"
          className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-[#f5f3ee] transition hover:bg-white/15"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4 overflow-y-auto pb-8 sm:grid-cols-3 md:grid-cols-5">
        {POSTERS.map((poster, i) => (
          <button
            key={poster.id}
            type="button"
            onClick={() => onSelectPoster(poster, i)}
            className="group flex flex-col rounded-lg border border-white/10 bg-[#141311]/70 p-3 text-left transition hover:border-white/25 hover:bg-[#1c1b18]"
          >
            <div className="relative aspect-[1/1.414] w-full overflow-hidden rounded bg-[#1d1c19]">
              {previews[poster.id] && (
                <img
                  src={previews[poster.id]}
                  alt={poster.title}
                  className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                />
              )}
            </div>
            <div className="mt-3 flex items-center justify-between text-[10.5px] tabular-nums text-[#f5f3ee]/45">
              <span>{poster.indexLabel}</span>
              <span>{poster.year}</span>
            </div>
            <div className="mt-0.5 flex items-center gap-1.5 text-[13px] font-semibold text-[#f5f3ee]">
              <span
                className="inline-block h-1.5 w-1.5 shrink-0 rounded-full"
                style={{ backgroundColor: poster.dotColor }}
              />
              <span className="truncate">{poster.title}</span>
            </div>
            <div className="truncate text-[11px] text-[#f5f3ee]/50">
              {poster.client}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
