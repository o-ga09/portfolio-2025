"use client";

import type { MouseEvent, PointerEvent } from "react";
import { ARTICLES } from "../data";
import { useRuntime } from "../runtime-context";

export function ArticlesSection() {
  const runtime = useRuntime();

  const tilt = (event: PointerEvent<HTMLButtonElement>) => {
    if (runtime?.reducedMotion) return;
    const card = event.currentTarget;
    const rect = card.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    card.style.setProperty("--tilt-x", `${(0.5 - y) * 16}deg`);
    card.style.setProperty("--tilt-y", `${(x - 0.5) * 20}deg`);
    card.style.setProperty("--shine", `${44 + x * 14}%`);
  };
  const resetTilt = (event: PointerEvent<HTMLButtonElement>) => {
    event.currentTarget.style.setProperty("--tilt-x", "0deg");
    event.currentTarget.style.setProperty("--tilt-y", "0deg");
  };
  const celebrate = (event: MouseEvent<HTMLButtonElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    for (const ratio of [0.2, 0.8]) {
      runtime?.fireTape(rect.left + rect.width * ratio, rect.top, { count: 14, power: 1.2 });
    }
  };

  return (
    <section id="articles" className="articles">
      <div className="inner">
        <h2 data-reveal>書いた記事</h2>
        <ul>
          {ARTICLES.map(({ date, title, url }) => (
            <li key={url} data-reveal>
              <a href={url}>
                <span>{date}</span>
                <span>{title}</span>
              </a>
            </li>
          ))}
        </ul>
        <button
          type="button"
          className="certificate"
          onPointerMove={tilt}
          onPointerLeave={resetTilt}
          onClick={celebrate}
        >
          <b>5月16日に取得</b>
          <span className="display">AWS Solutions Architect – Professional</span>
          AWS認定のバッジは4つになりました。
        </button>
      </div>
    </section>
  );
}
