"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { useRuntime } from "../runtime-context";
import { mountStage } from "../scenes/stage";
import { clamp } from "../utils";

const ENCORE_MS = 6000;
const SHOT_INTERVAL_MS = 650;

export function EncoreSection() {
  const runtime = useRuntime();
  const stageRef = useRef<HTMLCanvasElement>(null);
  const startedAt = useRef(Number.NEGATIVE_INFINITY);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    if (!runtime || !stageRef.current) return;
    const removeScene = mountStage(runtime, stageRef.current, () =>
      runtime.reducedMotion ? 0 : clamp(1 - (performance.now() - startedAt.current) / ENCORE_MS),
    );
    return () => {
      removeScene();
      timers.current.forEach(clearTimeout);
    };
  }, [runtime]);

  const startEncore = () => {
    startedAt.current = performance.now();
    timers.current.forEach(clearTimeout);
    timers.current = [0, 1, 2, 3].map((i) =>
      setTimeout(() => {
        const { innerWidth: width, innerHeight: height } = window;
        runtime?.fireTape(0, height, { count: 14, power: 2, angle: -1.05, spread: 0.4 });
        runtime?.fireTape(width, height, { count: 14, power: 2, angle: -2.09, spread: 0.4 });
        runtime?.fireTape(width / 2, height, { count: 9, power: 2, spread: 0.7 });
      }, i * SHOT_INTERVAL_MS),
    );
  };

  return (
    <>
      <section id="encore" className="encore">
        <canvas ref={stageRef} aria-hidden="true" />
        <h2>また来年</h2>
        <button type="button" className="pill" onClick={startEncore}>
          アンコール
        </button>
      </section>
      <footer>
        <nav aria-label="関連ページ">
          <Link href="/blog/2026-recap">文章で読む2026年の振り返り</Link>
          <Link href="/recap/2025">2025年のRecap</Link>
          <Link href="/">トップページ</Link>
          <a href="https://github.com/o-ga09">GitHub</a>
          <a href="https://x.com/o_ga09">X</a>
        </nav>
        <p>
          数字は2026年12月28日時点。GitHub、connpass、Apple Music Replayの表示から集計しました。
        </p>
      </footer>
    </>
  );
}
