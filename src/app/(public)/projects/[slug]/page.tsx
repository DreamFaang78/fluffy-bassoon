"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useParams, useRouter, usePathname } from "next/navigation";
import { 
  ArrowLeft, 
  MapPin, 
  Calendar, 
  CheckCircle2, 
  ShieldCheck, 
  Sparkles,
  MessageCircle
} from "lucide-react";
import { logEvent } from "@/lib/analytics";

// Static database representation for project cases
const PROJECTS_DATA: Record<string, {
  title: string;
  image: string;
  city: string;
  region: string;
  clientType: string;
  product: string;
  year: number;
  date: string;
  brief: string;
  challenge: string;
  solution: string;
  result: string;
  quote?: string;
  quoteAuthor?: string;
}> = {
  "sharan-premium-villa": {
    title: "Sharan Premium Villa",
    image: "/window3.png",
    city: "Deoghar",
    region: "Jharkhand",
    clientType: "Residential Private Villa",
    product: "Golden Oak Casement Windows",
    year: 2025,
    date: "December 2025",
    brief: "The client was constructing a modern 3-story private villa in Deoghar and required aesthetic window fittings that matched the extensive teak-wood interior panelling, while offering absolute weather sealing from severe local monsoon storms.",
    challenge: "Traditional wooden window frames warp during wet seasons and are prone to termite attacks in Eastern India. The client wanted a rich wood appearance but refused the high-maintenance upkeep of natural timber, while demanding double-glazing soundproofing.",
    solution: "We fabricated NicWin casement windows laminated in premium Golden Oak wood-grain foil. EPDM double-compression sealing gaskets were co-extruded onto the profiles, and we installed 12mm double glazed units (6mm clear + 6mm air space) to reduce heat and noise.",
    result: "Complete elimination of water seepage and drafts. The double glazing reduced street sound levels from 75dB down to 40dB inside the villa, and the laminated texture perfectly matches the natural timber decor with zero maintenance required.",
    quote: "NicWin solved our wooden-window dilemma. The Golden Oak finish looks exactly like real teak, and there has been zero water leakage even during heavy rains. The sound insulation is incredible.",
    quoteAuthor: "Mr. Ramesh Sharan, Villa Owner"
  },
  "apex-business-center": {
    title: "Apex Business Center",
    image: "/window4.png",
    city: "Dhanbad",
    region: "Jharkhand",
    clientType: "Commercial Multi-tenant Offices",
    product: "Slimline Aluminium Sliders",
    year: 2025,
    date: "October 2025",
    brief: "Apex Business Center in Dhanbad required sleek, modern, large-span balcony sliding panels for offices, maximizing exterior views and natural light while maintaining high structural stiffness against high-altitude winds.",
    challenge: "The commercial building has wide balcony openings (up to 3.6 meters width). Traditional frames looked bulky and blocked daylight, whereas cheap thin aluminium frames would flex under high wind loads.",
    solution: "NicWin fabricated and installed slimline heavy-gauge aluminium sliding systems (6063 T5 alloy) with a 20mm narrow interlock profile. We integrated tandem adjustable copper rollers and anti-lift security lock blocks.",
    result: "Maximised daylight inlet by 88%. The slim interlocks provide minimalist aesthetics while the structural alloy profiles passed Dhanbad's high wind load checks with zero deflection.",
    quote: "NicWin's slim aluminium systems gave our commercial center a premium high-end look. The glass spans are massive and slide with one finger. Great engineering.",
    quoteAuthor: "Sanjay Singh, Developer"
  }
};

export default function ProjectDetailPage() {
  const params = useParams();
  const router = useRouter();
  const pathname = usePathname();
  
  const slug = params.slug as string;
  const project = PROJECTS_DATA[slug] || PROJECTS_DATA["sharan-premium-villa"]; // fallback

  useEffect(() => {
    logEvent("cta_click", pathname, { action: "view_project_case", slug });
  }, [slug, pathname]);

  const handleCtaClick = (label: string) => {
    logEvent("cta_click", pathname, { label, position: "project_detail" });
  };

  return (
    <div className="w-full bg-slate-50 py-16 px-4 sm:px-6 lg:px-8 font-inter">
      <div className="max-w-4xl mx-auto">
        
        {/* Back and Breadcrumb */}
        <div className="flex justify-between items-center mb-8">
          <div className="flex items-center gap-2 text-xs text-slate-500 font-semibold">
            <Link href="/" className="hover:text-slate-800 transition-colors">Home</Link>
            <span>/</span>
            <Link href="/projects" className="hover:text-slate-800 transition-colors">Projects</Link>
            <span>/</span>
            <span className="text-slate-900 font-bold">{project.title}</span>
          </div>

          <button
            onClick={() => router.back()}
            className="flex items-center gap-1 text-xs text-slate-600 hover:text-slate-950 font-bold transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>
        </div>

        {/* Project Header */}
        <div className="bg-white rounded-3xl border border-slate-200/60 p-6 md:p-10 shadow-premium flex flex-col gap-6 text-left mb-10">
          
          <div className="flex flex-col gap-3">
            <div className="inline-flex items-center gap-1.5 bg-blue-50 text-blue-800 text-[10.5px] font-bold px-3 py-1 rounded-full w-fit tracking-wide font-poppins">
              <Sparkles className="w-3.5 h-3.5 text-blue-600" />
              <span>VERIFIED NICWIN CASE STUDY</span>
            </div>
            
            <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 font-poppins tracking-tight mt-1">
              {project.title}
            </h1>
          </div>

          {/* Metadata Badges */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-100 text-xs">
            <div className="flex flex-col gap-0.5">
              <span className="text-slate-400 font-semibold uppercase tracking-wider text-[9px]">Location</span>
              <span className="font-bold text-slate-800 flex items-center gap-1 mt-0.5">
                <MapPin className="w-3.5 h-3.5 text-blue-500" />
                <span>{project.city}, {project.region}</span>
              </span>
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="text-slate-400 font-semibold uppercase tracking-wider text-[9px]">Project Type</span>
              <span className="font-bold text-slate-800 mt-0.5 block">{project.clientType}</span>
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="text-slate-400 font-semibold uppercase tracking-wider text-[9px]">Product Used</span>
              <span className="font-bold text-slate-800 mt-0.5 block">{project.product}</span>
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="text-slate-400 font-semibold uppercase tracking-wider text-[9px]">Date Completed</span>
              <span className="font-bold text-slate-800 flex items-center gap-1 mt-0.5">
                <Calendar className="w-3.5 h-3.5 text-blue-600" />
                <span>{project.date}</span>
              </span>
            </div>
          </div>

          {/* Media Container */}
          <div className="w-full aspect-video rounded-2xl overflow-hidden relative shadow border border-slate-200 flex items-center justify-center">
            <Image 
              src={project.image} 
              alt={project.title}
              fill
              loading="lazy"
              sizes="(max-w-768px) 100vw, 80vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent z-10 pointer-events-none"></div>
            <div className="absolute inset-0 flex items-end justify-between p-6 z-20 pointer-events-none">
              <div className="flex flex-col">
                <span className="text-xs text-slate-250 font-bold uppercase drop-shadow-sm font-poppins">Installation Gallery</span>
                <span className="text-white font-bold text-base mt-0.5 font-poppins drop-shadow-md">{project.title} — {project.city}</span>
              </div>
            </div>
          </div>

        </div>

        {/* Narrative Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start mb-10">
          
          {/* Main Case details */}
          <div className="md:col-span-8 flex flex-col gap-6 bg-white rounded-3xl border border-slate-200/60 p-6 md:p-8 shadow-premium text-left">
            
            <div className="flex flex-col gap-2">
              <h3 className="font-bold text-slate-900 text-lg font-poppins">Project Overview</h3>
              <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">{project.brief}</p>
            </div>

            <div className="flex flex-col gap-2">
              <h3 className="font-bold text-slate-900 text-lg font-poppins">The Challenge</h3>
              <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">{project.challenge}</p>
            </div>

            <div className="flex flex-col gap-2">
              <h3 className="font-bold text-slate-900 text-lg font-poppins">Our Engineering Solution</h3>
              <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">{project.solution}</p>
            </div>

            <div className="flex flex-col gap-2">
              <h3 className="font-bold text-slate-900 text-lg font-poppins">Results & Impact</h3>
              <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">{project.result}</p>
            </div>

          </div>

          {/* Right sidebar quotes and CTAs */}
          <div className="md:col-span-4 flex flex-col gap-6">
            
            {/* Quote testimonial */}
            {project.quote && (
              <div className="bg-blue-50/60 rounded-2xl border border-blue-100/50 p-5 shadow-sm text-left flex flex-col gap-3">
                <span className="text-amber-500 font-bold text-lg">★★★★★</span>
                <p className="text-slate-600 text-xs leading-relaxed italic">
                  “{project.quote}”
                </p>
                <div className="flex flex-col mt-2 border-t border-slate-200/50 pt-3">
                  <span className="font-bold text-slate-900 text-xs font-poppins">{project.quoteAuthor}</span>
                  <span className="text-[10px] text-slate-500">Verified Client Review</span>
                </div>
              </div>
            )}

            {/* Quote CTA panel */}
            <div className="bg-slate-900 text-white rounded-2xl border border-slate-800 p-5 shadow-premium flex flex-col gap-4 text-center">
              <ShieldCheck className="w-8 h-8 text-blue-400 mx-auto" />
              <h4 className="font-bold font-poppins text-sm leading-snug">
                Apne Project Ke Liye Aisa Hi Windows/Doors Chahiye?
              </h4>
              <p className="text-slate-400 text-[11px] leading-relaxed">
                Get custom factory-direct quotations matching your dimensions.
              </p>
              <Link
                href="/get-quote"
                onClick={() => handleCtaClick("project_detail_quote")}
                className="bg-orange-600 hover:bg-orange-700 text-white font-bold py-2.5 rounded-lg text-xs font-poppins transition-colors block shadow"
              >
                Free Quote Lein!
              </Link>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
}
