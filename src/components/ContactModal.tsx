"use client";

import React, { useEffect } from "react";
import { X } from "lucide-react";

interface ContactModalProps {
  open: boolean;
  onClose: () => void;
}

export default function ContactModal({ open, onClose }: ContactModalProps) {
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#090807]/85 px-6 backdrop-blur-xl"
      role="dialog"
      aria-modal="true"
      aria-label="Contact Jay Suryawanshi"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-white/12 bg-[#141311] p-7 text-[#f5f3ee] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-[19px] font-semibold tracking-tight">
              Jay Suryawanshi
            </h2>
            <p className="mt-1 text-[12.5px] text-[#f5f3ee]/55">
              Jack of All Trades · Developer, Designer &amp; Creative Technologist
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close contact dialog"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-white/12 bg-white/5 text-[#f5f3ee] transition hover:bg-white/15"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-6 space-y-3.5 border-t border-white/10 pt-5 text-[13px]">
          <div className="flex justify-between gap-4">
            <span className="text-[#f5f3ee]/45">Portfolio</span>
            <a
              href="https://weirdly-nerd.pages.dev"
              target="_blank"
              rel="noreferrer"
              className="underline decoration-white/25 underline-offset-4 hover:decoration-white"
            >
              weirdly-nerd.pages.dev
            </a>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-[#f5f3ee]/45">Email</span>
            <a
              href="mailto:jaysuryawanshi200716@gmail.com"
              className="underline decoration-white/25 underline-offset-4 hover:decoration-white"
            >
              jaysuryawanshi200716@gmail.com
            </a>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-[#f5f3ee]/45">Phone</span>
            <span>7024501967</span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-[#f5f3ee]/45">GitHub</span>
            <a
              href="https://github.com/weirdly-nerd"
              target="_blank"
              rel="noreferrer"
              className="text-[#f5f3ee]/85 underline decoration-white/25 underline-offset-4 hover:decoration-white"
            >
              github.com/weirdly-nerd
            </a>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-[#f5f3ee]/45">LinkedIn</span>
            <a
              href="https://www.linkedin.com/in/weirdly-nerd"
              target="_blank"
              rel="noreferrer"
              className="text-[#f5f3ee]/85 underline decoration-white/25 underline-offset-4 hover:decoration-white"
            >
              linkedin.com/in/weirdly-nerd
            </a>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-[#f5f3ee]/45">Instagram</span>
            <a
              href="https://www.instagram.com/weirdly_nerd/"
              target="_blank"
              rel="noreferrer"
              className="text-[#f5f3ee]/85 underline decoration-white/25 underline-offset-4 hover:decoration-white"
            >
              @weirdly_nerd
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
