"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { AuthDialog, type SessionUser } from "@/app/cards/CardsCatalog";
import GameIdentity from "@/components/GameIdentity";
import WantedProfileButton from "@/components/WantedProfileButton";
import { getExtensionLabel } from "@/lib/extension-label";
import { getRelationLabel, getStrapiImageUrl, type CardImage, type CardLanguage, type SetHighlight, type SetProduct } from "@/lib/strapi";

const productTypeLabels: Record<NonNullable<SetProduct["productType"]>, string> = {
  BOOSTER: "Booster",
  STARTER_DECK: "Deck de démarrage",
  PREMIUM_BOOSTER: "Premium Booster",
  EXTRA_BOOSTER: "Extra Booster",
  OTHER: "Produit",
};

function formatDate(value: string | null | undefined, language: CardLanguage) {
  if (!value) return null;
  const locale = language === "JP" ? "ja-JP" : language === "EN" ? "en-GB" : "fr-FR";
  return new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", year: "numeric" }).format(new Date(`${value}T12:00:00`));
}

function DetailBlock({ title, children }: { title: string; children: React.ReactNode }) {
  if (!children) return null;
  return <section className="detail-text"><h2>{title}</h2><div>{children}</div></section>;
}

function ProductStat({ label, value }: { label: string; value: React.ReactNode }) {
  return <div className="stat-row"><span>{label}</span><strong>{value}</strong></div>;
}

export default function SetDetail({ set, editions, highlights, language, cardCount }: { set: SetProduct; editions: SetProduct[]; highlights: SetHighlight[]; language: CardLanguage; cardCount: number }) {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [activeImage, setActiveImage] = useState<CardImage | null>(set.image || set.productImages?.[0] || null);
  const images = useMemo(() => [set.image, ...(set.productImages || [])].filter((image): image is CardImage => Boolean(image?.url)).filter((image, index, all) => all.findIndex((candidate) => candidate.url === image.url) === index), [set.image, set.productImages]);
  const name = getExtensionLabel(set, language);
  const type = productTypeLabels[set.productType || (set.code.startsWith("ST") ? "STARTER_DECK" : "BOOSTER")];

  useEffect(() => {
    fetch("/api/auth/session", { cache: "no-store" }).then((response) => response.ok ? response.json() : null).then((payload) => setUser(payload?.user || null));
  }, []);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    setAuthOpen(false);
  }

  return <main className="detail-shell">
    <header className="detail-nav">
      <Link className="brand" href="/cards"><span className="brand__mark">M</span><span>MYTCG</span><strong>HUB</strong></Link>
      <Link className="back-link" href={`/sets?lang=${language}`}>
        <span className="back-link__icon" aria-hidden="true">←</span>
        <span><small>Catalogue</small>Retour aux extensions</span>
      </Link>
      <GameIdentity />
      <WantedProfileButton user={user} onClick={() => setAuthOpen(true)} />
    </header>

    <section className="detail-heading">
      <p>{type} <span>•</span> {set.code} <span>•</span> One Piece Card Game</p>
      <h1>{name}</h1>
    </section>

    <div className="detail-layout">
      <aside className="detail-art set-detail-media">
        <div className="set-detail-media__main">
          {activeImage ? <Image src={getStrapiImageUrl(activeImage, "large")} alt={`${name} ${set.code}`} fill sizes="(max-width: 800px) 80vw, 34vw" priority unoptimized /> : <span>{set.code}</span>}
        </div>
        {images.length > 1 && <div className="set-detail-media__thumbs">
          {images.map((image) => <button className={activeImage?.url === image.url ? "is-active" : ""} type="button" key={image.url} onClick={() => setActiveImage(image)}><Image src={getStrapiImageUrl(image, "thumbnail")} alt="" width={56} height={76} unoptimized /></button>)}
        </div>}
      </aside>

      <section className="detail-data">
        {editions.length > 1 && <div className="language-switch" aria-label="Édition de l'extension">
          {editions.sort((a, b) => a.language.localeCompare(b.language)).map((edition) => <Link className={edition.slug === set.slug ? "is-active" : ""} href={`/sets/${edition.slug}?lang=${edition.language}`} key={edition.documentId}>{edition.language}</Link>)}
        </div>}
        <div className="official-stats">
          {set.preReleaseDate && <ProductStat label="Avant-première" value={formatDate(set.preReleaseDate, language)} />}
          {set.releaseDate && <ProductStat label="Date de sortie" value={formatDate(set.releaseDate, language)} />}
          {set.msrp && <ProductStat label="Prix conseillé" value={set.msrp} />}
          <ProductStat label="Cartes référencées" value={cardCount} />
        </div>

        <DetailBlock title="Contenu">{set.contents && <p>{set.contents}</p>}</DetailBlock>
        <DetailBlock title="Raretés">{set.rarityBreakdown && <p>{set.rarityBreakdown}</p>}</DetailBlock>
        {highlights.length > 0 && <section className="set-highlights" aria-label="Cartes marquantes de l'extension">
          <div><p>Cartes marquantes</p><span>Leaders, Super Rares, Secret Rares et variantes disponibles</span></div>
          <div className="set-highlights__row">
            {highlights.map((highlight) => {
              const label = getRelationLabel(highlight.treatment, language) || getRelationLabel(highlight.rarity, language);
              const image = getStrapiImageUrl(highlight.image, "small");
              return highlight.slug && image ? <Link href={`/cards/${highlight.slug}?lang=${language}`} key={highlight.documentId} title={`${highlight.cardId} - ${highlight.name}`}>
                <Image src={image} alt={`${highlight.name} ${highlight.cardId}`} width={76} height={106} sizes="76px" unoptimized />
                <span>{label}</span>
              </Link> : null;
            })}
          </div>
        </section>}
        <DetailBlock title="Informations officielles">{set.officialNotes && <p>{set.officialNotes}</p>}</DetailBlock>

        <div className="set-detail-actions">
          <Link href={`/cards?set=${encodeURIComponent(set.code)}&lang=${language}`}>Voir les {cardCount || ""} cartes</Link>
          {set.officialProductUrl && <a href={set.officialProductUrl} target="_blank" rel="noreferrer">Page officielle</a>}
        </div>
      </section>
    </div>
    {authOpen && <AuthDialog user={user} onClose={() => setAuthOpen(false)} onAuthenticated={async (nextUser) => { setUser(nextUser); setAuthOpen(false); }} onLogout={logout} />}
  </main>;
}
