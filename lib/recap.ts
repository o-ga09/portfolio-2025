import type { Metadata } from "next";
import { generateSiteMetadata } from "./metadata";

interface RecapMeta {
  title: string;
  description: string;
  ogImage?: string;
}

// Recapページを用意している年。ここにない年は404にする
const RECAPS: Record<string, RecapMeta> = {
  "2025": {
    title: "Recap 2025",
    description: "オーガの2025年の振り返り。参加したイベントやブログの記録をまとめました。",
  },
  "2026": {
    title: "Recap 2026",
    description:
      "オーガの2026年を、1本のライブに見立てて振り返るページ。スクロールやタップで動きます。",
    ogImage: "/recap/2026-og.jpg",
  },
};

export const RECAP_YEARS = Object.keys(RECAPS);
export const LATEST_RECAP_YEAR = RECAP_YEARS.reduce((a, b) => (Number(a) > Number(b) ? a : b));

export function getRecapMetadata(year: string): Metadata | null {
  const recap = Object.hasOwn(RECAPS, year) ? RECAPS[year] : undefined;
  if (!recap) return null;

  return generateSiteMetadata({
    title: recap.title,
    description: recap.description,
    path: `/recap/${year}`,
    keywords: ["振り返り", "Recap", year],
    ogImage: recap.ogImage,
    ogTwitterImage: recap.ogImage,
  });
}
