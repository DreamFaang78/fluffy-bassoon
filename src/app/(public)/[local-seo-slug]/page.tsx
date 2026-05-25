import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { 
  CheckCircle2, 
  MapPin, 
  Phone, 
  MessageCircle, 
  FileCheck, 
  Wrench, 
  ShieldCheck 
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";

// Local SEO Configuration data mapping slugs to content & keywords
const LOCAL_SEO_DATA: Record<string, {
  slug: string;
  title: string;
  metaDesc: string;
  h1: string;
  city: string;
  productType: string;
  content: string;
  keywords: string[];
  localAdvantage: string;
  address: string;
  phone: string;
}> = {
  "upvc-windows-deoghar": {
    slug: "upvc-windows-deoghar",
    title: "uPVC Windows Manufacturer in Deoghar Jharkhand | NicWin",
    metaDesc: "Get premium uPVC windows in Deoghar directly from our local manufacturing factory. Best prices, weather-resistant frames, and double glazing soundproof install.",
    h1: "uPVC Windows Manufacturer in Deoghar — Factory Direct Prices",
    city: "Deoghar",
    productType: "uPVC Windows",
    content: "NicWin uPVC Windows are manufactured directly in our state-of-the-art Deoghar factory. We fabricate high-quality weather-resistant casement, sliding, and tilt-turn profiles designed to withstand severe heat waves and monsoons in Jharkhand.",
    keywords: ["uPVC windows Deoghar", "uPVC windows Jharkhand", "uPVC window manufacturer Jharkhand", "uPVC windows price list"],
    localAdvantage: "Since our factory is located right here in Deoghar, you pay zero transportation or dealer margin costs. We provide instant measurements and dispatch installation teams within 48 hours.",
    address: "NicWin Factory, Industrial Area, Deoghar, Jharkhand - 814112",
    phone: "+91-9234233892"
  },
  "upvc-doors-jamui": {
    slug: "upvc-doors-jamui",
    title: "Premium uPVC Doors in Jamui Bihar | NicWin Windows & Doors",
    metaDesc: "Upgrade to premium uPVC balcony doors, French doors, and slide & fold systems in Jamui, Bihar. Direct manufacturer support and multi-lock security doors.",
    h1: "Premium uPVC Doors in Jamui Bihar — Aesthetic & Secure",
    city: "Jamui",
    productType: "uPVC Doors",
    content: "Enhance your villa or commercial property in Jamui with NicWin uPVC Doors. We manufacture multi-point locking French balcony doors, slide & fold systems, and washroom casements laminated in woodgrain finishes.",
    keywords: ["uPVC doors Jamui", "steel doors Jamui Bihar", "uPVC khidki ke fayde", "uPVC windows price list"],
    localAdvantage: "Our dedicated sales and installation office is based in Jamui town, providing immediate site support, measurements, and post-installation service under warranty.",
    address: "NicWin Branch Office, Jamui Town, Bihar - 811307",
    phone: "+91-9234233892"
  },
  "aluminium-windows-dhanbad": {
    slug: "aluminium-windows-dhanbad",
    title: "Aluminium Windows Manufacturer Dhanbad | NicWin Systems",
    metaDesc: "Modern slimline aluminium system windows and partition doors in Dhanbad. Get structural wind-rated glazing direct from the manufacturer.",
    h1: "Sleek Aluminium Windows & Doors in Dhanbad",
    city: "Dhanbad",
    productType: "Aluminium Windows & Doors",
    content: "NicWin offers high-end architectural aluminium system windows and commercial glazed partitions in Dhanbad. Featuring thermal-break structures and minimalist narrow frames for maximum light inlet.",
    keywords: ["aluminium windows Dhanbad", "uPVC windows Deoghar", "aluminium vs uPVC windows"],
    localAdvantage: "Dhanbad is within our direct factory service belt. Our project estimators regularly visit Dhanbad sites for B2B developer contracts and custom residential measures.",
    address: "Serving Dhanbad Area (Factory Dispatch, Deoghar)",
    phone: "+91-9234233892"
  }
};

interface PageProps {
  params: Promise<{
    "local-seo-slug": string;
  }>;
}

export async function generateMetadata({ params }: PageProps) {
  const resolvedParams = await params;
  const slug = resolvedParams["local-seo-slug"];
  const seo = LOCAL_SEO_DATA[slug];

  if (!seo) return {};

  return {
    title: seo.title,
    description: seo.metaDesc,
    keywords: seo.keywords.join(", "),
  };
}

export default async function LocalSeoPage({ params }: PageProps) {
  const resolvedParams = await params;
  const slug = resolvedParams["local-seo-slug"];
  const seo = LOCAL_SEO_DATA[slug];

  if (!seo) {
    notFound();
  }

  // Schema.org JSON-LD Local Business data
  const jsonLdSchema = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "name": "NicWin Windows & Door Systems",
    "image": "https://www.nicwinsystems.com/logo.png",
    "telephone": seo.phone,
    "email": "info@nicwinsystems.com",
    "address": {
      "@type": "PostalAddress",
      "streetAddress": seo.address,
      "addressLocality": seo.city,
      "addressRegion": seo.city === "Dhanbad" || seo.city === "Deoghar" ? "Jharkhand" : "Bihar",
      "addressCountry": "IN"
    },
    "url": `https://www.nicwinsystems.com/${seo.slug}`,
    "priceRange": "$$",
    "areaServed": [seo.city, "Deoghar", "Jamui", "Dhanbad", "Bihar-Jharkhand belt"]
  };

  return (
    <>
      {/* Inject JSON-LD Schema */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdSchema) }}
      />

      <div className="w-full bg-slate-50 py-16 px-4 sm:px-6 lg:px-8 font-inter text-left">
        <div className="max-w-4xl mx-auto">
          
          {/* Main Hero Card */}
          <div className="bg-white rounded-3xl border border-slate-200/60 p-8 md:p-12 shadow-premium flex flex-col gap-6 mb-10">
            <div className="flex items-center gap-2 text-xs text-slate-500 font-semibold">
              <Link href="/" className="hover:text-slate-800 transition-colors">Home</Link>
              <span>/</span>
              <span className="text-slate-900 font-bold">{seo.city} Service</span>
            </div>

            <div className="flex flex-col gap-2">
              <div className="inline-flex items-center gap-1 bg-blue-50 text-blue-800 text-[10.5px] font-bold px-3 py-1 rounded-full w-fit tracking-wide font-poppins">
                <MapPin className="w-3.5 h-3.5 text-blue-600" />
                <span>LOCAL OFFICE & SERVICE DESK</span>
              </div>
              
              <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 font-poppins tracking-tight mt-1 leading-tight">
                {seo.h1}
              </h1>
            </div>

            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              {seo.content}
            </p>

            <div className="bg-slate-50 rounded-2xl border border-slate-100 p-5 mt-4">
              <span className="text-xs font-bold text-slate-950 font-poppins uppercase tracking-wider block mb-2">
                Local Advantage in {seo.city}:
              </span>
              <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
                {seo.localAdvantage}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 mt-6">
              <Link
                href="/get-quote"
                className="bg-orange-600 hover:bg-orange-700 text-white font-bold px-6 py-3 rounded-lg text-xs font-poppins shadow shadow-orange-100 transition-colors"
              >
                Free Quote Lein
              </Link>
              <a
                href={`https://wa.me/919234233892?text=Hi%20NicWin%2C%20I%2527m%20in%20${seo.city}%20and%20need%20a%20quote%20for%20${seo.productType}.`}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-5 py-3 rounded-lg text-xs font-poppins flex items-center gap-1.5 shadow transition-colors"
              >
                <MessageCircle className="w-4 h-4 fill-white" />
                <span>Abhi WhatsApp Karein</span>
              </a>
            </div>
          </div>

          {/* Technical USP grid */}
          <h2 className="text-xl font-bold text-slate-900 font-poppins mb-6 border-b border-slate-100 pb-2">
            Why NicWin is Jharkhand-Bihar''s Preferred Choice
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-12">
            <div className="bg-white rounded-xl border border-slate-200/60 p-5 shadow-premium">
              <Wrench className="w-6 h-6 text-blue-600 mb-3" />
              <h4 className="font-bold text-slate-900 text-sm font-poppins mb-1">Direct Manufacturer</h4>
              <p className="text-slate-500 text-xs leading-relaxed">No middleman fees. Custom profiles fabricated in our local factory and shipped directly.</p>
            </div>
            <div className="bg-white rounded-xl border border-slate-200/60 p-5 shadow-premium">
              <ShieldCheck className="w-6 h-6 text-blue-600 mb-3" />
              <h4 className="font-bold text-slate-900 text-sm font-poppins mb-1">UV-Stable vinyl</h4>
              <p className="text-slate-500 text-xs leading-relaxed">Specially formulated frames designed to withstand severe heat without warping or discoloring.</p>
            </div>
            <div className="bg-white rounded-xl border border-slate-200/60 p-5 shadow-premium">
              <FileCheck className="w-6 h-6 text-blue-600 mb-3" />
              <h4 className="font-bold text-slate-900 text-sm font-poppins mb-1">100% Leak Proof</h4>
              <p className="text-slate-500 text-xs leading-relaxed">Co-extruded EPDM seals and double compression locks eliminate drafts and rainwater seepage.</p>
            </div>
          </div>

          {/* Local Contact details */}
          <div className="bg-slate-900 text-white rounded-2xl border border-slate-800 p-6 md:p-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
            <div className="flex flex-col gap-2">
              <span className="text-[10px] text-blue-400 font-bold uppercase tracking-widest font-poppins">Get Local Support</span>
              <h3 className="text-xl font-bold font-poppins">{seo.city} Operations Coordinate</h3>
              <p className="text-slate-400 text-xs max-w-md leading-relaxed mt-1">
                {seo.address}
              </p>
            </div>
            <a
              href={`tel:${seo.phone}`}
              className="bg-white hover:bg-slate-50 text-slate-900 font-bold px-5 py-3 rounded-lg text-xs font-poppins transition-colors flex items-center gap-1.5 shrink-0"
            >
              <Phone className="w-4 h-4 text-blue-600" />
              <span>Call now: {seo.phone}</span>
            </a>
          </div>

        </div>
      </div>
    </>
  );
}
