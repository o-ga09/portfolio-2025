"use client";

import { useState } from "react";
import { PRODUCTS } from "../data";
import { useSceneRef } from "../runtime-context";
import { mountStickers } from "../scenes/stickers";

const COLORS = ["#8fdcff", "#ffe14d", "#fff", "#ffb3cc", "#7fdccc"];

export function ProductsSection() {
  const pitRef = useSceneRef(mountStickers);
  const [selected, setSelected] = useState(0);
  const product = PRODUCTS[selected];

  return (
    <section id="products" className="products">
      <div className="inner">
        <h2 data-reveal>
          作ったものを、
          <br />
          つかんで投げる
        </h2>
        <div className="product" aria-live="polite">
          <h3 className="display">{product.repo}</h3>
          <p>{product.description}</p>
          <a href={`https://github.com/o-ga09/${product.repo}`}>GitHubで見る</a>
        </div>
      </div>
      <div className="pit" ref={pitRef}>
        {PRODUCTS.map(({ repo, label }, i) => (
          <button
            key={repo}
            type="button"
            aria-pressed={selected === i}
            style={{ backgroundColor: COLORS[i % COLORS.length] }}
            onPointerDown={() => setSelected(i)}
            onClick={() => setSelected(i)}
          >
            {label ?? repo}
          </button>
        ))}
      </div>
    </section>
  );
}
