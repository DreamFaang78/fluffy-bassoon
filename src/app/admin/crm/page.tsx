"use client";

import React, { useState, useEffect } from "react";
import { 
  GitFork, 
  Search, 
  MapPin, 
  Clock, 
  FileText, 
  Check, 
  X, 
  Plus, 
  Phone,
  PhoneCall, 
  MessageCircle, 
  Calendar,
  Sparkles,
  AlertCircle,
  Inbox
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { logEvent } from "@/lib/analytics";

interface Lead {
  id: string;
  name: string;
  phone: string;
  whatsapp: string | null;
  email: string | null;
  city: string;
  product_category: string | null;
  product_type: string | null;
  quantity: number | null;
  project_type: string | null;
  stage: string;
  score: number;
  priority: "low" | "medium" | "high";
  source: string;
  next_follow_up_at: string | null;
  created_at: string;
  message: string | null;
}

interface Note {
  id: string;
  note: string;
  created_at: string;
}

interface Log {
  id: string;
  channel: string;
  direction: string;
  summary: string;
  created_at: string;
}

const STAGES = [
  { key: "new", label: "New", color: "border-t-blue-500 text-blue-500 bg-blue-50/20" },
  { key: "contacted", label: "Contacted", color: "border-t-cyan-500 text-cyan-600 bg-cyan-50/20" },
  { key: "quote_sent", label: "Quote Sent", color: "border-t-amber-500 text-amber-600 bg-amber-50/20" },
  { key: "negotiation", label: "Negotiation", color: "border-t-orange-500 text-orange-600 bg-orange-50/20" },
  { key: "won", label: "Won", color: "border-t-emerald-500 text-emerald-600 bg-emerald-50/20" },
  { key: "lost", label: "Lost", color: "border-t-red-500 text-red-600 bg-red-50/20" },
  { key: "on_hold", label: "On Hold", color: "border-t-slate-500 text-slate-600 bg-slate-50/20" },
];

export default function CrmKanbanPage() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  
  // Drawer Tab States
  const [leadNotes, setLeadNotes] = useState<Note[]>([]);
  const [newNote, setNewNote] = useState("");
  const [commLogs, setCommLogs] = useState<Log[]>([]);
  const [logChannel, setLogChannel] = useState("call");
  const [logDirection, setLogDirection] = useState("outbound");
  const [logSummary, setLogSummary] = useState("");
  
  // Follow Up Scheduler States
  const [followUpDate, setFollowUpDate] = useState("");

  const supabase = createClient();

  useEffect(() => {
    fetchLeads();
    
    // Subscribe to real-time updates for leads table
    const subscription = supabase
      .channel("crm-leads-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "leads" },
        () => {
          fetchLeads();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(subscription);
    };
  }, []);

  const fetchLeads = async () => {
    try {
      const { data, error } = await supabase
        .from("leads")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setLeads(data || []);
    } catch (err) {
      console.warn("Failed to fetch CRM leads, using mock data:", err);
      // Fallback mocks
      setLeads([
        {
          id: "m-1",
          name: "Rajesh Kumar (Contractor)",
          phone: "+91 9234233892",
          whatsapp: "+91 9234233892",
          email: "rajesh@rkbuild.com",
          city: "Deoghar",
          product_category: "uPVC Windows",
          product_type: "Sliding Windows",
          quantity: 65,
          project_type: "builder",
          stage: "new",
          score: 55,
          priority: "high",
          source: "quote_form",
          next_follow_up_at: new Date(Date.now() + 4 * 60 * 60 * 1000).toISOString(),
          created_at: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
          message: "Need bulk pricing for 65 sliding windows for upcoming commercial project."
        },
        {
          id: "m-2",
          name: "Dr. Alok Sharan",
          phone: "+91 9887766554",
          whatsapp: null,
          email: null,
          city: "Jamui",
          product_category: "uPVC Doors",
          product_type: "French Doors",
          quantity: 4,
          project_type: "residential",
          stage: "contacted",
          score: 25,
          priority: "medium",
          source: "product_page_inline",
          next_follow_up_at: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(), // overdue!
          created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
          message: "Balcony door requirements. Need matching Golden Oak laminate finish."
        },
        {
          id: "m-3",
          name: "Apex Mall Procurement",
          phone: "+91 8877665544",
          whatsapp: "+91 8877665544",
          email: "procure@apex.com",
          city: "Dhanbad",
          product_category: "Aluminium Windows & Doors",
          product_type: "Slim System Windows",
          quantity: 120,
          project_type: "developer",
          stage: "quote_sent",
          score: 65,
          priority: "high",
          source: "manual",
          next_follow_up_at: null,
          created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
          message: "Large-span commercial window glazing requirements."
        }
      ]);
    }
  };

  const handleStageChange = async (leadId: string, newStage: string) => {
    logEvent("cta_click", "/admin/crm", { action: "update_lead_stage", leadId, newStage });
    
    // Optimistic UI update
    setLeads((prev) => 
      prev.map((l) => l.id === leadId ? { ...l, stage: newStage } : l)
    );

    try {
      const { error } = await supabase
        .from("leads")
        .update({ stage: newStage, updated_at: new Date().toISOString() })
        .eq("id", leadId);

      if (error) throw error;
    } catch (err) {
      console.error("Failed to update lead stage in DB:", err);
      fetchLeads(); // revert
    }
  };

  const handleCardClick = async (lead: Lead) => {
    setSelectedLead(lead);
    logEvent("cta_click", "/admin/crm", { action: "open_lead_details", leadId: lead.id });

    // Fetch notes and communications
    try {
      const { data: notes } = await supabase
        .from("lead_notes")
        .select("*")
        .eq("lead_id", lead.id)
        .order("created_at", { ascending: false });
      setLeadNotes(notes || []);

      const { data: logs } = await supabase
        .from("lead_communications")
        .select("*")
        .eq("lead_id", lead.id)
        .order("created_at", { ascending: false });
      setCommLogs(logs || []);
    } catch (err) {
      console.warn("Failed to load notes/logs, showing fallbacks.");
      setLeadNotes([
        { id: "n-1", note: "Called Rajesh. He is currently looking for a discount on bulk orders.", created_at: new Date().toISOString() }
      ]);
      setCommLogs([
        { id: "c-1", channel: "call", direction: "outbound", summary: "Initial introduction call. Rajesh is a regular civil contractor in Deoghar.", created_at: new Date().toISOString() }
      ]);
    }
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNote.trim() || !selectedLead) return;

    try {
      const { data, error } = await supabase
        .from("lead_notes")
        .insert({
          lead_id: selectedLead.id,
          note: newNote,
          type: "general"
        })
        .select()
        .single();

      if (error) throw error;
      setLeadNotes((prev) => [data, ...prev]);
      setNewNote("");
      logEvent("cta_click", "/admin/crm", { action: "add_lead_note" });
    } catch (err) {
      console.error("Failed to add note:", err);
      // Fallback local update
      setLeadNotes((prev) => [{ id: Math.random().toString(), note: newNote, created_at: new Date().toISOString() }, ...prev]);
      setNewNote("");
    }
  };

  const handleAddCommLog = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!logSummary.trim() || !selectedLead) return;

    try {
      const { data, error } = await supabase
        .from("lead_communications")
        .insert({
          lead_id: selectedLead.id,
          channel: logChannel,
          direction: logDirection,
          summary: logSummary
        })
        .select()
        .single();

      if (error) throw error;
      setCommLogs((prev) => [data, ...prev]);
      setLogSummary("");
      logEvent("cta_click", "/admin/crm", { action: "log_communication" });
    } catch (err) {
      console.error("Failed to log communication:", err);
      setCommLogs((prev) => [{ id: Math.random().toString(), channel: logChannel, direction: logDirection, summary: logSummary, created_at: new Date().toISOString() }, ...prev]);
      setLogSummary("");
    }
  };

  const handleSetFollowUp = async () => {
    if (!followUpDate || !selectedLead) return;

    try {
      const { error } = await supabase
        .from("leads")
        .update({ next_follow_up_at: new Date(followUpDate).toISOString() })
        .eq("id", selectedLead.id);

      if (error) throw error;
      setSelectedLead((prev) => prev ? { ...prev, next_follow_up_at: new Date(followUpDate).toISOString() } : null);
      setFollowUpDate("");
      alert("Follow-up date scheduled successfully!");
    } catch (err) {
      console.error("Failed to set follow up date:", err);
      setSelectedLead((prev) => prev ? { ...prev, next_follow_up_at: new Date(followUpDate).toISOString() } : null);
      setFollowUpDate("");
    }
  };

  // Drag-and-drop helpers
  const handleDragStart = (e: React.DragEvent, leadId: string) => {
    e.dataTransfer.setData("leadId", leadId);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent, targetStage: string) => {
    e.preventDefault();
    const leadId = e.dataTransfer.getData("leadId");
    if (leadId) {
      handleStageChange(leadId, targetStage);
    }
  };

  const filteredLeads = leads.filter((l) => 
    l.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    l.city.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (l.product_category && l.product_category.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="p-6 flex flex-col gap-6 text-left h-full overflow-hidden">
      
      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-5 rounded-2xl border border-slate-200/60 shadow-premium shrink-0">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-blue-50 text-blue-600 rounded-xl">
            <GitFork className="w-5 h-5" />
          </div>
          <div className="flex flex-col">
            <h2 className="text-xl font-black text-slate-900 font-poppins tracking-tight">CRM Kanban Pipeline</h2>
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider font-poppins mt-0.5">Drag sashes to progress stages</span>
          </div>
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-64">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-4 py-2 text-xs focus:outline-none focus:border-blue-600 focus:bg-white transition-all placeholder-slate-400"
            placeholder="Search leads, city, or product..."
          />
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
        </div>
      </div>

      {/* Kanban Scroll Board */}
      <div className="flex-1 flex gap-4 overflow-x-auto pb-4 items-stretch min-h-0 select-none">
        {STAGES.map((stage) => {
          const stageLeads = filteredLeads.filter((l) => l.stage === stage.key);
          
          return (
            <div
              key={stage.key}
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, stage.key)}
              className="w-[280px] bg-slate-100 rounded-2xl border border-slate-200/40 flex flex-col shrink-0 overflow-hidden"
            >
              {/* Column Header */}
              <div className={`px-4 py-3 border-t-4 ${stage.color} border-b border-slate-200 bg-white flex justify-between items-center shrink-0`}>
                <span className="text-xs font-extrabold font-poppins uppercase tracking-wider">{stage.label}</span>
                <span className="bg-slate-100 text-slate-600 text-[10px] font-extrabold px-2 py-0.5 rounded-full font-poppins">
                  {stageLeads.length}
                </span>
              </div>

              {/* Column Cards Container */}
              <div className="flex-1 p-3 overflow-y-auto flex flex-col gap-3">
                {stageLeads.map((lead) => {
                  // Check if follow-up is overdue
                  const isOverdue = 
                    lead.next_follow_up_at && 
                    new Date(lead.next_follow_up_at).getTime() < Date.now() &&
                    !["won", "lost"].includes(lead.stage);

                  return (
                    <div
                      key={lead.id}
                      draggable
                      onDragStart={(e) => handleDragStart(e, lead.id)}
                      onClick={() => handleCardClick(lead)}
                      className={`bg-white rounded-xl p-4 border transition-all duration-200 cursor-grab hover:shadow-premium hover:-translate-y-0.5 ${
                        isOverdue 
                          ? "border-red-400 shadow-[0_0_8px_rgba(239,68,68,0.08)] bg-red-50/5" 
                          : "border-slate-200/80"
                      }`}
                    >
                      <div className="flex justify-between items-start gap-2">
                        <span className="font-bold text-slate-800 text-[13px] leading-tight block truncate font-poppins">
                          {lead.name}
                        </span>
                        
                        <span className={`text-[9px] font-extrabold tracking-wider uppercase px-1.5 py-0.5 rounded shrink-0 ${
                          lead.priority === "high" ? "bg-red-50 text-red-600 border border-red-100" :
                          lead.priority === "medium" ? "bg-amber-50 text-amber-600 border border-amber-100" :
                          "bg-slate-100 text-slate-500"
                        }`}>
                          {lead.priority}
                        </span>
                      </div>

                      <div className="flex items-center gap-1 mt-2 text-[11px] text-slate-400 font-semibold font-poppins">
                        <MapPin className="w-3.5 h-3.5" />
                        <span>{lead.city}</span>
                      </div>

                      <div className="text-[11px] text-slate-600 mt-2 font-medium">
                        {lead.product_category || "Quick Enquiry"} {lead.quantity ? `(x${lead.quantity})` : ""}
                      </div>

                      {/* Score Indicator */}
                      <div className="flex justify-between items-center mt-3 pt-3 border-t border-slate-100 text-[10px] text-slate-400">
                        <div className="flex items-center gap-1">
                          <Sparkles className="w-3.5 h-3.5 text-blue-500" />
                          <span className="font-bold text-slate-600">Score: {lead.score}</span>
                        </div>
                        
                        {lead.next_follow_up_at && (
                          <div className={`flex items-center gap-1 font-bold ${isOverdue ? "text-red-500" : "text-slate-400"}`}>
                            <Clock className="w-3.5 h-3.5" />
                            <span>{isOverdue ? "Overdue" : "Scheduled"}</span>
                          </div>
                        )}
                      </div>

                      {/* Mobile Movement Buttons (Visible on mobile only for easy touch layout) */}
                      <div className="md:hidden flex gap-2 mt-3 pt-3 border-t border-slate-100">
                        <select
                          value={lead.stage}
                          onChange={(e) => handleStageChange(lead.id, e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 rounded p-1 text-[10px] focus:outline-none"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {STAGES.map((s) => (
                            <option key={s.key} value={s.key}>{s.label}</option>
                          ))}
                        </select>
                      </div>

                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Details Slide-in Drawer Modal */}
      {selectedLead && (
        <div 
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex justify-end"
          onClick={() => setSelectedLead(null)}
        >
          <div 
            className="w-full max-w-2xl bg-white h-full flex flex-col justify-between shadow-2xl p-6 overflow-y-auto animate-fade-up"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Drawer Header */}
            <div>
              <div className="flex justify-between items-start gap-4 mb-6">
                <div className="flex flex-col gap-1.5 text-left">
                  <div className="flex items-center gap-2">
                    <span className="bg-blue-50 border border-blue-100 text-blue-600 text-[10px] font-black py-0.5 px-2 rounded-full uppercase font-poppins">
                      Lead ID: {selectedLead.id.substring(0, 8)}
                    </span>
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider font-poppins">
                      Source: {selectedLead.source.replace("_", " ")}
                    </span>
                  </div>
                  <h3 className="text-2xl font-black text-slate-900 font-poppins tracking-tight mt-1">
                    {selectedLead.name}
                  </h3>
                </div>
                <button 
                  onClick={() => setSelectedLead(null)}
                  className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-50 cursor-pointer"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              {/* Grid content */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs text-left border-b border-slate-100 pb-6 mb-6">
                <div className="flex flex-col gap-2">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block font-poppins">Contact Info</span>
                  <div className="flex flex-col gap-1.5 font-semibold">
                    <span className="flex items-center gap-1.5 text-slate-700">
                      <Phone className="w-4 h-4 text-slate-400" />
                      <span>{selectedLead.phone}</span>
                    </span>
                    {selectedLead.email && (
                      <span className="flex items-center gap-1.5 text-slate-700">
                        <Inbox className="w-4 h-4 text-slate-400" />
                        <span className="truncate">{selectedLead.email}</span>
                      </span>
                    )}
                    <span className="flex items-center gap-1.5 text-slate-700">
                      <MapPin className="w-4 h-4 text-slate-400" />
                      <span>{selectedLead.city}</span>
                    </span>
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block font-poppins">Specifications Interest</span>
                  <div className="flex flex-col gap-1 font-semibold text-slate-800">
                    <div>Category: <span className="font-bold text-slate-950">{selectedLead.product_category || "General"}</span></div>
                    <div>Type: <span className="font-bold text-slate-950">{selectedLead.product_type || "N/A"}</span></div>
                    <div>Quantity: <span className="font-bold text-slate-950">{selectedLead.quantity || "N/A"} Units</span></div>
                    <div>Project Sector: <span className="font-bold text-slate-950 capitalize">{selectedLead.project_type || "N/A"}</span></div>
                  </div>
                </div>
              </div>

              {/* Message Box */}
              {selectedLead.message && (
                <div className="bg-slate-50 border border-slate-200/50 p-4 rounded-xl text-xs text-slate-600 mb-6 text-left leading-relaxed">
                  <span className="font-bold text-slate-850 block mb-1">Customer Message:</span>
                  “{selectedLead.message}”
                </div>
              )}

              {/* Follow up Date Scheduler */}
              <div className="bg-slate-50 rounded-xl p-4 border border-slate-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                <div className="flex flex-col gap-1 text-left">
                  <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider font-poppins">Set Next Follow-Up</span>
                  {selectedLead.next_follow_up_at ? (
                    <span className="text-xs font-bold text-slate-800 flex items-center gap-1 mt-0.5">
                      <Calendar className="w-4 h-4 text-blue-500" />
                      <span>{new Date(selectedLead.next_follow_up_at).toLocaleString("en-IN")}</span>
                    </span>
                  ) : (
                    <span className="text-xs text-slate-400 font-semibold mt-0.5">No schedule set.</span>
                  )}
                </div>

                <div className="flex gap-2">
                  <input
                    type="datetime-local"
                    value={followUpDate}
                    onChange={(e) => setFollowUpDate(e.target.value)}
                    className="bg-white border border-slate-200 rounded px-2.5 py-1.5 text-xs focus:outline-none"
                  />
                  <button
                    onClick={handleSetFollowUp}
                    className="bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs px-4 py-2 rounded transition-colors cursor-pointer"
                  >
                    Set
                  </button>
                </div>
              </div>

              {/* Notes & Communications logs Tabs layout */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                
                {/* Notes List */}
                <div className="flex flex-col gap-4 text-left">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block font-poppins border-b border-slate-100 pb-2">
                    Internal Notes ({leadNotes.length})
                  </span>
                  
                  {/* Note Creator Form */}
                  <form onSubmit={handleAddNote} className="flex gap-2 shrink-0">
                    <input
                      type="text"
                      value={newNote}
                      onChange={(e) => setNewNote(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs focus:outline-none focus:bg-white"
                      placeholder="Add note..."
                    />
                    <button 
                      type="submit"
                      className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-3 py-1.5 rounded-lg text-xs transition-colors cursor-pointer"
                    >
                      Add
                    </button>
                  </form>

                  {/* Notes Feed */}
                  <div className="flex flex-col gap-2 max-h-[160px] overflow-y-auto pr-1">
                    {leadNotes.map((note) => (
                      <div key={note.id} className="bg-slate-50 p-2.5 rounded border border-slate-100 text-xs">
                        <p className="text-slate-700 font-semibold leading-normal">{note.note}</p>
                        <span className="text-[9px] text-slate-400 block mt-1">
                          {new Date(note.created_at).toLocaleDateString("en-IN")}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Comm Logs list */}
                <div className="flex flex-col gap-4 text-left">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block font-poppins border-b border-slate-100 pb-2">
                    Communication History ({commLogs.length})
                  </span>

                  {/* Log Creator Form */}
                  <form onSubmit={handleAddCommLog} className="flex flex-col gap-2 bg-slate-50 p-3 rounded-lg border border-slate-100 shrink-0">
                    <div className="grid grid-cols-2 gap-2 text-[10px]">
                      <select
                        value={logChannel}
                        onChange={(e) => setLogChannel(e.target.value)}
                        className="bg-white border border-slate-200 rounded p-1"
                      >
                        <option value="call">Phone Call</option>
                        <option value="whatsapp">WhatsApp</option>
                        <option value="email">Email</option>
                        <option value="meeting">In-Person Meeting</option>
                      </select>
                      <select
                        value={logDirection}
                        onChange={(e) => setLogDirection(e.target.value)}
                        className="bg-white border border-slate-200 rounded p-1"
                      >
                        <option value="outbound">Outbound</option>
                        <option value="inbound">Inbound</option>
                      </select>
                    </div>

                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={logSummary}
                        onChange={(e) => setLogSummary(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded px-2.5 py-1 text-xs focus:outline-none"
                        placeholder="Log summary..."
                      />
                      <button 
                        type="submit"
                        className="bg-slate-900 hover:bg-slate-800 text-white font-bold px-3 py-1 rounded text-xs transition-colors cursor-pointer"
                      >
                        Log
                      </button>
                    </div>
                  </form>

                  {/* Logs Feed */}
                  <div className="flex flex-col gap-2 max-h-[160px] overflow-y-auto pr-1">
                    {commLogs.map((log) => (
                      <div key={log.id} className="bg-slate-50 p-2.5 rounded border border-slate-100 text-xs">
                        <div className="flex justify-between items-center font-bold text-slate-800 mb-0.5">
                          <span className="capitalize">{log.channel} ({log.direction})</span>
                          <span className="text-[9px] text-slate-400 font-normal">
                            {new Date(log.created_at).toLocaleDateString("en-IN")}
                          </span>
                        </div>
                        <p className="text-slate-500 text-[11px] leading-relaxed mt-0.5">{log.summary}</p>
                      </div>
                    ))}
                  </div>

                </div>

              </div>

            </div>

            {/* Quick Actions Panel */}
            <div className="mt-8 pt-4 border-t border-slate-100 flex flex-wrap gap-2 shrink-0">
              <a
                href={`tel:${selectedLead.phone}`}
                onClick={() => logEvent("call_click", "/admin/crm", { number: selectedLead.phone, source: "crm_drawer" })}
                className="bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs px-4 py-2.5 rounded-lg flex items-center gap-1.5 transition-all shadow-sm cursor-pointer"
              >
                <PhoneCall className="w-4 h-4 shrink-0" />
                <span>Call Client</span>
              </a>
              <a
                href={`https://wa.me/${selectedLead.phone.replace(/[^0-9]/g, "")}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => logEvent("whatsapp_click", "/admin/crm", { number: selectedLead.phone, source: "crm_drawer" })}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-4 py-2.5 rounded-lg flex items-center gap-1.5 transition-all shadow-sm cursor-pointer"
              >
                <MessageCircle className="w-4 h-4 fill-white shrink-0" />
                <span>WhatsApp chat</span>
              </a>

              {/* Status conversions */}
              <div className="flex items-center gap-1.5 ml-auto text-xs font-bold text-slate-500 font-poppins">
                <span>Move to:</span>
                <select
                  value={selectedLead.stage}
                  onChange={(e) => handleStageChange(selectedLead!.id, e.target.value)}
                  className="bg-slate-100 border border-slate-200 rounded px-2 py-1 text-slate-700 cursor-pointer"
                >
                  {STAGES.map((s) => (
                    <option key={s.key} value={s.key}>{s.label}</option>
                  ))}
                </select>
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
