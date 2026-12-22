import { onTyreImageError, tyreImage } from "../lib/tyreImage";
import { motion } from "motion/react";
import { MessageSquare, Compass, Eye, ShoppingCart } from "lucide-react";
import { TireProduct, BUSINESS_INFO } from "../data";
import { rateLink, tyrePage } from "../catalogue";
import PageLink from "./PageLink";

interface TireCardProps {
  tire: TireProduct;
  darkMode: boolean;
  onSelect: (tire: TireProduct) => void;
  onNavigate: (page: string) => void;
  key?: string;
}

export default function TireCard({ tire, darkMode, onSelect, onNavigate }: TireCardProps) {
  const waLink = rateLink(BUSINESS_INFO.whatsappUrl, tire);
  const page = tyrePage(tire);
  const hasPrice = tire.price > 0;
  const isAutogrip = String(tire.brand || "").toLowerCase() === "autogrip";

  const addToCart = () => {
    window.dispatchEvent(new CustomEvent("hbt-add-to-cart", { detail: { tire } }));
  };

  return (
    <motion.div layout initial={false} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} whileHover={{ y: -6, transition: { duration: 0.2 } }} transition={{ duration: 0.3 }} className={`relative rounded-3xl overflow-hidden flex flex-col justify-between border transition-all duration-300 group ${darkMode ? "bg-[#2b2b2e] border-white/5 hover:border-brand-orange/40 shadow-xl shadow-black/20" : "bg-white border-slate-100/90 hover:border-brand-orange/40 shadow-md shadow-slate-100"}`}>
      <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-transparent via-brand-orange/0 to-transparent group-hover:via-brand-orange/70 transition-all duration-500" />
      <div className="relative aspect-[4/3] overflow-hidden bg-[#ececee] group">
        <img src={tyreImage(tire.image)} onError={onTyreImageError} alt={`${tire.name} ${tire.size} tyre`} loading="lazy" width={720} height={540} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" referrerPolicy="no-referrer" />
        <div className="absolute top-3 left-3 right-3 flex justify-between items-center gap-2">
          <span className="bg-black/70 text-white border border-white/10 text-[10px] font-mono font-semibold px-2.5 py-1 rounded-full uppercase tracking-wider truncate">{tire.badge}</span>
          <span className="backdrop-blur-md bg-brand-orange/90 text-white text-[10px] font-mono font-bold px-2.5 py-1 rounded-full uppercase tracking-wider shadow-sm shadow-brand-orange/20 shrink-0">{tire.size}</span>
        </div>
        <div className="absolute bottom-3 left-3 flex items-center space-x-1.5 bg-black/75 px-2.5 py-1 rounded-lg border border-white/5 text-white">
          <span className="text-xs">⚙️</span>
          <span className={`text-xs font-display font-extrabold tracking-wider uppercase ${isAutogrip ? "text-brand-orange-light" : "text-white"}`}>{tire.brand}</span>
        </div>
      </div>
      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
        <div>
          <h3 className={`font-display text-lg font-bold tracking-tight leading-snug group-hover:text-brand-orange transition-colors ${darkMode ? "text-white" : "text-slate-900"}`}>{page ? <PageLink page={page} onNavigate={onNavigate} className="after:absolute after:inset-0">{tire.name}<span className="sr-only"> {tire.size}</span></PageLink> : tire.name}</h3>
          <p className={`text-xs mt-1.5 leading-relaxed line-clamp-2 ${darkMode ? "text-slate-400" : "text-slate-500"}`}>{tire.description}</p>
          <div className={`mt-3 flex items-center space-x-1.5 text-xs font-semibold ${darkMode ? "text-slate-300" : "text-slate-700"}`}><Compass className="w-3.5 h-3.5 text-brand-orange shrink-0" /><span className="truncate">{tire.feature}</span></div>
        </div>
        <div className="pt-4 border-t border-black/5 dark:border-white/5">
          <div className="relative z-10">
          {hasPrice ? (<>
          <div className="flex items-baseline justify-between mb-4 gap-3"><span className={`text-[10px] uppercase font-mono tracking-wider ${darkMode ? "text-slate-400" : "text-slate-500"}`}>Listed price</span><span className="text-brand-orange font-display text-xl font-extrabold tracking-tight">PKR {tire.price.toLocaleString()}</span></div>
          <div className="grid grid-cols-5 gap-2">
            <button onClick={() => onSelect(tire)} className={`col-span-1 flex items-center justify-center py-3 rounded-xl transition-all ${darkMode ? "bg-white/5 hover:bg-white/10 border border-white/5 text-slate-300 hover:text-white" : "bg-slate-100 hover:bg-slate-200 border border-slate-200/50 text-slate-700 hover:text-slate-950"}`} title="View tyre specifications" aria-label={`View specifications for ${tire.name}`}><Eye className="w-5 h-5 shrink-0" /></button>
            <button onClick={addToCart} disabled={tire.stock === 0} className="col-span-2 flex items-center justify-center gap-1.5 bg-brand-orange hover:bg-red-500 disabled:opacity-40 disabled:cursor-not-allowed text-white py-3 px-2 rounded-xl text-xs font-bold transition-all" aria-label={`Add ${tire.name} to cart`}><ShoppingCart className="w-4 h-4" /><span>Add to Cart</span></button>
            <a href={waLink} target="_blank" rel="noopener noreferrer" className="col-span-2 flex items-center justify-center space-x-1.5 bg-green-600 hover:bg-green-500 text-white py-3 px-2 rounded-xl text-xs font-bold transition-all hover:shadow-md hover:shadow-green-500/10" aria-label={`Ask HBT about ${tire.name}`}><MessageSquare className="w-4 h-4 shrink-0" /><span>WhatsApp</span></a>
          </div>
          </>) : (
          <div className="grid grid-cols-5 gap-2">
            <button onClick={() => onSelect(tire)} className={`col-span-1 flex items-center justify-center py-3 rounded-xl transition-all ${darkMode ? "bg-white/5 hover:bg-white/10 border border-white/5 text-slate-300 hover:text-white" : "bg-slate-100 hover:bg-slate-200 border border-slate-200/50 text-slate-700 hover:text-slate-950"}`} title="View tyre specifications" aria-label={`View specifications for ${tire.name}`}><Eye className="w-5 h-5 shrink-0" /></button>
            <a href={waLink} target="_blank" rel="noopener noreferrer" className="col-span-4 flex items-center justify-center gap-2 bg-green-700 hover:bg-green-600 text-white py-3 px-2 rounded-xl text-[13px] leading-tight font-bold transition-all" aria-label={`Get rate for ${tire.name} ${tire.size} on WhatsApp`}><MessageSquare className="w-4 h-4 shrink-0" /><span>Get rate on WhatsApp</span></a>
          </div>
          )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
