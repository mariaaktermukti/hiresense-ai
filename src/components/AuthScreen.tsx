import React, { useState } from "react";
import { Briefcase, Shield, User, Loader2, KeyRound } from "lucide-react";
import { motion } from "motion/react";

interface AuthScreenProps {
  onLoginSuccess: (user: any) => void;
}

export default function AuthScreen({ onLoginSuccess }: AuthScreenProps) {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<"recruiter" | "candidate">("recruiter");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setError("Please provide an email address.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, role }),
      });

      if (!res.ok) {
        throw new Error("Failed to process credentials");
      }

      const data = await res.json();
      onLoginSuccess(data.user);
    } catch (err: any) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const triggerQuickLogin = async (quickEmail: string, quickRole: "recruiter" | "candidate") => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: quickEmail, role: quickRole }),
      });
      if (!res.ok) throw new Error("Quick login failed");
      const data = await res.json();
      onLoginSuccess(data.user);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="auth-screen-container" className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <div className="inline-flex items-center justify-center h-12 w-12 rounded-xl bg-indigo-600 text-white shadow-md mb-4">
          <Briefcase className="h-6 w-6" />
        </div>
        <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
          HireSense AI
        </h2>
        <p className="mt-2 text-sm text-slate-600">
          Intelligent ATS &amp; Resume Screening Workspace
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow-sm rounded-xl sm:px-10 border border-slate-200">
          <div className="flex justify-center space-x-2 p-1 bg-slate-100 rounded-lg mb-6">
            <button
              id="role-btn-recruiter"
              type="button"
              className={`flex-1 py-2 text-xs font-semibold rounded-md transition-all duration-200 flex items-center justify-center gap-1.5 ${
                role === "recruiter"
                  ? "bg-white text-indigo-600 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
              onClick={() => setRole("recruiter")}
            >
              <Shield className="h-3.5 w-3.5" />
              Recruiter Hub
            </button>
            <button
              id="role-btn-candidate"
              type="button"
              className={`flex-1 py-2 text-xs font-semibold rounded-md transition-all duration-200 flex items-center justify-center gap-1.5 ${
                role === "candidate"
                  ? "bg-white text-indigo-600 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
              onClick={() => setRole("candidate")}
            >
              <User className="h-3.5 w-3.5" />
              Candidate Portal
            </button>
          </div>

          <form className="space-y-4" onSubmit={handleLogin}>
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-slate-700">
                Email address
              </label>
              <div className="mt-1">
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  placeholder={role === "recruiter" ? "recruiter@hiresense.ai" : "john.doe@gmail.com"}
                  className="appearance-none block w-full px-3 py-2 border border-slate-300 rounded-lg placeholder-slate-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 text-sm"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            {error && (
              <div className="text-red-600 text-xs py-1.5 px-3 bg-red-50 border border-red-200 rounded-lg">
                {error}
              </div>
            )}

            <div>
              <button
                id="submit-auth-btn"
                type="submit"
                disabled={loading}
                className="w-full flex justify-center py-2 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 cursor-pointer transition-colors"
              >
                {loading ? (
                  <Loader2 className="animate-spin h-5 w-5 text-white" />
                ) : (
                  <span>Enter Workspace</span>
                )}
              </button>
            </div>
          </form>

          {/* Quick Sandbox Login Section */}
          <div className="mt-6 border-t border-slate-200 pt-6">
            <div className="relative flex justify-center text-xs uppercase mb-4">
              <span className="bg-white px-2 text-slate-500 font-medium">Quick Sandbox Logins</span>
            </div>
            
            <div className="grid grid-cols-2 gap-2">
              <button
                id="quick-login-eleanor"
                type="button"
                className="flex items-center justify-center p-2 border border-indigo-100 hover:border-indigo-200 bg-indigo-50/50 hover:bg-indigo-50 text-indigo-700 rounded-lg text-xs font-semibold cursor-pointer transition-colors gap-1"
                onClick={() => triggerQuickLogin("recruiter@hiresense.ai", "recruiter")}
              >
                <KeyRound className="h-3 w-3" />
                Vance (Recruiter)
              </button>
              <button
                id="quick-login-john"
                type="button"
                className="flex items-center justify-center p-2 border border-indigo-100 hover:border-indigo-200 bg-indigo-50/50 hover:bg-indigo-50 text-indigo-700 rounded-lg text-xs font-semibold cursor-pointer transition-colors gap-1"
                onClick={() => triggerQuickLogin("john.doe@gmail.com", "candidate")}
              >
                <KeyRound className="h-3 w-3" />
                John (Candidate)
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
