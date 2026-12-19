import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CardDetail from "./CardDetail";
import { fetchCardBySlugOrPrintingSlug, fetchCardVariants, getCardDisplay, getRelationLabel, getStrapiMediaUrl, type CardLanguage } from "@/lib/strapi";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ lang?: CardLanguage }> };

function availableLanguages(card: Awaited<ReturnType<typeof fetchCardBySlugOrPrintingSlug>>) {
  if (!card) return ["EN"] as CardLanguage[];
  return (["FR", "EN", "JP"] as CardLanguage[]).filter((language) => language === "EN" || card.printings.some((printing) => printing.language === language));
}

function languageUrl(slug: string, language: CardLanguage) {
  return `/cards/${slug}?lang=${language}`;
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { slug } = await params;
  const { lang = "FR" } = await searchParams;
  const card = await fetchCardBySlugOrPrintingSlug(slug);
  if (!card) return { title: "Carte introuvable" };
  const languages = availableLanguages(card);
  const language = languages.includes(lang) ? lang : "EN";
  const display = getCardDisplay(card, language);
  const rarity = getRelationLabel(card.rarity, language);
  const set = display.set?.code ? ` de l'extension ${display.set.code}` : "";
  const description = `${display.name} (${display.cardId})${set}. ${rarity ? `${rarity}, ` : ""}carte One Piece Card Game ${language}.`;
  const image = getStrapiMediaUrl(display.image?.url);
  const alternates = Object.fromEntries(languages.map((item) => [item === "JP" ? "ja" : item.toLowerCase(), languageUrl(card.slug, item)]));
  return {
    title: `${display.name} (${display.cardId})`,
    description,
    alternates: { canonical: languageUrl(card.slug, language), languages: { ...alternates, "x-default": languageUrl(card.slug, "EN") } },
    openGraph: { title: `${display.name} (${display.cardId})`, description, type: "website", images: image ? [{ url: image }] : [] },
    twitter: { card: "summary_large_image", title: `${display.name} (${display.cardId})`, description, images: image ? [image] : [] },
  };
}

export default async function CardDetailPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const { lang = "FR" } = await searchParams;
  const card = await fetchCardBySlugOrPrintingSlug(slug);
  if (!card) notFound();
  const variants = await fetchCardVariants(card.displayCode || card.cardId);
  const language = availableLanguages(card).includes(lang) ? lang : "EN";
  const display = getCardDisplay(card, language);
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Product",
        name: `${display.name} (${display.cardId})`,
        category: "One Piece Card Game trading card",
        description: `${display.name}, carte One Piece Card Game${display.set?.code ? ` ${display.set.code}` : ""}.`,
        image: display.image?.url ? [getStrapiMediaUrl(display.image.url)] : undefined,
        sku: display.cardId,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Cartes", item: "/cards" },
          ...(display.set?.code ? [{ "@type": "ListItem", position: 2, name: display.set.code, item: `/cards?set=${encodeURIComponent(display.set.code)}&lang=${language}` }] : []),
          { "@type": "ListItem", position: display.set?.code ? 3 : 2, name: display.name },
        ],
      },
    ],
  };
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
    <CardDetail card={card} variants={variants} initialLanguage={language} />
  </>;
}
