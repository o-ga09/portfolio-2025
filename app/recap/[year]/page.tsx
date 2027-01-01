import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Recap2025 } from "@/components/recap/recap-2025";
import { Recap2026 } from "@/components/recap/2026";
import { getRecapMetadata, RECAP_YEARS } from "@/lib/recap";

interface RecapPageProps {
  params: Promise<{ year: string }>;
}

export function generateStaticParams() {
  return RECAP_YEARS.map((year) => ({ year }));
}

export async function generateMetadata({ params }: RecapPageProps): Promise<Metadata> {
  const { year } = await params;
  return getRecapMetadata(year) ?? { title: "ページが見つかりません" };
}

export default async function RecapPage({ params }: RecapPageProps) {
  const { year } = await params;

  switch (year) {
    case "2025":
      return <Recap2025 />;
    case "2026":
      return <Recap2026 />;
    default:
      notFound();
  }
}
