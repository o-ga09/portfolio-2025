"use client";

import { useEffect, useRef, useState } from "react";
import { ChapterNav } from "./chapter-nav";
import "./recap-2026.css";
import { createRuntime, type RecapRuntime } from "./runtime";
import { RuntimeContext } from "./runtime-context";
import { ArticlesSection } from "./sections/articles";
import { EncoreSection } from "./sections/encore";
import { HeroSection } from "./sections/hero";
import { MonthsSection } from "./sections/months";
import { MusicSection } from "./sections/music";
import { NumbersSection } from "./sections/numbers";
import { ProductsSection } from "./sections/products";
import { StaffSection } from "./sections/staff";
import { TalksSection } from "./sections/talks";

// 日本語フォントは容量が大きいため、next/fontで全体を同梱せず、
// このページでだけGoogle Fontsの分割配信（表示する文字の分だけ取得）を使う
const FONT_URL =
  "https://fonts.googleapis.com/css2?family=Dela+Gothic+One&family=Zen+Kaku+Gothic+New:wght@500;700;900&display=swap";

// この中をタップしたときは、別の操作があるので銀テープを飛ばさない
const INTERACTIVE = "a, button, [data-interactive]";

/** [data-reveal]の要素を、画面に入ったときに表示する */
function observeReveals(root: HTMLElement) {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.setAttribute("data-reveal", "shown");
        observer.unobserve(entry.target);
      }
    },
    { rootMargin: "0px 0px -10% 0px" },
  );
  for (const element of root.querySelectorAll("[data-reveal]")) observer.observe(element);
  return () => observer.disconnect();
}

export function Recap2026() {
  const rootRef = useRef<HTMLElement>(null);
  const tapeRef = useRef<HTMLCanvasElement>(null);
  const [runtime, setRuntime] = useState<RecapRuntime | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || !tapeRef.current) return;

    const created = createRuntime(tapeRef.current);
    const stopReveals = observeReveals(root);
    const onClick = (event: MouseEvent) => {
      if (event.target instanceof Element && event.target.closest(INTERACTIVE)) return;
      created.fireTape(event.clientX, event.clientY, { count: 9 });
    };
    root.addEventListener("click", onClick);
    setRuntime(created);

    return () => {
      root.removeEventListener("click", onClick);
      stopReveals();
      created.dispose();
    };
  }, []);

  return (
    <RuntimeContext value={runtime}>
      <link rel="stylesheet" href={FONT_URL} precedence="default" />
      <main ref={rootRef} className="recap-2026" data-ready={runtime ? "" : undefined}>
        <canvas ref={tapeRef} className="tape" aria-hidden="true" />
        <ChapterNav />
        <HeroSection />
        <NumbersSection />
        <MonthsSection />
        <TalksSection />
        <StaffSection />
        <ProductsSection />
        <MusicSection />
        <ArticlesSection />
        <EncoreSection />
      </main>
    </RuntimeContext>
  );
}
