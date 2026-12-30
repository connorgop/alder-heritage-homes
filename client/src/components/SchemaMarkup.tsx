/* ============================================================
   SCHEMA MARKUP — Alder Heritage Homes
   Injects JSON-LD structured data into the document head
   for Google rich results: LocalBusiness, FAQPage, Article, Person
   ============================================================ */
import { useEffect } from "react";

interface SchemaMarkupProps {
  schema: Record<string, unknown> | Record<string, unknown>[];
  id: string; // unique id so multiple schemas don't conflict
}

/**
 * Injects a JSON-LD <script> tag into <head> and removes it on unmount.
 * Supports any schema.org type.
 */
export default function SchemaMarkup({ schema, id }: SchemaMarkupProps) {
  const scriptId = `schema-${id}`;
  const json = JSON.stringify(schema);

  useEffect(() => {
    // Keep a head copy for client-side navigations and drop duplicates.
    const existing = document.getElementById(scriptId);
    if (existing && existing.getAttribute("data-ssr") !== "true") existing.remove();

    if (!document.getElementById(scriptId)) {
      const script = document.createElement("script");
      script.id = scriptId;
      script.type = "application/ld+json";
      script.text = json;
      document.head.appendChild(script);
    }

    return () => {
      const el = document.getElementById(scriptId);
      if (el && el.getAttribute("data-ssr") !== "true") el.remove();
    };
  }, [json, scriptId]);

  return (
    <script
      id={scriptId}
      type="application/ld+json"
      data-ssr="true"
      dangerouslySetInnerHTML={{ __html: json }}
    />
  );
}

// ─── Pre-built schema factories ─────────────────────────────────────────────

/** LocalBusiness schema for Alder Heritage Homes */
export function localBusinessSchema() {
  return {
    "@context": "https://schema.org",
    "@type": ["RealEstateAgent", "LocalBusiness"],
    "@id": "https://www.alderheritagehomes.com/#business",
    name: "Alder Heritage Homes",
    alternateName: "Alder Heritage Homes — Cash Home Buyer Fresno",
    description:
      "Alder Heritage Homes is a licensed California real estate agency (DRE #02219124) that buys houses for cash in Fresno and the Central Valley. We buy homes in any condition — no repairs, no commissions, close in 3 days.",
    url: "https://www.alderheritagehomes.com",
    telephone: "+15592818016",
    email: "connor@primeinvestpartners.com",
    founder: {
      "@type": "Person",
      name: "Connor Morris",
      jobTitle: "Licensed California Real Estate Agent",
      hasCredential: {
        "@type": "EducationalOccupationalCredential",
        credentialCategory: "Real Estate License",
        recognizedBy: {
          "@type": "Organization",
          name: "California Department of Real Estate",
        },
        identifier: "DRE #02219124",
      },
    },
    address: {
      "@type": "PostalAddress",
      addressLocality: "Fresno",
      addressRegion: "CA",
      postalCode: "93720",
      addressCountry: "US",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: 36.7378,
      longitude: -119.7871,
    },
    areaServed: [
      { "@type": "City", name: "Fresno", sameAs: "https://en.wikipedia.org/wiki/Fresno,_California" },
      { "@type": "City", name: "Clovis", sameAs: "https://en.wikipedia.org/wiki/Clovis,_California" },
      { "@type": "City", name: "Madera", sameAs: "https://en.wikipedia.org/wiki/Madera,_California" },
      { "@type": "City", name: "Visalia", sameAs: "https://en.wikipedia.org/wiki/Visalia,_California" },
      { "@type": "City", name: "Bakersfield", sameAs: "https://en.wikipedia.org/wiki/Bakersfield,_California" },
      { "@type": "City", name: "Hanford" },
      { "@type": "City", name: "Lemoore" },
      { "@type": "City", name: "Tulare" },
      { "@type": "City", name: "Porterville" },
      { "@type": "City", name: "Merced" },
      { "@type": "City", name: "Stockton" },
      { "@type": "City", name: "Modesto" },
    ],
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
        opens: "08:00",
        closes: "20:00",
      },
    ],
    priceRange: "Free consultation",
    knowsAbout: [
      "Cash home buying",
      "Probate real estate",
      "Foreclosure prevention",
      "Distressed property sales",
      "Senior seller real estate",
      "Military PCS home sales",
      "Inherited property sales",
      "Tenant-occupied rental property sales",
      "Squatter-occupied house purchases",
      "Title and deed issue home sales",
      "Vacant and vandalized property sales",
    ],
    sameAs: [
      "https://www.facebook.com/alderheritagehomes",
    ],
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: "5.0",
      reviewCount: "32",
      bestRating: "5",
      worstRating: "1",
    },
  };
}

/** FAQPage schema — pass in array of {q, a} objects */
export function faqPageSchema(faqs: { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.a,
      },
    })),
  };
}

/** ServicePage schema — declares the specific cash-buying service on a situation page. */
export function cashBuyerServiceSchema({
  name,
  description,
  path,
  image,
  serviceType,
}: {
  name: string;
  description: string;
  path: string;
  image?: string;
  serviceType?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `https://www.alderheritagehomes.com${path}#service`,
    name,
    serviceType: serviceType || "Cash Home Buying",
    description,
    url: `https://www.alderheritagehomes.com${path}`,
    image,
    provider: { "@id": "https://www.alderheritagehomes.com/#business" },
    audience: { "@type": "Audience", audienceType: "Homeowners" },
    areaServed: [
      { "@type": "City", name: "Fresno" },
      { "@type": "City", name: "Clovis" },
      { "@type": "City", name: "Madera" },
      { "@type": "City", name: "Hanford" },
      { "@type": "City", name: "Visalia" },
      { "@type": "City", name: "Sanger" },
      { "@type": "City", name: "Selma" },
      { "@type": "City", name: "Reedley" },
      { "@type": "AdministrativeArea", name: "Central Valley, California" },
    ],
    offers: {
      "@type": "Offer",
      name: "No-obligation cash offer",
      price: "0",
      priceCurrency: "USD",
      availability: "https://schema.org/InStock",
      eligibleRegion: { "@type": "AdministrativeArea", name: "Central Valley, California" },
    },
  };
}

/** HowTo schema for the standard Alder cash-offer process shown on service pages. */
export function cashOfferHowToSchema(path: string) {
  return {
    "@context": "https://schema.org",
    "@type": "HowTo",
    "@id": `https://www.alderheritagehomes.com${path}#cash-offer-process`,
    name: "How to Sell Your House to Alder Heritage Homes for Cash",
    description:
      "The standard Alder Heritage Homes cash offer process: send the property address, receive a written offer, choose your closing timeline, and close through escrow.",
    totalTime: "P7D",
    supply: [
      { "@type": "HowToSupply", name: "Property address" },
      { "@type": "HowToSupply", name: "Seller contact information" },
    ],
    step: [
      {
        "@type": "HowToStep",
        position: 1,
        name: "Send the property address",
        text: "Call, text, or submit the property address so Connor can review the home, situation, and local comparable sales.",
        url: `https://www.alderheritagehomes.com${path}#offer-form`,
      },
      {
        "@type": "HowToStep",
        position: 2,
        name: "Review the cash offer",
        text: "Alder Heritage Homes prepares a written cash offer and explains the valuation, repair assumptions, and timeline.",
      },
      {
        "@type": "HowToStep",
        position: 3,
        name: "Choose your closing date",
        text: "If the offer works, escrow is opened and the seller chooses a fast closing or a later date that fits their move.",
      },
      {
        "@type": "HowToStep",
        position: 4,
        name: "Close through escrow",
        text: "The transaction closes through escrow, approved liens or payoffs are handled, and the seller receives funds.",
      },
    ],
  };
}

/** Article schema for blog posts */
export function articleSchema({
  headline,
  description,
  datePublished,
  dateModified,
  slug,
  category,
}: {
  headline: string;
  description: string;
  datePublished: string;
  dateModified?: string;
  slug: string;
  category: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline,
    description,
    datePublished,
    dateModified: dateModified || datePublished,
    url: `https://www.alderheritagehomes.com/blog/${slug}`,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `https://www.alderheritagehomes.com/blog/${slug}`,
    },
    author: {
      "@type": "Person",
      "@id": "https://www.alderheritagehomes.com/about#connor",
      name: "Connor Morris",
      jobTitle: "Licensed California Real Estate Agent",
      url: "https://www.alderheritagehomes.com/about",
    },
    publisher: {
      "@type": "Organization",
      name: "Alder Heritage Homes",
      url: "https://www.alderheritagehomes.com",
      logo: {
        "@type": "ImageObject",
        url: "https://www.alderheritagehomes.com/favicon.ico",
      },
    },
    articleSection: category,
    inLanguage: "en-US",
  };
}

/** Person schema for Connor — used on the About page */
export function personSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": "https://www.alderheritagehomes.com/about#connor",
    name: "Connor Morris",
    jobTitle: "Licensed California Real Estate Agent",
    description:
      "Connor Morris is a licensed California real estate agent (DRE #02219124) and founder of Alder Heritage Homes. He buys homes in Fresno and the Central Valley with his own capital — not a wholesaler.",
    url: "https://www.alderheritagehomes.com/about",
    telephone: "+15592818016",
    worksFor: {
      "@type": "Organization",
      name: "Alder Heritage Homes",
      url: "https://www.alderheritagehomes.com",
    },
    hasCredential: {
      "@type": "EducationalOccupationalCredential",
      credentialCategory: "Real Estate License",
      recognizedBy: {
        "@type": "Organization",
        name: "California Department of Real Estate",
      },
      identifier: "DRE #02219124",
    },
    knowsAbout: [
      "Cash home buying",
      "Probate real estate",
      "Foreclosure prevention",
      "Distressed property sales",
      "Senior seller real estate",
      "Central Valley real estate market",
    ],
    address: {
      "@type": "PostalAddress",
      addressLocality: "Fresno",
      addressRegion: "CA",
      addressCountry: "US",
    },
  };
}

/** BreadcrumbList schema — pass in ordered array of {name, url} crumbs */
export function breadcrumbSchema(crumbs: { name: string; url: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.name,
      item: crumb.url,
    })),
  };
}

/**
 * Derives a human-readable label from a URL slug.
 * e.g. "/sell-house-mold" → "Sell House With Mold"
 *      "/fresno-fig-garden" → "Fig Garden, Fresno"
 *      "/blog/how-to-stop-foreclosure-fresno" → "How to Stop Foreclosure Fresno"
 */
function slugToLabel(slug: string): string {
  // Special-case overrides for known routes
  const overrides: Record<string, string> = {
    "": "Home",
    "we-buy-houses-fresno": "Fresno",
    "we-buy-houses-clovis": "Clovis",
    "we-buy-houses-madera": "Madera",
    "we-buy-houses-visalia": "Visalia",
    "we-buy-houses-sanger": "Sanger",
    "we-buy-houses-selma": "Selma",
    "we-buy-houses-hanford": "Hanford",
    "we-buy-houses-reedley": "Reedley",
    "we-buy-houses-bakersfield": "Bakersfield",
    "we-buy-houses-lemoore": "Lemoore",
    "we-buy-houses-tulare": "Tulare",
    "we-buy-houses-porterville": "Porterville",
    "we-buy-houses-merced": "Merced",
    "we-buy-houses-stockton": "Stockton",
    "we-buy-houses-modesto": "Modesto",
    "foreclosure-help": "Foreclosure Help",
    "behind-on-mortgage": "Behind on Mortgage",
    "cant-afford-my-home": "Can't Afford My Home",
    "arm-rate-change-help": "ARM / Rate Adjustment Help",
    "second-mortgage-help": "Second Mortgage Help",
    "sell-and-stay-rent-back": "Sell & Stay (Rent-Back)",
    "probate-inherited-homes": "Probate & Inherited Homes",
    "sell-house-fast": "Sell House Fast",
    "sell-house-roof-damage": "Sell House With Roof Damage",
    "sell-hoarder-house": "Sell a Hoarder House",
    "sell-house-mold": "Sell House With Mold",
    "sell-house-fire-damage": "Sell Fire-Damaged House",
    "sell-house-foundation-problems": "Sell House With Foundation Problems",
    "sell-house-divorce": "Sell House During Divorce",
    "tired-landlord": "Tired Landlord",
    "sell-house-with-tenants-fresno": "Sell House With Tenants in Fresno",
    "sell-house-with-squatters-fresno": "Sell House With Squatters in Fresno",
    "sell-rental-portfolio": "Portfolio Sale & 1031 Exchange",
    "military-pcs-sell-house": "Military PCS Home Sale",
    "sell-home-retirement-fresno": "Senior / Retirement Seller",
    "sell-parents-house-fresno": "Selling Parents' Home",
    "junk-removal-before-selling": "Junk Removal Before Selling",
    "vacant-property-warning": "Vacant Property Warning",
    "why-choose-us": "Why Choose Us",
    "dont-get-wholesaled": "Don't Get Wholesaled",
    "dont-hire-friend-realtor": "Don't Hire Your Friend Realtor",
    "skyline-rei": "Skyline REI",
    "about": "About Connor",
    "blog": "Blog & Resources",
    "contact": "Get My Cash Offer",
    "free-offer": "Free Cash Offer",
    "fresno-fig-garden": "Fig Garden, Fresno",
    "fresno-tower-district": "Tower District, Fresno",
    "fresno-woodward-park": "Woodward Park, Fresno",
    "fresno-bullard": "Bullard, Fresno",
    "fresno-sunnyside": "Sunnyside, Fresno",
    "fresno-mclane": "McLane, Fresno",
    "fresno-old-fig-garden": "Old Fig Garden, Fresno",
    "lp/senior-seller": "Senior Seller — Cash Offer",
    "lp/downsize": "Downsize Your Home",
  };

  if (slug in overrides) return overrides[slug];

  // Generic: convert hyphens to title case
  return slug
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

/**
 * Generates an ordered breadcrumb trail from a pathname string.
 * e.g. "/blog/how-to-stop-foreclosure-fresno"
 *   → [ Home, Blog & Resources, How to Stop Foreclosure Fresno ]
 */
export function buildBreadcrumbs(pathname: string): { name: string; url: string }[] {
  const BASE = "https://www.alderheritagehomes.com";
  const crumbs: { name: string; url: string }[] = [
    { name: "Home", url: BASE },
  ];

  if (!pathname || pathname === "/") return crumbs;

  // Strip leading slash and split
  const parts = pathname.replace(/^\//, "").split("/").filter(Boolean);

  // Build cumulative paths
  let cumulative = "";
  parts.forEach((part, i) => {
    cumulative += "/" + part;
    const isLast = i === parts.length - 1;

    // For blog posts: insert "Blog & Resources" parent if not already there
    if (part !== "blog" && parts[0] === "blog" && i === 1) {
      // already added "blog" segment in previous iteration
    }

    const slugKey = parts.slice(0, i + 1).join("/");
    const label = slugToLabel(slugKey) !== slugKey ? slugToLabel(slugKey) : slugToLabel(part);

    crumbs.push({
      name: label,
      url: BASE + cumulative,
    });

    void isLast; // suppress unused warning
  });

  return crumbs;
}

/**
 * AggregateRating schema — activate once you have 10+ Google reviews.
 * Pass in your current review count and average rating.
 * This displays gold star ratings directly in Google search results.
 */
export function aggregateRatingSchema({
  ratingValue,
  reviewCount,
}: {
  ratingValue: number;
  reviewCount: number;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": "https://www.alderheritagehomes.com/#business",
    name: "Alder Heritage Homes",
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: ratingValue.toFixed(1),
      reviewCount: reviewCount,
      bestRating: "5",
      worstRating: "1",
    },
  };
}

/** Per-city LocalBusiness schema — drops on city-targeted pages so Google's local
 *  pack treats each <city>-page as its own business location with the right
 *  addressLocality and service area. Significantly improves "[service] in [city]"
 *  query matching compared to a single global LocalBusiness on the homepage. */
export function cityLocalBusinessSchema(facts: {
  name: string;
  slug: string;
  county: string;
  zips: string[];
  medianPrice: number;
}) {
  const url = `https://www.alderheritagehomes.com/we-buy-houses-${facts.slug}`;
  return {
    "@context": "https://schema.org",
    "@type": ["RealEstateAgent", "LocalBusiness"],
    "@id": `${url}#business`,
    name: `Alder Heritage Homes — Cash Home Buyer in ${facts.name}, CA`,
    description: `Direct cash home buyer serving ${facts.name}, ${facts.county}, California. Licensed CA agent (DRE #02219124). Cash offer in 24 hours, close in 3 days. No fees, no wholesalers.`,
    url,
    telephone: "+15592818016",
    email: "connor@primeinvestpartners.com",
    parentOrganization: { "@id": "https://www.alderheritagehomes.com/#business" },
    address: {
      "@type": "PostalAddress",
      addressLocality: facts.name,
      addressRegion: "CA",
      addressCountry: "US",
    },
    areaServed: [
      { "@type": "City", name: facts.name },
      { "@type": "AdministrativeArea", name: facts.county },
      ...facts.zips.map(z => ({ "@type": "PostalCodeSpecification", postalCode: z, addressCountry: "US" })),
    ],
    priceRange: "Free consultation",
    knowsAbout: [
      "Cash home buying",
      "Probate real estate",
      "Foreclosure prevention",
      `${facts.name} real estate market`,
    ],
  };
}

/** Service schema — declares we offer "Cash Home Buying" in a specific city.
 *  Pairs with cityLocalBusinessSchema; together they give Google the strongest
 *  possible signal that we serve <city> commercially. */
export function cityServiceSchema(facts: { name: string; slug: string }) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    serviceType: "Cash Home Buying",
    provider: { "@id": "https://www.alderheritagehomes.com/#business" },
    areaServed: { "@type": "City", name: facts.name },
    name: `Cash Home Buyer in ${facts.name}, CA`,
    description: `Sell your house fast in ${facts.name} for cash. Licensed direct buyer, no wholesalers. Offer in 24 hours, close in 3 days.`,
    url: `https://www.alderheritagehomes.com/we-buy-houses-${facts.slug}`,
    audience: { "@type": "Audience", audienceType: "Homeowners" },
  };
}

/** WebSite schema with SearchAction — enables Google Sitelinks Search Box */
export function websiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": "https://www.alderheritagehomes.com/#website",
    name: "Alder Heritage Homes",
    url: "https://www.alderheritagehomes.com",
    description: "Fresno's honest cash home buyer. Licensed CA agent. No repairs, no commissions, close in 3 days.",
    publisher: {
      "@id": "https://www.alderheritagehomes.com/#business",
    },
    inLanguage: "en-US",
  };
}
