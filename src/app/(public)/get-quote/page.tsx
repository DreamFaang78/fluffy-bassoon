"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { 
  ArrowLeft, 
  ArrowRight, 
  Check, 
  CheckCircle2, 
  FileCheck, 
  Mail, 
  MessageCircle, 
  Phone, 
  Building,
  MapPin
} from "lucide-react";
import { logEvent } from "@/lib/analytics";
import { createClient } from "@/lib/supabase/client";

export default function GetQuotePage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  // Form state
  const [form, setForm] = useState({
    // Step 1: Personal / Company
    name: "",
    phone: "",
    whatsapp: "",
    email: "",
    company: "",
    designation: "",
    
    // Step 2: Product info
    category: "",
    productType: "",
    colourPreference: "Classic White",
    quantity: 1,
    catalogueRequired: false,
    
    // Step 3: Project Location
    projectType: "residential",
    projectName: "",
    city: "",
    district: "",
    state: "Bihar",
    pinCode: "",
    expectedTimeline: "Within 1 Month",
    message: "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  // 1. Load partial data from localStorage on mount
  useEffect(() => {
    const savedData = localStorage.getItem("nicwin_partial_quote_form");
    if (savedData) {
      try {
        setForm((prev) => ({ ...prev, ...JSON.parse(savedData) }));
      } catch (err) {
        console.warn("Error reading cached form data:", err);
      }
    }
    logEvent("enquiry_start", "/get-quote", { form_type: "get_quote" });
  }, []);

  // 2. Save partial data to localStorage on form updates
  const updateForm = (updates: Partial<typeof form>) => {
    const updatedForm = { ...form, ...updates };
    setForm(updatedForm);
    localStorage.setItem("nicwin_partial_quote_form", JSON.stringify(updatedForm));
  };

  // Validate step 1
  const validateStep1 = () => {
    const newErrors: Record<string, string> = {};
    if (!form.name.trim()) newErrors.name = "Name is required";
    
    const phoneTrim = form.phone.trim();
    if (!phoneTrim) {
      newErrors.phone = "Phone number is required";
    } else if (phoneTrim.length < 10) {
      newErrors.phone = "Enter a valid phone number";
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Validate step 2
  const validateStep2 = () => {
    const newErrors: Record<string, string> = {};
    if (!form.category) newErrors.category = "Please select a product category";
    if (!form.productType) newErrors.productType = "Please select a product type";
    if (form.quantity < 1) newErrors.quantity = "Quantity must be at least 1";
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Validate step 3
  const validateStep3 = () => {
    const newErrors: Record<string, string> = {};
    if (!form.city.trim()) newErrors.city = "City is required";
    if (!form.pinCode.trim()) {
      newErrors.pinCode = "PIN code is required";
    } else if (form.pinCode.trim().length !== 6) {
      newErrors.pinCode = "PIN code must be exactly 6 digits";
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    let isValid = false;
    if (step === 1) isValid = validateStep1();
    if (step === 2) isValid = validateStep2();
    if (step === 3) isValid = validateStep3();

    if (isValid) {
      setStep((prev) => prev + 1);
      logEvent("cta_click", "/get-quote", { label: `quote_next_step_${step}` });
    }
  };

  const handleBack = () => {
    setStep((prev) => prev - 1);
    logEvent("cta_click", "/get-quote", { label: `quote_prev_step_${step}` });
  };

  // Calculate Lead Score & Priority
  const calculateLeadScoreAndPriority = () => {
    let score = 0;
    
    // 1. Complete form with optional details (email, company, designation, message, district, project name): +10
    const hasOptional = 
      form.email.trim() && 
      form.company.trim() && 
      form.designation.trim() && 
      form.message.trim() && 
      form.district.trim() && 
      form.projectName.trim();
    if (hasOptional) score += 10;
    
    // 2. Bulk quantity 50+ units: +20
    if (form.quantity >= 50) score += 20;
    
    // 3. Project type developer/builder/contractor: +15
    const isB2B = ["builder", "contractor", "developer"].includes(form.projectType);
    if (isB2B) score += 15;
    
    // 4. Target cities (Deoghar/Jamui/Dhanbad): +10
    const isTargetCity = ["deoghar", "jamui", "dhanbad"].includes(form.city.trim().toLowerCase());
    if (isTargetCity) score += 10;
    
    // 5. Downloaded/requested catalogue: +5
    if (form.catalogueRequired) score += 5;

    // Default weights
    score += 10; // completed basic steps

    let priority: "low" | "medium" | "high" = "low";
    if (score >= 40) priority = "high";
    else if (score >= 20) priority = "medium";

    return { score, priority };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const { score, priority } = calculateLeadScoreAndPriority();

    try {
      const supabase = createClient();
      
      const { data: lead, error } = await supabase.from("leads").insert({
        name: form.name,
        phone: form.phone,
        whatsapp: form.whatsapp || null,
        email: form.email || null,
        company: form.company || null,
        designation: form.designation || null,
        category_id: null, // placeholder
        product_category: form.category,
        product_type: form.productType,
        colour_preference: form.colourPreference,
        quantity: form.quantity,
        project_type: form.projectType,
        project_name: form.projectName || null,
        city: form.city,
        district: form.district || null,
        state: form.state,
        pin_code: form.pinCode,
        expected_timeline: form.expectedTimeline,
        message: form.message || null,
        stage: "new",
        score: score,
        priority: priority,
        source: "quote_form",
        page_url: "/get-quote",
      }).select().single();

      if (error) throw error;

      // Log success event
      logEvent("enquiry_submit", "/get-quote", { form_type: "get_quote", lead_id: lead.id });
      
      // Clear cache on success
      localStorage.removeItem("nicwin_partial_quote_form");
      setSubmitted(true);
    } catch (err) {
      console.error("Failed to submit quote lead:", err);
      alert("Submission failed. We have saved your entries locally. Please try submitting again.");
    } finally {
      setLoading(false);
    }
  };

  const handleWhatsAppFallback = () => {
    logEvent("whatsapp_click", "/get-quote", { source: "quote_fallback" });
    const text = `Hi NicWin Systems, I want to get a quote. Name: ${form.name}, Phone: ${form.phone}, Product: ${form.category} (${form.productType}), Quantity: ${form.quantity}, Location: ${form.city}, PIN: ${form.pinCode}.`;
    const encodedText = encodeURIComponent(text);
    window.open(`https://wa.me/919234233892?text=${encodedText}`, "_blank");
  };

  return (
    <div className="w-full bg-slate-50 py-16 px-4 sm:px-6 lg:px-8 font-inter">
      <div className="max-w-3xl mx-auto">
        
        {/* Header */}
        <div className="text-center flex flex-col gap-3 mb-10">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 font-poppins">
            Get Free Quote — Bilkul Free!
          </h1>
          <p className="text-slate-600 text-sm sm:text-base max-w-lg mx-auto">
            Fill in your project requirements step-by-step. Get response from our estimators within 2 hours.
          </p>
        </div>

        {submitted ? (
          <div className="bg-white rounded-2xl border border-slate-200/60 p-8 md:p-12 text-center shadow-premium flex flex-col items-center gap-6">
            <div className="w-16 h-16 bg-emerald-50 border border-emerald-100 rounded-full flex items-center justify-center text-emerald-600">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            
            <div className="flex flex-col gap-2">
              <h2 className="text-2xl font-bold text-slate-900 font-poppins">
                Aapka inquiry mil gaya!
              </h2>
              <p className="text-slate-500 text-sm max-w-md mx-auto leading-relaxed">
                Thank you for submitting your quote request. Our sales engineer will calculate the dimensions and call you back within 2 hours.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 mt-4">
              <button
                onClick={() => router.push("/")}
                className="bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs px-5 py-3 rounded-lg transition-colors cursor-pointer font-poppins"
              >
                Go to Homepage
              </button>
              <button
                onClick={handleWhatsAppFallback}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-5 py-3 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer font-poppins"
              >
                <MessageCircle className="w-4 h-4 fill-white" />
                <span>Follow up on WhatsApp</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200/60 shadow-premium overflow-hidden">
            
            {/* Step Progress Indicators */}
            <div className="bg-slate-900 px-6 py-4 flex items-center justify-between text-xs text-slate-400 font-semibold border-b border-slate-800">
              {[
                { s: 1, name: "Personal Info" },
                { s: 2, name: "Product Specs" },
                { s: 3, name: "Project Site" },
                { s: 4, name: "Confirmation" }
              ].map((item) => (
                <div 
                  key={item.s} 
                  className={`flex items-center gap-2 ${step >= item.s ? "text-white" : ""}`}
                >
                  <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                    step > item.s 
                      ? "bg-blue-600 text-white" 
                      : step === item.s 
                        ? "bg-blue-500 text-white animate-pulse" 
                        : "bg-slate-800 text-slate-500"
                  }`}>
                    {step > item.s ? <Check className="w-3 h-3" /> : item.s}
                  </span>
                  <span className="hidden sm:inline font-poppins">{item.name}</span>
                </div>
              ))}
            </div>

            {/* Form Frame */}
            <div className="p-6 md:p-8">
              
              {/* STEP 1: Personal / Company Info */}
              {step === 1 && (
                <div className="flex flex-col gap-4 animate-fade-up">
                  <h3 className="text-base font-bold text-slate-900 font-poppins pb-2 border-b border-slate-100 flex items-center gap-2">
                    <Building className="w-4 h-4 text-blue-600" />
                    <span>Step 1: Contact & Organization Details</span>
                  </h3>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-[10px] uppercase tracking-wider text-slate-500 font-bold block mb-1 font-poppins">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        value={form.name}
                        onChange={(e) => updateForm({ name: e.target.value })}
                        className={`w-full bg-white border rounded-lg px-3.5 py-2.5 text-xs focus:outline-none ${
                          errors.name ? "border-red-500 focus:border-red-500" : "border-slate-200 focus:border-blue-600"
                        }`}
                        placeholder="e.g. Ramesh Singh"
                      />
                      {errors.name && <span className="text-[10px] text-red-500 mt-1 block font-semibold">{errors.name}</span>}
                    </div>

                    <div>
                      <label className="text-[10px] uppercase tracking-wider text-slate-500 font-bold block mb-1 font-poppins">
                        Phone Number *
                      </label>
                      <input
                        type="tel"
                        value={form.phone}
                        onChange={(e) => updateForm({ phone: e.target.value })}
                        className={`w-full bg-white border rounded-lg px-3.5 py-2.5 text-xs focus:outline-none ${
                          errors.phone ? "border-red-500 focus:border-red-500" : "border-slate-200 focus:border-blue-600"
                        }`}
                        placeholder="e.g. +91 9988776655"
                      />
                      {errors.phone && <span className="text-[10px] text-red-500 mt-1 block font-semibold">{errors.phone}</span>}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-[10px] uppercase tracking-wider text-slate-500 font-bold block mb-1 font-poppins">
                        WhatsApp Number (Optional)
                      </label>
                      <input
                        type="tel"
                        value={form.whatsapp}
                        onChange={(e) => updateForm({ whatsapp: e.target.value })}
                        className="w-full bg-white border border-slate-200 rounded-lg px-3.5 py-2.5 text-xs focus:outline-none focus:border-blue-600"
                        placeholder="Leave empty if same as phone"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] uppercase tracking-wider text-slate-500 font-bold block mb-1 font-poppins">
                        Email Address (Optional)
                      </label>
                      <input
                        type="email"
                        value={form.email}
                        onChange={(e) => updateForm({ email: e.target.value })}
                        className="w-full bg-white border border-slate-200 rounded-lg px-3.5 py-2.5 text-xs focus:outline-none focus:border-blue-600"
                        placeholder="e.g. ramesh@builders.com"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-[10px] uppercase tracking-wider text-slate-500 font-bold block mb-1 font-poppins">
                        Company / Builder Firm Name (Optional)
                      </label>
                      <input
                        type="text"
                        value={form.company}
                        onChange={(e) => updateForm({ company: e.target.value })}
                        className="w-full bg-white border border-slate-200 rounded-lg px-3.5 py-2.5 text-xs focus:outline-none focus:border-blue-600"
                        placeholder="e.g. Singh Homes Pvt Ltd"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] uppercase tracking-wider text-slate-500 font-bold block mb-1 font-poppins">
                        Designation / Role (Optional)
                      </label>
                      <input
                        type="text"
                        value={form.designation}
                        onChange={(e) => updateForm({ designation: e.target.value })}
                        className="w-full bg-white border border-slate-200 rounded-lg px-3.5 py-2.5 text-xs focus:outline-none focus:border-blue-600"
                        placeholder="e.g. Project Manager / Owner"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 2: Product selection specs */}
              {step === 2 && (
                <div className="flex flex-col gap-4 animate-fade-up">
                  <h3 className="text-base font-bold text-slate-900 font-poppins pb-2 border-b border-slate-100 flex items-center gap-2">
                    <FileCheck className="w-4 h-4 text-blue-600" />
                    <span>Step 2: Product Sizing & Material Specs</span>
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-[10px] uppercase tracking-wider text-slate-500 font-bold block mb-1 font-poppins">
                        Product Category *
                      </label>
                      <select
                        value={form.category}
                        onChange={(e) => updateForm({ category: e.target.value, productType: "" })}
                        className={`w-full bg-white border rounded-lg px-3 py-2.5 text-xs focus:outline-none ${
                          errors.category ? "border-red-500" : "border-slate-200 focus:border-blue-600"
                        }`}
                      >
                        <option value="">-- Select Category --</option>
                        <option value="uPVC Windows">uPVC Windows</option>
                        <option value="uPVC Doors">uPVC Doors</option>
                        <option value="Aluminium Windows & Doors">Aluminium Windows & Doors</option>
                        <option value="Steel Doors">Steel Doors</option>
                      </select>
                      {errors.category && <span className="text-[10px] text-red-500 mt-1 block font-semibold">{errors.category}</span>}
                    </div>

                    <div>
                      <label className="text-[10px] uppercase tracking-wider text-slate-500 font-bold block mb-1 font-poppins">
                        Product Type *
                      </label>
                      <select
                        value={form.productType}
                        disabled={!form.category}
                        onChange={(e) => updateForm({ productType: e.target.value })}
                        className={`w-full bg-white border rounded-lg px-3 py-2.5 text-xs focus:outline-none ${
                          errors.productType ? "border-red-500" : "border-slate-200 focus:border-blue-600"
                        } disabled:opacity-50`}
                      >
                        <option value="">-- Select Type --</option>
                        {form.category === "uPVC Windows" && (
                          <>
                            <option value="Sliding Windows">Sliding Windows</option>
                            <option value="Casement Windows">Casement Windows</option>
                            <option value="Tilt & Turn Windows">Tilt & Turn Windows</option>
                            <option value="Fixed Windows">Fixed Windows</option>
                            <option value="Top Hung Windows">Top Hung Windows</option>
                          </>
                        )}
                        {form.category === "uPVC Doors" && (
                          <>
                            <option value="French Doors">French Doors</option>
                            <option value="Slide & Fold Doors">Slide & Fold Doors</option>
                            <option value="Casement Doors">Casement Doors</option>
                          </>
                        )}
                        {form.category === "Aluminium Windows & Doors" && (
                          <>
                            <option value="System Sliding Windows">System Sliding Windows</option>
                            <option value="Aluminium Frame Casement Doors">Aluminium Frame Casement Doors</option>
                            <option value="Sleek Commercial Glazing">Sleek Commercial Glazing</option>
                          </>
                        )}
                        {form.category === "Steel Doors" && (
                          <>
                            <option value="Exterior Security Steel Doors">Exterior Security Steel Doors</option>
                            <option value="Heavy duty Fire Doors">Heavy duty Fire Doors</option>
                          </>
                        )}
                      </select>
                      {errors.productType && <span className="text-[10px] text-red-500 mt-1 block font-semibold">{errors.productType}</span>}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-[10px] uppercase tracking-wider text-slate-500 font-bold block mb-1 font-poppins">
                        Colour Preference
                      </label>
                      <select
                        value={form.colourPreference}
                        onChange={(e) => updateForm({ colourPreference: e.target.value })}
                        className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2.5 text-xs focus:outline-none focus:border-blue-600"
                      >
                        <option value="Classic White">Classic White</option>
                        <option value="Dark Anthracite Grey">Dark Anthracite Grey</option>
                        <option value="Golden Oak Woodgrain">Golden Oak Woodgrain</option>
                        <option value="Walnut Woodgrain">Walnut Woodgrain</option>
                        <option value="Custom RAL Finish">Custom RAL Powder Coat</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-[10px] uppercase tracking-wider text-slate-500 font-bold block mb-1 font-poppins">
                        Quantity Required (Units/Khidki) *
                      </label>
                      <input
                        type="number"
                        min="1"
                        value={form.quantity}
                        onChange={(e) => updateForm({ quantity: parseInt(e.target.value) || 1 })}
                        className="w-full bg-white border border-slate-200 rounded-lg px-3.5 py-2 text-xs focus:outline-none focus:border-blue-600"
                      />
                    </div>
                  </div>

                  <div className="mt-2 p-3 bg-slate-50 rounded-lg border border-slate-100 flex items-center gap-3">
                    <input
                      type="checkbox"
                      id="catalogueRequired"
                      checked={form.catalogueRequired}
                      onChange={(e) => updateForm({ catalogueRequired: e.target.checked })}
                      className="w-4 h-4 rounded text-blue-600 border-slate-350 focus:ring-blue-500 cursor-pointer"
                    />
                    <label htmlFor="catalogueRequired" className="text-xs text-slate-600 font-semibold cursor-pointer">
                      Mujhe product catalogue PDF bhi chahiye (Email/WhatsApp par link send)
                    </label>
                  </div>
                </div>
              )}

              {/* STEP 3: Project Site details */}
              {step === 3 && (
                <div className="flex flex-col gap-4 animate-fade-up">
                  <h3 className="text-base font-bold text-slate-900 font-poppins pb-2 border-b border-slate-100 flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-blue-600" />
                    <span>Step 3: Project Location & Sizing details</span>
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-[10px] uppercase tracking-wider text-slate-500 font-bold block mb-1 font-poppins">
                        Project Type *
                      </label>
                      <select
                        value={form.projectType}
                        onChange={(e) => updateForm({ projectType: e.target.value })}
                        className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2.5 text-xs focus:outline-none focus:border-blue-600"
                      >
                        <option value="residential">Residential Home</option>
                        <option value="commercial">Commercial Office</option>
                        <option value="institutional">Institutional (School/Hosp)</option>
                        <option value="builder">Real Estate Developer</option>
                        <option value="contractor">Civil Contractor</option>
                        <option value="dealer">Dealer / Partner Inquiry</option>
                        <option value="other">Other</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-[10px] uppercase tracking-wider text-slate-500 font-bold block mb-1 font-poppins">
                        Project / Site Name (Optional)
                      </label>
                      <input
                        type="text"
                        value={form.projectName}
                        onChange={(e) => updateForm({ projectName: e.target.value })}
                        className="w-full bg-white border border-slate-200 rounded-lg px-3.5 py-2.5 text-xs focus:outline-none focus:border-blue-600"
                        placeholder="e.g. Sharan Villa / City Plaza"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-[10px] uppercase tracking-wider text-slate-500 font-bold block mb-1 font-poppins">
                        City / Town *
                      </label>
                      <input
                        type="text"
                        value={form.city}
                        onChange={(e) => updateForm({ city: e.target.value })}
                        className={`w-full bg-white border rounded-lg px-3.5 py-2.5 text-xs focus:outline-none ${
                          errors.city ? "border-red-500" : "border-slate-200 focus:border-blue-600"
                        }`}
                        placeholder="e.g. Deoghar / Jamui / Dhanbad"
                      />
                      {errors.city && <span className="text-[10px] text-red-500 mt-1 block font-semibold">{errors.city}</span>}
                    </div>

                    <div>
                      <label className="text-[10px] uppercase tracking-wider text-slate-500 font-bold block mb-1 font-poppins">
                        District (Optional)
                      </label>
                      <input
                        type="text"
                        value={form.district}
                        onChange={(e) => updateForm({ district: e.target.value })}
                        className="w-full bg-white border border-slate-200 rounded-lg px-3.5 py-2.5 text-xs focus:outline-none focus:border-blue-600"
                        placeholder="e.g. Jamui District"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-[10px] uppercase tracking-wider text-slate-500 font-bold block mb-1 font-poppins">
                        PIN Code *
                      </label>
                      <input
                        type="text"
                        value={form.pinCode}
                        onChange={(e) => updateForm({ pinCode: e.target.value })}
                        maxLength={6}
                        className={`w-full bg-white border rounded-lg px-3.5 py-2.5 text-xs focus:outline-none ${
                          errors.pinCode ? "border-red-500" : "border-slate-200 focus:border-blue-600"
                        }`}
                        placeholder="6-digit PIN code"
                      />
                      {errors.pinCode && <span className="text-[10px] text-red-500 mt-1 block font-semibold">{errors.pinCode}</span>}
                    </div>

                    <div>
                      <label className="text-[10px] uppercase tracking-wider text-slate-500 font-bold block mb-1 font-poppins">
                        Timeline Required
                      </label>
                      <select
                        value={form.expectedTimeline}
                        onChange={(e) => updateForm({ expectedTimeline: e.target.value })}
                        className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2.5 text-xs focus:outline-none focus:border-blue-600"
                      >
                        <option value="Urgent (Within 1 week)">Urgent (Within 1 week)</option>
                        <option value="Within 1 Month">Within 1 Month</option>
                        <option value="1-3 Months">1-3 Months</option>
                        <option value="Planning (3+ Months)">Planning (3+ Months)</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] uppercase tracking-wider text-slate-500 font-bold block mb-1 font-poppins">
                      Detailed Message / Custom dimensions (Optional)
                    </label>
                    <textarea
                      value={form.message}
                      onChange={(e) => updateForm({ message: e.target.value })}
                      rows={3}
                      className="w-full bg-white border border-slate-200 rounded-lg p-3 text-xs focus:outline-none focus:border-blue-600 font-inter"
                      placeholder="Enter height, width, glass type (single/double glaze), or installation questions."
                    ></textarea>
                  </div>
                </div>
              )}

              {/* STEP 4: Confirmation Summary */}
              {step === 4 && (
                <div className="flex flex-col gap-4 animate-fade-up">
                  <h3 className="text-base font-bold text-slate-900 font-poppins pb-2 border-b border-slate-100 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Step 4: Review Your Details before Submit</span>
                  </h3>

                  <div className="bg-slate-50 rounded-xl p-5 border border-slate-100 flex flex-col gap-4 text-xs">
                    
                    {/* Section 1: Contact */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 border-b border-slate-200 pb-3">
                      <div>
                        <span className="text-slate-400 font-semibold uppercase tracking-wider block text-[10px]">Name</span>
                        <span className="font-bold text-slate-900 text-sm mt-0.5 block">{form.name}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 font-semibold uppercase tracking-wider block text-[10px]">Phone</span>
                        <span className="font-bold text-slate-900 text-sm mt-0.5 block">{form.phone}</span>
                      </div>
                      {form.email && (
                        <div className="col-span-1 sm:col-span-2">
                          <span className="text-slate-400 font-semibold uppercase tracking-wider block text-[10px]">Email</span>
                          <span className="font-bold text-slate-950 block mt-0.5">{form.email}</span>
                        </div>
                      )}
                      {form.company && (
                        <div>
                          <span className="text-slate-400 font-semibold uppercase tracking-wider block text-[10px]">Company</span>
                          <span className="font-bold text-slate-900 mt-0.5 block">{form.company} ({form.designation || "Staff"})</span>
                        </div>
                      )}
                    </div>

                    {/* Section 2: Products */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 border-b border-slate-200 pb-3">
                      <div>
                        <span className="text-slate-400 font-semibold uppercase tracking-wider block text-[10px]">Category & Type</span>
                        <span className="font-bold text-slate-900 mt-0.5 block">{form.category} — {form.productType}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 font-semibold uppercase tracking-wider block text-[10px]">Colour & Quantity</span>
                        <span className="font-bold text-slate-900 mt-0.5 block">{form.colourPreference} (x{form.quantity} Units)</span>
                      </div>
                    </div>

                    {/* Section 3: Project Location */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <span className="text-slate-400 font-semibold uppercase tracking-wider block text-[10px]">Location</span>
                        <span className="font-bold text-slate-900 mt-0.5 block">{form.city}, {form.state} ({form.pinCode})</span>
                      </div>
                      <div>
                        <span className="text-slate-400 font-semibold uppercase tracking-wider block text-[10px]">Timeline Required</span>
                        <span className="font-bold text-slate-900 mt-0.5 block">{form.expectedTimeline}</span>
                      </div>
                    </div>

                  </div>

                  <p className="text-[10px] text-slate-500 text-center leading-normal">
                    By clicking submit, you authorize NicWin Systems to process this inquiry. We will contact you at your phone number.
                  </p>
                </div>
              )}

              {/* Actions Footer */}
              <div className="flex justify-between items-center gap-4 mt-8 pt-4 border-t border-slate-100">
                {step > 1 ? (
                  <button
                    type="button"
                    onClick={handleBack}
                    className="border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold px-4 py-2 rounded-lg text-xs flex items-center gap-1.5 transition-colors cursor-pointer font-poppins"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Back</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleWhatsAppFallback}
                    className="border border-emerald-200 hover:bg-emerald-50 text-emerald-700 font-bold px-4 py-2 rounded-lg text-xs flex items-center gap-1.5 transition-colors cursor-pointer font-poppins"
                  >
                    <MessageCircle className="w-4 h-4 fill-emerald-600" />
                    <span>Ask on WhatsApp</span>
                  </button>
                )}

                {step < 4 ? (
                  <button
                    type="button"
                    onClick={handleNext}
                    className="bg-slate-900 hover:bg-slate-800 text-white font-bold px-5 py-2.5 rounded-lg text-xs flex items-center gap-1.5 transition-colors cursor-pointer font-poppins ml-auto shadow-sm"
                  >
                    <span>Next Step</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleSubmit}
                    disabled={loading}
                    className="bg-orange-600 hover:bg-orange-700 text-white font-bold px-6 py-2.5 rounded-lg text-xs flex items-center gap-1.5 transition-colors cursor-pointer font-poppins ml-auto shadow-md disabled:opacity-50"
                  >
                    <span>{loading ? "Submitting..." : "Submit Quote Request"}</span>
                    <Check className="w-4 h-4" />
                  </button>
                )}
              </div>

            </div>
          </div>
        )}
      </div>
    </div>
  );
}
