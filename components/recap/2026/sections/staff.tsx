"use client";

import Link from "next/link";
import { useState, type CSSProperties, type MouseEvent } from "react";
import { NOVELTY_IDEAS, STAFF_NOTES } from "../data";
import { useRuntime } from "../runtime-context";

export function StaffSection() {
  const runtime = useRuntime();
  const [isOpen, setIsOpen] = useState(false);

  const toggle = (event: MouseEvent<HTMLButtonElement>) => {
    if (!isOpen) {
      const rect = event.currentTarget.getBoundingClientRect();
      runtime?.fireTape(rect.left + rect.width / 2, rect.top + rect.height * 0.4, { count: 14 });
    }
    setIsOpen(!isOpen);
  };

  return (
    <section id="staff" className="staff">
      <div className="inner columns">
        <div>
          <h2 data-reveal>Go Conferenceを裏側から</h2>
          <ol>
            {STAFF_NOTES.map(({ title, body }) => (
              <li key={title} data-reveal>
                <h3>{title}</h3>
                {body}
              </li>
            ))}
          </ol>
          <Link href="/blog/gocon26-recap">ブログで読む</Link>
        </div>
        <div className="parcel-area">
          <button
            type="button"
            className="parcel"
            aria-expanded={isOpen}
            aria-label="荷物を開ける"
            onClick={toggle}
          >
            <svg viewBox="0 0 300 300" aria-hidden="true">
              <path d="M30 120h240v150H30z" fill="#c98548" />
              <path d="M190 120h80v150h-80z" fill="#a9682f" />
              <path d="M30 120h240l-22-26H52z" fill="#5d3413" />
              <path className="flap-left" d="M30 120h120V86H52z" fill="#dc9c5e" />
              <path className="flap-right" d="M270 120H150V86h98z" fill="#e8ad72" />
              <path d="M134 120h32v150h-32z" fill="#efd0a6" />
              <text x="82" y="222" fontSize="74" fontWeight="900" textAnchor="middle">
                ?
              </text>
              <path d="M206 214h44v36h-44z" fill="#fff" />
              <path d="M212 224h32M212 232h32M212 240h18" stroke="#2b0313" strokeWidth="3" />
            </svg>
            {NOVELTY_IDEAS.map(({ name, x, y, tilt }) => (
              <span
                key={name}
                aria-hidden="true"
                style={
                  { "--x": `${x}px`, "--y": `${y}px`, "--tilt": `${tilt}deg` } as CSSProperties
                }
              >
                {name}
              </span>
            ))}
          </button>
          <p aria-live="polite">
            {isOpen ? "検討したノベルティや装飾の案" : "荷物をタップして開ける"}
            {isOpen && (
              <span className="sr-only">
                {`：${NOVELTY_IDEAS.map(({ name }) => name).join("、")}`}
              </span>
            )}
          </p>
        </div>
      </div>
    </section>
  );
}
