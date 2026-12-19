import type { Metadata } from "next";
import CardsCatalog from "@/app/cards/CardsCatalog";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function CollectionPage({ searchParams }: { searchParams?: Promise<{ lang?: "FR" | "EN" | "JP" }> }) {
  const lang = (await searchParams)?.lang || "EN";
  return <CardsCatalog cards={[]} initialSection="collection" initialLanguage={lang} />;
}
