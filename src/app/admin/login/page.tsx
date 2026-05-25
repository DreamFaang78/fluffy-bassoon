"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { KeyRound, Mail, AlertTriangle, Eye, EyeOff } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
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

      // Verify that user is actually an admin in the profiles table
      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", data.user.id)
        .single();

      if (profileError || !profile) {
        // Logout if user is not authorized
        await supabase.auth.signOut();
        throw new Error("Unauthorized user. Admin access only.");
      }

      if (profile.role !== "super_admin" && profile.role !== "staff_admin") {
        await supabase.auth.signOut();
        throw new Error("Unauthorized access. Admin privileges required.");
      }

      // Successful login
      router.push("/admin");
    } catch (err: any) {
      console.error("Admin login error:", err);
      setError(err.message || "Failed to sign in. Please check credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-screen w-full flex items-center justify-center bg-slate-900 py-20 px-4 sm:px-6 lg:px-8 font-inter min-h-screen">
      <div className="max-w-md w-full bg-slate-950 rounded-3xl border border-slate-800 p-8 shadow-premium-lg flex flex-col gap-6 text-left">
        
        {/* Header */}
        <div className="text-center flex flex-col gap-2">
          <span className="text-2xl font-extrabold tracking-tight text-white font-poppins">
            NIC<span className="text-blue-500">WIN</span>
          </span>
          <h2 className="text-lg font-bold text-slate-300 font-poppins">
            Admin Console Login
          </h2>
          <p className="text-slate-500 text-xs">
            Provide credentials to access CRM and Leads pipelines.
          </p>
        </div>

        {error && (
          <div className="bg-red-950/40 border border-red-900 text-red-400 text-xs p-3 rounded-lg flex items-start gap-2 font-semibold">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="flex flex-col gap-4">
          <div>
            <label className="text-[10px] uppercase tracking-wider text-slate-400 font-bold block mb-1 font-poppins">
              Email Address
            </label>
            <div className="relative">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-lg pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-600 focus:bg-slate-900/60 transition-all"
                placeholder="admin@nicwinsystems.com"
              />
              <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
            </div>
          </div>

          <div>
            <label className="text-[10px] uppercase tracking-wider text-slate-400 font-bold block mb-1 font-poppins">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-lg pl-10 pr-10 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-600 focus:bg-slate-900/60 transition-all"
                placeholder="••••••••"
              />
              <KeyRound className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-3 text-slate-500 hover:text-slate-300"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs py-3 rounded-lg flex items-center justify-center gap-1.5 transition-colors cursor-pointer mt-2 shadow-md disabled:opacity-50"
          >
            <span>{loading ? "Authenticating..." : "Login Admin Panel"}</span>
          </button>
        </form>

      </div>
    </div>
  );
}
