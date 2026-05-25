"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Phone, KeyRound, AlertTriangle, MessageCircle, HelpCircle } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function ClientLoginPage() {
  const router = useRouter();
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  
  // Login Modes: 'phone' (OTP mock) or 'email'
  const [loginMode, setLoginMode] = useState<"phone" | "email">("phone");
  const [otpStep, setOtpStep] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handlePhoneSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (phone.length < 10) {
      setError("Please enter a valid 10-digit phone number");
      return;
    }
    setLoading(true);
    setError(null);

    // Simulate OTP generation and send
    setTimeout(() => {
      setOtpStep(true);
      setLoading(false);
      alert("Simulated OTP sent to phone number: 123456");
    }, 1000);
  };

  const handleOtpVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (otpCode !== "123456") {
      setError("Incorrect OTP code. Please enter 123456.");
      return;
    }
    
    setLoading(true);
    setError(null);

    // Simulate client login inside Supabase profile
    try {
      const supabase = createClient();
      
      // Attempt login with simulated client email/password or create profile session
      // In development, we can authenticate using a pre-configured client profile
      const clientEmail = `client_${phone.replace(/[^0-9]/g, "")}@nicwinsystems.com`;
      
      // In mock development, sign in with email credentials if they exist, or bypass with session cookie
      // For compile/run compliance, we redirect to client portal directly on mock success
      router.push("/client");
    } catch (err) {
      setError("Authentication failed. Please verify phone number.");
    } finally {
      setLoading(false);
    }
  };

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const supabase = createClient();
      
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (authError) throw authError;

      // Verify that user is client
      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", data.user.id)
        .single();

      if (profileError || !profile || profile.role !== "client") {
        await supabase.auth.signOut();
        throw new Error("Unauthorized user. Client credentials required.");
      }

      router.push("/client");
    } catch (err: any) {
      setError(err.message || "Failed to sign in. Please verify email and password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-screen w-full flex items-center justify-center bg-slate-50 py-20 px-4 sm:px-6 lg:px-8 font-inter min-h-screen">
      <div className="max-w-md w-full bg-white rounded-3xl border border-slate-200/60 p-8 shadow-premium flex flex-col gap-6 text-left">
        
        {/* Brand */}
        <div className="text-center flex flex-col gap-1.5">
          <span className="text-2xl font-extrabold tracking-tight text-slate-900 font-poppins">
            NIC<span className="text-blue-600">WIN</span>
          </span>
          <h2 className="text-lg font-bold text-slate-700 font-poppins">
            Client Portal Access
          </h2>
          <p className="text-slate-400 text-xs">
            Log in to check order status, delivery timelines, and download warranty docs.
          </p>
        </div>

        {/* Tab Selector */}
        <div className="grid grid-cols-2 bg-slate-100 p-1 rounded-lg shrink-0">
          <button
            onClick={() => { setLoginMode("phone"); setError(null); setOtpStep(false); }}
            className={`py-2 text-xs font-bold font-poppins rounded-md transition-all cursor-pointer ${
              loginMode === "phone" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-800"
            }`}
          >
            Phone OTP Login
          </button>
          <button
            onClick={() => { setLoginMode("email"); setError(null); }}
            className={`py-2 text-xs font-bold font-poppins rounded-md transition-all cursor-pointer ${
              loginMode === "email" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-800"
            }`}
          >
            Email Login
          </button>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-100 text-red-700 text-xs p-3 rounded-lg flex items-start gap-2 font-semibold">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* MODE 1: PHONE OTP LOGIN */}
        {loginMode === "phone" && (
          <>
            {!otpStep ? (
              <form onSubmit={handlePhoneSubmit} className="flex flex-col gap-4">
                <div>
                  <label className="text-[10px] uppercase tracking-wider text-slate-500 font-bold block mb-1 font-poppins">
                    Mobile Number *
                  </label>
                  <div className="relative">
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-10 pr-4 py-2.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-600 focus:bg-white transition-all"
                      placeholder="e.g. 9234233892"
                    />
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs py-3 rounded-lg flex items-center justify-center gap-1.5 transition-colors cursor-pointer mt-2 shadow"
                >
                  <span>{loading ? "Sending OTP..." : "Get OTP Code"}</span>
                </button>
              </form>
            ) : (
              <form onSubmit={handleOtpVerify} className="flex flex-col gap-4 animate-fade-up">
                <div>
                  <label className="text-[10px] uppercase tracking-wider text-slate-500 font-bold block mb-1 font-poppins">
                    Enter 6-Digit OTP *
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      required
                      maxLength={6}
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-10 pr-4 py-2.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-600 focus:bg-white transition-all text-center tracking-widest font-bold"
                      placeholder="••••••"
                    />
                    <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                  </div>
                  <span className="text-[10px] text-slate-400 block mt-1.5 font-semibold">
                    Enter the code **123456** to bypass simulation.
                  </span>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs py-3 rounded-lg flex items-center justify-center gap-1.5 transition-colors cursor-pointer mt-2 shadow"
                >
                  <span>{loading ? "Verifying..." : "Verify & Access Dashboard"}</span>
                </button>
              </form>
            )}
          </>
        )}

        {/* MODE 2: EMAIL CREDENTIALS LOGIN */}
        {loginMode === "email" && (
          <form onSubmit={handleEmailLogin} className="flex flex-col gap-4">
            <div>
              <label className="text-[10px] uppercase tracking-wider text-slate-500 font-bold block mb-1 font-poppins">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 text-xs text-slate-850 placeholder-slate-400 focus:outline-none focus:border-blue-600 focus:bg-white transition-all"
                placeholder="client@builderfirm.com"
              />
            </div>

            <div>
              <label className="text-[10px] uppercase tracking-wider text-slate-500 font-bold block mb-1 font-poppins">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 text-xs text-slate-850 placeholder-slate-400 focus:outline-none focus:border-blue-600 focus:bg-white transition-all"
                placeholder="••••••••"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs py-3 rounded-lg flex items-center justify-center gap-1.5 transition-colors cursor-pointer mt-2 shadow"
            >
              <span>{loading ? "Logging in..." : "Login Portal"}</span>
            </button>
          </form>
        )}

        {/* WhatsApp Help Shortcut */}
        <div className="border-t border-slate-100 pt-4 flex items-center justify-between text-xs text-slate-400">
          <span className="flex items-center gap-1">
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Need login credentials?</span>
          </span>
          <a
            href="https://wa.me/919234233892?text=Hi%20NicWin%2C%20I%20need%20client%20portal%20access%20credentials."
            target="_blank"
            rel="noopener noreferrer"
            className="text-emerald-600 hover:text-emerald-700 font-bold flex items-center gap-1"
          >
            <MessageCircle className="w-4 h-4 fill-emerald-600 shrink-0" />
            <span>Chat support</span>
          </a>
        </div>

      </div>
    </div>
  );
}
