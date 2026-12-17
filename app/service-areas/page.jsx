import Link from "next/link";
import { cities } from "@/data/cities";
import { CONTACT, SITE_URL } from "@/app/config";
import { serviceCoverageCities, serviceOptions, serviceCityHref } from "@/lib/serviceCoverage";

export const revalidate = 86400;
export const metadata = {
  title: { absolute: "Service Areas | EPF Pro Services" },
  description: "Find ceiling removal, drywall, painting, wallpaper and baseboard services in Toronto, Mississauga, Hamilton and our other GTA and Niagara service cities.",
  alternates: { canonical: "/service-areas/" },
};

export default function ServiceAreasPage() {
  const base = SITE_URL.replace(/\/$/, "");
  const schema = {
    "@context": "https://schema.org", "@type": "CollectionPage",
    "@id": `${base}/service-areas/#page`, url: `${base}/service-areas/`,
    name: "EPF Pro Services service areas", about: { "@id": `${base}/#org` },
    mainEntity: {
      "@type": "ItemList",
      itemListElement: serviceCoverageCities.map((city, index) => ({
        "@type": "ListItem", position: index + 1, name: city.name,
        url: `${base}/service-areas/#${city.slug}`,
      })),
    },
  };
  return (
    <div className="container-x mx-auto px-4 py-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <header className="max-w-3xl">
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight">Service Areas</h1>
        <p className="mt-3 text-gray-700">
          Choose your city, then the work you need. EPF Pro Services handles
          popcorn ceiling removal, smooth ceiling refinishing, drywall repair
          and installation, interior painting, wallpaper removal and baseboards.
        </p>
        <p className="mt-3 text-gray-700">
          We serve the cities below, including Dundas through our Hamilton
          service area. For a project involving several trades, send us photos
          and your location so we can put the preparation and finishing into one clear quote.
        </p>
      </header>
      <nav aria-label="Choose your service city" className="mt-6 flex flex-wrap gap-2">
        {serviceCoverageCities.map((city) => (
          <a key={city.slug} href={`#${city.slug}`} className="rounded-full border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:border-blue-500 hover:bg-blue-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600">
            {city.name}
          </a>
        ))}
      </nav>
      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-8">
        {serviceCoverageCities.map((city) => {
          const neighbourhoods = cities.find((item) => item.slug === city.slug)?.neighborhoods || [];
          return (
            <section key={city.slug} id={city.slug} aria-labelledby={`${city.slug}-title`} className="scroll-mt-28 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
              <h2 id={`${city.slug}-title`} className="text-xl font-semibold">{city.name}</h2>
              <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                {serviceOptions.map((service) => (
                  <li key={service.key} className="min-w-0">
                    <Link href={serviceCityHref(service.key, city.slug)} className="block rounded-lg px-3 py-3 text-sm font-medium text-blue-800 underline decoration-blue-200 underline-offset-4 hover:bg-blue-50 hover:decoration-blue-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600">
                      {service.label}
                    </Link>
                  </li>
                ))}
              </ul>
              {city.slug === "hamilton" && (
                <p className="mt-4 text-sm text-gray-700">
                  Planning ceiling work in Dundas? Read about{" "}
                  <Link href="/popcorn-ceiling-removal/hamilton/dundas/" className="font-semibold text-blue-800 underline">popcorn ceiling removal in Dundas</Link>.
                </p>
              )}
              {neighbourhoods.length > 0 && (
                <details className="mt-5 border-t border-slate-200 pt-4">
                  <summary className="cursor-pointer text-sm font-semibold text-slate-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600">
                    Wallpaper removal by neighbourhood
                  </summary>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {neighbourhoods.slice(0, 24).map((neighbourhood) => (
                      <Link key={neighbourhood.slug} href={`/service-areas/${city.slug}/${neighbourhood.slug}/`} className="rounded-full border px-3 py-2 text-sm text-gray-700 hover:bg-gray-50">
                        {neighbourhood.name}
                      </Link>
                    ))}
                  </div>
                </details>
              )}
            </section>
          );
        })}
      </div>
      <section className="mt-8 rounded-2xl border border-blue-100 bg-blue-50 p-6 sm:flex sm:items-center sm:justify-between sm:gap-6">
        <div className="max-w-2xl">
          <h2 className="text-xl font-semibold">Not sure where your project fits?</h2>
          <p className="mt-2 text-gray-700">Send a wide photo, a close-up, approximate room sizes and your city. Let us know whether you need repairs, a smooth finish, painting or the complete job.</p>
        </div>
        <div className="mt-4 flex flex-wrap gap-3 sm:mt-0 sm:shrink-0">
          <Link href="/quote/" className="btn-cta">Request a quote</Link>
          <a href={CONTACT.phoneHref} className="self-center font-semibold text-blue-800 underline">Call EPF</a>
        </div>
      </section>
    </div>
  );
}
