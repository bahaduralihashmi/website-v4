import { MessageSquare, Phone } from "lucide-react";
import { BUSINESS_INFO, type TireProduct } from "../data";
import { BRAND_PAGES, SIZE_PAGES, carsFor, rateLink } from "../catalogue";
import { onTyreImageError, tyreImage } from "../lib/tyreImage";
import PageLink from "./PageLink";
import TireCard from "./TireCard";

interface Props {
  page: string;
  products: TireProduct[];
  loading: boolean;
  darkMode: boolean;
  onNavigate: (page: string) => void;
  onSelect: (tyre: TireProduct) => void;
}

const link = "text-brand-orange font-semibold underline underline-offset-2";

/** Real measurements worked out from the size code. */
function measure(size: string) {
  const match = size.match(/^(\d+)(?:\/(\d+))?R(\d+)(C?)/);
  if (!match) return null;
  const width = Number(match[1]), aspect = match[2] ? Number(match[2]) : null, rim = Number(match[3]);
  const sidewall = aspect ? Math.round((width * aspect) / 100) : null;
  return { width, aspect, rim, sidewall, commercial: Boolean(match[4]), diameter: sidewall ? Math.round(rim * 25.4 + 2 * sidewall) : null };
}

/** Links to every brand and size page. */
export function TyreLinks({ onNavigate, darkMode }: { onNavigate: (page: string) => void; darkMode: boolean }) {
  const chip = `rounded-xl border px-3 py-2 text-sm font-semibold hover:border-brand-orange ${darkMode ? "border-white/10" : "border-slate-200 bg-white"}`;
  return (
    <section className="mt-16 space-y-8">
      <div>
        <h2 className="text-2xl font-display font-extrabold">Tyres by brand</h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {BRAND_PAGES.map((b) => <PageLink key={b.slug} page={`brand:${b.slug}`} onNavigate={onNavigate} className={chip}>{b.name} tyres</PageLink>)}
        </div>
      </div>
      <div>
        <h2 className="text-2xl font-display font-extrabold">Tyres by size</h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {SIZE_PAGES.map((s) => <PageLink key={s.slug} page={`size:${s.slug}`} onNavigate={onNavigate} className={chip}>{s.name}</PageLink>)}
        </div>
      </div>
    </section>
  );
}

export default function TyrePages({ page, products, loading, darkMode, onNavigate, onSelect }: Props) {
  const [kind, slug] = page.split(":");
  const muted = darkMode ? "text-slate-300" : "text-slate-600";
  const box = darkMode ? "border-white/10 bg-white/5" : "border-slate-200 bg-slate-50";
  const Grid = ({ tyres }: { tyres: TireProduct[] }) => (
    <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {tyres.map((tyre) => <TireCard key={tyre.id} tire={tyre} darkMode={darkMode} onSelect={onSelect} onNavigate={onNavigate} />)}
    </div>
  );
  const crumbs = (label: string) => (
    <nav aria-label="Breadcrumb" className={`mb-6 text-sm ${muted}`}>
      <PageLink page="home" onNavigate={onNavigate} className="hover:underline">Home</PageLink> / <PageLink page="catalogue" onNavigate={onNavigate} className="hover:underline">Tyres</PageLink> / <span>{label}</span>
    </nav>
  );
  const shell = "pt-10 pb-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8";

  if (kind !== "tyre") {
    const listed = (kind === "brand" ? BRAND_PAGES : SIZE_PAGES).find((item) => item.slug === slug);
    if (!listed) return null;
    const entry = { ...listed, tyres: products.filter((item) => (kind === "brand" ? item.brand : item.size) === listed.name) };
    const cars = kind === "size" ? carsFor(entry.name) : [];
    const size = kind === "size" ? measure(entry.name) : null;
    const sizes = [...new Set(entry.tyres.map((tyre) => tyre.size))];
    return (
      <article className={shell}>
        {crumbs(`${entry.name} tyres`)}
        <h1 className="text-3xl sm:text-5xl font-display font-black tracking-tight">{entry.name === "GTR" ? "GTR (General Tyre)" : entry.name} tyres in Lahore</h1>
        <div className={`mt-4 max-w-3xl space-y-3 text-base leading-relaxed ${muted}`}>
          {entry.name === "GTR" && <p>GTR is the new name of General Tyre Pakistan, which makes its tyres in Karachi. If you know models such as Euro Star, Euro Tycoon or BG Luxo Plus, these are the same family.</p>}
          {kind === "brand" && <p>We list {entry.tyres.length} {entry.name} tyres in sizes {sizes.join(", ")}. Tap a tyre for details, or ask for today's price on WhatsApp.</p>}
          {cars.length > 0 && <p>This size is listed for some {cars.join(", ")} models. Always match it with the size on your current tyre.</p>}
          {size?.sidewall && <p>A {entry.name} tyre is {size.width} mm wide with a {size.sidewall} mm sidewall. It fits a {size.rim}-inch rim and is about {size.diameter} mm tall.</p>}
        </div>
        <Grid tyres={entry.tyres} />
        <TyreLinks onNavigate={onNavigate} darkMode={darkMode} />
      </article>
    );
  }

  const tyre = products.find((item) => item.id === `own-${slug}` || item.id === `list-${slug}`);
  if (!tyre) return (
    <article className={shell}>
      {crumbs("Tyre")}
      <h1 className="text-3xl font-display font-black">{loading ? "Loading tyre…" : "This tyre is not available now"}</h1>
      {!loading && <><p className={`mt-3 ${muted}`}>Here are other tyres we list. You can also ask us on WhatsApp.</p><Grid tyres={products.slice(0, 8)} /></>}
    </article>
  );
  const full = `${tyre.name} ${tyre.size}`;
  const size = measure(tyre.size), cars = carsFor(tyre.size);
  const sameModel = products.filter((item) => item.name === tyre.name && item.id !== tyre.id);
  const sameSize = products.filter((item) => item.size === tyre.size && item.id !== tyre.id);
  const sameType = products.filter((item) => item.badge === tyre.badge && item.size !== tyre.size && item.name !== tyre.name);
  const brandPage = BRAND_PAGES.find((item) => item.name === tyre.brand), sizePage = SIZE_PAGES.find((item) => item.name === tyre.size);
  const facts: [string, string][] = [["Brand", tyre.brand === "GTR" ? "GTR (General Tyre)" : tyre.brand], ["Model", tyre.name.toLowerCase().startsWith(tyre.brand.toLowerCase()) ? tyre.name.slice(tyre.brand.length).trim() || tyre.name : tyre.name], ["Size", tyre.size], ["Type", tyre.badge]];
  if (size) {
    facts.push(["Width", `${size.width} mm`]);
    if (size.sidewall) facts.push(["Sidewall height", `${size.sidewall} mm`]);
    facts.push(["Rim", `${size.rim} inch`]);
    if (size.diameter) facts.push(["Overall height", `about ${size.diameter} mm`]);
  }
  return (
    <article className={shell}>
      {crumbs(full)}
      <div className="grid gap-8 lg:grid-cols-2 lg:items-start">
        <figure>
          <img src={tyreImage(tyre.image)} onError={onTyreImageError} alt={`${full} tyre`} width={720} height={540} className="w-full rounded-3xl bg-[#ececee]" />
          {tyreImage(tyre.image).startsWith("/images/") && <figcaption className={`mt-2 text-xs ${muted}`}>Picture for guidance. Tread design can differ.</figcaption>}
        </figure>
        <div>
          <h1 className="text-3xl sm:text-4xl font-display font-black tracking-tight">{full} tyre in Lahore</h1>
          <p className={`mt-4 text-base leading-relaxed ${muted}`}>
            {tyre.price > 0 ? `Price: PKR ${tyre.price.toLocaleString("en-PK")}. Ask us to confirm today's stock. ` : `Ask us for today's ${full} price and stock. `}{cars.length > 0 ? `This size is listed for some ${cars.join(", ")} models. ` : ""}We fit and balance tyres at our shop in Faisal Town, Lahore, open 24 hours.
          </p>
          <div className="mt-6 flex flex-col sm:flex-row gap-3">
            <a href={rateLink(BUSINESS_INFO.whatsappUrl, tyre)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-2 rounded-xl bg-green-700 px-6 py-3.5 font-bold text-white"><MessageSquare className="w-4 h-4" /> {tyre.price > 0 ? "Order on WhatsApp" : "Get rate on WhatsApp"}</a>
            <a href={`tel:${BUSINESS_INFO.phoneRaw}`} className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-orange px-6 py-3.5 font-bold text-white"><Phone className="w-4 h-4" /> Call {BUSINESS_INFO.phone}</a>
          </div>
          {tyre.source === "own" && tyre.description && <p className={`mt-6 leading-relaxed ${muted}`}>{tyre.description}</p>}
          <dl className={`mt-8 grid grid-cols-2 gap-x-6 gap-y-4 rounded-2xl border p-5 ${box}`}>
            {facts.map(([name, value]) => <div key={name}><dt className={`text-xs ${muted}`}>{name}</dt><dd className="font-bold">{value}</dd></div>)}
          </dl>
        </div>
      </div>
      <section className={`mt-12 max-w-3xl space-y-6 text-base leading-relaxed ${muted}`}>
        <div>
          <h2 className={`text-xl font-display font-extrabold ${darkMode ? "text-white" : "text-slate-900"}`}>Will {tyre.size} fit my car?</h2>
          <p className="mt-2">Check the size printed on the side of your current tyre, or the sticker inside the driver's door. If it says {tyre.size}, this size fits. Not sure? <PageLink page="sizes" onNavigate={onNavigate} className={link}>Use our tyre size guide</PageLink> or send us your car model.{size?.commercial ? " The C at the end means a commercial tyre for vans and pickups." : ""}</p>
        </div>
        <div>
          <h2 className={`text-xl font-display font-extrabold ${darkMode ? "text-white" : "text-slate-900"}`}>What is the {full} price today?</h2>
          <p className="mt-2">Tyre rates change often, so we give you the current price on WhatsApp or by phone. Tell us if you need one tyre or a set of four, and ask us to show you the manufacturing date.</p>
        </div>
        <p>
          {brandPage && <><PageLink page={`brand:${brandPage.slug}`} onNavigate={onNavigate} className={link}>All {tyre.brand} tyres</PageLink> &nbsp;</>}
          {sizePage && <><PageLink page={`size:${sizePage.slug}`} onNavigate={onNavigate} className={link}>All {tyre.size} tyres</PageLink> &nbsp;</>}
          <PageLink page="catalogue" onNavigate={onNavigate} className={link}>Full catalogue</PageLink>
        </p>
      </section>
      {sameModel.length > 0 && <section className="mt-12"><h2 className="text-2xl font-display font-extrabold">{tyre.name} in other sizes</h2><Grid tyres={sameModel.slice(0, 8)} /></section>}
      <section className="mt-12"><h2 className="text-2xl font-display font-extrabold">{sameSize.length ? `Other ${tyre.size} tyres` : "Similar tyres"}</h2><Grid tyres={(sameSize.length ? sameSize : sameType).slice(0, 8)} /></section>
    </article>
  );
}
