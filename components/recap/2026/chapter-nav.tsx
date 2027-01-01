"use client";

import { useEffect, useState } from "react";
import { CHAPTERS } from "./data";

export function ChapterNav() {
  const [current, setCurrent] = useState<string>(CHAPTERS[0].id);

  useEffect(() => {
    // 画面の中央にある章を現在地とする
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setCurrent(entry.target.id);
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    for (const { id } of CHAPTERS) {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    }
    return () => observer.disconnect();
  }, []);

  return (
    <nav className="chapters" aria-label="章">
      {CHAPTERS.map(({ id, label }) => (
        <a key={id} href={`#${id}`} aria-current={current === id ? "true" : undefined}>
          <b>{label}</b>
          <i />
        </a>
      ))}
    </nav>
  );
}
