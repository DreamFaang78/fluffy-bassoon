import React from "react";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Check, Phone, ArrowRight, Grid, HelpCircle } from "lucide-react";
import { createClient } from "@/lib/supabase/server";

// Static data fallback representing category configurations
const CATEGORIES_DATA: Record<string, {
  name: string;
  tagline: string;
  intro: string;
  benefits: string[];
  specs: Record<string, string>;
  variants: { name: string; slug: string; desc: string; image: string; features: string[] }[];
  faqs: { q: string; a: string }[];
}> = {
  "upvc-windows": {
    name: "uPVC Windows",
    tagline: "High Insulation Weather-proof Profiles",
    intro: "NicWin uPVC windows are engineered using multi-chamber vinyl profiles with heavy steel reinforcements to withstand high wind pressure and severe monsoon rains in the Bihar-Jharkhand region.",
    benefits: [
      "Excellent Thermal Insulation (reduces AC costs)",
      "High Acoustic Soundproofing (up to 35dB noise cut)",
      "Zero corrosion, warping, or fading (UV-stable formulation)",
      "Multi-point locks for high burglar security"
    ],
    specs: {
      "Frame Profile Depth": "60mm to 88mm sliding/casement series",
      "Steel Reinforcement": "1.2mm to 2.0mm thick galvanized steel",
      "Glass Compatibility": "5mm single glass to 24mm double glazing",
      "Weather Strips": "EPDM double weather sealing gaskets",
      "Color Options": "40+ colors including Golden Oak, Walnut, Slate Grey"
    },
    variants: [
      {
        name: "Casement Windows",
        slug: "casement-windows",
        desc: "Traditional openable windows with hinges, offering maximum airflow and tight compression sealing.",
        image: "/upvc-casement-window.jpg",
        features: ["100% airtight compression", "Outward/Inward opening", "Friction hinges support"]
      },
      {
        name: "Sliding Windows",
        slug: "sliding-windows",
        desc: "Space-saving horizontal sliding panels with heavy-duty track rollers for smooth gliding.",
        image: "/nicwin-sliding-doorr.png",
        features: ["2-track and 3-track systems", "Built-in fly mesh track", "Drainage holes for monsoons"]
      },
      {
        name: "Tilt & Turn Windows",
        slug: "tilt-turn-windows",
        desc: "Dual action windows. Tilt inward from top for safe ventilation, or swing open like a casement door.",
        image: "/tilt-and-turn-009.png",
        features: ["European hardware integration", "Child safety locking", "Superior draft proofing"]
      },
      {
        name: "Fixed Windows",
        slug: "fixed-windows",
        desc: "Non-opening windows designed for maximum light inlet, commercial facades, and structural view screens.",
        image: "/fix-window345.jpg",
        features: ["Maximum glass area", "Lowest price variant", "Can link with sliding/casement"]
      }
    ],
    faqs: [
      { q: "Do uPVC windows turn yellow in Jharkhand summers?", a: "No. Our uPVC profiles are specially compounded with titanium dioxide UV-stabilizers to ensure they never fade or discolor." },
      { q: "Is glass included in the windows?", a: "Yes, we customize the window package with glass options ranging from clear, frosted, tinted, to laminated double glaze." }
    ]
  },
  "upvc-doors": {
    name: "uPVC Doors",
    tagline: "Aesthetic Weather-Proof Entrances",
    intro: "Engineered to fit high-traffic balconies, patios, and terrace entries. Completely waterproof, dust-tight, and reinforced for burglar resistance.",
    benefits: [
      "Waterproof and weather resistant (does not swell like wood)",
      "Heavy load bearing rollers for smooth slide",
      "Acoustic insulation for quiet bedrooms",
      "Low maintenance, no painting required"
    ],
    specs: {
      "Profile Depth": "60mm to 112mm sliding/casement door frames",
      "Steel Gauge": "1.5mm to 2.5mm galvanized steel inserts",
      "Glazing Range": "6mm to 24mm safety toughened glass",
      "Locking Systems": "3-point or 5-point claw lock security hardware"
    },
    variants: [
      {
        name: "French Balcony Doors",
        slug: "french-doors",
        desc: "Double-hinged openable doors that swing outwards, providing unobstructed wide views of your garden or balcony.",
        image: "/french_door.jpg",
        features: ["Full length glass profiles", "High compression seal", "Traditional visual elegance"]
      },
      {
        name: "Slide & Fold Doors",
        slug: "slide-fold-doors",
        desc: "Bi-folding sliding doors that fold flat against the side, allowing you to open up entire wall partitions.",
        image: "/nicwin-sliding-doorr.png",
        features: ["Premium room partitions", "Smooth track bearings", "Up to 6 folding panels"]
      },
      {
        name: "Casement Balcony Doors",
        slug: "casement-doors",
        desc: "Single panel openable doors, perfect for kitchen exits, balconies, or washrooms where space allows swing.",
        image: "/casement-doors234.jpg",
        features: ["Waterproof vinyl frame", "Low threshold available", "Left/Right opening config"]
      }
    ],
    faqs: [
      { q: "Are uPVC doors safe for main entrances?", a: "Yes. They are fitted with multi-point key-locking locks and thick internal steel frames, making them highly secure." }
    ]
  },
  "aluminium-windows-doors": {
    name: "Aluminium Windows & Doors",
    tagline: "Slimline Architectural Systems",
    intro: "Modern slim-profile aluminium windows and partition doors designed for sleek high-end villas, showrooms, and institutional projects.",
    benefits: [
      "Ultra-thin profile frames for max glass view",
      "Extreme structural strength for high-rise buildings",
      "Long-lasting powder coated colors (RAL palette)",
      "Thermal break technology available for heat cut"
    ],
    specs: {
      "Aluminium Grade": "6063 T5 / T6 structural alloy",
      "Profile Type": "Non-thermal break or Thermal Break profiles",
      "Finish Type": "Interpon powder coating or anodized finishes",
      "Glass Range": "6mm to 32mm DGU glass"
    },
    variants: [
      {
        name: "Slim System Windows",
        slug: "aluminium-system-windows",
        desc: "Premium sliding systems with narrow interlocks, providing minimalist modern aesthetics.",
        image: "/alumini-windo.png",
        features: ["20mm narrow interlock profile", "Smooth silent rollers", "Concealed drain lines"]
      },
      {
        name: "Aluminium Casement Doors",
        slug: "aluminium-casement-doors",
        desc: "High strength profile doors for office partitions, main gates, and luxury villa passages.",
        image: "/door-2-02.png",
        features: ["Commercial grade hinges", "Heavy locksets", "Double glass sound proofing"]
      }
    ],
    faqs: [
      { q: "Is powder coating durable?", a: "Yes, our powder coating uses architectural polyester paints which carry up to 10 years weathering warranty." }
    ]
  },
  "steel-doors": {
    name: "Exterior Steel Doors",
    tagline: "Vandal-proof Fire-compliant Guards",
    intro: "Heavy duty security doors fabricated from hot-dip galvanized steel sheets. Fitted with high-grade multi-point locks and insulation cores.",
    benefits: [
      "Impact resistant and secure (anti-crowbar frames)",
      "Fire-resistant cores for safety compliance",
      "Weatherproof exterior coatings that do not peel",
      "Comes pre-hung with frame and hardware complete"
    ],
    specs: {
      "Sheet Thickness": "0.8mm leaf, 1.5mm steel frame",
      "Core Insulation": "Honeycomb structure or rockwool fill",
      "Locking Points": "9-point to 15-point vault locking system",
      "Fire Rating": "Up to 120 minutes fire integrity"
    },
    variants: [
      {
        name: "Exterior Security Doors",
        slug: "security-steel-doors",
        desc: "Main entrance secure doors with premium wooden finish prints, fire insulation, and drill-resistant lock plates.",
        image: "/door-3-03.png",
        features: ["Multi-vault locks", "Pre-hung easy install", "Peephole and doorbell ready"]
      },
      {
        name: "Heavy-duty Fire Doors",
        slug: "fire-doors",
        desc: "Certified emergency exit fire doors with panic bars, self-closing hinges, and smoke gaskets.",
        image: "/door-001.png",
        features: ["Panic push bar", "Intumescent fire seals", "120 min certified protection"]
      }
    ],
    faqs: [
      { q: "Do these steel doors rust?", a: "No, they are built using zinc-plated galvanized sheets and finished with polyurethane paints to prevent any corrosion." }
    ]
  }
};

interface PageProps {
  params: Promise<{
    category: string;
  }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { category } = await params;
  const data = CATEGORIES_DATA[category];
  
  if (!data) return {};
  
  return {
    title: `${data.name} Manufacturer Bihar-Jharkhand | NicWin`,
    description: data.intro.substring(0, 155),
  };
}

export default async function CategoryPage({ params }: PageProps) {
  const { category } = await params;
  const data = CATEGORIES_DATA[category];

  if (!data) {
    notFound();
  }

  return (
    <div className="w-full bg-slate-50 py-16 px-4 sm:px-6 lg:px-8 font-inter">
      <div className="max-w-7xl mx-auto">
        
        {/* Breadcrumbs */}
        <div className="flex items-center gap-2 text-xs text-slate-500 mb-6 font-semibold">
          <Link href="/" className="hover:text-slate-800 transition-colors">Home</Link>
          <span>/</span>
          <Link href="/products" className="hover:text-slate-800 transition-colors">Products</Link>
          <span>/</span>
          <span className="text-slate-900 font-bold">{data.name}</span>
        </div>

        {/* Hero Section */}
        <div className="bg-white rounded-3xl border border-slate-200/60 p-8 md:p-12 shadow-premium grid grid-cols-1 lg:grid-cols-12 gap-8 items-center mb-12">
          <div className="lg:col-span-8 flex flex-col gap-4 text-left">
            <span className="text-xs uppercase tracking-widest text-blue-600 font-bold font-poppins">
              {data.tagline}
            </span>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 font-poppins tracking-tight">
              {data.name} Systems
            </h1>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              {data.intro}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
              {data.benefits.map((benefit, bIdx) => (
                <div key={bIdx} className="flex items-start gap-2.5 text-xs text-slate-700 font-semibold">
                  <Check className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                  <span>{benefit}</span>
                </div>
              ))}
            </div>

            <div className="flex gap-4 mt-6">
              <Link
                href="/get-quote"
                className="bg-orange-600 hover:bg-orange-700 text-white font-bold px-6 py-3 rounded-lg text-xs font-poppins shadow-md transition-colors"
              >
                Free Quote Lein
              </Link>
              <a
                href="tel:+919234233892"
                className="border border-slate-350 hover:bg-slate-50 text-slate-800 font-bold px-5 py-3 rounded-lg text-xs font-poppins transition-colors flex items-center gap-1.5"
              >
                <Phone className="w-4 h-4 text-blue-600" />
                <span>Discuss Requirements</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-4 bg-slate-50 border border-slate-100 rounded-2xl p-6">
            <h3 className="text-sm font-bold text-slate-950 font-poppins uppercase tracking-wider mb-4 border-b border-slate-200/50 pb-2">
              Technical Specifications
            </h3>
            <div className="flex flex-col gap-3 text-xs">
              {Object.entries(data.specs).map(([key, val]) => (
                <div key={key} className="flex flex-col gap-0.5">
                  <span className="text-slate-400 font-semibold uppercase tracking-wider text-[10px]">{key}</span>
                  <span className="font-bold text-slate-800">{val}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Variants Listing */}
        <h2 className="text-2xl font-bold text-slate-900 font-poppins mb-8 border-b border-slate-100 pb-3 flex items-center gap-2">
          <Grid className="w-5 h-5 text-blue-600" />
          <span>Available {data.name} Variants</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
          {data.variants.map((v) => (
            <div 
              key={v.slug}
              className="bg-white rounded-2xl border border-slate-200/60 overflow-hidden flex flex-col justify-between hover:shadow-premium-lg transition-all duration-300 shadow-premium group"
            >
              <div className="relative w-full h-48 bg-slate-100 overflow-hidden">
                <Image 
                  src={v.image}
                  alt={v.name}
                  fill
                  loading="lazy"
                  sizes="(max-w-768px) 100vw, 35vw"
                  className="object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <div className="p-6 flex flex-col flex-1">
                <div>
                  <h3 className="text-xl font-bold text-slate-950 font-poppins mb-2">{v.name}</h3>
                  <p className="text-slate-500 text-xs sm:text-sm leading-relaxed mb-6">{v.desc}</p>
                  
                  <div className="flex flex-wrap gap-2 mb-6">
                    {v.features.map((feat) => (
                      <span 
                        key={feat}
                        className="bg-blue-50 border border-blue-100 text-blue-800 text-[10px] font-bold py-1 px-3 rounded-full font-poppins"
                      >
                        {feat}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-slate-100 pt-4 mt-auto">
                  <Link
                    href="/get-quote"
                    className="text-xs text-slate-500 hover:text-slate-800 font-bold transition-colors font-poppins"
                  >
                    Configure Sizing
                  </Link>
                  
                  <Link
                    href={`/products/${category}/${v.slug}`}
                    className="text-xs text-blue-600 hover:text-blue-700 font-bold flex items-center gap-1 font-poppins"
                  >
                    <span>View Details & Specs</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Category FAQs */}
        <div className="bg-slate-100/40 rounded-2xl border border-slate-200/50 p-6 md:p-8 max-w-4xl mx-auto">
          <h3 className="text-lg font-bold text-slate-900 font-poppins mb-6 flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-blue-600" />
            <span>Category Frequently Asked Questions</span>
          </h3>
          <div className="flex flex-col gap-6 text-sm">
            {data.faqs.map((faq, idx) => (
              <div key={idx} className="flex flex-col gap-1.5 pb-5 border-b border-slate-200/50 last:border-0 last:pb-0">
                <span className="font-bold text-slate-900 font-poppins">Q: {faq.q}</span>
                <p className="text-slate-500 text-xs sm:text-sm leading-relaxed">A: {faq.a}</p>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
