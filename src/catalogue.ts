import type { TireProduct } from "./data";
import { PAK_CAR_FITMENTS } from "./lib/tireService";

// Tyres shown without a price: customers ask for today's rate on WhatsApp.
// To remove one, delete its line. A product with the same name and size added in
// the Inventory Manager replaces the line here.
const LIST: [brand: string, model: string, size: string, type: string, popular?: boolean][] = [
  ["Yokohama", "BluEarth-Es ES32", "195/65R15", "Car", true],
  ["Bridgestone", "Ecopia EP150", "185/65R15", "Car", true],
  ["General Tire", "Euro Star", "175/70R13", "Car", true],
  ["Dunlop", "EC201", "145/80R13", "Car", true],
  ["Autogrip", "F107", "185/65R14", "Car"],
  ["Dunlop", "SP Touring T1", "175/65R15", "Car"],
  ["General Tire", "Euro Glide", "165/70R14", "Car"],
  ["Mirage", "MR-162", "145/80R13", "Car"],
  ["Michelin", "Primacy 4", "215/60R16", "Car"],
  ["Pirelli", "Cinturato P7", "205/60R16", "Car"],
  ["Yokohama", "Advan dB V552", "215/55R17", "Car"],
  ["Yokohama", "Geolandar A/T G015", "265/65R17", "SUV & 4x4", true],
  ["General Tire", "Grabber AT3", "265/65R17", "SUV & 4x4"],
  ["Bridgestone", "Dueler H/P Sport", "225/55R18", "SUV & 4x4"],
  ["Yokohama", "Geolandar CV G058", "215/70R16", "SUV & 4x4"],
  ["Michelin", "Pilot Sport 5", "225/45R17", "Performance"],
  ["Hankook", "Ventus S1 evo3", "225/40R18", "Performance"],
  ["Dunlop", "Sport Maxx RT2", "225/40R18", "Performance"],
  ["Pirelli", "P Zero", "245/40R19", "Performance"],
  ["Goodyear", "Eagle F1 Asymmetric 6", "235/35R19", "Performance"],
];

const carsFor = (size: string) => [
  ...new Set(PAK_CAR_FITMENTS.filter((car) => car.variants.some((v) => v.recommendedSize === size)).map((car) => `${car.make} ${car.model}`)),
];

export const CATALOGUE: TireProduct[] = LIST.map(([brand, model, size, type, popular]) => {
  const cars = carsFor(size);
  return {
    id: `list-${`${brand}-${model}-${size}`.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
    name: `${brand} ${model}`,
    brand,
    size,
    feature: `Size ${size}`,
    price: 0,
    badge: type,
    segment: popular ? "hot" : "famous",
    image: "",
    description: cars.length
      ? `Size listed for some ${cars.join(", ")} models. Match it with the size on your current tyre.`
      : "Match this size with the one printed on your current tyre before you buy.",
  };
});

const key = (tyre: TireProduct) => `${tyre.name}|${tyre.size}`.toLowerCase().replace(/[^a-z0-9|]/g, "");

/** The shop's own database records come first and replace matching lines above. */
export function withCatalogue(own: TireProduct[]): TireProduct[] {
  const taken = new Set(own.map(key));
  return [...own, ...CATALOGUE.filter((tyre) => !taken.has(key(tyre)))];
}

export const rateLink = (whatsappUrl: string, tyre: TireProduct) =>
  `${whatsappUrl}?text=${encodeURIComponent(`Hello Haider Brothers, please share today's rate and stock for ${tyre.name}, size ${tyre.size}.`)}`;
