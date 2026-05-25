"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useParams, useRouter, usePathname } from "next/navigation";
import { 
  ArrowLeft, 
  Check, 
  Phone, 
  MessageCircle, 
  Download, 
  ShieldAlert, 
  Layers, 
  Grid, 
  CheckCircle2, 
  Sparkles 
} from "lucide-react";
import { logEvent } from "@/lib/analytics";
import { createClient } from "@/lib/supabase/client";

// Static details dictionary mapping slugs to detailed product content
const PRODUCT_DETAILS: Record<string, {
  name: string;
  image: string;
  shortDesc: string;
  desc: string;
  specs: Record<string, string>;
  features: string[];
  benefits: string[];
  glass: string[];
  hardware: string[];
  colours: string[];
  dimensions: string;
  faqs: { q: string; a: string }[];
}> = {
  "casement-windows": {
    name: "Casement Windows",
    image: "/upvc-casement-window.jpg",
    shortDesc: "Outward/Inward openable hinged sash frames with premium weather tight compression.",
    desc: "NicWin casement windows offer traditional styling combined with modern multi-chamber energy efficiency. The sash swings open up to 90 degrees on heavy-duty friction hinges, allowing maximum ventilation. A continuous compression gasket around the frame provides the highest wind load and sound insulation rating of any window style.",
    specs: {
      "Profile Brand": "NicWin Premium Series",
      "Reinforcement": "1.5mm galvanized steel insert",
      "Profile Chambers": "3 to 5 chamber structural profile",
      "Sash Opening": "Up to 90 degrees outward/inward",
      "Seal Gaskets": "Dual EPDM black/grey co-extruded seals"
    },
    features: [
      "Airtight double compression locking",
      "Supports sash weights up to 45kg",
      "Can include single key sash locks",
      "Hinge restrictors for child safety"
    ],
    benefits: [
      "Zero wind whistling even on high-rise top floors",
      "Reduces dust intake by up to 95%",
      "Saves up to 30% on summer air conditioning bills",
      "Blocks highway/street noise effectively"
    ],
    glass: [
      "5mm / 6mm Clear Touhened Glass",
      "12mm (6mm + 6mm air space) Double Glazed Unit",
      "Frosted / Tinted security glass",
      "Laminated acoustic sound-absorbing glass"
    ],
    hardware: [
      "Espagnolette multi-point lock bar",
      "Friction hinges in SS 304 grade",
      "Heavy zinc-alloy lock handle",
      "Optional bug mesh screens"
    ],
    colours: ["Classic White", "Golden Oak Lamination", "Walnut Lamination", "Anthracite Grey Lamination"],
    dimensions: "Standard: W 600mm x H 1200mm | Custom sizes fabricated up to W 1800mm x H 2400mm",
    faqs: [
      { q: "Is the window mesh insect proof?", a: "Yes, we can fabricate a matching screen sash (mesh) in SS 304 mesh that fits flush inside the frame." },
      { q: "What is the warranty on lamination colours?", a: "Our premium lamination foils carry a 7-year warranty against peeling, bubbling, and UV discoloration." }
    ]
  },
  "sliding-windows": {
    name: "Sliding Windows",
    image: "/nicwin-sliding-doorr.png",
    shortDesc: "Space-saving horizontal gliding sash panels with drainage guides.",
    desc: "Perfect for balconies, kitchen countertops, and passages where swing space is limited. NicWin sliding windows glide silently on height-adjustable heavy-duty nylon rollers. The frames feature deep track grooves with co-extruded EPDM brush seals to block rainwater and drafts.",
    specs: {
      "Tracks Option": "2-Track, 2.5-Track (with mesh), 3-Track options",
      "Roller System": "Self-lubricating double nylon rollers",
      "Profile Gauge": "2.2mm wall thickness vinyl",
      "Drainage": "Staggered pressure-equalized weep holes"
    },
    features: [
      "Interlock profiles with wool-pile dust seals",
      "Cylinder key lock or touch locks",
      "Sash anti-lift blocks for anti-theft security",
      "Stainless steel sliding track rails"
    ],
    benefits: [
      "Zero space encroachment inside rooms",
      "Drainage chambers ensure no rainwater backup",
      "Very smooth operation, even children can slide",
      "Wide opening spans for unobstructed light"
    ],
    glass: [
      "5mm / 6mm single toughened glass",
      "6mm tinted / reflective glass",
      "20mm DGU thermal insulation glass"
    ],
    hardware: [
      "Touch latches or pop-up handle locks",
      "Adjustable copper/nylon tandem rollers",
      "Woolpile interlock brush seals"
    ],
    colours: ["Classic White", "Walnut woodgrain", "Golden Oak", "Ash Black"],
    dimensions: "Available up to W 3600mm x H 1800mm in 3-track layout",
    faqs: [
      { q: "Does rainwater enter during heavy monsoons?", a: "No. Staggered weep holes and raised track sills guide rainwater outwards, keeping tracks clean and dry." }
    ]
  },
  "french-doors": {
    name: "French Balcony Doors",
    image: "/french_door.jpg",
    shortDesc: "Double hinged sash swing doors offering elegant full length views.",
    desc: "NicWin French doors represent luxury and space. They feature double sashes that swing outward completely, leaving no central mullion divider. Designed for master bedrooms, luxury villas, and garden passages, they are fitted with robust multipoint shoot-bolt locks for absolute safety.",
    specs: {
      "Profile Depth": "68mm heavy-duty casement frame",
      "Door Hinges": "3D adjustable heavy duty door hinges",
      "Locking": "Shoot-bolt multi-locking gear set",
      "Threshold": "Aluminium low threshold or standard rebate"
    },
    features: [
      "Double door opening with no central post",
      "Key cylinders on both inside & outside",
      "Thick steel reinforcements prevent sash sagging",
      "Continuous double compression gaskets"
    ],
    benefits: [
      "Stunning premium look adding high property value",
      "Allows shifting large furniture easily when fully open",
      "Zero drafts, dust, or insect leaks when closed",
      "Extremely robust and burglar-resistant"
    ],
    glass: [
      "6mm / 8mm single safety toughened glass",
      "24mm DGU (double glaze) safety glass",
      "Laminated safety glass"
    ],
    hardware: [
      "3D heavy-duty hinges (up to 120kg load)",
      "Multi-point lock with cylinder and key",
      "Premium handle levers"
    ],
    colours: ["Golden Oak Woodgrain", "Dark Anthracite", "Walnut Woodgrain", "White"],
    dimensions: "Maximum size up to W 2000mm x H 2400mm",
    faqs: [
      { q: "Do the doors sag over time?", a: "No. We insert thick 2.5mm galvanized steel reinforcement tubes inside the vinyl chambers to maintain structural stiffness." }
    ]
  }
};

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const pathname = usePathname();
  
  const category = params.category as string;
  const slug = params.slug as string;
  
  const product = PRODUCT_DETAILS[slug] || PRODUCT_DETAILS["casement-windows"]; // fallback

  // Form state
  const [form, setForm] = useState({
    name: "",
    phone: "",
    city: "",
    quantity: 5,
    projectType: "residential",
    message: "",
  });
  
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    logEvent("product_view", pathname, { product_name: product.name, category: category });
  }, [product, category, pathname]);

  const handlePhoneClick = () => {
    logEvent("call_click", pathname, { number: "+919234233892", source: "product_detail" });
  };

  const handleWhatsAppClick = () => {
    logEvent("whatsapp_click", pathname, { number: "+919234233892", source: "product_detail" });
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.phone || !form.city) {
      alert("Name, Phone and City are required");
      return;
    }

    setLoading(true);
    logEvent("enquiry_start", pathname, { form_type: "product_inline_enquiry" });

    // Calculate score
    let score = 15; // basic inline enquire score
    if (form.quantity >= 50) score += 20;
    if (["builder", "contractor"].includes(form.projectType)) score += 15;
    const isTarget = ["deoghar", "jamui", "dhanbad"].includes(form.city.toLowerCase().trim());
    if (isTarget) score += 10;

    const priority = score >= 45 ? "high" : score >= 25 ? "medium" : "low";

    try {
      const supabase = createClient();
      
      const { data: lead, error } = await supabase.from("leads").insert({
        name: form.name,
        phone: form.phone,
        city: form.city,
        quantity: form.quantity,
        project_type: form.projectType,
        message: form.message ? `[Product: ${product.name}] ${form.message}` : `Interested in ${product.name}.`,
        product_category: category,
        product_type: product.name,
        stage: "new",
        score: score,
        priority: priority,
        source: "product_page_inline",
        page_url: pathname,
      }).select().single();

      if (error) throw error;

      logEvent("enquiry_submit", pathname, { form_type: "product_inline_enquiry", lead_id: lead.id });
      setFormSubmitted(true);
    } catch (err) {
      console.error("Inline lead submission failed:", err);
      alert("Something went wrong. Please call us directly.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full bg-slate-50 py-16 px-4 sm:px-6 lg:px-8 font-inter">
      <div className="max-w-7xl mx-auto">
        
        {/* Breadcrumb & Back */}
        <div className="flex justify-between items-center mb-8">
          <div className="flex items-center gap-2 text-xs text-slate-500 font-semibold">
            <Link href="/" className="hover:text-slate-800 transition-colors">Home</Link>
            <span>/</span>
            <Link href="/products" className="hover:text-slate-800 transition-colors">Products</Link>
            <span>/</span>
            <Link href={`/products/${category}`} className="hover:text-slate-800 transition-colors capitalize">{category.replace("-", " ")}</Link>
            <span>/</span>
            <span className="text-slate-900 font-bold">{product.name}</span>
          </div>

          <button
            onClick={() => router.back()}
            className="flex items-center gap-1 text-xs text-slate-600 hover:text-slate-950 font-bold transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>
        </div>

        {/* Product Hero */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-12">
          
          {/* Gallery / Visual Product Banner */}
          <div className="lg:col-span-6 flex flex-col gap-4">
            <div className="w-full aspect-video rounded-3xl overflow-hidden relative shadow-premium-lg border border-slate-200">
              <Image 
                src={product.image || "/upvc-casement-window.jpg"}
                alt={product.name}
                fill
                loading="lazy"
                sizes="(max-w-768px) 100vw, 50vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-slate-950/10 to-transparent z-10 pointer-events-none"></div>
              
              {/* Media layout */}
              <div className="absolute inset-0 flex flex-col justify-end p-6 z-20 pointer-events-none">
                <span className="text-white font-bold text-lg font-poppins drop-shadow-md">{product.name} Profile</span>
                <span className="text-slate-200 text-xs font-medium drop-shadow-sm font-poppins">NicWin Premium Fenestration Systems</span>
              </div>
            </div>
            
            {/* Color Swatches Grid */}
            <div className="bg-white rounded-2xl border border-slate-200/60 p-5 shadow-premium">
              <span className="text-[10px] uppercase tracking-wider text-slate-500 font-bold font-poppins block mb-3">
                Colour & Finish Options (40+ swatches available)
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                {product.colours.map((col, cIdx) => (
                  <div key={cIdx} className="flex items-center gap-2 border border-slate-100 p-2 rounded-lg bg-slate-50">
                    <span className={`w-3.5 h-3.5 rounded-full shrink-0 border border-slate-300 ${
                      col.includes("White") ? "bg-white" : col.includes("Grey") ? "bg-slate-500" : col.includes("Black") ? "bg-black" : "bg-amber-850"
                    }`}></span>
                    <span className="font-semibold text-slate-800 truncate">{col}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Details Overview Panel */}
          <div className="lg:col-span-6 flex flex-col gap-6 text-left">
            <div className="flex flex-col gap-2">
              <div className="inline-flex items-center gap-1 bg-blue-50 text-blue-800 text-[10.5px] font-bold px-2.5 py-1 rounded-full w-fit tracking-wide font-poppins">
                <Sparkles className="w-3.5 h-3.5 text-blue-600 animate-pulse" />
                <span>FACTORY WARRANTY CERTIFIED</span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 font-poppins tracking-tight mt-1">
                {product.name}
              </h1>
              <p className="text-slate-600 text-sm leading-relaxed mt-1">
                {product.shortDesc}
              </p>
            </div>

            <p className="text-slate-500 text-xs sm:text-sm leading-relaxed">
              {product.desc}
            </p>

            <div className="flex flex-col gap-2.5">
              <span className="text-xs font-bold text-slate-900 uppercase tracking-wider font-poppins">Features & Benefits:</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                {product.benefits.map((benefit, idx) => (
                  <div key={idx} className="flex items-start gap-2 text-slate-600 font-semibold">
                    <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                    <span>{benefit}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t border-slate-100 pt-5 flex flex-col gap-3">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400 font-semibold uppercase tracking-wider text-[10px]">Standard Sizing Range</span>
                <span className="font-bold text-slate-800">{product.dimensions}</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400 font-semibold uppercase tracking-wider text-[10px]">Frame Material</span>
                <span className="font-bold text-slate-800 capitalize">{category.replace("-", " ")}</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 mt-2">
              <a
                href="tel:+919234233892"
                onClick={handlePhoneClick}
                className="bg-slate-900 hover:bg-slate-800 text-white font-bold px-6 py-3 rounded-lg text-xs font-poppins flex items-center gap-1.5 shadow"
              >
                <Phone className="w-4 h-4" />
                <span>Call sales: +91 9234233892</span>
              </a>
              <a
                href={`https://wa.me/919234233892?text=Hi%20NicWin%2C%20I%20am%20interested%20in%20buying%20your%20${product.name}.`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleWhatsAppClick}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-5 py-3 rounded-lg text-xs font-poppins flex items-center gap-1.5 shadow"
              >
                <MessageCircle className="w-4 h-4 fill-white" />
                <span>Ask on WhatsApp</span>
              </a>
            </div>

          </div>
        </div>

        {/* Detailed Tabs: Specs, Glass, Hardware & Form */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-16">
          
          {/* Specs & Hardware lists */}
          <div className="lg:col-span-7 flex flex-col gap-8">
            
            {/* Tech Specs */}
            <div className="bg-white rounded-2xl border border-slate-200/60 p-6 shadow-premium">
              <h3 className="text-base font-bold text-slate-900 font-poppins mb-4 border-b border-slate-50 pb-2">
                Technical Specifications
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4 text-xs">
                {Object.entries(product.specs).map(([key, val]) => (
                  <div key={key} className="flex justify-between items-center py-1.5 border-b border-slate-50">
                    <span className="text-slate-500 font-medium">{key}</span>
                    <span className="font-bold text-slate-900 text-right">{val}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Glass & Hardware combinations */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              
              <div className="bg-white rounded-2xl border border-slate-200/60 p-5 shadow-premium flex flex-col">
                <span className="text-xs font-bold text-slate-950 font-poppins uppercase tracking-wider mb-3 block border-b border-slate-100 pb-2">
                  Glass Options
                </span>
                <ul className="flex flex-col gap-2.5 text-xs text-slate-600 font-semibold mt-1">
                  {product.glass.map((gl) => (
                    <li key={gl} className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                      <span>{gl}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200/60 p-5 shadow-premium flex flex-col">
                <span className="text-xs font-bold text-slate-950 font-poppins uppercase tracking-wider mb-3 block border-b border-slate-100 pb-2">
                  Hardware Accessories
                </span>
                <ul className="flex flex-col gap-2.5 text-xs text-slate-600 font-semibold mt-1">
                  {product.hardware.map((hw) => (
                    <li key={hw} className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                      <span>{hw}</span>
                    </li>
                  ))}
                </ul>
              </div>

            </div>

          </div>

          {/* Inline Quick Enquiry Form */}
          <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-200/60 p-6 md:p-8 shadow-premium sticky top-[80px]">
            
            {formSubmitted ? (
              <div className="text-center py-8 flex flex-col items-center gap-4">
                <div className="w-12 h-12 bg-emerald-50 border border-emerald-100 rounded-full flex items-center justify-center text-emerald-600">
                  <Check className="w-6 h-6" />
                </div>
                <h4 className="font-bold text-slate-900 text-base font-poppins">Aapka enquiry mil gaya!</h4>
                <p className="text-slate-500 text-xs leading-normal">
                  Thank you for submitting your enquiry. Our engineers will review your sizing and contact you within 2 hours.
                </p>
                <button
                  onClick={() => setFormSubmitted(false)}
                  className="text-xs text-blue-600 hover:text-blue-700 font-bold transition-all font-poppins"
                >
                  Send another request
                </button>
              </div>
            ) : (
              <form onSubmit={handleFormSubmit} className="flex flex-col gap-4">
                <div className="flex flex-col gap-1 text-left">
                  <span className="text-xs font-bold text-blue-600 uppercase tracking-wider font-poppins">
                    Inquire Product Sizing
                  </span>
                  <h3 className="text-lg font-bold text-slate-900 font-poppins mt-0.5">
                    Quick Enquiry Form
                  </h3>
                </div>

                <div>
                  <label className="text-[10px] uppercase tracking-wider text-slate-500 font-bold block mb-1 font-poppins">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 text-xs text-slate-800 focus:outline-none focus:border-blue-600 focus:bg-white transition-all"
                    placeholder="Enter name"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] uppercase tracking-wider text-slate-500 font-bold block mb-1 font-poppins">
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      required
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 text-xs text-slate-800 focus:outline-none focus:border-blue-600 focus:bg-white transition-all"
                      placeholder="e.g. +91 9988776655"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] uppercase tracking-wider text-slate-500 font-bold block mb-1 font-poppins">
                      City *
                    </label>
                    <input
                      type="text"
                      required
                      value={form.city}
                      onChange={(e) => setForm({ ...form, city: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 text-xs text-slate-800 focus:outline-none focus:border-blue-600 focus:bg-white transition-all"
                      placeholder="e.g. Jamui / Dhanbad"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] uppercase tracking-wider text-slate-500 font-bold block mb-1 font-poppins">
                      Approx Quantity (Units)
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={form.quantity}
                      onChange={(e) => setForm({ ...form, quantity: parseInt(e.target.value) || 1 })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2 text-xs text-slate-800 focus:outline-none focus:border-blue-600 focus:bg-white transition-all"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] uppercase tracking-wider text-slate-500 font-bold block mb-1 font-poppins">
                      Project Type
                    </label>
                    <select
                      value={form.projectType}
                      onChange={(e) => setForm({ ...form, projectType: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-blue-600 focus:bg-white transition-all"
                    >
                      <option value="residential">Residential Villa</option>
                      <option value="commercial">Commercial Space</option>
                      <option value="builder">Builder / Contractor</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-[10px] uppercase tracking-wider text-slate-500 font-bold block mb-1 font-poppins">
                    Message / Custom Dimensions
                  </label>
                  <textarea
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    rows={2}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs text-slate-800 focus:outline-none focus:border-blue-600 focus:bg-white transition-all font-inter"
                    placeholder="Provide height, width or locking preferences..."
                  ></textarea>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs py-2.5 rounded-lg flex items-center justify-center gap-1.5 transition-colors mt-2 cursor-pointer shadow-sm disabled:opacity-50"
                >
                  <ShieldAlert className="w-4 h-4 shrink-0" />
                  <span>{loading ? "Sending..." : "Submit Enquiry"}</span>
                </button>
              </form>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
