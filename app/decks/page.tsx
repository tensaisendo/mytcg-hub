import type { Metadata } from "next";
import DeckBuilder from "./DeckBuilder";
import { fetchCards } from "@/lib/strapi";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function DecksPage() {
  return <DeckBuilder cards={await fetchCards()} />;
}
