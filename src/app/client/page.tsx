"use client";

import React, { useState } from "react";
import { 
  Package, 
  Clock, 
  MapPin, 
  Download, 
  CheckCircle2, 
  MessageCircle, 
  AlertCircle,
  FileText,
  LifeBuoy,
  Plus
} from "lucide-react";
import { logEvent } from "@/lib/analytics";

interface Order {
  orderNumber: string;
  product: string;
  status: "confirmed" | "in_production" | "dispatched" | "installed";
  expectedDate: string;
  amount: number;
  pendingAmount: number;
  notes: string;
}

interface Inquiry {
  id: string;
  product: string;
  date: string;
  status: string;
  adminResponse: string | null;
}

export default function ClientPortalDashboard() {
  const [ticketSubject, setTicketSubject] = useState("");
  const [ticketMsg, setTicketMsg] = useState("");
  const [ticketSubmitted, setTicketSubmitted] = useState(false);

  const handleCtaClick = (label: string) => {
    logEvent("cta_click", "/client", { label, position: "client_portal" });
  };

  // Simulated orders
  const orders: Order[] = [
    {
      orderNumber: "NW-2026-8802",
      product: "Golden Oak uPVC Casement Windows (x22 Units)",
      status: "in_production",
      expectedDate: "June 15, 2026",
      amount: 245000.00,
      pendingAmount: 122500.00,
      notes: "Sash profiles cut. Awaiting lamination laminates and double glazed glass unit assembly."
    }
  ];

  // Simulated inquiries
  const inquiries: Inquiry[] = [
    {
      id: "i-102",
      product: "Golden Oak uPVC Casement Windows",
      date: "May 24, 2026",
      status: "converted",
      adminResponse: "Quotation sent and confirmed. Converted to Order NW-2026-8802."
    },
    {
      id: "i-98",
      product: "Exterior Security Steel Doors",
      date: "May 20, 2026",
      status: "in_review",
      adminResponse: "Measuring consultant visiting Deoghar site on May 28 for final dimensions verification."
    }
  ];

  const handleSupportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticketSubject || !ticketMsg) return;
    
    // Simulate support ticket creation
    logEvent("enquiry_start", "/client", { form_type: "client_support_ticket" });
    setTimeout(() => {
      setTicketSubmitted(true);
      setTicketSubject("");
      setTicketMsg("");
      logEvent("enquiry_submit", "/client", { form_type: "client_support_ticket" });
    }, 1000);
  };

  return (
    <div className="flex flex-col gap-6 text-left font-inter">
      
      {/* Welcome Banner */}
      <div className="bg-slate-900 text-white rounded-3xl p-6 md:p-8 border border-slate-800 shadow-premium flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
        <div className="flex flex-col gap-1">
          <span className="text-[10px] text-blue-400 font-bold uppercase tracking-widest font-poppins">NicWin Client Workspace</span>
          <h1 className="text-2xl font-black font-poppins tracking-tight mt-1">Hello, Sharan Villas!</h1>
          <p className="text-slate-400 text-xs">Manage active fenestration orders, invoices, and support tickets in one place.</p>
        </div>

        <a
          href="https://wa.me/919234233892?text=Hi%20NicWin%20Systems%2C%20I%20want%20to%20follow%20up%20on%20my%20order%20NW-2026-8802."
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => handleCtaClick("order_whatsapp")}
          className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-5 py-3 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer shadow-md font-poppins"
        >
          <MessageCircle className="w-4 h-4 fill-white shrink-0" />
          <span>Follow up on WhatsApp</span>
        </a>
      </div>

      {/* Orders Tracking Section */}
      <div className="bg-white rounded-3xl border border-slate-200/60 p-6 shadow-premium">
        <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold block mb-6 font-poppins">
          Active Fabrications & Orders Progress
        </span>

        {orders.map((order, idx) => (
          <div key={idx} className="flex flex-col gap-6">
            <div className="flex flex-wrap justify-between items-center gap-4 border-b border-slate-100 pb-4">
              <div className="flex flex-col">
                <span className="text-xs text-slate-400 font-bold uppercase font-poppins">Order Reference</span>
                <span className="text-base font-extrabold text-slate-900 mt-0.5 font-poppins">{order.orderNumber}</span>
              </div>
              <div className="flex flex-col text-right">
                <span className="text-xs text-slate-400 font-bold uppercase font-poppins">Expected Installation</span>
                <span className="text-xs font-bold text-blue-600 mt-0.5">{order.expectedDate}</span>
              </div>
            </div>

            {/* Timeline Progress Bar */}
            <div className="relative py-4">
              <div className="absolute top-[32px] left-8 right-8 h-1 bg-slate-150 -z-0"></div>
              {/* Progress fill */}
              <div className="absolute top-[32px] left-8 w-[33%] h-1 bg-blue-600 -z-0"></div>

              <div className="grid grid-cols-4 gap-2 relative z-10 text-center">
                {[
                  { s: "confirmed", name: "Confirmed" },
                  { s: "in_production", name: "In Production" },
                  { s: "dispatched", name: "Dispatched" },
                  { s: "installed", name: "Installed" }
                ].map((step, sIdx) => {
                  const stages = ["confirmed", "in_production", "dispatched", "installed"];
                  const currentIdx = stages.indexOf(order.status);
                  const stepIdx = stages.indexOf(step.s);
                  const isDone = stepIdx <= currentIdx;

                  return (
                    <div key={step.s} className="flex flex-col items-center gap-2">
                      <span className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border-4 ${
                        isDone 
                          ? "bg-blue-600 border-blue-100 text-white" 
                          : "bg-white border-slate-200 text-slate-400"
                      }`}>
                        {sIdx + 1}
                      </span>
                      <span className={`text-[10px] sm:text-xs font-bold font-poppins uppercase tracking-wider ${
                        isDone ? "text-slate-900" : "text-slate-400"
                      }`}>
                        {step.name}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Financials Summary */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-100 text-xs">
              <div className="flex flex-col gap-0.5">
                <span className="text-slate-400 font-semibold uppercase tracking-wider text-[9px]">Items description</span>
                <span className="font-bold text-slate-800 mt-0.5 truncate">{order.product}</span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="text-slate-400 font-semibold uppercase tracking-wider text-[9px]">Advance Collected</span>
                <span className="font-bold text-emerald-700 mt-0.5">₹{(order.amount - order.pendingAmount).toLocaleString("en-IN")}</span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="text-slate-400 font-semibold uppercase tracking-wider text-[9px]">Pending Amount</span>
                <span className="font-bold text-orange-600 mt-0.5">₹{order.pendingAmount.toLocaleString("en-IN")}</span>
              </div>
            </div>

            {/* Notes */}
            <div className="bg-blue-50/50 border border-blue-100 p-4 rounded-xl text-xs text-slate-600 text-left">
              <span className="font-bold text-slate-900 block mb-1">Production Log Update:</span>
              {order.notes}
            </div>

          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Col: Inquiries list & Document downloads */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          
          {/* Documents Tab */}
          <div className="bg-white rounded-3xl border border-slate-200/60 p-5 shadow-premium text-left">
            <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold block mb-4 font-poppins">
              Quotation, Tax Invoice & Warranty Docs
            </span>
            <div className="flex flex-col gap-2.5">
              {[
                { name: "Proforma Quotation Draft.pdf", size: "320 KB", type: "quotation" },
                { name: "First Advance Payment Challan.pdf", size: "150 KB", type: "receipt" }
              ].map((doc, idx) => (
                <div key={idx} className="flex justify-between items-center p-3 border border-slate-100 rounded-xl bg-slate-50/50 hover:bg-slate-50 transition-colors">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <FileText className="w-5 h-5 text-blue-600 shrink-0" />
                    <div className="flex flex-col min-w-0">
                      <span className="text-xs font-bold text-slate-800 truncate">{doc.name}</span>
                      <span className="text-[10px] text-slate-400 uppercase font-semibold">{doc.size} | {doc.type}</span>
                    </div>
                  </div>
                  
                  <button
                    onClick={() => handleCtaClick(`download_doc_${idx}`)}
                    className="p-2 rounded-lg bg-white border border-slate-200 text-slate-500 hover:text-slate-800 hover:border-slate-350 shadow-sm shrink-0 cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Past Inquiries */}
          <div className="bg-white rounded-3xl border border-slate-200/60 p-5 shadow-premium text-left">
            <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold block mb-4 font-poppins">
              My Enquiry & Quote Records
            </span>
            <div className="flex flex-col gap-3">
              {inquiries.map((inq) => (
                <div key={inq.id} className="bg-slate-50 p-4 border border-slate-100 rounded-2xl flex flex-col gap-2.5 text-xs text-slate-500">
                  <div className="flex justify-between items-center border-b border-slate-200/50 pb-2">
                    <span className="font-bold text-slate-800 text-sm font-poppins">{inq.product}</span>
                    <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase ${
                      inq.status === "converted" ? "bg-emerald-50 text-emerald-800" : "bg-blue-50 text-blue-800"
                    }`}>
                      {inq.status}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-[10px]">
                    <span>Submitted on: {inq.date}</span>
                    <span>Reference ID: {inq.id}</span>
                  </div>
                  {inq.adminResponse && (
                    <p className="bg-white border border-slate-100 p-2.5 rounded-lg text-xs text-slate-600 italic leading-relaxed mt-1">
                      “{inq.adminResponse}”
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Right Col: Raise Support Ticket Form */}
        <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-200/60 p-5 shadow-premium text-left">
          <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold block mb-4 font-poppins">
            Support Helpdesk
          </span>

          {ticketSubmitted ? (
            <div className="text-center py-8 flex flex-col items-center gap-3">
              <div className="w-10 h-10 bg-emerald-50 border border-emerald-100 rounded-full flex items-center justify-center text-emerald-600">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider font-poppins">Ticket Submitted</h4>
              <p className="text-slate-500 text-[11px] leading-relaxed">
                Your support request has been logged. Our Deoghar/Jamui engineers will respond within 4 hours.
              </p>
              <button
                onClick={() => setTicketSubmitted(false)}
                className="text-xs text-blue-600 hover:text-blue-700 font-bold transition-all font-poppins"
              >
                Log another issue
              </button>
            </div>
          ) : (
            <form onSubmit={handleSupportSubmit} className="flex flex-col gap-4">
              <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
                <LifeBuoy className="w-4 h-4 text-blue-600 shrink-0" />
                <span>Submit ticket directly to the service manager.</span>
              </div>
              
              <div>
                <label className="text-[10px] uppercase tracking-wider text-slate-500 font-bold block mb-1 font-poppins">
                  Subject *
                </label>
                <input
                  type="text"
                  required
                  value={ticketSubject}
                  onChange={(e) => setTicketSubject(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-blue-600 focus:bg-white"
                  placeholder="e.g. Balcony glass alignment issue"
                />
              </div>

              <div>
                <label className="text-[10px] uppercase tracking-wider text-slate-500 font-bold block mb-1 font-poppins">
                  Describe Problem *
                </label>
                <textarea
                  required
                  rows={3}
                  value={ticketMsg}
                  onChange={(e) => setTicketMsg(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs text-slate-800 focus:outline-none focus:border-blue-600 focus:bg-white font-inter"
                  placeholder="Provide height, sash location, or weather proofing queries..."
                ></textarea>
              </div>

              <button
                type="submit"
                className="bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs py-2.5 rounded-lg flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow"
              >
                <Plus className="w-4 h-4 shrink-0" />
                <span>Submit Support Ticket</span>
              </button>
            </form>
          )}
        </div>

      </div>

    </div>
  );
}
