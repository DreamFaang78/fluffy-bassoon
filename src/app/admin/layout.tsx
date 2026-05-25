import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { 
  LayoutDashboard, 
  Users, 
  GitFork, 
  Inbox, 
  FolderLock, 
  Settings, 
  LogOut, 
  Bell, 
  Key, 
  Award,
  Grid,
  FileText,
  UserCheck,
  Briefcase
} from "lucide-react";
import { headers } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import AdminSidebarClient from "./AdminSidebarClient";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const headersList = await headers();
  const pathname = headersList.get("x-pathname") || "";

  // Bypass auth checks on the login page to avoid redirect loops
  if (pathname === "/admin/login") {
    return <>{children}</>;
  }

  const supabase = await createClient();
  
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/admin/login");
  }

  // Fetch admin profile
  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (
    !profile ||
    (profile.role !== "super_admin" && profile.role !== "staff_admin")
  ) {
    redirect("/");
  }

  return (
    <div className="flex h-screen bg-slate-100 overflow-hidden font-inter">
      {/* Sidebar Navigation */}
      <AdminSidebarClient profile={profile} />

      {/* Main Panel Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Admin Header */}
        <header className="bg-white border-b border-slate-200 py-3 px-6 flex justify-between items-center shadow-sm shrink-0">
          <div className="flex items-center gap-3">
            {/* Mobile Sidebar menu toggle is rendered inside AdminSidebarClient */}
            <span className="text-slate-400 font-semibold text-xs tracking-wider uppercase hidden sm:inline">
              Control Panel
            </span>
          </div>

          <div className="flex items-center gap-4">
            {/* Notifications Alert */}
            <button className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-50 relative">
              <Bell className="w-5 h-5" />
              <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 border-2 border-white rounded-full"></span>
            </button>

            {/* Profile Brief */}
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-xs uppercase shadow-sm">
                {profile.name ? profile.name[0] : "A"}
              </div>
              <div className="hidden sm:flex flex-col text-left">
                <span className="text-xs font-bold text-slate-800">{profile.name}</span>
                <span className="text-[10px] text-slate-400 font-semibold capitalize">{profile.role.replace("_", " ")}</span>
              </div>
            </div>
          </div>
        </header>

        {/* Scrollable Dashboard View */}
        <main className="flex-1 overflow-y-auto bg-slate-50">
          {children}
        </main>
      </div>
    </div>
  );
}
