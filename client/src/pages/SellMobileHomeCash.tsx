import { Link } from "wouter";
import Layout from "@/components/Layout";
import PageMeta from "@/components/PageMeta";
import SchemaMarkup, { faqPageSchema } from "@/components/SchemaMarkup";
import CashOfferForm from "@/components/CashOfferForm";

const faqs = [
  { q: "Do you buy mobile homes in Fresno and the Central Valley?", a: "Yes. Alder Heritage Homes reviews mobile and manufactured homes in Fresno and nearby Central Valley cities. Call (559) 281-8016 with the park or land details, the year of the home, and whether it is on owned land or in a park." },
  { q: "Does the home need to be on a permanent foundation?", a: "Not always. Tell us how the home is titled and whether it sits in a park or on land you own. Those facts change what a cash sale requires. We will say plainly if we can buy it." },
  { q: "Can I sell a mobile home as-is?", a: "Yes. You do not need to repair, clean out, or stage the home before asking for an offer. We buy houses and mobile homes as-is when the title and location can be transferred." },
  { q: "How fast can a mobile home sale close?", a: "Timing depends on title, park approval if the home stays in a park, and payoff of any loan. We give a written offer after we review the property. The homepage offer window used across this site is 24 hours for a written cash offer on houses we can buy." },
];

export default function SellMobileHomeCash() {
  return (
    <Layout>
      <PageMeta
        title="Sell a Mobile Home for Cash in Fresno and the Central Valley"
        description="Sell a mobile or manufactured home for cash in Fresno and the Central Valley. As-is review, no commissions, licensed California buyer. Call (559) 281-8016."
        path="/sell-mobile-home-for-cash-fresno"
      />
      <SchemaMarkup schema={faqPageSchema(faqs)} id="mobile-home-faq" />
      <article className="max-w-4xl mx-auto px-4 py-10">
        <nav aria-label="Breadcrumb" className="text-sm mb-6">
          <Link href="/">Home</Link><span> / </span><span>Sell a mobile home for cash</span>
        </nav>
        <h1 className="text-4xl font-bold mb-4" style={{ fontFamily: "'Lora', serif" }}>Sell a Mobile Home for Cash in Fresno and the Central Valley</h1>
        <p className="text-lg leading-relaxed mb-4">If you need to sell a mobile home or manufactured home in Fresno, Clovis, Madera, Hanford, Visalia, or another Central Valley city, start with the facts that control the sale: where the home sits, how it is titled, and whether a park or a lender has to approve the transfer. Alder Heritage Homes is a licensed California real estate agent, DRE #02219124. Connor Morris buys property directly. The public phone is (559) 281-8016 and the public email is connor@primeinvestpartners.com. The business location listed on this site is Fresno, CA 93650.</p>
        <h2 className="text-2xl font-bold mt-8 mb-3">What we need to review a mobile home</h2>
        <p className="leading-relaxed mb-3">A mobile home sale is not the same as a site-built house sale. Some homes are titled like vehicles. Some have been converted to real property. Some sit in a park where the seller owns the home but not the land. Others sit on a lot the seller owns. We ask for the address or park name, the approximate year, whether you own the land, and whether there is a loan, back rent, or a title problem.</p>
        <p className="leading-relaxed mb-3">You do not need to make repairs before you call. Older valley housing includes mobile homes that need roofs, floors, plumbing, or skirting work. We look at the home as it stands. If we cannot buy that particular home, we will say so rather than put you through a long listing process you did not ask for.</p>
        <h2 className="text-2xl font-bold mt-8 mb-3">Park homes and homes on owned land</h2>
        <p className="leading-relaxed mb-3">If the home is in a park, the park may have its own transfer rules, fees, or buyer approval. Those rules belong to the park, not to a cash buyer. We will ask you what the park requires so the offer does not ignore a step that can stop closing. If you own the land under the home, the sale looks more like a regular property sale, and title work matters even more.</p>
        <p className="leading-relaxed mb-3">Inherited mobile homes come up often when a parent lived in a park or on a rural lot. If the home is in probate, the person with authority to sell has to be clear before closing. See the <Link href="/probate-homes">probate homes page</Link> and the city page for the town where the home sits. Priority city pages include <Link href="/we-buy-houses-fresno">Fresno</Link>, <Link href="/we-buy-houses-clovis">Clovis</Link>, <Link href="/we-buy-houses-madera">Madera</Link>, and <Link href="/we-buy-houses-hanford">Hanford</Link>.</p>
        <h2 className="text-2xl font-bold mt-8 mb-3">How a cash offer works</h2>
        <p className="leading-relaxed mb-3">You send the address or park, your phone number, and a short description. Connor reviews it and, if the home is one we can buy, sends a written cash offer. There is no commission on a direct sale to us. You choose whether to accept. If a traditional sale would clearly fit you better, we will say that. We do not charge a fee to hear the offer.</p>
        <p className="leading-relaxed mb-3">This page is the Central Valley mobile-home page. It is not a second Fresno house page. For a site-built house in Fresno, use <Link href="/we-buy-houses-fresno">we buy houses in Fresno</Link>. For land without a house, use <Link href="/sell-land-for-cash-fresno">sell land for cash</Link>.</p>
        <h2 className="text-2xl font-bold mt-8 mb-3">Common seller situations</h2>
        <ul className="list-disc pl-6 space-y-2 mb-4">
          <li>The home is vacant and you live somewhere else.</li>
          <li>A tenant or family member is still in the home.</li>
          <li>Park rent is behind and the park is pressing for payment.</li>
          <li>The home was inherited and the title is still in a parent’s name.</li>
          <li>The home needs work that a retail buyer or lender will not accept.</li>
        </ul>
        <p className="leading-relaxed mb-6">None of those situations requires you to fix the home first. They do require honest details so the offer matches what can actually close.</p>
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
