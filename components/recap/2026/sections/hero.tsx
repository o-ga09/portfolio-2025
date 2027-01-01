"use client";

import { useEffect } from "react";
import { useRuntime, useSceneRef } from "../runtime-context";
import type { RecapRuntime } from "../runtime";
import { mountStage } from "../scenes/stage";

const mountHeroStage = (runtime: RecapRuntime, canvas: HTMLCanvasElement) =>
  mountStage(runtime, canvas);

/** 1文字ずつ時間をずらして落とす */
function FallingText({ text, offset = 0 }: { text: string; offset?: number }) {
  return [...text].map((character, i) => (
    <span
      key={`${character}-${i}`}
      className="falling"
      style={{ animationDelay: `${(i + offset) * 70 + 150}ms` }}
    >
      {character}
    </span>
  ));
}

export function HeroSection() {
  const runtime = useRuntime();
  const stageRef = useSceneRef(mountHeroStage);

  useEffect(() => {
    if (!runtime) return;
    const timer = setTimeout(() => {
      if (window.scrollY > 200) return;
      const y = window.innerHeight * 0.8;
      runtime.fireTape(0, y, { count: 16, power: 1.7, angle: -1.05, spread: 0.35 });
      runtime.fireTape(window.innerWidth, y, {
        count: 16,
        power: 1.7,
        angle: -2.09,
        spread: 0.35,
      });
    }, 1100);
    return () => clearTimeout(timer);
  }, [runtime]);

  return (
    <header id="opening" className="hero">
      <canvas ref={stageRef} aria-hidden="true" />
      <h1>
        <span className="sr-only">オーガの2026</span>
        <span aria-hidden="true">
          <small>
            <FallingText text="オーガの" />
          </small>
          <FallingText text="2026" offset={4} />
        </span>
      </h1>
      <p className="hint">
        <b>タップで銀テープ、スクロールで開演</b>
        <i />
      </p>
    </header>
  );
}
