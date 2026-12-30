import { Link } from "wouter";
import Layout from "@/components/Layout";
import PageMeta from "@/components/PageMeta";
import SchemaMarkup, { faqPageSchema } from "@/components/SchemaMarkup";
import CashOfferForm from "@/components/CashOfferForm";

const faqs = [
  { q: "Do you buy vacant land in Fresno and the Central Valley?", a: "Yes. We review vacant lots and rural land in Fresno and nearby Central Valley counties. Call (559) 281-8016 with the parcel location, approximate size, and any known access, zoning, or title issues." },
  { q: "Does the land need utilities or a house?", a: "No. Vacant land can be reviewed without a house, well, or utilities already in place. Those facts affect the offer. They do not stop you from asking." },
  { q: "Can heirs sell inherited land?", a: "Yes, once the person with authority to sell is clear. If the land is still in probate, tell us where the estate stands. See the probate pages for the county involved." },
  { q: "Are there commissions on a direct land sale to you?", a: "No. A direct sale to Alder Heritage Homes does not include an agent commission. You can still compare a listing if you want a retail buyer." },
];

export default function SellLandCash() {
  return (
    <Layout>
      <PageMeta
        title="Sell Land for Cash in Fresno and the Central Valley"
        description="Sell vacant land or a lot for cash in Fresno and the Central Valley. As-is review, no commissions, licensed California buyer. Call (559) 281-8016."
        path="/sell-land-for-cash-fresno"
      />
      <SchemaMarkup schema={faqPageSchema(faqs)} id="land-faq" />
      <article className="max-w-4xl mx-auto px-4 py-10">
        <nav aria-label="Breadcrumb" className="text-sm mb-6">
          <Link href="/">Home</Link><span> / </span><span>Sell land for cash</span>
        </nav>
        <h1 className="text-4xl font-bold mb-4" style={{ fontFamily: "'Lora', serif" }}>Sell Land for Cash in Fresno and the Central Valley</h1>
        <p className="text-lg leading-relaxed mb-4">Vacant land is harder to sell through a normal listing than a house with a roof and a kitchen. Buyers ask about access, zoning, water, taxes, and whether the parcel can be used the way they hope. Alder Heritage Homes reviews land in Fresno and the Central Valley for a direct cash purchase. Connor Morris is a licensed California real estate agent, DRE #02219124. Call (559) 281-8016 or email connor@primeinvestpartners.com. The business location on this site is Fresno, CA 93650.</p>
        <h2 className="text-2xl font-bold mt-8 mb-3">What to send with a land inquiry</h2>
        <p className="leading-relaxed mb-3">Send the nearest cross streets or the assessor parcel number if you have it, the city or county, and a rough size. Mention if the land is farmed, fenced, landlocked, or carrying unpaid property taxes. If several heirs own it, say who can sign. We do not need a survey before the first conversation.</p>
        <p className="leading-relaxed mb-3">Land around Fresno, Madera, Kingsburg, Hanford, and the foothills near Oakhurst does not all sell the same way. A city lot and a rural parcel raise different questions. The city pages, including <Link href="/we-buy-houses-fresno">Fresno</Link>, <Link href="/we-buy-houses-madera">Madera</Link>, and <Link href="/we-buy-houses-oakhurst">Oakhurst</Link>, cover houses. This page is only for land.</p>
        <h2 className="text-2xl font-bold mt-8 mb-3">Taxes, title, and access</h2>
        <p className="leading-relaxed mb-3">Unpaid property taxes are common on land that nobody lives on. A cash sale can still be reviewed when taxes are behind, because the payoff can be handled at closing if the numbers work. Clouded title, missing heirs, and old deeds also come up. Those issues do not require you to hire a full retail marketing campaign before you ask what a direct buyer would pay.</p>
        <p className="leading-relaxed mb-3">Access matters. A parcel with no legal access is a different sale from a lot on a paved street. Tell us what you know. If you do not know, say that. We would rather price the uncertainty than discover it after a contract is signed.</p>
        <h2 className="text-2xl font-bold mt-8 mb-3">Cash offer versus listing the land</h2>
        <p className="leading-relaxed mb-3">A listing can reach a buyer who wants that exact parcel for a house, a shop, or a farm use. That path can take longer, and vacant land often sits. A cash offer is for sellers who want a direct sale without waiting on a retail buyer. We will not pretend every parcel should be sold the same way. If listing is the better fit, we will say so.</p>
        <p className="leading-relaxed mb-3">There is no commission when you sell the land directly to us. Closing still goes through title so liens and taxes can be paid from the proceeds. You do not clean up dumped material or add utilities before asking for the offer.</p>
        <h2 className="text-2xl font-bold mt-8 mb-3">County starting points</h2>
        <ul className="list-disc pl-6 space-y-2 mb-6">
          <li><Link href="/fresno-county">Fresno County</Link></li>
          <li><Link href="/madera-county">Madera County</Link></li>
          <li><Link href="/tulare-county">Tulare County</Link></li>
          <li><Link href="/kings-county">Kings County</Link></li>
          <li><Link href="/merced-county">Merced County</Link></li>
        </ul>
        <h2 className="text-2xl font-bold mt-8 mb-3">Questions</h2>
        {faqs.map((faq) => (
          <div key={faq.q} className="mb-4">
            <h3 className="font-bold">{faq.q}</h3>
            <p>{faq.a}</p>
          </div>
        ))}
        <CashOfferForm city="Fresno" />
      </article>
    </Layout>
  );
}
