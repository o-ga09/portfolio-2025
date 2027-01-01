"use client";

import { CONTRIBUTIONS, COUNTS, LISTENING_MINUTES } from "../data";
import { useSceneRef } from "../runtime-context";
import { mountDots } from "../scenes/dots";

export function NumbersSection() {
  const ref = useSceneRef(mountDots);

  return (
    <section id="numbers" className="numbers" ref={ref}>
      <div className="pin">
        <h2 className="sr-only">数字で見る2026年</h2>
        <canvas aria-hidden="true" />
        <div className="caption" data-caption>
          <h3>GitHubのコントリビューション</h3>
          <p className="display">{CONTRIBUTIONS.previous.toLocaleString("ja-JP")}</p>
          <p>2025年はここまで。粒ひとつが1コントリビューションです。</p>
        </div>
        <div className="caption" data-caption>
          <h3>2026年は、ここまで積んだ</h3>
          <p className="display highlight">{CONTRIBUTIONS.current.toLocaleString("ja-JP")}</p>
          <p>黄色い576粒が増えた分。去年より21%多い。</p>
        </div>
        <div className="caption" data-caption>
          <h3>山本彩さんを聴いた時間（分）</h3>
          <p className="display">{LISTENING_MINUTES.current.toLocaleString("ja-JP")}</p>
          <p>約238時間。2025年の8,857分から61%増え、黄色い溝がその増えた分です。</p>
        </div>
        <div className="caption" data-caption>
          <h2>
            ほかにも、
            <br />
            数えてみた
          </h2>
          <ul className="sr-only">
            {COUNTS.map(({ value, label }) => (
              <li key={label}>
                {label} {value}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
