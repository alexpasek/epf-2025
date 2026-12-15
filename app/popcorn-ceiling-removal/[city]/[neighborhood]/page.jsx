import Link from "next/link";
import { existsSync } from "fs";
import path from "path";
import { notFound } from "next/navigation";
import { CONTACT, SITE_URL } from "@/app/config";
import { cities } from "@/data/cities";
import { buildPopcornHoodCopy } from "@/lib/seoCopy";

export const dynamic = "force-static";

function hasExplicitNeighborhoodPage(city, neighborhood) {
  return existsSync(
    path.join(
      process.cwd(),
      "app",
      "popcorn-ceiling-removal",
      city,
      neighborhood,
      "page.jsx"
    )
  );
}

export function generateStaticParams() {
  const out = [];
  for (const c of cities) {
    // Oakville neighbourhoods are consolidated by the explicit 301 map.
    if (c.slug === "oakville") continue;
    for (const n of c.neighborhoods || []) {
      if (hasExplicitNeighborhoodPage(c.slug, n.slug)) continue;
      out.push({ city: c.slug, neighborhood: n.slug });
    }
  }
  return out;
}

export const revalidate = 86400;
export const dynamicParams = false;

export async function generateMetadata({ params }) {
  const { city, neighborhood } = await params; // Next 15 requires await
  const c = cities.find((x) => x.slug === city);
  const area = c?.neighborhoods?.find((n) => n.slug === neighborhood);
  if (!area) return {};

  const hoodName = area.name;
  const cityName = c.name;
  const url = `/popcorn-ceiling-removal/${city}/${neighborhood}/`;

  const title = `Popcorn Ceiling Removal ${hoodName}, ${cityName} | EPF`;
  const description = `Popcorn ceiling removal in ${hoodName}, ${cityName}. Room protection, HEPA-assisted sanding and smooth skim coating. Ask EPF for a room-specific quote.`;

  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, type: "website" },
    robots: { index: true, follow: true },
  };
}

const phoneHref = (CONTACT && CONTACT.phoneHref) || "tel:+16479236784";

export default async function Page({ params }) {
  const { city, neighborhood } = await params; // Next 15 requires await
  const c = cities.find((x) => x.slug === city);
  const area = c?.neighborhoods?.find((n) => n.slug === neighborhood);
  if (!area) return notFound();

  const hoodName = area.name;
  const copy = buildPopcornHoodCopy(city, neighborhood);
  const nearby = (c.neighborhoods || [])
    .filter((x) => x.slug !== neighborhood)
    .slice(0, 6);
  const base = SITE_URL.replace(/\/$/, "");
  const url = `${base}/popcorn-ceiling-removal/${city}/${neighborhood}/`;
  const breadcrumbs = [
    { name: "Popcorn ceiling removal", item: `${base}/services/popcorn-ceiling-removal/` },
    { name: c.name, item: `${base}/popcorn-ceiling-removal/${city}/` },
    { name: hoodName, item: url },
  ];
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service", "@id": `${url}#service`, url,
        name: `Popcorn ceiling removal in ${hoodName}, ${c.name}`,
        serviceType: "Popcorn ceiling removal and smooth ceiling refinishing",
        provider: { "@id": `${base}/#org` },
        areaServed: { "@type": "Place", name: hoodName, containedInPlace: { "@type": "City", name: c.name } },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: breadcrumbs.map((item, index) => ({ "@type": "ListItem", position: index + 1, ...item })),
      },
    ],
  };

  return (
    <div className="container-x mx-auto px-4 py-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
      <nav aria-label="Breadcrumb" className="mb-5 flex flex-wrap gap-2 text-sm">
        {breadcrumbs.map((item, index) => <span key={item.item}>{index > 0 && " / "}{index === breadcrumbs.length - 1 ? <span aria-current="page">{item.name}</span> : <Link href={item.item} className="underline">{item.name}</Link>}</span>)}
      </nav>
      <header className="max-w-5xl">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight">
              Popcorn Ceiling Removal — {hoodName}, {c.name}
            </h1>
            <p className="mt-3 text-gray-700">{copy.intro}</p>
          </div>
          <div className="flex gap-3 md:shrink-0">
            <a
              href={phoneHref}
              className="inline-flex items-center h-11 px-4 rounded-xl bg-gradient-to-b from-blue-600 to-blue-700 text-white font-medium shadow-sm hover:shadow-md transition"
            >
              <span className="mr-2">📞</span>
              <span className="whitespace-nowrap">(647) 923-6784</span>
            </a>
            <a
              href="/quote/"
              className="inline-flex items-center h-11 px-4 rounded-xl bg-gradient-to-b from-blue-600 to-blue-700 text-white font-medium shadow-sm hover:shadow-md transition"
            >
              Get my quote
            </a>
          </div>
        </div>

        <nav className="mt-4 flex flex-wrap items-center gap-3 text-sm">
          <a href="#highlights" className="underline-offset-2 hover:underline">
            Why us
          </a>
          <a href="#estimate" className="underline-offset-2 hover:underline">
            Plan your quote
          </a>
          <a href="#faq" className="underline-offset-2 hover:underline">
            FAQs
          </a>
        </nav>
      </header>

      <section
        id="highlights"
        className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-4"
      >
        {copy.highlights.map((h, i) => {
          const [h1, ...rest] = h.split(" — ");
          return (
            <div key={i} className="card p-6 bg-white">
              <h3 className="text-lg font-semibold">{h1}</h3>
              <p className="text-gray-600 mt-2">{rest.join(" — ")}</p>
            </div>
          );
        })}
      </section>

      <section id="estimate" className="prose max-w-none mt-10">
        <h2>Prepare for your {hoodName} ceiling quote</h2>
        <p>Send wide room photos, a texture close-up, approximate dimensions and the finish you want. Include the ceiling height, any previous leaks or repairs, and whether furniture will remain in the room. For a condo, share the building’s work hours and access requirements.</p>
        <p>Ask for removal or suitable resurfacing, repairs, skim coating, primer and final painting to be identified in the scope. These stages affect both price and timing. See our <Link href={`/popcorn-ceiling-removal/${c.slug}/`}>{c.name} ceiling service</Link> for the full local service details.</p>
        <p>Leave older or unidentified texture undisturbed until a qualified professional has assessed any asbestos concerns. Ordinary dust-controlled sanding is not asbestos removal.</p>
      </section>

      {nearby.length > 0 && (
        <section className="mt-10">
          <h2 className="text-2xl font-semibold">Nearby Areas</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {nearby.map((x) => (
              <Link
                key={x.slug}
                href={`/popcorn-ceiling-removal/${c.slug}/${x.slug}/`}
                className="pill"
              >
                {x.name}
              </Link>
            ))}
          </div>
        </section>
      )}

      <section id="faq" className="mt-10">
        <h2 className="text-2xl font-semibold">FAQ</h2>
        {[
          {
            q: `Is the process dust-controlled in ${hoodName}?`,
            a: "We use containment, floor and vent protection, and HEPA-assisted sanding to reduce dust. The protection and cleanup scope is agreed before work starts; ordinary renovation work is not dust-free.",
          },
          {
            q: "Can you handle heavily painted texture?",
            a: "We assess the paint layers, surface stability and material history before recommending removal or suitable resurfacing. Suspect materials require professional assessment before disturbance.",
          },
          {
            q: "Do you blend pot-light cutouts and patches?",
            a: "We can include fixture openings, damaged joints and patches in the repair scope. The surrounding surface and lighting help determine how much skim coating and painting is needed for a consistent finish.",
          },
        ].map((f, i) => (
          <details key={i} className="card p-6 bg-white mt-4">
            <summary className="font-medium">{f.q}</summary>
            <p className="mt-2 text-gray-700">{f.a}</p>
          </details>
        ))}
      </section>

      <section className="mt-10 card p-6 bg-white flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h3 className="text-xl font-semibold">
            Ready for a Level 5 smooth ceiling in {hoodName}?
          </h3>
          <p className="text-gray-600">
            Fast photo estimate. Clear plan and schedule.
          </p>
        </div>
        <div className="flex gap-3">
          <a className="btn-cta" href={phoneHref}>
            📞 (647) 923-6784
          </a>
          <a className="btn-cta" href="/quote/">
            Get my quote
          </a>
        </div>
      </section>

      <nav className="mt-8 flex flex-wrap gap-3 text-sm">
        <Link
          href={`/popcorn-ceiling-removal/${c.slug}/`}
          className="underline"
        >
          ← Popcorn ceiling removal {c.name}
        </Link>
        <Link href="/popcorn-ceiling-removal/" className="underline">
          Popcorn ceiling removal service areas →
        </Link>
        <Link href="/services/popcorn-ceiling-removal/" className="underline">
          Popcorn ceiling removal services →
        </Link>
      </nav>
    </div>
  );
}
