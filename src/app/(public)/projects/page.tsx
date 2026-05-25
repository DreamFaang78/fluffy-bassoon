"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Briefcase, MapPin, Calendar, ArrowRight, Grid } from "lucide-react";
import { logEvent } from "@/lib/analytics";

interface ProjectItem {
  title: string;
  slug: string;
  city: string;
  clientType: "residential" | "commercial" | "institutional" | "developer";
  product: string;
  year: number;
  desc: string;
  image: string;
}

export default function ProjectsPage() {
  const [selectedCity, setSelectedCity] = useState("All");
  const [selectedType, setSelectedType] = useState("All");

  const projects: ProjectItem[] = [
    {
      title: "Sharan Premium Villa",
      slug: "sharan-premium-villa",
      city: "Deoghar",
      clientType: "residential",
      product: "Golden Oak Casement Windows",
      year: 2025,
      desc: "Fabricated double-glazed safety casement windows matching wooden interiors of a luxury private villa.",
      image: "/window3.png"
    },
    {
      title: "Apex Business Center",
      slug: "apex-business-center",
      city: "Dhanbad",
      clientType: "commercial",
      product: "Slimline Aluminium Sliders",
      year: 2025,
      desc: "Large scale structural commercial glazing and silent horizontal rollers for office balconies.",
      image: "/window4.png"
    },
    {
      title: "Elite Heights Apartments",
      slug: "elite-heights-apartments",
      city: "Deoghar",
      clientType: "developer",
      product: "Standard White Sliding Windows",
      year: 2024,
      desc: "Mass dispatch of 120 window units for a multi-family real estate builder complex.",
      image: "/nicwin-sliding-doorr.png"
    },
    {
      title: "St. Xavier School Blocks",
      slug: "st-xavier-school-blocks",
      city: "Jamui",
      clientType: "institutional",
      product: "Heavy-duty uPVC Casement Windows",
      year: 2025,
      desc: "Special safety-glass reinforced noise blocking casement frames installed across classrooms.",
      image: "/french-upvc-window.jpg"
    },
    {
      title: "City Plaza Showroom",
      slug: "city-plaza-showroom",
      city: "Dhanbad",
      clientType: "commercial",
      product: "Aluminium Frame Swing Doors",
      year: 2024,
      desc: "Heavy-gauge entrance swing doors with safety glass locks for high-traffic clothing showroom.",
      image: "/window2.jpeg"
    },
    {
      title: "Kumar Residency Balconies",
      slug: "kumar-residency-balconies",
      city: "Jamui",
      clientType: "residential",
      product: "Slide & Fold Balcony Doors",
      year: 2025,
      desc: "Seamless bi-folding door set connecting the living room directly with the wide balcony garden.",
      image: "/french_door.jpg"
    }
  ];

  const handleFilterClick = (filterType: string, value: string) => {
    logEvent("cta_click", "/projects", { filter_type: filterType, value });
    if (filterType === "city") setSelectedCity(value);
    if (filterType === "type") setSelectedType(value);
  };

  const filteredProjects = projects.filter((p) => {
    const matchesCity = selectedCity === "All" || p.city === selectedCity;
    const matchesType = selectedType === "All" || p.clientType === selectedType;
    return matchesCity && matchesType;
  });

  return (
    <div className="w-full bg-slate-50 py-16 px-4 sm:px-6 lg:px-8 font-inter">
      <div className="max-w-7xl mx-auto">
        
        {/* Header */}
        <div className="text-center flex flex-col gap-3 mb-12">
          <span className="text-xs uppercase tracking-widest text-blue-600 font-bold font-poppins flex items-center justify-center gap-1">
            <Briefcase className="w-4 h-4 text-blue-600" />
            <span>NICWIN PORTFOLIO</span>
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 font-poppins tracking-tight">
            Our Installation Gallery
          </h1>
          <p className="text-slate-600 text-sm sm:text-base max-w-xl mx-auto">
            Explore case studies and installation projects executed by our field crews across Bihar and Jharkhand.
          </p>
        </div>

        {/* Filters Panel */}
        <div className="bg-white rounded-2xl border border-slate-200/60 p-5 shadow-premium mb-10 flex flex-wrap gap-6 items-center justify-between">
          
          {/* City Filter */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider font-poppins mr-2">City:</span>
            {["All", "Deoghar", "Jamui", "Dhanbad"].map((city) => (
              <button
                key={city}
                onClick={() => handleFilterClick("city", city)}
                className={`text-xs font-bold px-3.5 py-1.5 rounded-lg border font-poppins transition-all cursor-pointer ${
                  selectedCity === city 
                    ? "bg-slate-900 border-slate-900 text-white" 
                    : "bg-white border-slate-200 hover:bg-slate-50 text-slate-600"
                }`}
              >
                {city}
              </button>
            ))}
          </div>

          {/* Project Type Filter */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider font-poppins mr-2">Sector:</span>
            {["All", "residential", "commercial", "institutional", "developer"].map((type) => (
              <button
                key={type}
                onClick={() => handleFilterClick("type", type)}
                className={`text-xs font-bold px-3.5 py-1.5 rounded-lg border font-poppins transition-all cursor-pointer capitalize ${
                  selectedType === type 
                    ? "bg-slate-900 border-slate-900 text-white" 
                    : "bg-white border-slate-200 hover:bg-slate-50 text-slate-600"
                }`}
              >
                {type === "developer" ? "Developer (B2B)" : type}
              </button>
            ))}
          </div>

        </div>

        {/* Projects Grid */}
        {filteredProjects.length === 0 ? (
          <div className="bg-white border border-slate-200/60 rounded-2xl p-12 text-center shadow-premium">
            <p className="text-slate-400 font-semibold">No projects match the selected filters. Please try other filters.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredProjects.map((p) => (
              <div 
                key={p.slug}
                className="bg-white rounded-2xl border border-slate-200/60 overflow-hidden hover:shadow-premium-lg transition-all duration-300 shadow-premium flex flex-col justify-between"
              >
                <div>
                  {/* Photo container */}
                  <div className="w-full aspect-video relative flex flex-col justify-between p-4 text-white overflow-hidden bg-slate-900">
                    <Image 
                      src={p.image}
                      alt={p.title}
                      fill
                      loading="lazy"
                      sizes="(max-w-768px) 100vw, 33vw"
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-slate-950/20 to-transparent z-10 pointer-events-none"></div>
                    
                    <div className="flex justify-between items-center w-full z-20 pointer-events-none">
                      <div className="bg-slate-950/70 backdrop-blur-xs border border-slate-800 text-[10px] font-bold px-2 py-0.5 rounded flex items-center gap-1 font-poppins">
                        <MapPin className="w-3 h-3 text-blue-400" />
                        <span>{p.city}</span>
                      </div>
                      
                      <div className="bg-blue-600 text-[9px] font-bold px-2 py-0.5 rounded capitalize font-poppins">
                        {p.clientType}
                      </div>
                    </div>

                    <div className="bg-slate-950/50 backdrop-blur-xs p-2 rounded border border-white/5 w-fit z-20 pointer-events-none">
                      <span className="text-[10px] text-slate-300 font-bold tracking-wide uppercase font-poppins block">Product Used</span>
                      <span className="text-xs font-bold text-white block mt-0.5 font-poppins">{p.product}</span>
                    </div>
                  </div>

                  <div className="p-5 flex flex-col gap-3">
                    <div className="flex items-center justify-between text-xs text-slate-400 font-semibold font-poppins">
                      <div className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-blue-600" />
                        <span>Year {p.year}</span>
                      </div>
                    </div>
                    <h3 className="font-bold text-lg text-slate-900 font-poppins mt-1">{p.title}</h3>
                    <p className="text-slate-500 text-xs sm:text-sm leading-relaxed">{p.desc}</p>
                  </div>
                </div>

                <div className="p-5 border-t border-slate-50 mt-auto">
                  <Link
                    href={`/projects/${p.slug}`}
                    className="bg-slate-50 hover:bg-slate-100 text-slate-800 font-bold py-2.5 w-full rounded-lg text-xs flex items-center justify-center gap-1.5 transition-colors font-poppins"
                  >
                    <span>View Project Case Study</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
}
