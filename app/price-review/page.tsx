import type { Metadata } from "next";
import PriceReview from "./PriceReview";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function PriceReviewPage() {
  return <PriceReview />;
}
