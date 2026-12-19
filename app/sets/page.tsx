import type { Metadata } from "next";
import CardsCatalog from "@/app/cards/CardsCatalog";
import { fetchExtensionSummaries } from "@/lib/strapi";

type Props = { searchParams?: Promise<{ lang?: "FR" | "EN" | "JP" }> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const language = (await searchParams)?.lang || "EN";
  const languageLabel = language === "FR" ? "françaises" : language === "JP" ? "japonaises" : "anglaises";
  return {
    title: `Extensions One Piece TCG ${languageLabel}`,
    description: `Toutes les extensions One Piece Card Game ${languageLabel} : boosters, decks de démarrage, dates de sortie et cartes associées.`,
    alternates: { canonical: `/sets?lang=${language}` },
  };
}

export default async function SetsPage({ searchParams }: Props) {
  const lang = (await searchParams)?.lang || "EN";
  return <CardsCatalog cards={[]} initialExtensions={await fetchExtensionSummaries(lang)} initialSection="sets" initialLanguage={lang} />;
}
