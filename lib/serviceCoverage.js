import { SERVICE_AREAS } from "@/app/config";
import { cities } from "@/data/cities";

// Coverage is separate from neighbourhood data so adding a city does not create
// routes in the existing dynamic page families.
export const serviceCoverageCities = SERVICE_AREAS.map((name) => ({
  name,
  slug: name.toLowerCase().replace(/\./g, "").replace(/\s+/g, "-"),
}));

export const serviceOptions = [
  { key: "popcorn", label: "Popcorn removal & smooth ceilings", href: "/popcorn-ceiling-removal/" },
  { key: "repair", label: "Drywall repair", href: "/services/drywall-repair/" },
  { key: "installation", label: "Drywall installation & finishing", href: "/services/drywall-installation/" },
  { key: "painting", label: "Interior painting", href: "/services/interior-painting/" },
  { key: "wallpaper", label: "Wallpaper removal", href: "/services/wallpaper-removal/" },
  { key: "baseboards", label: "Baseboard installation", href: "/services/baseboard-installation/" },
  { key: "garage", label: "Garage drywall repair", href: "/services/garage-drywall-repair/" },
  { key: "skylight", label: "Skylight & cathedral ceiling repair", href: "/services/skylight-drywall-repair/" },
];

const allCities = serviceCoverageCities.map(({ slug }) => slug);
const dedicatedCities = {
  popcorn: allCities,
  repair: ["mississauga", "oakville", "burlington", "hamilton", "milton", "etobicoke", "grimsby"],
  installation: ["mississauga", "oakville", "burlington", "hamilton", "grimsby"],
  painting: ["mississauga"],
  wallpaper: cities.map(({ slug }) => slug),
  baseboards: allCities,
  garage: allCities,
  skylight: ["mississauga", "oakville", "burlington", "hamilton"],
};

export function serviceCityHref(key, citySlug) {
  const service = serviceOptions.find((item) => item.key === key);
  if (!service) throw new Error(`Unknown service: ${key}`);
  if (!dedicatedCities[key].includes(citySlug)) return service.href;
  if (key === "wallpaper") return `/service-areas/${citySlug}/`;
  if (key === "skylight") return `/skylight-drywall-repair/${citySlug}/`;
  return `${service.href}${citySlug}/`;
}
