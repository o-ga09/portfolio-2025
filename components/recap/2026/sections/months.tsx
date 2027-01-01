"use client";

import type { MouseEvent } from "react";
import { MONTHS } from "../data";
import { useRuntime, useSceneRef } from "../runtime-context";
import { mountMonths } from "../scenes/months";
import { scrollTopAt } from "../utils";

/** 札ごとに少しずつ傾ける（サーバーとブラウザで同じ値にするため、乱数は使わない） */
const tiltOf = (text: string, index: number) => ((index * 5 + text.length) % 7) - 3;

function Runner() {
  return (
    <svg className="runner" viewBox="0 0 100 130" aria-hidden="true" data-runner>
      <g strokeLinecap="round" fill="none" strokeWidth="11">
        <path data-runner-leg-back d="M48 88v34h9" stroke="#5b1130" />
        <path data-runner-leg-front d="M48 88v34h9" stroke="#2b0313" />
      </g>
      <g data-runner-body>
        <rect x="18" y="44" width="24" height="40" rx="9" fill="#ffe14d" />
        <rect x="31" y="42" width="36" height="52" rx="15" fill="#e0125f" />
        <path d="M34 46q18 18 32 2" fill="none" stroke="#a80d47" strokeWidth="6" />
        <circle cx="52" cy="25" r="20" fill="#ffd9c2" />
        <path d="M31 28C26-2 78-6 73 20 60 20 50 14 45 12c0 8-4 14-14 16z" fill="#2b0313" />
        <circle cx="62" cy="27" r="2.8" fill="#2b0313" />
        <path d="M58 35q5 4 9 0" stroke="#2b0313" strokeWidth="2.4" fill="none" />
        <g data-runner-arm strokeLinecap="round">
          <path d="M50 56l24 10" stroke="#ff4d8d" strokeWidth="10" />
          <path d="M74 66l11-34" stroke="#8fdcff" strokeWidth="6" />
        </g>
      </g>
    </svg>
  );
}

export function MonthsSection() {
  const runtime = useRuntime();
  const ref = useSceneRef(mountMonths);

  const goTo = (index: number) => {
    if (!ref.current) return;
    window.scrollTo({
      top: scrollTopAt(ref.current, index / (MONTHS.length - 1)),
      behavior: runtime?.reducedMotion ? "auto" : "smooth",
    });
  };

  const onTicketClick = (event: MouseEvent<HTMLButtonElement>, isFun: boolean) => {
    const ticket = event.currentTarget;
    if (runtime && !runtime.reducedMotion) {
      ticket.animate(
        [
          { transform: getComputedStyle(ticket).transform },
          { transform: "scale(1.2) rotate(-8deg)", offset: 0.3 },
          { transform: "scale(0.94) rotate(5deg)", offset: 0.6 },
          { transform: "none" },
        ],
        600,
      );
    }
    if (isFun) {
      const rect = ticket.getBoundingClientRect();
      runtime?.fireTape(rect.left + rect.width / 2, rect.top, { count: 12 });
    }
  };

  return (
    <section id="months" className="months" ref={ref}>
      <div className="pin" data-pin>
        <h2>12か月を走る</h2>
        <div className="track" data-track>
          {MONTHS.map(({ place, work, fun }, i) => (
            <article key={`${i + 1}月`} aria-label={`${i + 1}月`}>
              <div className="numeral" aria-hidden="true" data-numeral>
                {i + 1}
              </div>
              {place && (
                <div className="sign">
                  <b>{place}</b>
                </div>
              )}
              <div className="tickets">
                {[...work, ...fun].map((text, j) => {
                  const isFun = j >= work.length;
                  return (
                    <button
                      key={text}
                      type="button"
                      className={isFun ? "ticket fun" : "ticket"}
                      style={{ rotate: `${tiltOf(text, j)}deg` }}
                      onFocus={(event) => {
                        // キーボードで画面外の札へ移ったときは、その月まで送る
                        if (event.currentTarget.matches(":focus-visible")) goTo(i);
                      }}
                      onClick={(event) => onTicketClick(event, isFun)}
                    >
                      {text}
                    </button>
                  );
                })}
              </div>
            </article>
          ))}
        </div>
        <div className="road" />
        <Runner />
        <div className="month-buttons" role="group" aria-label="月を選ぶ">
          {MONTHS.map((_, i) => (
            <button
              key={`${i + 1}月`}
              type="button"
              aria-label={`${i + 1}月へ`}
              data-month-button
              onClick={() => goTo(i)}
            >
              {i + 1}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
