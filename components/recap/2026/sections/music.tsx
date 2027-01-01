"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { SONGS } from "../data";
import { useRuntime } from "../runtime-context";
import { clamp } from "../utils";

const LABEL_COLORS = ["#1287c4", "#e0125f", "#a0673f", "#7a1c8c", "#2b56c8"];
const BARS = Array.from({ length: 26 }, (_, i) => i);
const IDLE_SPEED = 1.6;
const SKIP_SPEED = 14;

/** 回転の中心から見たポインターの角度（度） */
function pointerAngle(event: PointerEvent<HTMLElement>) {
  const rect = event.currentTarget.getBoundingClientRect();
  const x = event.clientX - rect.left - rect.width / 2;
  const y = event.clientY - rect.top - rect.height / 2;
  return (Math.atan2(y, x) * 180) / Math.PI;
}

/** 曲を替えたときに、回数を0から数え上げる */
function PlayCount({ plays }: { plays: number }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const runtime = useRuntime();

  useEffect(() => {
    const element = ref.current;
    if (!element || !runtime || runtime.reducedMotion) return;
    const start = performance.now();
    let frame = 0;
    const tick = (time: number) => {
      const progress = clamp((time - start) / 700);
      element.textContent = `${Math.round(plays * (1 - (1 - progress) ** 3))}回`;
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      element.textContent = `${plays}回`;
    };
  }, [plays, runtime]);

  return (
    <p className="display plays" ref={ref}>
      {plays}回
    </p>
  );
}

export function MusicSection() {
  const runtime = useRuntime();
  const recordRef = useRef<HTMLDivElement>(null);
  const discRef = useRef<HTMLDivElement>(null);
  const equalizerRef = useRef<HTMLDivElement>(null);
  const spin = useRef({ angle: 0, speed: 0, grabbedAt: null as number | null });
  const [selected, setSelected] = useState(0);
  const song = SONGS[selected];

  useEffect(() => {
    const record = recordRef.current;
    const disc = discRef.current;
    const equalizer = equalizerRef.current;
    if (!runtime || runtime.reducedMotion || !record || !disc || !equalizer) return;
    const bars = [...equalizer.children] as HTMLElement[];

    return runtime.addScene(record, {
      draw(time, dt) {
        const state = spin.current;
        if (state.grabbedAt === null) {
          const target = IDLE_SPEED + runtime.scroll.velocity * 0.12;
          state.speed += (target - state.speed) * 0.04 * dt;
          state.angle += state.speed * dt;
        }
        disc.style.transform = `rotate(${state.angle}deg)`;

        const energy = clamp(0.35 + Math.abs(state.speed) * 0.09);
        bars.forEach((bar, i) => {
          const wave = Math.abs(Math.sin(time * 0.004 * (1 + (i % 5) * 0.22) + i * 1.3));
          bar.style.transform = `scaleY(${clamp(0.08 + energy * wave, 0.05)})`;
        });
      },
    });
  }, [runtime]);

  const play = (index: number) => {
    setSelected(index);
    spin.current.speed += SKIP_SPEED;
  };

  const grab = (event: PointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    spin.current.grabbedAt = pointerAngle(event);
  };
  const turn = (event: PointerEvent<HTMLDivElement>) => {
    const state = spin.current;
    if (state.grabbedAt === null) return;
    const angle = pointerAngle(event);
    // ±180度の境目をまたいでも、近い方向へ回す
    const delta = ((angle - state.grabbedAt + 540) % 360) - 180;
    state.angle += delta;
    state.speed = delta;
    state.grabbedAt = angle;
  };
  const release = () => {
    spin.current.grabbedAt = null;
  };

  return (
    <section id="music" className="music">
      <div className="inner">
        <h2 data-reveal>
          16位まで全部、
          <br />
          山本彩さん
        </h2>
        <div className="columns">
          <div
            ref={recordRef}
            className="record"
            data-interactive
            onPointerDown={grab}
            onPointerMove={turn}
            onPointerUp={release}
            onPointerCancel={release}
          >
            <div className="disc" ref={discRef}>
              <div
                className="label"
                style={{ backgroundColor: LABEL_COLORS[selected % LABEL_COLORS.length] }}
              >
                {song.title}
              </div>
            </div>
            <svg
              key={selected}
              className="tonearm"
              viewBox="0 0 200 260"
              style={{ rotate: `${-6 + selected * 1.6}deg` }}
              aria-hidden="true"
            >
              <circle cx="164" cy="32" r="28" fill="#fff" />
              <circle cx="164" cy="32" r="13" fill="#e0125f" />
              <path
                d="M164 32L150 160 88 226"
                fill="none"
                stroke="#fff"
                strokeWidth="10"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
              <path d="M98 216l-24 26" stroke="#e0125f" strokeWidth="20" />
            </svg>
          </div>
          <div>
            <h3>
              {selected + 1}位「{song.title}」を聴いた回数
            </h3>
            <PlayCount key={song.title} plays={song.plays} />
            <div className="equalizer" ref={equalizerRef} aria-hidden="true">
              {BARS.map((i) => (
                <i key={i} />
              ))}
            </div>
            <div className="songs">
              {SONGS.map(({ title }, i) => (
                <button
                  key={title}
                  type="button"
                  aria-pressed={selected === i}
                  onClick={() => play(i)}
                >
                  {title}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="more">
          <div>
            <h3>月ごとの1位</h3>
            <p>
              1月 Seagull、2〜4月 あいまって。、5〜6月 バタフライエフェクト、7〜9月
              ラズベリーサマー、10月 Bring it on、11月 GAME
            </p>
          </div>
          <div>
            <h3>いちばん聴いたアルバム</h3>
            <p>『Narrative』3,366分</p>
          </div>
          <div>
            <h3>ほかによく聴いたアーティスト</h3>
            <p>SPYAIR、ポルカドットスティングレイ、AKB48、BURNOUT SYNDROMES</p>
          </div>
        </div>
      </div>
    </section>
  );
}
