"use client";

import React, { useState, useEffect } from "react";
import { 
  Users, 
  Search, 
  MapPin, 
  Sparkles, 
  Download, 
  Calendar,
  Filter,
  Plus
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { logEvent } from "@/lib/analytics";

interface Lead {
  id: string;
  name: string;
  phone: string;
  city: string;
  product_category: string | null;
  product_type: string | null;
  quantity: number | null;
  stage: string;
  score: number;
  priority: string;
  source: string;
  created_at: string;
}

export default function LeadsTablePage() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [stageFilter, setStageFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");
  
  const supabase = createClient();

  useEffect(() => {
    fetchLeads();
  }, []);

  const fetchLeads = async () => {
    try {
      const { data, error } = await supabase
        .from("leads")
        .select("id, name, phone, city, product_category, product_type, quantity, stage, score, priority, source, created_at")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setLeads(data || []);
    } catch (err) {
      console.warn("Failed to fetch CRM leads list, using mock fallback:");
      setLeads([
        {
          id: "m-1",
          name: "Rajesh Kumar (Contractor)",
          phone: "+91 9234233892",
          city: "Deoghar",
          product_category: "uPVC Windows",
          product_type: "Sliding Windows",
          quantity: 65,
          stage: "new",
          score: 55,
          priority: "high",
          source: "quote_form",
          created_at: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString()
        },
        {
          id: "m-2",
          name: "Dr. Alok Sharan",
          phone: "+91 9887766554",
          city: "Jamui",
          product_category: "uPVC Doors",
          product_type: "French Doors",
          quantity: 4,
          stage: "contacted",
          score: 25,
          priority: "medium",
          source: "product_page_inline",
          created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
        },
        {
          id: "m-3",
          name: "Apex Mall Procurement",
          phone: "+91 8877665544",
          city: "Dhanbad",
          product_category: "Aluminium Windows & Doors",
          product_type: "Slim System Windows",
          quantity: 120,
          stage: "quote_sent",
          score: 65,
          priority: "high",
          source: "manual",
          created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
        }
      ]);
    }
  };

  const handleExportCsv = () => {
    logEvent("cta_click", "/admin/leads", { action: "export_leads_csv" });
    
    if (leads.length === 0) return;
    
    // Construct CSV content
    const headers = ["ID", "Name", "Phone", "City", "Category", "Type", "Qty", "Stage", "Score", "Priority", "Source", "Date"];
    const rows = leads.map((l) => [
      l.id,
      l.name,
      l.phone,
      l.city,
      l.product_category || "N/A",
      l.product_type || "N/A",
      l.quantity || 0,
      l.stage,
      l.score,
      l.priority,
      l.source,
      new Date(l.created_at).toLocaleDateString("en-IN")
    ]);
    
    const csvContent = 
      "data:text/csv;charset=utf-8," + 
      [headers.join(","), ...rows.map(e => e.map(val => `"${val}"`).join(","))].join("\n");
      
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `nicwin_leads_export_${new Date().toISOString().split("T")[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filteredLeads = leads.filter((l) => {
    const matchesSearch = 
      l.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
      l.city.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (l.product_category && l.product_category.toLowerCase().includes(searchTerm.toLowerCase()));
      
    const matchesStage = stageFilter === "All" || l.stage === stageFilter;
    const matchesPriority = priorityFilter === "All" || l.priority === priorityFilter;
    
    return matchesSearch && matchesStage && matchesPriority;
  });

  return (
    <div className="p-6 flex flex-col gap-6 text-left font-inter">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-5 rounded-2xl border border-slate-200/60 shadow-premium shrink-0">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-blue-50 text-blue-600 rounded-xl">
            <Users className="w-5 h-5" />
          </div>
          <div className="flex flex-col">
            <h2 className="text-xl font-black text-slate-900 font-poppins tracking-tight">Leads Database Manager</h2>
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider font-poppins mt-0.5">tabular search and csv exporter</span>
          </div>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <button
            onClick={handleExportCsv}
            className="bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs px-4 py-2.5 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer font-poppins shadow-sm"
          >
            <Download className="w-4 h-4" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Filters and Search toolbar */}
      <div className="bg-white rounded-2xl border border-slate-200/60 p-4 shadow-premium flex flex-wrap gap-4 items-center justify-between">
        
        {/* Search */}
        <div className="relative w-full sm:w-64">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-4 py-2 text-xs focus:outline-none focus:border-blue-600 focus:bg-white transition-all placeholder-slate-400"
            placeholder="Search leads name or city..."
          />
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
        </div>

        {/* Option Filters */}
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <div className="flex items-center gap-1.5">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-slate-500 font-semibold">Stage:</span>
            <select
              value={stageFilter}
              onChange={(e) => setStageFilter(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-lg px-2 py-1.5 focus:outline-none focus:border-blue-600"
            >
              <option value="All">All Stages</option>
              <option value="new">New</option>
              <option value="contacted">Contacted</option>
              <option value="quote_sent">Quote Sent</option>
              <option value="negotiation">Negotiation</option>
              <option value="won">Won</option>
              <option value="lost">Lost</option>
              <option value="on_hold">On Hold</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-slate-500 font-semibold">Priority:</span>
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-lg px-2 py-1.5 focus:outline-none focus:border-blue-600"
            >
              <option value="All">All Priorities</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>
        </div>

      </div>

      {/* Leads Table Card */}
      <div className="bg-white rounded-2xl border border-slate-200/60 shadow-premium overflow-hidden">
        <div className="overflow-x-auto">
          {filteredLeads.length === 0 ? (
            <div className="p-12 text-center text-slate-400 font-semibold text-xs">
              No leads match the filter criteria.
            </div>
          ) : (
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100 text-slate-400 font-bold uppercase tracking-wider text-[9px] font-poppins">
                  <th className="py-3 px-6">Lead Name</th>
                  <th className="py-3 px-6">Phone Number</th>
                  <th className="py-3 px-6">City</th>
                  <th className="py-3 px-6">Product Interest</th>
                  <th className="py-3 px-6">Creation Date</th>
                  <th className="py-3 px-6">Score</th>
                  <th className="py-3 px-6">Priority</th>
                  <th className="py-3 px-6 text-right">Stage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                {filteredLeads.map((lead) => (
                  <tr key={lead.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-3.5 px-6 font-bold text-slate-900">{lead.name}</td>
                    <td className="py-3.5 px-6 text-slate-500 font-semibold">{lead.phone}</td>
                    <td className="py-3.5 px-6 flex items-center gap-1 mt-0.5 text-slate-500">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>{lead.city}</span>
                    </td>
                    <td className="py-3.5 px-6">
                      {lead.product_category ? `${lead.product_category} (${lead.product_type || "General"})` : "Quick Enquiry"}
                    </td>
                    <td className="py-3.5 px-6 text-slate-400 font-normal">
                      {new Date(lead.created_at).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric"
                      })}
                    </td>
                    <td className="py-3.5 px-6">
                      <div className="flex items-center gap-1">
                        <Sparkles className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                        <span className="font-bold text-slate-800">{lead.score}</span>
                      </div>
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
