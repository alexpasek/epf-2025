import { cities } from "./cities";

// Existing popcorn service pages, without expanding unrelated dynamic routes.
export const popcornServiceAreas = [
  ...cities,
  { name: "Grimsby", slug: "grimsby", neighborhoods: [] },
  { name: "St. Catharines", slug: "st-catharines", neighborhoods: [] },
];
