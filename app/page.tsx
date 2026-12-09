import type { Metadata } from "next";
import { getPublicArticles, getPublicConversations } from "@/lib/public-content";
import { getAllViewCounts } from "@/lib/view-counts";
import HomeContent from "@/components/sections/HomeContent";
import BreakingBar from "@/components/sections/BreakingBar";
import {
  CANONICAL_SITE_URL,
  canonicalUrl,
  serializeJsonLd,
} from "@/lib/public-seo";

const HOME_TITLE =
  "PrimeAxis | Maritime Intelligence & Strategic Communications Platform";
const HOME_DESCRIPTION =
  "PrimeAxis provides maritime intelligence, executive insights, strategic analysis and thought leadership shaping Africa's maritime future.";
const LOGO_URL = canonicalUrl("/logo.png");

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "NewsMediaOrganization",
  "@id": `${CANONICAL_SITE_URL}/#organization`,
  name: "PrimeAxis",
  url: CANONICAL_SITE_URL,
  logo: {
    "@type": "ImageObject",
    url: LOGO_URL,
  },
  sameAs: [
    "https://www.linkedin.com/company/primeaxisnews/about/?viewAsMember=true",
    "https://x.com/PrimeAxis_News",
    "https://www.facebook.com/profile.php?id=61591338662946&rdid=6veXNrZObh7PiX9Y&share_url=https%3A%2F%2Fwww.facebook.com%2Fshare%2F1CBjs9ft7R%2F#",
    "https://www.instagram.com/primeaxisnews?utm_source=qr&igsh=MThsczE5OWZzbWZleA==",
    "https://youtube.com/@primeaxislive?si=daLsFBSzJReYW_rI",
    "https://whatsapp.com/channel/0029Vb7y3bXCMY0MpEokHF36",
  ],
};

const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${CANONICAL_SITE_URL}/#website`,
  name: "PrimeAxis",
  url: CANONICAL_SITE_URL,
  publisher: { "@id": `${CANONICAL_SITE_URL}/#organization` },
};

export const metadata: Metadata = {
  title: HOME_TITLE,
  description: HOME_DESCRIPTION,
  alternates: { canonical: canonicalUrl("/") },
  openGraph: {
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    url: canonicalUrl("/"),
    siteName: "PrimeAxis",
    type: "website",
    images: [{ url: LOGO_URL, alt: "PrimeAxis" }],
  },
  twitter: {
    card: "summary_large_image",
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    images: [LOGO_URL],
  },
};

export default async function Home() {
  const articles = await getPublicArticles();
  const featuredArticles = articles
    .filter((article) => article.section === "intelligence")
    .slice(0, 6);

  // Most recently published conversation is the featured one; the next
  // three (if they exist — never padded) fill the list beside it.
  const conversations = await getPublicConversations();
  const [featuredConversation, ...otherConversations] = conversations;

  // One Blob read per content type — read-only badges on the featured cards.
  const articleViewCounts = await getAllViewCounts("article");
  const conversationViewCounts = await getAllViewCounts("conversation");

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(organizationJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(websiteJsonLd) }}
      />
      {/* The breaking-news bar uses the deployment's local article files. */}
      <BreakingBar />
      <HomeContent
        featuredArticles={featuredArticles}
        featuredConversation={featuredConversation}
        otherConversations={otherConversations.slice(0, 3)}
        articleViewCounts={articleViewCounts}
        conversationViewCounts={conversationViewCounts}
      />
    </>
  );
}
