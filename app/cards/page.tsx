import type { Metadata } from "next";
import CardsCatalog from "./CardsCatalog";
import { fetchCatalogPage, type CardLanguage } from "@/lib/strapi";

type SearchParams = { set?: string; lang?: CardLanguage; query?: string; rarity?: string; treatment?: string; distribution?: string; color?: string; type?: string; sort?: "code" | "name" | "price-asc" | "price-desc" };
type Props = { searchParams: Promise<SearchParams> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const params = await searchParams;
  const language = params.lang || "EN";
  const filtered = Boolean(params.set || params.query || params.rarity || params.treatment || params.distribution || params.color || params.type || (params.sort && params.sort !== "code"));
  const languageLabel = language === "FR" ? "françaises" : language === "JP" ? "japonaises" : "anglaises";
  return {
    title: `Catalogue de cartes One Piece TCG ${languageLabel}`,
    description: `Catalogue MYTCG HUB des cartes One Piece Card Game ${languageLabel} : extensions, raretés, variantes et collection.`,
    alternates: { canonical: `/cards?lang=${language}` },
    robots: filtered ? { index: false, follow: true } : undefined,
  };
}

export default async function CardsPage({ searchParams }: Props) {
  const { set = "", lang = "EN", query = "", rarity = "", treatment = "", distribution = "", color = "", type = "", sort = "code" } = await searchParams;
  const catalog = await fetchCatalogPage(1, lang, { query, setCode: set, rarity, treatment, distribution, color, type, sort });
  return <CardsCatalog cards={catalog.cards} pageCount={catalog.pageCount} initialPage={catalog.page} initialSet={set} initialQuery={query} initialRarity={rarity} initialTreatment={treatment} initialDistribution={distribution} initialColor={color} initialType={type} initialSort={sort} initialLanguage={lang} />;
}
