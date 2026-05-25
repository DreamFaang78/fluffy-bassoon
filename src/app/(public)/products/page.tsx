"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Grid, CheckCircle2, ArrowRight } from "lucide-react";
import { logEvent } from "@/lib/analytics";

export default function ProductsDirectoryPage() {
  const handleCtaClick = (categoryName: string) => {
    logEvent("cta_click", "/products", { category: categoryName, action: "explore_category" });
  };

  const categories = [
    {
      id: "c1",
      name: "uPVC Windows",
      slug: "upvc-windows",
      tagline: "Weather-proof and soundproof custom fittings",
      desc: "Fabricated from high-performance multi-chamber profiles to handle severe Indian summers and monsoon winds.",
      benefits: ["Up to 35dB noise reduction", "No warping or color fading", "Dual weather-stripping seals"],
      image: "/upvc-casement-window.jpg"
    },
    {
      id: "c2",
      name: "uPVC Doors",
      slug: "upvc-doors",
      tagline: "Aesthetic partitions with extreme security",
      desc: "Explore multi-lock French doors, sliding doors, and slide & fold systems that slide smoothly.",
      benefits: ["Multi-point locking security", "Waterproof and rustproof", "Aesthetic woodgrain laminations"],
      image: "/french_door.jpg"
    },
    {
      id: "c3",
      name: "Aluminium Windows & Doors",
      slug: "aluminium-windows-doors",
      tagline: "Sleek architectural design for modern layouts",
      desc: "Ultra-slim line premium system windows and heavy-duty commercial partition sliders built for life.",
      benefits: ["Slim frames for maximum glass area", "High structural wind-load load", "Custom RAL powder coats"],
      image: "/alumini-windo.png"
    },
    {
      id: "c4",
      name: "Steel Doors",
      slug: "steel-doors",
      tagline: "Maximum security fire-resistant entrance gates",
      desc: "Heavy-gauge exterior steel security doors for villas, commercial properties, and fire-compliant escapes.",
      benefits: ["Fire-resistant composite core", "Vandal-proof locking points", "Durable weatherproof finish"],
      image: "/door-3-03.png"
    }
  ];

  return (
    <div className="w-full bg-slate-50 py-16 px-4 sm:px-6 lg:px-8 font-inter">
      <div className="max-w-7xl mx-auto">
        
        {/* Page Header */}
        <div className="text-center flex flex-col gap-3 mb-16">
          <span className="text-xs uppercase tracking-widest text-blue-600 font-bold font-poppins flex items-center justify-center gap-1">
            <Grid className="w-4 h-4 text-blue-600" />
            <span>PRODUCT DIRECTORY</span>
          </span>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 font-poppins tracking-tight">
            Custom uPVC, Aluminium & Steel Solutions
          </h1>
          <p className="text-slate-600 text-sm sm:text-base max-w-xl mx-auto leading-relaxed">
            All NicWin systems are fabricated directly in our factory. Choose a category below to configure options.
          </p>
        </div>

        {/* Categories Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {categories.map((cat) => (
            <div 
              key={cat.id}
              className="bg-white rounded-2xl border border-slate-200/60 p-6 md:p-8 flex flex-col justify-between hover:shadow-premium-lg hover:-translate-y-1 transition-all duration-300 shadow-premium"
            >
              <div>
                <div className="flex justify-between items-start gap-4 mb-6">
                  <div className="flex flex-col gap-1">
                    <span className="text-xs font-bold text-blue-600 uppercase tracking-wider font-poppins">
                      {cat.tagline}
                    </span>
                    <h2 className="text-2xl font-bold text-slate-900 font-poppins mt-1">
                      {cat.name}
                    </h2>
                  </div>
                  <div className="relative w-16 h-16 bg-slate-50 border border-slate-200/60 rounded-2xl overflow-hidden shrink-0">
                    <Image 
                      src={cat.image} 
                      alt={cat.name} 
                      fill 
                      loading="lazy" 
                      sizes="64px"
                      className="object-cover" 
                    />
                  </div>
                </div>

                <p className="text-slate-500 text-xs sm:text-sm leading-relaxed mb-6">
                  {cat.desc}
                </p>

                <ul className="flex flex-col gap-2.5 mb-8">
                  {cat.benefits.map((benefit, bIdx) => (
                    <li key={bIdx} className="flex items-center gap-2 text-xs text-slate-700 font-semibold">
                      <CheckCircle2 className="w-4 h-4 text-blue-500 shrink-0" />
                      <span>{benefit}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex items-center justify-between border-t border-slate-100 pt-5 mt-auto">
                <Link
                  href="/get-quote"
                  className="text-xs text-slate-500 hover:text-slate-800 font-bold transition-colors font-poppins"
                >
                  Quick Quote Request
                </Link>
                
                <Link
                  href={`/products/${cat.slug}`}
                  onClick={() => handleCtaClick(cat.name)}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs py-2.5 px-5 rounded-lg flex items-center gap-1 transition-colors shadow-sm font-poppins group"
                >
                  <span>Explore Variants</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </Link>
              </div>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}
