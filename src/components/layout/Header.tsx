"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { 
  Phone, 
  Menu, 
  X, 
  Home, 
  Grid, 
  FileText, 
  MessageSquare, 
  ChevronRight, 
  ExternalLink 
} from "lucide-react";
import { cn } from "@/lib/utils";
import { logEvent } from "@/lib/analytics";

interface NavItem {
  label: string;
  href: string;
  icon?: React.ReactNode;
}

export default function Header() {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const pathname = usePathname();

  const navItems: NavItem[] = [
    { label: "Home", href: "/", icon: <Home className="w-5 h-5" /> },
    { label: "About", href: "/about", icon: <ChevronRight className="w-5 h-5" /> },
    { label: "Products", href: "/products", icon: <Grid className="w-5 h-5" /> },
    { label: "Projects", href: "/projects", icon: <ChevronRight className="w-5 h-5" /> },
    { label: "Blog", href: "/blog", icon: <FileText className="w-5 h-5" /> },
    { label: "Contact", href: "/contact", icon: <MessageSquare className="w-5 h-5" /> },
  ];

  // Handle scroll detection for header background transition
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close drawer on path change
  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  const handlePhoneClick = () => {
    logEvent("call_click", pathname, { number: "+919234233892", source: "header" });
  };

  const handleWhatsAppClick = () => {
    logEvent("whatsapp_click", pathname, { number: "+919234233892", source: "header" });
  };

  const handleCtaClick = (label: string) => {
    logEvent("cta_click", pathname, { label, position: "header" });
  };

  return (
    <>
      {/* 1. Mobile Top Mini-Bar: Click-to-call & WhatsApp (visible on mobile only) */}
      <div className="md:hidden w-full bg-slate-900 text-white text-[10px] sm:text-xs py-2 px-4 flex justify-between items-center z-50 sticky top-0 border-b border-slate-800">
        <a 
          href="tel:+919234233892" 
          onClick={handlePhoneClick}
          className="flex items-center gap-1.5 hover:text-blue-400 transition-colors font-medium"
        >
          <Phone className="w-3.5 h-3.5 text-blue-400 fill-blue-400" />
          <span>Call: +91 92342 33892</span>
        </a>
        <a 
          href="https://wa.me/919234233892?text=Hi%20NicWin%2C%20mujhe%20uPVC%20windows%2Fdoors%20ke%20liye%20factory%20direct%20quote%20chahiye.%20Please%20details%20share%20karein." 
          target="_blank" 
          rel="noopener noreferrer"
          onClick={handleWhatsAppClick}
          className="flex items-center gap-1.5 hover:text-emerald-400 transition-colors font-medium"
        >
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          <span className="text-emerald-400">WhatsApp Par Estimate Paayein</span>
        </a>
      </div>

      {/* 2. Primary Navigation Header */}
      <header
        className={cn(
          "w-full z-40 transition-all duration-300 border-b border-transparent",
          // Sticky positions: on mobile offset by top bar height
          "sticky md:top-0 top-[37px]",
          isScrolled 
            ? "bg-white/95 backdrop-blur-md shadow-md border-slate-100 py-3" 
            : "bg-white/80 backdrop-blur-sm py-4 md:py-5"
        )}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center">
          {/* Logo */}
          <Link 
            href="/" 
            onClick={() => handleCtaClick("logo")}
            className="flex items-center gap-2"
          >
            <div className="relative h-10 w-24 md:h-12 md:w-32">
              <Image 
                src="/nicwin_logo_exact_embedded.svg" 
                alt="NicWin Windows & Doors" 
                fill 
                priority 
                className="object-contain object-left" 
              />
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-6 lg:gap-8">
            {navItems.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className={cn(
                  "text-[15px] font-semibold font-inter transition-all duration-200 relative py-1 hover:text-blue-600",
                  pathname === item.href 
                    ? "text-blue-600 after:absolute after:bottom-0 after:left-0 after:w-full after:h-0.5 after:bg-blue-600" 
                    : "text-slate-600"
                )}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Desktop Buttons */}
          <div className="hidden md:flex items-center gap-4">
            <a
              href="tel:+919234233892"
              onClick={handlePhoneClick}
              className="flex items-center gap-2 text-[15px] font-bold text-slate-800 hover:text-blue-600 transition-colors font-inter"
            >
              <Phone className="w-4 h-4 text-blue-600" />
              <span>+91-9234233892</span>
            </a>
            <Link
              href="/get-quote"
              onClick={() => handleCtaClick("get_quote")}
              className="bg-orange-600 hover:bg-orange-700 text-white font-bold px-5 py-2.5 rounded-lg shadow-sm hover:shadow transition-all duration-200 text-sm font-poppins"
            >
              Free Factory Quote Lein
            </Link>
          </div>

          {/* Mobile Actions */}
          <div className="flex md:hidden items-center gap-2">
            <a
              href="tel:+919234233892"
              onClick={handlePhoneClick}
              className="p-1.5 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors"
              aria-label="Call Sales"
            >
              <Phone className="w-4 h-4" />
            </a>
            <Link
              href="/get-quote"
              onClick={() => handleCtaClick("mobile_header_quote")}
              className="bg-orange-600 text-white text-[11px] font-bold px-2.5 py-1.5 rounded-lg shadow-sm hover:bg-orange-700 transition-colors font-poppins"
            >
              Free Quote
            </Link>
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-1.5 rounded-lg text-slate-600 hover:text-slate-900 focus:outline-none"
              aria-label="Toggle menu"
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </header>

      {/* 3. Mobile Slide-out Menu Drawer */}
      <div
        className={cn(
          "fixed inset-0 z-50 md:hidden bg-slate-900/40 backdrop-blur-sm transition-opacity duration-300",
          isOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        )}
        onClick={() => setIsOpen(false)}
      >
        <div
          className={cn(
            "fixed right-0 top-0 bottom-0 w-[280px] bg-white shadow-2xl p-6 flex flex-col justify-between transition-transform duration-300 ease-out z-50",
            isOpen ? "translate-x-0" : "translate-x-full"
          )}
          onClick={(e) => e.stopPropagation()}
        >
          <div>
            <div className="flex justify-between items-center mb-8">
              <div className="relative h-10 w-24">
                <Image 
                  src="/nicwin_logo_exact_embedded.svg" 
                  alt="NicWin Windows & Doors" 
                  fill 
                  priority 
                  className="object-contain object-left" 
                />
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1 rounded-lg text-slate-600 hover:text-slate-900"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <nav className="flex flex-col gap-4">
              {navItems.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  className={cn(
                    "flex items-center justify-between py-2 text-[16px] font-semibold font-inter transition-colors",
                    pathname === item.href ? "text-blue-600" : "text-slate-700 hover:text-blue-600"
                  )}
                >
                  <span>{item.label}</span>
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                </Link>
              ))}
            </nav>
          </div>

          <div className="flex flex-col gap-4 mt-auto">
            <a
              href="tel:+919234233892"
              onClick={handlePhoneClick}
              className="flex items-center justify-center gap-2 w-full border border-slate-200 hover:bg-slate-50 text-slate-800 font-bold py-3 rounded-lg text-sm font-inter transition-all"
            >
              <Phone className="w-4 h-4 text-blue-600" />
              <span>Call: +91 9234233892</span>
            </a>
            <Link
              href="/get-quote"
              onClick={() => handleCtaClick("mobile_drawer_get_quote")}
              className="flex items-center justify-center bg-orange-600 hover:bg-orange-700 text-white font-bold py-3 rounded-lg text-sm font-poppins transition-all shadow-md"
            >
              Free Factory Quote Lein
            </Link>
            <Link
              href="/client/login"
              className="flex items-center justify-center gap-1 text-xs text-slate-500 hover:text-blue-600 transition-colors font-medium font-inter mt-2"
            >
              <span>Client Portal Login</span>
              <ExternalLink className="w-3 h-3" />
            </Link>
          </div>
        </div>
      </div>

      {/* 4. Mobile Sticky Bottom Navigation (Sticky to screen bottom on mobile only) */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-md border-t border-slate-100 py-1.5 px-6 flex justify-between items-center z-45 shadow-[0_-4px_12px_rgba(0,0,0,0.05)]">
        <Link 
          href="/" 
          onClick={() => handleCtaClick("bottom_nav_home")}
          className={cn(
            "flex flex-col items-center gap-0.5 transition-colors",
            pathname === "/" ? "text-blue-600" : "text-slate-500 hover:text-blue-600"
          )}
        >
          <Home className="w-5.5 h-5.5" />
          <span className="text-[10px] font-semibold font-inter">Home</span>
        </Link>
        <Link 
          href="/products" 
          onClick={() => handleCtaClick("bottom_nav_products")}
          className={cn(
            "flex flex-col items-center gap-0.5 transition-colors",
            pathname.startsWith("/products") ? "text-blue-600" : "text-slate-500 hover:text-blue-600"
          )}
        >
          <Grid className="w-5.5 h-5.5" />
          <span className="text-[10px] font-semibold font-inter">Products</span>
        </Link>
        <Link 
          href="/get-quote" 
          onClick={() => handleCtaClick("bottom_nav_quote")}
          className={cn(
            "flex flex-col items-center gap-0.5 transition-colors",
            pathname === "/get-quote" ? "text-blue-600" : "text-slate-500 hover:text-blue-600"
          )}
        >
          <div className="w-11 h-11 bg-orange-600 text-white rounded-full flex items-center justify-center shadow-lg -mt-5 border-4 border-white hover:bg-orange-700 transition-transform hover:scale-105 active:scale-95">
            <span className="font-bold text-xs font-poppins">Quote</span>
          </div>
          <span className="text-[10px] font-semibold font-inter mt-0.5">Free Quote</span>
        </Link>
        <Link 
          href="/contact" 
          onClick={() => handleCtaClick("bottom_nav_contact")}
          className={cn(
            "flex flex-col items-center gap-0.5 transition-colors",
            pathname === "/contact" ? "text-blue-600" : "text-slate-500 hover:text-blue-600"
          )}
        >
          <MessageSquare className="w-5.5 h-5.5" />
          <span className="text-[10px] font-semibold font-inter">Contact</span>
        </Link>
      </div>
    </>
  );
}
