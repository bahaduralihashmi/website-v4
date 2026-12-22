import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent, type ReactNode } from "react";
import { Camera, Eye, EyeOff, Pencil, Plus, RotateCcw, Search, Trash2, X } from "lucide-react";
import type { TireProduct } from "../data";
import { LIST, cleanSize, mergeCatalogue, ownId, type TyreType } from "../catalogue";
import { deleteProduct, onProductsSnapshot, saveProduct, uploadProductImage } from "../lib/firebaseService";
import { onTyreImageError, tyreImage } from "../lib/tyreImage";

const TYPES: TyreType[] = ["Car", "SUV & 4x4", "Performance", "Van & pickup"];
const EMPTY = { brand: "", model: "", size: "", type: "Car", price: "", stock: "", show: "famous", description: "", image: "" };
type Form = typeof EMPTY;
type Notice = { text: string; bad?: boolean };

const modelOf = (tyre: TireProduct) =>
  tyre.brand && tyre.name.toLowerCase().startsWith(tyre.brand.toLowerCase()) ? tyre.name.slice(tyre.brand.length).trim() : tyre.name;

/** Phone photos are often 5 MB or more; the shop needs about 1200 px. */
async function shrink(file: File): Promise<File> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const scale = Math.min(1, 1200 / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(img.naturalWidth * scale);
    canvas.height = Math.round(img.naturalHeight * scale);
    const pen = canvas.getContext("2d")!;
    pen.fillStyle = "#fff";
    pen.fillRect(0, 0, canvas.width, canvas.height);
    pen.drawImage(img, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/jpeg", 0.85));
    if (!blob) throw new Error();
    return new File([blob], "tyre.jpg", { type: "image/jpeg" });
  } catch {
    throw new Error("This photo could not be opened. Choose a JPG or PNG photo.");
  } finally {
    URL.revokeObjectURL(url);
  }
}

function explain(error: any): string {
  const text = `${error?.code || ""} ${error?.message || ""}`;
  if (/permission|unauthorized/i.test(text)) return "Firebase refused this change. Log out, log in again, and check that your database rules are published.";
  if (/offline|network|unavailable/i.test(text)) return "No connection. Check your internet and try again.";
  return error?.message || "Something went wrong. Please try again.";
}

export default function TyreManager({ darkMode }: { darkMode: boolean }) {
  const [records, setRecords] = useState<any[] | null>(null);
  const [form, setForm] = useState<Form | null>(null);
  const [editing, setEditing] = useState<TireProduct | null>(null);
  const [photo, setPhoto] = useState<{ file: File; preview: string } | null>(null);
  const [allSizes, setAllSizes] = useState(true);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => onProductsSnapshot(setRecords), []);
  useEffect(() => () => { if (photo) URL.revokeObjectURL(photo.preview); }, [photo]);
  useEffect(() => {
    if (!notice || notice.bad) return;
    const timer = setTimeout(() => setNotice(null), 6000);
    return () => clearTimeout(timer);
  }, [notice]);

  const tyres = useMemo(() => mergeCatalogue(records || [], true), [records]);
  const unfinished = (tyre: TireProduct) => !tyre.brand || /\/\/example\.com\//.test(tyre.image);
  const tests: Record<string, [string, (tyre: TireProduct) => boolean]> = {
    all: ["All", () => true],
    own: ["Added by you", (t) => t.source === "own"],
    photo: ["Needs real photo", (t) => tyreImage(t.image).startsWith("/images/")],
    price: ["With price", (t) => t.price > 0],
    low: ["Low stock", (t) => t.stock !== undefined && t.stock < 5],
    hidden: ["Hidden", (t) => Boolean(t.hidden) || unfinished(t)],
  };
  const formName = form ? (form.model.trim().toLowerCase().startsWith(form.brand.trim().toLowerCase()) ? form.model.trim() : `${form.brand.trim()} ${form.model.trim()}`) : "";
  // Other sizes of the same model, which can share one photo.
  const siblings = form ? tyres.filter((t) => t.id !== editing?.id && t.name.toLowerCase() === formName.toLowerCase()) : [];
  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  const shown = tyres.filter((t) => tests[filter][1](t) && words.every((w) => `${t.brand} ${t.name} ${t.size}`.toLowerCase().includes(w)));

  const input = `w-full rounded-xl border px-3 py-3 text-base focus:outline-none focus:ring-2 focus:ring-brand-orange ${darkMode ? "bg-black/30 border-white/15 text-white" : "bg-white border-slate-300 text-slate-900"}`;
  const card = darkMode ? "bg-[#2b2b2e] border-white/10" : "bg-white border-slate-200";
  const muted = darkMode ? "text-slate-300" : "text-slate-600";
  const small = `inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border px-3 text-sm font-semibold ${darkMode ? "border-white/15 hover:bg-white/10" : "border-slate-300 hover:bg-slate-100"} disabled:opacity-50`;

  const set = (field: keyof Form) => (event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm((old) => old && { ...old, [field]: event.target.value });

  const open = (tyre: TireProduct | null) => {
    setEditing(tyre);
    setPhoto(null);
    setNotice(null);
    setForm(tyre ? {
      brand: tyre.brand, model: modelOf(tyre), size: tyre.size,
      type: TYPES.includes(tyre.badge as TyreType) ? tyre.badge : "Car",
      price: tyre.price > 0 ? String(tyre.price) : "", stock: tyre.stock === undefined ? "" : String(tyre.stock),
      show: tyre.segment, description: tyre.description, image: /\/\/example\.com\/|photo-1542282088-fe8426682b8f/.test(tyre.image) ? "" : tyre.image,
    } : EMPTY);
    setTimeout(() => formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
  };
  const close = () => { setForm(null); setEditing(null); setPhoto(null); };

  const pickPhoto = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
      const ready = await shrink(file);
      setPhoto({ file: ready, preview: URL.createObjectURL(ready) });
      setNotice(null);
    } catch (error) {
      setNotice({ text: explain(error), bad: true });
    }
  };

  const record = (tyre: TireProduct, hidden: boolean) => ({
    id: tyre.id, name: tyre.name.slice(0, 128), brand: tyre.brand.slice(0, 128), size: tyre.size.slice(0, 64),
    feature: `Size ${tyre.size}`.slice(0, 256), price: tyre.price, badge: tyre.badge, segment: tyre.segment,
    category: (tyre.segment === "hot" ? "hot-selling" : tyre.segment === "new" ? "new-brands" : "famous") as "hot-selling" | "new-brands" | "famous",
    image: tyre.image, imageUrl: tyre.image, description: tyre.description,
    stock: tyre.stock ?? 0, trackStock: tyre.stock !== undefined, hidden,
  });

  const save = async (event: FormEvent, another = false) => {
    event.preventDefault();
    if (!form || busy || !formRef.current?.reportValidity()) return;
    const brand = form.brand.trim(), model = form.model.trim(), size = cleanSize(form.size);
    const id = editing?.id || ownId(brand, model, size);
    const name = model.toLowerCase().startsWith(brand.toLowerCase()) ? model : `${brand} ${model}`;
    const same = tyres.find((t) => t.id !== id && `${t.name}${t.size}`.toLowerCase() === `${name}${size}`.toLowerCase());
    const exists = same || (!editing && tyres.find((t) => t.id === id));
    if (exists) {
      setNotice({ text: `${name} ${size} is already in your list. Find it below and press Edit.`, bad: true });
      setSearch(`${name} ${size}`);
      setFilter("all");
      return;
    }
    setBusy(true);
    setNotice(null);
    try {
      const image = photo ? await uploadProductImage(photo.file, `${name} ${size}`) : form.image;
      await saveProduct(record({
        id, name, brand, size, feature: "", image, badge: form.type, segment: form.show as TireProduct["segment"],
        price: Math.round(Number(form.price)) || 0, stock: form.stock === "" ? undefined : Math.round(Number(form.stock)),
        description: form.description.trim(),
      }, Boolean(editing?.hidden)));
      const shared = photo && allSizes ? siblings : [];
      for (const tyre of shared) await saveProduct(record({ ...tyre, image }, Boolean(tyre.hidden)));
      setNotice({ text: `Saved: ${name} ${size}.${shared.length ? ` The photo is also on ${shared.length} other size${shared.length > 1 ? "s" : ""}.` : ""}${editing?.hidden ? " It is still hidden." : " It is on your website now."}` });
      if (another) {
        setPhoto(null);
        setForm({ ...form, size: "", price: "", stock: "", image });
        setTimeout(() => formRef.current?.querySelector<HTMLInputElement>("#tyre-size")?.focus(), 50);
      } else close();
    } catch (error) {
      setNotice({ text: `Not saved. ${photo ? "The photo or tyre could not be sent. " : ""}${explain(error)}`, bad: true });
    } finally {
      setBusy(false);
    }
  };

  const act = async (work: () => Promise<void>, done: string) => {
    setBusy(true);
    try {
      await work();
      setNotice({ text: done });
    } catch (error) {
      setNotice({ text: `Not changed. ${explain(error)}`, bad: true });
    } finally {
      setBusy(false);
    }
  };
  const toggle = (tyre: TireProduct) =>
    act(() => saveProduct(record(tyre, !tyre.hidden)), `${tyre.name} ${tyre.size} is ${tyre.hidden ? "on the website again" : "hidden from customers"}.`);
  const remove = (tyre: TireProduct) => {
    const reset = tyre.source === "changed";
    const question = reset ? `Undo all your changes to ${tyre.name} ${tyre.size}?` : `Delete ${tyre.name} ${tyre.size} for good? This cannot be undone.`;
    if (window.confirm(question)) act(() => deleteProduct(tyre.id), reset ? "Back to the original details." : `Deleted: ${tyre.name} ${tyre.size}.`);
  };

  const Field = (label: string, control: ReactNode, hint?: string, wide = false) => (
    <label className={`block ${wide ? "sm:col-span-2" : ""}`}>
      <span className="mb-1 block text-sm font-semibold">{label}</span>
      {control}
      {hint && <span className={`mt-1 block text-xs ${muted}`}>{hint}</span>}
    </label>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-2xl font-display font-extrabold">Tyres</h2>
        <button type="button" onClick={() => (form ? close() : open(null))} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-brand-orange px-5 font-bold text-white" id="admin-new-tyre-btn">
          {form ? <><X className="h-5 w-5" /> Close form</> : <><Plus className="h-5 w-5" /> Add new tyre</>}
        </button>
      </div>

      {notice && (
        <p role={notice.bad ? "alert" : "status"} className={`rounded-xl border p-4 text-sm font-semibold ${notice.bad ? "border-red-300 bg-red-50 text-red-800" : "border-green-300 bg-green-50 text-green-800"}`}>{notice.text}</p>
      )}

      {form && (
        <form ref={formRef} onSubmit={save} className={`scroll-mt-28 rounded-2xl border p-4 sm:p-6 ${card}`} id="tire-product-form">
          <h3 className="mb-4 text-xl font-display font-bold">{editing ? `Edit ${editing.name} ${editing.size}` : "Add a new tyre"}</h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {Field("Brand *", <input required maxLength={40} list="tyre-brands" value={form.brand} onChange={set("brand")} placeholder="GTR" className={input} autoComplete="off" />)}
            {Field("Model *", <input required maxLength={80} value={form.model} onChange={set("model")} placeholder="Euro Star" className={input} autoComplete="off" />)}
            {Field("Size *", <input id="tyre-size" required maxLength={24} pattern=".*\d.*\d.*" title="Write the size as on the tyre, for example 195/65R15" value={form.size} onChange={set("size")} onBlur={() => setForm((old) => old && { ...old, size: cleanSize(old.size) })} placeholder="195/65R15" className={input} autoComplete="off" autoCapitalize="characters" />)}
            {Field("Type", <select value={form.type} onChange={set("type")} className={input}>{TYPES.map((type) => <option key={type}>{type}</option>)}</select>)}
            {Field("Price in PKR", <input type="number" inputMode="numeric" min={0} max={10000000} step={1} value={form.price} onChange={set("price")} placeholder="Leave empty" className={input} />, "Empty = customers see “Get rate on WhatsApp”.")}
            {Field("Stock", <input type="number" inputMode="numeric" min={0} max={100000} step={1} value={form.stock} onChange={set("stock")} placeholder="Leave empty" className={input} />, "Empty = “Ask us for stock”. 0 = cannot be added to cart.")}
            {Field("Show as", <select value={form.show} onChange={set("show")} className={input}><option value="famous">Normal</option><option value="hot">Popular (also on home page)</option><option value="new">New arrival</option></select>)}
            <div>
              <span className="mb-1 block text-sm font-semibold">Photo</span>
              <div className="flex items-center gap-3">
                <img src={photo?.preview || tyreImage(form.image)} onError={onTyreImageError} alt="Tyre photo preview" className="h-20 w-24 shrink-0 rounded-xl border border-slate-300 bg-[#ececee] object-cover" />
                <label className={`${small} cursor-pointer focus-within:ring-2 focus-within:ring-brand-orange`}>
                  <Camera className="h-4 w-4" /> {photo || form.image ? "Change photo" : "Choose photo"}
                  <input type="file" accept="image/*" onChange={pickPhoto} className="sr-only" />
                </label>
              </div>
              {photo && siblings.length > 0 && (
                <label className="mt-3 flex min-h-11 items-center gap-3 text-sm font-semibold">
                  <input type="checkbox" checked={allSizes} onChange={(event) => setAllSizes(event.target.checked)} className="h-5 w-5 shrink-0 accent-brand-orange" />
                  Use this photo for the other {siblings.length} size{siblings.length > 1 ? "s" : ""} of {formName}
                </label>
              )}
            </div>
            {Field("Details", <textarea rows={3} maxLength={1000} value={form.description} onChange={set("description")} placeholder="Anything customers should know" className={input} />, undefined, true)}
          </div>
          <datalist id="tyre-brands">{[...new Set([...LIST.map(([brand]) => brand), ...tyres.map((t) => t.brand)])].filter(Boolean).map((brand) => <option key={brand} value={brand} />)}</datalist>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <button type="submit" disabled={busy} className="min-h-12 rounded-xl bg-brand-orange px-6 font-bold text-white disabled:opacity-60">{busy ? "Saving…" : editing ? "Save changes" : "Save tyre"}</button>
            {!editing && <button type="button" disabled={busy} onClick={(event) => save(event, true)} className={`${small} min-h-12`}>Save and add another size</button>}
            <button type="button" disabled={busy} onClick={close} className={`${small} min-h-12`}>Cancel</button>
          </div>
        </form>
      )}

      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
        <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search brand, model or size" aria-label="Search tyres" className={`${input} pl-11`} />
      </div>
      <div className="flex flex-wrap gap-2">
        {Object.entries(tests).map(([key, [label, test]]) => (
          <button key={key} type="button" aria-pressed={filter === key} onClick={() => setFilter(key)} className={`min-h-11 rounded-xl px-4 text-sm font-semibold ${filter === key ? "bg-brand-orange text-white" : darkMode ? "bg-white/10" : "bg-slate-100"}`}>{label} ({tyres.filter(test).length})</button>
        ))}
      </div>

      {records === null && <p className={`text-sm ${muted}`}>Loading your saved tyres…</p>}
      <ul className="space-y-3">
        {shown.map((tyre) => (
          <li key={`${tyre.source}-${tyre.id}`} className={`flex flex-col gap-3 rounded-2xl border p-3 sm:flex-row sm:items-center ${card}`}>
            <div className={`flex min-w-0 flex-1 items-center gap-3 ${tyre.hidden || unfinished(tyre) ? "opacity-60" : ""}`}>
              <img src={tyreImage(tyre.image)} onError={onTyreImageError} alt="" loading="lazy" className="h-16 w-20 shrink-0 rounded-xl bg-[#ececee] object-cover" />
              <div className="min-w-0">
                <p className="font-bold leading-snug [overflow-wrap:anywhere]">{tyre.name} <span className="text-brand-orange">{tyre.size}</span></p>
                <p className={`mt-0.5 text-sm ${muted}`}>
                  {tyre.price > 0 ? `PKR ${tyre.price.toLocaleString("en-PK")}` : "Rate on WhatsApp"} · {tyre.stock === undefined ? "Stock not set" : `${tyre.stock} in stock`}
                  {unfinished(tyre) ? " · Not shown: needs a brand or photo" : tyre.hidden ? " · Hidden" : ""}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" disabled={busy} onClick={() => open(tyre)} className={small} aria-label={`Edit ${tyre.name} ${tyre.size}`}><Pencil className="h-4 w-4" /> Edit</button>
              {!unfinished(tyre) && <button type="button" disabled={busy} onClick={() => toggle(tyre)} className={small} aria-label={`${tyre.hidden ? "Show" : "Hide"} ${tyre.name} ${tyre.size}`}>{tyre.hidden ? <><Eye className="h-4 w-4" /> Show</> : <><EyeOff className="h-4 w-4" /> Hide</>}</button>}
              {tyre.source !== "list" && <button type="button" disabled={busy} onClick={() => remove(tyre)} className={`${small} text-red-600`} aria-label={`${tyre.source === "changed" ? "Undo changes to" : "Delete"} ${tyre.name} ${tyre.size}`}>{tyre.source === "changed" ? <><RotateCcw className="h-4 w-4" /> Undo changes</> : <><Trash2 className="h-4 w-4" /> Delete</>}</button>}
            </div>
          </li>
        ))}
      </ul>
      {!shown.length && <p className={`rounded-2xl border border-dashed p-8 text-center text-sm ${muted}`}>No tyres here.</p>}
    </div>
  );
}
