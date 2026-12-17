"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { Moon, Sun, X } from "lucide-react";
import { POSTERS, PosterItem } from "@/data/posters";
import { HoverState } from "./StreetScene";

interface HudOverlayProps {
  activeIndex: number;
  hasScrolled: boolean;
  introReady: boolean;
  hoverState: HoverState;
  pickedPoster: PosterItem | null;
  isDayMode: boolean;
  onToggleDayMode: () => void;
  onOpenIndex: () => void;
  onOpenContact: () => void;
  onCloseModal: () => void;
  onJumpToIndex: (index: number) => void;
}

export default function HudOverlay({
  activeIndex,
  hasScrolled,
  introReady,
  hoverState,
  pickedPoster,
  isDayMode,
  onToggleDayMode,
  onOpenIndex,
  onOpenContact,
  onCloseModal,
  onJumpToIndex,
}: HudOverlayProps) {
  const topBarRef = useRef<HTMLDivElement>(null);
  const bottomLeftRef = useRef<HTMLDivElement>(null);
  const rightRailRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);
  const activeTitleRef = useRef<HTMLDivElement>(null);

  const activePoster = POSTERS[activeIndex] ?? POSTERS[0];

  // Staggered entrance matching F0017..F0057
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        topBarRef.current,
        { opacity: 0, y: -6 },
        { opacity: 1, y: 0, duration: 0.45, delay: 0.25, ease: "power2.out" }
      );
      gsap.fromTo(
        [bottomLeftRef.current, rightRailRef.current],
        { opacity: 0, y: 8 },
        {
          opacity: 1,
          y: 0,
          duration: 0.5,
          delay: 0.45,
          stagger: 0.06,
          ease: "power2.out",
        }
      );
    });
    return () => ctx.revert();
  }, []);

  // Hint fade-in & immediate fade-out on first scroll (F0116..F0125)
  useEffect(() => {
    if (!hintRef.current) return;
    if (hasScrolled || activeIndex > 0 || pickedPoster) {
      gsap.to(hintRef.current, {
        opacity: 0,
        y: 4,
        duration: 0.2,
        ease: "power2.out",
      });
    } else if (introReady) {
      gsap.fromTo(
        hintRef.current,
        { opacity: 0, y: 4 },
        { opacity: 1, y: 0, duration: 0.35, ease: "power2.out" }
      );
    }
  }, [hasScrolled, activeIndex, introReady, pickedPoster]);

  // Smooth crossfade on bottom-left active poster change (matching ~14f crossfade)
  useEffect(() => {
    if (!activeTitleRef.current) return;
    gsap.fromTo(
      activeTitleRef.current,
      { opacity: 0.25, y: 6 },
      { opacity: 1, y: 0, duration: 0.26, ease: "power2.out" }
    );
  }, [activeIndex]);

  const streetHudHidden = Boolean(pickedPoster);

  return (
    <>
      {/* Protective dark edge vignette so HUD text never washes out against pavement or light mode */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-10"
        style={{
          background:
            "radial-gradient(ellipse 68% 66% at 50% 50%, rgba(7,7,6,0) 42%, rgba(7,7,6,0.68) 84%, rgba(5,5,4,0.92) 100%)",
        }}
      />

      {/* Top Bar: Studio Pavé (always visible) + Nav / Close × */}
      <header
        ref={topBarRef}
        className="pointer-events-none fixed inset-x-0 top-0 z-30 flex items-start justify-between px-7 pt-6 opacity-0 md:px-9 md:pt-7"
      >
        <div className="pointer-events-auto select-none drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)]">
          <div className="text-[15px] font-semibold tracking-[-0.015em] text-[#e8e4da]">
            Jay Suryawanshi
          </div>
          <div className="mt-0.5 text-[11.5px] font-normal text-[#e8e4da]/60">
            Weirdly Nerd · Jack of All Trades
          </div>
        </div>

        <div className="pointer-events-auto relative flex items-center gap-2">
          {!streetHudHidden ? (
            <>
              <button
                type="button"
                onClick={onToggleDayMode}
                title={isDayMode ? "Switch to night street" : "Switch to lit street"}
                aria-label="Toggle street lighting"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/12 bg-[#141311]/75 text-[#f5f3ee]/85 backdrop-blur-md transition hover:border-white/25 hover:bg-[#1e1d1a]"
              >
                {isDayMode ? (
                  <Sun className="h-3.5 w-3.5" />
                ) : (
                  <Moon className="h-3.5 w-3.5" />
                )}
              </button>
              <button
                type="button"
                onClick={onOpenIndex}
                className="flex h-8 items-center gap-1 rounded-full border border-white/12 bg-[#141311]/75 px-3.5 text-[12px] font-medium text-[#f5f3ee]/90 backdrop-blur-md transition hover:border-white/25 hover:bg-[#1e1d1a]"
              >
                <span>Index</span>
                <sup className="text-[9px] text-[#f5f3ee]/55">10</sup>
              </button>
              <button
                type="button"
                onClick={onOpenContact}
                className="flex h-8 items-center rounded-full border border-white/12 bg-[#141311]/75 px-3.5 text-[12px] font-medium text-[#f5f3ee]/90 backdrop-blur-md transition hover:border-white/25 hover:bg-[#1e1d1a]"
              >
                Contact
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={onCloseModal}
              aria-label="Close poster view"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/14 bg-[#1a1917]/80 text-[#f5f3ee]/90 backdrop-blur-md transition hover:border-white/30 hover:bg-[#262522]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </header>

      {/* Right-Edge Progress Rail */}
      <aside
        ref={rightRailRef}
        aria-label="Poster sequence navigation"
        className={`fixed right-6 top-1/2 z-30 -translate-y-1/2 opacity-0 transition-opacity duration-300 md:right-8 ${
          streetHudHidden ? "pointer-events-none !opacity-0" : "pointer-events-auto"
        }`}
      >
        <div className="flex flex-col items-end gap-[13px]">
          {POSTERS.map((poster, i) => {
            const isActive = i === activeIndex;
            return (
              <button
                key={poster.id}
                type="button"
                onClick={() => onJumpToIndex(i)}
                className="group flex items-center gap-2.5 py-0.5 text-right focus:outline-none"
                aria-label={`Jump to ${poster.indexLabel} ${poster.title}`}
              >
                <span
                  className={`text-[10.5px] font-medium tracking-tight transition-all duration-200 ${
                    isActive
                      ? "translate-x-0 text-[#f5f3ee] opacity-100"
                      : "pointer-events-none translate-x-1 text-[#f5f3ee]/60 opacity-0 group-hover:translate-x-0 group-hover:opacity-80"
                  }`}
                >
                  {poster.shortTitle}
                </span>
                <span
                  className={`block h-[1.5px] rounded-full transition-all duration-300 ${
                    isActive
                      ? "w-7 bg-[#f5f3ee]"
                      : "w-2.5 bg-white/25 group-hover:w-4 group-hover:bg-white/60"
                  }`}
                />
              </button>
            );
          })}
        </div>
      </aside>

      {/* Bottom-Left Active Poster Readout */}
      <div
        ref={bottomLeftRef}
        className={`pointer-events-none fixed bottom-6 left-7 z-30 opacity-0 drop-shadow-[0_2px_14px_rgba(0,0,0,0.9)] transition-opacity duration-300 md:bottom-7 md:left-9 ${
          streetHudHidden ? "!opacity-0" : ""
        }`}
      >
        <div ref={activeTitleRef}>
          <div className="text-[11px] font-medium tabular-nums tracking-[0.04em] text-[#e8e4da]/60">
            <span className="text-[#e8e4da]/95">{activePoster.indexLabel}</span>{" "}
            <span>/ 10</span>
          </div>
          <h1 className="font-poster-display mt-1 text-[clamp(2rem,4.3vw,3.35rem)] font-semibold leading-[0.98] text-[#eae6dc]">
            {activePoster.title}
          </h1>
          <div className="mt-2 flex items-center gap-2 text-[11.5px] font-normal text-[#e8e4da]/72">
            <span
              className="inline-block h-[7px] w-[7px] shrink-0 rounded-full"
              style={{ backgroundColor: activePoster.dotColor }}
            />
            <span>
              {activePoster.category} · {activePoster.client} · {activePoster.year}
            </span>
          </div>
        </div>

        {/* Onboarding Hint on Stop 01 prior to first scroll */}
        <div
          ref={hintRef}
          className="mt-4 flex items-center gap-2.5 text-[11px] text-[#e8e4da]/52 opacity-0"
        >
          <span className="inline-block h-4 w-[1px] bg-[#e8e4da]/40" />
          <span>Scroll to walk the street · click a chapter to pick it up</span>
        </div>
      </div>

      {/* Floating Hover Pill ("Pick up <Title>") */}
      {hoverState.poster && !pickedPoster && (
        <div
          className="pointer-events-none fixed left-0 top-0 z-40 flex items-center gap-2 rounded-full border border-black/15 bg-[#e6e2d8] px-3.5 py-1.5 text-[11.5px] text-[#141311] shadow-[0_8px_24px_rgba(0,0,0,0.55)] transition-opacity duration-150"
          style={{
            transform: `translate3d(${hoverState.x + 14}px, ${hoverState.y + 18}px, 0)`,
          }}
        >
          <span
            className="inline-block h-2 w-2 rounded-full"
            style={{ backgroundColor: hoverState.poster.dotColor }}
          />
          <span className="font-semibold">Pick up</span>
          <span className="font-normal text-[#141311]/75">
            {hoverState.poster.title}
          </span>
        </div>
      )}
    </>
  );
}
