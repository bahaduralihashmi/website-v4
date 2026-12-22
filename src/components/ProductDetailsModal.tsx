import { onTyreImageError, tyreImage } from "../lib/tyreImage";
import { X, MessageSquare, ShieldCheck, CheckCircle2, Phone } from "lucide-react";
import { TireProduct, BUSINESS_INFO } from "../data";
import { rateLink } from "../catalogue";

interface ProductDetailsModalProps {
  tire: TireProduct | null;
  onClose: () => void;
  darkMode: boolean;
}

export default function ProductDetailsModal({ tire, onClose, darkMode }: ProductDetailsModalProps) {
  if (!tire) return null;

  const waLink = rateLink(BUSINESS_INFO.whatsappUrl, tire);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto bg-black/80 backdrop-blur-sm animate-fadeIn">
      {/* Container Card */}
      <div
        className={`relative w-full max-w-3xl rounded-3xl overflow-hidden shadow-2xl transition-all border duration-300 ${
          darkMode ? "bg-[#2b2b2e] border-white/10 text-white" : "bg-white border-slate-200 text-slate-900"
        }`}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className={`absolute top-4 right-4 z-10 p-2 rounded-xl transition-all ${
            darkMode ? "bg-black/40 hover:bg-black/60 text-white" : "bg-slate-100 hover:bg-slate-200 text-slate-800"
          }`}
          aria-label="Close specifications modal"
          id="close-modal-btn"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2">
          {/* Card Media Section */}
          <div className="relative aspect-video md:aspect-auto md:h-full overflow-hidden bg-[#ececee]">
            <img
              src={tyreImage(tire.image)} onError={onTyreImageError}
              alt={`${tire.name} ${tire.size} tyre`}
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent pointer-events-none"></div>
            
            {/* Image caption absolute */}
            <div className="absolute bottom-6 left-6 right-6">
              <span className="bg-brand-orange text-white text-[10px] font-mono font-bold px-2.5 py-1 rounded-full uppercase tracking-wider block w-fit mb-2">
                {tire.badge}
              </span>
              <h3 className="font-display text-2xl font-extrabold text-white leading-tight">
                {tire.name}
              </h3>
              {tyreImage(tire.image).startsWith("/images/") && <p className="text-xs text-slate-300 mt-1">Picture for guidance. Tread design can differ.</p>}
            </div>
          </div>

          {/* Details / Spec column */}
          <div className="p-6 sm:p-8 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="flex items-center space-x-2">
                <span className="text-brand-orange font-bold text-xs uppercase tracking-widest font-mono">
                  {tire.brand} Tyre Details
                </span>
                <span className="w-1 h-1 rounded-full bg-slate-500"></span>
                <span className={`text-xs font-semibold ${
                  tire.stock !== undefined && tire.stock < 5 
                    ? "text-rose-500 animate-pulse" 
                    : "text-emerald-500"
                }`}>
                  {tire.stock ? `${tire.stock} in stock` : "Ask us for stock"}
                </span>
              </div>

              <div className="border-b pb-4 border-black/5 dark:border-white/5">
                <p className={`text-xs leading-relaxed ${darkMode ? "text-slate-300" : "text-slate-600"}`}>
                  {tire.description}
                </p>
              </div>

              {/* Specs Bento Grid Table */}
              <div className="grid grid-cols-2 gap-3 pt-2">
                <div className={`p-3 rounded-xl border ${darkMode ? "bg-white/5 border-white/5" : "bg-slate-50 border-slate-100"}`}>
                  <span className={`text-[10px] uppercase font-mono tracking-wider block ${darkMode ? "text-slate-400" : "text-slate-500"}`}>
                    Tyre Size
                  </span>
                  <span className="font-mono text-sm font-bold text-brand-orange">{tire.size}</span>
                </div>

                <div className={`p-3 rounded-xl border ${darkMode ? "bg-white/5 border-white/5" : "bg-slate-50 border-slate-100"}`}>
                  <span className={`text-[10px] uppercase font-mono tracking-wider block ${darkMode ? "text-slate-400" : "text-slate-500"}`}>
                    Installation
                  </span>
                  <span className="text-sm font-bold">At our shop</span>
                </div>
              </div>

              {/* Warranties flags */}
              <div className="space-y-2 pt-1 font-mono text-[11px]">
                <div className="flex items-center space-x-1.5 text-emerald-500">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Ask us to show the DOT manufacturing date</span>
                </div>
              </div>
            </div>

            {/* Price & Primary Call-to-actions */}
            <div className="pt-4 border-t border-black/5 dark:border-white/5 space-y-4">
              <div className="flex items-baseline justify-between">
                <span className={`text-xs font-mono tracking-wider ${darkMode ? "text-slate-400" : "text-slate-500"}`}>
                  {tire.price > 0 ? "Price" : "Rate"}
                </span>
                <span className="text-brand-orange font-display text-xl font-black">
                  {tire.price > 0 ? `PKR ${tire.price.toLocaleString()}` : "Ask on WhatsApp"}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3">
                {/* Dial Store hotline */}
                <a
                  href={`tel:${BUSINESS_INFO.phoneRaw}`}
                  className={`flex items-center justify-center space-x-2 py-3.5 rounded-xl text-xs font-bold transition-all border ${
                    darkMode
                      ? "border-white/10 bg-white/5 hover:bg-white/10 text-white"
                      : "border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800"
                  }`}
                  id="modal-phone-btn"
                >
                  <Phone className="w-4 h-4 text-brand-orange" />
                  <span>Call us</span>
                </a>

                {/* WhatsApp Chat prefilled */}
                <a
                  href={waLink}
                  target="_blank"
                  rel="noreferrer referrer"
                  className="flex items-center justify-center space-x-2 bg-gradient-to-r from-green-700 to-green-700 hover:from-green-600 hover:to-green-600 text-white py-3.5 rounded-xl text-xs font-bold shadow-md shadow-green-600/10 transition-all"
                  id="modal-wa-btn"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>{tire.price > 0 ? "WhatsApp us" : "Get rate on WhatsApp"}</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
