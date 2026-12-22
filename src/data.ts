export interface TireProduct {
  id: string;
  name: string;
  brand: string;
  size: string;
  feature: string;
  price: number;
  badge: string;
  segment: 'hot' | 'new' | 'famous';
  image: string;
  description: string;
  stock?: number; // undefined = "ask us for stock"
  hidden?: boolean; // admin only
  source?: "list" | "changed" | "own"; // admin only
}

export interface Review {
  name: string;
  rating: number;
  text: string;
  date: string;
  initials: string;
}

export const BUSINESS_INFO = {
  name: "Haider Brothers Traders",
  // Copied from the Google Maps profile. Update all three together.
  rating: 5.0,
  reviewsCount: 28,
  ratingAsOf: "December 2026",
  phone: "+92 302 4594403",
  phoneRaw: "+923024594403",
  whatsappUrl: "https://wa.me/923024594403",
  address: "36-C-1, Maulana Shaukat Ali Road, Block C-1 Faisal Town, Lahore, Punjab 54700, Pakistan",
  locationCode: "F8G5+H9, Lahore",
  hours: "Open 24 hours (24/7)",
  mapIframeUrl: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3402.1385474320295!2d74.30589377519962!3d31.476454149202534!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3919030037af462f%3A0xc479c225327c71d6!2sHaider%20Brothers%20Traders!5e0!3m2!1sen!2spk!4v1718500000000!5m2!1sen!2spk"
};

export const BRANDS = [
  { name: "GTR", hasDirectAccent: true },
  { name: "Autogrip", hasDirectAccent: false },
  { name: "Michelin", hasDirectAccent: false },
  { name: "Bridgestone", hasDirectAccent: false },
  { name: "Pirelli", hasDirectAccent: false },
  { name: "Goodyear", hasDirectAccent: false },
  { name: "Dunlop", hasDirectAccent: false },
  { name: "General Tire", hasDirectAccent: false },
  { name: "Continental", hasDirectAccent: false },
  { name: "Yokohama", hasDirectAccent: false },
  { name: "Hankook", hasDirectAccent: false },
  { name: "Kumho", hasDirectAccent: false },
  { name: "Mirage", hasDirectAccent: false }
];

export const REVIEWS: Review[] = [
  {
    name: "gitsitmarketing",
    rating: 5,
    text: "Excellent service and quality of tires. My experience was good.",
    date: "1 month ago",
    initials: "GM"
  },
  {
    name: "M Bilal",
    rating: 5,
    text: "My experience was great with haider brother traders. They provided me good service and high quality product.",
    date: "2 months ago",
    initials: "MB"
  },
  {
    name: "Muhammad Ramzan",
    rating: 5,
    text: "Great quality and service.",
    date: "3 months ago",
    initials: "MR"
  },
  {
    name: "Zain Ul Abideen",
    rating: 4.5,
    text: "Very reliable place for 24/7 emergencies. Broke down late at night, and they fixed my alignment and tires quickly.",
    date: "4 months ago",
    initials: "ZA"
  },
  {
    name: "Ahmad Raza",
    rating: 5,
    text: "Genuine products at reasonable wholesale-level rates in Lahore. Highly recommended!",
    date: "5 months ago",
    initials: "AR"
  }
];
