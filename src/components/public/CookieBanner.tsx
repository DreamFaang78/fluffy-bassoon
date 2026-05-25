"use client";

import React, { useState, useEffect } from "react";
import { X, ShieldAlert, Settings, ArrowRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { createClient } from "@/lib/supabase/client";
import { getSessionId } from "@/lib/analytics";

interface ConsentChoices {
  necessary: boolean;
  analytics: boolean;
  heatmap: boolean;
  marketing: boolean;
  preferences: boolean;
}

export default function CookieBanner() {
  const [isVisible, setIsVisible] = useState(false);
  const [showPreferences, setShowPreferences] = useState(false);
  const [choices, setChoices] = useState<ConsentChoices>({
    necessary: true,
    analytics: true,
    heatmap: true,
    marketing: true,
    preferences: true,
  });

  useEffect(() => {
    // Check if consent has already been saved (cookie or localStorage)
    const checkConsent = () => {
      const savedConsent = localStorage.getItem("nicwin_cookie_consent");
      const consentExpiry = localStorage.getItem("nicwin_cookie_consent_expiry");
      
      if (!savedConsent || !consentExpiry) {
        setIsVisible(true);
        return;
      }

      // Check if expired
      if (new Date().getTime() > parseInt(consentExpiry)) {
        localStorage.removeItem("nicwin_cookie_consent");
        localStorage.removeItem("nicwin_cookie_consent_expiry");
        setIsVisible(true);
      }
    };

    // Small delay to make the UX smooth
    const timer = setTimeout(checkConsent, 1500);
    return () => clearTimeout(timer);
  }, []);

  const saveConsentInDB = async (consentChoices: ConsentChoices) => {
    try {
      const supabase = createClient();
      const sessionId = getSessionId();
      
      await supabase.from("cookie_consents").insert({
        session_id: sessionId,
        choices: consentChoices,
        expires_at: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString(), // 90 days
      });
    } catch (err) {
      console.warn("Failed to write cookie consent to DB:", err);
    }
  };

  const handleAcceptAll = () => {
    const allAccepted: ConsentChoices = {
      necessary: true,
      analytics: true,
      heatmap: true,
      marketing: true,
      preferences: true,
    };
    saveConsent(allAccepted);
  };

  const handleRejectAll = () => {
    const rejected: ConsentChoices = {
      necessary: true,
      analytics: false,
      heatmap: false,
      marketing: false,
      preferences: false,
    };
    saveConsent(rejected);
  };

  const handleSavePreferences = () => {
    saveConsent(choices);
  };

  const saveConsent = (finalChoices: ConsentChoices) => {
    const expiryTime = new Date().getTime() + 90 * 24 * 60 * 60 * 1000; // 90 days
    
    localStorage.setItem("nicwin_cookie_consent", JSON.stringify(finalChoices));
    localStorage.setItem("nicwin_cookie_consent_expiry", expiryTime.toString());
    
    // Inject scripts based on preferences
    triggerScripts(finalChoices);
    
    // Save to PostgreSQL log table
    saveConsentInDB(finalChoices);

    setIsVisible(false);
  };

  const triggerScripts = (consentChoices: ConsentChoices) => {
    // If Analytics is accepted, we could trigger Google Analytics loading
    if (consentChoices.analytics && typeof window !== "undefined") {
      // (Optional) dispatch event or load tag manager
      window.dispatchEvent(new CustomEvent("nicwin_consent_analytics"));
    }
    if (consentChoices.heatmap && typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("nicwin_consent_clarity"));
    }
    if (consentChoices.marketing && typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("nicwin_consent_marketing"));
    }
  };

  const toggleChoice = (key: keyof ConsentChoices) => {
    if (key === "necessary") return; // cannot toggle strictly necessary
    setChoices((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className="fixed bottom-20 md:bottom-6 left-4 right-4 md:left-6 md:right-auto md:max-w-md bg-white rounded-xl shadow-[0_8px_30px_rgba(0,0,0,0.12)] border border-slate-100 p-5 z-50 font-inter"
        >
          <div className="flex justify-between items-start gap-4">
            <div className="p-2 bg-blue-50 rounded-lg text-blue-600 shrink-0">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div className="flex-1">
              <h4 className="text-slate-900 font-bold text-sm font-poppins">
                Cookie preferences
              </h4>
              <p className="text-xs text-slate-500 leading-relaxed mt-1">
                We use cookies to improve your B2B quoting experience, analyze site traffic, and support direct WhatsApp integration. Accept all for the best experience.
              </p>
            </div>
            <button
              onClick={handleRejectAll}
              className="text-slate-400 hover:text-slate-600 focus:outline-none p-0.5 rounded-lg hover:bg-slate-50"
              aria-label="Reject all cookies"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {!showPreferences ? (
            <div className="flex flex-wrap items-center gap-2 mt-4 pt-2">
              <button
                onClick={handleAcceptAll}
                className="bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs px-4 py-2 rounded-lg transition-colors cursor-pointer"
              >
                Accept All
              </button>
              <button
                onClick={handleRejectAll}
                className="border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold text-xs px-3.5 py-2 rounded-lg transition-colors cursor-pointer"
              >
                Reject Non-Essential
              </button>
              <button
                onClick={() => setShowPreferences(true)}
                className="text-slate-500 hover:text-slate-800 font-semibold text-xs py-2 px-1 flex items-center gap-1 transition-colors cursor-pointer ml-auto"
              >
                <Settings className="w-3.5 h-3.5" />
                <span>Customize</span>
              </button>
            </div>
          ) : (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              className="mt-4 pt-3 border-t border-slate-100 flex flex-col gap-3"
            >
              {[
                {
                  key: "necessary" as const,
                  label: "Strictly Necessary",
                  desc: "Required for basic site functionality, CSRF, and user sessions.",
                  disabled: true,
                },
                {
                  key: "analytics" as const,
                  label: "Performance & Analytics",
                  desc: "Helps us count page visits and analyze lead sources (Google Analytics).",
                  disabled: false,
                },
                {
                  key: "heatmap" as const,
                  label: "Visitor Heatmaps",
                  desc: "Allows us to view click maps and improve visual design (Clarity).",
                  disabled: false,
                },
                {
                  key: "marketing" as const,
                  label: "Marketing & Retargeting",
                  desc: "Tracks campaign performance and conversion tags (Meta Pixel).",
                  disabled: false,
                },
              ].map((cookie) => (
                <div
                  key={cookie.key}
                  className="flex items-start justify-between gap-3 text-xs"
                >
                  <div className="flex-1">
                    <span className="font-bold text-slate-800 block">
                      {cookie.label}
                    </span>
                    <p className="text-[10.5px] text-slate-500 leading-normal mt-0.5">
                      {cookie.desc}
                    </p>
                  </div>
                  <button
                    onClick={() => toggleChoice(cookie.key)}
                    disabled={cookie.disabled}
                    className={`w-8 h-4 rounded-full transition-colors relative shrink-0 focus:outline-none ${
                      choices[cookie.key] ? "bg-blue-600" : "bg-slate-200"
                    } ${cookie.disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
                  >
                    <span
                      className={`w-3.5 h-3.5 rounded-full bg-white absolute top-0.5 left-0.5 transition-transform shadow-sm ${
                        choices[cookie.key] ? "translate-x-3.5" : "translate-x-0"
                      }`}
                    ></span>
                  </button>
                </div>
              ))}

              <div className="flex gap-2 justify-between items-center mt-2 pt-2 border-t border-slate-100">
                <button
                  onClick={() => setShowPreferences(false)}
                  className="text-slate-500 hover:text-slate-800 font-semibold text-xs"
                >
                  Back
                </button>
                <button
                  onClick={handleSavePreferences}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-4 py-2 rounded-lg flex items-center gap-1 transition-colors cursor-pointer"
                >
                  <span>Save Choices</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
