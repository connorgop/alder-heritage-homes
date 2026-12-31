import { Link, useRoute } from "wouter";
import Layout from "@/components/Layout";
import PageMeta from "@/components/PageMeta";
import SchemaMarkup from "@/components/SchemaMarkup";
import { LOCAL_CITIES, cityPath } from "@/data/localCities";

const HUBS: Record<string, { name: string; path: string; title: string; description: string; intro: string; cities: string[] }> = {
  "fresno-county": {
    name: "Fresno County",
    path: "/fresno-county",
    title: "We Buy Houses in Fresno County, CA",
    description: "Sell a house in Fresno County for cash. City pages for Fresno, Clovis, Sanger, Selma, Reedley, Kingsburg, Fowler, Kerman, and nearby towns.",
    intro: "Fresno County is the home base for Alder Heritage Homes. Connor Morris is a licensed California real estate agent, DRE #02219124, and buys houses directly. Use the city pages below for local ZIP codes, neighborhoods, probate, and foreclosure notes. The public phone is (559) 281-8016 and the public email is connor@primeinvestpartners.com.",
    cities: ["fresno", "clovis", "sanger", "selma", "reedley", "kingsburg", "fowler", "kerman", "parlier", "orange-cove", "coalinga", "firebaugh"],
  },
  "madera-county": {
    name: "Madera County",
    path: "/madera-county",
    title: "We Buy Houses in Madera County, CA",
    description: "Cash home buyer for Madera County, including Madera, Chowchilla, and Oakhurst. Local city pages, probate notes, and a written offer process.",
    intro: "Madera County sits north of Fresno and includes the city of Madera, Chowchilla, and the foothill town of Oakhurst. This hub links to those city pages so sellers are not sent through duplicate we-buy, sell-my-house, and sell-house-fast URLs.",
    cities: ["madera", "chowchilla", "oakhurst"],
  },
  "tulare-county": {
    name: "Tulare County",
    path: "/tulare-county",
    title: "We Buy Houses in Tulare County, CA",
    description: "Sell a house for cash in Tulare County. City pages for Visalia, Tulare, Porterville, Dinuba, and nearby towns.",
    intro: "Tulare County covers Visalia, Tulare, Porterville, Dinuba, and smaller towns along the east side of the valley. Each city page lists the ZIP codes for that city and links to local probate and foreclosure pages where those pages exist.",
    cities: ["visalia", "tulare", "porterville", "dinuba", "exeter", "lindsay", "woodlake"],
  },
  "kings-county": {
    name: "Kings County",
    path: "/kings-county",
    title: "We Buy Houses in Kings County, CA",
    description: "Cash buyer for Kings County houses in Hanford, Lemoore, Avenal, and nearby communities.",
    intro: "Kings County includes Hanford, the county seat, plus Lemoore and Avenal. Hanford is a priority city. Start with the city page for ZIP codes and local selling situations, or call (559) 281-8016.",
    cities: ["hanford", "lemoore", "avenal"],
  },
  "merced-county": {
    name: "Merced County",
    path: "/merced-county",
    title: "We Buy Houses in Merced County, CA",
    description: "Sell a house for cash in Merced County. Start with the Merced city page for ZIP codes, local situations, and the cash-offer process.",
    intro: "Merced County is north of Madera. The main city page is Merced. This hub is the county entry point and links down to that city page rather than repeating a second sales page for the same search.",
    cities: ["merced"],
  },
};

export default function LocalCountyHub() {
  const [fresno] = useRoute("/fresno-county");
  const [madera] = useRoute("/madera-county");
  const [tulare] = useRoute("/tulare-county");
  const [kings] = useRoute("/kings-county");
  const [merced] = useRoute("/merced-county");
  const key = fresno ? "fresno-county" : madera ? "madera-county" : tulare ? "tulare-county" : kings ? "kings-county" : merced ? "merced-county" : "";
  const hub = HUBS[key];
  if (!hub) return null;

  const cities = hub.cities.map((slug) => LOCAL_CITIES[slug]).filter(Boolean);

  return (
    <Layout>
      <PageMeta title={hub.title} description={hub.description} path={hub.path} />
      <SchemaMarkup
        id={`${key}-crumbs`}
        schema={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: "https://www.alderheritagehomes.com/" },
            { "@type": "ListItem", position: 2, name: hub.name, item: `https://www.alderheritagehomes.com${hub.path}` },
          ],
        }}
      />
      <article className="max-w-4xl mx-auto px-4 py-10">
        <nav aria-label="Breadcrumb" className="text-sm mb-6">
          <Link href="/">Home</Link>
          <span> / </span>
          <span>{hub.name}</span>
        </nav>
        <h1 className="text-4xl font-bold mb-4" style={{ fontFamily: "'Lora', serif" }}>{hub.title}</h1>
        <p className="text-lg leading-relaxed mb-8">{hub.intro}</p>
        <h2 className="text-2xl font-bold mb-3">Cities in {hub.name}</h2>
        <ul className="space-y-3 mb-8">
          {cities.map((city) => (
            <li key={city.slug}>
              <Link href={cityPath(city.slug)} className="font-semibold underline">We buy houses in {city.name}</Link>
              <span> — ZIP codes {city.zips.slice(0, 8).join(", ")}{city.zips.length > 8 ? ", and others listed on the city page" : ""}.</span>
              {city.probatePath && <> <Link href={city.probatePath}>Probate</Link>.</>}
              {city.foreclosurePath && <> <Link href={city.foreclosurePath}>Foreclosure</Link>.</>}
            </li>
          ))}
        </ul>
        <p>
          <Link href="/how-to-choose-a-cash-home-buyer-fresno">How to choose a cash home buyer</Link>
          {" · "}
          <Link href="/sell-house-as-is-central-valley">Sell a house as-is</Link>
          {" · "}
          <Link href="/avoid-foreclosure-central-valley">Avoid foreclosure</Link>
        </p>
        <p>Call (559) 281-8016 or email connor@primeinvestpartners.com. The business location used on this site is Fresno, CA 93650.</p>
      </article>
    </Layout>
  );
}
