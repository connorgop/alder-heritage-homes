import { Link, useLocation } from "wouter";
import Layout from "@/components/Layout";
import PageMeta from "@/components/PageMeta";
import SchemaMarkup from "@/components/SchemaMarkup";
import { SEO_GUIDES } from "@/data/seoGuides";

const CITIES = [
  ["Fresno", "/we-buy-houses-fresno"],
  ["Clovis", "/we-buy-houses-clovis"],
  ["Hanford", "/we-buy-houses-hanford"],
  ["Selma", "/we-buy-houses-selma"],
  ["Sanger", "/we-buy-houses-sanger"],
  ["Tulare", "/we-buy-houses-tulare"],
  ["Kingsburg", "/we-buy-houses-kingsburg"],
  ["Reedley", "/we-buy-houses-reedley"],
  ["Madera", "/we-buy-houses-madera"],
] as const;

export default function SeoGuidePage() {
  const [location] = useLocation();
  const path = location.replace(/\/$/, "") || "/";
  const guide = SEO_GUIDES[path];
  if (!guide) return null;
  return (
    <Layout>
      <PageMeta title={guide.title} description={guide.description} path={path} />
      <SchemaMarkup
        id="seo-guide"
        schema={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: guide.faqs.map((faq) => ({
            "@type": "Question",
            name: faq.q,
            acceptedAnswer: { "@type": "Answer", text: faq.a },
          })),
        }}
      />
      <article className="max-w-3xl mx-auto px-4 py-10 break-words">
        <nav aria-label="Breadcrumb" className="text-sm mb-6">
          <Link href="/">Home</Link>
          <span> / </span>
          <Link href="/we-buy-houses-fresno">Fresno</Link>
          <span> / </span>
          <span>{guide.h1}</span>
        </nav>
        <h1 className="text-4xl font-bold mb-4" style={{ fontFamily: "'Lora', serif" }}>{guide.h1}</h1>
        <p className="text-lg mb-6">{guide.intro}</p>
        {guide.sections.map((section) => (
          <section key={section.heading} className="mb-8">
            <h2 className="text-2xl font-bold mb-3" style={{ fontFamily: "'Lora', serif" }}>{section.heading}</h2>
            {section.paragraphs.map((paragraph, index) => (
              <p key={`${section.heading}-${index}`} className="mb-3 leading-relaxed">{paragraph}</p>
            ))}
          </section>
        ))}
        <section className="mb-8">
          <h2 className="text-2xl font-bold mb-3" style={{ fontFamily: "'Lora', serif" }}>City pages for the local details</h2>
          <p className="mb-3">This guide covers the selling situation. ZIP codes, neighborhoods, and local notes live on the city pages so the two do not compete.</p>
          <ul className="list-disc pl-6 space-y-1">
            {CITIES.map(([name, href]) => (
              <li key={href}><Link href={href}>We buy houses in {name}</Link></li>
            ))}
          </ul>
          <p className="mt-3">
            County hubs: <Link href="/fresno-county">Fresno County</Link>, <Link href="/kings-county">Kings County</Link>, <Link href="/tulare-county">Tulare County</Link>, and <Link href="/madera-county">Madera County</Link>.
          </p>
        </section>
        <section className="mb-8">
          <h2 className="text-2xl font-bold mb-3" style={{ fontFamily: "'Lora', serif" }}>Questions sellers ask</h2>
          {guide.faqs.map((faq) => (
            <div key={faq.q} className="mb-4">
              <h3 className="font-semibold">{faq.q}</h3>
              <p>{faq.a}</p>
            </div>
          ))}
        </section>
        {guide.sources && (
          <section className="mb-8">
            <h2 className="text-2xl font-bold mb-3" style={{ fontFamily: "'Lora', serif" }}>Sources</h2>
            <ul className="list-disc pl-6 space-y-1">
              {guide.sources.map((source) => (
                <li key={source} className="break-all"><a href={source}>{source}</a></li>
              ))}
            </ul>
            <p className="mt-3 text-sm">This page is general information, not legal advice. Company names are used only to identify a business a seller may be comparing. If a detail was not on a cited public page, it was left out.</p>
          </section>
        )}
        <p>Alder Heritage Homes, Connor Morris, licensed California real estate agent DRE #02219124. Call (559) 281-8016 or email connor@primeinvestpartners.com. Fresno, CA 93650.</p>
      </article>
    </Layout>
  );
}
