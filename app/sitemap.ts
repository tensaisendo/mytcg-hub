import type { MetadataRoute } from "next";
import { fetchCardSitemapEntries, fetchExtensionSummaries } from "@/lib/strapi";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://mytcghub.com";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPages = ["/cards", "/sets"].map((path) => ({ url: `${siteUrl}${path}`, changeFrequency: "weekly" as const, priority: path === "/cards" ? 1 : 0.8 }));
  const [summariesResult, cardsResult] = await Promise.allSettled([
    Promise.all(["FR", "EN", "JP"].map((language) => fetchExtensionSummaries(language as "FR" | "EN" | "JP"))).then((results) => results.flat()),
    fetchCardSitemapEntries(),
  ]);
  const summaries = summariesResult.status === "fulfilled" ? summariesResult.value : [];
  const cards = cardsResult.status === "fulfilled" ? cardsResult.value : [];
  return [...staticPages, ...summaries.filter((set) => set.slug).map((set) => ({
      url: `${siteUrl}/sets/${set.slug}?lang=${set.language || "EN"}`,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })), ...cards.map((card) => ({
      url: `${siteUrl}/cards/${card.slug}?lang=EN`,
      lastModified: card.updatedAt ? new Date(card.updatedAt) : undefined,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    }))];
}
