import React from "react";
import Link from "next/link";
import Image from "next/image";
import { redirect } from "next/navigation";
import { 
  FolderIcon, 
  HelpCircle, 
  Home, 
  LogOut, 
  MessageSquare, 
  Package, 
  User 
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";

export default async function ClientPortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  let profile = { name: "Client Panel", role: "client" };

  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (user) {
      const { data: userProfile } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single();
      
      if (userProfile && userProfile.role === "client") {
        profile = userProfile;
      }
    }
  } catch (err) {
    console.warn("Client layout auth check failed, compiling with mock client profile.");
  }

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-inter text-left">
      
      {/* Sidebar (Desktop visible) */}
      <aside className="w-[240px] bg-slate-900 text-slate-350 border-r border-slate-800 flex flex-col justify-between shrink-0 hidden md:flex">
        <div className="flex flex-col overflow-y-auto">
          {/* Branding */}
          <div className="p-6 border-b border-slate-800 flex flex-col gap-2">
            <div className="relative h-10 w-24">
              <Image 
                src="/nicwin_logo_exact_embedded.svg" 
                alt="NicWin Systems Client Portal" 
                fill 
                priority 
                className="object-contain brightness-0 invert object-left" 
              />
            </div>
            <span className="text-[10px] uppercase tracking-widest text-slate-500 font-bold">
              Client Portal
            </span>
          </div>

          {/* Nav */}
          <nav className="p-4 flex flex-col gap-1.5">
            <Link 
              href="/client"
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-bold font-poppins hover:bg-slate-800 hover:text-white transition-colors text-white"
            >
              <Home className="w-4 h-4 text-blue-500" />
              <span>Portal Home</span>
            </Link>
            <Link 
              href="/products"
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-semibold font-poppins hover:bg-slate-800 hover:text-white transition-colors"
            >
              <Package className="w-4 h-4 text-slate-400" />
              <span>Catalog Swatches</span>
            </Link>
          </nav>
        </div>

        {/* Footer info */}
        <div className="p-4 border-t border-slate-800 shrink-0 flex flex-col gap-3">
          <div className="bg-slate-800/40 rounded-xl p-3">
            <span className="text-[9px] font-bold text-slate-500 uppercase block">Signed in client</span>
            <span className="text-xs font-bold text-white block mt-0.5">{profile.name}</span>
          </div>
          <Link
            href="/"
            className="flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold text-red-400 hover:bg-red-950/20 hover:text-red-300 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Exit Portal</span>
          </Link>
        </div>
      </aside>

      {/* Main panel */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="bg-white border-b border-slate-200 py-3 px-6 flex justify-between items-center shadow-sm shrink-0">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-widest font-poppins">
            Client Hub
          </span>
          <div className="flex items-center gap-3">
            <Link 
              href="/"
              className="text-xs text-blue-600 hover:text-blue-700 font-bold font-poppins"
            >
              Go to public site
            </Link>
          </div>
        </header>

        {/* Scroll area */}
        <main className="flex-1 overflow-y-auto p-6 bg-slate-50">
          {children}
        </main>
      </div>

    </div>
  );
}
