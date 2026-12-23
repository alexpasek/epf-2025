import OurWorkGalleryClient from "./OurWorkGalleryClient";
import { responsiveImageProps } from "./ResponsiveImage";

const FALLBACK = [
  {
    src: "/gallery/mississauga.jpg",
    alt: "Level 5 smooth ceiling after popcorn removal in Mississauga",
    city: "Mississauga",
    nbh: "Mineola",
    headline: "Mississauga — Mineola",
    blurb: "Full containment, HEPA sanding, Level 5 skim, primer + 2 coats.",
    bullets: ["Clean edges", "Even sheen", "On-time completion"],
  },
  {
    src: "/gallery/mississauga.jpg",
    alt: "Smooth white ceiling after painted popcorn removal in Oakville",
    city: "Oakville",
    nbh: "Clearview",
    headline: "Oakville — Clearview",
    blurb: "Removed painted popcorn. Repaired joints. Bright Level 5 finish.",
    bullets: ["Handles painted popcorn", "Level 5 skim", "Premium paints"],
  },
];

// Resolve only this gallery's photos on the server. Keep original URLs for JSON-LD.
export default function OurWorkGallery({ items, ...props }) {
  const photos = Array.isArray(items) && items.length ? items : FALLBACK;
  return <OurWorkGalleryClient {...props} items={photos.map(item => ({
    ...item,
    image: responsiveImageProps(item.src),
  }))} />;
}
