import { SERVICE_AREAS, CONTACT, SITE_URL } from "@/app/config";
export default function SEOJsonLd() {
  const baseUrl = (SITE_URL || "https://epfproservices.com").replace(/\/$/, "");
  const orgId = `${baseUrl}/#org`;
  const data = {
    "@context": "https://schema.org",
    "@type": "HomeAndConstructionBusiness",
    "@id": orgId,
    "name": "EPF Pro Services",
    "areaServed": SERVICE_AREAS,
    "telephone": CONTACT.phone,
    "url": baseUrl + "/",
    "image": `${baseUrl}/android-chrome-512x512.png`,
    "address": CONTACT.address || undefined,
    "description":
      "EPF Pro Services provides popcorn ceiling removal, smooth ceiling refinishing, drywall installation and repair, Level 4 and Level 5 finishing, wallpaper removal, interior painting and baseboard installation across its GTA, Hamilton, Grimsby and St. Catharines service areas."
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
