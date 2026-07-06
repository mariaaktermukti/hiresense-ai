import React, { useState, useEffect } from "react";
import { 
  Briefcase, LogOut, Shield, User, Sparkles, MessageSquare, ListOrdered, 
  Bot, Loader2, RefreshCw 
} from "lucide-react";
import AuthScreen from "./components/AuthScreen";
import RecruiterDashboard from "./components/RecruiterDashboard";
import HiringCopilot from "./components/HiringCopilot";
import InterviewPanel from "./components/InterviewPanel";
import CandidateWorkspace from "./components/CandidateWorkspace";

export default function App() {
  const [user, setUser] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"dashboard" | "copilot" | "interview">("dashboard");

  useEffect(() => {
    fetchSession();
  }, []);

  const fetchSession = async () => {
    try {
      const res = await fetch("/api/auth/me");
      const data = await res.json();
      if (data.user) {
        setUser(data.user);
      }
    } catch (e) {
      console.error("Failed to verify active user session", e);
    } finally {
      setLoading(false);
    }
  };

  const handleLoginSuccess = (loggedInUser: any) => {
    setUser(loggedInUser);
    setActiveTab("dashboard");
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      setUser(null);
    } catch (e) {
      console.error(e);
    }
  };

  if (loading) {
    return (
      <div id="app-loading-screen" className="min-h-screen bg-slate-50 flex flex-col justify-center items-center space-y-3">
        <Loader2 className="animate-spin h-8 w-8 text-indigo-600" />
        <p className="text-xs text-slate-500 font-semibold">Waking up database states, initializing sandbox workspace...</p>
      </div>
    );
  }

  if (!user) {
    return <AuthScreen onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div id="app-workspace" className="min-h-screen bg-slate-50 flex flex-col font-sans">
      
      {/* Universal navigation header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40 px-6 py-4 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-sm">
            <Briefcase className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-base font-extrabold text-slate-900 tracking-tight leading-none">HireSense AI</h1>
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Enterprise ATS Core</span>
          </div>
        </div>

        {/* Center menu tabs (Only for Recruiter role) */}
        {user.role === "recruiter" && (
          <nav className="hidden md:flex items-center space-x-1 p-1 bg-slate-100 rounded-xl text-xs">
            <button
              id="nav-tab-dashboard"
              onClick={() => setActiveTab("dashboard")}
              className={`px-4 py-2 rounded-lg font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === "dashboard"
                  ? "bg-white text-indigo-600 shadow-sm"
                  : "text-slate-500 hover:text-slate-900"
              }`}
            >
              <Briefcase className="h-4 w-4" />
              Sourcing Hub
            </button>
            <button
              id="nav-tab-copilot"
              onClick={() => setActiveTab("copilot")}
              className={`px-4 py-2 rounded-lg font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === "copilot"
                  ? "bg-white text-indigo-600 shadow-sm"
                  : "text-slate-500 hover:text-slate-900"
              }`}
            >
              <Bot className="h-4 w-4" />
              AI Hiring Copilot
            </button>
            <button
              id="nav-tab-interview"
              onClick={() => setActiveTab("interview")}
              className={`px-4 py-2 rounded-lg font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === "interview"
                  ? "bg-white text-indigo-600 shadow-sm"
                  : "text-slate-500 hover:text-slate-900"
              }`}
            >
              <ListOrdered className="h-4 w-4" />
              Interview Screening
            </button>
          </nav>
        )}

        {/* Logged in User profile */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-xs border-r border-slate-200 pr-4">
            <div className="h-7 w-7 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-700 flex items-center justify-center font-bold">
              {user.name.charAt(0)}
            </div>
            <div className="text-left hidden sm:block">
              <span className="font-bold text-slate-800 block leading-none">{user.name}</span>
              <span className="text-[10px] text-indigo-600 font-bold uppercase tracking-wider block mt-0.5">
                {user.role === "recruiter" ? "Recruiter" : "Candidate"}
              </span>
            </div>
          </div>

          <button
            id="logout-btn"
            onClick={handleLogout}
            className="p-2 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all cursor-pointer"
            title="Log Out Session"
          >
            <LogOut className="h-4.5 w-4.5" />
          </button>
        </div>
      </header>

      {/* Main viewport */}
      <main className="flex-1 p-6 max-w-7xl w-full mx-auto">
        {user.role === "recruiter" ? (
          <div>
            {activeTab === "dashboard" && <RecruiterDashboard />}
            {activeTab === "copilot" && <HiringCopilot />}
            {activeTab === "interview" && <InterviewPanel />}
          </div>
        ) : (
          <CandidateWorkspace user={user} />
        )}
      </main>

      {/* Aesthetic Footer */}
      <footer className="py-6 border-t border-slate-200 text-center text-[10px] text-slate-400 font-semibold bg-white mt-auto select-none uppercase tracking-wider">
        HireSense AI ATS Platform • Powered by Gemini Flash 3.5 Large Language Models
      </footer>
    </div>
  );
}
