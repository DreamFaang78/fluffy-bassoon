"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  Mail, 
  Phone, 
  MapPin, 
  ChevronRight, 
  Key 
} from "lucide-react";
import { logEvent } from "@/lib/analytics";

export default function Footer() {
  const pathname = usePathname();
  const currentYear = new Date().getFullYear();

  const handleLinkClick = (label: string, destination: string) => {
    logEvent("cta_click", pathname, { label: `footer_${label}`, destination });
  };

  const handleSocialClick = (platform: string) => {
    logEvent("cta_click", pathname, { label: `social_${platform}`, platform });
  };

  return (
    <footer className="bg-slate-950 text-slate-300 pt-16 pb-24 md:pb-12 border-t border-slate-900 font-inter">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        
        {/* Column 1: Company Profile */}
        <div className="flex flex-col gap-4">
          <Link href="/" className="flex flex-col">
            <span className="text-2xl font-extrabold tracking-tight text-white font-poppins">
              NIC<span className="text-blue-500">WIN</span>
            </span>
            <span className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold -mt-1">
              Windows & Door Systems
            </span>
          </Link>
          <p className="text-slate-400 text-sm leading-relaxed mt-2">
            Deoghar factory se direct high-quality uPVC windows, uPVC doors, aluminium systems aur steel doors — builders, contractors, architects, institutions aur premium homes ke liye.
          </p>
          <div className="flex gap-4 mt-2">
            <a 
              href="https://facebook.com" 
              target="_blank" 
              rel="noopener noreferrer" 
              onClick={() => handleSocialClick("facebook")}
              className="p-2 rounded-lg bg-slate-900 hover:bg-blue-600 hover:text-white transition-all text-slate-400"
              aria-label="Facebook"
            >
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                <path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1V12h3v3h-3v6.8c4.56-.93 8-4.96 8-9.8z"/>
              </svg>
            </a>
            <a 
              href="https://instagram.com" 
              target="_blank" 
              rel="noopener noreferrer" 
              onClick={() => handleSocialClick("instagram")}
              className="p-2 rounded-lg bg-slate-900 hover:bg-pink-600 hover:text-white transition-all text-slate-400"
              aria-label="Instagram"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
                <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
              </svg>
            </a>
            <a 
              href="https://youtube.com" 
              target="_blank" 
              rel="noopener noreferrer" 
              onClick={() => handleSocialClick("youtube")}
              className="p-2 rounded-lg bg-slate-900 hover:bg-red-600 hover:text-white transition-all text-slate-400"
              aria-label="Youtube"
            >
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                <path d="M23.498 6.163a3.003 3.003 0 0 0-2.11-2.108C19.524 3.545 12 3.545 12 3.545s-7.525 0-9.388.51a3.003 3.003 0 0 0-2.11 2.108C0 8.029 0 12 0 12s0 3.971.502 5.837a3.003 3.003 0 0 0 2.11 2.108c1.863.51 9.388.51 9.388.51s7.525 0 9.388-.51a3.003 3.003 0 0 0 2.11-2.108c.502-1.866.502-5.837.502-5.837s0-3.971-.502-5.837zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
              </svg>
            </a>
          </div>
        </div>

        {/* Column 2: Product Ranges */}
        <div>
          <h3 className="text-white font-bold text-base mb-6 font-poppins tracking-wide">
            Hamare Products
          </h3>
          <ul className="flex flex-col gap-3.5 text-sm">
            {[
              { name: "uPVC Windows", href: "/products/upvc-windows" },
              { name: "uPVC Doors", href: "/products/upvc-doors" },
              { name: "Aluminium Systems", href: "/products/aluminium-windows-doors" },
              { name: "Steel Doors", href: "/products/steel-doors" },
              { name: "Colours & Finishes", href: "/colours" },
            ].map((item) => (
              <li key={item.name}>
                <Link 
                  href={item.href}
                  onClick={() => handleLinkClick(item.name, item.href)}
                  className="hover:text-blue-400 transition-colors flex items-center gap-1.5 text-slate-400 group"
                >
                  <ChevronRight className="w-3.5 h-3.5 text-slate-600 group-hover:text-blue-400 transition-colors" />
                  <span>{item.name}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Column 3: Contact & Locations */}
        <div>
          <h3 className="text-white font-bold text-base mb-6 font-poppins tracking-wide">
            Contact Karein
          </h3>
          <ul className="flex flex-col gap-4 text-sm">
            <li className="flex gap-3">
              <Phone className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
              <div className="flex flex-col">
                <a 
                  href="tel:+919234233892" 
                  onClick={() => handleLinkClick("phone", "tel:+919234233892")}
                  className="hover:text-white font-semibold transition-colors"
                >
                  +91-9234233892
                </a>
                <span className="text-[11px] text-slate-500">Factory / Sales Office</span>
              </div>
            </li>
            <li className="flex gap-3">
              <Mail className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
              <a 
                href="mailto:info@nicwinsystems.com" 
                onClick={() => handleLinkClick("email", "mailto:info@nicwinsystems.com")}
                className="hover:text-white transition-colors"
              >
                info@nicwinsystems.com
              </a>
            </li>
            <li className="flex gap-3">
              <MapPin className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
              <div className="flex flex-col gap-2.5">
                <div>
                  <span className="text-xs font-bold text-white uppercase tracking-wider block mb-0.5">Deoghar Factory</span>
                  <p className="text-xs text-slate-400 leading-normal">
                    Industrial Area, Deoghar, Jharkhand - 814112
                  </p>
                </div>
                <div>
                  <span className="text-xs font-bold text-white uppercase tracking-wider block mb-0.5">Jamui Branch</span>
                  <p className="text-xs text-slate-400 leading-normal">
                    Jamui Town, Bihar - 811307
                  </p>
                </div>
              </div>
            </li>
          </ul>
        </div>

        {/* Column 4: Quick Help & Location Links */}
        <div>
          <h3 className="text-white font-bold text-base mb-6 font-poppins tracking-wide">
            Region Quick Links
          </h3>
          <ul className="flex flex-col gap-3 text-xs mb-6">
            <li>
              <Link 
                href="/upvc-windows-deoghar"
                onClick={() => handleLinkClick("deoghar_seo", "/upvc-windows-deoghar")}
                className="hover:text-blue-400 transition-colors text-slate-400 flex items-center gap-1"
              >
                <ChevronRight className="w-3 h-3 text-slate-600" />
                <span>uPVC Windows in Deoghar</span>
              </Link>
            </li>
            <li>
              <Link 
                href="/upvc-doors-jamui"
                onClick={() => handleLinkClick("jamui_seo", "/upvc-doors-jamui")}
                className="hover:text-blue-400 transition-colors text-slate-400 flex items-center gap-1"
              >
                <ChevronRight className="w-3 h-3 text-slate-600" />
                <span>uPVC Doors in Jamui</span>
              </Link>
            </li>
            <li>
              <Link 
                href="/aluminium-windows-dhanbad"
                onClick={() => handleLinkClick("dhanbad_seo", "/aluminium-windows-dhanbad")}
                className="hover:text-blue-400 transition-colors text-slate-400 flex items-center gap-1"
              >
                <ChevronRight className="w-3 h-3 text-slate-600" />
                <span>Aluminium Windows in Dhanbad</span>
              </Link>
            </li>
          </ul>

          <h3 className="text-white font-bold text-xs uppercase tracking-wider mb-3 font-poppins">
            Access Portal
          </h3>
          <Link
            href="/admin/login"
            onClick={() => handleLinkClick("admin_portal", "/admin/login")}
            className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-blue-400 transition-colors font-medium"
          >
            <Key className="w-3.5 h-3.5" />
            <span>Admin Control Panel</span>
          </Link>
        </div>

      </div>

      {/* Divider */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 my-10 border-t border-slate-900"></div>

      {/* Bottom Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-6 text-sm text-slate-500">
        <div className="flex flex-col gap-1 items-center md:items-start text-center md:text-left">
          <span>&copy; {currentYear} NicWin Systems. All rights reserved.</span>
          <span className="text-xs text-slate-600 font-poppins tracking-wider uppercase font-semibold">
            “Hamesha Behtar ki Talash Mein”
          </span>
        </div>
        
        <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-xs">
          <Link 
            href="/privacy-policy" 
            onClick={() => handleLinkClick("privacy", "/privacy-policy")}
            className="hover:text-slate-300 transition-colors"
          >
            Privacy Policy
          </Link>
          <Link 
            href="/terms" 
            onClick={() => handleLinkClick("terms", "/terms")}
            className="hover:text-slate-300 transition-colors"
          >
            Terms of Use
          </Link>
          <Link 
            href="/cookie-policy" 
            onClick={() => handleLinkClick("cookie_policy", "/cookie-policy")}
            className="hover:text-slate-300 transition-colors"
          >
            Cookie Policy
          </Link>
        </div>
      </div>
    </footer>
  );
}
