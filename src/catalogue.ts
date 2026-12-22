import type { TireProduct } from "./data";
import { PAK_CAR_FITMENTS } from "./lib/tireService";

// Tyres shown without a price: customers ask for today's rate on WhatsApp.
// To remove one, delete its line. A product with the same name and size added in
// the admin page replaces the line here.
// GTR (formerly General Tyre Pakistan) names and sizes follow the GTR Master Catalogue.
// After adding a line, run scripts/tyre-images/render.py to make its picture.
export type TyreType = "Car" | "SUV & 4x4" | "Performance" | "Van & pickup";
export const LIST: [brand: string, model: string, size: string, type: TyreType, popular?: boolean][] = [
  ["GTR", "Euro Star", "195/65R15", "Car", true],
  ["GTR", "Euro Tycoon", "145/80R13", "Car", true],
  ["Dunlop", "SP Sport LM705", "215/55R16", "Car", true],
  ["Kumho", "Crugen KL33", "225/60R17", "SUV & 4x4", true],
  ["Yokohama", "BluEarth-GT AE51", "195/65R15", "Car", true],
  ["Michelin", "Energy XM2+", "195/65R15", "Car", true],
  ["GTR", "BG Luxo Plus", "215/55R16", "Car", true],
  ["GTR", "BG Falcon", "185/65R15", "Car", true],
  ["Dunlop", "SP Sport LM705", "195/65R15", "Car", true],
  ["GTR", "BG Trako Plus", "185/60R15", "Car", true],
  ["GTR", "Euro Tycoon", "165/65R14", "Car", true],
  ["GTR", "BG Econo", "145/70R12", "Car", true],
  ["Yokohama", "Geolandar A/T G015", "265/65R17", "SUV & 4x4", true],
  ["GTR", "BG Velotrak Plus", "265/60R18", "SUV & 4x4", true],
  ["GTR", "BG Raptor", "225/55R18", "SUV & 4x4", true],
  ["GTR", "Euro Star", "175/65R15", "Car"],
  ["GTR", "Euro Tycoon", "175/70R13", "Car"],
  ["GTR", "BG Thunder Max", "195/65R15", "Car"],
  ["GTR", "BG Thunder Max", "205/55R16", "Car"],
  ["GTR", "BG Thunder Max", "215/50R17", "Car"],
  ["GTR", "BG Luxo Plus", "195/60R16", "Car"],
  ["GTR", "BG Performa", "175/65R14", "Car"],
  ["GTR", "BG Traker", "155/70R12", "Car"],
  ["GTR", "BG Traker", "165/70R12", "Car"],
  ["GTR", "BG Tempo Plus", "155/70R12", "Car"],
  ["GTR", "BG Tempo Plus", "165/70R12", "Car"],
  ["GTR", "Euro Kruze", "185/65R14", "Car"],
  ["GTR", "Euro Kruze", "165/65R13", "Car"],
  ["GTR", "Euro Glide", "185/70R13", "Car"],
  ["GTR", "XP 2000 II", "155/80R13", "Car"],
  ["GTR", "XP 2000 II", "165/80R13", "Car"],
  ["GTR", "XP 2000 II", "175/70R14", "Car"],
  ["GTR", "BG Max Sport", "215/60R17", "SUV & 4x4"],
  ["GTR", "BG Cargo", "145R12C", "Van & pickup"],
  ["GTR", "BG Vano Plus", "195R15C", "Van & pickup"],
  ["Dunlop", "SP Sport LM705", "185/65R15", "Car"],
  ["Dunlop", "SP Sport LM705", "205/65R15", "Car"],
  ["Dunlop", "SP Sport LM705", "195/60R16", "Car"],
  ["Dunlop", "SP Sport LM705", "205/55R16", "Car"],
  ["Dunlop", "SP Sport LM705", "215/60R17", "SUV & 4x4"],
  ["Dunlop", "EC201", "145/80R13", "Car"],
  ["Dunlop", "SP Touring T1", "175/65R15", "Car"],
  ["Yokohama", "BluEarth-Es ES32", "195/65R15", "Car"],
  ["Yokohama", "Advan dB V552", "215/55R17", "Car"],
  ["Yokohama", "Geolandar CV G058", "215/70R16", "SUV & 4x4"],
  ["Bridgestone", "Ecopia EP150", "185/65R15", "Car"],
  ["Bridgestone", "Dueler H/P Sport", "225/55R18", "SUV & 4x4"],
  ["Kumho", "Crugen KL33", "225/55R18", "SUV & 4x4"],
  ["Michelin", "Primacy 4", "215/60R16", "Car"],
  ["Michelin", "Primacy 4", "225/60R17", "SUV & 4x4"],
  ["General Tire", "Grabber AT3", "265/65R17", "SUV & 4x4"],
  ["Pirelli", "Cinturato P7", "205/60R16", "Car"],
  ["Autogrip", "F107", "185/65R14", "Car"],
  ["Mirage", "MR-162", "145/80R13", "Car"],
  ["Michelin", "Pilot Sport 5", "225/45R17", "Performance"],
  ["Hankook", "Ventus S1 evo3", "225/40R18", "Performance"],
  ["Dunlop", "Sport Maxx RT2", "225/40R18", "Performance"],
  ["Pirelli", "P Zero", "245/40R19", "Performance"],
  ["Goodyear", "Eagle F1 Asymmetric 6", "235/35R19", "Performance"],
];

const EXTRA_CARS: Record<string, string[]> = { "225/60R17": ["Kia Sportage"], "225/55R18": ["Kia Sportage"] };

export const carsFor = (size: string) => [
  ...new Set((EXTRA_CARS[size] || []).concat(PAK_CAR_FITMENTS.filter((car) => car.variants.some((v) => v.recommendedSize === size)).map((car) => `${car.make} ${car.model}`))),
];

export const slugify = (text: string) => text.toLowerCase().replace(/\+/g, " plus").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export const CATALOGUE: TireProduct[] = LIST.map(([brand, model, size, type, popular]) => {
  const cars = carsFor(size);
  const slug = slugify(`${brand}-${model}-${size}`);
  return {
    id: `list-${slug}`,
    name: `${brand} ${model}`,
    brand,
    size,
    feature: `Size ${size}`,
    price: 0,
    badge: type,
    segment: popular ? "hot" : "famous",
    image: `/images/tyres/${slug}.webp`,
    description: cars.length
      ? `Size listed for some ${cars.join(", ")} models. Match it with the size on your current tyre.`
      : "Match this size with the one printed on your current tyre before you buy.",
  };
});

/** "195 / 65 r 15", "195/65/15" and "195-65-15" all become "195/65R15". */
export const cleanSize = (size: string) =>
  String(size).toUpperCase().replace(/\s+/g, "").replace(/ZR(?=\d)/, "R").replace(/^(\d{3})[/-](\d{2})[/-]?R?(\d{2}C?)$/, "$1/$2R$3");

const key = (tyre: { name?: string; size?: string }) => `${tyre.name}|${tyre.size}`.toLowerCase().replace(/[^a-z0-9|]/g, "");

/**
 * Joins the ready-made list with the shop's own database records.
 * A record with the same ID (or the same name and size) replaces the listed tyre; `hidden` removes it from the shop.
 */
export function mergeCatalogue(records: any[], forAdmin = false): TireProduct[] {
  const listed = new Map(CATALOGUE.map((tyre) => [tyre.id, tyre]));
  const byKey = new Map(CATALOGUE.map((tyre) => [key(tyre), tyre.id]));
  const changed = new Map<string, TireProduct>();
  const own: TireProduct[] = [];
  for (const record of records) {
    const tyre: TireProduct = {
      id: record.id,
      name: record.name || "Tyre",
      brand: String(record.brand || "").trim(),
      size: cleanSize(record.size || ""),
      feature: record.feature || "",
      price: Number(record.price) || 0,
      badge: record.badge || "Car",
      segment: record.segment || (record.category === "hot-selling" ? "hot" : record.category === "new-brands" ? "new" : "famous"),
      image: record.image || record.imageUrl || "",
      description: record.description || "",
      stock: record.trackStock === false || record.stock === undefined ? undefined : Number(record.stock),
      hidden: Boolean(record.hidden),
    };
    const listId = listed.has(tyre.id) ? tyre.id : byKey.get(key(tyre));
    tyre.source = listId ? "changed" : "own";
    // Unfinished records (no brand, or a sample photo) wait in the admin list until completed.
    const unfinished = !tyre.brand || /\/\/example\.com\//.test(tyre.image);
    if (!forAdmin && !listId && (unfinished || tyre.hidden)) continue;
    if (listId && !unfinished) changed.set(listId, tyre);
    else if (forAdmin || !listId) own.push(tyre);
  }
  const rest = CATALOGUE.map((tyre) => changed.get(tyre.id) || (forAdmin ? { ...tyre, source: "list" as const } : tyre));
  return [...own, ...rest].filter((tyre) => forAdmin || !tyre.hidden);
}

export const ownId = (brand: string, model: string, size: string) => `own-${slugify(`${brand}-${model}-${size}`)}`.slice(0, 120);

export const rateLink = (whatsappUrl: string, tyre: TireProduct) =>
  `${whatsappUrl}?text=${encodeURIComponent(`Hello Haider Brothers, please share today's rate and stock for ${tyre.name}, size ${tyre.size}.`)}`;

/** The last part of a tyre's web address. */
export const slugOf = (tyre: { id: string; name: string; size: string }) =>
  tyre.id.match(/^(?:list|own)-(.+)$/)?.[1] || slugify(`${tyre.name}-${tyre.size}`);
export const tyrePage = (tyre: TireProduct) => `tyre:${slugOf(tyre)}`;

const group = (field: "brand" | "size", min: number) =>
  [...new Set(CATALOGUE.map((tyre) => tyre[field]))]
    .map((name) => ({ name, slug: slugify(name), tyres: CATALOGUE.filter((tyre) => tyre[field] === name) }))
    .filter((entry) => entry.tyres.length >= min);

// Only groups with something to compare get a page, so Google does not see near-empty ones.
export const BRAND_PAGES = group("brand", 3);
export const SIZE_PAGES = group("size", 2);
