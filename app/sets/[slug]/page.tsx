import type { Metadata } from "next";
import { notFound } from "next/navigation";
import SetDetail from "./SetDetail";
import { fetchExtensionSummaries, fetchSetBySlug, fetchSetEditions, fetchSetHighlights, type CardLanguage } from "@/lib/strapi";
import { getExtensionLabel } from "@/lib/extension-label";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ lang?: CardLanguage }> };

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { slug } = await params;
  await searchParams;
  const set = await fetchSetBySlug(slug);
  if (!set) return { title: "Extension introuvable" };
  const name = getExtensionLabel(set, set.language);
  const description = `${name} (${set.code}) - extension One Piece Card Game ${set.language}, date de sortie, contenu, raretés et cartes.`;
  return {
    title: `${name} (${set.code})`,
    description,
    alternates: { canonical: `/sets/${set.slug}?lang=${set.language}` },
    openGraph: { title: `${name} (${set.code})`, description, type: "website", images: set.image?.url ? [{ url: set.image.url }] : [] },
  };
}

export default async function SetDetailPage({ params, searchParams }: Props) {
  const { slug } = await params;
  await searchParams;
  const set = await fetchSetBySlug(slug);
  if (!set) notFound();
  const [summaries, editions, highlights] = await Promise.all([
    fetchExtensionSummaries(set.language),
    fetchSetEditions(set.code),
    fetchSetHighlights(set).catch((error) => {
      console.error(`Unable to load highlights for ${set.code}:${set.language}`, error);
      return [];
    }),
  ]);
  const cardCount = summaries.find((summary) => summary.slug === set.slug)?.count || 0;
  const name = getExtensionLabel(set, set.language);
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Product",
        name: `${name} (${set.code})`,
        category: "One Piece Card Game",
        description: set.contents || `${name}, extension One Piece Card Game.`,
        image: set.image?.url ? [set.image.url] : undefined,
        releaseDate: set.releaseDate || undefined,
        url: `/sets/${set.slug}?lang=${set.language}`,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Extensions", item: `/sets?lang=${set.language}` },
          { "@type": "ListItem", position: 2, name: `${name} (${set.code})` },
        ],
      },
    ],
  };
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
    <SetDetail set={set} editions={editions} highlights={highlights} language={set.language} cardCount={cardCount} />
  </>;
}
