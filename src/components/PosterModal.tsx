"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ArrowRight, Check } from "lucide-react";
import { POSTERS, PosterItem } from "@/data/posters";

interface PosterModalProps {
  poster: PosterItem | null;
  onClose: () => void;
  onSelectNext: (nextPoster: PosterItem) => void;
}

export default function PosterModal({
  poster,
  onClose,
  onSelectNext,
}: PosterModalProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const [requested, setRequested] = useState(false);

  useEffect(() => {
    setRequested(false);
    if (!poster || !panelRef.current) return;

    const items = panelRef.current.querySelectorAll("[data-reveal]");
    const ctx = gsap.context(() => {
      gsap.fromTo(
        items,
        { opacity: 0, y: 12 },
        {
          opacity: 1,
          y: 0,
          duration: 0.42,
          delay: 0.22,
          stagger: 0.055,
          ease: "power3.out",
        }
      );
    }, panelRef);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      ctx.revert();
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [poster, onClose]);

  if (!poster) return null;

  const idx = POSTERS.findIndex((p) => p.id === poster.id);
  const nextPoster = POSTERS[(idx + 1) % POSTERS.length];

  return (
    <div
      className="fixed inset-0 z-20 flex items-center justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={poster.title}
    >
      {/* Clickable left backdrop area to close modal */}
      <div
        onClick={onClose}
        className="h-full w-1/2 cursor-pointer"
        aria-hidden="true"
      />

      {/* Right Editorial Panel matching F0376 and F1006 */}
      <div
        ref={panelRef}
        className="flex h-full w-full flex-col justify-center bg-gradient-to-l from-[#070706]/95 via-[#070706]/82 to-transparent px-8 py-12 md:w-[48%] md:pl-10 md:pr-14 lg:pr-20"
      >
        <div
          data-reveal
          className="flex items-center gap-2 text-[11.5px] font-medium text-[#f5f3ee]/60"
        >
          <span
            className="inline-block h-[7px] w-[7px] rounded-full"
            style={{ backgroundColor: poster.dotColor }}
          />
          <span>
            {poster.category} · {poster.year}
          </span>
        </div>

        <h2
          data-reveal
          className="font-poster-display mt-2.5 text-[clamp(2rem,3.6vw,3.1rem)] font-semibold leading-[1.02] text-[#f5f3ee]"
        >
          {poster.title}
        </h2>
        <div
          data-reveal
          className="mt-1.5 text-[14.5px] font-semibold text-[#f5f3ee]/88"
        >
          {poster.subtitlePrefix}
        </div>

        <p
          data-reveal
          className="mt-5 max-w-[420px] text-[13px] leading-[1.58] text-[#f5f3ee]/62"
        >
          {poster.description}
        </p>

        {/* 4 Specification Rows */}
        <dl
          data-reveal
          className="mt-6 max-w-[430px] divide-y divide-white/10 border-t border-white/10 text-[12px]"
        >
          <div className="flex items-center justify-between py-2.5">
            <dt className="text-[#f5f3ee]/45">Architecture</dt>
            <dd className="font-medium text-[#f5f3ee]/92">{poster.format}</dd>
          </div>
          <div className="flex items-center justify-between py-2.5">
            <dt className="text-[#f5f3ee]/45">Stack</dt>
            <dd className="font-medium text-[#f5f3ee]/92">{poster.print}</dd>
          </div>
          <div className="flex items-center justify-between py-2.5">
            <dt className="text-[#f5f3ee]/45">Scale</dt>
            <dd className="font-medium text-[#f5f3ee]/92">{poster.run}</dd>
          </div>
          <div className="flex items-center justify-between border-b border-white/10 py-2.5">
            <dt className="text-[#f5f3ee]/45">Medium</dt>
            <dd className="font-medium text-[#f5f3ee]/92">{poster.paper}</dd>
          </div>
        </dl>

        {/* Bottom CTA Row */}
        <div
          data-reveal
          className="mt-7 flex max-w-[430px] items-center justify-between gap-4"
        >
          <button
            type="button"
            onClick={() => setRequested(true)}
            className="inline-flex h-10 items-center gap-2 rounded-full bg-[#e4e0d6] px-5 text-[12.5px] font-semibold text-[#12110f] transition hover:bg-[#efece4] active:scale-[0.98]"
          >
            {requested ? (
              <>
                <Check className="h-3.5 w-3.5" />
                <span>Ping sent · jaysuryawanshi200716@gmail.com</span>
              </>
            ) : (
              <>
                <span>Let&apos;s connect</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => onSelectNext(nextPoster)}
            className="group text-right focus:outline-none"
          >
            <div className="text-[10.5px] text-[#f5f3ee]/45">Next build</div>
            <div className="text-[12.5px] font-medium text-[#f5f3ee]/90 transition group-hover:text-white">
              {nextPoster.title}
            </div>
          </button>
        </div>
      </div>
    </div>
  );
}
