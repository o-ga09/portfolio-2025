"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useSceneRef } from "../runtime-context";
import { mountGoroutines, SPAWN_COUNT } from "../scenes/goroutines";
import { mountOffice } from "../scenes/office";

const SERVER_COUNT = 7;
const LED_COLORS = ["#8fdcff", "#ffe14d", "#ff4d8d"];

function GoroutineDemo() {
  const ref = useSceneRef(mountGoroutines);
  return (
    <>
      <button
        type="button"
        className="pill spawn"
        onClick={() => ref.current?.dispatchEvent(new Event("spawn"))}
      >
        go func() ×{SPAWN_COUNT}
      </button>
      <canvas ref={ref} aria-hidden="true" />
      <small>スケジューラのイメージです</small>
    </>
  );
}

function CinemaDemo() {
  // nullは上映前、0は上映中
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    if (!count) return;
    const timer = setTimeout(() => setCount(count - 1), 900);
    return () => clearTimeout(timer);
  }, [count]);

  return (
    <div className="cinema" data-playing={count === null ? undefined : ""}>
      <div className="screen" aria-live="polite">
        {count ? (
          <span key={count} className="countdown">
            {count}
          </span>
        ) : (
          <strong>{count === 0 ? "LT、始まりました" : "まもなく上映"}</strong>
        )}
      </div>
      <button type="button" className="pill" onClick={() => setCount(3)}>
        {count === null ? "上映を始める" : "もう一度"}
      </button>
      <div className="seats" />
    </div>
  );
}

function RackDemo() {
  const [powered, setPowered] = useState(() =>
    Array.from({ length: SERVER_COUNT }, (_, i) => i !== 3),
  );
  return (
    <>
      <div className="rack">
        {powered.map((isOn, i) => (
          <button
            // サーバーは並びが変わらない固定の台数
            key={`server-${i + 1}`}
            type="button"
            aria-pressed={isOn}
            aria-label={`サーバー${i + 1}の電源`}
            onClick={() => setPowered((list) => list.map((on, j) => (i === j ? !on : on)))}
          >
            <span />
            {LED_COLORS.map((color, j) => (
              <i
                key={color}
                style={{
                  color,
                  animationDuration: `${0.35 + ((i * 3 + j * 5) % 7) * 0.17}s`,
                }}
              />
            ))}
          </button>
        ))}
      </div>
      <small>電源を押せます</small>
    </>
  );
}

function OfficeDemo() {
  const ref = useSceneRef(mountOffice);
  return (
    <>
      <canvas ref={ref} aria-hidden="true" />
      <small>床をタップ。実物とは別の再現です</small>
    </>
  );
}

interface TalkCardProps {
  color: string;
  event: string;
  title: string;
  slideUrl?: string;
  demo: ReactNode;
  children: ReactNode;
}

function TalkCard({ color, event, title, slideUrl, demo, children }: TalkCardProps) {
  return (
    <article className="talk" style={{ backgroundColor: color }}>
      <div className="about">
        <b>{event}</b>
        <h3 className="display">{title}</h3>
        <p>{children}</p>
        {slideUrl && <a href={slideUrl}>スライドを見る</a>}
      </div>
      <div className="demo" data-interactive>
        {demo}
      </div>
    </article>
  );
}

export function TalksSection() {
  return (
    <section id="talks" className="talks">
      <div className="inner">
        <h2 data-reveal>
          4回、
          <br />
          人前で話した
        </h2>
        <TalkCard
          color="#8fdcff"
          event="2月21日 Go Conference mini in Sendai"
          title="Go 1.26のruntime/metricsが便利そうな件（？）"
          slideUrl="https://speakerdeck.com/tabe/goconferencemini2026insendai-2026-dot-02-dot-21"
          demo={<GoroutineDemo />}
        >
          goroutineの状態やOSスレッド数を、標準パッケージで見られるようになった話。結論は「あったら便利」。
        </TalkCard>
        <TalkCard
          color="#7fdccc"
          event="3月5日 シネマ de LT会#2"
          title="映画館でLT"
          demo={<CinemaDemo />}
        >
          会場は映画館。ほかの人のLTの早口に驚いたり、「天体観測」だと思ったら「天体可観測」だったり。
        </TalkCard>
        <TalkCard
          color="#ffe14d"
          event="6月20日 第1回 みんなの自宅鯖LT会"
          title="Kubernetesの話"
          demo={<RackDemo />}
        >
          自宅サーバー好きの集まりで発表。ほかの人のスライドには、息をするようにサーバーラックの写真が出てきた。
        </TalkCard>
        <TalkCard
          color="#ff9dbb"
          event="11月6日 Ebitengine ぷちConf #5"
          title="Agones × Ebitengineでバーチャルオフィスを作ってみた"
          slideUrl="https://speakerdeck.com/tabe/agones-x-ebitengine-de-bacharu-ofisu-tsuku-te-mita"
          demo={<OfficeDemo />}
        >
          招待URLから入り、みんなで同じオフィスを歩けるブラウザアプリ。動かしているのは、自宅のミニPCのk3s。
        </TalkCard>
        <p data-reveal>
          11月26日には
          <a href="https://speakerdeck.com/tabe/orca-o-mou-ichikai-tsuka-te-mitara-meccha-yoku-na-te-ita">
            「Orcaをもう一回使ってみたらめっちゃ良くなっていた」
          </a>
          も公開。AIエージェントを並列で動かすIDEの話です。
        </p>
      </div>
    </section>
  );
}
