import { Link, useLocation } from "wouter";
import Layout from "@/components/Layout";
import PageMeta from "@/components/PageMeta";
import { articleChunk38 } from "./BlogPostArticles38";

const META: Record<string, { title: string; description: string }> = {
  "fresno-county-probate-house-sale": {
    title: "How a Probate House Sale Works in Fresno County",
    description: "A practical Fresno County probate house-sale guide: who can sign, what the timeline means, and when a cash sale fits.",
  },
  "selling-inherited-house-clovis": {
    title: "Selling an Inherited House in Clovis",
    description: "What Clovis heirs should gather before selling an inherited house, including Fresno County probate and as-is condition.",
  },
  "foreclosure-help-tulare-kings-county": {
    title: "Foreclosure Help in Tulare County and Kings County",
    description: "How to read a California foreclosure timeline for a house in Tulare or Hanford, and when a cash sale can still close.",
  },
  "selling-hanford-house-with-tenants": {
    title: "Selling a Hanford House With Tenants in Place",
    description: "A Hanford landlord guide to selling a rental with tenants still living there, including access and a direct cash sale.",
  },
  "cash-offer-vs-listing-madera": {
    title: "Cash Offer vs Listing a House in Madera",
    description: "Compare a direct cash offer and a traditional listing for a Madera house, including repairs, timing, and probate.",
  },
  "selling-inherited-house-selma": {
    title: "Selling an Inherited House in Selma",
    description: "Selma heirs: how to handle an inherited Fresno County house that needs work, including title and a cash offer.",
  },
  "sanger-probate-and-inherited-homes": {
    title: "Probate and Inherited Homes in Sanger",
    description: "Sanger inherited-house sales, Fresno County probate authority, and how an as-is cash offer works.",
  },
  "reedley-foreclosure-and-as-is-sale": {
    title: "Foreclosure and As-Is House Sales in Reedley",
    description: "Reedley sellers facing repairs, vacancy, or a foreclosure timeline, and how a Fresno County cash sale works.",
  },
};

export default function LocalArticlePage() {
  const [location] = useLocation();
  const slug = location.replace(/^\/blog\//, "").replace(/\/$/, "");
  const meta = META[slug];
  const body = articleChunk38[slug];
  if (!meta || !body) return null;
  return (
    <Layout>
      <PageMeta title={meta.title} description={meta.description} path={`/blog/${slug}`} type="article" />
      <article className="max-w-3xl mx-auto px-4 py-10">
        <nav aria-label="Breadcrumb" className="text-sm mb-6">
          <Link href="/">Home</Link><span> / </span><Link href="/blog">Blog</Link><span> / </span><span>{meta.title}</span>
        </nav>
        <h1 className="text-4xl font-bold mb-6" style={{ fontFamily: "'Lora', serif" }}>{meta.title}</h1>
        <div className="prose max-w-none leading-relaxed">{body}</div>
        <p className="mt-8">
          Related: <Link href="/probate-home-buyer-fresno-ca">probate home sales</Link>
          {" · "}
          <Link href="/stop-foreclosure-fresno">foreclosure help in Fresno</Link>
          {" · "}
          <Link href="/how-to-choose-a-cash-home-buyer-fresno">how to choose a cash buyer</Link>
        </p>
      </article>
    </Layout>
  );
}
