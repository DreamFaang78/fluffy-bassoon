"use client";

import React from "react";
import Link from "next/link";
import { 
  Users, 
  GitFork, 
  Inbox, 
  TrendingUp, 
  AlertCircle, 
  FileCheck, 
  Download, 
  Plus, 
  ChevronRight,
  Phone,
  MapPin,
  Clock,
  Sparkles
} from "lucide-react";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell,
  AreaChart,
  Area
} from "recharts";
import { logEvent } from "@/lib/analytics";

interface DashboardProps {
  stats: {
    totalLeads: number;
    newLeads: number;
    pendingFollowUps: number;
    wonLeads: number;
    inquiries: number;
    downloads: number;
    highPriority: number;
  };
  recentLeads: any[];
}

export default function DashboardOverview({ stats, recentLeads }: DashboardProps) {
  
  const handleQuickAction = (action: string) => {
    logEvent("cta_click", "/admin", { action: `quick_action_${action}` });
  };

  // Mock data for Charts representation (will showcase premium B2B trends)
  const statusData = [
    { name: "New", value: stats.newLeads || 4, color: "#2E86C1" },
    { name: "Contacted", value: 3, color: "#5D6D7E" },
    { name: "Quote Sent", value: 5, color: "#E67E22" },
    { name: "Negotiation", value: 2, color: "#F39C12" },
    { name: "Won", value: stats.wonLeads || 3, color: "#1E8449" },
    { name: "On Hold", value: 1, color: "#7F8C8D" }
  ];

  const cityData = [
    { name: "Deoghar", Leads: 12, Won: 4 },
    { name: "Jamui", Leads: 8, Won: 3 },
    { name: "Dhanbad", Leads: 6, Won: 2 },
    { name: "Patna", Leads: 4, Won: 1 }
  ];

  const viewsData = [
    { day: "Mon", Views: 120, Leads: 2 },
    { day: "Tue", Views: 150, Leads: 4 },
    { day: "Wed", Views: 210, Leads: 5 },
    { day: "Thu", Views: 180, Leads: 3 },
    { day: "Fri", Views: 250, Leads: 6 },
    { day: "Sat", Views: 190, Leads: 3 },
    { day: "Sun", Views: 220, Leads: 5 }
  ];

  return (
    <div className="p-6 flex flex-col gap-6 text-left">
      
      {/* Welcome Banner */}
      <div className="bg-slate-900 text-white rounded-3xl p-6 md:p-8 border border-slate-800 shadow-premium flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative overflow-hidden">
        {/* Abstract shapes */}
        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-blue-600/10 rounded-l-full blur-3xl pointer-events-none"></div>
        
        <div className="flex flex-col gap-1.5 relative z-10">
          <div className="flex items-center gap-2 text-xs font-bold text-blue-400 uppercase tracking-widest font-poppins">
            <Sparkles className="w-4 h-4" />
            <span>NICWIN CONTROL SYSTEM</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold font-poppins tracking-tight">
            Welcome back, Admin Panel!
          </h2>
          <p className="text-slate-400 text-xs sm:text-sm">
            Here is your uPVC & Aluminium window systems enquiry updates and CRM pipeline status.
          </p>
        </div>

        <Link
          href="/admin/crm"
          onClick={() => handleQuickAction("view_pipeline")}
          className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-5 py-3 rounded-lg shadow-md transition-colors shrink-0 font-poppins flex items-center gap-1.5"
        >
          <span>Open CRM Pipeline</span>
          <ChevronRight className="w-4 h-4" />
        </Link>
      </div>

      {/* KPI Stats Widgets Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { 
            label: "Total Leads", 
            value: stats.totalLeads || 15, 
            sub: "Inquiry forms & Quote requests",
            icon: <Users className="w-5 h-5 text-blue-600" />,
            bg: "bg-blue-50/50"
          },
          { 
            label: "Pending Follow-ups", 
            value: stats.pendingFollowUps || 2, 
            sub: "Schedule call reminders",
            icon: <Clock className="w-5 h-5 text-orange-600 animate-pulse" />,
            bg: "bg-orange-50/50"
          },
          { 
            label: "Won Deals (Month)", 
            value: stats.wonLeads || 3, 
            sub: "Converted client orders",
            icon: <FileCheck className="w-5 h-5 text-emerald-600" />,
            bg: "bg-emerald-50/50"
          },
          { 
            label: "Catalogue Magnet", 
            value: stats.downloads || 6, 
            sub: "Leads via catalogue download",
            icon: <Download className="w-5 h-5 text-purple-600" />,
            bg: "bg-purple-50/50"
          }
        ].map((item, idx) => (
          <div key={idx} className="bg-white rounded-2xl border border-slate-200/60 p-5 shadow-premium flex items-start gap-4">
            <div className={`p-2.5 rounded-xl ${item.bg} shrink-0`}>
              {item.icon}
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="text-slate-400 font-bold uppercase tracking-wider text-[9px] font-poppins">
                {item.label}
              </span>
              <span className="text-2xl font-extrabold text-slate-900 tracking-tight font-poppins">
                {item.value}
              </span>
              <span className="text-[10px] text-slate-500 font-medium leading-none mt-0.5">
                {item.sub}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Action Shortcuts Panel */}
      <div className="bg-white rounded-2xl border border-slate-200/60 p-5 shadow-premium">
        <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold block mb-4 font-poppins">
          Quick Action Shortcuts
        </span>
        <div className="flex flex-wrap gap-3">
          {[
            { label: "New Lead", href: "/admin/leads?action=add", icon: <Plus className="w-4 h-4" /> },
            { label: "Add Product Specs", href: "/admin/products?action=add", icon: <Plus className="w-4 h-4" /> },
            { label: "Upload Case Study", href: "/admin/projects?action=add", icon: <Plus className="w-4 h-4" /> },
            { label: "Write Blog Article", href: "/admin/blog?action=add", icon: <Plus className="w-4 h-4" /> },
            { label: "Approve Review", href: "/admin/testimonials", icon: <FileCheck className="w-4 h-4" /> },
          ].map((action, idx) => (
            <Link
              key={idx}
              href={action.href}
              onClick={() => handleQuickAction(action.label)}
              className="bg-slate-50 hover:bg-slate-100 border border-slate-200/60 text-slate-800 font-bold text-xs px-4 py-2.5 rounded-lg flex items-center gap-1.5 transition-all font-poppins shadow-sm"
            >
              {action.icon}
              <span>{action.label}</span>
            </Link>
          ))}
        </div>
      </div>

      {/* Analytics Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Lead Status Distribution (Pie Chart) */}
        <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200/60 p-5 shadow-premium flex flex-col">
          <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold block mb-6 font-poppins">
            CRM Stage Distribution
          </span>
          <div className="w-full h-[220px] flex items-center justify-center relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => [`${value} Leads`, "Stage"]} />
              </PieChart>
            </ResponsiveContainer>
            
            {/* Center Summary */}
            <div className="absolute flex flex-col items-center justify-center">
              <span className="text-2xl font-black text-slate-900 tracking-tight font-poppins">
                {stats.totalLeads || 15}
              </span>
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest font-poppins">
                Leads
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 mt-4 text-[11px] font-semibold">
            {statusData.map((item, idx) => (
              <div key={idx} className="flex items-center gap-1.5 text-slate-600">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }}></span>
                <span className="truncate">{item.name} ({item.value})</span>
              </div>
            ))}
          </div>
        </div>

        {/* Leads by Target City (Bar Chart) */}
        <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200/60 p-5 shadow-premium flex flex-col">
          <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold block mb-6 font-poppins">
            Inquiries and Wins by Regional Cities
          </span>
          <div className="w-full h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={cityData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" fontSize={11} fontWeight="bold" stroke="#94a3b8" />
                <YAxis fontSize={11} stroke="#94a3b8" />
                <Tooltip />
                <Bar dataKey="Leads" fill="#2E86C1" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Won" fill="#1E8449" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* Traffic vs Conversion trend (Area Chart) */}
      <div className="bg-white rounded-2xl border border-slate-200/60 p-5 shadow-premium">
        <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold block mb-6 font-poppins">
          Weekly Visitor Views & Lead Conversions
        </span>
        <div className="w-full h-[220px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={viewsData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorViews" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2E86C1" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="#2E86C1" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="day" fontSize={11} fontWeight="bold" stroke="#94a3b8" />
              <YAxis fontSize={11} stroke="#94a3b8" />
              <Tooltip />
              <Area type="monotone" dataKey="Views" stroke="#2E86C1" fillOpacity={1} fill="url(#colorViews)" strokeWidth={2.5} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Leads Table */}
      <div className="bg-white rounded-2xl border border-slate-200/60 shadow-premium overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-white">
          <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold font-poppins">
            Recent Enquiries (Last 10 Leads)
          </span>
          <Link 
            href="/admin/leads"
            className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-0.5"
          >
            <span>View All Leads</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          {recentLeads.length === 0 ? (
            <div className="p-8 text-center text-slate-400 text-xs">
              No leads received yet. Launch campaigns or submit the quote form to see records.
            </div>
          ) : (
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100 text-slate-400 font-bold uppercase tracking-wider text-[9px] font-poppins">
                  <th className="py-3 px-6">Name</th>
                  <th className="py-3 px-6">City</th>
                  <th className="py-3 px-6">Interest</th>
                  <th className="py-3 px-6">Source</th>
                  <th className="py-3 px-6">Date</th>
                  <th className="py-3 px-6">Priority</th>
                  <th className="py-3 px-6 text-right">Stage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {recentLeads.map((lead) => (
                  <tr key={lead.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-3.5 px-6 font-bold text-slate-900">{lead.name}</td>
                    <td className="py-3.5 px-6 flex items-center gap-1 mt-0.5 text-slate-500">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>{lead.city}</span>
                    </td>
                    <td className="py-3.5 px-6 text-slate-700">
                      {lead.product_category ? `${lead.product_category} (${lead.product_type || "General"})` : "Quick Enquiry"}
                    </td>
                    <td className="py-3.5 px-6 capitalize text-slate-500">{lead.source.replace("_", " ")}</td>
                    <td className="py-3.5 px-6 text-slate-400 font-normal">
                      {new Date(lead.created_at).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit"
                      })}
                    </td>
                    <td className="py-3.5 px-6">
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold tracking-wider uppercase ${
                        lead.priority === "high" ? "bg-red-50 text-red-700 border border-red-100" :
                        lead.priority === "medium" ? "bg-amber-50 text-amber-700 border border-amber-100" :
                        "bg-slate-100 text-slate-600"
                      }`}>
                        {lead.priority}
                      </span>
                    </td>
                    <td className="py-3.5 px-6 text-right">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                        lead.stage === "new" ? "bg-blue-50 text-blue-800" :
                        lead.stage === "won" ? "bg-emerald-50 text-emerald-800" :
                        lead.stage === "lost" ? "bg-red-50 text-red-800" :
                        "bg-slate-100 text-slate-700"
                      }`}>
                        {lead.stage}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

    </div>
  );
}
