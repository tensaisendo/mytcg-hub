import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import SiteFooter from "@/components/SiteFooter";
import "./globals.css";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "600", "700", "800", "900"],
  variable: "--font-poppins",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://mytcghub.com"),
  title: {
    default: "MYTCG HUB | One Piece Card Game",
    template: "%s | MYTCG HUB",
  },
  description: "Catalogue et collection One Piece Card Game: cartes, extensions, raretés et versions françaises, anglaises et japonaises.",
  applicationName: "MYTCG HUB",
  openGraph: {
    type: "website",
    locale: "fr_FR",
    siteName: "MYTCG HUB",
    title: "MYTCG HUB | One Piece Card Game",
    description: "Catalogue et collection One Piece Card Game : cartes, extensions, raretés et versions françaises, anglaises et japonaises.",
  },
  twitter: {
    card: "summary",
    title: "MYTCG HUB | One Piece Card Game",
    description: "Catalogue et collection One Piece Card Game.",
  },
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
    other: process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION ? { "msvalidate.01": process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION } : undefined,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" className={poppins.variable}>
      <body>{children}<SiteFooter /></body>
    </html>
  );
}
