import { Link, useLocation } from "wouter";
import Layout from "@/components/Layout";
import PageMeta from "@/components/PageMeta";
import SchemaMarkup, { faqPageSchema } from "@/components/SchemaMarkup";
import CashOfferForm from "@/components/CashOfferForm";
import { LOCAL_CITIES, cityPath, type LocalCity } from "@/data/localCities";
import { Phone, ArrowRight } from "lucide-react";

const PHONE = "(559) 281-8016";
const PHONE_HREF = "tel:5592818016";

function citySchema(city: LocalCity) {
  return {
    "@context": "https://schema.org",
    "@type": "RealEstateAgent",
    name: "Alder Heritage Homes",
    description: `Licensed cash home buyer for houses in ${city.name}, ${city.county}. Written offer in 24 hours. No commissions.`,
    url: `https://www.alderheritagehomes.com${cityPath(city.slug)}`,
    telephone: "+15592818016",
    email: "connor@primeinvestpartners.com",
    address: {
      "@type": "PostalAddress",
      addressLocality: "Fresno",
      addressRegion: "CA",
      postalCode: "93650",
      addressCountry: "US",
    },
    areaServed: [
      { "@type": "City", name: city.name },
      { "@type": "AdministrativeArea", name: city.county },
    ],
    priceRange: "$$",
  };
}

function breadcrumbSchema(city: LocalCity) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://www.alderheritagehomes.com/" },
      { "@type": "ListItem", position: 2, name: city.county, item: `https://www.alderheritagehomes.com${city.countyPath}` },
      { "@type": "ListItem", position: 3, name: `We Buy Houses ${city.name}`, item: `https://www.alderheritagehomes.com${cityPath(city.slug)}` },
    ],
  };
}

export default function LocalCityPage() {
  const [location] = useLocation();
  const raw = location.replace(/^\/we-buy-houses-/, "").replace(/\/$/, "");
  const slug = LOCAL_CITIES[raw] ? raw : raw.replace(/-ca$/, "");
  const city = LOCAL_CITIES[slug];

  if (!city) {
    return (
      <Layout>
        <PageMeta title="City not found" description="This city page is not available." path="/404" noIndex />
        <div className="max-w-3xl mx-auto px-4 py-20">
          <h1 className="text-3xl font-bold">City page not found</h1>
        </div>
      </Layout>
    );
  }

  const path = cityPath(city.slug);
  const nearby = city.nearby
    .map((near) => LOCAL_CITIES[near])
    .filter((item): item is LocalCity => Boolean(item));

  return (
    <Layout>
      <PageMeta title={city.title} description={city.description} path={path} />
      <SchemaMarkup schema={citySchema(city)} id={`${city.slug}-business`} />
      <SchemaMarkup schema={faqPageSchema(city.faqs)} id={`${city.slug}-faq`} />
      <SchemaMarkup schema={breadcrumbSchema(city)} id={`${city.slug}-crumbs`} />

      <article className="max-w-4xl mx-auto px-4 py-10" style={{ color: "oklch(0.28 0.01 60)" }}>
        <nav aria-label="Breadcrumb" className="text-sm mb-6">
          <Link href="/">Home</Link>
          <span> / </span>
          <Link href={city.countyPath}>{city.county}</Link>
          <span> / </span>
          <span>We Buy Houses {city.name}</span>
        </nav>

        <p className="text-sm uppercase tracking-wide mb-3">Licensed CA agent · DRE #02219124 · {city.county}</p>
        <h1 className="text-4xl font-bold mb-4" style={{ fontFamily: "'Lora', serif" }}>
          We Buy Houses in {city.name}, CA
        </h1>
        <p className="text-lg leading-relaxed mb-6">{city.intro}</p>
        <div className="flex flex-wrap gap-3 mb-10">
          <a href={PHONE_HREF} className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-white" style={{ background: "oklch(0.55 0.13 42)" }}>
            <Phone size={16} /> Call {PHONE}
          </a>
          <Link href="/contact" className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border">
            Get a cash offer <ArrowRight size={16} />
          </Link>
        </div>

        {city.sections.map((section) => (
          <section key={section.heading} className="mb-8">
            <h2 className="text-2xl font-bold mb-3" style={{ fontFamily: "'Lora', serif" }}>{section.heading}</h2>
            {section.paragraphs.map((paragraph) => (
              <p key={paragraph.slice(0, 48)} className="leading-relaxed mb-3">{paragraph}</p>
            ))}
            {section.bullets && section.bullets.length > 0 && (
              <ul className="list-disc pl-6 space-y-1 mb-3">
                {section.bullets.map((bullet) => (
                  <li key={bullet}>{bullet}</li>
                ))}
              </ul>
            )}
          </section>
        ))}

        <section className="mb-8">
          <h2 className="text-2xl font-bold mb-3" style={{ fontFamily: "'Lora', serif" }}>ZIP codes in {city.name}</h2>
          <p className="leading-relaxed mb-3">
            These are the ZIP codes assigned to {city.name}. If your property uses one of them, it is inside the area this page covers.
          </p>
          <p className="leading-relaxed">{city.zips.join(", ")}</p>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-bold mb-3" style={{ fontFamily: "'Lora', serif" }}>Neighborhoods and nearby areas</h2>
          <ul className="list-disc pl-6 space-y-1">
            {city.neighborhoods.map((name) => (
              <li key={name}>{name}</li>
            ))}
          </ul>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-bold mb-3" style={{ fontFamily: "'Lora', serif" }}>Local probate, foreclosure, and rental pages</h2>
          <ul className="list-disc pl-6 space-y-1">
            {city.probatePath && <li><Link href={city.probatePath}>Probate and inherited homes in {city.name}</Link></li>}
            {city.foreclosurePath && <li><Link href={city.foreclosurePath}>Foreclosure help in {city.name}</Link></li>}
            {city.landlordPath && <li><Link href={city.landlordPath}>Selling a rental in {city.name}</Link></li>}
            {city.guidePath && <li><Link href={city.guidePath}>{city.name} seller guide</Link></li>}
            <li><Link href={city.countyPath}>{city.county} hub</Link></li>
            <li><Link href="/how-to-choose-a-cash-home-buyer-fresno">How to choose a cash home buyer</Link></li>
            <li><Link href="/sell-house-as-is-central-valley">Sell a house as-is</Link></li>
            <li><Link href="/sell-house-without-a-realtor-central-valley">Sell without a realtor</Link></li>
            <li><Link href="/how-much-will-a-cash-buyer-pay">How much a cash buyer may pay</Link></li>
          </ul>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-bold mb-3" style={{ fontFamily: "'Lora', serif" }}>Questions {city.name} sellers ask</h2>
          {city.faqs.map((faq) => (
            <div key={faq.q} className="mb-4">
              <h3 className="font-bold mb-1">{faq.q}</h3>
              <p className="leading-relaxed">{faq.a}</p>
            </div>
          ))}
        </section>

        {nearby.length > 0 && (
          <section className="mb-10">
            <h2 className="text-2xl font-bold mb-3" style={{ fontFamily: "'Lora', serif" }}>Nearby cities</h2>
            <ul className="flex flex-wrap gap-3">
              {nearby.map((near) => (
                <li key={near.slug}>
                  <Link href={cityPath(near.slug)} className="underline">We buy houses in {near.name}</Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <CashOfferForm city={city.name} />
      </article>
    </Layout>
  );
}
