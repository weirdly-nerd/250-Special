"use client";

import React, { useCallback, useRef, useState } from "react";
import { POSTERS, PosterItem } from "@/data/posters";
import StreetScene, { HoverState } from "@/components/StreetScene";
import HudOverlay from "@/components/HudOverlay";
import PosterModal from "@/components/PosterModal";
import IndexDrawer from "@/components/IndexDrawer";
import ContactModal from "@/components/ContactModal";

export default function HomePage() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [hasScrolled, setHasScrolled] = useState(false);
  const [introReady, setIntroReady] = useState(false);
  const [hoverState, setHoverState] = useState<HoverState>({
    poster: null,
    x: 0,
    y: 0,
  });
  const [pickedPoster, setPickedPoster] = useState<PosterItem | null>(null);
  const [isDayMode, setIsDayMode] = useState(false);
  const [indexOpen, setIndexOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [previews, setPreviews] = useState<Record<string, string>>({});

  const scrollTargetRef = useRef<((index: number) => void) | null>(null);

  const handleFirstScroll = useCallback(() => {
    setHasScrolled(true);
  }, []);

  const handleIntroComplete = useCallback(() => {
    setIntroReady(true);
  }, []);

  const handleJumpToIndex = useCallback((index: number) => {
    setHasScrolled(true);
    scrollTargetRef.current?.(index);
  }, []);

  const handleSelectFromIndex = useCallback(
    (poster: PosterItem, index: number) => {
      setIndexOpen(false);
      setHasScrolled(true);
      scrollTargetRef.current?.(index);
      setTimeout(() => {
        setPickedPoster(poster);
      }, 420);
    },
    []
  );

  const handleNextPoster = useCallback((nextPoster: PosterItem) => {
    const nextIdx = POSTERS.findIndex((p) => p.id === nextPoster.id);
    setPickedPoster(null);
    if (nextIdx >= 0) {
      setTimeout(() => {
        scrollTargetRef.current?.(nextIdx);
      }, 180);
    }
  }, []);

  return (
    <main className="relative bg-[#090908]">
      {/* Fixed 3D WebGL Street Viewport */}
      <StreetScene
        onActiveIndexChange={setActiveIndex}
        onFirstScroll={handleFirstScroll}
        onHoverChange={setHoverState}
        onPickPoster={setPickedPoster}
        onTexturesReady={setPreviews}
        onIntroComplete={handleIntroComplete}
        pickedPoster={pickedPoster}
        isDayMode={isDayMode}
        scrollTargetRef={scrollTargetRef}
      />

      {/* Fixed Studio Pavé HUD, Right Rail, Bottom Readout & Hover Pill */}
      <HudOverlay
        activeIndex={activeIndex}
        hasScrolled={hasScrolled}
        introReady={introReady}
        hoverState={hoverState}
        pickedPoster={pickedPoster}
        isDayMode={isDayMode}
        onToggleDayMode={() => setIsDayMode((v) => !v)}
        onOpenIndex={() => setIndexOpen(true)}
        onOpenContact={() => setContactOpen(true)}
        onCloseModal={() => setPickedPoster(null)}
        onJumpToIndex={handleJumpToIndex}
      />

      {/* 3D Picked-Up Poster Editorial Modal */}
      <PosterModal
        poster={pickedPoster}
        onClose={() => setPickedPoster(null)}
        onSelectNext={handleNextPoster}
      />

      {/* Index 10 Archive Drawer */}
      <IndexDrawer
        open={indexOpen}
        previews={previews}
        onClose={() => setIndexOpen(false)}
        onSelectPoster={handleSelectFromIndex}
      />

      {/* Contact Info Dialog */}
      <ContactModal
        open={contactOpen}
        onClose={() => setContactOpen(false)}
      />

      {/* 1000vh Scroll Track driving Lenis across all 10 street stops */}
      <div
        aria-hidden="true"
        className="pointer-events-none relative z-0 w-full"
        style={{ height: `${POSTERS.length * 100}vh` }}
      />
    </main>
  );
}
