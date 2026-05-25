"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { 
  LayoutDashboard, 
  Users, 
  GitFork, 
  Inbox, 
  FolderLock, 
  Settings, 
  LogOut, 
  Menu, 
  X, 
  UserCheck, 
  Briefcase, 
  Grid, 
  Award, 
  FileText,
  MessageSquare
} from "lucide-react";
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";

interface SidebarProps {
  profile: {
    name: string | null;
    email: string | null;
    role: string;
  };
}

export default function AdminSidebarClient({ profile }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const menuItems = [
    { label: "Overview", href: "/admin", icon: <LayoutDashboard className="w-4 h-4" /> },
    { label: "Leads Manager", href: "/admin/leads", icon: <Users className="w-4 h-4" /> },
    { label: "CRM Kanban", href: "/admin/crm", icon: <GitFork className="w-4 h-4" /> },
    { label: "General Inquiries", href: "/admin/inquiries", icon: <Inbox className="w-4 h-4" /> },
    { label: "Clients List", href: "/admin/clients", icon: <UserCheck className="w-4 h-4" /> },
    { label: "Client Orders", href: "/admin/orders", icon: <Briefcase className="w-4 h-4" /> },
    { label: "Documents", href: "/admin/documents", icon: <FolderLock className="w-4 h-4" /> },
    { label: "Products Catalog", href: "/admin/products", icon: <Grid className="w-4 h-4" /> },
    { label: "Projects Portfolio", href: "/admin/projects", icon: <Award className="w-4 h-4" /> },
    { label: "Blog CMS", href: "/admin/blog", icon: <FileText className="w-4 h-4" /> },
    { label: "Testimonials", href: "/admin/testimonials", icon: <MessageSquare className="w-4 h-4" /> },
    { label: "Settings", href: "/admin/settings", icon: <Settings className="w-4 h-4" /> },
  ];

  const handleLogout = async () => {
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
      router.push("/admin/login");
    } catch (err) {
      console.error("Logout failed:", err);
    }
  };

  return (
    <>
      {/* Mobile Hamburger menu toggle */}
      <div className="lg:hidden fixed top-3 left-4 z-50">
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="p-1.5 rounded-lg bg-slate-900 text-white shadow-md focus:outline-none cursor-pointer"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Sidebar Navigation */}
      <aside
        className={cn(
          "w-[260px] bg-slate-950 text-slate-400 border-r border-slate-900 flex flex-col justify-between shrink-0 h-full transition-all duration-300 z-40",
          "fixed lg:static top-0 bottom-0 left-0",
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      >
        <div className="flex flex-col overflow-y-auto flex-1">
          {/* Logo Brand */}
          <div className="py-6 px-6 border-b border-slate-900 flex flex-col items-start shrink-0 gap-2">
            <div className="relative h-10 w-24">
              <Image 
                src="/nicwin_logo_exact_embedded.svg" 
                alt="NicWin Control Console" 
                fill 
                priority 
                className="object-contain brightness-0 invert object-left" 
              />
            </div>
            <span className="text-[9px] uppercase tracking-widest text-slate-600 font-bold">
              Control Console
            </span>
          </div>

          {/* Navigation Links */}
          <nav className="flex-1 py-6 px-4 flex flex-col gap-1">
            {menuItems.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-semibold font-poppins transition-colors",
                  pathname === item.href 
                    ? "bg-blue-600 text-white font-bold" 
                    : "hover:bg-slate-900 hover:text-white"
                )}
              >
                {item.icon}
                <span>{item.label}</span>
              </Link>
            ))}
          </nav>
        </div>

        {/* Footer Admin Actions */}
        <div className="p-4 border-t border-slate-900 shrink-0">
          <div className="bg-slate-900/60 rounded-xl p-3 mb-3 text-left">
            <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wide block">Signed in as</span>
            <span className="text-xs font-bold text-white truncate block mt-0.5">{profile.name}</span>
            <span className="text-[9px] text-slate-500 block mt-0.5 truncate">{profile.email}</span>
          </div>

          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold text-red-400 hover:bg-red-950/20 hover:text-red-300 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout Account</span>
          </button>
        </div>
      </aside>

      {/* Mobile Dark Overlay background */}
      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/40 backdrop-blur-xs z-30"
          onClick={() => setMobileOpen(false)}
        ></div>
      )}
    </>
  );
}
