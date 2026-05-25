"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { 
  ArrowRight, 
  MessageCircle, 
  CheckCircle2, 
  Download, 
  Users, 
  Wrench, 
  ShieldCheck, 
  Layers, 
  FileCheck,
  ChevronDown,
  PhoneCall,
  MapPin,
  Sparkles,
  X,
  Target,
  FileText,
  HelpCircle,
  Map
} from "lucide-react";
import { logEvent } from "@/lib/analytics";
import { createClient } from "@/lib/supabase/client";

export default function Homepage() {
  const [catalogueSubmitted, setCatalogueSubmitted] = useState(false);
  const [catalogueForm, setCatalogueForm] = useState({
    name: "",
    phone: "",
    email: "",
    city: "",
  });
  const [formLoading, setFormLoading] = useState(false);
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  const [showLandingPopup, setShowLandingPopup] = useState(false);
  const [popupForm, setPopupForm] = useState({
    name: "",
    phone: "",
    city: "",
    product: "upvc-windows",
  });
  const [popupSubmitted, setPopupSubmitted] = useState(false);
  const [popupLoading, setPopupLoading] = useState(false);

  const handleCtaClick = (label: string) => {
    logEvent("cta_click", "/", { label, position: "homepage" });
  };

  const handleWhatsAppClick = (source: string) => {
    logEvent("whatsapp_click", "/", { number: "+919234233892", source });
  };

  const handleCatalogueSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catalogueForm.name || !catalogueForm.phone || !catalogueForm.city) return;
    
    setFormLoading(true);
    logEvent("enquiry_start", "/", { form_type: "catalogue_download" });

    try {
      const supabase = createClient();
      
      // 1. Create a lead record
      const { data: lead, error: leadError } = await supabase
        .from("leads")
        .insert({
          name: catalogueForm.name,
          phone: catalogueForm.phone,
          email: catalogueForm.email || null,
          city: catalogueForm.city,
          source: "catalogue_download",
          message: "Request for product catalogue download from Homepage magnet.",
          stage: "new",
          score: 5, // catalogue download score
          priority: "low",
        })
        .select()
        .single();

      if (leadError) throw leadError;

      // 2. Log catalogue download event
      await supabase.from("catalogue_downloads").insert({
        name: catalogueForm.name,
        phone: catalogueForm.phone,
        email: catalogueForm.email || null,
        city: catalogueForm.city,
        catalogue_url: "/docs/nicwin_catalogue_2026.pdf",
        lead_id: lead.id,
        page_url: "/",
      });

      logEvent("enquiry_submit", "/", { form_type: "catalogue_download", lead_id: lead.id });
      setCatalogueSubmitted(true);
    } catch (err) {
      console.error("Catalogue download lead submission failed:", err);
    } finally {
      setFormLoading(false);
    }
  };

  const toggleFaq = (index: number) => {
    setActiveFaq(activeFaq === index ? null : index);
    logEvent("cta_click", "/", { label: `faq_toggle_${index}` });
  };

  useEffect(() => {
    const dismissed = sessionStorage.getItem("nicwin_landing_popup_dismissed");
    if (!dismissed) {
      const timer = setTimeout(() => {
        setShowLandingPopup(true);
      }, 3500);
      return () => clearTimeout(timer);
    }
  }, []);

  const closePopup = () => {
    setShowLandingPopup(false);
    sessionStorage.setItem("nicwin_landing_popup_dismissed", "true");
    logEvent("cta_click", "/", { label: "close_landing_popup" });
  };

  const handlePopupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!popupForm.name || !popupForm.phone || !popupForm.city) return;

    setPopupLoading(true);
    logEvent("enquiry_start", "/", { form_type: "landing_popup" });

    let score = 20;
    const isTarget = ["deoghar", "jamui", "dhanbad"].includes(popupForm.city.toLowerCase().trim());
    if (isTarget) score += 10;
    const priority = score >= 30 ? "medium" : "low";

    try {
      const supabase = createClient();
      const { data: lead, error } = await supabase
        .from("leads")
        .insert({
          name: popupForm.name,
          phone: popupForm.phone,
          city: popupForm.city,
          product_category: popupForm.product,
          source: "landing_popup",
          message: `Lead captured via landing popup. Interested in ${popupForm.product.replace("-", " ")}.`,
          stage: "new",
          score: score,
          priority: priority,
        })
        .select()
        .single();

      if (error) throw error;

      logEvent("enquiry_submit", "/", { form_type: "landing_popup", lead_id: lead.id });
      setPopupSubmitted(true);
      sessionStorage.setItem("nicwin_landing_popup_dismissed", "true");
      setTimeout(() => {
        setShowLandingPopup(false);
      }, 2500);
    } catch (err) {
      console.error("Landing popup lead submission failed:", err);
    } finally {
      setPopupLoading(false);
    }
  };

  const whatsappUrl = "https://wa.me/919234233892?text=Hi%20NicWin%2C%20mujhe%20uPVC%20windows%2Fdoors%20ke%20liye%20factory%20direct%20quote%20chahiye.%20Please%20details%20share%20karein.";

  return (
    <div className="w-full relative overflow-x-hidden font-inter bg-white">
      
      {/* 2. HERO SECTION */}
      <section className="relative min-h-[75vh] md:min-h-[80vh] flex items-center pt-16 pb-12 md:pt-24 md:pb-16 px-4 sm:px-6 lg:px-8 overflow-hidden bg-slate-950 text-white border-b border-slate-900">
        
        {/* Background Video / Image container */}
        <div className="absolute inset-0 z-0">
          <video 
            src="/Hero Website Background Video.mp4" 
            poster="/Hero Section Image.jpeg"
            autoPlay 
            loop 
            muted 
            playsInline 
            className="w-full h-full object-cover"
          />
          {/* Dark gradient overlay for text readability */}
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/85 to-transparent z-10"></div>
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-slate-950/60 z-10"></div>
        </div>

        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center relative z-20 w-full">
          
          {/* Hero Left Content */}
          <div className="lg:col-span-7 flex flex-col gap-6 text-left">
            
            {/* Tagline Badge */}
            <div className="inline-flex items-center gap-1.5 bg-blue-500/10 border border-blue-400/30 text-blue-200 text-[11px] font-extrabold px-3 py-1.5 rounded-full w-fit tracking-wide font-poppins shadow-sm">
              <Sparkles className="w-3.5 h-3.5 text-blue-400 animate-pulse" />
              <span>Factory Direct Rates</span>
            </div>

            {/* Main Headline */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white font-poppins leading-[1.12]">
              Factory se Direct <br />
              <span className="bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent">Windows & Doors</span>
            </h1>

            {/* Subheadline */}
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed font-semibold max-w-xl">
              Builders, architects aur premium homes ke liye high-quality custom uPVC & Aluminium solutions directly factory rates par.
            </p>

            {/* Supporting Trust Line */}
            <div className="flex items-center gap-2 text-xs sm:text-sm text-emerald-300 bg-emerald-950/45 border border-emerald-900/40 rounded-xl py-2.5 px-3.5 w-fit font-bold shadow-xs">
              <CheckCircle2 className="w-4.5 h-4.5 text-emerald-450 shrink-0" />
              <span>Bihar-Jharkhand mein 70+ locations par verified installations</span>
            </div>

            {/* CTAs */}
            <div className="flex flex-wrap items-center gap-3.5 mt-2">
              <Link
                href="/get-quote"
                onClick={() => handleCtaClick("hero_quote")}
                className="bg-orange-655 hover:bg-orange-700 bg-orange-600 text-white font-bold px-7 py-3.5 rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 text-sm sm:text-base font-poppins flex items-center gap-2 group cursor-pointer"
              >
                <span>Free Factory Quote Lein</span>
                <ArrowRight className="w-4.5 h-4.5 group-hover:translate-x-1 transition-transform" />
              </Link>
              
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => handleWhatsAppClick("hero_whatsapp")}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-7 py-3.5 rounded-xl transition-all duration-200 text-sm sm:text-base font-poppins flex items-center gap-2 shadow-md hover:shadow-lg cursor-pointer"
              >
                <MessageCircle className="w-5 h-5 fill-white" />
                <span>WhatsApp Par Estimate Paayein</span>
              </a>
            </div>
          </div>

          {/* Hero Right Media (Video close-up overlay) */}
          <div className="lg:col-span-5 relative hidden lg:flex justify-center items-center">
            <div className="w-full max-w-md aspect-[4/5] rounded-3xl overflow-hidden border border-slate-800 relative group shadow-premium-lg bg-slate-900">
              <video 
                src="/Product Close-Up Video.mp4" 
                autoPlay 
                loop 
                muted 
                playsInline 
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-slate-950/20 to-transparent z-10 pointer-events-none"></div>
              
              {/* Overlay Content */}
              <div className="absolute inset-0 flex flex-col justify-between p-8 z-20 pointer-events-none">
                <div className="bg-slate-950/80 backdrop-blur-sm border border-slate-800 text-slate-200 text-xs font-bold px-3 py-1.5 rounded-lg w-fit">
                  NicWin Deoghar Factory Direct
                </div>
                
                <div className="flex flex-col gap-1.5">
                  <span className="text-white font-extrabold text-xl font-poppins drop-shadow-md">Premium Close-Up Quality</span>
                  <span className="text-slate-300 text-xs font-semibold drop-shadow-sm">Precision engineered profiles & fittings</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. TRUST STRIP SECTION */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-white border-b border-slate-100">
        <div className="max-w-7xl mx-auto text-center flex flex-col gap-3 mb-16">
          <span className="text-xs uppercase tracking-widest text-blue-600 font-bold font-poppins">Strong Reasons</span>
          <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 font-poppins">
            NicWin Ko Choose Karne Ke 4 Strong Reasons
          </h2>
          <p className="text-slate-500 max-w-2xl mx-auto text-sm sm:text-base">
            Deoghar factory se direct supply aur installation support ke saath aapko milti hai behtar durability aur transparent rates.
          </p>
        </div>

        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {[
            {
              icon: <Layers className="w-6 h-6 text-blue-600" />,
              title: "Factory Direct Manufacturing",
              desc: "Apna Deoghar manufacturing setup, jahan quality aur finishing par direct control hota hai."
            },
            {
              icon: <Users className="w-6 h-6 text-blue-600" />,
              title: "Project-Friendly Solutions",
              desc: "Builders, contractors aur architects ke liye customized sizes, bulk orders aur site coordination."
            },
            {
              icon: <ShieldCheck className="w-6 h-6 text-blue-600" />,
              title: "Premium Finish, Strong Performance",
              desc: "Weather-resistant profiles, smooth operation, better insulation aur modern look."
            },
            {
              icon: <Wrench className="w-6 h-6 text-blue-600" />,
              title: "Local Support in Bihar-Jharkhand",
              desc: "Deoghar se direct support, quick communication aur practical on-site assistance."
            }
          ].map((usp, idx) => (
            <div key={idx} className="bg-slate-50 rounded-2xl border border-slate-100 p-6 shadow-sm hover:shadow-premium transition-all duration-300">
              <div className="p-3 bg-blue-50 border border-blue-100 rounded-xl w-fit mb-5">
                {usp.icon}
              </div>
              <h3 className="text-lg font-bold text-slate-900 font-poppins mb-2">{usp.title}</h3>
              <p className="text-slate-600 text-sm leading-relaxed">{usp.desc}</p>
            </div>
          ))}
        </div>

        {/* Dynamic metrics counter line embedded inside the trust section */}
        <div className="max-w-7xl mx-auto mt-16 pt-12 border-t border-slate-100 grid grid-cols-2 md:grid-cols-4 gap-8 text-center bg-slate-900 text-white rounded-3xl p-8">
          {[
            { metric: "35+", label: "Khush Clients", sub: "Builders & Home Owners" },
            { metric: "70+", label: "Projects Completed", sub: "Bihar & Jharkhand Belt" },
            { metric: "5+", label: "Years Experience", sub: "Factory Direct Trust" },
            { metric: "3", label: "Locations Office/Factory", sub: "Deoghar, Jamui & Dhanbad" }
          ].map((stat, idx) => (
            <div key={idx} className="flex flex-col gap-1">
              <span className="text-3xl sm:text-4xl font-extrabold text-blue-400 font-poppins tracking-tight">
                {stat.metric}
              </span>
              <span className="text-sm font-bold tracking-wide uppercase text-slate-200 mt-1">
                {stat.label}
              </span>
              <span className="text-xs text-slate-400 font-medium">
                {stat.sub}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* 4. ABOUT SECTION */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-slate-50 border-b border-slate-100">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          <div className="lg:col-span-7 flex flex-col gap-6 text-left">
            <span className="text-xs uppercase tracking-widest text-blue-600 font-bold font-poppins">About NicWin</span>
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 font-poppins leading-tight">
              NicWin — Deoghar Ka Trusted uPVC, Aluminium & Steel Door Manufacturer
            </h2>
            
            <div className="text-slate-655 text-sm sm:text-base leading-relaxed flex flex-col gap-4 font-medium">
              <p>
                NicWin high-quality uPVC windows, uPVC doors, aluminium systems aur steel doors manufacture karta hai. Hamara focus sirf product bechna nahi hai — hamara focus hai aapke home, building, office, school, hospital, hotel ya commercial project ke liye sahi door-window solution dena.
              </p>
              <p>
                Hamari manufacturing facility <strong>Industrial Area, Deoghar, Jharkhand - 814112</strong> mein located hai. Yahan se hum Bihar aur Jharkhand ke builders, contractors, architects aur premium home owners ko factory-direct products provide karte hain.
              </p>
              <p>
                Chahe aapko ek premium home ke liye noise-reducing uPVC windows chahiye, kisi apartment project ke liye bulk door-window system chahiye, ya commercial building ke liye aluminium glazing solution — NicWin aapko measurement se lekar manufacturing aur installation support tak complete solution deta hai.
              </p>
            </div>
          </div>

          <div className="lg:col-span-5 flex justify-center">
            <div className="relative w-full max-w-md aspect-[4/3] sm:aspect-square rounded-3xl overflow-hidden border border-slate-200 shadow-md">
              <Image 
                src="/Premium Home Exterior.jpeg" 
                alt="Premium home exterior featuring custom uPVC and aluminium window systems" 
                fill 
                loading="lazy" 
                sizes="(max-w-768px) 100vw, 40vw"
                className="object-cover" 
              />
            </div>
          </div>
        </div>
      </section>

      {/* 5. PRODUCTS SECTION */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 bg-white border-b border-slate-100">
        <div className="max-w-7xl mx-auto text-center flex flex-col gap-3 mb-16">
          <span className="text-xs uppercase tracking-widest text-blue-600 font-bold font-poppins font-semibold">Hamara Range</span>
          <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 font-poppins">
            Hamare Premium Door & Window Solutions
          </h2>
          <p className="text-slate-500 max-w-2xl mx-auto text-sm sm:text-base">
            Har project ke size, design aur budget ke hisaab se custom-made uPVC, aluminium aur steel door solutions.
          </p>
        </div>

        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {[
            {
              title: "uPVC Windows",
              image: "/uPVC Windows Product Card.jpeg",
              alt: "Premium uPVC windows manufacturer in Deoghar",
              desc: "Weather-resistant, low-maintenance aur premium-finish uPVC windows jo ghar, flat, office aur commercial projects ko modern look ke saath better comfort dete hain.",
              features: [
                "Noise reduction ke liye better sealing",
                "Dust aur rain protection",
                "Smooth sliding, casement, tilt & turn options",
                "Low maintenance aur long-lasting finish"
              ],
              cta: "uPVC Window Quote Lein",
              slug: "upvc-windows"
            },
            {
              title: "uPVC Doors",
              image: "/uPVC Doors Product Card.jpeg",
              alt: "uPVC doors for modern Indian homes",
              desc: "Balcony, bathroom, kitchen, bedroom aur commercial spaces ke liye strong, waterproof aur stylish uPVC doors — modern interiors ke saath perfect match.",
              features: [
                "Waterproof body",
                "Premium finish",
                "Multi-point locking option",
                "Rust-free aur easy to clean"
              ],
              cta: "uPVC Door Price Puchhein",
              slug: "upvc-doors"
            },
            {
              title: "Aluminium Systems",
              image: "/alumini-windo.png",
              alt: "Aluminium systems for commercial projects",
              desc: "Premium homes, showrooms, offices, hotels aur commercial buildings ke liye sleek, durable aur modern aluminium door-window systems.",
              features: [
                "Slim modern profile",
                "Large glass opening ke liye suitable",
                "Strong frame structure",
                "Commercial aur residential dono projects ke liye ideal"
              ],
              cta: "Aluminium System Quote Lein",
              slug: "aluminium-windows-doors"
            },
            {
              title: "Steel Doors",
              image: "/door-3-03.png",
              alt: "Steel doors manufacturer in Jharkhand",
              desc: "Homes, institutions, offices aur commercial properties ke liye strong, secure aur long-lasting steel doors with premium finishing.",
              features: [
                "High security",
                "Durable construction",
                "Weather-resistant finish",
                "Main entrance aur utility areas ke liye suitable"
              ],
              cta: "Steel Door Price Puchhein",
              slug: "steel-doors"
            }
          ].map((cat, idx) => (
            <div 
              key={idx}
              className="bg-white rounded-2xl border border-slate-150 overflow-hidden flex flex-col justify-between hover:shadow-premium-lg hover:-translate-y-1.5 transition-all duration-300 shadow-premium group"
            >
              <div className="relative w-full h-56 bg-slate-100 overflow-hidden">
                <Image 
                  src={cat.image}
                  alt={cat.alt}
                  fill
                  loading="lazy"
                  sizes="(max-w-768px) 100vw, 25vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-xs text-blue-600 font-extrabold text-xs px-2.5 py-1 rounded-md shadow-sm z-10">
                  0{idx + 1}
                </div>
              </div>
              
              <div className="p-6 flex flex-col flex-1">
                <h3 className="text-xl font-bold text-slate-900 font-poppins mb-2">{cat.title}</h3>
                <p className="text-slate-550 text-xs sm:text-sm leading-relaxed mb-6 flex-1">{cat.desc}</p>
                
                <ul className="flex flex-col gap-2 mb-6">
                  {cat.features.map((feat, fIdx) => (
                    <li key={fIdx} className="flex items-start gap-2 text-xs text-slate-600 font-semibold">
                      <CheckCircle2 className="w-3.5 h-3.5 text-blue-600 shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="grid grid-cols-2 gap-2 p-4 pt-0 mt-auto">
                <Link
                  href={`/products/${cat.slug}`}
                  onClick={() => handleCtaClick(`explore_${cat.slug}`)}
                  className="bg-slate-50 hover:bg-slate-100 text-slate-800 font-bold py-2.5 rounded-lg text-xs text-center font-poppins transition-colors border border-slate-200"
                >
                  Details Dekhein
                </Link>
                <Link
                  href="/get-quote"
                  onClick={() => handleCtaClick(`quote_${cat.slug}`)}
                  className="bg-blue-650 hover:bg-blue-700 bg-blue-600 text-white font-bold py-2.5 rounded-lg text-xs text-center font-poppins transition-colors shadow-sm"
                >
                  {cat.cta}
                </Link>
              </div>
            </div>
          ))}
        </div>
        <div className="text-center mt-12">
          <Link
            href="/products"
            onClick={() => handleCtaClick("view_all_products")}
            className="inline-flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white font-bold px-6 py-3 rounded-lg text-sm font-poppins transition-colors shadow-sm"
          >
            <span>Products & Options Dekhein</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* 6. BENEFITS SECTION */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-slate-50 border-b border-slate-100">
        <div className="max-w-7xl mx-auto text-center flex flex-col gap-3 mb-16">
          <span className="text-xs uppercase tracking-widest text-blue-600 font-bold font-poppins">Product Benefits</span>
          <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 font-poppins">
            Sirf Window-Door Nahi, Long-Term Value Milegi
          </h2>
          <p className="text-slate-500 max-w-2xl mx-auto text-sm sm:text-base">
            Ghar ke comfort se lekar architectural customization tak, hum har safety parameter ko satisfy karte hain.
          </p>
        </div>

        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Left Media Column */}
          <div className="lg:col-span-5 relative aspect-[4/5] rounded-3xl overflow-hidden border border-slate-200 shadow-premium-lg group bg-slate-100 hidden lg:block">
            <Image 
              src="/Comfort Benefit Image.jpeg" 
              alt="Comfort benefit uPVC windows sealing out dust, noise and rain" 
              fill 
              loading="lazy" 
              sizes="(max-w-768px) 100vw, 40vw"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-slate-950/10 to-transparent z-10 pointer-events-none"></div>
            <div className="absolute inset-0 flex flex-col justify-end p-8 z-20 text-left pointer-events-none">
              <span className="text-[10px] bg-emerald-600 text-white font-bold px-2.5 py-1.5 rounded-md w-fit mb-3 font-poppins uppercase tracking-wider">
                Tested Performance
              </span>
              <h3 className="text-xl font-extrabold text-white font-poppins drop-shadow-md">
                Dust, Rain & Noise Insulation
              </h3>
              <p className="text-slate-300 text-xs mt-1.5">NicWin premium profiles are engineered for extreme weather resistance.</p>
            </div>
          </div>

          {/* Right Benefits list Column */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            {[
              {
                title: "Ghar Mein Better Comfort",
                desc: "uPVC windows aur doors better sealing provide karte hain, jisse dust, rain aur outside noise ka impact kam hota hai."
              },
              {
                title: "Premium Look for Modern Projects",
                desc: "Aluminium aur uPVC systems building ko clean, modern aur premium appearance dete hain."
              },
              {
                title: "Low Maintenance Solution",
                desc: "Regular painting, polishing ya heavy maintenance ki zarurat nahi padti. Simple cleaning se product fresh dikhta hai."
              },
              {
                title: "Better Security Options",
                desc: "Multi-point locking, strong frames aur quality hardware ke saath safer door-window systems."
              },
              {
                title: "Project Ke Hisab Se Customization",
                desc: "Size, opening style, colour, glass aur hardware options project requirement ke according customize kiye ja sakte hain."
              }
            ].map((benefit, idx) => (
              <div key={idx} className="bg-white rounded-2xl border border-slate-100 p-5 shadow-xs hover:shadow-premium transition-all duration-300 flex items-start gap-4">
                <div className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center font-bold text-blue-600 text-sm font-poppins shrink-0">
                  0{idx + 1}
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900 font-poppins mb-1">{benefit.title}</h3>
                  <p className="text-slate-600 text-sm leading-relaxed">{benefit.desc}</p>
                </div>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* 7. TARGET AUDIENCE SECTION */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-white border-b border-slate-100">
        <div className="max-w-7xl mx-auto text-center flex flex-col gap-3 mb-16">
          <span className="text-xs uppercase tracking-widest text-blue-600 font-bold font-poppins">Target Segments</span>
          <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 font-poppins">
            Kis Ke Liye Perfect Hai?
          </h2>
          <p className="text-slate-500 max-w-2xl mx-auto text-sm sm:text-base">
            Builders, contractors, architects aur premium homeowners ke customized requirements ko hum factory se fulfill karte hain.
          </p>
        </div>

        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
          {[
            {
              title: "Builders & Developers",
              desc: "Apartment, villa, row house aur commercial projects ke liye consistent quality, bulk manufacturing aur professional finishing."
            },
            {
              title: "Contractors",
              desc: "Site requirement ke according reliable product supply, measurement support aur practical installation coordination."
            },
            {
              title: "Architects",
              desc: "Modern design, clean profiles, glass options aur premium finish jo elevation aur interior design ko enhance kare."
            },
            {
              title: "Institutions",
              desc: "Schools, hospitals, offices aur government/private buildings ke liye durable, low-maintenance door-window systems."
            },
            {
              title: "Premium Home Owners",
              desc: "Aapke dream home ke liye stylish, noise-reducing, weather-resistant aur long-lasting windows and doors."
            }
          ].map((block, idx) => (
            <div key={idx} className="bg-slate-50 rounded-2xl border border-slate-100 p-6 flex flex-col justify-between hover:shadow-premium transition-all duration-300">
              <div>
                <h3 className="text-base font-bold text-slate-900 font-poppins mb-3 border-b border-slate-200 pb-2 flex items-center gap-1.5">
                  <Target className="w-4 h-4 text-blue-500" />
                  <span>{block.title}</span>
                </h3>
                <p className="text-slate-650 text-xs sm:text-sm leading-relaxed">{block.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 8. FACTORY DIRECT SECTION */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-slate-900 text-white border-b border-slate-950">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          <div className="lg:col-span-7 flex flex-col gap-6 text-left">
            <span className="text-xs uppercase tracking-widest text-blue-400 font-bold font-poppins">Factory Direct Benefit</span>
            <h2 className="text-3xl sm:text-4xl font-bold font-poppins">
              Deoghar Factory Direct Ka Fayda
            </h2>
            <p className="text-slate-300 text-sm sm:text-base leading-relaxed font-medium font-semibold">
              NicWin ka sabse bada advantage hai direct manufacturing. Jab product factory se direct aata hai, to quality, measurement, finish aur delivery par better control hota hai. Aapko ready-made compromise nahi, balki project ke hisaab se customized solution milta hai.
            </p>

            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-2">
              {[
                "Better quality control",
                "Custom size manufacturing",
                "Transparent quotation",
                "Direct communication with team",
                "Bihar-Jharkhand local support"
              ].map((pt, idx) => (
                <li key={idx} className="flex items-center gap-2.5 text-slate-250 text-sm font-bold">
                  <CheckCircle2 className="w-5 h-5 text-blue-400 shrink-0" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>

            <div className="mt-4">
              <Link
                href="/get-quote"
                onClick={() => handleCtaClick("factory_direct_quote")}
                className="inline-flex items-center gap-2 bg-orange-655 hover:bg-orange-700 bg-orange-600 text-white font-bold px-7 py-3.5 rounded-xl transition-all duration-200 text-sm font-poppins shadow-md"
              >
                <span>Factory Direct Quote Lein</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Right Column: Factory Video playing with poster */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="w-full max-w-sm aspect-[4/3] rounded-3xl overflow-hidden border border-slate-800 relative bg-slate-950 shadow-2xl">
              <video 
                src="/Factory Direct Manufacturing Video.mp4" 
                poster="/Factory Direct Section.jpeg"
                autoPlay 
                loop 
                muted 
                playsInline 
                className="w-full h-full object-cover"
                title="Factory direct uPVC window manufacturing"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent pointer-events-none"></div>
              <div className="absolute bottom-4 left-4 bg-slate-950/80 backdrop-blur-xs border border-slate-800 rounded-lg p-2.5 text-xs text-white pointer-events-none">
                <span className="font-bold block text-blue-400">Deoghar Assembly Plant</span>
                <span className="text-[10px] text-slate-400">Direct factory machinery & support</span>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* 9. PROCESS SECTION */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-white border-b border-slate-100">
        <div className="max-w-7xl mx-auto text-center flex flex-col gap-3 mb-16">
          <span className="text-xs uppercase tracking-widest text-blue-600 font-bold font-poppins">Our Workflow</span>
          <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 font-poppins">
            Kaam Ka Simple Process
          </h2>
          <p className="text-slate-500 max-w-2xl mx-auto text-sm sm:text-base">
            Consultation se installation tak, 4 simple steps mein aapke doors aur windows ready hote hain.
          </p>
        </div>

        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Left Column: Timeline Steps */}
          <div className="lg:col-span-7 flex flex-col gap-4">
            {[
              {
                step: "01",
                title: "Requirement Share Karein",
                desc: "Aap WhatsApp ya call par product, size, location aur project details share karein."
              },
              {
                step: "02",
                title: "Site Measurement / Discussion",
                desc: "Hamari team requirement samajhkar measurement aur best solution suggest karti hai."
              },
              {
                step: "03",
                title: "Factory Quote Milega",
                desc: "Aapko clear quotation milega, jisme product, size, hardware aur finish details included hongi."
              },
              {
                step: "04",
                title: "Manufacturing & Installation Support",
                desc: "Final approval ke baad product Deoghar facility mein manufacture hota hai aur installation coordination kiya jata hai."
              }
            ].map((proc, idx) => (
              <div key={idx} className="bg-slate-50 rounded-2xl border border-slate-100 p-5 flex items-start gap-4 hover:shadow-premium transition-all duration-300">
                <span className="text-2xl font-black text-blue-400 font-poppins shrink-0 mt-0.5">{proc.step}</span>
                <div>
                  <h3 className="text-base font-bold text-slate-900 font-poppins mb-1">{proc.title}</h3>
                  <p className="text-slate-600 text-sm leading-relaxed">{proc.desc}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Right Column: Installation video play */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="w-full max-w-sm aspect-[4/3] rounded-3xl overflow-hidden border border-slate-200 relative bg-slate-950 shadow-premium-lg">
              <video 
                src="/Installation Process Video.mp4" 
                poster="/Installation Process Image.jpeg"
                autoPlay 
                loop 
                muted 
                playsInline 
                className="w-full h-full object-cover"
                title="uPVC window installation support in Bihar Jharkhand"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent pointer-events-none"></div>
              <div className="absolute bottom-4 left-4 bg-slate-950/80 backdrop-blur-xs border border-slate-800 rounded-lg p-2.5 text-xs text-white pointer-events-none">
                <span className="font-bold block text-emerald-450">On-Site Expert Installation</span>
                <span className="text-[10px] text-slate-400">Bihar-Jharkhand local service crews</span>
              </div>
            </div>
          </div>

        </div>

        <div className="text-center mt-12">
          <Link
            href="/get-quote"
            onClick={() => handleCtaClick("process_free_estimate")}
            className="inline-flex items-center gap-2 bg-orange-655 hover:bg-orange-700 bg-orange-600 text-white font-bold px-7 py-3.5 rounded-xl transition-all duration-200 text-sm font-poppins shadow-md cursor-pointer"
          >
            <span>Abhi Free Estimate Lein</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* 10. LOCATION / SEO SECTION */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-slate-50 border-b border-slate-100">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          <div className="lg:col-span-7 flex flex-col gap-6 text-left">
            <span className="text-xs uppercase tracking-widest text-blue-600 font-bold font-poppins">Regional Coverage</span>
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 font-poppins leading-tight">
              Bihar Aur Jharkhand Ke Projects Ke Liye Trusted uPVC & Aluminium Manufacturer
            </h2>
            
            <div className="text-slate-655 text-sm sm:text-base leading-relaxed flex flex-col gap-4 font-medium">
              <p>
                NicWin Deoghar, Jharkhand based manufacturer hai jo Bihar aur Jharkhand ke residential, commercial aur institutional projects ke liye uPVC windows, uPVC doors, aluminium systems aur steel doors provide karta hai.
              </p>
              <p>
                Hamare solutions Deoghar, Dumka, Giridih, Dhanbad, Bokaro, Ranchi, Jamshedpur, Patna, Bhagalpur, Banka, Jamui, Gaya aur nearby locations ke projects ke liye suitable hain.
              </p>
            </div>

            <div className="mt-2">
              <Link
                href="/get-quote"
                onClick={() => handleCtaClick("location_quote")}
                className="inline-flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white font-bold px-6 py-3.5 rounded-lg text-sm font-poppins transition-colors shadow-sm"
              >
                <span>Apne Location Ke Liye Quote Puchhein</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="bg-white border border-slate-200 rounded-3xl p-6 md:p-8 shadow-sm flex flex-col gap-4">
              <h3 className="text-base font-bold text-slate-900 font-poppins flex items-center gap-1.5 border-b border-slate-100 pb-2">
                <MapPin className="w-4 h-4 text-blue-500" />
                <span>Serving Locations</span>
              </h3>
              <div className="flex flex-wrap gap-2">
                {[
                  "Deoghar", "Dumka", "Giridih", "Dhanbad", "Bokaro", 
                  "Ranchi", "Jamshedpur", "Patna", "Bhagalpur", "Banka", 
                  "Jamui", "Gaya"
                ].map((loc, idx) => (
                  <span 
                    key={idx} 
                    className="bg-blue-50 border border-blue-100/50 text-blue-700 text-xs font-semibold px-3 py-1.5 rounded-lg"
                  >
                    {loc}
                  </span>
                ))}
              </div>
              <span className="text-[11px] text-slate-500 mt-2 block">
                * Note: In sabhi areas mein measurement, delivery aur expert onsite installation team coordinates support available hai.
              </span>
            </div>
          </div>

        </div>
      </section>

      {/* 11. SOCIAL PROOF SECTION */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-white border-b border-slate-100">
        <div className="max-w-7xl mx-auto text-center flex flex-col gap-3 mb-16">
          <span className="text-xs uppercase tracking-widest text-blue-600 font-bold font-poppins font-semibold">Our Projects & Trust</span>
          <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 font-poppins">
            70+ Locations Par Installation Experience
          </h2>
          <p className="text-slate-500 max-w-2xl mx-auto text-sm sm:text-base">
            NicWin ne Bihar aur Jharkhand ke multiple residential aur commercial projects mein uPVC, aluminium aur steel door-window solutions provide kiye hain. Hamara focus har project mein same rehta hai — accurate measurement, premium finish, strong product quality aur reliable service.
          </p>
        </div>

        {/* Case Studies Display Grid */}
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          {[
            {
              title: "Modern Residential Villa",
              city: "Deoghar",
              type: "Residential",
              product: "Woodgrain Casement Windows",
              date: "Dec 2025",
              image: "/window3.png"
            },
            {
              title: "Commercial Office Complex",
              city: "Dhanbad",
              type: "Commercial",
              product: "Slimline Aluminium Systems",
              date: "Oct 2025",
              image: "/window4.png"
            },
            {
              title: "Institutional School Building",
              city: "Jamui",
              type: "Institutional",
              product: "Heavy-duty uPVC Windows",
              date: "Aug 2025",
              image: "/french-upvc-window.jpg"
            }
          ].map((project, idx) => (
            <div 
              key={idx}
              className="bg-white rounded-2xl border border-slate-150 overflow-hidden hover:shadow-premium-lg transition-all duration-300 shadow-premium group"
            >
              {/* Media Container */}
              <div className="w-full aspect-video relative flex flex-col justify-between p-4 text-white overflow-hidden bg-slate-900">
                <Image 
                  src={project.image}
                  alt={project.title}
                  fill
                  loading="lazy"
                  sizes="(max-w-768px) 100vw, 33vw"
                  className="object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-slate-950/20 to-transparent z-10 pointer-events-none"></div>
                
                <div className="bg-slate-950/65 backdrop-blur-xs border border-slate-800 text-[10px] font-bold px-2.5 py-1 rounded w-fit uppercase tracking-wider flex items-center gap-1 font-poppins z-20 pointer-events-none">
                  <MapPin className="w-3 h-3 text-blue-400" />
                  <span>{project.city}</span>
                </div>
                
                <div className="flex flex-col gap-0.5 z-20 pointer-events-none">
                  <span className="text-xs text-slate-305 font-semibold uppercase tracking-wider">{project.type}</span>
                  <h4 className="font-bold text-base font-poppins">{project.title}</h4>
                </div>
              </div>

              <div className="p-5 flex flex-col gap-4">
                <div className="flex justify-between items-center text-xs border-b border-slate-50 pb-3">
                  <span className="text-slate-500 font-medium">Product Used:</span>
                  <span className="text-slate-900 font-bold">{project.product}</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-500 font-medium">Completed:</span>
                  <span className="text-slate-600 font-semibold">{project.date}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Testimonial Quote */}
        <div className="max-w-3xl mx-auto bg-slate-50 rounded-3xl border border-slate-100 p-8 shadow-sm text-center">
          <div className="text-amber-500 text-2xl font-bold mb-4">★★★★★</div>
          <p className="text-slate-700 text-sm sm:text-base leading-relaxed italic font-semibold">
            “NicWin team ne hamare project ke liye proper measurement, finishing aur timely support diya. Product quality aur look dono premium hai.”
          </p>
          <div className="mt-4 font-bold text-slate-900 text-sm font-poppins">
            — Builder / Home Owner, Bihar-Jharkhand
          </div>
          <div className="text-[10px] text-slate-500 mt-1 font-semibold uppercase tracking-wide">
            Verified Customer Project
          </div>
        </div>
      </section>

      {/* GATED CATALOGUE MAGNET VALUE-ADD */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-slate-50 border-b border-slate-100">
        <div className="max-w-5xl mx-auto bg-white rounded-3xl border border-slate-200/65 p-8 md:p-12 shadow-premium grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          
          <div className="lg:col-span-6 flex flex-col gap-4 text-left">
            <span className="text-xs uppercase tracking-widest text-orange-600 font-bold font-poppins flex items-center gap-1">
              <Download className="w-4 h-4 shrink-0" />
              <span>Gated Catalogue PDF</span>
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 font-poppins leading-tight">
              Free Product Catalogue Download Karein
            </h2>
            <p className="text-slate-600 text-xs sm:text-sm leading-relaxed font-semibold">
              uPVC windows, doors, aluminium systems aur steel doors ke custom designs, colours aur sizes ki complete details paayein. Apni details fill karke instantly PDF link get karein.
            </p>
          </div>

          <div className="lg:col-span-6 bg-slate-50 p-6 rounded-2xl border border-slate-100">
            {catalogueSubmitted ? (
              <div className="text-center py-6 flex flex-col items-center gap-3">
                <div className="w-12 h-12 bg-emerald-50 border border-emerald-100 rounded-full flex items-center justify-center text-emerald-600">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h4 className="font-bold text-slate-900 text-base font-poppins">Aapka inquiry mil gaya!</h4>
                <p className="text-slate-500 text-xs leading-normal">
                  Thank you! Click the link below to download the catalogue PDF.
                </p>
                <a
                  href="/docs/nicwin_catalogue_2026.pdf"
                  download
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs py-2.5 px-5 rounded-lg flex items-center gap-1.5 transition-colors mt-2 shadow"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Catalogue PDF</span>
                </a>
              </div>
            ) : (
              <form onSubmit={handleCatalogueSubmit} className="flex flex-col gap-3">
                <div>
                  <label className="text-[10px] uppercase tracking-wider text-slate-500 font-bold font-poppins block mb-1">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={catalogueForm.name}
                    onChange={(e) => setCatalogueForm({ ...catalogueForm, name: e.target.value })}
                    className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-600"
                    placeholder="Enter name"
                  />
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] uppercase tracking-wider text-slate-500 font-bold font-poppins block mb-1">
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      required
                      value={catalogueForm.phone}
                      onChange={(e) => setCatalogueForm({ ...catalogueForm, phone: e.target.value })}
                      className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-600"
                      placeholder="e.g. +91 9988776655"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] uppercase tracking-wider text-slate-500 font-bold font-poppins block mb-1">
                      City *
                    </label>
                    <input
                      type="text"
                      required
                      value={catalogueForm.city}
                      onChange={(e) => setCatalogueForm({ ...catalogueForm, city: e.target.value })}
                      className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-600"
                      placeholder="e.g. Deoghar"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[10px] uppercase tracking-wider text-slate-500 font-bold font-poppins block mb-1">
                    Email Address (Optional)
                  </label>
                  <input
                    type="email"
                    value={catalogueForm.email}
                    onChange={(e) => setCatalogueForm({ ...catalogueForm, email: e.target.value })}
                    className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-600"
                    placeholder="e.g. info@builder.com"
                  />
                </div>

                <button
                  type="submit"
                  disabled={formLoading}
                  className="bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs py-2.5 rounded-lg flex items-center justify-center gap-1.5 transition-colors mt-2 cursor-pointer shadow-sm disabled:opacity-50"
                >
                  <FileCheck className="w-4 h-4" />
                  <span>{formLoading ? "Sending..." : "Catalogue Request Karein"}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* 12. FINAL CTA SECTION */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-slate-900 text-white border-b border-slate-950 text-center">
        <div className="max-w-4xl mx-auto flex flex-col gap-6">
          <span className="text-xs uppercase tracking-widest text-blue-400 font-bold font-poppins">Get a Quote</span>
          <h2 className="text-3xl sm:text-4xl font-bold font-poppins">
            Apne Project Ke Liye Factory Direct Quote Chahiye?
          </h2>
          <p className="text-slate-350 text-sm sm:text-base max-w-xl mx-auto leading-relaxed">
            uPVC windows, uPVC doors, aluminium systems ya steel doors ke liye aaj hi NicWin team se baat karein. Aapko project requirement ke hisaab se practical suggestion aur clear estimate milega.
          </p>
          
          <div className="flex flex-wrap justify-center gap-4 mt-4">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => handleWhatsAppClick("final_cta_whatsapp")}
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-7 py-3.5 rounded-xl transition-all duration-200 text-sm font-poppins flex items-center gap-2 shadow-md hover:shadow-lg cursor-pointer"
            >
              <MessageCircle className="w-5 h-5 fill-white" />
              <span>Requirement WhatsApp Karein</span>
            </a>
            
            <a
              href="tel:+919234233892"
              onClick={() => handleCtaClick("final_cta_call")}
              className="border border-slate-700 hover:bg-slate-800 text-slate-200 font-bold px-6 py-3.5 rounded-xl text-sm font-poppins transition-colors flex items-center gap-2"
            >
              <PhoneCall className="w-4 h-4 text-blue-400" />
              <span>Call Karein: +91 92342 33892</span>
            </a>
          </div>

          <div className="text-xs text-slate-500 font-semibold tracking-wide uppercase mt-2">
            “Free consultation. No pressure. Sirf genuine project guidance.”
          </div>
        </div>
      </section>

      {/* 13. CONTACT SECTION */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-white border-b border-slate-100">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Contact Details */}
          <div className="lg:col-span-6 flex flex-col gap-5 text-left">
            <span className="text-xs uppercase tracking-widest text-blue-600 font-bold font-poppins">Location Details</span>
            <h2 className="text-3xl font-bold text-slate-900 font-poppins">
              NicWin Deoghar Factory
            </h2>
            <div className="flex flex-col gap-4 text-slate-655 text-sm sm:text-base font-semibold">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-5.5 h-5.5 text-blue-600 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-slate-900 block font-poppins">Address:</strong>
                  <span>Industrial Area, Deoghar, Jharkhand - 814112</span>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <PhoneCall className="w-5.5 h-5.5 text-blue-600 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-slate-900 block font-poppins">Phone:</strong>
                  <a href="tel:+919234233892" className="hover:text-blue-600 transition-colors font-bold">+91 92342 33892</a>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Target className="w-5.5 h-5.5 text-blue-600 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-slate-900 block font-poppins">Products Manufactured:</strong>
                  <span>uPVC Windows, uPVC Doors, Aluminium Systems, Steel Doors</span>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Map className="w-5.5 h-5.5 text-blue-600 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-slate-900 block font-poppins">Serving Regions:</strong>
                  <span>Bihar, Jharkhand aur nearby project locations</span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-4 mt-3">
              <a
                href="https://maps.google.com/?q=NicWin+Systems+Industrial+Area+Deoghar+Jharkhand"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => handleCtaClick("contact_google_map")}
                className="bg-slate-900 hover:bg-slate-800 text-white font-bold px-6 py-3 rounded-lg text-xs font-poppins transition-all shadow-sm cursor-pointer"
              >
                Google Map Par Factory Dekhein
              </a>
              
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => handleWhatsAppClick("contact_whatsapp_req")}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-6 py-3 rounded-lg text-xs font-poppins transition-all shadow-sm flex items-center gap-1.5 cursor-pointer"
              >
                <MessageCircle className="w-4 h-4 fill-white" />
                <span>WhatsApp Par Requirement Bhejein</span>
              </a>
            </div>
          </div>

          {/* Right side Builders Photo card overlay */}
          <div className="lg:col-span-6 relative aspect-video sm:aspect-[4/3] rounded-3xl overflow-hidden border border-slate-200 shadow-premium group bg-slate-900">
            <Image 
              src="/Builders & Architects.jpeg" 
              alt="NicWin partner builders and architects on site coordination in Bihar Jharkhand" 
              fill 
              loading="lazy" 
              sizes="(max-w-768px) 100vw, 40vw"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/20 to-transparent z-10 pointer-events-none"></div>
            <div className="absolute inset-0 flex flex-col justify-end p-6 md:p-8 z-20 text-left pointer-events-none">
              <h3 className="text-xl font-bold text-white font-poppins mb-1.5">Builders & Architects Site Support</h3>
              <p className="text-slate-300 text-xs sm:text-sm leading-normal mb-4">
                Hamari core team coordinates with contractors and site supervisors to ensure accurate measurement and perfect fitment on-site.
              </p>
              <div className="pointer-events-auto">
                <Link 
                  href="/get-quote"
                  onClick={() => handleCtaClick("contact_builder_collab")}
                  className="inline-block bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs py-2.5 px-5 rounded-lg transition-colors shadow"
                >
                  Discuss Project Sizing
                </Link>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* 14. FAQ SECTION */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 bg-slate-50">
        <div className="max-w-4xl mx-auto flex flex-col gap-8">
          <div className="text-center flex flex-col gap-3">
            <span className="text-xs uppercase tracking-widest text-blue-600 font-bold font-poppins">Got Questions?</span>
            <h2 className="text-3xl font-bold text-slate-900 font-poppins">Frequently Asked Questions</h2>
          </div>

          <div className="flex flex-col gap-4 mt-4">
            {[
              {
                q: "NicWin kis type ke products manufacture karta hai?",
                a: "NicWin uPVC windows, uPVC doors, aluminium systems aur steel doors manufacture karta hai. Products residential, commercial aur institutional projects ke liye suitable hain."
              },
              {
                q: "Kya NicWin factory direct rate provide karta hai?",
                a: "Haan, NicWin ka manufacturing setup Deoghar mein hai, isliye customers ko direct factory quotation aur customized product solution milta."
              },
              {
                q: "Kya builders aur contractors ke bulk projects handle hote hain?",
                a: "Haan, NicWin builders, contractors, architects aur institutions ke liye bulk project requirements handle karta hai."
              },
              {
                q: "Kya products customized size mein milte hain?",
                a: "Haan, windows aur doors project measurement ke according custom size mein manufacture kiye ja sakte hain."
              },
              {
                q: "NicWin kin locations par service deta hai?",
                a: "NicWin Deoghar se Bihar aur Jharkhand ke residential, commercial aur institutional projects ke liye product and installation support provide karta hai."
              }
            ].map((faq, idx) => (
              <div 
                key={idx} 
                className="bg-white border border-slate-200/60 rounded-xl overflow-hidden shadow-sm"
              >
                <button
                  onClick={() => toggleFaq(idx)}
                  className="w-full flex justify-between items-center p-5 text-left font-semibold text-slate-900 text-sm sm:text-base font-poppins focus:outline-none"
                >
                  <h3 className="text-sm sm:text-base font-bold text-slate-900 font-poppins">{faq.q}</h3>
                  <ChevronDown className={`w-4 h-4 text-slate-500 transition-transform ${activeFaq === idx ? "rotate-180" : ""}`} />
                </button>
                
                {activeFaq === idx && (
                  <div className="px-5 pb-5 text-xs sm:text-sm text-slate-550 leading-relaxed border-t border-slate-50 pt-3 font-medium">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* LANDING POPUP MODAL */}
      {showLandingPopup && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <motion.div 
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="bg-white rounded-3xl border border-slate-200 shadow-2xl p-6 md:p-8 max-w-md w-full relative overflow-hidden text-left"
          >
            {/* Background design accents */}
            <div className="absolute -top-12 -right-12 w-32 h-32 bg-blue-500/10 rounded-full blur-2xl"></div>
            
            {/* Close Button */}
            <button 
              onClick={closePopup}
              className="absolute top-4 right-4 p-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>

            {popupSubmitted ? (
              <div className="text-center py-8 flex flex-col items-center gap-4">
                <div className="w-14 h-14 bg-emerald-50 border border-emerald-100 rounded-full flex items-center justify-center text-emerald-600 shadow-sm">
                  <CheckCircle2 className="w-7 h-7" />
                </div>
                <h3 className="font-bold text-slate-900 text-xl font-poppins">Aapki Entry Mil Gayi!</h3>
                <p className="text-slate-600 text-sm leading-relaxed">
                  Thank you! Hamari team call back karke aapko factory rates share karegi.
                </p>
              </div>
            ) : (
              <div>
                <div className="flex items-center gap-2 bg-blue-50 text-blue-800 text-[10px] font-bold px-2.5 py-1 rounded-full w-fit tracking-wide font-poppins mb-3">
                  <Sparkles className="w-3 h-3 text-blue-600 animate-pulse" />
                  <span>Bihar-Jharkhand Ke Liye Factory Direct Door & Window Solutions</span>
                </div>
                <h3 className="text-2xl font-extrabold text-slate-900 font-poppins leading-tight">
                  Direct Factory Quote Lein!
                </h3>
                <p className="text-slate-500 text-xs mt-1.5 leading-relaxed font-semibold">
                  Deoghar factory se direct high-quality door-window rates aur free consultation.
                </p>

                <form onSubmit={handlePopupSubmit} className="flex flex-col gap-3.5 mt-6">
                  <div>
                    <label className="text-[10px] uppercase tracking-wider text-slate-500 font-bold block mb-1 font-poppins">
                      Your Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={popupForm.name}
                      onChange={(e) => setPopupForm({ ...popupForm, name: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-800 focus:outline-none focus:border-blue-600 focus:bg-white transition-all"
                      placeholder="Enter full name"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[10px] uppercase tracking-wider text-slate-500 font-bold block mb-1 font-poppins">
                        Phone Number *
                      </label>
                      <input
                        type="tel"
                        required
                        value={popupForm.phone}
                        onChange={(e) => setPopupForm({ ...popupForm, phone: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-800 focus:outline-none focus:border-blue-600 focus:bg-white transition-all"
                        placeholder="Mobile number"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] uppercase tracking-wider text-slate-500 font-bold block mb-1 font-poppins">
                        Your City *
                      </label>
                      <input
                        type="text"
                        required
                        value={popupForm.city}
                        onChange={(e) => setPopupForm({ ...popupForm, city: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-800 focus:outline-none focus:border-blue-650 focus:bg-white transition-all"
                        placeholder="e.g. Deoghar"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] uppercase tracking-wider text-slate-550 font-bold block mb-1 font-poppins">
                      Product of Interest *
                    </label>
                    <select
                      value={popupForm.product}
                      onChange={(e) => setPopupForm({ ...popupForm, product: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs text-slate-800 focus:outline-none focus:border-blue-600 focus:bg-white transition-all font-semibold"
                    >
                      <option value="upvc-windows">uPVC Windows</option>
                      <option value="upvc-doors">uPVC Doors</option>
                      <option value="aluminium-windows-doors">Aluminium Systems</option>
                      <option value="steel-doors">Steel Doors</option>
                    </select>
                  </div>

                  <button
                    type="submit"
                    disabled={popupLoading}
                    className="bg-orange-655 hover:bg-orange-700 bg-orange-600 text-white font-bold text-xs py-3 rounded-xl flex items-center justify-center gap-1.5 transition-all mt-2 cursor-pointer shadow-md disabled:opacity-50 font-poppins active:scale-95"
                  >
                    <span>{popupLoading ? "Submitting..." : "Free Factory Quote Lein"}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>

                  <span className="text-[9px] text-slate-400 text-center block mt-1.5">
                    🛡️ Your data is secure. Response guarantee within 2 hours.
                  </span>
                </form>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </div>
  );
}
