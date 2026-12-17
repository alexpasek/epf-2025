
import ResponsiveImage from "@/components/ResponsiveImage";
import Link from "next/link";
import { CityCopy } from "@/components/LocalSEOCopy";
export const metadata = {
  title: "Toronto Ceiling, Drywall & Painting Services",
  description:
    "EPF Pro Services in Toronto: popcorn ceiling removal, drywall installation and repair, wallpaper removal and interior painting. Explore services and request a quote.",
  alternates: { canonical: "/toronto/" },
};
export default function City() {
  const images = Array.from({ length: 6 }, (_, i) => `/home/${i + 1}.webp`); //cities/toronto path for images for this page
  return (
    <div className="container-x py-10">
      <nav className="text-sm text-gray-500 mb-6">
        <Link href="/">Home</Link> / Toronto
      </nav>
      <h1 className="text-3xl font-bold">
        Toronto — Wallpaper, Popcorn Ceiling, Drywall & Painting
      </h1>
      <p className="mt-2 text-gray-700">
        Trusted contractor for wallpaper removal, dust‑free popcorn ceiling
        removal, drywall installation & repair, and interior painting in
        Toronto.
      </p>
      <p className="mt-1 text-sm">
        Official site:{" "}
        <a
          className="underline"
          href="https://www.toronto.ca/"
          target="_blank"
          rel="noopener"
        >
          https://www.toronto.ca/
        </a>
      </p>
      <section
        data-lightbox-scope
        className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
      >
        {images.map((src, i) => (
          <ResponsiveImage
            data-lightbox="true"
            key={i}
            src={src}
            alt="Toronto project"
            className="w-full h-56 object-cover rounded-2xl border shadow"
          />
        ))}
      </section>
      <CityCopy
        city="Toronto"
        neighborhoods={[
          "Downtown",
          "Midtown",
          "North York",
          "Scarborough",
          "The Beaches",
          "Leslieville",
          "Roncesvalles",
          "Liberty Village",
          "York",
          "East York",
        ]}
      />
      <p className="mt-6 flex gap-3">
        <a className="btn-cta" href="tel:+16479236784">
          📞 (647) 923‑6784
        </a>
        <a className="btn-cta" href="/quote/">
          Get a fast quote
        </a>
      </p>
    </div>
  );
}
