// Single source of truth for page addresses, titles and descriptions.
// Used by the app (navigation) and by scripts/prerender.mjs (static HTML, sitemap).
import { BRAND_PAGES, CATALOGUE, SIZE_PAGES, carsFor } from "./catalogue";

export interface PageSeo { path: string; label: string; title: string; description: string; priority: string; image?: string; parent?: string; tyres?: string[] }

export const PAGES: Record<string, PageSeo> = {
  home: {
    path: "/", label: "Home", priority: "1.0",
    title: "Tyre Shop in Faisal Town Lahore | Haider Brothers Traders",
    description: "Buy car, SUV and commercial tyres in Faisal Town, Lahore. Fitting, wheel balancing, 3D alignment and 24/7 puncture help. Call +92 302 4594403.",
  },
  catalogue: {
    path: "/catalogue", label: "Catalogue", priority: "0.9",
    title: "Tyres in Lahore: Car & SUV Tyre Catalogue, Ask Rate | HBT",
    description: "GTR, Dunlop, Yokohama, Michelin and more car and SUV tyres in Faisal Town, Lahore. Search by size, then get today's rate and stock on WhatsApp.",
  },
  sizes: {
    path: "/tyre-size-guide", label: "Tyre Size Guide", priority: "0.8",
    title: "Tyre Size Guide Pakistan: Corolla, Civic, City, Alto | HBT",
    description: "Tyre sizes for popular cars in Pakistan, including Toyota Corolla, Yaris, Honda Civic, City and Suzuki Alto. Find your size and get a price in Lahore.",
  },
  alignment: {
    path: "/wheel-alignment-lahore", label: "Wheel Alignment", priority: "0.8",
    title: "Wheel Alignment & Balancing in Faisal Town Lahore | HBT",
    description: "Computerised 3D wheel alignment and wheel balancing in Faisal Town, Lahore. Signs your car needs it, how often to check, and how to visit HBT.",
  },
  emergency: {
    path: "/tyre-puncture-repair-lahore", label: "Puncture Repair", priority: "0.8",
    title: "24/7 Tyre Puncture Repair & Roadside Help Lahore | HBT",
    description: "Flat tyre in Lahore? HBT offers 24/7 puncture repair and roadside tyre help around Faisal Town, Model Town, Gulberg, Johar Town and Garden Town.",
  },
  reviews: {
    path: "/reviews", label: "Reviews", priority: "0.5",
    title: "Customer Reviews | Haider Brothers Traders Lahore",
    description: "Read what customers say about tyres, fitting and wheel alignment at Haider Brothers Traders in Faisal Town, Lahore, or leave your own feedback.",
  },
  showroom: {
    path: "/showroom", label: "Showroom", priority: "0.7",
    title: "HBT Tyre Showroom Faisal Town Lahore | Address & Directions",
    description: "Visit Haider Brothers Traders at 36-C-1 Maulana Shaukat Ali Road, Faisal Town, Lahore. Open 24 hours. Map, directions, phone, WhatsApp and FAQs.",
  },
};

const clip = (text: string, max = 158) => (text.length <= max ? text : `${text.slice(0, text.lastIndexOf(" ", max - 1)).replace(/[,.;]$/, "")}…`);
const listOf = (items: string[]) => (items.length > 1 ? `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}` : items[0]);

for (const { name, slug, tyres } of BRAND_PAGES) {
  const models = [...new Set(tyres.map((tyre) => tyre.name.slice(name.length + 1)))];
  const alias = name === "GTR" ? "GTR (General Tyre)" : name;
  PAGES[`brand:${slug}`] = {
    path: `/tyres/${slug}`, label: `${name} tyres`, priority: "0.8", parent: "catalogue",
    title: `${alias} Tyres Price in Lahore, Pakistan | HBT`,
    description: clip(`${alias} tyres in Faisal Town, Lahore: ${listOf(models.slice(0, 4))}. Get today's price and stock on WhatsApp.`),
    tyres: tyres.map((tyre) => tyre.id.slice(5)),
  };
}
for (const { name, slug, tyres } of SIZE_PAGES) {
  const cars = carsFor(name);
  PAGES[`size:${slug}`] = {
    path: `/tyres/size-${slug}`, label: `${name} tyres`, priority: "0.8", parent: "catalogue",
    title: `${name} Tyre Price in Lahore, Pakistan | HBT`,
    description: clip(`${name} tyres${cars.length ? ` for ${listOf(cars.slice(0, 3))}` : ""} in Lahore: ${listOf([...new Set(tyres.map((tyre) => tyre.brand))])}. Get today's price and stock on WhatsApp.`),
    tyres: tyres.map((tyre) => tyre.id.slice(5)),
  };
}
for (const tyre of CATALOGUE) {
  const slug = tyre.id.slice(5), cars = carsFor(tyre.size);
  PAGES[`tyre:${slug}`] = {
    path: `/tyres/${slug}`, label: `${tyre.name} ${tyre.size}`, priority: "0.7", parent: "catalogue", image: tyre.image,
    title: `${tyre.name} ${tyre.size} Price in Lahore | HBT`,
    description: clip(`${tyre.name} ${tyre.size} tyre${cars.length ? ` for ${listOf(cars.slice(0, 2))}` : ""} in Faisal Town, Lahore. Get today's price and stock on WhatsApp. Fitting and balancing at our shop.`),
  };
}

export function pageFromPath(pathname: string): string {
  const clean = pathname.replace(/\/+$/, "") || "/";
  return Object.keys(PAGES).find((key) => PAGES[key].path === clean) || "home";
}
export const pathFor = (page: string) => PAGES[page]?.path || "/";

/** Keep the browser tab, description and canonical in step while moving between pages. */
export function applySeo(page: string) {
  const seo = PAGES[page];
  if (!seo) return;
  document.title = seo.title;
  document.querySelector('meta[name="description"]')?.setAttribute("content", seo.description);
  const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (canonical) canonical.href = new URL(seo.path, canonical.href).href;
}
