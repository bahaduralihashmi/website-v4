import type { ReactNode } from "react";
import { MessageSquare, Phone } from "lucide-react";
import { BUSINESS_INFO } from "../data";
import { PAK_CAR_FITMENTS } from "../lib/tireService";
import PageLink from "./PageLink";

interface ServicePageProps {
  page: string;
  darkMode: boolean;
  onNavigate: (page: string) => void;
  onFilterSize: (size: string) => void;
}

export default function ServicePage({ page, darkMode, onNavigate, onFilterSize }: ServicePageProps) {
  const muted = darkMode ? "text-slate-300" : "text-slate-600";
  const card = darkMode ? "bg-[#2b2b2e] border-white/5" : "bg-white border-slate-200";
  const link = "text-brand-orange font-semibold underline underline-offset-2";

  const Section = ({ title, children }: { title: string; children: ReactNode }) => (
    <section className="mt-10">
      <h2 className="text-2xl font-display font-extrabold tracking-tight">{title}</h2>
      <div className={`mt-3 space-y-3 text-base leading-relaxed ${muted}`}>{children}</div>
    </section>
  );

  const contact = (message: string) => (
    <div className="mt-6 flex flex-col sm:flex-row gap-3">
      <a href={`tel:${BUSINESS_INFO.phoneRaw}`} className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-orange px-6 py-3.5 font-bold text-white">
        <Phone className="w-4 h-4" /> Call {BUSINESS_INFO.phone}
      </a>
      <a href={`${BUSINESS_INFO.whatsappUrl}?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-2 rounded-xl bg-green-700 px-6 py-3.5 font-bold text-white">
        <MessageSquare className="w-4 h-4" /> WhatsApp us
      </a>
    </div>
  );

  const visit = (
    <Section title="Visit us in Faisal Town">
      <p>{BUSINESS_INFO.address}. Open 24 hours. <PageLink page="showroom" onNavigate={onNavigate} className={link}>See the map and directions</PageLink>.</p>
    </Section>
  );

  return (
    <article className="pt-16 pb-20 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
      {page === "sizes" && (
        <>
          <h1 className="text-3xl sm:text-5xl font-display font-black tracking-tight">Tyre size guide for cars in Pakistan</h1>
          <p className={`mt-4 text-lg ${muted}`}>Find your car below, then tap the size to see matching tyres at our Faisal Town, Lahore shop.</p>
          {contact("Hello Haider Brothers, please tell me the right tyre size and price for my car: ")}
          <Section title="Tyre sizes by car model">
            <p>Sizes can differ by model year and rim. Before you buy, match the size printed on your current tyre or on the sticker inside the driver's door.</p>
            <div className={`overflow-x-auto rounded-2xl border ${card}`}>
              <table className="w-full text-left text-sm">
                <thead><tr className="border-b border-slate-500/20"><th className="p-3">Car</th><th className="p-3">Variant</th><th className="p-3">Tyre size</th></tr></thead>
                <tbody>
                  {PAK_CAR_FITMENTS.flatMap((car) => car.variants.map((variant) => (
                    <tr key={`${car.make}-${car.model}-${variant.name}`} className="border-b border-slate-500/10">
                      <td className="p-3 font-semibold">{car.make} {car.model}</td>
                      <td className="p-3">{variant.name}</td>
                      <td className="p-3"><button type="button" onClick={() => onFilterSize(variant.recommendedSize)} className={link}>{variant.recommendedSize}</button></td>
                    </tr>
                  )))}
                </tbody>
              </table>
            </div>
          </Section>
          <Section title="How to read a tyre size">
            <p>Take 195/65R15. The tyre is 195 mm wide, its sidewall height is 65% of that width, R means radial, and it fits a 15-inch rim.</p>
          </Section>
          <Section title="How to check a tyre's age">
            <p>Look for the DOT code on the sidewall. The last four digits are the week and year it was made, so 1226 means week 12 of 2026.</p>
          </Section>
        </>
      )}

      {page === "alignment" && (
        <>
          <h1 className="text-3xl sm:text-5xl font-display font-black tracking-tight">Wheel alignment and balancing in Faisal Town, Lahore</h1>
          <p className={`mt-4 text-lg ${muted}`}>Haider Brothers Traders offers computerised 3D wheel alignment and wheel balancing for passenger cars.</p>
          {contact("Hello Haider Brothers, I want wheel alignment / balancing for my car. Please share the price and timing.")}
          <Section title="Signs your car needs wheel alignment">
            <ul className="list-disc pl-5 space-y-1">
              <li>The car pulls to the left or right on a straight road.</li>
              <li>The steering wheel is off-centre when you drive straight.</li>
              <li>Tyres are wearing faster on the inner or outer edge.</li>
              <li>You recently hit a deep pothole or a kerb.</li>
            </ul>
          </Section>
          <Section title="Alignment or balancing: which one do you need?">
            <p>Alignment sets the angle of the wheels, so the car drives straight and tyres wear evenly. Balancing evens out the weight around each wheel, which stops steering vibration at higher speeds.</p>
          </Section>
          <Section title="How often should you check it?">
            <p>We recommend a check every 8,000 to 10,000 km, after fitting new tyres, or whenever the car starts pulling to one side.</p>
            <p>Need tyres as well? <PageLink page="catalogue" onNavigate={onNavigate} className={link}>See the tyre catalogue</PageLink> or <PageLink page="sizes" onNavigate={onNavigate} className={link}>find your tyre size</PageLink>.</p>
          </Section>
        </>
      )}

      {page === "emergency" && (
        <>
          <h1 className="text-3xl sm:text-5xl font-display font-black tracking-tight">24/7 tyre puncture repair in Lahore</h1>
          <p className={`mt-4 text-lg ${muted}`}>Flat tyre, puncture or burst tyre? Call us at any hour, or drive to our Faisal Town shop.</p>
          {contact("Hello Haider Brothers, I need puncture / roadside tyre help. My location is: ")}
          <Section title="Areas we cover">
            <p>Our roadside tyre help covers Faisal Town, Model Town, Gulberg, Johar Town and Garden Town. Somewhere else in Lahore? Call and ask.</p>
          </Section>
          <Section title="What to do when a tyre goes flat">
            <ol className="list-decimal pl-5 space-y-1">
              <li>Slow down gently. Do not brake hard.</li>
              <li>Stop on level ground, well away from traffic.</li>
              <li>Switch on the hazard lights and pull the handbrake.</li>
              <li>Keep everyone away from moving traffic.</li>
              <li>Call us with your location, car model and tyre size.</li>
            </ol>
          </Section>
          <Section title="Can the tyre be repaired?">
            <p>A small puncture in the tread can often be repaired. A cut or bulge in the sidewall usually means the tyre must be replaced. <PageLink page="catalogue" onNavigate={onNavigate} className={link}>See tyres and prices</PageLink>.</p>
          </Section>
        </>
      )}
      {visit}
    </article>
  );
}
